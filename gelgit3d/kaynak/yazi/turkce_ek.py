# Lilita One'da olmayan Türkçe harfleri (ş Ş ğ Ğ İ) yazı tipinin kendi parçalarından üretir → yazi/turkce_ek.woff2
# Kullanım: python3 turkce_ek.py <lilita-one-latin-400-normal.woff2>   Lisans: SIL OFL 1.1 (türev, ayrı adla: "Gelgit Ek")
import sys, os, math
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cm = f.getBestCmap(); upm = f['head'].unitsPerEm
def kutu(ad):
    b = BoundsPen(gs); gs[ad].draw(b); return b.bounds
def konturlar(ad):
    p = DecomposingRecordingPen(gs); gs[ad].draw(p); k = []; c = []
    for op in p.value:
        c.append(op)
        if op[0] in ('closePath', 'endPath'): k.append(c); c = []
    return k
def oynat(pen, k, dx=0, dy=0):
    t = TransformPen(pen, (1, 0, 0, 1, dx, dy))
    for op, a in k: getattr(t, op)(*a)
def yk(k):
    ys = [pt[1] for op, a in k for pt in a if pt]; xs = [pt[0] for op, a in k for pt in a if pt]
    return min(xs), min(ys), max(xs), max(ys)
nokta = max(konturlar(cm[ord('i')]), key=lambda k: yk(k)[1])          # i'nin noktası
nx0, ny0, nx1, ny1 = yk(nokta)
def breve(pen, cx, y, w, h, kal):                                     # kalın yay
    N = 10; dis = []; ic = []
    for i in range(N + 1):
        a = math.pi + math.pi * i / N
        dis.append((cx + math.cos(a) * w / 2, y + h + math.sin(a) * h))
        ic.append((cx + math.cos(a) * (w / 2 - kal), y + h + math.sin(a) * (h - kal)))
    pts = dis + ic[::-1]; pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath()
glif, gen = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (upm // 2, 0)}; harita = {}
def ekle(ch, taban, fn):
    ad = 'u%04X' % ord(ch); pen = TTGlyphPen(None); tb = cm[ord(taban)]
    for k in konturlar(tb): oynat(pen, k)
    fn(pen, kutu(tb)); glif[ad] = pen.glyph(); gen[ad] = (f['hmtx'][tb][0], int(kutu(tb)[0])); harita[ord(ch)] = ad
ced = cm[0xB8]; cb = kutu(ced)
sed = lambda pen, b: [oynat(pen, k, (b[0] + b[2]) / 2 - (cb[0] + cb[2]) / 2, 0) for k in konturlar(ced)]
nok = lambda pen, b: oynat(pen, nokta, (b[0] + b[2]) / 2 - (nx0 + nx1) / 2, b[3] + upm * .045 - ny0)
brv = lambda pen, b: breve(pen, (b[0] + b[2]) / 2, b[3] + upm * .04, upm * .30, upm * .135, upm * .075)
ekle('ş', 's', sed); ekle('Ş', 'S', sed); ekle('ğ', 'g', brv); ekle('Ğ', 'G', brv); ekle('İ', 'I', nok)
fb = FontBuilder(upm, isTTF=True); fb.setupGlyphOrder(list(glif)); fb.setupCharacterMap(harita); fb.setupGlyf(glif)
fb.setupHorizontalMetrics(gen); h = f['hhea']; fb.setupHorizontalHeader(ascent=h.ascent, descent=h.descent)
fb.setupNameTable({'familyName': 'Gelgit Ek', 'styleName': 'Regular', 'licenseDescription': 'SIL Open Font License 1.1; derived from Lilita One (Juan Montoreano)'})
o = f['OS/2']; fb.setupOS2(sTypoAscender=o.sTypoAscender, sTypoDescender=o.sTypoDescender, usWinAscent=o.usWinAscent, usWinDescent=o.usWinDescent); fb.setupPost()
c = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'turkce_ek.woff2'); fb.font.flavor = 'woff2'; fb.save(c); print(os.path.getsize(c))
