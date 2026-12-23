import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function NeuralHero() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 700;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const count = Math.min(120, Math.floor((width * height) / 9000));
    const positions = new Float32Array(count * 3);
    const velocities: Array<[number, number, number]> = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      velocities.push([(Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.006]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.12, transparent: true, opacity: 0.95 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const lineMat = new THREE.LineBasicMaterial({ color: 0x4fb6ff, transparent: true, opacity: 0.16 });
    const lineGeo = new THREE.BufferGeometry();
    const linePositions = new Float32Array(count * count * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    const glowGeo = new THREE.SphereGeometry(2.4, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x1e9ee8, transparent: true, opacity: 0.06 });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(4, 0, -2);
    scene.add(glow);
    const glow2 = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 32), new THREE.MeshBasicMaterial({ color: 0xe8ae2e, transparent: true, opacity: 0.035 }));
    glow2.position.set(-6, 2, -3);
    scene.add(glow2);

    let raf = 0;
    let t = 0;
    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.6; mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.3; };
    window.addEventListener('pointermove', onMove);

    const animate = () => {
      t += 0.01;
      const pos = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        pos[idx] += velocities[i][0];
        pos[idx + 1] += velocities[i][1];
        pos[idx + 2] += velocities[i][2];
        if (pos[idx] > 18 || pos[idx] < -18) velocities[i][0] *= -1;
        if (pos[idx + 1] > 10 || pos[idx + 1] < -10) velocities[i][1] *= -1;
        if (pos[idx + 2] > 6 || pos[idx + 2] < -6) velocities[i][2] *= -1;
      }
      geo.attributes.position.needsUpdate = true;

      let ptr = 0;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const ax = pos[i * 3], ay = pos[i * 3 + 1], az = pos[i * 3 + 2];
          const bx = pos[j * 3], by = pos[j * 3 + 1], bz = pos[j * 3 + 2];
          const dx = ax - bx, dy = ay - by, dz = az - bz;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 3.8) {
            linePositions[ptr++] = ax; linePositions[ptr++] = ay; linePositions[ptr++] = az;
            linePositions[ptr++] = bx; linePositions[ptr++] = by; linePositions[ptr++] = bz;
          }
        }
      }
      lineGeo.setDrawRange(0, ptr / 3);
      (lineGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      lineGeo.attributes.position.needsUpdate = true;
      lineMat.opacity = 0.1 + Math.sin(t * 0.8) * 0.03;

      points.rotation.y += 0.0008;
      lines.rotation.y += 0.0008;
      camera.position.x += (mouse.x - camera.position.x) * 0.02;
      camera.position.y += (-mouse.y - camera.position.y) * 0.02;
      camera.lookAt(0, 0, 0);
      glow.position.x = 4 + Math.sin(t * 0.4) * 0.6;
      glow.position.y = Math.cos(t * 0.3) * 0.4;
      glow2.position.x = -6 + Math.cos(t * 0.35) * 0.5;
      renderer.render(scene, camera);
      if (!reduce) raf = window.requestAnimationFrame(animate);
    };
    if (reduce) {
      renderer.render(scene, camera);
    } else {
      raf = window.requestAnimationFrame(animate);
    }

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(raf);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="absolute inset-0 z-[1] pointer-events-none" aria-hidden="true" />;
}
