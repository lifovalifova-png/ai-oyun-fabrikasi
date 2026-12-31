const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:619},locale:'tr-TR'});let er=0;p.on('pageerror',x=>{er++;console.log('ERR',x.message)});const E=(f,a)=>p.evaluate(f,a);let n=0;const S=async ad=>{await p.screenshot({path:`oy${String(n++).padStart(2,'0')}_${ad}.jpg`,type:'jpeg',quality:80})};
 await p.goto('http://127.0.0.1:8791/proto/gelgit3d/index.html');await p.waitForTimeout(2000);await p.click('#baslaBtn');await p.waitForTimeout(1500);await S('basla');
 const kon=(x,y)=>E(([x,y])=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),o=Math.min(c.width/1280,c.height/720),q=r.width/c.width;return [r.left+((c.width-1280*o)/2+x*o)*q,r.top+((c.height-720*o)/2+y*o)*q]},[x,y]);
 const kur=async(t,x,y)=>{const once=await E(()=>GELGIT_TEST.kuleSayisi());await p.keyboard.press(String(t+1));const k=await kon(x,y);await p.mouse.click(...k);await p.waitForTimeout(120);await p.keyboard.press('Escape');return (await E(()=>GELGIT_TEST.kuleSayisi()))>once};
 const YER={1:[[0,300,250],[1,330,290],[0,300,180],[0,560,576],[1,830,610],[0,420,290],[2,480,290],[0,620,290],[1,760,290],[0,850,250],[0,180,220]],2:[[0,240,180],[3,245,290],[1,330,300],[0,330,600],[1,650,610],[0,300,60],[0,450,290],[2,520,300],[0,900,565],[3,250,240],[1,700,250]]};
 let i=0,bo=1,t0=Date.now(),goz=0,son=-1;await p.keyboard.press('f');await p.keyboard.press('f');
 while(Date.now()-t0<215000){const d=await E(()=>({as:GELGIT_TEST.asama(),bo:GELGIT_TEST.bolge(),al:GELGIT_TEST.altin(),ara:GELGIT_TEST.araMi(),n:GELGIT_TEST.kuleSayisi(),v:GELGIT_TEST.sizintiVer(),top:GELGIT_TEST.topHazir(),dn:GELGIT_TEST.dusmanlar()}));
  if(d.as==='kaybetti'){await S('kayip');console.log('KAYIP',JSON.stringify(d.v));await p.click('#yenidenBtn');i=0;await p.waitForTimeout(500);continue}
  if(d.as==='ganimet'){await p.waitForTimeout(300);await S('ganimet'+d.bo);await p.click('.ganimet-kart:nth-child(2)');await p.waitForTimeout(400);continue}
  if(d.bo!==bo){bo=d.bo;i=0;await p.waitForTimeout(600);await S('bolge'+bo)}
  if(d.v[2]!==son){son=d.v[2];if([3,5,7,9].includes(son)){await p.waitForTimeout(3500);await S(`b${bo}d${son}`)}}
  const Y=YER[bo]||YER[2],f=[50,95,70,120];if(i<Y.length&&d.al>=f[Y[i][0]]){const ok=await kur(...Y[i]);if(!ok)console.log('kurulamadi',bo,Y[i]);i++;continue}
  if(i>=Y.length&&d.al>140){const k=await E(()=>GELGIT_TEST.kuleler().map(k=>[k.x,k.y,k.seviye,k.batik]));const h=k.filter(q=>!q[3]).sort((a,b)=>a[2]-b[2])[0];if(h){await p.mouse.click(...await kon(h[0],h[1]));await p.waitForTimeout(150);const u=await p.$('#kmUz .uz0:not(:disabled)');if(u&&await u.isVisible()){await S('uzman');await u.click()}else await p.keyboard.press('u');await p.keyboard.press('Escape')}}
  if(d.ara){await p.keyboard.press('Enter');await p.waitForTimeout(300)}
  if(d.top&&d.dn.length>3){const h=d.dn.reduce((a,b)=>b.ilerleme>a.ilerleme?b:a);await p.keyboard.press('q');await p.mouse.click(...await kon(h.x,h.y))}
  if(!goz&&d.v[2]>=6&&d.dn.length>3){await p.keyboard.press('v');if(await E(()=>GELGIT_IC.kontrol())){goz=1;await p.waitForTimeout(4000);for(let q=0;q<14;q++){await p.keyboard.press('e');await p.waitForTimeout(150)}await S('goz');await p.waitForTimeout(1500);await p.keyboard.press('v')}}
  await p.waitForTimeout(250)}
 console.log('son',JSON.stringify(await E(()=>[GELGIT_TEST.bolge(),GELGIT_TEST.sizintiVer(),GELGIT_TEST.kuleSayisi()])),'hata',er);await S('son');await b.close()})();
