import React from 'react';
import { Achievement } from '../types';
import {
  Flame,
  GraduationCap,
  Mic,
  Trophy,
  Layers,
  FileText,
  Target,
  Compass,
  Lock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  onClick?: () => void;
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  size = 'md',
  showProgress = true,
  onClick,
}) => {
  const { tier, unlocked, currentProgress, maxProgress, iconType } = achievement;
  const percent = Math.min(100, Math.round((currentProgress / maxProgress) * 100));

  // Tier color themes
  const tierConfig = {
    bronze: {
      bgGradient: 'from-amber-600 via-yellow-700 to-amber-900',
      border: 'border-amber-600/40',
      shadow: 'shadow-amber-900/20',
      glow: 'from-amber-400/20',
      text: 'text-amber-700',
      label: 'Bronze Medal',
      ribbonBg: 'bg-amber-700',
    },
    silver: {
      bgGradient: 'from-slate-400 via-slate-500 to-slate-700',
      border: 'border-slate-300',
      shadow: 'shadow-slate-500/20',
      glow: 'from-slate-300/30',
      text: 'text-slate-600',
      label: 'Silver Honors',
      ribbonBg: 'bg-slate-600',
    },
    gold: {
      bgGradient: 'from-amber-400 via-amber-500 to-yellow-600',
      border: 'border-amber-300',
      shadow: 'shadow-amber-500/30',
      glow: 'from-yellow-300/40',
      text: 'text-amber-600',
      label: 'Gold Laureate',
      ribbonBg: 'bg-amber-500',
    },
    platinum: {
      bgGradient: 'from-purple-500 via-indigo-600 to-violet-800',
      border: 'border-purple-300',
      shadow: 'shadow-purple-500/30',
      glow: 'from-purple-400/40',
      text: 'text-purple-600',
      label: 'Platinum Fellow',
      ribbonBg: 'bg-purple-600',
    },
  }[tier];

  // Dynamic icon based on type
  const renderIcon = () => {
    const iconClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';

    switch (iconType) {
      case 'streak':
        return <Flame className={`${iconClass} fill-white/90 text-white`} />;
      case 'chapter':
        return <GraduationCap className={`${iconClass} text-white`} />;
      case 'mic':
        return <Mic className={`${iconClass} text-white`} />;
      case 'trophy':
        return <Trophy className={`${iconClass} fill-white/90 text-white`} />;
      case 'cards':
        return <Layers className={`${iconClass} text-white`} />;
      case 'sheet':
        return <FileText className={`${iconClass} text-white`} />;
      case 'target':
        return <Target className={`${iconClass} text-white`} />;
      case 'pioneer':
        return <Compass className={`${iconClass} text-white`} />;
      default:
        return <Trophy className={`${iconClass} text-white`} />;
    }
  };

  const dimSizes = {
    sm: 'w-12 h-12',
    md: 'w-18 h-18',
    lg: 'w-24 h-24',
  }[size];

  const ringRadius = size === 'lg' ? 44 : size === 'sm' ? 22 : 32;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center group cursor-pointer transition-transform duration-300 hover:scale-105 select-none`}
    >
      {/* Outer Medallion Box */}
      <div className={`relative ${dimSizes} flex items-center justify-center`}>
        {/* SVG Progress Ring */}
        {showProgress && !unlocked && (
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 transform"
            viewBox={size === 'lg' ? '0 0 96 96' : size === 'sm' ? '0 0 48 48' : '0 0 72 72'}
          >
            {/* Background ring */}
            <circle
              cx={size === 'lg' ? 48 : size === 'sm' ? 24 : 36}
              cy={size === 'lg' ? 48 : size === 'sm' ? 24 : 36}
              r={ringRadius}
              className="text-slate-200 stroke-current"
              strokeWidth={size === 'sm' ? 3 : 4}
              fill="transparent"
            />
            {/* Active progress track */}
            <circle
              cx={size === 'lg' ? 48 : size === 'sm' ? 24 : 36}
              cy={size === 'lg' ? 48 : size === 'sm' ? 24 : 36}
              r={ringRadius}
              className="text-purple-600 stroke-current transition-all duration-700 ease-out"
              strokeWidth={size === 'sm' ? 3 : 4}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
        )}

        {/* Ambient Glow for unlocked */}
        {unlocked && (
          <div
            className={`absolute inset-0 rounded-2xl bg-linear-to-r ${tierConfig.glow} to-transparent blur-md group-hover:blur-lg transition-all`}
          ></div>
        )}

        {/* Core Medallion Body */}
        <div
          className={`relative z-10 w-full h-full rounded-2xl flex items-center justify-center transition-all shadow-md ${
            unlocked
              ? `bg-linear-to-tr ${tierConfig.bgGradient} ${tierConfig.shadow} border-2 ${tierConfig.border}`
              : 'bg-slate-100 border-2 border-slate-200/80 text-slate-400'
          }`}
        >
          {/* Subtle Metallic Sheen overlay */}
          {unlocked && (
            <div className="absolute inset-0 rounded-2xl bg-linear-to-tr from-white/30 via-transparent to-black/10 pointer-events-none"></div>
          )}

          {/* Icon or Lock */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            {unlocked ? (
              renderIcon()
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400">
                <Lock className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
              </div>
            )}
          </div>

          {/* Tiny Tier Sparkle badge on corner */}
          {unlocked && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white text-amber-500 shadow-2xs flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
