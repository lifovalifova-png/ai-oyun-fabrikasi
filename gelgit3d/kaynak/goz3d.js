"use strict";
/* ============================================================
   MUHAFIZ GÖZÜ — 3B görünüm (prototip)
   2B oyunun durumunu (düşmanlar, kuleler, mermiler, su) okur ve kahramanın arkasından çizer.
   Kendi simülasyonu yoktur: oyun mantığı 2B'deki tek simülasyondadır. Burası yalnız çizim ve girdi.
   1 birim = 10 piksel. Kamera 2B görünüşten (tepeden) kahramanın arkasına süzülerek iner.
   ============================================================ */
(function(){
const IC = window.GELGIT_IC, TEST = window.GELGIT_TEST;
if (!IC || !window.THREE) return;
THREE.ColorManagement.legacyMode = false;
const TAM = Math.PI * 2;
const R = {
  kirec: ["#fbf5ea", "#e6dac6", "#ad9b81"], kiremit: ["#e8865a", "#c0552f", "#7c331b"],
  ahsap: ["#c99a5f", "#946338", "#5c3c20"], demir: ["#9aa0a8", "#5f656e", "#30353c"],
  cimen: ["#bfc877", "#95a351", "#667536"], kum: ["#f6e7c1", "#e8d09a", "#c8ab73"],
  toprak: ["#ddb985", "#b88f5a", "#7f5f37"], servi: ["#6f9058", "#46643d", "#263b24"],
  zeytin: ["#b7c08c", "#88945f", "#56623e"], kaya: ["#dcd4c6", "#aaa193", "#6e665b"],
  koyu: ["#5f5a69", "#3c3845", "#221f28"], dusman: ["#e06a5c", "#a3262b", "#5e1418"],
  ten: ["#f0c39a", "#cf966a", "#8f5d3a"], oyuncu: ["#79b1ec", "#2f6fb3", "#1c4476"],
  bronz: ["#f0c27a", "#c98a3c", "#7a4f1e"], altin: "#f2c14e"
};
const WX = px => px / 10 - 64, WZ = py => py / 10 - 36, PX = x => (x + 64) * 10, PY = z => (z + 36) * 10;
const alcakUst = px => 300 + px / 1280 * 48, alcakAlt = px => 492 + px / 1280 * 24;
const zeminY = (x, z) => IC.zemin(PX(x), PY(z));

let kurulu = false, renderer, sahne, kamera, gunes, su, suGeo, suTaban, suRenk, zeminMesh, sonSu = -1, sonBolge = -1;
let envCarpan = 1, gokMesh, hemi, kenarIsik, mhIsik = null, yildizlar = null, tema3 = "", simsek = 0, simsekSayac = 6;
const malz = {};
const renk = c => new THREE.Color(c);
function M(c, opt){ const k = c + (opt ? JSON.stringify(opt) : ""); if (!malz[k]){ const taban = opt && opt.metalness > 0.4 ? 1.0 : 0.25;
  malz[k] = new THREE.MeshStandardMaterial(Object.assign({color: renk(c), roughness: 0.85, envMapIntensity: taban * envCarpan}, opt || {}));
  if (!(opt && "envMapIntensity" in opt)) malz[k].userData.envTaban = taban; } return malz[k]; }
function mesh(geo, mat, x, y, z, golge){ const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = golge !== false; m.receiveShadow = true; return m; }
function rot(m, x, y, z){ m.rotation.set(x || 0, y || 0, z || 0); return m; }

// ---------- Kurulum ----------
const kap = document.createElement("div"); kap.id = "goz3d"; document.body.appendChild(kap);
function kur(){
  renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  kap.appendChild(renderer.domElement);
  sahne = new THREE.Scene();
  sahne.fog = new THREE.Fog("#a9d8e8", 80, 190);
  kamera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
  // gökyüzü kubbesi: ufukta açık, tepede derin mavi
  const gokGeo = new THREE.SphereGeometry(300, 24, 12);
  const gokRenk = new Float32Array(gokGeo.attributes.position.count * 3), c = new THREE.Color(), ust = renk("#5fa9d6"), ufuk = renk("#d9f0f2");
  for (let i = 0; i < gokGeo.attributes.position.count; i++){
    const y = gokGeo.attributes.position.getY(i) / 300; c.copy(ufuk).lerp(ust, Math.pow(Math.max(0, y), 0.6));
    gokRenk[i * 3] = c.r; gokRenk[i * 3 + 1] = c.g; gokRenk[i * 3 + 2] = c.b;
  }
  gokGeo.setAttribute("color", new THREE.BufferAttribute(gokRenk, 3));
  gokMesh = new THREE.Mesh(gokGeo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false})); sahne.add(gokMesh);
  hemi = new THREE.HemisphereLight("#fff4dc", "#55786a", 0.7); hemi.taban = 0.7; sahne.add(hemi);
  // gece yıldızları (yalnız gece haritasında görünür)
  { const n = 420, yp = new Float32Array(n * 3); let tohum = 7;
    const r = () => ((tohum = (tohum * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < n; i++){ const a = r() * TAM, e = 0.12 + r() * 1.35, R0 = 280;
      yp[i * 3] = Math.cos(a) * Math.cos(e) * R0; yp[i * 3 + 1] = Math.sin(e) * R0; yp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R0; }
    const yg = new THREE.BufferGeometry(); yg.setAttribute("position", new THREE.BufferAttribute(yp, 3));
    yildizlar = new THREE.Points(yg, new THREE.PointsMaterial({color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85}));
    yildizlar.visible = false; sahne.add(yildizlar); }
  gunes = new THREE.DirectionalLight("#fff0d2", 1.35);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 170});
  gunes.shadow.bias = -0.0005; gunes.shadow.normalBias = 0.02;
  sahne.add(gunes); sahne.add(gunes.target);
  const kenar = new THREE.DirectionalLight("#9fd3ff", 0.45); kenar.position.set(40, 25, 50); sahne.add(kenar); kenarIsik = kenar;
  // su: derinliğe göre renk (köpük, sığlık, derin), dalgalanan yüzey
  suGeo = new THREE.PlaneGeometry(260, 170, 130, 85); suGeo.rotateX(-Math.PI / 2);
  suTaban = Float32Array.from(suGeo.attributes.position.array);
  suRenk = new Float32Array(suGeo.attributes.position.count * 4);
  suGeo.setAttribute("color", new THREE.BufferAttribute(suRenk, 4));
  const suNorm = suNormalDoku(); suNorm.repeat.set(42, 28);
  su = new THREE.Mesh(suGeo, new THREE.MeshStandardMaterial({vertexColors: true, transparent: true, roughness: 0.06, metalness: 0.05, depthWrite: false,
                                                            normalMap: suNorm, normalScale: new THREE.Vector2(0.45, 0.45)}));
  su.renderOrder = 2; sahne.add(su);
  ortamIsigi();
  sabitDekor();
  window.addEventListener("resize", boyut); boyut();
  kurulu = true;
}
function boyut(){ if (!renderer) return; const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }

// Su renkleri: seviye değişince yeniden hesaplanır (köpük şeridi su çizgisini izler)
function suRenkle(){
  const sy = IC.suY(), kopuk = renk("#f4fbf6"), sig = renk("#7fe0d6"), orta = renk("#35b3b0"), derin = renk("#1d6e8a"), c = new THREE.Color();
  for (let i = 0; i < suGeo.attributes.position.count; i++){
    const x = suTaban[i * 3], z = suTaban[i * 3 + 2], d = sy - zeminY(x, z);
    let a;
    if (d < 0.12){ c.copy(kopuk); a = d < -0.05 ? 0 : 0.9; }
    else if (d < 0.5){ c.copy(kopuk).lerp(sig, (d - 0.12) / 0.38); a = 0.75; }
    else if (d < 1.6){ c.copy(sig).lerp(orta, (d - 0.5) / 1.1); a = 0.72; }
    else { c.copy(orta).lerp(derin, Math.min(1, (d - 1.6) / 2)); a = 0.82; }
    suRenk[i * 4] = c.r; suRenk[i * 4 + 1] = c.g; suRenk[i * 4 + 2] = c.b; suRenk[i * 4 + 3] = a;
  }
  suGeo.attributes.color.needsUpdate = true;
}

// Arazi: bölgenin yollarıyla boyanır (bölge değişince yeniden kurulur)
function araziKur(){
  if (zeminMesh){ sahne.remove(zeminMesh); zeminMesh.geometry.dispose(); }
  const rotalar = TEST.rotaOrnek(12);
  const yol = [rotalar.uzun, rotalar.kisa].map(r => r.map(p => [WX(p[0]), WZ(p[1])]));
  const segM = (x, z, r) => { let en = 1e9; for (let i = 1; i < r.length; i++){ const a = r[i - 1], b = r[i], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1;
    let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = a[0] + dx * t - x, ez = a[1] + dz * t - z, q = ex * ex + ez * ez; if (q < en) en = q; } return Math.sqrt(en); };
  const geo = new THREE.PlaneGeometry(150, 90, 300, 180); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, rr = new Float32Array(pos.count * 3), c = new THREE.Color(), c2 = new THREE.Color();
  const cim = R.cimen.map(renk), kum = renk(R.kum[1]), islak = renk("#c9a96e"), toprak = renk(R.toprak[1]), camur = renk("#8a6a45"), dip = renk("#3f7f86"), dipKum = renk("#b9a072");
  for (let i = 0; i < pos.count; i++){
    const x = pos.getX(i), z = pos.getZ(i), y = zeminY(x, z); pos.setY(i, y);
    const px = PX(x), py = PY(z), u = alcakUst(px), a = alcakAlt(px);
    if (py < u - 7){ const n = 0.5 + 0.5 * Math.sin(x * 0.21 + Math.cos(z * 0.33) * 2) * Math.cos(z * 0.17); c.copy(cim[1]).lerp(n > 0.5 ? cim[0] : cim[2], Math.abs(n - 0.5) * 0.9); }
    else if (py < u) c.copy(cim[2]).lerp(kum, (py - (u - 7)) / 7);
    else if (py < a) c.copy(kum).lerp(islak, Math.pow((py - u) / (a - u), 1.6));
    else c.copy(dipKum).lerp(dip, Math.min(1, (py - a) / 120));
    if (py < a + 5 && px > -20 && px < 1300){
      const d = Math.min(segM(x, z, yol[0]), segM(x, z, yol[1]));
      if (d < 1.6){ c2.copy(py > u - 2 ? camur : toprak); c.lerp(c2, d < 1.1 ? 0.92 : 0.92 * (1.6 - d) / 0.5); }
    }
    rr[i * 3] = c.r; rr[i * 3 + 1] = c.g; rr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(rr, 3)); geo.computeVertexNormals();
  if (!sabit.zeminDoku){ sabit.zeminDoku = zeminDoku(); sabit.zeminDoku.repeat.set(48, 29); sabit.zeminDoku.encoding = THREE.sRGBEncoding; }
  zeminMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95, map: sabit.zeminDoku, envMapIntensity: 0.25}));
  zeminMesh.receiveShadow = true; sahne.add(zeminMesh);
  // yola düşen dekoru gizle
  for (const d of dekorlar) d.visible = Math.min(segM(d.position.x, d.position.z, yol[0]), segM(d.position.x, d.position.z, yol[1])) > 2.8;
  yolKenari(yol);
  sonBolge = IC.bolge(); sonSu = -1;
}

