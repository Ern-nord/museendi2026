
/* =========================================================
   SALLE 2 : COMMUNICATION DU FUTUR (pair-à-pair)
   ========================================================= */
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
function qrCanvas(text, px = 8, { fg = '#0b0b14', bg = '#ffffff', quiet = 2, ecl = 'M' } = {}) {
  const q = qrcode(0, ecl); q.addData(text); q.make(); const n = q.getModuleCount(), tot = n + quiet * 2;
  const c = document.createElement('canvas'); c.width = c.height = tot * px; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg;
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * px, (r + quiet) * px, px, px);
  c.n = n; c.q = q; return c;
}
const fmtBytes = b => b < 1024 ? `${b} o` : b < 1048576 ? `${(b / 1024).toFixed(1).replace('.', ',')} Ko` : `${(b / 1048576).toFixed(2).replace('.', ',')} Mo`;
const randHex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const randKey = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function safeEq(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const cleanName = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 16) || 'Visiteur';
const msgSize = d => { try { return d instanceof ArrayBuffer ? d.byteLength : d && d.data && d.data.byteLength ? d.data.byteLength + 64 : JSON.stringify(d).length; } catch (e) { return 0; } };

/* ---------- la salle ---------- */
const COMM = { light: null };
function buildComm() {
  const r = R.comm;
  floor(r); sideWalls(r); ceiling(r); boundary(-30, R.histoire, r);
  roomLight(-7, 6.6, -33.5, 0xffe2c0, 46, 15); roomLight(8, 6.6, -34, 0xffd6a8, 46, 15); roomLight(8, 6.6, -42.6, 0xb0ccff, 44, 14); roomLight(-4, 7, -42.4, 0xff9ae0, 32, 14);
  wallPanel(0, 6.2, -30.27, Math.PI, 8.4, 1.4, signDraw({ bg: '#0b1024', fg: '#bfe4ff', title: 'DE LA PIERRE AU PAIR-À-PAIR', sub: '4 000 ans de communication · 0 serveur', border: '#41f0ff', glow: '#41f0ff' }), { glow: .9, name: 'titre-salle-2' });
  wallPanel(0, 6.2, -45.73, 0, 7, 1.2, signDraw({ bg: '#14031a', fg: '#ff7ad1', title: 'SALLE 3 → PIRES INVENTIONS', sub: "le conservateur ne comprend toujours pas", border: '#ff3fb4', glow: '#ff3fb4' }), { glow: .9, name: 'panneau-salle-3' });
  buildTV(); buildStoneQR(); buildSwarm(); buildGallery();
  human({ x: -6.4, z: -44.4, ry: .5, v: 'tpose', name: 'visiteur-en-attente-de-connexion' });
  human({ x: -8.2, z: -36.6, ry: -Math.PI / 2, v: 'normal', shirt: 0x1f8a8a, name: 'telespectateur' });
}

