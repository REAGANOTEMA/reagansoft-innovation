import { useEffect, useRef } from 'react';

/**
 * Lightweight decorative network animation.
 * Canvas 2D avoids WebGL context-loss crashes on shared/mobile GPUs while
 * preserving the moving neural-particle visual. It pauses off-screen and
 * respects reduced-motion preferences.
 */
export function NeuralHero() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const particleCount = coarsePointer ? 34 : 62;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00022,
      vy: (Math.random() - 0.5) * 0.00018,
      radius: Math.random() * 1.4 + 0.5,
    }));

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    const draw = () => {
      if (disposed) return;
      context.clearRect(0, 0, width, height);
      const points = particles.map((p) => {
        if (!reducedMotion && visible) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0.02 || p.x > 0.98) p.vx *= -1;
          if (p.y < 0.04 || p.y > 0.96) p.vy *= -1;
        }
        return { x: p.x * width, y: p.y * height, radius: p.radius };
      });

      const maxDistance = Math.min(150, width * 0.19);
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < maxDistance) {
            context.strokeStyle = `rgba(79,182,255,${(1 - distance / maxDistance) * 0.17})`;
            context.lineWidth = 0.7;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      points.forEach((point) => {
        context.beginPath();
        context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        context.fillStyle = 'rgba(125,211,252,0.72)';
        context.fill();
      });

      if (!reducedMotion && visible) frame = window.requestAnimationFrame(draw);
    };

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
          if (visible && !reducedMotion && !frame) frame = window.requestAnimationFrame(draw);
          if (!visible && frame) {
            window.cancelAnimationFrame(frame);
            frame = 0;
          }
        }, { threshold: 0.01 })
      : null;

    observer?.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!reducedMotion) frame = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      if (frame) window.cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-[1] h-full w-full" aria-hidden="true" />;
}
