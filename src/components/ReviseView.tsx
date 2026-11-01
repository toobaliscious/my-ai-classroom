import React, { useState, useEffect } from 'react';
import { Subject, Topic, Flashcard } from '../types';
import { generateTopicFlashcards } from '../services/api';
import { INITIAL_FLASHCARDS } from '../data/defaultCurricula';
import confetti from 'canvas-confetti';
import {
  Layers,
  RotateCw,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Volume2,
  RefreshCcw,
} from 'lucide-react';
import { VoiceSpeaker } from '../services/voice';

interface ReviseViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  onUpdateTopicMastery: (topicId: string, score: number, isWeak: boolean) => void;
}

export const ReviseView: React.FC<ReviseViewProps> = ({
  currentSubject,
  currentTopic,
  onUpdateTopicMastery,
}) => {
  const [cards, setCards] = useState<Flashcard[]>(INITIAL_FLASHCARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [loadingNewDeck, setLoadingNewDeck] = useState(false);
  const [deckCompleted, setDeckCompleted] = useState(false);

  // Ratings history in this session
  const [ratings, setRatings] = useState<Record<string, 'again' | 'hard' | 'good' | 'easy'>>({});

  useEffect(() => {
    setIsFlipped(false);
    setShowHint(false);
    setDeckCompleted(false);
  }, [currentIndex]);

  const activeCard = cards[currentIndex] || cards[0];

  // Flip card
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  // Generate AI deck for this specific topic
  const handleGenerateAIDeck = async () => {
    setLoadingNewDeck(true);
    try {
      const res = await generateTopicFlashcards({
        topic: currentTopic.title,
        subject: currentSubject.title,
        materialContext: currentSubject.materialContext,
      });

      if (res.cards && res.cards.length > 0) {
        setCards(res.cards);
        setCurrentIndex(0);
        setIsFlipped(false);
        setDeckCompleted(false);
        setRatings({});
      }
    } catch (err) {
      console.error('Failed to generate deck:', err);
    } finally {
      setLoadingNewDeck(false);
    }
  };

  // Rate card in spaced repetition
  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    const updatedRatings = { ...ratings, [activeCard.id]: rating };
    setRatings(updatedRatings);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setDeckCompleted(true);
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });

      // Calculate score
      const values = Object.values(updatedRatings);
      const goodCount = values.filter((v) => v === 'good' || v === 'easy').length;
      const mastery = Math.round((goodCount / cards.length) * 100);
      onUpdateTopicMastery(currentTopic.id, mastery, mastery < 70);
    }
  };

  // Read card aloud
  const speakCurrentCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = isFlipped ? activeCard.back : activeCard.front;
    VoiceSpeaker.speak(text, { lang: 'english' });
  };

  // Reset deck
  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setDeckCompleted(false);
    setRatings({});
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <Layers className="w-4 h-4 text-purple-600" />
            <span>Active Recall Flashcards</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {currentTopic.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Test your memory retention. Flip each card and rate your recall using spaced repetition.
          </p>
        </div>

        <button
          onClick={handleGenerateAIDeck}
          disabled={loadingNewDeck}
          className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs border border-purple-200 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 self-start sm:self-center"
        >
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span>{loadingNewDeck ? 'Generating...' : 'AI Generate Topic Cards'}</span>
        </button>
      </div>

      {/* Progress Bar & Counter */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
        <span>
          Card {currentIndex + 1} of {cards.length}
        </span>
        <div className="w-48 bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          ></div>
        </div>
        <span>{Math.round(((currentIndex + 1) / cards.length) * 100)}%</span>
      </div>

      {!deckCompleted ? (
        <>
          {/* 3D Flip Card Container */}
          <div
            onClick={handleFlip}
            className="perspective-1000 w-full min-h-[380px] sm:min-h-[420px] cursor-pointer group select-none"
          >
            <div
              className={`relative w-full min-h-[380px] sm:min-h-[420px] rounded-3xl transition-transform duration-500 transform-style-preserve-3d shadow-xl border overflow-hidden ${
                isFlipped
                  ? 'rotate-y-180 bg-slate-900 text-white border-purple-800'
                  : 'bg-white text-slate-900 border-purple-100'
              }`}
            >
              {/* Front Face */}
              <div
                className={`absolute inset-0 p-5 sm:p-8 rounded-3xl flex flex-col justify-between backface-hidden overflow-y-auto ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                {/* Front Top Bar */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold uppercase tracking-wider">
                    {activeCard.category || 'Core Concept'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={speakCurrentCard}
                      className="p-2 rounded-xl text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                      title="Listen question"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-slate-400 font-medium">Click card to reveal</span>
                  </div>
                </div>

                {/* Front Center Question */}
                <div className="py-6 my-auto text-center space-y-4">
                  <h3 className="text-lg sm:text-2xl font-extrabold text-slate-800 leading-snug break-words">
                    {activeCard.front}
                  </h3>

                  {showHint && activeCard.hint && (
                    <div className="inline-block p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium animate-in fade-in max-w-md mx-auto break-words">
                      💡 <strong>Hint:</strong> {activeCard.hint}
                    </div>
                  )}
                </div>

                {/* Front Bottom */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint(!showHint);
                    }}
                    className="hover:text-purple-600 font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>

                  <div className="flex items-center gap-1 text-purple-600 font-bold group-hover:translate-x-1 transition-transform">
                    <span>Flip to see Answer</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              {/* Back Face */}
              <div
                className={`absolute inset-0 p-5 sm:p-8 rounded-3xl flex flex-col justify-between rotate-y-180 backface-hidden overflow-y-auto ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                {/* Back Top Bar */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-bold uppercase tracking-wider">
                    Model Exam Answer
                  </span>
                  <button
                    onClick={speakCurrentCard}
                    className="p-2 rounded-xl text-purple-300 hover:text-white hover:bg-white/10 transition-colors"
                    title="Listen answer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Back Center Answer */}
                <div className="py-4 my-auto space-y-4">
                  <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed whitespace-pre-line break-words">
                    {activeCard.back}
                  </p>

                  {/* Roman Urdu Memory Hook */}
                  {activeCard.romanUrduHook && (
                    <div className="p-3.5 rounded-2xl bg-purple-950/70 border border-purple-500/40 text-xs sm:text-sm text-purple-200 leading-relaxed break-words">
                      <span className="font-bold text-amber-300 block mb-1">
                        🎯 Roman Urdu Memory Hook:
                      </span>
                      "{activeCard.romanUrduHook}"
                    </div>
                  )}
                </div>

                {/* Back Bottom */}
                <div className="text-center text-xs text-purple-300/80 pt-2 border-t border-purple-800">
                  Rate your recall speed below to schedule spaced repetition:
                </div>
              </div>
            </div>
          </div>

          {/* Spaced Repetition Rating Buttons */}
          {isFlipped && (
            <div className="grid grid-cols-4 gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <button
                onClick={() => handleRate('again')}
                className="py-3 px-2 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-xs flex flex-col items-center gap-1 transition-all shadow-xs cursor-pointer hover:scale-105"
              >
                <span>Again</span>
                <span className="text-[10px] font-normal text-rose-600">&lt; 1 min</span>
              </button>

              <button
                onClick={() => handleRate('hard')}
                className="py-3 px-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs flex flex-col items-center gap-1 transition-all shadow-xs cursor-pointer hover:scale-105"
              >
                <span>Hard</span>
                <span className="text-[10px] font-normal text-amber-600">6 mins</span>
              </button>

              <button
                onClick={() => handleRate('good')}
                className="py-3 px-2 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold text-xs flex flex-col items-center gap-1 transition-all shadow-xs cursor-pointer hover:scale-105"
              >
                <span>Good</span>
                <span className="text-[10px] font-normal text-blue-600">1 day</span>
              </button>

              <button
                onClick={() => handleRate('easy')}
                className="py-3 px-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs flex flex-col items-center gap-1 transition-all shadow-xs cursor-pointer hover:scale-105"
              >
                <span>Easy</span>
                <span className="text-[10px] font-normal text-emerald-600">4 days</span>
              </button>
            </div>
          )}

          {/* Bottom Card Navigation */}
          <div className="flex items-center justify-between text-xs pt-2">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleFlip}
              className="text-purple-700 font-bold hover:underline cursor-pointer"
            >
              {isFlipped ? 'Show Question' : 'Show Answer'}
            </button>

            <button
              onClick={() => setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1))}
              disabled={currentIndex === cards.length - 1}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      ) : (
        /* Deck Finished Card */
        <div className="bg-white rounded-3xl p-8 border border-purple-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center font-bold text-2xl shadow-inner">
            🎉
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900">Deck Completed!</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Shabash! You've reviewed all active recall flashcards for "{currentTopic.title}". Your memory pathways for this university topic are significantly reinforced.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={handleRestart}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" />
              <span>Review Again</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
