# 1.17 yayın sürümü: prototip panelini çıkarır, denge.json ayarlarını bağlar. Kullanım: python3 yama15_yayin.py <prototip index.html> <çıktı>
import sys, os, re
K=os.path.dirname(os.path.abspath(__file__)); s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:110],s.count(a)); s=s.replace(a,b)
a=s.index("<script>// Prototip: teknikleri tek tek"); b=s.index("</script>",a)+9; s=s[:a]+s[b:].lstrip("\n")
rep('"1.17-p4 · 01.01.2027"','"1.17 · 01.01.2027"')
s=s.replace("localStorage.","GDEPO.")
rep('<script id="gorselVeri">','''<script>// Kayıt deposu: ?deneme=1 (yönetim paneli önizlemesi) gerçek kaydı değiştirmez
const DENEME = /[?&]deneme=1\\b/.test(location.search), DEPO_BELLEK = {v: {}, getItem(k){ return k in this.v ? this.v[k] : null; }, setItem(k, x){ this.v[k] = String(x); }, removeItem(k){ delete this.v[k]; }};
Object.defineProperty(window, "GDEPO", {get(){ return DENEME ? DEPO_BELLEK : localStorage; }});</script>
<script id="gorselVeri">''')
rep("  const BASLANGIC_CAN = 20;\n","  const CRP = {can: 1, sayi: 1, hiz: 1};            // denge.json genel çarpanları\n  let BASLANGIC_CAN = 20;\n")
rep("  const BASLANGIC_ALTIN = ","  let BASLANGIC_ALTIN = ")
rep("return ZR().can * zorluk(bolge) *","return CRP.can * ZR().can * zorluk(bolge) *")
rep("      hiz: t.hiz, altin: Math.round(","      hiz: t.hiz * CRP.hiz, altin: Math.round(")
rep("(n < 2 ? 1 : 1.2) * (1 + DNG.kalabalik","(n < 2 ? 1 : 1.2) * CRP.sayi * (1 + DNG.kalabalik")
rep("let kasa = (5 + 1.6 * e) * 1.2 *","let kasa = (5 + 1.6 * e) * 1.2 * CRP.sayi *")
i=s.index("  /* ---------- Zemin (bir kez) ---------- */\n")   # yalnız konum denetimi
# ayarlar, oyun kurulduktan sonra: test kancasından hemen önce
rep("  window.GELGIT_TEST = {\n",open(K+'/ayar.js',encoding='utf-8').read()+"  window.GELGIT_TEST = {\n")
open(sys.argv[2],'w',encoding='utf-8').write(s); print("yazıldı",len(s))
