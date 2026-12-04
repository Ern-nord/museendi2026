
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
  wallPanel(0, 6.2, -45.73, 0, 7, 1.2, signDraw({ bg: '#14031a', fg: '#ff7ad1', title: 'SALLE 3 → PIRES INVENTIONS', sub: "sélectionnées par une IA perplexe", border: '#ff3fb4', glow: '#ff3fb4' }), { glow: .9, name: 'panneau-salle-3' });
  buildTV(); buildStoneQR(); buildPigeon(); buildModem(); buildBluetooth(); buildSwarm(); buildGallery();
  human({ x: -6.4, z: -44.4, ry: .5, v: 'tpose', name: 'visiteur-en-attente-de-connexion' });
  human({ x: -8.2, z: -36.6, ry: -Math.PI / 2, v: 'normal', shirt: 0x1f8a8a, name: 'telespectateur' });
}

/* ---------- la Télé Pair-à-Pair ---------- */
const SN = { c: null, g: null, tex: null, W: 40, H: 21, cell: 24, ox: 32, oy: 62, snakes: new Map(), food: [], state: 'idle', acc: 0, t: 0, parts: [], banner: null, dead: false, qr: null, qrUrl: '', kb: null, firstEat: false };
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
  panel(5.4, .7, signDraw({ bg: '#0b1024', fg: '#bfe4ff', title: 'LA TÉLÉ PAIR-À-PAIR', sub: 'votre téléphone devient la manette', border: '#41f0ff', glow: '#41f0ff' }), { parent: g, y: 6.25, z: .04, glow: .9, ppu: 140 });
  addD(g, 'tele-pair-a-pair', { col: true, n: 30, colors: [0x0c0d12, 0x41f0ff, 0xff3fb4], onBreak: () => { SN.dead = true; } });
  interactive(g, 'Allumer la Télé Pair-à-Pair', () => openTV());
  // canapé
  const s = grp(-8.9, 0, -38, world, -Math.PI / 2); const sm = mat(0x3a2a6a, { rough: .9 }), sl = mat(0x5b46a0, { rough: .85 });
  box(3.4, .45, 1.1, sm, 0, .32, 0, s); box(3.4, .9, .3, sm, 0, .75, -.45, s); [-1.65, 1.65].forEach(x => box(.3, .7, 1.1, sm, x, .5, 0, s));
  [-.8, .8].forEach(x => box(1.5, .2, .9, sl, x, .62, .05, s));
  addD(s, 'canape-de-salon', { col: true, n: 16 });
  plaqueStand(-9.6, -33.4, Math.PI * .75, 'La Télé Pair-à-Pair', '2046 · WebRTC, DTLS', "Scannez le QR code : votre téléphone se connecte directement à la télé. Le serveur ne fait que les présenter, comme un témoin de mariage.");
  snDraw();
}
function snCell(x, y) { return [SN.ox + x * SN.cell, SN.oy + y * SN.cell]; }
function snFree(x, y) { for (const s of SN.snakes.values()) if (s.body.some(b => b.x === x && b.y === y)) return false; return !SN.food.some(f => f.x === x && f.y === y); }
function snFood() {
  for (let i = 0; i < 200; i++) { const x = irand(1, SN.W - 2), y = irand(1, SN.H - 2); if (snFree(x, y)) { const gold = Math.random() < .12; SN.food.push({ x, y, gold, lab: gold ? 'DTLS' : pick(['SYN', 'ACK', 'JPEG', 'MP3', 'PING', '.zip', 'SDP', 'ICE']), t: 0 }); return; } }
}
function snAddPlayer(id, name, color, conn) {
  const s = { id, name, color, conn, body: [], dir: { x: 1, y: 0 }, next: [], alive: false, score: 0, best: 0, respawn: 0, flash: 0 };
  SN.snakes.set(id, s); if (SN.state === 'play') snSpawn(s); return s;
}
function snRemove(id) { SN.snakes.delete(id); if (!SN.snakes.size) { SN.state = 'idle'; SN.food = []; } }
function snSpawn(s) {
  for (let i = 0; i < 300; i++) {
    const y = irand(2, SN.H - 3), x = irand(5, SN.W - 6), d = Math.random() < .5 ? 1 : -1; const b = [0, 1, 2, 3].map(k => ({ x: x - k * d, y }));
    if (b.every(p => snFree(p.x, p.y))) { s.body = b; s.dir = { x: d, y: 0 }; s.next = []; s.alive = true; s.score = 0; s.flash = 1; return; }
  }
}
function snStart() {
  if (SN.dead || !SN.snakes.size) return;
  if (SN.state !== 'play') { SN.state = 'play'; SN.food = []; for (let i = 0; i < 3; i++) snFood(); for (const s of SN.snakes.values()) snSpawn(s); sfx.ok(); }
  else for (const s of SN.snakes.values()) if (!s.alive && s.respawn <= 0) snSpawn(s);
}
const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
function snDir(id, d) {
  const s = SN.snakes.get(id); const v = DIRS[d]; if (!s || !v) return;
  if (SN.state !== 'play') { snStart(); return; }
  if (!s.alive) { if (s.respawn <= 0) snSpawn(s); return; }
  const last = s.next.length ? s.next[s.next.length - 1] : s.dir;
  if (last.x === -v.x && last.y === -v.y) return; if (last.x === v.x && last.y === v.y) return;
  if (s.next.length < 3) s.next.push(v);
}
function snKill(s) {
  s.alive = false; s.respawn = 2.2; s.best = Math.max(s.best, s.score);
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
      SN.parts.push({ txt: f.gold ? '+3 chiffré' : 'ACK', x: px, y: py, vy: -60, life: .9, t: 0, c: '#fff' });
      sfx.coin(); if (s.conn) hostSend(s.conn, { t: 'buzz', ms: f.gold ? 90 : 35 });
      if (!SN.firstEat) { SN.firstEat = true; floppySay(T('snake.premier')); }
    } else s.body.pop();
  }
}
function updateSnake(dt) {
  SN.t += dt;
  if (SN.state === 'play') {
    for (const s of SN.snakes.values()) if (!s.alive && s.respawn > 0) { s.respawn -= dt; }
    let best = 0; for (const s of SN.snakes.values()) best = Math.max(best, s.score);
    const rate = 7.5 + Math.min(6, best * .22); SN.acc += dt;
    if (SN.acc > 1 / rate) { SN.acc = 0; snStep(); }
  }
  for (let i = SN.parts.length - 1; i >= 0; i--) { const p = SN.parts[i]; p.t += dt; if (p.t > p.life) SN.parts.splice(i, 1); else { p.x += (p.vx || 0) * dt; p.y += p.vy * dt; } }
}
function snRound(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function snDraw() {
  const g = SN.g, W = 1024, H = 576, t = SN.t;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0620'); bg.addColorStop(1, '#16052a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (SN.dead) { g.fillStyle = '#222'; g.fillRect(0, 0, W, H); return; }
  // grille synthwave
  g.strokeStyle = 'rgba(255,63,180,.12)'; g.lineWidth = 1;
  for (let x = 0; x <= SN.W; x++) { g.beginPath(); g.moveTo(SN.ox + x * SN.cell, SN.oy); g.lineTo(SN.ox + x * SN.cell, SN.oy + SN.H * SN.cell); g.stroke(); }
  for (let y = 0; y <= SN.H; y++) { g.beginPath(); g.moveTo(SN.ox, SN.oy + y * SN.cell); g.lineTo(SN.ox + SN.W * SN.cell, SN.oy + y * SN.cell); g.stroke(); }
  g.strokeStyle = '#41f0ff'; g.lineWidth = 3; g.shadowColor = '#41f0ff'; g.shadowBlur = 12; g.strokeRect(SN.ox - 2, SN.oy - 2, SN.W * SN.cell + 4, SN.H * SN.cell + 4); g.shadowBlur = 0;
  // en-tête
  g.fillStyle = '#e8f6ff'; g.font = `900 26px ${FT}`; g.textBaseline = 'middle'; g.fillText('SNAKE PAIR-À-PAIR', 32, 30);
  g.font = `600 14px ${FM}`; g.fillStyle = HOST.status === 'online' ? '#5dff7a' : HOST.status === 'offline' ? '#ff8a8a' : '#ffd400';
  const st = HOST.status === 'online' ? `● P2P en ligne · ${HOST.players.size} manette${HOST.players.size > 1 ? 's' : ''}${HOST.rtt != null ? ` · ${HOST.rtt} ms` : ''} · ${HOST.ctype}` : HOST.status === 'offline' ? '● hors-ligne · clavier uniquement' : '● connexion au réseau P2P…';
  g.textAlign = 'right'; g.fillText(st, W - 32, 30); g.textAlign = 'left';
  // mode attente : grand QR code
  if (SN.state !== 'play') {
    g.fillStyle = 'rgba(10,6,32,.88)'; g.fillRect(SN.ox, SN.oy, SN.W * SN.cell, SN.H * SN.cell);
    const qs = 330, qx = 92, qy = 120;
    snRound(g, qx - 14, qy - 14, qs + 28, qs + 28, 22); g.fillStyle = '#fff'; g.fill();
    if (SN.qr && HOST.status === 'online') g.drawImage(SN.qr, qx, qy, qs, qs);
    else { g.fillStyle = '#0b0b14'; g.font = `700 20px ${FB}`; g.textAlign = 'center'; g.fillText(HOST.status === 'offline' ? 'P2P indisponible ici' : 'Génération du QR…', qx + qs / 2, qy + qs / 2 - 14); g.font = `500 15px ${FB}`; g.fillText(HOST.status === 'offline' ? 'ouvrez le musée en ligne' : 'connexion au réseau', qx + qs / 2, qy + qs / 2 + 14); g.textAlign = 'left'; }
    const tx = 500; g.fillStyle = '#ffffff'; g.font = `900 34px ${FT}`; g.fillText('Votre téléphone', tx, 150); g.fillText('est la manette', tx, 192);
    g.font = `600 19px ${FB}`; g.fillStyle = '#cfe6ff';
    ['1. Scannez le QR code', '2. La manette s\'ouvre dans le navigateur', '3. Téléphone et télé se parlent en direct', '    (WebRTC chiffré, aucun serveur au milieu)', '4. Appuyez sur ▶ pour jouer, jusqu\'à 4'].forEach((l, i) => g.fillText(l, tx, 246 + i * 32));
    const pl = [...SN.snakes.values()];
    g.font = `700 16px ${FM}`;
    if (pl.length) pl.forEach((s, i) => { g.fillStyle = s.color; g.fillText(`● ${s.name}${s.conn ? '' : ' (clavier)'} prêt`, tx, 420 + i * 24); });
    else { g.fillStyle = '#8f88a8'; g.fillText(HOST.status === 'offline' ? 'Clavier : Entrée pour jouer (télé ouverte)' : 'En attente d\'une manette…', tx, 420); }
    if (pl.length) { g.fillStyle = `rgba(255,212,0,${.6 + Math.sin(t * 5) * .4})`; g.font = `800 18px ${FB}`; g.fillText('Appuyez sur ▶ pour lancer la partie', tx, 530); }
  } else {
    // paquets
    SN.food.forEach(f => {
      f.t += 1 / 60; const [x, y] = snCell(f.x, f.y); const p = 1 + Math.sin(t * 6 + f.x) * .12;
      g.save(); g.translate(x + 12, y + 12); g.scale(p, p); g.shadowColor = f.gold ? '#ffd400' : '#ff3fb4'; g.shadowBlur = 16;
      g.fillStyle = f.gold ? '#ffd400' : '#ff3fb4'; snRound(g, -9, -9, 18, 18, 4); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `700 9px ${FM}`; g.textAlign = 'center'; g.fillText(f.lab, x + 12, y - 4); g.textAlign = 'left';
    });
    // serpents
    for (const s of SN.snakes.values()) {
      if (!s.body.length) continue;
      const a = s.alive ? 1 : .25; g.globalAlpha = a;
      s.body.forEach((b, i) => { const [x, y] = snCell(b.x, b.y); const k = 1 - i / (s.body.length + 4); g.fillStyle = s.color; g.shadowColor = s.color; g.shadowBlur = i === 0 ? 18 : 8; snRound(g, x + 2 + (1 - k) * 3, y + 2 + (1 - k) * 3, 20 - (1 - k) * 6, 20 - (1 - k) * 6, 6); g.fill(); });
      g.shadowBlur = 0;
      const [hx, hy] = snCell(s.body[0].x, s.body[0].y); g.fillStyle = '#0a0620'; g.fillRect(hx + 7 + s.dir.x * 3, hy + 7 + s.dir.y * 3, 4, 4); g.fillRect(hx + 13 + s.dir.x * 3, hy + 13 + s.dir.y * 3 - (s.dir.x ? 6 : 0), 4, 4);
      g.fillStyle = '#fff'; g.font = `700 11px ${FB}`; g.fillText(s.name, hx - 4, hy - 6);
      g.globalAlpha = 1;
      if (!s.alive && s.respawn > 0) { g.fillStyle = s.color; g.font = `800 13px ${FB}`; g.fillText(`connexion perdue… ${Math.ceil(s.respawn)}`, hx, hy + 36); }
    }
    // scores
    let x = 300; g.font = `800 15px ${FB}`;
    for (const s of SN.snakes.values()) { g.fillStyle = s.color; const txt = `${s.name} ${s.score}`; g.fillText(txt, x, 30); x += g.measureText(txt).width + 26; }
    if (SN.qr && HOST.status === 'online') { g.globalAlpha = .9; g.fillStyle = '#fff'; snRound(g, W - 112, H - 112, 96, 96, 10); g.fill(); g.drawImage(SN.qr, W - 106, H - 106, 84, 84); g.globalAlpha = 1; g.fillStyle = '#cfe6ff'; g.font = `600 11px ${FB}`; g.textAlign = 'right'; g.fillText('rejoindre', W - 116, H - 24); g.textAlign = 'left'; }
  }
  // particules et textes
  SN.parts.forEach(p => { const a = 1 - p.t / p.life; g.globalAlpha = a; g.fillStyle = p.c; if (p.txt) { g.font = `800 14px ${FB}`; g.fillText(p.txt, p.x, p.y); } else g.fillRect(p.x - 2, p.y - 2, 4, 4); });
  g.globalAlpha = 1;
  // bandeau de message reçu
  if (SN.banner && SN.banner.t < 6) {
    SN.banner.t += 1 / 60; const b = SN.banner, a = Math.min(1, b.t * 4, (6 - b.t) * 2);
    g.globalAlpha = a; g.fillStyle = 'rgba(10,6,32,.92)'; snRound(g, 80, H - 96, W - 260, 62, 14); g.fill(); g.strokeStyle = b.color; g.lineWidth = 2; g.stroke();
    g.fillStyle = b.color; g.font = `800 13px ${FM}`; g.fillText(`MESSAGE P2P · ${b.name}`, 100, H - 76);
    g.fillStyle = '#fff'; g.font = `600 19px ${FB}`; g.fillText(ellip(g, b.text, W - 310), 100, H - 50); g.globalAlpha = 1;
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
  else if (d.t === 'start') snStart();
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
  if (hostT > 2 && HOST.players.size) { hostT = 0; const ts = performance.now(); for (const p of HOST.players.values()) { const s = SN.snakes.get(p.conn.peer); hostSend(p.conn, { t: 'ping', ts }); hostSend(p.conn, { t: 'state', score: s ? s.score : 0, best: s ? s.best : 0, alive: !!(s && s.alive), playing: SN.state === 'play', rtt: HOST.rtt, link: HOST.ctype, players: HOST.players.size }); } }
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
  $('#tvStatus').textContent = st === 'online' ? 'En ligne, prête à recevoir des manettes' : st === 'offline' ? 'Pair-à-pair indisponible ici (clavier seulement)' : 'Connexion au réseau pair-à-pair…';
  $('#tvLink').textContent = HOST.players.size ? HOST.ctype : '—';
  $('#tvRtt').textContent = HOST.rtt != null ? HOST.rtt + ' ms' : '—';
  $('#tvBytes').textContent = `↓ ${fmtBytes(HOST.bytesIn)} · ↑ ${fmtBytes(HOST.bytesOut)}`;
  const pl = $('#tvPlayers'); pl.innerHTML = '';
  if (!HOST.players.size) pl.textContent = 'aucune manette';
  for (const p of HOST.players.values()) { const d = document.createElement('div'); const sw = document.createElement('i'); sw.style.background = p.color; d.append(sw, `${p.name} · code ${p.code || '…'}`); pl.append(d); }
  const a = $('#tvLinkUrl'); if (HOST.url) { a.href = HOST.url; a.textContent = 'ouvrir la manette dans un onglet'; a.hidden = false; } else a.hidden = true;
}
$('#tvKb').addEventListener('click', () => { if (!SN.kb) { SN.kb = snAddPlayer('clavier', 'Clavier', COLORS[4], null); } snStart(); sfx.click(); });
$('#tvNew').addEventListener('click', () => { hostNewKey(); sfx.click(); tvPanel(); });
function tvKey(e) {
  const m = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }[e.code];
  if (m) { e.preventDefault(); if (!SN.kb) SN.kb = snAddPlayer('clavier', 'Clavier', COLORS[4], null); snDir('clavier', m); return true; }
  if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!SN.kb) SN.kb = snAddPlayer('clavier', 'Clavier', COLORS[4], null); snStart(); return true; }
  return false;
}

