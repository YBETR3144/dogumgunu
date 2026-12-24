import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GAME_TRIBUTES, type GameTribute } from '../data/lewoData';

type FilterKey = 'all' | GameTribute['category'];

interface GameTributesProps {
  onPlayChime: (pitch?: number) => void;
}

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'Tümü' },
  { key: 'rekabetci', label: 'Rekabetçi' },
  { key: 'ekip', label: 'Ekip Oyunları' },
  { key: 'kesif', label: 'Hız & Keşif' },
];

export function GameTributes({ onPlayChime }: GameTributesProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [expandedId, setExpandedId] = useState<string>('brawlhalla');

  const visibleGames =
    filter === 'all'
      ? GAME_TRIBUTES
      : GAME_TRIBUTES.filter((game) => game.category === filter);

  const toggleGame = (id: string) => {
    setExpandedId((prev) => (prev === id ? '' : id));
    onPlayChime(1.06);
  };

  return (
    <div>
      {/* Interactive filter segmented control */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-400">
          Profilindeki son <span className="font-mono-tabular text-slate-200">{GAME_TRIBUTES.length}</span> oyuna özel doğum günü notları.
        </p>

        <div
          role="tablist"
          aria-label="Oyun kategorileri"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-400/15 bg-[#0e1622] p-1"
        >
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(item.key);
                  onPlayChime(1);
                }}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric grid highlighting Brawlhalla */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleGames.map((game, idx) => {
          const isFeatured = filter === 'all' && idx === 0;
          const isExpanded = expandedId === game.id;

          return (
            <button
              key={game.id}
              type="button"
              onClick={() => toggleGame(game.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                isFeatured ? 'md:col-span-2 lg:col-span-2' : ''
              } ${
                isExpanded
                  ? 'border-cyan-400/45 bg-[#121e2e]'
                  : 'border-slate-400/15 bg-[#0e1622] hover:border-slate-400/35'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 font-mono-tabular text-xs font-semibold text-slate-950"
                    style={{ backgroundColor: game.accentHex }}
                    aria-hidden="true"
                  >
                    {game.monogram}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display truncate text-lg font-bold text-slate-50">
                      {game.name}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-400">
                      <span className="font-mono-tabular">{game.lastPlayed}</span>
                      {game.noteTag ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                          <span className="text-cyan-300">{game.noteTag}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <ChevronDown
                  className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-cyan-300' : 'group-hover:text-slate-200'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {game.shortLine}
              </p>

              {isExpanded && (
                <div className="mt-4 border-t border-slate-400/15 pt-3.5 text-sm leading-relaxed text-cyan-100">
                  {game.birthdayWish}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