/* ---------- la Télé Pair-à-Pair : le Snake ---------- */
const IDLE_OUT = 10; // secondes sans toucher une touche avant de sortir du jeu
const SN = { c: null, g: null, tex: null, W: 40, H: 20, cell: 24, ox: 32, oy: 66, snakes: new Map(), food: [], state: 'idle', acc: 0, t: 0, parts: [], banner: null, dead: false, qr: null, qrUrl: '', kb: null, firstEat: false };
const COLORS = ['#41f0ff', '#ff3fb4', '#ffd400', '#5dff7a', '#ff8a2a'];
function buildTV() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576; SN.c = c; SN.g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAXANI; SN.tex = tex;
  const g = grp(-12.68, 0, -38, world, Math.PI / 2); COMM.tv = g;
  const dark = mat(0x0c0d12, { metal: .6, rough: .3 });
  box(8, 4.7, .3, dark, 0, 3.4, -.08, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.275), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xdedede })); scr.position.set(0, 3.4, .08); g.add(scr);
  const amb = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 6.2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x41f0ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); amb.position.set(0, 3.4, -.24); g.add(amb); amb.raycast = () => { }; COMM.amb = amb;
  box(1.2, .9, .5, dark, 0, .45, .15, g);
  panel(5.4, .7, signDraw({ bg: '#0b1024', fg: '#bfe4ff', title: 'LA TÉLÉ PAIR-À-PAIR', sub: 'appuyez sur E pour jouer avec votre téléphone', border: '#41f0ff', glow: '#41f0ff' }), { parent: g, y: 6.25, z: .04, glow: .9, ppu: 140 });
  addD(g, 'tele-pair-a-pair', { col: true, n: 30, colors: [0x0c0d12, 0x41f0ff, 0xff3fb4], onBreak: () => { SN.dead = true; } });
  interactive(g, 'Jouer au Snake avec votre téléphone', () => openTV());
  const s = grp(-8.9, 0, -38, world, -Math.PI / 2); const sm = mat(0x3a2a6a, { rough: .9 }), sl = mat(0x5b46a0, { rough: .85 });
  box(3.4, .45, 1.1, sm, 0, .32, 0, s); box(3.4, .9, .3, sm, 0, .75, -.45, s); [-1.65, 1.65].forEach(x => box(.3, .7, 1.1, sm, x, .5, 0, s));
  [-.8, .8].forEach(x => box(1.5, .2, .9, sl, x, .62, .05, s));
  addD(s, 'canape-de-salon', { col: true, n: 16 });
  plaqueStand(-9.6, -33.4, Math.PI * .75, 'La Télé Pair-à-Pair', '2046 · WebRTC, DTLS', "Votre téléphone devient une manette. Il parle directement à la télé, sans passer par un serveur : celui-ci les présente, puis s'efface, comme un témoin de mariage.");
  snDraw();
}
function snCell(x, y) { return [SN.ox + x * SN.cell, SN.oy + y * SN.cell]; }
function snFree(x, y) { for (const s of SN.snakes.values()) if (s.body.some(b => b.x === x && b.y === y)) return false; return !SN.food.some(f => f.x === x && f.y === y); }
function snFood() {
  for (let i = 0; i < 200; i++) { const x = irand(1, SN.W - 2), y = irand(1, SN.H - 2); if (snFree(x, y)) { const gold = Math.random() < .12; SN.food.push({ x, y, gold, lab: gold ? 'DTLS' : pick(['SYN', 'ACK', 'JPEG', 'MP3', 'PING', '.zip', 'SDP', 'ICE']), t: 0 }); return; } }
}
function snPlaying() { return [...SN.snakes.values()].filter(s => !s.out); }
function snAddPlayer(id, name, color, conn) {
  const s = { id, name, color, conn, body: [], dir: { x: 1, y: 0 }, next: [], alive: false, out: true, score: 0, best: 0, respawn: 0, flash: 0, last: SN.t };
  SN.snakes.set(id, s); return s;
}
function snKeyboard() { if (!SN.kb) SN.kb = snAddPlayer('clavier', 'Clavier', COLORS[4], null); return SN.kb; }
function snRemove(id) { const s = SN.snakes.get(id); SN.snakes.delete(id); if (s === SN.kb) SN.kb = null; if (!snPlaying().length) snIdle(); }
function snIdle() { SN.state = 'idle'; SN.food = []; }
function snSpawn(s) {
  for (let i = 0; i < 300; i++) {
    const y = irand(2, SN.H - 3), x = irand(5, SN.W - 6), d = Math.random() < .5 ? 1 : -1; const b = [0, 1, 2, 3].map(k => ({ x: x - k * d, y }));
    if (b.every(p => snFree(p.x, p.y))) { s.body = b; s.dir = { x: d, y: 0 }; s.next = []; s.alive = true; s.score = 0; s.flash = 1.2; s.respawn = 0; return; }
  }
}
// un joueur entre dans la partie (bouton JOUER du téléphone, Entrée ou une flèche au clavier)
function snJoin(s) {
  if (SN.dead || !s) return; s.last = SN.t;
  if (SN.state !== 'play') { SN.state = 'play'; SN.food = []; for (let i = 0; i < 4; i++) snFood(); sfx.ok(); }
  if (s.out || (!s.alive && s.respawn <= 0)) { s.out = false; snSpawn(s); if (s.conn) hostSend(s.conn, { t: 'joined' }); }
}
function snOut(s) {
  if (s.out) return;
  s.body.forEach(b => { const [px, py] = snCell(b.x, b.y); SN.parts.push({ x: px + 12, y: py + 12, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(.4, .8), t: 0, c: s.color }); });
  s.out = true; s.alive = false; s.body = []; s.next = []; s.best = Math.max(s.best, s.score);
  SN.parts.push({ txt: `${s.name} est sorti (inactif)`, x: SN.ox + 12, y: SN.oy + SN.H * SN.cell - 14, vy: -12, life: 3, t: 0, c: s.color });
  if (s.conn) hostSend(s.conn, { t: 'out', best: s.best });
  if (s === SN.kb) { SN.snakes.delete('clavier'); SN.kb = null; }
  if (!snPlaying().length) snIdle();
}
const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
function snDir(id, d) {
  const s = SN.snakes.get(id); const v = DIRS[d]; if (!s || !v) return;
  s.last = SN.t;
  if (s.out || SN.state !== 'play') { snJoin(s); return; }
  if (!s.alive) { if (s.respawn <= 0) snJoin(s); return; }
  const last = s.next.length ? s.next[s.next.length - 1] : s.dir;
  if (last.x === -v.x && last.y === -v.y) return; if (last.x === v.x && last.y === v.y) return;
  if (s.next.length < 3) s.next.push(v);
}
function snKill(s) {
  s.alive = false; s.respawn = 1.5; s.best = Math.max(s.best, s.score);
  s.body.forEach(b => { const [px, py] = snCell(b.x, b.y); for (let i = 0; i < 2; i++) SN.parts.push({ x: px + 12, y: py + 12, vx: rand(-160, 160), vy: rand(-160, 160), life: rand(.5, 1), t: 0, c: s.color }); });
  if (s.conn) hostSend(s.conn, { t: 'over', score: s.score, best: s.best }); sfx.no();
}
function snStep() {
  const heads = new Map();
  for (const s of SN.snakes.values()) {
    if (!s.alive) continue; if (s.next.length) s.dir = s.next.shift();
    const h = { x: s.body[0].x + s.dir.x, y: s.body[0].y + s.dir.y }; heads.set(s, h);
  }
  for (const [s, h] of heads) {
    let dead = h.x < 0 || h.y < 0 || h.x >= SN.W || h.y >= SN.H;
    if (!dead) for (const o of SN.snakes.values()) { if (!o.alive) continue; const body = o === s ? o.body.slice(0, -1) : o.body; if (body.some(b => b.x === h.x && b.y === h.y)) { dead = true; break; } }
    if (!dead) for (const [o, oh] of heads) if (o !== s && oh.x === h.x && oh.y === h.y) dead = true;
    if (dead) { snKill(s); continue; }
    s.body.unshift(h);
    const fi = SN.food.findIndex(f => f.x === h.x && f.y === h.y);
    if (fi >= 0) {
      const f = SN.food[fi]; SN.food.splice(fi, 1); s.score += f.gold ? 3 : 1; snFood();
      const [px, py] = snCell(h.x, h.y); for (let i = 0; i < 14; i++) SN.parts.push({ x: px + 12, y: py + 12, vx: rand(-220, 220), vy: rand(-220, 220), life: rand(.3, .7), t: 0, c: f.gold ? '#ffd400' : s.color });
      SN.parts.push({ txt: f.gold ? '+3' : '+1', x: px, y: py, vy: -60, life: .9, t: 0, c: '#fff' });
      sfx.coin(); if (s.conn) hostSend(s.conn, { t: 'buzz', ms: f.gold ? 90 : 35 });
      if (!SN.firstEat) { SN.firstEat = true; floppySay(T('snake.premier')); }
    } else s.body.pop();
  }
}
function updateSnake(dt) {
  SN.t += dt;
  for (const s of SN.snakes.values()) { if (s.flash > 0) s.flash -= dt; }
  if (SN.state === 'play') {
    for (const s of [...SN.snakes.values()]) { if (!s.alive && s.respawn > 0) s.respawn -= dt; if (!s.out && SN.t - s.last > IDLE_OUT) snOut(s); }
    let best = 0; for (const s of SN.snakes.values()) best = Math.max(best, s.score);
    const rate = 6 + Math.min(5, best * .2); SN.acc += dt;
    if (SN.acc > 1 / rate) { SN.acc = 0; snStep(); }
  }
  for (let i = SN.parts.length - 1; i >= 0; i--) { const p = SN.parts[i]; p.t += dt; if (p.t > p.life) SN.parts.splice(i, 1); else { p.x += (p.vx || 0) * dt; p.y += p.vy * dt; } }
}
function snRound(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function snWrap(g, text, x, y, maxW, lh) { const words = text.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; } if (line) g.fillText(line, x, y); return y + lh; }
function snDraw() {
  const g = SN.g, W = 1024, H = 576, t = SN.t;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0620'); bg.addColorStop(1, '#16052a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (SN.dead) { g.fillStyle = '#222'; g.fillRect(0, 0, W, H); return; }
  g.textBaseline = 'middle'; g.textAlign = 'left';
  const online = HOST.status === 'online', offline = HOST.status === 'offline';
  if (SN.state !== 'play') {
    // ---------- écran d'explications ----------
    g.fillStyle = '#ffffff'; g.font = `900 34px ${FT}`; g.fillText('Jouez au Snake avec votre téléphone', 40, 44);
    g.fillStyle = '#9fb4d8'; g.font = `600 17px ${FB}`; g.fillText('Votre téléphone devient une manette. Plusieurs joueurs en même temps, même au clavier.', 40, 80);
    const qs = 280, qx = 56, qy = 122;
    snRound(g, qx - 16, qy - 16, qs + 32, qs + 32, 24); g.fillStyle = '#fff'; g.fill();
    if (SN.qr && online) g.drawImage(SN.qr, qx, qy, qs, qs);
    else { g.fillStyle = '#0b0b14'; g.font = `800 22px ${FB}`; g.textAlign = 'center'; g.fillText(offline ? 'Téléphone indisponible ici' : 'Préparation du QR code…', qx + qs / 2, qy + qs / 2 - 16); g.font = `600 17px ${FB}`; g.fillText(offline ? 'Jouez au clavier : touche Entrée' : 'quelques secondes', qx + qs / 2, qy + qs / 2 + 16); g.textAlign = 'left'; }
    g.fillStyle = '#ffd400'; g.font = `900 22px ${FT}`; g.textAlign = 'center'; g.fillText(online ? '↑ Visez-moi avec l\'appareil photo' : offline ? 'Clavier : Entrée' : '…', qx + qs / 2, qy + qs + 42); g.textAlign = 'left';
    const steps = [
      ['1', 'Même Wi-Fi', 'Connectez votre téléphone au même réseau Wi-Fi que cet ordinateur.'],
      ['2', 'Scannez', 'Ouvrez l\'appareil photo du téléphone, visez le QR code, puis touchez le lien qui apparaît.'],
      ['3', 'Touchez JOUER', 'Sur le téléphone, touchez le gros bouton JOUER. La partie commence.'],
    ];
    let y = 128; const tx = 400;
    steps.forEach(([n, h, d]) => {
      snRound(g, tx, y - 6, 584, 96, 18); g.fillStyle = 'rgba(65,240,255,.08)'; g.fill(); g.strokeStyle = 'rgba(65,240,255,.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#41f0ff'; g.beginPath(); g.arc(tx + 40, y + 42, 24, 0, 7); g.fill(); g.fillStyle = '#06121a'; g.font = `900 26px ${FT}`; g.textAlign = 'center'; g.fillText(n, tx + 40, y + 43); g.textAlign = 'left';
      g.fillStyle = '#fff'; g.font = `800 22px ${FB}`; g.fillText(h, tx + 80, y + 22);
      g.fillStyle = '#cfe0ff'; g.font = `500 17px ${FB}`; snWrap(g, d, tx + 80, y + 50, 490, 22);
      y += 108;
    });
    g.fillStyle = '#ffd1f0'; g.font = `700 16px ${FB}`;
    snWrap(g, 'Jusqu\'à 4 téléphones + 1 joueur au clavier (flèches du clavier, puis Entrée). Sans toucher une touche pendant 10 secondes, on sort du jeu.', tx, y + 8, 584, 22);
    // joueurs
    const pl = [...SN.snakes.values()];
    snRound(g, 40, H - 70, W - 80, 52, 14); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
    g.font = `800 18px ${FB}`;
    if (pl.length) { let x = 60; pl.forEach(s => { g.fillStyle = s.color; const txt = `● ${s.name} : touchez JOUER`; g.fillText(txt, x, H - 44); x += g.measureText(txt).width + 30; }); }
    else { g.fillStyle = `rgba(207,224,255,${.6 + Math.sin(t * 3) * .3})`; g.fillText(online ? 'En attente d\'un téléphone…' : offline ? 'Appuyez sur Entrée pour jouer au clavier' : 'Connexion…', 60, H - 44); }
  } else {
    // ---------- en jeu ----------
    g.strokeStyle = 'rgba(255,63,180,.10)'; g.lineWidth = 1;
    for (let x = 0; x <= SN.W; x++) { g.beginPath(); g.moveTo(SN.ox + x * SN.cell, SN.oy); g.lineTo(SN.ox + x * SN.cell, SN.oy + SN.H * SN.cell); g.stroke(); }
    for (let y = 0; y <= SN.H; y++) { g.beginPath(); g.moveTo(SN.ox, SN.oy + y * SN.cell); g.lineTo(SN.ox + SN.W * SN.cell, SN.oy + y * SN.cell); g.stroke(); }
    g.strokeStyle = '#41f0ff'; g.lineWidth = 4; g.shadowColor = '#41f0ff'; g.shadowBlur = 12; g.strokeRect(SN.ox - 2, SN.oy - 2, SN.W * SN.cell + 4, SN.H * SN.cell + 4); g.shadowBlur = 0;
    // scores en haut, en gros
    let x = 32; g.font = `900 24px ${FT}`;
    for (const s of SN.snakes.values()) { if (s.out) continue; g.fillStyle = s.color; const txt = `${s.name} ${s.score}`; g.fillText(txt, x, 34); x += g.measureText(txt).width + 34; }
    SN.food.forEach(f => {
      const [fx, fy] = snCell(f.x, f.y); const p = 1 + Math.sin(t * 6 + f.x) * .12;
      g.save(); g.translate(fx + 12, fy + 12); g.scale(p, p); g.shadowColor = f.gold ? '#ffd400' : '#ff3fb4'; g.shadowBlur = 16;
      g.fillStyle = f.gold ? '#ffd400' : '#ff3fb4'; snRound(g, -9, -9, 18, 18, 4); g.fill(); g.restore();
    });
    for (const s of SN.snakes.values()) {
      if (!s.body.length) continue;
      g.globalAlpha = s.alive ? (s.flash > 0 ? .5 + .5 * Math.sin(t * 30) : 1) : .25;
      s.body.forEach((b, i) => { const [bx, by] = snCell(b.x, b.y); const k = 1 - i / (s.body.length + 4); g.fillStyle = s.color; g.shadowColor = s.color; g.shadowBlur = i === 0 ? 18 : 8; snRound(g, bx + 2 + (1 - k) * 3, by + 2 + (1 - k) * 3, 20 - (1 - k) * 6, 20 - (1 - k) * 6, 6); g.fill(); });
      g.shadowBlur = 0;
      const [hx, hy] = snCell(s.body[0].x, s.body[0].y); g.fillStyle = '#0a0620'; g.fillRect(hx + 7 + s.dir.x * 3, hy + 7 + s.dir.y * 3, 4, 4); g.fillRect(hx + 13 + s.dir.x * 3, hy + 13 + s.dir.y * 3 - (s.dir.x ? 6 : 0), 4, 4);
      g.fillStyle = '#fff'; g.font = `800 14px ${FB}`; g.fillText(s.name, hx - 4, hy - 9);
      g.globalAlpha = 1;
      if (!s.alive) { g.font = `800 16px ${FB}`; const msg = s.respawn > 0 ? 'Perdu !' : 'Touchez une flèche pour revenir'; const w = g.measureText(msg).width + 20; const bx = clamp(hx - w / 2, SN.ox, SN.ox + SN.W * SN.cell - w), by = clamp(hy + 30, SN.oy, SN.oy + SN.H * SN.cell - 30); snRound(g, bx, by - 14, w, 28, 8); g.fillStyle = 'rgba(10,6,32,.9)'; g.fill(); g.fillStyle = s.color; g.fillText(msg, bx + 10, by); }
      if (!s.out && s.alive && SN.t - s.last > IDLE_OUT - 4) { const left = Math.ceil(IDLE_OUT - (SN.t - s.last)); g.font = `800 14px ${FB}`; g.fillStyle = '#ffd400'; g.fillText(`Inactif : sortie dans ${left} s`, hx - 4, hy + 34); }
    }
    // aide en bas
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, H - 30, W, 30);
    g.fillStyle = '#cfe0ff'; g.font = `600 15px ${FB}`; g.fillText('Téléphone : touchez les flèches  ·  Clavier : flèches, Entrée pour rejoindre  ·  Mangez les carrés  ·  Évitez les murs et les autres serpents', 32, H - 15);
    if (SN.qr && online) { g.fillStyle = '#fff'; snRound(g, W - 100, 8, 88, 52, 8); g.fill(); g.drawImage(SN.qr, W - 96, 10, 48, 48); g.fillStyle = '#0a0620'; g.font = `800 11px ${FB}`; g.fillText('Rejoindre', W - 46, 26); g.fillText('la partie', W - 46, 42); }
  }
  SN.parts.forEach(p => { const a = 1 - p.t / p.life; g.globalAlpha = a; g.fillStyle = p.c; if (p.txt) { g.font = `800 16px ${FB}`; g.fillText(p.txt, p.x, p.y); } else g.fillRect(p.x - 2, p.y - 2, 4, 4); });
  g.globalAlpha = 1;
  if (SN.banner && SN.banner.t < 6) {
    SN.banner.t += 1 / 30; const b = SN.banner, a = Math.min(1, b.t * 4, (6 - b.t) * 2);
    g.globalAlpha = a; g.fillStyle = 'rgba(10,6,32,.94)'; snRound(g, 80, H - 112, W - 160, 68, 14); g.fill(); g.strokeStyle = b.color; g.lineWidth = 2; g.stroke();
    g.fillStyle = b.color; g.font = `800 14px ${FM}`; g.fillText(`Message de ${b.name}`, 100, H - 92);
    g.fillStyle = '#fff'; g.font = `600 20px ${FB}`; g.fillText(ellip(g, b.text, W - 210), 100, H - 64); g.globalAlpha = 1;
  }
  SN.tex.needsUpdate = true;
}

