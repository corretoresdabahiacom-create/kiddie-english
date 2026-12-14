/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChildProfile, Message } from '../types';
import { AVATARS } from '../data';
import { auth } from '../firebase';
import { 
  Send, Sparkles, Volume2, Globe, ArrowLeft, Coins, Award, 
  RefreshCw, Smile, Loader2, HelpCircle 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AIPracticeProps {
  profile: ChildProfile;
  preferredAccent: string;
  onAwardXPAndCoins: (xp: number, coins: number) => void;
  onGoBack: () => void;
}

export const AIPractice: React.FC<AIPracticeProps> = ({
  profile,
  preferredAccent,
  onAwardXPAndCoins,
  onGoBack
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [translationMap, setTranslationMap] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeAvatar = AVATARS.find(a => a.id === profile.avatarId) || AVATARS[0];

  // Starter quick conversation suggestions for kids
  const quickPhrases = [
    { text: "Hello! How are you?", pt: "Olá! Como vai você?" },
    { text: "My name is " + profile.name, pt: "Meu nome é " + profile.name },
    { text: "I love animals!", pt: "Eu amo animais!" },
    { text: "What is your favorite color?", pt: "Qual é a sua cor favorita?" },
    { text: "Let's play a game!", pt: "Vamos jogar um jogo!" }
  ];

  // Initial greeting from AI
  useEffect(() => {
    const speakInitial = async () => {
      const initialText = `Hello ${profile.name}! I am ${activeAvatar.name}. Let's practice speaking English together! What is your favorite toy?`;
      const initialMsg: Message = {
        id: 'init',
        sender: 'ai',
        text: initialText,
        translation: `Olá ${profile.name}! Eu sou o ${activeAvatar.name}. Vamos praticar falar inglês juntos! Qual é o seu brinquedo favorito?`,
        timestamp: new Date()
      };
      setMessages([initialMsg]);
      // Wait slightly and play voice
      setTimeout(() => speakEnglish(initialText), 600);
    };
    speakInitial();
  }, [profile.id]);

  useEffect(() => {
    // Scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakEnglish = (text: string) => {
    try {
      const cleanText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '');
      const speech = new SpeechSynthesisUtterance(cleanText);
      speech.lang = 'en-US';
      speech.rate = 0.85; // slightly slower for children
      window.speechSynthesis.speak(speech);
    } catch (e) {
      console.warn('Speech synthesis unsupported', e);
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Map message history for the LLM
      const historyPayload = messages.map(m => ({
        role: m.sender === 'ai' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      // Call server proxy endpoint to interact with Gemini securely
      // O servidor só atende responsáveis logados
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) {
        throw new Error('Sessão expirada. Entre de novo.');
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          accent: preferredAccent,
          childName: profile.name,
          avatarName: activeAvatar.name
        })
      });

      if (!response.ok) {
        throw new Error('Falha na resposta do servidor.');
      }

      const data = await response.json();

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text,
        translation: data.translation,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
      speakEnglish(data.text);

      // Reward child: 5 XP and 2 Coins per message
      onAwardXPAndCoins(5, 2);
      
      // Fun mini particle effect on successful reply
      confetti({
        particleCount: 15,
        spread: 30,
        origin: { y: 0.85 },
        colors: ['#06b6d4', '#a855f7']
      });

    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "Oh! I had a little technical hiccup. Could you say that again?",
        translation: "Ah! Tive um pequeno soluço técnico. Você poderia falar de novo?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPhraseClick = (phraseText: string) => {
    handleSendMessage(phraseText);
  };

  const toggleTranslation = (id: string) => {
    setTranslationMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleClearChat = () => {
    if (confirm('Deseja reiniciar a conversa?')) {
      const initialText = `Hello again! Let's start a brand new conversation! What animal do you like?`;
      setMessages([
        {
          id: 're-init',
          sender: 'ai',
          text: initialText,
          translation: `Olá novamente! Vamos começar uma conversa novinha em folha! Qual animal você gosta?`,
          timestamp: new Date()
        }
      ]);
      speakEnglish(initialText);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col h-[75vh] animate-fade-in" id="ai-practice-container">
      {/* Active Conversation Top Bar */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-slate-100 rounded-t-[2rem]">
        <button
          onClick={onGoBack}
          className="flex items-center gap-1 text-sm font-black text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{activeAvatar.icon}</span>
          <div className="text-left">
            <h4 className="font-extrabold text-slate-800 text-sm">{activeAvatar.name}</h4>
            <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              Sotaque: {preferredAccent}
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
          title="Recomeçar conversa"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Messages Board */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/50 space-y-4" id="chat-messages-board">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';
          const showTrans = translationMap[msg.id];
          return (
            <div 
              key={msg.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${isAI ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
            >
              {/* Profile/Bot icon */}
              <div className="w-8 h-8 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-lg select-none">
                {isAI ? activeAvatar.icon : '✨'}
              </div>

              <div>
                <div 
                  className={`p-4 rounded-3xl relative text-sm font-semibold shadow-sm leading-relaxed ${
                    isAI 
                      ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' 
                      : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Bilingual translation drawer */}
                  {isAI && msg.translation && showTrans && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-xs text-indigo-600 font-bold animate-fade-in flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      {msg.translation}
                    </div>
                  )}

                  {/* AI sound/pronunciation speaking controls */}
                  {isAI && (
                    <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-slate-100/50">
                      <button
                        onClick={() => speakEnglish(msg.text)}
                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 transition-all"
                        title="Ouvir pronúncia"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      
                      {msg.translation && (
                        <button
                          onClick={() => toggleTranslation(msg.id)}
                          className={`p-1.5 rounded-lg transition-all text-xs font-black flex items-center gap-1 ${
                            showTrans 
                              ? 'bg-indigo-50 text-indigo-600' 
                              : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                          }`}
                          title="Mostrar tradução"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          {showTrans ? "Esconder Tradução" : "Ver Tradução"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 block px-2">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2.5 text-slate-400 font-bold text-xs mr-auto pl-2">
            <span className="text-xl animate-spin">⚙️</span>
            <span>{activeAvatar.name} está pensando em inglês...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Phrase Buttons list */}
      <div className="bg-white px-4 pt-4 border-t border-slate-100 flex gap-2 overflow-x-auto pb-2 scrollbar-none" id="quick-replies-rack">
        {quickPhrases.map((phrase, index) => (
          <button
            key={index}
            onClick={() => handleQuickPhraseClick(phrase.text)}
            disabled={loading}
            className="flex-shrink-0 bg-slate-50 hover:bg-purple-50 hover:text-purple-600 border border-slate-200 text-slate-600 font-extrabold text-xs py-2 px-3.5 rounded-2xl transition-all"
          >
            {phrase.text}
            <span className="block text-[9px] text-slate-400 font-semibold">{phrase.pt}</span>
          </button>
        ))}
      </div>

      {/* Main chat entry console */}
      <div className="p-4 bg-white rounded-b-[2rem] border-t border-slate-100 flex items-center gap-3">
        <input 
          type="text"
          maxLength={500}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSendMessage(inputText);
          }}
          placeholder="Digite em inglês para praticar... (Ex: I like dogs)"
          disabled={loading}
          className="flex-1 bg-slate-50 border-2 border-slate-100 focus:border-purple-300 rounded-2xl py-3 px-4 font-bold text-slate-700 focus:outline-none disabled:bg-slate-100"
        />

        <button
          onClick={() => handleSendMessage(inputText)}
          disabled={loading || !inputText.trim()}
          className="p-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl border-b-4 border-purple-800 active:translate-y-0.5 active:border-b-0 transition-all disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 disabled:transform-none"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
