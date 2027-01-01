  /* ============================================================
     DENGE AYARLARI: yayındaki değerler denge.json'dan gelir (GitHub Pages; itch sürümü de aynı dosyayı okur).
     Dosya yoksa ya da bozuksa koddaki varsayılanlar geçerlidir. Her değer sınırına kırpılır.
     ?deneme=1: yönetim panelinin önizlemesi; kayıt bellekte tutulur, gerçek sefere dokunmaz.
     ============================================================ */
  const AYAR = (function(){
    const o = {}, ek = (ad, al, ver, az, cok) => { o[ad] = {al: al, ver: ver, az: az, cok: cok, ilk: al()}; }, alan = (ad, n, a, az, cok) => ek(ad, () => n[a], v => { n[a] = v; }, az, cok);
    alan("dusmanCan", CRP, "can", 0.4, 2.5); alan("dusmanSayi", CRP, "sayi", 0.5, 2); alan("dusmanHiz", CRP, "hiz", 0.6, 1.5);
    ek("dalgaArtis", () => GUC_EGIM, v => { GUC_EGIM = v; }, 0.1, 0.6); alan("bolgeArtis", DENGE, "bolgeCan", 0, 0.8); alan("gecArtis", DNG, "gec", 1, 1.6); alan("kalabalik", DNG, "kalabalik", 0, 0.2);
    ek("kolayCan", () => ZORLUKLAR.kolay.can, v => { ZORLUKLAR.kolay.can = v; }, 0.3, 1); ek("zorCan", () => ZORLUKLAR.zor.can, v => { ZORLUKLAR.zor.can = v; }, 1, 2.5); ek("gunlukZor", () => GUNLUK_ZOR, v => { GUNLUK_ZOR = v; }, 0.5, 2);
    ek("baslangicCan", () => BASLANGIC_CAN, v => { BASLANGIC_CAN = Math.round(v); }, 5, 60); ek("baslangicAltin", () => BASLANGIC_ALTIN, v => { BASLANGIC_ALTIN = Math.round(v); }, 60, 600); ek("altinKazanc", () => ODUL_CARPAN, v => { ODUL_CARPAN = v; }, 0.4, 2.5);
    ek("seriAltin", () => SERI_ALTIN, v => { SERI_ALTIN = v; }, 0, 0.4); alan("altinDevri", DNG, "devir", 0, 1); alan("devirSinir", DNG, "devirUst", 0, 3000);
    alan("zirh", DNG, "zirh", 0.2, 1); alan("kaleOk", DNG, "kaleOk", 0, 2); alan("topHasar", TOP, "hasar", 20, 250); alan("topBekleme", TOP, "bekleme", 6, 60);
    for (let i = 0; i < 3; i++) alan("kaleFiyat" + (i + 1), KG.fiyat, i, 200, 10000);
    alan("muhafizHasar", MG, "hasar", 2, 50); alan("gozSure", MG, "sure", 8, 90); alan("gozBekleme", MG, "bekleme", 10, 120);
    KULE_TIPLERI.forEach((k, i) => { alan("kule" + i + "Fiyat", k, "fiyat", 10, 500); alan("kule" + i + "Hasar", k, "hasar", 1, 400); alan("kule" + i + "Menzil", k, "menzil", 50, 400); alan("kule" + i + "Hiz", k, "atisHizi", 0.1, 6); });
    DUSMAN_TIPLERI.forEach((d, i) => { alan("dusman" + i + "Can", d, "can", 5, 6000); alan("dusman" + i + "Hiz", d, "hiz", 15, 220); alan("dusman" + i + "Altin", d, "altin", 0, 400); });
    return o;
  })();
  function ayarUygula(a){                                 // verilmeyen değer varsayılana döner
    for (const ad in AYAR){ const q = AYAR[ad], v = a && typeof a[ad] === "number" && isFinite(a[ad]) ? Math.max(q.az, Math.min(q.cok, a[ad])) : q.ilk; q.ver(v); }
    if (asama === "menu"){ can = canSiniri(); altin = baslangicAltini(1); } kartImza = ""; kulePaneliCiz(); hudGuncelle();
  }
  window.GELGIT_AYAR = {
    liste: () => { const o = {}; for (const ad in AYAR){ const q = AYAR[ad]; o[ad] = {ilk: q.ilk, deger: q.al(), az: q.az, cok: q.cok}; } return o; },
    uygula: ayarUygula, kuleler: () => KULE_TIPLERI.map(k => k.ad), dusmanlar: () => DUSMAN_TIPLERI.map(d => d.ad), deneme: DENEME
  };
  (function(){
    if (DENEME){                                         // panel önizlemesi: ayarı panel verir
      const r = document.createElement("div"); r.textContent = L("Deneme ayarı", "Test settings"); r.style.cssText = "position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:70;padding:3px 10px;border-radius:8px;background:#f2c14e;color:#1b1509;font:700 12px Inter,system-ui,sans-serif;pointer-events:none"; document.body.appendChild(r); return;
    }
    const yer = /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname) ? "denge.json" : "https://lifovalifova-png.github.io/ai-oyun-fabrikasi/gelgit/denge.json";
    try { fetch(yer, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).then(j => { if (j && j.ayar) ayarUygula(j.ayar); }).catch(() => {}); } catch(e){}
  })();

