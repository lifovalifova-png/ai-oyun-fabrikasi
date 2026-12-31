const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},locale:'tr-TR'});let er=0;p.on('pageerror',x=>{er++;console.log('ERR',x.message,x.stack.split('\n')[1])});
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2500);await p.screenshot({path:'m.png'});await p.click('#baslaBtn');await p.waitForTimeout(500);
 const E=(f,a)=>p.evaluate(f,a);
 await E(()=>{const e=document.getElementById('ipucuGec');if(e)e.click();const T=GELGIT_TEST;T.kareKilidi(true);T.bolgeAtla(4);T.ayarla({can:999,altin:9000})});
 console.log('kur',await E(()=>{const T=GELGIT_TEST;let n=0;for(const [x,y,k] of [[300,250,0],[420,250,1],[260,370,2],[520,350,3],[700,300,4],[620,350,5]])n+=!!T.kuleKur(x,y,k);T.yukseltHepsi();T.yukseltHepsi();return [n,T.kuleSayisi(),JSON.stringify(T.kuleler().map(k=>k.seviye))]}));
 // kart: gerçek tıklama
 const k0=await E(()=>{const T=GELGIT_TEST;T.ilerlet(.1);const k=T.kuleler()[0];T.dokun(k.x,k.y);return 1});await p.waitForTimeout(200);await p.screenshot({path:'uz.png'});
 await p.click('#kmUz .uz1');await p.waitForTimeout(150);await p.screenshot({path:'uz2.png'});
 console.log('uz',await E(()=>{const T=GELGIT_TEST;return GELGIT_IC.kuleler().map(k=>k.uz)+' '+[1,2,3,4,5].map(i=>T.uzSec(i,i%2))+' tekrar:'+T.uzSec(1,0)}));
 // tepkiler
 console.log('tepki',await E(()=>{const T=GELGIT_TEST,I=GELGIT_IC;document.getElementById('kmKapat').click();T.bolgeAtla(1);T.ayarla({can:999});T.suSabitle(0);const a=T.dusmanKoy('Kalkanlı',300);T.ilerlet(.3);const o={kara:[a.islak||0,a.x|0,a.y|0]};
   T.bolgeAtla(1);T.suSabitle(1);const c=T.dusmanKoy('Kalkanlı',600);const ds=T.dusmanKoy('Kalkanlı',600,'tuzlu');T.ilerlet(.1);o.su=[c.islak,ds.islak||0,c.x|0,c.y|0];return JSON.stringify(o)}));
 // zift+ateş
 console.log('zift',await E(()=>{const T=GELGIT_TEST,I=GELGIT_IC;T.bolgeAtla(4);T.ayarla({can:999,altin:9000});T.kuleKur(420,150,2);T.kuleKur(340,150,3);const d=[];for(const m of [520,500,480,460,440])d.push(T.dusmanKoy('Kalkanlı',m));let y=0,n=0;for(let i=0;i<60;i++){T.ilerlet(.1);n=Math.max(n,T.ziftler().length);y=Math.max(y,T.ziftler().filter(z=>z.yan>0).length);if(y&&!window.__s){window.__s=1;return 'yandi '+n+' '+y+' konum '+d.map(q=>[q.x|0,q.y|0]).join(' ')}}return [n,y,d.map(q=>[q.x|0,q.y|0]).join(' ')].join()}));await p.screenshot({path:'zift.png'});
 // reis
 console.log('reis',await E(()=>{const T=GELGIT_TEST,I=GELGIT_IC;T.bolgeAtla(1);T.ayarla({can:999,altin:9000});T.suSabitle(0);T.kuleKur(300,250,0);T.kuleKur(170,250,1);const r=T.dusmanKoy('Korsan Reisi',250);for(let i=0;i<62;i++)T.ilerlet(.1);return JSON.stringify([r.niyet&&r.niyet.tur,r.niyet&&r.niyet.kalan,I.kuleler().map(k=>k.zincir||0)])}));await p.screenshot({path:'reis.png'});
 console.log('reis2',await E(()=>{const T=GELGIT_TEST,I=GELGIT_IC;const r=I.dusmanlar()[0];const a=T.altin();I.topAt(r.x,r.y);T.ilerlet(.7);const s=[!!r.niyet,T.altin()-a];r.mesafe=250;r.can=r.maxCan;r.niyetSayac=.2;for(let i=0;i<150&&!I.kuleler().some(k=>k.zincir>0);i++)T.ilerlet(.1);s.push(I.kuleler().map(k=>+(k.zincir||0).toFixed(1)));return JSON.stringify(s)}));await p.screenshot({path:'reis2.png'});
 console.log('kadirga',await E(()=>{const T=GELGIT_TEST,I=GELGIT_IC;T.bolgeAtla(2);T.suSabitle(1);T.ayarla({can:999});const r=T.dusmanKoy('Kadırga',500);const n=[];for(let i=0;i<95;i++){T.ilerlet(.1)}return I.dusmanlar().length+' '+r.cikarma}));
 // belirlenimcilik: aynı günlük, farklı kare sıklığı
 const kos=(adim)=>E(adim=>{const T=GELGIT_TEST;T.gunluk('2027-01-01');T.kareKilidi(true);const o=[];for(const [x,y,k] of [[300,250,0],[420,250,1],[700,300,0],[520,350,0],[880,300,1]])T.dokun(x,y,k);for(let w=0;w<3;w++){T.dalgaCagir();o.push(JSON.stringify(T.dalgaBak()));for(let i=0;i<40/adim;i++){T.ilerlet(adim)}}return T.durumOzeti()},adim);
 const A=await kos(.5),B=await kos(.1);console.log('belirlenimci',A===B,A.length,A.slice(0,60));
 console.log('gun',await E(()=>{const T=GELGIT_TEST,o=[];for(const g of ['2027-01-01','2027-01-02','2027-01-03','2027-01-04']){const x=T.gunluk(g);T.kareKilidi(true);T.ilerlet(.1);o.push([x.kayma,JSON.stringify(T.dalgaBak())])}return o.join('\n')}));await p.screenshot({path:'gun.png'});
 console.log('hata',er);await b.close();})();
