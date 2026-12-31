  /* ============================================================
     TEKNİKLER (prototip 1.17-p2): her biri panelden tek tek açılıp kapanır
     ============================================================ */
  const TK = {cimen: true, isik: true, vurus: true, bayrak: true, bitki: true, iz: true, yansima: true, akil: true, balistik: true, kapsama: true};
  if (/[?&]tk=0\b/.test(location.search)) for (const k in TK) TK[k] = false;
  function tkAyarla(ad, v){
    if (ad === "warp") return warpDegistir(v);
    TK[ad] = v;
    if (ad === "cimen" || ad === "bitki") katmanlariHazirla();
    if (ad === "akil") for (const d of dusmanlar) d.siper = d.kos = 0;
    return v;
  }

  /* ---------- 1) Bezier çimen: sabit öbekler zemine pişer, canlı öbekler rüzgârda eğilir ---------- */
  let CANLI_CIMEN = [];
  const sarsintilar = [];                               // patlama rüzgârı {x, y, t, r}
  function otYaprak(c, x, y, en, boy, eg){              // tabanı kalın, ucu sivri, iki kübik eğrili yaprak
    const ux = x + eg, uy = y - boy + Math.abs(eg) * 0.35;
    c.moveTo(x - en, y);
    c.bezierCurveTo(x - en * 0.8, y - boy * 0.4, x + eg * 0.35 - en * 0.5, y - boy * 0.8, ux, uy);
    c.bezierCurveTo(x + eg * 0.35 + en * 0.7, y - boy * 0.72, x + en * 0.9, y - boy * 0.35, x + en, y);
  }
  function cimenPisir(c, r, W){
    const renk = ["#5f7532", "#748b3d", "#a9b75a", "#cdd283"], yol = renk.map(() => new Path2D());
    for (let i = 0; i < 1500; i++){
      const x = r() * W, y = r() * (alcakUstY(x) + 3), sik = wfbm(x / 120 + 50, y / 80 + 9, 64, 2);
      if (r() > (sik - 0.22) * 2.1) continue;             // sık ve seyrek bölgeler
      const n = 3 + (r() * 3 | 0), b = 4 + r() * 4.5;
      for (let j = 0; j < n; j++) otYaprak(yol[r() < 0.6 ? (r() < 0.5 ? 0 : 1) : (r() < 0.6 ? 2 : 3)], x + (j - n / 2) * 1.7, y + r() * 1.2, 0.55 + r() * 0.35, b * (0.65 + r() * 0.5), (j - (n - 1) / 2) * 1.5 + (r() - 0.5) * 2);
    }
    renk.forEach((k, i) => { c.fillStyle = k; c.globalAlpha = 0.82; c.fill(yol[i]); }); c.globalAlpha = 1;
  }
  function canliCimenKur(){
    const r = SANAT.rng(404 + (bolge || 1)); CANLI_CIMEN = [];
    for (let i = 0; i < 900 && CANLI_CIMEN.length < 150; i++){
      const x = 10 + r() * (REF_W - 20), y = 14 + r() * (alcakUstY(x) - 24);
      if (yolaYakinMi({x: x, y: y}, 32) || (x > 1010 && y > 120)) continue;
      const n = 4 + (r() * 3 | 0), y2 = [];
      for (let j = 0; j < n; j++) y2.push([(j - (n - 1) / 2) * 2.1, 9 + r() * 7, (j - (n - 1) / 2) * 1.6 + (r() - 0.5) * 2, r() < 0.55 ? 0 : (r() < 0.6 ? 1 : 2), 0.8 + r() * 0.5]);
      CANLI_CIMEN.push({x: x, y: y, y2: y2, e: 0});
    }
    CANLI_CIMEN.sort((a, b) => a.y - b.y);
  }
  const OT_RENK = ["#5d7431", "#86993f", "#c3cb74"];
  function canliCimenCiz(c, t){
    if (!TK.cimen || suHiz.kalite < 1) return;
    const guc = harita.tema === "firtina" ? 2.3 : 1, yol = [new Path2D(), new Path2D(), new Path2D()];
    for (let i = sarsintilar.length - 1; i >= 0; i--) if (zaman - sarsintilar[i].t > 0.9 || zaman < sarsintilar[i].t) sarsintilar.splice(i, 1);
    for (const o of CANLI_CIMEN){
      let e = ((wn(o.x / 150 - t * 0.75, o.y / 90 + t * 0.12, 64) - 0.32) * 9 + Math.sin(t * 3.1 + o.x * 0.05) * 0.7) * guc;   // haritada ilerleyen esinti
      for (const d of dusmanlar){ const dx = o.x - d.x, dy = o.y - d.y - 10; if (dx * dx + dy * dy * 3 < 420) e += (dx >= 0 ? 1 : -1) * 5; }
      for (const s of sarsintilar){ const dx = o.x - s.x, u = Math.hypot(dx, (o.y - s.y) * 1.5), q = zaman - s.t; if (u < s.r) e += Math.sign(dx || 1) * 13 * (1 - u / s.r) * Math.exp(-q * 3.5) * Math.cos(q * 13); }
      o.e += (Math.max(-12, Math.min(12, e)) - o.e) * 0.25;
      for (const b of o.y2) otYaprak(yol[b[3]], o.x + b[0], o.y, b[4], b[1], b[2] + o.e * b[1] / 13);
    }
    for (let i = 0; i < 3; i++){ c.fillStyle = OT_RENK[i]; c.fill(yol[i]); }
  }

  /* ---------- 2) Rayleigh saçılması: güneş alçaldıkça ışık havada daha uzun yol alır, mavisi saçılır ---------- */
  let gunesYuk = 58;
  function gunesHedef(){ const n = Math.max(1, Math.min(10, (dalga || 0) + (araVerildi ? 1 : 0))); return 58 - 50 * Math.pow((n - 1) / 9, 1.1); }
  function gunesRengi(e){
    const kutle = 1 / (Math.sin(e * Math.PI / 180) + 0.50572 * Math.pow(e + 6.07995, -1.6364));     // hava kütlesi (Kasten-Young)
    const g = [0.65, 0.55, 0.45].map(l => Math.exp(-0.008735 * Math.pow(l, -4.08) * (kutle - 1.18)));  // λ^-4 yasası, öğlene göre
    const o = g.map((v, i) => 0.72 * v / g[0] + 0.28 * [0.94, 0.95, 1][i]), m = Math.max(...o);         // kalan pay: gökyüzünün dağınık ışığı
    return "rgb(" + o.map(v => Math.round(255 * Math.min(1, v / m))).join(",") + ")";
  }

  /* ---------- 3) Vuruş duraklaması ---------- */
  let sonDurak = -9;
  function durakla(sn, ara){
    if (!TK.vurus || mgKontrol || zaman - sonDurak < ara) return;
    sonDurak = zaman; donmaSuresi = Math.max(donmaSuresi, sn / Math.sqrt(oyunHizi));
  }

  /* ---------- 4) Konum tabanlı dinamik: kale sancağı kumaş gibi dalgalanır ---------- */
  const KUMAS = {N: 10, M: 6, a: 3.7, p: null, x: 1171, y: 158};
  function kumasGuncelle(dt){
    const K = KUMAS, N = K.N, M = K.M, s = kaleSeviye, y = (s >= 3 ? 95 : s >= 2 ? 123 : 160) - 34;
    if (!TK.bayrak) return;
    if (!K.p || K.y !== y){ K.y = y; K.p = []; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) K.p.push({x: K.x - i * K.a, y: y + j * K.a, z: Math.sin(i) * 0.5, X: K.x - i * K.a, Y: y + j * K.a, Z: 0}); }
    const g = (harita.tema === "firtina" ? 2 : 1) * (0.85 + 0.7 * wn(zaman * 0.45, 3, 64)), vur = kaleVurus > 0.4 ? 260 : 0;
    for (let j = 0; j < M; j++) for (let i = 1; i < N; i++){
      const p = K.p[j * N + i], vx = (p.x - p.X) * 0.975, vy = (p.y - p.Y) * 0.975, vz = (p.z - p.Z) * 0.975;
      p.X = p.x; p.Y = p.y; p.Z = p.z;
      const dal = wn(i * 0.33 - zaman * 3.4, j * 0.2 + zaman * 0.6, 64) - 0.5;
      p.x += vx - 520 * g * dt * dt; p.y += vy + (70 + dal * 60 * g) * dt * dt; p.z += vz + (dal * 1150 * g + vur * (Math.random() - 0.5) * 9) * dt * dt;
    }
    const bag = (p, q, L, wp, wq) => { const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, u = Math.hypot(dx, dy, dz) || 1, k = (u - L) / u / (wp + wq || 1); p.x += dx * k * wp; p.y += dy * k * wp; p.z += dz * k * wp; q.x -= dx * k * wq; q.y -= dy * k * wq; q.z -= dz * k * wq; };
    for (let n = 0; n < 6; n++) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++){          // uzaklık kısıtları
      const p = K.p[j * N + i]; if (i + 1 < N) bag(p, K.p[j * N + i + 1], K.a, i ? 1 : 0, 1); if (j + 1 < M && i) bag(p, K.p[(j + 1) * N + i], K.a, 1, 1);
    }
  }
  function kumasCiz(c){
    const K = KUMAS, N = K.N, M = K.M; if (!TK.bayrak || !K.p) return;
    const nk = (i, j) => { const p = K.p[j * N + i]; return [p.x + p.z * 0.22, p.y + p.z * 0.3]; }, altinMi = kaleSeviye >= 3, ton = altinMi ? [226, 172, 60] : [47, 111, 179];
    SANAT.kalas(c, K.x, K.y + 36, K.x, K.y - 5, 1.5, SR.ahsap);
    c.beginPath(); c.arc(K.x, K.y - 6, 2.4, 0, TAM); SANAT.boya(c, SR.altin, 1.1);
    const cev = () => { c.beginPath(); for (let i = 0; i < N; i++) c.lineTo(...nk(i, 0)); for (let j = 1; j < M; j++) c.lineTo(...nk(N - 1, j)); for (let i = N - 2; i >= 0; i--) c.lineTo(...nk(i, M - 1)); c.closePath(); };
    cev(); c.strokeStyle = SANAT.K; c.lineWidth = 2.6; c.lineJoin = "round"; c.stroke(); c.fillStyle = "rgb(" + ton + ")"; c.fill();
    for (let i = 0; i + 1 < N; i++){                       // kıvrım gölgesi: komşu sütunların derinlik farkı
      const f = Math.max(-1, Math.min(1, (K.p[2 * N + i + 1].z - K.p[2 * N + i].z) / 2.6)); if (Math.abs(f) < 0.08) continue;
      c.beginPath(); c.moveTo(...nk(i, 0)); c.lineTo(...nk(i + 1, 0)); for (let j = 1; j < M; j++) c.lineTo(...nk(i + 1, j)); for (let j = M - 1; j > 0; j--) c.lineTo(...nk(i, j)); c.closePath();
      c.fillStyle = f > 0 ? "rgba(255,255,255," + (f * 0.32).toFixed(2) + ")" : "rgba(10,20,40," + (-f * 0.38).toFixed(2) + ")"; c.fill();
    }
    c.beginPath(); for (let i = 1; i < N - 1; i++){ const a = nk(i, 2), b = nk(i, 3), y = (a[1] + b[1]) / 2 + Math.sin(i * 1.55) * 2; i > 1 ? c.lineTo((a[0] + b[0]) / 2, y) : c.moveTo((a[0] + b[0]) / 2, y); }
    c.strokeStyle = altinMi ? "#fff3c4" : SR.altin; c.lineWidth = 2; c.stroke();      // arma: altın dalga
  }

  /* ---------- 5) L-system: maki, kıyı otu ve deniz bitkisi aynı dilbilgisinden büyür ---------- */
  function lDizi(aks, kural, n, r){ let s = aks; while (n--) { let o = ""; for (const h of s){ const k = kural[h]; o += k ? k[(r() * k.length) | 0] : h; } s = o; } return s; }
  function lBitki(c, x, y, tur, r, boy){
    const T = {maki: {k: {X: ["F[+X][-X]FX", "F[-X]F[+X]X", "F[+X]F[-X]+X"], F: ["FF", "F"]}, n: 4, a: 0.46, g: 2.2, dal: "#6d4a2c", yap: ["#4d6a33", "#6f8f42", "#9fb65a"], r: 2.5},
      kiyi: {k: {X: ["F[+X]F[-X]X", "F[-X][+X]FX"], F: ["F", "FF"]}, n: 3, a: 0.38, g: 1.3, dal: "#7f8a4a", yap: ["#a9ad62", "#c9c07a"], r: 1.3},
      yosun: {k: {X: ["F[+X]FX", "F[-X]FX", "F[+X][-X]X"], F: ["F", "FF"]}, n: 4, a: 0.3, g: 1.9, dal: "#3f7a5a", yap: ["#4f9468", "#66a877"], r: 1.5}}[tur];
    const s = lDizi("X", T.k, T.n, r), sg = [], yp = [], yig = []; let px = 0, py = 0, a = -Math.PI / 2, d = 0, enY = 1;
    for (const h of s){
      if (h === "F"){ const q = a + (r() - 0.5) * 0.18, nx = px + Math.cos(q), ny = py + Math.sin(q); sg.push([px, py, nx, ny, d]); px = nx; py = ny; enY = Math.max(enY, -py); }
      else if (h === "+") a += T.a * (0.7 + r() * 0.6); else if (h === "-") a -= T.a * (0.7 + r() * 0.6);
      else if (h === "[") { yig.push([px, py, a, d]); d++; } else if (h === "]"){ yp.push([px, py]); [px, py, a, d] = yig.pop(); }
    }
    yp.push([px, py]); const o = boy / enY;
    c.save(); c.translate(x, y); c.lineCap = "round";
    if (tur !== "yosun"){ c.fillStyle = "rgba(42,28,23,.2)"; c.beginPath(); c.ellipse(boy * 0.12, 1, boy * 0.42, boy * 0.12, 0, 0, TAM); c.fill(); }
    if (tur === "maki"){ c.fillStyle = "rgba(38,40,22,.85)"; for (const p of yp){ c.beginPath(); c.arc(p[0] * o, p[1] * o, T.r + 1.1, 0, TAM); c.fill(); } }
    for (const g of sg){ c.strokeStyle = T.dal; c.lineWidth = Math.max(0.6, T.g * Math.pow(0.66, g[4])); c.beginPath(); c.moveTo(g[0] * o, g[1] * o); c.lineTo(g[2] * o, g[3] * o); c.stroke(); }
    yp.forEach((p, i) => { c.fillStyle = T.yap[Math.min(T.yap.length - 1, (r() * T.yap.length) | 0)]; c.beginPath(); c.ellipse(p[0] * o, p[1] * o, T.r, T.r * 0.72, r() * 3, 0, TAM); c.fill(); });
    c.restore();
  }
  function bitkileriPisir(c, r, W){
    if (!TK.bitki) return; const yer = [];
    const ekle = (tur, adet, yf, boy, aralik) => { for (let i = 0, n = 0; i < adet * 14 && n < adet; i++){ const x = 14 + r() * (W - 28), y = yf(x);
      if (yolaYakinMi({x: x, y: y}, 40) || (x > 1000 && y > 110 && y < 380) || yer.some(p => Math.hypot(p[0] - x, p[1] - y) < aralik)) continue; yer.push([x, y]); n++; yer[yer.length - 1].push(tur, boy * (0.8 + r() * 0.45)); } };
    ekle("yosun", 20, x => alcakAltY(x) + 14 + r() * 120, 26, 46); ekle("maki", 15, x => 34 + r() * (alcakUstY(x) - 60), 27, 70); ekle("kiyi", 12, x => alcakUstY(x) + 12 + r() * 10, 15, 54);
    yer.sort((a, b) => a[1] - b[1]); for (const p of yer) lBitki(c, p[0], p[1], p[2], r, p[3]);
  }

  /* ---------- 6) Silah izi: merminin son konumlarından sivrilen şerit ---------- */
  const IZ = {ok: ["rgba(255,250,232,.5)", 1.5, 8], mizrak: ["rgba(150,214,255,.6)", 3.6, 12], gulle: ["rgba(92,78,64,.42)", 4.6, 13], zift: ["rgba(20,14,10,.62)", 3.6, 9], top: ["rgba(255,196,110,.6)", 6.5, 14]};
  function izEkle(m, x, y, tur){ const z = m.izler || (m.izler = []); z.push(x, y); if (z.length > IZ[tur][2] * 2) z.splice(0, 2); }
  function izCiz(c, z, x, y, tur){
    if (!TK.iz || !z || z.length < 4) return;
    const q = z.concat([x, y]), n = q.length / 2, sag = [];
    c.beginPath();
    for (let i = 0; i < n; i++){
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = q[b * 2] - q[a * 2], dy = q[b * 2 + 1] - q[a * 2 + 1], u = Math.hypot(dx, dy) || 1, w = IZ[tur][1] * i / (n - 1);
      c.lineTo(q[i * 2] - dy / u * w, q[i * 2 + 1] + dx / u * w); sag.push(q[i * 2] + dy / u * w, q[i * 2 + 1] - dx / u * w);
    }
    for (let i = n - 1; i >= 0; i--) c.lineTo(sag[i * 2], sag[i * 2 + 1]);
    c.closePath(); c.fillStyle = IZ[tur][0]; c.fill();
  }
  function pirateIz(c, u, yon, boy){                    // tuttuğu Muhafız'a pala sallayan korsanın kısa hilali
    if (!TK.iz || u < 0.1 || u > 0.42) return; const p = (u - 0.1) / 0.32, r = boy * 0.5;
    c.save(); c.scale(yon, 1); c.translate(boy * 0.12, -boy * 0.42); c.globalAlpha = 0.75 * (1 - p);
    c.beginPath(); c.arc(0, 0, r, -1.5 + p * 0.6, 0.5 + p * 0.5); c.arc(-2.5, 0, r * 0.74, 0.5 + p * 0.5, -1.5 + p * 0.6, true); c.closePath(); c.fillStyle = "#f4fbff"; c.fill(); c.restore();
  }

  /* ---------- 7) Düzlemsel yansıma: görüntü su çizgisinde ters çevrilir, dilimler dalgayla kayar ---------- */
  function yansit(c, sp, x, y, ySu, a, t, dilim){
    const h = sp.h / dilim, H = sp.cv.height / dilim, yy = y - sp.ay - ySu;
    c.save(); c.translate(0, ySu); c.scale(1, -0.58); c.globalAlpha = a;
    for (let i = 0; i < dilim; i++){
      const uz = -(yy + (i + 0.5) * h); if (uz < -4) continue;              // su çizgisinin altında kalan parça yansımaz
      c.drawImage(sp.cv, 0, i * H, sp.cv.width, H, x - sp.ax + Math.sin(t * 2.1 + uz * 0.14 + x) * (0.6 + uz * 0.022), yy + i * h, sp.w, h + 0.7);
    }
    c.restore();
  }
  function yansimaCiz(c, t){
    if (!TK.yansima || suHiz.kalite < 2) return;
    c.save(); suYolu(c, suSeviyesi, t, 2); c.lineTo(REF_W, REF_H + 10); c.lineTo(0, REF_H + 10); c.closePath(); c.clip();
    const ka = wYum(0.5, 0.95, suSeviyesi);                                 // yüksek suda deniz surun dibine gelir, kale görünür
    if (ka > 0.02) yansit(c, kaleSprite, KALE.x, KALE.y, Math.max(suCizgisiY(KALE.x), KALE.y + 34), 0.4 * ka, t, 9);
    for (const m of MENDIREKLER){ if (!sularAltindaMi(m.x, m.y + 22)) continue; yansit(c, kaideSprite, m.x, m.y, m.y + 25, 0.3, t, 3); if (m.kule) yansit(c, kuleSpriteAl(m.kule), m.kule.x, m.kule.y, m.y + 25, 0.36, t, 5); }
    for (const d of dusmanlar){
      if (!d.tip.deniz) continue; const dg = dusmanGorselAl(d.tip); if (!dg) continue;
      const s = dusmanSpriteAl(d, 0, (Math.cos(d.aci) >= 0 ? 1 : -1) * dg.bakis, ""), x = d._ix || d.x, y = d._iy || d.y; yansit(c, s, x, y, y + s.gh * 0.3, 0.38, t, 4);
    }
    c.restore();
  }

  /* ---------- 8) Düşman aklı: yürü · siper al · son koşu, bir de birbirine çarpmama ---------- */
  let akilSayac = 0, siperIpucu = false;
  const SIPER_OK = 0.75;                                 // siperdekine ok hasarı
  function akilGuncelle(dt){
    if (!TK.akil) return;
    akilSayac -= dt; const karar = akilSayac <= 0; if (karar) akilSayac = 0.1;
    const duzen = bolge > 1 || dalga >= 4;
    for (const d of dusmanlar){
      if (d.tip.deniz) continue;
      if (d.seritHedef === undefined) d.serit = d.seritHedef = d.tip.reis ? 0 : (d.faz / 6.28 - 0.5) * 11;
      if (d.siper > 0) d.siper -= dt;
      if (karar && !d.tip.reis){
        let it = 0, once = null, ara = 1e9;
        for (const o of dusmanlar){
          if (o === d || o.rota !== d.rota || o.tip.deniz) continue; const f = o.mesafe - d.mesafe;
          if (Math.abs(f) < 17 && !o.tip.reis){ const y = d.serit - (o.serit || 0); it += (y || d.faz - o.faz) > 0 ? 1.3 : -1.3; }
          if (o.tip.agir && !o.tip.reis && f > 0 && f < 56 && f < ara){ ara = f; once = o; }
        }
        d.seritHedef = Math.max(-10, Math.min(10, d.seritHedef * 0.96 + it));
        d.hizKat = 1;
        if (!d.tip.agir && duzen && once && (d.siperSure || 0) < 4){           // en çok 4 sn kalkanın arkasında kalır
          d.siper = 0.25; d.siperSure = (d.siperSure || 0) + 0.1; if (ara < 26) d.hizKat = Math.min(1, once.hiz * (once.sersem > 0 || once.tutuldu ? 0 : once.yavaslama) / d.hiz);
          if (!siperIpucu && !ogr){ siperIpucu = true; uyariGoster(L("Kalkan düzeni: arkadakilere ok az işler. Mancınıkla dağıt!", "Shield wall: arrows do little to those behind. Break it with a Catapult!"), 3600); }
        } else if (!d.tip.agir && !d.tip.fener && d.can < d.maxCan * 0.3){ d.hizKat = 1.15; d.kos = 1; }     // yaralı yağmacı kaleye atılır; zift durdurur
      }
      d.serit += (d.seritHedef - d.serit) * Math.min(1, dt * 3);
      const nx = -Math.sin(d.aci), ny = Math.cos(d.aci); if (d.nx === undefined){ d.nx = nx; d.ny = ny; }
      const q = Math.min(1, dt * 7); d.nx += (nx - d.nx) * q; d.ny += (ny - d.ny) * q;
      if (d.kos && d.hizKat > 1 && Math.random() < dt * 9) parcacikEkle("toz", d.x - Math.cos(d.aci) * 8, d.y + 11, 0, -6, 0.4, 4, null);
    }
  }
  function akilKonum(d){ if (TK.akil && d.serit !== undefined && !d.tip.deniz){ d.x += d.nx * d.serit; d.y += d.ny * d.serit; } }
  function siperCiz(c, d, x, y){
    if (!TK.akil || !(d.siper > 0)) return;
    c.save(); c.translate(x - 13 * (d.yon || 1), y - 20); c.beginPath(); c.moveTo(-4.5, -5); c.lineTo(4.5, -5); c.lineTo(4.5, 0.5); c.quadraticCurveTo(4, 5, 0, 7); c.quadraticCurveTo(-4, 5, -4.5, 0.5); c.closePath();
    SANAT.boya(c, "#8fb3cf", 1.4); c.fillStyle = "#f3ecdf"; c.fillRect(-0.8, -3, 1.6, 7); c.fillRect(-3, -0.8, 6, 1.6); c.restore();
  }

  /* ---------- 9) Mermi fiziği: gülle ve zift yerçekimiyle uçar, hedefin varacağı yere atılır, her zaman yere düşer ---------- */
  const YERCEKIMI = 780, saplanan = [];
  function varis(h, sn){                                // hedef sn saniye sonra yolun neresinde olur
    if (h.tutuldu) return {x: h.x, y: h.y}; const s = Math.max(0, sn - Math.max(0, h.sersem || 0));
    const n = rotaNoktasi(h.rota, Math.min(h.rota.toplam, h.mesafe + h.hiz * h.yavaslama * (TK.akil && h.hizKat || 1) * s)), b = TK.akil && !h.tip.deniz && h.serit || 0;
    return {x: n.x - Math.sin(n.aci) * b, y: n.y + Math.cos(n.aci) * b};
  }
  function balistikKur(m){
    if (!TK.balistik || (m.tur !== "gulle" && m.tur !== "zift")) return m;
    let p = m.hedef, sn = 0; for (let i = 0; i < 4; i++){ sn = Math.max(0.3, Math.hypot(p.x - m.x, p.y - m.y) / m.hiz); p = varis(m.hedef, sn); }
    m.bal = {x0: m.x, y0: m.y, x1: p.x, y1: p.y, sn: sn, yas: 0}; return m;
  }
  function yukseklik(m){ const b = m.bal; return b ? 0.5 * YERCEKIMI * b.yas * (b.sn - b.yas) : 0; }     // z = v0·t − ½gt²
  function okYayi(m, x, y){ if (!TK.balistik || !m.uz0) return 0; const k = m.hedef || m.sonYer; if (!k) return 0; const p = Math.max(0, Math.min(1, 1 - Math.hypot(k.x - x, k.y - y) / m.uz0)); return Math.min(15, m.uz0 * 0.1) * 4 * p * (1 - p); }
  function mermiAdim(m, dt){                             // true: mermi bitti · false: uçuyor · null: eski güdümlü yol
    if (m.bal){
      const b = m.bal; b.yas += dt; const p = Math.min(1, b.yas / b.sn); m.x = b.x0 + (b.x1 - b.x0) * p; m.y = b.y0 + (b.y1 - b.y0) * p; izEkle(m, m.x, m.y - yukseklik(m), m.tur);
      if (p < 1) return false;
      let en = null, u = m.tur === "gulle" ? m.alan : 24; for (const d of dusmanlar){ const q = Math.hypot(d.x - m.x, d.y - m.y); if (q <= u){ if (m.tur === "gulle"){ en = d; break; } u = q; en = d; } }
      if (m.tur === "gulle"){
        const once = oldurulen; for (const h of dusmanlar.filter(d => Math.hypot(d.x - m.x, d.y - m.y) <= m.alan)) hasarVer(h, m.hasar * (h.tip.deniz ? m.tekneBonus : 1), 0, false, m.kule);
        sarsintilar.push({x: m.x, y: m.y, t: zaman, r: 90}); if (oldurulen - once >= 2) durakla(0.04, 2.5);
      } else if (en) hasarVer(en, m.hasar, m.yavaslat, false, m.kule);
      vurusEfekti(m, {tip: {deniz: sularAltindaMi(m.x, m.y)}}); SES.cal(m.tur === "gulle" ? "gulleVur" : "ziftVur"); return true;
    }
    if (TK.iz && m.vx) izEkle(m, m.x, m.y - okYayi(m, m.x, m.y), m.tur === "mizrak" ? "mizrak" : "ok");
    if (!TK.balistik) return null;
    if (m.hedef && !m.hedef.olu && m.hedef.can > 0){ m.sonYer = {x: m.hedef.x, y: m.hedef.y}; return null; }
    if (!m.sonYer) return true;                           // hedefi yolda ölen ok yok olmaz: yoluna devam eder, önüne çıkana ya da yere saplanır
    m.hedef = null; const s = m.sonYer, dx = s.x - m.x, dy = s.y - m.y, u = Math.hypot(dx, dy) || 1, g = Math.min(u, m.hiz * dt); m.vx = dx / u; m.vy = dy / u; m.x += m.vx * g; m.y += m.vy * g;
    for (const d of dusmanlar) if (Math.hypot(d.x - m.x, d.y - m.y) < 13){ m.hedef = d; vurus(m, d); return true; }
    if (u > 5) return false;
    if (!sularAltindaMi(m.x, m.y)){ saplanan.push({x: m.x, y: m.y + 6, a: Math.atan2(m.vy + 0.7, m.vx), t: zaman, b: m.tur === "mizrak" ? 1.6 : 1}); if (saplanan.length > 40) saplanan.shift(); }
    else parcacikEkle("halka", m.x, m.y, 0, 0, 0.4, 14, SR.kopuk);
    return true;
  }
  function saplananCiz(c){
    for (let i = saplanan.length - 1; i >= 0; i--){ const o = saplanan[i], q = zaman - o.t; if (q > 4 || q < 0){ saplanan.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.min(1, (4 - q) * 1.2); c.translate(o.x, o.y); c.rotate(o.a + Math.sin(q * 60) * 0.12 * Math.exp(-q * 9)); c.scale(o.b, o.b);
      c.strokeStyle = "rgba(42,28,23,.9)"; c.lineWidth = 2.6; c.lineCap = "round"; c.beginPath(); c.moveTo(-13, 0); c.lineTo(0, 0); c.stroke(); c.strokeStyle = SR.ahsap[0]; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = "#fbf5ea"; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-14, -3); c.lineTo(-12, 0); c.lineTo(-14, 3); c.closePath(); c.fill(); c.restore(); }
  }

  /* ---------- 10) Strateji önerisi: gelecek suya göre savunma haritası ---------- */
  let kapsamaIpucu = false;
  function susacakMi(k){ return !k.mendirek && k.y > suCizgisiYSeviye(k.x, suHedef) && !nimet("batik"); }
  function kapsamaRengi(x, y, deniz){                    // [renk, savunmasız mı]
    let p = 0; for (const k of kuleler){ if (susacakMi(k)) continue; if (Math.hypot(k.x - x, k.y - y) <= kuleMenzili(k)) p += k.seviye * (k.tip.fiyat >= 90 ? 1.5 : 1); }
    return p === 0 ? ["#ff6f5e", true] : p < 3 ? ["#ffd166", false] : ["#8fe08a", false];
  }
  function susacakCiz(c, t){
    if (!TK.kapsama || asama !== "oyunda" || !araVerildi || !sonrakiDalga) return;
    if (!kapsamaIpucu && !ogr && kuleler.length >= 2){ kapsamaIpucu = true; uyariGoster(L("Yol okları: yeşil güçlü, sarı zayıf, kırmızı savunmasız", "Path arrows: green strong, yellow weak, red undefended"), 3600); }
    for (const k of kuleler){
      if (k.batik || !susacakMi(k)) continue; const y = k.y - 58 + Math.sin(t * 3 + k.x) * 2;
      c.save(); c.translate(k.x, y); c.beginPath(); c.arc(0, 0, 11, 0, TAM); SANAT.boya(c, "#123a52", 1.6); c.strokeStyle = "#7fe0ea"; c.lineWidth = 2.2; c.lineCap = "round";
      for (const dy of [-3, 3]){ c.beginPath(); c.moveTo(-6.5, dy); c.quadraticCurveTo(-3.2, dy - 4, 0, dy); c.quadraticCurveTo(3.2, dy + 4, 6.5, dy); c.stroke(); } c.restore();
    }
  }

