res = pg.evaluate("""(()=>{const d=window.__dbg; d.P.pos.y=1.7; const out=[]; let last=null;
for(let z=26; z>-75; z-=.1){ const b=d.blocked(0,z); if(b!==last){ out.push([+z.toFixed(1), b]); last=b; } }
const hit=[]; for(let z=26; z>-75; z-=.5){ for(const c of d.colliders){ if(!c.on) continue; if(c.y1<1.7-1.7+.3||c.y0>1.8) continue; if(.34>c.minx&&-.34<c.maxx&&z+.34>c.minz&&z-.34<c.maxz){ const o=d.destr.find(x=>x.col===c); hit.push([+z.toFixed(1), o?o.name:'?', c.minz.toFixed(2), c.maxz.toFixed(2), c.y0.toFixed(2), c.y1.toFixed(2)]); } } }
return JSON.stringify({out, hit: hit.slice(0,30)}); })()""")
print(res)
