// Đầu trang: mô hình 3D iPhone 15 Pro Max thật (file anh Hiếu gửi 25/12/2026), mỗi lần lướt chạy một cảnh.
// Lướt chỉ quyết định đang ở cảnh số mấy, cảnh tự chạy theo thời gian. Bảng góc máy, thời gian: GOC, GIAY.
import * as T from '../bung/three.module.min.js';
import {RoomEnvironment} from './RoomEnvironment.js';
const GD = new URL('.', import.meta.url).href;
// a: xoay quanh máy (độ), p: nghiêng nhìn xuống (độ), n: điểm nhìn, rong/cao: phần khung hình [bề ngang, chiều cao] mà vật cỡ vw x vh mm chiếm, y: tâm máy theo chiều cao
export const GOC = [
  {a: 0, p: 1.7, n: [0, 0, 3], vw: 80, vh: 160, rong: .70, cao: .60, y: .725, open: 0, batt: 0, lit: 1},   // mặt trước, thông báo
  {a: 41.8, p: 47, n: [0, 0, 3], vw: 170, vh: 140, rong: .97, cao: .62, y: .56, open: 0, batt: 0, lit: 0}, // nằm chéo
  {a: 20, p: 17, n: [-20, 0, 12], vw: 158, vh: 178, rong: .97, cao: .66, y: .56, open: 1, batt: 0, lit: 0}, // mở màn
  {a: 58, p: 49, n: [-20, 0, 24], vw: 200, vh: 170, rong: .98, cao: .66, y: .56, open: 1, batt: 1, lit: 0}, // nhấc pin
  {a: 48, p: 46, n: [-18, -2, 22], vw: 196, vh: 170, rong: .98, cao: .66, y: .56, open: 1, batt: 0, lit: 0}, // đưa pin vào
  {a: 17, p: 4, n: [0, 0, 3], vw: 126, vh: 176, rong: .94, cao: .66, y: .56, open: 0, batt: 0, lit: 0},     // úp màn
  {a: 0, p: 1.7, n: [0, 0, 3], vw: 80, vh: 160, rong: .9, cao: .78, y: .525, open: 0, batt: 0, lit: 1},     // sửa xong
];
// điện thoại: lưới ruột máy và bóng đổ nhẹ hơn cho lướt mượt
const NHE = matchMedia('(pointer:coarse)').matches;
const GIAY = [.9, .9, 1.33, 1.27, .97, 1.07];
const XA = 720, em = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x)), khoang = (x, a, b) => em((x - a) / (b - a)), tron = (a, b, k) => a + (b - a) * k;

export default async function may3d(canvas, {manDau, manCuoi, sauKhi, ranh = () => {}} = {}) {
const R = new T.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!window.CHUP});
R.shadowMap.enabled = true; R.shadowMap.autoUpdate = !NHE; R.shadowMap.type = T.PCFShadowMap;
const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 5, 3000);
cam.up.set(0, 0, 1);
S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
// lights travel with the viewer so the rear and the sides are never black
const rig = new T.Group(); S.add(rig);
const key = new T.DirectionalLight('#fff6ea', 1.8); key.position.set(-110, 190, 330); key.castShadow = true; key.shadow.mapSize.setScalar(NHE ? 1024 : 2048);
Object.assign(key.shadow.camera, {left: -140, right: 140, top: 140, bottom: -140, near: 20, far: 800}); key.shadow.bias = -.0006; key.shadow.normalBias = .25; key.shadow.radius = 4;
const fill = new T.DirectionalLight('#e9f0ff', .5); fill.position.set(240, -60, 260);
rig.add(key, key.target, fill, fill.target); S.add(new T.AmbientLight('#fff', .42));


