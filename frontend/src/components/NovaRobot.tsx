import { Component, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cn } from '../lib/cn';

export type NovaState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'responding' | 'closing';

interface NovaRobotProps {
  state: NovaState;
  speechPulseRef: MutableRefObject<number>;
  compact?: boolean;
  className?: string;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function prefersLowPower(): boolean {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return reduced || cores <= 2 || memory <= 2;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = generator.fromScene(room, 0.04).texture;
    scene.environment = texture;
    room.dispose();
    return () => {
      scene.environment = null;
      texture.dispose();
      generator.dispose();
    };
  }, [gl, scene]);
  return null;
}

interface RobotMaterials {
  titanium: THREE.MeshPhysicalMaterial;
  silver: THREE.MeshPhysicalMaterial;
  ceramic: THREE.MeshPhysicalMaterial;
  graphite: THREE.MeshPhysicalMaterial;
  visor: THREE.MeshPhysicalMaterial;
  eye: THREE.MeshPhysicalMaterial;
  mouth: THREE.MeshPhysicalMaterial;
  accent: THREE.MeshPhysicalMaterial;
}

function useRobotMaterials(): RobotMaterials {
  const mats = useMemo<RobotMaterials>(
    () => ({
      titanium: new THREE.MeshPhysicalMaterial({ color: '#aebbc8', metalness: 0.94, roughness: 0.24, clearcoat: 0.3, clearcoatRoughness: 0.22 }),
      silver: new THREE.MeshPhysicalMaterial({ color: '#dce4ec', metalness: 0.88, roughness: 0.19, clearcoat: 0.45, clearcoatRoughness: 0.16 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: '#f3f6f9', metalness: 0.12, roughness: 0.26, clearcoat: 0.75, clearcoatRoughness: 0.18 }),
      graphite: new THREE.MeshPhysicalMaterial({ color: '#141d28', metalness: 0.62, roughness: 0.34, clearcoat: 0.2 }),
      visor: new THREE.MeshPhysicalMaterial({ color: '#050c16', metalness: 0.35, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }),
      eye: new THREE.MeshPhysicalMaterial({ color: '#d6f4ff', emissive: '#62c9ff', emissiveIntensity: 0.9, metalness: 0.1, roughness: 0.15 }),
      mouth: new THREE.MeshPhysicalMaterial({ color: '#9ce5ff', emissive: '#49bcf5', emissiveIntensity: 0.75, metalness: 0.1, roughness: 0.2 }),
      accent: new THREE.MeshPhysicalMaterial({ color: '#72cfff', emissive: '#2b9fe0', emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.2 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((material) => material.dispose()), [mats]);
  return mats;
}

function RobotFigure({ state, speechPulseRef, compact }: { state: NovaState; speechPulseRef: MutableRefObject<number>; compact: boolean }) {
  const mats = useRobotMaterials();
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const mouthRefs = useRef<(THREE.Mesh | null)[]>([]);
  const blinkAt = useRef(1.8);
  const blinkStart = useRef(-1);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const pulse = speechPulseRef.current;
    const speaking = state === 'speaking';
    const listening = state === 'listening';
    const thinking = state === 'thinking';
    const responding = state === 'responding';
    const closing = state === 'closing';

    if (rootRef.current) {
      const targetScale = closing ? 0.92 : 1;
      rootRef.current.scale.setScalar(THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 5, dt));
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        -0.56 + (compact ? 0.02 : 0) + Math.sin(t * 1.1) * 0.014,
        4,
        dt,
      );
    }

    if (torsoRef.current) {
      const breath = Math.sin(t * 1.35) * 0.012;
      torsoRef.current.scale.set(1 + breath * 0.4, 1 + breath, 1 + breath * 0.5);
      torsoRef.current.rotation.y = THREE.MathUtils.damp(
        torsoRef.current.rotation.y,
        listening ? pointer.x * 0.06 : Math.sin(t * 0.35) * 0.025,
        3,
        dt,
      );
    }

    if (headRef.current) {
      const targetX = listening
        ? -0.05 + pointer.y * 0.06
        : thinking
          ? 0.07 + Math.sin(t * 1.6) * 0.03
          : speaking
            ? -0.02 + Math.sin(t * 3.2) * 0.025 * pulse
            : Math.sin(t * 0.7) * 0.025;
      const targetY = listening
        ? pointer.x * 0.16
        : thinking
          ? -0.16 + Math.sin(t * 0.9) * 0.06
          : responding
            ? Math.sin(t * 2.4) * 0.09
            : speaking
              ? Math.sin(t * 1.4) * 0.055
              : Math.sin(t * 0.42) * 0.045;
      const targetZ = thinking ? 0.09 : listening ? -0.045 : Math.sin(t * 0.5) * 0.015;
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, targetX, 4, dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, targetY, 4, dt);
      headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z, targetZ, 4, dt);
    }

    if (coreRef.current) {
      coreRef.current.rotation.z += dt * (thinking ? 1.8 : speaking ? 0.9 : 0.35);
    }

    if (leftArmRef.current && rightArmRef.current) {
      const gesture = speaking || responding ? pulse * 0.16 : 0;
      leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -0.08 - gesture, 5, dt);
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, -0.08 - gesture * 0.7, 5, dt);
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.12 + gesture * 0.3, 5, dt);
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -0.12 - gesture * 0.3, 5, dt);
    }

    if (t > blinkAt.current && blinkStart.current < 0) {
      blinkStart.current = t;
    }
    let eyeOpen = listening ? 1.18 : thinking ? 0.86 : 1;
    if (blinkStart.current >= 0) {
      const elapsed = t - blinkStart.current;
      if (elapsed < 0.16) {
        eyeOpen *= Math.max(0.06, Math.abs(elapsed / 0.08 - 1));
      } else {
        blinkStart.current = -1;
        blinkAt.current = t + 2.6 + Math.random() * 3.2;
      }
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      const scaleY = THREE.MathUtils.damp(leftEyeRef.current.scale.y, eyeOpen, 28, dt);
      leftEyeRef.current.scale.y = scaleY;
      rightEyeRef.current.scale.y = scaleY;
    }
    if (leftBrowRef.current && rightBrowRef.current) {
      const browY = THREE.MathUtils.damp(
        leftBrowRef.current.position.y,
        listening ? 0.29 : thinking ? 0.245 : 0.27,
        6,
        dt,
      );
      leftBrowRef.current.position.y = browY;
      rightBrowRef.current.position.y = browY;
    }

    mouthRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const centerWeight = 1 - Math.abs(index - 4) / 5;
      const wave = 0.55 + 0.45 * Math.sin(t * 14 + index * 1.35);
      const target = speaking ? 0.08 + pulse * (0.22 + 0.45 * centerWeight * wave) : 0.045;
      mesh.scale.y = THREE.MathUtils.damp(mesh.scale.y, target, speaking ? 26 : 18, dt);
    });
    mats.eye.emissiveIntensity = THREE.MathUtils.damp(
      mats.eye.emissiveIntensity,
      listening ? 1.15 : thinking ? 0.72 : speaking ? 1.0 : 0.85,
      5,
      dt,
    );
    mats.mouth.emissiveIntensity = THREE.MathUtils.damp(
      mats.mouth.emissiveIntensity,
      speaking ? 0.95 : 0.32,
      8,
      dt,
    );
  });

  return (
    <group ref={rootRef} position={[0, -0.56, 0]}>
      <group ref={torsoRef}>
        <RoundedBox args={[1.34, 1.12, 0.68]} radius={0.22} smoothness={8} position={[0, -0.34, 0]} material={mats.ceramic} />
        <RoundedBox args={[1.48, 0.42, 0.74]} radius={0.18} smoothness={8} position={[0, 0.06, 0]} material={mats.titanium} />
        <RoundedBox args={[0.94, 0.62, 0.12]} radius={0.12} smoothness={6} position={[0, -0.28, 0.34]} material={mats.silver} />
        <RoundedBox args={[0.72, 0.20, 0.14]} radius={0.08} smoothness={6} position={[0, -0.76, 0.18]} material={mats.graphite} />

        <mesh position={[0, -0.22, 0.405]} rotation={[Math.PI / 2, 0, 0]} material={mats.graphite}>
          <cylinderGeometry args={[0.19, 0.19, 0.05, 48]} />
        </mesh>
        <mesh ref={coreRef} position={[0, -0.22, 0.438]} rotation={[0, 0, 0]} material={mats.accent}>
          <torusGeometry args={[0.125, 0.012, 12, 48]} />
        </mesh>
        <mesh position={[0, -0.22, 0.44]} material={mats.eye}>
          <sphereGeometry args={[0.028, 20, 20]} />
        </mesh>

        <mesh position={[0, 0.26, 0]} material={mats.graphite}>
          <cylinderGeometry args={[0.19, 0.22, 0.28, 40]} />
        </mesh>
        <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.titanium}>
          <torusGeometry args={[0.20, 0.024, 12, 40]} />
        </mesh>

        {([-1, 1] as const).map((side) => (
          <group key={side} ref={side < 0 ? leftArmRef : rightArmRef} position={[side * 0.82, 0.02, 0]}>
            <mesh material={mats.silver}>
              <sphereGeometry args={[0.21, 32, 32]} />
            </mesh>
            <mesh position={[side * 0.08, -0.34, 0]} rotation={[0, 0, side * 0.14]} material={mats.titanium}>
              <capsuleGeometry args={[0.115, 0.42, 8, 24]} />
            </mesh>
            <mesh position={[side * 0.15, -0.68, 0.02]} material={mats.graphite}>
              <sphereGeometry args={[0.105, 24, 24]} />
            </mesh>
            <mesh position={[side * 0.19, -0.98, 0.04]} rotation={[0, 0, side * 0.06]} material={mats.ceramic}>
              <capsuleGeometry args={[0.095, 0.36, 8, 24]} />
            </mesh>
            <RoundedBox args={[0.14, 0.20, 0.11]} radius={0.05} smoothness={6} position={[side * 0.21, -1.26, 0.05]} material={mats.titanium} />
          </group>
        ))}
      </group>

      <group ref={headRef} position={[0, 0.66, 0]}>
        <RoundedBox args={[0.98, 0.98, 0.86]} radius={0.31} smoothness={10} position={[0, 0.06, 0]} material={mats.silver} />
        <RoundedBox args={[0.86, 0.28, 0.56]} radius={0.12} smoothness={8} position={[0, -0.40, 0.12]} material={mats.titanium} />
        <RoundedBox args={[0.78, 0.54, 0.10]} radius={0.18} smoothness={8} position={[0, 0.04, 0.41]} material={mats.visor} />
        <RoundedBox args={[0.64, 0.045, 0.08]} radius={0.02} smoothness={6} position={[0, 0.34, 0.42]} material={mats.titanium} />
        <RoundedBox args={[0.62, 0.035, 0.06]} radius={0.02} smoothness={6} position={[0, -0.29, 0.40]} material={mats.titanium} />

        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.51, 0.02, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={mats.titanium}>
              <cylinderGeometry args={[0.16, 0.16, 0.10, 32]} />
            </mesh>
            <mesh position={[side * 0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.graphite}>
              <torusGeometry args={[0.105, 0.018, 12, 32]} />
            </mesh>
          </group>
        ))}

        {([-1, 1] as const).map((side) => (
          <group key={`eye-${side}`} position={[side * 0.19, 0.08, 0.468]}>
            <RoundedBox args={[0.22, 0.115, 0.03]} radius={0.045} smoothness={6} material={mats.graphite} />
            <mesh ref={side < 0 ? leftEyeRef : rightEyeRef} position={[0, 0, 0.022]} material={mats.eye}>
              <sphereGeometry args={[0.048, 24, 24]} />
            </mesh>
            <mesh ref={side < 0 ? leftBrowRef : rightBrowRef} position={[0, 0.19, -0.03]} rotation={[0, 0, side * -0.08]} material={mats.titanium}>
              <boxGeometry args={[0.24, 0.018, 0.02]} />
            </mesh>
          </group>
        ))}

        <group position={[0, -0.15, 0.468]}>
          {Array.from({ length: 9 }).map((_, index) => (
            <mesh
              key={index}
              ref={(element) => {
                mouthRefs.current[index] = element;
              }}
              position={[(index - 4) * 0.042, 0, 0]}
              material={mats.mouth}
            >
              <boxGeometry args={[0.024, 0.045, 0.012]} />
            </mesh>
          ))}
        </group>

        <mesh position={[0, 0.38, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={mats.graphite}>
          <torusGeometry args={[0.28, 0.022, 12, 48, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function RobotFallback({ state }: { state: NovaState }) {
  const speaking = state === 'speaking';
  return (
    <div className="relative mx-auto flex h-full w-full max-w-[220px] items-center justify-center" aria-hidden="true">
      <div className="absolute inset-x-[12%] bottom-[6%] h-[30%] rounded-full bg-brand-400/10 blur-2xl" />
      <svg viewBox="0 0 220 260" className="relative h-full w-full drop-shadow-[0_18px_28px_rgba(0,0,0,.55)]">
        <defs>
          <linearGradient id="rsi-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f8fb" />
            <stop offset="0.45" stopColor="#aebbc8" />
            <stop offset="1" stopColor="#5c6b7a" />
          </linearGradient>
          <linearGradient id="rsi-ceramic" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d5dfe8" />
          </linearGradient>
          <linearGradient id="rsi-visor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0b1624" />
            <stop offset="1" stopColor="#03080f" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="248" rx="68" ry="10" fill="#001324" opacity="0.45" />
        <path d="M42 246 C42 196 66 176 110 176 C154 176 178 196 178 246Z" fill="url(#rsi-ceramic)" stroke="#8fa2b3" strokeWidth="1.5" />
        <path d="M52 198 C70 184 150 184 168 198" fill="none" stroke="url(#rsi-metal)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="110" cy="214" r="14" fill="#101c29" stroke="#8fa2b3" strokeWidth="2" />
        <circle cx="110" cy="214" r="7" fill="none" stroke="#72cfff" strokeWidth="1.5" opacity="0.8" />
        <rect x="96" y="158" width="28" height="24" rx="8" fill="url(#rsi-metal)" />
        <rect x="68" y="58" width="84" height="106" rx="38" fill="url(#rsi-metal)" stroke="#eef5fa" strokeWidth="1.5" />
        <rect x="78" y="82" width="64" height="48" rx="20" fill="url(#rsi-visor)" stroke="#52687c" strokeWidth="1" />
        <rect x="90" y="101" width="15" height="7" rx="3.5" fill="#a9e6ff" />
        <rect x="115" y="101" width="15" height="7" rx="3.5" fill="#a9e6ff" />
        <rect x="98" y="132" width="24" height="4" rx="2" fill="#72cfff" className={speaking ? 'animate-pulse' : ''} />
        <rect x="62" y="98" width="8" height="28" rx="4" fill="#7c8d9d" />
        <rect x="150" y="98" width="8" height="28" rx="4" fill="#7c8d9d" />
      </svg>
    </div>
  );
}

export function NovaRobot({ state, speechPulseRef, compact = false, className }: NovaRobotProps) {
  const [webgl] = useState(detectWebGL);
  const [lowPower] = useState(prefersLowPower);
  const fallback = <RobotFallback state={state} />;

  return (
    <div className={cn('relative h-full w-full select-none', className)} aria-hidden="true">
      {!webgl || lowPower ? (
        fallback
      ) : (
        <CanvasBoundary fallback={fallback}>
          <Canvas
            camera={{ position: [0, compact ? 0.24 : 0.18, compact ? 1.95 : 3.15], fov: 34 }}
            dpr={compact ? [1, 1.25] : [1, 1.75]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <StudioEnvironment />
            <ambientLight intensity={0.45} />
            <directionalLight position={[3, 4, 4]} intensity={2.2} color="#f5fbff" />
            <directionalLight position={[-3, 1.5, 2]} intensity={1.1} color="#8fd4ff" />
            <spotLight position={[0, 4, 3]} angle={0.55} penumbra={0.85} intensity={1.4} color="#ffffff" />
            <RobotFigure state={state} speechPulseRef={speechPulseRef} compact={compact} />
            <ContactShadows position={[0, -1.42, 0]} opacity={0.32} scale={4} blur={2.5} far={3} color="#001324" />
          </Canvas>
        </CanvasBoundary>
      )}
    </div>
  );
}
