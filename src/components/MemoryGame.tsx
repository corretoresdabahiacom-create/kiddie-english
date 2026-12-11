/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Lesson, WordItem } from '../types';
import { LESSONS } from '../data';
import { Brain, Trophy, Coins, RefreshCw, Volume2, ArrowLeft, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MemoryGameProps {
  onAwardXPAndCoins: (xp: number, coins: number, lessonId: string, score: number) => void;
  onGoBack: () => void;
}

interface Card {
  id: string;
  wordId: string;
  type: 'word' | 'translation';
  content: string;
  image: string;
  pronunciation?: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ onAwardXPAndCoins, onGoBack }) => {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [stats, setStats] = useState({ flips: 0, matches: 0 });
  const [isWon, setIsWon] = useState(false);
  const [canFlip, setCanFlip] = useState(true);

  // Initialize cards when a lesson is chosen
  const startNewGame = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsWon(false);
    setFlippedIds([]);
    setStats({ flips: 0, matches: 0 });
    setCanFlip(true);

    const generatedCards: Card[] = [];
    lesson.words.forEach((word, idx) => {
      // Card 1: The English word (with emoji)
      generatedCards.push({
        id: `${word.word}-eng-${idx}`,
        wordId: word.word,
        type: 'word',
        content: word.word,
        image: word.image,
        pronunciation: word.pronunciation,
        isFlipped: false,
        isMatched: false
      });

      // Card 2: The Portuguese translation (no emoji to make it a memory challenge!)
      generatedCards.push({
        id: `${word.word}-pt-${idx}`,
        wordId: word.word,
        type: 'translation',
        content: word.translation,
        image: '❓',
        isFlipped: false,
        isMatched: false
      });
    });

    // Shuffle cards
    const shuffled = [...generatedCards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
  };

  const speakWord = (word: string) => {
    try {
      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = 'en-US';
      speech.rate = 0.85;
      window.speechSynthesis.speak(speech);
    } catch (e) {
      console.warn('Speech synthesis not fully supported');
    }
  };

  const handleCardClick = (cardId: string) => {
    if (!canFlip) return;
    const clickedCard = cards.find(c => c.id === cardId);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    // Flip the clicked card
    const updatedCards = cards.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    );
    setCards(updatedCards);

    const nextFlippedIds = [...flippedIds, cardId];
    setFlippedIds(nextFlippedIds);

    // Speak English words when flipped
    if (clickedCard.type === 'word') {
      speakWord(clickedCard.content);
    }

    if (nextFlippedIds.length === 2) {
      setCanFlip(false);
      setStats(prev => ({ ...prev, flips: prev.flips + 1 }));
      checkForMatch(nextFlippedIds, updatedCards);
    }
  };

  const checkForMatch = (currentFlipped: string[], currentCards: Card[]) => {
    const [id1, id2] = currentFlipped;
    const card1 = currentCards.find(c => c.id === id1)!;
    const card2 = currentCards.find(c => c.id === id2)!;

    if (card1.wordId === card2.wordId) {
      // It's a MATCH!
      setTimeout(() => {
        setCards(prevCards => 
          prevCards.map(c => 
            c.id === id1 || c.id === id2 
              ? { ...c, isMatched: true, isFlipped: true } 
              : c
          )
        );
        setFlippedIds([]);
        setStats(prev => {
          const updatedMatches = prev.matches + 1;
          const totalPairs = currentCards.length / 2;
          if (updatedMatches === totalPairs) {
            handleGameWin();
          }
          return { ...prev, matches: updatedMatches };
        });
        setCanFlip(true);
      }, 500);
    } else {
      // Not a match, flip back
      setTimeout(() => {
        setCards(prevCards => 
          prevCards.map(c => 
            c.id === id1 || c.id === id2 
              ? { ...c, isFlipped: false } 
              : c
          )
        );
        setFlippedIds([]);
        setCanFlip(true);
      }, 1200);
    }
  };

  const handleGameWin = () => {
    setIsWon(true);
    // Award 30 XP and 20 Coins
    onAwardXPAndCoins(30, 20, selectedLesson?.id || 'unknown', 100);
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 animate-fade-in" id="memory-game-container">
      {/* 1. Lesson Selection Mode */}
      {!selectedLesson ? (
        <div className="text-center py-6" id="lesson-selection-view">
          <div className="max-w-md mx-auto mb-8">
            <span className="text-4xl">🧠</span>
            <h2 className="text-3xl font-extrabold text-slate-800 mt-2">Jogo da Memória</h2>
            <p className="text-slate-500 font-bold mt-1.5 text-sm">Escolha uma lição abaixo para embaralhar as cartas e praticar sua memória e vocabulário!</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {LESSONS.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => startNewGame(lesson)}
                className="glass-panel hover:scale-[1.03] active:scale-95 transition-all text-left p-6 rounded-3xl group shadow-sm hover:shadow-md border border-slate-200"
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-4xl bg-slate-100 rounded-2xl p-2.5 group-hover:scale-110 transition-transform">
                    {lesson.icon}
                  </span>
                  <div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      lesson.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {lesson.difficulty}
                    </span>
                    <h3 className="font-extrabold text-slate-800 text-lg mt-1">{lesson.title}</h3>
                  </div>
                </div>
                <p className="text-slate-500 font-bold text-xs mt-3.5 leading-relaxed">
                  {lesson.description}
                </p>
                <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-slate-100 text-[11px] font-black text-slate-400 group-hover:text-purple-600 transition-colors">
                  <span>{lesson.words.length * 2} CARTAS</span>
                  <span>JOGAR AGORA →</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* 2. Active Match Game Mode */
        <div id="active-game-view">
          {/* Game Subheader Controls */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
            <button
              onClick={() => setSelectedLesson(null)}
              className="flex items-center gap-1 text-sm font-black text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Outras Lições
            </button>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-bold text-slate-600">Jogadas: {stats.flips}</span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-bold text-slate-600">Acertos: {stats.matches} / {selectedLesson.words.length}</span>
              </div>
            </div>

            <button
              onClick={() => startNewGame(selectedLesson)}
              className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-2xl flex items-center gap-1.5 transition-all border border-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Recomeçar
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 md:gap-5 perspective py-4">
            {cards.map((card) => {
              const showBack = !card.isFlipped && !card.isMatched;
              return (
                <div
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  className={`aspect-square relative cursor-pointer transform transition-all duration-500 preserve-3d select-none ${
                    card.isMatched ? 'opacity-85 scale-95' : 'hover:scale-[1.04]'
                  }`}
                  style={{ transform: showBack ? 'rotateY(180deg)' : 'none' }}
                >
                  {/* Card Front Side (Visible/Flipped) */}
                  <div className="absolute inset-0 bg-white border-3 border-purple-300 rounded-3xl p-3 flex flex-col items-center justify-center text-center backface-hidden shadow-sm">
                    {card.type === 'word' ? (
                      <>
                        <span className="text-3xl md:text-4xl mb-1">{card.image}</span>
                        <span className="text-sm md:text-base font-extrabold text-slate-800">{card.content}</span>
                        {card.pronunciation && (
                          <span className="text-[10px] font-bold text-purple-500 font-mono mt-0.5">{card.pronunciation}</span>
                        )}
                        <button 
                          onClick={(e) => { e.stopPropagation(); speakWord(card.content); }}
                          className="mt-1 p-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-600"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-sm md:text-base font-extrabold text-slate-700">{card.content}</span>
                        <span className="text-[9px] bg-slate-100 text-slate-400 font-black px-2 py-0.5 rounded-md mt-2">Traduzido</span>
                      </>
                    )}
                  </div>

                  {/* Card Back Side (Hidden) */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl flex flex-col items-center justify-center text-center backface-hidden rotate-y-180 shadow-md border-3 border-white">
                    <span className="text-2xl md:text-3xl font-black text-white/50">✨</span>
                    <span className="text-xs md:text-sm font-black text-white tracking-widest mt-1">KIDDIE</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Winning Modal */}
          {isWon && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" id="winning-modal">
              <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full text-center shadow-2xl border-4 border-amber-400 animate-bounce" style={{ animationDuration: '2s' }}>
                <span className="text-6xl">🎉</span>
                <h3 className="text-3xl font-black text-slate-800 mt-4">Parabéns!</h3>
                <p className="text-slate-500 font-bold mt-2 text-sm">Você completou o jogo da memória da lição com maestria!</p>

                {/* Score display */}
                <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex flex-col items-center justify-center">
                    <div className="flex items-center gap-1.5 text-amber-600 font-extrabold text-lg">
                      <Coins className="w-5 h-5 fill-amber-400" />
                      +20
                    </div>
                    <span className="text-[10px] text-amber-800 font-black">MOEDAS</span>
                  </div>

                  <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3 flex flex-col items-center justify-center">
                    <div className="flex items-center gap-1.5 text-purple-600 font-extrabold text-lg">
                      <Trophy className="w-5 h-5 fill-purple-300" />
                      +30
                    </div>
                    <span className="text-[10px] text-purple-800 font-black">PONTOS XP</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => startNewGame(selectedLesson)}
                    className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-2xl shadow-lg border-b-4 border-purple-800 active:translate-y-0.5 active:border-b-0 transition-all text-sm"
                  >
                    Jogar Novamente!
                  </button>
                  <button
                    onClick={() => setSelectedLesson(null)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all text-sm"
                  >
                    Escolher Outra Lição
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
