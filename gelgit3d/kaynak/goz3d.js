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
const malz = {};
const renk = c => new THREE.Color(c);
function M(c, opt){ const k = c + (opt ? JSON.stringify(opt) : ""); if (!malz[k]) malz[k] = new THREE.MeshStandardMaterial(Object.assign({color: renk(c), roughness: 0.85}, opt || {})); return malz[k]; }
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
  sahne.add(new THREE.Mesh(gokGeo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false})));
  sahne.add(new THREE.HemisphereLight("#fff4dc", "#55786a", 0.7));
  gunes = new THREE.DirectionalLight("#fff0d2", 1.35);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 170});
  gunes.shadow.bias = -0.0005; gunes.shadow.normalBias = 0.02;
  sahne.add(gunes); sahne.add(gunes.target);
  // su: derinliğe göre renk (köpük, sığlık, derin), dalgalanan yüzey
  suGeo = new THREE.PlaneGeometry(260, 170, 130, 85); suGeo.rotateX(-Math.PI / 2);
  suTaban = Float32Array.from(suGeo.attributes.position.array);
  suRenk = new Float32Array(suGeo.attributes.position.count * 4);
  suGeo.setAttribute("color", new THREE.BufferAttribute(suRenk, 4));
  su = new THREE.Mesh(suGeo, new THREE.MeshStandardMaterial({vertexColors: true, transparent: true, roughness: 0.12, metalness: 0.1, depthWrite: false}));
  su.renderOrder = 2; sahne.add(su);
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
  zeminMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95}));
  zeminMesh.receiveShadow = true; sahne.add(zeminMesh);
  // yola düşen dekoru gizle
  for (const d of dekorlar) d.visible = Math.min(segM(d.position.x, d.position.z, yol[0]), segM(d.position.x, d.position.z, yol[1])) > 2.8;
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
  // kale (2B'deki yerinde)
  const g = new THREE.Group(), kx = WX(1150), kz = WZ(290); g.position.set(kx, 1.6, kz);
  const tas = M(R.kirec[1]), kir = M(R.kiremit[1]);
  g.add(mesh(new THREE.BoxGeometry(9, 3.2, 7), tas, 0, 1.6, 0));
  for (const [x, z, h] of [[-4.5, -3.5, 5.6], [4.5, -3.5, 6.4], [-4.5, 3.5, 5.2], [4.5, 3.5, 5.8]]){
    g.add(mesh(new THREE.CylinderGeometry(1.4, 1.55, h, 14), tas, x, h / 2, z));
    g.add(mesh(new THREE.ConeGeometry(1.75, 2.2, 14), kir, x, h + 1.1, z));
    for (let i = 0; i < 8; i++){ const a = i / 8 * TAM; g.add(mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), tas, x + Math.cos(a) * 1.35, h + 0.1, z + Math.sin(a) * 1.35)); }
  }
  g.add(mesh(new THREE.BoxGeometry(4.2, 5.6, 3.6), tas, 0.5, 2.8, 0));
  g.add(rot(mesh(new THREE.ConeGeometry(3.2, 2.4, 4), kir, 0.5, 6.8, 0), 0, Math.PI / 4, 0));
  g.add(mesh(new THREE.BoxGeometry(0.2, 2.2, 1.8), M(R.ahsap[2]), -4.56, 1.1, 0.2));
  for (let i = -4; i <= 4; i += 1.1) g.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), M(R.kirec[2]), i, 3.45, -3.5));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4), M(R.ahsap[2]), 4.5, 8.2, -3.5));
  const bayrak = mesh(new THREE.PlaneGeometry(1.6, 1, 6, 1), M(R.oyuncu[1], {side: THREE.DoubleSide}), 5.3, 8.6, -3.5); g.add(bayrak); sabit.bayrak = bayrak;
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
function kuleModel(tipIdx, seviye){
  const g = new THREE.Group(), s = 1 + 0.1 * (seviye - 1), tas = M(R.kirec[1]), ah = M(R.ahsap[1]), ah2 = M(R.ahsap[2]);
  const bayrak = (y) => { g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4), ah2, 0.7, y + 0.6, -0.5));
    g.add(mesh(new THREE.PlaneGeometry(0.8, 0.5), M(seviye >= 3 ? R.altin : R.oyuncu[1], {side: THREE.DoubleSide}), 1.1, y + 1.05, -0.5)); };
  let ust = 3.6 * s;
  if (tipIdx === 0){            // okçu kulesi
    g.add(mesh(new THREE.CylinderGeometry(0.95 * s, 1.1 * s, 3.4 * s, 12), tas, 0, 1.7 * s, 0));
    g.add(mesh(new THREE.CylinderGeometry(1.25 * s, 1.1 * s, 0.5, 12), M(R.kirec[0]), 0, 3.6 * s, 0));
    for (let i = 0; i < 7; i++){ const a = i / 7 * TAM; g.add(mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), tas, Math.cos(a) * 1.1 * s, 4.05 * s, Math.sin(a) * 1.1 * s)); }
    const o = new THREE.Group(); o.position.y = 3.9 * s;
    o.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.7, 6), M(R.oyuncu[1]), 0, 0.35, 0)); o.add(mesh(new THREE.SphereGeometry(0.22, 8, 6), M(R.ten[1]), 0, 0.85, 0));
    g.add(o); g.don = o; bayrak(4.1 * s); ust = 4.6 * s;
  } else if (tipIdx === 1){     // mancınık
    g.add(mesh(new THREE.BoxGeometry(2.4 * s, 0.4, 2.0 * s), ah2, 0, 0.5, 0));
    for (const x of [-0.8, 0.8]) g.add(rot(mesh(new THREE.BoxGeometry(0.25, 2.2 * s, 0.25), ah, x * s, 1.5 * s, 0), 0, 0, x > 0 ? -0.25 : 0.25));
    const kol = new THREE.Group(); kol.position.set(0, 2.4 * s, 0);
    kol.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 3.4 * s), ah, 0, 0, 0.4)); kol.add(mesh(new THREE.SphereGeometry(0.35, 8, 6), M(R.kaya[1]), 0, 0.2, 2.0 * s));
    g.add(kol); g.don = kol; g.kol = kol; bayrak(1.8); ust = 3.2 * s;
  } else if (tipIdx === 2){     // zift kazanı
    for (let i = 0; i < 3; i++){ const a = i / 3 * TAM; g.add(rot(mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6 * s), ah2, Math.cos(a) * 0.8, 1.2 * s, Math.sin(a) * 0.8), Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)); }
    g.add(mesh(new THREE.SphereGeometry(0.85 * s, 12, 8, 0, TAM, Math.PI / 2, Math.PI / 2), M(R.koyu[2], {side: THREE.DoubleSide}), 0, 1.7 * s, 0));
    g.add(rot(mesh(new THREE.CircleGeometry(0.8 * s, 12), M("#17110e"), 0, 1.68 * s, 0), -Math.PI / 2, 0, 0));
    g.add(mesh(new THREE.ConeGeometry(0.5, 0.6, 8), M("#ff9a3c", {emissive: renk("#ff7a1a"), emissiveIntensity: 0.8}), 0, 0.35, 0));
    g.don = null; ust = 2.2 * s;
  } else if (tipIdx === 3){     // rum ateşi
    g.add(mesh(new THREE.CylinderGeometry(1.0 * s, 1.2 * s, 1.6 * s, 10), tas, 0, 0.8 * s, 0));
    const sifon = new THREE.Group(); sifon.position.y = 1.9 * s;
    sifon.add(mesh(new THREE.SphereGeometry(0.55 * s, 12, 8), M(R.bronz[1], {metalness: 0.6, roughness: 0.35})));
    sifon.add(rot(mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.6 * s, 8), M(R.bronz[0], {metalness: 0.6, roughness: 0.3}), 0, 0.2, 0.8 * s), Math.PI / 2.4, 0, 0));
    g.add(sifon); g.don = sifon; bayrak(1.6 * s); ust = 2.4 * s;
  } else if (tipIdx === 4){     // balista
    g.add(mesh(new THREE.BoxGeometry(2.0 * s, 1.4 * s, 2.0 * s), tas, 0, 0.7 * s, 0));
    const b = new THREE.Group(); b.position.y = 1.7 * s;
    b.add(mesh(new THREE.BoxGeometry(0.25, 0.25, 2.4 * s), ah)); b.add(mesh(new THREE.BoxGeometry(2.6 * s, 0.14, 0.14), ah2, 0, 0, 0.6 * s));
    b.add(mesh(new THREE.ConeGeometry(0.12, 0.4, 6), M(R.demir[0]), 0, 0, 1.4 * s)).children;
    g.add(b); g.don = b; bayrak(1.4 * s); ust = 2.2 * s;
  } else {                      // çan kulesi
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) g.add(mesh(new THREE.BoxGeometry(0.35, 3.6 * s, 0.35), tas, x * s, 1.8 * s, z * s));
    g.add(mesh(new THREE.ConeGeometry(1.3 * s, 1.2, 4), M(R.kiremit[1]), 0, 4.2 * s, 0)).children;
    const can = mesh(new THREE.CylinderGeometry(0.25, 0.55, 0.8, 12, 1, true), M(R.bronz[1], {metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide}), 0, 3.0 * s, 0);
    g.add(can); g.can = can; g.don = null; ust = 3.6 * s;
  }
  g.ust = ust;
  return g;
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
  const kol = new THREE.Group(); kol.position.set(0.4, 1.35, 0);
  kol.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.75), M(R.demir[0], {metalness: 0.6, roughness: 0.3}), 0, -0.25, 0.35)); ic.add(kol);
  if (agir) ic.add(rot(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 14), M(R.ahsap[1]), -0.44, 1.1, 0.1), 0, 0, Math.PI / 2));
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

