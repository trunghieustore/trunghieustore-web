# Hình máy tách linh kiện (tĩnh) cho từng đời: dv/t/<đời>.webp, khung 780x1560 (hiện ở 390x780).
# Món nào đời đó thiếu ảnh thì lấy như ảnh ô dịch vụ (cùng hãng, rồi máy khác). Vị trí từng món cố định: ao-moi.js đặt nhãn theo đúng bảng TACH dưới đây.
import os, sys, math
from PIL import Image, ImageFilter
R = sys.argv[1] if len(sys.argv) > 1 else "."
CHI = sys.argv[2:]  # chỉ làm mấy đời này (để thử)
src = open(os.path.join(R, "tools/lam-anh-dv.py")).read().split("C = 128")[0]
g = {"__name__": "x", "sys": sys}; sys.argv = [sys.argv[0], R]; exec(src, g)
anh, ds, HANG_DAI = g["anh"], g["ds"], g["HANG_DAI"]
O = os.path.join(R, "dv/t"); os.makedirs(O, exist_ok=True)
W, H = 780, 1560
# món, tâm x, tâm y, khung rộng, khung cao (theo khổ 780x1560). Vẽ từ dưới lên để món trên đè món dưới
TACH = [("lung", 420, 1395, 600, 330), ("long", 410, 1150, 600, 330), ("sac", 470, 1040, 340, 150),
        ("loa", 560, 950, 230, 120), ("nut", 250, 905, 190, 90), ("pin", 380, 790, 400, 210),
        ("main", 360, 610, 420, 210), ("cam", 330, 470, 240, 110), ("face", 330, 375, 170, 80), ("man", 360, 175, 600, 330)]
NGHIENG = math.radians(-32); DET = 0.56
def nghieng(im):
    a = im.getchannel("A").getbbox()
    if a: im = im.crop(a)
    # xoay rồi dẹt theo chiều dọc: máy nằm nghiêng như hình bung
    im = im.rotate(math.degrees(-NGHIENG) * -1, resample=Image.BICUBIC, expand=True)
    im = im.resize((im.width, max(1, round(im.height * DET))), Image.LANCZOS)
    a = im.getchannel("A").getbbox()
    return im.crop(a) if a else im
def lam(ten, s):
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for m, x, y, bw, bh in TACH:
        f = anh(s, "man" if m == "man" else m)
        if not f: continue
        im = nghieng(Image.open(f).convert("RGBA"))
        k = min(bw / im.width, bh / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        # bóng mềm phía dưới cho có chiều sâu
        sh = Image.new("RGBA", im.size, (11, 37, 69, 0)); sh.putalpha(im.getchannel("A").point(lambda v: v * 0.22))
        sh = sh.filter(ImageFilter.GaussianBlur(9))
        px, py = x - im.width // 2, y - im.height // 2
        c.alpha_composite(sh, (px + 6, py + 14)); c.alpha_composite(im, (px, py))
    c.save(os.path.join(O, ten + ".webp"), "WEBP", quality=74, method=6)
L = CHI or ds
viec = [(s, s) for s in L] + ([] if CHI else [("hang-" + h, s) for h, s in HANG_DAI.items()])
if os.environ.get("THIEU"): viec = [v for v in viec if not os.path.exists(os.path.join(O, v[0] + ".webp"))]
from multiprocessing import Pool
with Pool() as p: p.starmap(lam, viec)
print(len(L), "doi", sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O)) // 1024, "KB")
