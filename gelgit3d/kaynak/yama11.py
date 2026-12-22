# yama11 (22.12.2026): korsan sprite sayfası (koş / saldır / vurul / düş) + 1.16 sürümü
def _yap11():
    global s
    # eski yağmacı görseli yerine yeni korsan (simge olarak); iskeletli üst gövde artık gereksiz
    s, n = re.subn(r'("dusman_yagmaci"\s*:\s*")data:image/webp;base64,[^"]+"', lambda m: m.group(1)+veri('korsan_simge.webp','image/webp')+'"', s); assert n == 1, n
    s, n = re.subn(r'\s*"dusman_yagmaci_ust"\s*:\s*"data:image/webp;base64,[^"]+",?', '', s); assert n == 1, n
    rep('''    "Yağmacı":      {ad:"dusman_yagmaci",  boy:31,''','''    "Yağmacı":      {ad:"dusman_yagmaci",  boy:35, atlas:true,''')
    rep('''    "Fenerci":      {ad:"dusman_yagmaci",  boy:33,''','''    "Fenerci":      {ad:"dusman_yagmaci",  boy:37, atlas:true,''')
    rep('''  function askerGorselCiz(c, d, x, y, t, dg){
''','''  /* ---------- Korsan sprite atlası: satır 0 koş, 1 saldır, 2 vurul/sersem, 3 düş (200 px kareler, ayak tabanı y=188) ---------- */
  const KR = {im: new Image(), hazir: false, h: 200, ax: 100, ay: 188, boy: 142, renk: {}};
  KR.im.onload = () => { KR.hazir = true; };
  KR.im.src = "'''+veri('korsan_atlas.webp','image/webp')+'''";
  function korsanKare(c, sat, kare, boy, yon, renk){       // (0,0) = ayak tabanı
    const k = boy / KR.boy; let im = KR.im;
    if (renk) im = KR.renk[renk] || (KR.renk[renk] = siluetYap({cv: KR.im, w: 0, h: 0, ax: 0, ay: 0}, renk).cv);
    c.save(); c.scale(yon * k, k); c.drawImage(im, kare * KR.h, sat * KR.h, KR.h, KR.h, -KR.ax, -KR.ay, KR.h, KR.h); c.restore();
  }
  function korsanCiz(c, d, x, y, t, dg){
    const yon = d.yon || 1, suda = sularAltindaMi(x, y + 8); let sat = 0, kare = Math.floor(Math.max(0, d.mesafe) / 8.5) % 4;
    if (d.vurulmaZaman > 0){ sat = 2; kare = d.vurulmaZaman > 0.07 ? 0 : 1; }
    else if (d.sersem > 0){ sat = 2; kare = 2 + Math.floor(t * 4 + d.faz) % 2; }
    else if (d.tutuldu){ const u = ((t * 7 + d.faz) % TAM) / TAM; sat = 1; kare = u < 0.1 ? 1 : u < 0.36 ? 2 : u < 0.62 ? 3 : 0; }   // hamle tepesi u=0,25
    c.fillStyle = suda ? "rgba(8,40,60,.22)" : "rgba(42,28,23,.3)";
    c.beginPath(); c.ellipse(x + 1, y + 12, d.yaricap * 0.95, d.yaricap * 0.32, 0, 0, TAM); c.fill();
    const ciz = r => korsanKare(c, sat, kare, dg.boy, yon, r);
    c.save(); c.translate(x, y + 13);
    if (suda){
      c.save(); c.beginPath(); c.rect(-60, -90, 120, 82); c.clip(); ciz(); c.restore();
      c.save(); c.beginPath(); c.rect(-60, -8, 120, 20); c.clip(); c.globalAlpha = 0.35; ciz(); c.restore();
    } else ciz();
    if (d.vurulmaZaman > 0.07){ c.globalAlpha = 0.75; ciz("#ffffff"); }
    else if (d.yavaslamaSayac > 0){ c.globalAlpha = 0.38; ciz("#16110e"); }
    c.restore();
    if (d.yavaslamaSayac > 0){ const f = (t * 2.2 + d.faz) % 1; c.fillStyle = "rgba(20,15,12,.85)"; c.beginPath(); c.ellipse(x - 3, y + f * 10, 1.6, 2.4, 0, 0, TAM); c.fill(); }
    if (suda){ c.strokeStyle = "rgba(244,251,246,.7)"; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, y + 6, d.yaricap * 1.1 + Math.sin(t * 5 + d.faz) * 1.5, d.yaricap * 0.36, 0, 0, TAM); c.stroke(); }
    canBari(c, x, y - dg.boy + 22 + d.yaricap, d);
  }
  function askerGorselCiz(c, d, x, y, t, dg){
    if (dg.atlas && KR.hazir) return korsanCiz(c, d, x, y, t, dg);
''')
    # ölünce: savrulma karesi -> yere düşüş -> yatış (atlaslı korsan havada dönmez, kendi karelerini oynar)
    rep('''    ucanlar.push({s:''','''    const kr = dg.atlas && KR.hazir;
    ucanlar.push({kr: kr,s:''')
    rep('''    if (ucanlar.length > 28)''','''    if (kr) ucanlar[ucanlar.length - 1].omur = 1.35;
    if (ucanlar.length > 28)''')
    rep('''      c.save(); c.translate(u.x, u.y - u.z - u.boy * 0.42); c.rotate(u.aci);''','''      if (u.kr){
        const sat = u.vz > 40 && !u.sek ? 0 : u.z > 3 && !u.sek ? 1 : 2, yn = u.vx > 0 ? -1 : 1;
        c.save(); c.translate(u.x, u.y - u.z + 5); if (u.z > 3) c.rotate(Math.sign(u.vx) * Math.min(0.35, u.z * 0.006));
        c.globalAlpha = a; korsanKare(c, 3, sat, u.boy, yn); if (u.yas < 0.09){ c.globalAlpha = 0.85; korsanKare(c, 3, sat, u.boy, yn, "#ffffff"); }
        c.restore(); continue;
      }
      c.save(); c.translate(u.x, u.y - u.z - u.boy * 0.42); c.rotate(u.aci);''')
    for a in ["(prototip)", "prototip: "]: s = s.replace(" "+a, "") if a[0] == "(" else s.replace(a, "")
    rep('const SURUM = "1.15-p5 · 22.12.2026";','const SURUM = "1.16 · 22.12.2026";')
_yap11()
