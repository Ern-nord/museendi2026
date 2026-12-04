
/* =========================================================
   RÉACTEUR v2 : arsenal, armes en main, gyrophares, finale en chaîne
   ========================================================= */
const WEAP = [
  { id: 'main', name: 'Main', short: 'Main', svg: '<path d="M7 29v-11M10 18V7M14 18V4M18 18V5M22 18V7M26 21v-9M7 22c0 5 4 8 10 8s10-4 10-10" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>' },
  { id: 'bombe', name: 'Bombe', short: 'Bombe', cd: .45, col: '#ffb030', svg: '<circle cx="14" cy="19" r="9" fill="#fff"/><path d="M20 11l4-4" stroke="#fff" stroke-width="2.4"/><circle cx="26" cy="5" r="2.4" fill="#ffd400"/>' },
  { id: 'marteau', name: 'Marteau de la Disruption', short: 'Marteau', cd: .62, col: '#c9a040', svg: '<rect x="5" y="5" width="22" height="9" rx="2" fill="#c9a040"/><path d="M16 14v15" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>' },
  { id: 'rayon', name: 'Rayon de Dépréciation', short: 'Rayon', cd: 0, col: '#41f0ff', svg: '<path d="M4 18h16l6-4v10l-6-4" fill="none" stroke="#41f0ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 18v8" stroke="#fff" stroke-width="3"/><path d="M27 19h4" stroke="#41f0ff" stroke-width="2"/>' },
  { id: 'tornade', name: 'Tornade de Licenciements', short: 'Tornade', cd: 2.4, col: '#b9c7d8', svg: '<path d="M5 7h22M8 12h16M11 17h11M13 22h7M15 27h3" stroke="#d8e4f0" stroke-width="2.6" stroke-linecap="round"/>' },
  { id: 'laser', name: 'Laser orbital de la Hype', short: 'Laser orbital', cd: 1.3, col: '#ff4d4d', svg: '<circle cx="16" cy="23" r="6" fill="none" stroke="#ff4d4d" stroke-width="2.4"/><path d="M16 2v15" stroke="#ffd400" stroke-width="3"/>' },
  { id: 'trou', name: 'Trou noir « Dette technique »', short: 'Trou noir', cd: 3.2, col: '#ff8a2a', svg: '<ellipse cx="16" cy="16" rx="13" ry="5" fill="none" stroke="#ff8a2a" stroke-width="2.4"/><circle cx="16" cy="16" r="5" fill="#000" stroke="#fff" stroke-width="1.5"/>' },
];

