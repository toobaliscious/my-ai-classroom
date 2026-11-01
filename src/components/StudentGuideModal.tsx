import React, { useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Bot,
  Mic,
  Layers,
  Award,
  Sparkles,
  BookOpen,
  CheckCircle2,
  FileText,
  Volume2,
} from 'lucide-react';
import { StudyMode } from '../types';

interface StudentGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (mode: StudyMode) => void;
}

export const StudentGuideModal: React.FC<StudentGuideModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      badge: 'Step 1 of 4',
      title: 'University Syllabus & Structured Learning',
      subtitle: 'One Topic at a Time from Verified Course Notes',
      icon: BookOpen,
      iconColor: 'bg-purple-100 text-purple-700',
      description:
        'My AI Classroom organizes complex university curricula into bite-sized, digestible chapters and modular topics. You will never be overwhelmed by long walls of textbook text.',
      keyPoints: [
        'Pre-loaded with core courses (Operating Systems, Data Structures, AI Neural Networks).',
        'Upload your own university lecture slides (PDF, PPT, TXT) in the Upload Center.',
        'Track completed vs. pending topics and monitor mastery progress on your dashboard.',
      ],
      actionLabel: 'Explore Syllabus',
      actionMode: 'dashboard' as StudyMode,
    },
    {
      badge: 'Step 2 of 4',
      title: 'Professor Noor: Your Bilingual AI Instructor',
      subtitle: 'Conversational Roman Urdu + English Technical Terms',
      icon: Bot,
      iconColor: 'bg-indigo-100 text-indigo-700',
      description:
        'South Asian university students learn fastest when complex intuition is explained in everyday conversational Roman Urdu, while formulas, algorithms, code keywords, and definitions are kept strictly in English for exam success.',
      keyPoints: [
        'Switch anytime between Roman Urdu, Academic English, or Urdu Script (اردو).',
        'Toggle teaching styles: Friendly Mentor, Exam-Focused, Simplified ELI5, or Strict Professor.',
        'Spoken audio responses (TTS): Click the speaker button on any message to listen to the explanation.',
      ],
      actionLabel: 'Meet the AI Instructor',
      actionMode: 'learn' as StudyMode,
    },
    {
      badge: 'Step 3 of 4',
      title: 'Voice Viva Voce & Oral Answer Evaluation',
      subtitle: 'Speak Your Answers Out Loud & Get Graded',
      icon: Mic,
      iconColor: 'bg-amber-100 text-amber-700',
      description:
        'Practice for oral exams, lab viva, and semester finals by speaking your answers directly using the microphone button. Gemini listens and evaluates your response like a senior university professor.',
      keyPoints: [
        'Instant score out of 10 with letter grades (A+, A, B, Needs Review).',
        'Specific breakdown of conceptual strengths, gaps, and missing keywords.',
        '100% Gold-Standard Model Exam Answer designed to score full marks on written papers.',
      ],
      actionLabel: 'Try Voice Viva',
      actionMode: 'practice' as StudyMode,
    },
    {
      badge: 'Step 4 of 4',
      title: 'Active Recall, Mock Exams & Academic Medals',
      subtitle: '3D Flashcards, Timed Tests, and Memory Sheets',
      icon: Award,
      iconColor: 'bg-emerald-100 text-emerald-700',
      description:
        'Lock concepts into long-term memory before exam day using active recall science and earn academic honor medallions as you study.',
      keyPoints: [
        '3D Flip Flashcards with spaced repetition ratings and Roman Urdu memory hooks.',
        '10-Minute Timed University Mock Exams with instant grading report card.',
        'Compact 1-Page Memory Sheets with definitions, keywords, practical examples, and examiner tips.',
        'Earn XP, level up your Scholar Rank, and unlock the 7-Day Streak & Chapter Conqueror medals!',
      ],
      actionLabel: 'View Trophy Hall',
      actionMode: 'achievements' as StudyMode,
    },
  ];

  const active = steps[currentStep];
  const Icon = active.icon;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleJumpToFeature = () => {
    onClose();
    onNavigate(active.actionMode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-purple-100 relative overflow-hidden space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-purple-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                Student Quick-Start Guide
              </h2>
              <span className="text-[11px] font-semibold text-purple-700">
                How My AI Classroom Works
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Dots */}
        <div className="flex items-center justify-between gap-2">
          {steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                idx === currentStep
                  ? 'bg-purple-600'
                  : idx < currentStep
                  ? 'bg-emerald-500'
                  : 'bg-slate-200'
              }`}
            ></button>
          ))}
        </div>

        {/* Step Content */}
        <div className="space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${active.iconColor}`}
            >
              <Icon className="w-6 h-6" />
            </div>

            <div className="space-y-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 px-2 py-0.5 rounded-full bg-purple-50 border border-purple-100">
                {active.badge}
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {active.title}
              </h3>
              <p className="text-xs font-semibold text-purple-700">{active.subtitle}</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {active.description}
          </p>

          {/* Key Bullet Points */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2">
            <span className="text-xs font-bold text-slate-700 block">How to use this feature:</span>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {active.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-3">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleJumpToFeature}
              className="px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>{active.actionLabel}</span>
            </button>

            <button
              onClick={handleNext}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentStep === steps.length - 1 ? 'Start Learning' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
