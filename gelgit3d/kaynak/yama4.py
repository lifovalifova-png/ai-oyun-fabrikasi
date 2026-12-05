# yap.py içinden exec ile çalışır: kısayollar (prototip)
# 1-6: kule seç; imleç haritadaysa o noktaya hemen kur. K: kale menüsü (açıkken U güçlendirir). X: seçili kuleyi sat.
# Kule düğmelerinde rakam rozeti; menüde kısayol satırı.
rep("""    // Yeni kule kur — §5 yerleşim kuralları + mendirek kaideleri
    const hata = yerlesimKontrol(p);""", """    kurNoktada(p);
  }
  function kurNoktada(p){
    // Yeni kule kur — §5 yerleşim kuralları + mendirek kaideleri
    const hata = yerlesimKontrol(p);""")
rep("""      if (n && n <= acikKuleSayisi()){ seciliKuleTipi = n - 1; kuleMenusuKapat(); hudGuncelle(); }""",
"""      if (n && n <= acikKuleSayisi()){
        seciliKuleTipi = n - 1; kuleMenusuKapat(); kaleMenuKapat(); hudGuncelle();
        if (imlec){ const once = kuleler.length; kurNoktada(imlec); if (kuleler.length === once) SES.cal("tik"); }   // imleç haritadaysa oraya kur
        else SES.cal("tik");
      }""")
rep("""    if (k === "v"){ mgBasla(); return; }""", """    if (k === "v"){ mgBasla(); return; }
    if (k === "k"){ const m = document.getElementById("kaleMenu"); if (m.classList.contains("gizli")) kaleMenuAc(); else kaleMenuKapat(); return; }
    if (k === "u" && !document.getElementById("kaleMenu").classList.contains("gizli")){ kaleGuclendir(); return; }
    if ((k === "x" || k === "delete") && seciliKule){ KM.kmSat.click(); return; }
    if (k === "escape"){ kuleMenusuKapat(); kaleMenuKapat(); return; }""")
rep("""      b.className = "kule-btn"; b.title = kuleAdi(k);""", """      b.className = "kule-btn"; b.title = kuleAdi(k) + " (" + (i + 1) + ")"; b.dataset.kisayol = i + 1;""")
rep("  /* Kale menüsü (prototip) */", """  /* Kısayol rozetleri (prototip): yalnız fareli cihazlarda */
  .kule-btn[data-kisayol]::before{content:attr(data-kisayol);position:absolute;top:-7px;left:-6px;width:19px;height:19px;border-radius:6px;
     background:#0e2736;color:#f2c14e;border:1.5px solid rgba(242,193,78,.7);font:800 11px/16px Poppins,sans-serif;text-align:center;z-index:2;}
  @media (pointer:coarse){ .kule-btn[data-kisayol]::before{display:none;} }
  .kisayol-satiri{font-size:12px;opacity:.75;margin-top:4px;}
  @media (pointer:coarse){ .kisayol-satiri{display:none;} }
  /* Kale menüsü (prototip) */""")
rep('<p class="ikincil-metin" data-i18n="oyun.ipucu2">', '<p class="ikincil-metin kisayol-satiri" data-i18n="oyun.kisayol">Kısayollar: 1-6 kule (imleç haritadaysa oraya kurar) · Q Kale Topu · V Muhafız Gözü · K Kale · U yükselt · X sat · Enter dalga · F hız · Boşluk duraklat</p>\n      <p class="ikincil-metin" data-i18n="oyun.ipucu2">')
rep('    "oyun.ipucu2": "Kaleye dokun:', '    "oyun.kisayol": "Kısayollar: 1-6 kule (imleç haritadaysa oraya kurar) · Q Kale Topu · V Muhafız Gözü · K Kale · U yükselt · X sat · Enter dalga · F hız · Boşluk duraklat",\n    "oyun.ipucu2": "Kaleye dokun:')
rep('    "oyun.ipucu2": "Tap the castle:', '    "oyun.kisayol": "Shortcuts: 1-6 tower (builds at the cursor if it is over the map) · Q Castle Cannon · V Warden\\\'s Eye · K Castle · U upgrade · X sell · Enter wave · F speed · Space pause",\n    "oyun.ipucu2": "Tap the castle:')
