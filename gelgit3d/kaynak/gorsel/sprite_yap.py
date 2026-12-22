# Gemini görsellerinden oyun sprite'ları: yeşil zemin -> saydam, yeşil taşma temizliği, küçültme, atlas.
# Kullanım: python3 gorsel/sprite_yap.py   (gelgit3d/kaynak içinden)
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
HUC, HEDEF = 512, 256            # kaynak hücre, oyundaki hücre (px) — yakın çekimde net kalsın diye 256

def anahtarla(rgb):
    a = rgb.astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = g - np.maximum(r, b)                          # yeşillik
    alfa = np.clip(1 - (k - 28) / (105 - 28), 0, 1)
    alfa[alfa < 0.06] = 0
    g2 = np.minimum(g, np.maximum(r, b) + 6)          # yeşil taşmayı bastır
    out = np.dstack([r, g2, b, (alfa * 255).round()]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def kucult(im, boy):
    return im.convert("RGBa").resize(boy, Image.LANCZOS).convert("RGBA")

sayfa = Image.open(os.path.join(D, "gemini/muhafiz_sprite_sayfasi.jpg")).convert("RGB")
atlas = Image.new("RGBA", (HEDEF * 4, HEDEF * 4), (0, 0, 0, 0))
for sat in range(4):
    for sut in range(4):
        h = sayfa.crop((sut * HUC, sat * HUC, (sut + 1) * HUC, (sat + 1) * HUC))
        atlas.paste(kucult(anahtarla(np.asarray(h)), (HEDEF, HEDEF)), (sut * HEDEF, sat * HEDEF))
atlas.save(os.path.join(D, "muhafiz_atlas.webp"), "WEBP", quality=90, method=6)

p = Image.open(os.path.join(D, "gemini/muhafiz_portre.jpg")).convert("RGB")
p = p.crop((330, 120, 1730, 1520))                     # baş ve sorguç
kucult(anahtarla(np.asarray(p)), (192, 192)).save(os.path.join(D, "muhafiz_portre.webp"), "WEBP", quality=90, method=6)
# ara sahne portresi (Muhafız Gözü açılışı): zemin temizlenir, karakter kırpılır
a = Image.open(os.path.join(D, "gemini/muhafiz_ara_sahne.jpg")).convert("RGB")
ak = anahtarla(np.asarray(a)); bb = ak.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
ak = ak.crop(bb); h = 640; ak = kucult(ak, (round(ak.width * h / ak.height), h))
ak.save(os.path.join(D, "muhafiz_ara_sahne.webp"), "WEBP", quality=86, method=6)
# Gelgit Hamlesi ana görseli (tam ekran ara sahne)
g = Image.open(os.path.join(D, "gemini/gelgit_hamlesi.jpg")).convert("RGB").resize((1600, 900), Image.LANCZOS)
g.save(os.path.join(D, "gelgit_hamlesi.webp"), "WEBP", quality=80, method=6)
print("ara_sahne", ak.size, os.path.getsize(os.path.join(D, "muhafiz_ara_sahne.webp")), "hamle", os.path.getsize(os.path.join(D, "gelgit_hamlesi.webp")))
print("atlas", os.path.getsize(os.path.join(D, "muhafiz_atlas.webp")), "portre", os.path.getsize(os.path.join(D, "muhafiz_portre.webp")))

# Korsan (Yağmacı, Fenerci): 4 satır koş / saldır / vurul / düş. Her kare gövde ortasından ve ayağından hizalanır.
KH, KO, KTABAN = 200, 0.36, 188
ks = anahtarla(np.asarray(Image.open(os.path.join(D, "gemini/korsan_sprite_sayfasi.jpg")).convert("RGB")))
kat = Image.new("RGBA", (KH * 4, KH * 4), (0, 0, 0, 0))
for sat in range(4):
    for sut in range(4):
        # kılıç ucu hücre sınırını aşmasın diye hücre dikeyde satır boşluğuna göre alınır
        h = ks.crop((sut * 512, sat * 512 - (20 if sat else 0), (sut + 1) * 512, (sat + 1) * 512 - 20))
        al = np.asarray(h.getchannel("A")).astype(float); al[al < 40] = 0
        ys, xs = np.nonzero(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        orta = (al.sum(0) * np.arange(al.shape[1])).sum() / al.sum()
        k = h.crop((x0, y0, x1, y1)); k = kucult(k, (max(1, round((x1 - x0) * KO)), max(1, round((y1 - y0) * KO))))
        px, py = round(KH / 2 - (orta - x0) * KO), KTABAN - k.height
        if px < 0 or px + k.width > KH or py < 0: print("TASMA", sat, sut, px, px + k.width, py)
        kat.paste(k, (sut * KH + max(0, min(px, KH - k.width)), sat * KH + py))
        if sat == 0 and sut == 0: h.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * 300 / (y1 - y0)), 300), Image.LANCZOS).save(os.path.join(D, "korsan_simge.webp"), "WEBP", quality=86, method=6)
kat.save(os.path.join(D, "korsan_atlas.webp"), "WEBP", quality=88, method=6)
print("korsan", os.path.getsize(os.path.join(D, "korsan_atlas.webp")), os.path.getsize(os.path.join(D, "korsan_simge.webp")))
