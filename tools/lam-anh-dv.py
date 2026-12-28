# Tạo ảnh ô dịch vụ theo từng đời máy: dv/m/<đời>.webp là một dải 16 ô 128px.
# Đời nào thiếu ảnh món nào thì lấy của đời cùng hãng, rồi máy Android khác, rồi ảnh chung.
import os, sys
from PIL import Image
R = sys.argv[1] if len(sys.argv) > 1 else "."
A = os.path.join(R, "bung/anh"); O = os.path.join(R, "dv/m"); os.makedirs(O, exist_ok=True)
O_ = ["manzin","pin","lung","cam","face","kc","sac","loa","loatrong","mic","rung","nut","long","den","man","main"]
DONG = {"manzin":["manzin","man"],"man":["man","manzin"]}
CHUNG = {"mic":"benh/mic-1.webp"}
HANG_DAI = {"iphone":"iphone-17-pro-max","ipad":"ipad-pro-11-m4","samsung":"galaxy-s26-ultra","xiaomi":"xiaomi-17-ultra",
            "oppo":"oppo-find-x9-pro","vivo":"vivo-x300-pro","realme":"realme-gt-7-pro"}
def hang(s):
    p = s.split("-")[0]
    return {"galaxy":"samsung","redmi":"xiaomi","mi":"xiaomi"}.get(p, p)
ds = sorted(d for d in os.listdir(A) if d != "benh" and os.path.isdir(os.path.join(A, d)))
def tim(s, m):
    d = os.path.join(A, s)
    if m == "lung":
        L = sorted(f for f in os.listdir(d) if f.startswith("lung-"))
        return os.path.join(d, L[0]) if L else None
    for n in DONG.get(m, [m]):
        f = os.path.join(d, n + ".webp")
        if os.path.exists(f): return f
    return None
theoHang = {}
for s in ds: theoHang.setdefault(hang(s), []).append(s)
def uuTien(h):
    L = theoHang.get(h, []); dai = HANG_DAI.get(h)
    return ([dai] if dai in L else []) + [x for x in L if x != dai]
def anh(s, m):
    f = tim(s, m)
    if f: return f
    h = hang(s)
    for x in uuTien(h):
        f = tim(x, m)
        if f: return f
    if m in CHUNG: return os.path.join(A, CHUNG[m])
    if h not in ("iphone", "ipad"):
        for hh in ("samsung", "xiaomi", "oppo", "vivo", "realme"):
            for x in uuTien(hh):
                f = tim(x, m)
                if f: return f
    for x in uuTien("iphone"):
        f = tim(x, m)
        if f: return f
    return None
C = 128; P = 6
def o(f):
    im = Image.open(f).convert("RGBA"); b = im.getchannel("A").getbbox()
    if b: im = im.crop(b)
    w, h = im.size; k = (C - 2 * P) / max(w, h)
    im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    t = Image.new("RGBA", (C, C), (0, 0, 0, 0)); t.paste(im, ((C - im.width) // 2, (C - im.height) // 2), im); return t
def lam(ten, s):
    d = Image.new("RGBA", (C * len(O_), C), (0, 0, 0, 0))
    for i, m in enumerate(O_):
        f = anh(s, m)
        if f: d.paste(o(f), (i * C, 0))
    d.save(os.path.join(O, ten + ".webp"), "WEBP", quality=78, method=6)
for s in ds: lam(s, s)
for h, s in HANG_DAI.items(): lam("hang-" + h, s)
print(len(ds), "doi", sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O)) // 1024, "KB")
