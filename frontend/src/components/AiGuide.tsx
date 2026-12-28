import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import { AudioLines, Maximize2, Mic, MicOff, Minimize2, Plus, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/cn';
import { useSite } from '../lib/site';
import { api } from '../lib/api';
import { useNovaVoice } from '../lib/useNovaVoice';
import { ASSET_BASE } from '../lib/env';
import type { NovaState } from './NovaRobot';

const NovaRobot = lazy(() => import('./NovaRobot').then((module) => ({ default: module.NovaRobot })));

function LauncherMark({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f8fb" />
          <stop offset="0.48" stopColor="#aebbc8" />
          <stop offset="1" stopColor="#5a6b7c" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="44" height="44" rx="16" fill={`url(#${uid}-shell)`} stroke="#e7f1fa" strokeWidth="0.8" />
      <rect x="15" y="21" width="34" height="21" rx="8" fill="#050c16" stroke="#4c6378" strokeWidth="0.9" />
      <rect x="20" y="28.5" width="9" height="4.5" rx="2.2" fill="#a9e6ff" />
      <rect x="35" y="28.5" width="9" height="4.5" rx="2.2" fill="#a9e6ff" />
      <rect x="27" y="38" width="10" height="2" rx="1" fill="#72cfff" />
      <rect x="6" y="28" width="4" height="10" rx="2" fill="#8fa2b3" />
      <rect x="54" y="28" width="4" height="10" rx="2" fill="#8fa2b3" />
    </svg>
  );
}

type ChatMessage = { from: 'guide' | 'user'; text: string; time: string; fallback?: boolean };

const HISTORY_KEY = 'rsi_nova_history_v2';
const WELCOME = 'Hello, I am Nova, your Reagansoft AI concierge. Tell me what you want to build and I will point you to the right software, AI, or robotics solution.';

const STATE_META: Record<NovaState, { label: string; dot: string; caption: string }> = {
  idle: { label: 'Ready', dot: 'bg-emerald-400', caption: 'Ready when you are' },
  listening: { label: 'Listening', dot: 'bg-sky-400', caption: 'Listening to your question...' },
  thinking: { label: 'Thinking', dot: 'bg-gold-400', caption: 'Reviewing approved company knowledge...' },
  speaking: { label: 'Speaking', dot: 'bg-brand-400', caption: 'Speaking with you...' },
  responding: { label: 'Responding', dot: 'bg-brand-400', caption: 'Preparing your response...' },
  closing: { label: 'Closing', dot: 'bg-white/40', caption: 'Goodbye for now' },
};

const quickReplies = [
  { label: 'Recommend a package', value: 'Which package fits my business?' },
  { label: 'AI automation', value: 'Tell me about AI automation' },
  { label: 'Business robotics', value: 'What can business robotics do?' },
  { label: 'Get a quote', value: 'I want a quote' },
];

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function welcomeMessage(): ChatMessage {
  return { from: 'guide', text: WELCOME, time: nowTime() };
}

function readHistory(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [welcomeMessage()];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [welcomeMessage()];
    const valid = parsed.filter(
      (item): item is ChatMessage =>
        typeof item === 'object' &&
        item !== null &&
        (item.from === 'guide' || item.from === 'user') &&
        typeof item.text === 'string' &&
        item.text.length > 0,
    );
    return valid.length > 0 ? valid.slice(-40) : [welcomeMessage()];
  } catch {
    return [welcomeMessage()];
  }
}

function writeHistory(messages: ChatMessage[]) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-40)));
  } catch {
    return;
  }
}

function approvedGuidance(input: string): string {
  const q = input.toLowerCase();
  if (q.includes('quote') || q.includes('price') || q.includes('cost') || q.includes('budget')) {
    return 'Share your goals, users, preferred platform, key features and budget range. We will assess the scope and provide a written quotation after the project details are reviewed.';
  }
  if (q.includes('robot')) {
    return 'Reagansoft can discuss business robotics needs and the practical scope of a project. Send a description of the environment, task and required safety constraints so the team can assess feasibility.';
  }
  if (q.includes('ai') || q.includes('automation') || q.includes('chatbot') || q.includes('agent') || q.includes('predict')) {
    return 'We can help assess AI assistants, workflow automation, analytics and custom integrations. The right approach depends on your data, users, workflows and security requirements.';
  }
  if (q.includes('website') || q.includes('mobile') || q.includes('app') || q.includes('software') || q.includes('package')) {
    return 'Reagansoft builds websites, web applications, mobile applications and custom business systems. Tell me your users and main workflow and I can help identify the right next service.';
  }
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return WELCOME;
  }
  return 'Reagansoft builds custom software, AI automation, chat assistants, predictive analytics, cloud systems, and business robotics. Tell me your goal, for example more sales, faster operations, or a new app, and I will recommend the best next step.';
}

