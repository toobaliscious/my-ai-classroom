import React, { useState, useEffect, useRef } from 'react';
import { Subject, Topic, ChatMessage, LanguageMode, TeachingStyle } from '../types';
import { sendChatMessage } from '../services/api';
import {
  VoiceRecognitionManager,
  VoiceSpeaker,
  isSpeechRecognitionSupported,
} from '../services/voice';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  FileCheck2,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Lightbulb,
  CheckCircle,
  Award,
  Zap,
} from 'lucide-react';

interface LearnViewProps {
  currentSubject: Subject;
  currentTopic: Topic;
  language: LanguageMode;
  onSelectLanguage: (lang: LanguageMode) => void;
  autoSpeak: boolean;
  onTopicFinished: (topic: Topic) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  currentSubject,
  currentTopic,
  language,
  onSelectLanguage,
  autoSpeak,
  onTopicFinished,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [teachingStyle, setTeachingStyle] = useState<TeachingStyle>('friendly');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice state
  const [isListening, setIsListening] = useState(false);
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  const voiceManagerRef = useRef<VoiceRecognitionManager | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Initialize Voice Manager
  useEffect(() => {
    voiceManagerRef.current = new VoiceRecognitionManager();
    return () => {
      voiceManagerRef.current?.stopListening();
      VoiceSpeaker.stop();
    };
  }, []);

