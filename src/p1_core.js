import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import FLOPY_DEFAULT from './flopy.txt';
import POSTER_URL from './poster-lol.jpg'; // intégrée au paquet : aucune requête à part
import { Peer } from 'peerjs';
import qrcode from 'qrcode-generator';

/* =========================================================
   CORE : rendu, utilitaires, audio, destruction, effets
   ========================================================= */
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const linear = t => t;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches;
const FT = 'Unbounded, sans-serif', FB = 'Inter, sans-serif', FM = '"JetBrains Mono", monospace';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- rendu ---------- */
const DPR = Math.min(devicePixelRatio || 1, TOUCH ? 1.25 : 1.5);
let curDPR = DPR;
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
$('#stage').appendChild(renderer.domElement);
const canvas = renderer.domElement;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07060b);
scene.fog = new THREE.FogExp2(0x1b0f1e, 0.0085);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 1400);
camera.rotation.order = 'YXZ';
scene.add(camera);

const rtt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: TOUCH ? 0 : 4 });
const composer = new EffectComposer(renderer, rtt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.85, 0.42, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());
function onResize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', onResize); onResize();

const world = new THREE.Group(); world.name = 'world'; scene.add(world);   // solide, visé par les rayons
const deco = new THREE.Group(); scene.add(deco);                           // décor non visé (toiles, poussière)
const fxRoot = new THREE.Group(); scene.add(fxRoot);

scene.add(new THREE.HemisphereLight(0xe6e9ff, 0x2a1a22, .62));
const amb = new THREE.AmbientLight(0xffffff, 0.06); scene.add(amb);

/* ---------- matériaux et primitives ---------- */
const BOXG = new THREE.BoxGeometry(1, 1, 1);
const _mc = new Map();
function mat(color, o = {}) {
  const key = o.map ? null : color + '|' + JSON.stringify(o);
  if (key && _mc.has(key)) return _mc.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0.05,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
    transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1,
    side: o.side ?? THREE.FrontSide, flatShading: !!o.flat, wireframe: !!o.wire,
  });
  if (o.map) { m.map = o.map; if (o.emap) { m.emissiveMap = o.map; m.emissive = new THREE.Color(0xffffff); } }
  if (o.dw === false) m.depthWrite = false;
  if (key) _mc.set(key, m);
  return m;
}
function box(w, h, d, material, x = 0, y = 0, z = 0, parent = world) {
  const m = new THREE.Mesh(BOXG, material); m.scale.set(w, h, d); m.position.set(x, y, z); parent.add(m); return m;
}
function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, parent = world, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material); m.position.set(x, y, z); parent.add(m); return m;
}
function sph(r, material, x = 0, y = 0, z = 0, parent = world, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * .7 | 0)), material); m.position.set(x, y, z); parent.add(m); return m;
}
function grp(x = 0, y = 0, z = 0, parent = world, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; }