// ---------- Muhafız modeli ----------
let mh = null;
function muhafizModel(){
  const g = new THREE.Group(), ic = new THREE.Group(); g.add(ic);
  const bg = new THREE.BoxGeometry(0.26, 0.8, 0.28); bg.translate(0, -0.4, 0);
  const b1 = mesh(bg, M(R.toprak[2]), -0.2, 0.8, 0), b2 = mesh(bg, M(R.toprak[2]), 0.2, 0.8, 0); ic.add(b1); ic.add(b2);
  ic.add(mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.95, 12), M(R.bronz[1], {metalness: 0.5, roughness: 0.4}), 0, 1.27, 0));
  ic.add(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 12), M(R.oyuncu[1]), 0, 0.9, 0));
  const pel = mesh(new THREE.PlaneGeometry(0.6, 1.0, 1, 4), M(R.oyuncu[2], {side: THREE.DoubleSide}), 0, 1.7, -0.42); pel.geometry.translate(0, -0.5, 0); ic.add(pel);
  ic.add(mesh(new THREE.SphereGeometry(0.3, 14, 10), M(R.ten[1]), 0, 2.0, 0));
  ic.add(mesh(new THREE.SphereGeometry(0.33, 14, 8, 0, TAM, 0, Math.PI / 2), M(R.bronz[1], {metalness: 0.6, roughness: 0.35}), 0, 2.05, 0));
  ic.add(mesh(new THREE.BoxGeometry(0.08, 0.32, 0.6), M(R.oyuncu[1]), 0, 2.38, -0.05));
  ic.add(rot(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 18), M(R.oyuncu[1]), -0.52, 1.3, 0.12), 0, 0, Math.PI / 2));
  ic.add(rot(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10), M(R.bronz[0], {metalness: 0.6}), -0.58, 1.3, 0.12), 0, 0, Math.PI / 2));
  const kol = new THREE.Group(); kol.position.set(0.5, 1.55, 0);
  kol.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), M(R.ten[1]), 0, -0.2, 0));
  kol.add(mesh(new THREE.BoxGeometry(0.08, 0.06, 1.2), M(R.demir[0], {metalness: 0.8, roughness: 0.25}), 0, -0.42, 0.62));
  kol.add(mesh(new THREE.BoxGeometry(0.38, 0.07, 0.07), M(R.bronz[1]), 0, -0.42, 0.05)); ic.add(kol);
  // sırttaki sancak: aura göstergesi
  ic.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6), M(R.ahsap[2]), -0.18, 2.3, -0.35));
  const sancak = mesh(new THREE.PlaneGeometry(0.55, 0.38, 4, 1), M(R.altin, {side: THREE.DoubleSide}), 0.1, 2.9, -0.35); ic.add(sancak);
  const izGeo = new THREE.RingGeometry(0.9, 3.2, 24, 1, -Math.PI / 2.6, Math.PI / 1.3); izGeo.rotateX(-Math.PI / 2);
  const iz = new THREE.Mesh(izGeo, new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0, depthWrite: false})); iz.position.y = 1.2; iz.rotation.y = Math.PI / 2; g.add(iz);
  // aura halkası (yerde) ve darbe halkası
  const halkaGeo = new THREE.RingGeometry(12.6, 13, 64); halkaGeo.rotateX(-Math.PI / 2);
  const aura = new THREE.Mesh(halkaGeo, new THREE.MeshBasicMaterial({color: R.altin, transparent: true, opacity: 0.35, depthWrite: false})); sahne.add(aura);
  const darbeGeo = new THREE.RingGeometry(0.8, 1, 48); darbeGeo.rotateX(-Math.PI / 2);
  const darbe = new THREE.Mesh(darbeGeo, new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0, depthWrite: false})); sahne.add(darbe);
  const bar = canBari(1.4, "#5fd0c4"); bar.position.y = 3.4; g.add(bar);
  Object.assign(g, {b1, b2, kol, pel, ic, iz, bar, sancak, aura, darbe});
  sahne.add(g); return g;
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
    barAyarla(g.bar, d.can / d.maxCan, g);
  }
  for (const [d, g] of dusmanMesh) if (!gor.has(d)){
    sahne.remove(g); dusmanMesh.delete(d);
    if (d.can <= 0) patlama(g.position.x, g.position.y + 1, g.position.z, g.deniz ? "#f4fbf6" : R.dusman[1], 10);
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
    const batik = k.batik && !k.mendirek;
    g.position.y = (k.mendirek ? zeminY(g.position.x, g.position.z) + 4.4 : zeminY(g.position.x, g.position.z)) - (batik ? 0.15 : 0);
  }
  for (const [k, g] of kuleMesh) if (!gor.has(k)){ sahne.remove(g); kuleMesh.delete(k); }
  gor.clear();
  for (const m of mer){
    gor.add(m);
    let o = mermiMesh.get(m);
    if (!o){ const tur = mermiGeo[m.tur] ? m.tur : "ok"; o = new THREE.Mesh(mermiGeo[tur], mermiMalz[tur]); o.castShadow = true; sahne.add(o); mermiMesh.set(m, o);
      const kg = kuleMesh.get(m.kule); o.y0 = kg ? kg.position.y + kg.ust : 4; o.tur = tur; }
    const h = m.hedef, hx = h ? h.x : m.x, hy = h ? h.y : m.y;
    const kalan = Math.hypot(hx - m.x, hy - m.y), ilerleme = 1 - Math.min(1, kalan / (m.uz0 || 1));
    const hedefY = h ? (h.tip.deniz ? IC.suY() + 0.7 : zeminY(WX(hx), WZ(hy)) + 1.1) : 1;
    const kavis = (o.tur === "gulle" || o.tur === "zift") ? Math.sin(Math.PI * ilerleme) * 2.5 : Math.sin(Math.PI * ilerleme) * 0.6;
    o.position.set(WX(m.x), o.y0 + (hedefY - o.y0) * ilerleme + kavis, WZ(m.y));
    if (h) o.lookAt(WX(hx), hedefY, WZ(hy));
  }
  for (const [m, o] of mermiMesh) if (!gor.has(m)){ sahne.remove(o); mermiMesh.delete(m); }
}
const parcaGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
function patlama(x, y, z, r1, n){
  for (let i = 0; i < n; i++){
    const m = new THREE.Mesh(parcaGeo, new THREE.MeshBasicMaterial({color: r1, transparent: true})); m.position.set(x, y, z);
    parcalar.push({m, vx: (Math.random() - 0.5) * 6, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 6, omur: 0.6 + Math.random() * 0.3, yas: 0}); sahne.add(m);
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
  if (m){
    if (!mh) mh = muhafizModel();
    mh.visible = true;
    const x = WX(m.x), z = WZ(m.y), y = zeminY(x, z), der = IC.suY() - y;
    mh.position.set(x, der > 0.9 ? IC.suY() - 0.9 : y, z); mh.rotation.y = m.yon;
    const f = m.adim * 0.22, sal = m.yuruyor ? Math.sin(f) : 0;
    mh.b1.rotation.x = sal * 0.7; mh.b2.rotation.x = -sal * 0.7; mh.ic.position.y = m.yuruyor ? Math.abs(Math.cos(f)) * 0.08 : 0;
    mh.pel.rotation.x = 0.15 + (m.yuruyor ? 0.35 : 0.05) + Math.sin(t * 4) * 0.06;
    const spp = mh.sancak.geometry.attributes.position; for (let i = 0; i < spp.count; i++) spp.setZ(i, Math.sin(spp.getX(i) * 6 + t * 7) * 0.05); spp.needsUpdate = true;
    const sv2 = m.savurma > 0 ? 1 - m.savurma / 0.28 : -1;
    mh.kol.rotation.y = sv2 >= 0 ? 1.3 - sv2 * 2.6 : 0.25; mh.kol.rotation.x = sv2 >= 0 ? -1.2 : (m.yuruyor ? -0.2 + sal * 0.2 : -0.35);
    if (m.darbeAnim > 0){ mh.kol.rotation.x = -2.6 + (1 - m.darbeAnim / 0.55) * 3.4; mh.kol.rotation.y = 0; }
    mh.iz.material.opacity = sv2 >= 0 ? 0.35 * (1 - sv2) : 0;
    mh.aura.position.set(x, Math.max(y, IC.suY()) + 0.08, z); mh.aura.material.opacity = 0.22 + Math.sin(t * 3) * 0.08;
    const dk = m.darbeAnim > 0 ? 1 - m.darbeAnim / 0.55 : 1;
    mh.darbe.position.set(x, Math.max(y, IC.suY()) + 0.15, z); mh.darbe.scale.setScalar(0.5 + dk * IC.MG.darbeYaricap / 10); mh.darbe.material.opacity = m.darbeAnim > 0 ? 0.9 * (1 - dk) : 0;
    barAyarla(mh.bar, m.can / IC.MG.can, mh);
  } else if (mh){ mh.visible = false; mh.aura.material.opacity = 0; mh.darbe.material.opacity = 0; }
  kameraHesap(m, dt);
  renderer.render(sahne, kamera);
  hudTazele(m);
}

// ---------- Arayüz (3B) ----------
const css = document.createElement("style");
css.textContent = `
#goz3d{position:fixed;inset:0;z-index:8;opacity:0;pointer-events:none;transition:opacity .45s;}
#goz3d.acik{opacity:1;pointer-events:auto;}
#goz3d canvas{display:block;touch-action:none;}
body.mg-acik #kulePanel,body.mg-acik #dalgaBilgi,body.mg-acik #kuleMenu{visibility:hidden;}
#mgHud{position:fixed;inset:0;z-index:12;pointer-events:none;display:none;font-family:inherit;}
body.mg-acik #mgHud{display:block;}
#mgSure{position:absolute;top:62px;left:50%;transform:translateX(-50%);width:min(320px,60vw);text-align:center;font-weight:700;font-size:13px;
        text-shadow:0 1px 3px rgba(0,0,0,.7);}
#mgSure i{display:block;height:7px;border-radius:4px;background:rgba(14,39,54,.85);margin-top:4px;overflow:hidden;border:1.5px solid rgba(243,236,223,.3);}
#mgSure i b{display:block;height:100%;background:linear-gradient(90deg,#f2c14e,#ffe29a);}
#mgNot{position:absolute;top:100px;left:50%;transform:translateX(-50%);font-size:12px;font-weight:600;opacity:.9;text-shadow:0 1px 3px #000;white-space:nowrap;}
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
#mgJoy{position:absolute;left:0;top:90px;bottom:0;width:42%;pointer-events:auto;display:none;}
#mgJoyTop{position:fixed;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid rgba(243,236,223,.3);background:rgba(14,39,54,.35);display:none;}
#mgJoyTop.acik{display:block;} #mgJoyTop i{position:absolute;left:30px;top:30px;width:50px;height:50px;border-radius:50%;background:rgba(243,236,223,.55);}
@media (pointer:coarse){ #mgJoy{display:block;} #mgSaldir{display:flex;} .mg-yardim{display:none;} }
`;
document.head.appendChild(css);
const hudEl = document.createElement("div"); hudEl.id = "mgHud";
hudEl.innerHTML = `<div id="mgSure">Muhafız Gözü · <span id="mgSn">30</span> sn<i><b id="mgSureB"></b></i></div><div id="mgNot"></div>
<div class="mg-yardim">WASD yürü · Shift koş · Sol tık / E vur · Boşluk / Q Ağır Darbe<br>Fareyle sürükle: kamera · O otomatik · V / Esc 2B'ye dön</div>
<div id="mgJoy"></div><div id="mgJoyTop"><i></i></div>
<div class="mg-dugmeler"><button class="mg-d" id="mgDon"><b>2B'ye dön</b><span>V</span></button>
<button class="mg-d" id="mgOto"><b>Otomatik</b><span>O</span></button>
<button class="mg-d" id="mgDarbe"><b>Ağır<br>Darbe</b></button><button class="mg-d" id="mgSaldir">Vur</button></div>`;
document.body.appendChild(hudEl);
const $ = id => document.getElementById(id);
let hudSayac = 0;
function hudTazele(m){
  if (!m) return;
  if ((hudSayac = (hudSayac + 1) % 6) !== 0) return;
  $("mgSn").textContent = Math.ceil(m.kalan); $("mgSureB").style.width = (m.kalan / IC.MG.sure * 100).toFixed(1) + "%";
  $("mgNot").textContent = m.oto ? "Muhafız: " + m.not : (m.tutulan ? "Bir korsanı tutuyorsun" : "");
  $("mgOto").classList.toggle("acik", !!m.oto); $("mgOto").querySelector("b").textContent = m.oto ? "Otomatik: AÇIK" : "Otomatik";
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
  if (k === " " || k === "q"){ e.preventDefault(); IC.mgDarbe(); }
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
window.addEventListener("mg-basla", () => {
  if (!kurulu) kur();
  const m = IC.muhafiz(); yaw = Math.PI / 2 + 0.55; pitch = 0.42; uzak = 11; gecis = 0;
  if (m) yaw = m.yon + Math.PI;
  acik = true; cikiyor = false; kap.classList.add("acik"); document.body.classList.add("mg-acik");
  if (!dongu){ dongu = true; sonT = 0; requestAnimationFrame(adim); }
});
window.addEventListener("mg-bitir", () => { acik = false; cikiyor = true; for (const k in tus) tus[k] = false; joy.aktif = false; });
window.addEventListener("mg-darbe", () => { sarsinti = Math.min(1, sarsinti + 0.5); });
// test/kayıt: zamanı dışarıdan ilerlet
window.GOZ3D = {kameraPoz: () => kamera ? [kamera.position.x, kamera.position.y, kamera.position.z, yaw, gecis] : null, kilit: v => { kilit = !!v; }, kare: (dt, t) => ilerle(dt, t), acikMi: () => acik, gecis: () => gecis,
  tus: (k, v) => { tus[k] = !!v; }, kamera: (y, p, u) => { if (y != null) yaw = y; if (p != null) pitch = p; if (u != null) uzak = u; }};
})();
