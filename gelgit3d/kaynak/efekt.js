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
    e.s.material.opacity = e.tur === "isik" ? (1 - o) * 0.9 : (o < 0.15 ? 1 : 1 - (o - 0.15) / 0.85) * (e.tur === "duman" ? 0.55 : e.tur === "toz" ? 0.7 : 1);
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
      for (let i = 0; i < 6; i++) parcacik("duman", x + (Math.random() - 0.5) * 2, y + 0.6, z + (Math.random() - 0.5) * 2, 0, 1 + Math.random(), 0, 1.4, buyuk ? 2 : 1.2, "#6f6658"); }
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
    parcacik("duman", x, o.position.y, z, 0, 0.3, 0, 0.6, 0.6, "#8a8176");
  }
  for (const [b, o] of topMesh) if (!gor.has(b)){
    sahne.remove(o); topMesh.delete(b);
    const y = zeminY(o.hx, o.hz), sudaMi = IC.suY() > y + 0.1;
    EF.patlama(o.hx, Math.max(y, IC.suY()), o.hz, true, sudaMi); sarsinti = Math.min(1, sarsinti + 0.6);
  }
}
