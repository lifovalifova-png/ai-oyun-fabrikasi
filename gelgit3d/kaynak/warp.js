  /* ============================================================
     DOMAIN WARPING (prototip 1.17-p1)
     Desen okunmadan önce koordinat gürültüyle bükülür: f(p + A·g(p)).
     Alanlar bir kez pişirilir; her karede yalnız kıyı çizgisi (1 boyut) hesaplanır.
     ============================================================ */
  const WARP = {acik: !/[?&]warp=0\b/.test(location.search), alan: null, kostik: null, dantel: null};
  const wTab = (() => { const r = SANAT.rng(2027), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
  function wn(x, y, p){                    // değer gürültüsü 0..1; p tam sayı dönem (döşenebilirlik)
    const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const x0 = ((xi % p) + p) % p, y0 = ((yi % p) + p) % p, x1 = (x0 + 1) % p, y1 = (y0 + 1) % p, s = p * 97 & 255;
    const a = wTab[((y0 + s & 255) << 8) | x0], b = wTab[((y0 + s & 255) << 8) | x1], c = wTab[((y1 + s & 255) << 8) | x0], d = wTab[((y1 + s & 255) << 8) | x1];
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  }
  function wfbm(x, y, p, n){ let t = 0, a = 0.5, s = 0; for (let i = 0; i < n; i++){ t += a * wn(x, y, p); s += a; a *= 0.5; x *= 2; y *= 2; p *= 2; } return t / s; }
  const wYum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function wRampa(d, v, i, o){             // d: [[eşik, r, g, b, a], …]
    let k = 1; while (k < d.length - 1 && v > d[k][0]) k++;
    const a = d[k - 1], b = d[k], u = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
    for (let j = 0; j < 4; j++) o[i + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * u;
  }
  // Yol, taş ve tekerlek izleri aynı bükme alanından geçer; kenarlar cetvelle çizilmiş durmaz
  function bukX(x, y){ return WARP.acik ? x + (wfbm(x / 58 + 11, y / 58 + 3, 64, 2) - 0.5) * 11 : x; }
  function bukY(x, y){ return WARP.acik ? y + (wfbm(x / 58 + 37, y / 58 + 29, 64, 2) - 0.5) * 11 : y; }
  // Canlı kıyı: koordinatı da zamanla bükülen tek boyutlu gürültü. En çok ±7 px; oyun kuralı suCizgisiY'de kalır
  function kiyiBuk(x, t){
    if (!WARP.acik) return 0;
    const q = wn(x / 170 + 5, t * 0.10, 64) - 0.5;
    return (wn(x / 74 + q * 2.6 + 9, t * 0.16 + q, 64) - 0.5) * 11 + (wn(x / 26 + q * 4, t * 0.3 + 7, 64) - 0.5) * 3;
  }
  const W_CIMEN = [[0.22, 98, 120, 56, 235], [0.40, 126, 146, 68, 225], [0.52, 151, 166, 82, 215], [0.64, 180, 189, 100, 225], [0.80, 206, 203, 122, 235]];
  const W_KUM = [[-20, 248, 233, 197, 235], [50, 238, 216, 166, 235], [120, 226, 198, 146, 235], [185, 200, 168, 118, 240], [235, 164, 136, 94, 245], [420, 118, 102, 72, 250]];
  const W_SU = [[-200, 126, 220, 206, 96], [-55, 100, 208, 196, 125], [-8, 66, 180, 186, 178], [30, 38, 142, 170, 214], [95, 24, 98, 140, 236], [235, 13, 56, 92, 248]];
  function warpAlanlari(){
    if (WARP.alan) return WARP.alan;
    const N = 640, M = 360, k = REF_W / N, yeni = () => { const cv = document.createElement("canvas"); cv.width = N; cv.height = M; const c = cv.getContext("2d"); return {cv: cv, c: c, im: c.createImageData(N, M)}; };
    const ci = yeni(), ku = yeni(), su = yeni(), A = ci.im.data, B = ku.im.data, C = su.im.data;
    for (let j = 0, i = 0; j < M; j++) for (let n = 0; n < N; n++, i += 4){
      const x = n * k, y = j * k, u = x / 190, v = y / 112;            // yatık bakış: dikeyde basık
      const qx = wfbm(u, v, 64, 2) - 0.5, qy = wfbm(u + 21.3, v + 8.7, 64, 2) - 0.5;
      const f = wfbm(u + qx * 3.4 + 4, v + qy * 3.4 + 2, 64, 4);       // f(p + A·g(p))
      const ust = alcakUstY(x), alt = alcakAltY(x);
      if (y < ust + 16){
        const g = f + (qx + qy) * 0.18, dm = Math.abs(((g * 9) % 1) - 0.5) * 2;    // ince fırça izi: aynı alanın eş yükselti çizgileri
        wRampa(W_CIMEN, g + (y / ust - 0.5) * 0.04, i, A);
        const iz = wYum(0.86, 1, dm) * 9; A[i] += iz; A[i + 1] += iz; A[i + 2] += iz * 0.5;
      }
      if (y > ust - 16){
        const s = y - ust, b = s + (f - 0.5) * 118;
        wRampa(W_KUM, b, i, B);
        const h = (((s + (f - 0.5) * 64 + qx * 26) / 15) % 1 + 1) % 1, g = (0.25 + 0.75 * wYum(0.3, 0.75, wn(u * 1.3 + 3, v * 1.3 + qx * 3, 64))) * wYum(4, 40, s);   // suyun bıraktığı kıvrımlı izler
        const isik = (wYum(0.0, 0.16, h) * (1 - wYum(0.16, 0.42, h)) * 13 - wYum(0.5, 0.72, h) * (1 - wYum(0.72, 0.95, h)) * 12) * g;
        B[i] += isik; B[i + 1] += isik; B[i + 2] += isik * 0.8;
        const d = y - alt, dd = d + (f - 0.5) * (d > 0 ? 190 : 110) + qy * 40;
        wRampa(W_SU, dd, i, C);
        const e = Math.abs((((dd + 400) / 46) % 1) - 0.5) * 2, p = wYum(0.8, 1, e) * 12 * (1 - wYum(110, 200, d)); C[i] += p * 0.5; C[i + 1] += p; C[i + 2] += p;
      }
    }
    for (const o of [ci, ku, su]) o.c.putImageData(o.im, 0, 0);
    return WARP.alan = {cimen: ci.cv, kum: ku.cv, su: su.cv};
  }
  // Döşenebilir köpük danteli: bükülmüş gürültünün sıfır geçişleri ince, dallanan iplikler verir
  function dantelOlustur(){
    const N = 384, cv = document.createElement("canvas"); cv.width = cv.height = N;
    const c = cv.getContext("2d"), im = c.createImageData(N, N), v = im.data;
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4){
      const u = x / N * 4, w = y / N * 4, qx = wfbm(u, w, 4, 2) - 0.5, qy = wfbm(u + 1.7, w + 2.3, 4, 2) - 0.5;
      const f = wfbm(u + qx * 2.6, w + qy * 2.6, 4, 3), g = wfbm(u + qy * 2, w + 1.1, 4, 2);
      const q = Math.pow(1 - wYum(0, 0.034, Math.abs(f - 0.5)), 1.5) * wYum(0.42, 0.66, g);
      v[o] = 232; v[o + 1] = 255; v[o + 2] = 250; v[o + 3] = q * 215;
    }
    c.putImageData(im, 0, 0); return cv;
  }
  function warpBulut(){
    return spriteYap(520, 250, 260, 125, (c)=>{
      const N = 260, M = 125, cv = document.createElement("canvas"); cv.width = N; cv.height = M; const k = cv.getContext("2d"), im = k.createImageData(N, M), v = im.data;
      for (let y = 0, o = 0; y < M; y++) for (let x = 0; x < N; x++, o += 4){
        const u = x / 46, w = y / 30, qx = wfbm(u + 2, w, 64, 2) - 0.5, qy = wfbm(u, w + 9, 64, 2) - 0.5, f = wfbm(u + qx * 3, w + qy * 3, 64, 4);
        const r = Math.hypot((x / N - 0.5) * 2, (y / M - 0.5) * 2);
        v[o] = 20; v[o + 1] = 30; v[o + 2] = 45; v[o + 3] = 200 * wYum(0.0, 0.28, f + 0.32 - r * 0.78) * (1 - wYum(0.86, 1, r));
      }
      k.putImageData(im, 0, 0); c.drawImage(cv, -260, -125, 520, 250);
    });
  }
  function warpDegistir(v){ WARP.acik = v; kostikDesen = WARP.acik ? WARP.kostik : WARP.eskiKostik; suDesen.d = suDesen.e = null; katmanlariHazirla(); return v; }