const files = ['body.jpg', 'hole.png', 'bay.jpg', 'side.jpg', 'side_clean.jpg', 'front_off.jpg', 'back_scr.jpg', 'bat.jpg', 'tab.png', 'rear.jpg', 'hm.png'];
const loader = new T.TextureLoader(), nghi = async () => { await new Promise(r => setTimeout(r, 30)); await ranh(); };
const load = async f => { const t = await loader.loadAsync(GD + 'tex/' + f); if (!/hole|hm/.test(f)) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t; };
const [body, hole, bay, side, clean, foff, bscr, bat, tab, rear, hm] = await Promise.all(files.map(load));
const bj = await (await fetch(GD + 'tex/bat.json')).json();
const taoMan = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const mDau = taoMan(manDau), mCuoi = taoMan(manCuoi), man = mDau;
await nghi();
// ---------- sizes in millimetres ----------
const PW = 76.7, PL = 159.9, BH = 6.9, HT = BH + .72;
const rr = (w, h, r, cx = 0, cy = 0, P = T.Shape) => {
  const s = new P(), x = cx - w / 2, y = cy - h / 2, k = r * .38;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - r);
  s.lineTo(x, y + r); s.bezierCurveTo(x, y + k, x + k, y, x + r, y); return s;
};
const planar = (g, x0, y0, w, h, flip) => {
  const p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = (p.getX(i) - x0) / w; u.setXY(i, flip ? 1 - a : a, (p.getY(i) - y0) / h); } return g;
};
const std = o => new T.MeshStandardMaterial({envMap: S.environment, envMapIntensity: .5, ...o}), lam = o => new T.MeshLambertMaterial(o);
const add = (p, g, m, cast = true, recv = true) => { const q = new T.Mesh(g, m); q.castShadow = cast; q.receiveShadow = recv; p.add(q); return q; };
const faceDown = g => { g.index.array.reverse(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, -1); return g; };

const phone = new T.Group(); S.add(phone);

// soft floor shadow, only visible from above
const san = [];
{ const f = san[0] = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.ShadowMaterial({opacity: .2})); f.position.z = -3.7; f.receiveShadow = true; S.add(f);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), k = 256;
  const d = x.createImageData(k, k); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const u = Math.max(Math.abs(i / k - .5) - .24, 0), v = Math.max(Math.abs(j / k - .5) - .30, 0); d.data[(j * k + i) * 4 + 3] = 120 * Math.max(0, 1 - Math.hypot(u, v) / .19) ** 2; } x.putImageData(d, 0, 0);
  const q = san[1] = new T.Mesh(new T.PlaneGeometry(PW * 2, PL * 1.56), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false})); q.position.z = -3.6; S.add(q); }

// ---------- titanium frame ----------
{ const pts = rr(PW, PL, 13).getPoints(28), n = pts.length;
  const prof = [[0, -1.5], [.12, -.85], [.45, -.32], [1.1, 0], [BH - .35, 0], [BH + .25, -.12], [BH + .62, -.42], [HT, -.72], [BH + .55, -.95], [BH - 1.9, -1]];
  const pos = [], uv = [], idx = [], m = prof.length;
  const nr = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; return new T.Vector2(b.y - a.y, a.x - b.x).normalize(); });
  for (let i = 0; i <= n; i++) { const p = pts[i % n], d = nr[i % n]; for (const [z, o] of prof) { pos.push(p.x + d.x * o, p.y + d.y * o, z); uv.push(.965 - .93 * Math.min(1, z / HT), Math.min(.985, Math.max(.015, (p.y + PL / 2) / PL))); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  add(phone, g, std({map: clean, color: '#eeeae4', roughness: .42, metalness: .35, side: T.DoubleSide}));
  const s = rr(PW - 1.9, PL - 1.9, 12.2); s.holes.push(rr(PW - 5, PL - 5, 10.8, 0, 0, T.Path)); add(phone, new T.ShapeGeometry(s, 24), std({color: '#1b1a19', roughness: .6})).position.z = BH - 1.6;
}
// raised buttons, each in a dark groove
const button = (right, y, len, tex) => {
  const zc = HT / 2, w = 2.75, sgn = right ? 1 : -1, B = new T.Matrix4().makeBasis(new T.Vector3(0, sgn, 0), new T.Vector3(0, 0, 1), new T.Vector3(sgn, 0, 0));
  const place = (q, d) => { q.matrixAutoUpdate = false; q.matrix.copy(B).setPosition(sgn * (PW / 2 + d), y, zc); };
  place(add(phone, new T.ShapeGeometry(rr(len + .34, w + .34, (w + .34) / 2), 16), std({color: '#3b3733', roughness: .7}), false), .015);
  const g = new T.ExtrudeGeometry(rr(len, w, w / 2), {depth: .3, bevelEnabled: true, bevelThickness: .14, bevelSize: .14, bevelOffset: -.14, bevelSegments: 4, curveSegments: 20});
  const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .965 - .93 * (zc + p.getY(i)) / HT, (y + p.getX(i) * .97 + PL / 2) / PL);
  place(add(phone, g, std({map: tex, color: '#f4f0ea', roughness: .38, metalness: .35})), -.02);
};
button(true, 25.75, 17.1, side); button(false, 48.4, 5.6, clean); button(false, 35, 10.6, clean); button(false, 20.8, 10.6, clean);

