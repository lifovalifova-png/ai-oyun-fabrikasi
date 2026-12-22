# yap.py içinden exec ile çalışır: kısayollar (prototip)
# 1-6: yalnız kule seçer (kurmak için haritaya tıkla). K: kale menüsü (açıkken U güçlendirir). X: seçili kuleyi sat.
# Kule düğmelerinde rakam rozeti; menüde kısayol satırı.
rep("""    // Yeni kule kur — §5 yerleşim kuralları + mendirek kaideleri
    const hata = yerlesimKontrol(p);""", """    kurNoktada(p);
  }
  function kurNoktada(p){
    // Yeni kule kur — §5 yerleşim kuralları + mendirek kaideleri
    const hata = yerlesimKontrol(p);""")
rep("seciliKuleTipi = n - 1; kuleMenusuKapat(); hudGuncelle(); SES.cal(\"tik\"); }","seciliKuleTipi = n - 1; kuleMenusuKapat(); kaleMenuKapat(); hudGuncelle(); SES.cal(\"tik\"); }")
rep("""    if (k === "v"){ mgBasla(); return; }""", """    if (k === "v"){ mgBasla(); return; }
    if (k === "k"){ const m = document.getElementById("kaleMenu"); if (m.classList.contains("gizli")) kaleMenuAc(); else kaleMenuKapat(); return; }
    if (k === "u" && !document.getElementById("kaleMenu").classList.contains("gizli")){ kaleGuclendir(); return; }""")
rep("yetenekSec(); kuleMenusuKapat(); return; }","yetenekSec(); kuleMenusuKapat(); kaleMenuKapat(); return; }")
# rozetler ve kısayol satırı main 1.15'te var; yalnız metne V ve K eklenir
assert s.count("Q Kale Topu · Enter dalga") == 2 and s.count("Q Castle Cannon · Enter wave") == 1
s = s.replace("Q Kale Topu · Enter dalga", "Q Kale Topu · V Muhafız Gözü · K Kale · Enter dalga").replace("Q Castle Cannon · Enter wave", "Q Castle Cannon · V Warden's Eye · K Castle · Enter wave")
