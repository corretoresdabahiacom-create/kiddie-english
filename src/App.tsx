/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { googleSignIn, createGoogleCalendarEvent, getAccessToken, logout } from './googleCalendar';
import { ChildProfile, ParentConfig, LessonProgress, StudySchedule, Lesson } from './types';
import { LESSONS, AVATARS, LEVEL_UP_XP } from './data';
import { MemoryGame } from './components/MemoryGame';
import { AIPractice } from './components/AIPractice';
import { AvatarView } from './components/AvatarView';
import { ParentConsole } from './components/ParentConsole';
import { ParentalConsent } from './components/ParentalConsent';
import { LegalPageModal } from './components/LegalPages';
import { SiteFooter } from './components/SiteFooter';
import { CookieBanner } from './components/CookieBanner';
import { LEGAL_VERSION, LegalPageId, legalPageFromHash } from './legal';
import { 
  GraduationCap, Sparkles, Brain, Trophy, Coins, Settings, 
  LogOut, Plus, ChevronRight, HelpCircle, UserPlus, BookOpen, 
  Volume2, Check, ExternalLink, CalendarClock 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // Authentication & Configuration State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [parentConfig, setParentConfig] = useState<ParentConfig>({
    userId: '',
    dailyGoalMinutes: 30,
    notificationsEnabled: true,
    preferredAccent: 'American Standard'
  });

  // UI state
  const [currentView, setCurrentView] = useState<'login' | 'consent' | 'profiles' | 'dashboard'>('login');
  // Se o responsável já tinha aceitado uma versão anterior dos termos
  const [consentIsUpdate, setConsentIsUpdate] = useState(false);
  // Página legal aberta pelo endereço (#/privacidade, #/termos, #/cookies)
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(() => legalPageFromHash(window.location.hash));
  const [activeProfile, setActiveProfile] = useState<ChildProfile | null>(null);
  const [showParentConsole, setShowParentConsole] = useState(false);
  const [activeTab, setActiveTab] = useState<'lessons' | 'memory' | 'chat' | 'avatar'>('lessons');

  // Firestore Data State
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [progressList, setProgressList] = useState<LessonProgress[]>([]);
  const [schedules, setSchedules] = useState<StudySchedule[]>([]);

  // Profile creator modal
  const [showProfileCreator, setShowProfileCreator] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileAvatar, setNewProfileAvatar] = useState('robot');

  // Lesson Detail view
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Abre/fecha as páginas legais conforme o endereço
  useEffect(() => {
    const onHash = () => setLegalPage(legalPageFromHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const closeLegalPage = () => {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setLegalPage(null);
  };

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthLoading(true);
      if (user) {
        setCurrentUser(user);
        await loadUserData(user.uid, user.email || 'user');
      } else {
        setCurrentUser(null);
        setGoogleToken('');
        setProfiles([]);
        setProgressList([]);
        setSchedules([]);
        setActiveProfile(null);
        setCurrentView('login');
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Fetch Firestore Data for the family
  const loadUserData = async (userId: string, email: string) => {
    try {
      // 1. Fetch Parent Config
      const configDocRef = doc(db, 'parentConfig', userId);
      const configSnap = await getDoc(configDocRef);
      let loadedConfig: ParentConfig;
      if (configSnap.exists()) {
        loadedConfig = configSnap.data() as ParentConfig;
        setParentConfig(loadedConfig);
      } else {
        // Create initial default config
        const newConfig: ParentConfig = {
          userId,
          dailyGoalMinutes: 30,
          notificationsEnabled: true,
          preferredAccent: 'American Standard'
        };
        await setDoc(configDocRef, newConfig);
        setParentConfig(newConfig);
        loadedConfig = newConfig;
      }

      // 1b. Consentimento parental (LGPD art. 14): nada da criança é
      // carregado ou cadastrado antes do aceite da versão atual dos termos.
      if (loadedConfig.consentVersion !== LEGAL_VERSION) {
        setConsentIsUpdate(Boolean(loadedConfig.consentVersion));
        setProfiles([]);
        setProgressList([]);
        setSchedules([]);
        setCurrentView('consent');
        return;
      }

      // 2. Fetch Profiles
      const profilesQuery = query(collection(db, 'profiles'), where('userId', '==', userId));
      const profilesSnap = await getDocs(profilesQuery);
      const fetchedProfiles: ChildProfile[] = [];
      profilesSnap.forEach((d) => {
        fetchedProfiles.push(d.data() as ChildProfile);
      });
      setProfiles(fetchedProfiles);

      // 3. Fetch Lesson Progress (só os registros desta família)
      const fetchedProgress: LessonProgress[] = [];
      const progressSnap = await getDocs(
        query(collection(db, 'lessonProgress'), where('userId', '==', userId))
      );
      progressSnap.forEach((d) => {
        fetchedProgress.push(d.data() as LessonProgress);
      });
      setProgressList(fetchedProgress);

      // 4. Fetch Study Schedules (só as agendas desta família; antes o app
      // baixava as agendas de todas as famílias e filtrava no navegador)
      const schedsSnap = await getDocs(
        query(collection(db, 'schedules'), where('userId', '==', userId))
      );
      const fetchedSchedules: StudySchedule[] = [];
      schedsSnap.forEach((d) => {
        fetchedSchedules.push(d.data() as StudySchedule);
      });
      setSchedules(fetchedSchedules);

      // Route view
      if (fetchedProfiles.length > 0) {
        setCurrentView('profiles');
      } else {
        setShowProfileCreator(true);
        setCurrentView('profiles');
      }
    } catch (e) {
      console.error('Error loading Firestore data:', e);
    }
  };

  // Google Social Sign-In & Auth Handler
  const handleGoogleSocialSignIn = async () => {
    try {
      setAuthLoading(true);
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        setGoogleToken(result.accessToken);
        await loadUserData(result.user.uid, result.user.email || '');
      }
    } catch (error) {
      console.error('Google social sign in error:', error);
    } finally {
      setAuthLoading(false);
    }
  };

  // Registro do consentimento parental
  const handleAcceptConsent = async () => {
    if (!currentUser) return;
    const revised: ParentConfig = {
      ...parentConfig,
      userId: currentUser.uid,
      consentVersion: LEGAL_VERSION,
      consentAcceptedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'parentConfig', currentUser.uid), revised);
    setParentConfig(revised);
    setAuthLoading(true);
    await loadUserData(currentUser.uid, currentUser.email || '');
    setAuthLoading(false);
  };

  // Exporta todos os dados da família em JSON (direito de acesso e portabilidade)
  const handleExportData = () => {
    const payload = {
      exportadoEm: new Date().toISOString(),
      responsavel: {
        uid: currentUser?.uid,
        email: currentUser?.email,
        nome: currentUser?.displayName
      },
      configuracao: parentConfig,
      perfis: profiles,
      progresso: progressList,
      lembretes: schedules
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kiddie-english-meus-dados.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Exclui a conta e todos os dados (direito de eliminação / revogação do consentimento)
  const handleDeleteAccount = async (): Promise<boolean> => {
    if (!currentUser) return false;
    const uid = currentUser.uid;
    try {
      const [progSnap, schedSnap, profSnap] = await Promise.all([
        getDocs(query(collection(db, 'lessonProgress'), where('userId', '==', uid))),
        getDocs(query(collection(db, 'schedules'), where('userId', '==', uid))),
        getDocs(query(collection(db, 'profiles'), where('userId', '==', uid)))
      ]);
      // Filhos antes dos perfis: as regras checam o dono pelo perfil.
      const refs = [
        ...progSnap.docs.map(d => d.ref),
        ...schedSnap.docs.map(d => d.ref),
      ];
      for (let i = 0; i < refs.length; i += 400) {
        const batch = writeBatch(db);
        refs.slice(i, i + 400).forEach(r => batch.delete(r));
        await batch.commit();
      }
      const lastBatch = writeBatch(db);
      profSnap.docs.forEach(d => lastBatch.delete(d.ref));
      lastBatch.delete(doc(db, 'parentConfig', uid));
      await lastBatch.commit();
    } catch (error) {
      console.error('Falha ao excluir dados:', error);
      return false;
    }

    // Remove o login. O Firebase pode pedir um login recente.
    try {
      await currentUser.delete();
    } catch (error: any) {
      if (error?.code === 'auth/requires-recent-login') {
        try {
          await googleSignIn();
          await auth.currentUser?.delete();
        } catch (e) {
          console.error('Falha ao excluir login:', e);
          await logout();
          return true; // dados já apagados; só a conta de login ficou
        }
      } else {
        console.error('Falha ao excluir login:', error);
        await logout();
        return true;
      }
    }
    return true;
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  // Profile creation
  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim() || !currentUser) return;

    const profileId = `profile-${Date.now()}`;
    const newProfile: ChildProfile = {
      userId: currentUser.uid,
      id: profileId,
      name: newProfileName.trim(),
      avatarId: newProfileAvatar,
      avatarColor: '#06b6d4', // standard ciano
      xp: 0,
      level: 1,
      coins: 20, // initial coins
      createdAt: new Date().toISOString()
    };

    try {
      // Save profile to database
      await setDoc(doc(db, 'profiles', profileId), newProfile);

      setProfiles(prev => [...prev, newProfile]);
      setActiveProfile(newProfile);
      setNewProfileName('');
      setShowProfileCreator(false);
      setCurrentView('dashboard');
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `profiles/${profileId}`);
    }
  };

  // Save updated profile back to database (xp, level, coins, customizable avatar)
  const handleSaveProfile = async (updatedFields: Partial<ChildProfile>) => {
    if (!activeProfile) return;
    const profileId = activeProfile.id;
    const revised = { ...activeProfile, ...updatedFields };
    setActiveProfile(revised);
    setProfiles(prev => prev.map(p => p.id === profileId ? revised : p));

    try {
      await updateDoc(doc(db, 'profiles', profileId), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `profiles/${profileId}`);
    }
  };

  // Award XP & Coins to children for game completion
  const handleAwardXPAndCoins = async (xpToAdd: number, coinsToAdd: number, lessonId?: string, score?: number) => {
    if (!activeProfile) return;

    let newXp = activeProfile.xp + xpToAdd;
    let newLevel = activeProfile.level;
    let leveledUp = false;

    if (newXp >= newLevel * LEVEL_UP_XP) {
      newLevel += 1;
      leveledUp = true;
    }

    const updatedStats = {
      xp: newXp,
      level: newLevel,
      coins: activeProfile.coins + coinsToAdd
    };

    await handleSaveProfile(updatedStats);

    if (leveledUp) {
      // Trigger level-up celebration
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#a855f7', '#06b6d4', '#eab308']
      });
      setTimeout(() => {
        alert(`🎉 PARABÉNS! Você subiu para o Nível ${newLevel}! ✨`);
      }, 500);
    }

    // Save lesson completed progress
    if (lessonId && score !== undefined) {
      const progressId = `${activeProfile.id}-${lessonId}`;
      if (!currentUser) return;
      const progressRecord: LessonProgress = {
        id: progressId,
        userId: currentUser.uid,
        profileId: activeProfile.id,
        lessonId,
        completed: true,
        score,
        completedAt: new Date().toISOString()
      };

      setProgressList(prev => {
        const filtered = prev.filter(p => p.id !== progressId);
        return [...filtered, progressRecord];
      });

      try {
        await setDoc(doc(db, 'lessonProgress', progressId), progressRecord);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `lessonProgress/${progressId}`);
      }
    }
  };

  // Add Study reminding schedule
  const handleAddNewSchedule = async (time: string, days: string[], title: string) => {
    if (!activeProfile || !currentUser) return;
    const scheduleId = `sched-${Date.now()}`;
    const newSchedule: StudySchedule = {
      id: scheduleId,
      userId: currentUser.uid,
      profileId: activeProfile.id,
      title,
      time,
      days
    };

    setSchedules(prev => [...prev, newSchedule]);

    try {
      await setDoc(doc(db, 'schedules', scheduleId), newSchedule);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `schedules/${scheduleId}`);
    }
  };

  // Delete Study reminders
  const handleDeleteSchedule = async (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    try {
      await deleteDoc(doc(db, 'schedules', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `schedules/${id}`);
    }
  };

  // Sync to Google Calendar
  const handleSyncToGoogle = async (id: string): Promise<boolean> => {
    const sched = schedules.find(s => s.id === id);
    if (!sched) return false;

    // Retrieve active access token or prompt social login to acquire token
    let token = googleToken || await getAccessToken();
    if (!token) {
      try {
        const socialResult = await googleSignIn(true);
        if (socialResult) {
          token = socialResult.accessToken;
          setGoogleToken(token);
        }
      } catch (e) {
        console.error('Failed social authentication during Google Calendar Sync:', e);
        return false;
      }
    }

    if (!token) return false;

    const res = await createGoogleCalendarEvent(token, sched.title, sched.time, sched.days);
    if (res.success && res.eventId) {
      // Save reference ID back into the schedule item
      const updated = { ...sched, userId: currentUser?.uid || sched.userId, calendarEventId: res.eventId };
      setSchedules(prev => prev.map(s => s.id === id ? updated : s));
      try {
        await setDoc(doc(db, 'schedules', id), updated);
      } catch (e) {
        console.error('Failed saving event id back to Firestore:', e);
      }
      return true;
    }
    return false;
  };

  const handleUpdateConfig = async (revised: ParentConfig) => {
    setParentConfig(revised);
    if (currentUser) {
      try {
        await setDoc(doc(db, 'parentConfig', currentUser.uid), revised);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `parentConfig/${currentUser.uid}`);
      }
    }
  };

  // Helper for kids to hear word text-to-speech pronunciation
  const speakWord = (word: string) => {
    try {
      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = 'en-US';
      speech.rate = 0.8;
      window.speechSynthesis.speak(speech);
    } catch (e) {
      console.warn('TTS Speech error', e);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-xl animate-bounce">
          <GraduationCap className="w-8 h-8" />
        </div>
        <p className="mt-4 font-black text-slate-700 animate-pulse text-sm">Carregando Kiddie English...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col" id="app-wrapper">
      
      {/* ==================== 0. CONSENTIMENTO PARENTAL ==================== */}
      {currentView === 'consent' && (
        <ParentalConsent
          isUpdate={consentIsUpdate}
          onAccept={handleAcceptConsent}
          onDecline={handleLogout}
        />
      )}

      {/* ==================== 1. SIGN IN SCREEN ==================== */}
      {currentView === 'login' && (
        <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-gradient-to-tr from-indigo-50 via-white to-purple-50" id="login-screen">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] p-8 md:p-10 shadow-2xl border border-slate-100 text-center animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-500" />
            
            <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-600/20 mb-6">
              <GraduationCap className="w-10 h-10 animate-pulse" />
            </div>

            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Kiddie English</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">AI Language Playground</p>
            <p className="text-slate-500 font-bold mt-4 text-sm leading-relaxed">
              O jeito divertido e inteligente para crianças aprenderem inglês jogando e conversando com robôs de IA!
            </p>

            <div className="space-y-4 mt-8">
              {/* Google OAuth Login (Standard real implementation) */}
              <button
                onClick={handleGoogleSocialSignIn}
                className="w-full py-4 px-6 bg-slate-900 text-white font-extrabold text-sm rounded-2xl flex items-center justify-center gap-3 border-b-4 border-slate-950 active:translate-y-1 active:border-b-0 hover:bg-slate-800 transition-all shadow-lg"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-.1.8-1.5 1.8l2.3 1.8c1.3-1.2 2.3-3.0 2.3-5.4z"/>
                  <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.1-2.4c-.9.6-2.0 1.0-3.3 1.0-2.5 0-4.7-1.7-5.5-4.0l-3.2 2.5C6.3 21.6 8.9 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22-.03-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                Entrar com Conta Google / Agenda
              </button>

              <div className="text-[10px] text-slate-400 font-bold mt-4">
                Sincronização opcional com Google Calendar para agendar lembretes.
              </div>
              <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                Acesso exclusivo para pais e responsáveis. Ao entrar, você verá os{' '}
                <a href="#/termos" className="text-indigo-600 underline">Termos de Uso</a> e a{' '}
                <a href="#/privacidade" className="text-indigo-600 underline">Política de Privacidade</a>{' '}
                para dar o consentimento antes de cadastrar uma criança.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. PROFILE SELECTOR ==================== */}
      {currentView === 'profiles' && (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-tr from-purple-50 via-white to-blue-50" id="profiles-screen">
          <div className="max-w-4xl w-full text-center">
            
            <div className="max-w-md mx-auto mb-10">
              <span className="text-4xl">👋</span>
              <h2 className="text-3xl font-black text-slate-800 mt-2">Quem vai estudar hoje?</h2>
              <p className="text-slate-500 font-bold mt-1.5 text-sm">Escolha seu perfil ou crie um novo aventureiro abaixo!</p>
            </div>

            {/* List existing profiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
              {profiles.map((p) => {
                const avatar = AVATARS.find(a => a.id === p.avatarId) || AVATARS[0];
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setActiveProfile(p);
                      setCurrentView('dashboard');
                    }}
                    className="glass-panel p-6 rounded-[2.5rem] flex flex-col items-center hover:scale-[1.04] active:scale-95 transition-all text-center border-2 border-transparent hover:border-purple-300 hover:shadow-xl shadow-sm bg-white"
                  >
                    <div 
                      className="w-24 h-24 rounded-full flex items-center justify-center text-5xl relative shadow-md transition-colors animate-bounce" 
                      style={{ 
                        backgroundColor: `${p.avatarColor}20`,
                        animationDuration: '3s'
                      }}
                    >
                      {avatar.icon}
                    </div>
                    <h4 className="font-extrabold text-slate-800 text-xl mt-4">{p.name}</h4>
                    <span className="text-xs font-black text-purple-600 bg-purple-50 px-3 py-1 mt-2.5 rounded-full">
                      Level {p.level}
                    </span>
                    <div className="flex items-center gap-4 mt-4 pt-3.5 border-t border-slate-50 w-full justify-center text-xs font-bold text-slate-500">
                      <div className="flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-amber-500" />
                        {p.xp} XP
                      </div>
                      <div className="flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-500" />
                        {p.coins}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Creator button */}
              <button
                onClick={() => setShowProfileCreator(true)}
                className="glass-panel p-6 rounded-[2.5rem] flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-white transition-all min-h-[220px]"
              >
                <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600">
                  <Plus className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-slate-600 text-lg mt-4">Novo Aluno</h4>
                <p className="text-xs font-bold text-slate-400 mt-1 max-w-[150px]">Adicione outra criança para estudar.</p>
              </button>
            </div>

            {/* Profile Creator Modal Dialog */}
            {showProfileCreator && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <form onSubmit={handleCreateProfile} className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full text-center border-3 border-purple-400 shadow-2xl animate-fade-in">
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Criar Novo Aluno</h3>
                  <p className="text-xs text-slate-400 font-bold mb-6">Cadastre o nome do pequeno aventureiro.</p>

                  <input 
                    type="text"
                    required
                    maxLength={40}
                    placeholder="Apelido ou primeiro nome"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-100 focus:border-purple-300 rounded-2xl py-3 px-4 font-bold text-slate-700 focus:outline-none mb-2"
                  />
                  <p className="text-[10px] text-slate-400 font-bold mb-6 text-left">
                    Para proteger a criança, não use o nome completo.
                  </p>

                  <div className="text-left mb-6">
                    <label className="text-slate-400 text-xs font-black block mb-2 uppercase">Escolha seu Mascote Inicial</label>
                    <div className="grid grid-cols-5 gap-2">
                      {AVATARS.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setNewProfileAvatar(a.id)}
                          className={`aspect-square rounded-xl flex items-center justify-center text-3xl border-2 transition-all ${
                            newProfileAvatar === a.id 
                              ? 'bg-purple-50 border-purple-400 scale-105' 
                              : 'bg-slate-50 border-slate-100'
                          }`}
                        >
                          {a.icon}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowProfileCreator(false)}
                      className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl transition-all text-sm"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-2xl border-b-4 border-purple-800 active:translate-y-0.5 active:border-b-0 transition-all text-sm"
                    >
                      Começar!
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. MAIN KIDS DASHBOARD ==================== */}
      {currentView === 'dashboard' && activeProfile && (
        <div className="flex-1 flex flex-col animate-fade-in" id="dashboard-screen">
          
          {/* Dashboard Header Panel */}
          <header className="bg-white border-b border-slate-100 sticky top-0 z-40 px-4 py-3 md:px-8 shadow-sm">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              
              {/* Profile card shortcut */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setActiveProfile(null);
                    setCurrentView('profiles');
                  }}
                  className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                  title="Mudar de perfil"
                >
                  <span className="text-xl">🎒</span>
                </button>
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-extrabold text-slate-800">{activeProfile.name}</span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.5 rounded-md">
                      Level {activeProfile.level}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">ALUNO ATIVO</p>
                </div>
              </div>

              {/* Coins & XP status */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2 font-black text-xs text-amber-700 shadow-sm">
                  <Coins className="w-4 h-4 fill-amber-400 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
                  {activeProfile.coins} Moedas
                </div>

                <div className="flex items-center gap-1.5 bg-purple-50 border border-purple-200 rounded-2xl px-3.5 py-2 font-black text-xs text-purple-700 shadow-sm">
                  <Trophy className="w-4 h-4 text-purple-500" />
                  {activeProfile.xp} XP
                </div>

                {/* Parents Hub Trigger */}
                <button
                  onClick={() => setShowParentConsole(true)}
                  className="py-2 px-3.5 bg-slate-900 text-white font-extrabold text-xs rounded-xl flex items-center gap-1 hover:bg-slate-800 border-b-2 border-slate-950 active:translate-y-0.5 active:border-b-0 transition-all shadow-md"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Área dos Pais
                </button>

                <button
                  onClick={handleLogout}
                  className="p-2 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-xl transition-colors"
                  title="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>
          </header>

          {/* Navigation Tabs for Games */}
          <div className="bg-slate-100/50 border-b border-slate-200/50 py-2.5 px-4 sticky top-16 z-30">
            <div className="max-w-xl mx-auto grid grid-cols-4 gap-2 bg-slate-200/60 p-1 rounded-2xl">
              <button
                onClick={() => { setActiveTab('lessons'); setSelectedLesson(null); }}
                className={`py-2 px-1 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'lessons' 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                📕 VOCABULÁRIO
              </button>
              <button
                onClick={() => setActiveTab('memory')}
                className={`py-2 px-1 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'memory' 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🧠 MEMÓRIA
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`py-2 px-1 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'chat' 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🤖 CONVERSA IA
              </button>
              <button
                onClick={() => setActiveTab('avatar')}
                className={`py-2 px-1 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'avatar' 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ✨ MEU ESTILO
              </button>
            </div>
          </div>

          {/* Interactive view panels wrapper */}
          <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
            
            {/* VIEW A: VOCABULARY LESSONS */}
            {activeTab === 'lessons' && (
              <div id="lessons-view" className="space-y-8 animate-fade-in">
                
                {/* 1. Browse All Lessons Grid */}
                {!selectedLesson ? (
                  <div className="space-y-6">
                    <div className="text-center max-w-md mx-auto">
                      <span className="text-4xl">📚</span>
                      <h3 className="text-2xl font-extrabold text-slate-800 mt-1">Nossas Lições Ilustradas</h3>
                      <p className="text-slate-500 font-bold text-xs mt-1">Selecione uma categoria abaixo para ouvir as pronúncias corretas e ver exemplos ilustrados!</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {LESSONS.map((lesson) => {
                        const progress = progressList.find(p => p.profileId === activeProfile.id && p.lessonId === lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => setSelectedLesson(lesson)}
                            className="glass-panel text-left p-6 rounded-3xl relative border border-slate-200 hover:scale-[1.03] hover:shadow-md active:scale-95 transition-all bg-white overflow-hidden group"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-4xl bg-slate-50 rounded-2xl p-2 group-hover:scale-110 transition-transform">{lesson.icon}</span>
                              <div>
                                <h4 className="font-extrabold text-slate-800 text-lg">{lesson.title}</h4>
                                <span className="text-[10px] text-purple-600 font-bold uppercase">{lesson.category}</span>
                              </div>
                            </div>
                            <p className="text-slate-500 font-semibold text-xs mt-3.5 leading-relaxed">
                              {lesson.description}
                            </p>
                            
                            <div className="flex justify-between items-center mt-6 pt-3.5 border-t border-slate-50 text-[10px] font-black">
                              <span className="text-slate-400 uppercase tracking-wider">{lesson.words.length} palavras</span>
                              {progress?.completed ? (
                                <span className="text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Completado
                                </span>
                              ) : (
                                <span className="text-indigo-600">Estudar agora →</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* 2. Single Lesson details and Flashcard loop */
                  <div className="space-y-6" id="lesson-detail-view">
                    <div className="flex items-center justify-between">
                      <button 
                        onClick={() => setSelectedLesson(null)}
                        className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-2xl flex items-center gap-1 transition-all border border-slate-200"
                      >
                        ← Voltar para as Lições
                      </button>
                      <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                        <span>{selectedLesson.icon}</span> {selectedLesson.title}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {selectedLesson.words.map((w, index) => (
                        <div 
                          key={index}
                          className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative"
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-5xl bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-inner select-none">{w.image}</span>
                            <button
                              onClick={() => speakWord(w.word)}
                              className="p-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-all"
                              title="Ouvir pronúncia"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-4">
                            <h4 className="text-2xl font-extrabold text-slate-800 tracking-tight">{w.word}</h4>
                            <span className="text-[10px] text-purple-600 font-mono font-bold tracking-wider">{w.pronunciation}</span>
                            
                            <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 mt-3 text-xs leading-relaxed">
                              <p className="font-black text-slate-800">{w.translation}</p>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-slate-50 text-xs">
                            <p className="text-slate-500 font-bold italic">"{w.example}"</p>
                            <p className="text-indigo-600 font-black mt-1">"{w.exampleTranslation}"</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Completion action drawer */}
                    <div className="glass-panel-heavy rounded-[2rem] p-6 text-center max-w-md mx-auto border-2 border-indigo-200 shadow-xl mt-12">
                      <span className="text-4xl">🌟</span>
                      <h4 className="text-xl font-black text-slate-800 mt-2">Pronto para testar sua memória?</h4>
                      <p className="text-xs text-slate-500 font-bold mt-1.5 leading-relaxed">Agora que você ouviu e estudou as palavras, vamos jogar o jogo da memória para ganhar moedas extras!</p>
                      <button
                        onClick={() => {
                          setActiveTab('memory');
                        }}
                        className="w-full mt-6 py-4 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold text-sm rounded-2xl border-b-4 border-indigo-900 active:translate-y-1 active:border-b-0 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/20"
                      >
                        <Brain className="w-4 h-4" />
                        Jogar Jogo da Memória!
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* VIEW B: MEMORY MATCHING GAME */}
            {activeTab === 'memory' && (
              <MemoryGame 
                onAwardXPAndCoins={(xp, coins, lessonId, score) => handleAwardXPAndCoins(xp, coins, lessonId, score)}
                onGoBack={() => { setActiveTab('lessons'); setSelectedLesson(null); }}
              />
            )}

            {/* VIEW C: AI SPEAKING PRACTICE CHAT */}
            {activeTab === 'chat' && (
              <AIPractice 
                profile={activeProfile}
                preferredAccent={parentConfig.preferredAccent}
                onAwardXPAndCoins={(xp, coins) => handleAwardXPAndCoins(xp, coins)}
                onGoBack={() => setActiveTab('lessons')}
              />
            )}

            {/* VIEW D: EDIT PROFILE / AVATAR SHOP */}
            {activeTab === 'avatar' && (
              <AvatarView 
                profile={activeProfile}
                onUpdateProfile={(fields) => handleSaveProfile(fields)}
              />
            )}

          </main>

          {/* Parent Console Modal Popup */}
          {showParentConsole && (
            <ParentConsole 
              schedules={schedules}
              parentConfig={parentConfig}
              profiles={profiles}
              progressList={progressList}
              onAddSchedule={handleAddNewSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              onSyncGoogleCalendar={handleSyncToGoogle}
              onUpdateConfig={handleUpdateConfig}
              onSaveProfile={handleSaveProfile}
              onClose={() => setShowParentConsole(false)}
              userEmail={currentUser?.email || 'online_family_admin'}
              onExportData={handleExportData}
              onDeleteAccount={handleDeleteAccount}
            />
          )}

        </div>
      )}

      {/* Rodapé com dados da empresa e links legais (todas as telas) */}
      <SiteFooter />

      <CookieBanner />
      {legalPage && <LegalPageModal page={legalPage} onClose={closeLegalPage} />}
    </div>
  );
}
