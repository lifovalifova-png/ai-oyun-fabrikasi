  /* ============================================================
     STRATEJİ (prototip 1.17-p3): kule uzmanlığı · durum tepkileri · korsan ekleri ·
     reis niyeti · dalga bütçesi + günlük sefer · cihazda kalan ölçüm
     ============================================================ */
  /* ---------- Kule uzmanlığı: 3. seviyeden sonra iki yoldan biri (geri alınmaz) ---------- */
  const UZ = [
    [{tr: "Seri Okçu", en: "Rapid Archers", mtr: "%40 hızlı atar", men: "Fires 40% faster", hiz: 1.4},
     {tr: "Zırh Delen", en: "Armor Piercers", mtr: "Kalkanlıya ×2, siperi deler", men: "×2 vs shields, ignores cover", hasar: 1.25, agir: 2, siper: true}],
    [{tr: "Dev Gülle", en: "Giant Shot", mtr: "Alan +%45, hasar +%15", men: "Area +45%, damage +15%", alan: 1.45, hasar: 1.15},
     {tr: "Zincirli Gülle", en: "Chain Shot", mtr: "Kayığa ×1,3, vurduğu yavaşlar", men: "×1.3 vs boats, slows targets", tekne: 1.3, yavas: 0.7}],
    [{tr: "Yapışkan Zift", en: "Sticky Tar", mtr: "Alana yapışır, %65 yavaşlatır", men: "Hits an area, slows 65%", yavas: 0.35, ziftAlan: 38},
     {tr: "Kızgın Zift", en: "Burning Tar", mtr: "Birikintisi kendiliğinden yanar", men: "Its puddles burn on their own", yanar: true, hasar: 1.3}],
    [{tr: "Sönmez Ateş", en: "Undying Fire", mtr: "2 kat uzun yakar, ıslağı da", men: "Burns twice as long, even wet", sonmez: 2},
     {tr: "Körük", en: "Bellows", mtr: "Menzil +%30, hasar +%20", men: "Range +30%, damage +20%", menzil: 1.3, hasar: 1.2}],
    [{tr: "Delici Mızrak", en: "Skewer", mtr: "Arkadaki 2 korsanı da deler", men: "Pierces 2 more pirates behind", delici: 2},
     {tr: "Reis Avcısı", en: "Captain Hunter", mtr: "Reislere ×1,8", men: "×1.8 vs captains", reis: 1.8, hasar: 1.1}],
    [{tr: "Derin Çan", en: "Deep Bell", mtr: "%60 uzun sersemletir", men: "Stuns 60% longer", sersem: 1.6},
     {tr: "Çatlatan Çan", en: "Cracking Bell", mtr: "Duyan 4 sn %25 fazla hasar alır", men: "Hearers take 25% more for 4s", catlak: 4}]
  ];
  function uzm(k){ return TK.uzman && k && k.uz !== undefined && k.uz !== null && k.tip && !k.kale ? UZ[KULE_TIPLERI.indexOf(k.tip)][k.uz] : null; }
  function uzAdi(o){ return L(o.tr, o.en); }
  function uzFiyati(k){ return Math.round(k.tip.fiyat * 2 * Math.pow(0.85, nimet("yukselt"))); }
  function uzSecilebilir(k){ return TK.uzman && !k.kale && k.seviye >= 3 && (k.uz === undefined || k.uz === null); }
  function uzSec(k, i){
    const f = uzFiyati(k); if (!uzSecilebilir(k) || k.batik || altin < f || !UZ[KULE_TIPLERI.indexOf(k.tip)][i]) return false;
    altin -= f; k.yatirim += f; k.uz = i; kartImza = ""; yukseltmeEfekti(k); yaziEkle(k.x, k.y - 52, uzAdi(uzm(k)), SR.altin); SES.cal("yukselt"); olc("uz", KULE_TIPLERI.indexOf(k.tip) + "-" + i); hudGuncelle(); return true;
  }
  function uzMenu(k){
    let m = document.getElementById("kmUz");
    if (!m){ m = document.createElement("div"); m.id = "kmUz"; KM.kmHedef.before(m); }
    const ac = uzSecilebilir(k); m.style.display = ac ? "" : "none"; KM.kuleMenu.classList.toggle("uz-acik", ac); if (!ac) return;
    const f = uzFiyati(k), para = '<svg class="ikon"><use href="#i-altin"/></svg>'; m.innerHTML = "<p>" + L("Uzmanlık seç", "Choose a specialty") + " · " + para + f + "</p>";
    UZ[KULE_TIPLERI.indexOf(k.tip)].forEach((o, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "uz" + i; b.disabled = altin < f || k.batik; b.innerHTML = "<b>" + uzAdi(o) + "</b><span>" + L(o.mtr, o.men) + "</span>";
      b.addEventListener("click", e => { e.stopPropagation(); if (uzSec(k, i)) kuleMenusuAc(); }); m.appendChild(b); });
  }
  function uzRozet(c, k, s){
    const o = uzm(k); if (!o) return; const x = 17, y = 8;
    c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y - 6); c.lineTo(x + 6, y + 1); c.quadraticCurveTo(x + 5, y + 6, x, y + 8.5); c.quadraticCurveTo(x - 5, y + 6, x - 6, y + 1); c.closePath(); SANAT.boya(c, k.uz ? "#b23a3a" : "#2f6fb3", 1.5);
    c.strokeStyle = "#ffe9a8"; c.lineWidth = 1.7; c.lineCap = "round"; c.beginPath(); if (k.uz){ c.moveTo(x, y - 3.5); c.lineTo(x, y + 4); c.moveTo(x - 3, y); c.lineTo(x + 3, y); } else { c.moveTo(x - 3, y + 1.5); c.lineTo(x, y - 2.5); c.lineTo(x + 3, y + 1.5); } c.stroke();
  }
  function uzMermi(m, k){
    const o = uzm(k); if (!o) return m;
    if (o.alan) m.alan *= o.alan; if (o.tekne) m.tekneBonus *= o.tekne; if (o.yavas) m.yavaslat = o.yavas; if (o.agir) m.agirBonus *= o.agir;
    m.siperDel = o.siper; m.ziftAlan = o.ziftAlan; m.yanar = o.yanar; m.delici = o.delici; m.reisBonus = o.reis; return m;
  }
  function delicVur(m, d){                                // Delici Mızrak: aynı doğrultuda arkadakiler
    let n = m.delici; for (const h of dusmanlar.slice()){ if (h === d || h.olu || n <= 0) continue; const dx = h.x - d.x, dy = h.y - d.y, u = dx * m.vx + dy * m.vy, y = Math.abs(dx * m.vy - dy * m.vx); if (u > -30 && u < 95 && y < 24){ n--; hasarVer(h, m.hasar * 0.6 * (h.tip.agir ? m.agirBonus : 1), 0, false, m.kule); } }
  }

  /* ---------- Durum tepkileri: gelgit düşmana durum verir, kuleler durumla tepkiye girer ---------- */
  let ziftler = [], tepkiIpucu = {};
  function ipucuBir(id, tr, en){ if (tepkiIpucu[id] || (ogr && dalga < 3)) return; tepkiIpucu[id] = true; uyariGoster(L(tr, en), 3400); }
  function islakMi(d){ return TK.tepki && d.islak > 0; }
  function camurdaMi(d){ return TK.tepki && !d.tip.deniz && d.rota === KARA_KISA && d.x > CAMUR_A.x + 6 && d.x < CAMUR_B.x - 6 && Math.abs(d.y - CAMUR_A.y) < 26; }
  function ziftBirak(x, y, m){
    if (!TK.tepki) return; const e = ziftler.find(z => Math.hypot(z.x - x, z.y - y) < 20);
    const z = e || {x: x, y: y, r: 0, yan: 0, dps: 0, faz: x * 0.7}; z.omur = 5.5; z.r = Math.max(z.r, m.ziftAlan ? 34 : 25); z.kule = m.kule; if (!e){ ziftler.push(z); if (ziftler.length > 18) ziftler.shift(); }
    if (m.yanar) ziftTutustur(z, m.hasar * 1.1, m.kule);
  }
  function ziftTutustur(z, dps, kule){ if (z.yan <= 0){ z.yan = 2.6; z.omur = 2.6; parcacikEkle("parlama", z.x, z.y, 0, 0, 0.3, z.r, "#ffb45a"); ipucuBir("alev", "Zift alev aldı! Ateş ziftin üstünden yayılır", "The tar caught fire! Flames spread across tar"); } z.dps = Math.max(z.dps, dps); z.kule = kule || z.kule; }
  function tepkiGuncelle(dt){
    if (!TK.tepki){ ziftler.length = 0; return; }
    for (const d of dusmanlar){
      if (d.catlak > 0) d.catlak -= dt;
      const suda = d.ek !== "tuzlu" && (d.tip.deniz || sularAltindaMi(d.x, d.y + 4)); if (suda) d.islak = 2.5; else if (d.islak > 0) d.islak -= dt;
    }
    for (let i = ziftler.length - 1; i >= 0; i--){
      const z = ziftler[i]; z.omur -= dt; if (z.omur <= 0){ ziftler.splice(i, 1); continue; }
      if (z.yan > 0) z.yan -= dt;
      for (const d of dusmanlar){ if (Math.hypot(d.x - z.x, (d.y - z.y) * 1.4) > z.r + 5) continue;
        if (z.yan > 0){ d.yanma = Math.max(d.yanma || 0, 1.1); d.yanmaDps = Math.max(d.yanmaDps || 0, z.dps); d.yanmaKule = z.kule; } else if (d.yanma > 0) ziftTutustur(z, d.yanmaDps, d.yanmaKule); }   // yanan korsan geçtiği zifti tutuşturur
    }
  }
  function atesCarpani(d, k){ return islakMi(d) && !d.tip.deniz && !(uzm(k) && uzm(k).sonmez) ? 0.7 : 1; }   // kayık ahşaptır: ıslaklık onu korumaz
  function atesZifti(k, mz, hs){ if (TK.tepki) for (const z of ziftler) if (Math.hypot(z.x - k.x, z.y - k.y) <= mz + 10) ziftTutustur(z, hs * 1.4, k); }
  function canCarpani(d){ if (!islakMi(d)) return 1; ipucuBir("can", "Islak korsan çanı daha derin duyar: ×1,5 sersemler", "Wet pirates feel the bell deeper: ×1.5 stun"); return 1.5; }
  function gulleCarpani(d){ if (!camurdaMi(d)) return 1; ipucuBir("camur", "Çamura saplanan korsanı mancınık ezer: +%30", "Catapults crush pirates stuck in mud: +30%"); return 1.3; }
  function hizCarpani(d){
    let h = TK.akil && d.hizKat !== undefined ? d.hizKat : 1;
    if (TK.tepki && d.ek !== "pence" && camurdaMi(d)) h *= 0.9;
    if (d.ek === "dalga" && suSeviyesi >= 0.5 && islakMi(d)) h *= 1.35; return h;
  }
  function ziftlerCiz(c, t){
    for (const z of ziftler){
      const a = Math.min(1, z.omur * 1.4), su = sularAltindaMi(z.x, z.y);
      c.globalAlpha = 0.62 * a; c.fillStyle = "#17110e"; c.beginPath(); for (let i = 0; i <= 18; i++){ const q = i / 18 * TAM, r = z.r * (0.82 + 0.2 * Math.sin(q * 3 + z.faz) + 0.08 * Math.sin(q * 5 + (su ? t * 1.6 : 0))); c.lineTo(z.x + Math.cos(q) * r, z.y + 6 + Math.sin(q) * r * 0.46 + (su ? Math.sin(t * 2 + z.faz) : 0)); } c.fill();
      if (su){ c.globalAlpha = 0.35 * a; c.strokeStyle = "#d7f3ee"; c.lineWidth = 1.2; c.stroke(); }
      if (z.yan > 0){ c.globalCompositeOperation = "lighter"; for (let i = 0; i < 7; i++){ const q = i * 2.4 + z.faz, r = z.r * (0.15 + 0.11 * i), x = z.x + Math.cos(q) * r, y = z.y + 6 + Math.sin(q) * r * 0.45, h = (11 + 6 * Math.sin(t * 13 + i * 2)) * Math.min(1, z.yan * 2);
          c.globalAlpha = 0.75; c.fillStyle = i % 2 ? "#ff8a2c" : "#ffc04a"; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 3, y - h * 0.6, x + Math.sin(t * 9 + i) * 2, y - h); c.quadraticCurveTo(x + 4, y - h * 0.5, x + 5, y); c.closePath(); c.fill(); } c.globalCompositeOperation = "source-over"; }
    }
    c.globalAlpha = 1;
  }

  /* ---------- Korsan ekleri: tepki planını bozan, gelgite bağlı değiştiriciler ---------- */
  const EKLER = {
    dalga: {tr: "Dalgaaşan", en: "Wave Runner", mtr: "suda %35 hızlanır", men: "35% faster in water", renk: "#6fd1ff"},
    pence: {tr: "Çamurpençe", en: "Mud Claw", mtr: "alçak suda yavaşlatılamaz", men: "can't be slowed at low tide", renk: "#c08a4a"},
    tuzlu: {tr: "Tuzlu", en: "Salted", mtr: "ıslanmaz, çan onu uzun tutmaz", men: "never gets wet, bell won't hold it longer", renk: "#f1f4f6"}
  };
  const EK_SIMGE = {dalga: c => { c.moveTo(-4, 1); c.quadraticCurveTo(-2, -4, 0, 1); c.quadraticCurveTo(2, 5, 4, 0); }, pence: c => { for (const x of [-3, 0, 3]){ c.moveTo(x + 1, -4); c.lineTo(x - 1, 4); } }, tuzlu: c => { c.moveTo(0, -4); c.lineTo(3.6, 0); c.lineTo(0, 4); c.lineTo(-3.6, 0); c.closePath(); }};
  function ekDagit(d, n, oran){
    const uygun = d.kara.filter(x => !x.tip.reis && !x.tip.fener), adet = Math.max(1, Math.round(uygun.length * oran)); if (!uygun.length) return d;
    const id = GELGIT_SEVIYE[asamaIndeksi(n)] < 0.5 ? "pence" : (srnd() < 0.6 ? "dalga" : "tuzlu"); d.ek = {id: id, adet: 0};
    for (let i = 0; i < adet; i++){ const o = uygun[Math.min(uygun.length - 1, Math.floor((i + srnd()) * uygun.length / adet))]; if (!o.ek){ o.ek = id; d.ek.adet++; } } return d;
  }
  function ekCiz(c, d, x, y){
    if (!d.ek) return; const e = EKLER[d.ek]; c.save(); c.globalAlpha = 0.8; c.strokeStyle = e.renk; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 12, d.yaricap * 1.25, d.yaricap * 0.45, 0, 0, TAM); c.stroke(); c.globalAlpha = 1;
    c.translate(x + 12, y - 30); c.beginPath(); c.arc(0, 0, 6.8, 0, TAM); SANAT.boya(c, "#123044", 1.2); c.strokeStyle = e.renk; c.lineWidth = 1.8; c.lineCap = "round"; c.beginPath(); EK_SIMGE[d.ek](c); c.stroke(); c.restore();
  }
  function durumCiz(c, d, x, y){                          // sudan yeni çıkmış korsanda damla; ıslaklık sürüyor demektir
    if (!islakMi(d) || d.tip.deniz || sularAltindaMi(x, y + 4)) return; c.save(); c.globalAlpha = Math.min(1, d.islak); c.translate(x - 11, y - 27); c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(4.5, 1, 0, 4.2); c.quadraticCurveTo(-4.5, 1, 0, -5); c.closePath(); SANAT.boya(c, "#59c3ee", 1); c.restore();
  }

  /* ---------- Reis niyeti: hamlesini 3 saniye önceden gösterir; sersemlet ya da topla vur, bozulur ---------- */
  function niyetBoz(d){ if (!d.niyet) return; d.niyet = null; d.niyetSayac = 11; altin += 15; yaziEkle(d.x, d.y - 52, L("Bozuldu! +15", "Broken! +15"), "#8fe08a"); parcacikEkle("halka", d.x, d.y, 0, 0, 0.5, 40, "#8fe08a"); SES.cal("kusursuz"); hudGuncelle(); }
  function reisGuncelle(dt){
    for (const k of kuleler) if (k.zincir > 0) k.zincir -= dt;
    if (!TK.reis) return;
    for (const d of dusmanlar.slice()){
      if (!d.tip.reis || d.olu) continue;
      if (d.niyetSayac === undefined){ d.niyetSayac = 5; d.cikarma = 0; }
      if (d.niyet){
        if (d.sersem > 0){ niyetBoz(d); continue; } const n = d.niyet; n.kalan -= dt; if (n.kalan > 0) continue; d.niyet = null; d.niyetSayac = 11;
        if (n.tur === "zincir"){ if (kuleler.indexOf(n.k) >= 0){ n.k.zincir = 5; patlamaEkle(n.k.x, n.k.y - 14, "#8d8f96", 8); yaziEkle(n.k.x, n.k.y - 50, L("Zincirlendi", "Chained"), "#ffb0a4"); SES.cal("gulleVur"); } }
        else { d.cikarma++; for (let i = 0; i < 3; i++) dusmanEkle({tip: KARA_TIPLERI[0], rota: n.rota, guc: gucCarpani(dalga), mesafe: n.m - i * 16}); parcacikEkle("halka", n.x, n.y, 0, 0, 0.6, 40, "#ff8a78"); SES.cal("boru"); }
        continue;
      }
      d.niyetSayac -= dt; if (d.niyetSayac > 0 || d.sersem > 0) continue;
      if (!d.tip.deniz){
        let en = null, p = 0; for (const k of kuleler){ if (k.batik || k.zincir > 0 || Math.hypot(k.x - d.x, k.y - d.y) > 200) continue; if (k.yatirim > p){ p = k.yatirim; en = k; } }
        if (!en){ d.niyetSayac = 1; continue; } d.niyet = {tur: "zincir", k: en, kalan: 3, x: en.x, y: en.y};
      } else {
        if (d.cikarma >= 2 || d.mesafe < d.rota.toplam * 0.2){ d.niyetSayac = 1; continue; }
        const rota = suSeviyesi < 0.5 ? KARA_KISA : KARA_UZUN, m = rota.toplam * 0.5, n = rotaNoktasi(rota, m); d.niyet = {tur: "cikarma", rota: rota, m: m, kalan: 3, x: n.x, y: n.y};
      }
      SES.cal("sizinti"); ipucuBir("reis" + (d.tip.deniz ? 2 : 1), d.tip.deniz ? "Kadırga çıkarma yapacak! Kale Topu ya da çanla boz" : "Reis kuleni zincirleyecek! Sersemlet ya da topla vur", d.tip.deniz ? "The galley will land raiders! Break it with the Cannon or a bell" : "The Captain will chain your tower! Stun him or hit him with the Cannon");
    }
  }
  function niyetCiz(c, t){
    for (const k of kuleler) if (k.zincir > 0){ c.save(); c.strokeStyle = "#2a2f36"; c.lineWidth = 5; c.beginPath(); c.ellipse(k.x, k.y - 4, 22, 9, 0.2, 0, TAM); c.moveTo(k.x + 21, k.y + 6); c.ellipse(k.x, k.y + 6, 21, 8, -0.2, 0, TAM); c.stroke(); c.strokeStyle = "#a9b1bb"; c.lineWidth = 2.6; c.setLineDash([5, 3]); c.stroke(); c.restore(); }
    for (const d of dusmanlar){
      const n = d.niyet; if (!n) continue; const p = 1 - n.kalan / 3, nb = 0.6 + 0.4 * Math.sin(t * (8 + p * 14)), X = n.k ? n.k.x : n.x, Y = n.k ? n.k.y : n.y;
      c.save(); c.globalAlpha = 0.35 + 0.35 * nb; c.fillStyle = "rgba(226,60,48,.45)"; c.beginPath(); c.ellipse(X, Y + 8, 34, 15, 0, 0, TAM); c.fill(); c.globalAlpha = 0.95; c.strokeStyle = "#ff5a48"; c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.ellipse(X, Y + 8, 34 + (1 - p) * 34, 15 + (1 - p) * 15, 0, 0, TAM); c.stroke(); c.setLineDash([9, 7]); c.lineDashOffset = -t * 40; c.lineWidth = 2.4; c.beginPath(); c.moveTo(d.x, d.y - 16); c.quadraticCurveTo((d.x + X) / 2, Math.min(d.y, Y) - 60, X, Y); c.stroke(); c.setLineDash([]);
      c.translate(X, Y - 66); c.beginPath(); c.arc(0, 0, 13, 0, TAM); SANAT.boya(c, "#a3262b", 2); c.fillStyle = "#fff"; c.font = "800 15px Inter,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(Math.max(1, Math.ceil(n.kalan))), 0, 1); c.restore();
    }
  }

  /* ---------- Dalga bütçesi: her korsanın bir bedeli var; bedeller su seviyesine göre değişir ---------- */
  function butceDalga(n){
    const sv0 = GELGIT_SEVIYE[asamaIndeksi(n)], kestirme = sv0 < 0.5, rota = kestirme ? KARA_KISA : KARA_UZUN, guc = gucCarpani(n), e = etkinDalga(n);
    let kasa = (5 + 1.6 * e) * 1.2 * (1 + 0.45 * Math.min(1, e / 7)); const tavan = kasa, kart = [
      {tip: KARA_TIPLERI[0], bedel: kestirme ? 0.85 : 1, pay: 5, az: 3, cok: 5, ara: 0.45},                         // çamur kestirmesi açıkken koşucu ucuz
      {tip: KARA_TIPLERI[1], bedel: 2.4, pay: n < 3 ? 0 : 3, az: 2, cok: 3, ara: 0.95},
      {tip: DENIZ_TIPLERI[0], bedel: sv0 >= 1 ? 1.3 : 1.8, pay: sv0 < 0.5 ? 0 : 3 * sv0, az: 2, cok: 3, ara: 1, deniz: true},   // yüksek suda kayık ucuz
      {tip: FENERCI, bedel: 2.5, pay: n < 3 ? 0 : 1, az: 1, cok: 1, ara: 0.5, tavan: 0.15}];
    const d = {n: n, karakter: n >= TOPLAM_DALGA ? "reis" : "karma", kestirme: kestirme, karaRota: rota, sayim: DUSMAN_TIPLERI.map(() => 0), kara: [], deniz: [], butce: Math.round(tavan)}; if (n >= TOPLAM_DALGA) kasa *= 0.7;
    const harcanan = new Map();
    for (let g = 0; g < 40; g++){
      const uygun = kart.filter(k => k.pay > 0 && k.bedel <= kasa && (!k.tavan || (harcanan.get(k) || 0) + k.bedel <= tavan * k.tavan)); if (!uygun.length) break;
      let z = srnd() * uygun.reduce((a, k) => a + k.pay, 0), k = uygun[0]; for (const u of uygun){ z -= u.pay; if (z <= 0){ k = u; break; } }
      const adet = Math.max(1, Math.min(k.az + Math.floor(srnd() * (k.cok - k.az + 1)), Math.floor(kasa / k.bedel))), q = k.deniz ? d.deniz : d.kara;
      for (let i = 0; i < adet; i++) q.push({tip: k.tip, rota: k.deniz ? DENIZ_YOL : rota, guc: guc, bekle: i ? k.ara : (q.length ? (k.deniz ? 2.4 : 1.5) : (k.deniz ? 2.2 : 0.6))});
      kasa -= adet * k.bedel; harcanan.set(k, (harcanan.get(k) || 0) + adet * k.bedel); d.sayim[DUSMAN_TIPLERI.indexOf(k.tip)] += adet;
    }
    if (n >= TOPLAM_DALGA){ const r = DUSMAN_TIPLERI.find(t => t.reis && !!t.deniz === (sv0 >= 1)); (r.deniz ? d.deniz : d.kara).push({tip: r, rota: r.deniz ? DENIZ_YOL : rota, guc: guc, bekle: 3}); d.sayim[DUSMAN_TIPLERI.indexOf(r)] = 1; }
    else if (n >= 3 && d.kara.length) ekDagit(d, n, 0.18);
    return d;
  }

  /* ---------- Günlük sefer: tarih tohumu; harita, gelgit, dalga ve ganimet herkeste aynı. Atölye sayılmaz ---------- */
  function gunAdi(){ return new Date().toISOString().slice(0, 10); }            // UTC günü
  function gunOzet(s){ let h = 2166136261; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return h >>> 0; }
  function gunKayit(){ try { return JSON.parse(localStorage.getItem("gelgitKalesi.gunluk") || "null"); } catch(e){ return null; } }
  function gunlukBasla(gun){
    const g = gun || gunAdi(), k = gunKayit(), t = gunOzet("gelgit" + g), hepsi = HARITALAR.concat(HARITALAR_2);
    gunluk = {gun: g, tohum: t, harita: hepsi[t % hepsi.length], kayma: (t >>> 8) % 4, deneme: !!(k && k.gun === g)};
    SES.hazirla(); denemeSan = 0; const kz = KAL.zorluk; KAL.zorluk = "normal"; const sakla = kontrol; seferKur(null, false); kontrol = sakla; KAL.zorluk = kz;
    bolgeKur(4, false); ogrBaslat(false); asama = "oyunda";
    for (const id of ["menuOverlay", "sonOverlay", "duraklatOverlay", "ganimetOverlay", "atolyeOverlay"]) document.getElementById(id).classList.add("gizli");
    kuleMenusuKapat(); if (!gunluk.deneme) try { depoYaz("gelgitKalesi.gunluk", JSON.stringify({gun: g, skor: 0, dalga: 0, basladi: true})); } catch(e){}
    uyariGoster(L("Günün seferi", "Daily voyage") + " · " + g.split("-").reverse().join("."), 2600);
  }
  function menuyeDon(){ gunluk = null; sifirla(); asama = "menu"; for (const id of ["sonOverlay", "duraklatOverlay", "ganimetOverlay"]) document.getElementById(id).classList.add("gizli"); document.getElementById("menuOverlay").classList.remove("gizli"); menuEnIyiYaz(); gunlukYaz(); }
  function gunlukSon(kazandi){
    asama = "kaybetti"; const bitti = kazandi ? TOPLAM_DALGA : Math.max(0, dalga - 1), once = gunKayit(); if (kazandi) skor += 1000 + 50 * can;
    if (!gunluk.deneme) try { depoYaz("gelgitKalesi.gunluk", JSON.stringify({gun: gunluk.gun, skor: skor, dalga: bitti})); } catch(e){}
    const gn = gunluk.gun.split("-").reverse().join("."), metin = L("Ebb & Siege günün seferi ", "Ebb & Siege daily ") + gn + ": " + skor + L(" skor, ", " points, ") + bitti + "/10" + L(" dalga", " waves") + " · https://ebb-and-siege.itch.io/ebb-and-siege";
    document.getElementById("yildizlar").innerHTML = ""; document.getElementById("sonBaslik").textContent = kazandi ? L("Günün seferi tamam!", "Daily voyage complete!") : L("Günün seferi bitti", "Daily voyage over");
    document.getElementById("sonMetin").textContent = gunluk.deneme ? L("Bu bir tekrardı; günün skoru ilk denemendir.", "This was a replay; your first try is the day's score.") : L("Bugünkü skorun kaydedildi. Yarın yeni bir gelgit var.", "Your score for today is saved. A new tide comes tomorrow.");
    const st = [[L("Skor", "Score"), skor], [L("Dalga", "Waves"), bitti + "/10"], [L("Kalan can", "Lives left"), can]]; if (gunluk.deneme && once) st.push([L("Günün skoru", "Today's score"), once.skor]);
    document.getElementById("sonOzet").innerHTML = st.map(s => "<dt>" + s[0] + "</dt><dd>" + s[1] + "</dd>").join("");
    const p = document.getElementById("sonSan"); p.innerHTML = ""; const b = document.createElement("button"); b.className = "btn ikincil"; b.textContent = L("Sonucu kopyala", "Copy result"); p.appendChild(b);
    b.addEventListener("click", () => { const elle = () => { const i = document.createElement("input"); i.value = metin; i.readOnly = true; i.style.cssText = "width:100%;box-sizing:border-box;padding:8px;font:inherit"; p.appendChild(i); i.select(); }; try { navigator.clipboard.writeText(metin).then(() => { b.textContent = L("Kopyalandı", "Copied"); }, elle); } catch(e){ elle(); } });
    document.getElementById("yenidenBtn").textContent = L("Tekrar oyna (skor sayılmaz)", "Play again (not scored)"); document.getElementById("yeniSeferBtn").textContent = L("Ana menü", "Main menu");
    document.getElementById("sonAtolyeBtn").style.display = "none"; document.getElementById("sonOverlay").classList.remove("gizli"); document.getElementById("dalgaBilgi").classList.add("gizli"); kuleMenusuKapat(); SES.cal(kazandi ? "zafer" : "yenilgi");
  }
  function gunlukYaz(){
    const b = document.getElementById("gunlukBtn"); if (!b) return; const k = gunKayit();
    b.textContent = L("Günün seferi", "Daily voyage") + (k && k.gun === gunAdi() ? " · " + (k.skor || 0) : ""); b.title = L("Bugün herkes aynı harita, gelgit ve dalgalarla oynar", "Everyone plays the same map, tide and waves today");
    document.getElementById("sonAtolyeBtn").style.display = ""; document.getElementById("yeniSeferBtn").textContent = tx("menu.yeni");
  }
  (function(){
    document.getElementById("gunlukBtn").addEventListener("click", () => gunlukBasla());
    const ara = (id, is) => document.getElementById(id).addEventListener("click", e => { if (!gunluk) return; e.stopImmediatePropagation(); is(); }, true);
    ara("yenidenBtn", () => gunlukBasla(gunluk.gun)); ara("yeniSeferBtn", menuyeDon); ara("basaDonBtn", menuyeDon);
  })();

  /* ---------- Ölçüm: seçimler ve sonuçlar yalnız bu cihazda tutulur, hiçbir yere gönderilmez ---------- */
  let OLCUM = {}; try { OLCUM = JSON.parse(localStorage.getItem("gelgitKalesi.olcum") || "{}") || {}; } catch(e){}
  function olc(tur, ad){ const o = OLCUM[tur] || (OLCUM[tur] = {}); o[ad] = (o[ad] || 0) + 1; }
  function olcSon(kazandi){
    const g = gunluk ? "g" : "b" + bolge; olc(kazandi ? "bitti" : "kayip", kazandi ? g : g + "-" + dalga); for (const id of new Set(nimetler)) olc(kazandi ? "nimetIyi" : "nimetKotu", id);
    for (const k of kuleler){ const a = KULE_TIPLERI.indexOf(k.tip) + (k.uz >= 0 ? "-" + k.uz : ""), o = OLCUM.hasar || (OLCUM.hasar = {}); o[a] = Math.round((o[a] || 0) + (k.toplamHasar || 0)); olc("kule", a); }
    try { depoYaz("gelgitKalesi.olcum", JSON.stringify(OLCUM)); } catch(e){}
  }

