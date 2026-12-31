// Tam sefer: gerçek kurallarla kale düşene ya da <enCok> bölge bitene kadar oynar. node tam.js <ilk> <son> [enCok] [ayarJSON]
const { chromium } = require('playwright');
const STR={acemi:{d:[0,0,1,2],sea:.2,acemi:1},okcu:{d:[0,0,0],sea:.15},karma:{d:[0,1,2,1,4],sea:.3},ates:{d:[2,3,0,1],sea:.25},kaide:{d:[0,1,4],sea:.6},usta:{d:[0,1,3,2,4,5],sea:.35}};
const oyna=async a=>{const T=GELGIT_TEST,I=GELGIT_IC,{s,str,enCok}=a,out=[];document.getElementById('ipucuGec').click();
 T.kareKilidi(true);T.bolgeAtla(1);T.tohum(s*131+7);let bo=1,hak=0;
 const yerler=()=>{const r=T.rotaOrnek(18),y=[];for(let x=60;x<1000;x+=30)for(let q=50;q<440;q+=26){let p=0;for(const n of r.uzun)if(Math.hypot(n[0]-x,n[1]-q)<130)p++;for(const n of r.kisa)if(Math.hypot(n[0]-x,n[1]-q)<130)p+=.7;if(T.kusak(x,q)===0)y.push([p,x,q])}y.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);if(str.acemi){let q=s*97+5;const rn=()=>(q=(q*1103515245+12345)&0x7fffffff)/0x7fffffff;const z=y.slice(0,y.length*.5|0);for(let i=z.length-1;i>0;i--){const j=rn()*(i+1)|0;[z[i],z[j]]=[z[j],z[i]]}return z}return y};
 while(T.bolge()<=enCok){bo=T.bolge();const yer=yerler(),kd=T.mendirekler(),ip=T.tipler();let i=0,tur=0,kn=0,w=0;const c0=T.sizintiVer()[3];
  const al=()=>{for(let q=0;q<80;q++){const n=T.kuleSayisi(),ks=T.kuleler();
    if(n>=5){let y=0;for(let j=0;j<n;j++)if(!str.acemi&&ks[j].seviye>=3&&T.uzSec(j,(j+s)%2)){y=1;break}if(y)continue;
      const sira=ks.map((k,j)=>[k.seviye,j]).sort((a,b)=>a[0]-b[0]);for(const [,j] of sira)if(T.yukselt(j)){y=1;break}if(y)continue;
      if(str.acemi&&n>=11)return;if(n>=16){if(T.altin()>1000&&I.kaleGuclendir&&I.kaleSeviye()<3){const o=T.altin();I.kaleGuclendir();if(T.altin()<o)continue}return}}
    let tip=str.d[tur%str.d.length];if(tip>=T.acik())tip=0;if(T.altin()<ip[tip].fiyat)return;let ok=false;
    if(kn<kd.length&&kn<str.sea*(n+1)){ok=T.dokun(kd[kn].x,kd[kn].y,tip===2||tip===5?0:tip);kn++}
    while(!ok&&i<yer.length){ok=T.dokun(yer[i][1],yer[i][2],tip);i++}tur++;if(!ok)return}};
  let sizK=0,sizD=0;const dal=[];
  while(T.asama()==='oyunda'&&T.bolge()===bo){al();let once=T.sizintiVer();if(!T.dalgaCagir()){T.ilerlet(1);if(T.asama()!=='oyunda')break;if(!T.dalgaCagir()&&!T.araMi()&&!T.dusmanlar().length){T.ilerlet(1);continue}}
   let son=T.sizintiVer();for(let t=0;t<130&&!T.araMi()&&T.asama()==='oyunda'&&T.bolge()===bo;t++){T.ilerlet(2);if(T.bolge()!==bo)break;son=T.sizintiVer();const d=T.dusmanlar();if(!str.acemi&&t%5===4&&d.length>2){const h=d.reduce((a,b)=>b.ilerleme>a.ilerleme?b:a);T.topAt(h.x,h.y)}}
   dal.push(son[0]+son[1]-once[0]-once[1]);sizK=son[0];sizD=son[1];if(T.ganimet()&&T.sizintiVer()[2]<10)T.ganimetSec(s%3)}
  const H={};for(const k of I.kuleler()){const a=I.KULE_TIPLERI.indexOf(k.tip)+(k.mendirek?'d':'');const h=H[a]||(H[a]=[0,0]);h[0]+=k.toplamHasar||0;h[1]+=k.yatirim}
  const kaybetti=T.asama()==='kaybetti';out.push({bo,can:T.sizintiVer()[3],sizK,sizD,dal,altin:T.altin(),H,kaybetti,kale:I.kaleSeviye(),kp:Math.round(100*(I.kaleHasar()-(window.__kh||0))/(I.kaleHasar()-(window.__kh||0)+Object.values(H).reduce((a,h)=>a+h[0],0)+1))});
  window.__kh=I.kaleHasar();if(kaybetti)break;if(T.ganimet())T.ganimetSec(s%3);T.tohum(s*131+T.bolge())}
 return out};
(async()=>{const [,,bas,son,enCok,ayar]=process.argv,b=await chromium.launch(),is=[];for(let s=+bas;s<+son;s++)for(const k in STR)if(!process.env.B||process.env.B.split(',').includes(k))is.push({s,ad:k,str:STR[k],enCok:+enCok||9});const S={};
 await Promise.all([0,1].map(async()=>{for(let j;j=is.shift();){const p=await b.newPage({viewport:{width:300,height:169}});p.on('pageerror',e=>console.log('ERR',j.ad,j.s,e.message));await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(1200);await p.click('#baslaBtn');if(ayar)await p.evaluate(ayar);const r=await p.evaluate(oyna,j);(S[j.ad]??=[]).push(r);await p.close()}}));
 const HT={};for(const k of Object.keys(STR)){const R=S[k];if(!R)continue;console.log(k.padEnd(6),'ulaşılan bölge:',R.map(r=>r.at(-1).bo+(r.at(-1).kaybetti?'':'✓')).join(' '));
  const m=[];for(let q=1;q<=(+enCok||9);q++){const x=R.map(r=>r.find(o=>o.bo===q)).filter(Boolean);if(x.length)m.push(`b${q}(${x.length}) kara ${(x.reduce((a,o)=>a+o.sizK,0)/x.length).toFixed(1)} deniz ${(x.reduce((a,o)=>a+o.sizD,0)/x.length).toFixed(1)} kalanAltın ${(x.reduce((a,o)=>a+o.altin,0)/x.length)|0}`)}console.log('    kale seviyesi: '+R.map(r=>r.map(o=>o.kale).join('')).join(' ')+'  kale hasar payı: '+R.map(r=>r.map(o=>o.kp).join(',')).join(' | '));console.log('   '+m.join('\n   '));
  for(const r of R)for(const o of r)for(const a in o.H){const h=HT[a]||(HT[a]=[0,0]);h[0]+=o.H[a][0];h[1]+=o.H[a][1]}}
 console.log('hasar/altın',Object.entries(HT).map(([a,h])=>a+':'+(h[0]/h[1]).toFixed(1)).join('  '));await b.close()})();
