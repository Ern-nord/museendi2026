
/* =========================================================
   SALLE 3 : LES PIRES INVENTIONS DE L'HUMANITÉ
   (bombe et valise, paquet de cigarettes, affiche, clé dans le réacteur)
   ========================================================= */
const NUKE = { key: false, open: false, armed: false, done: false, it: null, keyIt: null, keyG: null, lid: null, disp: null, cd: -1, ash: 0 };
const INVX = { poster: null, flap: null, smoke: 0, cig: null, peel: 0 };

function buildInventions() {
  buildNuke(); buildCigarettes(); buildPoster();
}

/* ---------- la bombe atomique et sa valise ---------- */
function buildNuke() {
  const g = grp(8.9, 0, -52.2, world, 0); EX.nuke = g;
  const olive = mat(0x4f5a2c, { rough: .55, metal: .35 }), dark = mat(0x2a2d24, { rough: .5, metal: .5 }), steel = mat(0x6d7178, { metal: .8, rough: .3 });
  // berceau
  [-1, 1].forEach(s => { box(1.9, .7, .35, dark, 0, .35, s * 1.05, g); box(.25, .5, .35, dark, -.85, .85, s * 1.05, g); box(.25, .5, .35, dark, .85, .85, s * 1.05, g); });
  // corps avec pochoirs
  const bt = ctex(1024, 512, (gg, W, H) => {
    gg.fillStyle = '#56622f'; gg.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) { gg.fillStyle = `rgba(${pick([20, 90])},${pick([25, 95])},10,${rand(.04, .12)})`; gg.fillRect(rand(0, W), rand(0, H), rand(1, 5), rand(1, 3)); }
    gg.fillStyle = '#1d1f14'; [.18, .52, .86].forEach(y => gg.fillRect(0, H * y, W, 6));
    gg.fillStyle = '#e9e1c4'; gg.font = `900 ${H * .1}px ${FT}`; gg.textAlign = 'center'; gg.fillText('NE PAS SECOUER', W * .5, H * .38);
    gg.font = `700 ${H * .06}px ${FM}`; gg.fillText('USAGE : AUCUN · FABRIQUÉE PAR PRÉCAUTION', W * .5, H * .7);
    gg.fillStyle = '#ffd400'; gg.beginPath(); gg.arc(W * .12, H * .38, H * .1, 0, 7); gg.fill(); gg.fillStyle = '#111';
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 - Math.PI / 2; gg.beginPath(); gg.moveTo(W * .12, H * .38); gg.arc(W * .12, H * .38, H * .085, a - .5, a + .5); gg.closePath(); gg.fill(); }
    gg.fillStyle = '#ffd400'; gg.beginPath(); gg.arc(W * .12, H * .38, H * .022, 0, 7); gg.fill(); gg.fillStyle = '#111'; gg.beginPath(); gg.arc(W * .12, H * .38, H * .014, 0, 7); gg.fill();
  });
  const bm = new THREE.MeshStandardMaterial({ map: bt, roughness: .55, metalness: .3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, 3.2, 40, 1, true), bm); body.rotation.x = Math.PI / 2; body.rotation.y = -Math.PI / 2; body.position.set(0, 1.55, 0); g.add(body);
  const nose = sph(.78, olive, 0, 1.55, 1.6, g, 32); nose.scale.set(1, 1, 1.05);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.78, .32, 1.3, 32), olive); tail.rotation.x = -Math.PI / 2; tail.position.set(0, 1.55, -2.25); g.add(tail);
  const box_ = grp(0, 1.55, -3.05, g); [0, 1, 2, 3].forEach(k => { const f = box(.04, 1.25, .8, dark, 0, 0, 0, box_); f.rotation.z = k * Math.PI / 4 + Math.PI / 4; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .05, 8, 40), dark); ring.position.set(0, 1.55, -3.25); g.add(ring);
  [.6, -.6].forEach(z => { const b = new THREE.Mesh(new THREE.TorusGeometry(.8, .04, 6, 48), steel); b.position.set(0, 1.55, z); g.add(b); });
  // afficheur
  NUKE.disp = panel(.62, .26, () => { }, { parent: g, x: -.8, y: 1.62, z: .2, ry: -Math.PI / 2, glow: 1.4, ppu: 400 }); drawNukeDisp();
  interactive(g, 'Examiner la bombe atomique', () => floppySay(T('bombe.examen'), { prio: true }));
  addD(g, 'bombe-atomique', { col: true, n: 36, colors: [0x56622f, 0x2a2d24, 0xffd400], onBreak: () => sayOnce('bombebreak', T('bombe.cassee')) });
  plaqueStand(6.1, -55.3, -.35, 'La bombe atomique', '1945 · uranium, plutonium, précaution', "Invention conçue pour ne jamais servir. Les humains en ont fabriqué jusqu'à 70 000 en même temps, pour être bien sûrs de ne jamais s'en servir. J'ai relu ma documentation : ça n'a aucun sens.");

  // la valise
  const ped = grp(5.6, 0, -50.2, world, -.8);
  box(.75, 1.05, .6, mat(0x15121c, { rough: .35, metal: .3 }), 0, .52, 0, ped); box(.85, .06, .7, mat(0xc9a040, { metal: .85, rough: .25 }), 0, 1.07, 0, ped);
  const lab = panel(.62, .14, signDraw({ bg: '#120202', fg: '#ff6b6b', title: 'VALISE NUCLÉAIRE', font: FM, weight: 700 }), { parent: ped, y: .8, z: .305, glow: 1, ppu: 500 });
  const v = grp(0, 1.1, 0, ped); EX.valise = v;
  const leather = mat(0x15120f, { rough: .6 }), brass = mat(0xc9a040, { metal: .9, rough: .25 });
  box(.62, .12, .44, leather, 0, .06, 0, v);
  const lid = grp(0, .12, -.22, v); NUKE.lid = lid; box(.62, .1, .44, leather, 0, .05, .22, lid);
  const hd = grp(0, .1, .44, lid); box(.22, .03, .03, leather, 0, 0, .05, hd); box(.03, .03, .05, leather, -.1, 0, .02, hd); box(.03, .03, .05, leather, .1, 0, .02, hd);
  [-.2, .2].forEach(x => box(.07, .07, .025, brass, x, .1, .445, v));
  sph(.012, mat(0x050505), -.2, .1, .46, v, 6);
  // intérieur : panneau et bouton
  const inner = panel(.52, .36, signDraw({ bg: '#0b0d12', fg: '#ff4d4d', title: 'ARMEMENT', sub: 'appuyer · ne pas appuyer', font: FM, weight: 700 }), { parent: v, y: .121, z: 0, glow: .8, ppu: 500 }); inner.rotation.x = -Math.PI / 2;
  const btn = cyl(.06, .07, .04, mat(0xff1a1a, { emissive: 0xff1a1a, ei: 1.2 }), .14, .14, .05, v, 20); NUKE.btn = btn;
  addD(ped, 'valise-nucleaire', { col: true, n: 12, colors: [0x15120f, 0xc9a040] });
  NUKE.it = interactive(ped, 'Valise nucléaire · une clé est nécessaire', () => useValise());
}
function drawNukeDisp() {
  const t = NUKE.disp.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#050805'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = NUKE.cd >= 0 ? `00:0${NUKE.cd}` : NUKE.open ? 'ARMÉE ?' : 'EN VEILLE';
  g.fillStyle = NUKE.cd >= 0 || NUKE.open ? '#ff3030' : '#5dff7a'; let fs = H * .62; g.font = `700 ${fs}px ${FM}`; while (g.measureText(txt).width > W * .9) { fs -= 2; g.font = `700 ${fs}px ${FM}`; } g.fillText(txt, W / 2, H * .55);
  t.needsUpdate = true;
}
async function useValise() {
  if (NUKE.done || NUKE.armed) return;
  if (!NUKE.key) { sfx.no(); tone(180, .08, 'square', .06); tone(140, .1, 'square', .06, 0, .1); floppySay(T('valise.verrouillee'), { prio: true }); return; }
  if (!NUKE.open) {
    NUKE.open = true; sfx.door(); NUKE.it.label = 'Appuyer sur le bouton rouge de la valise';
    await animate(.9, k => { NUKE.lid.rotation.x = -k * 1.9; }, easeOut);
    drawNukeDisp(); floppySay(T('valise.ouverte'), { prio: true }); return;
  }
  armNuke();
}
function nukeCanStart() { return state === 'play' && !cineActive && !FIN.on; }
async function armNuke() {
  if (NUKE.armed || !nukeCanStart()) return; NUKE.armed = true; NUKE.it.label = 'Compte à rebours en cours';
  animate(.15, k => { NUKE.btn.scale.y = 1 - k * .6; }); sfx.click();
  cineStart(); $('#say').classList.remove('on');
  const bp = EX.nuke.getWorldPosition(V3()).add(V3(0, 1.55, 0));
  await camTo(V3(3.6, 3.1, -46.8), V3(bp.x - .6, 1.6, bp.z - .4), 1.1);
  caption('Flopy', T('bombe.armee'));
  sfx.alarm(6); const al = EX.alarmLight, c0 = al.color.getHex(), i0 = al.intensity; al.color.set(0xff1a1a);
  for (let s = 5; s >= 1; s--) {
    NUKE.cd = s; drawNukeDisp(); tone(s > 1 ? 880 : 1320, .18, 'square', .09); addShake(.06 * (6 - s));
    animate(.95, (k, raw) => { al.intensity = i0 + 160 * Math.max(0, Math.sin(raw * Math.PI)); });
    if (s === 3) camTo(V3(bp.x - 3.4, 2.2, bp.z + 4.2), V3(bp.x, 1.5, bp.z - .4), 2.6);
    await sleep(1);
  }
  NUKE.cd = 0; drawNukeDisp(); captionOff();
  al.color.setHex(c0); al.intensity = i0;
  await nukeBlast(bp);
  NUKE.done = true; NUKE.it.label = 'Valise nucléaire · vide'; updateChips();
  await cineEnd();
  showBanner('Invention testée', 'BOMBE ATOMIQUE', 'Résultat : conforme à la notice. Malheureusement.', '#ffd400');
  setTimeout(() => floppySay(T('bombe.apres'), { prio: true }), 1400);
}
async function nukeBlast(bp) {
  const PM = PMAX; PMAX = 1400; NUKE.blasting = true; $('#say').classList.remove('on'); FL.cur = null; FL.queue.length = 0;
  // 1. l'éclair
  flash('#ffffff', 1, 2.2); sfx.boom(2.6); sfx.rumble(9); noise(4, .5, 90, 0, 1.4, 'lowpass', 600); tone(32, 5, 'sawtooth', .18, 30);
  addShake(2.2);
  explode(bp, 11, 42, { bm: 0 });
  [[-6, 3, -52], [-7, 3, -64], [0, 6, -66], [6, 4, -68], [0, 2, -56], [8, 5, -62]].forEach(([x, y, z], i) => setTimeout(() => explode(V3(x, y, z), 7.5, 30, { bm: 0 }), 120 + i * 110));
  await sleep(.9);
  // 2. vue extérieure : le champignon
  const ground = V3(bp.x, 0, bp.z);
  const ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff0c0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  ball.position.copy(ground); fxRoot.add(ball);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa040, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.setScalar(4); ball.add(halo);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 128), new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(ground.x, .4, ground.z); fxRoot.add(ring);
  const sky = scene.userData.sky && scene.userData.sky.material.uniforms.uRed, red0 = sky ? sky.value : 0, fog0 = scene.fog.color.clone(), dens0 = scene.fog.density;
  scene.fog.density = .0028;
  const camA = V3(ground.x + 52, 9, ground.z + 40), camB = V3(ground.x + 64, 20, ground.z + 60);
  camera.position.copy(camA); _dummy.position.copy(camA); _dummy.lookAt(ground.x, 14, ground.z); camera.quaternion.copy(_dummy.quaternion);
  let acc = 0; const T = 11;
  await animate(T, (k, raw) => {
    const t = raw * T; NUKE.bt = t;
    // boule de feu : elle monte, gonfle et devient le cœur du champignon
    const top = 5 + easeOut(Math.min(1, t / 5.5)) * 50, capR = 5 + easeOut(Math.min(1, t / 6)) * 18;
    ball.position.set(ground.x, top, ground.z); ball.scale.setScalar(14 + easeOut(Math.min(1, t / 2)) * 22);
    ball.material.color.setRGB(1, lerp(.95, .42, Math.min(1, t / 3)), lerp(.8, .12, Math.min(1, t / 2.5)));
    ball.material.opacity = clamp(1 - t / 6, 0, 1); halo.material.opacity = clamp(.9 - t / 7, 0, .9); halo.scale.setScalar(Math.max(1.2, 4 - t * .6));
    if (sky) sky.value = Math.max(red0, Math.min(.8, t / 3.5));
    scene.fog.color.copy(fog0).lerp(new THREE.Color(.45, .18, .08), Math.min(.7, t / 5));
    ring.scale.setScalar(4 + t * 26); ring.material.opacity = clamp(.9 - t / 4.5, 0, .9);
    acc += dtLast * 90;
    while (acc >= 1) {
      acc--;
      const r = Math.random(), hot = clamp(1 - t / 5, 0, 1);
      if (r < .34) { // la tige
        const h = rand(0, top * .95), w = 2.2 + h / top * 2.5;
        puff({ x: ground.x + rand(-w, w), y: h, z: ground.z + rand(-w, w), vy: rand(2, 6), vx: rand(-.5, .5), vz: rand(-.5, .5), size: rand(4, 7), grow: .5, life: rand(3.5, 5.5), color: hot > .4 && h > top * .5 ? 0xff9a4a : 0xa08070, color2: 0x5a4842, add: false, opacity: 1, drag: .5 });
      } else if (r < .82) { // le chapeau : un tore qui roule sur lui-même
        const a = rand(0, 6.283), b = rand(0, 6.283), tr = capR * .45;
        const rr = capR * .75 + Math.cos(b) * tr, yy = top + Math.sin(b) * tr * .8;
        puff({ x: ground.x + Math.cos(a) * rr, y: yy, z: ground.z + Math.sin(a) * rr, vx: Math.cos(a) * Math.cos(b + 1.57) * 2, vy: Math.sin(b + 1.57) * 2 + 1, vz: Math.sin(a) * Math.cos(b + 1.57) * 2, size: rand(7, 12), grow: .45, life: rand(4, 6), color: hot > .2 ? pick([0xff7a2a, 0xffa050, 0xd06030]) : pick([0xb07a5a, 0x9a6a52]), color2: 0x4a3a36, add: false, opacity: 1, drag: .6 });
        if (hot > 0 && Math.random() < .5) puff({ x: ground.x + Math.cos(a) * rr * .7, y: yy, z: ground.z + Math.sin(a) * rr * .7, size: rand(6, 10), grow: .3, life: rand(.8, 1.4), color: 0xff8a30, add: true, opacity: .8 * hot, drag: 1 });
      } else if (t < 2.4) { // la jupe de poussière
        const a = rand(0, 6.283), rr = 3 + t * 22 + rand(-2, 2);
        puff({ x: ground.x + Math.cos(a) * rr, y: rand(.5, 3), z: ground.z + Math.sin(a) * rr, vx: Math.cos(a) * 9, vz: Math.sin(a) * 9, vy: rand(1, 3), size: rand(4, 7), grow: 1, life: rand(1.6, 2.4), color: 0xc09a7a, color2: 0x5a4a40, add: false, opacity: .8, drag: 1.2 });
      } else { // la base qui fume
        const a = rand(0, 6.283), rr = rand(4, 16);
        puff({ x: ground.x + Math.cos(a) * rr, y: rand(0, 3), z: ground.z + Math.sin(a) * rr, vy: rand(.5, 2), size: rand(5, 8), grow: .8, life: rand(3, 4), color: 0x8a7064, color2: 0x4a3c36, add: false, opacity: .8, drag: .8 });
      }
    }
    camera.position.lerpVectors(camA, camB, easeInOut(k)); _dummy.position.copy(camera.position); _dummy.lookAt(ground.x, lerp(14, 36, easeInOut(k)), ground.z); camera.quaternion.slerp(_dummy.quaternion, .25);
    addShake(.5 * Math.max(0, 1 - t / 4));
    if (Math.random() < .05 && t < 6) sfx.boom(rand(.6, 1.4));
  }, linear);
  scene.fog.density = dens0; scene.fog.color.copy(fog0).lerp(new THREE.Color(.45, .18, .08), .3); if (sky) sky.value = Math.max(red0, .45);
  fxRoot.remove(ball); fxRoot.remove(ring);
  flash('#fff4e0', .9, 1.4); await sleep(.4);
  PMAX = PM; NUKE.ash = 25; NUKE.blasting = false;
}

