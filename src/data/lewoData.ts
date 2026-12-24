export interface GameTribute {
  id: string;
  name: string;
  lastPlayed: string;
  noteTag?: string;
  shortLine: string;
  birthdayWish: string;
  accentHex: string;
  monogram: string;
  category: 'rekabetci' | 'ekip' | 'kesif';
}

export interface SocialLinkItem {
  id: 'spotify' | 'steam' | 'twitch' | 'youtube';
  platform: string;
  handle: string;
  loreText: string;
}

export interface StatusMode {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  reaction: string;
}

export const LEWO_PROFILE = {
  displayName: 'Lewo JR',
  username: 'lewojr',
  age: 18,
  memberSince: '24 Mar 2019',
  friendsSince: '18 Kas 2026',
  mutualFriends: 23,
  mutualServers: 9,
  brawlhallaStreak: 4,
  avatarSrc: '/assets/lewo_avatar.png',
  originalScreenshotSrc: '/assets/aistudio/image_ef1c7458.png',
};

export const STATUS_MODES: StatusMode[] = [
  {
    id: 'dnd',
    label: 'Rahatsız Etmeyin',
    shortLabel: 'Klasik Mod',
    color: '#f43f5e',
    reaction: 'Bugün rahatsız etmek serbest — 18 yaşın kutlu olsun!',
  },
  {
    id: 'party',
    label: '18. Yaş Kutlama Modu',
    shortLabel: 'Reşit Oldu',
    color: '#22d3ee',
    reaction: 'Konfetiler hazır, ekip toplandı. 18 yaşında sahne senin Lewo JR.',
  },
  {
    id: 'streak',
    label: 'Brawlhalla Serisinde',
    shortLabel: '4 Günlük Seri',
    color: '#f59e0b',
    reaction: '18. yaş gününde bile seri bozulmuyor, saygı duyulur.',
  },
  {
    id: 'cake',
    label: 'Pasta Kesiliyor',
    shortLabel: 'Dilek Zamanı',
    color: '#34d399',
    reaction: '18. yaş pastasının ilk dilimi senin. Mumları üflemeyi unutma!',
  },
];

export const CONNECTED_ACCOUNTS: SocialLinkItem[] = [
  {
    id: 'spotify',
    platform: 'Spotify',
    handle: 'Lewo JR',
    loreText: 'Doğum günü çalma listesinde bugün tek parça çalıyor: İyi ki Doğdun Lewo.',
  },
  {
    id: 'steam',
    platform: 'Steam',
    handle: 'Lewo JR',
    loreText: 'Kütüphane kabarık, yeni yaşta sıfır lag ve bol indirim dileriz.',
  },
  {
    id: 'twitch',
    platform: 'Twitch',
    handle: 'lewojr',
    loreText: 'Sohbet bugün sadece bir şey spamlamak için açık: Doğum günün kutlu olsun!',
  },
  {
    id: 'youtube',
    platform: 'YouTube',
    handle: 'Lewo JR',
    loreText: 'Yeni yaşın en iyi kliplerin derlendiği bir highlight videosu gibi olsun.',
  },
];

export const GAME_TRIBUTES: GameTribute[] = [
  {
    id: 'brawlhalla',
    name: 'Brawlhalla',
    lastPlayed: '18dk önce',
    noteTag: '4 günlük Seri',
    shortLine: 'Seriyi bozmamak için doğum gününde bile arenada.',
    birthdayWish: 'Bu yıl rakiplerin hep platformun kenarında kalsın, 4 günlük seri 365 güne uzasın.',
    accentHex: '#22d3ee',
    monogram: 'BH',
    category: 'rekabetci',
  },
  {
    id: 'codenames',
    name: 'Codenames Online',
    lastPlayed: '2sa önce',
    shortLine: 'Ekibin en cesur ipucu ustası.',
    birthdayWish: 'Yeni yaşında tüm doğru kartları tek hamlede bul, suikastçı kartına hiç dokunma.',
    accentHex: '#f59e0b',
    monogram: 'CN',
    category: 'ekip',
  },
  {
    id: 'valorant',
    name: 'VALORANT',
    lastPlayed: '1gün önce',
    shortLine: 'Keskin aim, soğukkanlı oyun tarzı.',
    birthdayWish: 'Yeni yaşın bol ace, temiz headshot ve sıfır kör eden takım flashı getirsin.',
    accentHex: '#fb7185',
    monogram: 'VL',
    category: 'rekabetci',
  },
  {
    id: 'cs2',
    name: 'Counter-Strike 2',
    lastPlayed: '1gün önce',
    noteTag: 'Popüler',
    shortLine: 'Eco round bile fark etmez, oyun okuma yüksek.',
    birthdayWish: 'Hayatta hep full buy, en kritik anlarda da efsane clutch anların olsun.',
    accentHex: '#fbbf24',
    monogram: 'CS',
    category: 'rekabetci',
  },
  {
    id: 'peak',
    name: 'PEAK',
    lastPlayed: '1gün önce',
    shortLine: 'Zirve yolculuğu hiç bitmiyor.',
    birthdayWish: 'Her yeni yaşın bir önceki zirveden daha keyifli ve daha yüksek olsun.',
    accentHex: '#38bdf8',
    monogram: 'PK',
    category: 'kesif',
  },
  {
    id: 'haste',
    name: 'Haste',
    lastPlayed: '2gün önce',
    shortLine: 'Hız kesmeyen tempo.',
    birthdayWish: 'Güzel haberler sana hep en yüksek hızda ulaşsın, ritmin hiç düşmesin.',
    accentHex: '#94a3b8',
    monogram: 'HS',
    category: 'kesif',
  },
  {
    id: 'roblox',
    name: 'Roblox',
    lastPlayed: '3gün önce',
    noteTag: 'Popüler',
    shortLine: 'Ciddi maçlar arası ekipçe kafa dağıtma durağı.',
    birthdayWish: 'En büyük maçların arasında bile gülmeye ve eğlenmeye hep yer kalsın.',
    accentHex: '#cbd5e1',
    monogram: 'RB',
    category: 'ekip',
  },
];

export const WISH_STARTERS: string[] = [
  '18 yaşına hoş geldin Lewo JR! Yeni yaşın hep win streak olsun.',
  'Reşitlik hayırlı olsun! CS2\'de full buy, hayatta full mutluluk dilerim.',
  '24 Mar 2019\'dan beri buraları renklendirdiğin için teşekkürler, iyi ki 18 oldun.',
  '18. yaş pastasının mumlarını üflemeden önce Brawlhalla serisini unutma!',
];
