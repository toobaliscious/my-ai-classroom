import React from 'react';
import { Subject, LanguageMode, StudyMode, UserLevel } from '../types';
import {
  GraduationCap,
  Flame,
  Clock,
  Volume2,
  VolumeX,
  Languages,
  BookOpen,
  Menu,
  X,
  Sparkles,
  Trophy,
  HelpCircle,
} from 'lucide-react';

interface NavbarProps {
  subjects: Subject[];
  currentSubject: Subject;
  onSelectSubject: (sub: Subject) => void;
  language: LanguageMode;
  onSelectLanguage: (lang: LanguageMode) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  streakDays: number;
  studyMinutes: number;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onNavigate: (mode: StudyMode) => void;
  userLevel?: UserLevel;
  onOpenGuide?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  subjects,
  currentSubject,
  onSelectSubject,
  language,
  onSelectLanguage,
  autoSpeak,
  onToggleAutoSpeak,
  streakDays,
  studyMinutes,
  mobileMenuOpen,
  onToggleMobileMenu,
  onNavigate,
  userLevel,
  onOpenGuide,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-3 group text-left cursor-pointer focus:outline-hidden"
            >
              <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-200 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg tracking-tight bg-linear-to-r from-purple-900 via-indigo-900 to-purple-700 bg-clip-text text-transparent">
                    My AI Classroom
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 uppercase tracking-wider">
                    Uni AI
                  </span>
                </div>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Personal University Instructor & Exam Prep
                </p>
              </div>
            </button>
          </div>

          {/* Center: Subject Switcher Dropdown */}
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <label htmlFor="subject-select" className="sr-only">
                Select Course
              </label>
              <div className="flex items-center gap-2 bg-purple-50/70 border border-purple-200/80 rounded-xl px-3 py-1.5 shadow-2xs hover:bg-purple-50 transition-colors">
                <BookOpen className="w-4 h-4 text-purple-600" />
                <select
                  id="subject-select"
                  value={currentSubject.id}
                  onChange={(e) => {
                    const found = subjects.find((s) => s.id === e.target.value);
                    if (found) onSelectSubject(found);
                  }}
                  className="bg-transparent text-sm font-semibold text-slate-700 focus:outline-hidden cursor-pointer pr-4"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id} className="text-slate-800">
                      {sub.code}: {sub.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Right Controls: Language Selector, Voice, Stats */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector */}
            <div className="relative group">
              <div className="flex items-center gap-1.5 bg-slate-100/90 hover:bg-purple-50 border border-slate-200/80 hover:border-purple-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer">
                <Languages className="w-3.5 h-3.5 text-purple-600" />
                <select
                  value={language}
                  aria-label="Language Mode"
                  onChange={(e) => onSelectLanguage(e.target.value as LanguageMode)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="roman-urdu">Roman Urdu (Urdu + Eng Terms)</option>
                  <option value="english">Academic English</option>
                  <option value="urdu">Urdu Script (اردو)</option>
                </select>
              </div>
            </div>

            {/* Auto-Voice Audio Toggle */}
            <button
              onClick={onToggleAutoSpeak}
              title={autoSpeak ? 'Audio Tutor: ON (Click to mute)' : 'Audio Tutor: OFF (Click to speak explanations)'}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                autoSpeak
                  ? 'bg-purple-100 text-purple-700 hover:bg-purple-200 ring-2 ring-purple-300/60'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Student Quick Guide Button */}
            {onOpenGuide && (
              <button
                onClick={onOpenGuide}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-all shadow-2xs cursor-pointer hover:scale-105"
                title="Student Guide: Learn how My AI Classroom works"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Guide</span>
              </button>
            )}

            {/* Study Streak, Scholar Level & Minutes */}
            <div className="hidden lg:flex items-center gap-2 border-l border-slate-200 pl-3">
              <button
                onClick={() => onNavigate('achievements')}
                className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-linear-to-r from-amber-50 to-purple-50 text-purple-900 border border-purple-200/90 hover:border-purple-300 transition-colors shadow-2xs cursor-pointer hover:scale-105"
                title="View Academic Honor Roll & Achievements"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>Lvl {userLevel?.level || 3}</span>
              </button>

              <div
                className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200"
                title={`${streakDays} days study streak!`}
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                <span>{streakDays}d Streak</span>
              </div>
              <div
                className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200"
                title="Minutes studied today"
              >
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>{studyMinutes}m</span>
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
