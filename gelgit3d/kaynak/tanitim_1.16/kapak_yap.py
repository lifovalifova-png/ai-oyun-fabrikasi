# Ebb & Siege kapağı: sol alçak su, sağ yüksek su, dalgalı ayraç, başlık
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys
K = '/home/claude/kapak/'
FONT = K + 'lilita0.ttf'
W, H = 1260, 1000
X0, X1 = 440, 1800            # 1920x1080 karede kırpma (1360x1080)

def kirp(ad):
    im = Image.open(K + 'kareler/' + ad).convert('RGB')
    return im.crop((X0, 0, X1, 1080)).resize((W, H), Image.LANCZOS)

def ayrac_maskesi(merkez=W * 0.47, genlik=16, dalga=3.2, yumusak=2.0):
    y = np.arange(H)[:, None].astype(np.float32)
    x = np.arange(W)[None, :].astype(np.float32)
    sinir = merkez + genlik * np.sin(y / H * np.pi * 2 * dalga) + (y - H / 2) * 0.10
    d = x - sinir
    return d, np.clip(d / yumusak + 0.5, 0, 1)   # 0 sol, 1 sağ

def birlestir(sol, sag):
    a, b = np.asarray(sol, np.float32), np.asarray(sag, np.float32)
    d, m = ayrac_maskesi()
    out = a * (1 - m[..., None]) + b * m[..., None]
    # köpük çizgisi: ayracın üstünde 5 px beyaz, 14 px yumuşak parıltı
    kopuk = np.clip(1 - np.abs(d) / 3.0, 0, 1)
    parilti = np.clip(1 - np.abs(d) / 16.0, 0, 1) ** 2 * 0.45
    beyaz = np.array([250, 252, 245], np.float32)
    k = np.maximum(kopuk, parilti)[..., None]
    out = out * (1 - k) + beyaz * k
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def karart(im, ust=300, alt=230):
    a = np.asarray(im, np.float32)
    y = np.arange(H, dtype=np.float32)
    f = np.ones(H, np.float32)
    f -= np.clip(1 - y / ust, 0, 1) ** 1.6 * 0.62
    f -= np.clip((y - (H - alt)) / alt, 0, 1) ** 1.6 * 0.58
    return Image.fromarray((a * f[:, None, None]).clip(0, 255).astype(np.uint8))

def yazi(d, xy, metin, boyut, renk=(255, 243, 214), kontur=(58, 34, 18), kalin=None, anchor='mm'):
    f = ImageFont.truetype(FONT, boyut)
    kalin = kalin if kalin is not None else max(3, boyut // 14)
    d.text(xy, metin, font=f, fill=renk, stroke_width=kalin, stroke_fill=kontur, anchor=anchor)

def golgeli_yazi(im, xy, metin, boyut, **kw):
    g = Image.new('RGBA', im.size, (0, 0, 0, 0))
    yazi(ImageDraw.Draw(g), (xy[0] + 5, xy[1] + 7), metin, boyut, renk=(0, 0, 0, 150), kontur=(0, 0, 0, 150), **kw)
    g = g.filter(ImageFilter.GaussianBlur(6))
    im.alpha_composite(g)
    yazi(ImageDraw.Draw(im), xy, metin, boyut, **kw)

def etiket(im, xy, metin, zemin):
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, 40)
    l, t, r, b = d.textbbox(xy, metin, font=f, anchor='mm')
    d.rounded_rectangle((l - 22, t - 12, r + 22, b + 14), radius=26, fill=zemin + (235,), outline=(255, 248, 230, 255), width=3)
    d.text(xy, metin, font=f, fill=(255, 250, 236), anchor='mm')

def kapak(sol_kare, sag_kare, cikti):
    im = karart(birlestir(kirp(sol_kare), kirp(sag_kare))).convert('RGBA')
    golgeli_yazi(im, (W // 2, 132), 'EBB & SIEGE', 156, kalin=12)
    etiket(im, (300, 262), 'LOW TIDE', (176, 120, 58))
    etiket(im, (965, 262), 'HIGH TIDE', (28, 96, 150))
    golgeli_yazi(im, (W // 2, H - 92), 'The tide fights back', 70, kalin=7)
    im = im.convert('RGB')
    im.save(cikti)
    im.resize((630, 500), Image.LANCZOS).save(cikti.replace('1260x1000', '630x500'))

if __name__ == '__main__':
    kapak('alcak_kanal.jpg', 'yuksek.jpg', K + 'kapak_1260x1000.png')
    print('tamam')
