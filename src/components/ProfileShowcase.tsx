import { useState } from 'react';
import {
  CakeSlice,
  ExternalLink,
  Flame,
  Image as ImageIcon,
  MinusCircle,
  Music,
  Play,
  Square,
  Tv,
  Gamepad2,
  Video,
  Sparkles,
} from 'lucide-react';
import {
  CONNECTED_ACCOUNTS,
  LEWO_PROFILE,
  STATUS_MODES,
  type SocialLinkItem,
} from '../data/lewoData';

interface ProfileShowcaseProps {
  onTriggerBurst: (clientX?: number, clientY?: number) => void;
  onPlayChime: (pitch?: number) => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onOpenScreenshot: () => void;
}

const ACCOUNT_ICONS: Record<SocialLinkItem['id'], typeof Music> = {
  spotify: Music,
  steam: Gamepad2,
  twitch: Tv,
  youtube: Video,
};

export function ProfileShowcase({
  onTriggerBurst,
  onPlayChime,
  isMusicPlaying,
  onToggleMusic,
  onOpenScreenshot,
}: ProfileShowcaseProps) {
  const [statusIndex, setStatusIndex] = useState(0);
  const [selectedAccountId, setSelectedAccountId] = useState<SocialLinkItem['id'] | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const activeStatus = STATUS_MODES[statusIndex];
  const selectedAccount = CONNECTED_ACCOUNTS.find((a) => a.id === selectedAccountId) ?? null;

  const handleCycleStatus = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = (statusIndex + 1) % STATUS_MODES.length;
    setStatusIndex(next);
    onPlayChime(1 + next * 0.08);
    onTriggerBurst(e.clientX, e.clientY);
  };

  const handleAccountClick = (account: SocialLinkItem) => {
    onPlayChime(1.05);
    setSelectedAccountId((prev) => (prev === account.id ? null : account.id));
    if (account.id === 'spotify') {
      onToggleMusic();
    }
  };

  return (
    <div className="relative h-full overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0e1622] p-6 sm:p-7">
      {/* Subtle electric-ice flame edge decoration matching the Discord profile border */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 18"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-4 w-full opacity-90"
      >
        <path
          d="M0 18 L0 4 Q20 14 38 2 Q58 14 78 5 Q96 15 118 2 Q140 12 162 4 Q188 15 212 2 Q238 12 264 5 Q290 15 316 2 Q344 13 370 4 Q388 12 400 3 L400 18 Z"
          fill="rgba(34,211,238,0.28)"
        />
        <path
          d="M0 10 Q24 2 48 9 Q74 1 102 8 Q130 2 158 9 Q186 1 214 8 Q242 2 270 9 Q298 1 326 8 Q354 2 380 9 L400 4"
          fill="none"
          stroke="rgba(125,211,252,0.85)"
          strokeWidth="2"
        />
      </svg>

      {/* Top identity block */}
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative h-24 w-24 shrink-0">
          <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-cyan-300/75 bg-[#080d14] shadow-[0_0_28px_rgba(34,211,238,0.25)]">
            {!avatarFailed ? (
              <img
                src={LEWO_PROFILE.avatarSrc}
                alt="Lewo JR Discord profil fotoğrafı"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-900 text-cyan-300">
                <Flame className="h-8 w-8" />
              </div>
            )}
          </div>

          {/* Interactive status badge sitting right over the DND badge position */}
          <button
            type="button"
            onClick={handleCycleStatus}
            title="Durumu değiştirmek için tıkla"
            aria-label={`Durum: ${activeStatus.label}. Değiştirmek için tıkla`}
            className="absolute -bottom-0.5 -right-0.5 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[#0e1622] transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
            style={{ backgroundColor: activeStatus.color }}
          >
            {activeStatus.id === 'dnd' ? (
              <MinusCircle className="h-4 w-4 text-slate-950" strokeWidth={2.5} />
            ) : activeStatus.id === 'party' ? (
              <Sparkles className="h-4 w-4 text-slate-950" strokeWidth={2.5} />
            ) : activeStatus.id === 'streak' ? (
              <Flame className="h-4 w-4 text-slate-950" strokeWidth={2.5} />
            ) : (
              <CakeSlice className="h-4 w-4 text-slate-950" strokeWidth={2.5} />
            )}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-2xl font-bold tracking-tight text-cyan-200">
              {LEWO_PROFILE.displayName}
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {LEWO_PROFILE.username}
            </span>
          </div>

          <p className="mt-1.5 text-sm text-slate-300">
            {activeStatus.label} <span aria-hidden="true">·</span>{' '}
            <span className="text-slate-400">{activeStatus.shortLabel}</span>
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-cyan-200/85">
            {activeStatus.reaction}
          </p>
        </div>
      </div>

      {/* Hairline divider + clean unboxed metadata */}
      <div className="my-5 border-t border-slate-400/15 pt-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-xs text-slate-400">Üyelik başlangıcı</dt>
            <dd className="font-mono-tabular mt-1 font-medium text-slate-100">
              {LEWO_PROFILE.memberSince}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Arkadaşlık tarihi</dt>
            <dd className="font-mono-tabular mt-1 font-medium text-slate-100">
              {LEWO_PROFILE.friendsSince}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-slate-400">
          <span className="font-mono-tabular text-slate-200">{LEWO_PROFILE.mutualFriends}</span> ortak arkadaş
          <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
          <span className="font-mono-tabular text-slate-200">{LEWO_PROFILE.mutualServers}</span> ortak sunucu
          <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
          <span className="font-mono-tabular text-cyan-300">{LEWO_PROFILE.brawlhallaStreak}</span> günlük Brawlhalla serisi
        </p>
      </div>

      {/* Connected accounts as clean interactive rows */}
      <div className="border-t border-slate-400/15 pt-5">
        <p className="mb-3 text-xs text-slate-400">Bağlantılar — tıklayınca sürpriz not açılır</p>
        <div className="grid grid-cols-2 gap-2">
          {CONNECTED_ACCOUNTS.map((acc) => {
            const Icon = ACCOUNT_ICONS[acc.id];
            const isActive = selectedAccountId === acc.id;
            const isSpotifyPlaying = acc.id === 'spotify' && isMusicPlaying;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleAccountClick(acc)}
                className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  isActive || isSpotifyPlaying
                    ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-100'
                    : 'border-slate-400/15 bg-[#080d14]/60 text-slate-200 hover:border-slate-400/35 hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span className="truncate font-medium">{acc.platform}</span>
                </span>
                {acc.id === 'spotify' ? (
                  isMusicPlaying ? (
                    <Square className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
                  ) : (
                    <Play className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                  )
                ) : (
                  <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {selectedAccount && (
          <div className="mt-3 rounded-lg bg-[#080d14]/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
            <span className="font-semibold text-cyan-200">{selectedAccount.platform}:</span>{' '}
            {selectedAccount.loreText}
          </div>
        )}
      </div>

      {/* Action footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-400/15 pt-4">
        <button
          type="button"
          onClick={handleCycleStatus}
          className="text-xs font-medium text-cyan-300 underline-offset-4 transition-colors hover:text-cyan-200 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Durumu değiştir
        </button>
        <button
          type="button"
          onClick={onOpenScreenshot}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 underline-offset-4 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Orijinal ekran görüntüsü
        </button>
      </div>
    </div>
  );
}
