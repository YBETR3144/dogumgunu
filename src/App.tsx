import { useCallback, useEffect, useRef, useState } from 'react';
import { CakeSlice, Download, PartyPopper, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { BirthdayCake } from './components/BirthdayCake';
import { ConfettiCanvas, type ConfettiHandle } from './components/ConfettiCanvas';
import { GameTributes } from './components/GameTributes';
import { MiniGame } from './components/MiniGame';
import { ProfileShowcase } from './components/ProfileShowcase';
import { SurpriseCurtain } from './components/SurpriseCurtain';
import { WishWall } from './components/WishWall';
import { LEWO_PROFILE } from './data/lewoData';
import {
  BirthdayMelodyController,
  playBlowSound,
  playCatchSound,
  playChime,
  playHitSound,
  playSurpriseFanfare,
  playVictorySound,
} from './utils/audio';
import { downloadStandaloneBirthdayHtml } from './utils/exportStandalone';

export default function App() {
  const [revealed, setRevealed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicProgress, setMusicProgress] = useState(0);
  const [screenshotOpen, setScreenshotOpen] = useState(false);
  const [confettiCount, setConfettiCount] = useState(0);

  const confettiRef = useRef<ConfettiHandle | null>(null);
  const melodyRef = useRef<BirthdayMelodyController | null>(null);

  useEffect(() => {
    melodyRef.current = new BirthdayMelodyController();
    return () => {
      melodyRef.current?.stop();
    };
  }, []);

  const triggerBurst = useCallback((x?: number, y?: number, count = 85) => {
    confettiRef.current?.burst(x, y, count);
    setConfettiCount((c) => c + 1);
  }, []);

  const triggerFireworks = useCallback(() => {
    confettiRef.current?.fireworks();
    setConfettiCount((c) => c + 1);
  }, []);

  const handleOpenSurprise = () => {
    setRevealed(true);
    playSurpriseFanfare(muted);
    window.setTimeout(() => {
      confettiRef.current?.fireworks();
    }, 120);
  };

  const handleToggleMusic = useCallback(() => {
    const controller = melodyRef.current;
    if (!controller) return;
    if (controller.isPlaying()) {
      controller.stop();
      setIsMusicPlaying(false);
      return;
    }
    if (muted) {
      setMuted(false);
    }
    controller.play(false, (playing, progress) => {
      setIsMusicPlaying(playing);
      setMusicProgress(progress);
    });
  }, [muted]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (next && melodyRef.current?.isPlaying()) {
        melodyRef.current.stop();
        setIsMusicPlaying(false);
      }
      return next;
    });
  };

  const handleCakeAllOut = useCallback(() => {
    playVictorySound(muted);
    triggerFireworks();
    if (!muted && melodyRef.current && !melodyRef.current.isPlaying()) {
      melodyRef.current.play(false, (playing, progress) => {
        setIsMusicPlaying(playing);
        setMusicProgress(progress);
      });
    }
  }, [muted, triggerFireworks]);

  const handleReplaySurprise = () => {
    melodyRef.current?.stop();
    setIsMusicPlaying(false);
    setMusicProgress(0);
    setRevealed(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen bg-[#080d14] text-slate-100">
      {/* Persistent high-FPS ambient embers & confetti layer */}
      <ConfettiCanvas ref={confettiRef} />

      {/* Opening full-screen surprise curtain */}
      {!revealed && <SurpriseCurtain onOpen={handleOpenSurprise} />}

      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-400/15 bg-[#080d14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#profil"
            className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            Lewo JR
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Sayfa bölümleri"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <a
              href="#profil"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              Profil
            </a>
            <a
              href="#pasta"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              Pasta
            </a>
            <a
              href="#oyunlar"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              Oyunlar
            </a>
            <a
              href="#mesajlar"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              Mesajlar
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <button
            type="button"
            onClick={(e) => {
              playChime(muted, 1.15);
              triggerBurst(e.clientX, e.clientY + 40, 100);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
            Konfeti Patlat
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* Hero Section: balanced 2-column split */}
        <section id="profil" className="scroll-mt-24 pt-12 pb-10 sm:pt-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            {/* Left copy column */}
            <div className="flex flex-col justify-between py-2 lg:col-span-6">
              <div>
                <p className="text-sm text-cyan-300">
                  24 Aralık 2026 <span aria-hidden="true" className="mx-2 text-slate-600">·</span> 18. Yaş Günü Özel
                </p>

                <h1 className="font-display text-balance mt-4 text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                  18 yaşına hoş geldin, Lewo JR
                </h1>

                <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
                  Bugün resmen 18! 24 Mar 2019&apos;dan beri Discord&apos;un en mavi alevli profili. Rahatsız etmek serbest — mumları üfle, mini oyunda rekor kır ve ekip notlarını oku.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#pasta"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-cyan-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0"
                  >
                    <CakeSlice className="h-4 w-4" aria-hidden="true" />
                    Pastayı Kes &amp; Üfle
                  </a>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-400/20 bg-[#0e1622] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {muted ? (
                      <>
                        <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        Sesi Aç
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                        Ses Açık
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playChime(muted, 1.1);
                      downloadStandaloneBirthdayHtml();
                    }}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-sm font-medium text-cyan-200 transition-colors hover:bg-cyan-400/20 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Tek Dosya İndir (.html)
                  </button>
                </div>
              </div>

              <p className="mt-10 text-xs text-slate-400">
                Kutlamada patlatılan konfeti dalgası:{' '}
                <span className="font-mono-tabular text-slate-200">{confettiCount}</span>
                <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
                Profil kartındaki kırmızı simgeye tıklayıp modu değiştirebilirsin.
              </p>
            </div>

            {/* Right interactive Discord-inspired profile card */}
            <div className="lg:col-span-6">
              <ProfileShowcase
                onTriggerBurst={(x, y) => triggerBurst(x, y, 65)}
                onPlayChime={(pitch) => playChime(muted, pitch)}
                isMusicPlaying={isMusicPlaying}
                onToggleMusic={handleToggleMusic}
                onOpenScreenshot={() => setScreenshotOpen(true)}
              />
            </div>
          </div>

          {/* 4-column full-width lore strip below the hero split */}
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-slate-400/15 py-7 sm:grid-cols-4">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-300">
                18 Yaş
              </p>
              <p className="mt-1 text-xs text-slate-400">Reşitlik bugün başladı</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-50">
                24 Mar 2019
              </p>
              <p className="mt-1 text-xs text-slate-400">Discord üyelik başlangıcı</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-cyan-300">
                {LEWO_PROFILE.mutualFriends}
              </p>
              <p className="mt-1 text-xs text-slate-400">Ortak arkadaş kutlamada</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-50">
                {LEWO_PROFILE.mutualServers}
              </p>
              <p className="mt-1 text-xs text-slate-400">Ortak sunucu, sayısız anı</p>
            </div>
          </div>
        </section>

        {/* Section 01: Interactive Birthday Cake */}
        <section id="pasta" className="scroll-mt-24 py-16">
          <div className="mb-8">
            <p className="text-xs text-cyan-300">01. Kutlama Anı</p>
            <h2 className="font-display text-balance mt-1.5 text-3xl font-bold tracking-tight text-slate-50">
              18. yaş pastasının mumlarını üfle, sertifikanı aç
            </h2>
          </div>

          <BirthdayCake
            onBlowSound={() => playBlowSound(muted)}
            onAllOut={handleCakeAllOut}
            onRelight={() => triggerBurst(undefined, undefined, 45)}
            onPlayChime={(pitch) => playChime(muted, pitch)}
          />
        </section>

        {/* Section 02: Game Tributes & Mini Arcade Game */}
        <section id="oyunlar" className="scroll-mt-24 border-t border-slate-400/15 py-16">
          <div className="mb-8">
            <p className="text-xs text-cyan-300">02. Son Etkinlik &amp; Mini Oyun</p>
            <h2 className="font-display text-balance mt-1.5 text-3xl font-bold tracking-tight text-slate-50">
              Oynadığın oyunlara özel notlar ve refleks testi
            </h2>
          </div>

          <GameTributes onPlayChime={(pitch) => playChime(muted, pitch)} />

          <div className="mt-10">
            <MiniGame
              onCatchSound={(combo) => playCatchSound(muted, combo)}
              onHitSound={() => playHitSound(muted)}
              onVictorySound={() => playVictorySound(muted)}
              onFireworks={triggerFireworks}
            />
          </div>
        </section>

        {/* Section 03: Wish Wall & Music Box */}
        <section id="mesajlar" className="scroll-mt-24 border-t border-slate-400/15 py-16">
          <div className="mb-8">
            <p className="text-xs text-cyan-300">03. Müzik &amp; Mesaj Duvarı</p>
            <h2 className="font-display text-balance mt-1.5 text-3xl font-bold tracking-tight text-slate-50">
              Doğum günü şarkısını çal ve notunu bırak
            </h2>
          </div>

          <WishWall
            isMusicPlaying={isMusicPlaying}
            musicProgress={musicProgress}
            onToggleMusic={handleToggleMusic}
            onNoteAdded={() => {
              playChime(muted, 1.2);
              triggerBurst(window.innerWidth * 0.65, window.innerHeight * 0.5, 55);
            }}
          />
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="mt-8 border-t border-slate-400/15 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-400">
          <p>
            <span className="font-display font-semibold text-slate-200">Lewo JR</span>
            <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
            18. yaş günün kutlu olsun, nice mutlu yaşlara.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => downloadStandaloneBirthdayHtml()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Çevrimdışı HTML indir
            </button>
            <button
              type="button"
              onClick={handleReplaySurprise}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Açılış sürprizini tekrar izle
            </button>
          </div>
        </div>
      </footer>

      {/* Original Discord Screenshot Lightbox (user-triggered only) */}
      {screenshotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Orijinal Discord profil ekran görüntüsü"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070b]/88 p-4 backdrop-blur-sm"
          onClick={() => setScreenshotOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-400/25 bg-[#0e1622] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-slate-200">
                Her şeyin başladığı o ekran görüntüsü
              </p>
              <button
                type="button"
                onClick={() => setScreenshotOpen(false)}
                aria-label="Pencereyi kapat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <img
              src={LEWO_PROFILE.originalScreenshotSrc}
              alt="Lewo JR orijinal Discord profil ekran görüntüsü"
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-xl object-contain bg-[#080d14]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