/* ---------- hôte P2P (PeerJS : la signalisation seulement) ---------- */
const HOST = { peer: null, id: null, k: null, url: '', status: 'off', players: new Map(), bytesIn: 0, bytesOut: 0, rtt: null, ctype: 'direct', tries: 0, lastMsg: 0 };
function manetteUrl() { const base = location.origin + location.pathname.replace(/[^/]*$/, ''); return `${base}manette/#id=${encodeURIComponent(HOST.id)}&k=${HOST.k}`; }
function hostInit() {
  if (HOST.peer || HOST.status === 'offline') return;
  if (typeof RTCPeerConnection === 'undefined' || !/^https?:$/.test(location.protocol)) { HOST.status = 'offline'; return; }
  HOST.k = randKey(); HOST.id = 'musee2046-' + randHex(6); HOST.status = 'connecting';
  let peer; try { peer = new Peer(HOST.id, { debug: 0 }); } catch (e) { HOST.status = 'offline'; return; }
  HOST.peer = peer;
  const to = setTimeout(() => { if (HOST.status === 'connecting') { HOST.status = 'offline'; try { peer.destroy(); } catch (e) { } } }, 10000);
  peer.on('open', id => { clearTimeout(to); HOST.status = 'online'; HOST.url = manetteUrl(); SN.qr = qrCanvas(HOST.url, 8); SN.qrUrl = HOST.url; });
  peer.on('connection', conn => hostConn(conn));
  peer.on('disconnected', () => { if (HOST.status === 'online') try { peer.reconnect(); } catch (e) { } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && HOST.tries++ < 3) { try { peer.destroy(); } catch (er) { } HOST.peer = null; HOST.status = 'off'; hostInit(); return; }
    if (HOST.status !== 'online') { clearTimeout(to); HOST.status = 'offline'; }
  });
}
function hostSend(conn, obj) { try { if (conn && conn.open) { conn.send(obj); HOST.bytesOut += msgSize(obj); } } catch (e) { } }
function hostNewKey() {
  for (const p of HOST.players.values()) { hostSend(p.conn, { t: 'deny', reason: 'La télé a généré un nouveau QR code.' }); setTimeout(() => { try { p.conn.close(); } catch (e) { } }, 300); }
  HOST.k = randKey(); if (HOST.status === 'online') { HOST.url = manetteUrl(); SN.qr = qrCanvas(HOST.url, 8); }
}
async function safetyCode(pc) {
  try {
    const fp = s => ((s && s.sdp) || '').match(/a=fingerprint:\S+ ([0-9A-F:]+)/i)?.[1] || '';
    const a = [fp(pc.currentLocalDescription || pc.localDescription), fp(pc.currentRemoteDescription || pc.remoteDescription)].sort().join('|');
    if (!a.replace('|', '')) return null;
    const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return [h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255]; };
    const h = crypto.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a))) : fnv(a);
    const hex = Array.from(h.slice(0, 4), b => b.toString(16).padStart(2, '0')).join('').toUpperCase(); return hex.slice(0, 4) + '-' + hex.slice(4);
  } catch (e) { return null; }
}
async function linkType(pc) {
  try {
    const st = await pc.getStats(); let pair = null; const c = {};
    st.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = st.get(r.selectedCandidatePairId); if (r.type === 'local-candidate' || r.type === 'remote-candidate') c[r.id] = r; });
    if (!pair) st.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.nominated || r.selected)) pair = r; });
    if (!pair) return null; const l = c[pair.localCandidateId], r = c[pair.remoteCandidateId];
    if ((l && l.candidateType === 'relay') || (r && r.candidateType === 'relay')) return 'relais TURN (chiffré)';
    if (l && l.candidateType === 'host' && r && r.candidateType === 'host') return 'direct · réseau local';
    return 'direct · via STUN';
  } catch (e) { return null; }
}
function hostConn(conn) {
  let p = null; const timer = setTimeout(() => { if (!p) try { conn.close(); } catch (e) { } }, 9000);
  conn.on('data', d => {
    HOST.bytesIn += msgSize(d);
    if (!p) {
      if (!d || d.t !== 'hello' || !safeEq(d.k, HOST.k)) { hostSend(conn, { t: 'deny', reason: 'Jeton de sécurité invalide. Rescannez le QR code.' }); setTimeout(() => { try { conn.close(); } catch (e) { } }, 300); return; }
      if (HOST.players.size >= 4) { hostSend(conn, { t: 'deny', reason: 'Partie pleine : 4 manettes maximum.' }); setTimeout(() => { try { conn.close(); } catch (e) { } }, 300); return; }
      clearTimeout(timer);
      const used = new Set([...HOST.players.values()].map(x => x.slot)); let slot = 0; while (used.has(slot)) slot++;
      p = { conn, slot, name: cleanName(d.name), color: COLORS[slot], code: null, last: 0, lastPhoto: 0 };
      HOST.players.set(conn.peer, p); snAddPlayer(conn.peer, p.name, p.color, conn);
      hostSend(conn, { t: 'welcome', slot, color: p.color, name: p.name });
      safetyCode(conn.peerConnection).then(c => { p.code = c; });
      linkType(conn.peerConnection).then(t => { if (t) HOST.ctype = t; });
      sfx.chime(4); floppySay(T('p2p.connecte').replace('{nom}', p.name), { prio: true });
      return;
    }
    hostMsg(p, d);
  });
  conn.on('close', () => { clearTimeout(timer); if (p) { HOST.players.delete(conn.peer); snRemove(conn.peer); } });
  conn.on('error', () => { });
}
function hostMsg(p, d) {
  if (!d || typeof d.t !== 'string') return;
  const now = performance.now();
  if (d.t === 'dir' && typeof d.d === 'string') snDir(p.conn.peer, d.d);
  else if (d.t === 'start') snJoin(SN.snakes.get(p.conn.peer));
  else if (d.t === 'pong' && typeof d.ts === 'number') { HOST.rtt = Math.max(1, Math.round(now - d.ts)); }
  else if (d.t === 'name') { p.name = cleanName(d.name); const s = SN.snakes.get(p.conn.peer); if (s) s.name = p.name; }
  else if (d.t === 'msg' && typeof d.text === 'string') {
    if (now - p.last < 1500) return; p.last = now;
    const text = d.text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 140); if (!text) return;
    SN.banner = { name: p.name, text, color: p.color, t: 0 }; sfx.chime(6);
    floppySay(T('p2p.message').replace('{nom}', p.name).replace('{texte}', text), { prio: true });
    hostSend(p.conn, { t: 'ack', what: 'msg' });
  } else if (d.t === 'photo') {
    if (now - p.lastPhoto < 4000) { hostSend(p.conn, { t: 'ack', what: 'photo', ok: false, reason: 'Une photo toutes les 4 secondes.' }); return; }
    const buf = d.data instanceof ArrayBuffer ? d.data : d.data && d.data.buffer ? d.data.buffer.slice(d.data.byteOffset, d.data.byteOffset + d.data.byteLength) : null;
    if (!buf || buf.byteLength > 3e6 || !/^image\/(jpeg|png|webp)$/.test(d.mime || '')) { hostSend(p.conn, { t: 'ack', what: 'photo', ok: false, reason: 'Image refusée (JPEG, PNG ou WebP, 3 Mo max).' }); return; }
    p.lastPhoto = now; galleryAdd(p, new Blob([buf], { type: d.mime }), buf.byteLength);
  }
}
let hostT = 0, hostT2 = 0;
function updateHost(dt) {
  hostT += dt; hostT2 += dt;
  if (hostT > 2 && HOST.players.size) { hostT = 0; const ts = performance.now(); for (const p of HOST.players.values()) { const s = SN.snakes.get(p.conn.peer); hostSend(p.conn, { t: 'ping', ts }); hostSend(p.conn, { t: 'state', score: s ? s.score : 0, best: s ? s.best : 0, alive: !!(s && s.alive), out: !s || s.out, playing: SN.state === 'play', rtt: HOST.rtt, link: HOST.ctype, players: snPlaying().length }); } }
  if (hostT2 > 5 && HOST.players.size) { hostT2 = 0; const p = HOST.players.values().next().value; if (p) linkType(p.conn.peerConnection).then(t => { if (t) HOST.ctype = t; }); }
}

