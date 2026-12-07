# yap.py içinden exec ile çalışır: oyun testi sonrası düzeltmeler (prototip, 05.12)
# 1) Hatalar  2) Normal sıkılaştı  3) Muhafız Gözü ödülü (ağır çekim, sayaç durur)  4) Altın devri + gelgit döngüsü

# --- 1a. Dokunma sırası: önce kule, sonra Muhafız ve kale (nöbet yerindeki kule artık seçilebilir) ---
rep("    if (mgDokun(p)) return;\n    if (kaleTiklandiMi(p)){ kaleMenuAc(); return; }\n    kaleMenuKapat();\n", "")
rep("""    for (const k of kuleler){
      if (mesafe(p,k) < 26){
        if (seciliKule === k){ kuleMenusuKapat(); return; }""", """    for (const k of kuleler){
      if (mesafe(p,k) < 26){
        kaleMenuKapat();
        if (seciliKule === k){ kuleMenusuKapat(); return; }""")
rep("""    // Açık kule kartı varken boş yere dokunmak yalnızca kartı kapatır (yanlışlıkla kule kurulmaz)
    if (seciliKule){ kuleMenusuKapat(); return; }""", """    if (mgDokun(p)){ kuleMenusuKapat(); kaleMenuKapat(); return; }
    if (kaleTiklandiMi(p)){ kaleMenuAc(); return; }
    kaleMenuKapat();
    // Açık kule kartı varken boş yere dokunmak yalnızca kartı kapatır (yanlışlıkla kule kurulmaz)
    if (seciliKule){ kuleMenusuKapat(); return; }""")

# --- 1b. Nöbet yerine ve suyun bastığı kumsala kule kurulmaz ---
rep("""    if (denizKusagindaMi(p.x, p.y)) return tx("y.deniz");""", """    if (denizKusagindaMi(p.x, p.y)) return tx("y.deniz");
    if (sularAltindaMi(p.x, p.y)) return L("Su burayı basmış: çekilince kur", "Under water now: build when the tide goes out");
    if (Math.hypot(p.x - MG_NOBET.x, p.y - MG_NOBET.y) < 36) return L("Burası Muhafız'ın nöbet yeri", "This is the Warden's post");""")

# --- 1c. Gelgit sayacı + 4c. gelgit döngüsü: her dalga bir evre (alçak → yükselen → yüksek → çekilen) ---
# Bölgede 2-3 alçak su anı olur (1., 5., 9. dalga); kayıklar yüksek ve ara evrelerde gelir.
rep("""  function asamaIndeksi(n){
    if (n < 1) n = 1;
    return (Math.floor((n - 1 + harita.gelgit.periyot - 1) / harita.gelgit.periyot) + harita.gelgit.kayma) % 4;   // prototip: ilk değişim 2. dalgada
  }
  function gelgiteKalanDalga(n){
    const p = harita.gelgit.periyot;
    if (n < 1) return p;
    return p - ((n - 1 + p - 1) % p);
  }""", """  function gelgitPeriyot(){ return 1; }      // prototip: su her dalga bir evre ilerler (gerçek döngü)
  function asamaIndeksi(n){
    if (n < 1) n = 1;
    return (Math.floor((n - 1 + gelgitPeriyot() - 1) / gelgitPeriyot()) + harita.gelgit.kayma) % 4;   // ilk değişim 2. dalgada
  }
  // Sıradaki gelgit değişimi: hangi dalgada ve kaç dalga kaldı (aradayken sıradaki dalga zaten yeni evrede)
  function gelgitSonraki(){
    const n = dalga || 0;
    let c = n + 1; while (c < n + 12 && asamaIndeksi(c) === gelgitIdx) c++;
    return {dalga: c, kalan: Math.max(1, c - n - ((araVerildi || n === 0) ? 1 : 0)), idx: asamaIndeksi(c)};
  }
  function gelgiteKalanDalga(n){ return gelgitSonraki().kalan; }""")
rep("""    yaz(E.gelgitAlt, tx("g.kalan", kalan));""", """    const gs = gelgitSonraki();
    yaz(E.gelgitAlt, kalan === 1 ? L("Sonra: ", "Next: ") + tx("g." + gs.idx) : tx("g.kalan", kalan));""")
rep("""    stil(E.gelgitSaat, "--dolu", (kalan/harita.gelgit.periyot*360) + "deg");""",
    """    stil(E.gelgitSaat, "--dolu", (Math.min(1, 1 / kalan) * 360) + "deg");""")
# 2. bölge kendi ritmiyle başlar: su ilk dalgada yükselmeye başlamış olur
rep("""{ad: "Gece Baskını", tema: "gece", gelgit: {periyot: 3, kayma: 0}, panel: "sag",""",
    """{ad: "Gece Baskını", tema: "gece", gelgit: {periyot: 3, kayma: 1}, panel: "sag",""")
# kumsal daha cazip: indirim %15 → %35
rep("""  function kumsalIndirimi(){ return Math.min(0.75, 0.15 + 0.2 * nimet("kumsal") + 0.05 * sv("gelgit")); }""",
    """  function kumsalIndirimi(){ return Math.min(0.75, 0.35 + 0.2 * nimet("kumsal") + 0.05 * sv("gelgit")); }   // prototip: %15 → %35""")

