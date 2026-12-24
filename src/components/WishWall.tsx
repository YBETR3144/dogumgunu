import { useEffect, useState } from 'react';
import { Check, Copy, Music, Play, Send, Square, Trash2 } from 'lucide-react';
import { WISH_STARTERS } from '../data/lewoData';

interface BirthdayNote {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

interface WishWallProps {
  isMusicPlaying: boolean;
  musicProgress: number;
  onToggleMusic: () => void;
  onNoteAdded: () => void;
}

const NOTES_STORAGE_KEY = 'lewo_jr_bday_notes_v1';

export function WishWall({
  isMusicPlaying,
  musicProgress,
  onToggleMusic,
  onNoteAdded,
}: WishWallProps) {
  const [notes, setNotes] = useState<BirthdayNote[]>(() => {
    try {
      const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage failures
    }
    return [];
  });

  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage failures
    }
  }, [notes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    const trimmedAuthor = author.trim() || 'Anonim Arkadaş';

    if (trimmedMessage.length < 3) {
      setError('Lütfen en az 3 karakterlik bir doğum günü notu yaz.');
      return;
    }

    const now = new Date();
    const formatted = now.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNote: BirthdayNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: trimmedAuthor,
      message: trimmedMessage,
      createdAt: formatted,
    };

    setNotes((prev) => [newNote, ...prev]);
    setMessage('');
    setError(null);
    onNoteAdded();
  };

  const handleDelete = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleCopyAll = async () => {
    if (notes.length === 0) return;
    const text = notes
      .map((n) => `${n.author}: ${n.message}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Note composer + Spotify-inspired music box */}
      <div className="space-y-6 lg:col-span-5">
        {/* Playable Happy Birthday Music Box */}
        <div className="rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                <Music className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Spotify · 18. Yaş Özel</p>
                <p className="truncate font-display text-base font-bold text-slate-50">
                  İyi ki Doğdun Lewo JR
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicPlaying ? 'Müziği durdur' : 'Müziği çal'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              {isMusicPlaying ? (
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Progress & minimal equalizer */}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-4 items-end gap-1" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`block w-1 rounded-full bg-cyan-300 ${
                    isMusicPlaying ? 'animate-eq' : 'h-1.5 opacity-40'
                  }`}
                  style={{
                    height: isMusicPlaying ? '100%' : undefined,
                    animationDelay: `${i * 0.16}s`,
                  }}
                />
              ))}
            </div>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                style={{ width: `${musicProgress}%` }}
              />
            </div>
            <span className="font-mono-tabular text-xs text-slate-400">
              {isMusicPlaying ? `${musicProgress}%` : 'Hazır'}
            </span>
          </div>
        </div>

        {/* Note Composer (inspired by Discord's "Not eklemek için tıkla") */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6"
          noValidate
        >
          <p className="text-xs text-cyan-300">Not defteri</p>
          <h3 className="font-display mt-1 text-xl font-bold text-slate-50">
            Lewo JR&apos;a bir not bırak
          </h3>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="note-author" className="block text-xs text-slate-400">
                İsmin veya takma adın
              </label>
              <input
                id="note-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={40}
                placeholder="Örn: Yasin"
                className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="note-message" className="block text-xs text-slate-400">
                Mesajın
              </label>
              <textarea
                id="note-message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                rows={3}
                maxLength={260}
                placeholder="18 yaşına hoş geldin! Mesajını buraya yaz..."
                className="mt-1.5 w-full resize-none rounded-lg border border-slate-400/20 bg-[#080d14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
              {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
            </div>

            {/* Quick starters */}
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500">Hızlı başlangıç mesajları:</p>
              <div className="flex flex-col gap-1.5">
                {WISH_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => {
                      setMessage(starter);
                      setError(null);
                    }}
                    className="rounded-lg border border-slate-400/10 bg-[#080d14]/70 px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-cyan-400/35 hover:text-cyan-100 cursor-pointer"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Duvara Ekle
            </button>
          </div>
        </form>
      </div>

      {/* Right: Saved notes wall */}
      <div className="rounded-2xl border border-slate-400/15 bg-[#0e1622] p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/15 pb-4">
          <div>
            <p className="text-xs text-slate-400">Kaydedilen kutlama mesajları</p>
            <h4 className="font-display mt-0.5 text-xl font-bold text-slate-50">
              Mesaj Duvarı <span className="font-mono-tabular text-base font-medium text-slate-400">({notes.length})</span>
            </h4>
          </div>

          {notes.length > 0 && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#080d14] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Hepsini Kopyala
                </>
              )}
            </button>
          )}
        </div>

        {notes.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-12 text-center">
            <p className="font-display text-lg font-semibold text-slate-200">
              İlk doğum günü notu seni bekliyor
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Soldaki formdan kendi mesajını ekle veya hızlı mesajlardan birini seçip duvara as. Eklediğin notlar bu tarayıcıda saklanır.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-400/15">
            {notes.map((note) => (
              <li key={note.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">
                    <span className="font-semibold text-cyan-200">{note.author}</span>
                    <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
                    <span className="font-mono-tabular">{note.createdAt}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200 break-words">
                    {note.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  aria-label={`${note.author} notunu sil`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