const dekorlar = [];
function sabitDekor(){
  let t = 11; const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const zeytin = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, zeminY(x, z), z);
    g.add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 1.4 * s, 6), M(R.ahsap[2]), 0, 0.7 * s, 0));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.IcosahedronGeometry((0.6 + rnd() * 0.45) * s, 1), M(i % 2 ? R.zeytin[1] : R.zeytin[0], {flatShading: true}),
      (rnd() - 0.5) * 1.3 * s, (1.6 + rnd() * 0.6) * s, (rnd() - 0.5) * 1.3 * s));
    sahne.add(g); dekorlar.push(g); };
  const servi = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, zeminY(x, z), z);
    g.add(mesh(new THREE.ConeGeometry(0.55 * s, 3.6 * s, 8), M(R.servi[1], {flatShading: true}), 0, 2.0 * s, 0));
    g.add(mesh(new THREE.ConeGeometry(0.4 * s, 1.6 * s, 8), M(R.servi[0], {flatShading: true}), 0, 3.4 * s, 0));
    sahne.add(g); dekorlar.push(g); };
  for (let i = 0, n = 0; i < 600 && n < 55; i++){
    const x = -63 + rnd() * 126, z = -35 + rnd() * 32;
    if (PY(z) > alcakUst(PX(x)) - 14 || (x > 42 && z > -16 && z < 3)) continue;
    n++; (rnd() < 0.55 ? zeytin : servi)(x, z, 0.8 + rnd() * 0.5);
  }
  for (let i = 0; i < 22; i++){ const x = -63 + rnd() * 126, z = -35 + rnd() * 52, s = 0.3 + rnd() * 0.5;
    const k = mesh(new THREE.DodecahedronGeometry(s, 0), M(R.kaya[1], {flatShading: true}), x, zeminY(x, z) + s * 0.3, z); sahne.add(k); dekorlar.push(k); }
  // çimen tutamları ve çiçekler (tek çizim çağrısı)
  const tutam = new THREE.ConeGeometry(0.07, 0.32, 3); tutam.translate(0, 0.16, 0);
  const cimler = new THREE.InstancedMesh(tutam, new THREE.MeshStandardMaterial({color: renk("#ffffff"), roughness: 1}), 1800);
  const cicek = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 5, 4), new THREE.MeshBasicMaterial({color: renk("#fff6d0")}), 260);
  const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), cc = new THREE.Color();
  let ni = 0, nc = 0;
  for (let i = 0; i < 9000 && ni < 1800; i++){
    const x = -64 + rnd() * 128, z = -36 + rnd() * 34; if (PY(z) > alcakUst(PX(x)) - 8) continue;
    q.setFromAxisAngle(pv.set(0, 1, 0), rnd() * 6); sc.setScalar(0.7 + rnd() * 0.8);
    mt.compose(pv.set(x, zeminY(x, z), z), q, sc); cimler.setMatrixAt(ni, mt);
    cimler.setColorAt(ni, cc.set(rnd() < 0.5 ? R.cimen[1] : R.cimen[2])); ni++;
    if (nc < 260 && rnd() < 0.1){ mt.compose(pv.set(x + 0.2, zeminY(x, z) + 0.35, z), q, sc.setScalar(1)); cicek.setMatrixAt(nc, mt);
      cicek.setColorAt(nc, cc.set(["#fff6d0", "#f6c1d3", "#f2c14e"][nc % 3])); nc++; }
  }
  cimler.count = ni; cicek.count = nc; sahne.add(cimler); sahne.add(cicek);
  // değirmen
  const dg = new THREE.Group(), dx = WX(1205), dz = WZ(135); dg.position.set(dx, zeminY(dx, dz), dz);
  dg.add(mesh(new THREE.CylinderGeometry(1.0, 1.4, 4.2, 12), M(R.kirec[1]), 0, 2.1, 0));
  dg.add(mesh(new THREE.ConeGeometry(1.3, 1.4, 12), M(R.kiremit[1]), 0, 4.9, 0));
  const kanat = new THREE.Group(); kanat.position.set(0, 4.1, 1.25);
  for (let i = 0; i < 4; i++){ const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(mesh(new THREE.BoxGeometry(0.35, 3.2, 0.06), M(R.kirec[0]), 0, 1.6, 0)); kanat.add(p); }
  dg.add(kanat); sahne.add(dg); sabit.kanat = kanat;
  ortamDekor(rnd);
  // kale (2B'deki yerinde)
  const g = new THREE.Group(), kx = WX(1150), kz = WZ(290); g.position.set(kx, 1.6, kz);
  const tas = M(R.kirec[1]), kir = M(R.kiremit[1]);
  g.add(mesh(new THREE.BoxGeometry(9, 3.2, 7), tas, 0, 1.6, 0));
  for (const [x, z, h] of [[-4.5, -3.5, 5.6], [4.5, -3.5, 6.4], [-4.5, 3.5, 5.2], [4.5, 3.5, 5.8]]){
    g.add(mesh(new THREE.CylinderGeometry(1.4, 1.55, h, 14), tas, x, h / 2, z));
    const kl = mesh(new THREE.ConeGeometry(1.75, 2.2, 14), kir, x, h + 1.1, z); g.add(kl); (sabit.kaleKulahlar = sabit.kaleKulahlar || []).push(kl);
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM; g.add(mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), tas, x + Math.cos(a) * 1.35, h + 0.1, z + Math.sin(a) * 1.35)); }
  }
  g.add(mesh(new THREE.BoxGeometry(4.2, 5.6, 3.6), tas, 0.5, 2.8, 0));
  sabit.anaKulah = rot(mesh(new THREE.ConeGeometry(3.2, 2.4, 4), kir, 0.5, 6.8, 0), 0, Math.PI / 4, 0); g.add(sabit.anaKulah); sabit.kaleGrup = g;
  g.add(mesh(new THREE.BoxGeometry(0.2, 2.2, 1.8), M(R.ahsap[2]), -4.56, 1.1, 0.2));
  for (let i = -4; i <= 4; i += 1.1) g.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), M(R.kirec[2]), i, 3.45, -3.5));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4), M(R.ahsap[2]), 4.5, 8.2, -3.5));
  const bayrak = mesh(new THREE.PlaneGeometry(1.6, 1, 6, 1), M(R.oyuncu[1], {side: THREE.DoubleSide}), 5.3, 8.6, -3.5); g.add(bayrak); sabit.bayrak = bayrak;
  sabit.flamalar = [];
  for (const [x, z, h] of [[-4.5, -3.5, 5.6], [-4.5, 3.5, 5.2], [4.5, 3.5, 5.8]]){
    g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4), M(R.ahsap[2]), x, h + 2.6, z));
    const fl = mesh(new THREE.PlaneGeometry(0.9, 0.45, 5, 1), M(x < 0 ? R.altin : R.oyuncu[1], {side: THREE.DoubleSide}), x + 0.45, h + 3.05, z); g.add(fl); sabit.flamalar.push(fl);
  }
  // kapı kemeri
  g.add(mesh(new THREE.TorusGeometry(1.0, 0.18, 8, 16, Math.PI).rotateY(Math.PI / 2), M(R.kirec[0]), -4.6, 2.2, 0.2));
  sahne.add(g);
  for (let i = 0; i < 14; i++){ const x = WX(1150 + i * 3), z = WZ(340 + i * 13);
    sahne.add(mesh(new THREE.BoxGeometry(2.2, 0.15, 1.2), M(R.ahsap[1]), x, 1.25 - i * 0.03, z));
    if (i % 3 === 0) sahne.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 4), M(R.ahsap[2]), x + 1, -0.6, z)); }
}
const sabit = {};
function mendirekKur(){
  if (sabit.mendirekler) for (const m of sabit.mendirekler) sahne.remove(m);
  sabit.mendirekler = [];
  for (const m of IC.mendirekler()){
    const x = WX(m.x), z = WZ(m.y), g = mesh(new THREE.CylinderGeometry(1.6, 1.9, 4.4, 16), M(R.kirec[1]), x, zeminY(x, z) + 2.2, z);
    sahne.add(g); sabit.mendirekler.push(g);
  }
}

// ---------- Kule modelleri (2B'deki altı kule) ----------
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
    k.fillStyle = koyu ? "#6f6658" : "#8f8472"; k.fillRect(0, 0, w, h);
    const sira = 8, bh = h / sira;
    for (let y = 0; y < sira; y++){
      let x = (y % 2) * -24; while (x < w){
        const bw = 36 + r() * 26, g = (koyu ? 128 : 178) + r() * 34 | 0;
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
  if (!malz[k]) malz[k] = new THREE.MeshStandardMaterial(Object.assign({map: dokular()[ad], roughness: 0.9, envMapIntensity: 0.25}, opt || {}));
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

// ---------- Düşman modelleri ----------
function korsanModel(tip){
  const reis = !!tip.reis, agir = !!tip.agir, s = (tip.olcek || 1) * (agir ? 1.15 : 1);
  const g = new THREE.Group(), ic = new THREE.Group(); ic.scale.setScalar(s); g.add(ic);
  const bg = new THREE.BoxGeometry(0.22, 0.7, 0.24); bg.translate(0, -0.35, 0);
  const b1 = mesh(bg, M(R.koyu[2]), -0.18, 0.7, 0), b2 = mesh(bg, M(R.koyu[2]), 0.18, 0.7, 0); ic.add(b1); ic.add(b2);
  ic.add(mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.8, 8), M(agir ? R.demir[1] : R.koyu[1]), 0, 1.1, 0));
  ic.add(mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.14, 8), M(R.dusman[1]), 0, 0.82, 0));
  ic.add(mesh(new THREE.SphereGeometry(0.27, 10, 8), M(R.ten[1]), 0, 1.72, 0));
  ic.add(mesh(new THREE.SphereGeometry(0.29, 10, 6, 0, TAM, 0, Math.PI / 2), M(reis ? R.koyu[2] : R.dusman[1]), 0, 1.76, 0));
  if (reis){ ic.add(mesh(new THREE.ConeGeometry(0.5, 0.35, 3), M(R.koyu[2]), 0, 2.05, 0)); ic.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), M(R.altin), 0, 2.1, 0.3)); }
  ic.add(rot(mesh(new THREE.CapsuleGeometry(0.08, 0.38, 4, 6), M(R.ten[1]), -0.42, 1.18, 0), 0, 0, 0.18));
  ic.add(mesh(new THREE.TorusGeometry(0.275, 0.025, 4, 16).rotateX(Math.PI / 2 - 0.25), M(R.koyu[2]), 0, 1.75, 0));
  ic.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), M(R.koyu[2]), 0.09, 1.74, 0.25));
  ic.add(mesh(new THREE.BoxGeometry(0.3, 0.08, 0.05), M("#3b2414"), 0, 0.95, 0.38));
  const kol = new THREE.Group(); kol.position.set(0.4, 1.35, 0);
  kol.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.75), M(R.demir[0], {metalness: 0.6, roughness: 0.3}), 0, -0.25, 0.35)); ic.add(kol);
  if (agir) ic.add(rot(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 14), M(R.ahsap[1]), -0.44, 1.1, 0.1), 0, 0, Math.PI / 2));
  if (tip.fener){   // Fenerci: sol elde parlayan fener
    const f = new THREE.Group(); f.position.set(-0.5, 0.95, 0.22);
    f.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), M("#2b1d14")));
    f.add(mesh(new THREE.BoxGeometry(0.15, 0.2, 0.15), new THREE.MeshBasicMaterial({color: "#ffd36b"})));
    f.add(mesh(new THREE.ConeGeometry(0.14, 0.12, 4), M("#2b1d14"), 0, 0.19, 0));
    const isik = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({color: "#ffcf70", transparent: true, opacity: 0.22, depthWrite: false}));
    f.add(isik); ic.add(f);
  }
  const bar = canBari(reis ? 2.4 : 1.1, "#8bd05f"); bar.position.y = 2.4 * s; g.add(bar);
  Object.assign(g, {b1, b2, kol, bar, deniz: false});
  return g;
}
function kayikModel(tip){
  const s = tip.olcek || 1, g = new THREE.Group(), ic = new THREE.Group(); ic.scale.setScalar(s); g.add(ic);
  const govde = new THREE.Shape(); govde.moveTo(-0.7, -1.5); govde.lineTo(0.7, -1.5); govde.lineTo(0.75, 0.8); govde.quadraticCurveTo(0, 2.3, -0.75, 0.8); govde.closePath();
  const gg = new THREE.ExtrudeGeometry(govde, {depth: 0.6, bevelEnabled: false}); gg.rotateX(Math.PI / 2); gg.translate(0, 0.45, 0);
  ic.add(mesh(gg, M(R.ahsap[1]))); ic.add(mesh(new THREE.BoxGeometry(1.3, 0.08, 2.6), M(R.ahsap[0]), 0, 0.42, 0));
  ic.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.8), M(R.ahsap[2]), 0, 1.8, -0.1));
  const yelken = mesh(new THREE.PlaneGeometry(1.7, 1.6, 4, 2), M(R.dusman[1], {side: THREE.DoubleSide}), 0, 2.0, -0.05); yelken.rotation.y = Math.PI / 2; ic.add(yelken);
  for (const z of [-0.8, 0.4]) ic.add(mesh(new THREE.SphereGeometry(0.22, 8, 6), M(R.ten[1]), 0, 0.75, z));
  const bar = canBari(tip.reis ? 2.6 : 1.3, "#8bd05f"); bar.position.y = 3.4 * s; g.add(bar);
  Object.assign(g, {bar, deniz: true, yelken});
  return g;
}
const barGeo = new THREE.PlaneGeometry(1, 0.14);
function canBari(gen, r1){
  const g = new THREE.Group();
  const a = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({color: "#2a1c17", depthTest: false, transparent: true, opacity: 0.8}));
  const o = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({color: r1, depthTest: false, transparent: true}));
  a.scale.set(gen + 0.1, 1.4, 1); o.scale.set(gen, 1, 1); o.position.z = 0.001; a.renderOrder = 10; o.renderOrder = 11;
  g.add(a); g.add(o); g.on = o; g.gen = gen; return g;
}
const tq = new THREE.Quaternion();
function barAyarla(b, oran, ebeveyn){
  oran = Math.max(0, Math.min(1, oran)); b.on.scale.x = b.gen * oran; b.on.position.x = -b.gen * (1 - oran) / 2; b.visible = oran < 0.999;
  if (b.visible){ ebeveyn.getWorldQuaternion(tq).invert(); b.quaternion.copy(tq).multiply(kamera.quaternion); }
}

