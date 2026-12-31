// Denge botları. Kullanım: node bot.js <sefer|gunluk> <ilkTohum> <sonTohum> [günlük zorluk]
const { chromium } = require('playwright');
const STR={okcu:[0,0,0,0],karma:[0,1,2,1],ates:[2,3,1,0],kaide:[0,1,4,0]};
const bot=(a)=>{ // sayfa içinde çalışır
  const T=GELGIT_TEST,{mod,s,str,tk,zor}=a,e=document.getElementById('ipucuGec');if(e)e.click();
  T.kareKilidi(true);for(const k in tk)T.tk(k,tk[k]);
  const oyna=(can)=>{const r=T.rotaOrnek(18),ip=T.tipler(),yer=[],bo=T.bolge(),ac=T.acik();
    for(let x=60;x<1000;x+=30)for(let y=50;y<440;y+=26){let p=0;for(const n of r.uzun)if(Math.hypot(n[0]-x,n[1]-y)<130)p++;for(const n of r.kisa)if(Math.hypot(n[0]-x,n[1]-y)<130)p++;if(T.kusak(x,y)===0)yer.push([p,x,y])}
    yer.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);const kd=T.mendirekler();let i=0,tur=0,kn=0;const once=T.sizintiVer()[3],al=()=>{for(let q=0;q<60;q++){
      const n=T.kuleSayisi();let tip=STRV[tur%STRV.length];if(tip>=ac)tip=0;const f=ip[tip].fiyat;
      if(n>=5){let y=0;for(let j=0;j<n;j++)if(T.tk().uzman&&T.kuleler()[j].seviye>=3&&T.uzSec(j,a.yol===undefined?(j+s)%2:a.yol)){y=1;break}if(y)continue;for(let j=0;j<n;j++)if(T.yukselt(j)){y=1;break}if(y)continue;if(n>=11)return}
      if(T.altin()<f)return;let ok=false;if((tur%4===3||a.str==='kaide'&&tur%2)&&kn<kd.length&&bo>=1){ok=T.dokun(kd[kn].x,kd[kn].y,a.str==='kaide'?1:0);kn++}
      while(!ok&&i<yer.length){ok=T.dokun(yer[i][1],yer[i][2],tip);i++}tur++;if(!ok)return}};
    let kayip=0,w=0;const bas=T.sizintiVer()[3];
    for(;w<10;w++){al();if(!T.dalgaCagir()){T.ilerlet(1);T.dalgaCagir()}
      const c0=T.sizintiVer()[3];let c1=c0;for(let t=0;t<120&&!T.araMi()&&T.asama()==='oyunda'&&T.bolge()===bo;t++){T.ilerlet(2);if(T.asama()!=='oyunda'||T.bolge()!==bo)break;c1=Math.min(c1,T.sizintiVer()[3]);const d=T.dusmanlar();if(t%6===5&&d.length>3){const h=d.reduce((a,b)=>b.ilerleme>a.ilerleme?b:a);T.topAt(h.x,h.y)}}
      kayip+=Math.max(0,c0-c1);if(T.ganimet()&&w<9)T.ganimetSec(0);if(T.asama()!=='oyunda')break;if(can)T.ayarla({can:can})}
    return [kayip,w]};
  const STRV=a.dizi;
  if(mod==='gunluk'){T.gunlukZor(zor);const g=T.gunluk('2027-02-'+String(s+1).padStart(2,'0'));T.kareKilidi(true);const r=oyna(0);return {dalga:r[1],can:T.sizintiVer()[3],bitti:r[1]>=9&&T.sizintiVer()[3]>0}}
  const o=[];for(const b of [1,2,4]){T.bolgeAtla(b);T.tohum(s*31+b);T.kareKilidi(true);T.ayarla({can:999});o.push(oyna(999)[0])}return o};
(async()=>{const [,,mod,bas,son,zor]=process.argv,b=await chromium.launch(),P=await Promise.all([0,1].map(async()=>{const p=await b.newPage({viewport:{width:300,height:169}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2000);await p.click('#baslaBtn');return p}));
 const AY=mod==='gunluk'?{gun:{}}:mod==="uz"?{yol0:{},yol1:{}}:{once:{uzman:false,tepki:false,ekler:false,reis:false},sonra:{uzman:true,tepki:true,ekler:true,reis:true}},is=[];for(let s=+bas;s<+son;s++)for(const str in STR)for(const ay in AY)is.push({mod,s,str,yol:ay==="yol0"?0:ay==="yol1"?1:undefined,dizi:STR[str],tk:AY[ay],ay,zor:+zor||1});
 const S={};await Promise.all(P.map(async p=>{for(let j;j=is.shift();){const r=await p.evaluate(bot,j);(S[j.ay+' '+j.str]??=[]).push(r)}}));
 for(const k in S){const r=S[k];console.log(k.padEnd(14),mod==='gunluk'?'biten '+r.filter(x=>x.bitti).length+'/'+r.length+' dalga '+r.map(x=>x.dalga+(x.bitti?'✓'+x.can:'')).join(' '):'bölge 1/2/4 can kaybı: '+[0,1,2].map(i=>(r.reduce((a,x)=>a+x[i],0)/r.length).toFixed(1)).join(' / '))}
 await b.close()})();
