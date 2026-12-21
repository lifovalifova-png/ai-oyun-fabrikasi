# yama8 (21.12.2026): Muhafız Gemini tasarımı — sprite atlas, portre, 2B saldırı efektleri, 2B otomatik Ağır Darbe
rep("    // y'ye göre sıralı nesneler: öndeki arkadakini örter\n", "    mgZeminCiz(ctx, t);\n    // y'ye göre sıralı nesneler: öndeki arkadakini örter\n")
rep('<button id="mgBtn"><span class="halka"><svg><use href="#i-goz"/></svg></span>', '<button id="mgBtn"><span class="halka"><img id="mgPortre" alt=""></span>')
rep("  window.GELGIT_IC = {", "  window.GELGIT_IC = {portre: () => MG_PORTRE_VERI, ")
rep('const SURUM = "1.15-p2 · 19.12.2026";', 'const SURUM = "1.15-p3 · 21.12.2026";')
i = s.index('</style>')
s = s[:i] + '''  #mgBtn .halka img{position:absolute;inset:4px;width:32px;height:32px;border-radius:50%;background:#16425c;object-fit:cover;}
  #mgBtn .halka img:not([src]){visibility:hidden;}
''' + s[i:]