let mh = null;
// ---------- Dokular (kodla üretilir, dosya yok) ----------
function tuvalDoku(w, h, ciz){ const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// Su normal dokusu: döşenebilir sinüs toplamından eğim → normal; zamanla kayar
function suNormalDoku(){
  const N = 256, d = new Uint8Array(N * N * 4), h = (x, y) => {
    let v = 0; const k = TAM / N;
    v += Math.sin(x * k * 3 + Math.sin(y * k * 2) * 1.5) * 0.5;
    v += Math.sin((x + y) * k * 5) * 0.25 + Math.sin((x * 2 - y) * k * 7 + 1.3) * 0.18;
    v += Math.sin(y * k * 11 + Math.cos(x * k * 4) * 2) * 0.1;
    return v; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
    const nx = -dx * 2.2, ny = -dy * 2.2, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * N + x) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (nz / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
// Arazi ayrıntısı: açık-koyu benekler (köşe renkleriyle çarpılır)
function zeminDoku(){
  return tuvalDoku(256, 256, (c, w, h) => {
    c.fillStyle = "#e9e9e9"; c.fillRect(0, 0, w, h);
    let t = 5; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++){ const g = 200 + Math.floor(r() * 55); c.fillStyle = "rgb(" + g + "," + g + "," + g + ")";
      c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
    for (let i = 0; i < 500; i++){ const g = 255; c.fillStyle = "rgba(" + g + "," + g + "," + g + ",.5)"; c.fillRect(r() * w, r() * h, 1, 1); }
  });
}
// Kalkan arması: mavi zemin, beyaz sarmal dalga (Gemini tasarımı)
function kalkanDoku(){
  const t = tuvalDoku(128, 128, (c, w) => {
    const g = c.createRadialGradient(w * 0.42, w * 0.38, 6, w / 2, w / 2, w / 2); g.addColorStop(0, "#5c9ee0"); g.addColorStop(1, "#1f4f8a");
    c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.lineCap = "round"; c.lineJoin = "round";
    const dalga = (renk, kal) => {
      c.strokeStyle = renk; c.lineWidth = kal; c.beginPath();
      c.moveTo(18, 88); c.bezierCurveTo(40, 92, 52, 80, 56, 62); c.bezierCurveTo(60, 40, 86, 34, 94, 52);
      c.bezierCurveTo(100, 66, 84, 74, 76, 64); c.bezierCurveTo(70, 56, 78, 48, 84, 54); c.stroke();
      c.beginPath(); c.moveTo(14, 104); c.bezierCurveTo(40, 96, 60, 112, 84, 100); c.bezierCurveTo(98, 94, 106, 98, 114, 92); c.stroke();
    };
    dalga("#163a63", 14); dalga("#f4f1e6", 9);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.encoding = THREE.sRGBEncoding; return t;
}

// ---------- Muhafız modeli (ayrıntılı) ----------
function muhafizModel(){
  const g = new THREE.Group(), ic = new THREE.Group(); g.add(ic);
  const bronz = M(R.bronz[1], {metalness: 0.65, roughness: 0.32}), bronzA = M(R.bronz[0], {metalness: 0.7, roughness: 0.28});
  const deri = M("#6b4526", {roughness: 0.8}), ten = M(R.ten[1], {roughness: 0.7}), mavi = M(R.oyuncu[1]), koyuMavi = M(R.oyuncu[2]);
  const demir = M("#e6c27a", {metalness: 0.85, roughness: 0.25});   // tasarımda bronz kılıç
  // bacaklar: kalça ekleminden sallanır, diz bükülür
  const altin = M("#e9b949", {metalness: 0.95, roughness: 0.22});
  const bacak = (x) => {
    const kalca = new THREE.Group(); kalca.position.set(x, 1.0, 0);
    kalca.add(mesh(new THREE.CapsuleGeometry(0.12, 0.3, 6, 12), ten, 0, -0.22, 0));
    const diz = new THREE.Group(); diz.position.y = -0.45; kalca.add(diz);
    diz.add(mesh(new THREE.CapsuleGeometry(0.105, 0.28, 6, 12), ten, 0, -0.2, 0));
    // sandalet: taban + çapraz kayışlar
    diz.add(mesh(new THREE.BoxGeometry(0.2, 0.06, 0.34), M("#4a2f1a"), 0, -0.47, 0.05));
    for (let k = 0; k < 3; k++) diz.add(mesh(new THREE.TorusGeometry(0.105, 0.012, 4, 12).rotateX(Math.PI / 2), M("#5c3a1e"), 0, -0.42 + k * 0.06, 0));
    // bronz baldırlık (diz kapağı kabartmalı)
    const bal = mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.34, 14, 1, true), bronz, 0, -0.2, 0.015); bal.scale.z = 1.08; diz.add(bal);
    diz.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), bronzA, 0, -0.01, 0.1));
    ic.add(kalca); return {kalca, diz};
  };
  const sol = bacak(-0.17), sag = bacak(0.17);
  // etek (deri şeritler, altında mavi khiton) ve kemer
  ic.add(mesh(new THREE.CylinderGeometry(0.37, 0.43, 0.22, 18, 1, true), mavi, 0, 0.7, 0));
  for (let i = 0; i < 12; i++){ const a = i / 12 * TAM;
    ic.add(rot(mesh(new THREE.BoxGeometry(0.15, 0.36, 0.04), i % 2 ? deri : M("#7c5530"), Math.sin(a) * 0.38, 0.92, Math.cos(a) * 0.36), 0.12, a, 0)); }
  ic.add(mesh(new THREE.TorusGeometry(0.38, 0.05, 6, 20).rotateX(Math.PI / 2), M("#3b2414"), 0, 1.1, 0));
  ic.add(mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), bronzA, 0, 1.1, 0.38));
  // kaslı bronz zırh (tornalanmış profil)
  const profil = [[0.0, 1.08], [0.36, 1.1], [0.4, 1.3], [0.44, 1.55], [0.46, 1.72], [0.36, 1.86], [0.16, 1.92], [0.0, 1.93]].map(p => new THREE.Vector2(p[0], p[1]));
  const zirh = mesh(new THREE.LatheGeometry(profil, 18), bronz); zirh.scale.set(1, 1, 0.82); ic.add(zirh);
  ic.add(mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16, Math.PI).rotateZ(Math.PI), bronzA, 0, 1.62, 0.33));
  // zırh kabartmaları: göğüs çizgileri, karın kası, altın yaka ve etek bandı
  for (const x of [-1, 1]) ic.add(rot(mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 14, Math.PI * 0.8), bronzA, x * 0.13, 1.6, 0.345), 0, 0, x > 0 ? Math.PI * 1.1 : -0.1));
  for (let k = 0; k < 3; k++) for (const x of [-1, 1]) ic.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), bronzA, x * 0.07, 1.22 + k * 0.1, 0.33));
  ic.add(mesh(new THREE.TorusGeometry(0.17, 0.03, 6, 18).rotateX(Math.PI / 2), altin, 0, 1.9, 0));
  { const b = mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 24).rotateX(Math.PI / 2), altin, 0, 1.11, 0); b.scale.z = 0.84; ic.add(b); }
  // kemer kesesi ve kın
  ic.add(mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), M("#5c3a1e"), -0.3, 1.02, 0.22));
  ic.add(rot(mesh(new THREE.BoxGeometry(0.08, 0.6, 0.05), M("#3b2414"), 0.36, 0.82, -0.12), 0.35, 0, 0.2));
  ic.add(rot(mesh(new THREE.BoxGeometry(0.09, 0.06, 0.06), altin, 0.38, 1.1, -0.04), 0.35, 0, 0.2));
  // omuzluklar
  for (const x of [-0.43, 0.43]){ const o = mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, TAM, 0, Math.PI / 2), deri, x, 1.8, 0); o.scale.set(1.1, 0.8, 1); ic.add(o);
    const k = mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 18).rotateX(Math.PI / 2), altin, x, 1.8, 0); k.scale.set(1.1, 1, 1); ic.add(k); }
  // baş: yüz, sakal, Korint miğferi, sorguç
  const bas = new THREE.Group(); bas.position.y = 2.12; ic.add(bas);
  bas.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 10), ten, 0, -0.14, 0));
  bas.add(mesh(new THREE.SphereGeometry(0.21, 16, 12), ten, 0, 0.04, 0));
  // yüz: gözler, kaşlar, burun, bıyık
  for (const x of [-1, 1]){
    bas.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), M("#ffffff", {roughness: 0.3}), x * 0.075, 0.06, 0.18, false));
    bas.add(mesh(new THREE.SphereGeometry(0.017, 6, 4), M("#1b120d"), x * 0.075, 0.06, 0.205, false));
    bas.add(rot(mesh(new THREE.BoxGeometry(0.075, 0.018, 0.02), M("#3b2414"), x * 0.075, 0.105, 0.19, false), 0, 0, x * -0.25));
  }
  bas.add(rot(mesh(new THREE.ConeGeometry(0.03, 0.08, 6), ten, 0, 0.02, 0.21, false), Math.PI / 2.4, 0, 0));
  const migfer = mesh(new THREE.SphereGeometry(0.25, 18, 12, 0, TAM, 0, Math.PI * 0.62), bronz, 0, 0.06, -0.01); bas.add(migfer);
  for (const x of [-0.17, 0.17]) bas.add(rot(mesh(new THREE.BoxGeometry(0.05, 0.2, 0.16), bronz, x, -0.04, 0.12), 0, x > 0 ? -0.35 : 0.35, 0));
  bas.add(mesh(new THREE.BoxGeometry(0.04, 0.16, 0.05), bronzA, 0, 0.02, 0.24));
  // sorguç: altın taşıyıcı üstünde at kılı fırça (dilimli, uçları açık mavi)
  bas.add(mesh(new THREE.BoxGeometry(0.04, 0.06, 0.4), altin, 0, 0.3, -0.02));
  for (let k = 0; k < 14; k++){ const a = Math.PI * (k / 13), r = 0.27;
    const d = mesh(new THREE.BoxGeometry(0.07, 0.16 + Math.sin(a) * 0.06, 0.05), M(k >= 5 && k <= 8 ? (k % 2 ? "#ece6d6" : "#f7f3ea") : (k % 2 ? "#2f6fb3" : "#3f82c9"), {roughness: 0.95}), 0, 0.2 + Math.sin(a) * r, Math.cos(a) * r - 0.02);
    d.rotation.x = -a + Math.PI / 2; bas.add(d); }
  // miğfer: göz yarığı çerçevesi ve altın alın bandı
  bas.add(mesh(new THREE.TorusGeometry(0.25, 0.018, 6, 24, Math.PI).rotateX(Math.PI / 2), altin, 0, 0.11, -0.01));
  // pelerin: omuzdan iner, köşe noktalarıyla dalgalanır
  const pelGeo = new THREE.PlaneGeometry(0.6, 1.02, 4, 8); pelGeo.translate(0, -0.51, 0);
  const pel = mesh(pelGeo, M(R.oyuncu[2], {side: THREE.DoubleSide, roughness: 0.9}), 0, 1.86, -0.34); ic.add(pel);
  pel.taban = Float32Array.from(pelGeo.attributes.position.array); pel.visible = false;   // tasarımda pelerin yok
  // sağ kol: kılıç
  const kolOlustur = (x) => {
    const omuz = new THREE.Group(); omuz.position.set(x, 1.72, 0);
    omuz.add(mesh(new THREE.CapsuleGeometry(0.095, 0.26, 4, 8), ten, 0, -0.2, 0));
    omuz.add(mesh(new THREE.CylinderGeometry(0.14, 0.125, 0.24, 12), mavi, 0, -0.1, 0));   // khiton kolu
    const dirsek = new THREE.Group(); dirsek.position.y = -0.4; omuz.add(dirsek);
    dirsek.add(mesh(new THREE.CapsuleGeometry(0.09, 0.22, 4, 8), ten, 0, -0.15, 0));
    dirsek.add(mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.2, 12), bronz, 0, -0.17, 0));
    dirsek.add(mesh(new THREE.TorusGeometry(0.108, 0.018, 6, 14).rotateX(Math.PI / 2), altin, 0, -0.08, 0));
    dirsek.add(mesh(new THREE.SphereGeometry(0.075, 8, 6), ten, 0, -0.32, 0));
    ic.add(omuz); return {omuz, dirsek};
  };
  const kS = kolOlustur(0.52), kL = kolOlustur(-0.52);
  const kilic = new THREE.Group(); kilic.position.set(0, -0.34, 0.04); kS.dirsek.add(kilic);
  const bicak = new THREE.Shape(); bicak.moveTo(-0.045, 0); bicak.lineTo(0.045, 0); bicak.lineTo(0.06, 0.75); bicak.lineTo(0, 0.95); bicak.lineTo(-0.06, 0.75); bicak.closePath();
  const bg = new THREE.ExtrudeGeometry(bicak, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 1}); bg.translate(0, 0, -0.01); bg.rotateX(Math.PI / 2);
  kilic.add(mesh(bg, demir, 0, 0, 0.12));
  kilic.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.06), bronzA, 0, 0, 0.1));
  kilic.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8).rotateX(Math.PI / 2), M("#3b2414"), 0, 0, 0));
  kilic.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), bronzA, 0, 0, -0.1));
  // sol kol: armalı yuvarlak kalkan
  const kalkan = new THREE.Group(); kalkan.position.set(-0.08, -0.25, 0.18); kL.dirsek.add(kalkan);
  const kyuz = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 28), [M(R.bronz[2]), new THREE.MeshStandardMaterial({map: kalkanDoku(), roughness: 0.6}), M(R.bronz[2])]);
  kyuz.rotation.set(Math.PI / 2, 0, 0); kyuz.castShadow = true; kalkan.add(kyuz);
  kalkan.add(mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 32), bronzA, 0, 0, 0.03));
  kalkan.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), bronzA, 0, 0, 0.06));
  // sırttaki sancak (aura göstergesi)
  ic.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7), M(R.ahsap[2]), -0.2, 2.45, -0.38));
  ic.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), bronzA, -0.2, 3.3, -0.38));
  const sGeo = new THREE.PlaneGeometry(0.5, 0.32, 6, 1); sGeo.translate(0.25, 0, 0);
  { const sp = sGeo.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) * (1 - sp.getX(i) / 0.5 * 0.75)); }
  const sancak = mesh(sGeo, M(R.altin, {side: THREE.DoubleSide}), -0.18, 3.12, -0.38); ic.add(sancak);
  ic.scale.setScalar(0.95);
  // kılıç izi, aura halkası, darbe halkası, can barı
  const izGeo = new THREE.RingGeometry(0.9, 2.8, 24, 1, -Math.PI / 2.6, Math.PI / 1.3); izGeo.rotateX(-Math.PI / 2);
  const iz = new THREE.Mesh(izGeo, new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0, depthWrite: false})); iz.position.y = 1.2; iz.rotation.y = Math.PI / 2; g.add(iz);
  const halkaGeo = new THREE.RingGeometry(IC.MG.aura / 10 - 0.35, IC.MG.aura / 10, 72); halkaGeo.rotateX(-Math.PI / 2);
  const aura = new THREE.Mesh(halkaGeo, new THREE.MeshBasicMaterial({color: R.altin, transparent: true, opacity: 0.3, depthWrite: false})); sahne.add(aura);
  const darbeGeo = new THREE.RingGeometry(0.8, 1, 48); darbeGeo.rotateX(-Math.PI / 2);
  const darbe = new THREE.Mesh(darbeGeo, new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0, depthWrite: false})); sahne.add(darbe);
  const bar = canBari(1.4, "#5fd0c4"); bar.position.y = 3.6; g.add(bar);
  mhIsik = new THREE.PointLight("#ffd9a0", (TEMA3[tema3] || TEMA3.gunduz).mi, 16, 2); mhIsik.position.set(0, 2.8, 0.8); g.add(mhIsik);
  Object.assign(g, {ic, sol, sag, kS, kL, pel, bas, iz, bar, sancak, aura, darbe, kilic});
  sahne.add(g); return g;
}
function muhafizCanlandir(m, t){
  const g = mh, f = m.adim * 0.2, yuru = m.yuruyor ? 1 : 0, sal = Math.sin(f) * yuru;
  g.sol.kalca.rotation.x = sal * 0.75; g.sag.kalca.rotation.x = -sal * 0.75;
  g.sol.diz.rotation.x = Math.max(0, -Math.cos(f)) * 0.9 * yuru; g.sag.diz.rotation.x = Math.max(0, Math.cos(f)) * 0.9 * yuru;
  g.ic.position.y = yuru ? Math.abs(Math.cos(f)) * 0.07 : Math.sin(t * 2) * 0.012;
  g.ic.rotation.x = yuru ? 0.08 : 0;
  // kollar: yürürken sallanır, savuruşta sağ kol önden yay çizer, darbede iki el yukarıdan iner
  const sv = m.savurma > 0 ? 1 - m.savurma / 0.28 : -1;
  g.kL.omuz.rotation.set(-0.5 - sal * 0.2, 0, 0.15); g.kL.dirsek.rotation.set(-0.9, 0, 0);
  if (m.darbeAnim > 0){ const k = 1 - m.darbeAnim / 0.55, a = k < 0.4 ? -2.9 * (k / 0.4) : -2.9 + (k - 0.4) / 0.6 * 3.6;
    g.kS.omuz.rotation.set(a, 0, -0.1); g.kS.dirsek.rotation.set(-0.2, 0, 0); g.kL.omuz.rotation.set(a * 0.7, 0, 0.3); }
  else if (sv >= 0){ g.kS.omuz.rotation.set(-1.4, 1.1 - sv * 2.4, 0); g.kS.dirsek.rotation.set(-0.3, 0, 0); }
  else { g.kS.omuz.rotation.set(-0.35 + sal * 0.35, 0, -0.12); g.kS.dirsek.rotation.set(-0.5, 0, 0); }
  g.kilic.rotation.set(sv >= 0 ? 0.3 : 0.9, 0, 0);
  g.iz.material.opacity = sv >= 0 ? 0.12 * (1 - sv) : 0;
  // pelerin ve sancak dalgalanması
  const pp = g.pel.geometry.attributes.position, tb = g.pel.taban;
  for (let i = 0; i < pp.count; i++){ const y = -tb[i * 3 + 1], x = tb[i * 3];
    pp.setZ(i, -y * (0.18 + 0.32 * yuru) + Math.sin(t * 5 + y * 3 + x * 2) * 0.05 * y + 0.14 * (x / 0.3) * (x / 0.3)); }
  pp.needsUpdate = true; g.pel.geometry.computeVertexNormals();
  const sp = g.sancak.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin(sp.getX(i) * 8 - t * 7) * 0.07 * sp.getX(i) * 2); sp.needsUpdate = true;
}

