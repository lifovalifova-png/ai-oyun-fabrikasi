// ---------- Muhafız Gözü: yakın çekim arayüzü, girdi ve anime ara sahneleri (1.15-p4; 3B'nin yerine) ----------
(function(){
const IC = window.GELGIT_IC;
const LL = (tr, en) => (typeof DIL !== "undefined" && DIL === "en" ? en : tr);
const css = document.createElement("style");
css.textContent = `
body.mg-acik #kulePanel,body.mg-acik #dalgaBilgi,body.mg-acik #kuleMenu{visibility:hidden;}
.mg-yardim{transition:opacity .8s;} .mg-yardim.gizli{opacity:0 !important;}
#mgVinyet{position:fixed;inset:0;z-index:9;pointer-events:none;opacity:0;transition:opacity .6s;box-shadow:inset 0 0 170px 30px rgba(8,18,34,.5);}
body.mg-acik #mgVinyet{opacity:1;}
#mgVinyet.son{box-shadow:inset 0 0 160px 20px rgba(226,87,76,.5);animation:mgSon .45s ease-in-out infinite alternate;}
@keyframes mgSon{from{opacity:.45}to{opacity:1}}
#mgHud{position:fixed;inset:0;z-index:12;pointer-events:none;display:none;font-family:inherit;}
body.mg-acik #mgHud{display:block;}
#mgSurePortre{width:30px;height:30px;border-radius:50%;vertical-align:middle;margin:-6px 6px -4px 0;background:#16425c;border:2px solid #f2c14e;}
#mgSurePortre:not([src]){display:none;}
#mgSure{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(320px,60vw);text-align:center;font-weight:700;font-size:13px;
        text-shadow:0 1px 3px rgba(0,0,0,.7);}
#mgSure i{display:block;height:7px;border-radius:4px;background:rgba(14,39,54,.85);margin-top:4px;overflow:hidden;border:1.5px solid rgba(243,236,223,.3);}
#mgSure i b{display:block;height:100%;background:linear-gradient(90deg,#f2c14e,#ffe29a);}
#mgNot{position:absolute;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 34px);left:50%;transform:translateX(-50%);font-size:12px;font-weight:600;opacity:.9;text-shadow:0 1px 3px #000;white-space:nowrap;}
.mg-dugmeler{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end;pointer-events:auto;}
.mg-d{font:inherit;font-weight:700;font-size:13px;color:#f3ecdf;background:rgba(14,39,54,.92);border:2px solid rgba(243,236,223,.25);border-radius:999px;
      padding:8px 14px;display:flex;flex-direction:column;align-items:center;line-height:1.15;cursor:pointer;}
.mg-d span{font-size:10.5px;font-weight:600;opacity:.75;}
.mg-d.acik{background:#5fd0c4;color:#2a1c17;border-color:#aef3ea;}
#mgDarbe{width:78px;height:78px;border-radius:50%;justify-content:center;position:relative;border-color:#f2c14e;
         background:conic-gradient(rgba(242,193,78,.55) var(--dolu,360deg), rgba(14,39,54,.92) 0);}
#mgDarbe:disabled{opacity:.7;cursor:not-allowed;}
#mgSaldir{display:none;width:86px;height:86px;border-radius:50%;justify-content:center;font-size:15px;}
.mg-yardim{position:absolute;left:12px;top:62px;font-size:12px;line-height:1.5;opacity:.8;background:rgba(14,39,54,.6);
           padding:6px 10px;border-radius:10px;}
#mgJoy{position:absolute;left:0;top:90px;bottom:0;width:42%;pointer-events:auto;display:none;touch-action:none;}
#mgSaldir,#mgDarbe,.mg-dugmeler{touch-action:none;}
#mgJoyTop{position:fixed;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid rgba(243,236,223,.3);background:rgba(14,39,54,.35);display:none;}
#mgJoyTop.acik{display:block;} #mgJoyTop i{position:absolute;left:30px;top:30px;width:50px;height:50px;border-radius:50%;background:rgba(243,236,223,.55);}
@media (pointer:coarse){ #mgJoy{display:block;} #mgSaldir{display:flex;} .mg-yardim{display:none;} .mg-d span{display:none;}
  #mgSure{left:max(12px,env(safe-area-inset-left));transform:none;width:min(220px,36vw);text-align:left;}
  #mgNot{left:max(12px,env(safe-area-inset-left));transform:none;} }
@media (pointer:coarse) and (orientation:portrait){ #mgDon,#mgOto{position:fixed;right:max(12px,env(safe-area-inset-right));min-width:96px;}
  #mgDon{top:104px;} #mgOto{top:152px;} }

@media (pointer:coarse){ #mgNot{left:max(12px,env(safe-area-inset-left));transform:none;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 64px);} }
#mgKombo{position:fixed;right:max(26px,env(safe-area-inset-right));top:26%;z-index:13;pointer-events:none;text-align:right;font-family:"Lilita One",system-ui,sans-serif;line-height:.95;opacity:0;transition:opacity .25s;}
#mgKombo.acik{opacity:1;}
#mgKombo b{display:block;font-weight:400;font-size:clamp(40px,7vw,84px);color:#fff;-webkit-text-stroke:3px #2a1c17;paint-order:stroke fill;text-shadow:0 5px 0 #2a1c17;transform-origin:100% 50%;}
#mgKombo.vur b{animation:mgKomboVur .22s ease-out;}
@keyframes mgKomboVur{0%{transform:scale(1.55) rotate(-5deg);color:#ffe29a}100%{transform:none}}
#mgKombo span{display:block;font-size:clamp(17px,2.4vw,30px);color:#ffd25a;-webkit-text-stroke:2px #2a1c17;paint-order:stroke fill;}
@media (max-height:500px){#mgKombo{top:20%;}}
/* Gelgit Hamlesi düğmesi */
#mgHamle{width:78px;height:78px;border-radius:50%;justify-content:center;border-color:#4fc3e0;
         background:conic-gradient(rgba(79,195,224,.55) var(--dolu,0deg), rgba(14,39,54,.92) 0);}
#mgHamle:disabled{opacity:.75;cursor:not-allowed;}
#mgHamle.hazir{background:#1e8fb8;border-color:#bff4ff;animation:mgHazir .6s ease-in-out infinite alternate;}
#mgHamle.bitti{display:none;}
@keyframes mgHazir{from{box-shadow:0 0 0 0 rgba(191,244,255,.7)}to{box-shadow:0 0 0 12px rgba(191,244,255,0)}}
/* Göz açılışı: anime ara sahnesi */
#mgAra{position:fixed;inset:0;z-index:30;pointer-events:none;display:none;overflow:hidden;}
#mgAra.acik{display:block;animation:mgAraZemin 1.35s linear forwards;}
@keyframes mgAraZemin{0%{background:rgba(5,15,25,0)}10%{background:rgba(5,15,25,.6)}85%{background:rgba(5,15,25,.6)}100%{background:rgba(5,15,25,0)}}
#mgAra .bant{position:absolute;left:-10%;width:120%;top:22%;height:56%;transform:skewY(-7deg) scaleY(0);
  background:linear-gradient(180deg,#14476b,#0b2436);border-top:5px solid #f2c14e;border-bottom:5px solid #f2c14e;overflow:hidden;}
#mgAra.acik .bant{animation:mgBant 1.35s cubic-bezier(.2,.8,.2,1) forwards;}
@keyframes mgBant{0%{transform:skewY(-7deg) scaleY(0)}12%{transform:skewY(-7deg) scaleY(1)}86%{transform:skewY(-7deg) scaleY(1)}100%{transform:skewY(-7deg) scaleY(0)}}
#mgAra .hiz,#mgHamleSahne .hiz{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 60px,rgba(255,255,255,.22) 60px 62px,rgba(255,255,255,0) 62px 150px,rgba(191,244,255,.18) 150px 151px);
  background-size:300px 100%;animation:mgHiz .25s linear infinite;}
#mgAra .hiz2{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 23px,rgba(255,255,255,.07) 23px 25px);}
@keyframes mgHiz{from{background-position:0 0}to{background-position:-300px 0}}
#mgAra img{position:absolute;right:0;bottom:4%;height:92%;max-width:56%;object-fit:contain;object-position:right bottom;transform:skewY(7deg) translateX(80%);filter:drop-shadow(0 6px 18px rgba(0,0,0,.5));}
#mgAra.acik img{animation:mgPortre 1.35s cubic-bezier(.15,.85,.25,1) forwards;}
@keyframes mgPortre{0%{transform:skewY(7deg) translateX(80%)}22%{transform:skewY(7deg) translateX(0)}82%{transform:skewY(7deg) translateX(-4%);opacity:1}100%{transform:skewY(7deg) translateX(-30%);opacity:0}}
#mgAra b{position:absolute;left:4%;top:50%;transform:skewY(7deg) translate(-120%,-50%);font-family:"Lilita One",system-ui,sans-serif;font-weight:400;
  font-size:clamp(26px,5.4vw,76px);color:#ffe29a;letter-spacing:.02em;-webkit-text-stroke:3px #2a1c17;paint-order:stroke fill;
  text-shadow:0 5px 0 #2a1c17,0 0 24px rgba(242,193,78,.6);white-space:nowrap;}
#mgAra.acik b{animation:mgBaslik 1.35s cubic-bezier(.15,.85,.25,1) forwards;}
@keyframes mgBaslik{0%{transform:skewY(7deg) translate(-120%,-50%)}8%{transform:skewY(7deg) translate(-120%,-50%)}30%{transform:skewY(7deg) translate(0,-50%) scale(1.08)}40%{transform:skewY(7deg) translate(0,-50%) scale(1)}84%{opacity:1}100%{transform:skewY(7deg) translate(8%,-50%);opacity:0}}
/* Ağır Darbe: darbe karesi (renkler bir an ters döner) */
#mgDarbeKare{position:fixed;inset:0;z-index:25;pointer-events:none;display:none;}
#mgDarbeKare.anim{display:block;animation:mgKare .2s steps(1,end) forwards;}
@keyframes mgKare{0%{background:#fff;mix-blend-mode:difference;opacity:1}
  35%{mix-blend-mode:normal;background:repeating-conic-gradient(from 0deg at 50% 55%,rgba(20,10,5,.55) 0 2deg,rgba(0,0,0,0) 2deg 9deg);opacity:1}
  70%{mix-blend-mode:normal;background:repeating-conic-gradient(from 3deg at 50% 55%,rgba(20,10,5,.3) 0 2deg,rgba(0,0,0,0) 2deg 9deg);opacity:.6}100%{opacity:0}}
/* Gelgit Hamlesi: tam ekran ara sahne */
#mgHamleSahne{position:fixed;inset:0;z-index:30;pointer-events:none;display:none;overflow:hidden;background:#000;}
#mgHamleSahne.acik{display:block;animation:mgHSahne 1.6s linear forwards;}
@keyframes mgHSahne{0%{opacity:0}6%{opacity:1}90%{opacity:1}100%{opacity:0}}
#mgHamleSahne img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.2);}
#mgHamleSahne.acik img{animation:mgHGorsel 1.6s cubic-bezier(.2,.7,.3,1) forwards;}
@keyframes mgHGorsel{0%{transform:scale(1.22) translate(2%,1%)}45%{transform:scale(1.08) translate(0,0)}49%{transform:scale(1.1) translate(-1.2%,.8%)}52%{transform:scale(1.09) translate(1.2%,-.8%)}
  55%{transform:scale(1.08) translate(-.6%,.4%)}58%{transform:scale(1.075) translate(0,0)}100%{transform:scale(1.03) translate(0,0)}}
#mgHamleSahne .hiz{background:repeating-conic-gradient(from 0deg at 42% 78%,rgba(255,255,255,0) 0 3deg,rgba(255,240,200,.35) 3deg 3.6deg,rgba(255,255,255,0) 3.6deg 11deg);
  -webkit-mask:radial-gradient(circle at 42% 78%,transparent 0 22%,#000 60%);mask:radial-gradient(circle at 42% 78%,transparent 0 22%,#000 60%);opacity:0;animation:none;}
#mgHamleSahne.acik .hiz{animation:mgHCizgi 1.6s linear forwards;}
@keyframes mgHCizgi{0%{opacity:0}40%{opacity:0}48%{opacity:1}75%{opacity:.6}100%{opacity:0}}
#mgHamleSahne .parla{position:absolute;inset:0;background:radial-gradient(circle at 42% 80%,#fffbe8 0,#ffd54a 30%,rgba(255,200,80,0) 70%);opacity:0;}
#mgHamleSahne.acik .parla{animation:mgHParla 1.6s linear forwards;}
@keyframes mgHParla{0%,44%{opacity:0}49%{opacity:.95}62%{opacity:0}100%{opacity:0}}
#mgHamleSahne .serit{position:absolute;left:0;right:0;height:11vh;background:#000;}
#mgHamleSahne .serit.ust{top:0;} #mgHamleSahne .serit.alt{bottom:0;}
#mgHamleSahne b{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%) scale(0);font-family:"Lilita One",system-ui,sans-serif;font-weight:400;
  font-size:clamp(30px,7vw,88px);color:#e8fbff;-webkit-text-stroke:3px #0b2f4a;paint-order:stroke fill;text-shadow:0 5px 0 #0b2f4a,0 0 26px rgba(79,195,224,.8);white-space:nowrap;}
#mgHamleSahne.acik b{animation:mgHBaslik 1.6s cubic-bezier(.2,.9,.3,1.3) forwards;}
@keyframes mgHBaslik{0%,10%{transform:translateX(-50%) scale(0)}24%{transform:translateX(-50%) scale(1.12)}32%,88%{transform:translateX(-50%) scale(1);opacity:1}100%{transform:translateX(-50%) scale(1.15);opacity:0}}
`;
document.head.appendChild(css);
const g = IC.gorsel ? IC.gorsel() : {};
const hudEl = document.createElement("div"); hudEl.id = "mgHud";
hudEl.innerHTML = `<div id="mgSure"><img id="mgSurePortre" alt=""><span id="mgSureAd"></span> · <span id="mgSn">30</span><i><b id="mgSureB"></b></i></div><div id="mgNot"></div>
<div class="mg-yardim" id="mgYardim"></div>
<div id="mgJoy"></div><div id="mgJoyTop"><i></i></div>
<div class="mg-dugmeler"><button class="mg-d" id="mgDon"><b></b><span>V</span></button>
<button class="mg-d" id="mgOto"><b></b><span>O</span></button>
<button class="mg-d" id="mgHamle"></button><button class="mg-d" id="mgDarbe"><b></b></button><button class="mg-d" id="mgSaldir"></button></div>`;
document.body.appendChild(hudEl);
const ara = document.createElement("div"); ara.id = "mgAra";
ara.innerHTML = `<div class="bant"><i class="hiz"></i><i class="hiz2"></i></div><img alt=""><b></b>`;
document.body.appendChild(ara);
const komboEl = document.createElement("div"); komboEl.id = "mgKombo"; komboEl.innerHTML = "<b></b><span></span>"; document.body.appendChild(komboEl);
let komboSon = 0;
function komboTazele(){
  const n = IC.kontrol() ? IC.zincir() : 0; if (n === komboSon) return;
  if (n >= 2){
    komboEl.firstChild.textContent = n;
    komboEl.lastChild.textContent = n >= 20 ? LL("DURDURULAMAZ!", "UNSTOPPABLE!") : n >= 12 ? LL("HARİKA!", "AMAZING!") : n >= 6 ? LL("GÜZEL!", "NICE!") : LL("VURUŞ", "HITS");
    komboEl.classList.add("acik"); if (n > komboSon) yeniden(komboEl, "vur");
  } else komboEl.classList.remove("acik");
  komboSon = n;
}
const kareEl = document.createElement("div"); kareEl.id = "mgDarbeKare"; document.body.appendChild(kareEl);
const hs = document.createElement("div"); hs.id = "mgHamleSahne";
hs.innerHTML = `<img alt=""><i class="hiz"></i><i class="parla"></i><i class="serit ust"></i><i class="serit alt"></i><b></b>`;
document.body.appendChild(hs);
const $ = id => document.getElementById(id);
if (IC.portre) $("mgSurePortre").src = IC.portre();
if (g.ara && g.ara.indexOf("data:") === 0) ara.querySelector("img").src = g.ara;
if (g.hamle && g.hamle.indexOf("data:") === 0) hs.querySelector("img").src = g.hamle;

let hudSayac = 0, vinyet = null;
function hudTazele(m){
  if (!m) return;
  if ((hudSayac = (hudSayac + 1) % 4) !== 0) return;
  if (!vinyet){ vinyet = document.createElement("div"); vinyet.id = "mgVinyet"; document.body.appendChild(vinyet); }
  vinyet.classList.toggle("son", IC.gozKalan() < 5);
  $("mgSn").textContent = Math.ceil(IC.gozKalan()) + LL(" sn", " s"); $("mgSureB").style.width = Math.max(0, IC.gozKalan() / IC.gozSure() * 100).toFixed(1) + "%";
  $("mgNot").textContent = m.oto ? LL("Muhafız: ", "Warden: ") + m.not : (m.tutulan ? LL("Bir korsanı tutuyorsun", "You are holding a pirate") : "");
  $("mgOto").classList.toggle("acik", !!m.oto); $("mgOto").querySelector("b").textContent = m.oto ? LL("Otomatik: AÇIK", "Auto: ON") : LL("Otomatik", "Auto");
  const d = $("mgDarbe"); d.disabled = m.darbeKalan > 0;
  d.style.setProperty("--dolu", Math.round(Math.max(0, 1 - m.darbeKalan / IC.MG.darbeBekleme) * 360) + "deg");
  const h = $("mgHamle"), hazir = IC.hamleHazir();
  h.classList.toggle("bitti", IC.hamleKullanildi()); h.classList.toggle("hazir", hazir); h.disabled = !hazir;
  h.style.setProperty("--dolu", Math.round(Math.min(1, IC.seri() / IC.MG.hamleSeri) * 360) + "deg");
}
// ---------- Girdi (ekran yönünde: W yukarı) ----------
const tus = {}, joy = {aktif: false, x: 0, y: 0};
function girdiYaz(){
  const m = IC.muhafiz(); if (!m) return;
  let fx = (tus.d ? 1 : 0) - (tus.a ? 1 : 0), fy = (tus.s ? 1 : 0) - (tus.w ? 1 : 0);
  if (joy.aktif){ fx = joy.x; fy = joy.y; }
  if ((fx || fy) && m.oto) m.oto = false;
  m.gx = fx; m.gy = fy; m.kos = !!tus.shift; m.saldir = !!tus.saldir;
}
const HARITA = {w: "w", arrowup: "w", a: "a", arrowleft: "a", s: "s", arrowdown: "s", d: "d", arrowright: "d", shift: "shift"};
const acikMi = () => IC.kontrol();
window.addEventListener("keydown", e => {
  if (!acikMi()) return;
  const k = e.key.toLowerCase();
  if (HARITA[k]){ tus[HARITA[k]] = true; e.preventDefault(); return; }
  if (e.repeat) return;
  if (k === "q" || k === "c"){ e.preventDefault(); IC.mgDarbe(); }
  else if (k === "r" || k === "g"){ e.preventDefault(); IC.mgHamle(); }
  else if (k === "e" || k === "j" || k === " "){ e.preventDefault(); IC.mgSaldir(); }
  else if (k === "o"){ const m = IC.muhafiz(); if (m) m.oto = !m.oto; }
  else if (k === "v" || k === "escape") IC.mgBitir("oyuncu");
}, true);
window.addEventListener("keyup", e => { const k = HARITA[e.key.toLowerCase()]; if (k) tus[k] = false; });
window.addEventListener("blur", () => { for (const k in tus) tus[k] = false; });
// harita tıklamaları yakın çekimde kule kurmaz: fare/dokunuş vuruş olur
const tuval = document.querySelector("canvas");
["click", "touchstart", "mousedown", "mouseup", "contextmenu"].forEach(tur => window.addEventListener(tur, e => {
  if (!acikMi() || e.target !== tuval) return;
  e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();
  if (tur === "mousedown" && e.button === 0){ IC.mgSaldir(); tus.saldir = true; }
  else if (tur === "mouseup") tus.saldir = false;
  else if (tur === "touchstart") IC.mgSaldir();
}, {capture: true, passive: false}));
(function(){
  const alan = $("mgJoy"), top = $("mgJoyTop"); let id = null, ox = 0, oy = 0;
  alan.addEventListener("pointerdown", e => { id = e.pointerId; ox = e.clientX; oy = e.clientY; joy.aktif = true; alan.setPointerCapture(id);
    top.style.left = ox + "px"; top.style.top = oy + "px"; top.classList.add("acik"); });
  alan.addEventListener("pointermove", e => { if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const u = Math.hypot(dx, dy), r = 50;
    if (u > r){ dx *= r / u; dy *= r / u; } joy.x = dx / r; joy.y = dy / r; top.firstElementChild.style.transform = "translate(" + dx + "px," + dy + "px)"; });
  const bit = e => { if (e.pointerId !== id) return; id = null; joy.aktif = false; joy.x = joy.y = 0; top.classList.remove("acik"); };
  alan.addEventListener("pointerup", bit); alan.addEventListener("pointercancel", bit);
})();
$("mgDon").addEventListener("click", () => IC.mgBitir("oyuncu"));
$("mgOto").addEventListener("click", () => { const m = IC.muhafiz(); if (m) m.oto = !m.oto; });
$("mgDarbe").addEventListener("click", () => IC.mgDarbe());
$("mgHamle").addEventListener("click", () => IC.mgHamle());
$("mgSaldir").addEventListener("pointerdown", e => { e.preventDefault(); IC.mgSaldir(); tus.saldir = true; });
["pointerup", "pointercancel", "pointerleave"].forEach(t => $("mgSaldir").addEventListener(t, () => tus.saldir = false));
// ---------- Döngü ----------
let dongu = false, yardimZaman = 0;
function adim(){
  if (!acikMi()){ dongu = false; return; }
  girdiYaz(); hudTazele(IC.muhafiz()); komboTazele();
  requestAnimationFrame(adim);
}
function metinler(){
  $("mgSureAd").textContent = LL("Muhafız Gözü", "Warden's Eye");
  $("mgYardim").innerHTML = LL("WASD / oklar yürü · Shift koş · Tık / E vur · C Ağır Darbe · R Gelgit Hamlesi<br>O otomatik · P duraklat · V / Esc geri dön",
                               "WASD / arrows move · Shift run · Click / E strike · C Heavy Blow · R Tidal Strike<br>O auto · P pause · V / Esc back");
  $("mgDon").querySelector("b").textContent = LL("Geri dön", "Back");
  $("mgOto").querySelector("b").textContent = LL("Otomatik", "Auto");
  $("mgDarbe").innerHTML = LL("<b>Ağır<br>Darbe</b><span>C</span>", "<b>Heavy<br>Blow</b><span>C</span>");
  $("mgHamle").innerHTML = LL("<b>Gelgit<br>Hamlesi</b><span>R</span>", "<b>Tidal<br>Strike</b><span>R</span>");
  $("mgSaldir").textContent = LL("Vur", "Strike");
  ara.querySelector("b").textContent = LL("MUHAFIZ GÖZÜ!", "WARDEN'S EYE!");
  hs.querySelector("b").textContent = LL("GELGİT HAMLESİ!", "TIDAL STRIKE!");
}
const yeniden = (el, sinif) => { el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif); };
window.addEventListener("mg-basla", () => {
  metinler();
  { const y = $("mgYardim"); y.classList.remove("gizli"); clearTimeout(yardimZaman); yardimZaman = setTimeout(() => y.classList.add("gizli"), 8000); }
  document.body.classList.add("mg-acik"); yeniden(ara, "acik");
  clearTimeout(ara._z); ara._z = setTimeout(() => ara.classList.remove("acik"), 1400);
  if (!dongu){ dongu = true; requestAnimationFrame(adim); }
});
window.addEventListener("mg-bitir", () => {
  komboEl.classList.remove("acik"); komboSon = 0;
  document.body.classList.remove("mg-acik"); ara.classList.remove("acik"); hs.classList.remove("acik");
  for (const k in tus) tus[k] = false; joy.aktif = false;
});
window.addEventListener("mg-darbe", () => { yeniden(kareEl, "anim"); clearTimeout(kareEl._z); kareEl._z = setTimeout(() => kareEl.classList.remove("anim"), 260); });
window.addEventListener("mg-hamle", () => { yeniden(hs, "acik"); clearTimeout(hs._z); hs._z = setTimeout(() => hs.classList.remove("acik"), 1650); });
})();
