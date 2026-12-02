  /* ---------- MUHAFIZ GÖZÜ (prototip): 2B oyunda sınırlı sayıda kahraman gözüyle 3B'ye geçiş ----------
     Kuleler 2B'de kurulur. Hak kullanılınca Muhafız kale önünde belirir, kamera arkasına iner (3B).
     Muhafız destekçidir: yakınındaki kuleler daha hızlı atar (sancak), en çok bir düşmanı tutar, hafif vurur.
     Ağır Darbe: çevresini sersemletir ve geri iter (11 sn'de bir). Süre bitince ya da yaralanınca 2B'ye dönülür.
     Hak: başta 1, her 3 dalgada +1, en çok 2. Simülasyon tek: 2B ve 3B aynı oyunu gösterir. */
  const MG = {sure: 30, hiz: 68, kosu: 1.45, can: 150, hasar: 12, bekleme: 0.55, menzil: 32, aci: 1.1,
              aura: 130, auraHiz: 1.35, darbeBekleme: 11, darbeYaricap: 72, darbeHasar: 2.4, sersem: 1.3, itme: 45,
              hakMax: 2, hakAralik: 3};
  const SU_ALT3 = -0.2, SU_UST3 = 1.0, CIMEN3 = 1.6;
  let muhafiz = null, mgHak = 1;
  function zemin3(px, py){            // 3B arazi yüksekliği (2B kuşaklarıyla birebir)
    const x = px / 10 - 64, z = py / 10 - 36, u = alcakUstY(px), a = alcakAltY(px);
    if (py < u - 7) return CIMEN3 + 0.18 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.1 * Math.sin(x * 0.9 + z * 0.7);
    if (py < u) return CIMEN3 - 0.6 * ((py - (u - 7)) / 7);
    if (py < a) return SU_UST3 - (SU_UST3 - SU_ALT3) * (py - u) / (a - u);
    return SU_ALT3 - Math.min(2.6, (py - a) / 55);
  }
  function suY3(){ return SU_ALT3 + (SU_UST3 - SU_ALT3) * suSeviyesi; }
  function derinlik3(px, py){ return suY3() - zemin3(px, py); }
  const MG_KALE = {x0: 1100, x1: 1200, y0: 250, y1: 330};
  function mgDugme(){
    const b = document.getElementById("mgBtn"); if (!b) return;
    const hazir = mgHak > 0 && !muhafiz && asama === "oyunda";
    if (b.disabled !== !hazir) b.disabled = !hazir;
    b.classList.toggle("hazir", hazir);
    stil(b.firstElementChild, "--dolu", (mgHak > 0 ? 360 : 0) + "deg");
    yaz(document.getElementById("mgAlt"), mgHak > 0 ? mgHak + " hak · V" : "3 dalgada +1");
  }
  function mgBasla(){
    if (asama !== "oyunda" || muhafiz || mgHak <= 0 || duraklatildi) return false;
    mgHak--; kuleMenusuKapat(); seciliKule = null;
    if (yetenek){ yetenek.hedefleme = false; document.getElementById("yetenekBtn").classList.remove("hedefleme"); }
    muhafiz = {x: KALE.x - 165, y: KALE.y + 2, yon: -Math.PI / 2 - 0.35, can: MG.can, kalan: MG.sure, sayac: 0, darbeKalan: 1.5,
               savurma: 0, darbeAnim: 0, gx: 0, gy: 0, kos: false, saldir: false, oto: false, yuruyor: false, adim: 0, savas: 0,
               not: "", tutulan: null, vurdu: 0};
    SES.cal("boru"); mgDugme();
    window.dispatchEvent(new Event("mg-basla"));
    return true;
  }
  function mgBitir(neden){
    if (!muhafiz) return;
    muhafiz = null;
    for (const d of dusmanlar) d.tutuldu = false;
    mgDugme();
    window.dispatchEvent(new CustomEvent("mg-bitir", {detail: neden || ""}));
  }
  function mgErim(d){ return MG.menzil + (d.tip.reis ? 8 : 0) + (d.tip.deniz ? 16 : 0); }
  function mgSaldir(){
    const m = muhafiz; if (!m || m.sayac > 0 || duraklatildi) return false;
    m.sayac = MG.bekleme; m.savurma = 0.28;
    const h = MG.hasar * gucCarpani(Math.max(1, dalga));
    let vurdu = false;
    for (let i = dusmanlar.length - 1; i >= 0; i--){
      const d = dusmanlar[i], dx = d.x - m.x, dy = d.y - m.y, uz = Math.hypot(dx, dy);
      if (uz > mgErim(d)) continue;
      let fark = Math.atan2(dx, dy) - m.yon; fark = (fark + Math.PI * 3) % TAM - Math.PI;
      if (Math.abs(fark) > MG.aci && uz > 12) continue;
      hasarVer(d, h, 0, false, null); vurdu = true;
    }
    SES.cal(vurdu ? "kilicVur" : "savur");
    if (vurdu) m.vurdu = 0.15;
    return vurdu;
  }
  function mgDarbe(){
    const m = muhafiz; if (!m || m.darbeKalan > 0 || duraklatildi) return false;
    m.darbeKalan = MG.darbeBekleme; m.darbeAnim = 0.55;
    const h = MG.hasar * MG.darbeHasar * gucCarpani(Math.max(1, dalga));
    for (let i = dusmanlar.length - 1; i >= 0; i--){
      const d = dusmanlar[i];
      if (Math.hypot(d.x - m.x, d.y - m.y) > MG.darbeYaricap + (d.tip.deniz ? 14 : 0)) continue;
      d.sersem = Math.max(d.sersem || 0, d.tip.reis ? 0.4 : MG.sersem);
      if (!d.tip.reis) d.mesafe = Math.max(0, d.mesafe - MG.itme);
      hasarVer(d, h, 0, false, null);
    }
    ekranSarsinti = Math.min(1, ekranSarsinti + 0.45);
    SES.cal("topVur");
    window.dispatchEvent(new Event("mg-darbe"));
    return true;
  }
  // Sancak: Muhafız'ın yakınındaki kuleler daha hızlı atar
  function mgAura(k){ return (muhafiz && Math.hypot(k.x - muhafiz.x, k.y - muhafiz.y) < MG.aura) ? MG.auraHiz : 1; }
  // Otomatik: 1) su basacaksa kumsaldan çık 2) kaleye en çok yaklaşan kara düşmanına git, onu tut
  //           3) kayıkları kıyıda karşıla 4) kulelerin ortasında sancak tut
  function mgOto(){
    const m = muhafiz;
    const git = (x, y, yakin) => { const dx = x - m.x, dy = y - m.y, u = Math.hypot(dx, dy);
      return u < (yakin || 6) ? {x: 0, y: 0, kos: false} : {x: dx / u, y: dy / u, kos: u > 90}; };
    const hedefSu = SU_ALT3 + (SU_UST3 - SU_ALT3) * Math.max(suSeviyesi, suHedef);
    if (hedefSu - zemin3(m.x, m.y) > 0.75){ m.not = "sudan çıkıyor"; return git(m.x, alcakUstY(m.x) - 20); }
    let hedef = null, enP = -1;
    for (const d of dusmanlar){
      if (d.tip.deniz || derinlik3(d.x, d.y) > 0.6) continue;
      const p = d.mesafe / d.rota.toplam - Math.hypot(d.x - m.x, d.y - m.y) * 0.0004;
      if (p > enP){ enP = p; hedef = d; }
    }
    if (hedef){ m.not = hedef.tip.reis ? "reisi tutuyor" : "düşmanı karşılıyor"; return git(hedef.x, hedef.y, 14); }
    let kayik = null; for (const d of dusmanlar) if (d.tip.deniz && (!kayik || d.mesafe > kayik.mesafe)) kayik = d;
    if (kayik){
      m.not = "kayıkları kıyıda karşılıyor";
      let ky = kayik.y; while (hedefSu - zemin3(kayik.x, ky) > 0.6 && ky > 0) ky -= 4;
      return git(kayik.x, ky, 10);
    }
    if (kuleler.length){
      let sx = 0, sy = 0; for (const k of kuleler){ sx += k.x; sy += k.y; }
      m.not = "sancakla kuleleri hızlandırıyor"; return git(sx / kuleler.length, sy / kuleler.length + 30, 20);
    }
    m.not = "nöbette"; return git(KALE.x - 140, KALE.y + 10, 10);
  }
  let mgIpucuGosterildi = false;
  function mgGuncelle(dt){
    mgDugme();
    if (!mgIpucuGosterildi && asama === "oyunda" && dalga >= 1 && mgHak > 0 && !muhafiz){
      mgIpucuGosterildi = true;
      uyariGoster("Muhafız Gözü hazır: V tuşu ya da kale önündeki kahramana dokun", 3800);
    }
    const m = muhafiz; if (!m) return;
    m.kalan -= dt;
    if (m.kalan <= 0){ mgBitir("sure"); return; }
    if (m.sayac > 0) m.sayac -= dt;
    if (m.savurma > 0) m.savurma = Math.max(0, m.savurma - dt);
    if (m.darbeKalan > 0) m.darbeKalan = Math.max(0, m.darbeKalan - dt);
    if (m.darbeAnim > 0) m.darbeAnim = Math.max(0, m.darbeAnim - dt);
    if (m.vurdu > 0) m.vurdu = Math.max(0, m.vurdu - dt);
    let gx = m.gx, gy = m.gy, kos = m.kos;
    if (m.oto){ const k = mgOto(); gx = k.x; gy = k.y; kos = k.kos; }
    const der = derinlik3(m.x, m.y);
    let u = Math.hypot(gx, gy);
    m.yuruyor = u > 0.05;
    if (m.yuruyor){
      if (u > 1){ gx /= u; gy /= u; }
      const h = MG.hiz * (kos ? MG.kosu : 1) * (der > 0.2 ? Math.max(0.4, 1 - der * 0.6) : 1) * dt;
      const gecer = (x, y) => x > 12 && x < REF_W - 12 && y > 24 && y < REF_H - 10 && (derinlik3(x, y) < 1.1 || derinlik3(x, y) < der)
                              && !(x > MG_KALE.x0 && x < MG_KALE.x1 && y > MG_KALE.y0 && y < MG_KALE.y1);
      const nx = m.x + gx * h, ny = m.y + gy * h;
      if (gecer(nx, ny)){ m.x = nx; m.y = ny; }
      else if (gecer(nx, m.y)) m.x = nx;
      else if (gecer(m.x, ny)) m.y = ny;
      m.adim += h;
      const hy = Math.atan2(gx, gy);
      m.yon += ((hy - m.yon + Math.PI * 3) % TAM - Math.PI) * Math.min(1, dt * 12);
    }
    if (der > 1.0) m.y -= 22 * dt;                  // derin su kıyıya sürükler
    // tutma: en yakın tek kara düşmanı durur ve Muhafız'la dövüşür
    for (const d of dusmanlar) d.tutuldu = false;
    let tut = null, enM = 18;
    for (const d of dusmanlar){
      if (d.tip.deniz) continue;
      const q = Math.hypot(d.x - m.x, d.y - m.y) - (d.tip.reis ? 6 : 0);
      if (q < enM){ enM = q; tut = d; }
    }
    m.tutulan = tut;
    if (tut){
      tut.tutuldu = true; m.savas = 2;
      m.can -= (tut.tip.reis ? 30 : (tut.tip.agir ? 12 : 7)) * Math.sqrt(gucCarpani(Math.max(1, dalga))) * dt;
    } else if (m.savas > 0) m.savas -= dt;
    else m.can = Math.min(MG.can, m.can + 10 * dt);
    if (der > 0.5) m.can -= 4 * dt;
    if (m.can <= 0){ uyariGoster("Muhafız yaralandı, kaleye çekildi", 1800); mgBitir("yara"); return; }
    if ((m.oto || m.saldir) && m.sayac <= 0){
      let h2 = null, e2 = 1e9;
      for (const d of dusmanlar){ const q = Math.hypot(d.x - m.x, d.y - m.y); if (q <= mgErim(d) && q < e2){ e2 = q; h2 = d; } }
      if (h2){ m.yon = Math.atan2(h2.x - m.x, h2.y - m.y); mgSaldir(); }
      else if (m.saldir) mgSaldir();
    }
  }
  // 2B'de kahraman kale önünde nöbet tutar (savaşmaz); hak varken parlar, dokununca 3B'ye geçilir
  const MG_NOBET = {x: KALE.x - 165, y: KALE.y + 2};
  function mgDokun(p){
    if (muhafiz || asama !== "oyunda") return false;
    if (Math.hypot(p.x - MG_NOBET.x, p.y - (MG_NOBET.y - 14)) > 28) return false;
    if (!mgBasla()){ uyariGoster(mgHak > 0 ? "Şimdi olmaz" : "Muhafız Gözü hakkı yok · 3 dalgada +1", 1400); SES.cal("hata"); }
    return true;
  }
  function mgCiz2B(c, t){
    if (muhafiz || (asama !== "oyunda" && asama !== "ara")) return;
    const x = MG_NOBET.x, y = MG_NOBET.y, hazir = mgHak > 0;
    if (hazir){
      c.save(); c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4);
      c.strokeStyle = SR.altin; c.lineWidth = 3;
      c.beginPath(); c.ellipse(x, y + 2, 22 + Math.sin(t * 4) * 2, 9, 0, 0, TAM); c.stroke(); c.restore();
    }
    SANAT.golge(c, x, y + 1, 11, 4.5, 0.3);
    c.save(); c.translate(x, y); c.scale(-1.5, 1.5);
    const bac = (x0, x1) => { c.lineCap = "round"; c.strokeStyle = K; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x0, 2); c.lineTo(x1, 10.5); c.stroke();
      c.strokeStyle = "#7f5f37"; c.lineWidth = 2.6; c.stroke(); };
    bac(-2.4, -2.6); bac(2.4, 2.6);
    c.beginPath(); c.moveTo(-3, -8); c.quadraticCurveTo(-10, -1, -9, 7); c.lineTo(-2, 5); c.closePath(); SANAT.boya(c, "#1c4476", 1.5);
    c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(5.2, -7); c.quadraticCurveTo(0, -9.5, -5.2, -7); c.closePath();
    SANAT.boya(c, SANAT.yatayGradyan(c, -6, 6, ["#f0c27a", "#c98a3c", "#7a4f1e"]), 1.8);
    c.beginPath(); c.rect(-6, 0.4, 12, 3); SANAT.boya(c, "#2f6fb3", 0);
    c.beginPath(); c.ellipse(-6.5, -1, 3.2, 4.6, 0, 0, TAM); SANAT.boya(c, "#2f6fb3", 1.4);
    SANAT.kalas(c, 5, 5, 6, -26, 1.3, SR.ahsap);
    const dal = Math.sin(t * 5) * 1.5;
    c.beginPath(); c.moveTo(6, -26); c.quadraticCurveTo(11, -25 + dal, 15, -23); c.lineTo(15, -18); c.quadraticCurveTo(11, -19 + dal, 6, -19); c.closePath();
    SANAT.boya(c, SR.altin, 1.2);
    c.beginPath(); c.arc(0.5, -12, 5, 0, TAM); SANAT.boya(c, SR.ten[1], 1.6);
    c.beginPath(); c.arc(0.5, -12.6, 5.4, Math.PI + 0.05, TAM - 0.05); c.lineTo(6, -11.4); c.lineTo(-5, -11.4); c.closePath(); SANAT.boya(c, "#c98a3c", 1.4);
    c.fillStyle = K; c.beginPath(); c.arc(3.2, -11, 0.95, 0, TAM); c.fill();
    c.restore();
    if (hazir){
      c.save(); c.font = "800 12px Poppins, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "rgba(14,39,54,.9)"; c.beginPath(); c.arc(x + 16, y - 50, 10, 0, TAM); c.fill();
      c.strokeStyle = SR.altin; c.lineWidth = 2; c.stroke();
      c.fillStyle = SR.altin; c.fillText("V", x + 16, y - 49.5); c.restore();
    }
  }
  document.getElementById("mgBtn").addEventListener("click", (e)=>{ e.stopPropagation(); mgBasla(); });

