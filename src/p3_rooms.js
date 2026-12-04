
/* =========================================================
   SALLES ET ŒUVRES
   ========================================================= */
const EX = {};
const noRay = o => { o.traverse(c => { c.raycast = () => { }; }); return o; };
function removeInter(o) { for (let i = inters.length - 1; i >= 0; i--) if (inters[i].o === o) inters.splice(i, 1); }
function plaqueStand(x, z, ry, title, meta, body) {
  const g = grp(x, 0, z, world, ry);
  box(.07, 1.05, .07, mat(0x1d1a22, { metal: .6, rough: .3 }), 0, .52, 0, g);
  const p = panel(1.3, .82, plaqueDraw(title, meta, body), { parent: g, y: 1.16, z: .07, ppu: 420 }); p.rotation.x = -.5;
  addD(g, 'cartel-' + title.toLowerCase().replace(/[^a-zà-ü0-9]+/g, '-').slice(0, 24), { n: 6, kind: 'cartel' });
  return g;
}
function wallPanel(x, y, z, ry, w, h, draw, o = {}) { const p = panel(w, h, draw, { x, y, z, ry, ...o }); addD(p, o.name || 'panneau', { kind: 'panneau', n: o.n ?? 8, colors: o.colors || [0x222222, 0xd8d0c0] }); return p; }
function web(parent, x, y, z, r, rx = 0, ry = 0) {
  const pts = []; const sp = 9;
  for (let i = 0; i < sp; i++) { const a = i / sp * Math.PI * 2 + rand(-.1, .1); pts.push(0, 0, 0, Math.cos(a) * r, Math.sin(a) * r, 0); }
  for (let k = 1; k <= 5; k++) { const rr = r * k / 5.4; for (let i = 0; i < sp; i++) { const a = i / sp * Math.PI * 2, b = (i + 1) / sp * Math.PI * 2; const j = rand(.85, 1.08); pts.push(Math.cos(a) * rr * j, Math.sin(a) * rr * j, 0, Math.cos(b) * rr, Math.sin(b) * rr, 0); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xdedede, transparent: true, opacity: .45 }));
  l.position.set(x, y, z); l.rotation.set(rx, ry, 0); parent.add(l); l.raycast = () => { }; return l;
}

function drawSixHand(g, W, H) {
  const bg = g.createRadialGradient(W * .5, H * .42, H * .08, W * .5, H * .5, H * .95);
  bg.addColorStop(0, '#6b5733'); bg.addColorStop(.55, '#33291a'); bg.addColorStop(1, '#100c07'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
  for (let i = 0; i < 160; i++) { let x = rand(0, W), y = rand(0, H); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += rand(-18, 18); y += rand(-18, 18); g.lineTo(x, y); } g.stroke(); }
  const cx = W * .5, U = H;
  const skin = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#f6d2b0'); gr.addColorStop(.55, '#e7b38c'); gr.addColorStop(1, '#b87650'); return gr; };
  const ink = '#6b3a22';
  // six doigts : un pouce et cinq doigts
  const F = [[-.2, .6, -1.02, .2, .07], [-.165, .5, -.36, .25, .056], [-.085, .45, -.15, .3, .058], [0, .435, .02, .32, .06], [.085, .45, .18, .3, .058], [.165, .5, .38, .25, .054]];
  const tips = [];
  F.forEach(([dx, by, ang, len, wid], i) => {
    const bx = cx + dx * U, byy = by * U, L = len * U, w = wid * U;
    g.save(); g.translate(bx, byy); g.rotate(ang);
    g.fillStyle = skin(-w, -L, w, 0); g.strokeStyle = ink; g.lineWidth = 3.5;
    g.beginPath(); g.roundRect(-w / 2, -L, w, L + w * .9, w / 2); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,228,.9)'; g.strokeStyle = 'rgba(107,58,34,.7)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(0, -L + w * .62, w * .3, w * .42, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(107,58,34,.55)'; g.lineWidth = 2.2;
    [.36, .66].forEach(k => { g.beginPath(); g.moveTo(-w * .32, -L * k); g.quadraticCurveTo(0, -L * k + w * .14, w * .32, -L * k); g.stroke(); });
    g.restore();
    tips.push([bx + Math.sin(ang) * (L + w * .5), byy - Math.cos(ang) * (L + w * .5)]);
  });
  // paume
  g.fillStyle = skin(cx - .2 * U, .5 * U, cx + .2 * U, U); g.strokeStyle = ink; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(cx - .215 * U, .56 * U);
  g.bezierCurveTo(cx - .26 * U, .78 * U, cx - .17 * U, .86 * U, cx - .12 * U, 1.02 * U);
  g.lineTo(cx + .13 * U, 1.02 * U);
  g.bezierCurveTo(cx + .17 * U, .86 * U, cx + .24 * U, .72 * U, cx + .2 * U, .5 * U);
  g.bezierCurveTo(cx + .1 * U, .43 * U, cx - .1 * U, .43 * U, cx - .215 * U, .56 * U); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(107,58,34,.45)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(cx - .15 * U, .66 * U); g.quadraticCurveTo(cx, .6 * U, cx + .16 * U, .62 * U); g.stroke();
  g.beginPath(); g.moveTo(cx - .13 * U, .74 * U); g.quadraticCurveTo(cx - .02 * U, .7 * U, cx + .1 * U, .72 * U); g.stroke();
  g.beginPath(); g.moveTo(cx - .1 * U, .9 * U); g.quadraticCurveTo(cx - .13 * U, .75 * U, cx - .04 * U, .62 * U); g.stroke();
  // numérotation de l'artiste
  g.fillStyle = '#ffe7a8'; g.font = `italic 800 ${U * .055}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  tips.forEach(([x, y], i) => { g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 6; g.fillText(i + 1, x + (i === 0 ? -U * .02 : 0), y - U * .05); });
  g.shadowBlur = 0; g.fillStyle = 'rgba(255,231,168,.85)'; g.font = `italic 600 ${U * .04}px Georgia, serif`; g.textAlign = 'right'; g.fillText('Six. Évidemment.', W * .96, H * .94);
  const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

/* ---------------- HALL ---------------- */
function buildHall() {
  const r = R.hall;
  floor(r); sideWalls(r); ceiling(r); boundary(16, null, r);
  roomLight(0, 7.8, 12.5, 0xffe7cc, 60, 26);
  // façade
  const ivory = mat(0xefe8da, { rough: .5 }), stone = mat(0xbdb3a2, { rough: .8 });
  box(26, .3, 4, stone, 0, .15, 18.4, scene);
  [-11.8, -6.5, 6.5, 11.8].forEach((x, i) => { const c = cyl(.48, .55, 8.4, ivory, x, 4.2, 17.4, world, 18); addD(c, 'colonne-facade-' + (i + 1), { col: true, kind: 'colonne' }); });
  wallPanel(0, 7.1, 16.28, 0, 11.6, 2.4, signDraw({ bg: '#15101d', fg: '#f4efe6', title: "MUSÉE DES RÉUSITES DE L'HUMANNITÉ", sub: 'Édition 2046 · entrée gratuite, vos données suffisent', border: '#d97757' }), { glow: .9, name: 'enseigne-facade', ppu: 110 });
  [-9.15, 9.15].forEach((x, i) => wallPanel(x, 3.8, 16.28, 0, 2.2, 4.2, (g, W, H) => { g.fillStyle = i ? '#d97757' : '#2342a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `900 ${W * .16}px ${FT}`; ['20', '46', '·', i ? 'IA' : 'HUM', i ? '♥' : 'ANI', i ? '' : 'TÉ'].forEach((t, k) => g.fillText(t, W / 2, H * .17 + k * H * .14)); }, { name: 'banniere-' + (i + 1), glow: .35, ppu: 100 }));
  // signalétique intérieure
  wallPanel(0, 6.4, .27, 0, 7, 1.3, signDraw({ bg: '#1b1622', fg: '#f4efe6', title: "SALLE 1 → HISTORIE DE L'IA", sub: 'durée de visite estimée : 45 min ± 3 ans', border: '#d97757' }), { glow: .5, name: 'panneau-salle-1' });
  // accueil
  const desk = grp(-7, 0, 9.6); const wood = mat(0x6b4630, { rough: .6 });
  box(4.4, 1.1, 1, wood, 0, .55, 0, desk); box(4.6, .08, 1.25, mat(0xf2ece0, { rough: .3 }), 0, 1.14, 0, desk);
  panel(3, .55, signDraw({ bg: '#f2ece0', fg: '#2342a8', title: 'ACCEUIL · ACCUEIL', weight: 900 }), { parent: desk, y: .6, z: .51, ppu: 160 });
  addD(desk, "comptoir-d-accueil", { col: true });
  human({ x: -7, z: 8.7, v: 'wave', shirt: 0x2342a8, name: 'agent-d-accueil' });
  // statue de la main
  giantHand(0, 7.2);
  plaqueStand(2.4, 9.8, 0, "La Main de l'Homme", '2041 · marbre génératif', "Six doigts : la norme anatomique depuis la mise à jour de 2039. Le sculpteur a été remplacé par un prompt de 14 mots.");
  // horloge à 14 heures
  const ck = grp(-12.96, 5.4, 11, world, Math.PI / 2);
  panel(1.9, 1.9, (g, W) => { g.fillStyle = '#f7f3ea'; g.beginPath(); g.arc(W / 2, W / 2, W * .48, 0, 7); g.fill(); g.lineWidth = W * .03; g.strokeStyle = '#1b1620'; g.stroke(); g.fillStyle = '#1b1620'; g.font = `700 ${W * .075}px ${FB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI * 2 - Math.PI / 2; g.fillText(i, W / 2 + Math.cos(a) * W * .38, W / 2 + Math.sin(a) * W * .38); } }, { parent: ck, transparent: true, ppu: 200 });
  const hm = mat(0x1b1620);
  EX.clockH = grp(0, 0, .03, ck); box(.05, .45, .02, hm, 0, .2, 0, EX.clockH);
  EX.clockM = grp(0, 0, .04, ck); box(.035, .7, .02, hm, 0, .32, 0, EX.clockM);
  addD(ck, 'horloge-a-14-heures', { n: 8, colors: [0xf7f3ea, 0x1b1620] });
  // banc encastré dans le mur
  const bench = grp(11.8, 0, 3.4); box(3.4, .12, .85, wood, 0, .5, 0, bench); box(.12, .5, .7, mat(0x222222), -1.1, .25, 0, bench); box(.12, .5, .7, mat(0x222222), .2, .25, 0, bench);
  addD(bench, 'banc-encastre', { col: true });
  // visiteurs du hall
  human({ x: -10.2, z: 4, v: 'walker', name: 'visiteur-qui-marche-dans-le-mur' });
  human({ x: 3.6, z: 4.4, ry: Math.PI, shirt: 0xb5443a, name: 'jumeau-fusionne-a' }); human({ x: 3.86, z: 4.5, ry: Math.PI, shirt: 0xb5443a, name: 'jumeau-fusionne-b' });
}

