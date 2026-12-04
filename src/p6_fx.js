async function termType(el, text, cps = 70) { for (let i = 0; i < text.length; i++) { el.textContent += text[i]; if (i % 3 === 0) sfx.type(); await rsleep(1 / cps); } }
function explode(p, r = 4.5, power = 18, o = {}) {
  p = p.clone(); boomCount++;
  const n = Math.round(clamp(r * 5, 10, o.small ? 14 : 56));
  puff({ x: p.x, y: p.y, z: p.z, size: r * 1.5, grow: 1.1, life: .25, color: 0xffffff });
  for (let i = 0; i < n; i++) { const v = V3(rand(-1, 1), rand(-.4, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.3, 1) * r * 1.9); puff({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, size: rand(.5, 1.2) * r * .4, grow: 1.6, life: rand(.45, .95), color: pick([0xffe08a, 0xff9a3a, 0xff5a1a]), color2: 0x501008, drag: 2.6 }); }
  if (!o.small) for (let i = 0; i < n * .6; i++) puff({ x: p.x + rand(-r, r) * .4, y: p.y + rand(0, r * .3), z: p.z + rand(-r, r) * .4, vx: rand(-1, 1), vy: rand(.6, 2.6), vz: rand(-1, 1), size: r * rand(.35, .6), grow: 2.4, life: rand(1.6, 3.2), color: 0x2f2826, add: false, tex: smokeTex, opacity: .75, drag: .9 });
  for (let i = 0; i < (o.small ? 6 : 16); i++) puff({ x: p.x, y: p.y, z: p.z, vx: rand(-14, 14), vy: rand(2, 14), vz: rand(-14, 14), size: .14, grow: 0, life: rand(.4, .9), color: 0xffd080, g: -18, drag: .4 });
  shockRing(p, r); flashLight(p, 260 * r, 0xffa040); if (p.y < 2.6 && !o.small) scorch(p, r * .8);
  sfx.boom(clamp(r / 5, .3, 2.2));
  addShake(clamp(r * .24 * (1 - camera.position.distanceTo(p) / (r * 7)), 0, 1.7));
  const tb = new THREE.Box3();
  for (const d of destr) { if (!d.alive || d.armored) continue; const b = d.dyn ? tb.setFromObject(d.o) : d.box; if (b.distanceToPoint(p) < r) breakD(d, p, power); }
  impulse(p, r * 1.5, power * .9);
  if (!o.noBubble) bubbleDamage(p, r, power * (o.bm ?? 1));
  floppyKnock(p, r);
  if (boomCount === 1) setTimeout(() => sayOnce('firstboom', T('premiere_explosion')), 700);
}
function orbital(p) {
  sfx.alarm(1); tone(300, 1, 'sawtooth', .08, 900);
  const mk = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.7, 40), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  mk.rotation.x = -Math.PI / 2; mk.position.set(p.x, p.y + .06, p.z); fxRoot.add(mk);
  animate(1.1, (k, raw) => { mk.scale.setScalar(1 + Math.sin(raw * 30) * .15 + (1 - k) * 1.5); mk.rotation.z += .05; }, linear).then(() => {
    fxRoot.remove(mk);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.8, 140, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.set(p.x, p.y + 70, p.z); fxRoot.add(beam);
    animate(.7, k => { beam.material.opacity = .9 * (1 - k); beam.scale.set(1 + k * 2, 1, 1 + k * 2); }).then(() => fxRoot.remove(beam));
    flash('#fff3d0', .35, .6);
    const rm = roomAt(p.z, p.x); if (rm) explode(V3(p.x, rm.h, p.z), 3.2, 8, { small: true, noBubble: true });
    explode(p, 7, 26, { bm: 1 });
  });
}
function blackHole(p) {
  const g = new THREE.Group(); g.position.copy(p); fxRoot.add(g);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: 0x000000 })); core.scale.setScalar(.05); g.add(core);
  const disk = new THREE.Mesh(new THREE.TorusGeometry(1.9, .3, 8, 64), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); disk.rotation.x = 1.25; g.add(disk);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x9a40ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(6); g.add(halo);
  tone(38, 3.6, 'sawtooth', .16, 60); noise(3.6, .2, 120, 0, 2, 'lowpass', 900);
  holes.push({ g, core, disk, halo, p: p.clone(), t: 0, life: 3.6, tick: 0 });
}
function updateHoles(dt) {
  for (let i = holes.length - 1; i >= 0; i--) {
    const h = holes[i]; h.t += dt; const k = h.t / h.life;
    h.core.scale.setScalar(.05 + easeOut(Math.min(1, k * 2)) * 1.2); h.disk.rotation.z += dt * 6; h.disk.scale.setScalar(.6 + k * .8); h.halo.scale.setScalar(5 + Math.sin(h.t * 20) * .5 + k * 4);
    pullDebris(h.p, 18, 70, dt); addShake(.12);
    if (Math.random() < .7) { const a = rand(0, 6.3), rr = rand(3, 7); puff({ x: h.p.x + Math.cos(a) * rr, y: h.p.y + rand(-1, 1), z: h.p.z + Math.sin(a) * rr, vx: -Math.cos(a) * rr * 2, vy: 0, vz: -Math.sin(a) * rr * 2, size: .4, grow: -.6, life: .5, color: 0xb070ff, drag: 0 }); }
    h.tick -= dt;
    if (h.tick <= 0) {
      h.tick = .12; const rad = 2 + k * 6.5;
      for (const d of destr) { if (!d.alive || d.armored) continue; const b = d.dyn ? new THREE.Box3().setFromObject(d.o) : d.box; if (b.distanceToPoint(h.p) < rad) breakD(d, h.p, -9); }
      bubbleDamage(h.p, rad * .9, 2.2);
      if (FL.pos.distanceTo(h.p) < rad && FL.knock <= 0) { FL.vel.subVectors(h.p, FL.pos).multiplyScalar(2); FL.knock = 1.2; }
    }
    if (k >= 1) { fxRoot.remove(h.g); holes.splice(i, 1); explode(h.p, 8, 30, { bm: 1 }); flash('#c9a0ff', .3, .5); }
  }
}


