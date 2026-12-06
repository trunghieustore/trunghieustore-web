// Mọi địa chỉ cũ (*.pages.dev, www) tự chuyển về tên miền chính apple49.id.vn
// + Ghi lượt truy cập / lượt bấm của khách vào kho D1 (biến DB) và trang /thong-ke cho chủ tiệm.
// Lưu: loại thao tác, nhãn (máy/dịch vụ), nguồn vào, IP, tỉnh/thành, nhà mạng, loại máy, trình duyệt (có thông báo ở chân trang web).
const MAIN = 'apple49.id.vn';
// SHA-256 của mã xem thống kê (mã thật không nằm trong mã nguồn)
const KEY_HASH = '300a8fc09adb2d1cac610bf590e12e9eac61ac66aa231673348145e1c92f2c17';
const TYPES = new Set(['view', 'goi', 'zalo', 'map', 'fb', 'tiktok', 'gia', 'thu', 'tim', 'chep']);
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|zalo.*link|python|curl|wget/i;
const H = 7 * 3600e3; // giờ Việt Nam

let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS ev(id INTEGER PRIMARY KEY, ts INTEGER, d TEXT, s TEXT, t TEXT, l TEXT, r TEXT, m INTEGER)'),
    db.prepare('CREATE INDEX IF NOT EXISTS ev_dt ON ev(d, t)'),
  ]);
  const cols = (await db.prepare('PRAGMA table_info(ev)').all()).results.map((c) => c.name);
  for (const c of ['ip', 'city', 'isp', 'dev', 'os', 'br']) if (!cols.includes(c)) await db.prepare(`ALTER TABLE ev ADD COLUMN ${c} TEXT`).run();
  ready = true;
}
const day = (ts) => new Date(ts + H).toISOString().slice(0, 10);
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