await nghi();
// ---------- charging port edge ----------
{ const c = document.createElement('canvas'); c.width = 2100; c.height = 240; const x = c.getContext('2d'), k = 2100 / 56;
  const hole_ = (cx, w, h, f = '#0f0e0c') => { x.fillStyle = '#6a645b'; x.beginPath(); x.roundRect(cx * k - w * k / 2 - 6, 120 - h * k / 2 - 6, w * k + 12, h * k + 12, 150); x.fill(); x.fillStyle = f; x.beginPath(); x.roundRect(cx * k - w * k / 2, 120 - h * k / 2, w * k, h * k, 150); x.fill(); };
  hole_(28, 9, 3.1); x.fillStyle = '#6f6a63'; x.beginPath(); x.roundRect(28 * k - 125, 107, 250, 26, 13); x.fill(); x.fillStyle = '#c79a4b'; for (let i = 0; i < 12; i++) x.fillRect(28 * k - 108 + i * 18.5, 110, 9, 20);
  hole_(20, 1.7, 1.7, '#4a453e'); hole_(36, 1.7, 1.7, '#4a453e'); for (let i = 0; i < 6; i++) { hole_(16.4 - i * 2.3, 1.35, 1.35); hole_(39.6 + i * 2.3, 1.35, 1.35); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const q = add(phone, new T.PlaneGeometry(49, 5.6), std({map: t, transparent: true, roughness: .6}), false); q.rotation.x = Math.PI / 2; q.position.set(0, -PL / 2 - .02, HT / 2); }

// ---------- rear glass and cameras ----------
const RX = (x, y) => [PW / 2 - x, PL / 2 - y]; // millimetres from the top-left corner as seen from behind
{ const uvR = g => planar(g, -PW / 2, -PL / 2, PW, PL, true);
  add(phone, faceDown(uvR(new T.ShapeGeometry(rr(PW - 2.2, PL - 2.2, 12), 28))), std({map: rear, roughness: .5, metalness: .05}), false).position.z = -.0;
  const [bx, by] = RX(23.2, 23.6), plate = new T.ExtrudeGeometry(rr(38.6, 40.4, 11.5, bx, by), {depth: .9, bevelEnabled: true, bevelThickness: .75, bevelSize: 1.5, bevelOffset: -1.5, bevelSegments: 8, curveSegments: 28});
  uvR(plate); const pm = add(phone, plate, std({map: rear, roughness: .32, metalness: .05})); pm.position.z = -1.6;
  for (const [x, y, r] of [[14, 13.9, 8], [14, 33.2, 8], [32.1, 23.6, 8]]) {
    const [cx, cy] = RX(x, y), G = new T.Group(); G.position.set(cx, cy, -1.6); phone.add(G);
    const ring = new T.LatheGeometry([[r, .4], [r, -1.75], [r - .22, -2.05], [r - .75, -2.1], [r - .95, -1.9], [r - .95, -1.3]].map(a => new T.Vector2(...a)), 96); ring.rotateX(Math.PI / 2);
    add(G, ring, std({color: '#b9b0a3', roughness: .28, metalness: .85, side: T.DoubleSide}));
    const d = new T.CircleGeometry(r - .9, 72), p = d.attributes.position, u = d.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 1 - (p.getX(i) + cx + PW / 2) / PW, (p.getY(i) + cy + PL / 2) / PL);
    faceDown(d); add(G, d, new T.MeshPhysicalMaterial({envMap: S.environment, map: rear, roughness: .08, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .4}), false).position.z = -1.55;
  }
  for (const [x, y, r, ro] of [[32.1, 10.1, 3.35, .2], [32.1, 37.4, 3.3, .1]]) { const [cx, cy] = RX(x, y), d = new T.CircleGeometry(r, 48), p = d.attributes.position, u = d.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 1 - (p.getX(i) + cx + PW / 2) / PW, (p.getY(i) + cy + PL / 2) / PL); faceDown(d); const q = add(phone, d, new T.MeshPhysicalMaterial({envMap: S.environment, envMapIntensity: .6, map: rear, roughness: ro, clearcoat: 1}), false); q.position.set(cx, cy, -2.37); }
}

