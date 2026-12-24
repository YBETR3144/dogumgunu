import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ConfettiHandle {
  burst: (originX?: number, originY?: number, count?: number) => void;
  fireworks: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  alpha: number;
  decay: number;
  shape: 'rect' | 'circle' | 'spark';
  gravity: number;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  radius: number;
  alpha: number;
  phase: number;
}

const PALETTE = ['#22d3ee', '#38bdf8', '#7dd3fc', '#f8fafc', '#f59e0b', '#fbbf24'];

export const ConfettiCanvas = forwardRef<ConfettiHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const embersRef = useRef<Ember[]>([]);
  const rafRef = useRef<number | null>(null);

  const spawnBurst = (originX?: number, originY?: number, count = 90) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = originX ?? w * 0.5;
    const y = originY ?? h * 0.42;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2.8 + Math.random() * 3.5),
        size: 4 + Math.random() * 6,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        alpha: 1,
        decay: 0.008 + Math.random() * 0.009,
        shape: Math.random() > 0.3 ? 'rect' : 'circle',
        gravity: 0.16 + Math.random() * 0.07,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    burst: (originX, originY, count) => {
      spawnBurst(originX, originY, count);
    },
    fireworks: () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const points = [
        [w * 0.25, h * 0.35],
        [w * 0.5, h * 0.26],
        [w * 0.75, h * 0.35],
        [w * 0.38, h * 0.48],
        [w * 0.62, h * 0.45],
      ];
      points.forEach(([px, py], i) => {
        window.setTimeout(() => spawnBurst(px, py, 75), i * 190);
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Initialize subtle drifting ice-blue embers echoing Lewo JR's flame aura
    const emberCount = prefersReduced ? 10 : 28;
    embersRef.current = Array.from({ length: emberCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy: -(0.22 + Math.random() * 0.5),
      vx: (Math.random() - 0.5) * 0.25,
      radius: 1 + Math.random() * 1.8,
      alpha: 0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Ambient drifting ice embers
      if (!prefersReduced) {
        for (const e of embersRef.current) {
          e.phase += 0.025;
          e.y += e.vy;
          e.x += e.vx + Math.sin(e.phase) * 0.18;
          if (e.y < -10) {
            e.y = h + 10;
            e.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${e.alpha})`;
          ctx.fill();
        }
      }

      // Active confetti & spark particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy += p.gravity;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > h + 40) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.58);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
});

ConfettiCanvas.displayName = 'ConfettiCanvas';