// Đọc user-agent ra loại máy / hệ điều hành / trình duyệt
function parseUA(ua) {
  ua = ua || '';
  let dev = '', os = '', br = '';
  let m;
  if (/iPhone/.test(ua)) dev = 'iPhone';
  else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile/.test(ua))) dev = 'iPad';
  else if ((m = ua.match(/Android[^;)]*;\s*(?:[a-z]{2}[-_][a-zA-Z]{2};\s*)?([^;)]+?)(?:\s+Build[^;)]*)?\)/))) {
    dev = m[1].trim();
    if (/^SM-/.test(dev)) dev = 'Samsung ' + dev;
    else if (/^(CPH|RMX)/.test(dev)) dev = (/^CPH/.test(dev) ? 'OPPO ' : 'Realme ') + dev;
    else if (/^V\d{4}/.test(dev)) dev = 'vivo ' + dev;
    if (dev === 'K') dev = 'Android';
  } else if (/Windows/.test(ua)) dev = 'Máy tính Windows';
  else if (/Macintosh/.test(ua)) dev = 'Máy Mac';
  else if (/Linux/.test(ua)) dev = 'Máy tính Linux';
  if ((m = ua.match(/OS (\d+)[_.](\d+)[^)]* like Mac OS X/))) os = (dev === 'iPad' ? 'iPadOS ' : 'iOS ') + m[1] + '.' + m[2];
  else if ((m = ua.match(/Android (\d+(?:\.\d+)?)/))) os = 'Android ' + m[1];
  else if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
  else if ((m = ua.match(/Mac OS X (\d+)[_.](\d+)/))) os = 'macOS ' + m[1] + '.' + m[2];
  if (/Zalo/i.test(ua)) br = 'Zalo';
  else if (/FBAN|FBAV|FB_IAB/.test(ua)) br = 'Facebook';
  else if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) br = 'TikTok';
  else if (/Instagram/.test(ua)) br = 'Instagram';
  else if (/coc_coc|CocCoc/i.test(ua)) br = 'Cốc Cốc';
  else if (/SamsungBrowser/.test(ua)) br = 'Samsung Internet';
  else if (/Edg\//.test(ua)) br = 'Edge';
  else if (/OPR\/|Opera/.test(ua)) br = 'Opera';
  else if (/Firefox|FxiOS/.test(ua)) br = 'Firefox';
  else if (/CriOS|Chrome\//.test(ua)) br = 'Chrome';
  else if (/Safari/.test(ua)) br = 'Safari';
  return { dev: dev.slice(0, 60), os, br };
}
const ISP = [[/viettel/i, 'Viettel'], [/vnpt|vinaphone/i, 'VNPT / Vinaphone'], [/fpt/i, 'FPT'], [/mobifone/i, 'Mobifone'], [/vietnamobile/i, 'Vietnamobile'], [/cmc/i, 'CMC'], [/sctv/i, 'SCTV'], [/netnam/i, 'NetNam']];
const ispName = (o) => { o = o || ''; for (const [r, n] of ISP) if (r.test(o)) return n; return o; };

async function logEvent(text, ua, net, env) {
  if (!env.DB || BOT.test(ua || '')) return;
  let b;
  try { b = JSON.parse(text); } catch { return; }
  if (!b || !TYPES.has(b.t)) return;
  const s = /^[a-z0-9]{4,16}$/.test(b.s) ? b.s : 'x';
  const now = Date.now();
  await init(env.DB);
  const u = parseUA(ua);
  await env.DB.prepare('INSERT INTO ev(ts,d,s,t,l,r,m,ip,city,isp,dev,os,br) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(now, day(now), s, b.t, clean(b.l, 140), clean(b.r, 60), b.m ? 1 : 0, clean(net.ip, 45), clean(net.city, 60), clean(net.isp, 60), u.dev, u.os, u.br).run();
}

async function sha(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

async function stats(url, env) {
  const k = url.searchParams.get('k') || '';
  if ((await sha(k)) !== KEY_HASH) return html(page('Thống kê', '<p class="note">Link không đúng. Dùng đúng link thống kê tiệm đã được gửi.</p>'), 403);
  if (!env.DB) return html(page('Thống kê', '<p class="note">Chưa nối kho dữ liệu (biến DB) trong Cloudflare Pages.</p>'));
  await init(env.DB);
  const n = [1, 7, 30, 90].includes(+url.searchParams.get('n')) ? +url.searchParams.get('n') : 7;
  const now = Date.now(), from = day(now - (n - 1) * 864e5);
  const db = env.DB;
  const q = (sql, ...a) => db.prepare(sql).bind(...a);
  const sums = `SUM(t='view') v, COUNT(DISTINCT CASE WHEN t='view' THEN s END) k, SUM(t='goi') goi, SUM(t='zalo') zalo, SUM(t='map') map, SUM(t IN('fb','tiktok')) mxh, SUM(t='gia') gia, SUM(t='thu') thu`;
  const top = (t) => q(`SELECT l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t=? AND l<>'' GROUP BY 1 ORDER BY c DESC LIMIT 25`, from, t);
  const [tot, byDay, gia, thu, tim, ref, dev, hours, recent, cities, isps, devs, brs, people] = (await db.batch([
    q(`SELECT ${sums} FROM ev WHERE d>=?`, from),
    q(`SELECT d, ${sums} FROM ev WHERE d>=? GROUP BY d ORDER BY d DESC`, from),
    top('gia'), top('thu'), top('tim'),
    q(`SELECT CASE WHEN r='' THEN 'Gõ thẳng / lưu sẵn' ELSE r END l, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 12`, from),
    q(`SELECT m, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY m`, from),
    q(`SELECT CAST(((ts+${H})/3600000)%24 AS INT) h, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY h`, from),
    q(`SELECT ts, s, t, l, r, m, ip, city, isp, dev, os, br FROM ev WHERE d>=? ORDER BY id DESC LIMIT 150`, from),
    q(`SELECT COALESCE(NULLIF(city,''),'Không rõ') l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 15`, from),
    q(`SELECT COALESCE(NULLIF(isp,''),'Không rõ') l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 10`, from),
    q(`SELECT COALESCE(NULLIF(dev,''),'Không rõ') l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 15`, from),
    q(`SELECT COALESCE(NULLIF(br,''),'Không rõ') l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 10`, from),
    q(`SELECT s, MAX(ip) ip, MAX(city) city, MAX(isp) isp, MAX(dev) dev, MAX(os) os, MAX(br) br, MIN(ts) a, MAX(ts) z, SUM(t='view') v, SUM(t IN('goi','zalo','map')) lh, GROUP_CONCAT(CASE WHEN t IN('gia','thu') THEN l END, ' | ') xem FROM ev WHERE d>=? GROUP BY s ORDER BY z DESC LIMIT 60`, from),
  ])).map((r) => r.results);
  // dọn dữ liệu quá 400 ngày
  try { await q('DELETE FROM ev WHERE d<?', day(now - 400 * 864e5)).run(); } catch {}

  const T = tot[0] || {};
  const nm = (x) => Number(x || 0).toLocaleString('vi-VN');
  const card = (lab, v, cls = '') => `<div class="card ${cls}"><b>${nm(v)}</b><span>${lab}</span></div>`;
  const tabs = [[1, 'Hôm nay'], [7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày']].map(([v, l]) => `<a href="?k=${esc(k)}&n=${v}" class="${v === n ? 'on' : ''}">${l}</a>`).join('');
  const maxV = Math.max(1, ...byDay.map((r) => r.v || 0));
  const dd = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
  const dayRows = byDay.map((r) => `<tr><td>${dd(r.d)}</td><td class="bar"><i style="width:${Math.round(((r.v || 0) / maxV) * 100)}%"></i><em>${nm(r.v)}</em></td><td>${nm(r.k)}</td><td>${nm(r.goi)}</td><td>${nm(r.zalo)}</td><td>${nm(r.map)}</td><td>${nm(r.gia)}</td></tr>`).join('') || '<tr><td colspan="7" class="note">Chưa có dữ liệu</td></tr>';
  const list = (rows, empty) => rows.length ? `<ol>${rows.map((r) => `<li><span>${esc(r.l)}</span><b>${nm(r.c)}</b>${r.u != null ? `<small>${nm(r.u)} khách</small>` : ''}</li>`).join('')}</ol>` : `<p class="note">${empty}</p>`;
  const mob = dev.find((r) => r.m === 1)?.c || 0, pc = dev.find((r) => r.m === 0)?.c || 0;
  const hc = Array.from({ length: 24 }, (_, h) => hours.find((r) => r.h === h)?.c || 0), hm = Math.max(1, ...hc);
  const hourBars = hc.map((c, h) => `<div title="${h}h: ${c} lượt"><i style="height:${Math.round((c / hm) * 100)}%"></i><span>${h % 3 ? '' : h}</span></div>`).join('');
  const LBL = { view: 'Vào web', goi: '📞 Bấm gọi', zalo: '💬 Bấm Zalo', map: '📍 Chỉ đường', fb: 'Facebook', tiktok: 'TikTok', gia: 'Xem giá sửa', thu: 'Xem giá thu', tim: '🔎 Tìm', chep: 'Chép câu hỏi giá' };
  const tm = (ts) => { const x = new Date(ts + H); return `${String(x.getUTCHours()).padStart(2, '0')}:${String(x.getUTCMinutes()).padStart(2, '0')} ${String(x.getUTCDate()).padStart(2, '0')}/${String(x.getUTCMonth() + 1).padStart(2, '0')}`; };
  const recentRows = recent.map((r) => `<tr class="t-${r.t}"><td>${tm(r.ts)}</td><td>${LBL[r.t] || r.t}</td><td>${esc(r.t === 'view' ? (r.r || 'Gõ thẳng') : r.l)}</td><td>${r.m ? '📱' : '💻'} ${esc(r.dev || '')}</td><td>${esc(r.city || '')}</td><td>${esc(r.isp || '')}</td><td class="sid">${esc(r.ip || '')}</td><td class="sid">${esc(r.s.slice(0, 4))}</td></tr>`).join('') || '<tr><td colspan="8" class="note">Chưa có lượt nào</td></tr>';
  const uniq = (x) => [...new Set(String(x || '').split(' | ').filter(Boolean))].slice(0, 6).join(', ');
  const peopleRows = people.map((p) => `<tr><td class="sid">${esc(p.s.slice(0, 4))}</td><td>${tm(p.z)}</td><td>${esc(p.dev || '')}<br><small>${esc([p.os, p.br].filter(Boolean).join(' · '))}</small></td><td>${esc(p.city || '')}<br><small>${esc(p.isp || '')}</small></td><td class="sid">${esc(p.ip || '')}</td><td>${nm(p.v)}</td><td>${p.lh ? `<b class="or">${nm(p.lh)}</b>` : '0'}</td><td class="wrap">${esc(uniq(p.xem))}</td></tr>`).join('') || '<tr><td colspan="8" class="note">Chưa có khách</td></tr>';

  const body = `
<nav class="tabs">${tabs}</nav>
<section class="cards">
${card('Lượt vào web', T.v)}${card('Khách (máy khác nhau)', T.k)}
${card('Bấm gọi', T.goi, 'hot')}${card('Bấm Zalo', T.zalo, 'hot')}${card('Bấm chỉ đường', T.map, 'hot')}${card('Bấm Facebook/TikTok', T.mxh)}
${card('Lượt xem giá sửa', T.gia)}${card('Lượt xem giá thu', T.thu)}
</section>
<p class="note">📱 Điện thoại ${nm(mob)} · 💻 Máy tính ${nm(pc)} lượt vào.</p>
<h2>Theo ngày</h2>
<div class="scroll"><table class="days"><tr><th>Ngày</th><th>Lượt vào</th><th>Khách</th><th>Gọi</th><th>Zalo</th><th>Đường</th><th>Xem giá</th></tr>${dayRows}</table></div>
<h2>Giờ khách hay vào</h2><div class="hours">${hourBars}</div>
<div class="grid">
<div><h2>Giá sửa được xem nhiều</h2>${list(gia, 'Chưa có ai xem giá sửa.')}</div>
<div><h2>Máy khách muốn bán</h2>${list(thu, 'Chưa có ai xem giá thu.')}</div>
<div><h2>Khách gõ tìm</h2>${list(tim, 'Chưa có ai tìm kiếm.')}</div>
<div><h2>Khách vào từ đâu</h2>${list(ref, 'Chưa có dữ liệu.')}</div>
</div>
<div class="grid">
<div><h2>Khách ở đâu</h2>${list(cities, 'Chưa có dữ liệu.')}</div>
<div><h2>Nhà mạng</h2>${list(isps, 'Chưa có dữ liệu.')}</div>
<div><h2>Khách dùng máy gì</h2>${list(devs, 'Chưa có dữ liệu.')}</div>
<div><h2>Mở web bằng</h2>${list(brs, 'Chưa có dữ liệu.')}</div>
</div>
<h2>Từng khách</h2>
<p class="note">Mỗi dòng là một máy khách (mã 4 ký tự). Vị trí đoán theo IP nên chỉ đúng tới tỉnh/thành, có khi lệch (nhất là mạng 4G).</p>
<div class="scroll"><table class="recent"><tr><th>Mã</th><th>Lần cuối</th><th>Máy</th><th>Khu vực · mạng</th><th>IP</th><th>Lượt vào</th><th>Gọi/Zalo/Đường</th><th>Đã xem</th></tr>${peopleRows}</table></div>
<h2>Hoạt động gần đây</h2>
<div class="scroll"><table class="recent"><tr><th>Giờ</th><th>Việc</th><th>Chi tiết</th><th>Máy</th><th>Khu vực</th><th>Mạng</th><th>IP</th><th>Mã</th></tr>${recentRows}</table></div>
<p class="note">Máy đang mở trang này sẽ không bị tính vào thống kê. Giờ theo giờ Việt Nam.</p>
<script>try{localStorage.setItem("thno","1")}catch(e){}</script>`;
  return html(page('Thống kê khách – TrungHieuStore', body));
}

function page(title, body) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>
:root{--bg:#0b0b0c;--card:#17171a;--line:#2a2a2f;--tx:#f2f2f3;--mu:#9a9aa3;--or:#ff7a1a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:16px;max-width:1000px;margin:auto}
h1{font-size:20px;margin:4px 0 12px}h1 span{color:var(--or)}h2{font-size:16px;margin:22px 0 8px;color:var(--or)}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tabs a{color:var(--tx);text-decoration:none;padding:7px 14px;border:1px solid var(--line);border-radius:99px}.tabs a.on{background:var(--or);border-color:var(--or);color:#000;font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.card b{display:block;font-size:26px}.card span{color:var(--mu);font-size:13px}.card.hot b{color:var(--or)}
.note{color:var(--mu);font-size:13px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}th{color:var(--mu);font-weight:500}
.bar{position:relative;min-width:120px}.bar i{position:absolute;left:0;top:6px;bottom:6px;background:#ff7a1a33;border-radius:4px}.bar em{position:relative;font-style:normal}
.hours{display:flex;gap:2px;height:110px;align-items:flex-end;background:var(--card);border-radius:12px;padding:8px 8px 20px}.hours div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;position:relative}.hours i{background:var(--or);border-radius:3px 3px 0 0;min-height:1px}.hours span{position:absolute;bottom:-17px;font-size:11px;color:var(--mu)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:0 20px}ol{margin:0;padding-left:22px}li{padding:4px 0;border-bottom:1px solid var(--line);display:flex;gap:8px;align-items:baseline}li span{flex:1}li small{color:var(--mu)}
.recent td:nth-child(3),.recent td.wrap{white-space:normal;min-width:160px}.recent small{color:var(--mu)}.or{color:var(--or)}.sid{color:var(--mu);font-family:monospace}.t-goi td:nth-child(2),.t-zalo td:nth-child(2),.t-map td:nth-child(2){color:var(--or);font-weight:600}
</style></head><body><h1><span>TrungHieuStore</span> · Thống kê khách vào web</h1>${body}</body></html>`;
}

// ===== Sửa giá trên web (/quan-tri) =====
// Giá anh sửa lưu trong bảng gia của D1 (khóa -> giá nghìn đồng; NULL = Liên hệ; -1 = Tạm hết hàng).
// Mỗi lần mở trang chủ, worker chèn window.GIA_SUA vào <head>; index.html áp lên bảng giá gốc.
// Khóa: s|<máy>|<dịch vụ>|<loại>  ·  t|<máy> (giá thu, máy đẹp, dung lượng thấp nhất)  ·  f|<nhóm>|<cột> (Face ID)
// SHA-256 của mật khẩu ban đầu (mật khẩu thật không nằm trong mã nguồn); đổi được trong trang quản trị.
const PW_HASH = 'fc8dcb5b9518c913790cecbbc60c7973aa31e6ed685daf2fb83a27043cbaef39';
let giaReady = false, giaCache = null, giaAt = 0;
async function giaInit(db) {
  if (giaReady) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS gia(k TEXT PRIMARY KEY, v INTEGER, ts INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS gia_ls(id INTEGER PRIMARY KEY, ts INTEGER, k TEXT, cu TEXT, moi TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS cfg(k TEXT PRIMARY KEY, v TEXT)'),
  ]);
  giaReady = true;
}
async function giaAll(env, fresh) {
  if (!env.DB) return {};
  if (!fresh && giaCache && Date.now() - giaAt < 20e3) return giaCache;
  await giaInit(env.DB);
  const rows = (await env.DB.prepare('SELECT k, v FROM gia').all()).results;
  const o = {};
  for (const r of rows) o[r.k] = r.v;
  giaCache = o; giaAt = Date.now();
  return o;
}
async function pwOk(env, pw) {
  if (!pw || pw.length > 100) return false;
  const h = await sha('apple49:' + pw), h0 = await sha(pw);
  let saved = null;
  try { saved = (await env.DB.prepare("SELECT v FROM cfg WHERE k='pw'").first())?.v; } catch {}
  return saved ? h === saved : h0 === PW_HASH;
}
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const KEY_OK = /^(s\|[^|]{1,80}\|[a-z]{2,8}\|[^|]{1,120}|t\|[^|]{1,80}|f\|[a-z0-9]{1,4}\|[01])$/;
async function giaApi(request, env) {
  if (!env.DB) return J({ ok: false, err: 'Chưa nối kho dữ liệu (biến DB).' }, 500);
  await giaInit(env.DB);
  if (request.method === 'GET') return J(await giaAll(env, true));
  if (request.method !== 'POST') return J({ ok: false }, 405);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 200000)); } catch { return J({ ok: false, err: 'Dữ liệu lỗi' }, 400); }
  if (!(await pwOk(env, b.pw))) { await new Promise((r) => setTimeout(r, 1200)); return J({ ok: false, err: 'Sai mật khẩu' }, 403); }
  if (b.act === 'login') return J({ ok: true });
  if (b.act === 'pw') {
    const n = String(b.moi || '');
    if (n.length < 6 || n.length > 60) return J({ ok: false, err: 'Mật khẩu mới phải từ 6 ký tự' }, 400);
    await env.DB.prepare("INSERT INTO cfg(k,v) VALUES('pw',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(await sha('apple49:' + n)).run();
    return J({ ok: true });
  }
  if (b.act === 'lich-su') {
    const r = (await env.DB.prepare('SELECT ts,k,cu,moi FROM gia_ls ORDER BY id DESC LIMIT 300').all()).results;
    return J({ ok: true, ls: r });
  }
  if (b.act !== 'luu' || !b.doi || typeof b.doi !== 'object') return J({ ok: false, err: 'Thiếu dữ liệu' }, 400);
  const now = Date.now(), cur = await giaAll(env, true), st = [];
  let n = 0;
  for (const [k, v] of Object.entries(b.doi)) {
    if (!KEY_OK.test(k) || ++n > 3000) continue;
    const old = k in cur ? String(cur[k]) : 'gốc';
    if (v === 'goc') {
      st.push(env.DB.prepare('DELETE FROM gia WHERE k=?').bind(k));
      st.push(env.DB.prepare('INSERT INTO gia_ls(ts,k,cu,moi) VALUES(?,?,?,?)').bind(now, k, old, 'gốc'));
    } else if (v === null || (Number.isInteger(v) && v >= -1 && v <= 200000)) {
      st.push(env.DB.prepare('INSERT INTO gia(k,v,ts) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, ts=excluded.ts').bind(k, v, now));
      st.push(env.DB.prepare('INSERT INTO gia_ls(ts,k,cu,moi) VALUES(?,?,?,?)').bind(now, k, old, String(v)));
    }
  }
  for (let i = 0; i < st.length; i += 90) await env.DB.batch(st.slice(i, i + 90));
  giaCache = null;
  return J({ ok: true, gia: await giaAll(env, true) });
}
async function homeWithPrices(request, env) {
  const h = new Headers(request.headers);
  h.delete('if-none-match'); h.delete('if-modified-since');
  const res = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers: h }));
  if (!res.ok || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  let g = {};
  try { g = await giaAll(env); } catch {}
  const js = JSON.stringify(g).replace(/</g, '\\u003c');
  const out = new HTMLRewriter().on('head', { element(e) { e.prepend(`<script>window.GIA_SUA=${js}</script>`, { html: true }); } }).transform(res);
  const hd = new Headers(out.headers);
  hd.delete('etag'); hd.set('cache-control', 'no-cache');
  return new Response(out.body, { status: out.status, headers: hd });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname !== MAIN && url.hostname !== 'localhost') {
      url.hostname = MAIN;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/e') {
      if (request.method === 'POST') {
        const text = (await request.text()).slice(0, 2000);
        const cf = request.cf || {};
        const vn = { 'Ho Chi Minh': 'TP.HCM', 'Hanoi': 'Hà Nội', 'Ha Noi': 'Hà Nội' };
        const city = [cf.city, cf.region].filter(Boolean).map((x) => vn[x] || x).filter((x, i, a) => a.indexOf(x) === i).join(', ') + (cf.country && cf.country !== 'VN' ? ' (' + cf.country + ')' : '');
        const net = { ip: request.headers.get('cf-connecting-ip') || '', city, isp: ispName(cf.asOrganization) };
        ctx.waitUntil(logEvent(text, request.headers.get('user-agent'), net, env).catch(() => {}));
      }
      return new Response(null, { status: 204 });
    }
    if (url.pathname === '/thong-ke' || url.pathname === '/thong-ke/') {
      try { return await stats(url, env); } catch (e) { return html(page('Thống kê', `<p class="note">Lỗi đọc dữ liệu: ${esc(e.message)}</p>`), 500); }
    }
    if (url.pathname === '/api/gia') {
      try { return await giaApi(request, env); } catch (e) { return J({ ok: false, err: 'Lỗi: ' + e.message }, 500); }
    }
    if ((url.pathname === '/' || url.pathname === '/index.html') && (request.method === 'GET' || request.method === 'HEAD')) {
      try { return await homeWithPrices(request, env); } catch { return env.ASSETS.fetch(request); }
    }
    if (url.pathname.startsWith('/quan-tri')) {
      const r = await env.ASSETS.fetch(request);
      const hd = new Headers(r.headers);
      hd.set('x-robots-tag', 'noindex'); hd.set('cache-control', 'no-cache');
      return new Response(r.body, { status: r.status, headers: hd });
    }
    return env.ASSETS.fetch(request);
  }
};