/* ---------- modèles d'armes ---------- */
function weaponModel(id, showcase = false) {
  const g = new THREE.Group(); const em = (c, i = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: .3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .85, roughness: .25 }), dark = new THREE.MeshStandardMaterial({ color: 0x1a1d22, metalness: .5, roughness: .35 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a040, metalness: .9, roughness: .22 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  if (id === 'bombe') {
    add(new THREE.SphereGeometry(.2, 28, 20), new THREE.MeshStandardMaterial({ color: 0x111114, roughness: .18, metalness: .3 }));
    add(new THREE.TorusGeometry(.2, .02, 8, 40), em(0xff8a2a, 1.2), 0, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(.07, .08, .08, 16), steel, 0, .21, 0);
    const curve = new THREE.CatmullRomCurve3([V3(0, .24, 0), V3(.03, .32, 0), V3(.09, .36, .02), V3(.14, .33, .03)]);
    add(new THREE.TubeGeometry(curve, 16, .014, 6), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: .9 }));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb030, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.setScalar(.16); sp.position.set(.14, .33, .03); g.add(sp); g.userData.spark = sp;
  } else if (id === 'marteau') {
    add(new THREE.CylinderGeometry(.03, .035, .95, 12), new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: .6 }), 0, -.1, 0);
    for (let i = 0; i < 5; i++) add(new THREE.TorusGeometry(.036, .01, 6, 14), dark, 0, -.48 + i * .05, 0, Math.PI / 2);
    add(new THREE.BoxGeometry(.46, .2, .2), steel, 0, .44, 0);
    [-.25, .25].forEach(x => add(new THREE.CylinderGeometry(.13, .13, .06, 24), gold, x, .44, 0, 0, 0, Math.PI / 2));
    const lt = ctex(256, 64, (gg, W, H) => { gg.fillStyle = '#2a2e35'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#ffd400'; gg.font = `900 ${H * .5}px ${FT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('DISRUPT', W / 2, H / 2 + 2); });
    add(new THREE.PlaneGeometry(.36, .09), new THREE.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .4 }), 0, .44, .101);
  } else if (id === 'rayon') {
    add(new THREE.CylinderGeometry(.065, .075, .42, 20), dark, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(.078, .014, 8, 24), em(0x41f0ff, 2.6), 0, 0, -.1 + i * .09);
    add(new THREE.ConeGeometry(.09, .14, 20, 1, true), steel, 0, 0, -.27, -Math.PI / 2);
    add(new THREE.SphereGeometry(.04, 12, 10), em(0x9ffaff, 4), 0, 0, -.3);
    add(new THREE.BoxGeometry(.06, .17, .08), dark, 0, -.12, .12, .35);
    add(new THREE.CapsuleGeometry(.04, .14, 4, 12), new THREE.MeshStandardMaterial({ color: 0x30ff7a, emissive: 0x30ff7a, emissiveIntensity: 1.2, transparent: true, opacity: .85 }), 0, .085, .1, Math.PI / 2);
    add(new THREE.TorusKnotGeometry(.035, .008, 60, 6, 2, 5), em(0xff3fb4, 2), 0, .085, -.06);
    g.userData.muzzle = V3(0, 0, -.32);
  } else if (id === 'tornade') {
    add(new THREE.CylinderGeometry(.15, .15, .32, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .25, roughness: .05, side: THREE.DoubleSide, depthWrite: false }));
    add(new THREE.CylinderGeometry(.16, .16, .05, 24), steel, 0, .18, 0); add(new THREE.CylinderGeometry(.16, .16, .04, 24), steel, 0, -.17, 0);
    const tw = new THREE.Group(); g.add(tw); g.userData.twister = tw;
    for (let i = 0; i < 6; i++) { const r = .025 + i * .02; const t = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 6, 24), new THREE.MeshBasicMaterial({ color: 0xdfe8f5, transparent: true, opacity: .8 })); t.rotation.x = Math.PI / 2; t.position.y = -.12 + i * .05; tw.add(t); }
    const lt = ctex(256, 48, (gg, W, H) => { gg.fillStyle = '#f4efe6'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#c0306a'; gg.font = `900 ${H * .42}px ${FT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('LICENCIEMENTS', W / 2, H / 2 + 1); });
    add(new THREE.PlaneGeometry(.26, .05), new THREE.MeshStandardMaterial({ map: lt }), 0, -.08, .152);
  } else if (id === 'laser') {
    add(new THREE.BoxGeometry(.13, .24, .045), dark);
    const st = ctex(64, 64, (gg) => { gg.fillStyle = '#100'; gg.fillRect(0, 0, 64, 64); gg.strokeStyle = '#ff3030'; gg.lineWidth = 3; gg.beginPath(); gg.arc(32, 32, 16, 0, 7); gg.moveTo(32, 6); gg.lineTo(32, 58); gg.moveTo(6, 32); gg.lineTo(58, 32); gg.stroke(); });
    add(new THREE.PlaneGeometry(.1, .1), new THREE.MeshStandardMaterial({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 1.4 }), 0, .05, .024);
    add(new THREE.CylinderGeometry(.022, .022, .02, 16), em(0xff2020, 2), 0, -.06, .03, Math.PI / 2);
    add(new THREE.CylinderGeometry(.006, .006, .2, 6), steel, .045, .2, 0); add(new THREE.SphereGeometry(.014, 8, 6), em(0xff2020, 3), .045, .3, 0);
    if (showcase) {
      const sat = new THREE.Group(); sat.position.set(0, .5, 0); g.add(sat); g.userData.sat = sat;
      const sb = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .16), gold); sat.add(sb);
      const pm = new THREE.MeshStandardMaterial({ color: 0x1a3a8a, metalness: .5, roughness: .3, emissive: 0x0a1a50 });
      [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.BoxGeometry(.28, .01, .12), pm); p.position.x = s * .22; sat.add(p); });
      const dish = new THREE.Mesh(new THREE.ConeGeometry(.06, .05, 16, 1, true), steel); dish.position.y = -.09; dish.rotation.x = Math.PI; sat.add(dish);
    }
  } else if (id === 'trou') {
    add(new THREE.SphereGeometry(.11, 24, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    const disk = add(new THREE.TorusGeometry(.19, .035, 10, 40), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, 1.2); g.userData.disk = disk;
    [0, Math.PI / 2].forEach(r => add(new THREE.TorusGeometry(.26, .012, 8, 40), steel, 0, 0, 0, 0, r));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x9a40ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .7 })); sp.scale.setScalar(.7); g.add(sp);
  }
  return g;
}