/* ---------- le QR code en pierre ---------- */
function buildStoneQR() {
  const g = grp(-7.6, 0, -31.7, world, .25);
  const qc = qrCanvas("STÈLE N°1 · env. 2019 av. J.-C.\nSi vous lisez ceci, le QR code en pierre marche encore. Bravo, archéologue.", 1, { ecl: 'L' });
  const tex = ctex(640, 900, (gg, W, H) => {
    gg.fillStyle = '#8d877c'; gg.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { gg.fillStyle = `rgba(${pick([40, 60, 200, 230])},${pick([40, 55, 190, 220])},${pick([35, 50, 180, 210])},${rand(.03, .12)})`; gg.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 4)); }
    gg.strokeStyle = 'rgba(40,36,30,.35)'; gg.lineWidth = 2; for (let i = 0; i < 18; i++) { gg.beginPath(); let x = rand(0, W), y = rand(0, H); gg.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rand(-40, 40); y += rand(-40, 40); gg.lineTo(x, y); } gg.stroke(); }
    gg.fillStyle = '#4a453c'; gg.font = `900 40px ${FT}`; gg.textAlign = 'center'; gg.fillText('ᚠ ᚢ ᚦ  ⊕  ᚨ ᚱ ᚲ', W / 2, 80);
    const n = qc.n + 4, s = Math.floor(520 / n), ox = (W - n * s) / 2, oy = 130;
    gg.fillStyle = '#a49e92'; gg.fillRect(ox - 10, oy - 10, n * s + 20, n * s + 20);
    for (let r = 0; r < qc.n; r++) for (let k = 0; k < qc.n; k++) if (qc.q.isDark(r, k)) { const x = ox + (k + 2) * s, y = oy + (r + 2) * s; gg.fillStyle = '#2a2620'; gg.fillRect(x, y, s, s); gg.fillStyle = 'rgba(0,0,0,.35)'; gg.fillRect(x, y, s, 2); gg.fillStyle = 'rgba(255,255,255,.12)'; gg.fillRect(x, y + s - 2, s, 2); }
    gg.fillStyle = '#3a352d'; gg.font = `800 30px ${FT}`; gg.fillText('STÈLE DE TRANSMISSION', W / 2, oy + n * s + 60); gg.font = `600 24px ${FB}`; gg.fillText('env. 2019 av. J.-C. · scannable', W / 2, oy + n * s + 100);
  });
  const sm = new THREE.MeshStandardMaterial({ map: tex, roughness: .95 }), side = mat(0x7d776c, { rough: .95 });
  const st = new THREE.Mesh(BOXG, [side, side, side, side, sm, side]); st.scale.set(1.5, 2.1, .38); st.position.y = 1.35; g.add(st);
  box(1.8, .3, .7, mat(0x6b665c, { rough: .95 }), 0, .15, 0, g);
  addD(g, 'stele-qr-code-en-pierre', { col: true, n: 26, colors: [0x8d877c, 0x6b665c, 0x2a2620] });
  plaqueStand(-5.9, -31.4, -.3, 'Le QR code en pierre', 'env. 2019 av. J.-C. · granit', "Premier support de partage de données sans fil connu. Débit : un message par siècle. Il fonctionne encore : sortez votre téléphone.");
  interactive(g, 'Examiner la stèle', () => floppySay(T('qr_pierre.scan'), { prio: true }));
}

