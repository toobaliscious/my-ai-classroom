import React, { useState, useEffect } from 'react';
import {
  Subject,
  Topic,
  StudyMode,
  LanguageMode,
  MemorySheet,
  Achievement,
  UserLevel,
} from './types';
import { DEFAULT_SUBJECTS, INITIAL_MEMORY_SHEETS } from './data/defaultCurricula';
import { INITIAL_ACHIEVEMENTS } from './data/defaultAchievements';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { ReviseView } from './components/ReviseView';
import { ExamView } from './components/ExamView';
import { MemoryNotesView } from './components/MemoryNotesView';
import { UploadView } from './components/UploadView';
import { AchievementsView } from './components/AchievementsView';
import { AchievementBadge } from './components/AchievementBadge';
import { StudentGuideModal } from './components/StudentGuideModal';
import confetti from 'canvas-confetti';
import { Trophy, Sparkles, X, Award } from 'lucide-react';

export default function App() {
  // Load saved state or defaults
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    try {
      const saved = localStorage.getItem('my_ai_classroom_subjects');
      return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
    } catch {
      return DEFAULT_SUBJECTS;
    }
  });

  const [currentSubjectId, setCurrentSubjectId] = useState<string>(() => {
    try {
      return localStorage.getItem('my_ai_classroom_current_sub') || subjects[0]?.id || 'cs-os-302';
    } catch {
      return subjects[0]?.id || 'cs-os-302';
    }
  });

  const currentSubject = subjects.find((s) => s.id === currentSubjectId) || subjects[0];

  const [currentTopicId, setCurrentTopicId] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('my_ai_classroom_current_top') ||
        currentSubject?.chapters[0]?.topics[0]?.id ||
        'top-os-101'
      );
    } catch {
      return currentSubject?.chapters[0]?.topics[0]?.id || 'top-os-101';
    }
  });

  // Current active topic
  const allCurrentTopics = currentSubject?.chapters.flatMap((c) => c.topics) || [];
  const currentTopic =
    allCurrentTopics.find((t) => t.id === currentTopicId) ||
    allCurrentTopics[0] || {
      id: 'top-fallback',
      title: 'Introduction to Course',
      summary: 'Foundational concepts and principles.',
      estimatedMinutes: 20,
      completed: false,
    };

  const [currentMode, setCurrentMode] = useState<StudyMode>('dashboard');

  const [language, setLanguage] = useState<LanguageMode>(() => {
    try {
      return (localStorage.getItem('my_ai_classroom_lang') as LanguageMode) || 'roman-urdu';
    } catch {
      return 'roman-urdu';
    }
  });

  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    try {
      return localStorage.getItem('my_ai_classroom_autospeak') === 'true';
    } catch {
      return false;
    }
  });

  const [streakDays, setStreakDays] = useState<number>(4);
  const [studyMinutes, setStudyMinutes] = useState<number>(48);

  const [memorySheets, setMemorySheets] = useState<MemorySheet[]>(() => {
    try {
      const saved = localStorage.getItem('my_ai_classroom_sheets');
      return saved ? JSON.parse(saved) : INITIAL_MEMORY_SHEETS;
    } catch {
      return INITIAL_MEMORY_SHEETS;
    }
  });

  // Achievement and User Level state
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    try {
      const saved = localStorage.getItem('my_ai_classroom_achievements');
      return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
    } catch {
      return INITIAL_ACHIEVEMENTS;
    }
  });

  const [userLevel, setUserLevel] = useState<UserLevel>(() => {
    try {
      const saved = localStorage.getItem('my_ai_classroom_user_level');
      return saved
        ? JSON.parse(saved)
        : {
            level: 3,
            title: 'Concurrency Fellow',
            currentXP: 840,
            nextLevelXP: 1000,
          };
    } catch {
      return {
        level: 3,
        title: 'Concurrency Fellow',
        currentXP: 840,
        nextLevelXP: 1000,
      };
    }
  });

  const [unlockedToast, setUnlockedToast] = useState<Achievement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(() => {
    try {
      return localStorage.getItem('my_ai_classroom_seen_guide') !== 'true';
    } catch {
      return false;
    }
  });

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('my_ai_classroom_subjects', JSON.stringify(subjects));
      localStorage.setItem('my_ai_classroom_current_sub', currentSubjectId);
      localStorage.setItem('my_ai_classroom_current_top', currentTopicId);
      localStorage.setItem('my_ai_classroom_lang', language);
      localStorage.setItem('my_ai_classroom_autospeak', autoSpeak ? 'true' : 'false');
      localStorage.setItem('my_ai_classroom_sheets', JSON.stringify(memorySheets));
      localStorage.setItem('my_ai_classroom_achievements', JSON.stringify(achievements));
      localStorage.setItem('my_ai_classroom_user_level', JSON.stringify(userLevel));
    } catch (e) {
      console.warn('Could not sync to localStorage:', e);
    }
  }, [
    subjects,
    currentSubjectId,
    currentTopicId,
    language,
    autoSpeak,
    memorySheets,
    achievements,
    userLevel,
  ]);

  // Increment study time timer periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setStudyMinutes((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Helper to trigger milestone unlocking with XP award and celebration
  const awardAchievement = (badgeId: string, customProgress?: number) => {
    setAchievements((prev) => {
      let newlyUnlocked: Achievement | null = null;
      const updated = prev.map((ach) => {
        if (ach.id !== badgeId) return ach;

        const nextProgress = customProgress !== undefined ? customProgress : ach.maxProgress;
        const willUnlock = nextProgress >= ach.maxProgress && !ach.unlocked;

        if (willUnlock) {
          newlyUnlocked = {
            ...ach,
            unlocked: true,
            currentProgress: ach.maxProgress,
            unlockedAt: 'Just now',
          };
          return newlyUnlocked;
        }

        return {
          ...ach,
          currentProgress: Math.min(ach.maxProgress, nextProgress),
        };
      });

      if (newlyUnlocked) {
        const xpEarned = (newlyUnlocked as Achievement).xpReward;
        // Award XP and level calculation
        setUserLevel((lvl) => {
          const newXP = lvl.currentXP + xpEarned;
          const newLevel = Math.floor(newXP / 500) + 1;
          const titles = [
            'Undergraduate Novice',
            'Syllabus Explorer',
            'Concurrency Fellow',
            'Active Recall Specialist',
            'University Scholar Laureate',
            'Grandmaster of Engineering',
          ];
          const newTitle = titles[Math.min(titles.length - 1, newLevel - 1)];

          return {
            level: newLevel,
            title: newTitle,
            currentXP: newXP,
            nextLevelXP: newLevel * 500,
          };
        });

        // Trigger celebratory toast and confetti
        setUnlockedToast(newlyUnlocked);
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });

        // Auto-dismiss toast after 6 seconds
        setTimeout(() => setUnlockedToast(null), 6000);
      }

      return updated;
    });
  };

  // Handlers
  const handleSelectSubject = (sub: Subject) => {
    setCurrentSubjectId(sub.id);
    const firstTopic = sub.chapters[0]?.topics[0];
    if (firstTopic) {
      setCurrentTopicId(firstTopic.id);
    }
  };

  const handleSelectTopic = (topic: Topic) => {
    setCurrentTopicId(topic.id);
  };

  const handleToggleTopicCompletion = (topicId: string) => {
    setSubjects((prevSubs) => {
      const updated = prevSubs.map((sub) => ({
        ...sub,
        chapters: sub.chapters.map((ch) => ({
          ...ch,
          topics: ch.topics.map((t) =>
            t.id === topicId ? { ...t, completed: !t.completed } : t
          ),
        })),
      }));

      // Check if Chapter 1 has now been 100% completed!
      const activeSub = updated.find((s) => s.id === currentSubjectId);
      const ch1 = activeSub?.chapters[0];
      if (ch1) {
        const completedCount = ch1.topics.filter((t) => t.completed).length;
        if (completedCount === ch1.topics.length && ch1.topics.length > 0) {
          // Unlock Chapter Conqueror
          awardAchievement('ach-chapter-1');
        } else {
          // Update progress
          awardAchievement('ach-chapter-1', completedCount);
        }
      }

      return updated;
    });
  };

  const handleUpdateTopicMastery = (topicId: string, score: number, isWeak: boolean) => {
    setSubjects((prevSubs) =>
      prevSubs.map((sub) => ({
        ...sub,
        chapters: sub.chapters.map((ch) => ({
          ...ch,
          topics: ch.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  masteryScore: score,
                  isWeak,
                  lastStudied: 'Just now',
                  completed: score >= 70 ? true : t.completed,
                }
              : t
          ),
        })),
      }))
    );

    // Check viva score for Viva Voce Laureate
    if (score >= 90) {
      awardAchievement('ach-viva-ace');
      awardAchievement('ach-exam-ace');
    }

    // Award XP for taking a practice test
    setUserLevel((lvl) => ({
      ...lvl,
      currentXP: lvl.currentXP + 30,
    }));
  };

  const handleTopicFinishedInLearn = (topic: Topic) => {
    // Mark as completed
    handleToggleTopicCompletion(topic.id);
    // Navigate to memory notes
    setCurrentMode('memory-notes');
  };

  const handleAddMemorySheet = (sheet: MemorySheet) => {
    setMemorySheets((prev) => {
      const nextSheets = [sheet, ...prev.filter((s) => s.id !== sheet.id)];
      // Update Memory Architect progress
      if (nextSheets.length >= 3) {
        awardAchievement('ach-memory-3');
      } else {
        awardAchievement('ach-memory-3', nextSheets.length);
      }
      return nextSheets;
    });
  };

  const handleAddSubject = (newSubject: Subject) => {
    setSubjects((prev) => [newSubject, ...prev]);
    setCurrentSubjectId(newSubject.id);
    const firstTopic = newSubject.chapters[0]?.topics[0];
    if (firstTopic) {
      setCurrentTopicId(firstTopic.id);
    }
    // Unlock Curriculum Pioneer
    awardAchievement('ach-first-upload');
    setCurrentMode('dashboard');
  };

  // Overall syllabus progress calculation
  const totalTopics = allCurrentTopics.length;
  const completedTopics = allCurrentTopics.filter((t) => t.completed).length;
  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const unlockedBadgesCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-purple-200 selection:text-purple-900">
      {/* Top Navigation */}
      <Navbar
        subjects={subjects}
        currentSubject={currentSubject}
        onSelectSubject={handleSelectSubject}
        language={language}
        onSelectLanguage={setLanguage}
        autoSpeak={autoSpeak}
        onToggleAutoSpeak={() => setAutoSpeak(!autoSpeak)}
        streakDays={streakDays}
        studyMinutes={studyMinutes}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onNavigate={(mode) => {
          setCurrentMode(mode);
          setMobileMenuOpen(false);
        }}
        userLevel={userLevel}
        onOpenGuide={() => setShowGuideModal(true)}
      />

      {/* Student Onboarding Guide Modal */}
      <StudentGuideModal
        isOpen={showGuideModal}
        onClose={() => {
          setShowGuideModal(false);
          try {
            localStorage.setItem('my_ai_classroom_seen_guide', 'true');
          } catch {}
        }}
        onNavigate={(mode) => {
          setCurrentMode(mode);
          setShowGuideModal(false);
          try {
            localStorage.setItem('my_ai_classroom_seen_guide', 'true');
          } catch {}
        }}
      />

      {/* Floating Milestone Celebration Toast (when a badge is unlocked) */}
      {unlockedToast && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border-2 border-amber-300 flex items-center gap-4 max-w-md relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-amber-400 via-yellow-400 to-purple-600"></div>

            <div className="shrink-0">
              <AchievementBadge achievement={unlockedToast} size="sm" showProgress={false} />
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
                  Academic Milestone Unlocked!
                </span>
              </div>
              <h4 className="text-sm font-black text-slate-900 truncate">
                {unlockedToast.title}
              </h4>
              <p className="text-xs text-purple-700 font-semibold">
                +{unlockedToast.xpReward} Academic XP Earned!
              </p>
            </div>

            <button
              onClick={() => {
                setUnlockedToast(null);
                setCurrentMode('achievements');
              }}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Body Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar & Mobile Drawer */}
        <Sidebar
          currentMode={currentMode}
          onNavigate={(mode) => {
            setCurrentMode(mode);
            setMobileMenuOpen(false);
          }}
          currentSubject={currentSubject}
          currentTopic={currentTopic}
          overallProgress={overallProgress}
          unlockedBadgesCount={unlockedBadgesCount}
        />

        {/* Center Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 mb-16 md:mb-0">
          {currentMode === 'dashboard' && (
            <DashboardView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              onSelectTopic={handleSelectTopic}
              onNavigate={setCurrentMode}
              onToggleTopicCompletion={handleToggleTopicCompletion}
              streakDays={streakDays}
              studyMinutes={studyMinutes}
              achievements={achievements}
              userLevel={userLevel}
            />
          )}

          {currentMode === 'achievements' && (
            <AchievementsView
              achievements={achievements}
              userLevel={userLevel}
              streakDays={streakDays}
              studyMinutes={studyMinutes}
              onNavigate={setCurrentMode}
            />
          )}

          {currentMode === 'learn' && (
            <LearnView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              language={language}
              onSelectLanguage={setLanguage}
              autoSpeak={autoSpeak}
              onTopicFinished={handleTopicFinishedInLearn}
            />
          )}

          {currentMode === 'practice' && (
            <PracticeView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              language={language}
              onUpdateTopicMastery={handleUpdateTopicMastery}
            />
          )}

          {currentMode === 'revise' && (
            <ReviseView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              onUpdateTopicMastery={handleUpdateTopicMastery}
            />
          )}

          {currentMode === 'exam' && (
            <ExamView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              onUpdateTopicMastery={handleUpdateTopicMastery}
            />
          )}

          {currentMode === 'memory-notes' && (
            <MemoryNotesView
              currentSubject={currentSubject}
              currentTopic={currentTopic}
              memorySheets={memorySheets}
              onAddMemorySheet={handleAddMemorySheet}
              onNavigate={setCurrentMode}
            />
          )}

          {currentMode === 'upload' && (
            <UploadView
              onAddSubject={handleAddSubject}
              onSelectSubject={(sub) => {
                handleSelectSubject(sub);
                setCurrentMode('learn');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
