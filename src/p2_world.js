
/* =========================================================
   MONDE : salles, murs destructibles, extérieur, visiteurs
   ========================================================= */
const HW = 13;               // demi-largeur des salles
const DOOR_W = 2.3, DOOR_H = 4.8;
const ROOMS = [
  { id: 'hall', name: "Hall d'accueil", sub: 'Musée des Réussites de l\'Humanité', z0: 16, z1: 0, h: 9, wall: 0xe8e0d0, floor: 'hall' },
  { id: 'histoire', name: "Salle 1 · L'Histoire de l'IA", sub: 'De 2022 à 2036', z0: 0, z1: -30, h: 10, wall: 0xf2ede3, floor: 'marble' },
  { id: 'comm', name: 'Salle 2 · Communication du Futur', sub: 'Du QR code en pierre au pair-à-pair', z0: -30, z1: -46, h: 8, wall: 0x1c2340, floor: 'circuit' },
  { id: 'casino', name: "Salle 3 · Les Pires Inventions de l'Humanité", sub: 'Sélectionnées par une IA qui ne comprend toujours pas', z0: -46, z1: -74, h: 9, wall: 0x2a0d38, floor: 'carpet' },
  { id: 'reacteur', name: 'Salle 4 · Le Cœur du Réacteur', sub: 'Zone de la Bulle IA', z0: -74, z1: -110, h: 16, wall: 0x2a2e35, floor: 'hazard' },
];
const R = Object.fromEntries(ROOMS.map(r => [r.id, r]));
function roomAt(z, x = 0) { if (Math.abs(x) > HW + .3) return null; return ROOMS.find(r => z <= r.z0 && z > r.z1) || null; }

