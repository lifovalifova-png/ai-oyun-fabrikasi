const { chromium } = require('playwright');const U='http://127.0.0.1:8791/ai-oyun-fabrikasi/gelgit/index.html';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1100,height:619},locale:'tr-TR'});const p=await c.newPage();let er=0;p.on('pageerror',x=>{er++;console.log('ERR',x.message)});p.on('console',m=>m.type()==='error'&&console.log('KONSOL',m.text().slice(0,150)));
 // 1.16.1 kaydı
 await p.goto('http://127.0.0.1:8791/warp/gecis/eski.html');await p.waitForTimeout(2000);await p.click('#baslaBtn');
 console.log('eski',await p.evaluate(()=>{const e=document.getElementById('ipucuGec');if(e)e.click();const T=GELGIT_TEST;T.kareKilidi(true);T.ayarla({altin:3000,can:999});for(const [x,y,k] of [[330,275,0],[420,275,1],[520,290,2],[620,290,0]])T.kuleKur(x,y,k);T.ilerlet(.5);for(let w=0;w<5;w++){T.dalgaCagir();T.ilerlet(1);for(let t=0;t<200&&!T.araMi()&&!T.ganimet();t++)T.ilerlet(1)}T.ilerlet(1);document.querySelector('.ganimet-kart').click();return localStorage.getItem('gelgitKalesi.sefer').slice(0,420)}));
 await p.goto(U);await p.waitForTimeout(2500);await p.screenshot({path:'y1.jpg',type:'jpeg'});await p.click('#devamSeferBtn');await p.waitForTimeout(800);
 console.log('yeni',await p.evaluate(()=>JSON.stringify([GELGIT_TEST.bolge(),GELGIT_TEST.sizintiVer(),GELGIT_TEST.kuleSayisi(),!!document.getElementById('tkDugme')])));await p.screenshot({path:'y2.jpg',type:'jpeg'});
 // ayar
 console.log('ayar',await p.evaluate(()=>{const A=GELGIT_AYAR,l=A.liste();A.uygula({dusmanCan:99,kule0Fiyat:77,baslangicAltin:300,sacma:5,zirh:'x'});const m=A.liste();return JSON.stringify([Object.keys(l).length,m.dusmanCan.deger,m.kule0Fiyat.deger,m.baslangicAltin.deger,m.zirh.deger,document.getElementById('kuleDugmeleri').innerText.replace(/\n/g,' ')])}));
 const kayit=await p.evaluate(()=>JSON.stringify(localStorage));
 // deneme modu gerçek kayda dokunmaz
 await p.goto(U+'?deneme=1');await p.waitForTimeout(2000);await p.click('#baslaBtn');await p.evaluate(()=>{const T=GELGIT_TEST;T.kareKilidi(true);T.ilerlet(1);T.dalgaCagir();T.ilerlet(20);T.bolgeAtla(2)});
 console.log('deneme kaydi bozmadi',kayit===await p.evaluate(()=>JSON.stringify(localStorage)));
 // denge.json gerçekten uygulanır
 await p.route('**/denge.json',r=>r.fulfill({json:{ayar:{kule1Fiyat:111,baslangicCan:33}}}));await p.goto(U);await p.waitForTimeout(2000);console.log('json',await p.evaluate(()=>[GELGIT_AYAR.liste().kule1Fiyat.deger,GELGIT_AYAR.liste().baslangicCan.deger,GELGIT_TEST.sizintiVer()[3]].join()));
 await p.unroute('**/denge.json');await p.route('**/denge.json',r=>r.fulfill({status:200,body:'bozuk{'}));await p.goto(U);await p.waitForTimeout(1500);console.log('bozuk json',await p.evaluate(()=>GELGIT_AYAR.liste().kule1Fiyat.deger));
 console.log('hata',er);await b.close()})();
