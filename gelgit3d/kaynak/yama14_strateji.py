# 1.17-p3: strateji katmanı. Girdi: yama13 çıktısı. Kullanım: python3 yama14_strateji.py <girdi> <çıktı>
import sys, os
K=os.path.dirname(os.path.abspath(__file__)); s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:110],s.count(a)); s=s.replace(a,b)
rep('"1.17-p2 · 31.12.2026"','"1.17-p3 · 01.01.2027"')
rep("kapsama: true};","kapsama: true, uzman: true, tepki: true, ekler: true, reis: true};")
rep("  /* ---------- Zemin (bir kez) ---------- */\n", open(K+'/strateji.js',encoding='utf-8').read()+"  /* ---------- Zemin (bir kez) ---------- */\n")
# tohumlu simülasyon rastgeleliği (görsel parçacıklar Math.random'da kalır)
rep("  // ---------- Sabitler ----------\n","""  // Belirlenimci simülasyon: oyunun sonucunu etkileyen her rastgelelik bu tohumlu üreteçten gelir (mulberry32)
  let gunluk = null, simTohum = 1, simDurum = 1;
  function tohumla(t){ simTohum = simDurum = t >>> 0; }
  function srnd(){ simDurum = simDurum + 0x6D2B79F5 | 0; let t = Math.imul(simDurum ^ simDurum >>> 15, 1 | simDurum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  // ---------- Sabitler ----------
""")
rep("enAz + Math.floor(Math.random() * (enCok","enAz + Math.floor(srnd() * (enCok")
rep("const j = Math.floor(Math.random() * (i + 1));\n      const g = gruplar[i]","const j = Math.floor(srnd() * (i + 1));\n      const g = gruplar[i]")
rep("tip:t, rota: kayit.rota, mesafe:-rastgele(0,10),","tip:t, rota: kayit.rota, mesafe: kayit.mesafe !== undefined ? kayit.mesafe : -srnd() * 10, ek: kayit.ek,")
rep("yavaslamaSayac:0, faz: Math.random()*6.28,","yavaslamaSayac:0, faz: srnd()*6.28,")
rep("havuz.splice(Math.floor(Math.random() * havuz.length), 1)","havuz.splice(Math.floor(srnd() * havuz.length), 1)")
rep("maxCan: t.can*kayit.guc*KARA_CAN(t), can: t.can*kayit.guc*KARA_CAN(t),","maxCan: t.can*kayit.guc*KARA_CAN(t)*(kayit.ek ? 1.2 : 1), can: t.can*kayit.guc*KARA_CAN(t)*(kayit.ek ? 1.2 : 1),")
rep("altin: Math.round(t.altin * ODUL_CARPAN * odulCarpani(bolge) * 0.85),","altin: Math.round(t.altin * ODUL_CARPAN * odulCarpani(bolge) * 0.85 * (kayit.ek ? 1.5 : 1)),")
rep("  function bolgeKur(b, yaz){\n    bolge = b;\n","  function bolgeKur(b, yaz){\n    bolge = b; tohumla(gunluk ? gunluk.tohum : Math.random() * 4294967296);\n    akilSayac = fenerSayac = kaleOkSayac = 0; ziftler = [];\n")
# günlük sefer
rep("  function sv(id){ return Math.max(0,","  function sv(id){ return gunluk ? 0 : Math.max(0,")
rep("  function haritaSec(b){ return ","  function haritaSec(b){ return gunluk ? gunluk.harita : ")
rep("+ harita.gelgit.kayma) % 4;","+ harita.gelgit.kayma + (gunluk ? gunluk.kayma : 0)) % 4;")
rep("  function zorluk(b){\n","  function zorluk(b){\n    if (gunluk) return GUNLUK_ZOR;\n")
rep("  let SEVIYE_TELAFI = 0.22;\n","  let SEVIYE_TELAFI = 0.22, GUNLUK_ZOR = 1.12;\n")
rep("DENGE.bolgeCan * Math.min(2, bolge - 1); }","DENGE.bolgeCan * Math.min(2, gunluk ? 1 : bolge - 1); }")
rep("  function sanKazan(n){\n","  function sanKazan(n){\n    if (gunluk && gunluk.deneme) return 0;\n")
rep("  function dalgaOlustur(n){\n","  function dalgaOlustur(n){\n    if (gunluk) return butceDalga(n);\n    const d = dalgaElle(n); return TK.ekler && bolge > 1 && n >= 4 && n < TOPLAM_DALGA && n % 2 === 0 ? ekDagit(d, n, 0.14) : d;\n  }\n  function dalgaElle(n){\n")
rep("  function kontrolYaz(araMi){\n","  function kontrolYaz(araMi){\n    if (gunluk) return;\n")
rep("  function bolgeBitti(){\n","  function bolgeBitti(){\n    olcSon(true); if (gunluk) return gunlukSon(true);\n")
rep("  function bitir(){\n","  function bitir(){\n    olcSon(false); if (gunluk) return gunlukSon(false);\n")
rep("  function oyunaGir(k){\n","  function oyunaGir(k){\n    gunluk = null;\n")
rep('<div><button id="atolyeBtn" class="btn ikincil">Kale Atölyesi</button></div>','<div class="menu-alt"><button id="atolyeBtn" class="btn ikincil">Kale Atölyesi</button><button id="gunlukBtn" class="btn ikincil">Günün seferi</button></div>')
rep('  const k = kayitOku(), d = document.getElementById("devamSeferBtn");','  gunlukYaz(); const k = kayitOku(), d = document.getElementById("devamSeferBtn");')
rep("    nimetler.push(g.id);\n","    nimetler.push(g.id); olc(\"nimet\", g.id);\n")
# önizlemede ek
rep('(denizVar ? tx("d.deniz") : ""));','(denizVar ? tx("d.deniz") : "") + (d.ek && d.ek.adet ? " · " + d.ek.adet + " " + L(EKLER[d.ek.id].tr, EKLER[d.ek.id].en) : ""));\n    if (d.ek && d.ek.adet) ipucuBir("ek" + d.ek.id, EKLER[d.ek.id].tr + ": " + EKLER[d.ek.id].mtr, EKLER[d.ek.id].en + ": " + EKLER[d.ek.id].men);')
# uzmanlık
rep("(i === 1 ? 1 + 0.1 * nimet(\"mancinik\") : 1));","(i === 1 ? 1 + 0.1 * nimet(\"mancinik\") : 1)) * (uzm(k) && uzm(k).hasar || 1);")
rep("return k.menzil * (k.mendirek ? 1 + 0.2 * nimet(\"kaide\") : 1); }","return k.menzil * (k.mendirek ? 1 + 0.2 * nimet(\"kaide\") : 1) * (uzm(k) && uzm(k).menzil || 1); }")
rep("k.sayac = 1/(k.tip.atisHizi||1);","k.sayac = 1/(k.tip.atisHizi||1)/(uzm(k) && uzm(k).hiz || 1);")
rep("mermiler.push(balistikKur({kule:k,","mermiler.push(balistikKur(uzMermi({kule:k,")
rep("uz0:uz0, vx:0, vy:0}));","uz0:uz0, vx:0, vy:0}, k)));")
rep("s: k.seviye,\n","s: k.seviye, u: k.uz,\n")
rep("kuleler.push(kuleYap(o.t, kaide ? kaide.x : o.x, kaide ? kaide.y - KAIDE_KULE_Y : o.y, kaide, o.s, o.v, o.h));","kuleler.push(kuleYap(o.t, kaide ? kaide.x : o.x, kaide ? kaide.y - KAIDE_KULE_Y : o.y, kaide, o.s, o.v, o.h)); if (o.u === 0 || o.u === 1) kuleler[kuleler.length - 1].uz = o.u;")
rep("const imza = [k.seviye,","const imza = [k.uz, uzSecilebilir(k) && altin >= uzFiyati(k), k.seviye,")
rep('(k.mendirek ? " · " + tx("k.kaide") : "") + "</small>";','(k.mendirek ? " · " + tx("k.kaide") : "") + (uzm(k) ? " · " + uzAdi(uzm(k)) : "") + "</small>"; uzMenu(k);')
rep('"</dt><dd>" + kuleOzelligi(k.tip) + "</dd>";','"</dt><dd>" + kuleOzelligi(k.tip) + "</dd>" + tepkiSatiri(k);')
rep("  function kisaSayi(n){","""  function tepkiSatiri(k){            // kule kartında gelgit tepkisi
    if (!TK.tepki) return ""; const m = [null, L("Çamurdakine +%30", "+30% vs muddy"), L("Birikintisi ateşle yanar", "Puddles catch fire"), L("Islak korsana −%30", "−30% vs wet pirates"), null, L("Islağı ×1,5 sersemletir", "×1.5 stun if wet")][KULE_TIPLERI.indexOf(k.tip)];
    return m ? "<dt>" + L("Gelgit", "Tide") + "</dt><dd>" + m + "</dd>" : "";
  }
  function kisaSayi(n){""")
