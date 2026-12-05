# yap.py içinden exec ile çalışır: kale güçlendirme + yavaş gelgit (prototip)
kale = open(KOK + '/gelgit3d/kaynak/kale.js', encoding='utf-8').read()
rep("  // ---------- Kayıt: bölge başı kontrol noktası ----------", kale + "  // ---------- Kayıt: bölge başı kontrol noktası ----------")
rep("  const KALE = {x: 1130, y: 305};", "  const KALE = {x: 1130, y: 305};\n  var kaleSeviye = 0;                       // prototip: kale güçlendirme seviyesi (0-3)")
rep('  function canSiniri(){ return BASLANGIC_CAN + 3 * sv("sur"); }',
    '  function canSiniri(){ return BASLANGIC_CAN + 3 * sv("sur") + 5 * kaleSeviye; }')
rep('  function topYaricap(){ return TOP.yaricap * (1 + 0.15 * nimet("topGuc")); }',
    '  function topYaricap(){ return TOP.yaricap * (1 + 0.15 * nimet("topGuc")) * (1 + 0.1 * kaleSeviye); }')
rep('  function topBekleme(){ return TOP.bekleme * Math.pow(0.75, nimet("top")) * (1 - 0.08 * sv("top")); }',
    '  function topBekleme(){ return TOP.bekleme * Math.pow(0.75, nimet("top")) * (1 - 0.08 * sv("top")) * (1 - 0.1 * kaleSeviye); }')
rep('    const hasar = TOP.hasar * gucCarpani(Math.max(1, dalga)) * (1 + 0.4 * nimet("topGuc")) * (1 + 0.1 * sv("top"));',
    '    const hasar = TOP.hasar * gucCarpani(Math.max(1, dalga)) * (1 + 0.4 * nimet("topGuc")) * (1 + 0.1 * sv("top")) * (1 + 0.35 * kaleSeviye);')
rep("               kusursuz: kusursuzSayisi, zorluk: seferZorluk};",
    "               kusursuz: kusursuzSayisi, zorluk: seferZorluk, kaleSeviye: kaleSeviye};")
rep("  function seferKur(k, yaz){\n    devirAltin = 0;\n",
    "  function seferKur(k, yaz){\n    devirAltin = 0;\n    kaleSeviye = (k && k.kaleSeviye) | 0;\n")
rep("    mgGuncelle(dt);\n", "    mgGuncelle(dt);\n    kaleOklari(dt);\n")
rep("    if (mgDokun(p)) return;\n", "    if (mgDokun(p)) return;\n    if (kaleTiklandiMi(p)){ kaleMenuAc(); return; }\n    kaleMenuKapat();\n")
rep("""  function kaleCiz(c, t){
    spriteKoy(c, kaleSprite, KALE.x, KALE.y);""", """  function kaleCiz(c, t){
    spriteKoy(c, kaleSprite, KALE.x, KALE.y);
    kaleSeviyeCiz(c, t);""")
rep("  function hudGuncelle(){\n", "  function hudGuncelle(){\n    kaleMenuTazele();\n")
# gelgit: 2. dalgada başlar, geçiş 22 sn
rep("  const GECIS_SURESI   = 4;", "  const GECIS_SURESI   = 22;   // prototip: su yavaş yavaş yükselir/çekilir")
rep("""    return (Math.floor((n - 1) / harita.gelgit.periyot) + harita.gelgit.kayma) % 4;""",
    """    return (Math.floor((n - 1 + harita.gelgit.periyot - 1) / harita.gelgit.periyot) + harita.gelgit.kayma) % 4;   // prototip: ilk değişim 2. dalgada""")