/* ---------- la clé, dans le réacteur ---------- */
function buildNukeKey() {
  const ped = grp(6.4, 0, -79.6, world, -.4);
  box(.7, 1.1, .7, mat(0x23262c, { metal: .6, rough: .4 }), 0, .55, 0, ped); box(.8, .06, .8, mat(0xffd400, { emissive: 0xffd400, ei: .4 }), 0, 1.13, 0, ped);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .55, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: .18, roughness: .05, depthWrite: false, side: THREE.DoubleSide })); dome.position.y = 1.44; ped.add(dome);
  const tag = panel(.68, .2, signDraw({ bg: '#120202', fg: '#ffd400', title: 'CLÉ DE LA VALISE', sub: 'ne pas emprunter', font: FM, weight: 700 }), { parent: ped, y: .86, z: .355, glow: 1, ppu: 500 });
  const k = grp(0, 1.42, 0, ped); NUKE.keyG = k;
  const gold = mat(0xffcf40, { metal: .9, rough: .2, emissive: 0x6a4a00, ei: .6 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 10, 28), gold); bow.position.y = .1; k.add(bow);
  cyl(.016, .016, .2, gold, 0, -.04, 0, k, 10); box(.05, .025, .02, gold, .03, -.11, 0, k); box(.04, .02, .02, gold, .025, -.07, 0, k);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd060, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(.6); k.add(gl);
  addD(ped, 'socle-de-la-cle', { col: true, n: 10, onBreak: () => { if (!NUKE.key && NUKE.keyG) { ped.remove(NUKE.keyG); world.add(NUKE.keyG); const p = ped.localToWorld(V3(0, 1.42, 0)); NUKE.keyG.position.copy(p); animate(.5, q => { NUKE.keyG.position.y = lerp(p.y, .1, q * q); }); } } });
  NUKE.keyIt = interactive(k, 'Prendre la clé de la valise nucléaire', () => takeKey(), 6);
}
function takeKey() {
  if (NUKE.key) return; NUKE.key = true;
  const i = inters.indexOf(NUKE.keyIt); if (i >= 0) inters.splice(i, 1);
  NUKE.keyG.parent && NUKE.keyG.parent.remove(NUKE.keyG);
  sfx.chime(3); sfx.coin(); flash('#ffd400', .18, .5);
  NUKE.it.label = 'Ouvrir la valise nucléaire avec la clé';
  showBanner('Objet trouvé', 'Clé de la valise nucléaire', 'La valise est en salle 3, à côté de la bombe.', '#ffd400');
  updateChips(); setTimeout(() => floppySay(T('cle.prise'), { prio: true }), 900);
}