/* ---------- panneau de la télé ---------- */
function openTV() {
  if (SN.dead) return;
  hostInit(); openOv('ovTv'); $('#tvHost').append(SN.c); tvPanel();
  if (HOST.status === 'offline') setTimeout(() => sayOnce('p2poff', T('p2p.hors_ligne')), 400);
}
function tvPanel() {
  const st = HOST.status; $('#tvDot').className = 'dot ' + st;
  $('#tvStatus').textContent = st === 'online' ? 'Prête : scannez le QR code' : st === 'offline' ? 'Téléphones indisponibles ici : jouez au clavier' : 'Préparation…';
  $('#tvLink').textContent = HOST.players.size ? HOST.ctype : '—';
  $('#tvRtt').textContent = HOST.rtt != null ? HOST.rtt + ' ms' : '—';
  $('#tvBytes').textContent = `↓ ${fmtBytes(HOST.bytesIn)} · ↑ ${fmtBytes(HOST.bytesOut)}`;
  const pl = $('#tvPlayers'); pl.innerHTML = '';
  if (!SN.snakes.size) pl.textContent = 'Personne pour l\'instant';
  for (const s of SN.snakes.values()) { const p = s.conn ? HOST.players.get(s.conn.peer) : null; const d = document.createElement('div'); const sw = document.createElement('i'); sw.style.background = s.color; d.append(sw, `${s.name}${p ? '' : ' (clavier)'} · ${s.out ? 'doit toucher JOUER' : s.alive ? 'en jeu' : 'perdu, va revenir'}${p && p.code ? ` · code ${p.code}` : ''}`); pl.append(d); }
  const a = $('#tvLinkUrl'); if (HOST.url) { a.href = HOST.url; a.textContent = 'ouvrir la manette dans un onglet'; a.hidden = false; } else a.hidden = true;
}
$('#tvKb').addEventListener('click', () => { snJoin(snKeyboard()); sfx.click(); });
$('#tvNew').addEventListener('click', () => { hostNewKey(); sfx.click(); tvPanel(); });
function tvKey(e) {
  const m = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }[e.code];
  if (m) { e.preventDefault(); snKeyboard(); snDir('clavier', m); return true; }
  if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); snJoin(snKeyboard()); return true; }
  return false;
}