/* ---------- le pigeon voyageur ---------- */
const PIG = { g: null, home: V3(), busy: false, wings: [] };
function buildPigeon() {
  const perch = grp(6.4, 0, -32.2); box(.12, 1.5, .12, mat(0x5a3d2b), 0, .75, 0, perch); box(1, .08, .08, mat(0x5a3d2b), 0, 1.5, 0, perch);
  addD(perch, 'perchoir', { n: 6 });
  const p = grp(6.4, 1.54, -32.2, world, .2); PIG.g = p; PIG.home.copy(p.position);
  const grey = mat(0x8a8f9a, { rough: .7 }), dk = mat(0x4a4f5a), irid = mat(0x4a8a7a, { metal: .4, rough: .35 });
  const body = sph(.16, grey, 0, .14, 0, p, 16); body.scale.set(.9, .85, 1.35);
  const neck = sph(.09, irid, 0, .27, .12, p, 12); neck.scale.set(1, 1.2, 1);
  sph(.075, dk, 0, .36, .16, p, 12);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(.02, .07, 6), mat(0xd8b070)); bk.rotation.x = Math.PI / 2; bk.position.set(0, .35, .25); p.add(bk);
  [-.04, .04].forEach(x => sph(.012, mat(0xff7a2a, { emissive: 0x401000 }), x, .38, .22, p, 6));
  box(.14, .03, .2, dk, 0, .12, -.27, p).rotation.x = .3;
  [-1, 1].forEach(sd => { const w = grp(sd * .12, .18, 0, p); const wm = sph(.13, grey, sd * .1, 0, -.02, w, 12); wm.scale.set(1.2, .25, 1.1); PIG.wings.push(w); });
  cyl(.018, .018, .08, mat(0xc0303a), .05, .02, .03, p, 8).rotation.z = Math.PI / 2;
  addD(p, 'pigeon-voyageur', { dyn: true, n: 8, colors: [0x8a8f9a, 0x4a8a7a] });
  plaqueStand(4.8, -31.6, .3, 'Le pigeon voyageur', 'Protocole PTP · Pigeon-To-Pigeon', "Latence : trois jours. Débit : une lettre. Perte de paquets : les faucons. Toujours plus fiable que le Wi-Fi des hôtels.");
  interactive(p, 'Envoyer un message par pigeon', () => pigeonFly());
}
async function pigeonFly() {
  if (PIG.busy || !PIG.g.parent) return; PIG.busy = true; const lost = Math.random() < .22;
  floppySay(T('pigeon.vol'), { prio: true }); tone(900, .15, 'sine', .08, -300); noise(.6, .2, 1200, 0, 1, 'bandpass');
  const c = V3(0, 5.2, -38), p0 = PIG.home.clone();
  await animate(1.2, k => { PIG.g.position.lerpVectors(p0, V3(4, 4.6, -35), easeInOut(k)); }, linear);
  await animate(lost ? 2.2 : 5, k => {
    const a = k * Math.PI * 2 * (lost ? .6 : 1) + .9;
    const tgt = lost ? V3(lerp(4, 0, k), lerp(4.6, 3.4, k), lerp(-35, -47, k)) : V3(c.x + Math.cos(a) * 8, c.y + Math.sin(k * 12) * .3, c.z + Math.sin(a) * 5.5);
    const dir = tgt.clone().sub(PIG.g.position); PIG.g.position.copy(tgt); if (dir.lengthSq() > 1e-6) PIG.g.rotation.y = Math.atan2(dir.x, dir.z);
    if (Math.random() < .03) noise(.15, .1, 1500, 0, 1, 'bandpass');
  }, linear);
  if (lost) { PIG.g.visible = false; floppySay(T('pigeon.perdu'), { prio: true }); await sleep(14); PIG.g.visible = true; PIG.g.position.set(0, 3.4, -47); }
  const p1 = PIG.g.position.clone();
  await animate(1.6, k => { PIG.g.position.lerpVectors(p1, PIG.home, easeInOut(k)); }, linear);
  PIG.g.rotation.y = .2; if (lost) floppySay(T('pigeon.retour'), { prio: true });
  tone(700, .2, 'sine', .07, -200); PIG.busy = false;
}

