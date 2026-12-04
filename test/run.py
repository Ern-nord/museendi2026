import sys, os, mimetypes, time, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(os.path.dirname(ROOT), 'dist')
OUT = '/tmp/shots'
os.makedirs(OUT, exist_ok=True)
mimetypes.add_type('application/javascript', '.js')

def handler(route):
    url = route.request.url
    if url.startswith('http://musee.test/'):
        rel = url[len('http://musee.test/'):].split('?')[0].split('#')[0] or 'index.html'
        if rel.endswith('/'): rel += 'index.html'
        p = os.path.realpath(os.path.join(SITE, rel))
        if os.path.isfile(p):
            ct = mimetypes.guess_type(p)[0] or 'application/octet-stream'
            route.fulfill(status=200, body=open(p, 'rb').read(), headers={'content-type': ct, 'access-control-allow-origin': '*'})
        else:
            route.fulfill(status=404, body='nf')
    else:
        route.abort()

steps = sys.argv[1] if len(sys.argv) > 1 else 'basic'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': int(os.environ.get('VW','1280')), 'height': int(os.environ.get('VH','720'))})
    logs = []
    pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
    pg.route('**/*', handler)
    pg.goto('http://musee.test/index.html')
    pg.wait_for_function('!document.querySelector("#btnStart").disabled', timeout=60000)
    pg.screenshot(path=f'{OUT}/00_start.png')
    exec(open(os.path.join(ROOT, f'steps_{steps}.py')).read())
    print('\n'.join(l for l in logs if 'GL Driver' not in l and 'GPU stall' not in l)[:6000])
    b.close()
