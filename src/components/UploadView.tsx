import React, { useState } from 'react';
import { Subject } from '../types';
import { analyzeCourseMaterial } from '../services/api';
import {
  UploadCloud,
  FileText,
  FileCode,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  Layers,
} from 'lucide-react';

interface UploadViewProps {
  onAddSubject: (subject: Subject) => void;
  onSelectSubject: (subject: Subject) => void;
}

export const UploadView: React.FC<UploadViewProps> = ({
  onAddSubject,
  onSelectSubject,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successSubject, setSuccessSubject] = useState<Subject | null>(null);

  // File drop handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMsg(null);

      // Read text if txt, markdown, etc.
      if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setTextContent((event.target?.result as string) || '');
        };
        reader.readAsText(file);
      }
    }
  };

  // Process and analyze with Gemini
  const handleAnalyze = async () => {
    if (!selectedFile && !textContent.trim()) {
      setErrorMsg('Please select a PDF/PPT/TXT file or paste your lecture text.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setSuccessSubject(null);

    try {
      let rawBase64 = '';
      if (selectedFile && selectedFile.type === 'application/pdf') {
        const buffer = await selectedFile.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        rawBase64 = btoa(binary);
      }

      const analyzed = await analyzeCourseMaterial({
        textContent: textContent || (selectedFile ? `Document: ${selectedFile.name}` : ''),
        fileName: selectedFile?.name || 'Uploaded Syllabus',
        rawBase64: rawBase64 || undefined,
        mimeType: selectedFile?.type,
      });

      const newSubject: Subject = {
        id: 'sub-' + Date.now(),
        title: analyzed.subjectTitle || 'Custom University Course',
        code: analyzed.subjectCode || 'UNI-101',
        overview: analyzed.overview || 'AI structured curriculum from student uploaded lecture notes.',
        color: 'from-purple-600 to-indigo-600',
        chapters: (analyzed.chapters || []).map((ch: any, idx: number) => ({
          id: `ch-${Date.now()}-${idx}`,
          chapterNumber: ch.chapterNumber || idx + 1,
          title: ch.title,
          description: ch.description || '',
          topics: (ch.topics || []).map((tp: any, tIdx: number) => ({
            id: `top-${Date.now()}-${idx}-${tIdx}`,
            title: tp.title,
            summary: tp.summary || '',
            estimatedMinutes: tp.estimatedMinutes || 20,
            completed: false,
          })),
        })),
        keyTerminology: analyzed.keyTerminology || [],
        materialContext: textContent || `Course lecture material for ${analyzed.subjectTitle}`,
      };

      onAddSubject(newSubject);
      setSuccessSubject(newSubject);
    } catch (err: any) {
      console.error('Material upload error:', err);
      setErrorMsg(err?.message || 'Could not parse material. Please try again with text or another document.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Quick load demo university lectures
  const handleLoadSampleLecture = (type: 'dbms' | 'cn' | 'se') => {
    if (type === 'dbms') {
      setTextContent(`DATABASE MANAGEMENT SYSTEMS (CS-304)
Chapter 1: Relational Database Design & Normalization
Database Normalization minimizes data redundancy and avoids insertion, deletion, and update anomalies.
1NF (First Normal Form): All attributes must contain atomic (indivisible) values. No repeating groups.
2NF (Second Normal Form): In 1NF and no non-prime attribute is partially dependent on any candidate key (requires full functional dependency).
3NF (Third Normal Form): In 2NF and no non-prime attribute is transitively dependent on any candidate key (X -> Y requires X is superkey or Y is prime attribute).
BCNF (Boyce-Codd Normal Form): Strict 3NF where for every functional dependency X -> Y, X must be a superkey.

Chapter 2: Transaction Management & ACID Properties
A transaction is a logical unit of database processing that includes one or more database operations.
ACID Properties:
1. Atomicity: All or nothing execution (guaranteed by rollback log).
2. Consistency: Database state remains valid according to constraints.
3. Isolation: Concurrent execution does not interfere (Two-Phase Locking 2PL).
4. Durability: Committed updates survive system crashes (Write-Ahead Logging WAL).`);
    } else if (type === 'cn') {
      setTextContent(`COMPUTER NETWORKS & PROTOCOLS (CS-307)
Chapter 1: The OSI Reference Model & TCP/IP Protocol Suite
Layers:
1. Physical: Bit transmission over physical medium (cables, fiber, RF).
2. Data Link: Framing, physical MAC addressing, error detection (CRC), CSMA/CD.
3. Network: Logical IP routing, packet forwarding, ICMP, Dijkstra OSPF.
4. Transport: End-to-end communication, port addressing.
   - TCP: Connection-oriented, 3-way handshake (SYN, SYN-ACK, ACK), reliable, flow control (Sliding Window), congestion control (Slow Start).
   - UDP: Connectionless, unreliable, low-overhead datagram protocol used in DNS and VoIP.
5. Application: HTTP/HTTPS, DNS, SMTP, FTP.

Chapter 2: Subnetting & IP Addressing
IPv4 32-bit addresses in 4 octets. CIDR notation (e.g., /24 = 255.255.255.0).
Subnet calculation: Number of hosts = 2^(32 - prefix) - 2 (subtract network and broadcast addresses).`);
    } else {
      setTextContent(`SOFTWARE ENGINEERING & ARCHITECTURES (CS-403)
Chapter 1: Software Design Patterns (GoF)
1. Creational Patterns:
   - Singleton: Ensures a class has only one instance and provides global access point.
   - Factory Method: Defines interface for object creation, letting subclasses decide which class to instantiate.
2. Structural Patterns:
   - Adapter: Converts the interface of a class into another interface clients expect.
   - Decorator: Attaches additional responsibilities to an object dynamically without subclassing.
3. Behavioral Patterns:
   - Observer: Defines a one-to-many dependency so that when one object changes state, all dependents are notified automatically.
   - Strategy: Defines family of algorithms, encapsulates each one, making them interchangeable.`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <UploadCloud className="w-4 h-4 text-purple-600" />
            <span>Course Material Upload Center</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Upload PDF, PPT, TXT & Lecture Notes
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gemini parses your university slides and converts them into an interactive chapter-by-chapter curriculum.
          </p>
        </div>
      </div>

      {/* Success Notification */}
      {successSubject && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
                New Course Created!
              </span>
              <h3 className="text-lg font-black text-slate-900">{successSubject.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {successSubject.chapters.length} chapters,{' '}
                {successSubject.chapters.flatMap((c) => c.topics).length} modular topics ready to learn.
              </p>
            </div>
          </div>

          <button
            onClick={() => onSelectSubject(successSubject)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Start Learning Course</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Dropzone & Input Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
        {/* File Drag and Drop Card */}
        <label
          htmlFor="course-file-upload"
          className="border-2 border-dashed border-purple-200 hover:border-purple-500 rounded-3xl p-8 flex flex-col items-center justify-center text-center bg-purple-50/30 hover:bg-purple-50/60 transition-all cursor-pointer group"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-100 group-hover:bg-purple-600 text-purple-700 group-hover:text-white flex items-center justify-center transition-all shadow-xs mb-3">
            <UploadCloud className="w-7 h-7" />
          </div>

          <span className="font-bold text-sm text-slate-900">
            {selectedFile ? selectedFile.name : 'Choose a file or drag & drop here'}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Supports PDF, PowerPoint outlines (.ppt/.pptx), text notes (.txt, .md)
          </span>

          <input
            id="course-file-upload"
            type="file"
            accept=".pdf,.txt,.md,.ppt,.pptx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {/* Or Paste Raw Lecture Notes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-purple-600" />
              <span>Or Paste University Syllabus / Lecture Text:</span>
            </label>
            <span className="text-[11px] text-slate-400">
              {textContent.length} characters entered
            </span>
          </div>

          <textarea
            rows={7}
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Paste your professor's lecture outline, syllabus, slide bullet points, or chapter summaries here..."
            className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden transition-all shadow-inner font-mono leading-relaxed"
          ></textarea>
        </div>

        {/* Quick Sample University Syllabi Buttons */}
        <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
          <span className="text-xs font-bold text-purple-900 block">
            ⚡ Quick Load Demo University Courses:
          </span>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleLoadSampleLecture('dbms')}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-800 border border-purple-200 font-semibold transition-colors cursor-pointer"
            >
              Database Systems (CS-304)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSampleLecture('cn')}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-800 border border-purple-200 font-semibold transition-colors cursor-pointer"
            >
              Computer Networks (CS-307)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSampleLecture('se')}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-800 border border-purple-200 font-semibold transition-colors cursor-pointer"
            >
              Software Design Patterns (CS-403)
            </button>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (!selectedFile && !textContent.trim())}
            className="px-7 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-xs sm:text-sm shadow-md shadow-purple-200 transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isAnalyzing ? 'Analyzing Materials with Gemini...' : 'Generate AI Course & Syllabus'}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
};
