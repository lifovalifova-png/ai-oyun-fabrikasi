const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},locale:'tr-TR'});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2000);await p.click('#baslaBtn');await p.waitForTimeout(800);
 console.log(await p.evaluate(()=>{const T=GELGIT_TEST,I=GELGIT_IC;T.ayarla({can:999});T.dalgaCagir();T.ilerlet(8);I.muhafiz().olu=0;I.hazirla&&I.hazirla();I.mgBasla();return I.kontrol()}));
 await p.waitForTimeout(5000);await p.screenshot({path:'goz.jpg',type:'jpeg'});
 await p.evaluate(()=>GELGIT_IC.mgBitir());await p.waitForTimeout(2500);await p.screenshot({path:'gozson.jpg',type:'jpeg'});
 const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});console.log('alan',await p.evaluate(()=>GELGIT_TEST.sureOlc('alan')|0));await b.close();})();
