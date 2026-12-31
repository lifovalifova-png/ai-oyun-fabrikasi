# 1.17-p2: teknikler. Girdi: yama12 çıktısı. Kullanım: python3 yama13_teknik.py <girdi> <çıktı>
import sys, os
K=os.path.dirname(os.path.abspath(__file__)); s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:100],s.count(a)); s=s.replace(a,b)
rep('"1.17-p1 · 31.12.2026"','"1.17-p2 · 31.12.2026"')
rep("  /* ---------- Zemin (bir kez) ---------- */\n", open(K+'/teknik.js',encoding='utf-8').read()+"  /* ---------- Zemin (bir kez) ---------- */\n")
# çimen + bitki
rep("    for (let i = 0; i < 1000; i++){\n      const x = r() * W, y = r() * (alcakUstY(x) + 4)","    if (TK.cimen) cimenPisir(c, SANAT.rng(88), W);\n    for (let i = 0; i < (TK.cimen ? 0 : 1000); i++){\n      const x = r() * W, y = r() * (alcakUstY(x) + 4)")
rep("    // 5) Dekor: serviler,","    canliCimenKur(); bitkileriPisir(c, SANAT.rng(613), W);\n    // 5) Dekor: serviler,")
rep("    degirmenKanatlari(ctx, t);\n    camurDurumuCiz(ctx, t);","    canliCimenCiz(ctx, t);\n    degirmenKanatlari(ctx, t);\n    camurDurumuCiz(ctx, t);")
# ışık
rep('    if (tema === "gunduz") return;\n','''    if (tema === "gunduz"){                               // Rayleigh: bölge boyunca öğleden gün batımına
      if (!TK.isik) return; gunesYuk += (gunesHedef() - gunesYuk) * 0.01; if (gunesYuk > 50) return;
      c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = gunesRengi(gunesYuk); c.fillRect(0, 0, REF_W, REF_H); c.restore(); return;
    }
''')
# duraklama
rep("    for (const d of vurulan) hasarVer(d, hasar, 0);\n","    for (const d of vurulan) hasarVer(d, hasar, 0);\n    sarsintilar.push({x: b.x1, y: b.y1, t: zaman, r: 170}); if (vurulan.length) durakla(vurulan.length >= 5 ? 0.11 : 0.07, 0.5);\n")
rep("        if (h.tip.reis){ skor += 300;","        if (h.tip.reis){ durakla(0.2, 0); skor += 300;")
# kumaş
rep("    modulleriGuncelle(dt);\n    mgGuncelle(dt);","    kumasGuncelle(dt);\n    modulleriGuncelle(dt);\n    mgGuncelle(dt);")
rep("    kaleSeviyeCiz(c, t);\n    if (kaleVurus > 0)","    kaleSeviyeCiz(c, t); kumasCiz(c);\n    if (kaleVurus > 0)")
rep("        sancakCiz(c, x0 + w / 2, y0 - 34, SR.altin, t, 9);","        if (!TK.bayrak) sancakCiz(c, x0 + w / 2, y0 - 34, SR.altin, t, 9);")
rep("} else sancakCiz(c, x0 + w / 2, y0 - 6, sRenk, t, 8);","} else if (!TK.bayrak) sancakCiz(c, x0 + w / 2, y0 - 6, sRenk, t, 8);")
# izler ve mermi çizimi
rep('''  function mermiCiz(c, m, x, y){
    if (m.tur === "ok" || m.tur === "mizrak"){
      const a = Math.atan2(m.vy || 0, m.vx || 1);
      c.save();''','''  function mermiCiz(c, m, x, y){
    if (m.tur === "ok" || m.tur === "mizrak"){
      const oh = okYayi(m, x, y), z = m.izler, zn = z ? z.length : 0; izCiz(c, z, x, y - oh, m.tur);
      const a = TK.balistik && zn > 5 && Math.hypot(x - z[zn - 6], y - oh - z[zn - 5]) > 3 ? Math.atan2(y - oh - z[zn - 5], x - z[zn - 6]) : Math.atan2(m.vy || 0, m.vx || 1);
      y -= oh; c.save();''')
rep("    const kalan = Math.hypot(m.hedef.x - m.x, m.hedef.y - m.y);","    const kalan = m.bal ? 0 : Math.hypot(m.hedef.x - m.x, m.hedef.y - m.y);")
rep("    const h = 4 * tepe * p * (1 - p);","    const h = m.bal ? yukseklik(m) : 4 * tepe * p * (1 - p);")
rep('''5 - h * 0.03, 2.2, 0, 0, TAM); c.fill();
    if (m.tur === "gulle"){''','''Math.max(2, 5 - h * 0.03), 2.2, 0, 0, TAM); c.fill();
    izCiz(c, m.izler, x, y - h, m.tur);
    if (m.tur === "gulle"){''')