function VoiceWave({ active }: { active: boolean }) {
  return (
    <span className={cn('live-eq text-brand-300', !active && 'opacity-30')} aria-hidden="true">
      {[0.55, 0.8, 1, 0.72, 0.6].map((scale, index) => (
        <span key={index} style={{ animationDuration: `${0.62 + index * 0.11}s`, animationPlayState: active ? 'running' : 'paused' }} />
      ))}
    </span>
  );
}

export function AiGuide() {
  const { settings } = useSite();
  const voice = useNovaVoice();
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(readHistory);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    writeHistory(messages);
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open, full]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  function closePanel() {
    requestRef.current += 1;
    voice.stopAll();
    voice.setState('closing');
    setFull(false);
    setOpen(false);
    window.setTimeout(() => voice.setState('idle'), 320);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (full) setFull(false);
      else closePanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, full, voice.stopAll, voice.setState]);

  function newConversation() {
    requestRef.current += 1;
    voice.stopAll();
    setSending(false);
    const fresh = [welcomeMessage()];
    setMessages(fresh);
    writeHistory(fresh);
    void api('public/ai', { method: 'POST', body: { reset: true } }).catch(() => undefined);
    voice.setState('idle');
    inputRef.current?.focus({ preventScroll: true });
  }

  async function send(text: string) {
    const value = text.trim();
    if (!value || sending) return;
    const requestId = ++requestRef.current;
    voice.stopSpeaking();
    voice.setState('thinking');
    setMessages((current) => [...current, { from: 'user', text: value, time: nowTime() }]);
    setInput('');
    setSending(true);
    try {
      const result = await api<{ reply: string }>('public/ai', {
        method: 'POST',
        body: { message: value, language: navigator.language || 'en' },
      });
      if (requestId !== requestRef.current) return;
      const reply = result.data.reply.trim();
      voice.setState('responding');
      setMessages((current) => [...current, { from: 'guide', text: reply, time: nowTime() }]);
      window.setTimeout(() => {
        if (requestId !== requestRef.current) return;
        voice.speak(reply);
      }, 120);
    } catch (error) {
      if (requestId !== requestRef.current) return;
      const message = error instanceof Error ? error.message : 'Nova is unavailable right now.';
      const unconfigured = message.includes('AI concierge is not configured');
      const reply = unconfigured
        ? approvedGuidance(value)
        : 'I could not reach the live AI service right now. Please try again, or use the contact form or WhatsApp to speak with our team.';
      setMessages((current) => [...current, { from: 'guide', text: reply, time: nowTime(), fallback: unconfigured }]);
      if (unconfigured) window.setTimeout(() => voice.speak(reply), 120);
      else voice.setState('idle');
    } finally {
      if (requestId === requestRef.current) setSending(false);
    }
  }

  const meta = STATE_META[voice.state];
  const activeAudio = voice.state === 'speaking' || voice.state === 'listening';
  const whatsapp = `https://wa.me/${settings.company_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello Reagansoft Innovation, I would like guidance on the right software, AI, or robotics solution for my business.')}`;

  return (
    <div className={cn('fixed z-[75]', full ? 'inset-2 sm:inset-5' : 'bottom-4 right-4 sm:bottom-6 sm:right-6')}>
      {open ? (
        <div
          id="nova-assistant-panel"
          role="dialog"
          aria-label="Nova AI concierge"
          className={cn(
            'flex h-full flex-col overflow-hidden rounded-[26px] border border-white/12 bg-navy-950 text-white shadow-[0_40px_120px_-28px_rgba(0,0,0,.92)] backdrop-blur-2xl',
            !full && 'h-[min(88dvh,740px)] w-[min(94vw,430px)]',
          )}
        >
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img src={`${ASSET_BASE}/rsi-mark-white.png`} alt="" className="h-8 w-8 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="truncate font-display text-[13px] font-semibold tracking-tight">Nova <span className="text-brand-300">AI</span></p>
                <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/50">
                  <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot, voice.state !== 'idle' && 'animate-pulse')} />
                  {meta.label}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={newConversation} className="grid h-8 w-8 place-items-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white" aria-label="New conversation" title="New conversation">
                <Plus className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setFull((value) => !value)} className="grid h-8 w-8 place-items-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white" aria-label={full ? 'Exit full screen' : 'Full screen'} title={full ? 'Exit full screen' : 'Full screen'}>
                {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button type="button" onClick={closePanel} className="grid h-8 w-8 place-items-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white" aria-label="Close Nova assistant">
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className={cn('flex min-h-0 flex-1 flex-col', full && 'lg:flex-row')}>
            <div
              className={cn(
                'relative shrink-0 overflow-hidden border-b border-white/10 bg-[radial-gradient(70%_80%_at_50%_30%,#0d3c66_0%,#041a2f_55%,#020d1a_100%)]',
                full ? 'h-[240px] lg:h-full lg:w-[46%] lg:border-b-0 lg:border-r' : 'h-[210px]',
              )}
            >
              <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950 to-transparent" />
              <Suspense fallback={<div className="flex h-full items-center justify-center"><LauncherMark className="h-28 w-28 opacity-90" /></div>}>
                <NovaRobot state={voice.state} speechPulseRef={voice.speechPulseRef} />
              </Suspense>

              <div className="absolute left-4 top-3 flex items-center gap-2 rounded-full border border-white/12 bg-navy-950/65 px-2.5 py-1 backdrop-blur">
                <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot, voice.state !== 'idle' && 'animate-pulse')} />
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/70">{meta.label}</span>
              </div>

              <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
                <div>
                  <p className="font-display text-xs font-semibold text-white/90">Nova</p>
                  <p className="text-[10px] text-white/55">{voice.interim ? `'${voice.interim}"` : meta.caption}</p>
                </div>
                <VoiceWave active={activeAudio} />
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
              <div ref={bodyRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((message, index) => (
                  <div key={index} className={cn('flex flex-col', message.from === 'user' ? 'items-end' : 'items-start')}>
                    <div
                      className={cn(
                        'max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                        message.from === 'guide'
                          ? 'rounded-bl-md border border-white/10 bg-white/[0.06] text-white/90'
                          : 'rounded-br-md bg-brand-600 text-white',
                      )}
                    >
                      {message.text}
                    </div>
                    <div className="mt-1 flex items-center gap-2 px-1 font-mono text-[9px] text-white/35">
                      <span>{message.from === 'guide' ? 'Nova' : 'You'} · {message.time}</span>
                      {message.fallback && <span className="text-gold-400">approved quick guidance</span>}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[11px] text-white/60">
                    <VoiceWave active />
                    Nova is thinking...
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-white/10 bg-navy-950/70 px-3 py-3">
                {voice.error && (
                  <p role="status" className="mb-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-200">
                    {voice.error}
                    <button type="button" onClick={() => voice.setError('')} className="ml-2 underline" aria-label="Dismiss voice notice">Dismiss</button>
                  </p>
                )}

                <div className="mb-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => (voice.state === 'listening' ? voice.stopListening() : voice.startListening((text) => void send(text)))}
                    disabled={!voice.sttSupported || sending}
                    className={cn(
                      'inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-medium transition disabled:opacity-40',
                      voice.state === 'listening'
                        ? 'border-sky-400/50 bg-sky-400/20 text-sky-200'
                        : 'border-white/12 bg-white/5 text-white/75 hover:bg-white/10',
                    )}
                    aria-label={voice.state === 'listening' ? 'Stop listening' : 'Speak to Nova'}
                    title={voice.sttSupported ? (voice.state === 'listening' ? 'Stop listening' : 'Speak to Nova') : 'Voice input not supported in this browser'}
                  >
                    {voice.state === 'listening' ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    {voice.state === 'listening' ? 'Listening' : 'Speak'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      requestRef.current += 1;
                      voice.stopAll();
                      setSending(false);
                    }}
                    disabled={!activeAudio && !sending}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-white/5 px-2.5 text-[11px] font-medium text-white/70 transition hover:bg-white/10 disabled:opacity-35"
                    aria-label="Stop speaking and listening"
                    title="Stop"
                  >
                    <Square className="h-3 w-3 fill-current" /> Stop
                  </button>
                  <button
                    type="button"
                    onClick={() => voice.setMuted(!voice.muted)}
                    className={cn('grid h-9 w-9 place-items-center rounded-xl border transition', voice.muted ? 'border-rose-400/40 bg-rose-400/15 text-rose-200' : 'border-white/12 bg-white/5 text-white/70 hover:bg-white/10')}
                    aria-label={voice.muted ? 'Unmute Nova' : 'Mute Nova'}
                    title={voice.muted ? 'Unmute' : 'Mute'}
                  >
                    {voice.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => voice.setVoiceMode(!voice.voiceMode)}
                    disabled={!voice.ttsSupported}
                    className={cn('inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-medium transition disabled:opacity-40', voice.voiceMode ? 'border-brand-400/45 bg-brand-500/20 text-brand-200' : 'border-white/12 bg-white/5 text-white/60 hover:bg-white/10')}
                    aria-pressed={voice.voiceMode}
                    title="Automatic spoken replies"
                  >
                    <AudioLines className="h-3.5 w-3.5" /> Voice
                  </button>
                </div>

                <div className="mb-2 flex items-center gap-2">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-white/40" htmlFor="nova-voice-select">Voice</label>
                  <select
                    id="nova-voice-select"
                    value={voice.voiceURI}
                    onChange={(event) => voice.setVoiceURI(event.target.value)}
                    disabled={!voice.ttsSupported || voice.voices.length === 0}
                    className="min-w-0 flex-1 rounded-lg border border-white/12 bg-white/5 px-2 py-1 text-[10px] text-white/75 outline-none disabled:opacity-40"
                  >
                    <option value="" className="bg-navy-900">System default</option>
                    {voice.voices.map((option) => (
                      <option key={option.uri} value={option.uri} className="bg-navy-900">
                        {option.name} ({option.lang})
                      </option>
                    ))}
                  </select>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={voice.volume}
                    onChange={(event) => voice.setVolume(Number(event.target.value))}
                    disabled={!voice.ttsSupported}
                    aria-label="Nova volume"
                    className="h-1.5 w-16 accent-brand-400"
                  />
                </div>

                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {quickReplies.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={sending}
                      onClick={() => void send(item.value)}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/70 transition hover:border-brand-400/50 hover:text-white disabled:opacity-50"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void send(input);
                  }}
                  className="flex gap-2"
                >
                  <input
                    ref={inputRef}
                    value={input}
                    disabled={sending}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={sending ? 'Nova is thinking...' : 'Ask Nova anything about our work...'}
                    aria-label="Message Nova"
                    className="min-w-0 flex-1 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-brand-400 disabled:opacity-60"
                  />
                  <button type="submit" disabled={sending || !input.trim()} className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-500 disabled:opacity-45" aria-label="Send message">
                    <Send className="h-4 w-4" />
                  </button>
                </form>

                <div className="mt-2.5 flex gap-2">
                  <Link to="/contact" onClick={closePanel} className="btn-primary btn-sm flex-1 text-center">Book consultation</Link>
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="btn border border-white/15 bg-white/5 text-white btn-sm hover:bg-white/10">WhatsApp</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Nova AI concierge"
          aria-expanded={false}
          aria-controls="nova-assistant-panel"
          className="group relative ml-auto flex items-center gap-2.5 rounded-2xl border border-white/15 bg-navy-950/95 p-2 pr-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-brand-400/50"
        >
          <span className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-[radial-gradient(70%_70%_at_50%_35%,#104b7d_0%,#031a2e_100%)] ring-1 ring-white/10">
            <LauncherMark className="h-11 w-11 drop-shadow-[0_6px_10px_rgba(0,0,0,.5)]" />
          </span>
          <span className="text-left">
            <span className="flex items-center gap-1 font-display text-[13px] font-semibold text-white">
              Nova <Sparkles className="h-3 w-3 text-brand-300" />
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-brand-300">AI concierge</span>
          </span>
          <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
        </button>
      )}
    </div>
  );
}