/* ---------- gyrophares (destructibles, lumière contenue dans la salle) ---------- */
const BEA = [];
function buildBeacons() {
  [[-12.62, -88], [12.62, -92], [-12.62, -102], [12.62, -104]].forEach(([x, z], i) => {
    const ry = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    const f = grp(x, 10.6, z, world, ry);
    box(.55, .55, .28, mat(0x1a1d22, { metal: .6, rough: .4 }), 0, 0, -.1, f);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1.6, transparent: true, opacity: .9 }));
    dome.rotation.x = Math.PI / 2; dome.position.z = .04; f.add(dome);
    const piv = new THREE.Group(); piv.position.set(x, 10.6, z); piv.rotation.y = ry; deco.add(piv);
    const sw = new THREE.Group(); sw.rotation.order = 'YXZ'; piv.add(sw);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 6.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.rotation.x = -Math.PI / 2; cone.position.z = 3.25; sw.add(cone); cone.raycast = () => { };
    let light = null, tg = null;
    if (i % 2 === 0) { light = new THREE.SpotLight(0xff1a1a, 0, 12, .3, .5, 1.4); light.position.set(x, 10.6, z); scene.add(light); tg = new THREE.Object3D(); scene.add(tg); light.target = tg; }
    const b = { f, ry, sw, cone, dome, light, tg, dead: false, ph: i * 1.4 }; BEA.push(b);
    addD(f, 'gyrophare-' + (i + 1), { n: 8, colors: [0x1a1d22, 0xff2020], onBreak: () => { b.dead = true; b.cone.visible = false; if (b.light) b.light.intensity = 0; } });
  });
}
function updateBeacons(dt, t) {
  const on = DOOR.open || FIN.on;
  BEA.forEach(b => {
    if (b.dead) return;
    const a = Math.sin(t * 2.4 + b.ph) * 1.15; b.sw.rotation.y = a; b.sw.rotation.x = .35;
    b.cone.material.opacity = on ? .085 + Math.sin(t * 14 + b.ph) * .02 : 0;
    b.dome.material.emissiveIntensity = on ? 1.2 + Math.abs(Math.sin(t * 6 + b.ph)) * 2 : .3;
    if (b.light) { b.light.intensity = on ? 240 : 0; const d = V3(0, -.34, .94).applyAxisAngle(_up, a + b.ry); b.tg.position.set(b.f.position.x + d.x * 8, b.f.position.y + d.y * 8, b.f.position.z + d.z * 8); }
  });
}