/* ---------- textures de sol ---------- */
function floorTex(kind) {
  const T = {
    hall: (g, W) => {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `hsl(36,${18 + rand(-3, 3)}%,${78 + rand(-3, 3)}%)`; g.fillRect(i * W / 2, j * W / 2, W / 2, W / 2); }
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(90,70,50,${rand(0, .06)})`; g.fillRect(rand(0, W), rand(0, W), rand(1, 4), rand(1, 4)); }
      g.strokeStyle = '#a89880'; g.lineWidth = 3; g.strokeRect(0, 0, W, W); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, W); g.moveTo(0, W / 2); g.lineTo(W, W / 2); g.stroke();
    },
    marble: (g, W) => {
      g.fillStyle = '#ece8e2'; g.fillRect(0, 0, W, W);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(110,104,118,${rand(.08, .3)})`; g.lineWidth = rand(1, 3.5); g.beginPath(); let x = rand(0, W), y = rand(0, W); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += rand(-90, 90); y += rand(-90, 90); g.quadraticCurveTo(x + rand(-40, 40), y + rand(-40, 40), x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(80,70,80,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, W, W);
    },
    circuit: (g, W) => {
      g.fillStyle = '#0a0f22'; g.fillRect(0, 0, W, W);
      g.strokeStyle = 'rgba(65,240,255,.35)'; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < 26; i++) { let x = Math.round(rand(0, 8)) * W / 8, y = Math.round(rand(0, 8)) * W / 8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (Math.random() < .5) x += pick([-1, 1]) * W / 8; else y += pick([-1, 1]) * W / 8; g.lineTo(x, y); } g.stroke(); g.fillStyle = 'rgba(255,63,180,.7)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; g.strokeRect(0, 0, W, W);
    },
    missing: (g, W) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#ff00ff' : '#0a0a0a'; g.fillRect(i * s, j * s, s, s); } },
    carpet: (g, W) => {
      g.fillStyle = '#2a0a33'; g.fillRect(0, 0, W, W);
      g.strokeStyle = '#a07a2a'; g.lineWidth = 4;
      for (let k = -W; k < 2 * W; k += W / 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + W, W); g.moveTo(k + W, 0); g.lineTo(k, W); g.stroke(); }
      g.fillStyle = '#e0457b'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc((i + .5) * W / 4, (j + .5) * W / 4, 7, 0, 7); g.fill(); }
      g.fillStyle = '#41f0ff'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { g.beginPath(); g.arc(i * W / 4, j * W / 4, 4, 0, 7); g.fill(); }
    },
    hazard: (g, W) => {
      g.fillStyle = '#2c3037'; g.fillRect(0, 0, W, W);
      for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${rand(0, .03)})`; g.fillRect(rand(0, W), rand(0, W), 2, 2); }
      g.strokeStyle = '#1a1c21'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, W - 6); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, W); g.stroke();
      g.fillStyle = '#5a5f68'; [[14, 14], [W - 14, 14], [14, W - 14], [W - 14, W - 14], [W / 2 - 14, 14], [W / 2 + 14, W - 14]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); });
    },
  };
  return ctex(512, 512, T[kind]);
}
function hazardTex(rep = 8) {
  const t = ctex(256, 64, (g, W, H) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; for (let x = -H; x < W + H; x += 64) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 32, H); g.lineTo(x + 32 + H, 0); g.lineTo(x + H, 0); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 1); return t;
}

/* ---------- murs en tuiles destructibles ---------- */
function shadeMats(color, k = .035) { return [-k, 0, k * .6].map(d => mat(new THREE.Color(color).offsetHSL(0, 0, d).getHex(), { rough: .88 })); }
function tileWall(axis, fixed, a0, a1, y0, y1, matF, roomId, kind = 'mur', o = {}) {
  const len = a1 - a0; if (len <= .05 || y1 - y0 <= .05) return;
  const nx = Math.max(1, Math.round(len / (o.tw || 4.4))), ny = Math.max(1, Math.round((y1 - y0) / (o.th || 3.3)));
  const tw = len / nx, th = (y1 - y0) / ny, T = o.T || .5;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const mm = typeof matF === 'function' ? matF(i, j) : matF;
    const c = a0 + tw * (i + .5), y = y0 + th * (j + .5);
    const m = axis === 'x' ? box(tw + .006, th + .006, T, mm, c, y, fixed) : box(T, th + .006, tw + .006, mm, fixed, y, c);
    addD(m, `${kind}-${roomId}-${i + 1}${j ? '-haut' : ''}`, { col: true, kind, room: roomId, colors: o.colors });
  }
}
function sideWalls(r) {
  const sm = shadeMats(r.wall);
  const f = (i, j) => sm[(i + j * 2) % 3];
  tileWall('z', -HW - .25, r.z1, r.z0, 0, r.h, f, r.id, 'mur');
  tileWall('z', HW + .25, r.z1, r.z0, 0, r.h, f, r.id, 'mur');
}
// mur frontière entre deux salles (deux faces de couleurs différentes)
function boundary(z, rA, rB, door = true) {
  const h = Math.max(rA ? rA.h : 0, rB ? rB.h : 0);
  const mA = rA ? shadeMats(rA.wall) : shadeMats(0xe8e0d0), mB = rB ? shadeMats(rB.wall) : shadeMats(0xe8e0d0);
  const side = mat(0x6d6872, { rough: .9 });
  const f = (i, j) => { const k = (i + j * 2) % 3; return [side, side, side, side, mA[k], mB[k]]; };
  const id = (rA || rB).id;
  if (door) {
    tileWall('x', z, -HW - .5, -DOOR_W, 0, h, f, id, 'cloison');
    tileWall('x', z, DOOR_W, HW + .5, 0, h, f, id, 'cloison');
    tileWall('x', z, -DOOR_W, DOOR_W, DOOR_H, h, f, id, 'linteau');
  } else tileWall('x', z, -HW - .5, HW + .5, 0, h, f, id, 'cloison');
}
function ceiling(r, style = 'light') {
  const nz = Math.max(1, Math.round((r.z0 - r.z1) / 6.5)), nx = 4, tw = (2 * HW) / nx, td = (r.z0 - r.z1) / nz;
  const cm = mat(new THREE.Color(r.wall).offsetHSL(0, 0, -.12).getHex(), { rough: .9 });
  const lm = style === 'neon' ? mat(0xff3fb4, { emissive: 0xff3fb4, ei: 2.2 }) : style === 'red' ? mat(0x441010, { emissive: 0xff2a2a, ei: 1.2 }) : mat(0xffffff, { emissive: 0xfff4e0, ei: 1.05 });
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const g = grp(-HW + tw * (i + .5), r.h + .18, r.z0 - td * (k + .5));
    box(tw + .006, .36, td + .006, cm, 0, 0, 0, g);
    if (style === 'neon') { box(tw * .8, .05, .12, lm, 0, -.2, 0, g); }
    else if (style !== 'none') box(tw * .45, .05, td * .35, lm, 0, -.2, 0, g);
    addD(g, `plafond-${r.id}-${i + 1}${k + 1}`, { kind: 'plafond', room: r.id });
  }
}
function floor(r) {
  const t = floorTex(r.floor); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const depth = r.z0 - r.z1, tile = r.floor === 'missing' ? 3 : 4;
  t.repeat.set(2 * HW / tile, depth / tile);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW + 1, depth), new THREE.MeshStandardMaterial({ map: t, roughness: r.floor === 'marble' || r.floor === 'hall' ? .32 : .8, metalness: r.floor === 'hazard' ? .4 : 0 }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, .002, (r.z0 + r.z1) / 2); world.add(m);
  // seuil de porte
  box(DOOR_W * 2, .02, .6, mat(0x3a3540), 0, .01, r.z1, world);
}
function roomLight(x, y, z, color, intensity = 60, dist = 22, decay = 1.6) { const l = new THREE.PointLight(color, intensity, dist, decay); l.position.set(x, y, z); scene.add(l); return l; }

/* ---------- extérieur : ciel, désert de serveurs ---------- */
function buildOutside() {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uT: { value: 0 }, uRed: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; uniform float uT; uniform float uRed;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ float y=vP.y; vec3 top=vec3(.03,.02,.09), mid=vec3(.32,.07,.22), hor=vec3(1.,.42,.18);
        vec3 c=mix(hor,mid,smoothstep(-.02,.16,y)); c=mix(c,top,smoothstep(.16,.62,y));
        float s=h(floor(vP*520.)); c+=step(.9982,s)*smoothstep(.05,.4,y)*(.6+.4*sin(uT*3.+s*90.));
        c=mix(c,vec3(.6,0.,0.)*(1.-y*.6),uRed);
        gl_FragColor=vec4(c,1.); }`,
  }));
  scene.add(sky); scene.userData.sky = sky;
  // lune géante
  const moon = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshBasicMaterial({ color: 0xffd9b0, fog: false }));
  moon.position.set(-260, 210, 520); moon.lookAt(0, 0, 0); scene.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff9a60, transparent: true, opacity: .55, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.copy(moon.position); halo.scale.setScalar(220); scene.add(halo);
  // sol extérieur
  const gt = ctex(256, 256, (g, W) => { g.fillStyle = '#2b1712'; g.fillRect(0, 0, W, W); for (let k = 0; k < 1600; k++) { g.fillStyle = `rgba(${rand(80, 160)},${rand(40, 70)},30,${rand(.05, .2)})`; g.fillRect(rand(0, W), rand(0, W), 2, 2); } g.strokeStyle = 'rgba(255,120,60,.18)'; g.lineWidth = 2; g.strokeRect(0, 0, W, W); });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(240, 240);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ map: gt, roughness: .95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.01; scene.add(ground);
  // ferme de serveurs : racks instanciés à perte de vue
  const lt = ctex(64, 128, (g, W, H) => { g.fillStyle = '#0c0f14'; g.fillRect(0, 0, W, H); for (let y = 6; y < H; y += 9) { g.fillStyle = '#1b2129'; g.fillRect(4, y, W - 8, 6); for (let x = 8; x < W - 8; x += 7) { g.fillStyle = pick(['#30ff7a', '#30ff7a', '#41f0ff', '#ff8a2a', '#0c0f14', '#0c0f14']); g.fillRect(x, y + 2, 3, 2); } } });
  const rackM = new THREE.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .5, metalness: .6 });
  const N = TOUCH ? 1400 : 2600; const racks = new THREE.InstancedMesh(BOXG, rackM, N); let n = 0; const m4 = new THREE.Matrix4(); const rp = [];
  for (let i = 0; i < N * 3 && n < N; i++) {
    const x = Math.round(rand(-320, 320) / 4) * 4, z = Math.round(rand(-420, 330) / 9) * 9;
    if (Math.abs(x) < 34 && z > -140 && z < 60) continue;
    if (Math.abs(x) < 10 && z > 0) continue;
    m4.compose(V3(x, 1.3, z), new THREE.Quaternion(), V3(1.4, 2.6, 1.1)); racks.setMatrixAt(n++, m4); rp.push(x, z);
  }
  racks.count = n; scene.add(racks); racks.userData.pos = rp; scene.userData.racks = racks; racks.frustumCulled = false;
  // panneau lointain (visible depuis l'entrée)
  panel(70, 12, signDraw({ bg: null, fg: '#ffb27a', title: 'BIENVENUE EN AUSTRALIE', sub: 'ferme de serveurs n°1 · optimisée en 2036', glow: '#ff6a2a' }), { x: 0, y: 26, z: 240, ry: Math.PI, glow: 1.6, transparent: true, parent: scene, ppu: 28 });
  panel(60, 10, signDraw({ bg: null, fg: '#ffb27a', title: 'AUSTRALIE (OPTIMISÉE)', sub: 'merci pour votre compréhension', glow: '#ff6a2a' }), { x: 0, y: 30, z: -280, glow: 1.4, transparent: true, parent: scene, ppu: 28 });
}