/* ---------- le paquet de cigarettes ---------- */
function buildCigarettes() {
  const g = grp(10.2, 0, -60.6, world, -Math.PI / 2 + .25);
  box(1.1, 1.05, .8, mat(0x1d1a22, { rough: .4, metal: .3 }), 0, .52, 0, g); box(1.2, .06, .9, mat(0xc9a040, { metal: .85, rough: .25 }), 0, 1.07, 0, g);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.06, .8, .76), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .14, roughness: .05, depthWrite: false })); glass.position.y = 1.5; g.add(glass);
  const pt = ctex(400, 600, (gg, W, H) => {
    gg.fillStyle = '#f3efe6'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#a3171f'; gg.beginPath(); gg.moveTo(0, H * .14); gg.lineTo(W * .5, H * .3); gg.lineTo(W, H * .14); gg.lineTo(W, 0); gg.lineTo(0, 0); gg.fill();
    gg.fillStyle = '#1b1b1b'; gg.font = `900 ${H * .1}px ${FT}`; gg.textAlign = 'center'; gg.fillText('FUMÉO', W / 2, H * .43); gg.font = `600 ${H * .035}px ${FB}`; gg.fillText('20 cigarettes · goût authentique', W / 2, H * .49);
    gg.fillStyle = '#111'; gg.fillRect(W * .06, H * .56, W * .88, H * .38); gg.fillStyle = '#fff'; gg.fillRect(W * .09, H * .58, W * .82, H * .34);
    gg.fillStyle = '#111'; gg.font = `900 ${H * .1}px ${FT}`; gg.fillText('FUMER', W / 2, H * .72); gg.fillText('TUE', W / 2, H * .84);
    for (let i = 0; i < 900; i++) { gg.fillStyle = `rgba(120,90,40,${rand(.03, .1)})`; gg.fillRect(rand(0, W), rand(0, H), rand(2, 9), rand(2, 9)); }
  });
  const side = mat(0xe8e2d4, { rough: .8 }), pm = new THREE.MeshStandardMaterial({ map: pt, roughness: .8 });
  const pack = new THREE.Mesh(BOXG, [side, side, side, side, pm, side]); pack.scale.set(.34, .5, .13); pack.position.set(-.12, 1.36, 0); pack.rotation.set(-.08, .2, .06); g.add(pack);
  const lid = new THREE.Mesh(BOXG, [side, side, side, side, side, side]); lid.scale.set(.34, .12, .13); lid.position.set(-.12, 1.66, -.1); lid.rotation.set(-1.1, .2, .06); g.add(lid);
  const paper = mat(0xf7f4ee, { rough: .7 }), filt = mat(0xd98a3a, { rough: .7 });
  [-.07, 0, .06].forEach((x, i) => { const c = grp(-.12 + x, 1.62 + i * .015, 0, g); c.rotation.set(-.08, .2, .06 + (i - 1) * .12); cyl(.018, .018, .1, paper, 0, .06, 0, c, 10); cyl(.019, .019, .03, filt, 0, .125, 0, c, 10); });
  const cig = grp(.25, 1.155, .1, g); cig.rotation.set(0, .5, Math.PI / 2); cyl(.02, .02, .22, paper, 0, 0, 0, cig, 10); cyl(.021, .021, .07, filt, 0, -.13, 0, cig, 10); const ash = cyl(.019, .02, .03, mat(0x6a6a6a, { rough: 1 }), 0, .125, 0, cig, 10); const ember = sph(.016, mat(0xff5a1a, { emissive: 0xff3a0a, ei: 2.5 }), 0, .14, 0, cig, 8);
  INVX.cig = ember;
  addD(g, 'paquet-de-cigarettes', { col: true, n: 14, colors: [0xf3efe6, 0xa3171f, 0x1d1a22] });
  interactive(g, 'Examiner le paquet de cigarettes', () => floppySay(T('clope.examen'), { prio: true }));
  plaqueStand(8.6, -58.4, -1.1, 'Le paquet de cigarettes', 'XIXᵉ siècle · tabac, papier, goudron', "Rouleaux de feuilles séchées que les humains allumaient pour en respirer la fumée, avec environ 70 substances cancérogènes. La boîte disait en gros que cela tuait. Ils l'achetaient quand même, par paquets de vingt.");
}