/* ---------- textures canvas et textes ---------- */
const MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
function ctex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(w)); c.height = Math.min(2048, Math.round(h));
  const g = c.getContext('2d'); if (draw) draw(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; t.c = c; t.g = g; return t;
}
function wrapLines(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}
function fitFont(g, text, weight, family, maxSize, maxW) {
  let s = maxSize; g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = `${weight} ${s}px ${family}`; }
  return s;
}
// panneau plan avec dessin canvas
function panel(w, h, draw, o = {}) {
  const ppu = o.ppu ?? 150;
  const t = ctex(w * ppu, h * ppu, draw);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? .85, metalness: 0, transparent: !!o.transparent, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  if (o.glow) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = t; m.emissiveIntensity = o.glow; }
  if (o.transparent) m.depthWrite = false;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); mesh.rotation.y = o.ry ?? 0; if (o.rx) mesh.rotation.x = o.rx;
  (o.parent ?? world).add(mesh); mesh.userData.tex = t; return mesh;
}
// enseigne lumineuse / panneau simple
function signDraw({ bg = '#111', fg = '#fff', title = '', sub = '', font = FT, weight = 900, border = null, glow = null, align = 'center', subFont = FB }) {
  return (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = H * .05; g.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1); }
    g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = align;
    const x = align === 'center' ? W / 2 : W * .06;
    if (glow) { g.shadowColor = glow; g.shadowBlur = H * .12; }
    const ts = fitFont(g, title, weight, font, sub ? H * .44 : H * .6, W * .9);
    g.fillText(title, x, sub ? H * .4 : H * .52);
    if (sub) { g.shadowBlur = 0; g.globalAlpha = .8; fitFont(g, sub, 600, subFont, ts * .42, W * .9); g.fillText(sub, x, H * .76); g.globalAlpha = 1; }
  };
}
// cartel de musée
function plaqueDraw(title, meta, body, { bg = '#f4efe6', ink = '#1b1620', accent = '#b4532f' } = {}) {
  return (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const p = W * .07;
    g.fillStyle = accent; g.font = `700 ${H * .075}px ${FM}`; g.textBaseline = 'top'; g.fillText(meta, p, p * .9);
    g.fillStyle = ink; fitFont(g, title, 900, FT, H * .12, W - 2 * p); g.fillText(title, p, p * .9 + H * .11);
    g.font = `500 ${H * .068}px ${FB}`; g.fillStyle = '#3d3544';
    const lines = wrapLines(g, body, W - 2 * p); let y = p * .9 + H * .3;
    for (const l of lines) { g.fillText(l, p, y); y += H * .09; }
  };
}
function radialTex(stops) {
  return ctex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
}
const glowTex = radialTex([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]);
const smokeTex = ctex(128, 128, (g) => {
  for (let i = 0; i < 26; i++) {
    const x = 64 + rand(-22, 22), y = 64 + rand(-22, 22), r = rand(18, 40);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
});

/* ---------- audio synthétique ---------- */
const AU = { ctx: null, master: null, muted: false, noise: null, hum: null };
function audioInit() {
  if (AU.ctx) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; AU.ctx = new C();
    AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.55;
    const comp = AU.ctx.createDynamicsCompressor(); AU.master.connect(comp).connect(AU.ctx.destination);
    const len = AU.ctx.sampleRate * 2; const b = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
    // bourdonnement d'ambiance de musée
    const g = AU.ctx.createGain(); g.gain.value = 0.035; g.connect(AU.master);
    [55, 82.5, 110.3].forEach((f, i) => { const o = AU.ctx.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(g); o.start(); });
    AU.hum = g;
  } catch (e) { AU.ctx = null; }
}
function tone(f = 440, d = .12, type = 'sine', v = .15, slide = 0, when = 0) {
  if (!AU.ctx || AU.muted) return;
  const t = AU.ctx.currentTime + when, o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(AU.master); o.start(t); o.stop(t + d + .05);
}
function noise(d = .5, v = .4, freq = 1200, when = 0, q = .7, type = 'lowpass', endFreq = 0) {
  if (!AU.ctx || AU.muted) return;
  const t = AU.ctx.currentTime + when, s = AU.ctx.createBufferSource(); s.buffer = AU.noise; s.loop = true;
  const f = AU.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, t + d);
  const g = AU.ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(AU.master); s.start(t, rand(0, 1)); s.stop(t + d + .05);
}
const sfx = {
  click() { tone(900, .05, 'square', .05); },
  blip() { tone(rand(620, 760), .035, 'square', .025); },
  type() { noise(.03, .12, 3000, 0, 1, 'highpass'); },
  ok() { tone(660, .1, 'triangle', .12); tone(990, .16, 'triangle', .12, 0, .09); },
  no() { tone(220, .22, 'sawtooth', .1, -80); },
  coin() { tone(988, .08, 'square', .08); tone(1319, .25, 'square', .08, 0, .08); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .22, 'triangle', .14, 0, i * .09)); },
  lose() { [392, 370, 349, 330].forEach((f, i) => tone(f, .32, 'sawtooth', .07, -10, i * .22)); },
  tick() { tone(2400, .02, 'square', .04); },
  lever() { noise(.25, .25, 500, 0, 2, 'bandpass'); tone(120, .2, 'square', .1, -40); },
  door() { noise(3.5, .35, 180, 0, 1, 'lowpass', 600); tone(48, 3.4, 'sawtooth', .18, 30); },
  alarm(n = 4) { for (let i = 0; i < n; i++) { tone(760, .32, 'square', .07, -260, i * .62); } },
  boom(s = 1) { noise(1.1 + s * .9, .9, 900 * s + 300, 0, .8, 'lowpass', 60); tone(70, .9 + s * .5, 'sine', .5, -45); noise(.15, .5, 4000, 0, .5, 'highpass'); },
  pew() { tone(1300, .12, 'sawtooth', .05, -900); noise(.08, .15, 2500, 0, 1, 'bandpass'); },
  whoosh() { noise(.6, .2, 400, 0, 1.5, 'bandpass', 2400); },
  pop() { tone(180, .5, 'sine', .5, 900); noise(.4, .6, 5000, 0, .5, 'highpass'); },
  glitch() { for (let i = 0; i < 6; i++) tone(rand(100, 2000), .04, 'square', .06, 0, i * .04); },
  voice() { tone(rand(110, 160), .07, 'sawtooth', .05, rand(-30, 30)); },
  hum2() { tone(40, 2.5, 'sawtooth', .12, 25); },
  punch() { noise(.12, .7, 900, 0, 1, 'lowpass', 120); tone(520, .16, 'square', .09, -380); tone(160, .25, 'sine', .3, -90); },
  boing() { tone(220, .45, 'sine', .22, 520); tone(330, .3, 'triangle', .08, 300, .05); },
  chime(n = 0) { tone(880 * Math.pow(1.122, n), .25, 'triangle', .09); },
  jackpot() { [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, .18, 'square', .07, 0, i * .07)); [0, 1, 2, 3].forEach(i => noise(.08, .25, 6000, .6 + i * .12, 1, 'highpass')); },
  rumble(d = 3) { noise(d, .5, 90, 0, 1, 'lowpass', 40); tone(32, d, 'sawtooth', .2, 10); },
  zap() { tone(2200, .08, 'sawtooth', .04, -1400); },
  whack() { noise(.35, .9, 400, 0, 1, 'lowpass', 60); tone(90, .4, 'sine', .55, -50); },
};
function setMuted(m) {
  AU.muted = m; if (AU.master) AU.master.gain.value = m ? 0 : .55;
  const ck = document.querySelector('#sndChk'); if (ck) ck.checked = !m;
  document.querySelectorAll('video').forEach(v => { if (v.dataset.sound) v.muted = m; });
}

