import { useCallback, useEffect, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import type { NovaState } from '../components/NovaRobot';

export interface NovaVoiceOption {
  name: string;
  uri: string;
  lang: string;
}

type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = { isFinal: boolean; 0: SpeechRecognitionAlternativeLike };
type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<SpeechRecognitionResultLike> };
type SpeechRecognitionErrorEventLike = { error: string };
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const VOICE_URI_KEY = 'rsi_nova_voice_uri';
const VOICE_MODE_KEY = 'rsi_nova_voice_mode';
const VOLUME_KEY = 'rsi_nova_volume';

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
}

function cleanSpeech(text: string): string {
  return text
    .replace(/[*#`>_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useNovaVoice() {
  const [ttsSupported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [sttSupported] = useState(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const [voices, setVoices] = useState<NovaVoiceOption[]>([]);
  const [voiceURI, setVoiceURIState] = useState(() => readStore(VOICE_URI_KEY) ?? '');
  const [voiceMode, setVoiceModeState] = useState(() => readStore(VOICE_MODE_KEY) === '1');
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(() => {
    const stored = Number(readStore(VOLUME_KEY));
    return Number.isFinite(stored) && stored >= 0 && stored <= 1 ? stored : 0.9;
  });
  const [state, setState] = useState<NovaState>('idle');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');

  const speechPulseRef: MutableRefObject<number> = useRef(0);
  const speakingRef = useRef(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const keepAliveRef = useRef<number | null>(null);
  const voicesRef = useRef<NovaVoiceOption[]>([]);
  const selectedURIRef = useRef(voiceURI);
  const volumeRef = useRef(volume);
  const voiceModeRef = useRef(voiceMode);
  const mutedRef = useRef(muted);

  selectedURIRef.current = voiceURI;
  volumeRef.current = volume;
  voiceModeRef.current = voiceMode;
  mutedRef.current = muted;

  useEffect(() => {
    if (!ttsSupported) return;
    const sync = () => {
      const list = window.speechSynthesis
        .getVoices()
        .map((voice) => ({ name: voice.name, uri: voice.voiceURI, lang: voice.lang }))
        .sort((a, b) => a.name.localeCompare(b.name));
      voicesRef.current = list;
      setVoices(list);
    };
    sync();
    window.speechSynthesis.addEventListener('voiceschanged', sync);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', sync);
  }, [ttsSupported]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      speechPulseRef.current = Math.max(0, speechPulseRef.current - dt * 3.4);
      if (speakingRef.current && speechPulseRef.current < 0.2) {
        speechPulseRef.current = 0.2 + 0.12 * Math.abs(Math.sin(now / 130));
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const clearKeepAlive = useCallback(() => {
    if (keepAliveRef.current !== null) {
      window.clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    clearKeepAlive();
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    speakingRef.current = false;
    speechPulseRef.current = 0;
    setState((current) => (current === 'speaking' || current === 'responding' ? 'idle' : current));
  }, [clearKeepAlive, ttsSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        recognitionRef.current = null;
      }
    }
    setInterim('');
    setState((current) => (current === 'listening' ? 'idle' : current));
  }, []);

  const stopAll = useCallback(() => {
    stopListening();
    stopSpeaking();
    setError('');
  }, [stopListening, stopSpeaking]);

  const setVoiceURI = useCallback((uri: string) => {
    setVoiceURIState(uri);
    writeStore(VOICE_URI_KEY, uri);
  }, []);

  const setVoiceMode = useCallback((enabled: boolean) => {
    setVoiceModeState(enabled);
    writeStore(VOICE_MODE_KEY, enabled ? '1' : '0');
    if (!enabled) stopSpeaking();
  }, [stopSpeaking]);

  const setVolume = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setVolumeState(next);
    writeStore(VOLUME_KEY, String(next));
    if (next === 0) stopSpeaking();
  }, [stopSpeaking]);

  const setMuted = useCallback((value: boolean) => {
    setMutedState(value);
    if (value) stopSpeaking();
  }, [stopSpeaking]);

  const speak = useCallback(
    (text: string) => {
      const clean = cleanSpeech(text);
      if (!ttsSupported || !voiceModeRef.current || mutedRef.current || volumeRef.current <= 0 || !clean) return;
      clearKeepAlive();
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const selected = voicesRef.current.find((voice) => voice.uri === selectedURIRef.current);
      const preferred = selected || voicesRef.current.find((voice) => /^en/i.test(voice.lang)) || voicesRef.current[0];
      if (preferred) utterance.voice = window.speechSynthesis.getVoices().find((voice) => voice.voiceURI === preferred.uri) ?? null;
      if (!utterance.voice) utterance.lang = preferred?.lang || 'en-US';
      utterance.rate = 0.97;
      utterance.pitch = 1;
      utterance.volume = volumeRef.current;
      utterance.onstart = () => {
        speakingRef.current = true;
        speechPulseRef.current = 0.35;
        setState('speaking');
      };
      utterance.onboundary = () => {
        if (!speakingRef.current) return;
        speechPulseRef.current = 0.55 + Math.random() * 0.4;
      };
      utterance.onend = () => {
        clearKeepAlive();
        speakingRef.current = false;
        speechPulseRef.current = 0;
        utteranceRef.current = null;
        setState((current) => (current === 'speaking' || current === 'responding' ? 'idle' : current));
      };
      utterance.onerror = (event) => {
        clearKeepAlive();
        speakingRef.current = false;
        speechPulseRef.current = 0;
        utteranceRef.current = null;
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          setError('Speech playback is unavailable in this browser. Written replies remain available.');
        }
        setState((current) => (current === 'speaking' || current === 'responding' ? 'idle' : current));
      };
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      keepAliveRef.current = window.setInterval(() => {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }
      }, 10000);
    },
    [clearKeepAlive, ttsSupported],
  );

  const startListening = useCallback(
    (onFinal: (text: string) => void) => {
      if (!sttSupported) {
        setError('Voice input is not supported in this browser. Please type your question instead.');
        return;
      }
      stopSpeaking();
      const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
      const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Ctor) return;
      try {
        const recognition = new Ctor();
        const selected = voicesRef.current.find((voice) => voice.uri === selectedURIRef.current);
        recognition.lang = selected?.lang || 'en-US';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.onstart = () => {
          setInterim('');
          setError('');
          setState('listening');
        };
        recognition.onresult = (event) => {
          let interimText = '';
          let finalText = '';
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const result = event.results[i];
            const transcript = result[0]?.transcript ?? '';
            if (result.isFinal) finalText += transcript;
            else interimText += transcript;
          }
          setInterim(interimText.trim());
          if (finalText.trim()) {
            setInterim('');
            onFinal(finalText.trim());
          }
        };
        recognition.onerror = (event) => {
          const messages: Record<string, string> = {
            'not-allowed': 'Microphone permission was denied. Allow access in your browser settings, or type your question.',
            'service-not-allowed': 'Microphone access is blocked by this browser or device policy.',
            'no-speech': 'No speech was detected. Please try again.',
            audio_capture: 'Could not capture audio. Check your microphone and try again.',
            network: 'Voice recognition requires a network connection. Please try again or type your message.',
          };
          setError(messages[event.error] || 'Voice recognition is unavailable right now. Please type your message.');
          setInterim('');
          setState('idle');
        };
        recognition.onend = () => {
          recognitionRef.current = null;
          setInterim('');
          setState((current) => (current === 'listening' ? 'idle' : current));
        };
        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setError('Could not start the microphone. Please check browser permissions.');
        setState('idle');
      }
    },
    [sttSupported, stopSpeaking],
  );

  useEffect(
    () => () => {
      clearKeepAlive();
      if (ttsSupported) window.speechSynthesis.cancel();
      recognitionRef.current?.abort();
    },
    [clearKeepAlive, ttsSupported],
  );

  return {
    state,
    setState: setState as Dispatch<SetStateAction<NovaState>>,
    speechPulseRef,
    interim,
    error,
    setError,
    voices,
    voiceURI,
    setVoiceURI,
    voiceMode,
    setVoiceMode,
    muted,
    setMuted,
    volume,
    setVolume,
    ttsSupported,
    sttSupported,
    speak,
    startListening,
    stopListening,
    stopSpeaking,
    stopAll,
  };
}