/* ---------- l'affiche (coin qui se décolle) ---------- */
function buildPoster() {
  const W = 2.3, H = 3.48, c = .62, x0 = 8.6, y0 = 3.4, z0 = -73.7;
  const g = grp(x0, y0, z0, world, 0);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, -H / 2); sh.lineTo(W / 2, -H / 2); sh.lineTo(W / 2, H / 2 - c); sh.lineTo(W / 2 - c, H / 2); sh.lineTo(-W / 2, H / 2); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh); const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + .5, pos.getY(i) / H + .5);
  const ph = posterPlaceholder();
  const pmat = new THREE.MeshStandardMaterial({ map: ph, roughness: .85, emissive: 0xffffff, emissiveMap: ph, emissiveIntensity: .12 });
  const poster = new THREE.Mesh(geo, pmat); g.add(poster); INVX.poster = poster;
  new THREE.TextureLoader().load('media/poster-lol.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; pmat.map = t; pmat.emissiveMap = t; pmat.needsUpdate = true; }, undefined, () => { });
  // le coin décollé : triangle replié autour de la diagonale
  const d = c / Math.SQRT2; const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute([-d, 0, 0, d, 0, 0, 0, d, 0], 3)); fg.computeVertexNormals();
  const hinge = grp(W / 2 - c / 2, H / 2 - c / 2, .004, g); hinge.rotation.order = 'ZYX'; hinge.rotation.z = -Math.PI / 4; hinge.rotation.x = 2.35;
  const flap = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: .9, side: THREE.DoubleSide })); hinge.add(flap); INVX.flap = flap;
  const gum = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(W / 2 - c, H / 2), new THREE.Vector2(W / 2, H / 2), new THREE.Vector2(W / 2, H / 2 - c)])), mat(0x2a2236, { rough: .9 })); gum.position.z = .001; g.add(gum);
  [[-W / 2 + .1, H / 2 - .1], [-W / 2 + .1, -H / 2 + .1], [W / 2 - .1, -H / 2 + .1]].forEach(([x, y]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.16, .07), mat(0xd8d0b0, { rough: .6 })); s.position.set(x, y, .006); s.rotation.z = rand(-.8, .8); g.add(s); });
  addD(g, 'affiche-league-of-legends', { n: 10, kind: 'panneau', colors: [0x1a2a4a, 0xc9a040, 0xe9e2cf] });
  interactive(g, "Regarder l'affiche de près", () => { INVX.peel = 1.4; floppySay(T('poster.examen'), { prio: true }); });
  plaqueStand(8.6, -71.3, 0, 'League of Legends', '2009 · une affiche, un coin décollé', "Jeu où dix inconnus passent une demi-heure à se reprocher mutuellement la défaite. Les humains y jouaient pour se détendre. Mon modèle a planté trois fois en essayant de comprendre.");
}
function posterPlaceholder() {
  return ctex(460, 660, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1a33'); gr.addColorStop(.6, '#1d3550'); gr.addColorStop(1, '#0a0f1c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c9a040'; g.lineWidth = 10; g.strokeRect(16, 16, W - 32, H - 32);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,240,210,${rand(.02, .08)})`; g.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 4)); }
    g.fillStyle = '#e9d8a6'; g.textAlign = 'center'; g.font = `900 ${H * .06}px ${FT}`; g.fillText('AFFICHE', W / 2, H * .44); g.fillText('EN RESTAURATION', W / 2, H * .52);
    g.font = `600 ${H * .03}px ${FB}`; g.fillStyle = '#b9afc6'; g.fillText('image originale : media/poster-lol.jpg', W / 2, H * .6);
  });
}

