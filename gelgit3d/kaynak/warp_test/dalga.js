const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:480,height:270},locale:'en-US'});let e=0;p.on('pageerror',x=>{e++;console.log('ERR',x.message)});
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(1500);await p.click('#baslaBtn');
 for(const bo of [1,2,3,4,5])console.log(bo,await p.evaluate(bo=>{const T=GELGIT_TEST;T.kareKilidi(true);T.bolgeAtla(bo);T.ayarla({can:999,altin:20000});for(const [x,y,k] of [[255,300,0],[330,275,1],[420,275,2],[600,290,3],[700,300,4],[520,290,5]])T.dokun(x,y,k);let w=0,sap=0,sip=0;for(;w<9;w++){T.dalgaCagir();for(let t=0;t<90&&!T.araMi()&&!T.ganimet();t++){T.ilerlet(1);const f=T.fizik();sap=Math.max(sap,f.saplanan);sip=Math.max(sip,f.siper)}if(T.ganimet())T.ganimetSec(0);T.topAt(500,410);T.yukseltHepsi()}return [T.bolge(),w,T.kuleSayisi(),'saplanan',sap,'siper',sip].join()},bo));
 console.log('hata',e);await b.close();})();