await nghi();
// ---------- interior with real relief ----------
const IZ = BH - 2.6;
{ const nx = NHE ? 150 : 260, ny = NHE ? 310 : 540, g = new T.PlaneGeometry(PW + 1, PL + .9, nx, ny), c = document.createElement('canvas'); c.width = hm.image.width; c.height = hm.image.height;
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(hm.image, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = i % (nx + 1) / nx, b = Math.floor(i / (nx + 1)) / ny; p.setZ(i, 1.15 * d[4 * (Math.round(b * (c.height - 1)) * c.width + Math.round(a * (c.width - 1)))] / 255); }
  const hw = PW / 2 - .9, hl = PL / 2 - .9, cr = 11.8, out = (X, Y) => { const qx = Math.abs(X) - hw + cr, qy = Math.abs(Y) - hl + cr; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > cr; };
  const id = [], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) if (!out(p.getX(ix[i]), p.getY(ix[i]))) id.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(id); g.computeVertexNormals();
  add(phone, g, lam({map: body, color: '#d6d6d6', alphaMap: hole, alphaTest: .5})).position.z = IZ;
  const px = (X, Y) => [(X / 1549 - .5) * (PW + 1), (.5 - Y / 3203) * (PL + .9)], pl = [[593, 930], [1450, 930], [1450, 2765], [160, 2765], [160, 2008], [608, 2008], [593, 1900]].map(a => px(...a));
  add(phone, planar(new T.ShapeGeometry(new T.Shape(pl.map(a => new T.Vector2(...a)))), -PW / 2 - .5, -PL / 2 - .45, PW + 1, PL + .9), lam({map: bay, color: '#c4c6ca'}), false).position.z = .75;
  const wp = [], wi = []; pl.push(pl[0]); pl.forEach((a, i) => { wp.push(a[0], a[1], .7, a[0], a[1], IZ + .15); if (i) wi.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
  const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); w.setIndex(wi); w.computeVertexNormals(); add(phone, w, std({color: '#4a4640', roughness: .55, metalness: .4, side: T.DoubleSide})); }

await nghi();
// ---------- battery ----------
const mm = 88.9 / 1657, BT = 5.2, pack = new T.Group(); phone.add(pack);
const rest = new T.Vector3(((160 + 1428) / 2 / 1549 - .5) * (PW + 1), (.5 - (988 + 2760) / 2 / 3203) * (PL + .9), .85);
{ const cx = (21 + 1207) / 2, cy = (30 + 1687) / 2, sh = new T.Shape(bj.pts.map(p => new T.Vector2((p[0] - cx) * mm, -(p[1] - cy) * mm)));
  const g = new T.ExtrudeGeometry(sh, {depth: BT - 1.8, bevelEnabled: true, bevelThickness: .9, bevelSize: .8, bevelOffset: -.8, bevelSegments: 8}); planar(g, -cx * mm, -(bj.h - cy) * mm, bj.w * mm, bj.h * mm);
  // printed face on top only, plain wrap underneath and on the edges
  const p = g.attributes.position, nrm = g.attributes.normal, a = [], b = []; for (let i = 0; i < p.count; i += 3) (nrm.getZ(i) > .5 ? a : b).push(i, i + 1, i + 2); g.clearGroups(); g.setIndex([...a, ...b]); g.addGroup(0, a.length, 0); g.addGroup(a.length, b.length, 1);
  add(pack, g, [std({map: bat, color: '#94949a', roughness: .45, envMapIntensity: .35}), std({color: '#232327', roughness: .3, envMapIntensity: 1.6})]).position.z = .9;
  const t = add(pack, new T.PlaneGeometry(bj.w * mm, bj.h * mm), std({map: tab, transparent: true, alphaTest: .3, side: T.DoubleSide, roughness: .4})); t.position.set((bj.w / 2 - cx) * mm, -(bj.h / 2 - cy) * mm, BT - .5); }

