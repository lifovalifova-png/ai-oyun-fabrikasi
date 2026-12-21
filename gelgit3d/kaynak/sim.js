  /* ---------- MUHAFIZ (prototip): 2B'de kendi savaşan kahraman + Muhafız Gözü ile sınırlı süre yakın çekim kontrol ----------
     1.15-p4: 3B kaldırıldı. Muhafız Gözü = anime ara sahnesi + 2B haritada 2,2× yakın çekim (kamera kahramanı izler),
     hitstop, Ağır Darbe'de darbe karesi; seri 8 isabete ulaşınca bir kez "Gelgit Hamlesi" (tam ekran ara sahne + dev dalga).
     Arayüz ve girdi: yakin.js. Eski 3B kod (goz3d.js) arşivde, derlemeye girmez.
     2B: Muhafız kale önündeki nöbet yerinin çevresinde (NOBET_ALAN) kendiliğinden savaşır, uzaklaşmaz.
         Düşerse bir süre sonra nöbet yerinde yeniden doğar.
     3B (Muhafız Gözü): Kale Topu gibi dolan bir yetenek. Açılınca kamera kahramanın arkasına iner, kontrol oyuncuya geçer,
         nöbet alanı sınırı kalkar, Ağır Darbe açılır. Süre bitince 2B'ye dönülür, yetenek yeniden dolmaya başlar.
     Muhafız destekçidir: yakınındaki kuleler daha hızlı atar (sancak), en çok bir düşmanı tutar, hafif vurur.
     2B'de çevresinde 3+ düşman toplanınca kendiliğinden Ağır Darbe vurur (9 sn bekleme; 3B'de 5 sn, oyuncu tuşuyla).
     Görünüş: Gemini tasarımı sprite atlas (gorsel/muhafiz_atlas.webp, 4 satır × 4 kare: bekle, yürü, kılıç, Ağır Darbe).
     Ganimet: Uzun nöbet (3B süresi +10 sn; temel süre 30 sn), Altın sancak (daha çabuk dolar), Bronz zırh (can +%40, çabuk döner). */
  const MG = {sure: 30, bekleme: 45, ilkBekleme: 8, hiz: 68, kosu: 1.45, can: 150, hasar: 12, atis: 0.55, menzil: 32, aci: 1.1,
              aura: 130, auraHiz: 1.3, darbeBekleme: 5, darbeYaricap: 72, darbeHasar: 2.4, sersem: 1.3, itme: 45,
              nobetAlan: 230, dogus: 12, nobetBonus: 10, otoDarbeBekleme: 9, otoDarbeAdet: 3,
              hamleSeri: 8, hamleYaricap: 320, hamleHasar: 5, hamleItme: 90, hamleSersem: 2, atilma: 112};
  // Muhafız Gözü ödülü: 3B açıkken dünya ağır çekime girer (Muhafız tam hızda kalır), kılıç %40 sert keser,
  // Ağır Darbe 5 sn'de dolar, dalga arası sayacı durur.
  const MG_YAVAS = 0.55, MG_GOZ_HASAR = 1.4, MG_DARBE_ANIM = 0.62;
  const mgEf = [];                         // 2B saldırı efektleri
  const MG_ZOOM = 2.2, MG_GIRIS = 1.35, MG_HAMLE_SAHNE = 1.6;
  const mgKam = {z: 1, x: REF_W / 2, y: REF_H / 2, son: 0};
  let mgGiris = 0, mgSeri = 0, mgHamleKullanildi = false, mgHamleBekle = 0, mgYuksekS = false, mgZincir = 0, mgZincirZaman = 0;
  const MG_SAVURMA = 0.34;
  const SU_ALT3 = -0.2, SU_UST3 = 1.0, CIMEN3 = 1.6;
  const MG_NOBET = {x: KALE.x - 165, y: KALE.y + 2};
  const MG_KALE = {x0: 1100, x1: 1200, y0: 250, y1: 330};
  let muhafiz = null, mgKontrol = false, mgGozKalan = 0, mgBeklemeKalan = MG.ilkBekleme, mgIpucuGosterildi = false, mgHazirdi = false;
  function zemin3(px, py){            // 3B arazi yüksekliği (2B kuşaklarıyla birebir)
    const x = px / 10 - 64, z = py / 10 - 36, u = alcakUstY(px), a = alcakAltY(px);
    if (py < u - 7) return CIMEN3 + 0.18 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.1 * Math.sin(x * 0.9 + z * 0.7);
    if (py < u) return CIMEN3 - 0.6 * ((py - (u - 7)) / 7);
    if (py < a) return SU_UST3 - (SU_UST3 - SU_ALT3) * (py - u) / (a - u);
    return SU_ALT3 - Math.min(2.6, (py - a) / 55);
  }
  function suY3(){ return SU_ALT3 + (SU_UST3 - SU_ALT3) * suSeviyesi; }
  function derinlik3(px, py){ return suY3() - zemin3(px, py); }
  function mgCanSiniri(){ return MG.can * (1 + 0.4 * nimet("zirh")); }
  function mgGozSure(){ return MG.sure + MG.nobetBonus * nimet("nobet"); }
  function mgBeklemeSure(){ return MG.bekleme * Math.pow(0.75, nimet("sancak")); }
  function mgDogusSure(){ return MG.dogus * Math.pow(0.7, nimet("zirh")); }
  function mgSifirla(){
    if (mgKontrol) mgBitir("bolge");
    mgEf.length = 0;
    muhafiz = {x: MG_NOBET.x, y: MG_NOBET.y, yon: -Math.PI / 2 - 0.35, can: mgCanSiniri(), olu: 0, sayac: 0, darbeKalan: 0,
               savurma: 0, darbeAnim: 0, gx: 0, gy: 0, kos: false, saldir: false, oto: false, yuruyor: false, adim: 0, savas: 0,
               not: "", tutulan: null, vurdu: 0};
    mgBeklemeKalan = Math.min(mgBeklemeKalan, MG.ilkBekleme);
    mgDugme();
  }
  function mgHazir(){ return !!muhafiz && muhafiz.olu <= 0 && !mgKontrol && mgBeklemeKalan <= 0; }
  function mgDugme(){
    const b = document.getElementById("mgBtn"); if (!b) return;
    const hazir = mgHazir() && asama === "oyunda";
    if (b.disabled !== !hazir) b.disabled = !hazir;
    b.classList.toggle("hazir", hazir);
    const dolu = mgKontrol ? mgGozKalan / mgGozSure() : 1 - mgBeklemeKalan / mgBeklemeSure();
    stil(b.firstElementChild, "--dolu", Math.round(Math.max(0, Math.min(1, dolu)) * 360) + "deg");
    const dokunmatik = matchMedia("(pointer:coarse)").matches, sn = L(" sn", " s");
    yaz(b.querySelector("b"), L("Muhafız Gözü", "Warden's Eye"));
    yaz(document.getElementById("mgAlt"),
        asama === "menu" ? "" :
        mgKontrol ? Math.ceil(mgGozKalan) + sn :
        (muhafiz && muhafiz.olu > 0) ? L("döner: ", "back in ") + Math.ceil(muhafiz.olu) + sn :
        mgBeklemeKalan > 0 ? Math.ceil(mgBeklemeKalan) + sn : L("hazır", "ready") + (dokunmatik ? "" : " · V"));
    if (hazir && !mgHazirdi && dalga > 0) SES.cal("hazir");
    mgHazirdi = hazir;
  }
  function mgBasla(){
    if (asama !== "oyunda" || duraklatildi || !mgHazir()) return false;
    kuleMenusuKapat(); seciliKule = null;
    if (yetenek){ yetenek.hedefleme = false; document.getElementById("yetenekBtn").classList.remove("hedefleme"); }
    mgKontrol = true; mgGozKalan = mgGozSure();
    mgGiris = MG_GIRIS; donmaSuresi = Math.max(donmaSuresi, MG_GIRIS);       // ara sahne: dünya donar
    mgSeri = 0; mgZincir = 0; mgHamleKullanildi = false; mgHamleBekle = 0; muhafiz.tampon = muhafiz.atil = 0;
    if (!mgYuksekS){                                                         // yakın çekimde zemin net kalsın: katmanları yüksek çözünürlükte çiz
      const yeni = Math.min(3, Math.round(olcek * MG_ZOOM * 4) / 4);
      if (yeni > S){ S = yeni; katmanlariHazirla(); }
      mgYuksekS = true;
    }
    document.getElementById("uyari").classList.remove("gorunur");
    const m = muhafiz; m.oto = false; m.gx = m.gy = 0; m.darbeKalan = Math.min(m.darbeKalan, 1);
    SES.cal("boru"); mgDugme();
    window.dispatchEvent(new Event("mg-basla"));
    return true;
  }
  function mgBitir(neden){
    if (!mgKontrol) return;
    mgKontrol = false; mgBeklemeKalan = mgBeklemeSure(); mgGiris = 0; mgHamleBekle = 0;
    if (muhafiz){ muhafiz.gx = muhafiz.gy = 0; muhafiz.kos = muhafiz.saldir = muhafiz.oto = false; }
    mgDugme();
    window.dispatchEvent(new CustomEvent("mg-bitir", {detail: neden || ""}));
  }
  function mgErim(d){ return MG.menzil + (d.tip.reis ? 8 : 0) + (d.tip.deniz ? 16 : 0); }
  function mgYakinDusman(r){
    const m = muhafiz; let h = null, e = r;
    for (const d of dusmanlar){ const q = Math.hypot(d.x - m.x, d.y - m.y) - (d.tip.deniz ? 16 : 0); if (q < e && !(d.tip.deniz && q > MG.menzil)){ e = q; h = d; } }
    return h;
  }
  function mgAtilGuncelle(dt){                // hedefe hızlı atılma; ardında mavi gölgeler bırakır, varınca vurur
    const m = muhafiz, h = m.atilH; m.atil -= dt;
    const dx = h.x - m.x, dy = h.y - m.y, u = Math.hypot(dx, dy) || 1, bit = h.olu || u < 20 || m.atil <= 0;
    if (!bit){
      const a = Math.min(u - 16, 520 * dt), nx = m.x + dx / u * a, ny = m.y + dy / u * a;
      if (derinlik3(nx, ny) < 1.1){ m.x = nx; m.y = ny; }
      if ((m.golge -= dt) <= 0){ m.golge = 0.05; mgEfEkle({tur: "golge", x: m.x, y: m.y, yx: Math.sin(m.yon) >= 0 ? 1 : -1, omur: 0.3}); }
    } else { m.atil = 0; m.atilH = null; m.sayac = 0; if (!h.olu && u < mgErim(h)){ m.atildi = true; mgSaldir(); m.atildi = false; } }
  }
  function mgSaldir(){
    const m = muhafiz; if (!m || m.olu > 0 || duraklatildi) return false;
    if (m.sayac > 0 || m.atil > 0){ if (mgKontrol) m.tampon = 0.28; return false; }   // erken basış kaybolmaz
    let bitis = false;
    if (mgKontrol){
      const h = mgYakinDusman(MG.atilma);
      if (h){
        m.yon = Math.atan2(h.x - m.x, h.y - m.y);
        if (Math.hypot(h.x - m.x, h.y - m.y) > mgErim(h) - 6 && !h.tip.deniz && !m.atildi){ m.atil = 0.26; m.atilH = h; m.golge = 0; SES.cal("savur"); return true; }   // uzaktaysa önce atılır
      }
      m.komboNo = m.komboZaman > 0 ? (m.komboNo + 1) % 3 : 0; m.komboZaman = 1.15; bitis = m.komboNo === 2;
    } else m.komboNo = 0;
    m.sayac = MG.atis * (bitis ? 1.25 : 1); m.savurma = MG_SAVURMA; m.tampon = 0;
    mgEfEkle({tur: "kesik", omur: bitis ? 0.34 : 0.26, no: m.komboNo});
    const h = MG.hasar * gucCarpani(Math.max(1, dalga)) * (mgKontrol ? MG_GOZ_HASAR : 1) * (bitis ? 1.6 : 1);
    let vurdu = false, kivilcim = 0;
    for (let i = dusmanlar.length - 1; i >= 0; i--){
      const d = dusmanlar[i], dx = d.x - m.x, dy = d.y - m.y, uz = Math.hypot(dx, dy);
      if (uz > mgErim(d) * (bitis ? 1.4 : 1)) continue;
      let fark = Math.atan2(dx, dy) - m.yon; fark = (fark + Math.PI * 3) % TAM - Math.PI;
      if (!bitis && Math.abs(fark) > MG.aci && uz > 12) continue;       // üçüncü vuruş tam tur döner
      if (kivilcim++ < 3){ patlamaEkle(d.x, d.y - 10, "#ffd27a", 3); mgEfEkle({tur: "yildiz", x: d.x + (mgKontrol ? Math.sign(dx) * 5 : 0), y: d.y - 10, omur: 0.2, r: mgKontrol ? 6.5 : 9, a: Math.random()}); }
      if (mgKontrol){ mgSeri++; mgZincir++; mgZincirZaman = 3; if (bitis && !d.tip.reis && !d.tip.deniz) d.mesafe = Math.max(0, d.mesafe - 20); }
      hasarVer(d, h, 0, false, null); vurdu = true;
    }
    if (mgKontrol || vurdu) SES.cal(vurdu ? "kilicVur" : "savur");
    if (vurdu) m.vurdu = 0.15;
    if (vurdu && mgKontrol) { donmaSuresi = Math.max(donmaSuresi, bitis ? 0.1 : 0.045); if (bitis) ekranSarsinti = Math.min(1, ekranSarsinti + 0.32); }   // hitstop
    return vurdu;
  }
  function mgDarbe(oto){
    const m = muhafiz; if (!m || m.olu > 0 || m.darbeKalan > 0 || duraklatildi || (!mgKontrol && !oto)) return false;
    m.darbeKalan = mgKontrol ? MG.darbeBekleme : MG.otoDarbeBekleme; m.darbeAnim = MG_DARBE_ANIM;
    if (!mgKontrol){ m.darbeVur = 0.22; return true; }      // 2B: önce sıçrar, yere inince vurur
    mgDarbeUygula(); return true;
  }
  function mgDarbeUygula(){
    const m = muhafiz;
    const h = MG.hasar * MG.darbeHasar * gucCarpani(Math.max(1, dalga));
    for (let i = dusmanlar.length - 1; i >= 0; i--){
      const d = dusmanlar[i];
      if (Math.hypot(d.x - m.x, d.y - m.y) > MG.darbeYaricap + (d.tip.deniz ? 14 : 0)) continue;
      d.sersem = Math.max(d.sersem || 0, d.tip.reis ? 0.4 : MG.sersem);
      if (!d.tip.reis) d.mesafe = Math.max(0, d.mesafe - MG.itme);
      hasarVer(d, h, 0, false, null);
      if (mgKontrol){ mgSeri++; mgZincir++; mgZincirZaman = 3; }
    }
    ekranSarsinti = Math.min(1, ekranSarsinti + (mgKontrol ? 0.45 : 0.32));
    SES.cal("topVur");
    mgDarbeEfekti(m.x, m.y + 8);
    if (mgKontrol){ donmaSuresi = Math.max(donmaSuresi, 0.11); window.dispatchEvent(new Event("mg-darbe")); }
  }
  // Gelgit Hamlesi: Göz başına bir kez, seri dolunca. Tam ekran ara sahne, sonra kahramandan dev bir dalga yayılır.
  function mgHamleHazir(){ return mgKontrol && !mgHamleKullanildi && mgSeri >= MG.hamleSeri && !!muhafiz && muhafiz.olu <= 0; }
  function mgHamle(){
    if (!mgHamleHazir() || duraklatildi || mgGiris > 0) return false;
    const m = muhafiz; mgHamleKullanildi = true;
    m.darbeAnim = MG_DARBE_ANIM; m.gx = m.gy = 0;
    donmaSuresi = Math.max(donmaSuresi, MG_HAMLE_SAHNE); mgHamleBekle = 0.12;   // sahne bitince dalga
    window.dispatchEvent(new Event("mg-hamle"));
    return true;
  }
  function mgHamleUygula(){
    const m = muhafiz; if (!m) return;
    const h = MG.hasar * MG.hamleHasar * gucCarpani(Math.max(1, dalga));
    for (let i = dusmanlar.length - 1; i >= 0; i--){
      const d = dusmanlar[i];
      if (Math.hypot(d.x - m.x, d.y - m.y) > MG.hamleYaricap) continue;
      d.sersem = Math.max(d.sersem || 0, d.tip.reis ? 0.6 : MG.hamleSersem);
      if (!d.tip.reis) d.mesafe = Math.max(0, d.mesafe - MG.hamleItme);
      hasarVer(d, h, 0, false, null);
    }
    ekranSarsinti = 1; SES.cal("topVur");
    mgEfEkle({tur: "dalga", x: m.x, y: m.y + 6, omur: 0.9, R: MG.hamleYaricap});
    mgEfEkle({tur: "halka", x: m.x, y: m.y + 6, omur: 0.6, R: MG.hamleYaricap * 0.45, renk: "#fff6d8"});
    for (let i = 0; i < 26; i++){ const a = Math.random() * TAM, h2 = 80 + Math.random() * 160;
      mgEfEkle({tur: "damla", x: m.x, y: m.y, z: 4, vx: Math.cos(a) * h2, vy: Math.sin(a) * h2 * 0.55, vz: 120 + Math.random() * 120, g: 420, omur: 1.6, r: 2 + Math.random() * 2, gecikme: Math.random() * 0.3}); }
    window.dispatchEvent(new Event("mg-darbe"));
  }
  // Yakın çekim kamera: gerçek zamanda yumuşak; ara sahne bitince yaklaşır, Göz bitince uzaklaşır
  function mgKamUygula(c){
    const simdi = performance.now() / 1000, dt = Math.min(0.05, simdi - (mgKam.son || simdi)); mgKam.son = simdi;
    if (mgGiris > 0) mgGiris = Math.max(0, mgGiris - dt);
    const hz = mgKontrol && mgGiris <= 0.15 ? MG_ZOOM : 1;
    mgKam.z += (hz - mgKam.z) * Math.min(1, dt * 4.5);
    if (Math.abs(mgKam.z - hz) < 0.002) mgKam.z = hz;
    const m = muhafiz, yakin = mgKam.z > 1.01 && m;
    const k = Math.min(1, dt * 7);
    mgKam.x += ((yakin ? m.x : REF_W / 2) - mgKam.x) * k;
    mgKam.y += ((yakin ? m.y - 18 : REF_H / 2) - mgKam.y) * k;
    if (mgKam.z <= 1.0005) return;
    const z = mgKam.z, yw = REF_W / (2 * z), yh = REF_H / (2 * z);
    const cx = Math.min(REF_W - yw, Math.max(yw, mgKam.x)), cy = Math.min(REF_H - yh, Math.max(yh, mgKam.y));
    c.translate(REF_W / 2, REF_H / 2); c.scale(z, z); c.translate(-cx, -cy);
  }
  // Sancak: Muhafız'ın yakınındaki kuleler daha hızlı atar
  function mgAura(k){ return (muhafiz && muhafiz.olu <= 0 && Math.hypot(k.x - muhafiz.x, k.y - muhafiz.y) < MG.aura) ? MG.auraHiz : 1; }
  // Yapay zekâ. serbest=false (2B): yalnız nöbet alanındaki düşmanlara gider, işi bitince nöbet yerine döner.
  // serbest=true (3B'de Otomatik): haritanın her yerine gider, kayıkları kıyıda karşılar, boşta kulelere sancak tutar.
  function mgOto(serbest){
    const m = muhafiz;
    const git = (x, y, yakin) => { const dx = x - m.x, dy = y - m.y, u = Math.hypot(dx, dy);
      return u < (yakin || 6) ? {x: 0, y: 0, kos: false} : {x: dx / u, y: dy / u, kos: u > 90}; };
    const alanda = (x, y) => serbest || Math.hypot(x - MG_NOBET.x, y - MG_NOBET.y) < MG.nobetAlan;
    const hedefSu = SU_ALT3 + (SU_UST3 - SU_ALT3) * Math.max(suSeviyesi, suHedef);
    if (hedefSu - zemin3(m.x, m.y) > 0.75){ m.not = L("sudan çıkıyor", "leaving the water"); return git(m.x, alcakUstY(m.x) - 20); }
    let hedef = null, enP = -1;
    for (const d of dusmanlar){
      if (d.tip.deniz || derinlik3(d.x, d.y) > 0.6 || !alanda(d.x, d.y)) continue;
      const p = d.mesafe / d.rota.toplam - Math.hypot(d.x - m.x, d.y - m.y) * 0.0004;
      if (p > enP){ enP = p; hedef = d; }
    }
    if (hedef){ m.not = hedef.tip.reis ? L("reisi tutuyor", "holding the captain") : L("düşmanı karşılıyor", "meeting the enemy"); return git(hedef.x, hedef.y, 14); }
    if (serbest){
      let kayik = null; for (const d of dusmanlar) if (d.tip.deniz && (!kayik || d.mesafe > kayik.mesafe)) kayik = d;
      if (kayik){
        m.not = L("kayıkları kıyıda karşılıyor", "meeting boats at the shore");
        let ky = kayik.y; while (hedefSu - zemin3(kayik.x, ky) > 0.6 && ky > 0) ky -= 4;
        return git(kayik.x, ky, 10);
      }
      if (kuleler.length){
        let sx = 0, sy = 0; for (const k of kuleler){ sx += k.x; sy += k.y; }
        m.not = L("sancakla kuleleri hızlandırıyor", "rallying towers with the banner"); return git(sx / kuleler.length, sy / kuleler.length + 30, 20);
      }
    }
    m.not = L("nöbette", "on guard"); return git(MG_NOBET.x, MG_NOBET.y, 8);
  }
  function mgGuncelle(dt){
    if (!muhafiz) mgSifirla();
    const m = muhafiz;
    const gdt = mgKontrol ? dt / MG_YAVAS : dt;     // ağır çekimde Muhafız gerçek zamanda yaşar
    if (mgKontrol){ mgGozKalan -= gdt; if (mgGozKalan <= 0) mgBitir("sure"); }
    else if (mgBeklemeKalan > 0 && m.olu <= 0) mgBeklemeKalan = Math.max(0, mgBeklemeKalan - dt);
    if (!mgIpucuGosterildi && asama === "oyunda" && dalga >= 1 && mgHazir()){
      mgIpucuGosterildi = true;
      uyariGoster(matchMedia("(pointer:coarse)").matches
        ? L("Muhafız Gözü hazır: kahramana ya da düğmeye dokun, 3B'de sen yönet", "Warden's Eye ready: tap the hero or the button to take control in 3D")
        : L("Muhafız Gözü hazır: V tuşu ya da kahramana tıkla, 3B'de sen yönet", "Warden's Eye ready: press V or click the hero to take control in 3D"), 3800);
    }
    if (m.sayac > 0) m.sayac -= gdt;
    if (m.savurma > 0) m.savurma = Math.max(0, m.savurma - gdt);
    if (m.darbeKalan > 0) m.darbeKalan = Math.max(0, m.darbeKalan - gdt);
    if (m.darbeAnim > 0) m.darbeAnim = Math.max(0, m.darbeAnim - gdt);
    if (m.vurdu > 0) m.vurdu = Math.max(0, m.vurdu - gdt);
    if (m.komboZaman > 0) m.komboZaman -= gdt;
    if (mgZincirZaman > 0 && (mgZincirZaman -= gdt) <= 0) mgZincir = 0;
    if (m.tampon > 0){ m.tampon -= gdt; if (mgKontrol && m.sayac <= 0 && m.olu <= 0) mgSaldir(); }
    mgEfGuncelle(dt);
    if (m.olu > 0){
      m.olu -= dt;
      if (m.olu <= 0){ m.olu = 0; m.x = MG_NOBET.x; m.y = MG_NOBET.y; m.can = mgCanSiniri(); kurulumEfekti(m.x, m.y); }
      mgDugme(); return;
    }
    if (mgHamleBekle > 0){ mgHamleBekle -= gdt; if (mgHamleBekle <= 0){ mgHamleBekle = 0; mgHamleUygula(); } }
    if (m.darbeVur > 0){ m.darbeVur -= gdt; if (m.darbeVur <= 0){ m.darbeVur = 0; mgDarbeUygula(); } }
    let gx = m.gx, gy = m.gy, kos = m.kos;
    if (!mgKontrol || m.oto){ const k = mgOto(mgKontrol); gx = k.x; gy = k.y; kos = k.kos; }
    if (m.atil > 0){ if (mgKontrol) mgAtilGuncelle(gdt); else m.atil = 0; gx = 0; gy = 0; }
    if (!mgKontrol && m.darbeAnim > 0){ gx = 0; gy = 0; }     // 2B darbe sırasında yerinde
    const der = derinlik3(m.x, m.y);
    const u = Math.hypot(gx, gy);
    m.yuruyor = u > 0.05;
    if (m.yuruyor){
      if (u > 1){ gx /= u; gy /= u; }
      const h = MG.hiz * (kos ? MG.kosu : 1) * (der > 0.2 ? Math.max(0.4, 1 - der * 0.6) : 1) * gdt;
      const gecer = (x, y) => x > 12 && x < REF_W - 12 && y > 24 && y < REF_H - 10 && (derinlik3(x, y) < 1.1 || derinlik3(x, y) < der)
                              && !(x > MG_KALE.x0 && x < MG_KALE.x1 && y > MG_KALE.y0 && y < MG_KALE.y1);
      const nx = m.x + gx * h, ny = m.y + gy * h;
      if (gecer(nx, ny)){ m.x = nx; m.y = ny; }
      else if (gecer(nx, m.y)) m.x = nx;
      else if (gecer(m.x, ny)) m.y = ny;
      m.adim += h;
      const hy = Math.atan2(gx, gy);
      m.yon += ((hy - m.yon + Math.PI * 3) % TAM - Math.PI) * Math.min(1, gdt * 12);
    }
    if (!mgKontrol && m.yuruyor && der < 0.1 && m.adim - (m.tozAdim || 0) > 24){
      m.tozAdim = m.adim; mgEfEkle({tur: "toz", x: m.x - gx * 6, y: m.y + 9, vx: -gx * 12, vy: -gy * 6, surt: 0.2, omur: 0.45, r: 3});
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
    else m.can = Math.min(mgCanSiniri(), m.can + 10 * dt);
    if (der > 0.5) m.can -= 4 * dt;
    if (m.can <= 0){
      m.can = 0; m.olu = mgDogusSure(); m.tutulan = null; m.darbeVur = 0; m.darbeAnim = 0;
      for (const d of dusmanlar) d.tutuldu = false;
      patlamaEkle(m.x, m.y - 10, "#2f6fb3", 14);
      uyariGoster(L("Muhafız düştü · " + Math.ceil(m.olu) + " sn sonra döner", "The Warden fell · back in " + Math.ceil(m.olu) + " s"), 1800);
      if (mgKontrol) mgBitir("yara");
      mgDugme(); return;
    }
    if (!mgKontrol && m.darbeKalan <= 0 && m.darbeAnim <= 0){
      let n = 0;
      for (const d of dusmanlar) if (!d.tip.deniz && Math.hypot(d.x - m.x, d.y - m.y) < MG.darbeYaricap * 0.75) n++;
      if (n >= MG.otoDarbeAdet) mgDarbe(true);
    }
    if ((!mgKontrol || m.oto || m.saldir) && m.sayac <= 0 && (mgKontrol || m.darbeAnim <= 0)){
      let h2 = null, e2 = 1e9;
      for (const d of dusmanlar){ const q = Math.hypot(d.x - m.x, d.y - m.y); if (q <= mgErim(d) && q < e2){ e2 = q; h2 = d; } }
      if (h2){ m.yon = Math.atan2(h2.x - m.x, h2.y - m.y); mgSaldir(); }
      else if (m.saldir) mgSaldir();
    }
    mgDugme();
  }
  // ---- 2B çizim: kahraman sahnede derinliğe göre sıralanır; üst katmanda can barı, "V" rozeti, dönüş sayacı ----
  function mgDokun(p){
    const m = muhafiz;
    if (!m || mgKontrol || asama !== "oyunda") return false;
    const x = m.olu > 0 ? MG_NOBET.x : m.x, y = m.olu > 0 ? MG_NOBET.y : m.y;
    if (Math.hypot(p.x - x, p.y - (y - 14)) > mgDokunmaYaricap()) return false;
    if (!mgBasla()) uyariGoster(m.olu > 0 ? L("Muhafız dönüyor: " + Math.ceil(m.olu) + " sn", "The Warden returns in " + Math.ceil(m.olu) + " s")
                                          : L("Muhafız Gözü doluyor: " + Math.ceil(mgBeklemeKalan) + " sn", "Warden's Eye recharging: " + Math.ceil(mgBeklemeKalan) + " s"), 1300);
    return true;
  }
  function mgEkranOrani(){ return olcek * mgKam.z * (canvas.clientWidth / canvas.width || 1); }   // referans birim → ekran pikseli
  function mgDokunmaYaricap(){ return Math.min(50, Math.max(26, 24 / mgEkranOrani())); }
  function mgBoy(){ return Math.min(2.4, Math.max(1.5, 1.2 / mgEkranOrani())); }        // küçük ekranda kahraman büyür
  // ---- Muhafız görünüşü: Gemini tasarımı sprite atlas (160 px kareler; satır 0 bekle, 1 yürü, 2 kılıç, 3 Ağır Darbe) ----
  const MG_ATLAS_VERI = "__MG_ATLAS__", MG_PORTRE_VERI = "__MG_PORTRE__";
  const MG_SPR = {im: new Image(), hazir: false, h: 256, ax: 128, ay: 242.5, s: 0.185};
  const MG_ARA_VERI = "__MG_ARA__", MG_HAMLE_VERI = "__MG_HAMLE__";   // ara sahne görselleri (yakin.js kullanır)
  MG_SPR.im.onload = () => { MG_SPR.hazir = true; };
  if (MG_ATLAS_VERI.indexOf("data:") === 0) MG_SPR.im.src = MG_ATLAS_VERI;
  { const p = document.getElementById("mgPortre"); if (p && MG_PORTRE_VERI.indexOf("data:") === 0) p.src = MG_PORTRE_VERI; }
  function mgKare(m, t){
    if (m.darbeAnim > 0){ const p = 1 - m.darbeAnim / MG_DARBE_ANIM; return [3, p < 0.2 ? 0 : p < 0.36 ? 1 : p < 0.8 ? 2 : 3]; }
    if (m.atil > 0) return [3, 0];
    if (m.savurma > 0){ const p = 1 - m.savurma / MG_SAVURMA; return [2, p < 0.12 ? 0 : p < 0.72 ? 2 : 3]; }
    if (m.yuruyor) return [1, Math.floor(m.adim / 9) % 4];
    return [0, Math.floor(t * 4) % 4];
  }
  function mgCiz2B(c, t){
    if (!MG_SPR.hazir) return mgCiz2BKod(c, t);
    const m = muhafiz; if (!m || m.olu > 0) return;
    const x = m.x, y = m.y;
    if (mgHazir() && asama === "oyunda"){
      c.save(); c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4);
      c.strokeStyle = SR.altin; c.lineWidth = 3;
      c.beginPath(); c.ellipse(x, y + 8, 22 + Math.sin(t * 4) * 2, 9, 0, 0, TAM); c.stroke(); c.restore();
    }
    const [sat, kare] = mgKare(m, t), sb = mgBoy(), S = MG_SPR.s;
    const havada = sat === 3 && kare === 1;
    const suda = !havada && sularAltindaMi(x, y + 8);
    if (!suda) SANAT.golge(c, x, y + 9, havada ? 9 : 12, havada ? 3.5 : 4.5, havada ? 0.2 : 0.3);
    let yonX = Math.sin(m.yon) >= 0 ? 1 : -1;
    const svp = m.savurma > 0 ? 1 - m.savurma / MG_SAVURMA : 0, atilim = sat === 2 ? Math.sin(Math.min(1, svp * 1.5) * Math.PI) * 5 * yonX * sb : 0;
    const don = sat === 2 && m.komboNo === 2 && svp < 0.6 ? Math.cos(svp / 0.6 * TAM) : 1;      // üçüncü vuruş: kendi çevresinde döner
    c.save(); c.translate(x + atilim, y - (havada ? 4 * sb : 0)); c.scale(yonX * sb * (Math.abs(don) < 0.25 ? 0.25 * (Math.sign(don) || 1) : don), sb);
    if (havada){   // sıçrayış: altta hız çizgileri
      c.save(); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2; c.lineCap = "round";
      for (const dx of [-6, 0, 6]){ c.beginPath(); c.moveTo(dx, 4); c.lineTo(dx + 1, 13 + Math.abs(dx) * 0.3); c.stroke(); }
      c.restore();
    }
    if (suda){                              // bacaklar suyun altında
      c.save(); c.beginPath(); c.rect(-40, -70, 80, 74.5); c.clip(); c.drawImage(MG_SPR.im, kare * MG_SPR.h, sat * MG_SPR.h, MG_SPR.h, MG_SPR.h, -MG_SPR.ax * S, 10.5 - MG_SPR.ay * S, MG_SPR.h * S, MG_SPR.h * S); c.restore();
      c.save(); c.beginPath(); c.rect(-40, 4.5, 80, 20); c.clip(); c.globalAlpha = 0.3; c.drawImage(MG_SPR.im, kare * MG_SPR.h, sat * MG_SPR.h, MG_SPR.h, MG_SPR.h, -MG_SPR.ax * S, 10.5 - MG_SPR.ay * S, MG_SPR.h * S, MG_SPR.h * S); c.restore();
      c.strokeStyle = "rgba(244,251,246,.8)"; c.lineWidth = 1; const hl = 11 + Math.sin(t * 5) * 0.8;
      c.beginPath(); c.ellipse(0, 4.5, hl, hl * 0.3, 0, 0, TAM); c.stroke();
      c.globalAlpha = 0.45; c.beginPath(); c.ellipse(0, 4.5, hl * 1.45, hl * 0.44, 0, 0, TAM); c.stroke(); c.globalAlpha = 1;
    } else c.drawImage(MG_SPR.im, kare * MG_SPR.h, sat * MG_SPR.h, MG_SPR.h, MG_SPR.h, -MG_SPR.ax * S, 10.5 - MG_SPR.ay * S, MG_SPR.h * S, MG_SPR.h * S);
    if (sat === 2 && kare === 0){   // kılıç kalkarken ucunda mavi parıltı
      c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "#bff4ff";
      const r = 3 + Math.sin(t * 40) * 0.8; c.translate(-14.5, -30.5);
      c.beginPath(); c.moveTo(0, -r * 1.8); c.lineTo(r * 0.35, -r * 0.35); c.lineTo(r * 1.8, 0); c.lineTo(r * 0.35, r * 0.35);
      c.lineTo(0, r * 1.8); c.lineTo(-r * 0.35, r * 0.35); c.lineTo(-r * 1.8, 0); c.lineTo(-r * 0.35, -r * 0.35); c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  }
  // ---- 2B saldırı efektleri (tasarım: Gemini videosu) ----
  const mgRs = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const mgEc = o => 1 - Math.pow(1 - Math.min(1, Math.max(0, o)), 3);
  function mgEfEkle(o){ o.yas = -(o.gecikme || 0); o.tohum = Math.random() * 1000; mgEf.push(o); if (mgEf.length > 200) mgEf.shift(); }
  function mgEfGuncelle(dt){
    for (let i = mgEf.length - 1; i >= 0; i--){
      const e = mgEf[i]; e.yas += dt; if (e.yas < 0) continue;
      if (e.vx !== undefined){ e.x += e.vx * dt; e.y += e.vy * dt; if (e.surt){ const f = Math.pow(e.surt, dt); e.vx *= f; e.vy *= f; } }
      if (e.vz !== undefined){ e.z += e.vz * dt; e.vz -= (e.g || 0) * dt; if (e.z < 0){ e.z = 0; e.yas = e.omur; } }
      if (e.don) e.aci = (e.aci || 0) + e.don * dt;
      if (e.yas >= e.omur) mgEf.splice(i, 1);
    }
  }
  function mgDarbeEfekti(x, y){
    const R = MG.darbeYaricap, su = derinlik3(x, y - 8) > 0.25;
    mgEfEkle({tur: "patlama", x, y, omur: 0.45, R, boy: Array.from({length: 18}, () => 0.55 + Math.random() * 0.45)});
    mgEfEkle({tur: "halka", x, y, omur: 0.5, R, renk: "#ffe08a"});
    mgEfEkle({tur: "halka", x, y, omur: 0.45, R: R * 0.7, renk: su ? "#bff4ff" : "#fff6d8", gecikme: 0.1});
    if (!su){
      const kollar = [];
      for (let i = 0; i < 7; i++){
        let a = i / 7 * TAM + Math.random() * 0.5, px = 0, py = 0; const yol = [[0, 0]], L = R * (0.35 + Math.random() * 0.25);
        for (let j = 1; j <= 4; j++){ a += (Math.random() - 0.5) * 0.7; px += Math.cos(a) * L / 4; py += Math.sin(a) * L / 4 * 0.7; yol.push([px, py]); }
        kollar.push(yol);
      }
      mgEfEkle({tur: "catlak", x, y, omur: 1.8, kollar});
    }
    for (let i = 0; i < 5; i++) mgEfEkle({tur: "simsek", x, y, omur: 0.32, a: i / 5 * TAM + Math.random() * 0.8, L: R * (0.55 + Math.random() * 0.35)});
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM + Math.random() * 0.4, h = 40 + Math.random() * 35;
      mgEfEkle({tur: "toz", x: x + Math.cos(a) * R * 0.34, y: y + Math.sin(a) * R * 0.22, vx: Math.cos(a) * h * 0.8, vy: Math.sin(a) * h * 0.45, surt: 0.12,
                omur: 0.75 + Math.random() * 0.35, r: 4 + Math.random() * 3, gecikme: 0.05}); }
    for (let i = 0; i < 10; i++){ const a = Math.random() * TAM, h = 50 + Math.random() * 70;
      mgEfEkle({tur: su ? "damla" : "kaya", x, y, z: 3, vx: Math.cos(a) * h, vy: Math.sin(a) * h * 0.55, vz: 90 + Math.random() * 80, g: 420,
                omur: 1.4, r: 1.8 + Math.random() * 1.6, don: (Math.random() - 0.5) * 18}); }
    for (let i = 0; i < 16; i++){ const a = Math.random() * TAM, u = Math.random() * R * 0.7;
      mgEfEkle({tur: "kivilcim", x: x + Math.cos(a) * u, y: y + Math.sin(a) * u * 0.6, z: Math.random() * 10, vx: Math.cos(a) * 8, vy: 0, vz: 25 + Math.random() * 45,
                omur: 0.7 + Math.random() * 0.7, gecikme: Math.random() * 0.15}); }
  }
  function mgSimsekYolu(c, e, x0, y0){     // titrek şimşek: her 0.05 sn yeniden çizilir
    const n = Math.floor(e.yas / 0.05), N = 6;
    x0 += Math.cos(e.a) * 12; y0 += Math.sin(e.a) * 7;
    c.beginPath(); c.moveTo(x0, y0);
    for (let i = 1; i <= N; i++){
      const u = i / N, sap = i < N ? (mgRs(e.tohum + n * 7 + i) - 0.5) * 12 : 0;
      c.lineTo(x0 + Math.cos(e.a) * e.L * u - Math.sin(e.a) * sap, y0 + (Math.sin(e.a) * e.L * u + Math.cos(e.a) * sap) * 0.6);
    }
  }
  function mgZeminCiz(c, t){              // yerdeki izler: çatlak ve şok halkası (birimlerin altında)
    if (!mgEf.length) return;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    for (const e of mgEf){
      if (e.yas < 0) continue; const o = e.yas / e.omur;
      if (e.tur === "golge"){
        if (!MG_SPR.hazir) continue;
        if (!MG_SPR.mavi) MG_SPR.mavi = siluetYap({cv: MG_SPR.im, w: 0, h: 0, ax: 0, ay: 0}, "#63cdfb").cv;
        const sb = mgBoy(), S2 = MG_SPR.s; c.save(); c.globalAlpha = 0.5 * (1 - o); c.translate(e.x, e.y); c.scale(e.yx * sb, sb);
        c.drawImage(MG_SPR.mavi, 0, 3 * MG_SPR.h, MG_SPR.h, MG_SPR.h, -MG_SPR.ax * S2, 10.5 - MG_SPR.ay * S2, MG_SPR.h * S2, MG_SPR.h * S2); c.restore();
      } else if (e.tur === "catlak"){
        const g = mgEc(o / 0.08), al = o < 0.7 ? 0.85 : 0.85 * (1 - (o - 0.7) / 0.3);
        for (const yol of e.kollar){
          const n = Math.max(1, Math.round((yol.length - 1) * g));
          c.beginPath(); c.moveTo(e.x + yol[0][0], e.y + yol[0][1]);
          for (let i = 1; i <= n; i++) c.lineTo(e.x + yol[i][0], e.y + yol[i][1]);
          c.globalAlpha = al; c.strokeStyle = "#3b2414"; c.lineWidth = 3; c.stroke();
          c.globalAlpha = al * 0.5; c.strokeStyle = "#ffd9a0"; c.lineWidth = 1; c.stroke();
        }
      } else if (e.tur === "halka"){
        const r = e.R * (0.2 + 0.8 * mgEc(o));
        c.globalAlpha = (1 - o) * 0.9; c.strokeStyle = e.renk; c.lineWidth = 7 * (1 - o) + 1;
        c.beginPath(); c.ellipse(e.x, e.y, r, r * 0.8, 0, 0, TAM); c.stroke();
        c.globalAlpha = (1 - o) * 0.5; c.strokeStyle = "#ffffff"; c.lineWidth = 2;
        c.beginPath(); c.ellipse(e.x, e.y, r * 0.94, r * 0.75, 0, 0, TAM); c.stroke();
      }
    }
    c.restore();
  }
  function mgUstEfektCiz(c, t){           // havadaki efektler: kesik, yıldız, patlama, şimşek, toz, taş, kıvılcım
    if (!mgEf.length) return;
    const k = mgBoy() / 1.5;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    for (const e of mgEf){
      if (e.yas < 0) continue; const o = e.yas / e.omur;
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      if (e.tur === "kesik"){
        const m = muhafiz; if (!m || m.olu > 0) continue;
        const sb = mgBoy(), yx = Math.sin(m.yon) >= 0 ? 1 : -1, no = e.no || 0;
        const A0 = no === 0 ? -2.15 : no === 1 ? 1.25 : -2.6, A1 = no === 0 ? 1.05 : no === 1 ? -1.75 : -2.6 + TAM * 1.02;
        const rx = no === 2 ? 35 : 28, ry = no === 2 ? 17 : 23, eg = no === 2 ? 0 : no ? 0.18 : -0.22;
        const bas = A0 + (A1 - A0) * mgEc(o / 0.55), son = A0 + (A1 - A0) * Math.pow(Math.max(0, (o - 0.18) / 0.82), 1.3), N = 26;
        const hilal = (dis, kal) => {           // ucu sivri, başı dolgun hilal
          c.beginPath();
          for (let i = 0; i <= N; i++){ const a = son + (bas - son) * i / N; c.lineTo(Math.cos(a) * rx * dis, Math.sin(a) * ry * dis); }
          for (let i = N; i >= 0; i--){ const u = i / N, a = son + (bas - son) * u, q = dis - kal * Math.sin(Math.pow(u, 1.7) * Math.PI * 0.94); c.lineTo(Math.cos(a) * rx * q, Math.sin(a) * ry * q); }
          c.closePath();
        };
        const al = o < 0.55 ? 1 : 1 - (o - 0.55) / 0.45;
        c.save(); c.translate(m.x, m.y - 13 * sb); c.scale(yx * sb, sb); c.rotate(eg);
        c.globalAlpha = al * 0.35; c.fillStyle = "#1c7fd6"; hilal(1.1, 0.62); c.fill();
        c.globalAlpha = al * 0.92; c.fillStyle = no === 2 ? "#ffd25a" : "#5ccbff"; hilal(1.03, 0.4); c.fill();
        c.globalAlpha = al; c.fillStyle = "#ffffff"; hilal(1, 0.22); c.fill();
        c.lineCap = "round"; c.lineWidth = 0.8; c.strokeStyle = "#ffffff";      // hız çizgileri
        for (let j = 0; j < 3; j++){ const q = 0.72 - j * 0.13, k0 = son + (bas - son) * (0.35 + j * 0.12); c.globalAlpha = al * (0.6 - j * 0.15);
          c.beginPath(); for (let i = 0; i <= 10; i++){ const a = k0 + (bas - k0) * i / 10 * 0.92; c.lineTo(Math.cos(a) * rx * q, Math.sin(a) * ry * q); } c.stroke(); }
        c.restore();
      } else if (e.tur === "yildiz"){
        const r = e.r * k * (o < 0.25 ? 0.5 + 2 * o : 1), al = o < 0.4 ? 1 : 1 - (o - 0.4) / 0.6;
        c.save(); c.translate(e.x, e.y); c.globalAlpha = al;
        for (let i = 0; i < 9; i++){
          const a = e.a * TAM + i / 9 * TAM, L = r * (1.3 + mgRs(e.tohum + i) * 0.9);
          c.strokeStyle = "#ffc23a"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.stroke();
        }
        c.rotate(e.a * 3); c.fillStyle = "#fffbe8"; c.strokeStyle = "#e09a1a"; c.lineWidth = 1; const q = r * 0.75;
        c.beginPath(); c.moveTo(0, -q); c.lineTo(q * 0.22, -q * 0.22); c.lineTo(q, 0); c.lineTo(q * 0.22, q * 0.22);
        c.lineTo(0, q); c.lineTo(-q * 0.22, q * 0.22); c.lineTo(-q, 0); c.lineTo(-q * 0.22, -q * 0.22); c.closePath(); c.fill(); c.stroke();
        c.restore();
      } else if (e.tur === "patlama"){
        const g = mgEc(o / 0.35), al = 1 - o;
        c.save(); c.translate(e.x, e.y); c.globalCompositeOperation = "lighter";
        const isik = c.createRadialGradient(0, 0, 2, 0, 0, e.R * 0.5);
        isik.addColorStop(0, "rgba(255,255,240," + (al * 0.6) + ")"); isik.addColorStop(0.4, "rgba(255,200,80," + (al * 0.45) + ")"); isik.addColorStop(1, "rgba(255,170,40,0)");
        c.fillStyle = isik; c.beginPath(); c.ellipse(0, 0, e.R * 0.5, e.R * 0.3, 0, 0, TAM); c.fill();
        c.globalCompositeOperation = "source-over"; c.strokeStyle = "rgba(150,90,10,.55)"; c.lineWidth = 0.8;
        for (let i = 0; i < e.boy.length; i++){
          const a = i / e.boy.length * TAM, L = e.R * 0.68 * e.boy[i] * g, w = 0.09;
          if (L < 14) continue;
          c.globalAlpha = al; c.fillStyle = i % 2 ? "#ffc82e" : "#fff0a8";
          c.beginPath(); c.moveTo(Math.cos(a - w) * 6, Math.sin(a - w) * 4); c.lineTo(Math.cos(a) * L, Math.sin(a) * L * 0.55 - L * 0.25);
          c.lineTo(Math.cos(a + w) * 6, Math.sin(a + w) * 4); c.closePath(); c.fill(); c.stroke();
        }
        c.restore();
      } else if (e.tur === "simsek"){
        c.save(); c.globalAlpha = 1 - o;
        mgSimsekYolu(c, e, e.x, e.y - 4);
        c.strokeStyle = "#1f8fe0"; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = 1.2; c.stroke();
        c.restore();
      } else if (e.tur === "toz"){
        const r = e.r * k * (0.6 + 0.9 * o); c.globalAlpha = (1 - o) * 0.85;
        c.fillStyle = "#eadfc0"; c.strokeStyle = "#8c7650"; c.lineWidth = 1;
        for (let i = 0; i < 3; i++){ const ox = (i - 1) * r * 0.75, oy = -Math.abs(i - 1) * -r * 0.2 - o * 6;
          c.beginPath(); c.arc(e.x + ox, e.y + oy, r * (i === 1 ? 1 : 0.75), 0, TAM); c.fill(); c.stroke(); }
      } else if (e.tur === "kaya" || e.tur === "damla"){
        const px = e.x, py = e.y - e.z, r = e.r * k;
        c.globalAlpha = o < 0.8 ? 1 : (1 - o) / 0.2;
        if (e.tur === "kaya"){
          c.save(); c.translate(px, py); c.rotate(e.aci || 0); c.fillStyle = "#9a7a55"; c.strokeStyle = "#3b2414"; c.lineWidth = 1;
          c.beginPath(); c.ellipse(0, 0, r * 1.15, r * 0.85, 0, 0, TAM); c.fill(); c.stroke();
          c.fillStyle = "#c9a878"; c.beginPath(); c.arc(-r * 0.3, -r * 0.25, r * 0.35, 0, TAM); c.fill(); c.restore();
        } else {
          c.fillStyle = "#6cc3ef"; c.strokeStyle = "#1d4e73"; c.lineWidth = 1;
          c.beginPath(); c.arc(px, py, r * 1.1, 0, TAM); c.fill(); c.stroke();
          c.fillStyle = "#ffffff"; c.beginPath(); c.arc(px - r * 0.35, py - r * 0.35, r * 0.35, 0, TAM); c.fill();
        }
      } else if (e.tur === "dalga"){       // Gelgit Hamlesi: kahramandan yayılan dev dalga (köpüklü, dalgalı kenar)
        const r = e.R * mgEc(o / 0.75), al = o < 0.7 ? 1 : 1 - (o - 0.7) / 0.3, kal = Math.min(r, 50 + 30 * (1 - o)), N = 96;
        const kenar = (rr, faz, gen) => { const n = []; for (let i = 0; i <= N; i++){ const a = i / N * TAM, q = rr + Math.sin(a * 13 + faz) * gen + Math.sin(a * 5 - faz * 0.7) * gen * 0.6;
          n.push([Math.cos(a) * q, Math.sin(a) * q * 0.62]); } return n; };
        const dis = kenar(r, e.yas * 9, 6), ic = kenar(Math.max(0, r - kal), e.yas * 6 + 1, 4);
        c.save(); c.translate(e.x, e.y);
        const yol = (n, ters) => { const L = ters ? n.slice().reverse() : n; L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
        c.beginPath(); yol(dis); c.closePath(); yol(ic, true); c.closePath();
        const gr = c.createRadialGradient(0, 0, Math.max(1, r - kal), 0, 0, r + 6);
        gr.addColorStop(0, "rgba(120,215,235,0)"); gr.addColorStop(0.35, "rgba(70,190,225,.6)"); gr.addColorStop(0.8, "rgba(28,140,195,.92)"); gr.addColorStop(1, "rgba(14,95,138,1)");
        c.globalAlpha = al; c.fillStyle = gr; c.fill("evenodd");
        // köpük tepesi: kenar boyunca düzensiz, iç içe geçen beyaz kabarcıklar (çizgisiz)
        c.fillStyle = "rgba(255,255,255,.95)";
        for (let i = 0; i < N; i++){ const p = dis[i], q = 3 + mgRs(e.tohum + i) * 7, ic2 = 0.9 + mgRs(e.tohum + i * 3) * 0.08;
          c.beginPath(); c.arc(p[0] * ic2, p[1] * ic2 - 2, q, 0, TAM); c.fill(); }
        c.beginPath(); yol(dis); c.closePath(); c.lineWidth = 5; c.strokeStyle = "#ffffff"; c.stroke();
        c.globalAlpha = al * 0.6; c.lineWidth = 2; c.setLineDash([22, 14]); c.lineDashOffset = -e.yas * 60;
        c.beginPath(); yol(kenar(Math.max(0, r - kal * 0.5), e.yas * 5 + 2, 5)); c.closePath(); c.stroke(); c.setLineDash([]);
        c.restore();
      } else if (e.tur === "kivilcim"){
        c.globalAlpha = (1 - o) * (0.65 + 0.35 * Math.sin(e.yas * 30 + e.tohum));
        c.fillStyle = e.tohum % 3 < 1 ? "#fff6c8" : "#ffbf2e"; c.strokeStyle = "rgba(150,90,10,.6)"; c.lineWidth = 0.7;
        c.beginPath(); c.arc(e.x, e.y - e.z, 1.7 * k, 0, TAM); c.fill(); c.stroke();
      }
    }
    c.restore();
  }
  function mgCiz2BKod(c, t){   // sprite yüklenemezse kodla çizilen eski görünüş
    const m = muhafiz; if (!m || m.olu > 0) return;
    const x = m.x, y = m.y;
    if (mgHazir() && asama === "oyunda"){
      c.save(); c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4);
      c.strokeStyle = SR.altin; c.lineWidth = 3;
      c.beginPath(); c.ellipse(x, y + 2, 22 + Math.sin(t * 4) * 2, 9, 0, 0, TAM); c.stroke(); c.restore();
    }
    SANAT.golge(c, x, y + 1, 11, 4.5, 0.3);
    const yonX = Math.sin(m.yon) >= 0 ? 1 : -1;
    const f = m.adim / 6.5, sal = m.yuruyor ? Math.sin(f) : 0, zip = m.yuruyor ? Math.abs(Math.cos(f)) * 1.2 : 0;
    const sv = m.savurma > 0 ? 1 - m.savurma / 0.28 : -1;
    const sb = mgBoy(); c.save(); c.translate(x, y); c.scale(yonX * sb, sb);
    const bac = (x0, x1) => { c.lineCap = "round"; c.strokeStyle = K; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x0, 2); c.lineTo(x1, 10.5); c.stroke();
      c.strokeStyle = "#7f5f37"; c.lineWidth = 2.6; c.stroke(); };
    bac(-2.4, -2.4 - sal * 3.2); bac(2.4, 2.4 + sal * 3.2);
    c.translate(0, -zip);
    const dal = Math.sin(t * 5) * 1.5 + (m.yuruyor ? 2 : 0);
    c.beginPath(); c.moveTo(-3, -8); c.quadraticCurveTo(-10 - dal, -1, -9 - dal, 7); c.lineTo(-2, 5); c.closePath(); SANAT.boya(c, "#1c4476", 1.5);
    c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(5.2, -7); c.quadraticCurveTo(0, -9.5, -5.2, -7); c.closePath();
    SANAT.boya(c, SANAT.yatayGradyan(c, -6, 6, ["#f0c27a", "#c98a3c", "#7a4f1e"]), 1.8);
    c.beginPath(); c.rect(-6, 0.4, 12, 3); SANAT.boya(c, "#2f6fb3", 0);
    c.beginPath(); c.ellipse(-6.5, -1, 3.2, 4.6, 0, 0, TAM); SANAT.boya(c, "#2f6fb3", 1.4);
    // kılıç: savururken önden yay çizer
    c.save(); c.translate(4.5, -3); c.rotate(sv >= 0 ? -1.6 + sv * 2.6 : 0.5);
    SANAT.kalas(c, 0, 2, 0, -14, 1.2, SR.demir); c.restore();
    // sırttaki sancak
    SANAT.kalas(c, -3, 4, -4, -26, 1.1, SR.ahsap);
    c.beginPath(); c.moveTo(-4, -26); c.quadraticCurveTo(-9, -25 + dal * 0.6, -13, -23); c.lineTo(-13, -18); c.quadraticCurveTo(-9, -19 + dal * 0.6, -4, -19); c.closePath();
    SANAT.boya(c, SR.altin, 1.2);
    c.beginPath(); c.arc(0.5, -12, 5, 0, TAM); SANAT.boya(c, SR.ten[1], 1.6);
    c.beginPath(); c.arc(0.5, -12.6, 5.4, Math.PI + 0.05, TAM - 0.05); c.lineTo(6, -11.4); c.lineTo(-5, -11.4); c.closePath(); SANAT.boya(c, "#c98a3c", 1.4);
    c.fillStyle = K; c.beginPath(); c.arc(3.2, -11, 0.95, 0, TAM); c.fill();
    // savuruş yayı: kılıcın önünde parlayan hilal
    if (sv >= 0){
      const a0 = -1.35 + sv * 0.4, a1 = -1.35 + 0.7 + sv * 2.1;   // önden yukarıdan aşağı
      c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
      c.globalAlpha = 0.65 * (1 - sv * 0.7); c.strokeStyle = "#ffd27a"; c.lineWidth = 8;
      c.beginPath(); c.arc(2, -3, 12, a0, a1); c.stroke();
      c.globalAlpha = 1 - sv * 0.6; c.strokeStyle = "#fff6dc"; c.lineWidth = 3.2;
      c.beginPath(); c.arc(2, -3, 13.5, a0, a1); c.stroke();
      c.restore();
    }
    c.restore();
  }
  function mgUst2B(c, t){
    mgUstEfektCiz(c, t);
    const m = muhafiz; if (!m || (asama !== "oyunda" && asama !== "ara")) return;
    c.save();
    if (m.olu > 0){
      const x = MG_NOBET.x, y = MG_NOBET.y - 14;
      c.fillStyle = "rgba(14,39,54,.8)"; c.beginPath(); c.arc(x, y, 14, 0, TAM); c.fill();
      c.strokeStyle = "#5fd0c4"; c.lineWidth = 2.5;
      c.beginPath(); c.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + TAM * (1 - m.olu / mgDogusSure())); c.stroke();
      c.fillStyle = "#aef3ea"; c.font = "700 13px Poppins, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(Math.ceil(m.olu)), x, y + 1);
    } else {
      const o = m.can / mgCanSiniri(), g = 30, by = m.y - 52 * mgBoy() / 1.5;
      if (o < 0.999){
        c.fillStyle = "rgba(42,28,23,.75)"; c.fillRect(m.x - g / 2 - 1.5, by - 1.5, g + 3, 7);
        c.fillStyle = o > 0.35 ? "#5fd0c4" : "#e2574c"; c.fillRect(m.x - g / 2, by, g * o, 4);
      }
      if (mgHazir() && asama === "oyunda"){
        c.font = "800 12px Poppins, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "rgba(14,39,54,.9)"; c.beginPath(); c.arc(m.x + 18, by, 10, 0, TAM); c.fill();
        c.strokeStyle = SR.altin; c.lineWidth = 2; c.stroke();
        c.fillStyle = SR.altin; c.fillText("V", m.x + 18, by + 0.5);
      }
    }
    c.restore();
  }
  document.getElementById("mgBtn").addEventListener("click", (e)=>{ e.stopPropagation(); mgBasla(); });

