const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,locale:'tr-TR'});p.on('pageerror',x=>console.log('ERR',x.message));
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2500);await p.click('#baslaBtn');await p.waitForTimeout(600);
 await p.evaluate(()=>{const e=document.getElementById('ipucuGec');if(e)e.click();const T=GELGIT_TEST;T.kareKilidi(true);T.bolgeAtla(1);T.ayarla({can:999,altin:9000});for(const [x,y,k] of [[255,300,0],[330,275,1],[420,440,0],[600,440,0],[620,290,1]])T.kuleKur(x,y,k)});
 for(let w=0;w<4;w++){console.log(w,await p.evaluate(()=>{const T=GELGIT_TEST;T.dalgaCagir();T.ilerlet(1);for(let t=0;t<99&&!T.araMi();t++)T.ilerlet(1);T.ilerlet(1);return JSON.stringify([T.asamaIndeksi(T.sizintiVer()[2]+1),GELGIT_IC.su(),T.araMi(),T.batikSayisi()])}));await p.screenshot({path:`bat${w}.png`,clip:{x:150,y:200,width:640,height:360}});}
 await p.setViewportSize({width:320,height:180});await p.waitForTimeout(500);
 console.log('durak',await p.evaluate(async()=>{const T=GELGIT_TEST;const f=async v=>{T.tk('vurus',v);T.kareKilidi(true);T.bolgeAtla(1);T.ayarla({can:999});T.sahneDoldur(20);T.ilerlet(2);const d=GELGIT_IC.dusmanlar().filter(d=>!d.tip.deniz)[8];T.kareKilidi(false);T.topAt(d.x,d.y);
   const h=GELGIT_IC.dusmanlar().find(d=>d.tip.deniz);let a=h.mesafe,dur=0,enU=0,k=0,son=performance.now();const t0=son;while(performance.now()-t0<1500){await new Promise(r=>requestAnimationFrame(r));k++;const n=performance.now();if(h.mesafe===a){dur+=n-son;enU=Math.max(enU,dur)}else dur=0;a=h.mesafe;son=n}return [enU|0,k]};return [await f(false),await f(true)].join(' | ')}));
 await b.close();})();