// ---------- display ----------
const SW = PW - 1.5, SL = PL - 1.5, ST = .95, TR = 1.5, sc = new T.Group(); phone.add(sc); sc.position.set(-SW / 2, 0, BH - .12);
const glass = std({map: foff, roughness: .14, envMapIntensity: .55, emissiveMap: man, emissive: '#fff', emissiveIntensity: 0});
{ const hx = SW / 2, o = {bevelEnabled: true, bevelThickness: .2, bevelSize: .2, bevelOffset: -.2, bevelSegments: 4, curveSegments: 28};
  add(sc, new T.ExtrudeGeometry(rr(SW, SL, 12.2, hx), {depth: ST - .4, ...o}), std({color: '#0d0d0e', roughness: .12, envMapIntensity: 1.4})).position.z = .2;
  add(sc, planar(new T.ShapeGeometry(rr(SW - .5, SL - .5, 12, hx), 28), .25, -SL / 2 + .25, SW - .5, SL - .5), glass, false).position.z = ST + .02;
  add(sc, new T.ExtrudeGeometry(rr(SW - 1.6, SL - 1.6, 11.4, hx), {depth: TR, bevelEnabled: false, curveSegments: 28}), std({color: '#b9b3a8', roughness: .35, metalness: .75})).position.z = -TR;
  add(sc, faceDown(planar(new T.ShapeGeometry(rr(SW - 1.7, SL - 1.7, 11.35, hx), 28), .85, -SL / 2 + .85, SW - 1.7, SL - 1.7, true)), lam({map: bscr, color: '#d9d9d9'}), false).position.z = -TR - .03; }
const ribs = [[53.5, 4.5], [2.5, 6]].map(([y, w]) => ({y, w, q: add(phone, new T.PlaneGeometry(1, 1, 20, 1), std({color: '#19191a', roughness: .42, side: T.DoubleSide}))}));


// nạp ảnh lên máy từng tấm một để trang không khựng
for (const t of [body, bscr, bat, bay, foff, clean, side, rear, tab, mDau, mCuoi]) { R.initTexture(t); await nghi(); }
const now = {open: 0, batt: 0, lit: 1};
function pose() {
  const o = now.open, b = now.batt, a = o * 1.92; sc.rotation.y = -a;
  for (const {y, w, q} of ribs) {
    const s = new T.Vector3(9, y, -TR - .15).applyAxisAngle(new T.Vector3(0, 1, 0), -a).add(sc.position), e = [-24, IZ + 1.3], m = [-SW / 2 - .3 + 1.5 * o, BH - 1 + 3 * o], p = q.geometry.attributes.position;
    for (let i = 0; i <= 20; i++) { const k = i / 20, l = 1 - k, x = l * l * s.x + 2 * k * l * m[0] + k * k * e[0], z = l * l * s.z + 2 * k * l * m[1] + k * k * e[1]; p.setXYZ(i, x, y + w / 2, z); p.setXYZ(i + 21, x, y - w / 2, z); }
    p.needsUpdate = true; q.geometry.computeVertexNormals(); q.visible = a > .25;
  }
  pack.position.copy(rest); pack.position.z += b * 48; pack.position.x += b * 6; pack.rotation.set(b * -.05, b * .10, 0);
  const l = now.lit; glass.emissiveIntensity = l; glass.color.setScalar(1 - l * .94); glass.envMapIntensity = .55 - .52 * l; 
}