/* ---------- collisions ---------- */
const colliders = [];
function addCollider(minx, minz, maxx, maxz, y0 = 0, y1 = 20) { const c = { minx, minz, maxx, maxz, y0, y1, on: true }; colliders.push(c); return c; }
function colliderFromBox(b, pad = 0) { return addCollider(b.min.x - pad, b.min.z - pad, b.max.x + pad, b.max.z + pad, b.min.y, b.max.y); }
function colliderFromObj(o, pad = 0) { o.updateWorldMatrix(true, true); return colliderFromBox(new THREE.Box3().setFromObject(o), pad); }

/* ---------- objets interactifs ---------- */
const inters = []; // {o,label,fn,range}
function interactive(o, label, fn, range = 7) { const it = { o, label, fn, range }; o.userData.inter = it; inters.push(it); return it; }
function isDesc(o, anc) { while (o) { if (o === anc) return true; o = o.parent; } return false; }

/* ---------- débris (InstancedMesh) ---------- */
const DMAX = 3200;
const deb = new THREE.InstancedMesh(BOXG, new THREE.MeshStandardMaterial({ roughness: .75, metalness: .08 }), DMAX);
deb.frustumCulled = false; deb.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(deb);
const DP = new Float32Array(DMAX * 3), DV = new Float32Array(DMAX * 3), DR = new Float32Array(DMAX * 3), DW = new Float32Array(DMAX * 3), DS = new Float32Array(DMAX * 3);
const DA = new Uint8Array(DMAX), DZ = new Uint8Array(DMAX);
let dHead = 0, GRAV = -22;
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _p = V3(), _s = V3(), _col = new THREE.Color();
{ _m4.makeScale(0, 0, 0); for (let i = 0; i < DMAX; i++) { deb.setMatrixAt(i, _m4); deb.setColorAt(i, _col.set(0xffffff)); } }
function spawnChunk(x, y, z, vx, vy, vz, sx, sy, sz, color) {
  const i = dHead; dHead = (dHead + 1) % DMAX; const j = i * 3;
  DP[j] = x; DP[j + 1] = y; DP[j + 2] = z; DV[j] = vx; DV[j + 1] = vy; DV[j + 2] = vz;
  DR[j] = rand(0, 6); DR[j + 1] = rand(0, 6); DR[j + 2] = rand(0, 6);
  DW[j] = rand(-9, 9); DW[j + 1] = rand(-9, 9); DW[j + 2] = rand(-9, 9);
  DS[j] = Math.max(.05, sx); DS[j + 1] = Math.max(.05, sy); DS[j + 2] = Math.max(.05, sz);
  DA[i] = 1; DZ[i] = 0;
  deb.setColorAt(i, _col.copy(color).offsetHSL(0, 0, rand(-.05, .05))); deb.instanceColor.needsUpdate = true;
}
function updateDebris(dt) {
  let any = false;
  for (let i = 0; i < DMAX; i++) {
    if (!DA[i] || DZ[i]) continue; any = true; const j = i * 3;
    DV[j + 1] += GRAV * dt;
    DP[j] += DV[j] * dt; DP[j + 1] += DV[j + 1] * dt; DP[j + 2] += DV[j + 2] * dt;
    DR[j] += DW[j] * dt; DR[j + 1] += DW[j + 1] * dt; DR[j + 2] += DW[j + 2] * dt;
    const hy = DS[j + 1] * .5;
    if (GRAV < 0 && DP[j + 1] < hy) {
      DP[j + 1] = hy; if (DV[j + 1] < 0) DV[j + 1] *= -.32;
      DV[j] *= .72; DV[j + 2] *= .72; DW[j] *= .6; DW[j + 1] *= .6; DW[j + 2] *= .6;
      if (Math.abs(DV[j + 1]) < .7 && DV[j] * DV[j] + DV[j + 2] * DV[j + 2] < .25) { DZ[i] = 1; DR[j] = Math.round(DR[j] / (Math.PI / 2)) * Math.PI / 2; DR[j + 2] = Math.round(DR[j + 2] / (Math.PI / 2)) * Math.PI / 2; }
    }
    if (GRAV > 0) { DV[j] *= .995; DV[j + 2] *= .995; }
    if (DP[j + 1] > 420) { DA[i] = 0; _m4.makeScale(0, 0, 0); deb.setMatrixAt(i, _m4); continue; }
    _p.set(DP[j], DP[j + 1], DP[j + 2]); _q.setFromEuler(_eu.set(DR[j], DR[j + 1], DR[j + 2])); _s.set(DS[j], DS[j + 1], DS[j + 2]);
    _m4.compose(_p, _q, _s); deb.setMatrixAt(i, _m4);
  }
  if (any) deb.instanceMatrix.needsUpdate = true;
}
function impulse(c, r, power) {
  for (let i = 0; i < DMAX; i++) {
    if (!DA[i]) continue; const j = i * 3;
    const dx = DP[j] - c.x, dy = DP[j + 1] - c.y, dz = DP[j + 2] - c.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > r) continue; const k = power * (1 - d / r) / (d + .3);
    DV[j] += dx * k; DV[j + 1] += Math.abs(dy * k) + power * .25 * (1 - d / r); DV[j + 2] += dz * k; DZ[i] = 0;
    DW[j] += rand(-6, 6); DW[j + 2] += rand(-6, 6);
  }
}
function pullDebris(c, r, k, dt) {
  for (let i = 0; i < DMAX; i++) {
    if (!DA[i]) continue; const j = i * 3;
    const dx = c.x - DP[j], dy = c.y - DP[j + 1], dz = c.z - DP[j + 2]; const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > r || d < .01) continue; DZ[i] = 0;
    const f = k * dt / Math.max(.6, d * .35);
    DV[j] += dx * f; DV[j + 1] += dy * f - GRAV * dt; DV[j + 2] += dz * f;
    DV[j] *= .985; DV[j + 1] *= .985; DV[j + 2] *= .985;
    if (d < .9) { DA[i] = 0; _m4.makeScale(0, 0, 0); deb.setMatrixAt(i, _m4); }
  }
}
function wakeAll() { for (let i = 0; i < DMAX; i++) if (DA[i]) { DZ[i] = 0; const j = i * 3; DV[j + 1] += rand(1, 4); DW[j] = rand(-3, 3); DW[j + 2] = rand(-3, 3); } }

