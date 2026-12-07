# yap.py içinden exec ile çalışır: 2. bölgeye kimlik (prototip, 07.12)
# - Yeni korsan: Fenerci (2. bölgeden itibaren, 2. dalgadan sonra). Yanındaki korsanları iyileştirir → önce onu düşür.
# - 2. bölgenin kendi dalga ritmi: hızlı akın 2. dalgada (sert açılış), ağır 4, büyük 6, hızlı 8, reis 10.

# --- düşman tanımı ---
rep("""      {ad:"Kadırga", temel:"Kayık", olcek:1.7, can:900, hiz:46, altin:80, yaricap:26, renk:R.ahsap[1],
       deniz:true, agir:true, reis:true, bedel:5, parca:[R.ahsap[1], R.ahsap[0], R.dusman[1]]}
    ],""", """      {ad:"Kadırga", temel:"Kayık", olcek:1.7, can:900, hiz:46, altin:80, yaricap:26, renk:R.ahsap[1],
       deniz:true, agir:true, reis:true, bedel:5, parca:[R.ahsap[1], R.ahsap[0], R.dusman[1]]},
      // Prototip: 2. bölgenin korsanı. Feneriyle 75 px içindeki korsanları saniyede canlarının %5'i kadar iyileştirir.
      {ad:"Fenerci", temel:"Yağmacı", olcek:1.1, can:80, hiz:70, altin:14, yaricap:13, renk:R.dusman[1], deniz:false,
       fener:true, adimBoyu:3.6, parca:[R.koyu[1], R.dusman[1], R.ten[1]]}
    ],""")
rep('''"dus.Kadırga": "Kadırga",''', '''"dus.Kadırga": "Kadırga", "dus.Fenerci": "Fenerci",''')
rep('''"dus.Kadırga": "War Galley",''', '''"dus.Kadırga": "War Galley", "dus.Fenerci": "Lantern Bearer",''')
rep('''    "Kadırga":      {ad:"dusman_kadirga",  en:88, bakis:-1}
  };''', '''    "Kadırga":      {ad:"dusman_kadirga",  en:88, bakis:-1},
    "Fenerci":      {ad:"dusman_yagmaci",  boy:33, yuru:"kos",  adim:12}
  };''')
# vektör (simge) çizimi: Yağmacı + fener
rep("""      else if (temel === "Kalkanlı") kalkanliCiz(c, d, t);
      else yagmaciCiz(c, d, t);
    }""", """      else if (temel === "Kalkanlı") kalkanliCiz(c, d, t);
      else yagmaciCiz(c, d, t);
      if (d.tip.fener) fenerSimge(c);
    }""")
rep("""    dusmanKutu: function(tip){""", """    dusmanKutu: function(tip){   // (fener simgesi aşağıda)""")
rep("""/* ============================================================
   SES (taslak)""", """function fenerSimge(c){
  // küçük el feneri: sap, gövde, ışık
  c.save();
  const g = c.createRadialGradient(-11, -6, 1, -11, -6, 12);
  g.addColorStop(0, "rgba(255,214,120,0.85)"); g.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = g; c.beginPath(); c.arc(-11, -6, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#2b1d14"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-11, -14); c.lineTo(-11, -10); c.stroke();
  c.fillStyle = "#2b1d14"; c.fillRect(-15, -10, 8, 9);
  c.fillStyle = "#ffd36b"; c.fillRect(-13.5, -8.5, 5, 6);
  c.restore();
}

/* ============================================================
   SES (taslak)""")

# --- dalga: 2. bölgeden itibaren Fenerci karışır; 2. bölgenin ritmi farklı ---
rep("""  function dalgaKarakteri(n){ return KARAKTER[n] || "karma"; }""",
    """  const KARAKTER_2 = {2: "hizli", 4: "agir", 6: "buyuk", 8: "hizli", 10: "reis"};   // prototip: Gece Baskını ritmi
  function dalgaKarakteri(n){ return ((bolge - 1) % 3 === 1 ? KARAKTER_2[n] : KARAKTER[n]) || "karma"; }""")
rep("""    const d = {n: n, karakter: karakter, kestirme: kestirme, karaRota: karaRota, sayim: sayim,
               kara: kuyrukYap(karaGrup, karaRota, guc, 0.6, 1.5),
               deniz: kuyrukYap(denizGrup, DENIZ_YOL, guc, 2.2, 2.4)};""",
    """    const d = {n: n, karakter: karakter, kestirme: kestirme, karaRota: karaRota, sayim: sayim,
               kara: kuyrukYap(karaGrup, karaRota, guc, 0.6, 1.5),
               deniz: kuyrukYap(denizGrup, DENIZ_YOL, guc, 2.2, 2.4)};
    fenerciKat(d, n, karaAdet, karaRota, guc);""")
