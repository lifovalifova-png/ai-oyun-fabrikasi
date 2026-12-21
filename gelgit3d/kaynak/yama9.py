# yama9 (21.12.2026): 3B kalktı — Muhafız Gözü artık 2B yakın çekim + anime ara sahneleri (yakin.js)
rep("    if (!mgKontrol) ciz(Math.min(1, birikim / ADIM));   // 3B açıkken 2B tuval çizilmez (simülasyon sürer)",
    "    ciz(Math.min(1, birikim / ADIM));")
rep("""      ctx.translate((Math.random()*2-1)*10*guc, (Math.random()*2-1)*10*guc);
    }
""","""      ctx.translate((Math.random()*2-1)*10*guc, (Math.random()*2-1)*10*guc);
    }
    mgKamUygula(ctx);                     // Muhafız Gözü yakın çekim kamerası
""")
rep("  window.GELGIT_IC = {", """  window.GELGIT_IC = {mgHamle: mgHamle, hamleHazir: mgHamleHazir, hamleKullanildi: () => mgHamleKullanildi, seri: () => mgSeri, zincir: () => mgZincir,
    kam: () => mgKam, giris: () => mgGiris, gorsel: () => ({ara: MG_ARA_VERI, hamle: MG_HAMLE_VERI}), """)
rep('const SURUM = "1.15-p3 · 21.12.2026";', 'const SURUM = "1.15-p4 · 21.12.2026";')
