import { useEffect, useRef, useState } from 'react';
import { Award, Flame, Mic, MicOff, RotateCcw, Wind } from 'lucide-react';
import { GAME_TRIBUTES, LEWO_PROFILE } from '../data/lewoData';

interface BirthdayCakeProps {
  onBlowSound: () => void;
  onAllOut: () => void;
  onRelight: () => void;
  onPlayChime: (pitch?: number) => void;
}

const CANDLE_COLORS = [
  '#22d3ee',
  '#38bdf8',
  '#7dd3fc',
  '#f59e0b',
  '#22d3ee',
  '#38bdf8',
  '#7dd3fc',
];

export function BirthdayCake({
  onBlowSound,
  onAllOut,
  onRelight,
  onPlayChime,
}: BirthdayCakeProps) {
  const [lit, setLit] = useState<boolean[]>(() => GAME_TRIBUTES.map(() => true));
  const [smokeTick, setSmokeTick] = useState<number[]>(() => GAME_TRIBUTES.map(() => 0));
  const [wishText, setWishText] = useState('');
  const [micActive, setMicActive] = useState(false);
  const [micStatus, setMicStatus] = useState<string | null>(null);
  const [lastBlownName, setLastBlownName] = useState<string | null>(null);
  const celebratedRef = useRef(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const lastBlowTimeRef = useRef(0);
  const litRef = useRef(lit);
  litRef.current = lit;

  const remaining = lit.filter(Boolean).length;
  const allOut = remaining === 0;

  const stopMic = () => {
    if (micRafRef.current !== null) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  useEffect(() => {
    if (allOut && !celebratedRef.current) {
      celebratedRef.current = true;
      stopMic();
      onAllOut();
    }
  }, [allOut, onAllOut]);

  const blowCandle = (index: number) => {
    if (!litRef.current[index]) return;
    setLit((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      return next;
    });
    setSmokeTick((prev) => {
      const next = [...prev];
      next[index] += 1;
      return next;
    });
    setLastBlownName(GAME_TRIBUTES[index].name);
    onBlowSound();
  };

  const blowNextLit = () => {
    const idx = litRef.current.findIndex(Boolean);
    if (idx >= 0) blowCandle(idx);
  };

  const blowAll = () => {
    if (remaining === 0) return;
    setLit(GAME_TRIBUTES.map(() => false));
    setSmokeTick((prev) => prev.map((v) => v + 1));
    setLastBlownName('Tüm mumlar');
    onBlowSound();
  };

  const handleRelight = () => {
    celebratedRef.current = false;
    setLit(GAME_TRIBUTES.map(() => true));
    setLastBlownName(null);
    setMicStatus(null);
    onPlayChime(1.1);
    onRelight();
  };

  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      setMicStatus('Mikrofon kapatıldı.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicStatus('Tarayıcında mikrofon desteği bulunamadı — mumlara tıklayarak üfleyebilirsin.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = ctx;
      setMicActive(true);
      setMicStatus('Mikrofon açık — ekrana doğru kuvvetli üfle!');

      const data = new Uint8Array(analyser.frequencyBinCount);
      const listen = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;

        const now = Date.now();
        if (avg > 44 && now - lastBlowTimeRef.current > 360) {
          lastBlowTimeRef.current = now;
          blowNextLit();
        }
        micRafRef.current = window.requestAnimationFrame(listen);
      };
      micRafRef.current = window.requestAnimationFrame(listen);
    } catch {
      setMicStatus('Mikrofon izni verilmedi — mumlara tek tek tıklayabilir ya da Hepsini Üfle diyebilirsin.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Interactive cake stage */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6 sm:p-8 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-cyan-300">İnteraktif pasta · 7 oyun mumu</p>
            <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-50">
              {allOut ? 'Dileğin gökyüzüne ulaştı' : 'Bir dilek tut ve mumları üfle'}
            </h3>
          </div>
          <span className="font-mono-tabular text-sm text-slate-300">
            {remaining} / {GAME_TRIBUTES.length} yanıyor
          </span>
        </div>

        {/* SVG Birthday Cake with 18 topper + 7 clickable candles */}
        <div className="relative mx-auto my-8 flex w-full max-w-[480px] flex-col items-center">
          {/* Glowing 18 Milestone Topper */}
          <div className="mb-1 flex items-center justify-center gap-1 select-none" aria-hidden="true">
            <span className="font-display text-4xl font-bold leading-none text-amber-300 drop-shadow-[0_0_18px_rgba(245,158,11,0.55)]">
              18
            </span>
          </div>

          {/* Candles row positioned directly above the top tier */}
          <div className="relative z-10 flex w-[84%] items-end justify-between px-2">
            {GAME_TRIBUTES.map((game, i) => {
              const isLit = lit[i];
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => blowCandle(i)}
                  disabled={!isLit}
                  title={isLit ? `${game.name} mumunu üfle` : `${game.name} söndü`}
                  aria-label={isLit ? `${game.name} mumunu üfle` : `${game.name} mumu sönük`}
                  className="group relative flex min-w-[40px] flex-col items-center pt-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-default cursor-pointer"
                >
                  {/* Smoke puff when blown out */}
                  {!isLit && smokeTick[i] > 0 && (
                    <span
                      key={smokeTick[i]}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 h-4 w-4 rounded-full bg-slate-300/45 blur-[2px] animate-smoke"
                    />
                  )}

                  {/* Glowing Flame */}
                  <div className="relative flex h-9 items-end justify-center">
                    {isLit ? (
                      <div className="relative flex items-end justify-center animate-candle">
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 h-9 w-7 rounded-full opacity-40 blur-md"
                          style={{ backgroundColor: '#f59e0b' }}
                        />
                        <span
                          aria-hidden="true"
                          className="relative block h-7 w-4 rounded-t-full rounded-b-[45%] bg-gradient-to-t from-amber-500 via-amber-300 to-yellow-100 shadow-[0_0_16px_rgba(245,158,11,0.75)] transition-transform duration-150 group-hover:scale-110"
                        />
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="block h-2.5 w-0.5 rounded-full bg-slate-500"
                      />
                    )}
                  </div>

                  {/* Candle wick & body */}
                  <span className="block h-2 w-0.5 bg-slate-400" />
                  <span
                    className="block h-14 w-3.5 rounded-t-sm border border-white/20 shadow-inner"
                    style={{
                      background: `linear-gradient(180deg, ${CANDLE_COLORS[i]} 0%, #0f172a 100%)`,
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Cake SVG tiers */}
          <svg
            viewBox="0 0 420 190"
            className="w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
            role="img"
            aria-label="Lewo JR için iki katlı buz mavisi doğum günü pastası"
          >
            {/* Top icing cap */}
            <rect x="46" y="0" width="328" height="72" rx="14" fill="#132235" stroke="rgba(125,211,252,0.32)" strokeWidth="1.5" />
            <path
              d="M46 18 Q74 44 102 22 Q130 46 158 20 Q186 48 210 22 Q234 48 262 20 Q290 46 318 22 Q346 44 374 18 L374 10 Q374 0 360 0 L60 0 Q46 0 46 10 Z"
              fill="#22d3ee"
              opacity="0.88"
            />
            <text
              x="210"
              y="55"
              textAnchor="middle"
              fill="#e0f2fe"
              fontSize="16"
              fontWeight="700"
              fontFamily="Bricolage Grotesque, sans-serif"
              letterSpacing="1"
            >
              İYİ Kİ DOĞDUN 18&apos;LİK LEWO
            </text>

            {/* Bottom wider tier */}
            <rect x="20" y="72" width="380" height="84" rx="16" fill="#0f1c2e" stroke="rgba(148,163,184,0.22)" strokeWidth="1.5" />
            <path
              d="M20 92 Q52 114 84 94 Q116 116 148 92 Q180 116 210 94 Q240 116 272 92 Q304 116 336 94 Q368 114 400 92 L400 84 Q400 72 384 72 L36 72 Q20 72 20 84 Z"
              fill="#38bdf8"
              opacity="0.3"
            />
            {/* Decorative golden & ice sprinkles */}
            <circle cx="80" cy="128" r="3" fill="#f59e0b" />
            <circle cx="132" cy="136" r="2.8" fill="#7dd3fc" />
            <circle cx="182" cy="124" r="3" fill="#f8fafc" opacity="0.7" />
            <circle cx="238" cy="135" r="3" fill="#f59e0b" />
            <circle cx="290" cy="126" r="2.8" fill="#22d3ee" />
            <circle cx="342" cy="133" r="3" fill="#f8fafc" opacity="0.7" />

            {/* Cake plate */}
            <ellipse cx="210" cy="166" rx="204" ry="15" fill="#1e293b" stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
          </svg>

          <p className="mt-3 text-center text-xs text-slate-400">
            {lastBlownName
              ? allOut
                ? '7 oyunun tüm mumları söndü — pasta resmen kesildi.'
                : `Sönen mum: ${lastBlownName} · Kalan: ${remaining}`
              : 'İstersen mumların üzerine tek tek tıkla, istersen mikrofonla üfle.'}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-400/15 pt-5">
          {!allOut ? (
            <>
              <button
                type="button"
                onClick={blowAll}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wind className="h-4 w-4" aria-hidden="true" />
                Hepsini Üfle
              </button>
              <button
                type="button"
                onClick={toggleMic}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  micActive
                    ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                    : 'border-slate-400/25 bg-[#080d14] text-slate-200 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                {micActive ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    Mikrofonu Kapat
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    Mikrofonla Üfle
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleRelight}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-5 py-2 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-400/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Mumları Tekrar Yak
            </button>
          )}
        </div>

        {micStatus && (
          <p className="mt-3 text-center text-xs text-slate-400">{micStatus}</p>
        )}
      </div>

      {/* Right: Secret Wish Input & Unlocked Birthday Certificate */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6 sm:p-8 lg:col-span-5">
        <div>
          <p className="text-xs text-slate-400">Dilek kutusu · {allOut ? 'Kilidi açıldı' : 'Mumlar sönünce açılır'}</p>
          <h4 className="font-display mt-1 text-xl font-bold text-slate-50">
            {allOut ? 'Resmi 18. Yaş Sertifikası' : 'Gizli 18. yaş dileğini yaz'}
          </h4>

          {!allOut ? (
            <div className="mt-5">
              <label htmlFor="lewo-wish" className="block text-xs text-slate-400">
                Mumları üflemeden önce yeni yaştan bir dilek tut (sadece bu ekranda görünür)
              </label>
              <textarea
                id="lewo-wish"
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                rows={4}
                maxLength={220}
                placeholder="Örn: Bu yıl hep win streak, sıfır lag ve bol kahkaha..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-400/20 bg-[#080d14] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
              <p className="mt-2 text-xs text-slate-500">
                İpucu: 7 mumdan her biri son oynadığın 7 oyunu temsil ediyor. Hepsi sönünce özel kartın açılacak.
              </p>

              <div className="mt-6 space-y-2 border-t border-slate-400/15 pt-5">
                {GAME_TRIBUTES.map((game, i) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className={lit[i] ? 'text-slate-200' : 'text-slate-500 line-through'}>
                      {game.name}
                    </span>
                    <span className={lit[i] ? 'text-amber-300' : 'text-cyan-300'}>
                      {lit[i] ? 'Yanıyor' : 'Üflendi'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-cyan-400/35 bg-[#080d14] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-cyan-300">Onaylı kutlama belgesi</p>
                  <p className="font-display text-lg font-bold text-slate-50">
                    {LEWO_PROFILE.displayName}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {wishText.trim()
                  ? `“${wishText.trim()}” — bu dilek 23 ortak arkadaşın ve 9 ortak sunucunun iyi enerjisiyle mühürlendi.`
                  : 'Yeni yaşın bol galibiyet, yüksek FPS, düşük ping ve en güzel arkadaş anılarıyla geçsin. İyi ki doğdun!'}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-400/15 pt-4 text-xs">
                <div>
                  <span className="text-slate-500">Unvan</span>
                  <p className="mt-0.5 font-medium text-cyan-200">18 Yaş Efsanesi</p>
                </div>
                <div>
                  <span className="text-slate-500">Tarih</span>
                  <p className="font-mono-tabular mt-0.5 font-medium text-slate-200">24 Ara 2026</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 border-t border-slate-400/15 pt-4 text-xs text-slate-400">
          <Flame className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
          <span>{allOut ? 'Tekrar oynamak için mumları yeniden yakabilirsin.' : 'Sönmemiş mumlar seni bekliyor.'}</span>
        </div>
      </div>
    </div>
  );
}
