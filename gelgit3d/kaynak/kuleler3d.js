// ---------- Ayrıntılı dokular: taş örgü, ahşap, kiremit (kodla üretilir) ----------
function dokuYap(w, h, ciz, tekrarX, tekrarY){
  const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  t.repeat.set(tekrarX || 1, tekrarY || 1); t.anisotropy = 4; return t;
}
const DOKU = {};
function dokular(){
  if (DOKU.tas) return DOKU;
  let t = 9; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
  // kireç taşı örgü: sıra sıra, kaydırmalı bloklar, harç çizgisi, leke
  const tasCiz = (k, w, h, koyu) => {
    k.fillStyle = koyu ? "#8c8273" : "#b9ad99"; k.fillRect(0, 0, w, h);
    const sira = 8, bh = h / sira;
    for (let y = 0; y < sira; y++){
      let x = (y % 2) * -24; while (x < w){
        const bw = 36 + r() * 26, g = (koyu ? 150 : 215) + r() * 30 | 0;
        k.fillStyle = `rgb(${g},${g - 6},${g - 18})`; k.fillRect(x + 2, y * bh + 2, bw - 3, bh - 3);
        k.fillStyle = "rgba(255,255,255,.18)"; k.fillRect(x + 2, y * bh + 2, bw - 3, 3);
        k.fillStyle = "rgba(60,45,30,.14)"; k.fillRect(x + 2, y * bh + bh - 5, bw - 3, 3);
        x += bw;
      }
    }
    for (let i = 0; i < 900; i++){ k.fillStyle = `rgba(${r() < 0.5 ? "80,70,55" : "255,250,235"},${r() * 0.12})`; k.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  };
  DOKU.tas = dokuYap(256, 256, (k, w, h) => tasCiz(k, w, h, false));
  DOKU.tasKoyu = dokuYap(256, 256, (k, w, h) => tasCiz(k, w, h, true));
  DOKU.ahsap = dokuYap(128, 256, (k, w, h) => {
    k.fillStyle = "#9a6a3c"; k.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32){ k.fillStyle = `rgb(${140 + r() * 30 | 0},${95 + r() * 20 | 0},${55 + r() * 15 | 0})`; k.fillRect(x + 1, 0, 30, h);
      for (let i = 0; i < 18; i++){ k.strokeStyle = `rgba(70,40,20,${0.15 + r() * 0.2})`; k.lineWidth = 1; k.beginPath();
        const xx = x + 3 + r() * 26; k.moveTo(xx, 0); k.bezierCurveTo(xx + 3, h * 0.3, xx - 3, h * 0.7, xx + r() * 2, h); k.stroke(); }
      k.fillStyle = "rgba(40,22,10,.5)"; k.fillRect(x, 0, 1.5, h); }
  });
  DOKU.kiremit = dokuYap(128, 128, (k, w, h) => {
    k.fillStyle = "#7c331b"; k.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++){
      const ox = (y % 2) * 8, g = r() * 30 | 0;
      k.fillStyle = `rgb(${200 + g},${90 + g * 0.6 | 0},${50})`; k.beginPath(); k.arc(x * 16 + ox + 8, y * 16 + 12, 8, Math.PI, 0); k.fill();
      k.fillStyle = "rgba(255,220,180,.25)"; k.fillRect(x * 16 + ox + 3, y * 16 + 6, 10, 2);
    }
  });
  return DOKU;
}
function MT(ad, opt){                 // dokulu malzeme
  const k = "T" + ad + JSON.stringify(opt || {});
  if (!malz[k]) malz[k] = new THREE.MeshStandardMaterial(Object.assign({map: dokular()[ad], roughness: 0.9}, opt || {}));
  return malz[k];
}
// Metal yansımaları için ortam haritası: gökyüzü + yer, PMREM ile bir kez
function ortamIsigi(){
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  const g = new THREE.SphereGeometry(10, 24, 12), cs = new Float32Array(g.attributes.position.count * 3), c = new THREE.Color();
  for (let i = 0; i < g.attributes.position.count; i++){
    const y = g.attributes.position.getY(i) / 10;
    if (y > 0) c.set("#cfeaf2").lerp(renk("#5fa9d6"), Math.pow(y, 0.7)); else c.set("#9fb07a").lerp(renk("#5c6a46"), -y);
    if (y > 0.35 && y < 0.55) c.lerp(renk("#fff6e0"), 0.6);
    cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  sahne.environment = pm.fromScene(s, 0.02).texture; pm.dispose();
}

// ---------- Kule modelleri (ayrıntılı) ----------
function kuleModel(tipIdx, seviye){
  const g = new THREE.Group(), s = 1 + 0.08 * (seviye - 1);
  const tas = MT("tas"), tasK = MT("tasKoyu"), ah = MT("ahsap"), ahK = M(R.ahsap[2], {roughness: 0.9});
  const bronz = M(R.bronz[1], {metalness: 0.85, roughness: 0.3}), bronzA = M(R.bronz[0], {metalness: 0.9, roughness: 0.25});
  const demir = M("#6a6f76", {metalness: 0.8, roughness: 0.45}), ip = M("#c9b48a", {roughness: 1});
  const altinMi = seviye >= 3, sancakR = altinMi ? R.altin : R.oyuncu[1];
  const sancak = (x, y, z, boy) => {
    g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, boy || 1.5, 6), ahK, x, y + (boy || 1.5) / 2, z));
    g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), bronzA, x, y + (boy || 1.5), z));
    const fg = new THREE.PlaneGeometry(0.75, 0.45, 5, 1); fg.translate(0.375, 0, 0);
    const f = mesh(fg, M(sancakR, {side: THREE.DoubleSide}), x, y + (boy || 1.5) - 0.3, z); g.add(f); (g.flamalar = g.flamalar || []).push(f);
  };
  const temel = (r, h) => {                    // basamaklı taş temel: kule zemine oturur
    g.add(mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.2, h, 16), tasK, 0, h / 2, 0));
    g.add(mesh(new THREE.TorusGeometry(r * 1.13, 0.06, 6, 24).rotateX(Math.PI / 2), M(R.kirec[2]), 0, h, 0));
  };
  const askerKafa = (grup, y) => {
    grup.add(mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.62, 8), M(R.oyuncu[1]), 0, y + 0.31, 0));
    grup.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), M(R.ten[1]), 0, y + 0.8, 0));
    grup.add(mesh(new THREE.SphereGeometry(0.22, 10, 6, 0, TAM, 0, Math.PI / 2), bronz, 0, y + 0.84, 0));
    grup.add(mesh(new THREE.BoxGeometry(0.04, 0.12, 0.3), M(R.oyuncu[2]), 0, y + 1.06, 0));
  };
  let ust = 3.6 * s;
  if (tipIdx === 0){            // OKÇU KULESİ: taş gövde, mazgallı korkuluk, ahşap çıkma, külah çatı
    temel(1.0 * s, 0.35);
    g.add(mesh(new THREE.CylinderGeometry(0.92 * s, 1.05 * s, 3.3 * s, 16), tas, 0, 0.35 + 1.65 * s, 0));
    for (const y of [1.2, 2.5]) g.add(mesh(new THREE.TorusGeometry(0.98 * s, 0.05, 6, 24).rotateX(Math.PI / 2), M(R.kirec[2]), 0, 0.35 + y * s, 0));
    for (let i = 0; i < 3; i++){ const a = i / 3 * TAM + 0.4;           // ok mazgalları
      g.add(rot(mesh(new THREE.BoxGeometry(0.12, 0.5, 0.1), M("#2a1c17"), Math.cos(a) * 0.97 * s, 0.35 + 2.0 * s, Math.sin(a) * 0.97 * s), 0, -a, 0)); }
    g.add(mesh(new THREE.BoxGeometry(0.55, 0.85, 0.12), ah, 0, 0.35 + 0.43, 1.02 * s));       // kapı
    g.add(mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 10, Math.PI), M(R.kirec[2]), 0, 0.35 + 0.85, 1.04 * s));
    const ustY = 0.35 + 3.3 * s;
    g.add(mesh(new THREE.CylinderGeometry(1.25 * s, 1.0 * s, 0.35, 16), M(R.kirec[0]), 0, ustY + 0.17, 0));
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM;                  // mazgallar
      g.add(rot(mesh(new THREE.BoxGeometry(0.42, 0.45, 0.28), tas, Math.cos(a) * 1.12 * s, ustY + 0.57, Math.sin(a) * 1.12 * s), 0, -a, 0)); }
    for (let i = 0; i < 8; i++){ const a = (i + 0.5) / 8 * TAM;         // konsollar
      g.add(rot(mesh(new THREE.BoxGeometry(0.16, 0.3, 0.3), tasK, Math.cos(a) * 1.08 * s, ustY - 0.1, Math.sin(a) * 1.08 * s), 0, -a, 0)); }
    const o = new THREE.Group(); o.position.y = ustY + 0.35; askerKafa(o, 0);
    o.add(rot(mesh(new THREE.TorusGeometry(0.38, 0.03, 4, 14, Math.PI), ahK, 0, 0.55, 0.32), 0, Math.PI / 2, Math.PI / 2));
    g.add(o); g.don = o;
    if (seviye >= 2){                                                 // seviye 2: direkli sivri çatı
      for (let i = 0; i < 4; i++){ const a = i / 4 * TAM + Math.PI / 4; g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), ahK, Math.cos(a) * 0.9 * s, ustY + 1.0, Math.sin(a) * 0.9 * s)); }
      g.add(mesh(new THREE.ConeGeometry(1.45 * s, 1.5, 16), altinMi ? M("#e9b949", {metalness: 0.6, roughness: 0.35}) : MT("kiremit"), 0, ustY + 2.35, 0));
      sancak(0, ustY + 3.05, 0, 1.0); ust = ustY + 1.0;
    } else { sancak(0.85, ustY + 0.4, -0.6); ust = ustY + 0.8; }
  } else if (tipIdx === 1){     // MANCINIK: tekerlekli şasi, A çatkı, karşı ağırlık, sapanlı kol
    const sasi = new THREE.Group(); g.add(sasi);
    for (const z of [-0.9, 0.9]) sasi.add(mesh(new THREE.BoxGeometry(0.22, 0.22, 2.6 * s), ah, z * s, 0.55, 0));
    for (const zz of [-1.0, 0, 1.0]) sasi.add(mesh(new THREE.BoxGeometry(2.0 * s, 0.18, 0.2), ah, 0, 0.6, zz * s));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
      const tk = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14).rotateZ(Math.PI / 2), ahK, x * 1.05 * s, 0.42, z * 0.95 * s); sasi.add(tk);
      sasi.add(mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 16).rotateY(Math.PI / 2), demir, x * 1.12 * s, 0.42, z * 0.95 * s));
    }
    for (const x of [-0.75, 0.75]){
      sasi.add(rot(mesh(new THREE.BoxGeometry(0.2, 2.4 * s, 0.2), ah, x * s, 1.65 * s, -0.4), 0.3, 0, 0));
      sasi.add(rot(mesh(new THREE.BoxGeometry(0.2, 2.4 * s, 0.2), ah, x * s, 1.65 * s, 0.4), -0.3, 0, 0));
    }
    sasi.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8 * s, 8).rotateZ(Math.PI / 2), demir, 0, 2.7 * s, 0));
    const kol = new THREE.Group(); kol.position.set(0, 2.7 * s, 0);
    kol.add(mesh(new THREE.BoxGeometry(0.18, 0.18, 3.6 * s), ah, 0, 0, 0.6));
    kol.add(mesh(new THREE.BoxGeometry(0.75, 0.7, 0.7), tasK, 0, -0.35, -1.15 * s));          // karşı ağırlık sandığı
    kol.add(mesh(new THREE.BoxGeometry(0.8, 0.06, 0.75), demir, 0, 0.0, -1.15 * s));
    kol.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8), ip, 0, -0.4, 2.4 * s));
    kol.add(mesh(new THREE.SphereGeometry(0.3, 12, 8), M(R.kaya[1], {roughness: 1}), 0, -0.8, 2.4 * s));
    const kolDon = new THREE.Group(); kolDon.add(kol); g.add(kolDon);
    g.don = kolDon; g.kol = kol;
    if (seviye >= 2) for (const x of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.28, 10, 8), M(R.kaya[1], {roughness: 1}), x * 0.5, 0.95, 1.25 * s));
    sancak(-0.9 * s, 0.6, -1.15 * s); ust = 3.4 * s;
  } else if (tipIdx === 2){     // ZİFT KAZANI: taş ocak, alev, sacayak, kepçe, kaynayan zift
    temel(0.85 * s, 0.25);
    g.add(mesh(new THREE.CylinderGeometry(0.85 * s, 0.95 * s, 0.7, 14, 1, true), tas, 0, 0.6, 0));
    for (let i = 0; i < 10; i++){ const a = i / 10 * TAM; g.add(mesh(new THREE.DodecahedronGeometry(0.17, 0), tasK, Math.cos(a) * 0.9 * s, 0.97, Math.sin(a) * 0.9 * s)); }
    const alev = new THREE.Group(); alev.position.y = 0.5; g.add(alev);
    alev.add(mesh(new THREE.ConeGeometry(0.45, 0.8, 8), new THREE.MeshBasicMaterial({color: "#ff8a2a"}), 0, 0.35, 0, false));
    alev.add(mesh(new THREE.ConeGeometry(0.25, 0.6, 8), new THREE.MeshBasicMaterial({color: "#ffd27a"}), 0, 0.3, 0, false));
    g.alev = alev;
    for (let i = 0; i < 3; i++){ const a = i / 3 * TAM;
      g.add(rot(mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6 * s, 6), demir, Math.cos(a) * 0.75, 1.2 * s, Math.sin(a) * 0.75), Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3)); }
    const kazanG = new THREE.Group(); kazanG.position.y = 1.55 * s; g.add(kazanG);
    kazanG.add(mesh(new THREE.SphereGeometry(0.78 * s, 18, 10, 0, TAM, Math.PI / 2, Math.PI / 2), M("#2b2522", {metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide}), 0, 0.15, 0));
    kazanG.add(mesh(new THREE.TorusGeometry(0.78 * s, 0.06, 8, 24).rotateX(Math.PI / 2), demir, 0, 0.15, 0));
    const yuzey = mesh(new THREE.CircleGeometry(0.74 * s, 18).rotateX(-Math.PI / 2), M("#120c09", {roughness: 0.2, metalness: 0.3}), 0, 0.1, 0, false); kazanG.add(yuzey);
    g.kabarcik = [];
    for (let i = 0; i < 4; i++){ const b = mesh(new THREE.SphereGeometry(0.09, 8, 6), M("#2a1c17", {roughness: 0.15, metalness: 0.4}), Math.cos(i * 1.7) * 0.4, 0.12, Math.sin(i * 1.7) * 0.4, false); kazanG.add(b); g.kabarcik.push(b); }
    for (const x of [-1, 1]) kazanG.add(mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), demir, x * 0.8 * s, 0.2, 0));
    kazanG.add(rot(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), ahK, 0.4, 0.6, 0.3), 0.6, 0, -0.5));
    g.don = null; ust = 2.2 * s;
  } else if (tipIdx === 3){     // RUM ATEŞİ: taş platform, bronz tank, pompa kolu, ejder başlı sifon
    temel(1.0 * s, 0.3);
    g.add(mesh(new THREE.CylinderGeometry(1.0 * s, 1.1 * s, 1.3 * s, 16), tas, 0, 0.3 + 0.65 * s, 0));
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM; g.add(rot(mesh(new THREE.BoxGeometry(0.36, 0.38, 0.24), tas, Math.cos(a) * 1.05 * s, 0.3 + 1.45 * s, Math.sin(a) * 1.05 * s), 0, -a, 0)); }
    const sifon = new THREE.Group(); sifon.position.y = 0.3 + 1.35 * s; g.add(sifon);
    sifon.add(mesh(new THREE.CylinderGeometry(0.42 * s, 0.42 * s, 0.9 * s, 16), bronz, 0, 0.45 * s, -0.25));
    for (const y of [0.15, 0.75]) sifon.add(mesh(new THREE.TorusGeometry(0.43 * s, 0.035, 6, 20).rotateX(Math.PI / 2), bronzA, 0, y * s, -0.25));
    sifon.add(mesh(new THREE.SphereGeometry(0.42 * s, 16, 8, 0, TAM, 0, Math.PI / 2), bronz, 0, 0.9 * s, -0.25));
    sifon.add(rot(mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.5 * s, 10), bronzA, 0, 0.55 * s, 0.6 * s), Math.PI / 2.2, 0, 0));
    const bas = new THREE.Group(); bas.position.set(0, 0.62 * s, 1.35 * s); sifon.add(bas);
    bas.add(rot(mesh(new THREE.ConeGeometry(0.2, 0.42, 8), bronzA, 0, 0, 0.12), Math.PI / 2, 0, 0));
    for (const x of [-1, 1]) bas.add(rot(mesh(new THREE.ConeGeometry(0.05, 0.25, 5), bronzA, x * 0.1, 0.14, -0.05), -0.6, 0, x * 0.3));
    for (const x of [-1, 1]) bas.add(mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({color: "#ff9a3c"}), x * 0.08, 0.06, 0.12, false));
    sifon.add(rot(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), ahK, 0.45, 1.1 * s, -0.25), 0, 0, -0.5));
    g.don = sifon; g.pilot = mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({color: "#ffb35a"}), 0, 0.62 * s, 1.62 * s, false); sifon.add(g.pilot);
    sancak(-0.9 * s, 0.3 + 1.65 * s, -0.6); ust = 2.4 * s;
  } else if (tipIdx === 4){     // BALİSTA: taş burç, döner tabla, yay kolları, gerili kiriş, demir uçlu cıvata
    temel(1.05 * s, 0.25);
    g.add(mesh(new THREE.BoxGeometry(2.0 * s, 1.3 * s, 2.0 * s), tas, 0, 0.25 + 0.65 * s, 0));
    for (let i = -2; i <= 2; i++) for (const [x, z] of [[i * 0.42, 0.92], [i * 0.42, -0.92], [0.92, i * 0.42], [-0.92, i * 0.42]])
      if (i % 2 === 0) g.add(mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), tas, x * s, 0.25 + 1.48 * s, z * s));
    const b = new THREE.Group(); b.position.y = 0.25 + 1.5 * s; g.add(b);
    b.add(mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.14, 14), demir, 0, 0, 0));
    b.add(mesh(new THREE.BoxGeometry(0.2, 0.7, 0.3), ah, 0, 0.35, 0));
    const govde = new THREE.Group(); govde.position.y = 0.7; b.add(govde);
    govde.add(mesh(new THREE.BoxGeometry(0.26, 0.18, 2.4 * s), ah, 0, 0, 0.2));
    govde.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), ahK, 0, 0, 0.9 * s));
    for (const x of [-1, 1]){
      const kolY = rot(mesh(new THREE.BoxGeometry(1.2 * s, 0.09, 0.12), ah, x * 0.75 * s, 0, 0.95 * s), 0, x * 0.35, 0); govde.add(kolY);
      govde.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 8), bronz, x * 0.28, 0, 0.9 * s));
    }
    const ipG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.3 * s, 0, 0.55 * s), new THREE.Vector3(0, 0.02, -0.4 * s), new THREE.Vector3(1.3 * s, 0, 0.55 * s)]);
    govde.add(new THREE.Line(ipG, new THREE.LineBasicMaterial({color: "#e8dcc0"})));
    govde.add(rot(mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0 * s, 6), M(R.ahsap[0]), 0, 0.12, 0.45), Math.PI / 2, 0, 0));
    govde.add(rot(mesh(new THREE.ConeGeometry(0.08, 0.28, 6), demir, 0, 0.12, 1.55 * s), Math.PI / 2, 0, 0));
    g.don = b; sancak(0.9 * s, 0.25 + 1.66 * s, -0.9 * s); ust = 2.6 * s;
  } else {                      // ÇAN KULESİ: kemerli taş kule, ahşap boyunduruk, bronz çan ve tokmak, kiremit çatı
    temel(1.0 * s, 0.3);
    const h = 3.3 * s, kose = [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]];
    g.add(mesh(new THREE.BoxGeometry(1.75 * s, 1.6 * s, 1.75 * s), tas, 0, 0.3 + 0.8 * s, 0));
    for (const [x, z] of kose) g.add(mesh(new THREE.BoxGeometry(0.36, h, 0.36), tas, x * s, 0.3 + h / 2, z * s));
    for (const [rx, rz, ry] of [[0, -0.72, 0], [0, 0.72, 0], [-0.72, 0, Math.PI / 2], [0.72, 0, Math.PI / 2]])
      g.add(rot(mesh(new THREE.TorusGeometry(0.55 * s, 0.13, 6, 12, Math.PI), tas, rx * s, 0.3 + h - 0.45, rz * s), 0, ry, 0));
    g.add(mesh(new THREE.BoxGeometry(1.95 * s, 0.25, 1.95 * s), M(R.kirec[0]), 0, 0.3 + h + 0.1, 0));
    g.add(rot(mesh(new THREE.ConeGeometry(1.5 * s, 1.5, 4), MT("kiremit"), 0, 0.3 + h + 0.95, 0), 0, Math.PI / 4, 0));
    g.add(mesh(new THREE.BoxGeometry(1.4 * s, 0.16, 0.16), ahK, 0, 0.3 + h - 0.5, 0));
    const canG = new THREE.Group(); canG.position.y = 0.3 + h - 0.6; g.add(canG);
    const prof = [[0, 0], [0.14, 0], [0.18, -0.12], [0.22, -0.4], [0.34, -0.62], [0.42, -0.72], [0.4, -0.76], [0, -0.7]].map(p => new THREE.Vector2(p[0] * s * 1.2, p[1] * s * 1.2));
    canG.add(mesh(new THREE.LatheGeometry(prof, 20), M(R.bronz[1], {metalness: 0.9, roughness: 0.28, side: THREE.DoubleSide})));
    canG.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), demir, 0, -0.75 * s, 0));
    g.can = canG; g.don = null; sancak(0, 0.3 + h + 1.65, 0, 0.9); ust = 0.3 + h;
  }
  // seviye 3: altın süslemeler (kemer, kalkan arması)
  if (altinMi && tipIdx !== 1){
    const a = mesh(new THREE.TorusGeometry(1.06 * s, 0.05, 6, 28).rotateX(Math.PI / 2), M("#e9b949", {metalness: 0.9, roughness: 0.25}), 0, 0.6, 0); g.add(a);
    const kalkan = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16).rotateX(Math.PI / 2), M("#e9b949", {metalness: 0.9, roughness: 0.25}), 0, 1.5 * s, 1.08 * s); g.add(kalkan);
  }
  g.ust = ust;
  return g;
}
// kule canlandırması: alev titrer, zift kaynar, sancaklar dalgalanır, Rum ateşi pilot alevi
function kuleCanlandir(g, t){
  if (g.alev) g.alev.scale.set(1 + Math.sin(t * 13) * 0.12, 1 + Math.sin(t * 17 + 1) * 0.25, 1 + Math.cos(t * 11) * 0.12);
  if (g.kabarcik) g.kabarcik.forEach((b, i) => { const k = ((t * 0.8 + i * 0.27) % 1); b.scale.setScalar(0.3 + k * 1.2); b.visible = k < 0.9; });
  if (g.pilot) g.pilot.scale.setScalar(0.8 + Math.sin(t * 20) * 0.25);
  if (g.flamalar) for (const f of g.flamalar){ const p = f.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7 - t * 6 + f.id) * 0.07 * p.getX(i) * 1.6); p.needsUpdate = true; }
}
