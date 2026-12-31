# Domain warping prototipi. Girdi: main'in gelgit/index.html'i (1.16.1). Kullanım: python3 yama12_warp.py <gelgit/index.html> <çıktı>
import sys, os
K=os.path.dirname(os.path.abspath(__file__)); s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep('const SURUM = "1.16.1 · 23.12.2026"','const SURUM = "1.17-p1 · 31.12.2026"')
rep("  /* ---------- Zemin (bir kez) ---------- */\n", open(K+'/warp.js',encoding='utf-8').read()+"  /* ---------- Zemin (bir kez) ---------- */\n")
# yol geometrisi
rep("""    for (let i = 1; i < n.length; i++) c.lineTo(n[i].x, n[i].y);
  }
  function tas(""","""    for (let i = 1; i < n.length; i++) c.lineTo(n[i].x, n[i].y);
  }
  function bukYol(c, n, kay){                 // bükülmüş yol: parçalar 6 px'te bir örneklenir; kay: merkezden yana kayma
    if (!WARP.acik && !kay) return yolYolu(c, n);
    c.beginPath();
    for (let i = 0; i < n.length - 1; i++){
      const a = n[i], b = n[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ox = -dy / L * (kay || 0), oy = dx / L * (kay || 0);
      for (let d = 0; d <= L; d += 6){ const x = a.x + dx * d / L + ox, y = a.y + dy * d / L + oy; if (i || d) c.lineTo(bukX(x, y), bukY(x, y)); else c.moveTo(bukX(x, y), bukY(x, y)); }
    }
  }
  function tas(""")
rep("""c.save(); c.translate(3, 4); yolYolu(c, n); c.strokeStyle = "rgba(42,28,23,.2)";""","""c.save(); c.translate(3, 4); bukYol(c, n); c.strokeStyle = "rgba(42,28,23,.2)";""")
rep("    yolYolu(c, n);\n    c.strokeStyle = SR.toprak[2]; c.lineWidth = 46;","    bukYol(c, n);\n    c.strokeStyle = SR.toprak[2]; c.lineWidth = 46;")
rep("c.beginPath(); c.moveTo(a.x + nx*o, a.y + ny*o); c.lineTo(b.x + nx*o, b.y + ny*o); c.stroke();","bukYol(c, [a, b], o); c.stroke();")
rep("          tas(c, px, py, 2.2 + r() * 1.8,","          tas(c, bukX(px, py), bukY(px, py), 2.2 + r() * 1.8,")
rep("const px = a.x + dx * dd / L + nx * oo, py = a.y + dy * dd / L + ny * oo;","const p0 = a.x + dx * dd / L + nx * oo, p1 = a.y + dy * dd / L + ny * oo, px = bukX(p0, p1), py = bukY(p0, p1);")
# kum
rep("    // kum taneleri\n","    if (WARP.acik) c.drawImage(warpAlanlari().kum, 0, 0, W, H);\n    // kum taneleri\n")
rep("for (let i = 0; i < 110; i++){\n      const x0","for (let i = 0; i < (WARP.acik ? 0 : 110); i++){\n      const x0")
# çimen
rep("kiyi.push([x, alcakUstY(x) + Math.sin(x * 0.13) * 1.6 + (r() - 0.5) * 2.2]);","kiyi.push([x, alcakUstY(x) + (WARP.acik ? kiyiBuk(x + 700, 40) * 1.5 + (r() - 0.5) * 1.6 : Math.sin(x * 0.13) * 1.6 + (r() - 0.5) * 2.2)]);")
rep("    for (let i = 0; i < 280; i++){\n","    if (WARP.acik) c.drawImage(warpAlanlari().cimen, 0, 0, W, H);\n    for (let i = 0; i < (WARP.acik ? 0 : 280); i++){\n")
rep("""    for (let i = 0; i < 22; i++){
      const x = r() * W, y = r() * alcakUstY(x);""","""    for (let i = 0; i < (WARP.acik ? 0 : 22); i++){
      const x = r() * W, y = r() * alcakUstY(x);""")
