import React, { useState } from 'react';
import { Achievement, UserLevel, StudyMode } from '../types';
import { AchievementBadge } from './AchievementBadge';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Award,
  Sparkles,
  Flame,
  CheckCircle2,
  Lock,
  ArrowRight,
  Share2,
  X,
  Star,
  GraduationCap,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface AchievementsViewProps {
  achievements: Achievement[];
  userLevel: UserLevel;
  streakDays: number;
  studyMinutes: number;
  onNavigate: (mode: StudyMode) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  achievements,
  userLevel,
  streakDays,
  studyMinutes,
  onNavigate,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [inspectedBadge, setInspectedBadge] = useState<Achievement | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;
  const completionPercentage = Math.round((unlockedCount / totalCount) * 100);

  // Filtered list
  const filteredAchievements = achievements.filter((a) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'unlocked') return a.unlocked;
    if (selectedFilter === 'locked') return !a.unlocked;
    if (selectedFilter === 'streak') return a.category === 'streak';
    if (selectedFilter === 'exam') return a.category === 'exam' || a.category === 'viva';
    if (selectedFilter === 'chapter') return a.category === 'chapter';
    return true;
  });

  // Calculate XP progress in current level
  const xpInCurrentLevel = userLevel.currentXP % 500;
  const xpNeededForNextLevel = 500;
  const levelProgressPercent = Math.min(
    100,
    Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100)
  );

  const handleInspect = (badge: Achievement) => {
    setInspectedBadge(badge);
    if (badge.unlocked) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  const handleShare = (badge: Achievement) => {
    const text = `🎓 I earned the "${badge.title}" badge (${badge.subtitle}) on My AI Classroom! Level ${userLevel.level} • ${userLevel.currentXP} XP.`;
    navigator.clipboard.writeText(text);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top Academic Level & Honors Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-purple-800 via-indigo-800 to-purple-950 text-white p-6 sm:p-8 shadow-xl shadow-purple-900/20">
        <div className="absolute -right-8 -top-8 w-60 h-60 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-12 bottom-4 opacity-15 pointer-events-none hidden lg:block">
          <Trophy className="w-56 h-56" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Left: Scholar Rank & Level Info */}
          <div className="lg:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-purple-100 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>University Honor Roll & Academic Mastery</span>
            </div>

            <div className="flex items-baseline gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Level {userLevel.level}: {userLevel.title}
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-purple-100/90 max-w-xl leading-relaxed">
              Unlock academic honors and virtual medallions by completing chapters, maintaining your study streak, and scoring high on oral viva examinations.
            </p>

            {/* XP Progress Bar */}
            <div className="space-y-1.5 pt-2 max-w-lg">
              <div className="flex items-center justify-between text-xs font-semibold text-purple-200">
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>{userLevel.currentXP} Total Academic XP</span>
                </span>
                <span>
                  {xpInCurrentLevel} / {xpNeededForNextLevel} XP to Level {userLevel.level + 1}
                </span>
              </div>
              <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden p-0.5 border border-white/15">
                <div
                  className="bg-linear-to-r from-amber-400 via-yellow-400 to-amber-300 h-2 rounded-full transition-all duration-700 shadow-sm"
                  style={{ width: `${levelProgressPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Right: Quick Trophy Snapshot Widget */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200 block">
              Honor Trophy Tally
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black/20 rounded-xl p-3 text-center">
                <span className="text-2xl font-black text-amber-300 block">{unlockedCount}</span>
                <span className="text-[11px] text-purple-200">Badges Earned</span>
              </div>
              <div className="bg-black/20 rounded-xl p-3 text-center">
                <span className="text-2xl font-black text-white block">{totalCount - unlockedCount}</span>
                <span className="text-[11px] text-purple-200">Locked Trophies</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-purple-200 pt-1">
              <span>Overall Completion:</span>
              <span className="font-bold text-white">{completionPercentage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Virtual Academic Honors Showcase (Dean's List & Medals) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            <span>Virtual Academic Honors & Fellowships</span>
          </h2>
          <span className="text-xs text-slate-500">Highest university distinctions</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Honor 1 */}
          <div className="bg-linear-to-br from-amber-50 to-yellow-50/60 border border-amber-200 rounded-2xl p-4 flex items-center gap-4 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-amber-400 to-amber-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Trophy className="w-6 h-6 fill-white" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                Semester Distinction
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">Dean's List Laureate</h3>
              <p className="text-[11px] text-slate-600 mt-0.5">Awarded for 4+ consecutive study days</p>
            </div>
          </div>

          {/* Honor 2 */}
          <div className="bg-linear-to-br from-purple-50 to-indigo-50/60 border border-purple-200 rounded-2xl p-4 flex items-center gap-4 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wide text-purple-800">
                Departmental Fellowship
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">Concurrency Fellow</h3>
              <p className="text-[11px] text-slate-600 mt-0.5">Active in CS-302 Operating Systems</p>
            </div>
          </div>

          {/* Honor 3 */}
          <div className="bg-linear-to-br from-blue-50 to-cyan-50/60 border border-blue-200 rounded-2xl p-4 flex items-center gap-4 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wide text-blue-800">
                Pedagogical Honor
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">Bilingual Scholar Medal</h3>
              <p className="text-[11px] text-slate-600 mt-0.5">Fluent in Roman Urdu & technical English</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Segmented Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-purple-100 pb-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
            { id: 'locked', label: `In Progress (${totalCount - unlockedCount})` },
            { id: 'streak', label: 'Streaks' },
            { id: 'chapter', label: 'Chapters' },
            { id: 'exam', label: 'Exams & Viva' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedFilter === tab.id
                  ? 'bg-white text-purple-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 font-medium">Click any badge to inspect & view quote</span>
      </div>

      {/* Achievement Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((badge) => {
          const isComplete = badge.unlocked;
          const progressPercent = Math.min(
            100,
            Math.round((badge.currentProgress / badge.maxProgress) * 100)
          );

          return (
            <div
              key={badge.id}
              onClick={() => handleInspect(badge)}
              className={`p-5 rounded-3xl border transition-all duration-300 flex items-start gap-4 cursor-pointer relative group hover:scale-[1.01] ${
                isComplete
                  ? 'bg-white border-purple-200/90 shadow-sm hover:shadow-md hover:border-purple-300'
                  : 'bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-purple-200'
              }`}
            >
              {/* Left Medallion */}
              <div className="shrink-0 pt-1">
                <AchievementBadge achievement={badge} size="md" />
              </div>

              {/* Right Content */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                      {badge.title}
                    </h3>
                    {isComplete && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      badge.tier === 'platinum'
                        ? 'bg-purple-100 text-purple-800'
                        : badge.tier === 'gold'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    +{badge.xpReward} XP
                  </span>
                </div>

                <p className="text-xs font-semibold text-purple-700">{badge.subtitle}</p>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {badge.description}
                </p>

                {/* Progress bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>
                      {isComplete ? (
                        <span className="text-emerald-700 font-bold">Unlocked {badge.unlockedAt || 'Recently'}</span>
                      ) : (
                        <span>
                          Progress: {badge.currentProgress} / {badge.maxProgress}
                        </span>
                      )}
                    </span>
                    <span>{progressPercent}%</span>
                  </div>

                  <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        isComplete
                          ? 'bg-linear-to-r from-emerald-500 to-teal-600'
                          : 'bg-linear-to-r from-purple-600 to-indigo-600'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Inspector Dialog */}
      {inspectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-purple-100 relative">
            <button
              onClick={() => setInspectedBadge(null)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Medallion Display */}
            <div className="flex flex-col items-center text-center space-y-3 pt-2">
              <div className="transform hover:rotate-6 transition-transform">
                <AchievementBadge achievement={inspectedBadge} size="lg" showProgress={false} />
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 block">
                  {inspectedBadge.tier.toUpperCase()} TIER HONOR
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {inspectedBadge.title}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  {inspectedBadge.subtitle}
                </p>
              </div>
            </div>

            {/* Milestone Criteria & Description */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
              <span className="font-bold text-slate-700 block">Milestone Requirement:</span>
              <p className="text-slate-600 leading-relaxed">{inspectedBadge.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-slate-500 font-semibold">
                <span>XP Reward: +{inspectedBadge.xpReward} XP</span>
                <span>
                  Status:{' '}
                  {inspectedBadge.unlocked ? (
                    <strong className="text-emerald-600">Unlocked!</strong>
                  ) : (
                    <span>
                      {inspectedBadge.currentProgress} / {inspectedBadge.maxProgress} completed
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Academic Wisdom Quote */}
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 text-xs text-purple-900 italic text-center">
              {inspectedBadge.quote}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleShare(inspectedBadge)}
                className="flex-1 py-2.5 rounded-xl border border-purple-200 hover:bg-purple-50 text-purple-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>{copiedShare ? 'Copied to Clipboard!' : 'Share Milestone'}</span>
              </button>

              <button
                onClick={() => {
                  setInspectedBadge(null);
                  if (inspectedBadge.category === 'viva') onNavigate('practice');
                  else if (inspectedBadge.category === 'exam') onNavigate('exam');
                  else if (inspectedBadge.category === 'flashcard') onNavigate('revise');
                  else onNavigate('learn');
                }}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Study Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
