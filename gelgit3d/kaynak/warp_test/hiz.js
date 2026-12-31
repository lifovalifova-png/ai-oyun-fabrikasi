const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'tr-TR'});const p=await c.newPage();let err=0;p.on('pageerror',e=>{err++;console.log('ERR',e.message)});
 const cdp=await c.newCDPSession(p);await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(3000);await p.click('#baslaBtn');await p.waitForTimeout(800);
 await p.tap('#tkDugme');await p.waitForTimeout(300);await p.screenshot({path:'tp.png'});await p.tap('#tkPanel [data-k]');
 await p.evaluate(()=>{const T=GELGIT_TEST;T.kareKilidi(true);T.ayarla({can:999});const m=T.mendirekler();for(const [x,y,k] of [[230,310,0],[330,275,1],[420,275,2],[520,290,0],[620,290,1],[700,300,0]])T.kuleKur(x,y,k);T.ilerlet(1);T.sahneDoldur(30);T.ilerlet(1)});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 // yalnız CPU komut süresi: GPU/raster beklemesini ayırmak için kısa örnekler
 for(const ad of ['hiçbiri','hepsi','cimen','yansima','iz','bayrak','akil','isik']){
  const r=await p.evaluate(async ad=>{const T=GELGIT_TEST;for(const k in T.tk())if(T.tk()[k]!==(ad==='hepsi'||k===ad||k==='warp'))T.tk(k,ad==='hepsi'||k===ad||k==='warp');T.gunes(12);T.suSabitle(.9);
   const a=[];for(let i=0;i<60;i++){a.push(T.sureOlc());if(i%4===3)await new Promise(r=>setTimeout(r,60))}a.sort((x,y)=>x-y);return [a[30].toFixed(2),a[52].toFixed(2)]},ad);console.log(ad,r.join(' / '));}
 console.log('katman',await p.evaluate(()=>{const T=GELGIT_TEST;for(const k in T.tk())if(!T.tk()[k])T.tk(k,true);return T.sureOlc('katman')|0}));
 console.log('sim 5sn(ms)',await p.evaluate(()=>{const f=k=>{GELGIT_TEST.tk('akil',k);const a=performance.now();for(let i=0;i<4;i++)GELGIT_TEST.ilerlet(1);return (performance.now()-a)|0};return [f(false),f(true)]}));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 // gerçek akış: Göz + dalga, tekniklerle
 console.log(await p.evaluate(()=>{const T=GELGIT_TEST;T.bolgeAtla(2);T.kareKilidi(false);T.ayarla({can:999});T.dalgaCagir();return T.bolge()}));await p.waitForTimeout(9000);
 console.log('goz',await p.evaluate(()=>{GELGIT_IC.hazirla();GELGIT_IC.mgBasla();return GELGIT_IC.kontrol()}));await p.waitForTimeout(5000);await p.screenshot({path:'tgoz.png'});console.log('hata',err);
 await b.close();})();