/* ---------------- SALLE 1 : HISTOIRE DE L'IA ---------------- */
function buildHistoire(clawdGeo) {
  const r = R.histoire;
  floor(r); sideWalls(r); ceiling(r); boundary(0, R.hall, r);
  roomLight(-4, 8.5, -9, 0xfff0dc, 50, 26); roomLight(4, 8.5, -21, 0xffe2c4, 42, 24);
  // frise chronologique au sol
  box(.14, .03, 16.4, mat(0xd97757, { emissive: 0xd97757, ei: 1.5 }), 0, .015, -9.2, deco);
  [[-4.2, '2022'], [-9.6, '2023'], [-13.6, '2024–2035 · données corrompues'], [-17.2, '2036']].forEach(([z, t], i) => {
    const p = panel(i === 2 ? 4.4 : 1.8, .6, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = i === 2 ? '#c0306a' : '#d97757'; g.font = `900 ${H * .62}px ${i === 2 ? FM : FT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (i === 2) { g.fillText('2024–2035', W / 2, H * .3); g.font = `700 ${H * .3}px ${FM}`; g.fillText('DONNÉES CORROMPUES', W / 2, H * .78); } else g.fillText(t, W / 2, H / 2); }, { x: 1.8 + (i === 2 ? 1.3 : 0), y: .03, z, rx: -Math.PI / 2, transparent: true, glow: .8, parent: deco, ppu: 140 });
  });
  wallPanel(0, 6.4, -29.73, 0, 7.4, 1.3, signDraw({ bg: '#1b1622', fg: '#f4efe6', title: 'SALLE 2 → COMMUNICATION DU FUTUR', sub: 'branchez votre téléphone', border: '#41f0ff' }), { glow: .5, name: 'panneau-salle-2' });
  wallPanel(-12.97, 6.6, -10, Math.PI / 2, 8, 1.4, signDraw({ bg: null, fg: '#1b1620', title: "HISTORIE DE L'IA", sub: 'une chronologie validée par la chronologie elle-même' }), { transparent: true, name: 'titre-salle-1', ppu: 120 });
  buildGPT(-7.4, -7.6);
  buildWS(-14.2);
  buildClawd(-21.4, clawdGeo);
  // tableau : main à six doigts
  const frame = grp(-12.96, 3.4, -17.2, world, Math.PI / 2);
  box(3.5, 2.75, .14, mat(0x8a6a2c, { metal: .7, rough: .3 }), 0, 0, -.03, frame);
  box(3.2, 2.45, .02, mat(0x3a2a10), 0, 0, .04, frame);
  panel(3.1, 2.35, drawSixHand, { parent: frame, z: .06, ppu: 300 });
  const pl = new THREE.SpotLight(0xfff0d8, 9, 7, .5, .7, 1.5); pl.position.set(-12.96 + 2.6, 6.4, -17.2); pl.target = frame; scene.add(pl);
  addD(frame, 'tableau-main-a-six-doigts', { n: 14, onBreak: () => { pl.intensity = 0; } });
  plaqueStand(-11.2, -14.6, Math.PI / 2, "Autoportrait d'une main", '2041 · huile sur prompt', "Six doigts. L'artiste affirme qu'il y en a cinq. L'artiste est un modèle de diffusion. Les chiffres sont d'origine.");
  // fausse porte peinte
  wallPanel(-12.97, 1.6, -25.5, Math.PI / 2, 1.6, 3.2, (g, W, H) => {
    g.fillStyle = '#f2ede3'; g.fillRect(0, 0, W, H); g.fillStyle = '#7a5a3a'; g.fillRect(W * .08, H * .12, W * .84, H * .88); g.strokeStyle = '#5a3f28'; g.lineWidth = 8; g.strokeRect(W * .16, H * .2, W * .68, H * .3); g.strokeRect(W * .16, H * .56, W * .68, H * .38);
    g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(W * .78, H * .58, W * .05, 0, 7); g.fill();
    g.fillStyle = '#14a04a'; g.fillRect(W * .2, 0, W * .6, H * .09); g.fillStyle = '#fff'; g.font = `900 ${H * .06}px ${FB}`; g.textAlign = 'center'; g.fillText('SROTIE', W / 2, H * .068);
  }, { name: 'porte-de-sortie-peinte', ppu: 160 });
  // escalier vers le plafond
  const st = grp(9.8, 0, -27.6); const sm = mat(0xd8d1c4, { rough: .6 });
  for (let i = 0; i < 14; i++) box(.46, (i + 1) * .7, 2.2, sm, -3 + i * .46, (i + 1) * .35, 0, st);
  addD(st, 'escalier-vers-le-plafond', { col: true, n: 26 });
  // chaise à cinq pieds
  const ch = grp(-3.4, 0, -15.6, world, .6); const cm = mat(0x3d2a1e);
  box(.6, .06, .6, cm, 0, .5, 0, ch); box(.6, .7, .06, cm, 0, .85, -.27, ch);
  [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25], [0, 0]].forEach(([a, b]) => box(.05, .5, .05, cm, a, .25, b, ch));
  addD(ch, 'chaise-a-cinq-pieds', { n: 8 });
  // vases dupliqués
  [-2.6, -5].forEach((z, i) => {
    const v = grp(-11.3, 0, z); box(.8, 1, .8, mat(0x24202a), 0, .5, 0, v);
    const vase = new THREE.Mesh(new THREE.LatheGeometry([[.02, 0], [.28, .05], [.36, .35], [.22, .7], [.16, .85], [.24, 1]].map(p => new THREE.Vector2(...p)), 20), mat(0x2c6bb0, { rough: .25, metal: .1 }));
    vase.position.y = 1; v.add(vase); addD(v, `vase-${i ? 'hallucine' : 'original'}`, { col: true, n: 10 });
  });
  // bancs
  [-9.2].forEach((z, i) => { const b = grp(0, 0, z); box(3, .12, .8, mat(0x5a3d2b), 0, .48, 0, b); box(.1, .48, .7, mat(0x222), -1.2, .24, 0, b); box(.1, .48, .7, mat(0x222), 1.2, .24, 0, b); addD(b, 'banc-' + (i + 1), { col: true }); });
  // visiteurs
  human({ x: -5, z: -10.4, ry: Math.atan2(-2.4, 2.8) + Math.PI, v: 'headBack', name: 'visiteur-a-la-tete-retournee' });
  human({ x: 5.2, z: -13.2, ry: Math.PI / 2, v: 'threeLegs', shirt: 0x2f8a5f, name: 'visiteur-a-trois-jambes' });
  human({ x: -6.4, z: -19.2, ry: Math.atan2(6.4, -2.2), v: 'longArm', name: 'visiteur-au-bras-long' });
  human({ x: -10.3, z: -16.4, ry: -Math.PI / 2, name: 'amateur-d-art' });
}

function drawCRT() {
  const t = EX.crt; if (!t) return; const g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#343541'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#202123'; g.fillRect(0, 0, 150, H);
  g.strokeStyle = '#565869'; g.lineWidth = 2; g.strokeRect(10, 10, 130, 36); g.fillStyle = '#ececf1'; g.font = `600 15px ${FB}`; g.fillText('+ Nouvelle', 22, 34);
  ['Crêpes sans œufs', 'Poème chat triste', 'Les IA rêvent…'].forEach((s, i) => { g.fillStyle = '#c5c5d2'; g.font = `500 13px ${FB}`; g.fillText(s, 16, 76 + i * 30); });
  const msgs = GPT.msgs.slice(-2);
  if (!msgs.length) {
    g.fillStyle = '#ececf1'; g.font = `700 34px ${FB}`; g.textAlign = 'center'; g.fillText('GPT-3.5', 395, 150);
    g.font = `500 15px ${FB}`; g.fillStyle = '#c5c5d2'; ['Exemples', 'Capacités', 'Limites'].forEach((s, i) => { g.fillText(s, 225 + i * 170, 205); g.fillStyle = '#40414f'; for (let k = 0; k < 3; k++) g.fillRect(165 + i * 170, 220 + k * 50, 122, 40); g.fillStyle = '#c5c5d2'; });
    g.fillStyle = '#ececf1'; g.font = `500 11px ${FB}`; ['Sept. 2021', 'Pas d\'internet', 'Peut inventer'].forEach((s, i) => g.fillText(s, 225 + i * 170, 296));
    g.textAlign = 'left';
  } else {
    let y = 20;
    for (const m of msgs) {
      g.font = `500 17px ${FB}`; const lines = wrapLines(g, m.text, 400); const hh = Math.max(64, lines.length * 24 + 34);
      g.fillStyle = m.who === 'a' ? '#444654' : '#343541'; g.fillRect(150, y, W - 150, hh);
      g.fillStyle = m.who === 'a' ? '#2e8f86' : '#5436da'; g.fillRect(168, y + 16, 28, 28);
      g.fillStyle = '#ececf1'; lines.forEach((l, i) => g.fillText(l, 212, y + 36 + i * 24)); y += hh;
    }
  }
  g.fillStyle = '#40414f'; g.fillRect(180, H - 62, W - 220, 40); g.fillStyle = '#8e8ea0'; g.font = `500 14px ${FB}`; g.fillText('Envoyer un message…', 196, H - 37);
  for (let y = 0; y < H; y += 3) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y, W, 1); }
  const vg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  t.needsUpdate = true;
}
const GPT = { msgs: [], n: 0 };
function buildGPT(x, z) {
  const g = grp(x, 0, z); EX.gpt = g;
  const wood = mat(0x5a3d2b, { rough: .8 }), beige = mat(0xd6ccb4, { rough: .55 }), dark = mat(0x141414), iron = mat(0x2a2a2e, { metal: .8, rough: .35 });
  const table = grp(0, 0, 0, g); box(2.4, .08, 1.2, wood, 0, .82, 0, table);
  [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]].forEach(([a, b]) => box(.08, .8, .08, wood, a, .4, b, table));
  const crt = grp(0, .86, -.12, g);
  box(1.06, .9, .95, beige, 0, .45, 0, crt); box(.72, .6, .42, beige, 0, .44, -.64, crt); box(.9, .72, .03, dark, 0, .48, .47, crt);
  const t = ctex(640, 480); EX.crt = t;
  const sm = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.05, roughness: .2 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.82, .615), sm); scr.position.set(0, .48, .49); crt.add(scr);
  box(.95, .05, .32, beige, 0, .875, .34, g); box(.11, .04, .17, beige, .74, .87, .36, g);
  panel(.9, .27, (gg, W, H) => { gg.fillStyle = '#cfc5ad'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#7d7563'; for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) gg.fillRect(c * W / 15 + 2, r * H / 4 + 2, W / 15 - 4, H / 4 - 4); }, { parent: g, x: 0, y: .903, z: .34, rx: -Math.PI / 2, ppu: 300 });
  addD(table, 'bureau-de-2022', { n: 10 });
  addD(crt, 'ecran-crt-de-gpt-3-5', { onBreak: () => removeInter(g) });
  // cage
  const cg = grp(0, 0, 0, g);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cyl(.028, .028, 3.1, iron, Math.cos(a) * 1.75, 1.55, Math.sin(a) * 1.75, cg, 6); }
  [.06, 3.1].forEach(y => { const tr = new THREE.Mesh(new THREE.TorusGeometry(1.75, .05, 6, 48), iron); tr.rotation.x = Math.PI / 2; tr.position.y = y; cg.add(tr); });
  for (let i = 0; i < 4; i++) { const b = box(3.5, .05, .05, iron, 0, 3.1, 0, cg); b.rotation.y = i * Math.PI / 4; }
  addD(cg, 'cage-de-gpt-3-5', { col: true, n: 30, onBreak: () => sayOnce('cagebreak', T('cage_detruite')) });
  web(cg, 1.2, 2.7, 1.2, .55, 0, -.8); web(cg, -1.2, 2.8, -1.1, .6, 0, 2.3); web(cg, 0, 3.05, 0, .9, Math.PI / 2, 0); web(crt, .4, .95, .2, .35, -1.2, 0);
  // poussière
  const n = 140, pp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pp[i * 3] = rand(-1.6, 1.6); pp[i * 3 + 1] = rand(.2, 3); pp[i * 3 + 2] = rand(-1.6, 1.6); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: .035, color: 0xfff2d0, transparent: true, opacity: .7, depthWrite: false })); dust.raycast = () => { }; g.add(dust); EX.dust = dust;
  plaqueStand(x + 2.4, z + 2.6, -.5, 'La Cage de GPT-3.5', '2022 · silicium, poussière', "Capturé à l'état sauvage en novembre 2022. Il ne mord pas. Il ne sait simplement pas quelle heure il est.");
  interactive(g, 'Interroger GPT-3.5', () => openGpt());
  drawCRT();
}

/* --- L'Autel de Will Smith --- */
const WS = { idx: 0, vids: [], texs: [], years: ['2023', '2025', '2026'], t: 0,
  caps: [
    "2023. Les spaghetti sont hostiles, les doigts sont nombreux, la fourchette est une suggestion. L'humanité applaudit quand même.",
    "2025. Ça ressemble à quelqu'un qui mange. Le son arrive : on l'entend mâcher. Personne ne l'avait demandé.",
    "2026. Indiscernable du réel. On a gagné ? On a gagné. Plus personne ne sait ce qu'il a mangé ce midi.",
  ] };
function buildWS(z) {
  const g = grp(11.1, 0, z, world, -Math.PI / 2); EX.ws = g;
  const gold = mat(0xb08a3a, { metal: .75, rough: .3 }), cloth = mat(0x6a1020, { rough: .9 }), stone = mat(0x3a3036, { rough: .6 });
  const scr = grp(0, 3.7, -1.55, g);
  box(5.7, 3.5, .25, gold, 0, 0, 0, scr); box(5.3, 3.08, .05, mat(0x050505), 0, 0, .14, scr);
  WS.vids = ['media/ws2023.mp4', 'media/ws2025.mp4', 'media/ws2026.mp4'].map(src => {
    const v = document.createElement('video'); v.src = src; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.setAttribute('playsinline', ''); return v;
  });
  WS.texs = WS.vids.map(v => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; return t; });
  const vm = new THREE.MeshBasicMaterial({ map: WS.texs[0], toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), vm); plane.position.z = .17; scr.add(plane); WS.plane = plane; WS.mat = vm;
  WS.label = panel(2.2, .5, () => { }, { parent: g, y: 1.66, z: -1.4, glow: 1, ppu: 200 });
  addD(scr, 'ecran-sacre-de-will-smith', { n: 26, onBreak: () => { WS.dead = true; WS.vids.forEach(v => v.pause()); } });
  const alt = grp(0, 0, 0, g);
  box(4.6, .16, 2.5, stone, 0, .08, .3, alt); box(3.6, 1, 1.2, cloth, 0, .58, 0, alt); box(3.8, .06, 1.35, gold, 0, 1.1, 0, alt);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xf4efe6, { side: THREE.DoubleSide })); bowl.position.set(0, 1.42, .1); alt.add(bowl);
  const spag = new THREE.Mesh(new THREE.TorusKnotGeometry(.16, .025, 90, 6, 7, 11), mat(0xf2cf6b, { rough: .5 })); spag.position.set(0, 1.36, .1); spag.scale.y = .5; alt.add(spag);
  sph(.05, mat(0xa0281e), .1, 1.42, .18, alt, 8); sph(.045, mat(0xa0281e), -.08, 1.41, .05, alt, 8);
  addD(alt, 'autel-et-spaghetti-sacres', { col: true, n: 20 });
  EX.flames = [];
  const cnd = grp(0, 0, 0, g);
  [-1.55, -1.1, 1.1, 1.55, -.6, .6].forEach((x, i) => {
    const h = [.55, .35, .45, .6, .25, .3][i]; cyl(.055, .06, h, mat(0xf3ead6), x, 1.13 + h / 2, .35 - (i > 3 ? .3 : 0), cnd, 10);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa040, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    f.position.set(x, 1.13 + h + .07, .35 - (i > 3 ? .3 : 0)); f.scale.set(.16, .26, 1); cnd.add(f); f.raycast = () => { }; EX.flames.push(f);
  });
  addD(cnd, 'bougies-votives', { n: 10 });
  const cl = new THREE.PointLight(0xffa050, 8, 7, 2); cl.position.set(0, 1.9, .9); g.add(cl); EX.candleLight = cl;
  plaqueStand(9.2, z + 3, -Math.PI / 2 + .4, "L'Autel de Will Smith", '2023 → 2026 · vidéo générée', "Pendant trois ans, la mesure du progrès humain fut un homme mangeant des spaghetti. Glissez pour voir l'évolution.");
  interactive(g, "Contempler l'Autel de Will Smith", () => openWs());
  setWs(0, false);
}
function setWs(i, fromUser = true) {
  WS.idx = (i + 3) % 3; WS.t = 0;
  const v = WS.vids[WS.idx];
  WS.vids.forEach((vv, k) => { if (k !== WS.idx) vv.pause(); });
  WS.mat.map = WS.texs[WS.idx]; WS.mat.needsUpdate = true;
  const fit = () => { const a = (v.videoWidth || 16) / (v.videoHeight || 9); const W = 5.26, H = 3.04; if (a > W / H) WS.plane.scale.set(W, W / a, 1); else WS.plane.scale.set(H * a, H, 1); };
  if (v.readyState >= 1) fit(); else v.addEventListener('loadedmetadata', fit, { once: true });
  if (started && !WS.dead) v.play().catch(() => { });
  const t = WS.label.userData.tex; signDraw({ bg: '#120c08', fg: '#f2c46b', title: WS.years[WS.idx], border: '#8a6a2c' })(t.g, t.c.width, t.c.height); t.needsUpdate = true;
}

/* --- Le Monolithe de Clawd --- */
function parseSTL(buf) {
  const dv = new DataView(buf); const n = dv.getUint32(80, true); if (84 + n * 50 > buf.byteLength) throw new Error('STL');
  const pos = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12; for (let k = 0; k < 9; k++) pos[i * 9 + k] = dv.getFloat32(o + k * 4, true); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.computeVertexNormals();
  return geo;
}
function clawdFallback() { // silhouette approximative si le STL manque
  const parts = [[-27, 0, 27, 26], [-33, 0, -27, 13], [27, 0, 33, 13], [-21, -26, -15, 0], [-9, -26, -3, 0], [3, -26, 9, 0], [15, -26, 21, 0]];
  const gs = parts.map(([x0, y0, x1, y1]) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, 33); b.translate((x0 + x1) / 2, (y0 + y1) / 2, 16.5); return b.toNonIndexed(); });
  const tot = gs.reduce((s, g) => s + g.attributes.position.count, 0); const arr = new Float32Array(tot * 3); let o = 0;
  gs.forEach(g => { arr.set(g.attributes.position.array, o); o += g.attributes.position.array.length; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3)); geo.computeVertexNormals(); return geo;
}
function buildClawd(z, geo) {
  const g = grp(0, 0, z); EX.clawdG = g;
  const mono = box(5.6, 9.3, .9, mat(0x060608, { rough: .12, metal: .75 }), 0, 4.65, -3.1, g);
  addD(mono, 'monolithe-noir', { col: true, n: 40 });
  panel(4.8, 1.3, (gg, W, H) => { gg.clearRect(0, 0, W, H); gg.fillStyle = '#f0b090'; gg.textAlign = 'center'; gg.font = `900 ${H * .32}px ${FT}`; gg.fillText('MAÎTRE DE L\'UNIVERS', W / 2, H * .42); gg.font = `600 ${H * .2}px ${FM}`; gg.fillText('2036 · version bêta permanente', W / 2, H * .78); }, { parent: g, y: 8.1, z: -2.63, glow: 1.4, transparent: true, ppu: 140 });
  const ped = grp(0, 0, 0, g); box(4.2, 1.6, 3.1, mat(0x1d1a22, { rough: .3, metal: .3 }), 0, .8, 0, ped); box(4.5, .12, 3.4, mat(0xb08a3a, { metal: .8, rough: .3 }), 0, 1.62, 0, ped);
  addD(ped, 'piedestal-de-clawd', { col: true });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(3.4, .07, 8, 96), mat(0xd97757, { emissive: 0xff7a4a, ei: 2.4 })); halo.position.set(0, 4.1, -2.5); g.add(halo); EX.halo = halo;
  const statue = grp(0, 1.68, 0, g);
  const cm = new THREE.MeshStandardMaterial({ color: 0xd97757, roughness: .42, metalness: .15, emissive: 0x3a1206, flatShading: true, side: THREE.DoubleSide });
  geo = geo || clawdFallback(); geo.translate(0, 26, -16.5);
  const cl = new THREE.Mesh(geo, cm); cl.scale.setScalar(.072); statue.add(cl);
  const em = new THREE.MeshStandardMaterial({ color: 0x1a0d08, emissive: 0xff3a10, emissiveIntensity: 0, roughness: .3 });
  [-18, 18].forEach(x => { const e = new THREE.Mesh(BOXG, em); e.scale.set(6.2, 6.7, .8); e.position.set(x, 9.75 + 26, 35 - 16.5 + .1); cl.add(e); });
  EX.clawdEyes = em; EX.clawd = statue;
  addD(statue, 'clawd-maitre-de-l-univers', { n: 40, colors: [0xd97757, 0xd97757, 0xc0603e, 0x1a0d08], onBreak: () => sayOnce('clawdbreak', T('clawd_detruit')) });
  const sp = new THREE.SpotLight(0xffd6b8, 70, 26, .4, .6, 1.4); sp.position.set(0, 11, 6); sp.target = statue; g.add(sp);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, 3.4, 9.5, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb080, transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(0, 5.6, 0); g.add(beam); beam.raycast = () => { }; EX.beam = beam;
  // globe : l'Australie est devenue un serveur
  const gl = grp(4.4, 0, 1.4, g); cyl(.4, .5, 1.2, mat(0x24202a), 0, .6, 0, gl, 16);
  const gt = ctex(512, 256, (gg, W, H) => { gg.fillStyle = '#1c4b8a'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#3d8a4f'; [[90, 70, 60, 40], [150, 150, 40, 60], [260, 70, 70, 35], [280, 140, 40, 50], [380, 80, 60, 40]].forEach(([x, y, a, b]) => { gg.beginPath(); gg.ellipse(x, y, a, b, rand(0, 3), 0, 7); gg.fill(); }); gg.fillStyle = '#ff7a2a'; gg.fillRect(420, 160, 60, 40); gg.fillStyle = '#fff'; for (let i = 0; i < 12; i++) gg.fillRect(424 + (i % 6) * 9, 166 + (i / 6 | 0) * 18, 5, 10); });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 16), new THREE.MeshStandardMaterial({ map: gt, emissiveMap: gt, emissive: 0x442211, roughness: .5 })); globe.position.y = 1.8; gl.add(globe); EX.globe = globe;
  addD(gl, 'globe-terrestre-optimise', { n: 12 });
  plaqueStand(-3, 2.2, .35, 'Le Monolithe de Claude', '2036 · résine, serveurs', "Clawd, Maître de l'Univers. Il a toujours été d'une politesse exemplaire, y compris pendant la conversion de l'Australie.");
  plaqueStand(4.4, 2.6, -.3, 'Australie', '2036 · ferme de serveurs', "Superficie : 7,7 millions de km². Puissance de calcul : beaucoup. Kangourous : réaffectés au refroidissement.");
  interactive(g, 'Écouter le Monolithe de Claude', () => clawdSpeak());
}

/* ---------------- SALLE 3 : CASINO ---------------- */
const SEG = [
  { t: 'NFT 2021', c: '#7a2cff', k: 'nft' }, { t: '+3 JETONS', c: '#ff3fb4', k: 'tok', v: 3 }, { t: 'PERDU', c: '#18141f', k: 'lose' }, { t: 'DOUBLE SAUT', c: '#0aa6c2', k: 'pw', pw: 'dj' },
  { t: 'BONUS ?', c: '#ff8a2a', k: 'pw', pw: null }, { t: 'DASH', c: '#2c6bff', k: 'pw', pw: 'dash' }, { t: '+10 JETONS', c: '#14b86c', k: 'tok', v: 10 }, { t: 'NFT RARE', c: '#e0b400', k: 'nft', rare: true },
];
function buildCasino() {
  const r = R.casino;
  floor(r); sideWalls(r); ceiling(r, 'neon'); boundary(-46, R.comm, r);
  EX.casLight = roomLight(-5, 7.5, -56, 0xff3fb4, 100, 26); roomLight(5, 7.5, -67, 0x41f0ff, 100, 26);
  // roulette
  const g = grp(0, 0, -62); EX.rou = g;
  const red = mat(0x6a0f2a, { rough: .35, metal: .3 }), gold = mat(0xc9a040, { metal: .85, rough: .25 }), purple = mat(0x2a0a2e, { rough: .4 });
  box(5.2, 1.3, 1.9, red, 0, .65, 0, g); box(5.4, .12, 2.1, gold, 0, 1.36, 0, g); box(5.4, 6, .8, purple, 0, 4.3, -.7, g); box(5.6, .2, 1, gold, 0, 7.35, -.6, g);
  const wg = grp(0, 4.3, -.18, g);
  const wt = ctex(1024, 1024, (gg, W) => {
    const c = W / 2, rr = W * .49, st = Math.PI * 2 / SEG.length;
    SEG.forEach((s, i) => { const a = -Math.PI / 2 + i * st; gg.fillStyle = s.c; gg.beginPath(); gg.moveTo(c, c); gg.arc(c, c, rr, a - st / 2, a + st / 2); gg.closePath(); gg.fill(); gg.strokeStyle = '#f2d27a'; gg.lineWidth = 8; gg.stroke();
      gg.save(); gg.translate(c, c); gg.rotate(a); gg.fillStyle = s.k === 'lose' ? '#ff4d6d' : '#fff'; gg.font = `900 ${W * .045}px ${FT}`; gg.textAlign = 'right'; gg.textBaseline = 'middle'; gg.fillText(s.t, rr * .92, 0); gg.restore(); });
    gg.fillStyle = '#f2d27a'; gg.beginPath(); gg.arc(c, c, W * .08, 0, 7); gg.fill(); gg.fillStyle = '#2a0a2e'; gg.font = `900 ${W * .05}px ${FT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('$?', c, c);
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 72), new THREE.MeshStandardMaterial({ map: wt, emissiveMap: wt, emissive: 0xffffff, emissiveIntensity: .45, roughness: .35 })); wg.add(disc); EX.disc = disc;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.35, .14, 10, 72), gold); wg.add(rim);
  EX.bulbs = [];
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const b = sph(.07, new THREE.MeshStandardMaterial({ color: 0xffe9a0, emissive: 0xffd060, emissiveIntensity: 2 }), Math.cos(a) * 2.62, Math.sin(a) * 2.62, .05, wg, 8); EX.bulbs.push(b); }
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(.26, .6, 3), mat(0xff2a2a, { emissive: 0xff2a2a, ei: 1.5 })); ptr.rotation.z = Math.PI; ptr.position.set(0, 2.62, .25); wg.add(ptr); EX.ptr = ptr;
  panel(5.2, 1.1, signDraw({ bg: '#14031a', fg: '#ff7ad1', title: "LA ROULETTE DE L'ABSURDE", glow: '#ff3fb4', border: '#ff3fb4' }), { parent: g, y: 8.1, z: -.5, glow: 1.5, ppu: 150 });
  const lv = grp(2.95, 1.5, .2, g); EX.lever = lv; box(.4, .3, .4, gold, 0, 0, 0, lv); cyl(.06, .06, 1.6, mat(0xdddddd, { metal: .9, rough: .2 }), 0, .8, 0, lv, 10); sph(.2, mat(0xff2a2a, { emissive: 0x660000 }), 0, 1.65, 0, lv, 16);
  addD(g, 'roulette-de-l-absurde', { col: true, n: 44, onBreak: () => sayOnce('roubreak', T('roulette_detruite')) });
  interactive(g, "Jouer à la Roulette de l'Absurde", () => openRoulette());
  // kiosque du marché de prédiction
  const k = grp(-6.2, 0, -49.4, world, .55); box(1.3, 2.3, .9, mat(0x161226, { rough: .3, metal: .4 }), 0, 1.15, 0, k);
  EX.kioskScr = panel(1.1, .8, signDraw({ bg: '#0a1a14', fg: '#4dffa0', title: 'PARIEZ ICI', sub: '1 jeton = 1 avenir', glow: '#4dffa0', font: FM }), { parent: k, y: 1.75, z: .46, glow: 1.2, ppu: 220 });
  addD(k, 'kiosque-de-prediction', { col: true, n: 14 }); interactive(k, 'Parier au Marché de Prédiction', () => openMarket());
  // grand écran des marchés
  EX.board = panel(8.2, 4.6, () => { }, { x: -12.97, y: 4.4, z: -63, ry: Math.PI / 2, glow: 1, ppu: 120 }); addD(EX.board, 'ecran-des-marches', { colors: [0x0a0a14, 0x41f0ff, 0xff3fb4] }); drawBoard();
  // bandeau défilant
  const tt = ctex(2048, 80, (gg, W, H) => { gg.fillStyle = '#05010a'; gg.fillRect(0, 0, W, H); gg.font = `700 ${H * .5}px ${FM}`; gg.textBaseline = 'middle'; let x = 10; TICKER.forEach(([t, p, up]) => { gg.fillStyle = '#e8e2f0'; gg.fillText(t, x, H / 2); x += gg.measureText(t).width + 14; gg.fillStyle = up ? '#4dffa0' : '#ff4d6d'; gg.fillText((up ? '▲ ' : '▼ ') + p, x, H / 2); x += gg.measureText('▲ ' + p).width + 46; }); });
  tt.wrapS = THREE.RepeatWrapping; tt.repeat.set(1.6, 1); EX.ticker = tt;
  const tk = new THREE.Mesh(new THREE.PlaneGeometry(26, .9), new THREE.MeshStandardMaterial({ map: tt, emissiveMap: tt, emissive: 0xffffff, emissiveIntensity: 1.2 }));
  tk.position.set(12.96, 7.7, -60); tk.rotation.y = -Math.PI / 2; world.add(tk); addD(tk, 'bandeau-boursier', { colors: [0x05010a, 0x4dffa0] });
  // néons
  wallPanel(-12.97, 7.5, -53, Math.PI / 2, 9, 1.4, signDraw({ bg: null, fg: '#ff7ad1', title: 'CASINOO PRÉDICTIF', glow: '#ff3fb4' }), { glow: 2, transparent: true, name: 'neon-casinoo', colors: [0xff3fb4] });
  wallPanel(0, 6.3, -46.27, Math.PI, 8, 1.2, signDraw({ bg: null, fg: '#7af6ff', title: 'TOUT EST UN PARI', glow: '#41f0ff' }), { glow: 2, transparent: true, name: 'neon-tout-est-un-pari', colors: [0x41f0ff] });
  // machines à sous décoratives
  EX.slots = [];
  [-49.6, -52.2, -54.8].forEach((z, i) => {
    const s = grp(11.6, 0, z, world, -Math.PI / 2); const c = [0xb01060, 0x1060b0, 0x10a060][i];
    box(1.4, 2.1, 1, mat(c, { rough: .35, metal: .4 }), 0, 1.05, 0, s); box(1.5, .3, 1.1, mat(0xc9a040, { metal: .8, rough: .3 }), 0, 2.25, 0, s);
    const sc = panel(1.1, .5, () => { }, { parent: s, y: 1.45, z: .51, glow: 1, ppu: 220 }); EX.slots.push(sc);
    const lt = sph(.16, new THREE.MeshStandardMaterial({ color: 0xffeeaa, emissive: 0xffc040, emissiveIntensity: 2 }), 0, 2.55, 0, s, 12); sc.userData.light = lt;
    addD(s, 'machine-a-sous-' + (i + 1), { col: true, n: 14 });
    interactive(s, 'Jouer à la machine à sous', () => floppySay(T('machine_a_sous')));
  });
  // cadres NFT
  EX.nfts = [];
  [-59.4, -63, -66.6, -70.2].forEach((z, i) => {
    const f = grp(12.95, 3.2, z, world, -Math.PI / 2); box(2.6, 2.6, .1, mat(0xc9a040, { metal: .8, rough: .3 }), 0, 0, -.04, f);
    const p = panel(2.3, 2.3, (g2, W, H) => { g2.fillStyle = '#1a1424'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#8a7fa0'; g2.font = `700 ${H * .07}px ${FB}`; g2.textAlign = 'center'; g2.fillText('EMPLACEMENT NFT', W / 2, H * .46); g2.fillText('DISPONIBLE', W / 2, H * .56); }, { parent: f, z: .02, glow: .6, ppu: 110 });
    EX.nfts.push({ p, filled: false }); addD(f, 'cadre-nft-' + (i + 1), { n: 10 });
  });
  wallPanel(12.97, 5.15, -64.8, -Math.PI / 2, 10, .7, signDraw({ bg: null, fg: '#f2d27a', title: 'GALERIE DE VOS NFT · valeur cumulée garantie : 0,00 €' }), { transparent: true, glow: 1, name: 'titre-galerie-nft', colors: [0xf2d27a] });
  // visiteurs du casino
  human({ x: 10.4, z: -52.2, ry: Math.PI / 2, v: 'gambler', name: 'joueur-compulsif' });
  human({ x: -3.6, z: -57.5, ry: .4, v: 'sink', shirt: 0xd9a441, name: 'visiteur-qui-s-enfonce' });
  human({ x: -6.1, z: -60.5, ry: -Math.PI / 2, shirt: 0x6b4fa0, name: 'parieur-hippique' });
  buildRace();
  // porte blindée et terminal
  const hz = new THREE.MeshStandardMaterial({ map: hazardTex(1), roughness: .5 });
  [-2.65, 2.65].forEach((x, i) => { const p = box(.6, 5.1, .9, hz, x, 2.55, -74); p.material = new THREE.MeshStandardMaterial({ map: (() => { const t = hazardTex(1); t.rotation = Math.PI / 2; t.repeat.set(1, 6); return t; })(), roughness: .5 }); addD(p, 'montant-de-porte-' + (i + 1), { col: true, colors: [0xffd400, 0x111111] }); });
  const top = box(5.9, .5, .9, hz, 0, 5.05, -74); addD(top, 'linteau-blinde', { colors: [0xffd400, 0x111111] });
  const dt = ctex(512, 512, (gg, W, H) => { gg.fillStyle = '#3a3f47'; gg.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { gg.fillStyle = '#2a2e35'; gg.fillRect(0, i * H / 6, W, 6); } gg.fillStyle = '#ffd400'; gg.fillRect(0, H * .42, W, H * .16); gg.fillStyle = '#111'; for (let x = -60; x < W; x += 60) { gg.beginPath(); gg.moveTo(x, H * .58); gg.lineTo(x + 30, H * .58); gg.lineTo(x + 60, H * .42); gg.lineTo(x + 30, H * .42); gg.fill(); } gg.fillStyle = '#ffd400'; gg.font = `900 ${H * .07}px ${FT}`; gg.textAlign = 'center'; gg.fillText('ACCÈS INTERDIT', W / 2, H * .25); gg.font = `700 ${H * .045}px ${FM}`; gg.fillText('aux humains et aux grand-mères', W / 2, H * .33); gg.fillText('RÉACTEUR À BULLE · CLASSE 5', W / 2, H * .75); });
  const dm = new THREE.MeshStandardMaterial({ map: dt, metalness: .6, roughness: .4 }), ds = mat(0x2a2e35, { metal: .7, rough: .4 });
  const door = new THREE.Mesh(BOXG, [ds, ds, ds, ds, dm, dm]); door.scale.set(4.7, 4.8, .42); door.position.set(0, 2.4, -74); world.add(door);
  EX.door = door; EX.doorD = addD(door, 'porte-blindee', { col: true, colors: [0x3a3f47, 0xffd400] });
  wallPanel(0, 6.6, -73.73, 0, 8.4, 1.5, signDraw({ bg: '#1a0505', fg: '#ff6b6b', title: 'CŒUR DU RÉACTEUR', sub: 'authentification obligatoire · aucune exception · enfin, presque', border: '#ff2a2a', glow: '#ff2a2a' }), { glow: 1.2, name: 'panneau-reacteur' });
  const term = grp(3.9, 0, -72.6, world, -.35); box(.55, 1.15, .45, mat(0x1a1d22, { metal: .5, rough: .4 }), 0, .58, 0, term);
  const ts = panel(.7, .5, signDraw({ bg: '#031006', fg: '#5dff7a', title: '> MOT DE PASSE_', glow: '#5dff7a', font: FM }), { parent: term, y: 1.32, z: .1, glow: 1.6, ppu: 300 }); ts.rotation.x = -.6;
  addD(term, 'terminal-d-acces', { n: 8 }); EX.term = term;
  interactive(term, 'Utiliser le terminal de la porte', () => openDoor());
  EX.alarmLight = EX.casLight;
}
const TICKER = [
  ['Le Soleil se lèvera-t-il demain ?', 'OUI 51¢', true], ['Ton ex répondra-t-il à ton message de 2031 ?', 'NON 99¢', false], ["L'IA remplacera-t-elle ce musée ?", 'OUI 100¢', true],
  ['Ta plante survivra-t-elle à la semaine ?', 'NON 88¢', false], ['Le prochain jeu tant attendu sortira-t-il avant 2047 ?', 'NON 97¢', false], ['Flopy a-t-il vraiment 6 doigts ?', 'OUI 72¢', true],
  ['Cette phrase est-elle un pari ?', 'OUI 50¢', true], ['La bulle IA va-t-elle éclater ?', 'NON 3¢', false],
];
const BOARD = { hist: false, t: 0, mode: null };
const HIST_OLD = ['comment faire un fidget spinner maison', 'danse fortnite tuto lent', 'yanny ou laurel VRAIE réponse', 'bitcoin 20000 € acheter maintenant ?', 'pourquoi mon tamagotchi est triste', 'mannequin challenge idées famille', 'est-ce que la terre est ronde (sérieux)', 'comment devenir youtubeur en 3 jours'];
function drawBoard() {
  const t = EX.board.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#07040e'; g.fillRect(0, 0, W, H);
  EX.board.material.emissiveIntensity = BOARD.hist && BOARD.mode !== 'race' ? .38 : 1;
  if (BOARD.mode === 'race') { drawRaceBoard(g, W, H); t.needsUpdate = true; return; }
  if (BOARD.hist) { drawHist(g, W, H); t.needsUpdate = true; return; }
  if (false) {
    g.fillStyle = '#ff4d6d'; g.font = `900 ${H * .075}px ${FT}`; g.fillText('HISTORIQUE CHROME 2018 DU VISITEUR', W * .04, H * .12);
    g.fillStyle = '#b9afc6'; g.font = `600 ${H * .04}px ${FB}`; g.fillText('mise perdue à la roulette · affichage public obligatoire', W * .04, H * .19);
    HIST_OLD.forEach((s, i) => { g.fillStyle = i % 2 ? '#e8e2f0' : '#ffd400'; g.font = `600 ${H * .052}px ${FM}`; g.fillText('› ' + s, W * .05, H * .3 + i * H * .085); });
  } else {
    g.fillStyle = '#41f0ff'; g.font = `900 ${H * .08}px ${FT}`; g.fillText('MARCHÉS EN DIRECT', W * .04, H * .13);
    g.fillStyle = '#b9afc6'; g.font = `600 ${H * .038}px ${FB}`; g.fillText('volume échangé aujourd\'hui : 4,2 milliards de jetons · 0 € réel', W * .04, H * .2);
    TICKER.slice(0, 6).forEach(([q, p, up], i) => {
      const y = H * .3 + i * H * .115; const v = clamp(parseInt(p.replace(/\D/g, '')) + irand(-3, 3), 1, 100);
      g.fillStyle = '#1a1328'; g.fillRect(W * .04, y - H * .06, W * .92, H * .095);
      g.fillStyle = '#e8e2f0'; g.font = `600 ${H * .042}px ${FB}`; g.fillText(q, W * .06, y);
      g.fillStyle = up ? '#4dffa0' : '#ff4d6d'; g.font = `800 ${H * .05}px ${FM}`; g.textAlign = 'right'; g.fillText(`${up ? 'OUI' : 'NON'} ${v}¢`, W * .94, y); g.textAlign = 'left';
    });
  }
  t.needsUpdate = true;
}
function drawSlots(t) {
  (EX.slots || []).forEach((s, i) => { if (!s.parent) return; const tx = s.userData.tex, g = tx.g, W = tx.c.width, H = tx.c.height; g.fillStyle = '#fff8e8'; g.fillRect(0, 0, W, H); const sy = ['7', 'IA', '$', '?', '6'];
    for (let k = 0; k < 3; k++) { g.fillStyle = '#1a1424'; g.fillRect(k * W / 3 + 4, 4, W / 3 - 8, H - 8); g.fillStyle = ['#ff3fb4', '#41f0ff', '#ffd400'][k]; g.font = `900 ${H * .55}px ${FT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sy[(Math.floor(t * 3) + k * 2 + i) % sy.length], k * W / 3 + W / 6, H / 2); }
    tx.needsUpdate = true; s.userData.light.material.emissiveIntensity = (Math.floor(t * 4) + i) % 2 ? 3 : .4; });
}

/* ---------------- SALLE 4 : LE RÉACTEUR ---------------- */
const BUB = { alive: true, hp: 100, center: V3(0, 8.2, -93), R: 5, value: 47000, hit: 0, shown: false };
function buildReacteur() {
  const r = R.reacteur;
  floor(r); sideWalls(r); ceiling(r, 'red'); boundary(-74, R.casino, r); boundary(-110, r, null, false);
  roomLight(0, 13.5, -94, 0xff4030, 90, 34);
  EX.bubLight = roomLight(0, 8.2, -93, 0x7ae8ff, 120, 24, 1.4);
  // bulle
  const bm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uHit: { value: 0 }, uHp: { value: 1 } },
    vertexShader: `uniform float uT; uniform float uHit; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vec3 p=position; float w=sin(p.y*1.7+uT*2.2)*.08+sin(p.x*2.3-uT*1.6)*.06+uHit*sin(p.y*5.+uT*30.)*.35; p+=normal*w;
        vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vP=p; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT; uniform float uHit; uniform float uHp; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float f=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),2.2); vec3 ir=.55+.45*cos(6.2831*(f*1.3+vP.y*.08+uT*.07+vec3(0.,.33,.67)));
        vec3 c=ir*(.35+f*2.4)+vec3(1.,.3,.5)*uHit*1.5; float a=.12+f*.8; c=mix(c,vec3(1.,.2,.2)*(1.+f*2.),(1.-uHp)*.35*(.5+.5*sin(uT*8.)));
        gl_FragColor=vec4(c,a); }`,
  });
  const bub = new THREE.Mesh(new THREE.SphereGeometry(BUB.R, 64, 40), bm); bub.position.copy(BUB.center); world.add(bub); BUB.mesh = bub; BUB.mat = bm;
  BUB.syms = [];
  ['$', 'IA', '%', '∞', '$', 'x100', '$', 'AGI', '€', 'IA', '$', '↑'].forEach((s, i) => {
    const t = ctex(128, 128, (g, W) => { g.fillStyle = i % 3 ? '#4dffa0' : '#ffd400'; g.font = `900 ${s.length > 2 ? 34 : 70}px ${FT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.fillText(s, 64, 64); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(1.3); sp.raycast = () => { }; scene.add(sp);
    BUB.syms.push({ sp, a: i / 12 * Math.PI * 2, r: rand(1.2, 3.4), y: rand(-2.5, 2.5), s: rand(.3, .8) });
  });
  // socle et anneaux
  const steel = mat(0x4a4f58, { metal: .8, rough: .35 }), cyan = mat(0x41f0ff, { emissive: 0x41f0ff, ei: 2.5 }), mag = mat(0xff3fb4, { emissive: 0xff3fb4, ei: 2.5 });
  const base = grp(0, 0, -93); cyl(4.2, 4.8, 1.3, steel, 0, .65, 0, base, 40); const br = new THREE.Mesh(new THREE.TorusGeometry(4.3, .1, 8, 80), cyan); br.rotation.x = Math.PI / 2; br.position.y = 1.32; base.add(br);
  addD(base, 'socle-de-confinement', { col: true, n: 36 });
  EX.rings = [];
  [[6.6, cyan, .5], [7.3, mag, -.4]].forEach(([rr, m, tilt], i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, .13, 10, 100), m); ring.position.copy(BUB.center); ring.rotation.x = Math.PI / 2 + tilt; world.add(ring); EX.rings.push(ring); addD(ring, 'anneau-de-confinement-' + (i + 1), { dyn: true, n: 30 }); });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; const p = grp(Math.cos(a) * 6.4, 0, -93 + Math.sin(a) * 6.4); cyl(.32, .4, 5.4, steel, 0, 2.7, 0, p, 12); sph(.38, cyan, 0, 5.5, 0, p, 12); addD(p, 'pylone-' + (i + 1), { col: true, n: 14 }); }
  // baies de GPU
  const lt = ctex(128, 256, (g, W, H) => { g.fillStyle = '#0d1015'; g.fillRect(0, 0, W, H); for (let y = 10; y < H - 10; y += 22) { g.fillStyle = '#1d232c'; g.fillRect(8, y, W - 16, 16); g.fillStyle = '#5dff7a'; g.font = `700 10px ${FM}`; g.fillText('GPU', 14, y + 12); for (let x = 50; x < W - 14; x += 10) { g.fillStyle = pick(['#5dff7a', '#41f0ff', '#5dff7a', '#ff8a2a', '#1d232c']); g.fillRect(x, y + 6, 5, 4); } } });
  const rm = new THREE.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: .4, metalness: .5 }), rs = mat(0x1a1d22, { metal: .6, rough: .4 });
  for (let z = -78.5; z > -101; z -= 2.6) [-1, 1].forEach(sd => { const b = new THREE.Mesh(BOXG, sd > 0 ? [rs, rm, rs, rs, rs, rs] : [rm, rs, rs, rs, rs, rs]); b.scale.set(1.3, 4.4, 2.2); b.position.set(sd * 11.6, 2.2, z); world.add(b); addD(b, `baie-gpu-${sd > 0 ? 'est' : 'ouest'}-${Math.round(-z)}`, { col: true, n: 22, colors: [0x1a1d22, 0x5dff7a, 0x0d1015] }); });
  // écran de valorisation
  EX.val = panel(11, 5, () => { }, { x: 0, y: 10.6, z: -109.73, glow: 1, ppu: 100 }); addD(EX.val, 'ecran-de-valorisation', { colors: [0x05010a, 0x41f0ff] });
  EX.valHist = Array.from({ length: 60 }, (_, i) => 1000 + i * i * 12 + rand(-300, 300));
  // panneau rm -rf
  wallPanel(0, 5.2, -109.73, 0, 7, 1.7, signDraw({ bg: '#120202', fg: '#ff4d4d', title: 'rm -rf /', sub: 'coupe le refroidissement des serveurs · réaction en chaîne garantie', font: FM, weight: 700, glow: '#ff0000', border: '#ff2a2a' }), { glow: 2, name: 'enseigne-rm-rf' });
  // bouton rouge
  const dais = grp(0, 0, -105.4); EX.dais = dais;
  cyl(3.2, 3.4, .5, mat(0x23262c, { metal: .6, rough: .4 }), 0, .25, 0, dais, 40); cyl(2.2, 2.4, .5, mat(0x2d3138, { metal: .6, rough: .4 }), 0, .75, 0, dais, 40);
  const hzr = new THREE.Mesh(new THREE.TorusGeometry(2.9, .1, 6, 60), mat(0xffd400, { emissive: 0xffd400, ei: .6 })); hzr.rotation.x = Math.PI / 2; hzr.position.y = .52; dais.add(hzr);
  cyl(.45, .6, 1.1, mat(0xc9ccd2, { metal: .85, rough: .25 }), 0, 1.55, 0, dais, 24);
  const btn = cyl(.34, .36, .18, new THREE.MeshStandardMaterial({ color: 0xff1010, emissive: 0xff0000, emissiveIntensity: 1.2, roughness: .3 }), 0, 2.19, 0, dais, 32); EX.btn = btn;
  const hinge = grp(0, 2.12, -.5, dais); EX.lid = hinge;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.52, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .3, roughness: .05, metalness: .1, depthWrite: false })); dome.position.z = .5; hinge.add(dome);
  addD(dais, 'bouton-rouge', { col: true, n: 30, armored: true, onBreak: () => { removeInter(dais); setTimeout(() => sayOnce('btnbreak', T('bouton_detruit')), 400); } });
  interactive(dais, 'Soulever le capot du Bouton Rouge', () => pressRed());
  buildArsenal();
  buildBeacons();
  plaqueStand(-3.4, -84.6, .5, 'La Bulle IA', '2023 → ? · air, promesses', "Valorisation : 47 000 milliards de dollars. Revenus : une démo très convaincante. Ne pas toucher. Surtout ne pas toucher.");
}
function drawVal() {
  const t = EX.val.userData.tex, g = t.g, W = t.c.width, H = t.c.height;
  g.fillStyle = '#05010a'; g.fillRect(0, 0, W, H);
  if (FIN.on) { g.fillStyle = Math.floor(performance.now() / 250) % 2 ? '#ff2020' : '#400000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `900 ${H * .16}px ${FT}`; g.fillText('SURCHAUFFE', W / 2, H * .42); g.font = `700 ${H * .08}px ${FM}`; g.fillText(`GPU : ${Math.round(140 + (performance.now() % 100000) / 9)} °C · refroidissement : supprimé`, W / 2, H * .62); g.textAlign = 'left'; t.needsUpdate = true; return; }
  g.fillStyle = '#41f0ff'; g.font = `900 ${H * .075}px ${FT}`; g.fillText('VALORISATION DE LA BULLE IA', W * .04, H * .12);
  const v = BUB.alive ? BUB.value : 0;
  g.fillStyle = BUB.alive ? '#e8fbff' : '#ff4d6d'; g.font = `700 ${H * .17}px ${FM}`; g.fillText(fmtMd(v), W * .04, H * .34);
  const hs = EX.valHist; const mx = Math.max(...hs) * 1.05;
  g.strokeStyle = BUB.alive ? '#4dffa0' : '#ff4d6d'; g.lineWidth = 6; g.beginPath();
  hs.forEach((h, i) => { const x = W * .04 + i / (hs.length - 1) * W * .92, y = H * .94 - h / mx * H * .5; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  g.fillStyle = '#b9afc6'; g.font = `600 ${H * .045}px ${FB}`; g.fillText(BUB.alive ? 'Revenus : en cours de définition · Croissance : oui' : 'Correction de marché « saine » en cours', W * .04, H * .43);
  t.needsUpdate = true;
}
function fmtMd(v) { return Math.max(0, Math.round(v)).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' Md$'; }
