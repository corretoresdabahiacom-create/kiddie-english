/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ParentConfig, StudySchedule, ChildProfile, LessonProgress } from '../types';
import { 
  X, Settings, Calendar, Bell, Sliders, Volume2, Plus, Trash2, 
  CalendarClock, Users, Award, BookOpen, Check, RefreshCw,
  ShieldCheck, Download
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ParentConsoleProps {
  schedules: StudySchedule[];
  parentConfig: ParentConfig;
  profiles: ChildProfile[];
  progressList: LessonProgress[];
  onAddSchedule: (time: string, days: string[], title: string) => void;
  onDeleteSchedule: (id: string) => void;
  onSyncGoogleCalendar: (id: string) => Promise<boolean>;
  onUpdateConfig: (config: ParentConfig) => void;
  onSaveProfile: (profile: Partial<ChildProfile>) => void;
  onClose: () => void;
  userEmail: string;
  onExportData: () => void;
  onDeleteAccount: () => Promise<boolean>;
}

export const ParentConsole: React.FC<ParentConsoleProps> = ({
  schedules,
  parentConfig,
  profiles,
  progressList,
  onAddSchedule,
  onDeleteSchedule,
  onSyncGoogleCalendar,
  onUpdateConfig,
  onSaveProfile,
  onClose,
  userEmail,
  onExportData,
  onDeleteAccount
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'settings'>('overview');
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('16:00');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [editingGoal, setEditingGoal] = useState(parentConfig.dailyGoalMinutes);
  const [syncingMap, setSyncingMap] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccountClick = async () => {
    const typed = window.prompt(
      'Isto apaga para sempre os perfis das crianças, o progresso, os lembretes e a sua conta. ' +
      'Eventos já criados na sua Google Agenda continuam lá.\n\nPara confirmar, digite EXCLUIR:'
    );
    if (typed?.trim().toUpperCase() !== 'EXCLUIR') return;
    setDeleting(true);
    const ok = await onDeleteAccount();
    setDeleting(false);
    if (ok) {
      alert('Pronto. Seus dados e os dados das crianças foram excluídos.');
    } else {
      alert('Não foi possível excluir agora. Tente de novo ou escreva para o contato do encarregado de dados no rodapé.');
    }
  };

  const daysOfWeek = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  const daysPtMap: Record<string, string> = {
    'Sunday': 'Dom', 'Monday': 'Seg', 'Tuesday': 'Ter', 'Wednesday': 'Qua',
    'Thursday': 'Qui', 'Friday': 'Sex', 'Saturday': 'Sáb'
  };

  const handleToggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleAddScheduleClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || selectedDays.length === 0) {
      alert('Por favor, preencha o título e selecione pelo menos um dia da semana!');
      return;
    }
    onAddSchedule(newTime, selectedDays, newTitle);
    setNewTitle('');
    setSelectedDays([]);
  };

  const handleSyncToGoogleClick = async (id: string) => {
    setSyncingMap(prev => ({ ...prev, [id]: true }));
    try {
      const success = await onSyncGoogleCalendar(id);
      if (success) {
        alert('Sincronizado com sucesso na sua Google Agenda!');
      } else {
        alert('Falha na sincronização. Certifique-se de conectar sua Conta Google no login.');
      }
    } catch (e) {
      alert('Erro inesperado ao sincronizar com Google Agenda.');
    } finally {
      setSyncingMap(prev => ({ ...prev, [id]: false }));
    }
  };

  // Process data for charts
  const progressData = profiles.map(profile => {
    const completions = progressList.filter(p => p.profileId === profile.id && p.completed);
    const avgScore = completions.length > 0 
      ? Math.round(completions.reduce((sum, item) => sum + item.score, 0) / completions.length)
      : 0;
    
    return {
      name: profile.name,
      'Lições Completas': completions.length,
      'Média de Pontos': avgScore
    };
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6" id="parent-console-overlay">
      <div className="bg-white rounded-[2.5rem] w-full max-w-5xl h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100" id="parent-console-card">
        
        {/* Header bar */}
        <div className="p-6 md:px-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
              <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800">Painel de Controle dos Pais</h2>
              <p className="text-xs font-bold text-slate-400">Configurações para: <span className="text-indigo-600 font-black">{userEmail}</span></p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-8 border-b border-slate-100 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 px-4 font-black text-xs tracking-wider border-b-3 transition-all flex items-center gap-1.5 ${
              activeTab === 'overview' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            VISÃO GERAL DO ESTUDO
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-3.5 px-4 font-black text-xs tracking-wider border-b-3 transition-all flex items-center gap-1.5 ${
              activeTab === 'schedule' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Calendar className="w-4 h-4" />
            CRONOGRAMA & REMINDERS
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3.5 px-4 font-black text-xs tracking-wider border-b-3 transition-all flex items-center gap-1.5 ${
              activeTab === 'settings' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Sliders className="w-4 h-4" />
            CONFIGURAÇÕES GERAIS
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8" id="parent-console-tab-content">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6" id="tab-overview">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50/50 border border-indigo-100 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-indigo-600 uppercase">Perfis de Alunos</span>
                    <Users className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 mt-3">{profiles.length}</h3>
                  <p className="text-[11px] font-bold text-slate-500 mt-1">Crianças acompanhando lições e jogos.</p>
                </div>

                <div className="bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-100 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-emerald-600 uppercase">Lições Praticadas</span>
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 mt-3">
                    {progressList.filter(p => p.completed).length}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-500 mt-1">Desafios concluídos com sucesso.</p>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-100 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-amber-600 uppercase">Schedules Ativos</span>
                    <CalendarClock className="w-5 h-5 text-amber-500" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 mt-3">{schedules.length}</h3>
                  <p className="text-[11px] font-bold text-slate-500 mt-1">Lembretes recorrentes agendados.</p>
                </div>
              </div>

              {/* Progress Chart */}
              <div className="border border-slate-100 bg-slate-50/30 rounded-3xl p-6">
                <h4 className="text-sm font-black text-slate-500 tracking-wide uppercase mb-6 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-600" />
                  Desempenho por Filho
                </h4>
                {progressData.length > 0 ? (
                  <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} fontWeight="bold" />
                        <YAxis stroke="#64748b" fontSize={11} fontWeight="bold" />
                        <Tooltip />
                        <Bar dataKey="Lições Completas" fill="#6366f1" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="Média de Pontos" fill="#10b981" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 font-bold text-sm">
                    Nenhum dado estatístico gerado ainda. Complete os jogos de memória ou converse com o robô!
                  </div>
                )}
              </div>

              {/* List of profiles with statistics */}
              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-600">Alunos e Desempenho de XP</h4>
                {profiles.map(p => {
                  const completions = progressList.filter(item => item.profileId === p.id && item.completed);
                  return (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl bg-white p-2 rounded-2xl shadow-sm border border-slate-100">{p.avatarId === 'robot' ? '🤖' : p.avatarId === 'kitty' ? '🐱' : p.avatarId === 'teddy' ? '🧸' : p.avatarId === 'unicorn' ? '🦄' : '🦖'}</span>
                        <div>
                          <h5 className="font-extrabold text-slate-800">{p.name}</h5>
                          <p className="text-[10px] text-slate-500 font-black">NÍVEL {p.level} • {p.xp} XP total • {p.coins} Moedas</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-slate-500 bg-white border border-slate-100 px-3 py-1.5 rounded-xl">
                        {completions.length} lições completas
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: SCHEDULE */}
          {activeTab === 'schedule' && (
            <div className="space-y-6" id="tab-schedule">
              {/* Creator form */}
              <form onSubmit={handleAddScheduleClick} className="glass-panel rounded-3xl p-6 border border-slate-200">
                <h4 className="font-black text-slate-800 text-base mb-4 flex items-center gap-1.5">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                  Agendar Novo Horário de Estudo
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 text-xs font-black mb-1.5">TÍTULO DO COMPROMISSO</label>
                    <input 
                      type="text"
                      placeholder="Ex: Hora de Falar Inglês"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 rounded-2xl py-3 px-4 font-bold text-slate-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-black mb-1.5">HORÁRIO (UTC/LOCAL)</label>
                    <input 
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 rounded-2xl py-3 px-4 font-bold text-slate-700 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Day selector */}
                <div className="mt-4">
                  <label className="block text-slate-400 text-xs font-black mb-2">REPETIR NOS SEGUINTES DIAS</label>
                  <div className="flex flex-wrap gap-2">
                    {daysOfWeek.map((day) => {
                      const isSelected = selectedDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleDay(day)}
                          className={`py-2 px-3.5 rounded-xl text-xs font-black border transition-all ${
                            isSelected 
                              ? 'bg-indigo-600 text-white border-indigo-700' 
                              : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                          }`}
                        >
                          {daysPtMap[day]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button 
                  type="submit"
                  className="mt-6 w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl border-b-4 border-indigo-800 active:translate-y-0.5 active:border-b-0 transition-all text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10"
                >
                  <Plus className="w-4 h-4" />
                  Salvar Compromisso de Estudo
                </button>
              </form>

              {/* Active Schedules List */}
              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-600 flex items-center gap-1">
                  <CalendarClock className="w-4 h-4 text-slate-400" />
                  Compromissos Semanais Agendados
                </h4>
                {schedules.length > 0 ? (
                  schedules.map((sched) => (
                    <div key={sched.id} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-extrabold text-slate-800 text-base">{sched.title}</h5>
                          <span className="text-xs bg-indigo-100 text-indigo-700 font-extrabold px-2 py-0.5 rounded-lg">
                            {sched.time}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {sched.days.map(d => (
                            <span key={d} className="text-[10px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">
                              {daysPtMap[d] || d}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleSyncToGoogleClick(sched.id)}
                          disabled={syncingMap[sched.id]}
                          className="flex-1 sm:flex-none py-2 px-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs rounded-xl flex items-center justify-center gap-1 border border-emerald-100 transition-all"
                        >
                          {syncingMap[sched.id] ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Sincronizando...
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Sincronizar Google Agenda
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => onDeleteSchedule(sched.id)}
                          className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-500 border border-rose-100 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-slate-400 font-bold text-sm bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                    Nenhum compromisso de estudo criado ainda. Agende um acima!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6" id="tab-settings">
              {/* Daily learning goal minutes */}
              <div className="glass-panel rounded-3xl p-6 border border-slate-200">
                <h4 className="font-black text-slate-800 text-base mb-2 flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-indigo-500" />
                  Meta Diária de Estudos
                </h4>
                <p className="text-xs text-slate-500 font-bold mb-4">Escolha o limite diário ideal para seus filhos praticarem inglês de forma saudável.</p>
                <div className="flex items-center gap-4">
                  <input 
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={editingGoal}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEditingGoal(val);
                      onUpdateConfig({ ...parentConfig, dailyGoalMinutes: val });
                    }}
                    className="flex-1 accent-indigo-600"
                  />
                  <span className="text-xl font-extrabold text-indigo-600 w-20 text-right">
                    {editingGoal} min
                  </span>
                </div>
              </div>

              {/* Speech Model Accent Preference */}
              <div className="glass-panel rounded-3xl p-6 border border-slate-200">
                <h4 className="font-black text-slate-800 text-base mb-2 flex items-center gap-1.5">
                  <Volume2 className="w-5 h-5 text-indigo-500" />
                  Sotaque de Inglês Preferencial (Preferred Accent)
                </h4>
                <p className="text-xs text-slate-500 font-bold mb-4">Mude o sotaque das falas da inteligência artificial tutor para auxiliar seu filho a se familiarizar com diferentes pronúncias.</p>
                <select 
                  value={parentConfig.preferredAccent}
                  onChange={(e) => {
                    onUpdateConfig({ ...parentConfig, preferredAccent: e.target.value });
                  }}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 px-4 text-slate-800 font-extrabold focus:outline-none focus:border-indigo-400"
                >
                  <option value="American Standard">American Standard (Estados Unidos - Geral)</option>
                  <option value="Southern US">American Southern (Sul dos Estados Unidos)</option>
                  <option value="British Classy">British Received Pronunciation (Reino Unido - Clássico)</option>
                  <option value="Australian Outback">Australian English (Austrália - Amigável)</option>
                  <option value="Canadian Chill">Canadian English (Canadá)</option>
                </select>
              </div>

              {/* Notification preferences */}
              <div className="glass-panel rounded-3xl p-6 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-base">Alertas por E-mail & Agenda</h4>
                    <p className="text-[11px] text-slate-500 font-bold">Enviar e-mails informativos quando as metas de estudo forem atingidas.</p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={parentConfig.notificationsEnabled}
                    onChange={() => {
                      onUpdateConfig({ ...parentConfig, notificationsEnabled: !parentConfig.notificationsEnabled });
                    }}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {/* Privacidade e dados (LGPD art. 18) */}
              <div className="glass-panel rounded-3xl p-6 border border-slate-200" id="privacy-data-panel">
                <h4 className="font-black text-slate-800 text-base mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-indigo-500" />
                  Privacidade e dados
                </h4>
                <p className="text-xs text-slate-500 font-bold mb-3">O que guardamos sobre sua família:</p>
                <ul className="list-disc pl-5 text-xs text-slate-600 font-semibold space-y-1 mb-4">
                  <li>Seu nome e e-mail da conta Google, e suas preferências deste painel.</li>
                  <li>De cada criança: apelido, avatar, XP, nível, moedas, lições concluídas e lembretes.</li>
                  <li>Mensagens da conversa com o tutor vão ao Google Gemini para gerar a resposta e não ficam guardadas.</li>
                  <li>Não usamos publicidade, analytics nem pixels.</li>
                </ul>
                {parentConfig.consentAcceptedAt && (
                  <p className="text-[11px] text-slate-400 font-bold mb-4">
                    Consentimento parental registrado em {new Date(parentConfig.consentAcceptedAt).toLocaleString('pt-BR')} (versão {parentConfig.consentVersion}).
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={onExportData}
                    className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Baixar meus dados
                  </button>
                  <button
                    onClick={handleDeleteAccountClick}
                    disabled={deleting}
                    className="flex-1 py-3 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    <Trash2 className="w-4 h-4" />
                    {deleting ? 'Excluindo...' : 'Excluir conta e todos os dados'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-3">
                  Excluir a conta também revoga o consentimento. Leia a{' '}
                  <a href="#/privacidade" className="text-indigo-600 underline">Política de Privacidade</a>.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