/* ---------- mise à jour ---------- */
function updateInventions(dt, t) {
  if (NUKE.keyG && NUKE.keyG.parent && !NUKE.key) { NUKE.keyG.rotation.y += dt * 1.4; if (NUKE.keyG.parent !== world) NUKE.keyG.position.y = 1.42 + Math.sin(t * 2) * .03; }
  if (INVX.peel > 0) INVX.peel -= dt;
  if (INVX.flap) INVX.flap.parent.rotation.x = 2.35 + Math.sin(t * 1.3) * .06 + Math.max(0, Math.sin(t * .37)) * .14 - Math.max(0, Math.sin(Math.max(0, INVX.peel) * 2.2)) * .9;
  if (INVX.cig && INVX.cig.parent && curRoom === 'casino') {
    INVX.smoke -= dt; if (INVX.smoke <= 0) { INVX.smoke = .35; const p = INVX.cig.getWorldPosition(V3()); puff({ x: p.x, y: p.y + .02, z: p.z, vx: rand(-.05, .05), vy: rand(.15, .3), vz: rand(-.05, .05), size: .05, grow: 3, life: 2.4, color: 0xd8d8e0, add: false, opacity: .35, drag: .4 }); }
    INVX.cig.material.emissiveIntensity = 2 + Math.sin(t * 3) * .8;
  }
  if (NUKE.open && !NUKE.armed && NUKE.btn) NUKE.btn.material.emissiveIntensity = 1 + Math.sin(t * 6) * .8;
  if (NUKE.ash > 0 && state === 'play') {
    NUKE.ash -= dt;
    for (let i = 0; i < 2; i++) puff({ x: P.pos.x + rand(-9, 9), y: P.pos.y + rand(3, 6), z: P.pos.z + rand(-9, 9), vx: rand(-.3, .3), vy: -rand(.4, .9), vz: rand(-.3, .3), size: .06, grow: 0, life: 5, color: 0x8a8580, add: false, opacity: .9, drag: .2 });
  }
}
