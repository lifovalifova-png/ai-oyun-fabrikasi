# yap.py içinden exec ile çalışır: 2B sahne sıralaması ve Muhafız ganimet kartları
rep("""    for (const m of MENDIREKLER){ m._y = m.y + 1; m._tur = 3; sahneListesi.push(m); }""",
"""    for (const m of MENDIREKLER){ m._y = m.y + 1; m._tur = 3; sahneListesi.push(m); }
    if (muhafiz && muhafiz.olu <= 0){ muhafiz._y = muhafiz.y + 10; muhafiz._tur = 5; sahneListesi.push(muhafiz); }""")
rep("""      else if (n._tur === 3) mendirekCiz(ctx, n, t);""",
"""      else if (n._tur === 3) mendirekCiz(ctx, n, t);
      else if (n._tur === 5) mgCiz2B(ctx, t);""")
rep("""    {id: "yukselt",  ad: "Usta duvarcı",      metin: "Kule yükseltmeleri %15 ucuzlar",               tur: "Altın"}
  ];""","""    {id: "yukselt",  ad: "Usta duvarcı",      metin: "Kule yükseltmeleri %15 ucuzlar",               tur: "Altın"},
    {id: "nobet",    ad: "Uzun nöbet",        metin: "Muhafız Gözü süresi +10 sn",                   tur: "Muhafız"},
    {id: "sancak",   ad: "Altın sancak",      metin: "Muhafız Gözü %25 daha çabuk dolar",            tur: "Muhafız"},
    {id: "zirh",     ad: "Bronz zırh",        metin: "Muhafız'ın canı +%40, düşünce daha çabuk döner", tur: "Muhafız"}
  ];""")
rep('"tur.Kule": "Kule", "tur.Gelgit": "Gelgit", "tur.Kale": "Kale", "tur.Altın": "Altın",',
    '"tur.Kule": "Kule", "tur.Gelgit": "Gelgit", "tur.Kale": "Kale", "tur.Altın": "Altın", "tur.Muhafız": "Muhafız",\n'
    '    "n.nobet": "Uzun nöbet", "n.nobet.m": "Muhafız Gözü (3B) süresi +10 sn",\n'
    '    "n.sancak": "Altın sancak", "n.sancak.m": "Muhafız Gözü %25 daha çabuk dolar",\n'
    '    "n.zirh": "Bronz zırh", "n.zirh.m": "Muhafız\'ın canı +%40, düşünce daha çabuk döner",')
rep('"tur.Kule": "Tower", "tur.Gelgit": "Tide", "tur.Kale": "Castle", "tur.Altın": "Gold",',
    '"tur.Kule": "Tower", "tur.Gelgit": "Tide", "tur.Kale": "Castle", "tur.Altın": "Gold", "tur.Muhafız": "Warden",\n'
    '    "n.nobet": "Long Watch", "n.nobet.m": "Warden\'s Eye (3D) lasts 10 s longer",\n'
    '    "n.sancak": "Golden Banner", "n.sancak.m": "Warden\'s Eye recharges 25% faster",\n'
    '    "n.zirh": "Bronze Armor", "n.zirh.m": "Warden +40% health, returns faster after falling",')
