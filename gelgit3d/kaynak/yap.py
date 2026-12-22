import re, sys
import os
KOK=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Taban: main'in 1.15.1 sürümü (1.16'dan sonra kaynak doğrudan gelgit/index.html'dir)
s=open(KOK+'/gelgit3d/kaynak/taban_1.15.1.html',encoding='utf-8').read()
sim=open(''+KOK+'/gelgit3d/kaynak/sim.js',encoding='utf-8').read()
import base64
def veri(ad, tur): return 'data:'+tur+';base64,'+base64.b64encode(open(KOK+'/gelgit3d/kaynak/gorsel/'+ad,'rb').read()).decode()
sim=sim.replace('__MG_ATLAS__',veri('muhafiz_atlas.webp','image/webp')).replace('__MG_PORTRE__',veri('muhafiz_portre.webp','image/webp'))
sim=sim.replace('__MG_ARA__',veri('muhafiz_ara_sahne.webp','image/webp')).replace('__MG_HAMLE__',veri('gelgit_hamlesi.webp','image/webp'))
yakin=open(KOK+'/gelgit3d/kaynak/yakin.js',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(old[:80], s.count(old)); s=s.replace(old,new)
rep("  // ---------- Kayıt: bölge başı kontrol noktası ----------", sim+"  // ---------- Kayıt: bölge başı kontrol noktası ----------")
rep("      else d.mesafe += d.hiz * d.yavaslama * dt;","      else if (!d.tutuldu) d.mesafe += d.hiz * d.yavaslama * dt;   // Muhafız'ın tuttuğu düşman yerinde dövüşür")
rep("    for (const k of kuleler){\n      k.sayac -= dt;","    for (const k of kuleler){\n      k.sayac -= dt * mgAura(k);          // Muhafız sancağı: yakındaki kule hızlı atar")
rep("    modulleriGuncelle(dt);\n    if (T.guncelle)","    modulleriGuncelle(dt);\n    mgGuncelle(dt);\n    if (T.guncelle)")
rep("""      uyariGoster(tx("d.bitti", dalga, dalgaSizinti));
    }
    hudGuncelle();""","""      uyariGoster(tx("d.bitti", dalga, dalgaSizinti));
    }
    mgDugme();
    hudGuncelle();""")
rep("""                  sayac: 0, secili: false, oluSayac: 0};
    }
  }""","""                  sayac: 0, secili: false, oluSayac: 0};
    }
    mgSifirla();
  }""")
rep("    ciz(Math.min(1, birikim / ADIM));","    if (!mgKontrol) ciz(Math.min(1, birikim / ADIM));   // 3B açıkken 2B tuval çizilmez (simülasyon sürer)")
rep("""    if (asama !== "oyunda") return;
    if (k === "escape"){""","""    if (asama !== "oyunda") return;
    if (mgKontrol){ if (k === "p"){ e.preventDefault(); duraklatAyarla(!duraklatildi); } return; }   // 3B girdisi kendi dinleyicisinde
    if (k === "v"){ mgBasla(); return; }
    if (k === "escape"){""")
rep("""  window.GELGIT_TEST = {""","""  window.GELGIT_IC = {dusmanlar: () => dusmanlar, kuleler: () => kuleler, mermiler: () => mermiler, su: () => suSeviyesi,
    muhafiz: () => muhafiz, bolge: () => bolge, dalga: () => dalga, zemin: zemin3, suY: suY3, MG: MG, mendirekler: () => MENDIREKLER,
    KULE_TIPLERI: KULE_TIPLERI, mgSaldir: mgSaldir, mgDarbe: mgDarbe, mgBitir: mgBitir, mgBasla: mgBasla,
    kontrol: () => mgKontrol, gozKalan: () => mgGozKalan, gozSure: mgGozSure, canSiniri: mgCanSiniri, bekleme: () => mgBeklemeKalan,
    hazirla: () => { mgBeklemeKalan = 0; mgDugme(); }, nobet: MG_NOBET};
  window.GELGIT_TEST = {""")
# sesler
rep("""    gok:      [2000,""","""    savur:    [120, ()=>{ hisirti("bandpass", 3000, 700, 0.14, 0.12, 0, 0.003, 1.4); }],
    kilicVur: [70,  ()=>{ ton("triangle", 320, 120, 0.08, 0.12); hisirti("lowpass", 1400, 300, 0.08, 0.12); }],
    gok:      [2000,""")
# düğme
rep('''<span id="ytAlt">hazır</span></span></button>''','''<span id="ytAlt">hazır</span></span></button>
    <button id="mgBtn"><span class="halka"><svg><use href="#i-goz"/></svg></span><span class="yazi"><b>Muhafız Gözü</b><span id="mgAlt">hazır · V</span></span></button>''')
rep('''  <symbol id="i-yildiz"''','''  <symbol id="i-goz" viewBox="0 0 24 24"><path d="M5.5 12.5a6.5 6.5 0 0 1 13 0V17H5.5z" fill="#c98a3c" stroke="#2a1c17" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 14h8" stroke="#2a1c17" stroke-width="2" stroke-linecap="round"/><path d="M12 6V2.8M12 2.8c2.2.2 3.600 1.300 4.400 3" stroke="#2f6fb3" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M8.300 10.300a3.800 3.800 0 0 1 2.400-2.100" stroke="#f0c27a" stroke-width="1.500" fill="none" stroke-linecap="round"/></symbol>
  <symbol id="i-yildiz"''')
a=s.index('<style>'); b=s.index('</style>')
css=s[a:b]
def dup(m):
    sel=m.group(1); lead=sel[:len(sel)-len(sel.lstrip())]
    parts=[x.strip() for x in sel.split(',')]
    extra=[x.replace('#yetenekBtn','#mgBtn') for x in parts if '#yetenekBtn' in x]
    return lead+','.join(parts+extra)+'{'
css=re.sub(r'([^{}]*#yetenekBtn[^{}]*)\{', dup, css)
css+='''  /* Muhafız Gözü düğmesi (prototip) */
  #mgBtn .halka{background:conic-gradient(#5fd0c4 var(--dolu,360deg), rgba(255,255,255,.14) 0);}
  #mgBtn.hazir{border-color:#5fd0c4;} #mgBtn.hazir .yazi span{color:#aef3ea;opacity:1;}
  #mgBtn{display:flex;bottom:calc(100% + 58px);}
  @media (min-width:981px){ #mgBtn{margin-left:4px;} }
  @media (max-width:440px){ #mgBtn{bottom:calc(100% + 110px);} }
  @media (orientation:landscape) and (max-height:500px){ #mgBtn{bottom:64px;} }
'''
s=s[:a]+css+s[b:]
rep("    modulleriCiz(ctx, t);\n","    modulleriCiz(ctx, t);\n    mgUst2B(ctx, t);\n")
exec(open(KOK+"/gelgit3d/kaynak/yama2.py",encoding="utf-8").read())
rep("""    if (kahraman && kahraman.oluSayac <= 0){
      if (mesafe(p, kahraman) < 26){""","""    if (mgDokun(p)) return;
    if (kahraman && kahraman.oluSayac <= 0){
      if (mesafe(p, kahraman) < 26){""")
rep("  function hudGuncelle(){\n","  function hudGuncelle(){\n    mgDugme();\n")
rep('const SURUM = "1.15.1 · 08.12.2026";','const SURUM = "1.14 · Muhafız prototipi";')
exec(open(KOK+"/gelgit3d/kaynak/yama3.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama4.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama5.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama6.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama7.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama8.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama9.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama10.py",encoding="utf-8").read())
exec(open(KOK+"/gelgit3d/kaynak/yama11.py",encoding="utf-8").read())
i=s.rindex('</body>')
s=s[:i]+'<script>'+yakin+'</script>\n'+s[i:]
open(KOK+'/gelgit3d/index.html','w',encoding='utf-8').write(s)
print('ok', len(s))
