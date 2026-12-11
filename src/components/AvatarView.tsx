/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChildProfile } from '../types';
import { AVATARS } from '../data';
import { Sparkles, Trophy, Coins, Star, Brush, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AvatarViewProps {
  profile: ChildProfile;
  onUpdateProfile: (profile: Partial<ChildProfile>) => void;
}

export const AvatarView: React.FC<AvatarViewProps> = ({ profile, onUpdateProfile }) => {
  const [selectedAvatarId, setSelectedAvatarId] = useState(profile.avatarId);
  const [selectedColor, setSelectedColor] = useState(profile.avatarColor || '#a855f7');
  const [activeTitle, setActiveTitle] = useState('Super Kiddie');

  const avatarColors = [
    { name: 'Roxo Estelar', value: '#a855f7' },
    { name: 'Ciano Cósmico', value: '#06b6d4' },
    { name: 'Rosa Chiclete', value: '#ec4899' },
    { name: 'Amarelo Solar', value: '#eab308' },
    { name: 'Esmeralda Mágica', value: '#10b981' },
    { name: 'Abóbora Divertida', value: '#f97316' },
  ];

  const kidTitles = [
    { title: 'Super Kiddie', cost: 0, unlocked: true },
    { title: 'English Master', cost: 50, unlocked: profile.coins >= 50 },
    { title: 'Word Wizard', cost: 100, unlocked: profile.coins >= 100 },
    { title: 'Jungle Explorer', cost: 150, unlocked: profile.coins >= 150 },
    { title: 'Galactic Scholar', cost: 200, unlocked: profile.coins >= 200 },
  ];

  const currentAvatar = AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];

  const handleSaveAvatar = () => {
    onUpdateProfile({
      avatarId: selectedAvatarId,
      avatarColor: selectedColor,
    });
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: [selectedColor, '#2563eb', '#f59e0b']
    });
  };

  const handleSelectTitle = (title: string, cost: number) => {
    if (profile.coins >= cost) {
      setActiveTitle(title);
      if (cost > 0) {
        onUpdateProfile({
          coins: profile.coins - cost
        });
      }
      confetti({
        particleCount: 50,
        spread: 40,
        colors: ['#eab308', '#f97316']
      });
    }
  };

  const xpProgress = (profile.xp % 100);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 animate-fade-in" id="avatar-view-container">
      {/* Header Info Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel rounded-3xl p-6 flex items-center justify-between shadow-sm border border-white/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-500">
              <Trophy className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400">NÍVEL ATUAL</p>
              <h3 className="text-2xl font-extrabold text-slate-800">Level {profile.level}</h3>
            </div>
          </div>
          <div className="text-xs bg-amber-400/20 text-amber-700 font-bold px-3 py-1.5 rounded-xl">
            XP: {profile.xp}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-center shadow-sm border border-white/20 col-span-1 md:col-span-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-500 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-purple-500 fill-purple-500" />
              Progresso do Nível
            </span>
            <span className="text-sm font-bold text-purple-600">{xpProgress}/100 XP</span>
          </div>
          <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-1 border border-slate-200">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side - Interactive Preview Card */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div 
            className="w-full aspect-square rounded-[2rem] flex flex-col items-center justify-center relative p-8 transition-colors duration-500 shadow-xl overflow-hidden"
            style={{ 
              background: `radial-gradient(circle, rgba(255,255,255,0.9) 0%, ${selectedColor}33 100%)`,
              border: `3px solid ${selectedColor}`
            }}
          >
            {/* Ambient glows */}
            <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md rounded-2xl px-3 py-1.5 flex items-center gap-1.5 border border-white font-extrabold text-amber-500 shadow-sm">
              <Coins className="w-4 h-4 fill-amber-400" />
              {profile.coins}
            </div>

            {/* Speaking animation helper wrapper */}
            <div className="w-48 h-48 rounded-full flex items-center justify-center text-9xl relative select-none animate-bounce" style={{ animationDuration: '3s' }}>
              <div 
                className="absolute inset-0 rounded-full animate-ping opacity-10" 
                style={{ backgroundColor: selectedColor, animationDuration: '2.5s' }}
              />
              {currentAvatar.icon}
            </div>

            <div className="text-center mt-6 z-10">
              <span className="text-xs bg-purple-600 text-white font-extrabold px-3 py-1.5 rounded-full tracking-wider shadow-md">
                {activeTitle}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-800 mt-2">{profile.name}</h2>
              <p className="text-xs font-bold text-slate-500 mt-1 max-w-xs">{currentAvatar.description}</p>
            </div>
          </div>

          <button 
            onClick={handleSaveAvatar}
            className="w-full mt-4 py-4 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-2xl border-b-4 border-emerald-700 active:transform active:translate-y-1 active:border-b-0 transition-all flex items-center justify-center gap-2 text-lg shadow-lg"
          >
            <Brush className="w-5 h-5" />
            Salvar meu Novo Estilo!
          </button>
        </div>

        {/* Right Side - Customization Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Select Companion */}
          <div className="glass-panel-heavy rounded-[2rem] p-6 shadow-sm border border-white">
            <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-500" />
              1. Escolha seu Mascote
            </h3>
            <div className="grid grid-cols-5 gap-3">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar.id}
                  onClick={() => setSelectedAvatarId(avatar.id)}
                  className={`aspect-square rounded-2xl flex items-center justify-center text-4xl transition-all relative ${
                    selectedAvatarId === avatar.id 
                      ? 'bg-white border-4 scale-110 shadow-md ring-2 ring-purple-400' 
                      : 'bg-slate-50 border-2 border-slate-200 hover:bg-white hover:border-purple-300'
                  }`}
                  title={avatar.name}
                >
                  {avatar.icon}
                  {selectedAvatarId === avatar.id && (
                    <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white rounded-full p-0.5">
                      <ShieldCheck className="w-3 h-3 fill-emerald-500" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Choose Aura Theme Color */}
          <div className="glass-panel-heavy rounded-[2rem] p-6 shadow-sm border border-white">
            <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-4">
              <Brush className="w-5 h-5 text-purple-500" />
              2. Cor da sua Aura
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {avatarColors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setSelectedColor(color.value)}
                  className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all border-2 ${
                    selectedColor === color.value 
                      ? 'bg-white border-purple-500 scale-105 shadow-md' 
                      : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-purple-300'
                  }`}
                >
                  <div 
                    className="w-6 h-6 rounded-full shadow-inner border border-black/10" 
                    style={{ backgroundColor: color.value }}
                  />
                  <span className="text-[10px] font-bold text-slate-600 truncate max-w-full">
                    {color.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Titles Shop */}
          <div className="glass-panel-heavy rounded-[2rem] p-6 shadow-sm border border-white">
            <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-indigo-500" />
              3. Títulos Honorários (Unlocks)
            </h3>
            <div className="space-y-2.5">
              {kidTitles.map((item) => {
                const isActive = activeTitle === item.title;
                const canAfford = profile.coins >= item.cost;
                return (
                  <div 
                    key={item.title}
                    className={`flex items-center justify-between p-3.5 rounded-2xl transition-all border-2 ${
                      isActive 
                        ? 'bg-purple-50 border-purple-400 shadow-sm' 
                        : 'bg-slate-50/50 border-slate-100 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">🏆</span>
                      <div>
                        <h4 className="font-extrabold text-slate-800">{item.title}</h4>
                        <p className="text-[10px] text-slate-500 font-bold">
                          {item.cost === 0 ? 'Disponível para todos' : `Custa ${item.cost} Moedas`}
                        </p>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="text-xs font-black text-purple-600 bg-purple-100 py-1.5 px-3.5 rounded-xl">
                        Ativado
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSelectTitle(item.title, item.cost)}
                        disabled={!canAfford}
                        className={`py-1.5 px-3.5 rounded-xl font-black text-xs transition-all ${
                          canAfford
                            ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-b-2 border-amber-600 active:translate-y-0.5 active:border-b-0'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {item.cost === 0 ? 'Usar' : 'Comprar'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