/* ---------- objets destructibles ---------- */
const destr = []; let destrTotal = 0, destrBroken = 0;
const breakHooks = [];
function addD(o, name, opt = {}) {
  o.updateWorldMatrix(true, true);
  const d = { o, name, alive: true, armored: !!opt.armored, dyn: !!opt.dyn, onBreak: opt.onBreak || null, n: opt.n ?? null, box: new THREE.Box3().setFromObject(o), colors: [], kind: opt.kind || 'objet', room: opt.room || null };
  if (opt.colors) d.colors = opt.colors.map(c => new THREE.Color(c));
  else o.traverse(m => { if (m.isMesh && m.material && !m.isInstancedMesh) { (Array.isArray(m.material) ? m.material : [m.material]).forEach(mm => { if (mm.color) d.colors.push(mm.color.clone()); }); } });
  if (!d.colors.length) d.colors.push(new THREE.Color(0x888888));
  if (opt.col) d.col = colliderFromBox(d.box, opt.pad ?? 0);
  if (!d.room) { const c = d.box.getCenter(V3()); const r = roomAt(c.z, c.x); d.room = r ? r.id : 'dehors'; }
  destr.push(d); destrTotal++; o.userData.d = d; return d;
}
function breakD(d, c, power = 14) {
  if (!d.alive) return; d.alive = false; destrBroken++;
  const b = d.dyn ? new THREE.Box3().setFromObject(d.o) : d.box;
  if (b.isEmpty()) { d.o.parent && d.o.parent.remove(d.o); return; }
  const sz = b.getSize(V3()); const vol = Math.max(.01, sz.x * sz.y * sz.z);
  const n = d.n ?? clamp(Math.round(Math.cbrt(vol) * 6.5), 4, 42);
  const cs = Math.cbrt(vol / n);
  const v = V3();
  for (let i = 0; i < n; i++) {
    const px = rand(b.min.x, b.max.x), py = rand(b.min.y, b.max.y), pz = rand(b.min.z, b.max.z);
    v.set(px - c.x, py - c.y, pz - c.z); const dist = v.length() + .5; v.normalize();
    const sp = power * rand(.45, 1.15) * clamp(6 / dist, .25, 1.6);
    spawnChunk(px, py, pz, v.x * sp + rand(-1, 1), v.y * sp + (power > 0 ? rand(1, 5) : rand(0, 2)), v.z * sp + rand(-1, 1),
      Math.min(sz.x, cs * rand(.6, 1.4)), Math.min(sz.y, cs * rand(.6, 1.4)), Math.min(sz.z, cs * rand(.6, 1.4)), pick(d.colors));
  }
  d.o.parent && d.o.parent.remove(d.o);
  if (d.col) d.col.on = false;
  for (let i = inters.length - 1; i >= 0; i--) if (isDesc(inters[i].o, d.o)) inters.splice(i, 1);
  if (d.onBreak) d.onBreak(d, c);
  breakHooks.forEach(f => f(d));
}

