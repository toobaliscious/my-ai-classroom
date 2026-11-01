# 🎓 My AI Classroom (v1.0.0)

> **AI-Powered University Learning Companion**  
> Master complex university coursework topic-by-topic with interactive bilingual explanations in conversational Roman Urdu & English, spoken voice learning, active recall flashcards, timed mock exams, and compact memory sheets.

[![Version](https://img.shields.io/badge/version-1.0.0-purple.svg)](package.json)
[![React](https://img.shields.io/badge/React-19.0-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Gemini 3.8 Flash](https://img.shields.io/badge/AI%20Model-Gemini%203.8%20Flash-8b5cf6.svg)](https://deepmind.google/technologies/gemini/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

---

## 🌟 Key Features

### 1. 🤖 AI Personal Instructor ("Professor Noor")
- **Bilingual Conversational Teaching**: Explains complex concepts in natural conversational Roman Urdu (*e.g., "Critical Section Problem mein Mutual Exclusion ka matlab yeh hai ke..."*) while strictly retaining technical vocabulary, algorithms, data structures, and code keywords in clear English.
- **Support for 3 Language Modes**:
  - **Roman Urdu**: Conversational Urdu + English technical terms (recommended for South Asian university students).
  - **Academic English**: High-level university pedagogical explanations.
  - **Urdu Script (اردو)**: Formatted Urdu typography with English technical terms in brackets.
- **One-Topic-At-A-Time Pedagogy**: Strict micro-concept learning directly anchored to uploaded university syllabus and lecture slides.
- **Pedagogical Personas**: Toggle between *Mentor (Friendly)*, *High-Yield Exam Focus*, *Simplified (ELI5)*, and *Strict University Professor*.

### 2. 🎙️ Voice Learning & AI Viva Examiner
- **Speech Input (STT)**: Built with browser Web Speech Recognition for spoken questions and oral exam answers in Urdu or English.
- **Spoken Audio Responses (TTS)**: Listen to teacher explanations or oral viva questions read aloud.
- **AI Exam Grading Engine**:
  - Score out of 10 with Letter Grade (*A+, A, B, C, Needs Review*).
  - Conceptual accuracy analysis.
  - Identified strengths vs. mistakes and missing keywords.
  - **Gold-Standard 10/10 Model Exam Answer** formatted for university finals.
  - Conversational Roman Urdu audio/text instructor feedback.
- **Graceful Fallbacks**: Visual warning indicator if microphone permissions or Web Speech API are unsupported in the client browser.

### 3. 📊 Study Dashboard & Syllabus Tracker
- **Modular Curriculum Breakdown**: Interactive chapters and topic checklists with estimated study minutes and completion status.
- **"Continue Where You Left Off"**: Instant one-click resume for the current topic.
- **Study Metrics**: Real-time syllabus completion progress bar, study streak counter, and study minutes timer.
- **Revision Radar**: Automatically flags topics with mastery scores under 75% for targeted revision.

### 4. 🧠 Active Recall & 3D Flashcards
- **3D Flip Cards**: Smooth CSS 3D perspective flip between question and model answer.
- **Spaced Repetition System (SRS)**: Rate recall speed (*Again < 1m, Hard 6m, Good 1d, Easy 4d*).
- **Roman Urdu Memory Hooks**: Memorable mnemonics embedded into every card.
- **Celebration Confetti**: Triggers celebratory particles upon completing a full deck.

### 5. ⏱️ Timed Practice Tests & Mock Exams
- **10-Minute University Mock Exam**: Countdown timer with alert warnings when time runs low.
- **Step-by-Step Question Interface**: Part A (Multiple Choice Questions) and Part B (Conceptual Short Questions).
- **Instant Grading Report Card**: Marks earned vs. possible, letter grade, and itemized explanations for every question.

### 6. 📝 Compact Memory Sheets
- **One-Page High-Yield Revision Sheets** generated after completing each topic:
  - 1. Formal University Definition
  - 2. Core Keywords & Terminology tags
  - 3. Main Takeaway Points (bulleted)
  - 4. Practical Real-World / Engineering Example
  - 5. Likely University Exam Question with 100% Model Answer & Examiner Tips
  - 6. Quick Roman Urdu Memory Hook / Mnemonic
- **Export Capabilities**: One-click copy formatted text or print/save as clean PDF.

### 7. 📤 Course Material Upload Center
- Upload PDF, PowerPoint outlines (`.ppt`, `.pptx`), or text notes (`.txt`, `.md`).
- Real-time Gemini curriculum extraction: transforms raw lecture documents into chapters, modular topics, and core definitions.
- Pre-loaded with demo university courses:
  - *Operating Systems & Concurrency (CS-302)*
  - *Data Structures & Algorithms (CS-201)*
  - *Artificial Intelligence & Neural Networks (CS-401)*

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
- **Backend**: Express (Node.js full-stack proxy), tsx.
- **AI Engine**: `@google/genai` TypeScript SDK with `gemini-3.8-flash`.
- **Speech**: Browser Web Speech API (`SpeechRecognition` + `SpeechSynthesis`).
- **Persistence**: Browser `localStorage` for offline study state, quiz progress, and memory sheets.

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 20.x
- npm >= 10.x
- Google Gemini API Key ([Get one at Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository**:
   ```bash
   git clone <YOUR_GITHUB_REPOSITORY_URL>
   cd my-ai-classroom
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (based on `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Add your Gemini API key:
   ```env
   GEMINI_API_KEY="your-gemini-api-key-here"
   PORT=3000
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 📂 Project Structure

```text
├── index.html                   # HTML entry point with academic typography
├── metadata.json                # AI Studio application metadata
├── package.json                 # Project dependencies and full-stack scripts
├── server.ts                    # Express backend with Gemini 3.8 Flash API endpoints
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite configuration with Tailwind CSS v4
└── src/
    ├── main.tsx                 # React DOM client entry
    ├── App.tsx                  # Main application state and routing
    ├── index.css                # Tailwind CSS v4 utilities and 3D card flip styles
    ├── types/
    │   └── index.ts             # Complete TypeScript interfaces (Topics, Quiz, Evaluation, etc.)
    ├── data/
    │   └── defaultCurricula.ts  # Pre-seeded university courses, flashcards, memory sheets
    ├── services/
    │   ├── api.ts               # Client-side API service calling Express backend
    │   └── voice.ts             # Web Speech recognition and synthesis manager
    └── components/
        ├── Navbar.tsx           # Header with language switcher, streak counter, and audio toggle
        ├── Sidebar.tsx          # Desktop sidebar and mobile bottom navigation bar
        ├── DashboardView.tsx    # Syllabus progress, chapter accordions, and revision radar
        ├── LearnView.tsx        # Interactive AI instructor chat with voice input/output
        ├── PracticeView.tsx     # Voice learning, oral viva questions, and AI rubric evaluation
        ├── ReviseView.tsx       # 3D active recall flashcards with spaced repetition
        ├── ExamView.tsx         # Timed 10-minute university practice mock exam
        ├── MemoryNotesView.tsx  # Compact 1-page memory sheet generator and library
        └── UploadView.tsx       # Drag-and-drop lecture materials and AI curriculum extraction
```

---

## 📄 License

This project is licensed under the Apache-2.0 License.
