const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'tr-TR'});const p=await c.newPage();let err=0;
 p.on('pageerror',e=>{err++;console.log('ERR',e.message)});p.on('console',m=>m.type()==='error'&&console.log('con',m.text().slice(0,120)));
 const cdp=await c.newCDPSession(p);
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2500);await p.screenshot({path:'tel_menu.jpg',type:'jpeg'});
 await p.click('#baslaBtn');await p.waitForTimeout(1200);await p.screenshot({path:'tel.jpg',type:'jpeg'});
 await p.tap('#warpDugme');await p.waitForTimeout(300);console.log('kapali?',await p.evaluate(()=>GELGIT_TEST.warp()));await p.tap('#warpDugme');console.log('acik?',await p.evaluate(()=>GELGIT_TEST.warp()));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 console.log(await p.evaluate(()=>{const T=GELGIT_TEST;T.kareKilidi(true);T.sahneDoldur(30);const o={};
  for(const su of [0.1,0.95])for(const w of [false,true,false,true]){T.warp(w);T.suSabitle(su);for(let i=0;i<20;i++)T.sureOlc();const a=[];for(let i=0;i<120;i++)a.push(T.sureOlc());a.sort((x,y)=>x-y);(o[su+(w?' acik':' kapali')]??=[]).push(a[60].toFixed(2)+'/'+a[114].toFixed(2));}
  T.warp(true);o.alan=T.sureOlc('alan')|0;o.katman=T.sureOlc('katman')|0;return JSON.stringify(o)}));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 // oyun: 12 dalga + Göz
 console.log(await p.evaluate(()=>{const T=GELGIT_TEST;T.bolgeAtla(1);T.kareKilidi(true);T.ayarla({can:999,altin:9000});
  for(const [x,y] of [[250,170],[250,250],[330,300],[640,300],[760,260],[880,345],[170,330],[420,300],[520,300]])T.kuleKur(x,y,0);
  let d=0;for(let i=0;i<14;i++){T.dalgaCagir();for(let t=0;t<200&&!T.araMi()&&!T.ganimet();t++)T.ilerlet(.5);T.yukseltHepsi();T.ayarla({can:999});if(T.ganimet())T.ganimetSec(0);d++;}
  return [d,T.bolge(),T.kuleSayisi(),T.batikSayisi()].join()}));
 await p.evaluate(()=>{GELGIT_TEST.kareKilidi(false);const m=GELGIT_IC.muhafiz();m.olu=0;GELGIT_IC.hazirla&&GELGIT_IC.hazirla();GELGIT_IC.mgBasla()});await p.waitForTimeout(4500);await p.screenshot({path:'goz.jpg',type:'jpeg'});
 console.log('goz',await p.evaluate(()=>GELGIT_IC.kontrol()),'hata',err);await b.close();})();
