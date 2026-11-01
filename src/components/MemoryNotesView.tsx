import React, { useState } from 'react';
import { Subject, Topic, MemorySheet, StudyMode } from '../types';
import { generateMemorySheet } from '../services/api';
import {
  FileText,
  Sparkles,
  Copy,
  Printer,
  Check,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Award,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface MemoryNotesViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  memorySheets: MemorySheet[];
  onAddMemorySheet: (sheet: MemorySheet) => void;
  onNavigate: (mode: StudyMode) => void;
}

export const MemoryNotesView: React.FC<MemoryNotesViewProps> = ({
  currentSubject,
  currentTopic,
  memorySheets,
  onAddMemorySheet,
  onNavigate,
}) => {
  const [selectedSheetId, setSelectedSheetId] = useState<string | null>(
    memorySheets[0]?.id || null
  );
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Active sheet
  const activeSheet =
    memorySheets.find((s) => s.id === selectedSheetId) ||
    memorySheets.find((s) => s.topic === currentTopic.title) ||
    memorySheets[0];

  // Generate Memory Sheet via AI
  const handleGenerateSheet = async () => {
    setGenerating(true);
    try {
      const newSheet = await generateMemorySheet({
        topic: currentTopic.title,
        subject: currentSubject.title,
        materialContext: currentSubject.materialContext,
      });

      onAddMemorySheet(newSheet);
      setSelectedSheetId(newSheet.id);
    } catch (err) {
      console.error('Error generating memory sheet:', err);
    } finally {
      setGenerating(false);
    }
  };

  // Copy sheet text to clipboard
  const handleCopyText = () => {
    if (!activeSheet) return;
    const formatted = `=== MEMORY SHEET: ${activeSheet.topic} ===
Subject: ${activeSheet.subjectTitle}

[DEFINITION]
${activeSheet.definition}

[CORE KEYWORDS]
${activeSheet.keywords.join(', ')}

[MAIN POINTS]
${activeSheet.mainPoints.map((p) => `• ${p}`).join('\n')}

[PRACTICAL EXAMPLE]
${activeSheet.practicalExample}

[LIKELY UNIVERSITY EXAM QUESTION]
Question: ${activeSheet.likelyExamQuestion.question}
Model Answer: ${activeSheet.likelyExamQuestion.modelAnswer}
Examiner Tips: ${activeSheet.likelyExamQuestion.scoringTips}

[QUICK RECALL HOOK]
${activeSheet.quickRecallHook}
`;

    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Print sheet
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <FileText className="w-4 h-4 text-purple-600" />
            <span>High-Yield Memory Notes Library</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Compact Revision Sheets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ultra-concentrated 1-page summary generated after mastering each university topic.
          </p>
        </div>

        {/* Generate for Current Topic CTA */}
        <button
          onClick={handleGenerateSheet}
          disabled={generating}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-bold text-xs shadow-md shadow-purple-200 transition-all flex items-center gap-2 cursor-pointer self-start sm:self-center"
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {generating ? 'Drafting Sheet...' : `Generate for: ${currentTopic.title.slice(0, 20)}...`}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: List of saved memory sheets */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Available Sheets ({memorySheets.length})
          </p>
          <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
            {memorySheets.map((sheet) => {
              const isSelected = activeSheet?.id === sheet.id;
              return (
                <button
                  key={sheet.id}
                  onClick={() => setSelectedSheetId(sheet.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-200 font-bold'
                      : 'bg-white hover:bg-purple-50 text-slate-700 border-slate-200/80 font-medium'
                  }`}
                >
                  <p className="text-xs truncate">{sheet.topic}</p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      isSelected ? 'text-purple-200' : 'text-slate-400'
                    }`}
                  >
                    {sheet.subjectTitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Sheet Display */}
        <div className="lg:col-span-3">
          {activeSheet ? (
            <div className="bg-white rounded-3xl border border-purple-200 shadow-xl p-6 sm:p-8 space-y-6 print:shadow-none print:border-none">
              {/* Sheet Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-100 gap-3">
                <div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    {activeSheet.subjectTitle}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                    {activeSheet.topic}
                  </h3>
                </div>

                {/* Print & Copy Actions */}
                <div className="flex items-center gap-2 self-start sm:self-center print:hidden">
                  <button
                    onClick={handleCopyText}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Copy formatted memory sheet to clipboard"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Print sheet"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print</span>
                  </button>
                </div>
              </div>

              {/* 1. Formal Definition */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>1. Formal University Definition</span>
                </h4>
                <p className="text-sm font-medium text-slate-800 bg-purple-50/60 p-4 rounded-2xl border border-purple-100 leading-relaxed">
                  {activeSheet.definition}
                </p>
              </div>

              {/* 2. Keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  2. High-Yield Keywords & Terminology:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeSheet.keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* 3. Main Points */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  3. Core Points to Remember:
                </h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activeSheet.mainPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-2 shrink-0"></span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. Practical Real-World Example */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>4. Practical Engineering / Real-World Example</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 bg-blue-50/50 p-4 rounded-2xl border border-blue-100 leading-relaxed italic">
                  "{activeSheet.practicalExample}"
                </p>
              </div>

              {/* 5. Likely Exam Question & Model Answer */}
              <div className="space-y-3 bg-slate-900 text-slate-100 p-5 sm:p-6 rounded-2xl">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                  <Award className="w-4 h-4" />
                  <span>5. Likely Semester Exam Question & Full Marks Answer</span>
                </div>

                <p className="font-bold text-sm text-white">
                  "{activeSheet.likelyExamQuestion.question}"
                </p>

                <div className="pt-2 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-mono">
                  {activeSheet.likelyExamQuestion.modelAnswer}
                </div>

                <div className="pt-2 border-t border-slate-800 text-[11px] text-amber-300 font-sans">
                  <strong>Examiner Marking Tip:</strong>{' '}
                  {activeSheet.likelyExamQuestion.scoringTips}
                </div>
              </div>

              {/* 6. Quick Recall Hook (Roman Urdu) */}
              <div className="p-4 rounded-2xl bg-linear-to-r from-purple-100 to-indigo-100 border border-purple-200 text-xs sm:text-sm text-purple-900 space-y-1">
                <span className="font-extrabold text-purple-950 block">
                  🎯 Quick Roman Urdu Memory Hook / Mnemonic:
                </span>
                <p className="italic font-medium leading-relaxed">
                  "{activeSheet.quickRecallHook}"
                </p>
              </div>

              {/* Bottom Quick Drill Action */}
              <div className="pt-4 border-t border-purple-100 flex items-center justify-between text-xs print:hidden">
                <span className="text-slate-400">Created: {activeSheet.createdAt}</span>
                <button
                  onClick={() => onNavigate('revise')}
                  className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>Practice with Flashcards</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 border border-purple-100 text-center space-y-4">
              <FileText className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-500">
                No memory sheet generated yet for this topic. Click "Generate for Topic" above to create one!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
