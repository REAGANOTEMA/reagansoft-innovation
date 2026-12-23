import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { cn } from '../lib/cn';
import { useSite } from '../lib/site';

type ChatMessage = { from: 'guide' | 'user'; text: string };

function Robot({ pointer, active }: { pointer: React.MutableRefObject<{ x: number; y: number }>; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);
  const antenna = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = Math.sin(t * 1.4) * 0.05;
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (active ? 0 : -0.35) + pointer.current.x * 0.35, 0.08);
    }
    if (head.current) {
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, pointer.current.x * 0.45, 0.1);
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, -pointer.current.y * 0.2, 0.1);
      head.current.position.y = 1.02 + Math.sin(t * 1.8) * 0.01;
    }
    const blink = Math.sin(t * 2.2) > 0.985 ? 0.08 : 1;
    [leftEye.current, rightEye.current].forEach((eye) => {
      if (!eye) return;
      eye.scale.y = THREE.MathUtils.lerp(eye.scale.y, blink, 0.3);
    });
    if (antenna.current) {
      antenna.current.position.y = 1.52 + Math.sin(t * 2.4) * 0.015;
      const mat = antenna.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.2 + Math.sin(t * 3) * 0.5;
    }
  });

  const metal = { color: '#eef4fb', metalness: 0.85, roughness: 0.18 };
  return (
    <group ref={group} position={[0, -1.15, 0]}>
      <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.25}>
        <group ref={head}>
          <mesh castShadow receiveShadow><boxGeometry args={[0.92, 0.72, 0.72]} /><meshStandardMaterial {...metal} /></mesh>
          <mesh position={[0, 0, 0.37]}><boxGeometry args={[0.72, 0.42, 0.06]} /><meshStandardMaterial color="#132742" metalness={0.6} roughness={0.25} /></mesh>
          <mesh ref={leftEye} position={[-0.16, 0.03, 0.41]}><sphereGeometry args={[0.075, 24, 24]} /><meshStandardMaterial color="#7dd3fc" emissive="#4fb6ff" emissiveIntensity={2.2} /></mesh>
          <mesh ref={rightEye} position={[0.16, 0.03, 0.41]}><sphereGeometry args={[0.075, 24, 24]} /><meshStandardMaterial color="#7dd3fc" emissive="#4fb6ff" emissiveIntensity={2.2} /></mesh>
          <mesh position={[0, -0.17, 0.41]}><boxGeometry args={[0.24, 0.04, 0.02]} /><meshStandardMaterial color="#8fd8ff" emissive="#4fb6ff" emissiveIntensity={0.8} /></mesh>
          <mesh position={[-0.52, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.18, 20]} /><meshStandardMaterial {...metal} /></mesh>
          <mesh position={[0.52, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 0.18, 20]} /><meshStandardMaterial {...metal} /></mesh>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.04, 0.04, 0.18, 16]} /><meshStandardMaterial color="#9fb3c8" metalness={0.9} roughness={0.2} /></mesh>
          <mesh ref={antenna} position={[0, 1.52, 0]}><sphereGeometry args={[0.07, 20, 20]} /><meshStandardMaterial color="#7dd3fc" emissive="#4fb6ff" emissiveIntensity={1.6} /></mesh>
        </group>
        <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.16, 0.2, 0.2, 24]} /><meshStandardMaterial {...metal} /></mesh>
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow><capsuleGeometry args={[0.38, 0.62, 8, 20]} /><meshStandardMaterial {...metal} /></mesh>
        <mesh position={[0, -0.02, 0.34]}><boxGeometry args={[0.42, 0.42, 0.08]} /><meshStandardMaterial color="#0f2340" metalness={0.4} roughness={0.35} /></mesh>
        <mesh position={[0, 0.08, 0.39]}><torusGeometry args={[0.1, 0.018, 16, 40]} /><meshStandardMaterial color="#7dd3fc" emissive="#4fb6ff" emissiveIntensity={1.2} /></mesh>
        <group position={[-0.52, 0.06, 0]} rotation={[0, 0, 0.45]}>
          <mesh castShadow><capsuleGeometry args={[0.09, 0.42, 8, 16]} /><meshStandardMaterial {...metal} /></mesh>
          <mesh position={[0, -0.34, 0]}><sphereGeometry args={[0.11, 18, 18]} /><meshStandardMaterial color="#dbe8f5" metalness={0.8} roughness={0.2} /></mesh>
        </group>
        <group position={[0.52, 0.06, 0]} rotation={[0, 0, -0.45]}>
          <mesh castShadow><capsuleGeometry args={[0.09, 0.42, 8, 16]} /><meshStandardMaterial {...metal} /></mesh>
          <mesh position={[0, -0.34, 0]}><sphereGeometry args={[0.11, 18, 18]} /><meshStandardMaterial color="#dbe8f5" metalness={0.8} roughness={0.2} /></mesh>
        </group>
        <mesh position={[0, -0.72, 0]} castShadow><cylinderGeometry args={[0.34, 0.44, 0.28, 28]} /><meshStandardMaterial color="#d7e5f3" metalness={0.85} roughness={0.18} /></mesh>
        <mesh position={[0, -0.9, 0]} castShadow receiveShadow><cylinderGeometry args={[0.48, 0.56, 0.16, 30]} /><meshStandardMaterial color="#132742" metalness={0.5} roughness={0.3} /></mesh>
      </Float>
      <ContactShadows position={[0, -1.02, 0]} opacity={0.45} scale={2.8} blur={2.4} far={2.2} color="#1a6fb5" />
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
      <Robot pointer={pointer} active={active} />
    </>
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
    return 'I can help with that. Our packages start at UGX 1,800,000 or $500 for a web or mobile launch, and go up to UGX 15,000,000 or $4,000 for business robotics and deep AI systems. Use the cost estimator on the Pricing page, then book a consultation and I will prefill your request.';
  }
  if (q.includes('robot')) {
    return 'Our Business Robotics Engineering service builds physical and software robotics for reception, logistics, and operations. We handle design, on site deployment in Uganda, staff training, and continuous performance engineering so the system keeps working for your team.';
  }
  if (q.includes('ai') || q.includes('automation') || q.includes('chatbot') || q.includes('agent') || q.includes('predict')) {
    return 'We build AI automation and autonomous agents, WhatsApp and website chat assistants, and predictive analytics. A great starting point is the AI Automation Suite at UGX 3,500,000 or $950, which includes a custom trained assistant and automated client follow ups.';
  }
  if (q.includes('website') || q.includes('mobile') || q.includes('app') || q.includes('software') || q.includes('package')) {
    return 'For a strong digital foundation, the Web and Mobile Launchpad covers modern web or mobile app engineering, Mobile Money and card payment integration, search engine optimization, and three months of dedicated engineering care. If you need a larger platform, Custom Enterprise Software is built for multi role systems and custom integrations.';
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: 'guide', text: 'Hello, I am Nova, your Reagansoft AI guide. Tell me what you want to build and I will point you to the right software, AI, or robotics solution.' },
  ]);
  const pointer = useRef({ x: 0, y: 0 });
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, open]);

  const whatsapp = `https://wa.me/${settings.company_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello Reagansoft Innovation, I would like guidance on the right software, AI, or robotics solution for my business.')}`;

  function send(text: string) {
    const value = text.trim();
    if (!value) return;
    setMessages((current) => [...current, { from: 'user', text: value }, { from: 'guide', text: buildReply(value) }]);
    setInput('');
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
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-emerald-300">Online and ready</p>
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
                <button key={item.label} type="button" onClick={() => send(item.value)} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/70 hover:border-brand-400/50 hover:text-white">{item.label}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send(input); } }} placeholder="Ask about your project..." className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-brand-400" />
              <button type="button" onClick={() => send(input)} className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white hover:bg-brand-400" aria-label="Send"><Send className="h-4 w-4" /></button>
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
        <div className="relative h-[170px] w-[140px] sm:h-[210px] sm:w-[170px]">
          <Canvas camera={{ position: [0, 0.2, 3.2], fov: 40 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
            <Suspense fallback={<Html center><span className="rounded-full bg-navy-900/80 px-3 py-1 text-[10px] text-white">Loading Nova</span></Html>}>
              <Scene pointer={pointer} active={open} />
            </Suspense>
          </Canvas>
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
