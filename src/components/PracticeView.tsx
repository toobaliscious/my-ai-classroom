import React, { useState, useEffect, useRef } from 'react';
import { Subject, Topic, EvaluationResult, LanguageMode } from '../types';
import { evaluateStudentAnswer, generateTopicAssessment } from '../services/api';
import {
  VoiceRecognitionManager,
  VoiceSpeaker,
  isSpeechRecognitionSupported,
} from '../services/voice';
import confetti from 'canvas-confetti';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

interface PracticeViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  language: LanguageMode;
  onUpdateTopicMastery: (topicId: string, score: number, isWeak: boolean) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  currentSubject,
  currentTopic,
  language,
  onUpdateTopicMastery,
}) => {
  const [questionsList, setQuestionsList] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice state
  const [isListening, setIsListening] = useState(false);
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [isSpeakingFeedback, setIsSpeakingFeedback] = useState(false);

  const voiceManagerRef = useRef<VoiceRecognitionManager | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    voiceManagerRef.current = new VoiceRecognitionManager();
    return () => {
      voiceManagerRef.current?.stopListening();
      VoiceSpeaker.stop();
    };
  }, []);

  // Pre-seed or fetch questions for current topic
  useEffect(() => {
    VoiceSpeaker.stop();
    setEvaluationResult(null);
    setStudentAnswer('');
    setErrorMsg(null);

    // Initial default high-yield university questions
    const fallbackQuestions: Record<string, string[]> = {
      'top-os-101': [
        'Explain what a Race Condition is with a practical concurrency example. What are the three requirements to solve the Critical Section problem?',
        'Differentiate between Mutex Locks and Spinlocks. In what hardware situations is a Spinlock preferable over a mutex?',
        'Why does a software solution for mutual exclusion require bounded waiting? What happens if bounded waiting is violated?',
      ],
      'top-os-102': [
        'Define a Counting Semaphore and explain the atomic operation of wait() and signal(). How does it prevent busy-waiting?',
        'Can a binary semaphore be used to solve the Mutual Exclusion problem? Provide the pseudocode structure.',
      ],
      'top-dsa-101': [
        'Why does an Inorder Traversal of a Binary Search Tree produce keys in ascending order? Prove this with recursion logic.',
        'What is the worst-case time complexity of searching a value in an unbalanced BST, and how do AVL trees solve this problem?',
      ],
      'top-dsa-102': [
        'Explain the four rotation cases in an AVL Tree (LL, RR, LR, RL). When is a double rotation strictly necessary?',
      ],
    };

    const qs = fallbackQuestions[currentTopic.id] || [
      `Define "${currentTopic.title}" and explain its primary technical purpose in university engineering.`,
      `What are the most frequent exam mistakes and edge cases associated with "${currentTopic.title}"?`,
      `Provide a step-by-step example showing how "${currentTopic.title}" executes in practical software systems.`,
    ];

    setQuestionsList(qs);
    setCurrentQuestionIndex(0);
  }, [currentTopic.id]);

  const activeQuestion = questionsList[currentQuestionIndex] || 'Loading question...';

  // Speak the question out loud (Oral Examiner mode)
  const speakQuestion = () => {
    if (isSpeakingQuestion) {
      VoiceSpeaker.stop();
      setIsSpeakingQuestion(false);
    } else {
      setIsSpeakingQuestion(true);
      VoiceSpeaker.speak(activeQuestion, {
        lang: 'english',
        onEnd: () => setIsSpeakingQuestion(false),
        onError: () => setIsSpeakingQuestion(false),
      });
    }
  };

  // Toggle Microphone recording
  const toggleListening = () => {
    if (!isSpeechRecognitionSupported()) {
      setSpeechWarning('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      voiceManagerRef.current?.stopListening();
      setIsListening(false);
    } else {
      setSpeechWarning(null);
      const started = voiceManagerRef.current?.startListening(language, {
        onStart: () => setIsListening(true),
        onResult: (transcript, isFinal) => {
          setStudentAnswer((prev) => {
            // Append or replace smoothly
            return transcript;
          });
          if (isFinal) {
            setIsListening(false);
          }
        },
        onError: (err) => {
          setIsListening(false);
          setSpeechWarning(err);
        },
        onEnd: () => setIsListening(false),
      });

      if (!started) {
        setIsListening(false);
      }
    }
  };

  // Evaluate the answer using Gemini API
  const handleEvaluate = async () => {
    if (!studentAnswer.trim() || isEvaluating) return;

    if (isListening) {
      voiceManagerRef.current?.stopListening();
      setIsListening(false);
    }

    setIsEvaluating(true);
    setErrorMsg(null);
    VoiceSpeaker.stop();

    try {
      const result = await evaluateStudentAnswer({
        question: activeQuestion,
        studentAnswer,
        topic: currentTopic.title,
        subject: currentSubject.title,
        materialContext: currentSubject.materialContext,
        questionType: 'oral',
      });

      setEvaluationResult(result);

      // Track topic mastery
      const scoreOutOf100 = Math.round((result.score / 10) * 100);
      const isWeak = result.score < 7;
      onUpdateTopicMastery(currentTopic.id, scoreOutOf100, isWeak);

      // Trigger confetti if high score
      if (result.score >= 8) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      // Read feedback out loud if desired
      if (result.urduFeedback) {
        // can auto speak or leave ready for button
      }
    } catch (err: any) {
      console.error('Evaluation failed:', err);
      setErrorMsg(err?.message || 'Could not evaluate answer. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Speak feedback out loud
  const toggleSpeakFeedback = () => {
    if (!evaluationResult) return;
    if (isSpeakingFeedback) {
      VoiceSpeaker.stop();
      setIsSpeakingFeedback(false);
    } else {
      setIsSpeakingFeedback(true);
      const speech = `${evaluationResult.urduFeedback}. Now here is the model exam answer: ${evaluationResult.improvedExamAnswer}`;
      VoiceSpeaker.speak(speech, {
        lang: language,
        onEnd: () => setIsSpeakingFeedback(false),
        onError: () => setIsSpeakingFeedback(false),
      });
    }
  };

  // Next Question
  const handleNextQuestion = () => {
    VoiceSpeaker.stop();
    setEvaluationResult(null);
    setStudentAnswer('');
    setIsSpeakingQuestion(false);
    setIsSpeakingFeedback(false);

    if (currentQuestionIndex < questionsList.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setCurrentQuestionIndex(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <Mic className="w-4 h-4 text-purple-600" />
            <span>Voice Learning & AI Viva Examiner</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Active Recall: {currentTopic.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Answer out loud using your microphone or type. The AI evaluates your answer against university marking schemes.
          </p>
        </div>

        {/* Question Counter Pill */}
        <div className="px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold self-start sm:self-center">
          Question {currentQuestionIndex + 1} of {questionsList.length}
        </div>
      </div>

      {/* Voice Warning if unavailable */}
      {speechWarning && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{speechWarning} (Voice unavailable — you can type your answer below without any issues).</span>
          </div>
          <button
            onClick={() => setSpeechWarning(null)}
            className="text-amber-900 font-bold hover:underline cursor-pointer ml-3 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Question Card (Step-by-Step Question Presentation) */}
      <div className="bg-linear-to-br from-purple-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between text-xs text-purple-200 font-semibold">
            <span>University Examiner Question</span>
            <button
              onClick={speakQuestion}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              <Volume2 className={`w-3.5 h-3.5 ${isSpeakingQuestion ? 'animate-pulse text-amber-300' : ''}`} />
              <span>{isSpeakingQuestion ? 'Speaking...' : 'Listen Question'}</span>
            </button>
          </div>

          <h3 className="text-lg sm:text-xl font-bold leading-relaxed text-white">
            "{activeQuestion}"
          </h3>

          <div className="flex items-center gap-4 text-xs text-purple-200/90 pt-1">
            <span>Max Marks: 10</span>
            <span>•</span>
            <span>Key Criteria: Conceptual Accuracy & Technical Vocabulary</span>
          </div>
        </div>
      </div>

      {/* Student Answer Input Box with Spoken Mic Button */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <span>Your Spoken or Written Answer:</span>
          </label>
          <div className="text-xs text-slate-400">
            {isListening ? (
              <span className="text-rose-600 font-bold flex items-center gap-1 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                Microphone listening (Speak in Urdu or English)...
              </span>
            ) : (
              <span>Press mic to speak or type directly</span>
            )}
          </div>
        </div>

        <div className="relative">
          <textarea
            rows={5}
            value={studentAnswer}
            onChange={(e) => setStudentAnswer(e.target.value)}
            placeholder="Aap bol kar jawab de saktay hain ya type kar saktay hain... (e.g. In race condition, multiple processes access shared memory concurrently and outcome depends on execution timing...)"
            disabled={isEvaluating}
            className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden transition-all shadow-inner leading-relaxed"
          ></textarea>

          {/* Large Floating Mic Button inside textarea */}
          <button
            type="button"
            onClick={toggleListening}
            className={`absolute bottom-3 right-3 p-3 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-xs font-bold ${
              isListening
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-300 ring-4 ring-rose-200 animate-pulse'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-800'
            }`}
            title="Speak your answer"
          >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{isListening ? 'Stop Speaking' : 'Answer by Voice'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() => {
              setStudentAnswer('');
              setEvaluationResult(null);
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            Clear Answer
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleNextQuestion}
              className="px-4 py-2.5 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50 text-xs font-bold transition-colors cursor-pointer"
            >
              Skip / Next Question
            </button>

            <button
              onClick={handleEvaluate}
              disabled={!studentAnswer.trim() || isEvaluating}
              className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-xs shadow-md shadow-purple-200 transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isEvaluating ? 'Evaluating with Examiner...' : 'Evaluate Answer'}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {errorMsg}
          </div>
        )}
      </div>

      {/* AI Evaluation Report Card */}
      {evaluationResult && (
        <div className="bg-white rounded-3xl border border-purple-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6 p-6 sm:p-8">
          {/* Top Score Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-100 gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-md ${
                  evaluationResult.score >= 8
                    ? 'bg-emerald-600'
                    : evaluationResult.score >= 5
                    ? 'bg-purple-600'
                    : 'bg-amber-600'
                }`}
              >
                <span className="text-2xl leading-none">{evaluationResult.score}</span>
                <span className="text-[10px] font-bold opacity-80">/ 10</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-slate-900">
                    Grade: {evaluationResult.grade}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      evaluationResult.score >= 8
                        ? 'bg-emerald-100 text-emerald-800'
                        : evaluationResult.score >= 5
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {evaluationResult.score >= 8
                      ? 'Exam Ready'
                      : evaluationResult.score >= 5
                      ? 'Good Foundation'
                      : 'Revision Needed'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {evaluationResult.conceptualAccuracy}
                </p>
              </div>
            </div>

            {/* Audio Feedback Button */}
            <button
              onClick={toggleSpeakFeedback}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-xs transition-colors cursor-pointer self-start sm:self-center"
            >
              <Volume2 className={`w-4 h-4 ${isSpeakingFeedback ? 'animate-pulse text-purple-700' : ''}`} />
              <span>{isSpeakingFeedback ? 'Speaking...' : 'Listen Voice Feedback'}</span>
            </button>
          </div>

          {/* Urdu Feedback Section */}
          <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-purple-900 font-bold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4 text-purple-700" />
              <span>Professor Noor's Urdu Feedback (Roman Urdu Breakdown)</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed font-medium">
              {evaluationResult.urduFeedback}
            </p>
          </div>

          {/* Strengths & Mistakes Side-by-Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wide">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>What You Did Right (Marks Earned)</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {evaluationResult.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mistakes / Missing Points */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wide">
                <XCircle className="w-4 h-4 text-amber-600" />
                <span>Gaps & Mistakes (Marks Lost)</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {evaluationResult.mistakes.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Technical Keywords Tracker */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Exam Vocabulary & Technical Keywords:
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              {evaluationResult.keyTermsUsed.map((t, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  {t}
                </span>
              ))}
              {evaluationResult.keyTermsMissed.map((t, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1"
                >
                  <XCircle className="w-3 h-3 text-rose-500" />
                  Missed: {t}
                </span>
              ))}
            </div>
          </div>

          {/* Improved English Model Answer for University Exams */}
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Model Answer for 100% University Exam Marks:</span>
              </div>
              <span className="text-[11px] text-slate-400">Written by Professor Noor</span>
            </div>
            <div className="overflow-x-auto">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-mono whitespace-pre-wrap break-words">
                {evaluationResult.improvedExamAnswer}
              </p>
            </div>
          </div>

          {/* Recommended Revision Recommendation */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-slate-700">Examiner Advice: </span>
              <span className="text-slate-600">{evaluationResult.recommendedReview}</span>
            </div>
            <button
              onClick={handleNextQuestion}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors flex items-center gap-1.5 self-end sm:self-center cursor-pointer shrink-0"
            >
              <span>Practice Next Question</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
