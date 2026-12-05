  /* ---------- KALE GÜÇLENDİRME (prototip) ----------
     Kaleye dokun → Kale menüsü. Üç seviye, pahalı: 1000 / 1800 / 3000 altın.
     Her seviye: +5 can (can sınırı da artar), Kale Topu %35 sert, %10 geniş, %10 çabuk dolar,
     kale surlarından ok yağar (1 / 2 / 3 ok). Kale binası 2B ve 3B'de seviyeyle değişir.
     Seviye sefer boyunca korunur ve kontrol noktasına yazılır. */
  const KG = {fiyat: [1000, 1800, 3000], can: 5, topHasar: 0.35, topAlan: 0.1, topBekleme: 0.1,
              okSayi: [0, 1, 2, 3], okAralik: [0, 0.8, 0.65, 0.55], okMenzil: [0, 500, 560, 620], okHasar: [0, 45, 60, 80]};   // okular yolun son üçte birini ve iskeleyi kapsar
  const KALE_MERKEZ = {x: 1160, y: 232};
  const KALE_KUTU = {x0: 1020, x1: 1226, y0: 150, y1: 330};
  let kaleOkSayac = 0, kaleParlama = 0, kaleIpucu = false;
  const KALE_KULE = {kale: true, x: KALE_MERKEZ.x, y: KALE_MERKEZ.y, toplamHasar: 0, olen: 0, seviye: 1, tip: {ad: "Kale", mermi: "ok"}};
  const L = (tr, en) => (DIL === "en" ? en : tr);
  function kaleTiklandiMi(p){ return p.x > KALE_KUTU.x0 && p.x < KALE_KUTU.x1 && p.y > KALE_KUTU.y0 && p.y < KALE_KUTU.y1; }
  function kaleMenuTazele(){
    const m = document.getElementById("kaleMenu"); if (!m || m.classList.contains("gizli")) return;
    const s = kaleSeviye, max = s >= 3, f = max ? 0 : KG.fiyat[s];
    const etki = (n) => n === 0 ? L("Kale ok atmıyor", "Castle does not shoot")
      : L(KG.okSayi[n] + " ok · menzil " + KG.okMenzil[n] + " · Top +" + Math.round(KG.topHasar * n * 100) + "%",
          KG.okSayi[n] + " arrows · range " + KG.okMenzil[n] + " · Cannon +" + Math.round(KG.topHasar * n * 100) + "%");
    document.getElementById("kgBaslik").textContent = L("Kale · Seviye ", "Castle · Level ") + s + "/3" + (matchMedia("(pointer:coarse)").matches ? "" : " · K");
    document.getElementById("kgSimdi").textContent = etki(s);
    document.getElementById("kgSonra").textContent = max ? L("En üst seviye", "Max level") : "→ " + etki(s + 1) + L(" · +5 can", " · +5 lives");
    const b = document.getElementById("kgBtn");
    b.innerHTML = max ? L("Tamamlandı", "Complete") : L("Güçlendir", "Upgrade") + " · " + f.toLocaleString("tr-TR") + (matchMedia("(pointer:coarse)").matches ? "" : " (U)");
    b.disabled = max || altin < f;
  }
  function kaleMenuAc(){
    kuleMenusuKapat();
    document.getElementById("kaleMenu").classList.remove("gizli");
    kaleMenuTazele(); SES.cal("tik");
  }
  function kaleMenuKapat(){ const m = document.getElementById("kaleMenu"); if (m) m.classList.add("gizli"); }
  function kaleGuclendir(){
    if (kaleSeviye >= 3 || asama !== "oyunda") return false;
    const f = KG.fiyat[kaleSeviye];
    if (altin < f){ uyariGoster(L("Yetersiz altın: " + f + " gerekir", "Not enough gold: " + f + " needed"), 1400); SES.cal("hata"); return false; }
    altin -= f; kaleSeviye++; can = Math.min(canSiniri(), can + KG.can);
    kaleParlama = 1.2;
    ekranSarsinti = Math.min(1, ekranSarsinti + 0.4);
    for (let i = 0; i < 26; i++){ const a = Math.random() * TAM, h = rastgele(80, 220);
      parcacikEkle("kivilcim", KALE_MERKEZ.x, KALE_MERKEZ.y, Math.cos(a) * h, Math.sin(a) * h * 0.6 - 80, rastgele(0.4, 0.8), 2.4, i % 2 ? "#ffe29a" : "#ffffff"); }
    parcacikEkle("halka", KALE_MERKEZ.x, KALE_MERKEZ.y + 40, 0, 0, 0.8, 150, "#ffe29a");
    uyariGoster(L("Kale güçlendi! Seviye " + kaleSeviye + " · +5 can, top sertleşti, surlardan ok yağıyor",
                  "Castle upgraded! Level " + kaleSeviye + " · +5 lives, stronger cannon, arrows from the walls"), 2600);
    SES.cal("zafer");
    kaleMenuTazele(); hudGuncelle();
    window.dispatchEvent(new Event("kale-seviye"));
    return true;
  }
  function kaleOklari(dt){
    if (kaleParlama > 0) kaleParlama = Math.max(0, kaleParlama - dt);
    if (!kaleSeviye) return;
    kaleOkSayac -= dt; if (kaleOkSayac > 0) return;
    const menzil = KG.okMenzil[kaleSeviye];
    const ad = dusmanlar.filter(d => Math.hypot(d.x - KALE_MERKEZ.x, d.y - KALE_MERKEZ.y) < menzil)
                        .sort((a, b) => (b.mesafe / b.rota.toplam) - (a.mesafe / a.rota.toplam));
    if (!ad.length){ kaleOkSayac = 0.2; return; }
    kaleOkSayac = KG.okAralik[kaleSeviye];
    for (let i = 0; i < KG.okSayi[kaleSeviye]; i++){
      const h = ad[i % ad.length], ok = [[1122, 232], [1190, 234], [1146, 233]][i], cx = ok[0], cy = ok[1];
      const uz0 = Math.hypot(h.x - cx, h.y - cy) || 1;
      mermiler.push({kule: KALE_KULE, x: cx, y: cy, ox: cx, oy: cy, hedef: h, hiz: 430,
                     hasar: KG.okHasar[kaleSeviye] * gucCarpani(Math.max(1, dalga)), renk: "#f3ecdf", tur: "ok",
                     alan: 0, yavaslat: 0, tekneBonus: 1, agirBonus: 1, uz0: uz0, vx: 0, vy: 0});
    }
    SES.cal("ok");
  }
  // 2B: seviyeye göre kale büyür. 1: surda okçular + mavi sancaklar · 2: ana burca yeni kat (gözcü kulesi)
  //     3: altın külah, altın sancaklar ve kulede işaret ateşi. Koordinatlar kale görselinin hatlarına göre.
  function tasDuvar(c, x0, y0, w, h){
    c.beginPath(); c.rect(x0, y0, w, h); SANAT.boya(c, SANAT.yatayGradyan(c, x0, x0 + w, SR.kirec), 1.8);
    c.strokeStyle = "rgba(122,104,82,.55)"; c.lineWidth = 0.9;
    for (let y = y0 + 6, r = 0; y < y0 + h - 1; y += 6, r++){
      c.beginPath(); c.moveTo(x0 + 1, y); c.lineTo(x0 + w - 1, y); c.stroke();
      for (let x = x0 + (r % 2 ? 4 : 9); x < x0 + w - 2; x += 10){ c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y); c.stroke(); }
    }
  }
  function sancakCiz(c, dx, dy, renk1, t, i){
    const dal = Math.sin(t * 5 + i * 1.7) * 1.8;
    SANAT.kalas(c, dx, dy, dx, dy - 22, 1.1, SR.ahsap);
    c.beginPath(); c.moveTo(dx, dy - 22); c.quadraticCurveTo(dx + 8, dy - 22 + dal, dx + 17, dy - 19 + dal);
    c.lineTo(dx + 11, dy - 15 + dal * 0.5); c.lineTo(dx + 17, dy - 11 + dal); c.quadraticCurveTo(dx + 8, dy - 12 + dal, dx, dy - 12); c.closePath();
    SANAT.boya(c, renk1, 1.3);
  }
  function kaleSeviyeCiz(c, t){
    const s = kaleSeviye; if (!s && kaleParlama <= 0) return;
    c.save();
    const altinMi = s >= 3, sRenk = altinMi ? SR.altin : "#2f6fb3";
    if (s >= 2){                        // ana burcun üstüne gözcü katı
      const x0 = 1156, y0 = 129, w = 30, h = 33;
      tasDuvar(c, x0, y0, w, h);
      for (let i = 0; i < 4; i++){ c.beginPath(); c.rect(x0 - 2 + i * 9, y0 - 7, 6, 8); SANAT.boya(c, SR.kirec[0], 1.4); }
      c.fillStyle = "rgba(42,28,23,.8)"; c.beginPath(); c.moveTo(x0 + 12, y0 + 24); c.lineTo(x0 + 12, y0 + 14); c.arc(x0 + 15, y0 + 14, 3, Math.PI, 0); c.lineTo(x0 + 18, y0 + 24); c.closePath(); c.fill();
      if (altinMi){                     // altın külah
        c.beginPath(); c.moveTo(x0 - 4, y0 - 6); c.lineTo(x0 + w / 2, y0 - 36); c.lineTo(x0 + w + 4, y0 - 6); c.closePath();
        SANAT.boya(c, SANAT.yatayGradyan(c, x0 - 4, x0 + w + 4, ["#ffe29a", "#e9b949", "#9a6b1c"]), 1.8);
        sancakCiz(c, x0 + w / 2, y0 - 34, SR.altin, t, 9);
      } else sancakCiz(c, x0 + w / 2, y0 - 6, sRenk, t, 8);
    }
    // sancaklar: batı burcu ve ön sur köşeleri
    const direkler = [[1052, 194], [1101, 241], [1208, 238]];
    for (let i = 0; i < Math.min(3, s + (s >= 2 ? 1 : 0)); i++) sancakCiz(c, direkler[i][0], direkler[i][1], sRenk, t, i);
    // surda okçular (seviye sayısı kadar), yay gerer
    const okcular = [[1122, 244], [1190, 246], [1146, 245]];
    for (let i = 0; i < s; i++){
      const [ox, oy] = okcular[i], ger = Math.max(0, Math.sin(t * 3.2 + i * 2));
      c.beginPath(); c.rect(ox - 3.6, oy - 8, 7.2, 8); SANAT.boya(c, "#2f6fb3", 1.2);
      c.beginPath(); c.arc(ox, oy - 11.5, 3.4, 0, TAM); SANAT.boya(c, SR.ten[1], 1.2);
      c.beginPath(); c.arc(ox, oy - 12.5, 3.6, Math.PI, TAM); SANAT.boya(c, SR.bronz ? SR.bronz[1] : "#c98a3c", 1);
      c.strokeStyle = SR.ahsap[2]; c.lineWidth = 1.5; c.beginPath(); c.arc(ox - 5, oy - 7, 6, -1.1, 1.1); c.stroke();
      c.strokeStyle = "rgba(243,236,223,.85)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(ox - 2.4, oy - 12.4); c.lineTo(ox - 2.4 + ger * 2.5, oy - 7); c.lineTo(ox - 2.4, oy - 1.6); c.stroke();
    }
    if (altinMi){                       // batı burcunda işaret ateşi
      const fx = 1199, fy = 230;
      for (let i = 0; i < 3; i++){
        const k = Math.sin(t * 12 + i * 2) * 2;
        c.fillStyle = ["#ffd27a", "#ff9a3c", "#ff6a2a"][i];
        c.beginPath(); c.moveTo(fx - 7 + i * 2, fy); c.quadraticCurveTo(fx + k, fy - 20 + i * 5, fx + 7 - i * 2, fy); c.closePath(); c.fill();
      }
      c.globalAlpha = 0.22 + 0.1 * Math.sin(t * 9); c.fillStyle = "#ffcf7a";
      c.beginPath(); c.arc(fx, fy - 7, 20, 0, TAM); c.fill(); c.globalAlpha = 1;
      if (Math.random() < 0.15) parcacikEkle("kivilcim", fx + rastgele(-4, 4), fy - 14, rastgele(-10, 10), rastgele(-50, -25), 0.7, 1.4, "#ffd27a");
    }
    if (kaleParlama > 0){
      c.globalAlpha = Math.min(1, kaleParlama) * 0.45; c.fillStyle = "#fff3c4";
      c.beginPath(); c.ellipse(1135, 245, 110, 90, 0, 0, TAM); c.fill(); c.globalAlpha = 1;
    }
    c.restore();
  }
  // kale menüsü (DOM)
  (function(){
    const m = document.createElement("div"); m.id = "kaleMenu"; m.className = "gizli";
    m.innerHTML = '<button id="kgKapat" aria-label="Kapat">×</button><h3 id="kgBaslik">Kale</h3>' +
      '<p id="kgSimdi"></p><p id="kgSonra"></p><button id="kgBtn" class="btn">Güçlendir</button>';
    document.body.appendChild(m);
    document.getElementById("kgKapat").addEventListener("click", (e)=>{ e.stopPropagation(); kaleMenuKapat(); });
    document.getElementById("kgBtn").addEventListener("click", (e)=>{ e.stopPropagation(); kaleGuclendir(); });
  })();

  /* ---------- GELGİT (prototip): 2. dalgada başlar, her geçiş ~22 sn sürer (yavaş yavaş) ---------- */
