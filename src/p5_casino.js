
/* =========================================================
   CASINO v2 : bonus, roulette, course à l'IA, marché, historique
   ========================================================= */

/* ---------- bonus (power-ups) ---------- */
const PW = {
  has: {}, dashT: 0, dashCd: 0, jumps: 0, dir: V3(),
  defs: {
    dj: { n: 'Double saut', d: 'Appuyez deux fois sur Espace.' },
    dash: { n: 'Dash', d: 'Touche C : une ruée fulgurante vers l\'avant.' },
    speed: { n: 'Jambes de GPU', d: 'Vous courez 45 % plus vite. Vous chauffez aussi.' },
    lowg: { n: 'Gravité de startup', d: 'Vous sautez plus haut et retombez lentement, comme une valorisation.' },
  },
  list() { return Object.keys(this.has).filter(k => this.has[k]).map(k => this.defs[k].n); },
  any() { return Object.values(this.has).some(Boolean); },
};
let bannerT = null;
function showBanner(small, big, sub = '', color = '#41f0ff') {
  const b = $('#banner'); b.style.setProperty('--bc', color);
  b.querySelector('small').textContent = small; b.querySelector('strong').textContent = big; b.querySelector('span').textContent = sub;
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), 3600);
}
function grantPower(id) {
  if (!id) { const miss = Object.keys(PW.defs).filter(k => !PW.has[k]); if (!miss.length) return null; id = pick(miss); }
  if (PW.has[id]) return null;
  PW.has[id] = true; updateChips(); sfx.jackpot(); flash('#41f0ff', .25, .8);
  const d = PW.defs[id]; showBanner('Bonus débloqué', d.n, d.d);
  setTimeout(() => floppySay(T('bonus.' + id), { prio: true }), 1200);
  return id;
}
function tryDash() {
  if (!PW.has.dash || PW.dashCd > 0 || state !== 'play' || cineActive) return;
  PW.dashT = .2; PW.dashCd = .9;
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  if (Math.abs(f) + Math.abs(s) < .1) f = 1;
  PW.dir.set(fx * f + rx * s, 0, fz * f + rz * s).normalize();
  sfx.whoosh(); tone(500, .25, 'sawtooth', .05, 900);
  for (let i = 0; i < 12; i++) puff({ x: P.pos.x + rand(-.4, .4), y: P.pos.y - rand(.4, 1.5), z: P.pos.z + rand(-.4, .4), vx: -PW.dir.x * 6, vz: -PW.dir.z * 6, size: .35, grow: 1.5, life: .4, color: 0x41f0ff, drag: 3 });
}

/* ---------- effets ---------- */
const confTex = ctex(16, 16, g => { g.fillStyle = '#fff'; g.fillRect(2, 5, 12, 6); });
function confetti(p, n = 60, spread = 6) {
  const cols = [0xff3fb4, 0x41f0ff, 0xffd400, 0x5dff7a, 0xff8a2a, 0xffffff];
  for (let i = 0; i < n; i++) puff({ x: p.x, y: p.y, z: p.z, vx: rand(-spread, spread), vy: rand(3, 11), vz: rand(-spread, spread), size: rand(.08, .16), grow: 0, life: rand(1.6, 2.8), color: pick(cols), tex: confTex, add: false, g: -7, drag: 1.4 });
}
function coinShower(p, n = 40) {
  const gold = new THREE.Color(0xffc93a), g2 = new THREE.Color(0xffe58a);
  for (let i = 0; i < n; i++) spawnChunk(p.x + rand(-.3, .3), p.y, p.z + rand(-.2, .2), rand(-3, 3), rand(5, 10), rand(1, 5), .2, .04, .2, i % 3 ? gold : g2);
  for (let i = 0; i < 10; i++) setTimeout(() => sfx.coin(), i * 70);
}
function fireworks(p, n = 5) {
  for (let k = 0; k < n; k++) setTimeout(() => {
    const c = V3(p.x + rand(-3, 3), p.y + rand(3, 6), p.z + rand(-3, 3)); const col = pick([0xff3fb4, 0x41f0ff, 0xffd400, 0x5dff7a]);
    noise(.4, .3, 3000, 0, 1, 'highpass'); tone(rand(300, 600), .5, 'sine', .08, -200);
    for (let i = 0; i < 46; i++) { const v = V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(4, 7)); puff({ x: c.x, y: c.y, z: c.z, vx: v.x, vy: v.y, vz: v.z, size: .22, grow: -.4, life: rand(.9, 1.4), color: col, g: -3, drag: 1.2 }); }
    puff({ x: c.x, y: c.y, z: c.z, size: 3, grow: .5, life: .3, color: col });
  }, k * 380);
}

