const { chromium } = require('playwright');
(async()=>{const [,,...bl]=process.argv;const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,locale:'tr-TR'});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2500);
 await p.click('#baslaBtn');await p.waitForTimeout(600);
 await p.addStyleTag({content:'body *{visibility:hidden!important}canvas:not([class]){visibility:visible!important}'});
 for(const x of bl){const [bolge,su]=x.split(':');
  await p.evaluate(b=>{GELGIT_TEST.kareKilidi(true);GELGIT_TEST.bolgeAtla(+b);GELGIT_TEST.ilerlet(3)},bolge);
  for(const w of [0,1]){await p.evaluate(([w,s])=>{GELGIT_TEST.warp(!!w);GELGIT_TEST.suSabitle(+s);GELGIT_TEST.sureOlc()},[w,su]);
   await p.waitForTimeout(150);await p.screenshot({path:`b${bolge}_${su}_w${w}.jpg`,type:'jpeg',quality:92});}}
 console.log(await p.evaluate(()=>['alan','katman'].map(f=>GELGIT_TEST.sureOlc(f).toFixed(0))));
 await b.close();})();