/* ---------- le modem 56k ---------- */
const MODEM = { leds: [], scr: null, busy: false };
function buildModem() {
  const g = grp(11.4, 0, -33.4, world, -Math.PI / 2);
  box(2.2, .08, 1, mat(0x6b4630), 0, .82, 0, g); [[-1, -.4], [1, -.4], [-1, .4], [1, .4]].forEach(([x, z]) => box(.07, .8, .07, mat(0x6b4630), x, .4, z, g));
  box(.9, .16, .55, mat(0xd8cfb8, { rough: .5 }), -.4, .94, 0, g);
  for (let i = 0; i < 7; i++) { const l = box(.04, .025, .02, new THREE.MeshStandardMaterial({ color: 0x401010, emissive: 0xff3030, emissiveIntensity: .1 }), -.7 + i * .1, .96, .28, g); MODEM.leds.push(l); }
  box(.6, .5, .5, mat(0xd8cfb8, { rough: .5 }), .6, 1.11, -.05, g);
  MODEM.scr = panel(.48, .36, () => { }, { parent: g, x: .6, y: 1.13, z: .205, glow: 1, ppu: 500 }); drawModem('Prêt.');
  box(.3, .08, .12, mat(0x222222), -.4, 1.06, -.1, g);
  addD(g, 'modem-56k', { col: true, n: 14 });
  plaqueStand(10.2, -35.4, -Math.PI / 2 + .4, 'Le modem 56k', '1998 · bruit compris', "Avant, Internet chantait en arrivant. Personne ne pouvait téléphoner pendant ce temps. C'était ça, la sobriété numérique.");
  interactive(g, 'Se connecter à Internet (1998)', () => modemPlay());
}
function drawModem(txt) { const t = MODEM.scr.userData.tex, g = t.g, W = t.c.width, H = t.c.height; g.fillStyle = '#04140a'; g.fillRect(0, 0, W, H); g.fillStyle = '#5dff7a'; g.font = `700 ${H * .1}px ${FM}`; wrapLines(g, txt, W * .88).forEach((l, i) => g.fillText(l, W * .06, H * .2 + i * H * .13)); t.needsUpdate = true; }
async function modemPlay() {
  if (MODEM.busy || !MODEM.scr.parent) return; MODEM.busy = true;
  const blink = animate(9, (k, raw) => { MODEM.leds.forEach((l, i) => l.material.emissiveIntensity = Math.random() < .5 ? 2.5 : .1); }, linear);
  drawModem('ATDT 3615 MUSEE…');
  [[697, 1209], [770, 1336], [852, 1477], [697, 1336], [941, 1336], [770, 1209]].forEach(([a, b], i) => { tone(a, .1, 'sine', .12, 0, i * .14); tone(b, .1, 'sine', .12, 0, i * .14); });
  await sleep(1.1); drawModem('Composition… Sonnerie…'); tone(440, .8, 'sine', .08, 0); tone(480, .8, 'sine', .08, 0);
  await sleep(1); drawModem('Négociation de la porteuse…');
  tone(2100, 1.2, 'sine', .1, 0); for (let i = 0; i < 4; i++) tone(2100, .05, 'square', .06, 0, .3 * i);
  await sleep(1.3); noise(.8, .25, 1800, 0, 3, 'bandpass'); tone(1650, .3, 'square', .05, 300, .2); tone(980, .4, 'sawtooth', .05, 400, .5);
  await sleep(.9); for (let i = 0; i < 6; i++) tone(rand(600, 2400), .12, 'square', .05, rand(-400, 400), i * .1);
  await sleep(.8); noise(2.2, .3, 3000, 0, .5, 'bandpass', 1200); drawModem('Connecté à 56 000 bit/s. Téléchargement de chat.jpg : 4 min restantes.');
  await blink; MODEM.leds.forEach(l => l.material.emissiveIntensity = .9);
  floppySay(T('modem.fin'), { prio: true }); MODEM.busy = false;
}