// ---------- Ortam: bulutlar, martılar, kıyı taşları, yol kenarı ----------
const bulutlar = [], martilar = [];
function ortamDekor(rnd){
  const bm = M("#ffffff", {roughness: 1, flatShading: true});
  for (let i = 0; i < 9; i++){
    const g = new THREE.Group(), n = 3 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++){ const s = 2.5 + rnd() * 2.5, k = mesh(new THREE.IcosahedronGeometry(s, 1), bm, (j - n / 2) * 3 + rnd() * 2, rnd() * 1.2, rnd() * 2.5);
      k.scale.y = 0.55; k.receiveShadow = false; g.add(k); }
    g.position.set(-90 + rnd() * 180, 32 + rnd() * 10, -60 + rnd() * 110); g.hiz = 0.6 + rnd() * 0.8;
    sahne.add(g); bulutlar.push(g);
  }
  const kanatGeo = new THREE.BufferGeometry(); kanatGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.9, 0.15, -0.2, 0.1, 0, -0.35], 3)); kanatGeo.computeVertexNormals();
  const km = new THREE.MeshBasicMaterial({color: "#f8f8f4", side: THREE.DoubleSide});
  for (let i = 0; i < 7; i++){
    const g = new THREE.Group(), s = new THREE.Mesh(kanatGeo, km), l = new THREE.Mesh(kanatGeo, km); l.scale.x = -1;
    g.add(s); g.add(l); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.5), km));
    g.merkez = new THREE.Vector3(-40 + rnd() * 90, 9 + rnd() * 6, 14 + rnd() * 20); g.r = 6 + rnd() * 8; g.faz = rnd() * 6; g.hiz = 0.25 + rnd() * 0.2;
    g.s = s; g.l = l; sahne.add(g); martilar.push(g);
  }
  // kıyı taşları: çimen ile kumsal sınırında
  const tasGeo = new THREE.DodecahedronGeometry(1, 0), tm = M("#8f8676", {flatShading: true, roughness: 1});
  const kiyiTas = new THREE.InstancedMesh(tasGeo, tm, 140), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), e = new THREE.Euler();
  let n = 0;
  for (let px = -20; px < 1300 && n < 140; px += 9 + rnd() * 10){
    const py = alcakUst(px) - 3 + rnd() * 5, x = WX(px), z = WZ(py), s = 0.16 + rnd() * 0.3;
    q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3)); sc.set(s * (1 + rnd() * 0.5), s * 0.7, s);
    mt.compose(pv.set(x, zeminY(x, z) + s * 0.15, z), q, sc); kiyiTas.setMatrixAt(n++, mt);
  }
  kiyiTas.count = n; kiyiTas.castShadow = true; kiyiTas.receiveShadow = true; sahne.add(kiyiTas);
  // çalılar
  const calGeo = new THREE.IcosahedronGeometry(0.6, 1), cal = new THREE.InstancedMesh(calGeo, M("#ffffff", {flatShading: true}), 120), cc = new THREE.Color();
  n = 0;
  for (let i = 0; i < 2000 && n < 120; i++){
    const x = -63 + rnd() * 126, z = -35 + rnd() * 32; if (PY(z) > alcakUst(PX(x)) - 9) continue;
    const s = 0.5 + rnd() * 0.7; q.identity(); sc.set(s, s * 0.7, s);
    mt.compose(pv.set(x, zeminY(x, z) + 0.15, z), q, sc); cal.setMatrixAt(n, mt); cal.setColorAt(n, cc.set(rnd() < 0.5 ? R.zeytin[1] : R.servi[0])); n++;
  }
  cal.count = n; cal.castShadow = true; sahne.add(cal);
  sabit.yolTasGeo = tasGeo; sabit.yolTasMalz = M("#b9b0a0", {flatShading: true, roughness: 1});
}
// yol kenarı taşları: bölge yolları değişince yeniden dizilir
function yolKenari(yollar){
  if (sabit.yolTas) sahne.remove(sabit.yolTas);
  const im = new THREE.InstancedMesh(sabit.yolTasGeo, sabit.yolTasMalz, 900), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
  let n = 0, t = 3; const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647;
  for (const r of yollar){
    for (let i = 1; i < r.length && n < 880; i++){
      const a = r[i - 1], b = r[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.01) continue;
      const nx = -dz / L, nz = dx / L;
      for (let s = 0; s < L && n < 880; s += 1.6){
        for (const yan of [-1, 1]){
          if (rnd() < 0.35) continue;
          const x = a[0] + dx * s / L + nx * yan * 1.75, z = a[1] + dz * s / L + nz * yan * 1.75;
          if (PY(z) > alcakUst(PX(x)) - 3) continue;
          const k = 0.14 + rnd() * 0.12; q.setFromAxisAngle(pv.set(0, 1, 0), rnd() * 6); sc.set(k * 1.3, k * 0.8, k);
          mt.compose(pv.set(x, zeminY(x, z) + k * 0.2, z), q, sc); im.setMatrixAt(n++, mt);
        }
      }
    }
  }
  im.count = n; im.castShadow = true; im.receiveShadow = true; sahne.add(im); sabit.yolTas = im;
}
function ortamCanlandir(dt, t){
  for (const b of bulutlar){ b.position.x += b.hiz * dt; if (b.position.x > 110) b.position.x = -110; }
  for (const m of martilar){
    const a = t * m.hiz + m.faz;
    m.position.set(m.merkez.x + Math.cos(a) * m.r, m.merkez.y + Math.sin(a * 2) * 0.6, m.merkez.z + Math.sin(a) * m.r);
    m.rotation.y = -a; const k = Math.sin(t * 9 + m.faz) * 0.5; m.s.rotation.z = k; m.l.rotation.z = -k;
  }
  if (su.material.normalMap){ su.material.normalMap.offset.set(t * 0.012, t * 0.007); }
}

// ---------- Ayna: 2B nesnelerini 3B'ye eşle ----------
const dusmanMesh = new Map(), kuleMesh = new Map(), mermiMesh = new Map(), parcalar = [];
const mermiGeo = {ok: new THREE.CylinderGeometry(0.04, 0.04, 0.9, 4).rotateX(Math.PI / 2), gulle: new THREE.SphereGeometry(0.28, 8, 6),
                  zift: new THREE.SphereGeometry(0.22, 8, 6), mizrak: new THREE.CylinderGeometry(0.06, 0.06, 1.8, 4).rotateX(Math.PI / 2)};
