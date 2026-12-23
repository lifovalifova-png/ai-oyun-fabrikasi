const { chromium } = require('playwright');
const U='http://127.0.0.1:8770/'; 
const oyna=(N,goz)=>`(()=>{const T=GELGIT_TEST;T.kareKilidi(true);const out=[];const I=window.GELGIT_IC;
 for(let w=0;w<${N};w++){ let t=0; for(;t<900&&!T.araMi();t++){T.ayarla({can:999});T.ilerlet(.5); if(T.ganimet&&T.ganimet())T.ganimetSec(0);} if(t>=900){out.push('TAKILDI');break;} if(w%3==1)T.ayarla({altin:2500});
 for(let i=0;i<3;i++) T.dokun(250+((w*137+i*211)%800), 130+((w*61+i*97)%420)); T.dalgaCagir(); T.ilerlet(6);
 if(${goz}&&I){I.hazirla(); if(I.mgBasla()){I.muhafiz().oto=true;T.ilerlet(5);I.mgHamle();I.mgDarbe();T.ilerlet(3);I.mgBitir('oyuncu');}}
 if(I) out.push(I.bolge()+'.'+I.dalga()+':'+I.kuleler().length);} return out;})()`;
(async () => { const b = await chromium.launch(); const hata=[]; const din=p=>{p.on('pageerror',e=>hata.push(e.message+(e.stack||'').slice(0,200)));p.on('console',m=>{if(m.type()==='error')hata.push(m.text())})};
 { const c=await b.newContext({viewport:{width:1280,height:720},locale:'tr-TR'}); const p=await c.newPage(); din(p);
  await p.goto(U+'eski/index.html'); await p.waitForTimeout(1000); await p.click('#baslaBtn'); await p.waitForTimeout(300); await p.evaluate(oyna(12,false));
  console.log('eski kayit', await p.evaluate(()=>localStorage.getItem('gelgitKalesi.sefer')));
  await p.goto(U+'yeni/index.html'); await p.waitForTimeout(1200); await p.screenshot({path:'c_menu.png'});
  const dv=p.locator('button:visible',{hasText:/devam/i}).first(); console.log('devam dugmesi',await dv.innerText()); await dv.click(); await p.waitForTimeout(600);
  console.log('devam', JSON.stringify(await p.evaluate(()=>{const T=GELGIT_TEST,I=GELGIT_IC;T.kareKilidi(true);const a=T.altin();T.dalgaCagir();T.ilerlet(12);return {bolge:I.bolge(),dalga:I.dalga(),altin:a,mh:!!I.muhafiz(),d:I.dusmanlar().length}}))); await p.screenshot({path:'c_devam.png'}); await c.close(); }
 { const p=await b.newPage({viewport:{width:1280,height:720},locale:'en-US'}); din(p); await p.goto(U+'yeni/index.html'); await p.waitForTimeout(1000); await p.click('#baslaBtn'); await p.waitForTimeout(300);
  console.log('uzun', JSON.stringify(await p.evaluate(oyna(24,true)))); await p.close(); }
 console.log('HATA', JSON.stringify([...new Set(hata)])); await b.close(); })();