rep("    for (let i = 0, n = k.seviye - 3; i < n; i++){","    uzRozet(c, k, s);\n    for (let i = 0, n = k.seviye - 3; i < n; i++){")
# hasar ve tepkiler
rep("    if (h.olu) return;\n    if (kaynak)","    if (h.olu) return;\n    if (h.catlak > 0) hasar *= 1.25;\n    if (kaynak)")
rep("    if (yavaslat){\n      h.yavaslama =","    if (yavaslat && !(h.ek === \"pence\" && suSeviyesi < 0.5)){\n      h.yavaslama =")
rep('TK.akil && h.siper > 0 && m.tur === "ok" ? SIPER_OK : 1)','TK.akil && h.siper > 0 && m.tur === "ok" && !m.siperDel ? SIPER_OK : 1) * (m.reisBonus && h.tip.reis ? m.reisBonus : 1) * (m.tur === "gulle" ? gulleCarpani(h) : 1)')
rep("    vurusEfekti(m, d);\n    SES.cal(m.tur === \"gulle\" || m.tur === \"mizrak\"","    if (m.delici) delicVur(m, d); if (m.tur === \"zift\") ziftBirak(m.x, m.y, m);\n    vurusEfekti(m, d);\n    SES.cal(m.tur === \"gulle\" || m.tur === \"mizrak\"")
rep("hasarVer(h, m.hasar * (h.tip.deniz ? m.tekneBonus : 1), 0, false, m.kule);","hasarVer(h, m.hasar * (h.tip.deniz ? m.tekneBonus : 1) * gulleCarpani(h), m.yavaslat || 0, false, m.kule);")
rep("      } else if (en) hasarVer(en, m.hasar, m.yavaslat, false, m.kule);","      } else { ziftBirak(m.x, m.y, m); if (m.ziftAlan){ for (const h of dusmanlar.filter(d => Math.hypot(d.x - m.x, d.y - m.y) <= m.ziftAlan)) hasarVer(h, m.hasar, m.yavaslat, false, m.kule); } else if (en) hasarVer(en, m.hasar, m.yavaslat, false, m.kule); }")
rep("d.yanma = k.tip.yanma; d.yanmaDps = Math.max(d.yanmaDps || 0, hs); d.yanmaKule = k;","const ac = atesCarpani(d, k); d.yanma = k.tip.yanma * (uzm(k) && uzm(k).sonmez || 1); d.yanmaDps = Math.max(d.yanmaDps || 0, hs * ac); d.yanmaKule = k;")
rep("hasarVer(d, hs * (d.tip.deniz ? (k.tip.tekneBonus || 1) : 1), 0, true, k);","hasarVer(d, hs * ac * (d.tip.deniz ? (k.tip.tekneBonus || 1) : 1), 0, true, k);")
rep("          atisEfekti(k, nm, hedef);\n          k.jet = 0.3;","          atesZifti(k, mz, hs); atisEfekti(k, nm, hedef);\n          k.jet = 0.3;")
rep("sure = k.tip.sersem * (1 + 0.12 * (k.seviye - 1));","sure = k.tip.sersem * (1 + 0.12 * (k.seviye - 1)) * (uzm(k) && uzm(k).sersem || 1), cat = uzm(k) && uzm(k).catlak || 0;")
rep("d.sersem = Math.max(d.sersem || 0, d.tip.reis ? sure * 0.3 : sure);","d.sersem = Math.max(d.sersem || 0, (d.tip.reis ? sure * 0.3 : sure) * canCarpani(d)); if (cat) d.catlak = cat;")
rep("(TK.akil && d.hizKat || 1) * dt;","hizCarpani(d) * dt;")
rep("(TK.akil && h.hizKat || 1) * s))","hizCarpani(h) * s))")
rep("    akilGuncelle(dt);\n","    akilGuncelle(dt); tepkiGuncelle(dt); reisGuncelle(dt);\n")
rep("      if (k.batik){ if (!nimet(\"batik\"))","      if (k.zincir > 0) continue;\n      if (k.batik){ if (!nimet(\"batik\"))")
rep("    for (const d of vurulan) hasarVer(d, hasar, 0);\n","    for (const d of vurulan){ niyetBoz(d); hasarVer(d, hasar, 0); }\n")
# çizim
rep("    parcaciklariCiz(ctx, true);\n","    parcaciklariCiz(ctx, true); ziftlerCiz(ctx, t);\n")
rep("    siperCiz(c, d, x, y);\n","    siperCiz(c, d, x, y); ekCiz(c, d, x, y); durumCiz(c, d, x, y);\n")
rep("susacakCiz(ctx, t);\n","susacakCiz(ctx, t); niyetCiz(ctx, t);\n")
rep("  #kmKapat{position:absolute;","""  #kmUz{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px;}
  #kmUz p{grid-column:1/-1;margin:0;font-size:12px;font-weight:800;color:var(--altin);display:flex;align-items:center;gap:4px;} #kmUz .ikon{width:13px;height:13px;}
  #kmUz button{font:inherit;color:var(--kirec);text-align:left;padding:7px 8px;border-radius:10px;border:1.5px solid #4f8fce;background:rgba(47,111,179,.25);cursor:pointer;min-height:44px;}
  #kmUz button.uz1{border-color:#d86a6a;background:rgba(178,58,58,.25);} #kmUz button:disabled{opacity:.5;cursor:default;}
  #kmUz b{display:block;font-size:13px;line-height:1.2;} #kmUz span{font-size:11.5px;line-height:1.3;opacity:.9;}
  #kmBaslik{padding-right:24px;} #kmBaslik small{display:inline-block;} #kuleMenu.uz-acik #kmIstat{display:none;} @media (max-height:600px){#menuOverlay p[data-i18n^="oyun.ipucu"]{display:none;}} .menu-alt{display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px;}
  #kmKapat{position:absolute;""")