const mermiMalz = {ok: M("#f3ecdf"), gulle: M(R.kaya[2]), zift: M("#17110e"), mizrak: M(R.ahsap[0])};
function aynala(t){
  const dus = IC.dusmanlar(), kul = IC.kuleler(), mer = IC.mermiler(), sy = IC.suY();
  const gor = new Set();
  for (const d of dus){
    gor.add(d);
    let g = dusmanMesh.get(d);
    if (!g){ g = d.tip.deniz ? kayikModel(d.tip) : korsanModel(d.tip); sahne.add(g); dusmanMesh.set(d, g); g.sonX = d.x; g.sonY = d.y; g.adim = 0; }
    const x = WX(d.x), z = WZ(d.y);
    const hx = d.x - g.sonX, hy = d.y - g.sonY, hz = Math.hypot(hx, hy);
    if (hz > 0.01){ g.yonH = Math.atan2(hx, hy); g.adim += hz; }
    if (d.tutuldu && mh) g.yonH = Math.atan2(IC.muhafiz() ? IC.muhafiz().x - d.x : 0, IC.muhafiz() ? IC.muhafiz().y - d.y : 1);
    g.sonX = d.x; g.sonY = d.y;
    if (g.yonH != null) g.rotation.y += ((g.yonH - g.rotation.y + Math.PI * 3) % TAM - Math.PI) * 0.25;
    if (g.deniz){ g.position.set(x, sy + Math.sin(t * 2 + d.faz) * 0.08, z); g.rotation.z = Math.sin(t * 1.6 + d.faz) * 0.06; g.yelken.rotation.x = Math.sin(t * 2.3 + d.faz) * 0.05; }
    else {
      g.position.set(x, zeminY(x, z), z);
      const f = g.adim * 0.22, yuru = (d.tutuldu || d.sersem > 0) ? 0 : 1;
      g.b1.rotation.x = Math.sin(f) * 0.6 * yuru; g.b2.rotation.x = -Math.sin(f) * 0.6 * yuru;
      g.kol.rotation.x = d.tutuldu ? -0.6 + Math.sin(t * 9 + d.faz) * 0.8 : Math.sin(f) * 0.3;
      g.rotation.z = d.sersem > 0 ? Math.sin(t * 12) * 0.12 : 0;
    }
    if (g.sonCan == null) g.sonCan = d.can;
    if (d.can < g.sonCan - 0.5){
      const fark = g.sonCan - d.can, hy = g.position.y + (g.deniz ? 1.2 : 1.3) * (d.tip.olcek || 1);
      EF.vurus(x, hy, z, fark > d.maxCan * 0.3);
      if (fark >= Math.max(4, d.maxCan * 0.08) && sayilar.length < 30) hasarSayisi(x, hy + 1.1, z, Math.round(fark), fark > d.maxCan * 0.3 ? "#ff9a5a" : "#ffe29a");
      g.pop = 0.14;
    }
    g.sonCan = d.can;
    if (g.pop > 0){ g.pop = Math.max(0, g.pop - 0.02); g.scale.setScalar(1 + g.pop); } else if (g.scale.x !== 1) g.scale.setScalar(1);
    if (g.deniz && Math.random() < 0.35) parcacik("toz", x - Math.sin(g.rotation.y) * 1.6, sy + 0.06, z - Math.cos(g.rotation.y) * 1.6, 0, 0, 0, 1.0, 0.9, "#f4fbf6");
    barAyarla(g.bar, d.can / d.maxCan, g);
  }
  for (const [d, g] of dusmanMesh) if (!gor.has(d)){
    dusmanMesh.delete(d);
    if (d.can <= 0){
      olumBaslat(g);
      if (g.deniz) EF.sicrama(g.position.x, IC.suY(), g.position.z, 16);
      else { EF.toz(g.position.x, g.position.y, g.position.z, 6, 0.8); EF.vurus(g.position.x, g.position.y + 1.2, g.position.z, true); }
    } else sahne.remove(g);
  }
  gor.clear();
  const tipler = IC.KULE_TIPLERI;
  for (const k of kul){
    gor.add(k);
    let g = kuleMesh.get(k);
    if (!g || g.seviye !== k.seviye){
      if (g) sahne.remove(g);
      g = kuleModel(tipler.indexOf(k.tip), k.seviye); g.seviye = k.seviye;
      const x = WX(k.x), z = WZ(k.mendirek ? k.mendirek.y : k.y);
      g.position.set(x, k.mendirek ? zeminY(x, z) + 4.4 : zeminY(x, z), z);
      sahne.add(g); kuleMesh.set(k, g);
    }
    if (g.don && k.aci != null) g.don.rotation.y = Math.PI / 2 - k.aci;
    if (g.kol) g.kol.rotation.x = k.atisT != null && k.atisT < 0.35 ? -1.0 + k.atisT * 2.8 : 0;
    if (g.can) g.can.rotation.z = (k.vurus || 0) * Math.sin(t * 30) * 0.8;
    kuleCanlandir(g, t);
    const batik = k.batik && !k.mendirek;
    g.position.y = (k.mendirek ? zeminY(g.position.x, g.position.z) + 4.4 : zeminY(g.position.x, g.position.z)) - (batik ? 0.15 : 0);
  }
  for (const [k, g] of kuleMesh) if (!gor.has(k)){ sahne.remove(g); kuleMesh.delete(k); }
  gor.clear();
  for (const m of mer){
    gor.add(m);
    let o = mermiMesh.get(m);
    if (!o){ const tur = mermiGeo[m.tur] ? m.tur : "ok"; o = new THREE.Mesh(mermiGeo[tur], mermiMalz[tur]); o.castShadow = true; sahne.add(o); mermiMesh.set(m, o);
      const kg = kuleMesh.get(m.kule); o.y0 = (m.kule && m.kule.kale) ? 5.6 : kg ? kg.position.y + kg.ust : 4; o.tur = tur; }
    const h = m.hedef, hx = h ? h.x : m.x, hy = h ? h.y : m.y;
    const kalan = Math.hypot(hx - m.x, hy - m.y), ilerleme = 1 - Math.min(1, kalan / (m.uz0 || 1));
    const hedefY = h ? (h.tip.deniz ? IC.suY() + 0.7 : zeminY(WX(hx), WZ(hy)) + 1.1) : 1;
    const kavis = (o.tur === "gulle" || o.tur === "zift") ? Math.sin(Math.PI * ilerleme) * 2.5 : Math.sin(Math.PI * ilerleme) * 0.6;
    o.position.set(WX(m.x), o.y0 + (hedefY - o.y0) * ilerleme + kavis, WZ(m.y));
    if (h) o.lookAt(WX(hx), hedefY, WZ(hy));
  }
  for (const [m, o] of mermiMesh) if (!gor.has(m)){
    sahne.remove(o); mermiMesh.delete(m);
    const yy = zeminY(o.position.x, o.position.z), sudaMi = IC.suY() > yy + 0.1;
    if (o.tur === "gulle") EF.patlama(o.position.x, Math.max(yy, IC.suY()), o.position.z, false, sudaMi);
    else if (o.tur === "zift") EF.zift(o.position.x, Math.max(yy, IC.suY()), o.position.z);
  }
}
const parcaGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
function patlama(x, y, z, r1, n){
  for (let i = 0; i < n; i++){
    const m = new THREE.Mesh(parcaGeo, new THREE.MeshBasicMaterial({color: r1, transparent: true})); m.position.set(x, y, z);
    parcalar.push({m, vx: (Math.random() - 0.5) * 6, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 6, omur: 0.6 + Math.random() * 0.3, yas: 0}); sahne.add(m);
  }
}

// ============================================================
// SAVAŞ EFEKTLERİ (3B): kıvılcım, toz, su sıçraması, duman, şok halkası, hasar sayıları, ölüm düşüşü
// Yumuşak daire dokulu sprite parçacıklar; havuzdan alınır, ömrü bitince geri döner.
// ============================================================
const yumusakDoku = (function(){
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const efektler = [], efektHavuz = [];
function efektAl(katki){
  let s = efektHavuz.find(e => !e.visible && e.katki === katki);
  if (!s){
    s = new THREE.Sprite(new THREE.SpriteMaterial({map: yumusakDoku, transparent: true, depthWrite: false,
          blending: katki ? THREE.AdditiveBlending : THREE.NormalBlending}));
    s.katki = katki; s.renderOrder = 5; efektHavuz.push(s); sahne.add(s);
  }
  s.visible = true; return s;
}
// tur: kivilcim | toz | damla | duman | alev | isik
function parcacik(tur, x, y, z, vx, vy, vz, omur, boy, r1){
  const katki = tur === "kivilcim" || tur === "alev" || tur === "isik";
  const s = efektAl(katki);
  s.position.set(x, y, z); s.material.color.set(r1); s.material.opacity = 1;
  s.scale.setScalar(boy);
  efektler.push({s, tur, vx, vy, vz, omur, yas: 0, boy, buyu: tur === "toz" ? 2.2 : tur === "duman" ? 2.8 : tur === "isik" ? 1.6 : 1,
                 yercekim: tur === "kivilcim" ? 9 : tur === "damla" ? 14 : tur === "toz" || tur === "duman" ? -0.6 : tur === "alev" ? -3 : 0});
}
function efektGuncelle(dt){
  for (let i = efektler.length - 1; i >= 0; i--){
    const e = efektler[i]; e.yas += dt;
    const o = e.yas / e.omur;
    if (o >= 1){ e.s.visible = false; efektler.splice(i, 1); continue; }
    e.vy -= e.yercekim * dt;
    e.s.position.x += e.vx * dt; e.s.position.y += e.vy * dt; e.s.position.z += e.vz * dt;
    if (e.tur === "damla" && e.s.position.y < IC.suY()){ e.yas = e.omur; }
    e.s.scale.setScalar(e.boy * (1 + (e.buyu - 1) * o));
    e.s.material.opacity = e.tur === "isik" ? (1 - o) * 0.9 : (o < 0.15 ? 1 : 1 - (o - 0.15) / 0.85) * (e.tur === "duman" ? 0.4 : e.tur === "toz" ? 0.55 : 1);
  }
}
// Hazır patlama tarifleri
const EF = {
  vurus(x, y, z, guclu){                   // kılıç/ok isabeti
    for (let i = 0; i < (guclu ? 12 : 7); i++){ const a = Math.random() * TAM, h = 2 + Math.random() * 4;
      parcacik("kivilcim", x, y, z, Math.cos(a) * h, 1.5 + Math.random() * 3, Math.sin(a) * h, 0.25 + Math.random() * 0.2, 0.16, i % 3 ? "#ffd27a" : "#ffffff"); }
    parcacik("isik", x, y, z, 0, 0, 0, 0.14, guclu ? 1.6 : 1.0, "#fff3c4");
  },
  toz(x, y, z, n, boy, r1){
    for (let i = 0; i < n; i++){ const a = Math.random() * TAM, h = 0.6 + Math.random() * 1.6;
      parcacik("toz", x + Math.cos(a) * 0.3, y + 0.15, z + Math.sin(a) * 0.3, Math.cos(a) * h, 0.4 + Math.random() * 0.6, Math.sin(a) * h, 0.6 + Math.random() * 0.4, boy || 0.7, r1 || "#d9c39a"); }
  },
  sicrama(x, y, z, n){
    for (let i = 0; i < n; i++){ const a = Math.random() * TAM, h = 1 + Math.random() * 2.5;
      parcacik("damla", x, y + 0.1, z, Math.cos(a) * h, 3 + Math.random() * 4, Math.sin(a) * h, 0.8, 0.18 + Math.random() * 0.12, i % 2 ? "#ffffff" : "#aef3ea"); }
    parcacik("toz", x, y + 0.05, z, 0, 0, 0, 0.6, 1.2, "#f4fbf6");
  },
  patlama(x, y, z, buyuk, sudaMi){        // gülle / Kale Topu / Ağır Darbe
    const n = buyuk ? 26 : 14;
    parcacik("isik", x, y + 0.5, z, 0, 0, 0, 0.22, buyuk ? 7 : 3.5, "#ffe9b0");
    for (let i = 0; i < n; i++){ const a = Math.random() * TAM, h = (buyuk ? 4 : 2.5) + Math.random() * 5;
      parcacik("kivilcim", x, y + 0.4, z, Math.cos(a) * h, 3 + Math.random() * 5, Math.sin(a) * h, 0.4 + Math.random() * 0.35, 0.2, i % 2 ? "#ffb35a" : "#fff1c2"); }
    if (sudaMi) EF.sicrama(x, y, z, buyuk ? 26 : 14);
    else { EF.toz(x, y, z, buyuk ? 16 : 9, buyuk ? 1.4 : 0.9, "#cbb48a");
      for (let i = 0; i < 5; i++) parcacik("duman", x + (Math.random() - 0.5) * 2, y + 0.6, z + (Math.random() - 0.5) * 2, 0, 1 + Math.random(), 0, 1.2, buyuk ? 1.3 : 0.8, "#8a8176"); }
    sokHalkasi(x, (sudaMi ? IC.suY() : y) + 0.12, z, buyuk ? 9 : 4.5, sudaMi ? "#f4fbf6" : "#ffe29a");
  },
  zift(x, y, z){ for (let i = 0; i < 10; i++){ const a = Math.random() * TAM, h = 1 + Math.random() * 2;
      parcacik("damla", x, y + 0.2, z, Math.cos(a) * h, 2 + Math.random() * 2, Math.sin(a) * h, 0.6, 0.2, "#17110e"); }
    parcacik("alev", x, y + 0.4, z, 0, 0.8, 0, 0.5, 0.9, "#ff9a3c"); }
};
// genişleyen yer halkası
const sokGeo = new THREE.RingGeometry(0.85, 1, 48).rotateX(-Math.PI / 2), soklar = [];
function sokHalkasi(x, y, z, r, r1){
  const m = new THREE.Mesh(sokGeo, new THREE.MeshBasicMaterial({color: r1, transparent: true, depthWrite: false}));
  m.position.set(x, y, z); m.renderOrder = 4; sahne.add(m); soklar.push({m, r, yas: 0, omur: 0.5});
}
function sokGuncelle(dt){
  for (let i = soklar.length - 1; i >= 0; i--){ const s = soklar[i]; s.yas += dt; const o = s.yas / s.omur;
    if (o >= 1){ sahne.remove(s.m); s.m.material.dispose(); soklar.splice(i, 1); continue; }
    s.m.scale.setScalar(0.3 + s.r * (1 - Math.pow(1 - o, 3))); s.m.material.opacity = 0.85 * (1 - o); }
}
// hasar sayıları: tuvale yazılmış sprite, yukarı süzülür
const sayilar = [];
function hasarSayisi(x, y, z, deger, r1){
  const c = document.createElement("canvas"); c.width = 128; c.height = 64; const k = c.getContext("2d");
  k.font = "800 40px Poppins, sans-serif"; k.textAlign = "center"; k.textBaseline = "middle";
  k.lineWidth = 8; k.strokeStyle = "rgba(42,28,23,.9)"; k.strokeText(String(deger), 64, 34);
  k.fillStyle = r1 || "#ffe29a"; k.fillText(String(deger), 64, 34);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthTest: false}));
  s.position.set(x + (Math.random() - 0.5) * 0.6, y, z); s.scale.set(1.4, 0.7, 1); s.renderOrder = 12; sahne.add(s);
  sayilar.push({s, yas: 0, omur: 0.8});
}
function sayiGuncelle(dt){
  for (let i = sayilar.length - 1; i >= 0; i--){ const n = sayilar[i]; n.yas += dt; const o = n.yas / n.omur;
    if (o >= 1){ sahne.remove(n.s); n.s.material.map.dispose(); n.s.material.dispose(); sayilar.splice(i, 1); continue; }
    n.s.position.y += dt * 1.6; n.s.material.opacity = o < 0.6 ? 1 : 1 - (o - 0.6) / 0.4;
    const k = o < 0.15 ? 0.7 + o * 3 : 1.15 - Math.min(0.15, (o - 0.15)); n.s.scale.set(1.4 * k, 0.7 * k, 1); }
}
// ölüm: korsan devrilir, yere gömülür; kayık yan yatıp batar
const olenler = [];
function olumBaslat(g){ olenler.push({g, yas: 0}); }
function olumGuncelle(dt){
  for (let i = olenler.length - 1; i >= 0; i--){ const o = olenler[i]; o.yas += dt;
    const k = Math.min(1, o.yas / 0.35);
    if (o.g.deniz){ o.g.rotation.z = k * 1.2; o.g.position.y -= dt * 1.2; }
    else { o.g.children[0].rotation.x = -k * Math.PI / 2; if (o.yas > 0.5) o.g.position.y -= dt * 1.4; }
    if (o.g.bar) o.g.bar.visible = false;
    if (o.yas > 1.1){ sahne.remove(o.g); olenler.splice(i, 1); }
  }
}
// Kale seviyeleri (3B): 1 okçular+sancaklar · 2 ana burca kat · 3 altın külahlar + işaret ateşleri
let kaleEkGrup = null, kaleEkSeviye = -1;
const kaleAtesler = [];
function kale3BSeviye(s){
  if (!sabit.kaleGrup) return;
  if (kaleEkGrup) sabit.kaleGrup.remove(kaleEkGrup);
  kaleEkGrup = new THREE.Group(); kaleAtesler.length = 0;
  const g = kaleEkGrup, tas = M(R.kirec[1]), altin = M("#e9b949", {metalness: 0.6, roughness: 0.3});
  for (const r of sabit.kaleKulahlar) r.material = s >= 3 ? altin : M(R.kiremit[1]);
  if (s >= 1){
    for (const [x, z] of [[-2.2, -3.5], [1.2, -3.5], [3.0, 3.5]].slice(0, s)){
      const o = new THREE.Group(); o.position.set(x, 3.4, z);
      o.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 8), M(R.oyuncu[1]), 0, 0.3, 0));
      o.add(mesh(new THREE.SphereGeometry(0.19, 8, 6), M(R.ten[1]), 0, 0.75, 0));
      o.add(mesh(new THREE.SphereGeometry(0.21, 8, 6, 0, TAM, 0, Math.PI / 2), M(R.bronz[1], {metalness: 0.5}), 0, 0.8, 0));
      o.add(rot(mesh(new THREE.TorusGeometry(0.32, 0.03, 4, 12, Math.PI), M(R.ahsap[2]), 0.1, 0.5, 0.25), 0, Math.PI / 2, Math.PI / 2));
      g.add(o);
    }
  }
  if (s >= 2){                                  // ana burca yeni kat
    g.add(mesh(new THREE.BoxGeometry(3.0, 2.0, 2.6), tas, 0.5, 6.6, 0));
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM; g.add(mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), tas, 0.5 + Math.cos(a) * 1.45, 7.75, Math.sin(a) * 1.2)); }
    const kulah = rot(mesh(new THREE.ConeGeometry(2.3, 2.2, 4), s >= 3 ? altin : M(R.kiremit[1]), 0.5, 8.9, 0), 0, Math.PI / 4, 0); g.add(kulah);
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6), M(R.ahsap[2]), 0.5, 10.5, 0));
    const fl = mesh(new THREE.PlaneGeometry(1.2, 0.7, 5, 1), M(s >= 3 ? R.altin : R.oyuncu[1], {side: THREE.DoubleSide}), 1.1, 10.9, 0); g.add(fl); sabit.flamalar.push(fl);
    sabit.anaKulah.visible = false;
  } else if (sabit.anaKulah) sabit.anaKulah.visible = true;
  if (s >= 3){                                  // işaret ateşleri
    for (const [x, z, h] of [[-4.5, -3.5, 7.9], [4.5, 3.5, 8.1]]){
      g.add(mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.4, 10), M(R.demir[1], {metalness: 0.6}), x, h, z));
      const a = mesh(new THREE.ConeGeometry(0.38, 1.0, 8), new THREE.MeshBasicMaterial({color: "#ff9a3c"}), x, h + 0.6, z, false);
      g.add(a); kaleAtesler.push(a);
    }
  }
  sabit.kaleGrup.add(g); kaleEkSeviye = s;
}
function kaleAtesGuncelle(t){
  for (let i = 0; i < kaleAtesler.length; i++){ const a = kaleAtesler[i];
    a.scale.set(1 + Math.sin(t * 13 + i) * 0.12, 1 + Math.sin(t * 17 + i * 2) * 0.25, 1 + Math.cos(t * 11 + i) * 0.12);
    if (Math.random() < 0.25){ const p = new THREE.Vector3(); a.getWorldPosition(p); parcacik("alev", p.x, p.y + 0.4, p.z, (Math.random() - 0.5) * 0.5, 1.5, (Math.random() - 0.5) * 0.5, 0.5, 0.5, "#ffb35a"); }
  }
}
// Kale Topu gülleleri (2B'deki toplar dizisinden)
const topMesh = new Map(), gulleGeo = new THREE.SphereGeometry(0.45, 12, 10);
function topAynala(){
  const tl = IC.toplar ? IC.toplar() : [], gor = new Set(), TOP = IC.TOP;
  for (const b of tl){
    gor.add(b);
    let o = topMesh.get(b);
    if (!o){ o = mesh(gulleGeo, M(R.koyu[2], {metalness: 0.4, roughness: 0.4})); sahne.add(o); topMesh.set(b, o); o.hx = WX(b.x1); o.hz = WZ(b.y1); }
    const k = Math.min(1, b.yas / TOP.ucus), x0 = sabit.kaleGrup.position.x, z0 = sabit.kaleGrup.position.z;
    const x = x0 + (o.hx - x0) * k, z = z0 + (o.hz - z0) * k, y0 = 7, y1 = Math.max(zeminY(o.hx, o.hz), IC.suY());
    o.position.set(x, y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * 9, z);
    if (Math.random() < 0.6) parcacik("duman", x, o.position.y, z, 0, 0.2, 0, 0.45, 0.35, "#b5aa9a");
  }
  for (const [b, o] of topMesh) if (!gor.has(b)){
    sahne.remove(o); topMesh.delete(b);
    const y = zeminY(o.hx, o.hz), sudaMi = IC.suY() > y + 0.1;
    EF.patlama(o.hx, Math.max(y, IC.suY()), o.hz, true, sudaMi); sarsinti = Math.min(1, sarsinti + 0.6);
  }
}

