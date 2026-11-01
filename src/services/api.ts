import { ChatMessage, EvaluationResult, AssessmentData, Flashcard, MemorySheet } from '../types';

export async function checkServerHealth(): Promise<{ status: string; hasApiKey: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    return { status: 'offline', hasApiKey: false };
  }
}

export async function sendChatMessage(params: {
  messages: { role: string; content: string }[];
  topic: string;
  subject: string;
  materialContext?: string;
  language: 'roman-urdu' | 'english' | 'urdu';
  teachingStyle: string;
  voiceMode?: boolean;
}): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Server responded with ${res.status}`);
  }

  const data = await res.json();
  return data.reply;
}

export async function evaluateStudentAnswer(params: {
  question: string;
  studentAnswer: string;
  topic: string;
  subject: string;
  materialContext?: string;
  questionType?: string;
}): Promise<EvaluationResult> {
  const res = await fetch('/api/evaluate-answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Evaluation failed with status ${res.status}`);
  }

  return await res.json();
}

export async function generateTopicAssessment(params: {
  topic: string;
  subject: string;
  materialContext?: string;
}): Promise<AssessmentData> {
  const res = await fetch('/api/generate-assessment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Assessment generation failed`);
  }

  return await res.json();
}

export async function generateTopicFlashcards(params: {
  topic: string;
  subject: string;
  materialContext?: string;
}): Promise<{ topic: string; cards: Flashcard[] }> {
  const res = await fetch('/api/generate-flashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Flashcard generation failed`);
  }

  return await res.json();
}

export async function generateMemorySheet(params: {
  topic: string;
  subject: string;
  materialContext?: string;
}): Promise<MemorySheet> {
  const res = await fetch('/api/generate-memory-notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Memory sheet generation failed`);
  }

  const data = await res.json();
  return {
    ...data,
    id: 'mem-' + Date.now(),
    subjectTitle: params.subject,
    createdAt: new Date().toISOString().split('T')[0],
  };
}

export async function analyzeCourseMaterial(params: {
  textContent?: string;
  fileName?: string;
  rawBase64?: string;
  mimeType?: string;
}): Promise<any> {
  const res = await fetch('/api/analyze-material', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.details || `Course material analysis failed`);
  }

  return await res.json();
}
