// Telefon denetimi: 4x yavaş işlemci, telefon boyutu. JS maliyeti (çizim komutları) + canvas belleği + en ağır fonksiyonlar
const { chromium } = require('playwright'); const yol=process.argv[2]||'yeni';
(async () => { const b = await chromium.launch({args:['--enable-precise-memory-info']}); const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true}); const p=await c.newPage();
 await p.addInitScript(()=>{ window.__cv=new Set(); const o=document.createElement.bind(document); document.createElement=(t,...a)=>{const e=o(t,...a); if(String(t).toLowerCase()==='canvas') __cv.add(new WeakRef(e)); return e;};
  // rasteri devre dışı bırak: yalnız JS süresi ölçülsün
  window.__bos=false; const P=CanvasRenderingContext2D.prototype; for(const k of ['fill','stroke','fillRect','strokeText','fillText','drawImage']){const f=P[k]; P[k]=function(...a){ __say[k]=(__say[k]||0)+1; if(!__bos||this.canvas.id==='') return f.apply(this,a);} } window.__say={}; });
 const cdp=await c.newCDPSession(p); const t0=Date.now(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4}); await p.goto('http://127.0.0.1:8770/'+yol+'/index.html'); await p.waitForFunction(()=>window.GELGIT_TEST&&document.getElementById('baslaBtn')); console.log('acilis_ms(4x)',Date.now()-t0);
 await p.waitForTimeout(1500); await p.evaluate(()=>document.getElementById('baslaBtn').click()); await p.waitForTimeout(500);
 const mb=()=>p.evaluate(()=>{let n=0,m=0,b=[];for(const w of __cv){const e=w.deref();if(e){n++;const z=e.width*e.height*4/1048576;m+=z;b.push([e.width,e.height,+z.toFixed(1)]);}}const a=document.querySelector('canvas');return {ana:[a.width,a.height],adet:n,MB:Math.round(m),buyuk:b.sort((x,y)=>y[2]-x[2]).slice(0,8)}});
 const olc=(ad)=>p.evaluate((ad)=>{const T=GELGIT_TEST;const id=document.querySelector('canvas').id;__bos=true;__say={};const m=[];for(let i=0;i<60;i++){const a=performance.now();T.ilerlet(1/60);m.push(performance.now()-a);}__bos=false;m.sort((x,y)=>x-y);const s={};for(const k in __say)s[k]=Math.round(__say[k]/60);return {ad,id,ort:+(m[30]).toFixed(1),p95:+m[57].toFixed(1),cizim:s}},ad);
 await p.evaluate(()=>{const T=GELGIT_TEST;T.kareKilidi(true);T.ayarla({can:999,altin:9999});});
 console.log('bellek menu',JSON.stringify(await mb()));
 await p.evaluate(()=>{const T=GELGIT_TEST;try{T.sahneDoldur&&T.sahneDoldur()}catch(e){};T.dalgaCagir();T.ilerlet(12);}); console.log(JSON.stringify(await olc('dalga')));
 await p.evaluate(()=>{GELGIT_IC.hazirla();const a=performance.now();GELGIT_IC.mgBasla();window.__ac=performance.now()-a;}); console.log('goz acilis ms',await p.evaluate(()=>Math.round(__ac))); await p.waitForTimeout(4000);
 console.log(JSON.stringify(await olc('goz'))); console.log('bellek goz',JSON.stringify(await mb()));
 await p.evaluate(()=>{GELGIT_IC.mgBitir('oyuncu');GELGIT_TEST.bolgeAtla(2);for(let t=0;t<80&&!GELGIT_TEST.araMi();t++)GELGIT_TEST.ilerlet(.25);GELGIT_TEST.dalgaCagir();GELGIT_TEST.ilerlet(15);}); console.log(JSON.stringify(await olc('gece')));
 console.log('js heap', await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1048576)));
 await b.close(); })();