/* ---------- particules (sprites) ---------- */
const parts = []; const pool = []; let PMAX = 520;
function puff(o) {
  if (parts.length > PMAX) return;
  const s = pool.pop() || new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false }));
  const m = s.material; m.map = o.tex || glowTex; m.blending = o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending;
  m.color.set(o.color ?? 0xffaa55); m.opacity = o.opacity ?? 1; m.transparent = true; m.fog = o.add === false; m.rotation = rand(0, 6);
  s.position.set(o.x, o.y, o.z); s.scale.setScalar(o.size ?? 1); fxRoot.add(s);
  parts.push({ s, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, size: o.size ?? 1, grow: o.grow ?? 1.5, life: o.life ?? 1, t: 0, drag: o.drag ?? 1.6, g: o.g ?? 0, op: o.opacity ?? 1, c0: new THREE.Color(o.color ?? 0xffaa55), c1: o.color2 != null ? new THREE.Color(o.color2) : null });
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { fxRoot.remove(p.s); pool.push(p.s); parts.splice(i, 1); continue; }
    const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.vz *= dr;
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
    p.s.scale.setScalar(p.size * (1 + p.grow * k));
    p.s.material.opacity = p.op * Math.pow(1 - k, 1.4);
    if (p.c1) p.s.material.color.copy(p.c0).lerp(p.c1, Math.min(1, k * 1.6));
  }
}
// lumières flash recyclées
const flashLights = [0, 1].map(() => { const l = new THREE.PointLight(0xffaa55, 0, 30, 1.6); scene.add(l); return l; });
let flashIdx = 0;
function flashLight(p, power, color = 0xffa040) { const l = flashLights[flashIdx++ % flashLights.length]; l.position.copy(p); l.color.set(color); l.intensity = power; l.userData.t = power; }
// anneaux de choc et brûlures au sol
const rings = [];
const ringGeo = new THREE.RingGeometry(.8, 1, 48);
function shockRing(p, r, color = 0xffd2a0) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, Math.max(.06, p.y < 2.5 ? .06 : p.y), p.z); fxRoot.add(m); rings.push({ m, r, t: 0, life: .55 });
}
const scorchTex = radialTex([[0, 'rgba(10,6,4,.95)'], [.55, 'rgba(20,10,6,.6)'], [1, 'rgba(0,0,0,0)']]);
const scorchMat = new THREE.MeshBasicMaterial({ map: scorchTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const scorches = [];
function scorch(p, r) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.6, r * 1.6), scorchMat); m.rotation.x = -Math.PI / 2; m.rotation.z = rand(0, 6);
  m.position.set(p.x, .025 + scorches.length * .0004, p.z); deco.add(m); scorches.push(m);
  if (scorches.length > 60) deco.remove(scorches.shift());
}
function updateRings(dt) {
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.t += dt; const k = r.t / r.life;
    if (k >= 1) { fxRoot.remove(r.m); r.m.material.dispose(); rings.splice(i, 1); continue; }
    r.m.scale.setScalar(.5 + r.r * 2.2 * easeOut(k)); r.m.material.opacity = .9 * (1 - k);
  }
  flashLights.forEach(l => { if (l.intensity > 0) l.intensity = Math.max(0, l.intensity - l.userData.t * dt * 2.6); });
}

/* ---------- tremblement caméra ---------- */
let shake = 0;
function addShake(a) { shake = Math.min(2.2, Math.max(shake, a)); }