// ---------- Kamera ve geçiş ----------
let yaw = Math.PI / 2 + 0.55, pitch = 0.42, uzak = 11, gecis = 0, yon = 0, sonT = 0, acik = false, cikiyor = false, sarsinti = 0;
const tepePoz = new THREE.Vector3(0, 66, 22), tepeBak = new THREE.Vector3(0, 0, 2), kp = new THREE.Vector3(), kb = new THREE.Vector3();
const yumusak = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function kameraHesap(m, dt){
  if (m && m.oto && m.yuruyor && !surukle.aktif){ const arka = m.yon + Math.PI; yaw += ((arka - yaw + Math.PI * 3) % TAM - Math.PI) * Math.min(1, dt * 1.2); }
  const hx = m ? WX(m.x) : 0, hz = m ? WZ(m.y) : 0, hy = (m ? zeminY(hx, hz) : 1.6) + 1.6;
  const yatay = Math.cos(pitch) * uzak;
  let cx = hx + Math.sin(yaw) * yatay, cz = hz + Math.cos(yaw) * yatay, cy = hy + Math.sin(pitch) * uzak;
  // kamera kalenin içine girmesin: kale kutusuna değmeyene dek yaklaş
  const kaleIc = (x, z) => x > 44.5 && x < 57.5 && z > -12 && z < -1.5;
  for (let u = uzak; u > 3 && kaleIc(cx, cz); u -= 0.5){ const y2 = Math.cos(pitch) * u; cx = hx + Math.sin(yaw) * y2; cz = hz + Math.cos(yaw) * y2; cy = hy + Math.sin(pitch) * u; }
  cy = Math.max(cy, Math.max(zeminY(cx, cz), IC.suY()) + 0.8);
  const k = yumusak(Math.max(0, Math.min(1, gecis)));
  kp.set(cx, cy, cz).lerp(tepePoz, 1 - k); kb.set(hx, hy, hz).lerp(tepeBak, 1 - k);
  const s = sarsinti * sarsinti * 0.3;
  kamera.position.set(kp.x + (Math.random() - 0.5) * s, kp.y + (Math.random() - 0.5) * s, kp.z);
  kamera.lookAt(kb);
  gunes.position.set(kb.x - 40, 60, kb.z - 35); gunes.target.position.copy(kb).setY(0);
}

// ---------- Kare ----------
function kare(dt, t){
  const m = IC.muhafiz();
  if (IC.bolge() !== sonBolge){ araziKur(); mendirekKur(); }
  const sv = IC.su(); if (Math.abs(sv - sonSu) > 0.004){ sonSu = sv; suRenkle(); }
  const pos = suGeo.attributes.position;
  for (let i = 0; i < pos.count; i++){ const x = suTaban[i * 3], z = suTaban[i * 3 + 2]; pos.setY(i, Math.sin(x * 0.35 + t * 1.3) * 0.06 + Math.cos(z * 0.42 + t * 1.1) * 0.05); }
  pos.needsUpdate = true; su.position.y = IC.suY();
  sabit.kanat.rotation.z += dt * 0.6;
  const bp = sabit.bayrak.geometry.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(bp.getX(i) * 3 + t * 6) * 0.12 * (bp.getX(i) + 0.8)); bp.needsUpdate = true;
  for (let i = parcalar.length - 1; i >= 0; i--){ const p = parcalar[i]; p.yas += dt; p.vy -= 14 * dt;
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.material.opacity = 1 - p.yas / p.omur;
    if (p.yas >= p.omur){ sahne.remove(p.m); parcalar.splice(i, 1); } }
  if (sarsinti > 0) sarsinti = Math.max(0, sarsinti - dt * 2.5);
  aynala(t);
  ortamCanlandir(dt, t);
  if (IC.kaleSeviye && IC.kaleSeviye() !== kaleEkSeviye) kale3BSeviye(IC.kaleSeviye());
  kaleAtesGuncelle(t); topAynala();
  efektGuncelle(dt); sokGuncelle(dt); sayiGuncelle(dt); olumGuncelle(dt); darbeIzGuncelle(dt); simsekGuncelle(dt);
  for (const fl of sabit.flamalar){ const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 + t * 6) * 0.08 * (p.getX(i) + 0.45)); p.needsUpdate = true; }
  if (m && m.olu <= 0){
    if (!mh) mh = muhafizModel();
    mh.visible = true;
    const x = WX(m.x), z = WZ(m.y), y = zeminY(x, z), der = IC.suY() - y;
    mh.position.set(x, der > 0.9 ? IC.suY() - 0.9 : y, z); mh.rotation.y = m.yon;
    muhafizCanlandir(m, t);
    if (m.vurdu > 0.1 && !mh.vurduOnce){ const p = new THREE.Vector3(); mh.kilic.getWorldPosition(p); EF.vurus(p.x, p.y, p.z, true); sarsinti = Math.min(1, sarsinti + 0.08); }
    mh.vurduOnce = m.vurdu > 0.1;
    if (m.darbeAnim > 0.3 && !mh.darbeOnce){ EF.patlama(x, Math.max(y, IC.suY()), z, true, der > 0.15); darbeIzEkle(x, Math.max(y, IC.suY()), z, der > 0.15); }
    if (acilisBekliyor){ acilisBekliyor = false; gozAcilisEfekti(x, Math.max(y, IC.suY()), z); }
    izGuncelle(m.savurma > 0 ? 1 : m.darbeAnim > 0 ? 0.8 : 0);
    mh.darbeOnce = m.darbeAnim > 0.3;
    if (m.yuruyor && Math.random() < (m.kos ? 0.45 : 0.22)){
      if (der > 0.05) EF.sicrama(x, IC.suY(), z, 3); else parcacik("toz", x, y + 0.1, z, (Math.random() - 0.5), 0.4, (Math.random() - 0.5), 0.5, 0.45, "#d9c39a");
    }
    mh.aura.visible = true; mh.aura.position.set(x, Math.max(y, IC.suY()) + 0.08, z); mh.aura.material.opacity = 0.2 + Math.sin(t * 3) * 0.08;
    const dk = m.darbeAnim > 0 ? 1 - m.darbeAnim / 0.55 : 1;
    mh.darbe.position.set(x, Math.max(y, IC.suY()) + 0.15, z); mh.darbe.scale.setScalar(0.5 + dk * IC.MG.darbeYaricap / 10); mh.darbe.material.opacity = m.darbeAnim > 0 ? 0.9 * (1 - dk) : 0;
    barAyarla(mh.bar, m.can / IC.canSiniri(), mh);
  } else if (mh){ mh.visible = false; mh.aura.visible = false; mh.darbe.material.opacity = 0; izGuncelle(0); }
  kameraHesap(m, dt);
  renderer.render(sahne, kamera);
  hudTazele(m);
}