# --- 1d. Telefon: menü kaydırılabilir; kule kartı açıkken altındaki düğmeler gizlenir ---
rep("  /* Kısayol rozetleri (prototip): yalnız fareli cihazlarda */", """  /* Telefon düzeni (prototip) */
  .overlay{overflow-y:auto;align-items:flex-start;}
  .overlay > .panel{margin:auto;}
  @media (max-width:600px), (max-height:500px){
    body.km-acik #dalgaBilgi, body.km-acik #mgBtn, body.km-acik #yetenekBtn, body.km-acik #ipucu{visibility:hidden;}
  }
  /* Kısayol rozetleri (prototip): yalnız fareli cihazlarda */""")
rep("""    m.style.left = Math.round(sol) + "px"; m.style.top = Math.round(ust) + "px";
  }""", """    m.style.left = Math.round(sol) + "px"; m.style.top = Math.round(ust) + "px";
    document.body.classList.add("km-acik");
  }""")
rep("""    seciliKule = null; kartImza = "";
    KM.kuleMenu.classList.add("gizli");""", """    seciliKule = null; kartImza = "";
    KM.kuleMenu.classList.add("gizli");
    document.body.classList.remove("km-acik");""")

# --- 1e. 3B'de Boşluk duraklatır (Ağır Darbe C/Q) ---
rep("""    if (mgKontrol){ if (k === "p"){ e.preventDefault(); duraklatAyarla(!duraklatildi); } return; }""",
    """    if (mgKontrol){ if (k === "p" || k === " "){ e.preventDefault(); duraklatAyarla(!duraklatildi); } return; }""")

# --- 1f. Küçükler: sürüm satırı iki dilde aynı, YENİ rozeti 2. dalgadan sonra kalkar ---
rep('const SURUM = "1.14 · Muhafız prototipi";', 'const SURUM = "1.15-p · 05.12.2026";')
rep("""      b.btn.classList.toggle("yeni", bolge > 1 && (KULE_TIPLERI[i].acilis || 1) === bolge);""",
    """      b.btn.classList.toggle("yeni", bolge > 1 && (KULE_TIPLERI[i].acilis || 1) === bolge && dalga <= 2);""")

# --- 2. Normal sıkılaştı: kara korsanları %22 daha dayanıklı, erken çağırma ödülü %40 az ---
rep("""      maxCan: t.can*kayit.guc, can: t.can*kayit.guc,""",
    """      maxCan: t.can*kayit.guc*KARA_CAN(t), can: t.can*kayit.guc*KARA_CAN(t),""")
rep("""  function dusmanEkle(kayit){""", """  // prototip: kara korsanları %30, kayıklar %10 daha dayanıklı; fark her bölgede 0,25 artar (en çok +0,5)
  const DENGE = {bolgeCan: 0.25}; window.GELGIT_DENGE = DENGE;   // test kancası: bölge başına can artışı
  function KARA_CAN(t){ return t.reis ? 1 : (t.deniz ? 1.15 : 1.4) + DENGE.bolgeCan * Math.min(2, bolge - 1); }
  function dusmanEkle(kayit){""")
rep("""                      odulCarpani(bolge) * (1 + nimet("erken")));""",
    """                      odulCarpani(bolge) * (1 + nimet("erken")) * 0.6);   // prototip: erken çağırma ödülü %40 az""")

# --- 3. Muhafız Gözü: dünya ağır çekimde, dalga arası sayacı durur ---
rep("    birikim += gecen * oyunHizi;", "    birikim += gecen * oyunHizi * (mgKontrol ? MG_YAVAS : 1);   // Muhafız Gözü: ağır çekim")
rep("      if (!(ogr && ogr.adim < 2 && dalga === 0)) dalgaAraSayac -= dt;",
    "      if (!(ogr && ogr.adim < 2 && dalga === 0) && !mgKontrol) dalgaAraSayac -= dt;   // 3B açıkken sonraki dalga beklemede")

# --- 4. Altın: bölge devri %40, en çok 800 ---
rep("""    return Math.min(400, Math.floor(altin * 0.25 + yatirim * 0.2));""",
    """    return Math.min(600, Math.floor(altin * 0.35 + yatirim * 0.2));   // prototip: %25/400 → %35/600""")

# kule düğmesi başlığı dil değişince de kısayolu korur
rep("""    kuleButonlari.forEach((b, i) => { const ad = kuleAdi(KULE_TIPLERI[i]); b.ad.textContent = ad; b.btn.title = ad; });""",
    """    kuleButonlari.forEach((b, i) => { const ad = kuleAdi(KULE_TIPLERI[i]); b.ad.textContent = ad; b.btn.title = ad + " (" + (i + 1) + ")"; });""")

# yatay telefonda kule kartı üst çubuğun altında açılır
rep("""    ust = Math.max(8, Math.min(H - yuk - 8, ust));""",
    """    ust = Math.max(Math.min(54, H - yuk - 8), Math.min(H - yuk - 8, ust));""")

# korsan başına altın %15 az (altın fazlası)
rep("""      hiz: t.hiz, altin: Math.round(t.altin * ODUL_CARPAN * odulCarpani(bolge)),""",
    """      hiz: t.hiz, altin: Math.round(t.altin * ODUL_CARPAN * odulCarpani(bolge) * 0.85),""")

# kara dalgaları %20 kalabalık
rep("""    let karaAdet = 5 + Math.round(e * 1.6);""", """    let karaAdet = Math.round((5 + Math.round(e * 1.6)) * (n < 2 ? 1 : 1.2));   // prototip: 2. dalgadan sonra %20 kalabalık (reis dalgası da)""")
