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
