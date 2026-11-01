import React from 'react';
import { StudyMode, Subject, Topic } from '../types';
import {
  LayoutDashboard,
  Bot,
  Mic,
  Layers,
  GraduationCap,
  FileText,
  UploadCloud,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Trophy,
} from 'lucide-react';

interface SidebarProps {
  currentMode: StudyMode;
  onNavigate: (mode: StudyMode) => void;
  currentSubject: Subject;
  currentTopic: Topic;
  overallProgress: number;
  unlockedBadgesCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentMode,
  onNavigate,
  currentSubject,
  currentTopic,
  overallProgress,
  unlockedBadgesCount = 3,
}) => {
  const navItems = [
    {
      id: 'dashboard' as StudyMode,
      label: 'Study Dashboard',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Progress & chapters',
    },
    {
      id: 'achievements' as StudyMode,
      label: 'Honor & Badges',
      icon: Trophy,
      badge: `${unlockedBadgesCount}/8`,
      desc: 'Milestones & awards',
    },
    {
      id: 'learn' as StudyMode,
      label: 'AI Instructor',
      icon: Bot,
      badge: 'Live',
      desc: 'Bilingual topic tutor',
    },
    {
      id: 'practice' as StudyMode,
      label: 'Voice Practice',
      icon: Mic,
      badge: 'AI Viva',
      desc: 'Spoken answers & grading',
    },
    {
      id: 'revise' as StudyMode,
      label: 'Flashcards',
      icon: Layers,
      badge: 'Active Recall',
      desc: '3D Spaced repetition',
    },
    {
      id: 'exam' as StudyMode,
      label: 'Exam Prep',
      icon: GraduationCap,
      badge: 'Timed',
      desc: 'Mock exam & scoring',
    },
    {
      id: 'memory-notes' as StudyMode,
      label: 'Memory Notes',
      icon: FileText,
      badge: null,
      desc: 'Compact exam sheets',
    },
    {
      id: 'upload' as StudyMode,
      label: 'Upload Materials',
      icon: UploadCloud,
      badge: 'PDF / PPT',
      desc: 'Add university slides',
    },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-white/80 backdrop-blur-md border-r border-purple-100 p-4 shrink-0 justify-between min-h-[calc(100vh-4rem)]">
        <div className="space-y-6">
          {/* Current Topic Mini Tracker */}
          <div className="bg-linear-to-br from-purple-50 to-indigo-50/60 border border-purple-200/70 rounded-2xl p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-700 mb-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Syllabus
              </span>
              <span className="font-bold">{overallProgress}%</span>
            </div>
            <p className="text-xs font-bold text-slate-800 line-clamp-1">{currentSubject.title}</p>
            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">Topic: {currentTopic.title}</p>

            <div className="w-full bg-purple-200/60 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-linear-to-r from-purple-600 to-indigo-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              ></div>
            </div>

            {currentMode !== 'learn' && (
              <button
                onClick={() => onNavigate('learn')}
                className="mt-3 w-full py-1.5 px-3 bg-white hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Resume Lesson</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Navigation Items */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
              Classroom Modes
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentMode === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-200 font-bold'
                      : 'text-slate-600 hover:bg-purple-50/70 hover:text-purple-900 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-1.5 rounded-lg ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-purple-600 group-hover:bg-purple-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm truncate">{item.label}</p>
                      <p
                        className={`text-[11px] truncate ${
                          isActive ? 'text-purple-100' : 'text-slate-400'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Engine Status Card */}
        <div className="pt-4 border-t border-purple-100 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="flex items-center gap-2 text-slate-700 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Gemini 3.8 Flash AI</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Personalized university teaching with Urdu explanation & English keywords.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (optimized for Android phones) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-purple-100 py-1.5 px-3 z-40 shadow-lg">
        <div className="flex items-center justify-around">
          {[
            { id: 'dashboard' as StudyMode, label: 'Dashboard', icon: LayoutDashboard },
            { id: 'achievements' as StudyMode, label: 'Honors', icon: Trophy },
            { id: 'learn' as StudyMode, label: 'Learn', icon: Bot },
            { id: 'practice' as StudyMode, label: 'Viva', icon: Mic },
            { id: 'revise' as StudyMode, label: 'Cards', icon: Layers },
            { id: 'exam' as StudyMode, label: 'Exam', icon: GraduationCap },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = currentMode === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                  isActive ? 'text-purple-700 font-extrabold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg mb-0.5 transition-colors ${
                    isActive ? 'bg-purple-100 text-purple-700' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