/* ---------- arsenal en vitrine ---------- */
const ARS = { peds: [], lit: false };
function buildArsenal() {
  const cx = -6.6, cz = -80.6;
  const back = grp(cx, 0, cz - 3.1);
  box(6.6, 3.6, .25, mat(0x14161b, { metal: .5, rough: .4 }), 0, 2.4, 0, back);
  panel(6.2, 1.1, signDraw({ bg: '#0b0c10', fg: '#ffe14a', title: 'ARSENAL DE LA DISRUPTION', sub: 'servez-vous · tout est déductible', glow: '#ffb400', border: '#ffd400' }), { parent: back, y: 3.55, z: .14, glow: 1.6, ppu: 140 });
  const hz = new THREE.MeshStandardMaterial({ map: hazardTex(10), roughness: .5 }); box(6.6, .3, .27, hz, 0, .75, .01, back);
  addD(back, 'mur-de-l-arsenal', { col: true, n: 24 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.75, 64, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ map: hazardTex(6), side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.rotation.z = Math.PI; ring.position.set(cx, .03, cz - .4); deco.add(ring);
  WEAP.slice(1).forEach((w, k) => {
    const a = Math.PI * (.15 + k * .14), x = cx + Math.cos(a) * 2.5, z = cz - .4 - Math.sin(a) * 2.5 + 1.6;
    const p = grp(x, 0, z, world, Math.atan2(cx - x, (cz + 2) - z));
    cyl(.34, .4, 1.0, mat(0x23262c, { metal: .7, rough: .3 }), 0, .5, 0, p, 24);
    const rm = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: new THREE.Color(w.col), emissiveIntensity: .25 });
    const rg = new THREE.Mesh(new THREE.TorusGeometry(.35, .035, 8, 40), rm); rg.rotation.x = Math.PI / 2; rg.position.y = 1.02; p.add(rg);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, 1.1, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(w.col), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 1.58; p.add(beam); beam.raycast = () => { };
    const m = weaponModel(w.id, true); m.position.y = 1.45; m.scale.setScalar(w.id === 'marteau' ? 1.1 : 1.5); p.add(m);
    const lt = ctex(320, 64, (gg, W, H) => { gg.fillStyle = 'rgba(8,8,14,.85)'; gg.beginPath(); gg.roundRect(2, 4, W - 4, H - 8, 18); gg.fill(); gg.strokeStyle = w.col; gg.lineWidth = 3; gg.stroke(); gg.fillStyle = '#fff'; gg.font = `800 ${H * .36}px ${FB}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(`${k + 1} · ${w.short}`, W / 2, H / 2 + 1); });
    const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthWrite: false })); lab.scale.set(1.1, .22, 1); lab.position.y = 2.25; p.add(lab); lab.raycast = () => { };
    ARS.peds.push({ p, m, rm, beam, w });
    addD(p, 'vitrine-' + w.id, { col: true, n: 12 });
    interactive(p, `Prendre : ${w.name}`, () => unlockArsenal(k + 1));
  });
}
function updateArsenal(dt, t) {
  ARS.peds.forEach((a, i) => {
    if (!a.p.parent) return;
    a.m.rotation.y += dt * .9; a.m.position.y = 1.45 + Math.sin(t * 1.6 + i) * .06;
    if (a.m.userData.twister) a.m.userData.twister.rotation.y += dt * 9;
    if (a.m.userData.disk) a.m.userData.disk.rotation.z += dt * 4;
    if (a.m.userData.sat) { a.m.userData.sat.position.set(Math.cos(t * 1.2) * .35, .55, Math.sin(t * 1.2) * .35); a.m.userData.sat.rotation.y = -t * 1.2; }
    if (a.m.userData.spark) a.m.userData.spark.material.opacity = .6 + Math.random() * .4;
    const on = ARS.lit ? 1 : .35 + Math.sin(t * 2 + i) * .1;
    a.rm.emissiveIntensity = lerp(a.rm.emissiveIntensity, on * 3, .1);
    a.beam.material.opacity = lerp(a.beam.material.opacity, ARS.lit ? .16 + Math.sin(t * 5 + i) * .04 : .05, .08);
  });
}
async function unlockArsenal(slot = 1) {
  if (ARM.unlocked) { setSlot(slot); floppySay(T('arsenal_deja')); return; }
  ARM.unlocked = true;
  cineStart();
  await camTo(V3(-4.4, 2.6, -75.6), V3(-6.6, 1.5, -80.8), 1.3);
  for (let i = 0; i < ARS.peds.length; i++) { const a = ARS.peds[i]; a.rm.emissiveIntensity = 6; a.beam.material.opacity = .4; sfx.chime(i); puff({ x: a.p.position.x, y: 1.5, z: a.p.position.z, size: 1.4, life: .35, color: new THREE.Color(a.w.col).getHex() }); caption('Arsenal de la Disruption', a.w.name); await sleep(.42); }
  ARS.lit = true; sfx.jackpot(); flash('#ffd400', .2, .6);
  await sleep(.5); captionOff();
  await cineEnd();
  buildWeaponBar(); $('#weapons').classList.add('on'); body.classList.add('armed'); $('#destroyed').classList.add('on');
  showBanner('Arsenal débloqué', '6 armes en main', TOUCH ? 'Touchez une arme en bas, puis le bouton Feu.' : 'Touches 1 à 6 · 0 pour la main · molette pour changer.', '#ffd400');
  floppySay(T('arsenal'), { prio: true });
  setTimeout(() => setSlot(slot), 500);
}
function buildWeaponBar() {
  const w = $('#weapons'); w.innerHTML = '';
  WEAP.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.title = x.name; b.innerHTML = `<i>${i}</i><svg viewBox="0 0 32 32" aria-hidden="true">${x.svg}</svg>`; const s = document.createElement('small'); s.textContent = x.short; b.append(s); b.onclick = e => { e.stopPropagation(); setSlot(i); }; w.append(b); });
}
let tipped = new Set();
function setSlot(i) {
  if (i === ARM.slot && VM.cur) return;
  ARM.slot = i; document.querySelectorAll('#weapons button').forEach((b, k) => b.classList.toggle('sel', k === i)); sfx.click();
  vmSwap(i);
  if (!tipped.has(i) && i > 0) { tipped.add(i); floppySay(T('arme.' + i), { prio: true }); }
}

/* ---------- arme en main (rendue par-dessus la scène) ---------- */
const vmScene = new THREE.Scene();
vmScene.add(new THREE.HemisphereLight(0xffffff, 0x404050, 2.2));
{ const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(1, 2, 1); vmScene.add(dl); }
const vmRoot = new THREE.Group(); vmScene.add(vmRoot);
const vmPass = new RenderPass(vmScene, camera); vmPass.clear = false; vmPass.clearDepth = true;
composer.insertPass(vmPass, 1);
const VM = { models: {}, cur: null, swap: 0, kick: 0, swing: 0, t: 0 };
function vmSwap(i) {
  const id = WEAP[i].id;
  if (VM.cur) VM.cur.visible = false;
  if (id === 'main') { VM.cur = null; return; }
  if (!VM.models[id]) {
    const m = weaponModel(id, false); m.scale.setScalar(id === 'marteau' ? .5 : id === 'rayon' ? .42 : .6);
    m.traverse(o => { if (o.material) { if (o.material.emissiveIntensity > .5) o.material.emissiveIntensity *= .3; if (o.isSprite) { o.material.opacity *= .45; o.scale.multiplyScalar(.6); } if (o.material.blending === THREE.AdditiveBlending) o.material.opacity *= .5; } });
    const w = new THREE.Group(); w.add(m); vmRoot.add(w); VM.models[id] = w; w.userData.m = m;
  }
  VM.cur = VM.models[id]; VM.cur.visible = true; VM.swap = 1;
}
const VMPOS = { bombe: [.26, -.22, -.55, 0, .3, 0], marteau: [.28, -.3, -.6, -.15, .2, -.3], rayon: [.19, -.16, -.5, 0, .05, 0], tornade: [.25, -.24, -.58, .1, .2, 0], laser: [.22, -.21, -.5, .35, -.15, 0], trou: [.25, -.2, -.6, 0, 0, 0] };
function updateVM(dt, t) {
  vmRoot.visible = !!VM.cur && state === 'play' && !cineActive && !FIN.on;
  vmRoot.position.copy(camera.position); vmRoot.quaternion.copy(camera.quaternion);
  if (!VM.cur) return;
  const id = WEAP[ARM.slot].id, b = VMPOS[id] || [.3, -.27, -.55, 0, 0, 0];
  VM.swap = Math.max(0, VM.swap - dt * 4); VM.kick = Math.max(0, VM.kick - dt * 5);
  const bob = Math.sin(P.bob) * .012, bob2 = Math.abs(Math.cos(P.bob)) * .01;
  const w = VM.cur; w.position.set(b[0] + bob, b[1] - VM.swap * .35 + bob2 - VM.kick * .03, b[2] + VM.kick * .12);
  w.rotation.set(b[3] + VM.kick * .4, b[4], b[5]);
  if (id === 'marteau' && VM.swing > 0) { VM.swing = Math.max(0, VM.swing - dt * 2.9); const k = 1 - VM.swing; const a = k < .35 ? -k / .35 * .9 : -.9 + (k - .35) / .65 * 2.5; w.rotation.x = b[3] + (k < .6 ? a : 1.6 * (1 - (k - .6) / .4)); w.position.z = b[2] - (k > .35 && k < .7 ? .25 : 0); }
  if (id === 'rayon' && RAY.on) { w.position.x += rand(-.004, .004); w.position.y += rand(-.004, .004); }
  const m = w.userData.m;
  if (m.userData.twister) m.userData.twister.rotation.y += dt * 14;
  if (m.userData.disk) m.userData.disk.rotation.z += dt * 5;
  if (m.userData.spark) m.userData.spark.material.opacity = .5 + Math.random() * .5;
}

/* ---------- tir ---------- */
const proj = [], holes = [], torns = [];
let fireCd = 0, boomCount = 0;
function aimPoint(max = 60) { aimRay(); const h = ray.intersectObject(world, true)[0]; return { h, p: h && h.distance < max ? h.point.clone() : camera.position.clone().addScaledVector(ray.ray.direction, max), dir: ray.ray.direction.clone() }; }
function fire() {
  if (!ARM.unlocked || ARM.slot === 0 || state !== 'play' || cineActive || fireCd > 0) return;
  const w = WEAP[ARM.slot]; if (w.id === 'rayon') return; fireCd = w.cd; VM.kick = 1;
  aimRay(); const dir = ray.ray.direction.clone();
  const o = camera.position.clone().addScaledVector(dir, .8).add(V3(0, -.18, 0));
  if (w.id === 'bombe') { spawnBomb(o, dir.multiplyScalar(17).add(V3(0, 3.5, 0))); sfx.whoosh(); }
  else if (w.id === 'marteau') { VM.swing = 1; sfx.whoosh(); setTimeout(() => hammerHit(), 170); }
  else if (w.id === 'tornade') { const a = aimPoint(14); const p = a.h && a.h.distance < 14 ? a.h.point.clone() : camera.position.clone().addScaledVector(V3(dir.x, 0, dir.z).normalize(), 7); p.y = 0; spawnTornado(p, V3(dir.x, 0, dir.z).normalize()); }
  else if (w.id === 'laser') { const a = aimPoint(80); orbital(a.p); }
  else if (w.id === 'trou') { const a = aimPoint(40); const p = a.h ? a.h.point.clone().addScaledVector(dir, -Math.min(3, a.h.distance * .4)) : a.p; p.y = Math.max(p.y, 1.4); blackHole(p); }
}
// bombe
function spawnBomb(p, v) {
  const m = weaponModel('bombe'); m.position.copy(p); fxRoot.add(m);
  proj.push({ m, v, t: 0, fuse: 1.5, r: .22 });
}
function hitTest(p, r) {
  if (p.y < r) return 'floor';
  if (BUB.alive && p.distanceTo(BUB.center) < BUB.R + r) return 'bubble';
  for (const d of destr) { if (!d.alive || d.dyn) continue; const b = d.box; if (p.x > b.min.x - r && p.x < b.max.x + r && p.y > b.min.y - r && p.y < b.max.y + r && p.z > b.min.z - r && p.z < b.max.z + r) return 'solid'; }
  return null;
}
function updateProj(dt) {
  for (let i = proj.length - 1; i >= 0; i--) {
    const q = proj[i]; q.t += dt; let boom = q.t > q.fuse; const h = dt / 2;
    for (let s = 0; s < 2 && !boom; s++) {
      q.v.y -= 20 * h; q.m.position.addScaledVector(q.v, h);
      const hit = hitTest(q.m.position, q.r); if (!hit) continue;
      if (hit === 'bubble' || hit === 'solid') { boom = true; break; }
      q.m.position.y = q.r; q.v.y = Math.abs(q.v.y) * .42; q.v.x *= .7; q.v.z *= .7;
    }
    q.m.rotation.x += dt * 8; q.m.rotation.y += dt * 5; if (q.m.userData.spark) q.m.userData.spark.material.opacity = .5 + Math.random() * .5;
    if (boom) { fxRoot.remove(q.m); proj.splice(i, 1); explode(q.m.position, 4.6, 18, { bm: .7 }); }
  }
}
// marteau
function hammerHit() {
  const a = aimPoint(3.4); const dir = a.dir; const p = a.h && a.h.distance < 3.4 ? a.h.point.clone() : camera.position.clone().addScaledVector(dir, 2.2);
  const from = p.clone().addScaledVector(dir, -2.2); let hit = false;
  for (const d of destr) { if (!d.alive || d.armored) continue; const b = d.dyn ? new THREE.Box3().setFromObject(d.o) : d.box; if (b.distanceToPoint(p) < 1.6) { breakD(d, from, 24); hit = true; } }
  impulse(p, 3, 20); floppyKnock(p, 1.8);
  if (BUB.alive && p.distanceTo(BUB.center) < BUB.R + 1.6) { bubbleHurt(9); hit = true; }
  if (hit || (a.h && a.h.distance < 3.4)) {
    sfx.whack(); addShake(.55); shockRing(p, 1.4, 0xffe0a0);
    for (let i = 0; i < 18; i++) puff({ x: p.x, y: p.y, z: p.z, vx: rand(-4, 4), vy: rand(0, 4), vz: rand(-4, 4), size: rand(.3, .7), grow: 2, life: rand(.6, 1.2), color: 0xbdb3a2, add: false, tex: smokeTex, opacity: .7, drag: 2 });
    for (let i = 0; i < 10; i++) puff({ x: p.x, y: p.y, z: p.z, vx: rand(-8, 8), vy: rand(2, 8), vz: rand(-8, 8), size: .1, grow: 0, life: .5, color: 0xffe08a, g: -16, drag: .5 });
  } else sfx.whoosh();
}
// rayon
const RAY = { want: false, on: false, beam: null, core: null, glow: null, osc: null, gain: null, heat: new Map(), t: 0 };
{
  RAY.beam = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x41f0ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  RAY.core = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false }));
  RAY.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x9ffaff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); RAY.glow.scale.setScalar(1.6);
  [RAY.beam, RAY.core, RAY.glow].forEach(o => { o.visible = false; o.raycast = () => { }; fxRoot.add(o); });
}
function rayHum(on) {
  if (!AU.ctx || AU.muted) return;
  if (on && !RAY.osc) { const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 95; g.gain.value = .05; o.connect(g).connect(AU.master); o.start(); RAY.osc = o; RAY.gain = g; }
  if (!on && RAY.osc) { try { RAY.osc.stop(); } catch (e) { } RAY.osc = null; }
}
const _rs = V3(), _re = V3(), _mid = V3(), _up = V3(0, 1, 0);
function updateRay(dt, t) {
  RAY.on = RAY.want && ARM.unlocked && WEAP[ARM.slot].id === 'rayon';
  [RAY.beam, RAY.core, RAY.glow].forEach(o => o.visible = RAY.on);
  rayHum(RAY.on);
  if (!RAY.on) return;
  if (RAY.osc) RAY.osc.frequency.value = 95 + Math.sin(t * 30) * 12;
  const a = aimPoint(60); camera.localToWorld(_rs.set(.2, -.17, -.66)); _re.copy(a.p);
  const L = _rs.distanceTo(_re); _mid.addVectors(_rs, _re).multiplyScalar(.5);
  [RAY.beam, RAY.core].forEach(o => { o.position.copy(_mid); o.scale.set(1 + Math.sin(t * 50) * .25, L, 1 + Math.sin(t * 50) * .25); o.quaternion.setFromUnitVectors(_up, _re.clone().sub(_rs).normalize()); });
  RAY.glow.position.copy(_re); RAY.glow.scale.setScalar(1.2 + Math.random() * .6);
  if (Math.random() < .8) puff({ x: _re.x, y: _re.y, z: _re.z, vx: rand(-5, 5), vy: rand(1, 6), vz: rand(-5, 5), size: .08, grow: 0, life: .4, color: pick([0x9ffaff, 0xffffff, 0xff8a2a]), g: -14, drag: .6 });
  if (Math.random() < .1) puff({ x: _re.x, y: _re.y, z: _re.z, vy: 1, size: .5, grow: 2, life: 1.2, color: 0x2f2826, add: false, tex: smokeTex, opacity: .5 });
  if (BUB.alive && ray.ray.intersectsSphere(new THREE.Sphere(BUB.center, BUB.R)) && (!a.h || a.h.distance > camera.position.distanceTo(BUB.center) - BUB.R)) bubbleHurt(7 * dt);
  if (a.h) {
    let o = a.h.object; while (o && !o.userData.d) o = o.parent; const d = o && o.userData.d;
    if (d && d.alive && !d.armored) {
      const sz = d.box.getSize(_mid); const need = .25 + Math.min(1.4, sz.x * sz.y * sz.z * .05);
      const h = (RAY.heat.get(d) || 0) + dt; RAY.heat.set(d, h);
      if (h > need) { breakD(d, _re.clone().addScaledVector(a.dir, -1), 9); RAY.heat.delete(d); sfx.zap(); puff({ x: _re.x, y: _re.y, z: _re.z, size: 2.2, life: .3, color: 0x9ffaff }); flashLight(_re, 120, 0x41f0ff); }
    }
  }
  floppyKnock(_re, .8);
}
// tornade
function spawnTornado(p, dir) {
  const g = new THREE.Group(); g.position.copy(p); fxRoot.add(g);
  const rings = [];
  for (let i = 0; i < 12; i++) { const r = .35 + i * .19; const m = new THREE.Mesh(new THREE.TorusGeometry(r, .05 + i * .012, 6, 40), new THREE.MeshBasicMaterial({ color: 0xdfe6ef, transparent: true, opacity: .32, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.y = .25 + i * .55; g.add(m); rings.push(m); }
  torns.push({ g, rings, p: p.clone(), dir: dir.clone(), t: 0, life: 6.5, tick: 0 });
  noise(6.5, .35, 300, 0, .6, 'bandpass', 900); sfx.whoosh();
}
function updateTornados(dt) {
  for (let i = torns.length - 1; i >= 0; i--) {
    const T_ = torns[i]; T_.t += dt; const k = T_.t / T_.life, grow = Math.min(1, T_.t * 2) * (k > .85 ? (1 - k) / .15 : 1);
    T_.dir.applyAxisAngle(_up, Math.sin(T_.t * 1.7) * dt * .8);
    T_.p.addScaledVector(T_.dir, dt * 4.2); T_.g.position.copy(T_.p); T_.g.scale.setScalar(Math.max(.01, grow));
    T_.rings.forEach((r, j) => { r.rotation.z += dt * (6 + j * .5); r.position.x = Math.sin(T_.t * 3 + j * .5) * .25 * j * .1; r.position.z = Math.cos(T_.t * 3 + j * .5) * .25 * j * .1; });
    for (let j = 0; j < 3; j++) { const a = rand(0, 6.3), hgt = rand(0, 6), rr = .4 + hgt * .3; puff({ x: T_.p.x + Math.cos(a) * rr, y: hgt, z: T_.p.z + Math.sin(a) * rr, vx: -Math.sin(a) * 8 + T_.dir.x * 4, vy: 2, vz: Math.cos(a) * 8 + T_.dir.z * 4, size: rand(.4, .9), grow: 1.2, life: .7, color: 0x9a948c, add: false, tex: smokeTex, opacity: .55, drag: 1.5 }); }
    swirlDebris(T_.p, 6, dt);
    T_.tick -= dt;
    if (T_.tick <= 0) {
      T_.tick = .1;
      for (const d of destr) { if (!d.alive || d.armored) continue; const b = d.dyn ? new THREE.Box3().setFromObject(d.o) : d.box; const c = b.getCenter(_mid); if (Math.hypot(c.x - T_.p.x, c.z - T_.p.z) < 2.3 + Math.max(0, (b.max.y - b.min.y) * .1) && b.min.y < 7) breakD(d, V3(T_.p.x, b.min.y - 1, T_.p.z), 10); }
      if (BUB.alive && Math.hypot(BUB.center.x - T_.p.x, BUB.center.z - T_.p.z) < BUB.R + 2) bubbleHurt(1.6);
      if (Math.hypot(FL.pos.x - T_.p.x, FL.pos.z - T_.p.z) < 2.4 && FL.knock <= 0) { FL.vel.set(-T_.dir.z * 6, 8, T_.dir.x * 6); FL.knock = 1.4; FL.silentKnock = false; }
    }
    addShake(.05);
    if (k >= 1) { fxRoot.remove(T_.g); torns.splice(i, 1); }
  }
}
function swirlDebris(c, r, dt) {
  for (let i = 0; i < DMAX; i++) {
    if (!DA[i]) continue; const j = i * 3; const dx = DP[j] - c.x, dz = DP[j + 2] - c.z; const d = Math.hypot(dx, dz); if (d > r || DP[j + 1] > 9) continue;
    DZ[i] = 0; const f = (1 - d / r);
    DV[j] += (-dz / (d + .1) * 16 - dx * 1.2) * f * dt * 3; DV[j + 2] += (dx / (d + .1) * 16 - dz * 1.2) * f * dt * 3; DV[j + 1] += (30 * f) * dt;
  }
}
