import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { cn } from '../lib/cn';
import { useSite } from '../lib/site';
import { api } from '../lib/api';

type ChatMessage = { from: 'guide' | 'user'; text: string };

function Humanoid({ pointer, active }: { pointer: React.MutableRefObject<{ x: number; y: number }>; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = -0.45 + Math.sin(t * 1.15) * 0.035;
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.current.x * 0.2, 0.06);
    }
    if (head.current) {
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, pointer.current.x * 0.34, 0.08);
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, -pointer.current.y * 0.16 - (active ? 0.035 : 0), 0.08);
      head.current.position.y = 1.27 + Math.sin(t * 1.7) * 0.012;
    }
    const blink = Math.sin(t * 2.1) > 0.986 ? 0.08 : 1;
    [leftEye.current, rightEye.current].forEach((eye) => {
      if (!eye) return;
      eye.scale.y = THREE.MathUtils.lerp(eye.scale.y, blink, 0.3);
    });
    if (leftArm.current) {
      leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, -0.48 + Math.sin(t * 0.85) * 0.025, 0.04);
    }
    if (rightArm.current) {
      rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, 0.48 - Math.sin(t * 0.85) * 0.025, 0.04);
    }
  });

  const skin = { color: '#c98f71', roughness: 0.68 };
  const jacket = { color: '#102d4b', roughness: 0.46 };
  const shirt = { color: '#f4f7fa', roughness: 0.6 };
  const eyeWhite = { color: '#fffaf1', roughness: 0.3 };

  return (
    <group ref={group} position={[0, -0.45, 0]}>
      <Float speed={1.1} rotationIntensity={0.035} floatIntensity={0.1}>
        <mesh position={[0, 0.49, 0]} scale={[0.68, 0.4, 0.38]} castShadow receiveShadow>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial {...jacket} />
        </mesh>
        <mesh position={[0, 0.12, 0]} scale={[0.54, 0.62, 0.34]} castShadow receiveShadow>
          <capsuleGeometry args={[0.48, 0.52, 6, 18]} />
          <meshStandardMaterial {...jacket} />
        </mesh>
        <mesh position={[0, 0.39, 0.326]} scale={[0.26, 0.48, 0.055]}>
          <capsuleGeometry args={[0.42, 0.3, 5, 14]} />
          <meshStandardMaterial {...shirt} />
        </mesh>
        <mesh position={[0, 0.55, 0.39]} rotation={[0, 0, Math.PI]} scale={[0.14, 0.16, 0.025]}>
          <coneGeometry args={[1, 1, 3]} />
          <meshStandardMaterial {...shirt} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.27, 0.4]} scale={[0.09, 0.22, 0.035]}>
          <coneGeometry args={[1, 1, 4]} />
          <meshStandardMaterial color="#1e9ee8" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.45, 0.414]} scale={[0.055, 0.055, 0.035]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color="#1e9ee8" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[-0.14, 0.52, 0.35]} rotation={[0, 0, -0.38]}>
          <boxGeometry args={[0.16, 0.48, 0.04]} />
          <meshStandardMaterial {...jacket} />
        </mesh>
        <mesh position={[0.14, 0.52, 0.35]} rotation={[0, 0, 0.38]}>
          <boxGeometry args={[0.16, 0.48, 0.04]} />
          <meshStandardMaterial {...jacket} />
        </mesh>

        <mesh position={[0, 0.86, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.18, 0.34, 24]} />
          <meshStandardMaterial {...skin} />
        </mesh>
        <group ref={head} position={[0, 1.27, 0]}>
          <mesh scale={[0.43, 0.53, 0.37]} castShadow receiveShadow>
            <sphereGeometry args={[1, 40, 32]} />
            <meshStandardMaterial {...skin} />
          </mesh>
          <mesh position={[0, 0.34, -0.015]} scale={[0.45, 0.25, 0.39]} castShadow>
            <sphereGeometry args={[1, 32, 20]} />
            <meshStandardMaterial color="#17263a" roughness={0.86} />
          </mesh>
          <mesh position={[-0.405, -0.03, 0.02]} scale={[0.095, 0.14, 0.08]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial {...skin} />
          </mesh>
          <mesh position={[0.405, -0.03, 0.02]} scale={[0.095, 0.14, 0.08]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial {...skin} />
          </mesh>
          <mesh position={[-0.405, -0.03, 0.083]} scale={[0.032, 0.066, 0.018]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#9b624e" roughness={0.8} />
          </mesh>
          <mesh position={[0.405, -0.03, 0.083]} scale={[0.032, 0.066, 0.018]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#9b624e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, 0.35]} scale={[0.25, 0.085, 0.055]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#17263a" roughness={0.8} />
          </mesh>
          <mesh position={[-0.16, 0, 0.365]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.13, 0.028, 0.035]} />
            <meshStandardMaterial color="#38251f" roughness={0.75} />
          </mesh>
          <mesh position={[0.16, 0, 0.365]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.13, 0.028, 0.035]} />
            <meshStandardMaterial color="#38251f" roughness={0.75} />
          </mesh>
          <mesh ref={leftEye} position={[-0.16, -0.095, 0.331]} scale={[1, 1, 1]}>
            <sphereGeometry args={[0.066, 24, 18]} />
            <meshStandardMaterial {...eyeWhite} />
          </mesh>
          <mesh ref={rightEye} position={[0.16, -0.095, 0.331]} scale={[1, 1, 1]}>
            <sphereGeometry args={[0.066, 24, 18]} />
            <meshStandardMaterial {...eyeWhite} />
          </mesh>
          <mesh position={[-0.155, -0.098, 0.385]} scale={[0.031, 0.038, 0.025]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color="#278ab9" roughness={0.28} />
          </mesh>
          <mesh position={[0.165, -0.098, 0.385]} scale={[0.031, 0.038, 0.025]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color="#278ab9" roughness={0.28} />
          </mesh>
          <mesh position={[-0.155, -0.098, 0.407]} scale={[0.014, 0.022, 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#10253b" roughness={0.2} />
          </mesh>
          <mesh position={[0.165, -0.098, 0.407]} scale={[0.014, 0.022, 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#10253b" roughness={0.2} />
          </mesh>
          <mesh position={[-0.16, 0.012, 0.386]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.16, 0.035, 0.025]} />
            <meshStandardMaterial color="#493027" roughness={0.8} />
          </mesh>
          <mesh position={[0.16, 0.012, 0.386]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.16, 0.035, 0.025]} />
            <meshStandardMaterial color="#493027" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.2, 0.39]} scale={[0.075, 0.12, 0.095]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshStandardMaterial color="#d19a7b" roughness={0.58} />
          </mesh>
          <mesh position={[-0.038, -0.267, 0.445]} scale={[0.018, 0.011, 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#754838" roughness={0.75} />
          </mesh>
          <mesh position={[0.038, -0.267, 0.445]} scale={[0.018, 0.011, 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#754838" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.36, 0.367]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.014, 0.09, 4, 12]} />
            <meshStandardMaterial color="#744338" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.385, 0.373]} scale={[0.045, 0.012, 0.012]}>
            <sphereGeometry args={[1, 20, 12]} />
            <meshStandardMaterial color="#d88978" roughness={0.65} />
          </mesh>
        </group>
        <group ref={leftArm} position={[-0.58, 0.58, 0]} rotation={[0, 0, -0.48]}>
          <mesh position={[-0.02, -0.2, 0]} castShadow><capsuleGeometry args={[0.13, 0.31, 6, 14]} /><meshStandardMaterial {...jacket} /></mesh>
          <mesh position={[-0.04, -0.42, 0.015]}><sphereGeometry args={[0.12, 20, 16]} /><meshStandardMaterial color="#173a5d" roughness={0.5} /></mesh>
          <mesh position={[-0.065, -0.61, 0.025]} castShadow><capsuleGeometry args={[0.11, 0.3, 6, 14]} /><meshStandardMaterial color="#173a5d" roughness={0.48} /></mesh>
          <group position={[-0.09, -0.83, 0.04]}>
            <mesh scale={[0.12, 0.15, 0.085]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial {...skin} /></mesh>
            {[0, 1, 2, 3].map((finger) => (
              <mesh key={finger} position={[-0.072 + finger * 0.047, -0.13, 0.012]} rotation={[0, 0, -0.08]}>
                <capsuleGeometry args={[0.022, 0.09, 4, 8]} />
                <meshStandardMaterial {...skin} />
              </mesh>
            ))}
            <mesh position={[0.13, -0.035, 0.015]} rotation={[0, 0, -0.55]}>
              <capsuleGeometry args={[0.025, 0.085, 4, 8]} />
              <meshStandardMaterial {...skin} />
            </mesh>
          </group>
        </group>
        <group ref={rightArm} position={[0.58, 0.58, 0]} rotation={[0, 0, 0.48]}>
          <mesh position={[0.02, -0.2, 0]} castShadow><capsuleGeometry args={[0.13, 0.31, 6, 14]} /><meshStandardMaterial {...jacket} /></mesh>
          <mesh position={[0.04, -0.42, 0.015]}><sphereGeometry args={[0.12, 20, 16]} /><meshStandardMaterial color="#173a5d" roughness={0.5} /></mesh>
          <mesh position={[0.065, -0.61, 0.025]} castShadow><capsuleGeometry args={[0.11, 0.3, 6, 14]} /><meshStandardMaterial color="#173a5d" roughness={0.48} /></mesh>
          <group position={[0.09, -0.83, 0.04]}>
            <mesh scale={[0.12, 0.15, 0.085]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial {...skin} /></mesh>
            {[0, 1, 2, 3].map((finger) => (
              <mesh key={finger} position={[-0.072 + finger * 0.047, -0.13, 0.012]} rotation={[0, 0, 0.08]}>
                <capsuleGeometry args={[0.022, 0.09, 4, 8]} />
                <meshStandardMaterial {...skin} />
              </mesh>
            ))}
            <mesh position={[-0.13, -0.035, 0.015]} rotation={[0, 0, 0.55]}>
              <capsuleGeometry args={[0.025, 0.085, 4, 8]} />
              <meshStandardMaterial {...skin} />
            </mesh>
          </group>
        </group>
      </Float>
      <ContactShadows position={[0, -0.56, 0]} opacity={0.28} scale={1.9} blur={2.6} far={2} color="#1a6fb5" />
    </group>
  );
}

function Scene({ pointer, active }: { pointer: React.MutableRefObject<{ x: number; y: number }>; active: boolean }) {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-2, 2, 2]} intensity={18} color="#4fb6ff" distance={8} />
      <pointLight position={[2, 1, 2]} intensity={10} color="#7dd3fc" distance={8} />
      <spotLight position={[0, 4, 3]} angle={0.5} penumbra={0.8} intensity={1.2} color="#dff3ff" />
      <Humanoid pointer={pointer} active={active} />
    </>
  );
}

function StaticHumanoid() {
  return (
    <div className="relative mx-auto h-full w-full max-w-[180px]" aria-hidden="true">
      <div className="absolute inset-x-[18%] bottom-[2%] h-[49%] rounded-t-[45%] border border-white/15 bg-gradient-to-br from-[#1a4264] via-[#102d4b] to-[#071b30] shadow-[0_12px_30px_rgba(0,0,0,.4)]">
        <span className="absolute left-[38%] top-[7%] h-[75%] w-[24%] rounded-t-full bg-[#f4f7fa]" />
        <span className="absolute left-[45%] top-[20%] h-[57%] w-[10%] bg-[#1e9ee8] [clip-path:polygon(50%_0,100%_20%,62%_100%,38%_100%,0_20%)]" />
        <span className="absolute left-[47%] top-[16%] h-2 w-2 rounded-full bg-[#76d8ff] shadow-[0_0_8px_#76d8ff]" />
      </div>
      <div className="absolute left-[8%] top-[48%] h-[38%] w-[19%] -rotate-[23deg] rounded-full border border-white/10 bg-gradient-to-b from-[#1c496d] to-[#0d2945] shadow-md">
        <span className="absolute -bottom-2 left-1/2 h-5 w-5 -translate-x-1/2 rounded-[45%] bg-[#c98f71]" />
      </div>
      <div className="absolute right-[8%] top-[48%] h-[38%] w-[19%] rotate-[23deg] rounded-full border border-white/10 bg-gradient-to-b from-[#1c496d] to-[#0d2945] shadow-md">
        <span className="absolute -bottom-2 left-1/2 h-5 w-5 -translate-x-1/2 rounded-[45%] bg-[#c98f71]" />
      </div>
      <div className="absolute left-[37%] top-[39%] h-[17%] w-[26%] rounded-b-xl bg-[#c98f71]" />
      <div className="absolute left-[26%] top-[8%] h-[38%] w-[48%] rounded-[46%_46%_43%_43%] border border-[#e4b59a]/60 bg-gradient-to-br from-[#e1b395] via-[#ca9275] to-[#a66e59] shadow-[0_8px_24px_rgba(0,0,0,.35)]">
        <span className="absolute -left-[8%] top-[43%] h-[22%] w-[16%] rounded-full bg-[#bd8065]" />
        <span className="absolute -right-[8%] top-[43%] h-[22%] w-[16%] rounded-full bg-[#bd8065]" />
        <span className="absolute -left-[2%] -top-[5%] h-[34%] w-[104%] rounded-t-full bg-gradient-to-b from-[#263449] to-[#101e31]" />
        <span className="absolute left-[22%] top-[48%] h-2 w-2 rounded-full bg-[#f7f3e9]">
          <span className="absolute left-[2px] top-[2px] h-1 w-1 rounded-full bg-[#1e88b8]" />
        </span>
        <span className="absolute right-[22%] top-[48%] h-2 w-2 rounded-full bg-[#f7f3e9]">
          <span className="absolute left-[2px] top-[2px] h-1 w-1 rounded-full bg-[#1e88b8]" />
        </span>
        <span className="absolute left-[21%] top-[41%] h-[3px] w-[19%] -rotate-6 rounded-full bg-[#493027]" />
        <span className="absolute right-[21%] top-[41%] h-[3px] w-[19%] rotate-6 rounded-full bg-[#493027]" />
        <span className="absolute left-1/2 top-[57%] h-[14%] w-[12%] -translate-x-1/2 rounded-full bg-[#ad755d]" />
        <span className="absolute left-1/2 top-[78%] h-[3px] w-[22%] -translate-x-1/2 rounded-b-full bg-[#704237]" />
      </div>
      <div className="absolute inset-x-[9%] bottom-0 h-[4%] rounded-full bg-brand-400/30 blur-md" />
    </div>
  );
}

const quickReplies = [
  { label: 'Recommend a package', value: 'Which package fits my business?' },
  { label: 'AI automation', value: 'Tell me about AI automation' },
  { label: 'Business robotics', value: 'What can business robotics do?' },
  { label: 'Get a quote', value: 'I want a quote' },
];

function buildReply(input: string): string {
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
    return 'Hello, I am Nova, your Reagansoft AI guide. I can recommend the right software, AI, or robotics package and help you book a consultation with our team in Jinja.';
  }
  return 'Great question. Reagansoft builds custom software, AI automation, chat assistants, predictive analytics, cloud systems, and business robotics. Tell me your goal, for example more sales, faster operations, or a new app, and I will recommend the best next step.';
}

export function AiGuide() {
  const { settings } = useSite();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [smallScreen, setSmallScreen] = useState(false);
  const [webglSupported, setWebglSupported] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: 'guide', text: 'Hello, I am Nova, your Reagansoft AI guide. Tell me what you want to build and I will point you to the right software, AI, or robotics solution.' },
  ]);
  const pointer = useRef({ x: 0, y: 0 });
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const screenQuery = window.matchMedia('(max-width: 640px)');
    const detectCapabilities = () => {
      const small = screenQuery.matches;
      setSmallScreen(small);
      if (small) {
        setWebglSupported(false);
        return;
      }
      try {
        const canvas = document.createElement('canvas');
        setWebglSupported(Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
      } catch {
        setWebglSupported(false);
      }
    };
    detectCapabilities();
    screenQuery.addEventListener('change', detectCapabilities);
    return () => screenQuery.removeEventListener('change', detectCapabilities);
  }, []);

  useEffect(() => {
    if (smallScreen) return;
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [smallScreen]);

  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, open]);

  const whatsapp = `https://wa.me/${settings.company_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello Reagansoft Innovation, I would like guidance on the right software, AI, or robotics solution for my business.')}`;

  async function send(text: string) {
    const value = text.trim();
    if (!value || sending) return;
    setMessages((current) => [...current, { from: 'user', text: value }]);
    setInput('');
    setSending(true);
    try {
      const result = await api<{ reply: string }>('public/ai', {
        method: 'POST',
        body: { message: value },
      });
      setMessages((current) => [...current, { from: 'guide', text: result.data.reply }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Nova is unavailable right now.';
      setMessages((current) => [
        ...current,
        {
          from: 'guide',
          text: message.includes('AI concierge is not configured') || message.includes('Nova could not')
            ? buildReply(value)
            : 'Please try again, or use the contact form or WhatsApp to reach our team.',
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[75] sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 w-[min(92vw,360px)] overflow-hidden rounded-3xl border border-white/10 bg-navy-950/92 text-white shadow-[0_30px_90px_-30px_rgba(0,0,0,.9)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500/20 text-brand-200 ring-1 ring-brand-400/30"><Bot className="h-4 w-4" /></span>
              <div>
                <p className="text-sm font-semibold">Nova AI Concierge</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-emerald-300">Ready to help</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Close guide"><X className="h-4 w-4" /></button>
          </div>
          <div ref={bodyRef} className="max-h-[300px] space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div key={index} className={cn('max-w-[88%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed', message.from === 'guide' ? 'bg-white/[0.07] text-white/85' : 'ml-auto bg-brand-500 text-white')}>
                {message.text}
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 px-4 py-3">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {quickReplies.map((item) => (
                <button key={item.label} type="button" disabled={sending} onClick={() => void send(item.value)} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/70 hover:border-brand-400/50 hover:text-white disabled:opacity-60">{item.label}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={input} disabled={sending} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void send(input); } }} placeholder={sending ? 'Nova is thinking...' : 'Ask about your project...'} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-brand-400 disabled:opacity-60" />
              <button type="button" disabled={sending} onClick={() => void send(input)} className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white hover:bg-brand-400 disabled:opacity-60" aria-label="Send"><Send className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 flex gap-2">
              <Link to={`/contact?service=${encodeURIComponent('AI Consultation')}`} className="btn-primary btn-sm flex-1">Book consultation</Link>
              <a href={whatsapp} target="_blank" rel="noreferrer" className="btn border border-white/15 bg-white/5 text-white btn-sm hover:bg-white/10">WhatsApp</a>
            </div>
          </div>
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} className="group relative ml-auto block" aria-label={open ? 'Close AI guide' : 'Open AI guide'}>
        <span className="absolute -inset-2 rounded-full bg-brand-500/20 blur-xl transition group-hover:bg-brand-400/30" aria-hidden="true" />
        <div className="relative h-[168px] w-[138px] sm:h-[238px] sm:w-[190px] lg:h-[265px] lg:w-[215px]">
          {webglSupported && !smallScreen ? (
            <Canvas camera={{ position: [0, 0.15, 4.1], fov: 35 }} dpr={[1, 1.4]} gl={{ antialias: true, alpha: true }}>
              <Suspense fallback={<Html center><span className="rounded-full bg-navy-900/80 px-3 py-1 text-[10px] text-white">Loading Nova</span></Html>}>
                <Scene pointer={pointer} active={open} />
              </Suspense>
            </Canvas>
          ) : (
            <div className="absolute inset-0">
              <span className="absolute inset-x-5 bottom-2 h-28 rounded-full bg-brand-500/15 blur-2xl" aria-hidden="true" />
              <StaticHumanoid />
            </div>
          )}
        </div>
        {!open && (
          <span className="absolute -left-2 top-6 max-w-[150px] rounded-2xl border border-white/10 bg-navy-950/90 px-3 py-2 text-left text-[10px] leading-relaxed text-white/85 shadow-lift backdrop-blur">
            <span className="mb-1 flex items-center gap-1 font-semibold text-brand-200"><Sparkles className="h-3 w-3" /> Nova</span>
            Need help choosing the right solution?
          </span>
        )}
      </button>
    </div>
  );
}
