import { GAME_TRIBUTES, LEWO_PROFILE } from '../data/lewoData';

async function fetchAsDataUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export async function downloadStandaloneBirthdayHtml(): Promise<void> {
  const avatarDataUrl = await fetchAsDataUrl(LEWO_PROFILE.avatarSrc);

  const safeGamesJson = JSON.stringify(
    GAME_TRIBUTES.map((g) => ({
      name: g.name,
      lastPlayed: g.lastPlayed,
      noteTag: g.noteTag || '',
      shortLine: g.shortLine,
      birthdayWish: g.birthdayWish,
      accentHex: g.accentHex,
      monogram: g.monogram,
    })),
  ).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Lewo JR — 18. Yaş Günün Kutlu Olsun</title>
<style>
  :root {
    --bg: #080d14;
    --surface: #0e1622;
    --surface2: #121e2e;
    --border: rgba(148,163,184,0.18);
    --text: #f1f5f9;
    --muted: #94a3b8;
    --cyan: #22d3ee;
    --gold: #f59e0b;
    --rose: #f43f5e;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.55;
  }
  canvas#fx {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 40;
  }
  #curtain {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: radial-gradient(circle at 50% 42%, rgba(34,211,238,0.14), #080d14 58%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    text-align: center;
  }
  #curtain.hide { display: none; }
  .avatar-wrap {
    width: 128px;
    height: 128px;
    border-radius: 999px;
    overflow: hidden;
    border: 3px solid rgba(103,232,249,0.85);
    box-shadow: 0 0 38px rgba(34,211,238,0.32);
    background: #0e1622;
    margin-bottom: 24px;
  }
  .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .avatar-fallback {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    font-size: 40px; font-weight: 800; color: var(--cyan);
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 0;
    border-radius: 10px;
    padding: 12px 24px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: transform .15s, background .15s;
  }
  .btn:active { transform: scale(.97); }
  .btn-primary { background: var(--cyan); color: #06131c; }
  .btn-primary:hover { background: #67e8f9; }
  .btn-ghost { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: rgba(34,211,238,0.45); }
  header {
    position: sticky; top: 0; z-index: 30;
    background: rgba(8,13,20,0.92);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--border);
  }
  .nav-inner {
    max-width: 1080px; margin: 0 auto; padding: 14px 20px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .brand { font-weight: 800; font-size: 18px; color: #f8fafc; text-decoration: none; white-space: nowrap; }
  nav { display: flex; gap: 20px; }
  nav a { color: var(--muted); text-decoration: none; font-size: 14px; white-space: nowrap; }
  nav a:hover { color: #fff; }
  main { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
  section { padding: 56px 0; border-bottom: 1px solid var(--border); }
  h1 { font-size: clamp(2rem, 5vw, 3.4rem); line-height: 1.08; margin: 10px 0 16px; letter-spacing: -0.02em; }
  h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin: 6px 0 10px; letter-spacing: -0.015em; }
  .kicker { font-size: 13px; color: var(--cyan); margin: 0; }
  .muted { color: var(--muted); }
  .gold { color: #fcd34d; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: stretch; }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 24px;
  }
  .profile-card { border-color: rgba(34,211,238,0.3); }
  .profile-top { display: flex; gap: 18px; align-items: center; }
  .profile-avatar { width: 84px; height: 84px; position: relative; flex-shrink: 0; }
  .profile-avatar .circle {
    width: 84px; height: 84px; border-radius: 999px; overflow: hidden;
    border: 2px solid rgba(103,232,249,0.8); background: #080d14;
  }
  .profile-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
  #statusBtn {
    position: absolute; right: -2px; bottom: -2px;
    width: 30px; height: 30px; border-radius: 999px;
    border: 3px solid var(--surface); background: var(--rose);
    color: #080d14; font-weight: 900; font-size: 13px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
  }
  .stats {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
    margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border);
  }
  .stat-val { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 0; }
  .stat-lbl { font-size: 12px; color: var(--muted); margin: 4px 0 0; }
  .cake-stage { text-align: center; padding: 12px 0; }
  .age18 { font-size: 46px; font-weight: 900; color: #fcd34d; text-shadow: 0 0 24px rgba(245,158,11,0.55); margin-bottom: 4px; }
  .candles {
    display: flex; justify-content: space-between; align-items: flex-end;
    max-width: 360px; margin: 0 auto; padding: 0 18px;
  }
  .candle-btn {
    background: none; border: 0; padding: 8px 6px 0; cursor: pointer;
    display: flex; flex-direction: column; align-items: center;
  }
  .flame {
    width: 14px; height: 24px; border-radius: 50% 50% 45% 45%;
    background: linear-gradient(to top, #f59e0b, #fde047, #fef9c3);
    box-shadow: 0 0 14px rgba(245,158,11,0.8);
    animation: flicker 1s ease-in-out infinite alternate;
  }
  .candle-btn.out .flame { visibility: hidden; }
  .wick { width: 2px; height: 7px; background: #94a3b8; }
  .wax { width: 12px; height: 42px; border-radius: 3px 3px 0 0; background: linear-gradient(to bottom, #22d3ee, #0f172a); border: 1px solid rgba(255,255,255,0.2); }
  @keyframes flicker { from { transform: scale(1) rotate(-2deg); } to { transform: scale(1.1) rotate(2deg); } }
  .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; margin-top: 20px; }
  .game-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
    padding: 18px; text-align: left; color: var(--text); cursor: pointer;
  }
  .game-card:hover { border-color: rgba(34,211,238,0.45); }
  .game-head { display: flex; align-items: center; gap: 12px; }
  .mono-box {
    width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 12px; color: #06131c;
  }
  .game-wish { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); font-size: 13px; color: #cffafe; }
  canvas#gameCanvas {
    width: 100%; height: 280px; display: block;
    background: #080d14; border: 1px solid var(--border); border-radius: 12px;
    touch-action: none;
  }
  .row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  input, textarea {
    width: 100%; background: #080d14; color: var(--text);
    border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px;
    font-family: inherit; font-size: 14px;
  }
  .note-item { padding: 14px 0; border-bottom: 1px solid var(--border); }
  footer { padding: 36px 20px; text-align: center; font-size: 13px; color: var(--muted); }
  @media (max-width: 768px) {
    .grid-2 { grid-template-columns: 1fr; }
    .stats { grid-template-columns: repeat(2, 1fr); }
    nav { display: none; }
  }
</style>
</head>
<body>
<canvas id="fx"></canvas>

<div id="curtain">
  <div class="avatar-wrap">
    ${avatarDataUrl ? `<img src="${avatarDataUrl}" alt="Lewo JR avatarı" />` : `<div class="avatar-fallback">18</div>`}
  </div>
  <p class="kicker">lewojr · 18. Yaş Günü Sürprizi</p>
  <h1>Lewo JR bugün <span class="gold">18</span> yaşına girdi</h1>
  <p class="muted" style="max-width:440px;margin:0 auto 28px;">Reşitliğe hoş geldin! Bu tek dosya çevrimdışı çalışır. Sesi aç ve sürprize geç.</p>
  <button class="btn btn-primary" id="openBtn" type="button">Sürprizi Aç</button>
</div>

<header>
  <div class="nav-inner">
    <a class="brand" href="#profil">Lewo JR · 18</a>
    <nav>
      <a href="#profil">Profil</a>
      <a href="#pasta">Pasta</a>
      <a href="#oyunlar">Oyunlar</a>
      <a href="#mesajlar">Mesajlar</a>
    </nav>
    <button class="btn btn-primary" id="confettiBtn" type="button" style="padding:9px 16px;font-size:12px;">Konfeti Patlat</button>
  </div>
</header>

<main>
  <section id="profil">
    <div class="grid-2">
      <div>
        <p class="kicker">24 Aralık 2026 · 18. Yaş Günü Özel</p>
        <h1>İyi ki doğdun, Lewo JR</h1>
        <p class="muted" style="max-width:480px;">18 yaşına hoş geldin! 24 Mar 2019'dan beri Discord'un en mavi alevli profili. Bugün rahatsız etmek serbest — mumları üfle, mini oyunda rekor kır ve iyi ki doğdun şarkısını çal.</p>
        <div class="row" style="margin-top:24px;">
          <a href="#pasta" class="btn btn-primary" style="text-decoration:none;">18. Yaş Pastasını Üfle</a>
          <button type="button" class="btn btn-ghost" id="musicBtn">Doğum Günü Şarkısını Çal</button>
        </div>
      </div>

      <div class="card profile-card">
        <div class="profile-top">
          <div class="profile-avatar">
            <div class="circle">
              ${avatarDataUrl ? `<img src="${avatarDataUrl}" alt="Lewo JR" />` : `<div class="avatar-fallback" style="font-size:24px;">LJ</div>`}
            </div>
            <button id="statusBtn" type="button" title="Durumu değiştir">−</button>
          </div>
          <div>
            <div style="font-size:22px;font-weight:800;color:#a5f3fc;">Lewo JR</div>
            <div class="muted" style="font-size:13px;" id="statusLabel">Rahatsız Etmeyin · Klasik Mod</div>
            <div style="font-size:12px;color:#7dd3fc;margin-top:4px;" id="statusMsg">Bugün rahatsız etmek serbest — 18 yaşın kutlu olsun!</div>
          </div>
        </div>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);font-size:13px;color:var(--muted);">
          Üyelik: <strong style="color:#f1f5f9;">24 Mar 2019</strong> &nbsp;·&nbsp;
          Arkadaşlık: <strong style="color:#f1f5f9;">18 Kas 2026</strong><br/>
          23 ortak arkadaş &nbsp;·&nbsp; 9 ortak sunucu &nbsp;·&nbsp; <span style="color:var(--cyan);">4 günlük Brawlhalla serisi</span>
        </div>
      </div>
    </div>

    <div class="stats">
      <div><p class="stat-val gold">18 Yaş</p><p class="stat-lbl">Reşitlik başladı</p></div>
      <div><p class="stat-val">24 Mar 2019</p><p class="stat-lbl">Discord üyeliği</p></div>
      <div><p class="stat-val" style="color:var(--cyan);">23</p><p class="stat-lbl">Ortak arkadaş</p></div>
      <div><p class="stat-val">9</p><p class="stat-lbl">Ortak sunucu</p></div>
    </div>
  </section>

  <section id="pasta">
    <p class="kicker">01. Kutlama Anı</p>
    <h2>18. yaş pastasının mumlarını üfle</h2>
    <div class="card cake-stage" style="margin-top:20px;">
      <div class="age18">18</div>
      <div class="candles" id="candlesRow"></div>
      <svg viewBox="0 0 420 155" style="max-width:440px;width:100%;display:block;margin:0 auto;">
        <rect x="46" y="0" width="328" height="62" rx="14" fill="#132235" stroke="rgba(125,211,252,0.35)" />
        <path d="M46 18 Q74 40 102 20 Q130 42 158 18 Q186 44 210 20 Q234 44 262 18 Q290 42 318 20 Q346 40 374 18 L374 10 Q374 0 360 0 L60 0 Q46 0 46 10 Z" fill="#22d3ee" opacity="0.9" />
        <text x="210" y="48" text-anchor="middle" fill="#e0f2fe" font-size="15" font-weight="800">İYİ Kİ DOĞDUN 18'LİK LEWO</text>
        <rect x="20" y="62" width="380" height="72" rx="16" fill="#0f1c2e" stroke="rgba(148,163,184,0.25)" />
        <ellipse cx="210" cy="142" rx="200" ry="11" fill="#1e293b" />
      </svg>
      <p id="cakeStatus" class="muted" style="font-size:13px;margin:14px 0;">Mumlara tek tek tıkla ya da Hepsini Üfle butonuna bas.</p>
      <div class="row" style="justify-content:center;">
        <button type="button" class="btn btn-primary" id="blowAllBtn">Hepsini Üfle</button>
        <button type="button" class="btn btn-ghost" id="relightBtn">Tekrar Yak</button>
      </div>
    </div>
  </section>

  <section id="oyunlar">
    <p class="kicker">02. Son Etkinlik &amp; Mini Oyun</p>
    <h2>7 oyunluk notlar ve Mavi Alev Yakala</h2>
    <div class="games-grid" id="gamesGrid"></div>

    <div class="card" style="margin-top:24px;">
      <div class="row" style="justify-content:space-between;margin-bottom:14px;">
        <div>
          <p class="kicker">18 saniye refleks oyunu</p>
          <strong style="font-size:18px;">Mavi Alev Yakala</strong>
        </div>
        <div class="row" style="font-size:14px;">
          <span>Skor: <strong id="gScore">0</strong></span>
          <span>Süre: <strong id="gTime" class="gold">18sn</strong></span>
          <button type="button" class="btn btn-primary" id="startGameBtn" style="padding:8px 16px;font-size:13px;">Başlat</button>
        </div>
      </div>
      <canvas id="gameCanvas" width="760" height="280"></canvas>
      <p class="muted" style="font-size:12px;margin:10px 0 0;">Mavi Alev (+10) ve Pasta (+25) yakala, kırmızı Rahatsız Etmeyin simgesinden kaç (-10). Fare, dokunma veya ok tuşları ile oyna.</p>
    </div>
  </section>

  <section id="mesajlar" style="border-bottom:0;">
    <p class="kicker">03. Mesaj Duvarı</p>
    <h2>Lewo JR'a 18. yaş notu bırak</h2>
    <div class="grid-2" style="margin-top:18px;align-items:start;">
      <div class="card">
        <label class="muted" style="font-size:12px;">İsmin</label>
        <input id="noteAuthor" type="text" placeholder="Örn: Yasin" style="margin:6px 0 12px;" />
        <label class="muted" style="font-size:12px;">Mesajın</label>
        <textarea id="noteText" rows="3" placeholder="18 yaşına hoş geldin..." style="margin:6px 0 12px;resize:none;"></textarea>
        <button type="button" class="btn btn-primary" id="addNoteBtn" style="width:100%;">Duvara Ekle</button>
      </div>
      <div class="card">
        <div style="font-weight:700;margin-bottom:10px;">Kaydedilen Notlar</div>
        <div id="notesList"><p class="muted" style="font-size:13px;">İlk 18. yaş notunu sol taraftan ekle.</p></div>
      </div>
    </div>
  </section>
</main>

<footer>
  Lewo JR · 18. Yaş Günün Kutlu Olsun — <button type="button" id="replayBtn" style="background:none;border:0;color:var(--cyan);cursor:pointer;font-weight:700;text-decoration:underline;">Sürprizi Tekrar İzle</button>
</footer>

<script>
(function(){
  const GAMES = ${safeGamesJson};
  const STATUSES = [
    ['Rahatsız Etmeyin · Klasik Mod', 'Bugün rahatsız etmek serbest — 18 yaşın kutlu olsun!', '#f43f5e', '−'],
    ['18. Yaş Kutlama Modu', 'Konfetiler hazır, ekip toplandı. 18 yaşında sahne senin.', '#22d3ee', '★'],
    ['Brawlhalla Serisinde', '18. yaş gününde bile 4 günlük seri bozulmuyor!', '#f59e0b', '🔥'],
    ['Pasta Kesiliyor', 'İlk dilim en büyük olanı. Mumları üflemeyi unutma!', '#34d399', '✓']
  ];

  let audioCtx = null;
  function getAudio(){
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    if(!audioCtx) audioCtx = new AC();
    if(audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
    return audioCtx;
  }
  function tone(freq, delay, dur, gainPeak, type){
    const ctx = getAudio();
    if(!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainPeak || 0.08, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function playMelody(){
    const notes = [[392,.75],[392,.25],[440,1],[392,1],[523.25,1],[493.88,2],[392,.75],[392,.25],[440,1],[392,1],[587.33,1],[523.25,2],[392,.75],[392,.25],[783.99,1],[659.25,1],[523.25,1],[493.88,1],[440,2],[698.46,.75],[698.46,.25],[659.25,1],[523.25,1],[587.33,1],[523.25,2.2]];
    let d = 0;
    notes.forEach(([f,b])=>{ tone(f, d, b*0.36, 0.08, 'sine'); d += b*0.4; });
  }

  // Confetti canvas
  const fx = document.getElementById('fx');
  const fctx = fx.getContext('2d');
  const parts = [];
  const colors = ['#22d3ee','#38bdf8','#f8fafc','#f59e0b','#fde047'];
  function resizeFx(){ fx.width = window.innerWidth; fx.height = window.innerHeight; }
  resizeFx(); window.addEventListener('resize', resizeFx);
  function burst(x,y,n){
    const cx = x ?? window.innerWidth/2;
    const cy = y ?? window.innerHeight*0.38;
    for(let i=0;i<(n||80);i++){
      const a = Math.random()*Math.PI*2;
      const s = 3 + Math.random()*9;
      parts.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:4+Math.random()*6,c:colors[i%colors.length],a:1,rot:Math.random()*6});
    }
  }
  function fireworks(){
    [[.25,.35],[.5,.26],[.75,.35]].forEach(([rx,ry],i)=>{
      setTimeout(()=>burst(window.innerWidth*rx, window.innerHeight*ry, 75), i*180);
    });
  }
  function tickFx(){
    fctx.clearRect(0,0,fx.width,fx.height);
    for(let i=parts.length-1;i>=0;i--){
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy += .18; p.a -= .009; p.rot += .14;
      if(p.a<=0 || p.y>fx.height+30){ parts.splice(i,1); continue; }
      fctx.save(); fctx.globalAlpha = p.a; fctx.translate(p.x,p.y); fctx.rotate(p.rot);
      fctx.fillStyle = p.c; fctx.fillRect(-p.r/2,-p.r/3,p.r,p.r*.6); fctx.restore();
    }
    requestAnimationFrame(tickFx);
  }
  tickFx();

  document.getElementById('openBtn').onclick = () => {
    document.getElementById('curtain').classList.add('hide');
    [261.63,329.63,392,523.25,659.25].forEach((f,i)=>tone(f, i*0.06, 0.5, 0.08));
    fireworks();
  };
  document.getElementById('replayBtn').onclick = () => {
    document.getElementById('curtain').classList.remove('hide');
    window.scrollTo({top:0});
  };
  document.getElementById('confettiBtn').onclick = (e) => {
    tone(587.33, 0, 0.2, 0.07);
    burst(e.clientX, e.clientY + 30, 95);
  };
  document.getElementById('musicBtn').onclick = () => playMelody();

  // Status switcher
  let sIdx = 0;
  document.getElementById('statusBtn').onclick = (e) => {
    sIdx = (sIdx + 1) % STATUSES.length;
    const [lbl,msg,col,sym] = STATUSES[sIdx];
    document.getElementById('statusLabel').textContent = lbl;
    document.getElementById('statusMsg').textContent = msg;
    const b = document.getElementById('statusBtn');
    b.style.background = col; b.textContent = sym;
    tone(523 + sIdx*60, 0, 0.16, 0.06);
    burst(e.clientX, e.clientY, 55);
  };

  // Candles
  const candlesRow = document.getElementById('candlesRow');
  const lit = GAMES.map(()=>true);
  function renderCandles(){
    candlesRow.innerHTML = '';
    GAMES.forEach((g, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'candle-btn' + (lit[i] ? '' : ' out');
      btn.title = g.name;
      btn.innerHTML = '<div class="flame"></div><div class="wick"></div><div class="wax"></div>';
      btn.onclick = () => {
        if(!lit[i]) return;
        lit[i] = false;
        tone(320, 0, 0.12, 0.05, 'sine');
        renderCandles();
        checkAllOut();
      };
      candlesRow.appendChild(btn);
    });
  }
  function checkAllOut(){
    const rem = lit.filter(Boolean).length;
    const st = document.getElementById('cakeStatus');
    if(rem === 0){
      st.textContent = 'Resmi 18. Yaş Sertifikası açıldı! İyi ki doğdun Lewo JR!';
      st.style.color = '#fcd34d';
      fireworks();
      playMelody();
    } else {
      st.textContent = rem + ' / ' + GAMES.length + ' mum yanıyor.';
      st.style.color = '#94a3b8';
    }
  }
  document.getElementById('blowAllBtn').onclick = () => {
    for(let i=0;i<lit.length;i++) lit[i]=false;
    renderCandles(); checkAllOut();
  };
  document.getElementById('relightBtn').onclick = () => {
    for(let i=0;i<lit.length;i++) lit[i]=true;
    renderCandles(); checkAllOut();
  };
  renderCandles();

  // Games grid
  const gg = document.getElementById('gamesGrid');
  GAMES.forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-card';
    btn.innerHTML = '<div class="game-head"><div class="mono-box" style="background:'+g.accentHex+'">'+g.monogram+'</div><div><strong>'+g.name+'</strong><div class="muted" style="font-size:12px;">'+g.lastPlayed+(g.noteTag?' · '+g.noteTag:'')+'</div></div></div><p class="muted" style="font-size:13px;margin:12px 0 0;">'+g.shortLine+'</p><div class="game-wish">'+g.birthdayWish+'</div>';
    btn.onclick = () => tone(520, 0, 0.14, 0.05);
    gg.appendChild(btn);
  });

  // Mini game
  const gc = document.getElementById('gameCanvas');
  const gctx = gc.getContext('2d');
  let playing = false, score = 0, px = 0.5, items = [], endAt = 0, lastT = 0, spawnT = 0;
  const keys = {l:false,r:false};
  window.addEventListener('keydown', e => {
    if(e.key==='ArrowLeft'||e.key==='a') keys.l=true;
    if(e.key==='ArrowRight'||e.key==='d') keys.r=true;
  });
  window.addEventListener('keyup', e => {
    if(e.key==='ArrowLeft'||e.key==='a') keys.l=false;
    if(e.key==='ArrowRight'||e.key==='d') keys.r=false;
  });
  gc.addEventListener('pointermove', e => {
    const r = gc.getBoundingClientRect();
    px = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
  });
  document.getElementById('startGameBtn').onclick = () => {
    playing = true; score = 0; items = []; spawnT = 0;
    endAt = performance.now() + 18000; lastT = performance.now();
    document.getElementById('gScore').textContent = '0';
    requestAnimationFrame(loopGame);
  };
  function loopGame(now){
    if(!playing) return;
    const dt = Math.min(0.05, (now - lastT)/1000); lastT = now;
    const rem = Math.max(0, (endAt - now)/1000);
    document.getElementById('gTime').textContent = Math.ceil(rem) + 'sn';
    if(rem <= 0){ playing = false; if(score>=100) fireworks(); return; }
    if(keys.l) px = Math.max(0.08, px - dt*0.85);
    if(keys.r) px = Math.min(0.92, px + dt*0.85);
    spawnT -= dt;
    if(spawnT <= 0){
      const r = Math.random();
      items.push({x:0.08+Math.random()*0.84, y:-20, v:150+Math.random()*110, k:r<0.55?'f':r<0.78?'c':'d'});
      spawnT = 0.44;
    }
    const w = gc.width, h = gc.height;
    gctx.fillStyle = '#080d14'; gctx.fillRect(0,0,w,h);
    const pw = 120, py = h - 30, cx = px * w;
    gctx.fillStyle = '#22d3ee'; gctx.fillRect(cx - pw/2, py, pw, 14);
    for(let i=items.length-1;i>=0;i--){
      const it = items[i]; it.y += it.v * dt; const ix = it.x * w;
      if(it.y >= py - 12 && it.y <= py + 24 && Math.abs(ix - cx) < pw/2 + 16){
        if(it.k === 'd'){ score = Math.max(0, score-10); tone(160,0,0.16,0.07,'sawtooth'); }
        else { score += it.k==='c'?25:10; tone(it.k==='c'?680:520,0,0.12,0.06); }
        document.getElementById('gScore').textContent = String(score);
        items.splice(i,1); continue;
      }
      if(it.y > h + 25){ items.splice(i,1); continue; }
      gctx.beginPath(); gctx.arc(ix, it.y, 13, 0, Math.PI*2);
      gctx.fillStyle = it.k==='f'?'#22d3ee':it.k==='c'?'#f59e0b':'#f43f5e';
      gctx.fill();
    }
    requestAnimationFrame(loopGame);
  }

  // Notes wall (safe DOM rendering, zero innerHTML XSS)
  const KEY = 'lewo18_offline_notes';
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { notes = []; }
  function renderNotes(){
    const box = document.getElementById('notesList');
    box.innerHTML = '';
    if(!notes.length){
      const p = document.createElement('p');
      p.className = 'muted'; p.style.fontSize = '13px';
      p.textContent = 'İlk 18. yaş notunu sol taraftan ekle.';
      box.appendChild(p); return;
    }
    notes.forEach(n => {
      const div = document.createElement('div'); div.className = 'note-item';
      const head = document.createElement('div'); head.style.fontSize = '12px'; head.style.color = '#7dd3fc'; head.style.fontWeight = '700';
      head.textContent = n.a;
      const body = document.createElement('div'); body.style.fontSize = '14px'; body.style.marginTop = '4px';
      body.textContent = n.t;
      div.appendChild(head); div.appendChild(body); box.appendChild(div);
    });
  }
  document.getElementById('addNoteBtn').onclick = () => {
    const a = document.getElementById('noteAuthor').value.trim() || 'Arkadaş';
    const t = document.getElementById('noteText').value.trim();
    if(t.length < 2) return;
    notes.unshift({a, t});
    try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch {}
    document.getElementById('noteText').value = '';
    renderNotes(); tone(640,0,0.15,0.06); burst(window.innerWidth*0.65, window.innerHeight*0.5, 50);
  };
  renderNotes();
})();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lewo-jr-18-yas-surpriz.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
