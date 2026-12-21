  /* ---------- Su, yumuşak lekeler ve ölüm uçuşu (1.15-p5) ---------- */
  // Döşenebilir ışık ağı: hücresel gürültünün (Worley) F2-F1 sırtı; desenin kenarları birleşir.
  function kostikOlustur(){
    const N = 384, G = 6, H = N / G, r = SANAT.rng(41), nx = [], ny = [];
    for (let i = 0; i < G * G; i++){ nx.push(0.12 + r() * 0.76); ny.push(0.12 + r() * 0.76); }
    const cv = document.createElement("canvas"); cv.width = cv.height = N;
    const c = cv.getContext("2d"), im = c.createImageData(N, N), v = im.data, W = TAM / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
      // hafif bükülme: hücre kenarları düz çizgi yerine kıvrımlı olur
      const px = x + Math.sin(y * W * 3 + 1) * 7 + Math.sin((x + y) * W * 2) * 5, py = y + Math.sin(x * W * 3) * 7 + Math.cos((x - y) * W * 2) * 5;
      const gx = Math.floor(px / H), gy = Math.floor(py / H); let a = 1e9, b = 1e9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++){
        const k = ((gy + j + G) % G) * G + (gx + i + G) % G, dx = (gx + i + nx[k]) * H - px, dy = (gy + j + ny[k]) * H - py, d = dx * dx + dy * dy;
        if (d < a){ b = a; a = d; } else if (d < b) b = d;
      }
      const s = (Math.sqrt(b) - Math.sqrt(a)) / H;
      const yama = 0.55 + 0.45 * Math.sin(x * W * 2 + Math.sin(y * W) * 2) * Math.cos(y * W * 3 + 0.6);   // yer yer söner
      const q = Math.pow(Math.max(0, 1 - s * 5.2), 2.2) * yama, o = (y * N + x) * 4;
      v[o] = 215; v[o + 1] = 255; v[o + 2] = 248; v[o + 3] = Math.min(255, q * 190);
    }
    c.putImageData(im, 0, 0);
    return cv;
  }
  const suDesen = {};
  function kostikSer(c, olcek, dx, dy, a){          // yatık bakış: dikeyde basık
    const d = suDesen.d || (suDesen.d = ctx.createPattern(kostikDesen, "repeat"));
    c.save(); c.globalAlpha = a; c.translate(dx, dy); c.scale(olcek, olcek * 0.52); c.fillStyle = d;
    const ust = Math.min(suCizgisiY(0), suCizgisiY(REF_W / 2), suCizgisiY(REF_W)) - 10;
    c.fillRect(-dx / olcek, (ust - dy) / (olcek * 0.52), REF_W / olcek, (REF_H - ust) / (olcek * 0.52)); c.restore();
  }
  let yumusakTop = null;
  function yumusakLeke(c, x, y, rx, ry, renk, a){    // kenarı görünmeyen leke
    if (!yumusakTop) yumusakTop = {};
    let cv = yumusakTop[renk];
    if (!cv){ cv = yumusakTop[renk] = document.createElement("canvas"); cv.width = cv.height = 64; const k = cv.getContext("2d"), g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(" + renk + ",1)"); g.addColorStop(0.5, "rgba(" + renk + ",.55)"); g.addColorStop(1, "rgba(" + renk + ",0)"); k.fillStyle = g; k.fillRect(0, 0, 64, 64); }
    c.globalAlpha = a; c.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1;
  }
  // Açık denizde kıyıya yürüyen dalga sırtları: ortası kalın, uçları incelen hilaller
  const SIRTLAR = (() => { const r = SANAT.rng(77), l = []; for (let i = 0; i < 34; i++) l.push({x: r() * 1.08 - 0.04, d: r(), boy: 16 + r() * 30, hiz: 0.035 + r() * 0.035, faz: r()}); return l; })();
  const KOPUK = [70, 32, 118, 24, 54, 90, 40, 140, 28, 64, 36];
  function sirtCiz(c, x, y, b, k){
    c.beginPath(); c.moveTo(x - b, y + 2); c.quadraticCurveTo(x - b * 0.35, y - k * 1.9, x + b * 0.15, y - k * 0.7);
    c.quadraticCurveTo(x + b * 0.6, y + k * 0.4, x + b, y + 1); c.quadraticCurveTo(x + b * 0.5, y + k * 1.3, x + b * 0.1, y + k * 0.35);
    c.quadraticCurveTo(x - b * 0.4, y - k * 0.6, x - b, y + 2); c.fill();
  }
  // Yavaş cihazda su kendini sadeleştirir: kare süresi ortalaması 27 ms'yi 2 sn aşarsa bir kademe iner (geri çıkmaz).
  const suHiz = {kalite: 2, son: 0, ort: 16, yavas: 0};
  function suKaliteOlc(){
    const n = performance.now(), d = n - suHiz.son; suHiz.son = n;
    if (d < 4 || d > 200 || kareKilidi) return;
    suHiz.ort += (d - suHiz.ort) * 0.05;
    suHiz.yavas = suHiz.ort > 27 ? suHiz.yavas + d : 0;
    if (suHiz.yavas > 2000 && suHiz.kalite > 0){ suHiz.kalite--; suHiz.yavas = 0; suHiz.ort = 20; }
  }
  function suYuzeyiCiz(c, t, salinim){
    suKaliteOlc();
    const firt = harita.tema === "firtina" ? 1.7 : 1;
    if (suHiz.kalite > 0) kostikSer(c, 0.74, (t * 7) % 284 - 284, (t * 3) % 148, 0.5);
    if (suHiz.kalite > 1) kostikSer(c, 1.18, -((t * 5) % 453), (t * 2.2) % 236 - 40, 0.34);
    // derinlik: açıkta ışık ağı koyuya gömülür
    if (!suDesen.g){ const g = suDesen.g = c.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, "rgba(16,74,112,0)"); g.addColorStop(0.45, "rgba(15,70,108,.42)"); g.addColorStop(1, "rgba(9,42,74,.78)"); }
    const y0 = suCizgisiY(REF_W / 2) + 10, h = Math.max(60, REF_H - y0);
    c.save(); c.translate(0, y0); c.scale(1, h); c.fillStyle = suDesen.g; c.fillRect(0, 0, REF_W, 1.05); c.restore();
    for (const s of SIRTLAR){
      const p = (s.faz + t * s.hiz * firt) % 1, x = s.x * REF_W + Math.sin(t * 0.2 + s.faz * 9) * 14, kiyi = suCizgisiY(x);
      const y = REF_H - 10 - (REF_H - kiyi - 34) * ((s.d + p * 0.35) % 1), a = Math.sin(p * PI), yak = 1 - (y - kiyi) / (REF_H - kiyi);
      if (y < kiyi + 24 || y > REF_H) continue;
      const b = s.boy * (0.8 + 0.5 * yak) * firt;
      c.fillStyle = "rgba(8,48,80," + (0.32 * a).toFixed(3) + ")"; sirtCiz(c, x + 2, y + 4, b, 4.2);
      c.fillStyle = "rgba(206,246,244," + ((0.34 + 0.3 * yak) * a).toFixed(3) + ")"; sirtCiz(c, x, y, b, 2.9 * (0.8 + 0.5 * firt * a));
    }
    // kıyıya vuran üç kopuk köpük dizisi: açıktan gelir, yaklaşınca kalınlaşır
    c.lineCap = "round"; c.lineJoin = "round";
    for (let i = 0; i < 3; i++){
      const p = (t * 0.13 * firt + i / 3) % 1, uz = 58 * (1 - p), a = Math.sin(Math.min(1, p * 1.15) * PI);
      if (a <= 0.02) continue;
      const yy = x => suCizgisiY(x) + salinim + uz + Math.sin(x * 0.031 + i * 2.1 + t * 0.5) * 5 * (1 - p * 0.6) + Math.sin(x * 0.093 + i * 4) * 2;
      const kal = 0.9 + 1.7 * p;
      for (const g of [["rgba(20,96,130," + (0.28 * a).toFixed(3) + ")", 2.6, 1.5], ["rgba(240,255,250," + (0.82 * a).toFixed(3) + ")", 0, 1]]){   // uçları incelen köpük parçaları
        c.fillStyle = g[0]; c.beginPath();
        for (let n = 0, x = -40 + (i * 53) % 60; x < REF_W; n++){
          const L = KOPUK[(n + i * 5) % KOPUK.length], ara = KOPUK[(n * 3 + i + 2) % KOPUK.length] * 0.45, M = 8;
          for (let k = 0; k <= M; k++) { const q = x + L * k / M, w = kal * g[2] * Math.sin(Math.PI * k / M); k ? c.lineTo(q, yy(q) + g[1] - w) : c.moveTo(q, yy(q) + g[1]); }
          for (let k = M; k >= 0; k--) { const q = x + L * k / M, w = kal * g[2] * 0.7 * Math.sin(Math.PI * k / M); c.lineTo(q, yy(q) + g[1] + w); }
          x += L + ara;
        }
        c.fill();
      }
    }
  }
  // Gece: ay ışığının denizdeki yolu (karartmadan sonra, ekleyerek)
  function ayYoluCiz(c, t){
    const mx = 330;
    c.fillStyle = "#cfe0ff";
    for (let i = 0; i < 46; i++){
      const u = (i + 0.5) / 46, y = suCizgisiY(mx) + 12 + u * (REF_H - suCizgisiY(mx) - 12), en = 26 + u * 95;
      const s = Math.sin(t * (1.3 + (i % 7) * 0.21) + i * 2.4); if (s < -0.25) continue;
      c.globalAlpha = 0.34 * (s + 0.25) * (1 - u * 0.45);
      const x = mx + Math.sin(i * 12.9 + t * 0.35) * en * 0.55, b = (5 + (i * 37 % 13)) * (0.7 + u);
      const k = 0.8 + u * 0.8; c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y - k * 2, x + b, y); c.quadraticCurveTo(x, y + k * 2, x - b, y); c.fill();
    }
    c.globalAlpha = 1;
  }
  /* Ölen korsan vuruş yönüne savrulur, döner, bir kez seker, sonra solar (suda sıçratıp batar). */
  const ucanlar = [];
  function ucanEkle(h){
    const dg = dusmanGorselAl(h.tip); if (!dg || h.tip.deniz) return;
    const m = muhafiz, yakin = m && m.olu <= 0 && m.savurma + m.darbeAnim > 0 && Math.hypot(h.x - m.x, h.y - m.y) < 130;
    const guc = (yakin ? (mgKontrol ? 1.5 : 1.15) : 0.62) * (h.tip.agir ? 0.7 : 1) * (h.tip.reis ? 0.45 : 1);
    let dx = yakin ? h.x - m.x : -(h.yon || 1) * 10; if (Math.abs(dx) < 6) dx = (dx < 0 ? -1 : 1) * 6;
    ucanlar.push({s: dusmanSpriteAl(h, 0, h.yon || 1, ""), b: dusmanSpriteAl(h, 0, h.yon || 1, "b"), boy: dg.boy, x: h.x, y: h.y + 8, z: 4, vx: Math.sign(dx) * (90 + Math.random() * 60) * guc,
                  vy: (yakin ? Math.max(-1, Math.min(1, (h.y - m.y) / 40)) * 26 : 0) * guc, vz: (150 + Math.random() * 60) * Math.sqrt(guc), aci: 0,
                  don: h.tip.reis ? 0 : Math.sign(dx) * (5 + Math.random() * 6) * guc, yas: 0, omur: 1.05, sek: 0});
    if (ucanlar.length > 28) ucanlar.shift();
  }
  function ucanGuncelle(dt){
    for (let i = ucanlar.length - 1; i >= 0; i--){
      const u = ucanlar[i]; u.yas += dt; if (u.yas >= u.omur){ ucanlar.splice(i, 1); continue; }
      u.x += u.vx * dt; u.y += u.vy * dt; u.z += u.vz * dt; u.vz -= 560 * dt; u.aci += u.don * dt;
      if (u.z < 0 && u.vz < 0){
        u.z = 0;
        if (sularAltindaMi(u.x, u.y)){ for (let k = 0; k < 7; k++) parcacikEkle("damla", u.x, u.y, rastgele(-70, 70), rastgele(-170, -60), 0.55, rastgele(1.6, 2.8), null);
          parcacikEkle("halka", u.x, u.y, 0, 0, 0.6, 26, SR.kopuk); ucanlar.splice(i, 1); continue; }
        if (u.sek++ === 0){ u.vz *= -0.36; u.vx *= 0.5; u.vy *= 0.5; u.don *= 0.35; for (let k = 0; k < 3; k++) parcacikEkle("toz", u.x, u.y, rastgele(-30, 30), rastgele(-14, -2), 0.45, rastgele(4, 7), null); }
        else { u.vz = 0; u.vx *= 0.8; u.vy = 0; u.don = 0; }
      }
    }
  }
  function ucanCiz(c){
    for (const u of ucanlar){
      const o = u.yas / u.omur, a = o < 0.6 ? 1 : 1 - (o - 0.6) / 0.4;
      c.globalAlpha = 0.28 * a; c.fillStyle = "#2a1c17"; c.beginPath(); c.ellipse(u.x, u.y + 3, Math.max(4, 10 - u.z * 0.06), 3, 0, 0, TAM); c.fill();
      c.save(); c.translate(u.x, u.y - u.z - u.boy * 0.42); c.rotate(u.aci); c.translate(0, u.boy * 0.42 - 10);
      c.globalAlpha = a; spriteKoy(c, u.s, 0, 0);
      if (u.yas < 0.09){ c.globalAlpha = 0.85; spriteKoy(c, u.b, 0, 0); }
      c.restore();
    }
    c.globalAlpha = 1;
  }

