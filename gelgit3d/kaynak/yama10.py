# yama10 (22.12.2026): deniz, zemin, ışık, ölüm uçuşu, Türkçe harfler, 3B kalıntıları (su.js + sim.js)
import base64 as _b, re as _re
def _yap10():
    global s
    # --- Türkçe başlık harfleri
    ek = _b.b64encode(open(KOK+'/gelgit3d/kaynak/yazi/turkce_ek.woff2','rb').read()).decode()
    i = s.index('  @font-face{')
    s = s[:i]+'  @font-face{font-family:"Lilita One";font-style:normal;font-weight:400;src:url(data:font/woff2;base64,'+ek+') format("woff2");unicode-range:U+011E-011F,U+0130,U+015E-015F;}\n'+s[i:]
    # --- su
    a = s.index('  function kostikOlustur(){'); b = s.index('  function isikOlustur(){')
    s = s[:a]+open(KOK+'/gelgit3d/kaynak/su.js',encoding='utf-8').read()+s[b:]
    a = s.index('    // ışık kırılması: aynı desen iki farklı yönde kayar'); b = s.index('    c.globalAlpha = 1;\n    c.restore();\n\n    // köpük:')
    s = s[:a]+'    suYuzeyiCiz(c, t, salinim);\n'+s[b:]
    rep('''    c.setLineDash([26, 20]); c.lineDashOffset = -t * 14;
    suYolu(c, suSeviyesi, t * 1.2 + 2, 13 - salinim * 1.4);
    c.strokeStyle = "rgba(244,251,246,.5)"; c.lineWidth = 2; c.stroke();
    c.setLineDash([]); c.lineDashOffset = 0;
''','')
    rep('''    const {cv, c} = tuvalYap(REF_W, REF_H);
    c.save(); c.transform(1, 24/1280''','''    const eskiS = S; S = Math.min(S, 1);                 // yumuşak geçiş: düşük çözünürlük yeter, bellek düşer
    const {cv, c} = tuvalYap(REF_W, REF_H); S = eskiS;
    c.save(); c.transform(1, 24/1280''')
    rep('''      c.fillStyle = "rgba(10,40,70,.16)";
      c.beginPath(); c.ellipse(x, y, 60 + r()*80, 18 + r()*20, 0, 0, TAM); c.fill();''','''      yumusakLeke(c, x, y, 90 + r()*110, 28 + r()*26, "8,38,70", 0.3);''')
    rep('''    const {cv, c} = tuvalYap(REF_W, REF_H);
    let g = c.createRadialGradient(140''','''    const eskiS = S; S = Math.min(S, 1);
    const {cv, c} = tuvalYap(REF_W, REF_H); S = eskiS;
    let g = c.createRadialGradient(140''')
    # --- zemin: yumuşak çimen lekeleri, doğal çamur kenarı
    rep('''      c.fillStyle = r() < 0.5 ? "rgba(200,208,125,.16)" : "rgba(85,100,45,.16)";
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.55, 0, 0, TAM); c.fill();''','''      if (r() < 0.5) yumusakLeke(c, x, y, rx * 1.9, rx * 1.05, "222,226,138", 0.24); else yumusakLeke(c, x, y, rx * 1.9, rx * 1.05, "74,98,42", 0.24);''')
    rep('''    c.strokeStyle = "rgba(80,60,40,.8)"; c.lineWidth = 38;
    c.beginPath(); c.moveTo(CAMUR_A.x, CAMUR_A.y); c.lineTo(CAMUR_B.x, CAMUR_B.y); c.stroke();
    c.strokeStyle = "#7a6045"; c.lineWidth = 30; c.stroke();
    c.strokeStyle = "rgba(150,122,88,.4)"; c.lineWidth = 12;
    c.beginPath(); c.moveTo(CAMUR_A.x, CAMUR_A.y - 5); c.lineTo(CAMUR_B.x, CAMUR_B.y - 5); c.stroke();''','''    const camurYol = (yk, gen, faz) => { c.beginPath();
      const kn = (x, i) => yk + Math.sin(x * 0.045 + i + faz) * gen + Math.sin(x * 0.117 + i * 2) * gen * 0.7 + Math.sin(x * 0.27 + i * 3) * gen * 0.3;
      for (let x = CAMUR_A.x; x <= CAMUR_B.x; x += 5) c.lineTo(x, CAMUR_A.y - kn(x, 0));
      for (let x = CAMUR_B.x; x >= CAMUR_A.x; x -= 5) c.lineTo(x, CAMUR_A.y + kn(x, 1.7)); c.closePath(); };
    camurYol(22, 2.4, 0); c.fillStyle = "rgba(120,92,58,.38)"; c.fill();           // ıslak kum geçişi
    camurYol(18, 2.4, 0.4); c.fillStyle = "#5d4631"; c.fill();
    camurYol(15.5, 2.2, 0.4); c.fillStyle = "#7b6046"; c.fill();
    c.save(); camurYol(15.5, 2.2, 0.4); c.clip();
    for (let x = CAMUR_A.x; x < CAMUR_B.x; x += 13){ const yy = CAMUR_A.y + (r() - 0.5) * 26;
      yumusakLeke(c, x, yy, 16 + r() * 18, 5 + r() * 5, r() < 0.5 ? "168,138,100" : "70,50,34", 0.5); }
    c.restore();
    for (let x = CAMUR_A.x + 8; x < CAMUR_B.x; x += 15 + r() * 22) tas(c, x, CAMUR_A.y + (r() < 0.5 ? -1 : 1) * (18 + r() * 4), 1.5 + r() * 2.4, 1.2 + r() * 1.5, r() < 0.5 ? "#8d7a5f" : "#a8977a");''')
    # kale gölgesi alt kenarda kesiliyordu
    rep('kaleSprite = spriteYap(w + 10, h + 14, kx + 5, ky + 5, (c)=>{','kaleSprite = spriteYap(w + 10, h + 26, kx + 5, ky + 5, (c)=>{')
    # --- katman sırası: kahraman efektleri ve sayılar karartmanın üstünde
    rep('    mgUst2B(ctx, t);\n','')
    rep('    yazilariCiz(ctx);\n    atmosferCiz(ctx, t);','    atmosferCiz(ctx, t);')
    rep('    havaCiz(ctx, t);\n    ipucuCiz(ctx, t);','    havaCiz(ctx, t);\n    mgUst2B(ctx, t);\n    yazilariCiz(ctx);\n    ipucuCiz(ctx, t);')
    rep('      else kaleCiz(ctx, t);\n    }\n','      else kaleCiz(ctx, t);\n    }\n    ucanCiz(ctx);\n')
    # --- gece / fırtına: yakın çekimde karartma hafifler, kahraman kendi ışığını taşır, ay yolu
    rep('''    c.fillStyle = tema === "gece" ? "#5767b4" : (tema === "firtina" ? "#8b97a6" : "#ffc79c");''','''    const yk = Math.min(1, Math.max(0, (mgKam.z - 1) / (MG_ZOOM - 1))), kar = (a, b) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * yk)).join(",") + ")";
    c.fillStyle = tema === "gece" ? kar([92, 108, 188], [138, 150, 214]) : (tema === "firtina" ? kar([146, 158, 174], [182, 192, 206]) : "#ffc79c");''')
    rep('''      isik(c, KALE.x, KALE.y - 6, 150, 0.5);''','''      ayYoluCiz(c, t);
      if (muhafiz && muhafiz.olu <= 0) isik(c, muhafiz.x, muhafiz.y - 10, 74, 0.34);
      isik(c, KALE.x, KALE.y - 6, 150, 0.5);''')
    # --- ölüm uçuşu
    rep('''    for (let i=0;i<9;i++) parcacikEkle("parca", h.x, h.y - 4,''','''    ucanEkle(h);
    for (let i=0;i<(h.tip.deniz ? 9 : 4);i++) parcacikEkle("parca", h.x, h.y - 4,''')
    rep('    parcaciklariGuncelle(dt);\n    if (asama','    parcaciklariGuncelle(dt); ucanGuncelle(dt);\n    if (asama')
    # --- tutulan korsan yerinde donuk durmaz, Muhafız'a hamle yapar
    rep('''  function dusmanCiz(c, d, x, y, t){
''','''  function dusmanCiz(c, d, x, y, t){
    if (d.tutuldu && muhafiz && !(d.sersem > 0)){ const yn = Math.sign(muhafiz.x - x) || 1, v = Math.pow(Math.max(0, Math.sin(t * 7 + d.faz)), 4); d.yon = yn; x += yn * (v * 7 - 2); y -= v * 2; }
''')
    # --- yakın çekimde sayılar küçülür, düşmanın dış yanına kayar
    rep('      c.save(); c.translate(y.x, y.y); c.scale(s, s);','      const yz = mgKam.z > 1.05 ? 1 / Math.pow(mgKam.z, 0.6) : 1;\n      c.save(); c.translate(y.x, y.y); c.scale(s * yz, s * yz);')
    rep('      yaziEkle(h.x, h.y-18, "-"+Math.round(hasar), "#ffd2c4");','      const yk = mgKontrol && muhafiz ? (Math.sign(h.x - muhafiz.x) || 1) * rastgele(12, 24) : 0;\n      yaziEkle(h.x + yk, h.y - (yk ? rastgele(22, 34) : 18), "-"+Math.round(hasar), "#ffd2c4");')
    rep('c.strokeStyle = "rgba(130,180,190,.28)"; c.lineWidth = 26;','c.strokeStyle = "rgba(130,180,190,.12)"; c.lineWidth = 24;')
    rep('    ipucuCiz(ctx, t);\n    onizlemeCiz(ctx, t);','    if (!mgKontrol){ ipucuCiz(ctx, t); onizlemeCiz(ctx, t); }        // yakın çekimde kule kurma işareti yok')
    # --- 3B sözleri
    rep('''"Muhafız Gözü hazır: kahramana ya da düğmeye dokun, 3B'de sen yönet", "Warden's Eye ready: tap the hero or the button to take control in 3D"''','''"Muhafız Gözü hazır: kahramana dokun", "Warden's Eye ready: tap the hero"''')
    rep('''"Muhafız Gözü hazır: V tuşu ya da kahramana tıkla, 3B'de sen yönet", "Warden's Eye ready: press V or click the hero to take control in 3D"''','''"Muhafız Gözü hazır: V'ye bas", "Warden's Eye ready: press V"''')
    for x, y in [("dolunca 3B'de onu sen yönet","dolunca onu yakından sen yönet"),("dolunca 3B\\'de onu sen yönet","dolunca onu yakından sen yönet"),("Muhafız Gözü (3B) süresi","Muhafız Gözü süresi"),("Warden's Eye (3D) lasts","Warden's Eye lasts"),("is ready, take control of him in 3D","is ready, take control of him up close"),("Warden\\'s Eye (3D) lasts","Warden\\'s Eye lasts")]: s = s.replace(x, y)
    rep('const SURUM = "1.15-p4 · 21.12.2026";','const SURUM = "1.15-p5 · 22.12.2026";')
_yap10()