/* ---------- l'appairage Bluetooth ---------- */
const BT = { scr: [], busy: false };
function buildBluetooth() {
  const g = grp(8.6, 0, -43.4, world, -.5);
  cyl(.55, .65, 1.05, mat(0x1d2440, { metal: .5, rough: .4 }), 0, .52, 0, g, 24);
  [-.22, .22].forEach((x, i) => {
    const ph = grp(x, 1.2, 0, g); ph.rotation.y = i ? -.35 : .35; box(.2, .38, .05, mat(0x222428, { metal: .4, rough: .4 }), 0, 0, 0, ph);
    BT.scr.push(panel(.16, .26, () => { }, { parent: ph, z: .027, glow: 1, ppu: 700 }));
  });
  drawBT(0, 'Bluetooth', '#9ab'); drawBT(1, 'Bluetooth', '#9ab');
  addD(g, 'stand-bluetooth', { col: true, n: 12 });
  plaqueStand(10.3, -42, -1.1, "L'appairage Bluetooth", '1999 · ondes et patience', "Technologie permettant à deux appareils situés à 5 cm de ne pas se trouver. Nom inspiré d'un roi viking à la dent bleue. C'est vrai.");
  interactive(g, 'Appairer les deux téléphones', () => btPair());
}
function drawBT(i, txt, col) { const t = BT.scr[i].userData.tex, g = t.g, W = t.c.width, H = t.c.height; g.fillStyle = '#0a0f1e'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.font = `800 ${W * .13}px ${FB}`; g.textAlign = 'center'; wrapLines(g, txt, W * .86).forEach((l, k) => g.fillText(l, W / 2, H * .45 + k * W * .16)); t.needsUpdate = true; }
async function btPair() {
  if (BT.busy) return; BT.busy = true;
  for (let a = 0; a < 3; a++) {
    drawBT(0, 'Recherche…', '#41f0ff'); drawBT(1, 'Visible', '#41f0ff'); tone(1200, .08, 'sine', .06); await sleep(1);
    drawBT(0, 'Appairage…', '#ffd400'); drawBT(1, 'Code : 0000 ?', '#ffd400'); tone(1500, .08, 'sine', .06); await sleep(1);
    if (a < 2) { drawBT(0, 'Échec ✗', '#ff4d6d'); drawBT(1, 'Appareil introuvable', '#ff4d6d'); sfx.no(); if (a === 0) floppySay(T('bluetooth.echec')); await sleep(1.1); }
  }
  drawBT(0, 'Appairé ✓', '#5dff7a'); drawBT(1, 'Appairé ✓', '#5dff7a'); sfx.ok(); floppySay(T('bluetooth.ok'), { prio: true });
  await sleep(4); drawBT(0, 'Bluetooth', '#9ab'); drawBT(1, 'Bluetooth', '#9ab'); BT.busy = false;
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

/* ---------- la galerie P2P ---------- */
const GAL = { frames: [], next: 0 };
function buildGallery() {
  [-38.6, -42.6].forEach((z, i) => {
    const f = grp(12.95, 3.1, z, world, -Math.PI / 2); box(3, 2.3, .1, mat(0xc9a040, { metal: .8, rough: .3 }), 0, 0, -.04, f);
    const p = panel(2.75, 2.05, (g, W, H) => { g.fillStyle = '#0b1024'; g.fillRect(0, 0, W, H); g.fillStyle = '#41f0ff'; g.font = `800 ${H * .08}px ${FB}`; g.textAlign = 'center'; g.fillText('GALERIE P2P', W / 2, H * .38); g.fillStyle = '#cfe6ff'; g.font = `500 ${H * .055}px ${FB}`; g.fillText('Envoyez une photo depuis', W / 2, H * .55); g.fillText('l\'onglet Photo de la manette', W / 2, H * .64); }, { parent: f, z: .02, glow: .7, ppu: 220 });
    GAL.frames.push(p); addD(f, 'cadre-galerie-p2p-' + (i + 1), { n: 10 });
  });
  wallPanel(12.97, 4.75, -40.6, -Math.PI / 2, 7, .6, signDraw({ bg: null, fg: '#bfe4ff', title: 'GALERIE P2P · photos reçues de téléphone à musée, sans nuage' }), { transparent: true, glow: 1, name: 'titre-galerie-p2p', colors: [0x41f0ff] });
}
function galleryAdd(p, blob, size) {
  const url = URL.createObjectURL(blob); const img = new Image();
  img.onload = () => {
    const fr = GAL.frames[GAL.next++ % GAL.frames.length]; if (!fr.parent) return;
    const t = fr.userData.tex, g = t.g, W = t.c.width, H = t.c.height; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const s = Math.max(W / img.width, (H * .86) / img.height), w = img.width * s, h = img.height * s; g.drawImage(img, (W - w) / 2, (H * .86 - h) / 2, w, h);
    g.fillStyle = '#0b1024'; g.fillRect(0, H * .86, W, H * .14); g.fillStyle = p.color; g.font = `800 ${H * .05}px ${FB}`; g.fillText(`${p.name} · ${fmtBytes(size)} · reçu en pair-à-pair`, W * .03, H * .94);
    t.needsUpdate = true; URL.revokeObjectURL(url);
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
  if (PIG.busy) PIG.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 28) * .9);
  const vis = curRoom === 'comm' || curOv === 'ovTv';
  if (vis) { snDrawT -= dt; if (snDrawT <= 0) { snDrawT = 1 / 30; snDraw(); } }
  if (COMM.amb) COMM.amb.material.opacity = .3 + Math.sin(t * 2) * .08 + (SN.state === 'play' ? .15 : 0);
  if (curOv === 'ovTv') { tvT -= dt; if (tvT <= 0) { tvT = .5; tvPanel(); } }
  if (curRoom === 'comm' && HOST.status === 'off') hostInit();
}
let tvT = 0;