// ---------- Harita teması (gündüz / gün batımı / gece / fırtına) ----------
const TEMA3 = {
  gunduz:    {ust: "#5fa9d6", ufuk: "#d9f0f2", sis: "#a9d8e8", sisY: 80, sisU: 190, hg: "#fff4dc", hy: "#55786a", hi: 0.7,  gr: "#fff0d2", gi: 1.35, kr: "#9fd3ff", ki: 0.45, poz: 1.08, mi: 0.35, env: 1},
  gunbatimi: {ust: "#4f4f93", ufuk: "#ffb685", sis: "#e9a98a", sisY: 70, sisU: 180, hg: "#ffd7b0", hy: "#4f4256", hi: 0.62, gr: "#ffaa66", gi: 1.25, kr: "#b9a6ff", ki: 0.35, poz: 1.05, mi: 0.7, env: 0.7},
  gece:      {ust: "#070d22", ufuk: "#24345e", sis: "#1a2646", sisY: 55, sisU: 150, hg: "#7d92d6", hy: "#141a2a", hi: 0.3,  gr: "#a9bcff", gi: 0.38, kr: "#6f8fd8", ki: 0.2,  poz: 0.82, mi: 2.0, env: 0.15},
  firtina:   {ust: "#36414c", ufuk: "#8a959f", sis: "#7a8692", sisY: 45, sisU: 140, hg: "#b4bec8", hy: "#38424c", hi: 0.45, gr: "#ccd6e0", gi: 0.5,  kr: "#9fb2c4", ki: 0.25, poz: 0.88, mi: 1.1, env: 0.35}
};
function temaUygula(ad){
  const T = TEMA3[ad] || TEMA3.gunduz; tema3 = TEMA3[ad] ? ad : "gunduz";
  const p = gokMesh.geometry.attributes.position, col = gokMesh.geometry.attributes.color, c = new THREE.Color(), ust = renk(T.ust), ufuk = renk(T.ufuk);
  for (let i = 0; i < p.count; i++){ const y = p.getY(i) / 300; c.copy(ufuk).lerp(ust, Math.pow(Math.max(0, y), 0.6)); col.setXYZ(i, c.r, c.g, c.b); }
  col.needsUpdate = true;
  sahne.fog.color.set(T.sis); sahne.fog.near = T.sisY; sahne.fog.far = T.sisU;
  hemi.color.set(T.hg); hemi.groundColor.set(T.hy); hemi.intensity = hemi.taban = T.hi;
  gunes.color.set(T.gr); gunes.intensity = T.gi; kenarIsik.color.set(T.kr); kenarIsik.intensity = T.ki;
  renderer.toneMappingExposure = T.poz;
  if (mhIsik) mhIsik.intensity = T.mi;
  yildizlar.visible = tema3 === "gece";
  // ortam yansıması (gündüz gökyüzünden üretildi): gece ve fırtınada kısılır, yoksa su ve kum ışıl ışıl kalır
  envCarpan = T.env;
  sahne.traverse(o => { const ms = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const mt of ms){ if (mt.envMapIntensity === undefined) continue;
      if (mt.userData.envTaban === undefined) mt.userData.envTaban = mt.envMapIntensity;
      mt.envMapIntensity = mt.userData.envTaban * envCarpan; } });
}
function simsekGuncelle(dt){
  if (tema3 !== "firtina"){ if (simsek > 0){ simsek = 0; hemi.intensity = hemi.taban; } return; }
  simsekSayac -= dt;
  if (simsekSayac <= 0){ simsek = 1; simsekSayac = 5 + Math.random() * 7; }
  if (simsek > 0){ simsek = Math.max(0, simsek - dt * 5); hemi.intensity = hemi.taban + 2.4 * simsek * (0.6 + 0.4 * Math.sin(simsek * 40)); }
}

// ---------- Kılıç izi: kılıç ucunun son konumlarından parlayan şerit ----------
const IZ_N = 14; let izSerit = null;
const izUc = new THREE.Vector3(), izKok = new THREE.Vector3();
function izKur(){
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(IZ_N * 2 * 3), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(IZ_N * 2 * 4), 4));
  const idx = []; for (let i = 0; i < IZ_N - 1; i++){ const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
                                                               blending: THREE.AdditiveBlending, fog: false}));
  m.frustumCulled = false; m.renderOrder = 6; sahne.add(m);
  izSerit = {m, ornek: []};
}
function izGuncelle(guc){
  if (!izSerit) izKur();
  if (!mh || !mh.visible){ izSerit.m.visible = false; izSerit.ornek.length = 0; return; }
  izSerit.m.visible = true;
  mh.kilic.updateWorldMatrix(true, false);
  izUc.set(0, 0, 1.07).applyMatrix4(mh.kilic.matrixWorld); izKok.set(0, 0, 0.3).applyMatrix4(mh.kilic.matrixWorld);
  izSerit.ornek.unshift({u: izUc.clone(), k: izKok.clone(), g: guc});
  if (izSerit.ornek.length > IZ_N) izSerit.ornek.length = IZ_N;
  const pos = izSerit.m.geometry.attributes.position, col = izSerit.m.geometry.attributes.color, o = izSerit.ornek;
  for (let i = 0; i < IZ_N; i++){
    const s = o[Math.min(i, o.length - 1)], a = s.g * (1 - i / IZ_N);
    pos.setXYZ(i * 2, s.u.x, s.u.y, s.u.z); pos.setXYZ(i * 2 + 1, s.k.x, s.k.y, s.k.z);
    col.setXYZW(i * 2, 0.88, 0.98, 1, a * 0.95); col.setXYZW(i * 2 + 1, 0.25, 0.7, 1, a * 0.22);
  }
  pos.needsUpdate = col.needsUpdate = true;
}

// ---------- Ağır Darbe izleri: ışık sütunu, yer çatlağı, toprak parçaları ----------
const catlakDoku = (function(){
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, "rgba(40,24,10,.85)"); g.addColorStop(0.35, "rgba(60,38,18,.45)"); g.addColorStop(1, "rgba(60,38,18,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "rgba(30,18,8,.9)"; x.lineCap = "round";
  let tohum = 11; const r = () => ((tohum = (tohum * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 11; i++){
    let a = i / 11 * Math.PI * 2 + r() * 0.4, px = 128, py = 128, w = 6;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 6; k++){ a += (r() - 0.5) * 0.7; const l = 12 + r() * 12; px += Math.cos(a) * l; py += Math.sin(a) * l; x.lineWidth = w; x.lineTo(px, py); w *= 0.75; }
    x.stroke();
  }
  return new THREE.CanvasTexture(c);
})();
const darbeIzleri = [];
function darbeIzEkle(x, y, z, sudaMi){
  const R0 = IC.MG.darbeYaricap / 10;
  // ışık sütunu
  const sutun = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 10, 20, 1, true),
    new THREE.MeshBasicMaterial({color: "#ffe39a", transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false}));
  sutun.position.set(x, y + 5, z); sutun.renderOrder = 6; sahne.add(sutun);
  darbeIzleri.push({m: sutun, tur: "sutun", yas: 0, omur: 0.45});
  // yer çatlağı (suda köpük halkası olur)
  if (!sudaMi){
    const cat = new THREE.Mesh(new THREE.PlaneGeometry(R0 * 1.3, R0 * 1.3).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({map: catlakDoku, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
    cat.position.set(x, y + 0.06, z); cat.rotation.y = Math.random() * TAM; cat.renderOrder = 3; sahne.add(cat);
    darbeIzleri.push({m: cat, tur: "catlak", yas: 0, omur: 2.6});
    for (let i = 0; i < 10; i++){
      const a = Math.random() * TAM, h = 3 + Math.random() * 4;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.2), new THREE.MeshStandardMaterial({color: i % 3 ? R.toprak[1] : R.kaya[1], transparent: true}));
      p.position.set(x + Math.cos(a) * 0.6, y + 0.3, z + Math.sin(a) * 0.6); p.rotation.set(Math.random() * 3, Math.random() * 3, 0); p.castShadow = true; sahne.add(p);
      parcalar.push({m: p, vx: Math.cos(a) * h, vy: 5 + Math.random() * 4, vz: Math.sin(a) * h, yas: 0, omur: 0.9});
    }
  }
  // videodaki gibi altın kıvılcım patlaması; suda damla tacı
  for (let i = 0; i < 26; i++){ const a = i / 26 * TAM + Math.random() * 0.2, h = 5 + Math.random() * 6;
    parcacik("kivilcim", x + Math.cos(a) * 0.4, y + 0.3, z + Math.sin(a) * 0.4, Math.cos(a) * h, 3 + Math.random() * 5, Math.sin(a) * h, 0.4 + Math.random() * 0.35, 0.2, i % 3 ? "#ffd54a" : "#ffffff"); }
  if (sudaMi) for (let i = 0; i < 18; i++){ const a = i / 18 * TAM, h = 2.5 + Math.random() * 2.5;
    parcacik("damla", x + Math.cos(a) * 0.8, y + 0.2, z + Math.sin(a) * 0.8, Math.cos(a) * h, 6 + Math.random() * 4, Math.sin(a) * h, 1.0, 0.22, i % 2 ? "#8fd3f5" : "#e8f8ff"); }
  // iki halka: biri hemen, biri biraz sonra
  sokHalkasi(x, y + 0.14, z, R0 * 1.15, "#fff6d8");
  darbeIzleri.push({tur: "gecikme", yas: 0, omur: 0.13, f: () => sokHalkasi(x, y + 0.16, z, R0 * 0.75, "#f2c14e")});
}
function darbeIzGuncelle(dt){
  for (let i = darbeIzleri.length - 1; i >= 0; i--){
    const d = darbeIzleri[i]; d.yas += dt; const o = d.yas / d.omur;
    if (o >= 1){ if (d.f) d.f(); if (d.m){ sahne.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); } darbeIzleri.splice(i, 1); continue; }
    if (d.tur === "sutun"){ d.m.scale.set(1 + o * 0.6, 0.4 + o * 0.9, 1 + o * 0.6); d.m.material.opacity = 0.55 * (1 - o); }
    else if (d.tur === "catlak") d.m.material.opacity = o < 0.6 ? 1 : 1 - (o - 0.6) / 0.4;
  }
}
// Muhafız Gözü açılış efekti: altın kıvılcımlar yükselir, halka yayılır
function gozAcilisEfekti(x, y, z){
  parcacik("isik", x, y + 1.4, z, 0, 0, 0, 0.35, 5, "#ffe9b0");
  for (let i = 0; i < 28; i++){ const a = i / 28 * TAM, r0 = 1.2 + Math.random() * 0.6;
    parcacik("kivilcim", x + Math.cos(a) * r0, y + 0.2, z + Math.sin(a) * r0, Math.cos(a) * 0.6, 6 + Math.random() * 4, Math.sin(a) * 0.6, 0.7 + Math.random() * 0.4, 0.22, i % 2 ? "#f2c14e" : "#fff3c4"); }
  sokHalkasi(x, y + 0.12, z, 6, "#f2c14e");
}
let acilisBekliyor = false, yardimZaman = 0;

