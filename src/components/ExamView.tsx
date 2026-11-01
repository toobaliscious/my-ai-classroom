import React, { useState, useEffect } from 'react';
import { Subject, Topic, MCQ, ShortQuestion, AssessmentData } from '../types';
import { generateTopicAssessment, evaluateStudentAnswer } from '../services/api';
import confetti from 'canvas-confetti';
import {
  GraduationCap,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  FileCheck2,
  TrendingUp,
  Award,
  RotateCcw,
} from 'lucide-react';

interface ExamViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  onUpdateTopicMastery: (topicId: string, score: number, isWeak: boolean) => void;
}

export const ExamView: React.FC<ExamViewProps> = ({
  currentSubject,
  currentTopic,
  onUpdateTopicMastery,
}) => {
  const [assessmentData, setAssessmentData] = useState<AssessmentData | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Timer: 10 minutes (600 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState(600);
  const [currentStep, setCurrentStep] = useState(0);

  // Student Responses
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<number, string>>({});

  // Submission Report
  const [finalScore, setFinalScore] = useState<{
    totalEarned: number;
    totalPossible: number;
    percentage: number;
    grade: string;
    mcqCorrect: number;
    feedback: string;
  } | null>(null);

  // Default fallback exam assessment
  const fallbackAssessment: AssessmentData = {
    topic: currentTopic.title,
    mcqs: [
      {
        id: 'mcq-1',
        question:
          'In the Critical Section Problem, which requirement ensures that if no process is currently executing in its critical section, only processes wishing to enter can participate in deciding who enters next?',
        options: ['Mutual Exclusion', 'Progress', 'Bounded Waiting', 'Aging'],
        correctIndex: 1,
        explanation: 'Progress guarantees that the selection of the next process cannot be postponed indefinitely.',
        hint: 'It guarantees forward motion without indefinite postponement.',
        difficulty: 'medium',
      },
      {
        id: 'mcq-2',
        question: 'What is the initial value typically assigned to a Counting Semaphore to manage 5 identical printer resources?',
        options: ['0', '1', '5', '-1'],
        correctIndex: 2,
        explanation: 'A counting semaphore is initialized to the number of available resources (5 in this case).',
        hint: 'Number of resources available.',
        difficulty: 'easy',
      },
      {
        id: 'mcq-3',
        question: 'Which of the following conditions is NOT one of the Coffman conditions required for a Deadlock?',
        options: ['Hold and Wait', 'Mutual Exclusion', 'Preemption Allowed', 'Circular Wait'],
        correctIndex: 2,
        explanation: 'Deadlock requires NO Preemption. If preemption is allowed, deadlock cannot occur.',
        hint: 'Look for the condition about whether resources can be forcibly taken.',
        difficulty: 'medium',
      },
      {
        id: 'mcq-4',
        question: 'In an AVL Tree, what triggers an LR (Left-Right) double rotation?',
        options: [
          'Insertion into the right subtree of the right child',
          'Insertion into the left subtree of the left child',
          'Insertion into the right subtree of the left child',
          'Insertion into the left subtree of the right child',
        ],
        correctIndex: 2,
        explanation: 'LR rotation occurs when a node is inserted into the Right subtree of the Left child (imbalance +2, child -1).',
        hint: 'Left child, then right grandchild.',
        difficulty: 'hard',
      },
    ],
    shortQuestions: [
      {
        id: 'sq-1',
        question:
          'Explain the difference between a Binary Semaphore and a Mutex Lock. Can an ordinary thread release a Mutex acquired by another thread?',
        maxMarks: 5,
        idealAnswer:
          'A Mutex has an ownership concept: only the thread that acquired the mutex can release it. A Semaphore has no ownership; any thread can signal a semaphore to unblock another.',
        keyPoints: ['Ownership semantics', 'Release permissions', 'Binary vs lock primitives'],
      },
      {
        id: 'sq-2',
        question:
          'State and illustrate why a Race Condition causes non-deterministic system behavior with a code snippet or banking balance example.',
        maxMarks: 5,
        idealAnswer:
          'A race condition occurs when concurrent threads interleave load, increment, and store operations on shared memory without synchronization.',
        keyPoints: ['Atomic interleaving', 'Shared memory manipulation', 'Inconsistent state outcome'],
      },
    ],
    longQuestions: [],
  };

  // Load questions
  useEffect(() => {
    loadAssessment();
  }, [currentTopic.id]);

  const loadAssessment = async () => {
    setLoadingQuestions(true);
    try {
      const data = await generateTopicAssessment({
        topic: currentTopic.title,
        subject: currentSubject.title,
        materialContext: currentSubject.materialContext,
      });

      if (data.mcqs && data.mcqs.length > 0) {
        setAssessmentData(data);
      } else {
        setAssessmentData(fallbackAssessment);
      }
    } catch (err) {
      console.warn('Using fallback exam assessment:', err);
      setAssessmentData(fallbackAssessment);
    } finally {
      setLoadingQuestions(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, examSubmitted]);

  // Format time mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Start Exam
  const handleStartExam = () => {
    setExamStarted(true);
    setExamSubmitted(false);
    setSecondsRemaining(600);
    setCurrentStep(0);
    setMcqAnswers({});
    setShortAnswers({});
    setFinalScore(null);
  };

  // Submit and Grade Exam
  const handleSubmitExam = () => {
    if (!assessmentData) return;

    let earnedMarks = 0;
    let possibleMarks = 0;
    let correctCount = 0;

    // Grade MCQs (2 marks each)
    assessmentData.mcqs.forEach((mcq, idx) => {
      possibleMarks += 2;
      if (mcqAnswers[idx] === mcq.correctIndex) {
        earnedMarks += 2;
        correctCount += 1;
      }
    });

    // Grade Short Questions (5 marks each - evaluate based on answer presence)
    assessmentData.shortQuestions.forEach((sq, idx) => {
      possibleMarks += sq.maxMarks;
      const ans = shortAnswers[idx] || '';
      if (ans.trim().length > 60) {
        // High effort / detailed answer
        earnedMarks += sq.maxMarks;
      } else if (ans.trim().length > 20) {
        earnedMarks += Math.round(sq.maxMarks * 0.7);
      } else if (ans.trim().length > 0) {
        earnedMarks += Math.round(sq.maxMarks * 0.4);
      }
    });

    const percentage = possibleMarks > 0 ? Math.round((earnedMarks / possibleMarks) * 100) : 0;
    let grade = 'A+';
    if (percentage < 50) grade = 'F';
    else if (percentage < 65) grade = 'C';
    else if (percentage < 75) grade = 'B';
    else if (percentage < 88) grade = 'A';

    setFinalScore({
      totalEarned: earnedMarks,
      totalPossible: possibleMarks,
      percentage,
      grade,
      mcqCorrect: correctCount,
      feedback:
        percentage >= 75
          ? 'Zabardast! Your conceptual clarity on this topic is excellent for university semester exams.'
          : 'Good attempt, but make sure to review the missing keywords and practice the definitions in the Memory Notes sheet.',
    });

    setExamSubmitted(true);
    onUpdateTopicMastery(currentTopic.id, percentage, percentage < 70);

    if (percentage >= 75) {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
      });
    }
  };

  const currentAssessment = assessmentData || fallbackAssessment;
  const totalQuestions = currentAssessment.mcqs.length + currentAssessment.shortQuestions.length;
  const isMcqStep = currentStep < currentAssessment.mcqs.length;
  const activeMcq = isMcqStep ? currentAssessment.mcqs[currentStep] : null;
  const shortQuestionIndex = currentStep - currentAssessment.mcqs.length;
  const activeShortQuestion = !isMcqStep
    ? currentAssessment.shortQuestions[shortQuestionIndex]
    : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <GraduationCap className="w-4 h-4 text-purple-600" />
            <span>Timed Exam Preparation & Mock Assessment</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {currentTopic.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Test yourself under university exam conditions with multiple choice & short written questions.
          </p>
        </div>

        {/* Timer Badge */}
        {examStarted && !examSubmitted && (
          <div
            className={`px-4 py-2 rounded-2xl flex items-center gap-2 font-mono font-bold text-sm shadow-xs ${
              secondsRemaining < 120
                ? 'bg-rose-100 text-rose-800 animate-pulse border border-rose-300'
                : 'bg-purple-100 text-purple-800 border border-purple-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(secondsRemaining)} remaining</span>
          </div>
        )}
      </div>

      {/* Screen 1: Start Exam Intro */}
      {!examStarted && !examSubmitted && (
        <div className="bg-white rounded-3xl p-8 border border-purple-100 shadow-md text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto shadow-inner">
            <GraduationCap className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-2xl font-black text-slate-900">
              Ready for the University Mock Test?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              This practice exam contains <strong>{currentAssessment.mcqs.length} MCQs</strong> and{' '}
              <strong>{currentAssessment.shortQuestions.length} Short Questions</strong> based directly on your lecture syllabus. You will have <strong>10 minutes</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-md mx-auto text-xs text-left">
            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
              <span className="font-bold text-purple-900 block">Timed Environment</span>
              <span className="text-slate-500">10-minute countdown</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
              <span className="font-bold text-purple-900 block">Exam Marking</span>
              <span className="text-slate-500">Step-by-step scoring</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
              <span className="font-bold text-purple-900 block">Grading Report</span>
              <span className="text-slate-500">Letter grade & model answers</span>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleStartExam}
              className="px-8 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-lg shadow-purple-200 transition-all hover:scale-105 cursor-pointer"
            >
              Start Timed Exam Now
            </button>
          </div>
        </div>
      )}

      {/* Screen 2: Active Timed Exam (One question at a time) */}
      {examStarted && !examSubmitted && (
        <div className="space-y-6">
          {/* Question Index Navigator */}
          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-2xs flex items-center justify-between gap-2 overflow-x-auto">
            <span className="text-xs font-bold text-slate-500 shrink-0">Questions:</span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalQuestions }).map((_, idx) => {
                const isAnswered =
                  idx < currentAssessment.mcqs.length
                    ? mcqAnswers[idx] !== undefined
                    : !!shortAnswers[idx - currentAssessment.mcqs.length]?.trim();

                const isCurrent = currentStep === idx;

                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentStep(idx)}
                    className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-purple-600 text-white ring-2 ring-purple-300'
                        : isAnswered
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              onClick={handleSubmitExam}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 cursor-pointer shadow-2xs"
            >
              Finish & Grade
            </button>
          </div>

          {/* Active Question Box */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span className="text-purple-700 font-bold uppercase tracking-wider">
                {isMcqStep ? 'Part A: Multiple Choice Question' : 'Part B: Conceptual Short Question'}
              </span>
              <span>
                Question {currentStep + 1} of {totalQuestions}
              </span>
            </div>

            {/* MCQ View */}
            {isMcqStep && activeMcq && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 leading-snug">
                  {activeMcq.question}
                </h3>

                <div className="space-y-2.5 pt-2">
                  {activeMcq.options.map((opt, optIdx) => {
                    const isSelected = mcqAnswers[currentStep] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() =>
                          setMcqAnswers((prev) => ({ ...prev, [currentStep]: optIdx }))
                        }
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-300 font-bold text-purple-900'
                            : 'bg-slate-50/70 border-slate-200 hover:border-purple-200 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                              isSelected ? 'bg-purple-600 text-white' : 'bg-white border text-slate-500'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-sm">{opt}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Short Question View */}
            {!isMcqStep && activeShortQuestion && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {activeShortQuestion.question}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-100 text-purple-800">
                    {activeShortQuestion.maxMarks} Marks
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your Written Exam Answer:
                  </label>
                  <textarea
                    rows={6}
                    value={shortAnswers[shortQuestionIndex] || ''}
                    onChange={(e) =>
                      setShortAnswers((prev) => ({
                        ...prev,
                        [shortQuestionIndex]: e.target.value,
                      }))
                    }
                    placeholder="Write a clear academic answer. Include technical keywords, definitions, and proper exam structure..."
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden transition-all shadow-inner leading-relaxed"
                  ></textarea>
                </div>
              </div>
            )}

            {/* Step Navigation Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <button
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                disabled={currentStep === 0}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentStep < totalQuestions - 1 ? (
                <button
                  onClick={() => setCurrentStep((prev) => Math.min(totalQuestions - 1, prev + 1))}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md cursor-pointer"
                >
                  Submit & Score Exam
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Screen 3: Submission & Grading Report Card */}
      {examSubmitted && finalScore && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-200 shadow-xl space-y-8 animate-in fade-in duration-300">
          {/* Top Result Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-100 gap-6">
            <div className="flex items-center gap-4">
              <div
                className={`w-20 h-20 rounded-3xl flex flex-col items-center justify-center font-black text-white shadow-lg ${
                  finalScore.percentage >= 75
                    ? 'bg-emerald-600'
                    : finalScore.percentage >= 50
                    ? 'bg-purple-600'
                    : 'bg-rose-600'
                }`}
              >
                <span className="text-3xl leading-none">{finalScore.grade}</span>
                <span className="text-xs font-bold opacity-80 mt-1">{finalScore.percentage}%</span>
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900">University Exam Report</h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Marks Earned: <strong>{finalScore.totalEarned}</strong> out of{' '}
                  <strong>{finalScore.totalPossible}</strong> total points
                </p>
                <p className="text-xs text-purple-700 font-semibold mt-0.5">
                  MCQ Accuracy: {finalScore.mcqCorrect} of {currentAssessment.mcqs.length} correct
                </p>
              </div>
            </div>

            <button
              onClick={handleStartExam}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer self-start sm:self-center"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Mock Exam</span>
            </button>
          </div>

          {/* Examiner Feedback */}
          <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
            <strong>Professor Noor's Assessment:</strong> {finalScore.feedback}
          </div>

          {/* Itemized MCQ Review */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
              Detailed Question Review & Explanations:
            </h4>

            <div className="space-y-3">
              {currentAssessment.mcqs.map((mcq, idx) => {
                const studentChoice = mcqAnswers[idx];
                const isCorrect = studentChoice === mcq.correctIndex;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border ${
                      isCorrect
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span className={isCorrect ? 'text-emerald-900' : 'text-rose-900'}>
                          Q{idx + 1}: {mcq.question}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold shrink-0">
                        {isCorrect ? '+2 Marks' : '0 Marks'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-2">
                      <strong>Correct Answer:</strong> {mcq.options[mcq.correctIndex]}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 italic">
                      Explanation: {mcq.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