/* ---------- l'essaim pair-à-pair ---------- */
const SW = { peers: [], edges: [], pieces: 12, flying: [], busy: false, done: 0, tick: 0, sent: 0, g: null, lines: null, panel: null };
const PIECE_COL = Array.from({ length: 12 }, (_, i) => new THREE.Color().setHSL(i / 12, .85, .6));
function buildSwarm() {
  const g = grp(5.4, 0, -38.4); SW.g = g;
  cyl(1.45, 1.55, .9, mat(0x141a30, { metal: .6, rough: .3 }), 0, .45, 0, g, 40);
  const top = new THREE.Mesh(new THREE.TorusGeometry(1.45, .04, 8, 60), mat(0x41f0ff, { emissive: 0x41f0ff, ei: 1.6 })); top.rotation.x = Math.PI / 2; top.position.y = .91; g.add(top);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, r = i === 0 ? 0 : rand(.7, 1.2), y = i === 0 ? 1.85 : rand(1.25, 2.45);
    const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshStandardMaterial({ color: 0x223355, emissive: 0x41f0ff, emissiveIntensity: .3, roughness: .3 }));
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(m); m.raycast = () => { };
    SW.peers.push({ m, has: new Set(), pos: m.position });
  }
  SW.peers.forEach((p, i) => { const d = SW.peers.map((q, j) => [j, p.pos.distanceTo(q.pos)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3); d.forEach(([j]) => { if (!SW.edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) SW.edges.push([i, j]); }); });
  const pts = []; SW.edges.forEach(([a, b]) => pts.push(...SW.peers[a].pos.toArray(), ...SW.peers[b].pos.toArray()));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  SW.lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x41f0ff, transparent: true, opacity: .35 })); g.add(SW.lines); SW.lines.raycast = () => { };
  SW.panel = panel(2.6, 1, () => { }, { parent: g, y: 3.3, glow: 1, ppu: 220, double: true }); drawSwarmPanel();
  swarmReset(); addD(g, 'essaim-pair-a-pair', { col: true, n: 24, colors: [0x141a30, 0x41f0ff] });
  plaqueStand(3.6, -36.2, .6, "L'essaim", '2001 · BitTorrent et ses héritiers', "Un fichier découpé en morceaux. Chaque pair donne ce qu'il a et reçoit ce qui lui manque. Plus il y a de monde, plus ça va vite. L'inverse d'un ascenseur.");
  interactive(g, 'Partager un fichier en essaim', () => swarmStart());
}
function swarmReset() { SW.peers.forEach((p, i) => { p.has = new Set(i === 0 ? Array.from({ length: SW.pieces }, (_, k) => k) : []); }); SW.sent = 0; SW.done = 0; }
function drawSwarmPanel() {
  const t = SW.panel.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#060b1c'; g.fillRect(0, 0, W, H); g.fillStyle = '#41f0ff'; g.font = `900 ${H * .17}px ${FT}`; g.fillText('L\'ESSAIM · chats_mignons.zip', W * .04, H * .24);
  const tot = SW.peers.length * SW.pieces, have = SW.peers.reduce((s, p) => s + p.has.size, 0);
  g.fillStyle = '#cfe6ff'; g.font = `600 ${H * .12}px ${FB}`; g.fillText(`${SW.peers.length} pairs · ${SW.pieces} morceaux · ${SW.sent} échanges · 0 serveur`, W * .04, H * .48);
  g.fillStyle = '#1a2340'; g.fillRect(W * .04, H * .64, W * .92, H * .18); g.fillStyle = '#5dff7a'; g.fillRect(W * .04, H * .64, W * .92 * have / tot, H * .18);
  g.fillStyle = '#fff'; g.font = `800 ${H * .11}px ${FM}`; g.fillText(SW.busy ? `${Math.round(have / tot * 100)} % partagé` : SW.done ? 'Terminé · relancez !' : 'Cliquez pour lancer l\'essaim', W * .06, H * .77);
  t.needsUpdate = true;
}
function swarmStart() { if (SW.busy || !SW.g.parent) return; swarmReset(); SW.busy = true; sfx.whoosh(); floppySay(T('essaim.debut')); }
function updateSwarm(dt, t) {
  if (!SW.g || !SW.g.parent) return;
  SW.g.rotation.y += dt * .15;
  SW.peers.forEach((p, i) => { const k = p.has.size / SW.pieces; p.m.material.emissiveIntensity = .25 + k * 2.2; p.m.material.emissive.setHSL(.5 - k * .17, 1, .5); p.m.scale.setScalar(1 + Math.sin(t * 3 + i) * .06 + (k === 1 ? .2 : 0)); });
  for (let i = SW.flying.length - 1; i >= 0; i--) {
    const f = SW.flying[i]; f.t += dt / .45; const a = SW.peers[f.a].pos, b = SW.peers[f.b].pos;
    f.s.position.lerpVectors(a, b, Math.min(1, f.t)); f.s.position.y += Math.sin(Math.min(1, f.t) * Math.PI) * .15;
    if (f.t >= 1) { SW.peers[f.b].has.add(f.piece); SW.g.remove(f.s); SW.flying.splice(i, 1); }
  }
  if (!SW.busy) return;
  SW.tick -= dt;
  if (SW.tick <= 0) {
    SW.tick = .06;
    for (let n = 0; n < 2; n++) {
      const cand = SW.edges.flatMap(([a, b]) => [[a, b], [b, a]]).filter(([a, b]) => [...SW.peers[a].has].some(x => !SW.peers[b].has.has(x) && !SW.flying.some(f => f.b === b && f.piece === x)));
      if (!cand.length) break;
      const [a, b] = pick(cand); const opts = [...SW.peers[a].has].filter(x => !SW.peers[b].has.has(x) && !SW.flying.some(f => f.b === b && f.piece === x)); const piece = pick(opts);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: PIECE_COL[piece], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(.16); s.raycast = () => { }; SW.g.add(s);
      SW.flying.push({ a, b, piece, t: 0, s }); SW.sent++; if (SW.sent % 3 === 0) tone(1200 + piece * 60, .03, 'sine', .03);
    }
    drawSwarmPanel();
  }
  if (SW.peers.every(p => p.has.size === SW.pieces) && !SW.flying.length) { SW.busy = false; SW.done = 1; drawSwarmPanel(); sfx.win(); confetti(SW.g.position.clone().add(V3(0, 2.4, 0)), 50, 2.5); floppySay(T('essaim.fin'), { prio: true }); }
}

