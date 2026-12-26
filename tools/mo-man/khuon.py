# Làm khuôn chữ cho màn mở giọt nước (mo-man.js) từ logo-text.png và logo-mark.png. Chỉ cần chạy lại khi đổi logo:
#   pip install numpy scipy pillow && python tools/mo-man/khuon.py
# Mỗi chữ là một ô trong mo-man.webp. Kênh đỏ: khoảng cách tới mép chữ (128 là đúng mép, lớn hơn là phía trong).
# Kênh lục, lam: hướng mặt cong khi nước phồng đầy khuôn chữ, dùng để tính ánh bóng.
# Dấu TL: nửa trắng là nửa cam xoay 180 độ nên chỉ cần khuôn của nửa cam. Kèm theo là các ô "nặn": giọt nước tròn chảy dần thành nửa logo,
# mỗi ô đổi hình đều nhau so với ô trước nên lúc chạy không khựng. Chạy xong in ra ba dòng CHU, DAU, NAN để dán vào mo-man.js.
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as N
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
RONG = 308                                        # bề ngang ảnh khuôn
doc = lambda ten: np.array(Image.open(os.path.join(GOC, ten)).convert("RGBA")).astype(np.float32)


def phong(a, ti, le, mem=1.2):
    """a: độ phủ 0..1 của một hình. ti: số điểm ảnh logo trên một ô lưới. le: lề quanh hình (ô lưới). mem: làm êm mặt nước.
    Trả về khoảng cách tới mép (điểm ảnh logo, trong là dương) và hướng mặt cong x, y trên lưới."""
    U = 4                                         # phóng to để đo mép cho mịn
    L = int(np.ceil(le * ti)) + 2
    h, w = a.shape
    b = np.zeros([int(round(np.ceil((n + 2 * L) / ti) * ti)) for n in (h, w)], np.float32)
    oy, ox = (b.shape[0] - h) // 2, (b.shape[1] - w) // 2
    b[oy:oy + h, ox:ox + w] = a
    m = N.zoom(N.gaussian_filter(b, .35), U, order=3, grid_mode=True, mode="nearest") > .5
    d = (N.distance_transform_edt(m) - N.distance_transform_edt(~m)) / U
    # mặt nước phồng trong khuôn: giải phương trình Poisson, cao dần từ mép vào giữa nét
    M = m[::2, ::2]
    so = -np.ones(M.shape, int)
    so[M] = np.arange(M.sum())
    ys, xs = np.where(M)
    n = len(ys)
    r, c, v = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q = so[np.clip(ys + dy, 0, M.shape[0] - 1), np.clip(xs + dx, 0, M.shape[1] - 1)]
        g = q >= 0
        r.append(np.arange(n)[g]); c.append(q[g]); v.append(np.full(g.sum(), -1.))
    u = np.zeros(M.shape)
    u[M] = spsolve(coo_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n, n)).tocsc(), np.full(n, (2 / U) ** 2))
    z = 2 * np.sqrt(np.maximum(u, 0))
    gy, gx = np.gradient(N.gaussian_filter(z, mem), 2 / U)
    nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    nx, ny = -gx * nz, -gy * nz
    # ngoài mép: kéo hướng mặt từ mép ra rồi cho phẳng dần, để lọc ảnh không bị vệt và ảnh nén được nhẹ
    xa, i = N.distance_transform_edt(~N.binary_erosion(M), return_indices=True)
    tat = np.exp(-np.maximum(xa * 2 / U / ti - 1, 0) / 2)
    nx, ny = nx[i[0], i[1]] * tat, ny[i[0], i[1]] * tat
    hh, ww = [int(round(n / ti)) for n in b.shape]
    thu = lambda f: np.array(Image.fromarray(f.astype(np.float32)).resize((ww, hh), Image.BOX))
    return thu(d), thu(nx), thu(ny)


def goi(ti, le, tam, hinh):
    """Xếp các hình vào một dải ảnh rộng RONG. tam: khoảng cách xa nhất ghi được (điểm ảnh logo)."""
    x = y = cao = 0
    o, ra = [], []
    for a, cx, cy in hinh:
        d, nx, ny = phong(a, ti, le)
        h, w = d.shape
        if x + w > RONG:
            x, y, cao = 0, y + cao, 0
        o.append([x, y, w, h, cx, cy, int(round((a.sum() / np.pi) ** .5))])
        ra.append((x, y, np.dstack([np.clip(.5 + d / (2 * tam), 0, 1), nx * .5 + .5, ny * .5 + .5])))
        x += w
        cao = max(cao, h)
    A = np.full((y + cao, RONG, 3), .5, np.float32)
    A[..., 0] = 0
    for x, y, f in ra:
        A[y:y + f.shape[0], x:x + f.shape[1]] = f
    return A, o