let W = 0, H = 0, s = 0, dich = 0, cu = 0, dirty = 1, chay = 0;
// đang chuyển cảnh vẽ nét vừa cho mượt, đứng lại vẽ lại một khung nét nhất. Máy yếu tự giảm thêm một nấc
const NET = window.CHUP || Math.min(devicePixelRatio || 1, 2.5); let net = NET, dong = Math.min(NET, 2), nang = 0, hen = 0;
const doNet = v => { if (v === net) return; net = v; if (W) { R.setPixelRatio(v); R.setSize(W, H, false); dirty = 1; } };
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; R.setPixelRatio(net); R.setSize(W, H, false); dirty = 1; }
// xem tự do: ngón tay xoay máy đủ mọi góc, chụm để phóng to. x: ngang, y: dọc (độ), z: phóng, mo: 0 đóng, 1 mở máy
let xem = null;
function datXem() {
  const v = xem; now.lit = v.sang; now.open = v.o; now.batt = v.o * v.b; now.bay = 0; if (glass.emissiveMap !== mCuoi) glass.emissiveMap = mCuoi; pose(); pack.visible = true;
  const px = Math.min(W * tron(.62, .96, v.o) / tron(80, 150, v.o), H * .74 / 162) * v.z, a = v.x * Math.PI / 180, p = v.y * Math.PI / 180, n = [-34 * v.o, 0, tron(3, 14, v.o)];
  cam.up.set(0, 1, 0); cam.fov = 2 * Math.atan(H / 2 / (px * XA)) * 180 / Math.PI; cam.aspect = W / H;
  cam.position.set(n[0] + XA * Math.sin(a) * Math.cos(p), n[1] + XA * Math.sin(p), n[2] + XA * Math.cos(a) * Math.cos(p)); cam.lookAt(...n); cam.clearViewOffset(); cam.near = XA - 190; cam.far = XA + 190; cam.updateProjectionMatrix();
}
function dat() {
  if (xem) return datXem();
  const i = Math.min(GOC.length - 2, Math.floor(s)), f = s - i, A = GOC[i], B = GOC[i + 1], e = em(f), t = k => tron(A[k], B[k], e);
  now.lit = A.lit === B.lit ? A.lit : A.lit ? 1 - khoang(f, .02, .42) : khoang(f, .5, .95);
  now.open = A.open === B.open ? A.open : A.open ? 1 - khoang(f, 0, .92) : khoang(f, .08, 1);
  // pin cũ: nhấc lên rồi bay hẳn ra bên phải. pin mới: từ phía trên ngoài khung thả xuống đúng chỗ
  now.batt = now.bay = 0; const ra = Math.min(1, Math.max(0, (f - .4) / .6)), vao = Math.min(1, Math.max(0, 1 - f / .6));
  if (i === 2) { now.batt = khoang(f, 0, .5); now.bay = ra * ra; } else if (i === 3) { now.batt = 1 - khoang(f, .5, 1); now.bay = vao * vao; }
  const m = s > 3 ? mCuoi : mDau; if (glass.emissiveMap !== m) glass.emissiveMap = m;
  pose();
  const co = g => Math.min(W * g.rong / g.vw, H * g.cao / g.vh), px = Math.exp(tron(Math.log(co(A)), Math.log(co(B)), e)); // điểm ảnh cho mỗi mm
  const a = t('a') * Math.PI / 180, p = t('p') * Math.PI / 180, n = A.n.map((v, j) => tron(v, B.n[j], e));
  cam.fov = 2 * Math.atan(H / 2 / (px * XA)) * 180 / Math.PI; cam.aspect = W / H;
  cam.position.set(n[0] + XA * Math.sin(a) * Math.sin(p), n[1] - XA * Math.cos(a) * Math.sin(p), n[2] + XA * Math.cos(p)); cam.lookAt(...n);
  cam.setViewOffset(W, H, 0, -H * (t('y') - .5), W, H); cam.updateProjectionMatrix();
  pack.visible = now.bay < 1;
  if (now.bay && pack.visible) { cam.updateMatrixWorld(); const m = cam.matrixWorld.elements, cu = i === 2, x = cu ? W / 2 / px + 120 : -25, y = cu ? 45 : H * t('y') / px + 120;
    for (const [k, j] of [['x', 0], ['y', 1], ['z', 2]]) pack.position[k] += now.bay * (m[j] * x + m[4 + j] * y); pack.rotation.z = now.bay * (cu ? -.5 : .35); }
}
let leBong = 0, ngu = false; // khuất màn hình thì thu nhỏ khung vẽ, trả bộ nhớ cho điện thoại
function ve() { if (ngu) return; size(); if (!W) return; dat(); cam.updateMatrixWorld(); rig.quaternion.copy(cam.quaternion); 
  // điện thoại: đang chuyển cảnh thì bóng đổ tính lại cách một khung, đứng lại luôn tính đủ
  if (NHE) R.shadowMap.needsUpdate = s === dich || !!(leBong ^= 1);
  R.render(S, cam); dirty = 0; }
