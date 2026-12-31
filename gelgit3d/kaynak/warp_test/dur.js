const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:320,height:180}});p.on('pageerror',x=>console.log('ERR',x.message));
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2000);await p.click('#baslaBtn');await p.waitForTimeout(500);
 for(const v of [false,true,true])console.log(v,await p.evaluate(async v=>{const T=GELGIT_TEST;T.tk('vurus',v);T.kareKilidi(true);T.bolgeAtla(1);T.ayarla({can:999});T.sahneDoldur(24);T.ilerlet(2);T.kareKilidi(false);
  const d=GELGIT_IC.dusmanlar().find(d=>d.tip.agir&&!d.tip.deniz),h=GELGIT_IC.dusmanlar().find(d=>d.tip.deniz);const c0=d.can;GELGIT_IC.topAt(d.x,d.y);let mx=0,a=h.mesafe,dur=0,son=performance.now();const t0=son;
  while(performance.now()-t0<1300){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();mx=Math.max(mx,T.fizik().donma);if(h.mesafe===a)dur+=n-son;a=h.mesafe;son=n}return ['vurdu',d.can<c0,'donma sn',mx.toFixed(3),'duran ms',dur|0].join(' ')},v));
 await b.close();})();