  // Initialize / reset conversation when topic changes
  useEffect(() => {
    VoiceSpeaker.stop();
    setCurrentlySpeakingId(null);

    const initialGreeting: ChatMessage = {
      id: 'init-1',
      role: 'assistant',
      content:
        language === 'roman-urdu'
          ? `Assalam-o-Alaikum! Main hoon aapki AI University Instructor, Professor Noor. 🎓

Aaj hum **${currentSubject.title}** ka topic **"${currentTopic.title}"** seekhenge.

Main aapko step-by-step asaan Roman Urdu mein samjhaungi jabke saaray technical keywords aur definitions English mein hongay, taake university exams mein aap maximum marks score kar sakein!

Kia aap tayar hain? Main shuru karun pehla concept?`
          : language === 'urdu'
          ? `السلام علیکم! میں آپ کی AI یونیورسٹی انسٹرکٹر پروفیسر نور ہوں۔ 🎓

آج ہم **${currentSubject.title}** کا موضوع **"${currentTopic.title}"** سیکھیں گے۔ تمام تکنیکی اصطلاحات انگریزی میں رہیں گی تاکہ امتحانات میں مکمل رہنمائی مل سکے۔

کیا آپ تیار ہیں؟ کیا ہم پہلے تصور سے آغاز کریں؟`
          : `Hello! I am Professor Noor, your University AI Instructor for **${currentSubject.title}**. 🎓

Today we are mastering **"${currentTopic.title}"**.

I will teach this topic micro-concept by micro-concept directly from your university lecture notes. Whenever you are ready, let's dive into the core intuition!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([initialGreeting]);

    if (autoSpeak) {
      VoiceSpeaker.speak(initialGreeting.content, {
        lang: language,
        onEnd: () => setCurrentlySpeakingId(null),
      });
      setCurrentlySpeakingId(initialGreeting.id);
    }
  }, [currentTopic.id, language]);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Send message to Gemini
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputPrompt).trim();
    if (!text || loading) return;

    setInputPrompt('');
    setErrorMsg(null);

    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      const reply = await sendChatMessage({
        messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        topic: currentTopic.title,
        subject: currentSubject.title,
        materialContext: currentSubject.materialContext,
        language,
        teachingStyle,
        voiceMode: autoSpeak || isListening,
      });

      const assistantMsg: ChatMessage = {
        id: 'ast-' + Date.now(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (autoSpeak) {
        VoiceSpeaker.speak(reply, {
          lang: language,
          onEnd: () => setCurrentlySpeakingId(null),
        });
        setCurrentlySpeakingId(assistantMsg.id);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMsg(err?.message || 'Instructor response could not be generated. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle Microphone
  const toggleListening = () => {
    if (!isSpeechRecognitionSupported()) {
      setSpeechWarning('Speech recognition is not supported in this browser. Please use Google Chrome, Edge, or Safari.');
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
          setInputPrompt(transcript);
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

  // Toggle voice reading for a specific message
  const toggleSpeakMessage = (msg: ChatMessage) => {
    if (currentlySpeakingId === msg.id && VoiceSpeaker.isSpeaking()) {
      VoiceSpeaker.stop();
      setCurrentlySpeakingId(null);
    } else {
      VoiceSpeaker.speak(msg.content, {
        lang: language,
        onEnd: () => setCurrentlySpeakingId(null),
        onError: () => setCurrentlySpeakingId(null),
      });
      setCurrentlySpeakingId(msg.id);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] max-w-5xl mx-auto bg-white rounded-3xl border border-purple-100 shadow-xl overflow-hidden pb-4">
      {/* Top Header: Topic & Pedagogical Controls */}
      <div className="p-4 sm:p-5 border-b border-purple-100 bg-linear-to-r from-purple-50/70 via-indigo-50/40 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 truncate">
              Active Lecture • {currentSubject.code}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 mt-0.5 truncate max-w-xl">
            {currentTopic.title}
          </h2>
        </div>

        {/* Teaching Style & Finish Topic Button */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Style Selector */}
          <div className="flex items-center bg-white border border-purple-200 rounded-xl p-0.5 text-xs font-medium shadow-2xs">
            {(
              [
                { id: 'friendly', label: 'Mentor' },
                { id: 'exam-focused', label: 'Exam Focus' },
                { id: 'eli5', label: 'ELI5' },
                { id: 'strict-prof', label: 'Strict' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                onClick={() => setTeachingStyle(st.id)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  teachingStyle === st.id
                    ? 'bg-purple-600 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-purple-700'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Finish & Memory Sheet CTA */}
          <button
            onClick={() => onTopicFinished(currentTopic)}
            className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Generate topic memory sheet and mark as completed"
          >
            <FileCheck2 className="w-4 h-4 text-purple-700" />
            <span>Finish & Memory Sheet</span>
          </button>
        </div>
      </div>

      {/* Voice Warning Notification if unsupported or blocked */}
      {speechWarning && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{speechWarning}</span>
          </div>
          <button
            onClick={() => setSpeechWarning(null)}
            className="text-amber-900 font-bold text-xs hover:underline cursor-pointer ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Chat Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isSpeakingThis = currentlySpeakingId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs font-bold text-xs">
                  PN
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 sm:p-5 shadow-xs relative group ${
                  isUser
                    ? 'bg-purple-600 text-white rounded-tr-xs'
                    : 'bg-slate-50 border border-purple-100 text-slate-800 rounded-tl-xs'
                }`}
              >
                {/* Author & Timestamp */}
                <div className="flex items-center justify-between gap-4 mb-1 text-[11px] opacity-75">
                  <span className="font-bold">
                    {isUser ? 'You' : 'Professor Noor (AI Instructor)'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Message Content */}
                <div
                  className={`text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    language === 'urdu' ? 'font-serif text-right text-base leading-loose' : 'font-sans'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Speaker Audio Button for Assistant */}
                {!isUser && (
                  <div className="mt-3 pt-2 border-t border-purple-100/60 flex items-center justify-between">
                    <button
                      onClick={() => toggleSpeakMessage(msg)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isSpeakingThis
                          ? 'bg-purple-200 text-purple-900 ring-1 ring-purple-400'
                          : 'bg-white hover:bg-purple-100/80 text-slate-600 hover:text-purple-700 border border-slate-200'
                      }`}
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${isSpeakingThis ? 'animate-pulse text-purple-700' : ''}`} />
                      <span>{isSpeakingThis ? 'Listening...' : 'Listen Voice'}</span>
                    </button>
                    <span className="text-[10px] text-slate-400">
                      {language === 'roman-urdu' ? 'Roman Urdu + English Terms' : language}
                    </span>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0 font-bold text-xs border border-purple-200">
                  You
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs font-bold text-xs animate-pulse">
              PN
            </div>
            <div className="bg-slate-50 border border-purple-100 rounded-3xl rounded-tl-xs p-4 shadow-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce [animation-delay:0.4s]"></span>
              <span className="text-xs text-slate-500 font-medium ml-2">
                Professor Noor is crafting the lesson...
              </span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              onClick={() => handleSendMessage(messages[messages.length - 1]?.content)}
              className="font-bold underline ml-2 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Suggested Quick Question Chips */}
      <div className="px-4 py-2 border-t border-purple-50 bg-slate-50/60 overflow-x-auto flex items-center gap-2 text-xs shrink-0 no-scrollbar">
        <span className="text-[11px] font-bold text-slate-400 uppercase shrink-0">Quick Ask:</span>
        {[
          'Can you explain this with a real-life analogy?',
          'How does this question appear in university exams?',
          'What are the common pitfalls students make in this?',
          'Ask me a conceptual question to test my understanding!',
          'Samjhayein please thora aur detail mein!',
        ].map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            disabled={loading}
            className="px-2.5 py-1 rounded-full bg-white hover:bg-purple-100/80 text-slate-700 hover:text-purple-900 border border-slate-200 text-xs whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Input & Microphone Control */}
      <div className="p-3 sm:p-4 bg-white border-t border-purple-100 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Microphone Button with Listening Wave Animation */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-2xl transition-all cursor-pointer relative shrink-0 ${
              isListening
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-200 ring-4 ring-rose-200 animate-pulse'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200'
            }`}
            title={isListening ? 'Listening to speech... Click to stop' : 'Click to speak in Urdu or English'}
          >
            {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Input Field */}
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder={
              isListening
                ? 'Listening... Speak your question now'
                : language === 'roman-urdu'
                ? 'Sawall poochein ya jawab dein (Urdu ya English)...'
                : 'Ask a question or answer the instructor...'
            }
            disabled={loading}
            className="flex-1 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-2xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden transition-all shadow-2xs"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputPrompt.trim() || loading}
            className="p-3 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 text-white disabled:text-slate-400 transition-colors shadow-md shadow-purple-200 cursor-pointer shrink-0 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