/* ---------- roulette ---------- */
const BETS = [
  { id: 'cred', t: '500 crédits Claude Code', d: 'Votre prochain refactor attendra.', c: '#d97757' },
  { id: 'hist', t: 'Votre historique Chrome de 2018', d: "Il sera affiché sur l'écran géant du casino.", c: '#4f7dff' },
  { id: 'life', t: "2 ans d'espérance de vie", d: 'Prélevés à la fin, comme toujours.', c: '#ff4d6d' },
  { id: 'quoi', t: 'Le droit de dire « Quoicoubeh »', d: "Définitif. Même à l'écrit. Même dans votre tête.", c: '#b45cff' },
  { id: 'tok', t: '1 jeton', d: 'La mise des gens raisonnables.', c: '#ffd400' },
  { id: 'soul', t: 'Votre âme', d: 'Proposée quand il ne vous reste plus rien.', c: '#ffffff' },
];
let rouSel = null; const ROU = { busy: false, spinning: false, red: 0 };
function betOk(b) { if (b.id === 'tok') return INV.tok > 0; if (b.id === 'soul') return !INV.soul; return !INV.used.has(b.id); }
function openRoulette() {
  if (ROU.busy) return; openOv('ovRou'); rouSel = null; $('#rouPull').disabled = true; $('#rouPull').classList.remove('pulled');
  $('#rouPot').textContent = 'Aucune mise'; $('#rouPot').classList.remove('full');
  const box_ = $('#rouBets'); box_.innerHTML = '';
  const others = BETS.filter(b => b.id !== 'soul' && betOk(b)).length;
  BETS.forEach((b, i) => {
    if (b.id === 'soul' && others > 0) return;
    const ok = betOk(b); const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'chipbet'; bt.disabled = !ok; bt.style.setProperty('--c', b.c); bt.style.animationDelay = i * .06 + 's';
    const ch = document.createElement('i'); ch.className = 'chipv'; ch.textContent = b.id === 'tok' ? '1' : b.id === 'cred' ? '500' : b.id === 'life' ? '2a' : b.id === 'hist' ? '2018' : b.id === 'quoi' ? 'Q?' : '∞';
    const B = document.createElement('b'); B.textContent = censor(b.t); const S = document.createElement('span'); S.textContent = ok ? b.d : (b.id === 'tok' ? 'Plus de jetons.' : 'Déjà misé et perdu à jamais.');
    bt.append(ch, B, S);
    bt.onclick = () => { rouSel = b; box_.querySelectorAll('.chipbet').forEach(x => x.classList.remove('sel')); bt.classList.add('sel'); $('#rouPull').disabled = false; const pt = $('#rouPot'); pt.textContent = censor(b.t); pt.classList.remove('full'); void pt.offsetWidth; pt.classList.add('full'); sfx.coin(); };
    box_.append(bt);
  });
  if (!BETS.some(betOk)) { const p = document.createElement('p'); p.textContent = "Vous n'avez plus rien à parier. Félicitations, vous êtes le client idéal."; box_.append(p); }
}
$('#rouPull').addEventListener('click', async () => { if (!rouSel) return; const b = rouSel; $('#rouPull').classList.add('pulled'); sfx.lever(); await rsleep(.45); closeOv(); spinRoulette(b); });
function applyBet(b) {
  if (b.id === 'tok') INV.tok--; else INV.used.add(b.id);
  if (b.id === 'cred') INV.cred = 0;
  if (b.id === 'hist') { INV.hist = true; BOARD.hist = true; drawBoard(); }
  if (b.id === 'life') INV.life -= 2;
  if (b.id === 'quoi') INV.quoi = false;
  if (b.id === 'soul') INV.soul = true;
  updateInv();
}
function pickSeg() {
  const r = Math.random();
  if (r < .2) return pick([2]);           // perdu
  if (r < .4) return pick([0, 0, 7]);     // NFT
  if (r < .66) return pick([1, 1, 6]);    // jetons
  return pick([3, 4, 5]);                 // bonus
}
async function spinRoulette(b) {
  if (ROU.busy || !EX.disc.parent) return; ROU.busy = true; applyBet(b);
  cineStart();
  await camTo(V3(1.7, 3.9, -55.3), V3(0, 4.25, -62.3), 1.2);
  await animate(.28, k => { EX.lever.rotation.x = k * 1.2; }); addShake(.15); animate(.8, k => { EX.lever.rotation.x = 1.2 * (1 - easeOut(k)); });
  ROU.spinning = true; sfx.whoosh();
  const idx = pickSeg(), st = Math.PI * 2 / SEG.length, r0 = EX.disc.rotation.z, base = r0 - (r0 % (Math.PI * 2));
  const r1 = base + Math.PI * 2 * 8 + idx * st + rand(-st * .3, st * .3);
  let lastSeg = -1; const rimP = V3();
  await animate(5.8, (k) => {
    EX.disc.rotation.z = r0 + (r1 - r0) * k;
    const s = Math.floor((EX.disc.rotation.z + st / 2) / st);
    if (s !== lastSeg) { lastSeg = s; tone(1800 + k * 900, .025, 'square', .05); EX.ptr.rotation.z = Math.PI + .45; }
    EX.ptr.rotation.z = lerp(EX.ptr.rotation.z, Math.PI, .22);
    if (Math.random() < (1 - k) * .7) { const a = rand(0, 6.3); EX.disc.parent.localToWorld(rimP.set(Math.cos(a) * 2.4, Math.sin(a) * 2.4, .2)); puff({ x: rimP.x, y: rimP.y, z: rimP.z, vx: rand(-2, 2), vy: rand(0, 3), vz: rand(1, 3), size: .1, grow: 0, life: .5, color: 0xffd060, g: -8, drag: .5 }); }
  }, t => 1 - Math.pow(1 - t, 4));
  ROU.spinning = false;
  const seg = SEG[idx]; const top = V3(0, 7.2, -61.4);
  animate(.9, (k, raw) => { EX.disc.material.emissiveIntensity = .45 + Math.sin(raw * 40) * .5 * (1 - raw); });
  addShake(.3); animate(.45, k => { camera.fov = 70 - Math.sin(k * Math.PI) * 7; camera.updateProjectionMatrix(); }, linear);
  if (seg.k === 'lose') { sfx.lose(); ROU.red = 2.2; flash('#ff2040', .25, .7); showBanner('La maison gagne', 'PERDU', censor(`Votre mise (« ${b.t} ») appartient désormais au casino.`), '#ff4d6d'); }
  else if (seg.k === 'tok') { INV.tok += seg.v; sfx.jackpot(); coinShower(V3(0, 1.4, -60.9), 18 + seg.v * 4); confetti(top, 70); showBanner('Gagné', `+${seg.v} jeton${seg.v > 1 ? 's' : ''}`, 'À rejouer ici, à la Course à l\'IA ou au Marché de Prédiction.', '#ffd400'); }
  else if (seg.k === 'nft') { const n = awardNFT(seg.rare); sfx.win(); confetti(top, 90); showBanner(seg.rare ? 'NFT rare' : 'NFT de 2021', n, 'Valeur estimée : 0,00 €. Il est accroché dans la galerie, à droite.', '#b45cff'); }
  else { confetti(top, 110); fireworks(V3(0, 6, -60), 3); const got = grantPower(seg.pw || null); if (!got) { INV.tok += 2; showBanner('Bonus déjà possédé', '+2 jetons', 'Compensation généreuse de la maison.', '#41f0ff'); } }
  updateInv();
  await sleep(2.6);
  if (b.id === 'hist') { await camTo(V3(-7.4, 4.2, -63), V3(-12.9, 4.3, -63), 1.6); await sleep(4.2); }
  await cineEnd(); ROU.busy = false;
  const mk = { cred: 'credits', hist: 'historique', life: 'esperance_de_vie', quoi: 'quoicoubeh', soul: 'ame' }[b.id];
  if (mk) setTimeout(() => floppySay(T('mise.' + mk), { prio: true }), 400);
}
const NFT_A = ['Triste', 'Pixelisé', 'Fatigué', 'Incompris', 'Liquide', 'Déprécié', 'Mélancolique', 'Rare'], NFT_N = ['Caillou', 'Singe flou', 'Grenouille', 'Pingouin', 'Fantôme', 'Toast', 'Champignon', 'Cactus'];
function awardNFT(rare) {
  INV.nft++; const name = `#${irand(1000, 9999)} ${pick(NFT_N)} ${rare ? 'Légendaire' : pick(NFT_A)}`;
  const f = EX.nfts.find(x => !x.filled && x.p.parent);
  if (f) {
    f.filled = true; const t = f.p.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
    const pal = [`hsl(${irand(0, 360)},70%,60%)`, `hsl(${irand(0, 360)},60%,35%)`, `hsl(${irand(0, 360)},80%,75%)`, '#111'];
    g.fillStyle = rare ? '#3a2a00' : '#1a1424'; g.fillRect(0, 0, W, H); const n = 12, s = W * .7 / n, ox = W * .15, oy = H * .08;
    for (let y = 0; y < n; y++) for (let x = 0; x < n / 2; x++) { if (Math.random() < (Math.abs(x - n / 2) < 4 && y > 1 && y < n - 1 ? .7 : .25)) { g.fillStyle = pick(pal); g.fillRect(ox + x * s, oy + y * s, s, s); g.fillRect(ox + (n - 1 - x) * s, oy + y * s, s, s); } }
    g.fillStyle = '#fff'; g.fillRect(ox + 3 * s, oy + 4 * s, s, s); g.fillRect(ox + 8 * s, oy + 4 * s, s, s);
    g.fillStyle = rare ? '#ffd400' : '#e8e2f0'; g.font = `800 ${H * .062}px ${FB}`; g.textAlign = 'center'; g.fillText(name, W / 2, H * .88); g.fillStyle = '#ff4d6d'; g.font = `700 ${H * .05}px ${FM}`; g.fillText('valeur : 0,00 €', W / 2, H * .95);
    t.needsUpdate = true;
    const wp = f.p.getWorldPosition(V3()); confetti(wp, 40, 3);
  }
  return name;
}

