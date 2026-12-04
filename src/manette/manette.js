import { Peer } from 'peerjs';

/* Manette du Musée 2046 : le téléphone parle directement à la télé (WebRTC).
   Le serveur PeerJS ne sert qu'à se présenter ; aucune commande ne passe par lui. */
{
  const $ = s => document.querySelector(s);
  const hash = new URLSearchParams(location.hash.slice(1));
  const HOST_ID = hash.get('id'), KEY = hash.get('k');
  const S = { peer: null, conn: null, up: 0, down: 0, color: '#41f0ff', file: null, tries: 0, wake: null };
  const fmt = b => b < 1024 ? `${b} o` : b < 1048576 ? `${(b / 1024).toFixed(1).replace('.', ',')} Ko` : `${(b / 1048576).toFixed(2).replace('.', ',')} Mo`;
  const size = d => { try { return d && d.data && d.data.byteLength ? d.data.byteLength + 64 : JSON.stringify(d).length; } catch (e) { return 0; } };
  const names = ['Pigeon', 'Modem', 'Disquette', 'Octet', 'Paquet', 'Routeur', 'Pixel', 'Kilobit'];
  let saved = ''; try { saved = localStorage.getItem('manette-nom') || ''; } catch (e) { }
  $('#name').value = saved || `${names[Math.floor(Math.random() * names.length)]}-${Math.floor(Math.random() * 90 + 10)}`;

  function pill(txt, cls) { $('#pillTxt').textContent = txt; $('#pill').className = 'pill ' + (cls || ''); }
  function fail(title, text) {
    $('#connect').hidden = false; $('#app').hidden = true; $('#connect').classList.add('err');
    $('#cTitle').textContent = title; $('#cText').textContent = text; $('#retry').hidden = !HOST_ID; pill('Déconnecté', 'bad');
  }
  function send(o) { if (S.conn && S.conn.open) { S.conn.send(o); S.up += size(o); $('#up').textContent = fmt(S.up); return true; } return false; }

  async function safetyCode(pc) {
    try {
      const fp = s => ((s && s.sdp) || '').match(/a=fingerprint:\S+ ([0-9A-F:]+)/i)?.[1] || '';
      const a = [fp(pc.currentLocalDescription || pc.localDescription), fp(pc.currentRemoteDescription || pc.remoteDescription)].sort().join('|');
      const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return [h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255]; };
    const h = crypto.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a))) : fnv(a);
      const hex = Array.from(h.slice(0, 4), b => b.toString(16).padStart(2, '0')).join('').toUpperCase(); return hex.slice(0, 4) + '-' + hex.slice(4);
    } catch (e) { return '—'; }
  }
  async function linkType(pc) {
    try {
      const st = await pc.getStats(); let pair = null; const c = {};
      st.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = st.get(r.selectedCandidatePairId); if (r.type === 'local-candidate' || r.type === 'remote-candidate') c[r.id] = r; });
      if (!pair) st.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.nominated || r.selected)) pair = r; });
      if (!pair) return '…'; const l = c[pair.localCandidateId], r = c[pair.remoteCandidateId];
      if ((l && l.candidateType === 'relay') || (r && r.candidateType === 'relay')) return 'relais chiffré';
      return l && l.candidateType === 'host' && r && r.candidateType === 'host' ? 'direct · local' : 'direct · STUN';
    } catch (e) { return '…'; }
  }

  function connect() {
    if (!HOST_ID || !KEY) { fail('Scannez le QR code', 'Ouvrez cette page en scannant le QR code affiché sur la Télé Pair-à-Pair, dans la salle 2 du musée.'); return; }
    S.denied = false; $('#connect').classList.remove('err'); $('#retry').hidden = true; $('#cTitle').textContent = 'Connexion pair-à-pair…'; pill('Connexion…');
    if (S.peer) try { S.peer.destroy(); } catch (e) { }
    const myId = 'manette-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
    const peer = new Peer(myId, { debug: 0 }); S.peer = peer;
    const to = setTimeout(() => { if (!S.conn || !S.conn.open) fail('La télé ne répond pas', 'Vérifiez que la télé du musée est allumée et que les deux appareils sont sur le même Wi-Fi, puis réessayez.'); }, 15000);
    peer.on('open', () => {
      const conn = peer.connect(HOST_ID, { reliable: true }); S.conn = conn;
      conn.on('open', async () => {
        clearTimeout(to); send({ t: 'hello', k: KEY, name: $('#name').value });
        $('#code').textContent = await safetyCode(conn.peerConnection);
        setTimeout(async () => { $('#link').textContent = await linkType(conn.peerConnection); }, 1200);
      });
      conn.on('data', onData);
      conn.on('close', () => !S.denied && fail('Connexion terminée', 'La télé a fermé la connexion. Rescannez le QR code pour rejouer.'));
      conn.on('error', () => { });
    });
    peer.on('error', e => {
      clearTimeout(to);
      if (e.type === 'peer-unavailable') fail('Télé introuvable', 'Ce QR code a expiré ou la télé a été éteinte. Rescannez le QR code affiché sur la télé.');
      else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error') fail('Réseau indisponible', "Impossible de joindre le service de mise en relation. Vérifiez votre connexion, puis réessayez.");
      else if (!S.conn || !S.conn.open) fail('Connexion impossible', 'Le téléphone et la télé ne parviennent pas à se joindre directement. Essayez sur le même Wi-Fi.');
    });
  }
  function onData(d) {
    S.down += size(d); $('#down').textContent = fmt(S.down);
    if (!d || typeof d.t !== 'string') return;
    if (d.t === 'welcome') {
      S.color = d.color; document.documentElement.style.setProperty('--me', d.color);
      $('#connect').hidden = true; $('#app').hidden = false; pill('En direct', 'ok'); vib(30); wake(); playState('wait');
    } else if (d.t === 'deny') { S.denied = true; fail('Connexion refusée', d.reason || 'La télé a refusé la connexion.'); try { S.conn.close(); } catch (e) { } }
    else if (d.t === 'ping') send({ t: 'pong', ts: d.ts });
    else if (d.t === 'state') {
      $('#score').textContent = d.score; $('#best').textContent = d.best; if (d.rtt != null) $('#rtt').textContent = d.rtt + ' ms';
      if (d.out) playState('out'); else if (d.alive) playState('alive', d.players); else playState('dead');
    } else if (d.t === 'joined') { playState('alive'); vib(30); }
    else if (d.t === 'out') { playState('idle'); vib([60, 50, 60]); $('#best').textContent = d.best; }
    else if (d.t === 'buzz') vib(d.ms || 30);
    else if (d.t === 'over') { vib([80, 60, 160]); playState('dead'); $('#status').textContent = `Perdu ! Score : ${d.score}. Touchez une flèche pour revenir.`; $('#best').textContent = d.best; }
    else if (d.t === 'ack' && d.what === 'photo') { $('#photoNote').textContent = d.ok ? 'Photo accrochée dans la Galerie P2P (salle 2, mur de droite). Allez la voir !' : (d.reason || 'Photo refusée.'); $('#sendPhoto').disabled = !S.file; $('#sendPhoto').textContent = d.ok ? 'Envoyer encore' : 'Réessayer'; if (d.ok) vib([30, 40, 30]); }
  }
  function playState(st, n) {
    const b = $('#play');
    if (st === 'alive') { b.hidden = true; $('#status').textContent = n > 1 ? `Vous jouez ! ${n} serpents en piste.` : 'Vous jouez ! Regardez la télé.'; }
    else if (st === 'dead') { b.hidden = false; b.textContent = 'REVENIR'; if (!/Perdu/.test($('#status').textContent)) $('#status').textContent = 'Perdu ! Touchez REVENIR ou une flèche.'; }
    else if (st === 'idle') { b.hidden = false; b.textContent = 'JOUER'; $('#status').textContent = 'Vous êtes sorti du jeu après 10 secondes sans toucher l\'écran. Touchez JOUER pour revenir.'; }
    else { b.hidden = false; b.textContent = 'JOUER'; $('#status').textContent = 'Touchez JOUER pour entrer dans la partie'; }
  }
  $('#play').addEventListener('click', () => { send({ t: 'start' }); vib(20); });
  function vib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
  async function wake() { try { if ('wakeLock' in navigator) S.wake = await navigator.wakeLock.request('screen'); } catch (e) { } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.conn && S.conn.open) wake(); });

  // croix directionnelle : appui et glissement
  const pad = $('#pad'); let lastDir = null;
  const press = (d) => { if (!d) return; const b = pad.querySelector(`[data-d="${d}"]`); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); if (d === 'start') { send({ t: 'start' }); vib(15); return; } if (d === lastDir) return; lastDir = d; send({ t: 'dir', d }); vib(8); setTimeout(() => { if (lastDir === d) lastDir = null; }, 140); };
  pad.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(b.dataset.d); }));
  let sx = 0, sy = 0, sw = false;
  pad.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; sw = true; }, { passive: true });
  pad.addEventListener('touchmove', e => { if (!sw) return; const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Math.hypot(dx, dy) > 28) { press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); sx = t.clientX; sy = t.clientY; } }, { passive: true });
  pad.addEventListener('touchend', () => { sw = false; });
  addEventListener('keydown', e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'start' }[e.key]; if (m && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); press(m); } });

  // onglets
  document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.id === 'tab-' + b.dataset.tab));
  }));
  $('#name').addEventListener('change', () => { const n = $('#name').value.trim().slice(0, 16); try { localStorage.setItem('manette-nom', n); } catch (e) { } send({ t: 'name', name: n }); });

  // message
  $('#sendMsg').addEventListener('click', () => {
    const t = $('#msg').value.trim(); if (!t) return;
    if (send({ t: 'msg', text: t })) { const li = document.createElement('li'); li.textContent = t; $('#sentList').prepend(li); $('#msg').value = ''; vib(20); $('#sendMsg').disabled = true; setTimeout(() => { $('#sendMsg').disabled = false; }, 1600); }
  });

  // photo : réduite sur le téléphone, envoyée en morceaux par le canal de données
  $('#file').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      const bmp = await createImageBitmap(f); const s = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); S.file = blob;
      const img = $('#prev'); if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob); img.hidden = false; $('.pick').classList.add('has');
      $('#pickTxt').textContent = 'Changer de photo'; $('#pdim').textContent = `${c.width} × ${c.height}`; $('#psize').textContent = fmt(blob.size); $('#pinfo').hidden = false;
      $('#sendPhoto').disabled = false; $('#sendPhoto').textContent = 'Envoyer à la Galerie'; $('#photoNote').textContent = 'Photo prête. Touchez « Envoyer à la Galerie ».';
    } catch (er) { $('#photoNote').textContent = 'Impossible de lire cette image.'; }
  });
  $('#sendPhoto').addEventListener('click', async () => {
    if (!S.file) return; $('#sendPhoto').disabled = true; $('#sendPhoto').textContent = 'Envoi en cours…'; $('#photoNote').textContent = `Envoi de ${fmt(S.file.size)} directement à la télé…`;
    const buf = await S.file.arrayBuffer(); send({ t: 'photo', mime: 'image/jpeg', data: buf }); vib(25);
  });
  $('#retry').addEventListener('click', () => connect());
  connect();
}
