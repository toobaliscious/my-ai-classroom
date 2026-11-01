export type StudyMode =
  | 'dashboard'
  | 'learn'
  | 'practice'
  | 'revise'
  | 'exam'
  | 'memory-notes'
  | 'upload'
  | 'achievements';

export type LanguageMode = 'roman-urdu' | 'english' | 'urdu';

export type TeachingStyle = 'friendly' | 'exam-focused' | 'strict-prof' | 'eli5';

export interface Achievement {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'streak' | 'chapter' | 'viva' | 'exam' | 'flashcard' | 'memory' | 'curriculum';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  currentProgress: number;
  maxProgress: number;
  iconType: 'streak' | 'chapter' | 'mic' | 'trophy' | 'cards' | 'sheet' | 'target' | 'pioneer';
  quote: string;
}

export interface UserLevel {
  level: number;
  title: string;
  currentXP: number;
  nextLevelXP: number;
}

export interface Topic {
  id: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  completed: boolean;
  masteryScore?: number; // 0-100
  lastStudied?: string;
  isWeak?: boolean;
}

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  description: string;
  topics: Topic[];
}

export interface KeyTerminology {
  term: string;
  definition: string;
}

export interface Subject {
  id: string;
  title: string;
  code: string;
  overview: string;
  icon?: string;
  color: string;
  chapters: Chapter[];
  keyTerminology?: KeyTerminology[];
  materialContext?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isSpoken?: boolean;
}

export interface EvaluationResult {
  score: number; // 0 - 10
  maxScore: number;
  grade: string; // "A+", "A", "B", etc.
  conceptualAccuracy: string;
  strengths: string[];
  mistakes: string[];
  improvedExamAnswer: string;
  urduFeedback: string;
  keyTermsUsed: string[];
  keyTermsMissed: string[];
  recommendedReview: string;
}

export interface MCQ {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ShortQuestion {
  id: string;
  question: string;
  maxMarks: number;
  idealAnswer: string;
  keyPoints: string[];
}

export interface LongQuestion {
  id: string;
  question: string;
  maxMarks: number;
  scenario: string;
  markingRubric: string[];
  idealAnswerOutline: string;
}

export interface AssessmentData {
  topic: string;
  mcqs: MCQ[];
  shortQuestions: ShortQuestion[];
  longQuestions: LongQuestion[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint: string;
  romanUrduHook: string;
  category: string;
  masteryLevel?: 'again' | 'hard' | 'good' | 'easy' | 'unseen';
}

export interface MemorySheet {
  id: string;
  title: string;
  topic: string;
  subjectTitle: string;
  definition: string;
  keywords: string[];
  mainPoints: string[];
  practicalExample: string;
  likelyExamQuestion: {
    question: string;
    modelAnswer: string;
    scoringTips: string;
  };
  quickRecallHook: string;
  createdAt: string;
}

export interface StudyProgress {
  currentSubjectId: string;
  currentTopicId: string;
  streakDays: number;
  studyMinutes: number;
  completedTopicsCount: number;
  quizzesTaken: number;
  avgScore: number;
}
