/**
 * Voice Learning & Speech Service
 * Handles browser Web Speech API for recognition (Speech-to-Text)
 * and synthesis (Text-to-Speech) with graceful fallbacks and error states.
 */

// Check browser recognition support
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
}

// Check browser synthesis support
export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export interface VoiceRecognitionHandlers {
  onStart?: () => void;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (errorMessage: string) => void;
  onEnd?: () => void;
}

export class VoiceRecognitionManager {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    if (isSpeechRecognitionSupported()) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
    }
  }

  public startListening(
    lang: 'roman-urdu' | 'english' | 'urdu',
    handlers: VoiceRecognitionHandlers
  ): boolean {
    if (!this.recognition) {
      handlers.onError?.('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return false;
    }

    try {
      // Configure language for STT
      if (lang === 'urdu') {
        this.recognition.lang = 'ur-PK';
      } else {
        // For Roman Urdu or English, en-US or en-PK provides high-accuracy technical keyword recognition
        this.recognition.lang = 'en-US';
      }

      this.recognition.onstart = () => {
        this.isListening = true;
        handlers.onStart?.();
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0].transcript;
          } else {
            interimTranscript += item[0].transcript;
          }
        }

        const fullText = finalTranscript || interimTranscript;
        if (fullText) {
          handlers.onResult(fullText, !!finalTranscript);
        }
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        let msg = 'Speech recognition error occurred.';
        if (event.error === 'not-allowed') {
          msg = 'Microphone permission was denied. Please allow microphone access in your browser settings to use voice features.';
        } else if (event.error === 'no-speech') {
          msg = 'No speech detected. Please speak clearly into your microphone.';
        } else if (event.error === 'network') {
          msg = 'Network issue with speech recognition service.';
        }
        handlers.onError?.(msg);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        handlers.onEnd?.();
      };

      this.recognition.start();
      return true;
    } catch (err: any) {
      console.warn('Failed to start recognition:', err);
      handlers.onError?.(err?.message || 'Could not start voice recognition.');
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        // Ignored
      }
      this.isListening = false;
    }
  }

  public getListeningState(): boolean {
    return this.isListening;
  }
}

// Text-to-Speech Speaker
export class VoiceSpeaker {
  private static activeUtterance: SpeechSynthesisUtterance | null = null;

  public static speak(
    rawText: string,
    options: {
      lang?: 'roman-urdu' | 'english' | 'urdu';
      rate?: number;
      pitch?: number;
      onEnd?: () => void;
      onError?: (err: any) => void;
    } = {}
  ): boolean {
    if (!isSpeechSynthesisSupported()) {
      options.onError?.('Speech synthesis is not supported in this browser.');
      return false;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Clean text: strip markdown code blocks, bold markers, headers, URLs
    const cleanText = rawText
      .replace(/```[\s\S]*?```/g, 'Code example omitted.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[*#_~]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();

    if (!cleanText) return false;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = options.rate ?? 0.95; // Slightly slower for crisp university academic delivery
    utterance.pitch = options.pitch ?? 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (options.lang === 'urdu') {
      const urduVoice = voices.find((v) => v.lang.startsWith('ur'));
      if (urduVoice) utterance.voice = urduVoice;
      utterance.lang = 'ur-PK';
    } else {
      // English or Roman Urdu: prefer clear natural sounding English voice
      const preferredVoice = voices.find(
        (v) =>
          v.name.includes('Google') ||
          v.name.includes('Natural') ||
          v.name.includes('Samantha') ||
          v.name.includes('David') ||
          v.lang.startsWith('en')
      );
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.lang = 'en-US';
    }

    utterance.onend = () => {
      VoiceSpeaker.activeUtterance = null;
      options.onEnd?.();
    };

    utterance.onerror = (e) => {
      VoiceSpeaker.activeUtterance = null;
      options.onError?.(e);
    };

    VoiceSpeaker.activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  public static stop(): void {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      VoiceSpeaker.activeUtterance = null;
    }
  }

  public static isSpeaking(): boolean {
    if (!isSpeechSynthesisSupported()) return false;
    return window.speechSynthesis.speaking;
  }
}