rep("""  function dusmanEkle(kayit){""", """  // Fenerciler kara kuyruğunun içine eşit aralıkla serpilir (ilk grubun arkasından)
  const FENERCI = DUSMAN_TIPLERI.find(t => t.fener);
  function fenerciKat(d, n, karaAdet, rota, guc){
    if (!FENERCI || bolge < 2 || n < 2 || d.karakter === "reis") return;
    const adet = Math.max(1, Math.round(karaAdet * (d.karakter === "agir" ? 0.16 : 0.1)));
    for (let i = 0; i < adet; i++){
      const yer = Math.min(d.kara.length, 3 + Math.floor((i + 1) * (d.kara.length - 3) / (adet + 1)));
      d.kara.splice(yer, 0, {tip: FENERCI, rota: rota, guc: guc, bekle: 0.5});
    }
    d.sayim[DUSMAN_TIPLERI.indexOf(FENERCI)] = adet;
  }
  let fenerSayac = 0, fenerIpucu = false;
  function fenerGuncelle(dt){
    for (const d of dusmanlar) if (d.iyi > 0) d.iyi -= dt;
    fenerSayac -= dt;
    if (fenerSayac > 0) return;
    fenerSayac = 1;
    for (const f of dusmanlar){
      if (!f.tip.fener || f.olu || f.mesafe < 0) continue;
      if (!fenerIpucu){ fenerIpucu = true; uyariGoster(L("Fenerci: yanındaki korsanları iyileştirir. Önce onu düşür!", "Lantern Bearer: heals nearby pirates. Take it down first!"), 3500); }
      for (const d of dusmanlar){
        if (d === f || d.olu || d.tip.reis || d.tip.deniz || d.can >= d.maxCan) continue;
        if (Math.hypot(d.x - f.x, d.y - f.y) > 75) continue;
        d.can = Math.min(d.maxCan, d.can + d.maxCan * 0.05); d.iyi = 0.6;
      }
      f.fenerParla = 0.35;
    }
  }
  function dusmanEkle(kayit){""")
rep("""    mgGuncelle(dt);
    kaleOklari(dt);""", """    mgGuncelle(dt);
    fenerGuncelle(dt);
    kaleOklari(dt);""")

# --- 2B çizim: fener ışığı arkada, fener ve iyileşme artısı önde ---
rep("""  function dusmanCiz(c, d, x, y, t){
    if (d.sersem > 0){ dusmanCizAsil(c, d, x, y, t); sersemCiz(c, d, x, y, t); return; }
    dusmanCizAsil(c, d, x, y, t);
  }""", """  function dusmanCiz(c, d, x, y, t){
    if (d.tip.fener) fenerIsik(c, d, x, y, t);
    dusmanCizAsil(c, d, x, y, t);
    if (d.sersem > 0) sersemCiz(c, d, x, y, t);
    if (d.tip.fener) fenerEl(c, d, x, y, t);
    if (d.iyi > 0) iyiCiz(c, d, x, y);
  }
  function fenerIsik(c, d, x, y, t){
    // iyileştirme menzili: yerde sıcak bir hale ve kesikli halka (her haritada okunur)
    const p = 0.5 + 0.5 * Math.sin(t * 5 + d.faz), parla = d.fenerParla > 0 ? 1 : 0;
    const g = c.createRadialGradient(x, y, 6, x, y, 75);
    g.addColorStop(0, "rgba(255,206,110," + (0.22 + 0.1 * parla).toFixed(2) + ")"); g.addColorStop(1, "rgba(255,190,90,0)");
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 75, 75 * 0.55, 0, 0, TAM); c.fill();
    c.save(); c.setLineDash([6, 6]); c.lineDashOffset = -t * 12;
    c.strokeStyle = "rgba(255,214,120," + (0.45 + 0.25 * p).toFixed(2) + ")"; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(x, y, 75, 75 * 0.55, 0, 0, TAM); c.stroke(); c.restore();
    if (d.fenerParla > 0) d.fenerParla -= 1 / 60;
  }
  function fenerEl(c, d, x, y, t){
    const yon = d.yon || 1, fx = x - 11 * yon, fy = y - 18 + Math.sin(t * 6 + d.faz) * 1.2;
    c.save();
    const g = c.createRadialGradient(fx, fy + 4, 1, fx, fy + 4, 10);
    g.addColorStop(0, "rgba(255,228,150,0.95)"); g.addColorStop(1, "rgba(255,200,100,0)");
    c.fillStyle = g; c.beginPath(); c.arc(fx, fy + 4, 10, 0, TAM); c.fill();
    c.strokeStyle = "#2b1d14"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, fy - 4); c.lineTo(fx, fy); c.stroke();
    c.fillStyle = "#2b1d14"; c.fillRect(fx - 4.5, fy, 9, 11);
    c.fillStyle = "#ffe08a"; c.fillRect(fx - 3, fy + 1.6, 6, 7.6);
    c.restore();
  }
  function iyiCiz(c, d, x, y){
    const a = Math.min(1, d.iyi / 0.3), yy = y - (d.yaricap || 14) * 2.2 - (0.6 - d.iyi) * 14;
    c.save(); c.globalAlpha = a; c.fillStyle = "#7ee07a"; c.strokeStyle = "#1d3a1a"; c.lineWidth = 1;
    c.fillRect(x - 1.5, yy - 5, 3, 10); c.fillRect(x - 5, yy - 1.5, 10, 3);
    c.restore();
  }""")

# gece ışık katmanı: fener parlar
rep("""        else if (d.tip.deniz) isik(c, d.x, d.y - 8, d.tip.reis ? 54 : 30, 0.38);       // kayık feneri""",
    """        else if (d.tip.deniz) isik(c, d.x, d.y - 8, d.tip.reis ? 54 : 30, 0.38);       // kayık feneri
        else if (d.tip.fener){ isik(c, d.x - 11 * (d.yon || 1), d.y - 14, 34, 0.9); isik(c, d.x, d.y, 80, 0.32 + (d.fenerParla > 0 ? 0.15 : 0)); }""")
