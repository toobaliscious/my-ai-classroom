import React, { useState } from 'react';
import { Subject, Topic, StudyMode, Achievement, UserLevel } from '../types';
import { AchievementBadge } from './AchievementBadge';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  PlayCircle,
  Layers,
  GraduationCap,
  Sparkles,
  AlertTriangle,
  FileText,
  Clock,
  ArrowRight,
  TrendingUp,
  Award,
  ChevronDown,
  ChevronUp,
  Trophy,
  Zap,
  Flame,
} from 'lucide-react';

interface DashboardViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  onSelectTopic: (topic: Topic) => void;
  onNavigate: (mode: StudyMode) => void;
  onToggleTopicCompletion: (topicId: string) => void;
  streakDays: number;
  studyMinutes: number;
  achievements?: Achievement[];
  userLevel?: UserLevel;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentSubject,
  currentTopic,
  onSelectTopic,
  onNavigate,
  onToggleTopicCompletion,
  streakDays,
  studyMinutes,
  achievements = [],
  userLevel,
}) => {
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    [currentSubject.chapters[0]?.id || '']: true,
  });

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  // Calculate stats
  const allTopics = currentSubject.chapters.flatMap((c) => c.topics);
  const totalTopics = allTopics.length;
  const completedTopics = allTopics.filter((t) => t.completed).length;
  const pendingTopics = totalTopics - completedTopics;
  const percentComplete = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const weakTopics = allTopics.filter((t) => t.isWeak || (t.masteryScore && t.masteryScore < 75));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Welcome & Subject Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-purple-700 via-indigo-700 to-purple-900 text-white p-6 sm:p-8 shadow-xl shadow-purple-200">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute right-12 top-6 opacity-15 pointer-events-none hidden sm:block">
          <GraduationCap className="w-48 h-48" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-purple-100 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>University Syllabus • {currentSubject.code}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {currentSubject.title}
          </h1>
          <p className="text-sm text-purple-100/90 leading-relaxed">
            {currentSubject.overview}
          </p>

          {/* Continue Learning CTA */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                onSelectTopic(currentTopic);
                onNavigate('learn');
              }}
              className="px-5 py-3 rounded-2xl bg-white text-purple-900 font-bold text-sm shadow-lg shadow-purple-950/20 hover:bg-purple-50 transition-all flex items-center gap-2 cursor-pointer group hover:scale-[1.02] max-w-full"
            >
              <PlayCircle className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform shrink-0" />
              <span className="shrink-0">Continue:</span>
              <span className="truncate max-w-[180px] sm:max-w-xs">{currentTopic.title}</span>
              <ArrowRight className="w-4 h-4 text-purple-600 shrink-0" />
            </button>

            <button
              onClick={() => onNavigate('practice')}
              className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Voice Viva Practice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress & Study Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Overall Progress */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-purple-100 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Syllabus Progress</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {percentComplete}%
            </span>
            <span className="text-xs text-slate-500">completed</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-linear-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${percentComplete}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2: Completed vs Pending Topics */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-purple-100 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Topics Track</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
              {completedTopics}
            </span>
            <span className="text-xs font-medium text-slate-500">/ {totalTopics} topics</span>
          </div>
          <p className="text-xs text-slate-500">
            {pendingTopics > 0 ? `${pendingTopics} topics remaining` : 'Course completed! 🎉'}
          </p>
        </div>

        {/* Metric 3: Study Streak */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-purple-100 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Study Streak</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {streakDays}
            </span>
            <span className="text-xs text-slate-500">consecutive days</span>
          </div>
          <p className="text-xs text-slate-500">{studyMinutes} mins logged today</p>
        </div>

        {/* Metric 4: Quick Flashcards & Revision */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-purple-100 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Recall</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">
              8
            </span>
            <span className="text-xs text-slate-500">flashcards ready</span>
          </div>
          <button
            onClick={() => onNavigate('revise')}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Review Flashcards</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Academic Milestone Horizon (Badges & Streak System) */}
      <div className="bg-linear-to-r from-purple-50/80 via-white to-amber-50/60 border border-purple-200/90 rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-amber-400 to-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <Trophy className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-base">Academic Milestone Horizon</h3>
                {userLevel && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                    Level {userLevel.level} • {userLevel.title}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Hit study milestones to earn virtual academic honors and level up your mastery rank
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('achievements')}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-2xs transition-all flex items-center gap-1.5 self-start sm:self-center cursor-pointer hover:scale-[1.02]"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Trophy Hall ({achievements.filter((a) => a.unlocked).length}/{achievements.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Milestone Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Milestone 1: 7-Day Streak */}
          <div
            onClick={() => onNavigate('achievements')}
            className="bg-white rounded-2xl p-4 border border-amber-200/80 shadow-2xs flex items-center gap-4 hover:border-amber-300 transition-colors cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform shrink-0">
              <Flame className="w-6 h-6 fill-amber-500 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">7-Day Study Streak (Gold Medal)</h4>
                <span className="text-xs font-bold text-amber-700">{streakDays} / 7 days</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {7 - streakDays > 0 ? `${7 - streakDays} more consecutive days to unlock +250 XP!` : 'Unlocked! Continuity Titan'}
              </p>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-linear-to-r from-amber-400 to-amber-600 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((streakDays / 7) * 100))}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Milestone 2: Complete Chapter 1 */}
          <div
            onClick={() => onNavigate('achievements')}
            className="bg-white rounded-2xl p-4 border border-purple-200/80 shadow-2xs flex items-center gap-4 hover:border-purple-300 transition-colors cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 group-hover:scale-105 transition-transform shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">Chapter Conqueror (Platinum Medal)</h4>
                <span className="text-xs font-bold text-purple-700">
                  {currentSubject.chapters[0]?.topics.filter((t) => t.completed).length || 0} /{' '}
                  {currentSubject.chapters[0]?.topics.length || 3} topics
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Complete all Chapter 1 topics to unlock +350 XP!</p>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-linear-to-r from-purple-600 to-indigo-600 h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      currentSubject.chapters[0]?.topics.length
                        ? Math.min(
                            100,
                            Math.round(
                              ((currentSubject.chapters[0].topics.filter((t) => t.completed).length) /
                                currentSubject.chapters[0].topics.length) *
                                100
                            )
                          )
                        : 33
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weak Topics & Revision Radar (if any) */}
      {weakTopics.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm sm:text-base">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>Revision Radar: Recommended Topics to Strengthen</span>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
              {weakTopics.length} needs review
            </span>
          </div>
          <p className="text-xs text-amber-800">
            Based on active recall quizzes and exam practice, your retention on these university topics needs a refresher:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {weakTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white rounded-xl p-3 border border-amber-200 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">{topic.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Mastery: {topic.masteryScore || 65}% • {topic.estimatedMinutes} mins
                  </p>
                </div>
                <button
                  onClick={() => {
                    onSelectTopic(topic);
                    onNavigate('practice');
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors shrink-0 cursor-pointer"
                >
                  Revise Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Chapters & Topics Syllabus Breakdown */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-purple-50 flex items-center justify-between bg-purple-50/40">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Chapters & Course Syllabus
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Click any topic to start the interactive AI lecture or oral viva
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('exam')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Full Mock Exam</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-purple-50">
          {currentSubject.chapters.map((chapter) => {
            const isExpanded = !!expandedChapters[chapter.id];
            const chapterCompletedCount = chapter.topics.filter((t) => t.completed).length;

            return (
              <div key={chapter.id} className="transition-colors">
                {/* Chapter Header */}
                <button
                  onClick={() => toggleChapter(chapter.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-purple-50/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {chapter.chapterNumber}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                          {chapter.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                          ({chapterCompletedCount}/{chapter.topics.length} done)
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {chapter.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-slate-400 p-1">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {/* Topics in Chapter */}
                {isExpanded && (
                  <div className="px-4 sm:px-6 pb-4 pt-1 space-y-2 bg-slate-50/50">
                    {chapter.topics.map((topic) => {
                      const isCurrent = currentTopic.id === topic.id;
                      return (
                        <div
                          key={topic.id}
                          className={`p-3 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isCurrent
                              ? 'bg-purple-50/90 border-purple-300 ring-1 ring-purple-400/40'
                              : 'bg-white border-slate-200/80 hover:border-purple-200'
                          }`}
                        >
                          {/* Left: Completion toggle + Title */}
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              onClick={() => onToggleTopicCompletion(topic.id)}
                              className="mt-0.5 text-slate-400 hover:text-purple-600 transition-colors cursor-pointer shrink-0"
                              title={topic.completed ? 'Mark pending' : 'Mark completed'}
                            >
                              {topic.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-300 hover:text-purple-400" />
                              )}
                            </button>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4
                                  onClick={() => {
                                    onSelectTopic(topic);
                                    onNavigate('learn');
                                  }}
                                  className="font-bold text-sm text-slate-900 hover:text-purple-700 cursor-pointer truncate"
                                >
                                  {topic.title}
                                </h4>
                                {isCurrent && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-200 text-purple-800">
                                    Current
                                  </span>
                                )}
                                {topic.isWeak && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                    Needs Review
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                {topic.summary}
                              </p>
                              <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                                <span>~{topic.estimatedMinutes} mins</span>
                                {topic.masteryScore !== undefined && (
                                  <span>Mastery: {topic.masteryScore}%</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Actions */}
                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                            <button
                              onClick={() => {
                                onSelectTopic(topic);
                                onNavigate('learn');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Teach</span>
                            </button>

                            <button
                              onClick={() => {
                                onSelectTopic(topic);
                                onNavigate('practice');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                            >
                              <span>Viva</span>
                            </button>

                            <button
                              onClick={() => {
                                onSelectTopic(topic);
                                onNavigate('memory-notes');
                              }}
                              className="p-1.5 rounded-xl bg-white hover:bg-purple-50 text-slate-600 hover:text-purple-700 border border-slate-200 transition-colors cursor-pointer"
                              title="Open Memory Notes"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Terminology Reference Section */}
      {currentSubject.keyTerminology && currentSubject.keyTerminology.length > 0 && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-100 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              <span>Core Course Terminology & Definitions</span>
            </h3>
            <span className="text-xs text-slate-400">High-yield university exam keywords</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentSubject.keyTerminology.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 border border-purple-50 hover:border-purple-200 transition-colors"
              >
                <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wide">
                  {item.term}
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