/* ---------- mise à jour des armes ---------- */
function updateWeapons(dt, t) { updateVM(dt, t); updateRay(dt, t); updateTornados(dt); updateArsenal(dt, t); }

/* ---------- le bouton rouge ---------- */
let redStage = 0;
function pressRed() {
  if (FIN.on) return;
  if (redStage === 0) {
    redStage = 1; sfx.lever(); animate(.8, k => { EX.lid.rotation.x = -k * 1.9; });
    const it = inters.find(x => x.o === EX.dais); if (it) it.label = 'Appuyer sur rm -rf /';
    floppySay(T('capot'), { prio: true }); floppySay(T('capot.explication')); return;
  }
  openRm();
}
async function openRm() {
  openOv('ovRm'); const out = $('#rmOut'); out.textContent = ''; $('#rmAsk').hidden = true;
  const nr = destr.filter(d => d.alive && d.name.startsWith('baie-gpu')).length;
  await termType(out, 'visiteur@musee-2046:~$ sudo rm -rf / --no-preserve-root\n', 40);
  await termType(out, '[sudo] mot de passe pour visiteur : ', 60); await rsleep(.4); await termType(out, '••••••••\n', 14);
  await termType(out, "(mot de passe accepté : « grand-mère »)\n\n", 90);
  await termType(out, "ATTENTION : /systeme/refroidissement fait partie de « / ».\nSans refroidissement, les serveurs du réacteur surchauffent et explosent.\nLa réaction en chaîne emporte tout le musée, salle par salle.\nPuis l'Australie, qui est elle-même une ferme de serveurs.\n\n", 110);
  await termType(out, `Éléments concernés :\n  · ${nr} baies GPU (surchauffe garantie)\n  · la Bulle IA${BUB.alive ? ' (encore gonflée)' : ' (déjà éclatée, on achève)'}\n  · le musée et toutes ses œuvres\n  · l'Australie (déjà un serveur)\n  · Flopy (il proteste)\n\nContinuer ? [o/N] `, 110);
  if (curOv === 'ovRm') { $('#rmAsk').hidden = false; $('#rmYes').focus(); }
}
$('#rmYes').addEventListener('click', () => { closeOv(); finale(); });
function logLine(t, cls = '') { const el = $('#rmlog'); const d = document.createElement('div'); d.textContent = t; if (cls) d.className = cls; el.append(d); while (el.children.length > 40) el.firstChild.remove(); }