/* ---------- visiteurs (six doigts, évidemment) ---------- */
const SKINS = [0xf1c9a5, 0xc68e63, 0x8d5a3b, 0xe8b48f, 0x5e3a26];
const SHIRTS = [0x3a6ea5, 0xb5443a, 0x2f8a5f, 0xd9a441, 0x6b4fa0, 0x22252b, 0xe8e2d8, 0x1f8a8a];
const HAIRG = new THREE.SphereGeometry(.18, 16, 8, 0, Math.PI * 2, 0, Math.PI * .55);
function hand6(parent, x, y, z, skin, s = 1) {
  const h = grp(x, y, z, parent); const sk = mat(skin);
  box(.11 * s, .12 * s, .05 * s, sk, 0, 0, 0, h);
  for (let i = 0; i < 6; i++) { const f = box(.017 * s, .08 * s, .022 * s, sk, (-.048 + i * .0192) * s, -.1 * s, 0, h); f.rotation.z = (i - 2.5) * .13; }
  return h;
}
const people = [];
function human({ x, z, ry = 0, skin = pick(SKINS), shirt = pick(SHIRTS), pants = 0x2b2d38, v = 'normal', s = 1, name = 'visiteur' }) {
  const g = grp(x, 0, z, world, ry); g.scale.setScalar(s);
  const gray = v === 'tpose';
  const P = mat(gray ? 0x9a9aa0 : pants), S = mat(gray ? 0xa8a8ae : shirt), K = gray ? mat(0xb4b4ba) : mat(skin);
  const H = mat(pick([0x1d1410, 0x4a2f1c, 0xb08a4a, 0x111111, 0x9a9a9a]));
  const legs = v === 'threeLegs' ? [-.15, 0, .15] : [-.11, .11];
  legs.forEach((lx, i) => { const zz = v === 'threeLegs' && i === 1 ? .1 : 0; box(.17, .86, .2, P, lx, .43, zz, g); box(.19, .08, .3, mat(0x141414), lx, .04, .05 + zz, g); });
  box(.5, .72, .27, S, 0, 1.22, 0, g);
  box(.13, .1, .13, K, 0, 1.62, 0, g);
  const head = grp(0, 1.82, 0, g);
  sph(.17, K, 0, 0, 0, head, 16);
  if (!gray) { const hair = new THREE.Mesh(HAIRG, H); hair.position.set(0, .02, -.03); hair.rotation.x = v === 'headBack' ? .5 : -.5; head.add(hair); }
  const face = v === 'headBack' ? -1 : 1;
  if (!gray) {
    const em = mat(0x111111);
    sph(.024, em, -.06, .02, .152 * face, head, 8); sph(.024, em, .066, .036, .152 * face, head, 8);
    box(.08, .014, .01, mat(0x8a3b3b), .01, -.075, .163 * face, head);
  }
  const arms = [];
  [-1, 1].forEach(sd => {
    const a = grp(sd * .32, 1.53, 0, g); const len = v === 'longArm' && sd > 0 ? 1.2 : .62;
    box(.13, len, .15, S, 0, -len / 2, 0, a); hand6(a, 0, -len - .06, 0, gray ? 0xb4b4ba : skin);
    a.rotation.z = gray ? sd * Math.PI / 2 : sd * .08; arms.push(a);
  });
  if (v === 'sink') g.position.y = -.85;
  g.userData = { arms, head, v, t: rand(0, 10), base: V3(x, g.position.y, z), ry };
  addD(g, name, { dyn: true, kind: 'visiteur', n: 14, onBreak: () => { people.splice(people.indexOf(g), 1); } });
  people.push(g);
  return g;
}
function updatePeople(dt, t) {
  for (const g of people) {
    const u = g.userData; u.t += dt;
    if (u.v === 'walker') { // marche dans le mur, éternellement
      const k = (Math.sin(u.t * .6) + 1) / 2; g.position.x = lerp(u.base.x, u.base.x - 2.6, k); g.rotation.y = Math.cos(u.t * .6) > 0 ? -Math.PI / 2 : Math.PI / 2;
      u.arms[0].rotation.x = Math.sin(u.t * 6) * .5; u.arms[1].rotation.x = -Math.sin(u.t * 6) * .5;
    } else if (u.v === 'wave') { u.arms[1].rotation.z = 2.4 + Math.sin(u.t * 5) * .35; }
    else if (u.v === 'gambler') { u.arms[1].rotation.x = -1.2 + Math.max(0, Math.sin(u.t * 2.2)) * 1.1; }
    else if (u.v !== 'tpose') { u.head.rotation.y = Math.sin(u.t * .4) * .35; u.head.rotation.z = Math.sin(u.t * .27) * .05; }
  }
}