# su dokusu
rep("""    const eskiS = S; S = Math.min(S, 1); ""","""    if (WARP.acik) return {cv: warpAlanlari().su};
    const eskiS = S; S = Math.min(S, 1); """)
# ışık ağı
rep("const px = x + Math.sin(y * W * 3 + 1) * 7 + Math.sin((x + y) * W * 2) * 5, py = y + Math.sin(x * W * 3) * 7 + Math.cos((x - y) * W * 2) * 5;",
"""const u = x / N * 6, w = y / N * 6;
      const px = WARP.acik ? x + (wfbm(u, w, 6, 2) - 0.5) * 62 : x + Math.sin(y * W * 3 + 1) * 7 + Math.sin((x + y) * W * 2) * 5, py = WARP.acik ? y + (wfbm(u + 2.6, w + 3.4, 6, 2) - 0.5) * 62 : y + Math.sin(x * W * 3) * 7 + Math.cos((x - y) * W * 2) * 5;""")
rep("      if (!kostikDesen) kostikDesen = kostikOlustur();","""      if (!kostikDesen) kostikDesen = kostikOlustur();
      if (WARP.acik) WARP.kostik = kostikDesen; else WARP.eskiKostik = kostikDesen;
      if (WARP.acik && !WARP.dantel) WARP.dantel = dantelOlustur();""")
rep("  function kostikSer(c, olcek, dx, dy, a){","  function kostikSer(c, olcek, dx, dy, a, dantel){")
rep('const d = suDesen.d || (suDesen.d = ctx.createPattern(kostikDesen, "repeat"));','const d = dantel ? suDesen.e || (suDesen.e = ctx.createPattern(WARP.dantel, "repeat")) : suDesen.d || (suDesen.d = ctx.createPattern(kostikDesen, "repeat"));')
rep("suCizgisiY(REF_W)) - 10;","suCizgisiY(REF_W)) - 20;")
rep("    if (suHiz.kalite > 2) kostikSer(c, 1.18, -((t * 5) % 453), (t * 2.2) % 236 - 40, 0.34);",
"""    if (suHiz.kalite > 2){ if (WARP.acik) kostikSer(c, 1.05, -((t * 6) % 403.2), (t * 2.2) % 209.664 - 40, 0.48, true); else kostikSer(c, 1.18, -((t * 5) % 453), (t * 2.2) % 236 - 40, 0.34); }""")
# canlı kıyı
rep("""    for (let x = 0; x <= REF_W; x += 16){
      const y = suCizgisiYSeviye(x, sv) + Math.sin(x / 55 + t * 1.3) * 1.8 + salinim;""","""    for (let x = 0; x <= REF_W; x += WARP.acik ? 8 : 16){
      const y = suCizgisiYSeviye(x, sv) + (WARP.acik ? kiyiBuk(x, t) : Math.sin(x / 55 + t * 1.3) * 1.8) + salinim;""")
rep("const yy = x => suCizgisiY(x) + salinim + uz + ","const yy = x => suCizgisiY(x) + salinim + uz + kiyiBuk(x, t - 1.2) * 1.5 + ")
# bulut
rep("    bulut = bulutOlustur();","    bulut = WARP.acik ? warpBulut() : bulutOlustur();")
rep("  function atmosferCiz(c, t){\n    c.globalAlpha = 0.09;","  function atmosferCiz(c, t){\n    c.globalAlpha = WARP.acik ? 0.2 : 0.09;")
rep("  window.GELGIT_TEST = {\n","  window.GELGIT_TEST = {\n    warp: function(v){ return v === undefined ? WARP.acik : warpDegistir(!!v); },\n    suSabitle: function(v){ suSeviyesi = suHedef = v; islakSeviye = v; gecisKalan = 0; }, sureOlc: function(f){ const a = performance.now(); f === 'alan' ? (WARP.alan = null, warpAlanlari()) : f === 'katman' ? katmanlariHazirla() : ciz(1); return performance.now() - a; },\n")
i=s.rindex("</body>"); s=s[:i]+open(K+'/warp_dugme.html',encoding='utf-8').read()+s[i:]
open(sys.argv[2],'w',encoding='utf-8').write(s); print("yazıldı",len(s))