/* ---------- marché de prédiction ---------- */
const MARKETS = [
  { q: 'Le Soleil se lèvera-t-il demain ?', o: 51, n: 49, ro: ['Résolu OUI. Gain : 1,96 jeton, arrondi à 1. Frais de plateforme : 1 jeton. Bilan : zéro. Bravo.', 0], rn: ['Résolu… OUI. Vous avez perdu, mais quelle audace.', -1] },
  { q: 'Votre ex répondra-t-il à votre message de 2031 ?', o: 1, n: 99, ro: ['Il a répondu « ok ». Le marché considère que ça compte. Vous gagnez 5 jetons !', 5], rn: ['Résolu NON. Évidemment. Gain : 1 jeton.', 1] },
  { q: 'La Bulle IA éclatera-t-elle cette année ?', o: 3, n: 97, ro: ["Pari enregistré. Résolution : dès que quelqu'un s'en charge. Salle 4, à tout hasard.", 0], rn: ['Résolu NON par un comité indépendant composé de la Bulle elle-même. Gain : 1 jeton.', 1] },
  { q: 'Flopy a-t-il vraiment six doigts ?', o: 72, n: 28, ro: ['Résolu OUI. Flopy a compté lui-même. Six. Comme tout le monde. Gain : 1 jeton.', 1], rn: ['Flopy est vexé. Pari annulé, jeton confisqué.', -1] },
  { q: 'Ce pari est-il un bon investissement ?', o: 50, n: 50, ro: ['Non.', -1], rn: ['Non plus.', -1] },
  { q: 'Le musée sera-t-il détruit avant la fin de votre visite ?', o: 99, n: 1, ro: ['Résolution en attente. Le marché vous encourage à… accélérer les choses.', 0], rn: ['Courageux. Résolution en attente. Le marché ricane.', 0] },
  { q: 'Le prochain jeu très attendu sortira-t-il avant 2047 ?', o: 4, n: 96, ro: ['Repoussé à 2048. Perdu.', -1], rn: ['Résolu NON. Gain : 1 jeton et une profonde tristesse.', 1] },
  { q: 'Une IA gagnera-t-elle la Course à l\'IA ?', o: 100, n: 0, ro: ['Résolu OUI. Toutes les concurrentes sont des IA. Gain : 1 jeton, et un sentiment de vide.', 1], rn: ['Pari rejeté : même le marché a des limites.', 0] },
  { q: 'Votre plante survivra-t-elle à la semaine ?', o: 12, n: 88, ro: ['Elle a survécu ! Elle était en plastique. Gain : 4 jetons.', 4], rn: ['Résolu NON. Paix à ses feuilles. Gain : 1 jeton.', 1] },
];
const MK = { cards: [], raf: 0 };
function openMarket() {
  openOv('ovMk'); $('#mkTok').textContent = INV.tok;
  const tk = $('#mkTick'); tk.textContent = MARKETS.map(m => `${m.q}  OUI ${m.o}¢ · NON ${m.n}¢`).join('     ◆     ');
  const L = $('#mkList'); L.innerHTML = ''; MK.cards = [];
  [...MARKETS].sort(() => Math.random() - .5).slice(0, 4).forEach((m, i) => mkCard(L, m, i));
  cancelAnimationFrame(MK.raf); let last = 0;
  const tick = (now) => { if (curOv !== 'ovMk') return; MK.raf = requestAnimationFrame(tick); if (now - last < 90) return; last = now; MK.cards.forEach(mkDraw); };
  MK.raf = requestAnimationFrame(tick);
}
function mkCard(L, m, i) {
  const c = document.createElement('div'); c.className = 'mcard'; c.style.animationDelay = i * .08 + 's';
  c.innerHTML = '<div class="face front"><p class="q"></p><canvas width="360" height="90"></canvas><div class="mbtns"><button type="button" class="oui"><b>OUI</b><span></span></button><button type="button" class="non"><b>NON</b><span></span></button></div></div><div class="face back"><div class="flick">…</div><p class="res"></p><div class="gain"></div><button type="button" class="again">Nouveau marché</button></div>';
  c.querySelector('.q').textContent = m.q;
  const st = { m, c, cv: c.querySelector('canvas'), hist: Array.from({ length: 50 }, () => m.o), v: m.o };
  for (let k = 0; k < 50; k++) st.hist[k] = clamp(m.o + Math.sin(k * .4) * 6 + rand(-4, 4), 1, 99);
  c.querySelector('.oui').onclick = () => mkBet(st, 'oui'); c.querySelector('.non').onclick = () => mkBet(st, 'non');
  c.querySelector('.again').onclick = () => { const nm = pick(MARKETS.filter(x => !MK.cards.some(s => s.m === x))) || pick(MARKETS); const nc = document.createElement('div'); c.replaceWith(nc); MK.cards.splice(MK.cards.indexOf(st), 1); mkCard({ append: el => nc.replaceWith(el) }, nm, 0); };
  L.append(c); MK.cards.push(st); mkDraw(st);
}
function mkDraw(st) {
  if (st.c.classList.contains('flip')) return;
  st.v = clamp(st.v + rand(-2.2, 2.2) + (st.m.o - st.v) * .08, 1, 99); st.hist.push(st.v); st.hist.shift();
  const g = st.cv.getContext('2d'), W = st.cv.width, H = st.cv.height; g.clearRect(0, 0, W, H);
  const up = st.hist[st.hist.length - 1] >= st.hist[0]; const col = up ? '#4dffa0' : '#ff4d6d';
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, up ? 'rgba(77,255,160,.35)' : 'rgba(255,77,109,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.beginPath(); st.hist.forEach((v, i) => { const x = i / (st.hist.length - 1) * W, y = H - 6 - v / 100 * (H - 12); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = gr; g.fill();
  const lv = st.hist[st.hist.length - 1]; g.fillStyle = col; g.beginPath(); g.arc(W - 4, H - 6 - lv / 100 * (H - 12), 5, 0, 7); g.fill();
  const o = Math.round(lv); st.c.querySelector('.oui span').textContent = o + '¢'; st.c.querySelector('.non span').textContent = (100 - o) + '¢';
}
async function mkBet(st, side) {
  if (INV.tok <= 0) { sfx.no(); st.c.classList.remove('nope'); void st.c.offsetWidth; st.c.classList.add('nope'); showBanner('Marché', 'Plus de jetons', 'Passez à la roulette : elle accepte d\'autres monnaies, plus intimes.', '#ff4d6d'); return; }
  INV.tok -= 1; updateInv(); $('#mkTok').textContent = INV.tok; sfx.coin();
  const [text, gain] = side === 'oui' ? st.m.ro : st.m.rn;
  st.c.classList.add('flip'); const fl = st.c.querySelector('.flick'), res = st.c.querySelector('.res'), gn = st.c.querySelector('.gain'); res.textContent = ''; gn.textContent = ''; gn.className = 'gain';
  for (let i = 0; i < 16; i++) { fl.textContent = i % 2 ? 'OUI' : 'NON'; fl.className = 'flick ' + (i % 2 ? 'y' : 'n'); tone(600 + i * 40, .03, 'square', .04); await rsleep(.06 + i * .012); }
  fl.textContent = 'RÉSOLU'; fl.className = 'flick done';
  res.textContent = text;
  if (gain >= 0) INV.tok += 1 + gain;
  updateInv(); $('#mkTok').textContent = INV.tok;
  if (gain > 0) { gn.textContent = `+${gain} jeton${gain > 1 ? 's' : ''}`; gn.classList.add('win'); sfx.jackpot(); domConfetti(st.c); }
  else if (gain === 0) { gn.textContent = 'Mise remboursée'; gn.classList.add('meh'); sfx.chime(2); }
  else { gn.textContent = 'Jeton perdu'; gn.classList.add('lose'); sfx.lose(); }
}
function domConfetti(el) {
  for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.className = 'conf'; s.style.left = rand(5, 95) + '%'; s.style.background = pick(['#ff3fb4', '#41f0ff', '#ffd400', '#5dff7a', '#fff']); s.style.animationDelay = rand(0, .3) + 's'; s.style.setProperty('--dx', rand(-60, 60) + 'px'); el.append(s); setTimeout(() => s.remove(), 1800); }
}