/* ---------- grande statue de main à six doigts (pouce + cinq doigts) ---------- */
function sculptFinger(parent, x, y, z, len, r, spreadZ, tiltX, curl, m, nailM) {
  const base = grp(x, y, z, parent); base.rotation.set(tiltX, 0, spreadZ);
  let p = base; const seg = [.44, .32, .24];
  seg.forEach((k, i) => {
    const L = len * k, rr = r * (1 - i * .09);
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(rr, L, 6, 14), m); c.position.y = L / 2; p.add(c);
    if (i === seg.length - 1) { const n = new THREE.Mesh(new THREE.SphereGeometry(rr * .78, 14, 10), nailM); n.scale.set(1, 1.35, .32); n.position.set(0, L * .62, rr * .8); p.add(n); }
    const j = grp(0, L, 0, p); j.rotation.x = curl * (i + 1); p = j;
  });
  return base;
}
function giantHand(x, z) {
  const g = grp(x, 0, z);
  const mt = floorTex('marble'); mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(2, 2);
  const st = new THREE.MeshStandardMaterial({ map: mt, color: 0xcfc8bc, roughness: .34, metalness: .02 });
  const nail = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: .12 });
  const dk = mat(0x1f1b24, { rough: .25, metal: .2 }), gold = mat(0xc9a040, { metal: .85, rough: .25 });
  cyl(1.35, 1.45, .3, dk, 0, .15, 0, g, 40); box(1.8, 1.1, 1.8, dk, 0, .85, 0, g); box(1.9, .1, 1.9, gold, 0, 1.45, 0, g);
  panel(1.4, .5, (gg, W, H) => { gg.fillStyle = '#1f1b24'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#e8c977'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; fitFont(gg, "LA MAIN DE L'HOMME", 900, FT, H * .3, W * .9); gg.fillText("LA MAIN DE L'HOMME", W / 2, H * .38); fitFont(gg, '2041 · six doigts, comme il se doit', 600, FM, H * .18, W * .9); gg.fillText('2041 · six doigts, comme il se doit', W / 2, H * .74); }, { parent: g, y: .85, z: .91, ppu: 300 });
  const h = grp(0, 1.5, 0, g); EX.handTurn = h;
  const arm = cyl(.4, .5, 1.6, st, 0, .8, 0, h, 28); arm.scale.z = .82;
  box(.86, .12, .74, gold, 0, .06, 0, h);
  const w = grp(0, 1.55, 0, h); w.rotation.x = -.12;
  const palm = new THREE.Mesh(new THREE.SphereGeometry(.78, 32, 22), st); palm.scale.set(1.08, 1.05, .44); palm.position.y = .78; w.add(palm);
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), st); wrist.scale.set(1, .8, .78); wrist.position.y = .1; w.add(wrist);
  // cinq doigts en éventail + un pouce = six
  [[-.64, 1.38, .86, .125, .3], [-.32, 1.6, 1.08, .135, .14], [0, 1.68, 1.22, .14, 0], [.32, 1.62, 1.14, .138, -.12], [.6, 1.42, .98, .13, -.28]]
    .forEach(([fx, fy, len, r, sp]) => sculptFinger(w, fx, fy, .02, len, r, sp, -.06, .1, st, nail));
  sculptFinger(w, .78, .55, .12, .95, .17, -1.05, .25, .16, st, nail);
  const plin = cyl(.9, .9, .02, gold, 0, 1.51, 0, g, 40); plin.material = gold;
  addD(g, 'statue-main-de-l-homme', { col: true, n: 44, colors: [0xf4efe6, 0xe8e2d6, 0x1f1b24, 0xc9a040] });
  return g;
}