// ---------- Arayüz (3B) ----------
const css = document.createElement("style");
css.textContent = `
#goz3d{position:fixed;inset:0;z-index:8;opacity:0;pointer-events:none;transition:opacity .45s;}
#goz3d.acik{opacity:1;pointer-events:auto;}
#goz3d canvas{display:block;touch-action:none;}
body.mg-acik #kulePanel,body.mg-acik #dalgaBilgi,body.mg-acik #kuleMenu{visibility:hidden;}
.mg-yardim{transition:opacity .8s;} .mg-yardim.gizli{opacity:0 !important;}
#mgVinyet{position:fixed;inset:0;z-index:9;pointer-events:none;opacity:0;transition:opacity .6s;box-shadow:inset 0 0 140px 10px rgba(242,193,78,.32);}
body.mg-acik #mgVinyet{opacity:1;}
#mgVinyet.son{box-shadow:inset 0 0 160px 20px rgba(226,87,76,.5);animation:mgSon .45s ease-in-out infinite alternate;}
@keyframes mgSon{from{opacity:.45}to{opacity:1}}
#mgHud{position:fixed;inset:0;z-index:12;pointer-events:none;display:none;font-family:inherit;}
body.mg-acik #mgHud{display:block;}
#mgSurePortre{width:30px;height:30px;border-radius:50%;vertical-align:middle;margin:-6px 6px -4px 0;background:#16425c;border:2px solid #f2c14e;}
#mgSurePortre:not([src]){display:none;}
#mgSure{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(320px,60vw);text-align:center;font-weight:700;font-size:13px;
        text-shadow:0 1px 3px rgba(0,0,0,.7);}
#mgSure i{display:block;height:7px;border-radius:4px;background:rgba(14,39,54,.85);margin-top:4px;overflow:hidden;border:1.5px solid rgba(243,236,223,.3);}
#mgSure i b{display:block;height:100%;background:linear-gradient(90deg,#f2c14e,#ffe29a);}
#mgNot{position:absolute;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 34px);left:50%;transform:translateX(-50%);font-size:12px;font-weight:600;opacity:.9;text-shadow:0 1px 3px #000;white-space:nowrap;}
.mg-dugmeler{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end;pointer-events:auto;}
.mg-d{font:inherit;font-weight:700;font-size:13px;color:#f3ecdf;background:rgba(14,39,54,.92);border:2px solid rgba(243,236,223,.25);border-radius:999px;
      padding:8px 14px;display:flex;flex-direction:column;align-items:center;line-height:1.15;cursor:pointer;}
.mg-d span{font-size:10.5px;font-weight:600;opacity:.75;}
.mg-d.acik{background:#5fd0c4;color:#2a1c17;border-color:#aef3ea;}
#mgDarbe{width:78px;height:78px;border-radius:50%;justify-content:center;position:relative;border-color:#f2c14e;
         background:conic-gradient(rgba(242,193,78,.55) var(--dolu,360deg), rgba(14,39,54,.92) 0);}
#mgDarbe:disabled{opacity:.7;cursor:not-allowed;}
#mgSaldir{display:none;width:86px;height:86px;border-radius:50%;justify-content:center;font-size:15px;}
.mg-yardim{position:absolute;left:12px;bottom:max(12px,env(safe-area-inset-bottom));font-size:12px;line-height:1.5;opacity:.8;background:rgba(14,39,54,.6);
           padding:6px 10px;border-radius:10px;}
#mgJoy{position:absolute;left:0;top:90px;bottom:0;width:42%;pointer-events:auto;display:none;touch-action:none;}
#mgSaldir,#mgDarbe,.mg-dugmeler{touch-action:none;}
#mgJoyTop{position:fixed;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid rgba(243,236,223,.3);background:rgba(14,39,54,.35);display:none;}
#mgJoyTop.acik{display:block;} #mgJoyTop i{position:absolute;left:30px;top:30px;width:50px;height:50px;border-radius:50%;background:rgba(243,236,223,.55);}
@media (pointer:coarse){ #mgJoy{display:block;} #mgSaldir{display:flex;} .mg-yardim{display:none;} .mg-d span{display:none;}
  #mgSure{left:max(12px,env(safe-area-inset-left));transform:none;width:min(220px,36vw);text-align:left;}
  #mgNot{left:max(12px,env(safe-area-inset-left));transform:none;} }
@media (pointer:coarse) and (orientation:portrait){ #mgDon,#mgOto{position:fixed;right:max(12px,env(safe-area-inset-right));min-width:96px;}
  #mgDon{top:104px;} #mgOto{top:152px;} }
`;
document.head.appendChild(css);
const hudEl = document.createElement("div"); hudEl.id = "mgHud";
const LL = (tr, en) => (typeof DIL !== "undefined" && DIL === "en" ? en : tr);
hudEl.innerHTML = `<div id="mgSure"><img id="mgSurePortre" alt=""><span id="mgSureAd">${LL("Muhafız Gözü", "Warden's Eye")}</span> · <span id="mgSn">30</span><i><b id="mgSureB"></b></i></div><div id="mgNot"></div>
<div class="mg-yardim" id="mgYardim"></div>
<div id="mgJoy"></div><div id="mgJoyTop"><i></i></div>
<div class="mg-dugmeler"><button class="mg-d" id="mgDon"><b></b><span>V</span></button>
<button class="mg-d" id="mgOto"><b></b><span>O</span></button>
<button class="mg-d" id="mgDarbe"><b></b></button><button class="mg-d" id="mgSaldir"></button></div>`;
document.body.appendChild(hudEl);
const $ = id => document.getElementById(id);
if (IC.portre) $("mgSurePortre").src = IC.portre();
let hudSayac = 0, vinyet = null;
function hudTazele(m){
  if (!m) return;
  if ((hudSayac = (hudSayac + 1) % 6) !== 0) return;
  if (!vinyet){ vinyet = document.createElement("div"); vinyet.id = "mgVinyet"; document.body.appendChild(vinyet); }
  vinyet.classList.toggle("son", IC.gozKalan() < 5);
  $("mgSn").textContent = Math.ceil(IC.gozKalan()) + LL(" sn", " s"); $("mgSureB").style.width = Math.max(0, IC.gozKalan() / IC.gozSure() * 100).toFixed(1) + "%";
  $("mgNot").textContent = m.oto ? LL("Muhafız: ", "Warden: ") + m.not : (m.tutulan ? LL("Bir korsanı tutuyorsun", "You are holding a pirate") : "");
  $("mgOto").classList.toggle("acik", !!m.oto); $("mgOto").querySelector("b").textContent = m.oto ? LL("Otomatik: AÇIK", "Auto: ON") : LL("Otomatik", "Auto");
  const d = $("mgDarbe"); d.disabled = m.darbeKalan > 0;
  d.style.setProperty("--dolu", Math.round((1 - m.darbeKalan / IC.MG.darbeBekleme) * 360) + "deg");
}

// ---------- Girdi ----------
const tus = {}, joy = {aktif: false, x: 0, y: 0};
const surukle = {aktif: false, x: 0, y: 0, hareket: 0, id: null};
function girdiYaz(){
  const m = IC.muhafiz(); if (!m) return;
  let fx = (tus.d ? 1 : 0) - (tus.a ? 1 : 0), fz = (tus.w ? 1 : 0) - (tus.s ? 1 : 0);
  if (joy.aktif){ fx = joy.x; fz = -joy.y; }
  if ((fx || fz) && m.oto){ m.oto = false; }
  const sx = Math.cos(yaw), sz = -Math.sin(yaw), ix = -Math.sin(yaw), iz = -Math.cos(yaw);
  m.gx = ix * fz + sx * fx; m.gy = iz * fz + sz * fx; m.kos = !!tus.shift; m.saldir = !!tus.saldir;
}
const HARITA = {w: "w", arrowup: "w", a: "a", arrowleft: "a", s: "s", arrowdown: "s", d: "d", arrowright: "d", shift: "shift"};
window.addEventListener("keydown", e => {
  if (!acik) return;
  const k = e.key.toLowerCase();
  if (HARITA[k]){ tus[HARITA[k]] = true; e.preventDefault(); return; }
  if (e.repeat) return;
  if (k === "q" || k === "c"){ e.preventDefault(); IC.mgDarbe(); }   // Boşluk 2B'deki gibi duraklatır
  else if (k === "e" || k === "j") IC.mgSaldir();
  else if (k === "o"){ const m = IC.muhafiz(); if (m) m.oto = !m.oto; }
  else if (k === "v" || k === "escape") IC.mgBitir("oyuncu");
}, true);
window.addEventListener("keyup", e => { const k = HARITA[e.key.toLowerCase()]; if (k) tus[k] = false; });
window.addEventListener("blur", () => { for (const k in tus) tus[k] = false; });
kap.addEventListener("pointerdown", e => {
  if (e.pointerType === "touch" && e.clientX < window.innerWidth * 0.42) return;
  surukle.aktif = true; surukle.x = e.clientX; surukle.y = e.clientY; surukle.hareket = 0; surukle.id = e.pointerId; kap.setPointerCapture(e.pointerId);
});
kap.addEventListener("pointermove", e => {
  if (!surukle.aktif || e.pointerId !== surukle.id) return;
  const dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; surukle.x = e.clientX; surukle.y = e.clientY; surukle.hareket += Math.abs(dx) + Math.abs(dy);
  yaw -= dx * 0.006; pitch = Math.max(0.12, Math.min(1.25, pitch + dy * 0.004));
});
kap.addEventListener("pointerup", e => { if (e.pointerId !== surukle.id) return; if (surukle.hareket < 6 && e.pointerType === "mouse" && e.button === 0) IC.mgSaldir(); surukle.aktif = false; });
kap.addEventListener("wheel", e => { uzak = Math.max(5, Math.min(26, uzak + e.deltaY * 0.01)); e.preventDefault(); }, {passive: false});
(function(){
  const alan = $("mgJoy"), top = $("mgJoyTop"); let id = null, ox = 0, oy = 0;
  alan.addEventListener("pointerdown", e => { id = e.pointerId; ox = e.clientX; oy = e.clientY; joy.aktif = true; alan.setPointerCapture(id);
    top.style.left = ox + "px"; top.style.top = oy + "px"; top.classList.add("acik"); });
  alan.addEventListener("pointermove", e => { if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const u = Math.hypot(dx, dy), r = 50;
    if (u > r){ dx *= r / u; dy *= r / u; } joy.x = dx / r; joy.y = dy / r; top.firstElementChild.style.transform = "translate(" + dx + "px," + dy + "px)"; });
  const bit = e => { if (e.pointerId !== id) return; id = null; joy.aktif = false; joy.x = joy.y = 0; top.classList.remove("acik"); };
  alan.addEventListener("pointerup", bit); alan.addEventListener("pointercancel", bit);
})();
$("mgDon").addEventListener("click", () => IC.mgBitir("oyuncu"));
$("mgOto").addEventListener("click", () => { const m = IC.muhafiz(); if (m) m.oto = !m.oto; });
$("mgDarbe").addEventListener("click", () => IC.mgDarbe());
$("mgSaldir").addEventListener("pointerdown", e => { e.preventDefault(); IC.mgSaldir(); tus.saldir = true; });
["pointerup", "pointercancel", "pointerleave"].forEach(t => $("mgSaldir").addEventListener(t, () => tus.saldir = false));

// ---------- Aç / kapat ----------
let dongu = false, kilit = false;
function adim(su){
  if (!acik && !cikiyor){ dongu = false; return; }
  const t = su / 1000, dt = Math.min(0.05, t - (sonT || t)); sonT = t;
  if (!kilit) ilerle(dt, t);
  requestAnimationFrame(adim);
}
function ilerle(dt, t){
  if (cikiyor){ gecis -= dt / 0.9; if (gecis <= 0){ gecis = 0; cikiyor = false; kap.classList.remove("acik"); document.body.classList.remove("mg-acik"); } }
  else if (gecis < 1) gecis = Math.min(1, gecis + dt / 1.3);
  girdiYaz(); kare(dt, t || performance.now() / 1000);
}
function hudMetinleri(){
  $("mgSureAd").textContent = LL("Muhafız Gözü · ağır çekim", "Warden's Eye · slow-mo");
  $("mgYardim").innerHTML = LL("WASD yürü · Shift koş · Sol tık / E vur · C Ağır Darbe<br>Fareyle sürükle: kamera · O otomatik · Boşluk duraklat · V / Esc 2B'ye dön",
                               "WASD move · Shift run · Left click / E strike · C Heavy Blow<br>Drag: camera · O auto · Space pause · V / Esc back to 2D");
  $("mgDon").querySelector("b").textContent = LL("2B'ye dön", "Back to 2D");
  $("mgOto").querySelector("b").textContent = LL("Otomatik", "Auto");
  $("mgDarbe").innerHTML = LL("<b>Ağır<br>Darbe</b><span>C</span>", "<b>Heavy<br>Blow</b><span>C</span>");
  $("mgSaldir").textContent = LL("Vur", "Strike");
}
window.addEventListener("mg-basla", () => {
  hudMetinleri();
  if (!kurulu) kur();
  const tm = IC.tema ? IC.tema() : "gunduz"; if (tm !== tema3) temaUygula(tm);
  acilisBekliyor = true;
  { const y = $("mgYardim"); y.classList.remove("gizli"); clearTimeout(yardimZaman); yardimZaman = setTimeout(() => y.classList.add("gizli"), 7000); }
  const m = IC.muhafiz(); yaw = Math.PI / 2 + 0.55; pitch = 0.42; uzak = 11; gecis = 0;
  if (m) yaw = m.yon + Math.PI;
  acik = true; cikiyor = false; kap.classList.add("acik"); document.body.classList.add("mg-acik");
  if (!dongu){ dongu = true; sonT = 0; requestAnimationFrame(adim); }
});
window.addEventListener("mg-bitir", () => { acik = false; cikiyor = true; for (const k in tus) tus[k] = false; joy.aktif = false; });
window.addEventListener("mg-darbe", () => { sarsinti = Math.min(1, sarsinti + 0.75); });
// test/kayıt: zamanı dışarıdan ilerlet
window.GOZ3D = {tema: () => tema3, temaUygula: ad => { if (kurulu) temaUygula(ad); }, kameraPoz: () => kamera ? [kamera.position.x, kamera.position.y, kamera.position.z, yaw, gecis] : null, kilit: v => { kilit = !!v; }, kare: (dt, t) => { if (kurulu) ilerle(dt, t); }, acikMi: () => acik, gecis: () => gecis,
  tus: (k, v) => { tus[k] = !!v; }, kamera: (y, p, u) => { if (y != null) yaw = y; if (p != null) pitch = p; if (u != null) uzak = u; }};
})();
