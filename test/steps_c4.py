pg.click('#btnStart')
pg.wait_for_function('!window.__dbg.getCine()', timeout=400000)
pg.evaluate('(()=>{const d=window.__dbg; d.P.pos.set(0,1.7,-80); window.__dbg.finale();})()')
for i, k in enumerate([0.15, 0.55, 0.9]):
    pg.wait_for_function(f'(window.__dbg.FIN && window.__dbg.FIN.wk || 0) >= {k}', timeout=900000, polling=300)
    pg.screenshot(path=f'{OUT}/f{i}_wave.png')