rep('''      c.strokeStyle = "rgba(255,226,150,.5)"; c.lineWidth = 5; c.lineCap = "round";
      const p0''','''      if (TK.iz){ const z = []; for (let i = 13; i > 0; i--){ const q = p - i * 0.022; if (q > 0) z.push(b.x0 + (b.x1 - b.x0) * q, b.y0 + (b.y1 - b.y0) * q - 600 * q * (1 - q)); } izCiz(c, z, x, y, "top"); }
      c.strokeStyle = "rgba(255,226,150," + (TK.iz ? 0 : 0.5) + ")"; c.lineWidth = 5; c.lineCap = "round";
      const p0''')
rep('''    } else ciz();
    if (d.vurulmaZaman > 0.07)''','''    } else ciz();
    if (sat === 1) pirateIz(c, ((t * 7 + d.faz) % TAM) / TAM, yon, dg.boy);
    if (d.vurulmaZaman > 0.07)''')
rep("    toplariCiz(ctx);\n    parcaciklariCiz(ctx, false);","    toplariCiz(ctx);\n    parcaciklariCiz(ctx, false); susacakCiz(ctx, t);")
rep("    ucanCiz(ctx);\n\n","    ucanCiz(ctx); saplananCiz(ctx);\n\n")
# yansıma
rep("    denizCiz(ctx, t);\n    denizYoluCiz(ctx, t);","    denizCiz(ctx, t); yansimaCiz(ctx, t);\n    denizYoluCiz(ctx, t);")
# düşman aklı
rep("    // Düşmanlar — her düşman kendi rotasında ilerler\n","    akilGuncelle(dt);\n    // Düşmanlar — her düşman kendi rotasında ilerler\n")
rep("d.mesafe += d.hiz * d.yavaslama * dt;   //","d.mesafe += d.hiz * d.yavaslama * (TK.akil && d.hizKat || 1) * dt;   //")
rep("      d.x=n.x; d.y=n.y; d.aci=n.aci;\n","      d.x=n.x; d.y=n.y; d.aci=n.aci; akilKonum(d);\n")
rep("      hasarVer(h, m.hasar * ((m.tekneBonus","      hasarVer(h, m.hasar * (TK.akil && h.siper > 0 && m.tur === \"ok\" ? SIPER_OK : 1) * ((m.tekneBonus")
rep("  function dusmanCiz(c, d, x, y, t){\n","  function dusmanCiz(c, d, x, y, t){\n    siperCiz(c, d, x, y);\n")
# mermi fiziği
rep("          mermiler.push({kule:k, x:cikX,","          mermiler.push(balistikKur({kule:k, x:cikX,")
rep("agirBonus:k.tip.agirBonus||1, uz0:uz0, vx:0, vy:0});","agirBonus:k.tip.agirBonus||1, uz0:uz0, vx:0, vy:0}));")
rep("      const m = mermiler[i];\n      if (!m.hedef ||","      const m = mermiler[i], ma = mermiAdim(m, dt);\n      if (ma !== null){ if (ma) mermiler.splice(i, 1); continue; }\n      if (!m.hedef ||")
rep("spawnSayac=0;","spawnSayac=0;",s.count("spawnSayac=0;"))
# savunma haritası
rep("      c.strokeStyle = renk; c.lineWidth = 3; c.stroke();\n      c.restore();","      const kr = TK.kapsama && kuleler.length ? kapsamaRengi(n.x, n.y) : null;\n      c.strokeStyle = kr ? kr[0] : renk; c.lineWidth = kr && kr[1] ? 4 : 3; c.stroke();\n      c.restore();")
rep("  window.GELGIT_TEST = {\n","  window.GELGIT_TEST = {\n    tk: function(ad, v){ if (ad === undefined) return Object.assign({warp: WARP.acik}, TK); return tkAyarla(ad, !!v); }, gunes: function(e){ gunesYuk = e; }, sizintiVer: function(){ return [sizintiKara, sizintiDeniz, dalga, can, altin]; },\n    fizik: function(){ return {donma: donmaSuresi, mermi: mermiler.length, saplanan: saplanan.length, siper: dusmanlar.filter(d => d.siper > 0).length}; },\n")
# panel
a=s.index("<script>// Prototip: bükmeyi açıp kapatan"); b=s.index("</script>",a)+9
s=s[:a]+open(K+'/teknik_panel.html',encoding='utf-8').read().strip()+s[b:]
open(sys.argv[2],'w',encoding='utf-8').write(s); print("yazıldı",len(s))
