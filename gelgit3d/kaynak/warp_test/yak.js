const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,locale:'tr-TR'});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(3000);await p.click('#baslaBtn');await p.waitForTimeout(700);
 await p.evaluate(()=>{const e=document.getElementById('ipucuGec');if(e)e.click();const T=GELGIT_TEST;T.kareKilidi(true);T.bolgeAtla(1);T.ayarla({can:999,altin:9000});
  for(const [x,y,k] of [[230,310,0],[330,275,1],[420,275,2],[520,290,0],[620,290,1],[700,300,0],[470,250,4]])T.kuleKur(x,y,k);T.ilerlet(1.5);T.dalgaCagir();T.ilerlet(1);T.sahneDoldur(9);});
 const clip={x:180,y:140,width:640,height:300};
 for(let i=0;i<9;i++){await p.evaluate(()=>GELGIT_TEST.ilerlet(.2));await p.screenshot({path:`y${i}.png`,clip});}
 await p.evaluate(()=>{const T=GELGIT_TEST;T.ilerlet(8);});
 for(const [i,g] of [[0,58],[1,20],[2,8]]){await p.evaluate(g=>{const T=GELGIT_TEST;T.ilerlet(.4);T.gunes(g);T.sureOlc()},g);await p.screenshot({path:`g${i}.png`});}
 await p.screenshot({path:'bayrak.png',clip:{x:1060,y:70,width:220,height:200}});
 await p.click('#tkDugme');await p.waitForTimeout(200);await p.screenshot({path:'panel.png'});await b.close();})();
