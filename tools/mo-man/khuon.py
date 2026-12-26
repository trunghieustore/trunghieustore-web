# Làm khuôn chữ cho màn mở giọt nước (mo-man.js) từ logo-text.png và logo-mark.png. Chỉ cần chạy lại khi đổi logo:
#   pip install numpy scipy pillow && python tools/mo-man/khuon.py
# Mỗi chữ (và mỗi nửa của dấu TL) là một ô trong mo-man.webp. Kênh đỏ: khoảng cách tới mép chữ (128 là đúng mép, lớn hơn là phía trong).
# Kênh lục, lam: hướng mặt cong khi nước phồng đầy khuôn chữ, dùng để tính ánh bóng. Chạy xong in ra hai dòng CHU và DAU để dán vào mo-man.js.
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as N
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
RONG = 300                                        # bề ngang ảnh khuôn
doc = lambda ten: np.array(Image.open(os.path.join(GOC, ten)).convert("RGBA")).astype(np.float32)


def phong(a, ti, le):
    """a: độ phủ 0..1 của một hình. ti: số điểm ảnh logo trên một ô lưới. le: lề quanh hình (ô lưới).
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
    gy, gx = np.gradient(N.gaussian_filter(z, 1.2), 2 / U)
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
A2, DAU = goi(2, 10, 30, [cat(k[..., 3] / 255 * g) for g in (cam, ~cam)])
for o in DAU:
    o[1] += A1.shape[0]
Image.fromarray((np.vstack([A1, A2]) * 255 + .5).astype(np.uint8)).save(os.path.join(GOC, "mo-man.webp"), lossless=True, quality=100, method=6)
print("ảnh", RONG, "x", len(A1) + len(A2), os.path.getsize(os.path.join(GOC, "mo-man.webp")), "byte")
gon = lambda o: json.dumps([[round(float(v), 2) if v % 1 else int(v) for v in h] for h in o]).replace(" ", "")
print("CHU=" + gon(CHU))
print("DAU=" + gon(DAU))