def nan(a, so):
    """so hình trung gian từ giọt nước tròn (cùng diện tích) tới nửa logo a, như nước chảy vào khuôn: trộn dần hai khoảng cách tới mép,
    làm tròn góc như sức căng mặt nước, giữ nguyên diện tích. Các hình cách đều nhau theo phần diện tích phải chảy đi."""
    P = 40
    b = np.pad(a, P)
    m = N.zoom(b, 2, order=1) > .5
    logo = N.zoom((N.distance_transform_edt(m) - N.distance_transform_edt(~m)) / 2, .5, order=1)
    h, w = b.shape
    yy, xx = np.mgrid[0:h, 0:w] + .5
    giot = (a.sum() / np.pi) ** .5 - np.hypot(xx - w / 2, yy - h / 2)

    def hinh(q):
        f = N.gaussian_filter((1 - q) * giot + q * logo, 16 * np.sin(np.pi * q) ** .8 * (1 - q) ** .3 + 1e-3)
        thap, hon = -12., 12.
        for _ in range(24):
            muc = (thap + hon) / 2
            thap, hon = (muc, hon) if np.clip(f - muc + .5, 0, 1).sum() > a.sum() else (thap, muc)
        return np.clip(f - muc + .5, 0, 1)[P:-P, P:-P]

    Q = np.linspace(0, 1, 201)
    H = [hinh(q) for q in Q]
    doi = np.concatenate([[0], np.cumsum([np.abs(H[i + 1] - H[i]).sum() for i in range(200)])])
    moc = np.interp(np.arange(1, so + 1) / (so + 1) * doi[-1], doi, Q)
    print("nặn tại", np.round(moc, 3), "| diện tích chảy", round(float(doi[-1] / a.sum()), 2))
    return [hinh(q) for q in moc]


def cat(a):
    ys, xs = np.where(a > .02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return a[y0:y1, x0:x1], (x0 + x1) / 2, (y0 + y1) / 2


t = doc("logo-text.png")[:49, :, 3] / 255          # 49 hàng đầu là TRUNG HIEU STORE, bên dưới là dòng chữ nhỏ
lb, n = N.label(t > .35)                           # T với R, S với T với O sát nhau nhưng mép đủ nhạt để tách
chu = []
for i, o in enumerate(N.find_objects(lb), 1):
    if (lb[o] == i).sum() > 12:
        chu.append(cat(np.where(N.binary_dilation(lb == i) & ((lb == i) | (lb == 0)), t, 0)))
chu.sort(key=lambda k: k[1])
assert len(chu) == 14, "phải tách ra đủ 14 chữ TRUNGHIEUSTORE"
k = doc("logo-mark.png")
cam = k[..., 2] < 128
A1, CHU = goi(1.25, 7, 8.75, chu)
dau = cat(k[..., 3] / 255 * cam)[0]
dau = np.pad(dau, ((0, 1), (0, 1)))                # 248 x 264 để chia chẵn cho cả ô 2 lẫn ô 4 điểm ảnh
A2 = np.full((292, RONG, 3), .5, np.float32)
A2[..., 0] = 0
NAN = []
for i, a in enumerate([dau] + nan(dau, 12)):
    d, nx, ny = phong(a, 4, 5, 3) if i else phong(a, 2, 10)
    x, y = (0, 0) if not i else (154 + (i - 1) % 2 * 77, (i - 1) // 2 * 73) if i < 5 else ((i - 5) % 4 * 77, 146 + (i - 5) // 4 * 73)
    A2[y:y + d.shape[0], x:x + d.shape[1]] = np.dstack([np.clip(.5 + d / 60, 0, 1), nx * .5 + .5, ny * .5 + .5])
    NAN.append([x, y + len(A1)])
DAU = [0, len(A1), 154, 146, 132, 124, int(round((dau.sum() / np.pi) ** .5))]
Image.fromarray((np.vstack([A1, A2]) * 255 + .5).astype(np.uint8)).save(os.path.join(GOC, "mo-man.webp"), lossless=True, quality=100, method=6)
print("ảnh", RONG, "x", len(A1) + len(A2), os.path.getsize(os.path.join(GOC, "mo-man.webp")), "byte")
gon = lambda o: json.dumps([[round(float(v), 2) if v % 1 else int(v) for v in h] for h in o]).replace(" ", "")
print("CHU=" + gon(CHU))
print("DAU=" + gon([DAU]))
print("NAN=" + gon(NAN[1:]))