/* ---------- le QR code en pierre (mène à la page des créateurs) ---------- */
const STONE = { url: '', qr: null };
function siteBase() { return location.origin + location.pathname.replace(/[^/]*$/, ''); }
function buildStoneQR() {
  const g = grp(8.7, 0, -33.4, world, -.55); STONE.g = g;
  STONE.url = siteBase() + 'createurs/';
  const qc = qrCanvas(STONE.url, 1, { ecl: 'M' }); STONE.qr = qrCanvas(STONE.url, 10, { ecl: 'M', quiet: 3 });
  const tex = ctex(640, 900, (gg, W, H) => {
    gg.fillStyle = '#8d877c'; gg.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { gg.fillStyle = `rgba(${pick([40, 60, 200, 230])},${pick([40, 55, 190, 220])},${pick([35, 50, 180, 210])},${rand(.03, .12)})`; gg.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 4)); }
    gg.strokeStyle = 'rgba(40,36,30,.35)'; gg.lineWidth = 2; for (let i = 0; i < 18; i++) { gg.beginPath(); let x = rand(0, W), y = rand(0, H); gg.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rand(-40, 40); y += rand(-40, 40); gg.lineTo(x, y); } gg.stroke(); }
    gg.fillStyle = '#4a453c'; gg.font = `900 40px ${FT}`; gg.textAlign = 'center'; gg.fillText('ᚠ ᚢ ᚦ  ⊕  ᚨ ᚱ ᚲ', W / 2, 80);
    const n = qc.n + 4, s = Math.floor(520 / n), ox = (W - n * s) / 2, oy = 130;
    gg.fillStyle = '#c4beb2'; gg.fillRect(ox - 10, oy - 10, n * s + 20, n * s + 20);
    for (let r = 0; r < qc.n; r++) for (let k = 0; k < qc.n; k++) if (qc.q.isDark(r, k)) { const x = ox + (k + 2) * s, y = oy + (r + 2) * s; gg.fillStyle = '#221e19'; gg.fillRect(x, y, s, s); gg.fillStyle = 'rgba(0,0,0,.35)'; gg.fillRect(x, y, s, 2); }
    gg.fillStyle = '#3a352d'; gg.font = `800 30px ${FT}`; gg.fillText('STÈLE DE TRANSMISSION', W / 2, oy + n * s + 60); gg.font = `600 24px ${FB}`; gg.fillText('scannez-moi · ou appuyez sur E', W / 2, oy + n * s + 100);
  });
  const sm = new THREE.MeshStandardMaterial({ map: tex, roughness: .95 }), side = mat(0x7d776c, { rough: .95 });
  const st = new THREE.Mesh(BOXG, [side, side, side, side, sm, side]); st.scale.set(1.5, 2.1, .38); st.position.y = 1.35; g.add(st);
  box(1.8, .3, .7, mat(0x6b665c, { rough: .95 }), 0, .15, 0, g);
  const sp = new THREE.SpotLight(0xfff0d8, 26, 9, .45, .6, 1.2); sp.position.set(-1.2, 4.2, 2.6); sp.target = st; g.add(sp);
  addD(g, 'stele-qr-code-en-pierre', { col: true, n: 26, colors: [0x8d877c, 0x6b665c, 0x2a2620] });
  plaqueStand(6.6, -32.1, -.7, 'Le QR code en pierre', 'env. 2019 av. J.-C. · granit', "Premier support de partage de données sans fil connu. Débit : un message par siècle. Il fonctionne encore : sortez votre téléphone, ou appuyez sur E pour le voir de près.");
  interactive(g, 'Regarder la stèle de près', () => openStone());
}
function openStone() {
  openOv('ovQr'); const box_ = $('#qrBig'); box_.innerHTML = ''; box_.append(STONE.qr);
  const a = $('#qrLink'); a.href = STONE.url; a.textContent = STONE.url.replace(/^https?:\/\//, '');
  setTimeout(() => sayOnce('qrpierre', T('qr_pierre.scan')), 500);
}

/* ---------- la galerie P2P ---------- */
const GAL = { frames: [], next: 0, count: 0, info: null };
function buildGallery() {
  [-37.4, -41.6].forEach((z, i) => {
    const f = grp(12.95, 3.1, z, world, -Math.PI / 2); box(3, 2.3, .1, mat(0xc9a040, { metal: .8, rough: .3 }), 0, 0, -.04, f);
    const p = panel(2.75, 2.05, (g, W, H) => { g.fillStyle = '#0b1024'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(65,240,255,.4)'; g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeRect(W * .06, H * .08, W * .88, H * .84); g.setLineDash([]); g.fillStyle = '#41f0ff'; g.font = `800 ${H * .085}px ${FB}`; g.textAlign = 'center'; g.fillText('CADRE LIBRE', W / 2, H * .42); g.fillStyle = '#cfe6ff'; g.font = `500 ${H * .06}px ${FB}`; g.fillText('votre photo apparaîtra ici', W / 2, H * .56); }, { parent: f, z: .02, glow: .7, ppu: 220 });
    GAL.frames.push(p); addD(f, 'cadre-galerie-p2p-' + (i + 1), { n: 10 });
    interactive(f, 'Comment exposer votre photo ici ?', () => openGallery());
  });
  GAL.info = panel(2.4, 2.5, () => { }, { x: 12.96, y: 2.6, z: -33.9, ry: -Math.PI / 2, glow: .9, ppu: 230 }); drawGalInfo(); addD(GAL.info, 'mode-d-emploi-galerie', { n: 8 });
  interactive(GAL.info, 'Comment exposer votre photo ici ?', () => openGallery());
  wallPanel(12.97, 4.75, -39.5, -Math.PI / 2, 7, .6, signDraw({ bg: null, fg: '#bfe4ff', title: 'GALERIE P2P · vos photos, du téléphone au mur, sans serveur' }), { transparent: true, glow: 1, name: 'titre-galerie-p2p', colors: [0x41f0ff] });
}
function drawGalInfo() {
  const t = GAL.info.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#0b1024'; g.fillRect(0, 0, W, H); g.strokeStyle = '#41f0ff'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.fillStyle = '#41f0ff'; g.font = `900 ${H * .07}px ${FT}`; g.textAlign = 'left'; g.fillText('EXPOSEZ VOTRE PHOTO', W * .07, H * .11);
  const steps = ['Connectez votre téléphone à la Télé Pair-à-Pair (mur de gauche).', 'Sur le téléphone, touchez l\'onglet « Photo ».', 'Choisissez ou prenez une photo, puis touchez « Envoyer ».', 'Elle apparaît dans un de ces cadres, envoyée directement de votre téléphone, sans serveur.'];
  let y = H * .2; g.font = `500 ${H * .046}px ${FB}`;
  steps.forEach((s, i) => {
    g.fillStyle = '#41f0ff'; g.beginPath(); g.arc(W * .11, y + H * .03, H * .033, 0, 7); g.fill(); g.fillStyle = '#06121a'; g.font = `900 ${H * .042}px ${FT}`; g.textAlign = 'center'; g.fillText(i + 1, W * .11, y + H * .045); g.textAlign = 'left';
    g.fillStyle = '#e8f2ff'; g.font = `500 ${H * .046}px ${FB}`; y = wrapFill(g, s, W * .19, y + H * .045, W * .74, H * .058) + H * .03;
  });
  g.fillStyle = '#ffd400'; g.font = `700 ${H * .044}px ${FB}`; g.fillText(`Photos reçues : ${GAL.count}`, W * .07, H * .93);
  t.needsUpdate = true;
}
function wrapFill(g, text, x, y, maxW, lh) { const words = text.split(' '); let line = ''; for (const w of words) { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = tt; } if (line) g.fillText(line, x, y); return y; }
function openGallery() { openOv('ovGal'); $('#galCount').textContent = GAL.count ? `${GAL.count} photo${GAL.count > 1 ? 's' : ''} reçue${GAL.count > 1 ? 's' : ''} pendant cette visite.` : 'Aucune photo reçue pour l\'instant : soyez le premier !'; }
function galleryAdd(p, blob, size) {
  const url = URL.createObjectURL(blob); const img = new Image();
  img.onload = () => {
    const fr = GAL.frames[GAL.next++ % GAL.frames.length]; if (!fr.parent) return;
    const t = fr.userData.tex, g = t.g, W = t.c.width, H = t.c.height; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const s = Math.max(W / img.width, (H * .86) / img.height), w = img.width * s, h = img.height * s; g.drawImage(img, (W - w) / 2, (H * .86 - h) / 2, w, h);
    g.fillStyle = '#0b1024'; g.fillRect(0, H * .86, W, H * .14); g.fillStyle = p.color; g.font = `800 ${H * .05}px ${FB}`; g.textAlign = 'left'; g.fillText(`${p.name} · ${fmtBytes(size)} · reçue en pair-à-pair`, W * .03, H * .94);
    t.needsUpdate = true; URL.revokeObjectURL(url); GAL.count++; drawGalInfo();
    const wp = fr.getWorldPosition(V3()); confetti(wp, 30, 2);
    hostSend(p.conn, { t: 'ack', what: 'photo', ok: true });
    floppySay(T('p2p.photo').replace('{nom}', p.name), { prio: true });
  };
  img.onerror = () => { URL.revokeObjectURL(url); hostSend(p.conn, { t: 'ack', what: 'photo', ok: false, reason: 'Image illisible.' }); };
  img.src = url;
}

/* ---------- boucle de la salle ---------- */
let snDrawT = 0;
function updateComm(dt, t) {
  if (!SN.c) return;
  updateSnake(dt); updateHost(dt); updateSwarm(dt, t);
  const vis = curRoom === 'comm' || curOv === 'ovTv';
  if (vis) { snDrawT -= dt; if (snDrawT <= 0) { snDrawT = 1 / 30; snDraw(); } }
  if (COMM.amb) COMM.amb.material.opacity = .3 + Math.sin(t * 2) * .08 + (SN.state === 'play' ? .15 : 0);
  if (curOv === 'ovTv') { tvT -= dt; if (tvT <= 0) { tvT = .5; tvPanel(); } }
  if (curRoom === 'comm' && HOST.status === 'off') hostInit();
}
let tvT = 0;
