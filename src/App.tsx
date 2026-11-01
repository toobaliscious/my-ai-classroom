import React, { useState, useEffect } from 'react';
import {
  Subject,
  Topic,
  StudyMode,
  LanguageMode,
  MemorySheet,
} from './types';
import { DEFAULT_SUBJECTS, INITIAL_MEMORY_SHEETS } from './data/defaultCurricula';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { ReviseView } from './components/ReviseView';
import { ExamView } from './components/ExamView';
import { MemoryNotesView } from './components/MemoryNotesView';
import { UploadView } from './components/UploadView';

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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('my_ai_classroom_subjects', JSON.stringify(subjects));
      localStorage.setItem('my_ai_classroom_current_sub', currentSubjectId);
      localStorage.setItem('my_ai_classroom_current_top', currentTopicId);
      localStorage.setItem('my_ai_classroom_lang', language);
      localStorage.setItem('my_ai_classroom_autospeak', autoSpeak ? 'true' : 'false');
      localStorage.setItem('my_ai_classroom_sheets', JSON.stringify(memorySheets));
    } catch (e) {
      console.warn('Could not sync to localStorage:', e);
    }
  }, [subjects, currentSubjectId, currentTopicId, language, autoSpeak, memorySheets]);

  // Increment study time timer periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setStudyMinutes((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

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
    setSubjects((prevSubs) =>
      prevSubs.map((sub) => ({
        ...sub,
        chapters: sub.chapters.map((ch) => ({
          ...ch,
          topics: ch.topics.map((t) =>
            t.id === topicId ? { ...t, completed: !t.completed } : t
          ),
        })),
      }))
    );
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
  };

  const handleTopicFinishedInLearn = (topic: Topic) => {
    // Mark as completed
    handleToggleTopicCompletion(topic.id);
    // Navigate to memory notes
    setCurrentMode('memory-notes');
  };

  const handleAddMemorySheet = (sheet: MemorySheet) => {
    setMemorySheets((prev) => [sheet, ...prev.filter((s) => s.id !== sheet.id)]);
  };

  const handleAddSubject = (newSubject: Subject) => {
    setSubjects((prev) => [newSubject, ...prev]);
    setCurrentSubjectId(newSubject.id);
    const firstTopic = newSubject.chapters[0]?.topics[0];
    if (firstTopic) {
      setCurrentTopicId(firstTopic.id);
    }
    setCurrentMode('dashboard');
  };

  // Overall syllabus progress calculation
  const totalTopics = allCurrentTopics.length;
  const completedTopics = allCurrentTopics.filter((t) => t.completed).length;
  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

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
      />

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