rep("  window.GELGIT_TEST = {\n","""  window.GELGIT_TEST = {
    tohum: function(t){ if (t !== undefined) tohumla(t); return simTohum; }, gunluk: function(g){ gunlukBasla(g); return gunluk; }, uzSec: function(i, u){ return uzSec(kuleler[i], u); }, olcum: function(){ return OLCUM; }, gunlukZor: function(z){ GUNLUK_ZOR = z; }, asama: function(){ return asama; },
    dalgaBak: function(){ const d = sonrakiDalga; return d && {n: d.n, sayim: d.sayim.slice(), ek: d.ek, butce: d.butce}; }, dusmanKoy: function(ad, m, ek){ const tip = DUSMAN_TIPLERI.find(t => t.ad === ad); dusmanEkle({tip: tip, rota: tip.deniz ? DENIZ_YOL : (suSeviyesi < 0.5 ? KARA_KISA : KARA_UZUN), guc: 1, mesafe: m, ek: ek}); return dusmanlar[dusmanlar.length - 1]; }, ziftler: function(){ return ziftler; },
    durumOzeti: function(){ return [simDurum, altin, can, skor, dalga, dusmanlar.map(d => d.mesafe.toFixed(3) + ":" + d.can.toFixed(2)).join()].join("|"); },
""")
rep("isik(c, d.x, d.y, 80, 0.32 + (d.fenerParla > 0 ? 0.15 : 0)); }","isik(c, d.x, d.y, 80, 0.32 + (d.fenerParla > 0 ? 0.15 : 0)); }\n        else isik(c, d.x, d.y - 12, d.tip.reis ? 56 : 34, d.tip.agir ? 0.5 : 0.36);      // gece okunurluğu: yürüyen korsan da görünür")
rep('"1.17-p3 · 01.01.2027"','"1.17-p4 · 01.01.2027"')
# --- denge (tam sefer botlarıyla ayarlandı) ---
rep("SEVIYE_TELAFI = 0.22, GUNLUK_ZOR = 1.12;","SEVIYE_TELAFI = 0.22, GUNLUK_ZOR = 1.12;\n  // Tam sefer dengesi: GEC 3. bölgeden sonra bölge başına can çarpanı · ZIRH kalkanlıya ok hasarı · KALEOK sur oku çarpanı (kaleBolge sonrası büyümez) · KALABALIK bölge başına ek korsan · DEVIR sonraki bölgeye geçen altın payı\n  const DNG = {gec: 1.2, zirh: 0.7, kalabalik: 0.05, devir: 0.25, devirUst: 500, kaleOk: 0.5, kaleBolge: 3};")
rep("Math.pow(1.6, -fark * SEVIYE_TELAFI);","Math.pow(1.6, -fark * SEVIYE_TELAFI) * Math.pow(DNG.gec, Math.max(0, b - 3));")
rep("KG.okHasar[kaleSeviye] * gucCarpani(Math.max(1, dalga)), renk","KG.okHasar[kaleSeviye] * DNG.kaleOk * gucCarpani(Math.max(1, dalga)) * Math.min(1, zorluk(Math.min(bolge, DNG.kaleBolge)) / zorluk(bolge)), renk")   # kale oku düşman canıyla sınırsız büyümez
rep("Math.min(600, Math.floor(altin * 0.35 + yatirim * 0.2));","Math.min(DNG.devirUst, Math.floor(altin * DNG.devir + yatirim * 0.2));")
rep("(n < 2 ? 1 : 1.2));","(n < 2 ? 1 : 1.2) * (1 + DNG.kalabalik * Math.min(6, bolge - 1)));")
rep('&& !m.siperDel ? SIPER_OK : 1)','&& !m.siperDel ? SIPER_OK : 1) * (m.tur === "ok" && h.tip.agir && !m.siperDel ? DNG.zirh : 1)')
rep("ayarla: function(a){","ayarla: function(a){ for (const k in DNG) if (a[k] !== undefined) DNG[k] = a[k];")
rep('const m = [null, L("Çamurdakine','const m = [k.uz === 1 ? null : L("Kalkanlıya −%" + Math.round((1 - DNG.zirh) * 100), "−" + Math.round((1 - DNG.zirh) * 100) + "% vs shields"), L("Çamurdakine')
rep('return m ? "<dt>" + L("Gelgit", "Tide")','return m ? "<dt>" + (k.tip === KULE_TIPLERI[0] ? L("Zırh", "Armor") : L("Gelgit", "Tide"))')
open(sys.argv[2],'w',encoding='utf-8').write(s); print("yazıldı",len(s))