/* ---------- historique de navigation (grand écran du casino) ---------- */
const HIST2018 = [
  ['23:41', 'Comment faire un fidget spinner maison', 'tutos-bricolage.fr', '#ff8a2a'],
  ['23:52', 'Danse Fortnite tuto lent', 'videos-danse.com', '#b45cff'],
  ['00:07', 'Yanny ou Laurel : la VRAIE réponse', 'forum-audio.net', '#4f7dff'],
  ['00:31', 'Bitcoin à 6 000 €, acheter maintenant ?', 'crypto-conseils.biz', '#ffd400'],
  ['01:12', 'Rencontres célibataires à six doigts près de chez moi', 'amours-polydactyles.fr', '#ff3f7a'],
  ['01:13', 'Rencontres à six doigts (page 2)', 'amours-polydactyles.fr', '#ff3f7a'],
  ['01:58', 'Comment effacer son historique définitivement', 'aide-informatique.org', '#3ec28f'],
  ['01:59', 'Est-ce que ça marche vraiment ?', 'aide-informatique.org', '#3ec28f'],
];
function ellip(g, t, w) { if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
function drawHist(g, W, H) {
  g.fillStyle = '#f1f3f4'; g.fillRect(0, 0, W, H);
  // barre d'onglets et d'adresse
  g.fillStyle = '#dfe1e5'; g.fillRect(0, 0, W, H * .085);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(W * .02, H * .02, W * .24, H * .07, [12, 12, 0, 0]); g.fill();
  g.fillStyle = '#3c4043'; g.font = `600 ${H * .032}px ${FB}`; g.textBaseline = 'middle'; g.fillText('Historique', W * .05, H * .057);
  g.fillStyle = '#5f6368'; g.fillText('×', W * .24, H * .057);
  g.fillStyle = '#fff'; g.fillRect(0, H * .085, W, H * .075);
  g.fillStyle = '#f1f3f4'; g.beginPath(); g.roundRect(W * .09, H * .097, W * .82, H * .052, 99); g.fill();
  g.fillStyle = '#5f6368'; g.font = `500 ${H * .028}px ${FB}`; g.fillText('navigateur://historique', W * .12, H * .123);
  g.fillText('←  →  ⟳', W * .015, H * .123);
  // panneau latéral
  g.fillStyle = '#fff'; g.fillRect(0, H * .16, W * .22, H * .84);
  g.fillStyle = '#202124'; g.font = `700 ${H * .042}px ${FB}`; g.fillText('Historique', W * .025, H * .22);
  g.fillStyle = '#d3e3fd'; g.beginPath(); g.roundRect(W * .012, H * .26, W * .195, H * .055, 99); g.fill();
  g.fillStyle = '#0b57d0'; g.font = `600 ${H * .027}px ${FB}`; g.fillText('Historique de navigation', W * .03, H * .288);
  g.fillStyle = '#c5221f'; g.fillText('Effacer les données…', W * .03, H * .35);
  g.fillStyle = '#5f6368'; g.fillText('(désactivé par le casino)', W * .03, H * .39);
  // recherche
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(W * .26, H * .19, W * .7, H * .06, 99); g.fill();
  g.fillStyle = '#5f6368'; g.font = `500 ${H * .027}px ${FB}`; g.fillText('⌕  Rechercher dans l\'historique', W * .28, H * .22);
  // carte du jour
  const cx = W * .26, cw = W * .7, cy = H * .28, rowH = H * .074;
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx, cy, cw, H * .085 + rowH * HIST2018.length, 14); g.fill();
  g.fillStyle = '#202124'; g.font = `700 ${H * .03}px ${FB}`; g.fillText('Mardi 14 août 2018', cx + W * .02, cy + H * .045);
  HIST2018.forEach(([tm, title, dom, col], i) => {
    const y = cy + H * .085 + i * rowH + rowH / 2;
    if (i === 4 || i === 5) { g.fillStyle = 'rgba(255,63,122,.09)'; g.fillRect(cx + 6, y - rowH / 2 + 3, cw - 12, rowH - 6); }
    g.fillStyle = '#5f6368'; g.font = `500 ${H * .026}px ${FM}`; g.fillText(tm, cx + W * .02, y);
    g.fillStyle = col; g.beginPath(); g.arc(cx + W * .085, y, H * .018, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `800 ${H * .02}px ${FB}`; g.textAlign = 'center'; g.fillText(dom[0].toUpperCase(), cx + W * .085, y + 1); g.textAlign = 'left';
    g.fillStyle = '#202124'; g.font = `600 ${H * .028}px ${FB}`; const tw = cw * .69; const tt = ellip(g, title, tw); g.fillText(tt, cx + W * .11, y);
    g.fillStyle = '#5f6368'; g.font = `500 ${H * .022}px ${FB}`; g.textAlign = 'right'; g.fillText(ellip(g, dom, cw * .17), cx + cw - W * .015, y); g.textAlign = 'left';
  });
  // bandeau
  g.fillStyle = '#d0103a'; g.fillRect(0, H * .94, W, H * .06); g.fillStyle = '#fff'; g.font = `800 ${H * .03}px ${FT}`; g.textAlign = 'center'; g.fillText('MISE PERDUE À LA ROULETTE · AFFICHAGE PUBLIC OBLIGATOIRE', W / 2, H * .972); g.textAlign = 'left';
}

/* ---------- la Course à l'IA ---------- */
const RACERS = [
  { id: 'claude', n: 'Claude', c: '#d97757', tag: 'Très poli. Lit tout le règlement avant de partir.', coat: 0x8a5a3a,
    ev: [["Claude s'arrête pour demander si tout le monde va bien. Puis repart, poliment.", .25], ['Claude a lu tout le règlement de la course. Il optimise sa trajectoire !', 1.7]] },
  { id: 'chatgpt', n: 'ChatGPT', c: '#3ec28f', tag: 'Le favori du grand public. Parfois en pause.', coat: 0xf0ece4,
    ev: [['ChatGPT a atteint sa limite de messages. Réessayez dans trois heures.', .1], ['ChatGPT sort une nouvelle version en pleine course. Turbo !', 1.75]] },
  { id: 'gemini', n: 'Gemini', c: '#4f7dff', tag: 'Énorme mémoire. Se souvient de chaque caillou.', coat: 0x3a2a20,
    ev: [['Gemini génère une image du cheval au lieu de courir.', .3], ["Gemini lit deux millions de tokens de piste d'un coup. Il fonce !", 1.7]] },
  { id: 'grok', n: 'Grok', c: '#e8e8e8', tag: 'Imprévisible. Fait des blagues en courant.', coat: 0x1a1a1a,
    ev: [['Grok part débattre avec le public. Il ralentit.', .3], ['Grok fait une blague. Il est le seul à rire. Ça le motive !', 1.7]] },
  { id: 'mistral', n: 'Mistral', c: '#ff8a1f', tag: 'Élevé en France. Respecte la pause déjeuner.', coat: 0xa06a3a,
    ev: [['Mistral prend sa pause déjeuner. C\'est la loi.', .1], ['Mistral profite du vent du sud. Il s\'envole !', 1.75]] },
  { id: 'deepseek', n: 'DeepSeek', c: '#7a7aff', tag: 'Coûte dix fois moins cher. Court quand même.', coat: 0x6a6a72,
    ev: [['DeepSeek hésite devant la ligne. Il préfère ne pas commenter.', .3], ['DeepSeek court dix fois moins cher. Il double tout le monde !', 1.75]] },
];
const RACE = { busy: false, running: false, horses: [], sel: null, amt: 1, odds: [], t: 0, ev: [], order: [], done: null, boardT: 0, z0: -56.2, len: 14.6, dead: false };
function buildHorse(parent, x, z, coat, silk, name) {
  const g = grp(x, .965, z, parent, Math.PI); g.scale.setScalar(.62);
  const cm = mat(coat, { rough: .55 }), dk = mat(0x161210), sm = mat(new THREE.Color(silk).getHex(), { rough: .4 });
  const body = sph(.28, cm, 0, .62, 0, g, 18); body.scale.set(.78, .78, 1.55);
  const neck = cyl(.09, .14, .44, cm, 0, .8, .4, g, 12); neck.rotation.x = 1.0;
  const head = sph(.12, cm, 0, .93, .62, g, 14); head.scale.set(.8, .85, 1.75); head.rotation.x = .5;
  [-.05, .05].forEach(ex => { const e = new THREE.Mesh(new THREE.ConeGeometry(.03, .1, 6), cm); e.position.set(ex, 1.04, .52); g.add(e); });
  box(.04, .14, .36, dk, 0, .92, .34, g).rotation.x = 1.0;
  const tail = cyl(.03, .07, .4, dk, 0, .62, -.48, g, 8); tail.rotation.x = -.6;
  const legs = [];
  [[-.12, .26], [.12, .26], [-.12, -.28], [.12, -.28]].forEach(([lx, lz]) => { const l = grp(lx, .5, lz, g); cyl(.035, .03, .46, cm, 0, -.23, 0, l, 8); box(.07, .05, .09, dk, 0, -.47, .01, l); legs.push(l); });
  box(.32, .03, .38, sm, 0, .82, -.02, g);
  const jk = grp(0, .84, -.02, g); box(.15, .2, .12, sm, 0, .12, 0, jk); sph(.065, mat(0xe8c4a0), 0, .28, 0, jk, 10); const hel = sph(.07, sm, 0, .31, 0, jk, 10); hel.scale.y = .7;
  const lt = ctex(256, 64, (gg, W, H) => { gg.fillStyle = silk; gg.beginPath(); gg.roundRect(2, 6, W - 4, H - 12, 26); gg.fill(); gg.fillStyle = silk === '#e8e8e8' ? '#111' : '#fff'; gg.font = `900 ${H * .46}px ${FT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(name, W / 2, H / 2 + 2); });
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, depthWrite: false, transparent: true })); lab.scale.set(.9, .225, 1); lab.position.set(0, 1.75, 0); g.add(lab); lab.raycast = () => { };
  return { g, legs, jk };
}
function buildRace() {
  const g = grp(-9.2, 0, -63.9); EX.raceG = g;
  const wood = mat(0x3a1a0e, { rough: .45 }), gold = mat(0xc9a040, { metal: .85, rough: .25 });
  box(3.7, .9, 16.8, wood, 0, .45, 0, g); box(3.9, .07, 17, gold, 0, .925, 0, g);
  const ft = ctex(256, 1024, (gg, W, H) => {
    gg.fillStyle = '#0e5a33'; gg.fillRect(0, 0, W, H); for (let k = 0; k < 900; k++) { gg.fillStyle = `rgba(255,255,255,${rand(0, .04)})`; gg.fillRect(rand(0, W), rand(0, H), 2, 2); }
    gg.strokeStyle = 'rgba(255,255,255,.35)'; gg.lineWidth = 3; for (let i = 1; i < 6; i++) { gg.beginPath(); gg.setLineDash([18, 14]); gg.moveTo(W * i / 6, H * .06); gg.lineTo(W * i / 6, H * .95); gg.stroke(); }
    gg.setLineDash([]); gg.fillStyle = '#fff'; gg.fillRect(0, H * .935, W, 6);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { gg.fillStyle = (i + j) % 2 ? '#111' : '#fff'; gg.fillRect(i * W / 16, H * .03 + j * 10, W / 16, 10); }
    gg.fillStyle = 'rgba(255,255,255,.5)'; gg.font = `800 22px ${FT}`; gg.textAlign = 'center'; [.25, .5, .75].forEach(k => { gg.fillText(Math.round((1 - k) * 100) + ' %', W / 2, H * k); });
  });
  const felt = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 16.4), new THREE.MeshStandardMaterial({ map: ft, roughness: .9 })); felt.rotation.x = -Math.PI / 2; felt.position.y = .962; g.add(felt);
  [-1.85, 1.85].forEach(x => box(.06, .14, 16.4, gold, x, 1.03, 0, g));
  // arche d'arrivée
  const arch = grp(0, .96, -7.6, g);
  [-1.85, 1.85].forEach(x => cyl(.06, .06, 1.8, gold, x, .9, 0, arch, 10));
  panel(3.9, .42, (gg, W, H) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { gg.fillStyle = (i + j) % 2 ? '#111' : '#fff'; gg.fillRect(i * W / 24, j * H / 2, W / 24, H / 2); } gg.fillStyle = 'rgba(208,16,58,.92)'; gg.fillRect(W * .3, 0, W * .4, H); gg.fillStyle = '#fff'; gg.font = `900 ${H * .56}px ${FT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('ARRIVÉE', W / 2, H / 2 + 2); }, { parent: arch, y: 1.85, ppu: 140, double: true });
  // enseigne
  panel(3.9, 1.0, signDraw({ bg: '#14031a', fg: '#ffe38a', title: "LA COURSE À L'IA", sub: 'pariez sur votre modèle préféré', glow: '#ffb400', border: '#ffb400' }), { parent: g, x: 0, y: 2.6, z: 8.45, glow: 1.6, ppu: 150 });
  [-1.7, 1.7].forEach(x => cyl(.05, .05, 1.7, gold, x, 1.8, 8.45, g, 8));
  RACE.horses = RACERS.map((r, i) => ({ r, ...buildHorse(g, -1.46 + i * .584, 7.6, r.coat, r.c, r.n), d: 0, v: 0, base: 1, fin: 0, ef: 1, eft: 0, ph: rand(0, 6) }));
  addD(g, 'piste-de-la-course-a-l-ia', { col: true, n: 44, onBreak: () => { RACE.dead = true; } });
  interactive(g, "Parier sur la Course à l'IA", () => openRace());
}
function openRace() {
  if (RACE.busy || RACE.dead) return; openOv('ovRace');
  const raw = RACERS.map(() => rand(1.8, 7.5)); RACE.odds = raw.map(o => Math.round(o * 10) / 10);
  RACE.sel = null; RACE.amt = 1; renderRaceUI();
}
function renderRaceUI() {
  const L = $('#raceList'); L.innerHTML = '';
  RACERS.forEach((r, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rcard' + (RACE.sel === i ? ' sel' : ''); b.style.setProperty('--c', r.c); b.style.animationDelay = i * .05 + 's';
    b.innerHTML = '<i class="num"></i><span class="nm"></span><span class="tg"></span><span class="od"></span>';
    b.querySelector('.num').textContent = i + 1; b.querySelector('.nm').textContent = r.n; b.querySelector('.tg').textContent = r.tag; b.querySelector('.od').textContent = 'cote ×' + RACE.odds[i].toFixed(1).replace('.', ',');
    b.onclick = () => { RACE.sel = i; sfx.click(); renderRaceUI(); }; L.append(b);
  });
  const am = $('#raceAmt'); am.innerHTML = '';
  [1, 2, 3, 5].forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a + (a > 1 ? ' jetons' : ' jeton'); b.disabled = INV.tok < a; b.className = RACE.amt === a ? 'sel' : ''; b.onclick = () => { RACE.amt = a; sfx.coin(); renderRaceUI(); }; am.append(b); });
  const go = $('#raceGo'); const ok = RACE.sel !== null && INV.tok >= RACE.amt;
  go.disabled = !ok; go.textContent = INV.tok < 1 ? 'Plus de jetons' : RACE.sel === null ? 'Choisissez une IA' : `Lancer la course · ${RACE.amt} sur ${RACERS[RACE.sel].n}`;
  $('#raceGain').textContent = RACE.sel === null ? `Vous avez ${INV.tok} jeton${INV.tok > 1 ? 's' : ''}.` : `Gain possible : ${Math.round(RACE.amt * RACE.odds[RACE.sel])} jetons, et peut-être un bonus.`;
}
$('#raceGo').addEventListener('click', () => { if (RACE.sel === null || INV.tok < RACE.amt) return; closeOv(); runRace(); });
async function runRace() {
  RACE.busy = true; INV.tok -= RACE.amt; updateInv();
  const bet = RACE.sel, amt = RACE.amt; BOARD.mode = 'race';
  RACE.horses.forEach((h, i) => { h.d = 0; h.v = 0; h.fin = 0; h.ef = 1; h.eft = 0; h.base = .9 + (1 / RACE.odds[i]) * .55 + rand(-.05, .05); h.g.position.z = 7.6; });
  RACE.order = []; RACE.t = 0;
  const who = [...RACERS.keys()].sort(() => Math.random() - .5).slice(0, 4);
  RACE.ev = who.map((ri, k) => ({ t: 1.6 + k * 2 + rand(0, .8), ri, e: pick(RACERS[ri].ev) }));
  cineStart();
  await camTo(V3(-5.3, 2.4, -53.6), V3(-9.2, 1.2, -57.5), 1.4);
  for (const n of ['3', '2', '1']) { caption("Course à l'IA", n); sfx.chime(0); await sleep(.65); }
  caption("Course à l'IA", 'PARTEZ !'); noise(.25, .9, 2000, 0, 1, 'highpass'); sfx.boom(.3);
  await new Promise(res => { RACE.done = res; RACE.running = true; });
  const win = RACE.order[0]; const won = win === bet;
  const fin = V3(-9.2, 2.2, -71.5);
  if (won) { const pay = Math.round(amt * RACE.odds[bet]); INV.tok += pay; updateInv(); sfx.jackpot(); confetti(fin, 120, 5); fireworks(V3(-9.2, 3, -70), 6); showBanner('Victoire', `${RACERS[win].n} gagne !`, `Vous empochez ${pay} jetons.`, RACERS[win].c); }
  else { sfx.lose(); confetti(fin, 40, 4); showBanner('Arrivée', `${RACERS[win].n} gagne`, `${RACERS[bet].n} termine ${RACE.order.indexOf(bet) + 1}e. Le casino vous remercie.`, '#ff4d6d'); }
  caption("Course à l'IA", `Vainqueur : ${RACERS[win].n} !`);
  await sleep(2.8);
  if (won && Math.random() < .6) grantPower(null);
  await sleep(1.2); captionOff(); await cineEnd(); RACE.busy = false;
  setTimeout(() => { BOARD.mode = null; drawBoard(); }, 5000);
  floppySay(T(won ? 'course.gagne' : 'course.perdu'), { prio: true });
}
function updateRace(dt) {
  if (!RACE.running) return;
  RACE.t += dt; const t = RACE.t;
  for (const e of RACE.ev) if (!e.done && t > e.t) { e.done = true; const h = RACE.horses[e.ri]; h.ef = e.e[1]; h.eft = 1.5; caption('Commentaire en direct', e.e[0]); sfx.chime(e.e[1] > 1 ? 4 : 0); }
  let lead = null;
  RACE.horses.forEach((h, i) => {
    if (h.eft > 0) { h.eft -= dt; if (h.eft <= 0) h.ef = 1; }
    if (!h.fin) {
      const tv = h.base * (1 + .22 * Math.sin(t * (1.3 + i * .21) + h.ph)) * h.ef; h.v = lerp(h.v, tv, 1 - Math.exp(-dt * 3));
      h.d += h.v * dt / 10.5;
      if (h.d >= 1) { h.d = 1; h.fin = 1; RACE.order.push(i); if (RACE.order.length === 1) { sfx.boom(.4); puff({ x: h.g.getWorldPosition(V3()).x, y: 1.6, z: -71.5, size: 2, life: .4, color: 0xffffff }); } }
    }
    h.g.position.z = 7.6 - h.d * 15.1;
    const gal = h.fin ? 0 : h.v; h.ph += dt * gal * 14;
    h.legs.forEach((l, k) => { l.rotation.x = Math.sin(h.ph + (k % 2 ? Math.PI : 0) + (k > 1 ? .8 : 0)) * .7 * Math.min(1, gal); });
    h.jk.position.y = .84 + Math.abs(Math.sin(h.ph)) * .05 * Math.min(1, gal);
    if (!lead || h.d > lead.d) lead = h;
  });
  if (lead) { const lz = lead.g.getWorldPosition(V3()).z; camera.position.lerp(V3(-5.2, 2.3, lz + 3.4), 1 - Math.exp(-dt * 2.2)); _dummy.position.copy(camera.position); _dummy.lookAt(-9.2, 1.15, lz - 1.6); camera.quaternion.slerp(_dummy.quaternion, 1 - Math.exp(-dt * 3)); }
  RACE.boardT -= dt; if (RACE.boardT <= 0) { RACE.boardT = .12; drawBoard(); }
  if (RACE.order.length === RACERS.length || (RACE.order.length && t > (RACE.tFirst || (RACE.tFirst = t)) + 2.2)) { RACE.running = false; RACE.tFirst = 0; RACE.horses.forEach(h => { if (!h.fin) { h.fin = 1; RACE.order.push(RACE.horses.indexOf(h)); } }); drawBoard(); RACE.done && RACE.done(); }
}
function drawRaceBoard(g, W, H) {
  g.fillStyle = '#07040e'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffe38a'; g.font = `900 ${H * .075}px ${FT}`; g.textBaseline = 'alphabetic'; g.fillText(RACE.running ? "COURSE À L'IA · EN DIRECT" : "COURSE À L'IA · RÉSULTATS", W * .04, H * .12);
  const rows = RACE.running ? [...RACE.horses.keys()].sort((a, b) => RACE.horses[b].d - RACE.horses[a].d) : RACE.order;
  rows.forEach((i, k) => {
    const h = RACE.horses[i], r = RACERS[i], y = H * .2 + k * H * .125;
    g.fillStyle = '#1a1328'; g.fillRect(W * .04, y, W * .92, H * .1);
    g.fillStyle = r.c; g.fillRect(W * .04, y, W * .92 * Math.max(.02, h.d), H * .1);
    g.fillStyle = r.c === '#e8e8e8' && h.d > .3 ? '#111' : '#fff'; g.font = `800 ${H * .05}px ${FB}`; g.fillText(`${k + 1}. ${r.n}`, W * .06, y + H * .068);
    g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `700 ${H * .045}px ${FM}`; g.fillText('×' + (RACE.odds[i] || 0).toFixed(1).replace('.', ','), W * .94, y + H * .068); g.textAlign = 'left';
  });
}