/* ---------- la finale : réaction en chaîne ---------- */
async function finale() {
  if (FIN.on) return; FIN.on = true; state = 'end'; cineStart(); body.classList.add('alarm'); PMAX = 1100; bloom.strength = .5; renderer.toneMappingExposure = .82;
  $('#say').classList.remove('on'); FL.cur = null; FL.queue.length = 0; RAY.want = false; rayHum(false);
  sfx.alarm(14); animate(.15, k => EX.btn.scale.y = 1 - k * .7);
  showBanner('Refroidissement supprimé', 'SURCHAUFFE DES SERVEURS', 'Réaction en chaîne imminente.', '#ff2020');
  logLine('rm: suppression de /systeme/refroidissement … OK', 'hot');
  await camTo(V3(2.6, 2.7, -100.8), V3(0, 2.1, -105.4), 1);
  caption('Flopy', T('finale'));
  // 1. les baies GPU chauffent
  const racks = destr.filter(d => d.alive && d.name.startsWith('baie-gpu')).sort((a, b) => b.box.getCenter(V3()).z - a.box.getCenter(V3()).z).reverse();
  const heat = animate(3.4, k => {
    racks.forEach(d => { if (!d.alive || Math.random() > .12 + k * .5) return; const c = d.box.getCenter(V3()); puff({ x: c.x + rand(-.5, .5), y: c.y + rand(-1.6, 2), z: c.z + rand(-1, 1), vx: rand(-4, 4), vy: rand(1, 6), vz: rand(-4, 4), size: .1, grow: 0, life: .5, color: pick([0xffd080, 0xff6a2a, 0x9ffaff]), g: -12, drag: .4 }); if (Math.random() < .06) puff({ x: c.x, y: 4.4, z: c.z, vy: 2, size: 1.2, grow: 2, life: 1.6, color: 0x2a2422, add: false, tex: smokeTex, opacity: .6 }); });
    addShake(.08 + k * .35); if (Math.random() < .04) sfx.zap();
  }, linear);
  ['gpu-01 : 98 °C', 'gpu-07 : 140 °C', 'gpu-12 : 310 °C · ventilateur : il abandonne', 'gpu-19 : 2 000 °C · ceci est normal (non)'].forEach((l, i) => setTimeout(() => logLine(l, 'hot'), 500 + i * 650));
  await camTo(V3(0, 8, -76.5), V3(0, 3, -99), 1.8);
  await heat; captionOff();
  // 2. explosions en chaîne des serveurs
  for (let i = 0; i < racks.length; i++) {
    const d = racks[i]; if (!d.alive) continue; const c = d.box.getCenter(V3());
    explode(c, 3.8, 24, {}); logLine(`gpu-${String(i + 1).padStart(2, '0')} : explosé`, 'hot');
    if (i === 5 && BUB.alive) popBubble(true);
    await sleep(.15);
  }
  if (BUB.alive) popBubble(true);
  await sleep(.6);
  // 3. l'onde de choc traverse le musée, la caméra la poursuit
  logLine('rm: propagation de la réaction en chaîne vers /musee/*', 'hot');
  showBanner('Réaction en chaîne', 'LE MUSÉE CÈDE', 'Salle par salle, à 60 km/h.', '#ff8a2a');
  const all = destr.filter(d => d.alive).sort((a, b) => a.box.getCenter(V3()).z - b.box.getCenter(V3()).z);
  let wi = 0; const Z0 = -108, Z1 = 30; const cpos = camera.position.clone();
  await animate(9, (k) => {
    const wz = lerp(Z0, Z1, k);
    while (wi < all.length && all[wi].box.getCenter(_mid).z < wz) {
      const d = all[wi++]; if (!d.alive) continue; const c = d.box.getCenter(V3());
      breakD(d, V3(c.x + rand(-1, 1), c.y - 1.6, wz - 3.5), rand(10, 22));
      if (wi % 8 === 0) puff({ x: c.x, y: c.y, z: c.z, size: rand(2, 4), grow: 1.3, life: .6, color: pick([0xff9a3a, 0xff5a1a]), color2: 0x301008 });
      if (wi % 3 === 0) logLine(`rm: suppression de '/musee/${d.room}/${d.name}'`);
      if (wi % 28 === 0) sfx.boom(rand(.6, 1.3));
    }
    if (EX.halo && wz > -24) { EX.halo.visible = false; EX.beam.visible = false; }
    FIN.acc = (FIN.acc || 0) + dtLast * 30;
    while (FIN.acc >= 1) { FIN.acc--; const side = Math.random() < .5 ? -1 : 1; puff({ x: side * rand(4, 13), y: rand(0, 9), z: wz + rand(-1, 1), vy: rand(1, 4), vz: rand(2, 6), size: rand(1.4, 2.8), grow: 1.1, life: .65, color: pick([0xff9a3a, 0xff5a1a, 0xffd27a]), color2: 0x301008, drag: 1, opacity: .55 }); if (Math.random() < .5) puff({ x: rand(-13, 13), y: rand(1, 8), z: wz - rand(1, 4), vy: rand(1, 3), size: rand(2, 3.5), grow: 1.5, life: 1.6, color: 0x2a2422, add: false, tex: smokeTex, opacity: .55, drag: .8 }); }
    if (Math.random() < .08) flashLight(V3(rand(-8, 8), 4, wz - 2), 500, 0xff7a2a);
    const cz = wz - 11 + Math.sin(k * 6) * .6, cx = Math.sin(k * 3.2) * 1.4, cy = 3.6 + Math.sin(k * 5) * .4;
    camera.position.set(lerp(cpos.x, cx, Math.min(1, k * 6)), lerp(cpos.y, cy, Math.min(1, k * 6)), lerp(cpos.z, cz, Math.min(1, k * 6)));
    _dummy.position.copy(camera.position); _dummy.lookAt(0, 3, wz + 6); camera.quaternion.slerp(_dummy.quaternion, Math.min(1, .08 + k * 4));
    addShake(.45);
  }, linear);
  destr.filter(d => d.alive).forEach(d => breakD(d, d.box.getCenter(V3()).add(V3(0, -1.5, 0)), 16));
  // 4. l'Australie part en fumée
  logLine('rm: suppression de /australie … (ferme de serveurs, 7,7 millions de km²)', 'hot');
  showBanner('Suppression de /australie', "L'AUSTRALIE SE LIBÈRE", 'La ferme de serveurs explose jusqu\'à l\'horizon.', '#ffd400');
  GRAV = 5; wakeAll(); sfx.rumble(6);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ball.position.set(0, 0, -45); fxRoot.add(ball);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffd0a0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(0, .3, -45); fxRoot.add(ring);
  animate(3, k => { scene.userData.sky.material.uniforms.uRed.value = k; scene.fog.color.setRGB(.12 + k * .3, .05, .06); });
  const Rk = scene.userData.racks, rp = Rk.userData.pos, n = Rk.count, gone = new Uint8Array(n), m0 = new THREE.Matrix4().makeScale(0, 0, 0);
  FL.knock = 99; FL.silentKnock = true; FL.vel.set(rand(-2, 2), 7, rand(-2, 2));
  const c0 = camera.position.clone();
  await animate(7, (k) => {
    ball.scale.setScalar(4 + easeOut(Math.min(1, k * 1.6)) * 70); ball.material.opacity = .9 * (1 - k);
    ring.scale.setScalar(5 + k * 420); ring.material.opacity = .9 * (1 - k);
    const rad = k * 420; let ch = false, fx = 0;
    for (let i = 0; i < n; i++) { if (gone[i]) continue; const x = rp[i * 2], z = rp[i * 2 + 1]; if (Math.hypot(x, z + 45) < rad) { gone[i] = 1; Rk.setMatrixAt(i, m0); ch = true; if (fx < 7 && Math.random() < .35) { fx++; puff({ x, y: 2, z, vy: rand(5, 12), size: rand(5, 10), grow: 1.6, life: rand(.9, 1.5), color: pick([0xff9a3a, 0xff5a1a, 0xffd27a]), color2: 0x200804, drag: .8 }); } } }
    if (ch) Rk.instanceMatrix.needsUpdate = true;
    camera.position.set(lerp(c0.x, 70, easeInOut(k)), lerp(c0.y, 95, easeInOut(k)), lerp(c0.z, 150, easeInOut(k)));
    _dummy.position.copy(camera.position); _dummy.lookAt(0, lerp(6, 0, k), -45); camera.quaternion.slerp(_dummy.quaternion, Math.min(1, .05 + k * 3));
    addShake(.35 * (1 - k)); if (Math.random() < .18) sfx.boom(rand(.8, 2));
  }, linear);
  fxRoot.remove(ball); fxRoot.remove(ring);
  await sleep(1.2);
  flash('#ffffff', 1, 2.8); sfx.pop(); sfx.boom(2.6);
  await sleep(.5);
  body.classList.remove('alarm'); $('#rmlog').innerHTML = '';
  showEnd();
}
async function showEnd() {
  curOv = null; $('#ovEnd').classList.add('on'); const out = $('#endOut'); out.textContent = '';
  const pct = Math.round(destrBroken / destrTotal * 100);
  const L = [
    "rm: impossible de supprimer '/humanite' : périphérique ou ressource occupé",
    "rm: '/espoir' : protégé en écriture, ignoré",
    'Serveurs du réacteur ...... FONDUS',
    'Bulle IA .................. ÉCLATÉE',
    `Patrimoine détruit ........ ${pct} %`,
    'Australie ................. LIBÉRÉE',
    `Espérance de vie .......... ${INV.life} ans`,
    `Bombe atomique ............ ${NUKE.done ? 'testée (conforme à la notice)' : 'jamais utilisée, comme prévu'}`,
    `Droit au « Q█████beh » .... ${INV.quoi ? 'intact' : 'perdu à jamais'}`,
  ];
  for (const l of L) { await termType(out, censor(l) + '\n', 75); await rsleep(.22); }
  const roll = $('#roll'); roll.hidden = false;
  setTimeout(() => { $('#again').hidden = false; $('#again').focus(); }, 3500);
}
$('#again').addEventListener('click', () => location.reload());