function khung(ts) {
  chay = 0; const that = cu ? (ts - cu) / 1000 : .016, dt = Math.min(.05, that); cu = ts; const d = dich - s;
  if (d) { const i = Math.min(GIAY.length - 1, Math.max(0, d > 0 ? Math.floor(s + 1e-6) : Math.ceil(s - 1e-6) - 1)), b = dt / GIAY[i] * Math.max(1, Math.abs(d) * .9); s = Math.abs(d) <= b ? dich : s + Math.sign(d) * b; dirty = 1; }
  if (xem) { let dg = 0; for (const [k, m, t] of [['o', 'mo', 1.5], ['b', 'mo', 1.5], ['sang', 'sangD', .5]]) { const e = xem[m] - xem[k]; if (e) { xem[k] = Math.abs(e) < .002 ? xem[m] : xem[k] + e * Math.min(1, dt * 3 / t); dg = 1; } }
    if (xem.nhip && xem.nhip(dt)) dg = 1; if (dg || dirty) { ve(); dirty = 0; } if (dg) goi(); else cu = 0; return; }
  if (s !== dich) { clearTimeout(hen); hen = 0; if (!window.CHUP) doNet(dong); if (that > .024 && that < .4 && ++nang === 8) { nang = 0; dong = Math.max(1.25, dong - .35); } }
  if (dirty) ve(); if (s !== dich) goi(); else { cu = 0; if (net !== NET && !hen) hen = setTimeout(() => { hen = 0; if (s === dich) { doNet(NET); goi(); } }, 500); sauKhi && sauKhi(s); }
}
const goi = () => { if (!chay) chay = requestAnimationFrame(khung); };
// vẽ thử trước mọi cảnh lúc trang còn đang hiện ảnh chờ: máy dịch sẵn hết hiệu ứng, lần lướt đầu tiên không bị khựng
net = dong; for (const c of [.5, 2.5, 4.5, 0]) { s = dich = c; ve(); R.getContext().flush(); await nghi(); }
net = NET; W = 0; ve(); await nghi();
new ResizeObserver(() => { dirty = 1; goi(); }).observe(canvas);
return {
  toi(n, ngay) { if (ngay) { s = dich = n; dirty = 1; } if (n !== dich || dirty) { dich = n; goi(); } },
  dat(n) { s = dich = n; ve(); }, xem(v) { xem = v; doNet(v ? dong : NET); for (const q of san) q.visible = !v; if (!v) { cam.near = 5; cam.far = 3000; cam.up.set(0, 0, 1); pack.visible = true; } dirty = 1; goi(); }, veLai() { dirty = 1; goi(); }, nghi(v) { if (v === ngu) return; ngu = v; if (v) R.setSize(2, 2, false); else { W = 0; dirty = 1; ve(); } }, get s() { return s; }, goi,
};
}
