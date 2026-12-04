pg.click('#btnStart')
pg.wait_for_function('!window.__dbg.getCine()', timeout=400000)
pg.evaluate('(()=>{const d=window.__dbg; d.P.pos.set(4.4,1.7,-48.4); d.P.yaw=-0.9; d.takeKey(); d.NUKE.open=true; d.armNuke();})()')
for i, b in enumerate([0.8, 2.5, 4.5, 6.5, 8.5, 10.6]):
    pg.wait_for_function(f'(window.__dbg.NUKE.bt||0) >= {b}', timeout=900000, polling=200)
    pg.screenshot(path=f'{OUT}/k{i}_nuke.png')