rep("""    return p - ((n - 1) % p);""", """    return p - ((n - 1 + p - 1) % p);""")
rep("""      if (denizSayac<=0 && denizKuyrugu.length){""", """      if (denizSayac<=0 && denizKuyrugu.length && suSeviyesi >= 0.3){   // prototip: kayıklar su yeterince yükselince çıkar""")
# kale menüsü stili
rep("  /* Muhafız Gözü düğmesi (prototip) */", """  /* Kale menüsü (prototip) */
  #kaleMenu{position:fixed;left:max(14px,env(safe-area-inset-left));top:64px;z-index:9;width:min(300px,86vw);padding:14px 16px 14px;border-radius:16px;
            background:rgba(14,39,54,.95);border:2px solid rgba(242,193,78,.55);color:#f3ecdf;box-shadow:0 8px 24px rgba(0,0,0,.35);}
  #kaleMenu.gizli{display:none;}
  #kaleMenu h3{margin:0 0 6px;font-size:17px;} #kaleMenu p{margin:0 0 6px;font-size:13px;line-height:1.35;opacity:.9;}
  #kaleMenu #kgSonra{color:#ffe29a;opacity:1;font-weight:600;}
  #kaleMenu .btn{width:100%;margin-top:6px;}
  #kgKapat{position:absolute;right:8px;top:6px;background:none;border:0;color:#f3ecdf;font-size:22px;cursor:pointer;}
  body.mg-acik #kaleMenu, body.mg-acik #ipucu{visibility:hidden;}
  /* Muhafız Gözü düğmesi (prototip) */""")
# 3B'nin okuyacağı ek veriler
rep("hazirla: () => { mgBeklemeKalan = 0; mgDugme(); }, nobet: MG_NOBET};",
    "hazirla: () => { mgBeklemeKalan = 0; mgDugme(); }, nobet: MG_NOBET,\n    kaleSeviye: () => kaleSeviye, kaleHasar: () => KALE_KULE.toplamHasar, toplar: () => toplar, TOP: TOP, kaleGuclendir: kaleGuclendir, topAt: (x, y) => topAtesle({x: x, y: y})};")

# Tanıtım: menüde kale güçlendirme ve Muhafız anlatılır; 1000 altına ilk ulaşınca bir kez hatırlatılır
rep('<p class="ikincil-metin" data-i18n="oyun.ipucu">Kule seç, haritaya dokunup kur. Kumsal ucuzdur ama su basar; denizdeki taş kaideler hiç batmaz. Zor anda Kale Topu\'nu ateşle.</p>',
    '<p class="ikincil-metin" data-i18n="oyun.ipucu">Kule seç, haritaya dokunup kur. Kumsal ucuzdur ama su basar; denizdeki taş kaideler hiç batmaz. Zor anda Kale Topu\'nu ateşle.</p>\n      <p class="ikincil-metin" data-i18n="oyun.ipucu2">Kaleye dokun: 1000 altından başlayan güçlendirmeyle kale ok atar, top sertleşir, +5 can. Muhafız kale önünde kendi savaşır; Muhafız Gözü dolunca 3B\'de onu sen yönet.</p>')
rep('    "oyun.ipucu": "Kule seç, haritaya dokunup kur.', '    "oyun.ipucu2": "Kaleye dokun: 1000 altından başlayan güçlendirmeyle kale ok atar, top sertleşir, +5 can. Muhafız kale önünde kendi savaşır; Muhafız Gözü dolunca 3B\\\'de onu sen yönet.",\n    "oyun.ipucu": "Kule seç, haritaya dokunup kur.')
rep('    "oyun.ipucu": "Pick a tower and tap the map to build.', '    "oyun.ipucu2": "Tap the castle: upgrades from 1000 gold make it shoot arrows, hit harder with the cannon and add +5 lives. The Warden fights by the castle on his own; when Warden\\\'s Eye is ready, take control of him in 3D.",\n    "oyun.ipucu": "Pick a tower and tap the map to build.')
rep("    kaleOklari(dt);\n", "    kaleOklari(dt);\n    if (!kaleIpucu && kaleSeviye === 0 && altin >= KG.fiyat[0] && asama === \"oyunda\"){ kaleIpucu = true; uyariGoster(L(\"Kaleyi güçlendirebilirsin: kaleye dokun\", \"You can upgrade the castle: tap it\"), 3000); }\n")
