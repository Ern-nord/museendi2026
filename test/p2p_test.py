"""Test de bout en bout de la salle 2 : une page « musée » et une page « manette »
se connectent en WebRTC. Le serveur de signalisation PeerJS est simulé localement
(il ne fait que relayer OFFER / ANSWER / CANDIDATE, exactement comme 0.peerjs.com) ;
toutes les données de jeu passent ensuite par le canal WebRTC direct.
Usage : npm run build:test && python3 test/p2p_test.py"""
import os, json, mimetypes, sys
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist')
OUT = '/tmp/shots'; os.makedirs(OUT, exist_ok=True)
mimetypes.add_type('application/javascript', '.js')
CSP = next(h['value'] for h in json.load(open(os.path.join(os.path.dirname(SITE), 'vercel.json')))['headers'][0]['headers'] if h['key'] == 'Content-Security-Policy')
clients, relayed = {}, {'n': 0, 'types': {}}

def http(route):
    u = route.request.url
    if u.startswith('http://musee.test/'):
        rel = u[len('http://musee.test/'):].split('?')[0].split('#')[0] or 'index.html'
        if rel.endswith('/'): rel += 'index.html'
        p = os.path.realpath(os.path.join(SITE, rel))
        if os.path.isfile(p): return route.fulfill(status=200, body=open(p, 'rb').read(), headers={'content-type': mimetypes.guess_type(p)[0] or 'application/octet-stream', 'content-security-policy': CSP})
        return route.fulfill(status=404, body='nf')
    route.abort()

def signaling(ws):
    pid = parse_qs(urlparse(ws.url).query).get('id', [''])[0]
    clients[pid] = ws
    ws.send(json.dumps({'type': 'OPEN'}))
    def on_msg(m):
        try: d = json.loads(m)
        except Exception: return
        if d.get('type') == 'HEARTBEAT': return
        relayed['n'] += 1; relayed['types'][d.get('type')] = relayed['types'].get(d.get('type'), 0) + 1
        dst = clients.get(d.get('dst'))
        if dst: dst.send(json.dumps({'type': d['type'], 'payload': d.get('payload'), 'src': pid}))
        else: ws.send(json.dumps({'type': 'EXPIRE', 'src': d.get('dst')}))
    ws.on_message(on_msg)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns', '--allow-loopback-in-peer-connection'])
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    ctx.route_web_socket('**/peerjs?**', signaling)
    ctx.route('**/*', http)
    pctx = b.new_context(viewport={'width': 390, 'height': 800}, is_mobile=True, has_touch=True)
    pctx.route_web_socket('**/peerjs?**', signaling)
    pctx.route('**/*', http)
    logs = []
    tv = ctx.new_page(); tv.on('pageerror', lambda e: logs.append(f'[tv] {e}')); tv.on('console', lambda m: 'Security Policy' in m.text and logs.append(f'[tv csp] {m.text[:200]}'))
    tv.goto('http://musee.test/index.html')
    tv.wait_for_function('() => !document.querySelector("#btnStart").disabled', timeout=90000)
    tv.click('#btnStart')
    tv.wait_for_function('() => !window.__dbg.getCine()', timeout=400000)
    tv.evaluate('(()=>{const d=window.__dbg; d.P.pos.set(-6,1.7,-38); d.P.yaw=Math.PI/2; d.P.pitch=0;})()')
    tv.wait_for_function('() => window.__dbg.HOST.status === "online"', timeout=60000)
    url = tv.evaluate('window.__dbg.HOST.url')
    print('URL manette :', url)
    tv.evaluate('window.__dbg.openTV()'); tv.wait_for_timeout(2500)
    tv.screenshot(path=f'{OUT}/p01_tv_qr.png')
    ph = pctx.new_page()
    ph.on('pageerror', lambda e: logs.append(f'[phone] {e}')); ph.on('console', lambda m: 'Security Policy' in m.text and logs.append(f'[phone csp] {m.text[:200]}'))
    ph.goto(url)
    ph.wait_for_selector('#app:not([hidden])', timeout=60000)
    ph.wait_for_timeout(1500)
    ph.screenshot(path=f'{OUT}/p02_phone.png')
    before = relayed['n']
    ph.dispatch_event('[data-d="start"]', 'pointerdown'); ph.wait_for_timeout(1200)
    for d in ['up', 'right', 'down', 'right']:
        ph.dispatch_event(f'[data-d="{d}"]', 'pointerdown'); ph.wait_for_timeout(900)
    tv.wait_for_timeout(2500)
    tv.screenshot(path=f'{OUT}/p03_tv_game.png')
    ph.click('nav [data-tab="msg"]'); ph.fill('#msg', 'Bonjour depuis le téléphone, en direct !'); ph.click('#sendMsg'); tv.wait_for_timeout(2500)
    tv.screenshot(path=f'{OUT}/p04_tv_msg.png')
    ph.click('nav [data-tab="photo"]')
    import base64, struct, zlib
    def png(w, h):
        raw = b''.join(b'\x00' + b''.join(bytes([(x * 4) % 256, (y * 3) % 256, 200]) for x in range(w)) for y in range(h))
        def ch(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
        return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b'')
    open('/tmp/test_photo.png', 'wb').write(png(240, 160))
    ph.set_input_files('#file', '/tmp/test_photo.png'); ph.wait_for_function('() => !document.querySelector("#sendPhoto").disabled', timeout=20000)
    ph.click('#sendPhoto'); ph.wait_for_timeout(4000)
    ph.screenshot(path=f'{OUT}/p05_phone_photo.png')
    after = relayed['n']
    import re as _re
    bad = pctx.new_page(); bad.goto(_re.sub(r'k=[^&]+', 'k=MAUVAISECLE0000000000000', url))
    bad.wait_for_function('() => document.querySelector("#connect").classList.contains("err")', timeout=60000)
    print('Intrus avec une mauvaise clé :', bad.inner_text('#cTitle'), '|', bad.inner_text('#cText'))
    stats = tv.evaluate('JSON.stringify({players: window.__dbg.HOST.players.size, in: window.__dbg.HOST.bytesIn, out: window.__dbg.HOST.bytesOut, link: window.__dbg.HOST.ctype, rtt: window.__dbg.HOST.rtt, snakes: [...window.__dbg.SN.snakes.values()].map(s => ({n: s.name, alive: s.alive, len: s.body.length}))})')
    print('État télé :', stats)
    print('Messages relayés par la signalisation :', relayed['n'], relayed['types'], '| pendant le jeu :', after - before)
    print('Code téléphone :', ph.inner_text('#code'), '| liaison :', ph.inner_text('#link'), '| note photo :', ph.inner_text('#photoNote'))
    print('Codes télé :', tv.inner_text('#tvPlayers'))
    print('\n'.join(logs) or 'aucune erreur de page')
    b.close()
