import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Trophy } from 'lucide-react';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  kind: 'flame' | 'cake' | 'dnd';
  radius: number;
}

interface MiniGameProps {
  onCatchSound: (combo: number) => void;
  onHitSound: () => void;
  onVictorySound: () => void;
  onFireworks: () => void;
}

const GAME_DURATION = 18;
const BEST_KEY = 'lewo_jr_bday_highscore_v1';

export function MiniGame({
  onCatchSound,
  onHitSound,
  onVictorySound,
  onFireworks,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [combo, setCombo] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_KEY);
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const phaseRef = useRef<GamePhase>('TITLE_MENU');
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const playerXRef = useRef(0.5); // normalized 0..1
  const itemsRef = useRef<FallingItem[]>([]);
  const nextIdRef = useRef(1);
  const spawnTimerRef = useRef(0);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const rafRef = useRef<number | null>(null);
  const flashRef = useRef<{ color: string; alpha: number }>({ color: '#22d3ee', alpha: 0 });
  const endTimeRef = useRef(0);

  phaseRef.current = phase;

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const finishGame = useCallback(() => {
    stopLoop();
    setPhase('GAME_OVER');
    const finalScore = scoreRef.current;
    setHighScore((prev) => {
      const nextBest = Math.max(prev, finalScore);
      try {
        window.localStorage.setItem(BEST_KEY, String(nextBest));
      } catch {
        // ignore storage errors
      }
      return nextBest;
    });
    if (finalScore >= 120) {
      onVictorySound();
      onFireworks();
    }
  }, [onFireworks, onVictorySound, stopLoop]);

  const startGame = () => {
    scoreRef.current = 0;
    comboRef.current = 0;
    itemsRef.current = [];
    spawnTimerRef.current = 0;
    playerXRef.current = 0.5;
    flashRef.current = { color: '#22d3ee', alpha: 0 };
    endTimeRef.current = performance.now() + GAME_DURATION * 1000;

    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_DURATION);
    setPhase('PLAYING');
  };

  // Keyboard support
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Main game loop
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let last = performance.now();
    let lastSecShown = GAME_DURATION;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      if (phaseRef.current !== 'PLAYING') return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const remainingMs = endTimeRef.current - now;
      if (remainingMs <= 0) {
        setTimeLeft(0);
        finishGame();
        return;
      }
      const sec = Math.ceil(remainingMs / 1000);
      if (sec !== lastSecShown) {
        lastSecShown = sec;
        setTimeLeft(sec);
      }

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;

      // Keyboard movement
      if (keysRef.current.left) playerXRef.current = Math.max(0.08, playerXRef.current - dt * 0.85);
      if (keysRef.current.right) playerXRef.current = Math.min(0.92, playerXRef.current + dt * 0.85);

      // Spawn falling items
      spawnTimerRef.current -= dt;
      if (spawnTimerRef.current <= 0) {
        const r = Math.random();
        const kind: FallingItem['kind'] = r < 0.56 ? 'flame' : r < 0.78 ? 'cake' : 'dnd';
        itemsRef.current.push({
          id: nextIdRef.current++,
          x: 0.08 + Math.random() * 0.84,
          y: -24,
          speed: 155 + Math.random() * 115 + (GAME_DURATION - remainingMs / 1000) * 5.5,
          kind,
          radius: kind === 'cake' ? 18 : 16,
        });
        spawnTimerRef.current = 0.42 + Math.random() * 0.24;
      }

      // Draw background
      ctx.fillStyle = '#080d14';
      ctx.fillRect(0, 0, w, h);

      // Subtle arena grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      // Subtle hit flash
      if (flashRef.current.alpha > 0.01) {
        ctx.fillStyle = flashRef.current.color;
        ctx.globalAlpha = flashRef.current.alpha;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
        flashRef.current.alpha *= 0.84;
      }

      // Catcher paddle (Lewo JR flame tray)
      const paddleW = Math.min(108, w * 0.24);
      const paddleH = 14;
      const px = playerXRef.current * w;
      const py = h - 34;

      ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.beginPath();
      ctx.roundRect(px - paddleW / 2 - 4, py - 4, paddleW + 8, paddleH + 8, 10);
      ctx.fill();

      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.roundRect(px - paddleW / 2, py, paddleW, paddleH, 7);
      ctx.fill();

      // Update & draw falling items
      const nextItems: FallingItem[] = [];
      for (const item of itemsRef.current) {
        item.y += item.speed * dt;
        const ix = item.x * w;

        const caught =
          item.y + item.radius >= py &&
          item.y - item.radius <= py + paddleH + 8 &&
          Math.abs(ix - px) <= paddleW / 2 + item.radius * 0.8;

        if (caught) {
          if (item.kind === 'dnd') {
            scoreRef.current = Math.max(0, scoreRef.current - 10);
            comboRef.current = 0;
            setScore(scoreRef.current);
            setCombo(0);
            onHitSound();
            flashRef.current = { color: '#f43f5e', alpha: 0.16 };
          } else {
            const pts = item.kind === 'cake' ? 25 : 10;
            comboRef.current += 1;
            const bonus = Math.min(15, Math.floor(comboRef.current / 3) * 5);
            scoreRef.current += pts + bonus;
            setScore(scoreRef.current);
            setCombo(comboRef.current);
            onCatchSound(comboRef.current);
            flashRef.current = { color: item.kind === 'cake' ? '#f59e0b' : '#22d3ee', alpha: 0.1 };
          }
          continue;
        }

        if (item.y > h + 30) continue;

        // Draw item
        if (item.kind === 'flame') {
          ctx.beginPath();
          ctx.arc(ix, item.y, item.radius + 5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(ix, item.y - 16);
          ctx.quadraticCurveTo(ix + 13, item.y - 2, ix, item.y + 13);
          ctx.quadraticCurveTo(ix - 13, item.y - 2, ix, item.y - 16);
          ctx.fillStyle = '#22d3ee';
          ctx.fill();
        } else if (item.kind === 'cake') {
          ctx.beginPath();
          ctx.arc(ix, item.y, item.radius + 5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
          ctx.fill();

          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.roundRect(ix - 13, item.y - 6, 26, 17, 4);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(ix - 13, item.y - 6, 26, 5);
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.arc(ix, item.y - 11, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(ix, item.y, 14, 0, Math.PI * 2);
          ctx.fillStyle = '#f43f5e';
          ctx.fill();
          ctx.fillStyle = '#080d14';
          ctx.beginPath();
          ctx.roundRect(ix - 8, item.y - 2.5, 16, 5, 2.5);
          ctx.fill();
        }

        nextItems.push(item);
      }
      itemsRef.current = nextItems;

      rafRef.current = window.requestAnimationFrame(loop);
    };

    rafRef.current = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      stopLoop();
    };
  }, [finishGame, onCatchSound, onHitSound, phase, stopLoop]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    playerXRef.current = Math.max(0.08, Math.min(0.92, rel));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-cyan-300">Mini oyun · 18 saniye refleks</p>
          <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Mavi Alev Yakala
          </h3>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-xs text-slate-400">Skor</span>
            <p className="font-mono-tabular font-semibold text-slate-50">{score}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Seri</span>
            <p className="font-mono-tabular font-semibold text-cyan-300">{combo}x</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Süre</span>
            <p className="font-mono-tabular font-semibold text-amber-300">{timeLeft}sn</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Rekor</span>
            <p className="font-mono-tabular font-semibold text-slate-200">{highScore}</p>
          </div>
        </div>
      </div>

      {/* Arena */}
      <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-slate-400/15 bg-[#080d14]">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="h-full w-full touch-none select-none"
        />

        {phase === 'TITLE_MENU' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080d14]/92 px-6 text-center">
            <Flame className="mb-3 h-9 w-9 text-cyan-300" aria-hidden="true" />
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Mavi alevleri (+10) ve pasta dilimlerini (+25) yakala. Kırmızı Rahatsız Etmeyin simgelerinden kaç (-10).
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Fare, dokunmatik veya ok tuşları / A-D ile kontrol et.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cyan-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Oyunu Başlat
            </button>
          </div>
        )}

        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080d14]/94 px-6 text-center">
            <Trophy
              className={`mb-3 h-9 w-9 ${score >= 120 ? 'text-amber-300' : 'text-cyan-300'}`}
              aria-hidden="true"
            />
            <p className="text-xs text-cyan-300">
              {score >= 120 ? 'Doğum Günü MVP Unvanı Açıldı' : 'Tur Tamamlandı'}
            </p>
            <p className="font-display mt-1 text-3xl font-bold text-slate-50">
              <span className="font-mono-tabular">{score}</span> puan
            </p>
            <p className="mt-2 text-xs text-slate-400">
              En yüksek skor: <span className="font-mono-tabular text-slate-200">{highScore}</span>
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cyan-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Tekrar Oyna
            </button>
          </div>
        )}
      </div>

      {/* Clear legend with unboxed typographic separators */}
      <p className="mt-4 text-xs text-slate-400">
        Mavi Alev: +10 <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
        Pasta Dilimi: +25 <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
        Rahatsız Etmeyin: -10 <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
        Hedef: 120+ puan
      </p>
    </div>
  );
}
