import { useState } from 'react';
import { Flame, Gift } from 'lucide-react';
import { LEWO_PROFILE } from '../data/lewoData';

interface SurpriseCurtainProps {
  onOpen: () => void;
}

export function SurpriseCurtain({ onOpen }: SurpriseCurtainProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080d14] px-6 text-center">
      {/* Subtle radial glow echoing Lewo JR's cyan flame aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.55) 0%, rgba(14,165,233,0.18) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 flex max-w-lg flex-col items-center">
        {/* Avatar framed in stylized cyan ice-flame ring */}
        <div className="relative mb-8 flex h-36 w-36 items-center justify-center animate-float-slow">
          <svg
            aria-hidden="true"
            viewBox="0 0 160 160"
            className="pointer-events-none absolute inset-[-18px] h-[172px] w-[172px] animate-flame"
          >
            <path
              d="M80 6 C88 22, 102 20, 106 34 C118 28, 128 40, 124 54 C140 54, 146 68, 138 82 C148 92, 140 112, 126 116 C126 130, 110 138, 98 134 C92 146, 70 146, 62 134 C48 138, 34 130, 34 116 C20 112, 12 92, 22 82 C14 68, 20 54, 36 54 C32 40, 42 28, 54 34 C58 20, 72 22, 80 6 Z"
              fill="none"
              stroke="rgba(34,211,238,0.72)"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M80 18 C92 26, 108 32, 118 48 C128 64, 130 88, 120 108 C110 126, 94 134, 80 134 C66 134, 50 126, 40 108 C30 88, 32 64, 42 48 C52 32, 68 26, 80 18 Z"
              fill="rgba(34,211,238,0.12)"
            />
          </svg>

          <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-cyan-300/80 bg-[#0e1622] shadow-[0_0_40px_rgba(34,211,238,0.28)]">
            {!avatarFailed ? (
              <img
                src={LEWO_PROFILE.avatarSrc}
                alt="Lewo JR avatarı"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-950 to-slate-900 text-cyan-300">
                <Flame className="h-10 w-10" />
              </div>
            )}
          </div>
        </div>

        <p className="mb-3 text-sm text-cyan-300/90">
          {LEWO_PROFILE.username} <span aria-hidden="true">·</span> 18. Yaş Günü Sürprizi
        </p>

        <h1 className="font-display text-balance text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Lewo JR bugün <span className="text-amber-300">18</span> yaşına girdi
        </h1>

        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400">
          Reşitliğe hoş geldin. Sesi açabilirsen daha keyifli olur — pasta, mini oyun ve ekip mesajları içeride seni bekliyor.
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="mt-8 inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-cyan-400 px-8 py-3 text-sm font-semibold text-slate-950 transition-all duration-200 hover:bg-cyan-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Gift className="h-4 w-4" aria-hidden="true" />
          Sürprizi Aç
        </button>
      </div>
    </div>
  );
}
