const { chromium } = require('playwright');
const AY={hepsi:{akil:1,balistik:1}};
(async()=>{const b=await chromium.launch();const [,,bas,son]=process.argv;
 for(const [ad,tk] of Object.entries(AY)) await Promise.all([ad].map(async()=>{const o=[];
  await Promise.all(Array.from({length:+son-+bas},(_,i)=>i+ +bas).map(async s=>{const p=await b.newPage({viewport:{width:320,height:180}});p.on('pageerror',e=>console.log('ERR',e.message));
   await p.addInitScript(s=>{let a=s*7919+13;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},s);
   await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html?tk=0&warp=0');await p.waitForTimeout(1500);await p.click('#baslaBtn');await p.waitForTimeout(300);
   o.push(await p.evaluate(tk=>{const T=GELGIT_TEST;const e=document.getElementById('ipucuGec');if(e)e.click();T.kareKilidi(true);for(const k in tk)T.tk(k,true);
    const YER=[[255,300,0],[330,275,1],[420,275,0],[290,170,0],[500,280,2],[600,290,1],[800,345,0],[700,300,0],[760,300,1],[880,300,0]],R=[];
    for(let bo=1;bo<=2;bo++){if(bo>1)T.bolgeAtla(bo);T.kareKilidi(true);T.ayarla({can:999});let k=0,son=0;const sz=[];
     for(let w=0;w<10;w++){
      for(let q=0;q<30;q++){let y=0;while(k<YER.length&&T.altin()>=[50,95,70][YER[k][2]]){if(T.dokun(...YER[k])){y=1}k++;if(y)break}
        if(!y&&k>=YER.length){let u=0;for(let i=0;i<T.kuleSayisi();i++)if(T.yukselt(i)){u=1;break}if(!u)break}else if(!y)break}
      if(!T.dalgaCagir()){T.ilerlet(1);T.dalgaCagir()}
      for(let t=0;t<260&&!T.araMi()&&!T.ganimet()&&T.bolge()===bo;t++)T.ilerlet(2.5);
      if(T.ganimet())T.ganimetSec(0);const v=T.sizintiVer();sz.push(999-v[3]);T.ayarla({can:999});if(T.bolge()!==bo)break}
     R.push(sz.reduce((a,b)=>a+b,0));}
    return R},tk));await p.close();}));
  const m=i=>(o.reduce((a,x)=>a+(x[i]||0),0)/o.length).toFixed(1);console.log(ad,'bolge1 kayip',m(0),'bolge2 kayip',m(1),JSON.stringify(o));}));
 await b.close();})();
