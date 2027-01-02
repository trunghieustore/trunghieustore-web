// Mọi địa chỉ cũ (*.pages.dev, www) tự chuyển về tên miền chính apple49.id.vn
// + Ghi lượt truy cập / lượt bấm của khách vào kho D1 (biến DB), xem ở /quan-tri.
// Lưu: loại thao tác, nhãn (máy/dịch vụ), nguồn vào, IP, tỉnh/thành, nhà mạng, loại máy, trình duyệt (có thông báo ở chân trang web).
const MAIN = 'apple49.id.vn';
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

// Đọc số liệu thống kê n ngày gần nhất
// Máy quét tự động (Google, máy chủ thuê): Linux máy tính hoặc mạng của hãng đám mây. Mặc định không tính vào khách thật.
const BOT_W = `(COALESCE(dev,'')='Máy tính Linux' OR ${['google','amazon','microsoft','digitalocean','ovh','hetzner','linode','akamai','oracle','alibaba','tencent','cloudflare','facebook','meta platforms','contabo','vultr','choopa','m247','leaseweb','datacamp'].map((k) => `LOWER(COALESCE(isp,'')) LIKE '%${k}%'`).join(' OR ')})`;
async function statsData(db, n, bot) {
  await init(db);
  const F = bot ? '' : ` AND NOT ${BOT_W}`;
  const now = Date.now(), from = day(now - (n - 1) * 864e5);
  const q = (sql, ...a) => db.prepare(sql).bind(...a);
  const sums = `SUM(t='view') v, COUNT(DISTINCT CASE WHEN t='view' THEN s END) k, SUM(t='goi') goi, SUM(t='zalo') zalo, SUM(t='map') map, SUM(t IN('fb','tiktok')) mxh, SUM(t='gia') gia, SUM(t='thu') thu`;
  const top = (t) => q(`SELECT l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=?${F} AND t=? AND l<>'' GROUP BY 1 ORDER BY c DESC LIMIT 25`, from, t);
  const grp = (col, lim) => q(`SELECT COALESCE(NULLIF(${col},''),'Không rõ') l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=?${F} AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT ${lim}`, from);
  const [tot, byDay, gia, thu, tim, ref, dev, hours, recent, cities, isps, devs, brs, people, botq] = (await db.batch([
    q(`SELECT ${sums} FROM ev WHERE d>=?${F}`, from),
    q(`SELECT d, ${sums} FROM ev WHERE d>=?${F} GROUP BY d ORDER BY d DESC`, from),
    top('gia'), top('thu'), top('tim'),
    q(`SELECT CASE WHEN r='' THEN 'Gõ thẳng / lưu sẵn' ELSE r END l, COUNT(*) c FROM ev WHERE d>=?${F} AND t='view' GROUP BY 1 ORDER BY c DESC LIMIT 12`, from),
    q(`SELECT m, COUNT(*) c FROM ev WHERE d>=?${F} AND t='view' GROUP BY m`, from),
    q(`SELECT CAST(((ts+${H})/3600000)%24 AS INT) h, COUNT(*) c FROM ev WHERE d>=?${F} AND t='view' GROUP BY h`, from),
    q(`SELECT ts, s, t, l, r, m, ip, city, isp, dev, os, br FROM ev WHERE d>=?${F} ORDER BY id DESC LIMIT 150`, from),
    grp('city', 15), grp('isp', 10), grp('dev', 15), grp('br', 10),
    q(`SELECT s, MAX(ip) ip, MAX(city) city, MAX(isp) isp, MAX(dev) dev, MAX(os) os, MAX(br) br, MIN(ts) a, MAX(ts) z, SUM(t='view') v, SUM(t IN('goi','zalo','map')) lh, GROUP_CONCAT(CASE WHEN t IN('gia','thu') THEN l END, ' | ') xem FROM ev WHERE d>=?${F} GROUP BY s ORDER BY z DESC LIMIT 60`, from),
    q(`SELECT SUM(t='view') v, COUNT(DISTINCT s) k FROM ev WHERE d>=? AND ${BOT_W}`, from),
  ])).map((r) => r.results);
  // dọn dữ liệu quá 400 ngày
  try { await q('DELETE FROM ev WHERE d<?', day(now - 400 * 864e5)).run(); } catch {}
  return { tot, byDay, gia, thu, tim, ref, dev, hours, recent, cities, isps, devs, brs, people, bots: (botq || [])[0] || {}, bot: !!bot };
}

// Số liệu mẫu cho bản xem thử (nhánh thử không đọc dữ liệu khách thật)
function statsDemo(n) {
  let x = 7;
  const rnd = (a, b) => { x = (x * 9301 + 49297) % 233280; return a + Math.floor((x / 233280) * (b - a + 1)); };
  const now = Date.now(), days = Math.min(n, 30);
  const byDay = Array.from({ length: days }, (_, i) => { const v = rnd(15, 60); return { d: day(now - i * 864e5), v, k: Math.round(v * 0.7), goi: rnd(0, 4), zalo: rnd(0, 5), map: rnd(0, 3), mxh: rnd(0, 2), gia: rnd(10, 40), thu: rnd(0, 8) }; });
  const S = (k) => byDay.reduce((a, r) => a + r[k], 0);
  const tot = [{ v: S('v'), k: S('k'), goi: S('goi'), zalo: S('zalo'), map: S('map'), mxh: S('mxh'), gia: S('gia'), thu: S('thu') }];
  const L = (a) => a.map((l, i) => ({ l, c: Math.max(1, Math.round(tot[0].v / (i + 2) / 2)), u: Math.max(1, Math.round(tot[0].k / (i + 2) / 2)) }));
  const DEV = ['iPhone', 'iPhone', 'Samsung SM-A556E', 'OPPO CPH2591', 'Máy tính Windows', 'iPad'], CITY = ['TP.HCM', 'TP.HCM', 'Bình Dương', 'Long An', 'Đồng Nai', 'Lâm Đồng'];
  const ISPS = ['Viettel', 'VNPT / Vinaphone', 'FPT', 'Mobifone'], BRS = ['Facebook', 'Safari', 'Zalo', 'Chrome', 'TikTok'];
  const XEM = ['iPhone 13 Pro Max · Màn hình', 'iPhone 11 · Pin', 'iPhone 12 · Face ID', 'Samsung A55 · Màn hình', 'iPhone 14 Pro · Kính lưng'];
  const TT = ['view', 'gia', 'view', 'zalo', 'gia', 'tim', 'goi', 'thu', 'map', 'view'];
  const recent = Array.from({ length: 30 }, (_, i) => { const t = TT[i % TT.length], j = rnd(0, 5); return { ts: now - i * 23 * 6e4, s: 'demo' + (i % 9), t, l: t === 'tim' ? 'ip 11 pin' : t === 'thu' ? 'iPhone 12 Pro' : XEM[i % 5], r: ['Facebook', '', 'Google', 'TikTok'][i % 4], m: j === 4 ? 0 : 1, ip: '113.161.' + rnd(1, 254) + '.' + rnd(1, 254), city: CITY[j], isp: ISPS[i % 4], dev: DEV[j], os: '', br: BRS[i % 5] }; });
  const people = Array.from({ length: 9 }, (_, i) => { const j = rnd(0, 5); return { s: 'demo' + i, ip: '14.231.' + rnd(1, 254) + '.' + rnd(1, 254), city: CITY[j], isp: ISPS[i % 4], dev: DEV[j], os: j < 2 ? 'iOS 18.1' : 'Android 14', br: BRS[i % 5], z: now - i * 47 * 6e4, v: rnd(1, 5), lh: i % 3 ? 0 : rnd(1, 2), xem: XEM.slice(i % 3, (i % 3) + 2).join(' | ') }; });
  return {
    tot, byDay, gia: L(XEM), thu: L(['iPhone 12 Pro', 'iPhone 11', 'iPhone 13']), tim: L(['ip 11 pin', 'thay man 12 pro max', 'face id']), ref: L(['Facebook', 'Gõ thẳng / lưu sẵn', 'Google', 'TikTok']).map(({ l, c }) => ({ l, c })),
    dev: [{ m: 1, c: Math.round(tot[0].v * 0.85) }, { m: 0, c: Math.round(tot[0].v * 0.15) }], hours: Array.from({ length: 24 }, (_, h) => ({ h, c: h < 7 ? rnd(0, 2) : rnd(3, h > 18 ? 20 : 12) })),
    recent, bots: { v: 31, k: 4 }, cities: L(['Ho Chi Minh City, Ho Chi Minh', 'Bình Dương', 'Council Bluffs, Iowa (US)', 'Đà Lạt, Lam Dong']), isps: L(ISPS), devs: L(['iPhone', 'Samsung SM-A556E', 'OPPO CPH2591', 'Máy tính Windows']), brs: L(BRS), people,
  };
}

// Rút gọn nơi ở cho dễ đọc: "Ho Chi Minh City, Ho Chi Minh" -> "TP.HCM", "Council Bluffs, Iowa (US)" -> "Council Bluffs (US)"
const CITY_VN = [[/ho chi minh|hồ chí minh|sai ?gon|thu duc|thủ đức/i, 'TP.HCM'], [/ha ?noi|hà nội/i, 'Hà Nội'], [/da nang|đà nẵng/i, 'Đà Nẵng'], [/can tho|cần thơ/i, 'Cần Thơ'], [/hai phong|hải phòng/i, 'Hải Phòng'], [/bien hoa|biên hòa|dong nai|đồng nai/i, 'Đồng Nai'], [/binh duong|bình dương|thu dau mot|thủ dầu một|di an|dĩ an|thuan an|thuận an/i, 'Bình Dương']];
function cityNgan(l) {
  l = String(l || '');
  if (!l || l === 'Không rõ') return l;
  if (/\([A-Z]{2}\)$/.test(l)) return l.replace(/,[^(]*\(/, ' (');
  for (const [r, v] of CITY_VN) if (r.test(l)) return v;
  return l.split(',')[0].trim();
}
function gopCity(rows) {
  const m = new Map();
  for (const r of rows || []) { const l = cityNgan(r.l); const o = m.get(l) || { l, c: 0, u: 0 }; o.c += +r.c || 0; o.u += +r.u || 0; m.set(l, o); }
  return [...m.values()].sort((a, b) => b.c - a.c);
}

// Dựng phần thân trang thống kê. tab(v) trả link cho nút chọn khoảng ngày; null = nút bấm (dùng trong trang quản trị)
function statsBody(R, n, tab) {
  const { tot, byDay, gia, thu, tim, ref, dev, hours, recent, isps, devs, brs, people, bots = {}, bot } = R;
  const cities = gopCity(R.cities);
  const T = tot[0] || {};
  const nm = (x) => Number(x || 0).toLocaleString('vi-VN');
  const card = (lab, v, cls = '') => `<div class="card ${cls}"><b>${nm(v)}</b><span>${lab}</span></div>`;
  const tabs = [[1, 'Hôm nay'], [7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày']].map(([v, l]) => tab ? `<a href="${tab(v)}" class="${v === n ? 'on' : ''}">${l}</a>` : `<button type="button" data-n="${v}" class="${v === n ? 'on' : ''}">${l}</button>`).join('');
  const maxV = Math.max(1, ...byDay.map((r) => r.v || 0));
  const dd = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
  const dayRows = byDay.map((r) => `<tr><td>${dd(r.d)}</td><td class="vb"><i style="width:${Math.round(((r.v || 0) / maxV) * 100)}%"></i><em>${nm(r.v)}</em></td><td>${nm(r.k)}</td><td>${nm(r.goi)}</td><td>${nm(r.zalo)}</td><td>${nm(r.map)}</td><td>${nm(r.gia)}</td></tr>`).join('') || '<tr><td colspan="7" class="note">Chưa có dữ liệu</td></tr>';
  const list = (rows, empty) => rows.length ? `<ol>${rows.map((r) => `<li><span>${esc(r.l)}</span><b>${nm(r.c)}</b>${r.u != null ? `<small>${nm(r.u)} khách</small>` : ''}</li>`).join('')}</ol>` : `<p class="note">${empty}</p>`;
  const mob = dev.find((r) => r.m === 1)?.c || 0, pc = dev.find((r) => r.m === 0)?.c || 0;
  const hc = Array.from({ length: 24 }, (_, h) => hours.find((r) => r.h === h)?.c || 0), hm = Math.max(1, ...hc);
  const hourBars = hc.map((c, h) => `<div title="${h}h: ${c} lượt"><i style="height:${Math.round((c / hm) * 100)}%"></i><span>${h % 3 ? '' : h}</span></div>`).join('');
  const LBL = { view: 'Vào web', goi: 'Bấm gọi', zalo: 'Bấm Zalo', map: 'Chỉ đường', fb: 'Facebook', tiktok: 'TikTok', gia: 'Xem giá sửa', thu: 'Xem giá thu', tim: 'Tìm', chep: 'Chép câu hỏi giá' };
  const tm = (ts) => { const x = new Date(ts + H); return `${String(x.getUTCHours()).padStart(2, '0')}:${String(x.getUTCMinutes()).padStart(2, '0')} ${String(x.getUTCDate()).padStart(2, '0')}/${String(x.getUTCMonth() + 1).padStart(2, '0')}`; };
  const dot = (a) => a.filter(Boolean).map(esc).join(' · ');
  const recentRows = recent.map((r) => `<div class="ev t-${r.t}"><time>${tm(r.ts)}</time><div><b>${LBL[r.t] || esc(r.t)}</b> ${esc(r.t === 'view' ? 'từ ' + (r.r || 'gõ thẳng') : r.l)}<small>${dot([r.dev, cityNgan(r.city), r.isp])} <span class="sid">${esc(r.s.slice(0, 4))}</span></small></div></div>`).join('') || '<p class="note">Chưa có lượt nào</p>';
  const uniq = (x) => [...new Set(String(x || '').split(' | ').filter(Boolean))].slice(0, 6).join(', ');
  const peopleRows = people.map((p) => `<div class="kh"><div class="kh1"><span class="sid">${esc(p.s.slice(0, 4))}</span><b>${esc(p.dev || 'Không rõ máy')}</b><time>${tm(p.z)}</time></div>
<small>${dot([p.os, p.br])}${p.os || p.br ? '<br>' : ''}${dot([cityNgan(p.city), p.isp])} <span class="sid">${esc(p.ip || '')}</span></small>
<div class="kh2"><span>Vào ${nm(p.v)} lần</span>${p.lh ? `<span class="or">Gọi/Zalo/Đường ${nm(p.lh)}</span>` : ''}</div>${p.xem ? `<div class="kh3">Đã xem: ${esc(uniq(p.xem))}</div>` : ''}</div>`).join('') || '<p class="note">Chưa có khách</p>';

  const BC = ['#1e3a8a', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfd3f8'];
  const pie = (title, rows, empty) => {
    rows = rows.filter((r) => r.c > 0).sort((x, y) => y.c - x.c);
    if (!rows.length) return `<div class="pie"><div class="ph"><h2>${title}</h2></div><p class="note">${empty || 'Chưa có dữ liệu.'}</p></div>`;
    let a = rows.slice(0, 6);
    if (rows.length > 6) { a = rows.slice(0, 5); a.push({ l: 'Khác', c: rows.slice(5).reduce((x, r) => x + r.c, 0), khac: 1 }); }
    const sum = a.reduce((x, r) => x + r.c, 0) || 1, mx = Math.max(...a.map((r) => r.c)) || 1;
    const pc = (c) => { const p = (c / sum) * 100; return p > 0 && p < 1 ? '<1' : String(Math.round(p)); };
    const li = a.map((r, i) => `<li><div class="b1"><span>${esc(r.l)}</span><b>${nm(r.c)}</b><em>${pc(r.c)}%</em></div><div class="b2"><i style="transform:scaleX(${(r.c / mx).toFixed(3)});background:${r.khac ? '#cbd5e1' : BC[i]}"></i></div></li>`).join('');
    return `<div class="pie"><div class="ph"><h2>${title}</h2><small>${nm(sum)} lượt</small></div><ul class="bars">${li}</ul></div>`;
  };
  const botv = +bots.v || 0;
  const botLine = botv ? `<div class="botl"><span>${bot ? `Đang tính cả ${nm(botv)} lượt máy quét tự động (Google, máy chủ).` : `Đã bỏ ${nm(botv)} lượt máy quét tự động (Google, máy chủ), chỉ tính khách thật.`}</span>${tab ? '' : `<button type="button" data-bot="${bot ? 0 : 1}">${bot ? 'Chỉ khách thật' : 'Tính cả vào'}</button>`}</div>` : '';
  const act = [{ l: 'Bấm gọi', c: +T.goi || 0 }, { l: 'Bấm Zalo', c: +T.zalo || 0 }, { l: 'Bấm chỉ đường', c: +T.map || 0 }, { l: 'Facebook/TikTok', c: +T.mxh || 0 }];
  return `<div class="tk">
<nav class="tabs">${tabs}</nav>
${botLine}
<section class="cards">
${card('Lượt vào web', T.v)}${card('Khách (máy khác nhau)', T.k)}
${card('Bấm gọi', T.goi, 'hot')}${card('Bấm Zalo', T.zalo, 'hot')}${card('Bấm chỉ đường', T.map, 'hot')}${card('Bấm Facebook/TikTok', T.mxh)}
${card('Lượt xem giá sửa', T.gia)}${card('Lượt xem giá thu', T.thu)}
</section>
<div class="pies">
${pie('Điện thoại hay máy tính', [{ l: 'Điện thoại', c: mob }, { l: 'Máy tính', c: pc }])}
${pie('Khách liên hệ bằng gì', act, 'Chưa có ai bấm gọi/Zalo/chỉ đường.')}
${pie('Khách vào từ đâu', ref)}
${pie('Khách dùng máy gì', devs)}
${pie('Mở web bằng', brs)}
${pie('Khách ở đâu', cities)}
${pie('Nhà mạng', isps)}
</div>
<h2>Theo ngày</h2>
<div class="scroll"><table class="days"><tr><th>Ngày</th><th>Lượt vào</th><th>Khách</th><th>Gọi</th><th>Zalo</th><th>Đường</th><th>Xem giá</th></tr>${dayRows}</table></div>
<h2>Giờ khách hay vào</h2><div class="hours">${hourBars}</div>
<div class="grid">
<div><h2>Giá sửa được xem nhiều</h2>${list(gia, 'Chưa có ai xem giá sửa.')}</div>
<div><h2>Máy khách muốn bán</h2>${list(thu, 'Chưa có ai xem giá thu.')}</div>
<div><h2>Khách gõ tìm</h2>${list(tim, 'Chưa có ai tìm kiếm.')}</div>
</div>
<h2>Từng khách</h2>
<p class="note">Mỗi ô là một máy khách (mã 4 ký tự). Vị trí đoán theo IP nên chỉ đúng tới tỉnh/thành, có khi lệch (nhất là mạng 4G).</p>
<div class="khs">${peopleRows}</div>
<h2>Hoạt động gần đây</h2>
<div class="evs">${recentRows}</div>
<p class="note">Máy đang mở trang này sẽ không bị tính vào thống kê. Giờ theo giờ Việt Nam.</p>
</div>`;
}

// CSS thống kê, gói trong .tk để dùng chung cho /thong-ke và trang quản trị
const STATS_CSS = `
.tk{--card:#17171a;--line:#2a2a2f;--tx:#f2f2f3;--mu:#9a9aa3;--or:#ff7a1a}
.tk h2{font-size:15px;margin:20px 0 8px;color:var(--or)}
.tk .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tk .tabs a,.tk .tabs button{font:inherit;cursor:pointer;background:none;color:var(--tx);text-decoration:none;padding:7px 14px;border:1px solid var(--line);border-radius:99px}.tk .tabs .on{background:var(--or);border-color:var(--or);color:#fff;font-weight:600}
.tk .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.tk .card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}.tk .card b{display:block;font-size:24px}.tk .card span{color:var(--mu);font-size:12.5px}.tk .card.hot b{color:var(--or)}
.tk .note{color:var(--mu);font-size:13px}.tk .days{font-size:12.5px;table-layout:fixed}.tk .days td,.tk .days th{padding:6px 3px;text-align:right}.tk .days th{white-space:normal;line-height:1.2;vertical-align:bottom}.tk .days td:first-child,.tk .days th:first-child{text-align:left;width:44px}.tk .days th:nth-child(2),.tk .days td:nth-child(2){width:30%;text-align:left}.tk .scroll{overflow-x:auto}.tk table{border-collapse:collapse;width:100%;font-size:13.5px}.tk td,.tk th{padding:6px 7px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}.tk th{color:var(--mu);font-weight:500}
.tk .vb{position:relative;min-width:0}.tk .vb i{position:absolute;left:0;top:6px;bottom:6px;background:rgba(37,99,235,.16);border-radius:4px}.tk .vb em{position:relative;font-style:normal}
.tk .hours{display:flex;gap:2px;height:110px;align-items:flex-end;background:var(--card);border-radius:12px;padding:8px 8px 20px}.tk .hours div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;position:relative}.tk .hours i{background:var(--or);border-radius:3px 3px 0 0;min-height:1px}.tk .hours span{position:absolute;bottom:-17px;font-size:11px;color:var(--mu)}
.tk .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 20px}.tk ol{margin:0;padding-left:22px}.tk li{padding:4px 0;border-bottom:1px solid var(--line);display:flex;gap:8px;align-items:baseline}.tk li span{flex:1;min-width:0;overflow-wrap:anywhere}.tk li small{color:var(--mu);white-space:nowrap}
.tk .or{color:var(--or)}.tk .sid{color:var(--mu);font-family:monospace;font-size:12px}
.tk .khs{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}.tk .kh{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:9px 11px;font-size:13.5px}
.tk .kh1{display:flex;gap:8px;align-items:baseline}.tk .kh1 b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tk .kh1 time{color:var(--mu);font-size:12px;white-space:nowrap}
.tk .kh small{display:block;color:var(--mu);margin-top:2px}.tk .kh2{display:flex;gap:12px;margin-top:5px;font-weight:600}.tk .kh3{margin-top:4px;color:var(--tx);opacity:.85;font-size:13px}
.tk .evs{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:2px 11px}.tk .ev{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px}.tk .ev:last-child{border:0}.tk .ev time{color:var(--mu);font-size:12px;white-space:nowrap;width:76px;flex:none;padding-top:1px}.tk .ev>div{flex:1;min-width:0;overflow-wrap:anywhere}.tk .ev small{display:block;color:var(--mu)}
.tk .t-goi b,.tk .t-zalo b,.tk .t-map b{color:var(--or)}
.tk .pies{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px;margin-top:10px}.tk .pie{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px 10px}
.tk .ph{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.tk .ph h2{flex:1;margin:0;font-size:15px;color:var(--tx)}.tk .ph small{color:var(--mu);font-size:12.5px;white-space:nowrap}
.tk .bars{list-style:none;margin:0;padding:0}.tk .bars li{display:block;padding:5px 0;border:0}
.tk .b1{display:flex;align-items:baseline;gap:8px;font-size:13.5px}.tk .b1 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx)}.tk .b1 b{font-weight:600;font-variant-numeric:tabular-nums;color:var(--tx)}.tk .b1 em{font-style:normal;width:38px;text-align:right;color:var(--mu);font-size:12.5px;font-variant-numeric:tabular-nums}
.tk .b2{height:7px;border-radius:99px;background:#edf1f8;margin-top:5px;overflow:hidden}.tk .b2 i{display:block;height:100%;width:100%;border-radius:99px;transform-origin:left center}
.tk .botl{display:flex;align-items:center;gap:10px;background:#eef8f2;border:1px solid #cfeadb;border-radius:12px;padding:8px 10px 8px 12px;margin:0 0 10px;font-size:13px;color:#2d6049}.tk .botl span{flex:1;min-width:0}.tk .botl button{font:inherit;font-weight:600;cursor:pointer;background:#fff;border:1px solid #bfe3cf;color:#2f7d5c;border-radius:99px;padding:6px 12px;white-space:nowrap}
`;

// ===== Quản trị web (/quan-tri): sửa giá + sửa cả trang =====
// Dữ liệu anh sửa lưu ở D1, không đụng mã nguồn:
//  - bảng gia: khóa -> giá nghìn đồng (NULL = Liên hệ, -1 = Tạm hết hàng). Khóa: s|máy|dịch vụ|loại · t|máy · f|nhóm|cột
//  - cfg 'web': JSON sửa trang (thông tin tiệm, màu, cỡ chữ, thay chữ, ẩn khối, thêm khối, banner)
//  - anh: ảnh anh tải lên thay ảnh cũ (ph/..., img/...) hoặc ảnh mới (u/...)
// Bản xem thử (*.trunghieustore-web.pages.dev) dùng bảng riêng đuôi _thu, không ảnh hưởng web thật.
// Thêm ?goc=1 vào link trang để xem trang gốc khi lỡ sửa hỏng.
// SHA-256 của mật khẩu ban đầu (mật khẩu thật không nằm trong mã nguồn); đổi được trong trang quản trị.
const PW_HASH = 'fc8dcb5b9518c913790cecbbc60c7973aa31e6ed685daf2fb83a27043cbaef39';
const isPreview = (h) => /^[a-z0-9-]+\.trunghieustore-web\.pages\.dev$/.test(h);
const C = {}; // bộ nhớ đệm theo ns
const nsOf = (url) => (isPreview(url.hostname) ? '_thu' : '');
const qtReady = {};
async function qtInit(db, ns) {
  if (qtReady[ns]) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS gia${ns}(k TEXT PRIMARY KEY, v INTEGER, ts INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS gia_ls${ns}(id INTEGER PRIMARY KEY, ts INTEGER, k TEXT, cu TEXT, moi TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS cfg${ns}(k TEXT PRIMARY KEY, v TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS anh${ns}(k TEXT PRIMARY KEY, mime TEXT, data BLOB, ts INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS qt_sai${ns}(ip TEXT PRIMARY KEY, n INTEGER, ts INTEGER)`),
  ]);
  qtReady[ns] = true;
}
// máy 99%: trang khách chỉ thấy máy đang bán, không thấy thông tin bán, giữ máy, IMEI (chỉ trong quản trị)
// 31/12: trang khách ghép chữ tin đăng thẳng vào HTML, nên mọi chữ ra trang khách bỏ < > " ` ' (không ai chèn được mã vào trang, kể cả tài khoản nhân viên bị lộ)
const CHU_DOI = { '<': '‹', '>': '›', '"': '”', '`': "’", "'": '’' };
function sachChu(v, d = 0) {
  if (typeof v === 'string') return v.replace(/[<>"`']/g, (c) => CHU_DOI[c]);
  if (d > 8 || !v || typeof v !== 'object') return typeof v === 'number' || typeof v === 'boolean' ? v : v == null ? v : null;
  if (Array.isArray(v)) return v.map((x) => sachChu(x, d + 1));
  const o = {};
  for (const [k, x] of Object.entries(v)) if (k !== '__proto__') o[sachChu(k)] = sachChu(x, d + 1);
  return o;
}
const ANH_MM = /^(ph|img|u|pk|dv)\/[A-Za-z0-9._-]{1,120}\.(webp|png|jpe?g)$/;
function mmCong(m) {
  if (!m || typeof m !== 'object') return {};
  const may = (Array.isArray(m.may) ? m.may : []).filter((u) => u && !u.ban && !u.an && !u.giu).map(({ bn, giu, im, sn, ...r }) => ({ ...r, anh: Array.isArray(r.anh) ? r.anh.filter((a) => ANH_MM.test(String(a))) : [] }));
  return sachChu({ ...m, may });
}
async function state(env, ns, fresh) {
  const c = C[ns];
  if (!fresh && c && Date.now() - c.at < 20e3) return c;
  if (!env.DB) return { gia: {}, web: {}, anh: {}, mm: {}, at: Date.now() };
  await qtInit(env.DB, ns);
  const [g, w, a, m] = (await env.DB.batch([
    env.DB.prepare(`SELECT k, v FROM gia${ns}`),
    env.DB.prepare(`SELECT v FROM cfg${ns} WHERE k='web'`),
    env.DB.prepare(`SELECT k, ts FROM anh${ns}`),
    env.DB.prepare(`SELECT v FROM cfg${ns} WHERE k='muamay'`),
  ])).map((r) => r.results);
  let mm = {};
  try { mm = JSON.parse(m[0]?.v || '{}') || {}; } catch {}
  const gia = {}, anh = {};
  for (const r of g) gia[r.k] = r.v;
  for (const r of a) anh[r.k] = r.ts;
  let web = {};
  try { web = JSON.parse(w[0]?.v || '{}') || {}; } catch {}
  return (C[ns] = { gia, web, anh, mm, at: Date.now() });
}
// ----- Đăng nhập quản trị -----
// Mật khẩu mới lưu kiểu PBKDF2 có muối ngẫu nhiên (p2$...). Kiểu cũ (SHA-256) vẫn nhận, đăng nhập đúng là tự đổi sang kiểu mới.
// Đăng nhập xong máy chủ cấp cookie phiên (HttpOnly, 30 ngày), trình duyệt không giữ mật khẩu nữa.
// Sai mật khẩu: 1 máy sai 5 lần trong 15 phút thì khóa 15 phút; cả web sai 100 lần trong 1 giờ thì tạm khóa đăng nhập bằng mật khẩu 1 giờ (máy đã đăng nhập sẵn vẫn dùng được).
const enc = new TextEncoder();
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sameStr = (a, b) => { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) | 0) ^ (b.charCodeAt(i) | 0); return d === 0; };
const P2_IT = 100000;
async function p2(pw, salt, it) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 256));
}
async function p2Tao(pw) { const salt = crypto.getRandomValues(new Uint8Array(16)); return `p2$${P2_IT}$${b64u(salt)}$${b64u(await p2(pw, salt, P2_IT))}`; }
// Kho đang lỗi thì phải báo lỗi, không được coi như "chưa đặt": coi như chưa đặt thì mật khẩu ban đầu, đăng nhập không cần mã 2 bước lại dùng được, và lần ghi sau đè mất dữ liệu cũ
async function cfgGet(db, ns, k) { try { return (await db.prepare(`SELECT v FROM cfg${ns} WHERE k='${k}'`).first())?.v ?? null; } catch (e) { if (/no such table/i.test(String(e))) return null; throw e; } }
const jDoc = (v, m) => { try { return JSON.parse(v || '') || m; } catch { return m; } };
const cfgSet = (db, ns, k, v) => db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('${k}',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(v);
async function pwOk(env, ns, pw) {
  if (typeof pw !== 'string' || !pw || pw.length > 100) return false;
  const saved = await cfgGet(env.DB, ns, 'pw');
  if (saved && saved.startsWith('p2$')) {
    const [, it, salt, h] = saved.split('$');
    try { return sameStr(b64u(await p2(pw, unb64u(salt), Math.min(+it, P2_IT))), h); } catch { return false; }
  }
  const ok = saved ? sameStr(await sha('apple49:' + pw), saved) : sameStr(await sha(pw), PW_HASH);
  if (ok) { try { await cfgSet(env.DB, ns, 'pw', await p2Tao(pw)).run(); } catch {} } // đổi sang kiểu lưu mới
  return ok;
}
// cookie phiên: hạn.chữ-ký (HMAC bằng khóa ngẫu nhiên lưu trong kho, đổi mật khẩu là đổi khóa nên mọi phiên cũ hết hiệu lực)
const PHIEN_NGAY = 30;
async function phienKey(db, ns, moi, o = 'phien') { // o = 'phien_t': khóa riêng của các cửa hàng khác, chủ web đổi mật khẩu không làm họ bị thoát
  let k = moi ? null : await cfgGet(db, ns, o);
  if (!k) { k = b64u(crypto.getRandomValues(new Uint8Array(32))); await cfgSet(db, ns, o, k).run(); }
  return crypto.subtle.importKey('raw', unb64u(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}
async function kyPhien(key, het) { return b64u(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode('qt|' + het)))); }
async function taoPhien(db, ns, moi) {
  const het = Date.now() + PHIEN_NGAY * 864e5;
  const v = `${het}.${await kyPhien(await phienKey(db, ns, moi), het)}`;
  return `qt=${v}; Path=/api/gia; Max-Age=${PHIEN_NGAY * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
const XOA_PHIEN = 'qt=; Path=/api/gia; Max-Age=0; HttpOnly; Secure; SameSite=Strict';
// phiên: chủ tiệm "qt=hạn.chữ-ký"; nhân viên "qt=hạn.mã.lần.chữ-ký" (khoá hoặc đổi mật khẩu nhân viên là phiên cũ hết hiệu lực ngay)
async function phienAi(request, db, ns) {
  const ck = request.headers.get('cookie') || '';
  const m = ck.match(/(?:^|;\s*)qt=(\d{13})\.([A-Za-z0-9_-]{43})(?:;|$)/), n = m ? null : ck.match(/(?:^|;\s*)qt=(\d{13})\.([a-z0-9]{6,12})\.(\d{1,9})\.([A-Za-z0-9_-]{43})(?:;|$)/);
  const h = m || n;
  const tm = h ? null : ck.match(/(?:^|;\s*)qt=(\d{13})\.T([a-z0-9]{8})\.(\d{1,9})\.([A-Za-z0-9_-]{43})(?:;|$)/); // cửa hàng khác
  if (tm) {
    if (+tm[1] < Date.now() || !(await cfgGet(db, ns, 'phien_t')) || !sameStr(await kyPhien(await phienKey(db, ns, false, 'phien_t'), `${tm[1]}|T${tm[2]}|${tm[3]}`), tm[4])) return null;
    const x = await tmLay(db, ns, tm[2]);
    return x && x.tt === 'mo' && String(x.v) === tm[3] ? { chu: true, tiem: x } : null;
  }
  if (!h || +h[1] < Date.now()) return null;
  if (!(await cfgGet(db, ns, 'phien'))) return null;
  const key = await phienKey(db, ns);
  if (m) return sameStr(await kyPhien(key, m[1]), m[2]) ? { chu: true } : null;
  if (!sameStr(await kyPhien(key, `${n[1]}|${n[2]}|${n[3]}`), n[4])) return null;
  const x = (await nvDs(db, ns)).find((z) => z.id === n[2]);
  return x && !x.khoa && String(x.v) === n[3] ? { nv: x } : null;
}
const phienOk = async (request, db, ns) => !!(await phienAi(request, db, ns));
async function taoPhienNv(db, ns, x) {
  const het = Date.now() + PHIEN_NGAY * 864e5;
  const v = `${het}.${x.id}.${x.v}.${await kyPhien(await phienKey(db, ns), `${het}|${x.id}|${x.v}`)}`;
  return `qt=${v}; Path=/api/gia; Max-Age=${PHIEN_NGAY * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
// ===== Nhật ký nhân viên: ghi trước và sau từng lần lưu, chủ tiệm xem và thu hồi =====
async function nvLsInit(db, ns) { await db.prepare(`CREATE TABLE IF NOT EXISTS nv_ls${ns}(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, ai TEXT, ten TEXT, act TEXT, mo TEXT, truoc TEXT, sau TEXT, thu INTEGER)`).run(); }
const NOI = Symbol('noi'); // việc do chính máy chủ gọi, trang ngoài không giả được
const vnNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
// ghép phần đổi [[khoá, bản cũ, bản mới]] vào danh sách mới nhất; món mà nơi khác vừa sửa khác đi thì trả tên trong dung
const mmKhoa = (x) => x?.id ?? x?.n;
function mmGop(cu, doi, nv) {
  const mm = { ...cu }, dung = [], D = (k) => (Array.isArray(doi[k]) ? doi[k] : []).filter((x) => Array.isArray(x) && x[0] != null);
  for (const k of ['may', 'moi', 'pk']) {
    const L = Array.isArray(cu[k]) ? [...cu[k]] : [], them = [];
    for (const [id, truoc, sau] of D(k)) {
      if (nv && (k === 'moi' || sau == null)) continue;
      if (sau != null && (typeof sau !== 'object' || mmKhoa(sau) !== id)) continue;
      const i = L.findIndex((x) => x && mmKhoa(x) === id), nay = i < 0 ? null : L[i];
      if (giongNhau(nay, sau)) continue;
      if (!giongNhau(nay, truoc)) { dung.push(String(nay?.n || sau?.n || truoc?.n || 'Mục này').slice(0, 60)); continue; }
      if (sau == null) L.splice(i, 1); else if (i < 0) them.push(sau); else L[i] = sau;
    }
    mm[k] = [...them, ...L];
  }
  for (const k of ['gia', 'an', 'anh']) {
    const O = cu[k] && typeof cu[k] === 'object' && !Array.isArray(cu[k]) ? { ...cu[k] } : {};
    if (!(nv && k !== 'anh')) for (const [id, truoc, sau] of D(k)) {
      const nay = Object.hasOwn(O, id) ? O[id] : null;
      if (giongNhau(nay, sau) || id === '__proto__') continue;
      if (!giongNhau(nay, truoc)) { dung.push(String(id).split('|').filter(Boolean).slice(1, 3).join(' ').slice(0, 60) || 'Mục này'); continue; }
      if (sau == null) delete O[id]; else O[id] = sau;
    }
    mm[k] = O;
  }
  return { mm, dung };
}
const giongNhau = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
async function nvTruoc(b, env, ns, db) {
  if (b.act === 'luu') { const cur = (await state(env, ns, true)).gia; return { gia: Object.keys(b.doi || {}).slice(0, 5000).map((k) => [k, k in cur ? 1 : 0, k in cur ? cur[k] : null]) }; }
  if (b.act === 'mm') { const m = (await state(env, ns, true)).mm || {}; return { may: Array.isArray(m.may) ? m.may : [], pk: Array.isArray(m.pk) ? m.pk : [], anh: m.anh && typeof m.anh === 'object' ? m.anh : {} }; }
  if (b.act === 'bh-luu' && Number.isInteger(b.p?.id) && b.p.id > 0) { try { return await db.prepare(`SELECT * FROM bh${ns} WHERE id=?`).bind(b.p.id).first(); } catch { return null; } }
  return null;
}
async function nvGhiLs(db, ns, ai, b, truoc, j) {
  let mo = '', t = null, sa = null;
  if (b.act === 'luu') { t = truoc; sa = { gia: Object.entries(b.doi || {}).slice(0, 5000) }; mo = `Sửa ${sa.gia.length} ô giá`; }
  else if (b.act === 'mm') {
    const moi = j?.mm || {}, d = { may: [], pk: [], anh: [] };
    for (const x of moi.may || []) { const o = (truoc?.may || []).find((y) => y && y.id === x?.id); if (!giongNhau(o, x)) d.may.push([x.id, o || null, x]); }
    for (const x of moi.pk || []) { const o = (truoc?.pk || []).find((y) => y && y.n === x?.n); if (!giongNhau(o, x)) d.pk.push([x.n, o || null, x]); }
    const A = truoc?.anh || {}, B = moi.anh || {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (!giongNhau(A[k], B[k])) d.anh.push([k, A[k] ?? null, B[k] ?? null]);
    if (!d.may.length && !d.pk.length && !d.anh.length) return;
    sa = d; mo = [d.may.length ? `${d.may.length} máy` : '', d.pk.length ? `${d.pk.length} phụ kiện` : '', d.anh.length ? `ảnh ${d.anh.length} món` : ''].filter(Boolean).join(', ');
  } else if (b.act === 'bh-luu') { t = truoc || null; sa = j?.p || null; mo = (truoc ? 'Sửa phiếu ' : 'Nhập phiếu ') + S([sa?.may, sa?.sdt ? '…' + String(sa.sdt).slice(-3) : ''].filter(Boolean).join(' '), 80); }
  else if (b.act === 'bh-anh') { mo = 'Thêm ảnh vào phiếu bảo hành'; sa = { id: b.id }; }
  else return;
  await nvLsInit(db, ns);
  await db.prepare(`INSERT INTO nv_ls${ns}(ts,ai,ten,act,mo,truoc,sau,thu) VALUES(?,?,?,?,?,?,?,NULL)`).bind(Date.now(), ai.nv.id, ai.nv.ten, b.act, mo, JSON.stringify(t), JSON.stringify(sa)).run();
}
// ===== Nhân viên: chủ tiệm tạo tài khoản riêng, chọn quyền cho từng người =====
const NV_QUYEN = ['bh', 'ban', 'sua', 'thu', 'tk'];
async function nvDs(db, ns) { const a = jDoc(await cfgGet(db, ns, 'nv'), []); return Array.isArray(a) ? a : []; }
const nvGhi = (db, ns, a) => cfgSet(db, ns, 'nv', JSON.stringify(a)).run();
const nvTen = (u) => String(u || '').trim().toLowerCase();
async function nvPwOk(x, pw) {
  if (!x?.pw || typeof pw !== 'string' || !pw || pw.length > 100) return false;
  const [, it, salt, h] = String(x.pw).split('$');
  try { return sameStr(b64u(await p2(pw, unb64u(salt), Math.min(+it, P2_IT))), h); } catch { return false; }
}
const nvRa = (x) => ({ id: x.id, ten: x.ten, u: x.u, q: x.q, khoa: !!x.khoa, dn: x.dn || 0, tao: x.tao || 0 });
// việc nhân viên không có quyền thì chặn ở đây, chủ tiệm làm được hết
function nvCam(b, ai) {
  if (!ai || ai.chu) return '';
  const q = new Set(ai.nv.q || []), a = b.act;
  const can = (k) => (q.has(k) ? '' : 'Tài khoản này chưa được giao việc này. Nhờ chủ tiệm cấp quyền.');
  if (a === 'login' || a === 'mm-bac' || a === 'mm-doc') return '';
  if (a === 'thong-ke') return can('tk');
  if (a === 'bh-xuat') return 'Chỉ chủ tiệm tải được danh sách khách.'; // 31/12: tải cả danh sách khách là việc của chủ tiệm
  if (a === 'bh-ds' || a === 'bh-luu' || a === 'bh-anh' || a === 'bh-huy') return can('bh');
  if (a === 'may-tra' || a === 'may-ls') return q.has('ban') ? '' : can('bh');
  if (a === 'mm') return can('ban');
  // ảnh máy đăng bán (u/mm-...): nhân viên có quyền bán máy được tải ảnh mới, không thay hay xoá ảnh của web
  if (a === 'anh') return /^u\/mm-[A-Za-z0-9._-]+$/.test(String(b.k || '')) && !b.xoa ? can('ban') : 'Chỉ chủ tiệm đổi được ảnh của web.';
  if (a === 'nhap') return q.has('sua') || q.has('thu') ? '' : can('sua');
  if (a === 'luu' && b.doi && typeof b.doi === 'object') {
    for (const k of Object.keys(b.doi)) { const c = k.startsWith('t|') ? can('thu') : can('sua'); if (c) return c; }
    return '';
  }
  return 'Chỉ chủ tiệm làm được việc này.';
}
// đếm lần sai
const SAI = { may: [5, 15 * 60e3], tong: [100, 60 * 60e3] };
// 31/12: một nhà mạng cấp cho một máy cả dải IPv6 /64, nên đếm lần sai, lần tra theo dải (đổi địa chỉ trong dải không né được khoá)
function ipNhom(ip) {
  ip = String(ip || 'x').trim().toLowerCase();
  if (!ip.includes(':')) return ip.slice(0, 45);
  const [a, c] = ip.split('::'), L = a ? a.split(':') : [], R = c !== undefined && c ? c.split(':') : [];
  const g = c !== undefined ? [...L, ...Array(Math.max(0, 8 - L.length - R.length)).fill('0'), ...R] : L;
  return g.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '') || '0').join(':') + '::/64';
}
const ipCua = (request) => ipNhom(request.headers.get('cf-connecting-ip'));
// ===== 31/12: đăng nhập 2 bước cho chủ tiệm (mã 6 số đổi mỗi 30 giây trong ứng dụng Mật khẩu của iPhone, Google Authenticator...) =====
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32 = (u8) => { let bits = '', o = ''; for (const x of u8) bits += x.toString(2).padStart(8, '0'); for (let i = 0; i + 5 <= bits.length; i += 5) o += B32[parseInt(bits.slice(i, i + 5), 2)]; return o; };
const unb32 = (t) => { let bits = ''; for (const c of String(t).toUpperCase().replace(/[=\s]/g, '')) { const i = B32.indexOf(c); if (i < 0) throw new Error('b32'); bits += i.toString(2).padStart(5, '0'); } const o = []; for (let i = 0; i + 8 <= bits.length; i += 8) o.push(parseInt(bits.slice(i, i + 8), 2)); return new Uint8Array(o); };
async function totpMa(sec, buoc) {
  const k = await crypto.subtle.importKey('raw', unb32(sec), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const m = new Uint8Array(8); let x = buoc; for (let i = 7; i >= 0; i--) { m[i] = x % 256; x = Math.floor(x / 256); }
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, m)), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
// mã khớp thì trả bước thời gian (lệch tối đa 30 giây), mỗi mã chỉ dùng một lần
async function totpKhop(sec, ma, sau = 0) {
  ma = String(ma ?? '').replace(/\D/g, ''); if (ma.length !== 6) return 0;
  const t = Math.floor(Date.now() / 30e3);
  for (const d of [0, -1, 1]) { const st = t + d; if (st > sau && sameStr(await totpMa(sec, st), ma)) return st; }
  return 0;
}
async function t2Doc(db, ns) { return jDoc(await cfgGet(db, ns, 't2'), {}); }
const t2Ghi = (db, ns, o) => cfgSet(db, ns, 't2', JSON.stringify(o)).run();
const duSach = (x) => String(x ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// mã 6 số trong ứng dụng, hoặc một mã dự phòng (mỗi mã dự phòng dùng được một lần)
async function t2Dung(db, ns, t2, ma) {
  const st = await totpKhop(t2.s, ma, t2.lt || 0);
  if (st) { t2.lt = st; await t2Ghi(db, ns, t2); return 'ma'; }
  const d = duSach(ma);
  if (d.length === 10) { const h = await sha('du:' + d), i = (t2.du || []).findIndex((x) => sameStr(x, h)); if (i >= 0) { t2.du.splice(i, 1); await t2Ghi(db, ns, t2); return 'du'; } }
  return '';
}
// nhật ký đăng nhập: đúng, sai, từ máy nào (chủ tiệm xem ở Thêm > Bảo mật, Hôm nay báo khi có lần sai)
async function dnGhi(db, ns, request, ai, ok, ly) {
  try {
    await db.prepare(`CREATE TABLE IF NOT EXISTS dn_ls${ns}(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, ai TEXT, ok INTEGER, ly TEXT, ip TEXT, noi TEXT, may TEXT)`).run();
    const cf = request.cf || {}, u = parseUA(request.headers.get('user-agent'));
    await db.batch([
      db.prepare(`INSERT INTO dn_ls${ns}(ts,ai,ok,ly,ip,noi,may) VALUES(?,?,?,?,?,?,?)`).bind(Date.now(), S(ai, 60), ok ? 1 : 0, S(ly, 40), ipCua(request), S([cf.city, cf.country].filter(Boolean).join(', '), 60), S([u.dev, u.br].filter(Boolean).join(' · '), 80)),
      db.prepare(`DELETE FROM dn_ls${ns} WHERE ts<?`).bind(Date.now() - 60 * 864e5),
    ]);
  } catch {}
}
// Giữ chỗ trước, kiểm tra mật khẩu sau: gửi nhiều lệnh cùng lúc cũng không thử được quá số lần cho phép.
async function dem(db, bang, key, lim, w) {
  const now = Date.now();
  const r = await db.prepare(`INSERT INTO ${bang}(ip,n,ts) VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET n=CASE WHEN ?-ts>${w} THEN 1 ELSE n+1 END, ts=? WHERE n<${lim} OR ?-ts>${w} RETURNING n`).bind(key, now, now, now, now).first();
  return r ? r.n : 0;
}
// trả {phut, n}: phut > 0 là đang khoá, n = lần thử thứ mấy của máy này. ai: lọc nhật ký để biết nơi từng đăng nhập đúng (không bị khoá chung của cả web)
async function saiThu(db, ns, ip, quen) {
  if (db.fake) return { phut: 0, n: 1 };
  const B = `qt_sai${ns}`, now = Date.now(), doc = (k) => db.prepare(`SELECT n, ts FROM ${B} WHERE ip=?`).bind(k).first(), con = (x, w) => Math.max(1, Math.ceil((w - (now - x.ts)) / 60e3));
  const t = await doc('*');
  if (t && t.n >= SAI.tong[0] && now - t.ts < SAI.tong[1] && !(quen && (await quen(ip)))) return { phut: con(t, SAI.tong[1]) };
  const n = await dem(db, B, ip, ...SAI.may);
  return n ? { phut: 0, n } : { phut: con((await doc(ip)) || { ts: now }, SAI.may[1]) };
}
const saiGhi = async (db, ns) => { if (db.fake) return; await dem(db, `qt_sai${ns}`, '*', 1e9, SAI.tong[1]); await db.prepare(`DELETE FROM qt_sai${ns} WHERE ts<?`).bind(Date.now() - 2 * 864e5).run(); };
const saiXoa = (db, ns, ip) => db.prepare(`DELETE FROM qt_sai${ns} WHERE ip=?`).bind(ip).run();
const SAI_CHU = (phut) => `Sai mật khẩu nhiều lần, tạm khóa. Thử lại sau ${phut} phút.`;
// nơi đã từng đăng nhập đúng trong 60 ngày: kẻ dò mật khẩu làm khoá cả web thì tiệm vẫn vào được
const dnQuen = (db, ns, tiem) => async (ip) => { try { return !!(await db.prepare(`SELECT 1 AS c FROM dn_ls${ns} WHERE ip=? AND ok=1 AND ai ${tiem ? '' : 'NOT '}LIKE 'Cửa hàng %' LIMIT 1`).bind(ip).first()); } catch { return false; } };
// chặn gửi dồn dập, đếm ngay trong bộ nhớ máy chủ nên không tốn lượt đọc ghi kho. true = quá nhiều
const DON = new Map();
function donDap(key, lim, ms) {
  const now = Date.now();
  if (DON.size > 5000) for (const [k, x] of DON) if (now > x.het) DON.delete(k);
  if (DON.size > 20000) DON.clear();
  const x = DON.get(key);
  if (!x || now > x.het) { DON.set(key, { n: 1, het: now + ms }); return false; }
  return ++x.n > lim;
}
const J = (o, status = 200, ck) => { const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); if (ck) h.append('set-cookie', ck); return new Response(JSON.stringify(o), { status, headers: h }); };
const KEY_OK = /^(s\|[^|]{1,80}\|[a-z]{2,8}\|[^|]{1,120}|t\|[^|]{1,80}(\|[a-z0-9]{1,3})?|f\|[a-z0-9]{1,4}\|[01])$/;
const ANH_OK = /^(ph|img|u|pk|dv)\/[A-Za-z0-9._-]{1,120}\.(webp|png|jpe?g)$/; // 29/12: thêm ảnh phụ kiện (pk) và ảnh linh kiện (dv) để đổi ngay trên web
// ảnh phiếu, ảnh máy: cửa hàng khác chỉ đọc bảng của mình; chủ web thêm &xem=mã để xem ảnh của một cửa hàng. null = không có
async function tmAnh(request, db, ns, ai) {
  if (ai?.tiem) return tmNs(ns, ai.tiem.id);
  const m = new URL(request.url).searchParams.get('xem');
  if (!m) return ns;
  const x = ai?.chu && !db.fake ? await tmLay(db, ns, m) : null;
  return x ? tmNs(ns, x.id) : null;
}
async function api(request, env, ns, ctx) {
  if (!env.DB) return J({ ok: false, err: 'Chưa nối kho dữ liệu (biến DB).' }, 500);
  await qtInit(env.DB, ns);
  const db = env.DB;
  if (request.method === 'GET' && new URL(request.url).searchParams.has('bha')) {
    const ai0 = db.fake ? null : await phienAi(request, db, ns);
    const xt = await tmAnh(request, db, ns, ai0); if (xt === null) return new Response('Không có ảnh', { status: 404 }); ns = xt;
    if (!ai0 || nvCam({ act: 'bh-ds' }, ai0)) return new Response('Cần đăng nhập', { status: 403 });
    await bhInit(db, ns);
    const r = await db.prepare(`SELECT mime, data, xoa FROM bh_anh${ns} WHERE k=?`).bind(new URL(request.url).searchParams.get('bha')).first();
    if (!r || (r.xoa && !ai0.chu)) return new Response('Không có ảnh', { status: 404 });
    return new Response(r.data instanceof ArrayBuffer ? r.data : new Uint8Array(r.data), { headers: { 'content-type': r.mime, 'cache-control': 'private, max-age=31536000, immutable' } });
  }
  if (request.method === 'GET' && new URL(request.url).searchParams.has('kha')) {
    const ai0 = await phienAi(request, db, ns), k = new URL(request.url).searchParams.get('kha');
    if (!ai0?.chu) return new Response('Cần đăng nhập', { status: 403 });
    const xt = await tmAnh(request, db, ns, ai0); if (xt === null) return new Response('Không có ảnh', { status: 404 }); ns = xt;
    await khoInit(db, ns);
    let r = null;
    if (db.fake) { const x = await ckGet('kho:' + k); if (x) r = { mime: x.headers.get('content-type'), data: await x.arrayBuffer() }; } else r = await db.prepare(`SELECT mime, data FROM kho_anh${ns} WHERE k=? AND xoa IS NULL`).bind(k).first();
    if (!r) return new Response('Không có ảnh', { status: 404 });
    return new Response(r.data instanceof ArrayBuffer ? r.data : new Uint8Array(r.data), { headers: { 'content-type': r.mime, 'cache-control': 'private, max-age=31536000, immutable' } });
  }
  if (request.method === 'GET') { const s = await state(env, ns, /(?:^|;\s*)qt=/.test(request.headers.get('cookie') || '') && !!(await phienAi(request, db, ns))); return J({ gia: s.gia, web: s.web, anh: s.anh, mm: mmCong(s.mm), thu: !!ns }); }
  if (request.method !== 'POST') return J({ ok: false }, 405);
  // chỉ nhận lệnh gửi từ chính trang của web (chặn trang lạ gửi lệnh thay)
  const og = request.headers.get('origin');
  if (og && og !== new URL(request.url).origin) return J({ ok: false, err: 'Không được phép' }, 403);
  if (!/^application\/json/i.test(request.headers.get('content-type') || '')) return J({ ok: false, err: 'Dữ liệu lỗi' }, 415);
  if (+request.headers.get('content-length') > 4e6) return J({ ok: false, err: 'Dữ liệu quá lớn' }, 413);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 3e6)); } catch { return J({ ok: false, err: 'Dữ liệu lỗi' }, 400); }
  if (!b || typeof b !== 'object') return J({ ok: false, err: 'Dữ liệu lỗi' }, 400);
  if (b.act === 'logout') return J({ ok: true }, 200, XOA_PHIEN);
  if (b.act === 'tiem-dk') return tmDangKy(b, request, db, ns, ctx);
  let ck = null, ai = await phienAi(request, db, ns);
  if (!ai || (b.act === 'login' && b.pw)) {
    if (!b.pw) return J({ ok: false, err: 'Cần đăng nhập' }, 403);
    // tên đăng nhập là số điện thoại (không phải nhân viên): cửa hàng khác
    const sdt = b.u && !db.fake ? tmSdt(b.u) : '';
    if (sdt && !(await nvDs(db, ns)).some((z) => z.u === nvTen(b.u))) {
      const d = await tmDangNhap(b, request, db, ns, sdt);
      return d.res || tmLam({ ...b, xem: 0 }, request, env, db, ns, d.ai, d.ck);
    }
    const ip = ipCua(request), { phut, n: lan } = await saiThu(db, ns, ip, dnQuen(db, ns));
    if (phut) return J({ ok: false, err: SAI_CHU(phut) }, 429);
    const baoDo = (ai) => { if (lan === SAI.may[0]) baoNen(ctx, db, ns, 'do', 'Có người dò mật khẩu quản trị', `${ai}: sai ${lan} lần liền${noiCua(request)}. Web đã khoá máy đó 15 phút.`, 'bm'); };
    if (b.u) {
      const ds = await nvDs(db, ns), x = ds.find((z) => z.u === nvTen(b.u));
      if (!x || x.khoa || !(await nvPwOk(x, b.pw))) { await saiGhi(db, ns); baoDo('Nhân viên ' + S(b.u, 30)); await dnGhi(db, ns, request, 'Nhân viên ' + S(b.u, 30), 0, x?.khoa ? 'tài khoản đang khoá' : 'sai mật khẩu'); await new Promise((r) => setTimeout(r, 1200)); return J({ ok: false, err: x?.khoa ? 'Tài khoản này đang bị khoá' : 'Sai tên đăng nhập hoặc mật khẩu' }, 403); }
      await dnGhi(db, ns, request, 'Nhân viên ' + x.ten, 1, 'đăng nhập');
      x.dn = Date.now(); try { await nvGhi(db, ns, ds); } catch {}
      ai = { nv: x }; ck = await taoPhienNv(db, ns, x);
    } else {
      if (!(await pwOk(env, ns, b.pw))) { await saiGhi(db, ns); baoDo('Chủ tiệm'); await dnGhi(db, ns, request, 'Chủ tiệm', 0, 'sai mật khẩu'); await new Promise((r) => setTimeout(r, 1200)); return J({ ok: false, err: 'Sai mật khẩu' }, 403); }
      const t2 = await t2Doc(db, ns), la = await dnLa(db, ns, request);
      if (t2.on) {
        // đúng mật khẩu, chưa gõ mã: trả lại chỗ vừa giữ, không xoá cả số lần sai (xoá thì dò mã được mãi)
        if (!b.ma) { if (!db.fake) await db.prepare(`UPDATE qt_sai${ns} SET n=n-1 WHERE ip=? AND n>0`).bind(ip).run(); return J({ ok: false, can2: true, err: 'Nhập mã 6 số trong ứng dụng xác thực trên điện thoại' }, 401); }
        const cach = await t2Dung(db, ns, t2, b.ma);
        if (!cach) { await saiGhi(db, ns); baoDo('Đúng mật khẩu nhưng sai mã 2 bước'); await dnGhi(db, ns, request, 'Chủ tiệm', 0, 'đúng mật khẩu, sai mã 2 bước'); await new Promise((r) => setTimeout(r, 1200)); return J({ ok: false, can2: true, err: 'Mã chưa đúng hoặc đã hết hạn, chờ mã mới rồi gõ lại' }, 403); }
        await dnGhi(db, ns, request, 'Chủ tiệm', 1, cach === 'du' ? 'dùng mã dự phòng' : 'mật khẩu + mã 2 bước');
      } else await dnGhi(db, ns, request, 'Chủ tiệm', 1, 'mật khẩu');
      if (la) baoNen(ctx, db, ns, 'la' + Date.now(), 'Máy mới vừa đăng nhập quản trị', `${la}. Không phải anh thì mở Bảo mật, đổi mật khẩu ngay.`, 'bm');
      ai = { chu: true }; ck = await taoPhien(db, ns);
    }
    try { await saiXoa(db, ns, ip); } catch {}
  }
  if (ai.chu && !ai.tiem && b.xem) {
    const x = db.fake ? null : await tmLay(db, ns, b.xem);
    if (!x) return J({ ok: false, err: 'Không thấy cửa hàng này' }, 404, ck);
    ai = { chu: true, tiem: x, xem: true };
  }
  if (ai.tiem) return tmLam(b, request, env, db, ns, ai, ck);
  const cam = nvCam(b, ai);
  if (cam) return J({ ok: false, err: cam }, 403, ck);
  // 31/12: đổi mật khẩu phải gõ đúng mật khẩu đang dùng (cookie bị lấy cắp cũng không đổi được mật khẩu); sai thì tính như đăng nhập sai
  if (b.act === 'pw' || b.act === 't2-tao' || b.act === 't2-tat') {
    const ip = ipCua(request), { phut } = await saiThu(db, ns, ip, dnQuen(db, ns));
    if (phut) return J({ ok: false, err: SAI_CHU(phut) }, 429, ck);
    if (await pwOk(env, ns, b.cu)) await saiXoa(db, ns, ip);
    else { await saiGhi(db, ns); await new Promise((r) => setTimeout(r, 1200)); await dnGhi(db, ns, request, 'Chủ tiệm', 0, 'sai mật khẩu khi đổi cài đặt'); return J({ ok: false, err: 'Mật khẩu đang dùng chưa đúng' }, 403, ck); }
  }
  if (typeof b.act === 'string' && b.act.startsWith('bao-')) return baoLam(b, db, ns, request);
  const ghiNv = ai.nv && ['luu', 'mm', 'bh-luu', 'bh-anh'].includes(b.act);
  let truoc = null;
  if (ghiNv) { try { truoc = await nvTruoc(b, env, ns, db); } catch {} }
  const res = await apiLam(b, env, ns, db, ai);
  if (ghiNv && res.ok) { try { await nvGhiLs(db, ns, ai, b, truoc, await res.clone().json()); } catch {} }
  if (ai.nv && res.ok && ['luu', 'mm', 'bh-luu', 'bh-anh'].includes(b.act)) {
    const ghi = b.act === 'bh-luu' ? `phiếu ${S([b.p?.may, b.p?.sdt ? '…' + String(b.p.sdt).slice(-3) : ''].filter(Boolean).join(' ') || 'bảo hành', 80)}` : b.act === 'bh-anh' ? 'ảnh phiếu bảo hành' : b.act === 'mm' ? S(b.ghi || 'bán máy', 80) : `${Object.keys(b.doi || {}).length} ô giá`;
    try { await db.prepare(`INSERT INTO gia_ls${ns}(ts,k,cu,moi) VALUES(?,?,?,?)`).bind(Date.now(), 'nv|' + ai.nv.ten, ai.nv.u, ghi).run(); } catch {}
  }
  if (ck && !res.headers.has('set-cookie')) res.headers.append('set-cookie', ck);
  return res;
}
async function apiLam(b, env, ns, db, ai = { chu: true }) {
  const now = Date.now(), log = (k, cu, moi) => db.prepare(`INSERT INTO gia_ls${ns}(ts,k,cu,moi) VALUES(?,?,?,?)`).bind(now, k, String(cu).slice(0, 300), String(moi).slice(0, 300));
  const done = async () => { delete C[ns]; const s = await state(env, ns, true); return J({ ok: true, gia: s.gia, web: s.web, anh: s.anh, mm: ai.chu || (ai.nv?.q || []).includes('ban') ? s.mm : mmCong(s.mm) }); }; // 31/12: nhân viên không có quyền bán máy không nhận tên, số khách mua, IMEI
  if (b.act === 'login') return J({ ok: true, ai: ai.nv ? { ten: ai.nv.ten, u: ai.nv.u, q: ai.nv.q } : { chu: true } });
  if (typeof b.act === 'string' && b.act.startsWith('tiem-')) return tmChu(b, db, ns);
  if (b.act === 'nv-ds') return J({ ok: true, ds: (await nvDs(db, ns)).map(nvRa), quyen: NV_QUYEN });
  if (b.act === 'nv-ls') {
    await nvLsInit(db, ns);
    const tu = Number.isFinite(+b.tu) ? +b.tu : now - 30 * 864e5, a = [tu];
    let sql = `SELECT * FROM nv_ls${ns} WHERE ts>=?`;
    if (b.ai) { sql += ' AND ai=?'; a.push(String(b.ai)); }
    const r = (await db.prepare(sql + ' ORDER BY id DESC LIMIT 300').bind(...a).all()).results || [];
    return J({ ok: true, ls: r.map((x) => ({ ...x, truoc: JSON.parse(x.truoc || 'null'), sau: JSON.parse(x.sau || 'null') })) });
  }
  if (b.act === 'nv-thu') {
    await nvLsInit(db, ns);
    const r = await db.prepare(`SELECT * FROM nv_ls${ns} WHERE id=?`).bind(+b.id || 0).first();
    if (!r) return J({ ok: false, err: 'Không thấy việc này' }, 404);
    if (r.thu) return J({ ok: false, err: 'Việc này đã thu hồi rồi' }, 400);
    const t = JSON.parse(r.truoc || 'null'), sa = JSON.parse(r.sau || 'null');
    if (r.act === 'luu') {
      const doi = {};
      for (const [k, co, v] of t?.gia || []) doi[k] = co ? v : 'goc';
      const x = await apiLam({ act: 'luu', doi }, env, ns, db);
      if (!x.ok) return x;
    } else if (r.act === 'mm') {
      const cur = (await state(env, ns, true)).mm || {}, mm = { ...cur, may: [...(cur.may || [])], pk: [...(cur.pk || [])], anh: { ...(cur.anh || {}) } };
      for (const [id, cu] of sa?.may || []) { const i = mm.may.findIndex((y) => y && y.id === id); if (!cu) { if (i >= 0) mm.may.splice(i, 1); } else if (i >= 0) mm.may[i] = cu; else mm.may.push(cu); }
      for (const [n, cu] of sa?.pk || []) { const i = mm.pk.findIndex((y) => y && y.n === n); if (!cu) { if (i >= 0) mm.pk.splice(i, 1); } else if (i >= 0) mm.pk[i] = cu; else mm.pk.push(cu); }
      for (const [k, cu] of sa?.anh || []) { if (cu == null) delete mm.anh[k]; else mm.anh[k] = cu; }
      const x = await apiLam({ act: 'mm', mm, noi: NOI, ghi: 'thu hồi việc của ' + r.ten }, env, ns, db);
      if (!x.ok) return x;
    } else if (r.act === 'bh-luu') {
      const id = sa?.id;
      if (!id) return J({ ok: false, err: 'Không thấy phiếu này' }, 404);
      if (!t) await db.prepare(`UPDATE bh${ns} SET xoa=? WHERE id=?`).bind(now, id).run();
      else await db.prepare(`UPDATE bh${ns} SET ${BH_COT.map((k) => k + '=?').join(',')}, tien=?, ts=? WHERE id=?`).bind(...BH_COT.map((k) => t[k] ?? ''), t.tien ?? null, now, id).run();
    } else return J({ ok: false, err: 'Việc này không thu hồi được. Sửa tay trong mục tương ứng.' }, 400);
    await db.batch([db.prepare(`UPDATE nv_ls${ns} SET thu=? WHERE id=?`).bind(now, r.id), log('nv|' + r.ten, 'chủ tiệm thu hồi', r.mo)]);
    return J({ ok: true });
  }
  if (b.act === 'nv-luu' || b.act === 'nv-xoa') {
    const ds = await nvDs(db, ns), id = String(b.id || '');
    if (b.act === 'nv-xoa') { const i = ds.findIndex((z) => z.id === id); if (i < 0) return J({ ok: false, err: 'Không thấy nhân viên này' }, 404); const [x] = ds.splice(i, 1); await nvGhi(db, ns, ds); await log('nv|' + x.ten, 'xoá tài khoản', x.u).run(); return J({ ok: true, ds: ds.map(nvRa) }); }
    const ten = S(String(b.ten || '').trim(), 40), u = nvTen(b.u), pw = typeof b.pw === 'string' ? b.pw.trim() : '', q = Array.isArray(b.q) ? NV_QUYEN.filter((k) => b.q.includes(k)) : [];
    if (!ten) return J({ ok: false, err: 'Nhập tên nhân viên' }, 400);
    if (!/^[a-z0-9._]{3,20}$/.test(u)) return J({ ok: false, err: 'Tên đăng nhập 3 đến 20 ký tự, chỉ chữ không dấu, số, dấu chấm' }, 400);
    if (tmSdt(u) && !db.fake && (await tmTheoSdt(db, ns, tmSdt(u)))) return J({ ok: false, err: 'Số này đang là tài khoản của một cửa hàng khác' }, 400);
    if (ds.some((z) => z.u === u && z.id !== id)) return J({ ok: false, err: 'Tên đăng nhập này đã có người dùng' }, 400);
    let x = id ? ds.find((z) => z.id === id) : null;
    if (id && !x) return J({ ok: false, err: 'Không thấy nhân viên này' }, 404);
    if (!x) { if (ds.length >= 20) return J({ ok: false, err: 'Tối đa 20 nhân viên' }, 400); if (pw.length < 6) return J({ ok: false, err: 'Mật khẩu ít nhất 6 ký tự' }, 400); x = { id: b64u(crypto.getRandomValues(new Uint8Array(6))).toLowerCase().replace(/[^a-z0-9]/g, 'x').slice(0, 8), v: 1, tao: now }; ds.push(x); }
    else if (pw && pw.length < 6) return J({ ok: false, err: 'Mật khẩu ít nhất 6 ký tự' }, 400);
    const khoa = !!b.khoa;
    if (pw) { x.pw = await p2Tao(pw); x.v = (x.v || 1) + 1; }
    if (khoa && !x.khoa) x.v = (x.v || 1) + 1;
    Object.assign(x, { ten, u, q, khoa });
    await nvGhi(db, ns, ds);
    await log('nv|' + ten, id ? 'sửa tài khoản' : 'tạo tài khoản', `${u} · ${q.join(',') || 'chưa có quyền'}${khoa ? ' · khoá' : ''}`).run();
    return J({ ok: true, ds: ds.map(nvRa) });
  }
  if (b.act === 'bm-xem') {
    const t2 = await t2Doc(db, ns); let ls = [];
    try { ls = (await db.prepare(`SELECT ts,ai,ok,ly,noi,may FROM dn_ls${ns} ORDER BY id DESC LIMIT 40`).all()).results || []; } catch {}
    const ngay = Date.now() - 864e5;
    return J({ ok: true, t2: !!t2.on, du: (t2.du || []).length, ls, sai: ls.filter((x) => !x.ok && x.ts > ngay).length });
  }
  if (b.act === 't2-tao') {
    const t2 = await t2Doc(db, ns), sec = b32(crypto.getRandomValues(new Uint8Array(20)));
    t2.cho = { s: sec, ts: Date.now() }; await t2Ghi(db, ns, t2);
    return J({ ok: true, s: sec, uri: `otpauth://totp/${encodeURIComponent('TrungHieuStore:Quản trị apple49')}?secret=${sec}&issuer=TrungHieuStore&algorithm=SHA1&digits=6&period=30` });
  }
  if (b.act === 't2-bat') {
    const t2 = await t2Doc(db, ns), c = t2.cho;
    if (!c || Date.now() - c.ts > 15 * 60e3) return J({ ok: false, err: 'Đã quá 15 phút, bấm Bật đăng nhập 2 bước lại từ đầu' }, 400);
    const st = await totpKhop(c.s, b.ma);
    if (!st) return J({ ok: false, err: 'Mã chưa đúng. Gõ mã 6 số đang hiện trong ứng dụng.' }, 400);
    const du = [];
    for (let i = 0; i < 8; i++) du.push(b32(crypto.getRandomValues(new Uint8Array(7))).slice(0, 10));
    await t2Ghi(db, ns, { on: true, s: c.s, lt: st, du: await Promise.all(du.map((x) => sha('du:' + x))), bat: Date.now() });
    await log('bm', 'tắt 2 bước', 'bật đăng nhập 2 bước').run();
    return J({ ok: true, du: du.map((x) => x.slice(0, 5) + '-' + x.slice(5)) }, 200, await taoPhien(db, ns, true)); // máy khác phải đăng nhập lại kèm mã
  }
  if (b.act === 't2-tat') {
    const t2 = await t2Doc(db, ns);
    if (t2.on && !(await t2Dung(db, ns, t2, b.ma))) return J({ ok: false, err: 'Mã 2 bước chưa đúng' }, 403);
    await t2Ghi(db, ns, {}); await log('bm', 'bật 2 bước', 'tắt đăng nhập 2 bước').run();
    return J({ ok: true });
  }
  if (b.act === 'dx-het') {
    // đăng xuất mọi máy khác (kể cả nhân viên), máy đang bấm vẫn vào được
    await log('bm', 'đăng xuất', 'đăng xuất mọi máy khác').run(); await baoBoHet(db, ns);
    return J({ ok: true }, 200, await taoPhien(db, ns, true));
  }
  if (b.act === 'pw') {
    const n = String(b.moi || '');
    if (n.length < 8 || n.length > 60) return J({ ok: false, err: 'Mật khẩu mới phải từ 8 ký tự' }, 400);
    await cfgSet(db, ns, 'pw', await p2Tao(n)).run(); await baoBoHet(db, ns);
    return J({ ok: true }, 200, await taoPhien(db, ns, true)); // đổi khóa phiên: máy khác đang đăng nhập phải đăng nhập lại
  }
  if (b.act === 'thong-ke') {
    const n = [1, 7, 30, 90].includes(+b.n) ? +b.n : 7;
    const R = ns ? { ...statsDemo(n), bot: !!b.bot } : await statsData(db, n, !!b.bot);
    return J({ ok: true, html: statsBody(R, n, null), css: STATS_CSS, mau: !!ns, so: { tot: (R.tot || [])[0] || {}, byDay: (R.byDay || []).slice(0, 7), gia: (R.gia || []).slice(0, 5) } });
  }
  if (b.act === 'lich-su') return J({ ok: true, ls: (await db.prepare(`SELECT ts,k,cu,moi FROM gia_ls${ns} ORDER BY id DESC LIMIT 300`).all()).results });
  if (b.act === 'web') {
    const s = JSON.stringify(b.web || {});
    if (s.length > 400000) return J({ ok: false, err: 'Dữ liệu quá lớn' }, 400);
    const old = (await state(env, ns, true)).web;
    await db.batch([db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('web',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(s), db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES(?,?)`).bind('web@' + now, JSON.stringify(old)), log('web', 'sửa trang', b.ghi || 'lưu')]);
    return done();
  }
  if (b.act === 'mm-doc') {
    // quản trị đọc đủ máy đã bán, đang giữ; nhân viên không có quyền bán máy chỉ thấy phần công khai
    const m = (await state(env, ns, true)).mm || {};
    return J({ ok: true, mm: ai.chu || (ai.nv?.q || []).includes('ban') ? m : mmCong(m) });
  }
  if (b.act === 'mm') {
    // trang Mua máy: giá bán sửa theo máy, máy ẩn, máy 99% và thanh lý chủ tiệm đăng
    const mmCu = (await state(env, ns, true)).mm || {}, mayCu = mmCu.may || [];
    if (b.noi !== NOI) {
      // trang gửi đúng phần vừa đổi (kèm bản trước khi đổi), ghép vào danh sách mới nhất: trang mở sẵn đã lâu không đè mất việc của máy khác
      if (!b.doi || typeof b.doi !== 'object') return J({ ok: false, err: 'Trang đang mở là bản cũ. Tải lại trang rồi làm lại.' }, 409);
      const g = mmGop(mmCu, b.doi, !!ai.nv);
      if (g.dung.length) return J({ ok: false, err: `${g.dung.slice(0, 3).join(', ')} vừa được sửa ở máy khác. Trang đã lấy bản mới, anh xem rồi làm lại.`, mm: mmCu }, 409);
      b.mm = g.mm;
      const thieu = (Array.isArray(g.mm.may) ? g.mm.may : []).find((x) => { if (!x || !x.ban || coMa(x.im || x.bn?.imei, x.sn)) return false; const o = mayCu.find((y) => y && y.id === x.id); return !o || !o.ban || coMa(o.im || o.bn?.imei, o.sn); });
      if (thieu) return J({ ok: false, err: THIEU_MA }, 400);
    }
    const mm = { gia: b.mm?.gia || {}, an: b.mm?.an || {}, may: Array.isArray(b.mm?.may) ? b.mm.may.slice(0, 500) : [], moi: Array.isArray(b.mm?.moi) ? b.mm.moi.slice(0, 200) : [], pk: Array.isArray(b.mm?.pk) ? b.mm.pk.slice(0, 300) : [], anh: b.mm?.anh && typeof b.mm.anh === 'object' && !Array.isArray(b.mm.anh) ? b.mm.anh : {} };
    if (ai.nv) {
      // nhân viên: không đổi giá máy mới, không ẩn máy mới, không xoá máy đã đăng hay phụ kiện của chủ tiệm
      const cu = (await state(env, ns, true)).mm || {};
      mm.gia = cu.gia || {}; mm.an = cu.an || {}; mm.moi = Array.isArray(cu.moi) ? cu.moi : [];
      for (const x of Array.isArray(cu.may) ? cu.may : []) if (x && x.id != null && !mm.may.some((y) => y && y.id === x.id)) mm.may.push(x);
      for (const x of Array.isArray(cu.pk) ? cu.pk : []) if (x && !mm.pk.some((y) => y && y.n === x.n)) mm.pk.push(x);
    }
    {
      // người bán, người giữ máy: máy chủ tự ghi theo tài khoản đang đăng nhập
      const cu = (await state(env, ns, true)).mm || {}, cuMay = Array.isArray(cu.may) ? cu.may : [], ten = ai.nv ? S(ai.nv.ten, 60) : 'Chủ tiệm';
      for (const x of mm.may) {
        if (!x || typeof x !== 'object') continue;
        const o = cuMay.find((y) => y && y.id === x.id);
        if (x.bn && typeof x.bn === 'object' && !giongNhau(o?.bn, x.bn) && (ai.nv || !x.bn.ai)) x.bn = { ...x.bn, ai: ten };
        if (x.giu && typeof x.giu === 'object' && !giongNhau(o?.giu, x.giu) && (ai.nv || !x.giu.ai)) x.giu = { ...x.giu, ai: ten };
      }
    }
    const s = JSON.stringify(mm);
    if (s.length > 600000) return J({ ok: false, err: 'Dữ liệu quá lớn' }, 400);
    await db.batch([db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('muamay',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(s), log('muamay', 'mua máy', S(b.ghi || 'lưu', 200))]);
    try { await khoTuMm(db, ns, mayCu, mm.may, b.tra); } catch (e) { console.log('kho dong bo loi', String(e)); }
    if (b.coc && !db.fake) {
      // khách bỏ cọc, tiệm giữ tiền: ghi một khoản thu của mảng bán máy. Số tiền lấy từ tin đăng, không lấy từ trang gửi lên
      const o = mayCu.find((x) => x && x.id === b.coc), u = mm.may.find((x) => x && x.id === b.coc), p = Math.round(+o?.giu?.coc);
      if (p > 0 && u && !u.giu && !u.ban) {
        await khoInit(db, ns);
        await db.prepare(`INSERT INTO tc${ns}(ngay,k,t,p,von,ghi,ts,tao) VALUES(?,'thu','Cọc khách bỏ',?,NULL,?,?,?)`).bind(vnNay(), p, S([o.n, o.giu.ten].filter(Boolean).join(', '), 300), Date.now(), Date.now()).run();
      }
    }
    return done();
  }
  if (b.act === 'mm-bac') {
    // bậc tiền lời: chỉ lưu trong kho, không đưa ra trang khách, nhân viên không xem
    if (ai.nv) return J({ ok: true, bac: [] });
    if (Array.isArray(b.bac)) {
      const bac = b.bac.slice(0, 10).map((x) => [Math.max(0, Math.min(1e6, +x[0] || 0)), Math.max(0, Math.min(1e5, +x[1] || 0))]);
      await db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('muamay_bac',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(JSON.stringify(bac)).run();
    }
    let bac = null;
    try { bac = JSON.parse((await db.prepare(`SELECT v FROM cfg${ns} WHERE k='muamay_bac'`).first())?.v || 'null'); } catch {}
    return J({ ok: true, bac });
  }
  if (b.act === 'nhap') {
    // bản nháp để xem trước & so sánh (chưa lên web thật): {gia, web}
    // 31/12: bản nháp mở được bằng ?nhap=1 trên tên miền thật, nên giá chỉ nhận số; phần sửa trang (chữ, khối, màu) chỉ chủ tiệm gửi được
    const gia = {};
    for (const [k, v] of Object.entries(b.gia && typeof b.gia === 'object' ? b.gia : {}).slice(0, 20000)) if (KEY_OK.test(k) && (v === null || (Number.isInteger(v) && v >= -1 && v <= 200000))) gia[k] = v;
    const web = ai.chu ? (b.web && typeof b.web === 'object' ? b.web : {}) : (await state(env, ns, true)).web || {};
    const s = JSON.stringify({ gia, web });
    if (s.length > 900000) return J({ ok: false, err: 'Dữ liệu quá lớn' }, 400);
    await db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('nhap',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(s).run();
    return J({ ok: true });
  }
  if (b.act === 'anh') {
    if (!ANH_OK.test(b.k || '')) return J({ ok: false, err: 'Tên ảnh lỗi' }, 400);
    if (b.xoa) { await db.batch([db.prepare(`DELETE FROM anh${ns} WHERE k=?`).bind(b.k), log('anh|' + b.k, 'ảnh mới', 'ảnh gốc')]); return done(); }
    const bin = Uint8Array.from(atob(String(b.b64 || '')), (c) => c.charCodeAt(0));
    if (!bin.length || bin.length > 1.5e6) return J({ ok: false, err: 'Ảnh quá lớn' }, 400);
    const mime = /^image\/(webp|png|jpeg)$/.test(b.mime) ? b.mime : 'image/webp';
    await db.batch([db.prepare(`INSERT INTO anh${ns}(k,mime,data,ts) VALUES(?,?,?,?) ON CONFLICT(k) DO UPDATE SET mime=excluded.mime, data=excluded.data, ts=excluded.ts`).bind(b.k, mime, bin, now), log('anh|' + b.k, 'ảnh cũ', 'ảnh mới')]);
    return done();
  }
  if (typeof b.act === 'string' && b.act.startsWith('bh-')) return bhLam(b, db, ns, ai);
  if (b.act === 'may-tra') return mayTra(b, env, db, ns, ai);
  if (b.act === 'may-ls') return mayLs(b, env, db, ns, ai);
  if (typeof b.act === 'string' && b.act.startsWith('kho-')) return ai.chu ? khoLam(b, db, ns) : J({ ok: false, err: 'Chỉ chủ tiệm xem được kho máy.' }, 403);
  if (typeof b.act === 'string' && b.act.startsWith('sl-')) {
    if (ns || db.fake) return J({ ok: false, err: 'Sao lưu chỉ làm trên trang quản trị thật apple49.id.vn/quan-tri' }, 400);
    const r = await slLam(b, db); if (r) return r;
  }
  if (b.act !== 'luu' || !b.doi || typeof b.doi !== 'object') return J({ ok: false, err: 'Thiếu dữ liệu' }, 400);
  const cur = (await state(env, ns, true)).gia, st = [];
  let n = 0;
  for (const [k, v] of Object.entries(b.doi)) {
    if (!KEY_OK.test(k) || ++n > 5000) continue;
    const old = k in cur ? String(cur[k]) : 'gốc';
    if (v === 'goc') { st.push(db.prepare(`DELETE FROM gia${ns} WHERE k=?`).bind(k), log(k, old, 'gốc')); }
    else if (v === null || (Number.isInteger(v) && v >= -1 && v <= 200000)) {
      st.push(db.prepare(`INSERT INTO gia${ns}(k,v,ts) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, ts=excluded.ts`).bind(k, v, now), log(k, old, v));
    }
  }
  for (let i = 0; i < st.length; i += 90) await db.batch(st.slice(i, i + 90));
  return done();
}
async function serveAnh(url, env, ns) {
  const k = decodeURIComponent(url.pathname.slice(1));
  if (!ANH_OK.test(k) || !env.DB) return null;
  const s = await state(env, ns);
  if (!(k in s.anh)) return null;
  const r = await env.DB.prepare(`SELECT mime, data FROM anh${ns} WHERE k=?`).bind(k).first();
  if (!r) return null;
  return new Response(new Uint8Array(r.data), { headers: { 'content-type': r.mime, 'cache-control': 'public, max-age=120' } });
}

// ----- Áp phần sửa trang vào HTML -----
const S = (v, n = 4000) => String(v ?? '').slice(0, n);
const escH = (s) => S(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => { u = S(u, 500).trim(); return /^(https?:\/\/|\/|tel:|mailto:|#)/i.test(u) ? u : ''; };
const safeCss = (v) => S(v, 60).replace(/[;{}<>]/g, '');
const SEL_OK = (s) => typeof s === 'string' && s.length < 400 && !/[{}<;@]/.test(s);
const OLD = { sdt: '0372659937', diachi: '32/9D Phan Văn Đối, Bà Điểm, Hóc Môn', fb: 'https://www.facebook.com/share/1CiXipCWGW/', tiktok: 'trunghieu.apple49' };
function pairs(w) {
  const p = [], i = w.info || {};
  const d = (x) => S(x, 20).replace(/\D/g, '');
  const zalo = d(i.zalo), sdt = d(i.sdt);
  if (zalo && zalo !== OLD.sdt) p.push(['zalo.me/' + OLD.sdt, 'zalo.me/' + zalo]);
  if (sdt && sdt !== OLD.sdt) {
    const sp = sdt.length === 10 ? `${sdt.slice(0, 4)} ${sdt.slice(4, 7)} ${sdt.slice(7)}` : sdt;
    p.push(['+84' + OLD.sdt.slice(1), '+84' + sdt.slice(1)], ['84' + OLD.sdt.slice(1), '84' + sdt.slice(1)], [OLD.sdt, sdt], ['0372 659 937', sp]);
  }
  const dc = S(i.diachi, 200).trim();
  if (dc && dc !== OLD.diachi) p.push([OLD.diachi, dc], [encodeURIComponent(OLD.diachi), encodeURIComponent(dc)], ['32/9D Phan Văn Đối', dc]);
  const fb = safeUrl(i.fb); if (fb && fb !== OLD.fb) p.push([OLD.fb, fb]);
  const tt = S(i.tiktok, 60).replace(/^@/, '').replace(/[^\w.]/g, ''); if (tt && tt !== OLD.tiktok) p.push(['@' + OLD.tiktok, '@' + tt]);
  for (const x of Array.isArray(w.thay) ? w.thay.slice(0, 500) : []) if (Array.isArray(x) && S(x[0]).length >= 2 && x[0] !== x[1]) p.push([S(x[0]), S(x[1])]);
  return p;
}
function applyText(t, w) {
  for (const [a, b] of pairs(w)) t = t.split(a).join(b);
  const map = safeUrl((w.info || {}).map);
  if (map) t = t.replace(/https:\/\/www\.google\.com\/maps\/(dir|search)\/\?api=1&amp;[^"'\s<]*|https:\/\/www\.google\.com\/maps\/(dir|search)\/\?api=1&[^"'\s<]*/g, map);
  return t;
}
const VARS = ['bg', 'surface', 'ink', 'muted', 'line', 'soft', 'accent', 'accent-ink', 'hero', 'hero-ink', 'zalo', 'call', 'fb', 'gold', 'hot'];
// thời gian chuyển (ms): bn = mỗi tấm banner, bnp = đổi ảnh trong tấm, anh = ảnh linh kiện thêm, tr = tốc độ chuyển cảnh
function tgOf(w) {
  const t = w.tg || {}, o = {}, lim = { bn: [1500, 30000], bnp: [400, 10000], anh: [800, 20000], tr: [100, 4000] };
  for (const k in lim) { const v = Math.round(+t[k]); if (v >= lim[k][0] && v <= lim[k][1]) o[k] = v; }
  return o;
}
function tenOf(w) {
  const t = w.ten || {}, o = {};
  for (const k in t) if (/^(sv|tn|td|bh|tg)\|/.test(k) && k.length < 200 && typeof t[k] === 'string' && t[k].trim()) o[k] = t[k].slice(0, 600);
  return o;
}
function anhThemOf(w) {
  const t = w.anhThem || {}, o = {};
  for (const k in t) if (/^[A-Za-z0-9._-]{1,80}$/.test(k) && Array.isArray(t[k])) { const l = t[k].filter((u) => typeof u === 'string' && ANH_OK.test(u)).slice(0, 6); if (l.length) o[k] = l; }
  return o;
}
function cssOf(w) {
  const m = w.mau || {}, sang = [], toi = [];
  for (const v of VARS) { if (m[v]) sang.push(`--${v}:${safeCss(m[v])}`); if (m[v + '@toi']) toi.push(`--${v}:${safeCss(m[v + '@toi'])}`); }
  let css = '';
  if (sang.length) css += `:root,:root[data-theme]{${sang.join(';')}}`;
  if (toi.length) css += `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${toi.join(';')}}}:root[data-theme="dark"]{${toi.join(';')}}`;
  const co = +w.co; if (co >= 80 && co <= 140 && co !== 100) css += `body{font-size:${(15 * co / 100).toFixed(2)}px}`;
  for (const s of (w.an || []).filter(SEL_OK)) css += `${s}{display:none!important}`;
  for (const k of (w.kieu || [])) if (k && SEL_OK(k.sel)) {
    const r = [];
    if (k.mau) { const c = safeCss(k.mau); css += `${k.sel} :not(img):not(svg):not(svg *){color:${c}!important;-webkit-text-fill-color:${c}!important}`; r.push(`color:${c}!important;-webkit-text-fill-color:${c}!important`); }
    if (k.nen) r.push(`background:${safeCss(k.nen)}!important`);
    if (+k.co) r.push(`font-size:${Math.max(50, Math.min(300, +k.co))}%!important`);
    if (k.dam) r.push('font-weight:800!important');
    if (k.canh) r.push(`text-align:${k.canh === 'giua' ? 'center' : k.canh === 'phai' ? 'right' : 'left'}!important`);
    if (r.length) css += `${k.sel}{${r.join(';')}}`;
  }
  const tg = tgOf(w);
  if (tg.bn) css += `.kmx-dots button.on i{animation-duration:${tg.bn / 1000}s}`;
  if (tg.tr) css += `.kmx-track{transition-duration:${tg.tr / 1000}s!important}.ph-sl>img{transition-duration:${tg.tr / 1000}s}`;
  css += '.qt-khoi{max-width:1080px;margin:18px auto;padding:18px;border-radius:20px;background:var(--surface);border:1px solid var(--line)}.qt-khoi h2{font-size:1.35rem;margin:0 0 8px}.qt-khoi p{margin:0 0 10px;white-space:pre-line}.qt-khoi img{display:block;max-width:100%;height:auto;margin:6px auto 10px;border-radius:14px}.qt-khoi .btn{display:inline-block}.qt-khoi.giua{text-align:center}';
  return css;
}
function khoiHTML(k) {
  return `<section class="qt-khoi${k.canh === 'giua' ? ' giua' : ''}" data-qt="${escH(k.id)}">${k.tieu ? `<h2>${escH(k.tieu)}</h2>` : ''}${k.anh ? `<img src="/${escH(k.anh)}" alt="${escH(k.tieu || '')}" loading="lazy">` : ''}${k.chu ? `<p>${escH(k.chu)}</p>` : ''}${k.nut && safeUrl(k.link) ? `<a class="btn btn-zalo" href="${escH(safeUrl(k.link))}">${escH(k.nut)}</a>` : ''}</section>`;
}
function bannerHTML(b, i) {
  return `<div class="kmx-s kmx-c${(i % 6) + 1} qt-bn" role="group"><div class="kmx-tx"><span class="kmx-k"><img src="logo-mark.png" alt="">Trung Hieu Store</span><h3>${escH(b.tieu)}${b.nho ? ` <em>${escH(b.nho)}</em>` : ''}</h3>${b.chu ? `<p>${escH(b.chu)}</p>` : ''}${b.the ? `<div class="kmx-ch"><span>${escH(b.the)}</span></div>` : ''}${b.nut ? `<a class="kmx-go" href="${escH(safeUrl(b.link) || '#lien-he')}">${escH(b.nut)} ›</a>` : ''}</div>${b.anh ? `<img class="kmx-ph" src="/${escH(b.anh)}" alt="" loading="lazy">` : ''}</div>`;
}
// 29/12/2026: ảnh tiệm thật và đánh giá khách anh nhập ở /quan-tri > Thông tin tiệm. Chưa có gì thì không hiện mục này.
function dgHTML(w) {
  const dg = (Array.isArray(w.danhgia) ? w.danhgia : []).filter((d) => d && S(d.chu, 400).trim() && S(d.ten, 60).trim()).slice(0, 12);
  const at = (Array.isArray(w.anhTiem) ? w.anhTiem : []).filter((k) => typeof k === 'string' && ANH_OK.test(k)).slice(0, 8);
  if (!dg.length && !at.length) return '';
  const map = safeUrl((w.info || {}).map);
  const sao = (n) => { n = Math.max(1, Math.min(5, Math.round(+n || 5))); return `<span class="dg-sao" aria-label="${n} trên 5 sao">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`; };
  return `<section id="danh-gia" class="dg-sec"><div class="sec-head" data-r><div class="eyebrow">${dg.length ? 'Khách nói gì' : 'Tại tiệm'}</div><h2>${dg.length ? 'Khách nói về <span>Trung Hiếu Store</span>' : 'Ghé <span>Trung Hiếu Store</span>'}</h2></div>`
    + (at.length ? `<div class="dg-anh" data-r>${at.map((k) => `<img src="/${escH(k)}" alt="Cửa hàng Trung Hiếu Store" loading="lazy" decoding="async" width="600" height="600">`).join('')}</div>` : '')
    + (dg.length ? `<div class="dg-ds">${dg.map((d) => `<figure class="dg-the" data-r>${sao(d.sao)}<blockquote>${escH(S(d.chu, 400).trim())}</blockquote><figcaption><b>${escH(S(d.ten, 60).trim())}</b>${d.nguon ? ` · ${escH(S(d.nguon, 20))}` : ''}</figcaption></figure>`).join('')}</div>` : '')
    + (map ? `<a class="dg-gg" href="${escH(map)}" target="_blank" rel="noopener">Xem tiệm và đánh giá trên Google Maps ›</a>` : '')
    + '</section>';
}
const ggMa = (w) => S((w.info || {}).gg, 200).replace(/^.*content=["']?/i, '').replace(/[^A-Za-z0-9_-].*$/, '').slice(0, 100);
async function servePage(request, env, ns, url) {
  const h = new Headers(request.headers);
  h.delete('if-none-match'); h.delete('if-modified-since');
  const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET', headers: h }));
  const ct = res.headers.get('content-type') || '';
  if (!res.ok || !ct.includes('text/html')) return res;
  const hd = new Headers(res.headers);
  hd.delete('etag'); hd.delete('content-length'); hd.set('cache-control', 'no-cache');
  if (ns) hd.set('x-robots-tag', 'noindex');
  if (url.searchParams.get('goc') === '1') return new Response(res.body, { status: res.status, headers: hd });
  let s;
  try { s = await state(env, ns); } catch { return new Response(res.body, { status: res.status, headers: hd }); }
  if (url.searchParams.get('nhap') === '1' && env.DB) {
    hd.set('x-robots-tag', 'noindex');
    try { const r = await env.DB.prepare(`SELECT v FROM cfg${ns} WHERE k='nhap'`).first(); if (r) { const n = JSON.parse(r.v); s = { gia: n.gia || {}, web: n.web || {}, anh: s.anh }; } } catch {}
  }
  const w = s.web || {};
  const text = applyText(await res.text(), w);
  const home = url.pathname === '/' || url.pathname === '/index.html';
  if (!home) return new Response(text, { status: res.status, headers: hd });
  const jj = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  const js = `${jj(s.gia)};window.MUA_SUA=${jj(mmCong(s.mm))};window.WEB_TEN=${jj(tenOf(w))};window.WEB_ANH_THEM=${jj(anhThemOf(w))};window.WEB_TG=${jj(tgOf(w))}`;
  let rw = new HTMLRewriter().on('head', { element(e) {
    e.prepend(`<script>window.GIA_SUA=${js}</script>`, { html: true });
    e.append(`<style id="qt-css">${cssOf(w).replace(/<\//g, '<\\/')}</style>`, { html: true });
    const gg = ggMa(w);
    if (gg.length >= 10) e.append(`<meta name="google-site-verification" content="${gg}">`, { html: true });
  } });
  const dgh = dgHTML(w);
  if (dgh) rw = rw.on('#quy-trinh', { element(e) { e.after(applyText(dgh, w), { html: true }); } });
  // banner: bỏ tấm có sẵn, thêm tấm mới
  const bo = new Set((w.bannerAn || []).map(Number).filter((x) => x >= 1 && x <= 20));
  const moi = (w.banner || []).filter((b) => b && b.tieu && !b.tat);
  for (const n of bo) {
    rw = rw.on(`#kmxT > div:nth-child(${n})`, { element(e) { e.remove(); } }).on(`#kmxD > button:nth-child(${n})`, { element(e) { e.remove(); } });
  }
  if (moi.length) {
    rw = rw.on('#kmxT', { element(e) { e.append(applyText(moi.map(bannerHTML).join(''), w), { html: true }); } })
      .on('#kmxD', { element(e) { e.append(moi.map((_, i) => `<button type="button" aria-label="Ưu đãi thêm ${i + 1}"><i></i></button>`).join(''), { html: true }); } });
  }
  // khối thêm: đặt bằng script cuối trang (trình duyệt tìm đúng chỗ theo bộ chọn)
  const them = (w.them || []).slice(0, 100).filter((k) => k && SEL_OK(k.sau)).map((k) => [k.sau, applyText(khoiHTML(k), w), k.truoc ? 1 : 0]);
  if (them.length) {
    const tj = JSON.stringify(them).replace(/</g, '\\u003c');
    rw = rw.on('body', { element(e) { e.append(`<script>(function(){var L=${tj};for(var i=0;i<L.length;i++){try{var el=document.querySelector(L[i][0]);if(el)el.insertAdjacentHTML(L[i][2]?"beforebegin":"afterend",L[i][1]);}catch(e){}}})();</script>`, { html: true }); } });
  }
  try { return rw.transform(new Response(text, { status: res.status, headers: hd })); }
  catch { return new Response(text, { status: res.status, headers: hd }); }
}

// ----- Bảo hành: anh nhập phiếu ở /quan-tri (mục Bảo hành), khách tra bằng số điện thoại -----
// Bảng bh (web thật) và bh_thu (quản trị bản xem thử). Xoá là xoá mềm (cột xoa = lúc xoá), khôi phục được.
const bhReady = {};
async function bhInit(db, ns) {
  if (bhReady[ns]) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bh${ns}(id INTEGER PRIMARY KEY, sdt TEXT, ten TEXT, may TEXT, imei TEXT, sn TEXT, sua TEXT, ngay TEXT, han TEXT, het TEXT, che TEXT, ghi TEXT, ts INTEGER, xoa INTEGER)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS bh${ns}_sdt ON bh${ns}(sdt)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS bh_tra${ns}(ip TEXT PRIMARY KEY, n INTEGER, ts INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS bh_anh${ns}(k TEXT PRIMARY KEY, bh INTEGER, mime TEXT, data BLOB, ts INTEGER)`),
  ]);
  const cols = ((await db.prepare(`PRAGMA table_info(bh${ns})`).all()).results || []).map((c) => c.name);
  for (const [c, t] of [['gio', 'TEXT'], ['tao', 'INTEGER'], ['anh', 'TEXT'], ['ai_tao', 'TEXT'], ['ai_sua', 'TEXT'], ['loai', 'TEXT'], ['tien', 'INTEGER'], ['von', 'INTEGER'], ['huy', 'TEXT'], ['goc', 'INTEGER']]) if (!cols.includes(c)) await db.prepare(`ALTER TABLE bh${ns} ADD COLUMN ${c} ${t}`).run();
  // 28/12: ảnh bấm ✕ chỉ ẩn (cột xoa = lúc xoá, ai_xoa = ai xoá); chủ tiệm lấy lại được
  const ca = ((await db.prepare(`PRAGMA table_info(bh_anh${ns})`).all()).results || []).map((c) => c.name);
  for (const [c, t] of [['xoa', 'INTEGER'], ['ai_xoa', 'TEXT']]) if (!ca.includes(c)) await db.prepare(`ALTER TABLE bh_anh${ns} ADD COLUMN ${c} ${t}`).run();
  bhReady[ns] = true;
}
const bhSo = (s) => { let d = String(s ?? '').replace(/\D/g, ''); if (/^84\d{9,10}$/.test(d)) d = '0' + d.slice(2); return d.slice(0, 11); };
const bhNg = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s ?? '')) ? String(s) : '');
// hết hạn = ngày giao + thời hạn ("7 ngày", "6 tháng", "1 năm"); thời hạn khác thì để trống
function bhHet(ngay, han) {
  const m = String(han || '').toLowerCase().match(/^(\d{1,3})\s*(ngày|ngay|tháng|thang|năm|nam)/);
  if (!ngay || !m) return '';
  const [y, mo, d] = ngay.split('-').map(Number), n = +m[1], u = m[2][0];
  if (/^ng/.test(m[2])) return new Date(Date.UTC(y, mo - 1, d + n)).toISOString().slice(0, 10);
  const th = mo - 1 + (u === 't' ? n : n * 12), cuoi = new Date(Date.UTC(y, th + 1, 0)).getUTCDate(); // 31/1 + 1 tháng = 28/2
  return new Date(Date.UTC(y, th, Math.min(d, cuoi))).toISOString().slice(0, 10);
}
function bhSach(p) {
  const T = (x, n) => String(x ?? '').trim().slice(0, n);
  const o = { loai: ['ban', 'pk'].includes(p.loai) ? p.loai : 'sua', sdt: bhSo(p.sdt), gio: /^\d{2}:\d{2}$/.test(String(p.gio ?? '')) ? p.gio : '', ten: T(p.ten, 60), may: T(p.may, 80), imei: T(p.imei, 40), sn: T(p.sn, 30).toUpperCase(), sua: T(p.sua, 400), ngay: bhNg(p.ngay), han: T(p.han, 30), het: bhNg(p.het), che: T(p.che, 800), ghi: T(p.ghi, 400) };
  if (!o.het) o.het = bhHet(o.ngay, o.han);
  return o;
}
// 31/12: bán máy, sửa máy bắt buộc có IMEI hoặc số sê-ri; bán linh kiện, phụ kiện (loai pk) thì không cần
const coMa = (im, sn) => /\d{15}/.test(String(im ?? '').replace(/[\s-]/g, '')) || /^[A-Z0-9]{6,20}$/i.test(String(sn ?? '').trim());
const THIEU_MA = 'Bán máy, sửa máy phải có IMEI hoặc số sê-ri (SN).';
// tien = khách trả, von = tiền linh kiện của phiếu (nghìn đồng, NULL = chưa ghi). von chỉ chủ tiệm xem và ghi; cả hai không ra trang khách tra bảo hành
const bhTien = (x) => (x === null || x === undefined || x === '' ? null : Number.isInteger(x) && x >= 0 && x <= 5e6 ? x : NaN);
const BH_COT = ['loai', 'sdt', 'gio', 'ten', 'may', 'imei', 'sn', 'sua', 'ngay', 'han', 'het', 'che', 'ghi'];
async function bhLam(b, db, ns, ai = { chu: true }) {
  const ai_ten = ai && ai.nv ? String(ai.nv.ten || ai.nv.u || 'Nhân viên').slice(0, 40) : 'Chủ tiệm';
  if (db.fake) return J({ ok: false, err: 'Bản xem thử chưa nối kho dữ liệu. Nhập phiếu ở trang quản trị thật apple49.id.vn/quan-tri.' }, 400);
  await bhInit(db, ns);
  const T = `bh${ns}`, ra = (r) => { if (r && !ai.chu) delete r.von; return r; };
  if (b.act === 'bh-ds') {
    const q = String(b.q || '').trim().slice(0, 40);
    let sql = `SELECT * FROM ${T} WHERE xoa IS ${b.xoa ? 'NOT ' : ''}NULL`, a = [];
    if (q) {
      const so = q.replace(/[\s.\-]/g, '');
      if (/^\d{3,}$/.test(so)) { sql += ' AND (sdt LIKE ? OR imei LIKE ? OR sn LIKE ?)'; a = Array(3).fill('%' + so + '%'); }
      else { const l = '%' + q.replace(/[%_]/g, '') + '%'; sql += ' AND (ten LIKE ? OR may LIKE ? OR sua LIKE ? OR sn LIKE ? OR imei LIKE ? OR ghi LIKE ?)'; a = [l, l, l, l.toUpperCase(), l, l]; }
    }
    sql += ' ORDER BY id DESC LIMIT 300';
    const [ds, n] = await db.batch([db.prepare(sql).bind(...a), db.prepare(`SELECT COUNT(*) AS n FROM ${T} WHERE xoa IS NULL`)]);
    return J({ ok: true, ds: (ds.results || []).map(ra), n: n.results?.[0]?.n || 0 });
  }
  if (b.act === 'bh-xuat') {
    // xuất Excel: mọi phiếu chưa xoá, lọc theo ngày sửa/bán (tu..den, YYYY-MM-DD); không kèm ảnh
    const d = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? String(x) : '');
    const tu = d(b.tu), den = d(b.den), a = [];
    let sql = `SELECT id,loai,ngay,gio,ten,sdt,imei,sn,may,sua,han,het,che,ghi,ai_tao,ai_sua,tao,ts,tien,von,huy,goc FROM ${T} WHERE xoa IS NULL`;
    if (tu) { sql += ' AND ngay >= ?'; a.push(tu); }
    if (den) { sql += ' AND ngay <= ?'; a.push(den); }
    sql += ' ORDER BY ngay ASC, id ASC LIMIT 50000';
    const r = await db.prepare(sql).bind(...a).all();
    return J({ ok: true, ds: (r.results || []).map(ra) });
  }
  if (b.act === 'bh-luu') {
    const id = Number.isInteger(b.p?.id) && b.p.id > 0 ? b.p.id : 0, p = bhSach({ ...b.p, ngay: bhNg(b.p?.ngay) || (id ? '' : vnNay()) }); // phiếu mới quên ngày thì lấy hôm nay, không để rơi khỏi Doanh thu
    if (!p.ngay) return J({ ok: false, err: 'Chọn ngày của phiếu.' }, 400);
    if (p.sdt && !/^0\d{9,10}$/.test(p.sdt)) return J({ ok: false, err: 'Số điện thoại chưa đúng: 10 số, bắt đầu bằng 0.' }, 400);
    if (p.loai === 'pk' && !p.sdt) return J({ ok: false, err: 'Nhập số điện thoại khách để sau này tra bảo hành.' }, 400);
    if (p.loai !== 'pk' && !coMa(p.imei, p.sn)) {
      // phiếu cũ nhập trước khi có luật này vẫn sửa được
      const cu = id && (await db.prepare(`SELECT loai,imei,sn FROM ${T} WHERE id=?`).bind(id).first());
      if (!cu || cu.loai === 'pk' || coMa(cu.imei, cu.sn)) return J({ ok: false, err: THIEU_MA }, 400);
    }
    if (!p.may && !p.sua) return J({ ok: false, err: 'Nhập tên máy hoặc sửa gì.' }, 400);
    // thiếu khoá (bản trang cũ còn mở, hay nhân viên không thấy von) thì giữ số đang có
    const tc = ['tien', ...(ai.chu ? ['von'] : [])].filter((k) => k in (b.p || {})), tv = tc.map((k) => bhTien(b.p[k]));
    if (tv.some(Number.isNaN)) return J({ ok: false, err: 'Ô tiền chưa đúng, ghi kiểu 350k hoặc 1tr2.' }, 400);
    const cot = [...BH_COT, ...tc], v = [...BH_COT.map((k) => p[k]), ...tv], now = Date.now();
    if (!id && Number.isInteger(b.p?.goc) && b.p.goc > 0) { cot.push('goc'); v.push(b.p.goc); } // phiếu bảo hành lại của phiếu goc
    const row = id
      ? await db.prepare(`UPDATE ${T} SET ${cot.map((k) => k + '=?').join(',')}, ts=?, ai_sua=? WHERE id=? RETURNING *`).bind(...v, now, ai_ten, id).first()
      : await db.prepare(`INSERT INTO ${T}(${cot.join(',')},ts,tao,ai_tao) VALUES(${cot.map(() => '?').join(',')},?,?,?) RETURNING *`).bind(...v, now, now, ai_ten).first();
    if (!row) return J({ ok: false, err: 'Không tìm thấy phiếu này nữa, tải lại danh sách.' }, 404);
    try { await khoTuBh(db, ns, row); } catch (e) { console.log('kho dong bo loi', String(e)); }
    return J({ ok: true, p: ra(row) });
  }
  if (b.act === 'bh-huy') {
    // máy đã trả lại tiệm: phiếu ngừng hiệu lực, khách không tra ra nữa; lai = dùng lại phiếu
    const row = await db.prepare(`UPDATE ${T} SET huy=?, ts=?, ai_sua=? WHERE id=? AND xoa IS NULL RETURNING *`).bind(b.lai ? null : vnNay(), Date.now(), ai_ten, Number.isInteger(b.id) ? b.id : 0).first();
    return row ? J({ ok: true, p: ra(row) }) : J({ ok: false, err: 'Không tìm thấy phiếu này nữa, tải lại danh sách.' }, 404);
  }
  if (b.act === 'bh-anh') {
    // ảnh chụp máy gắn vào phiếu: tối đa 12 ảnh, mỗi ảnh ≤ 1,5 MB; chỉ xem được khi đã đăng nhập quản trị
    const id = Number.isInteger(b.id) ? b.id : 0, A = `bh_anh${ns}`;
    const row = id && (await db.prepare(`SELECT anh FROM ${T} WHERE id=?`).bind(id).first());
    if (!row) return J({ ok: false, err: 'Không tìm thấy phiếu' }, 404);
    let ds = []; try { ds = JSON.parse(row.anh || '[]') || []; } catch {}
    const now = Date.now();
    if (b.xoa) {
      ds = ds.filter((k) => k !== b.k);
      await db.batch([db.prepare(`UPDATE ${A} SET xoa=?, ai_xoa=? WHERE k=? AND bh=?`).bind(now, ai_ten, String(b.k || ''), id), db.prepare(`UPDATE ${T} SET anh=? WHERE id=?`).bind(JSON.stringify(ds), id)]);
    } else {
      if (ds.length >= 12) return J({ ok: false, err: 'Mỗi phiếu tối đa 12 ảnh' }, 400);
      let bin;
      try { bin = Uint8Array.from(atob(String(b.b64 || '')), (c) => c.charCodeAt(0)); } catch { return J({ ok: false, err: 'Ảnh lỗi' }, 400); }
      if (!bin.length || bin.length > 1.5e6) return J({ ok: false, err: 'Ảnh quá lớn' }, 400);
      const mime = /^image\/(webp|png|jpeg)$/.test(b.mime) ? b.mime : 'image/jpeg', k = `${id}-${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      ds.push(k);
      await db.batch([db.prepare(`INSERT INTO ${A}(k,bh,mime,data,ts) VALUES(?,?,?,?,?)`).bind(k, id, mime, bin, now), db.prepare(`UPDATE ${T} SET anh=? WHERE id=?`).bind(JSON.stringify(ds), id)]);
    }
    return J({ ok: true, p: ra(await db.prepare(`SELECT * FROM ${T} WHERE id=?`).bind(id).first()) });
  }
  if (b.act === 'bh-anh-lai') {
    // chỉ chủ tiệm (nhân viên bị chặn ở nvCam): không có k = danh sách ảnh đã xoá của phiếu; có k = lấy ảnh đó lại
    const id = Number.isInteger(b.id) ? b.id : 0, A = `bh_anh${ns}`;
    const row = id && (await db.prepare(`SELECT anh FROM ${T} WHERE id=?`).bind(id).first());
    if (!row) return J({ ok: false, err: 'Không tìm thấy phiếu' }, 404);
    if (!b.k) {
      const r = await db.prepare(`SELECT k, xoa, ai_xoa FROM ${A} WHERE bh=? AND xoa IS NOT NULL ORDER BY xoa DESC LIMIT 60`).bind(id).all();
      return J({ ok: true, ds: r.results || [] });
    }
    let ds = []; try { ds = JSON.parse(row.anh || '[]') || []; } catch {}
    if (ds.length >= 12) return J({ ok: false, err: 'Phiếu đã đủ 12 ảnh, xoá bớt một ảnh rồi lấy lại' }, 400);
    const k = String(b.k), co = await db.prepare(`SELECT k FROM ${A} WHERE k=? AND bh=? AND xoa IS NOT NULL`).bind(k, id).first();
    if (!co) return J({ ok: false, err: 'Không còn ảnh này' }, 404);
    if (!ds.includes(k)) ds.push(k);
    await db.batch([db.prepare(`UPDATE ${A} SET xoa=NULL, ai_xoa=NULL WHERE k=? AND bh=?`).bind(k, id), db.prepare(`UPDATE ${T} SET anh=? WHERE id=?`).bind(JSON.stringify(ds), id)]);
    return J({ ok: true, p: ra(await db.prepare(`SELECT * FROM ${T} WHERE id=?`).bind(id).first()) });
  }
  if (b.act === 'bh-xoa') {
    const id = Number.isInteger(b.id) ? b.id : 0;
    if (!id) return J({ ok: false, err: 'Thiếu phiếu' }, 400);
    await db.prepare(`UPDATE ${T} SET xoa=? WHERE id=?`).bind(b.lai ? null : Date.now(), id).run();
    return J({ ok: true });
  }
  return J({ ok: false, err: 'Thiếu dữ liệu' }, 400);
}

// ----- Kho máy: chủ tiệm ghi từng máy (IMEI, giá nhập, linh kiện, giá bán, ảnh) ở /quan-tri, mục Kho máy -----
// Bảng kho riêng, KHÔNG nằm trong dữ liệu trang khách; chỉ chủ tiệm đọc được (nhân viên bị chặn ở nvCam). Tiền tính bằng nghìn đồng.
// Mỗi máy một dòng, chi tiết là JSON ở cột d. Xoá là xoá mềm. Bản xem thử chưa nối D1 thì dùng bộ nhớ đệm giả (khoFake), có thể mất.
const khoReady = {};
async function khoInit(db, ns) {
  if (khoReady[ns] || db.fake) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS kho${ns}(id INTEGER PRIMARY KEY, imei TEXT, tt TEXT, d TEXT, anh TEXT, tao INTEGER, ts INTEGER, xoa INTEGER)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS kho${ns}_imei ON kho${ns}(imei)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS kho_anh${ns}(k TEXT PRIMARY KEY, kho INTEGER, mime TEXT, data BLOB, ts INTEGER, xoa INTEGER)`),
    // thu chi khác ngoài mua bán máy và phiếu sửa: k = thu | chi | loi, von = tiền gốc của khoản thu (vd phụ kiện)
    db.prepare(`CREATE TABLE IF NOT EXISTS tc${ns}(id INTEGER PRIMARY KEY, ngay TEXT, k TEXT, t TEXT, p INTEGER, von INTEGER, ghi TEXT, tao INTEGER, ts INTEGER, xoa INTEGER, ma TEXT)`),
    // kho linh kiện: mỗi dòng một món (nhập theo lô hoặc rã từ máy xác), chi tiết và các lần xuất (bán, dùng sửa) là JSON ở cột d
    db.prepare(`CREATE TABLE IF NOT EXISTS lk${ns}(id INTEGER PRIMARY KEY, d TEXT, tao INTEGER, ts INTEGER, xoa INTEGER)`),
    // khách, thợ còn nợ (phiếu sửa, bán linh kiện, khoản khác). Máy bán chịu vẫn ghi nợ ở chính máy đó. tra = các lần trả [{ngay,p}]
    db.prepare(`CREATE TABLE IF NOT EXISTS no${ns}(id INTEGER PRIMARY KEY, k TEXT, ref TEXT, ten TEXT, sdt TEXT, p INTEGER, tra TEXT, ngay TEXT, ghi TEXT, tao INTEGER, ts INTEGER, xoa INTEGER)`),
  ]);
  // k = loi: dòng sổ cũ chỉ ghi tiền lời; ma = mã dòng trong sổ, để bấm nhập hai lần không bị trùng
  const ct = ((await db.prepare(`PRAGMA table_info(tc${ns})`).all()).results || []).map((c) => c.name);
  if (!ct.includes('ma')) await db.prepare(`ALTER TABLE tc${ns} ADD COLUMN ma TEXT`).run();
  khoReady[ns] = true;
}
const khoFake = async () => { const r = await ckGet('kho'); return r ? await r.json() : []; };
const khoFakeGhi = (l) => ckPut('kho', JSON.stringify(l));
const khoRa = (r) => { const J1 = (x, m) => { try { return JSON.parse(x) || m; } catch { return m; } }; return r && { ...J1(r.d, {}), id: r.id, im: r.imei || '', tt: r.tt, anh: J1(r.anh, []), tao: r.tao, ts: r.ts, xoa: r.xoa || 0 }; };
async function khoDoc(db, ns, id) {
  if (db.fake) return (await khoFake()).find((x) => x.id === id) || null;
  return db.prepare(`SELECT * FROM kho${ns} WHERE id=?`).bind(id).first();
}
// tiền đã góp của một lần bán, và các lần bán mà khách đã trả máy (giữ lại để sổ tháng cũ không đổi)
const khoGop = (b) => (Array.isArray(b?.gop) ? b.gop : []).slice(0, 60).map((x) => ({ ngay: bhNg(x?.ngay), p: Math.round(+x?.p) || 0 })).filter((x) => x.ngay && x.p > 0);
const khoLan = (b) => { const T = (x, n) => String(x ?? '').trim().slice(0, n), g = khoGop(b); return { p: Math.round(+b?.p) || 0, ngay: bhNg(b?.ngay), ten: T(b?.ten, 60), sdt: bhSo(b?.sdt), ghi: T(b?.ghi, 300), no: Math.max(0, Math.round(+b?.no) || 0), ...(g.length ? { gop: g } : {}) }; };
const khoTraDong = (p, { ngay, hoan, nham }) => {
  const z = { ...p, tt: 'con' }, b = khoLan(p.bn), da = Math.max(0, b.p - b.no); delete z.bn;
  if (nham) return z;
  const v = p.gn == null ? null : p.gn + (p.lk || []).reduce((s, x) => s + (+x.p || 0), 0), h = Math.round(+hoan), d = bhNg(ngay);
  z.ls = [...(p.ls || []), { ...b, v, tra: d >= b.ngay ? d : b.ngay > vnNay() ? b.ngay : vnNay(), hoan: Number.isFinite(h) && h >= 0 ? Math.min(h, da) : da }];
  return z;
};
// tên trên phiếu có đúng là máy này không: "iPhone 14 128GB" là iPhone 14, "iPhone 14 Pro" thì không
const khoHopTen = (may, n) => { const c = (x) => String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(), a = c(may), b = c(n); return !!b && a.startsWith(b) && !/^(\w|\+| ?(pro|max|plus|mini|air|ultra|fe|edge|lite|prime|\+))/.test(a.slice(b.length)); };
async function bhHuyMay(db, ns, m, tra) {
  await bhInit(db, ns);
  const im = khoIm(m.im), sdt = bhSo(m.sdt);
  const L = (await db.prepare(`SELECT id,may,imei,sdt,ngay FROM bh${ns} WHERE loai='ban' AND xoa IS NULL AND huy IS NULL AND ngay<=? AND ((?<>'' AND REPLACE(imei,' ','') LIKE ?) OR (?<>'' AND sdt=? AND ngay=?))`).bind(tra, im, `%${im}%`, sdt, sdt, bhNg(m.ngay)).all()).results || [];
  const X = L.filter((r) => (im && String(r.imei || '').replace(/\s/g, '').includes(im)) || (!(im && khoIm(String(r.imei || '').split('/')[0])) && khoHopTen(r.may, m.n)));
  if (X.length) await db.batch(X.map((r) => db.prepare(`UPDATE bh${ns} SET huy=?, ts=? WHERE id=?`).bind(tra, Date.now(), r.id)));
  return X.length;
}
function khoSach(p) {
  const T = (x, n) => String(x ?? '').trim().slice(0, n), G = (x) => (x === null || x === undefined || x === '' ? null : Number.isInteger(x) && x >= 0 && x <= 5e6 ? x : NaN);
  const im = String(p.im ?? '').replace(/\D/g, '');
  const d = {
    l: ['99', 'cu', 'moi', 'xac'].includes(p.l) ? p.l : '99', b: T(p.b, 20), n: T(p.n, 80), t: T(p.t, 20), mau: T(p.mau, 40), a: T(p.a, 60), ma: T(p.ma, 40),
    sn: T(p.sn, 30).toUpperCase(), pin: T(p.pin, 4).replace(/\D/g, ''), ngoai: T(p.ngoai, 80), ghi: T(p.ghi, 600),
    ngn: bhNg(p.ngn), nguon: T(p.nguon, 80), nsdt: bhSo(p.nsdt), gn: G(p.gn), gb: G(p.gb),
    lk: (Array.isArray(p.lk) ? p.lk : []).slice(0, 30).map((x) => ({ t: T(x?.t, 80), p: G(x?.p) ?? 0, ng: bhNg(x?.ng) })).filter((x) => x.t || x.p),
  };
  if (p.mm) d.mm = T(p.mm, 40);
  if (p.ra && bhNg(p.ra.ngay)) d.ra = { ngay: bhNg(p.ra.ngay) }; // máy xác đã rã ra linh kiện // mã tin đăng ở mục Bán máy: nối được cả máy không có IMEI
  const ls = (Array.isArray(p.ls) ? p.ls : []).slice(-20).filter((x) => x && bhNg(x.ngay) && bhNg(x.tra) && x.p > 0).map((x) => ({ ...khoLan(x), v: G(x.v) || (x.v === 0 ? 0 : null), tra: bhNg(x.tra), hoan: Math.max(0, Math.round(+x.hoan) || 0) }));
  if (ls.length) d.ls = ls;
  const tt = ['con', 'sua', 'ban', 'ra'].includes(p.tt) ? p.tt : 'con'; // 31/12: bỏ "chỉ thống kê", máy nào cũng là hàng
  let err = '';
  if (im && im.length !== 15) err = 'IMEI phải đủ 15 số.';
  if (!d.n && !im && !d.sn) err = err || 'Nhập tên máy, IMEI hoặc số sê-ri.';
  if (Number.isNaN(d.gn) || Number.isNaN(d.gb) || d.lk.some((x) => Number.isNaN(x.p))) err = err || 'Có ô tiền chưa đúng.';
  if (tt === 'ban') {
    const b = p.bn || {};
    d.bn = { p: G(b.p), ngay: bhNg(b.ngay), ten: T(b.ten, 60), sdt: bhSo(b.sdt), ghi: T(b.ghi, 300), no: G(b.no) || 0 };
    if (!(d.bn.p > 0)) err = err || 'Nhập giá bán thật.';
    if (!d.bn.ngay) err = err || 'Chọn ngày bán.';
    const g = khoGop(b), gt = g.reduce((s, x) => s + x.p, 0); if (g.length) d.bn.gop = g;
    if (d.bn.no + gt > d.bn.p) err = err || (gt ? 'Tiền khách đã góp cộng tiền còn nợ đang nhiều hơn giá bán.' : 'Khách nợ không thể nhiều hơn giá bán.');
  }
  return { im, tt, d, err };
}
const noRa = (r) => { let tra = []; try { tra = JSON.parse(r.tra || '[]') || []; } catch {} return { id: r.id, k: r.k, ref: r.ref || '', ten: r.ten || '', sdt: r.sdt || '', p: r.p || 0, tra, ngay: r.ngay, ghi: r.ghi || '', ts: r.ts }; };
// ----- Kho linh kiện: tiền nghìn đồng. tv = tổng vốn của cả món (lô chia ra, hoặc phần vốn máy xác đã rã) -----
const lkRa = (r) => { let d = {}; try { d = JSON.parse(r.d) || {}; } catch {} return { ...d, x: Array.isArray(d.x) ? d.x : [], id: r.id, tao: r.tao, ts: r.ts }; };
const lkCon = (x) => { const da = x.x.reduce((s, y) => s + y.sl, 0), sl = x.sl - da; return { sl, v: x.tv == null ? null : x.tv - x.x.reduce((s, y) => s + Math.round((x.tv * y.sl) / x.sl), 0) }; };
function lkSach(p) {
  const T = (x, n) => String(x ?? '').trim().slice(0, n), G = (x) => (x === null || x === undefined || x === '' ? null : Number.isInteger(x) && x >= 0 && x <= 5e6 ? x : NaN);
  const d = { t: T(p?.t, 80), sl: Number.isInteger(p?.sl) && p.sl > 0 && p.sl <= 9999 ? p.sl : 0, tv: G(p?.tv), ngay: bhNg(p?.ngay), ng: ['lo', 'ra', 'tay'].includes(p?.ng) ? p.ng : 'lo', lo: T(p?.lo, 24), nguon: T(p?.nguon, 80), ghi: T(p?.ghi, 300) };
  if (Number.isInteger(p?.ra) && p.ra > 0) d.ra = p.ra;
  let i = 0;
  d.x = (Array.isArray(p?.x) ? p.x : []).slice(0, 500).map((y) => ({ i: Number.isInteger(y?.i) && y.i > 0 ? y.i : ++i + 1e6, k: y?.k === 'sua' ? 'sua' : 'ban', sl: Number.isInteger(y?.sl) && y.sl > 0 ? y.sl : 0, p: y?.k === 'sua' ? 0 : G(y?.p), ngay: bhNg(y?.ngay), bh: Number.isInteger(y?.bh) && y.bh > 0 ? y.bh : null, ghi: T(y?.ghi, 200) }));
  let err = '';
  if (!d.t) err = 'Ghi tên món.';
  else if (!d.sl) err = 'Số lượng phải từ 1 tới 9999.';
  else if (Number.isNaN(d.tv)) err = 'Tiền vốn chưa đúng.';
  else if (!d.ngay) err = 'Chọn ngày nhập.';
  else if (d.x.some((y) => !y.sl || !y.ngay || Number.isNaN(y.p) || (y.k === 'ban' && !(y.p >= 0)))) err = 'Có lần bán hoặc dùng sửa chưa đủ số lượng, ngày, giá.';
  else if (d.x.reduce((s, y) => s + y.sl, 0) > d.sl) err = 'Xuất nhiều hơn số đang có.';
  return { d, err };
}
async function khoLam(b, db, ns) {
  await khoInit(db, ns);
  const T = `kho${ns}`, now = Date.now(), E = (err, st = 400, x) => J({ ok: false, err, ...x }, st);
  if (b.act === 'kho-ds') {
    const doc = async () => (db.fake ? await khoFake() : (await db.prepare(`SELECT * FROM ${T} ORDER BY id DESC LIMIT 5000`).all()).results || []);
    let ds = await doc(), web = { moi: 0, ban: 0 };
    // máy đăng web (99%, thanh lý) phải có trong kho: tin chưa có thì nhập vào chờ ghi giá nhập, tin đã bán thì máy trong kho thành đã bán
    if (!db.fake) {
      try { web = await khoBuWeb(db, ns, ds); if (web.moi || web.ban) ds = await doc(); } catch (e) { console.log('kho bu web loi', String(e)); }
      try { const g = await khoGopTk(db, ns, ds); if (g.may || g.lk || g.trung) { web = { ...web, tk: g }; ds = await doc(); } } catch (e) { console.log('kho gop tk loi', String(e)); }
    }
    let gg = jDoc(await cfgGet(db, ns, 'kho_gg'), {});
    const c = ns || db.fake ? {} : await slDoc(db);
    // phiếu bảo hành có IMEI hoặc sê-ri: trang Kho máy nối vào đúng máy
    let bh = [], tc = [], lk = [], no = [], dc = {}, cd = [];
    if (!db.fake) {
      await bhInit(db, ns);
      const r = await db.batch([db.prepare(`SELECT id,loai,imei,sn,may,sua,ngay,het,ten,sdt,tien,von,huy,goc FROM bh${ns} WHERE xoa IS NULL ORDER BY id DESC LIMIT 20000`), db.prepare(`SELECT id,ngay,k,t,p,von,ghi,ma FROM tc${ns} WHERE xoa IS NULL ORDER BY ngay DESC, id DESC LIMIT 20000`), db.prepare(`SELECT * FROM lk${ns} WHERE xoa IS NULL ORDER BY id DESC LIMIT 5000`), db.prepare(`SELECT * FROM no${ns} WHERE xoa IS NULL ORDER BY id DESC LIMIT 5000`)]);
      bh = r[0].results || []; tc = r[1].results || []; lk = (r[2].results || []).map(lkRa); no = (r[3].results || []).map(noRa);
      dc = jDoc(await cfgGet(db, ns, 'kho_dc'), {});
      try { cd = JSON.parse((await cfgGet(db, ns, 'kho_cd')) || '[]'); if (!Array.isArray(cd)) cd = []; } catch { cd = []; }
    }
    // máy do nhân viên tự đăng bán (nhật ký nhân viên: tin chưa có trước đó): {mã tin: tên nhân viên}. Trang không tính máy này vào tồn kho khi chủ tiệm chưa ghi giá nhập
    const nv = {};
    if (!db.fake) try {
      await nvLsInit(db, ns);
      for (const r of (await db.prepare(`SELECT json_extract(e.value,'$[0]') AS id, n.ten AS ten FROM nv_ls${ns} n, json_each(n.sau,'$.may') e WHERE n.act='mm' AND n.thu IS NULL AND json_extract(e.value,'$[1]') IS NULL`).all()).results || []) if (r.id != null) nv[r.id] = r.ten || 'Nhân viên';
    } catch (e) { console.log('kho nv loi', String(e)); }
    return J({ ok: true, bh, tc, lk, no, dc, cd, web, nv, ds: ds.map(khoRa), gg: { noi: !!c.grt, fid: gg.fid || '', ts: gg.ts || 0, luc: gg.luc || 0, tat: !!gg.tat, err: gg.err || '' } });
  }
  if (b.act === 'kho-bh-tien' || b.act === 'kho-tc') {
    if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Ghi ở trang quản trị thật.');
    const id = Number.isInteger(b.id) && b.id > 0 ? b.id : 0, von = bhTien(b.von);
    if (b.act === 'kho-bh-tien') {
      const tien = bhTien(b.tien);
      if (Number.isNaN(tien) || Number.isNaN(von)) return E('Có ô tiền chưa đúng.');
      await bhInit(db, ns);
      const r = await db.prepare(`UPDATE bh${ns} SET tien=?, von=?, ts=? WHERE id=? AND xoa IS NULL RETURNING id,loai,imei,sn,may,sua,ngay,het,ten,sdt,tien,von,huy,goc`).bind(tien, von, now, id).first();
      return r ? J({ ok: true, p: r }) : E('Không tìm thấy phiếu này nữa, tải lại trang.', 404);
    }
    if (b.xoa) { await db.prepare(`UPDATE tc${ns} SET xoa=?, ts=? WHERE id=?`).bind(now, now, id).run(); return J({ ok: true }); }
    const S1 = (x, n) => String(x ?? '').trim().slice(0, n), k = ['thu', 'loi'].includes(b.k) ? b.k : 'chi', p = bhTien(b.p), ngay = bhNg(b.ngay), v = [ngay, k, S1(b.t, 60) || 'Khác', p, k === 'thu' ? von : null, S1(b.ghi, 300)];
    if (!(p > 0) || Number.isNaN(von)) return E('Nhập số tiền, ghi kiểu 350k hoặc 1tr2.');
    if (!ngay) return E('Chọn ngày.');
    const C = 'id,ngay,k,t,p,von,ghi,ma';
    const r = id ? await db.prepare(`UPDATE tc${ns} SET ngay=?,k=?,t=?,p=?,von=?,ghi=?,ts=? WHERE id=? AND xoa IS NULL RETURNING ${C}`).bind(...v, now, id).first()
      : await db.prepare(`INSERT INTO tc${ns}(ngay,k,t,p,von,ghi,ts,tao) VALUES(?,?,?,?,?,?,?,?) RETURNING ${C}`).bind(...v, now, now).first();
    return r ? J({ ok: true, p: r }) : E('Không tìm thấy khoản này nữa, tải lại trang.', 404);
  }
  if (b.act === 'kho-lk-luu' || b.act === 'kho-lk-xoa' || b.act === 'kho-lk-ra-huy' || b.act === 'kho-lk-dong') {
    if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Ghi ở trang quản trị thật.');
    const L = `lk${ns}`, I = (x) => (Number.isInteger(x) && x > 0 ? x : 0);
    if (b.act === 'kho-lk-dong') {
      // cho màn Hôm nay: linh kiện và máy nằm kho quá 30 ngày, vốn đang kẹt
      const moc = new Date(Date.parse(vnNay()) - 30 * 864e5).toISOString().slice(0, 10);
      const r = await db.batch([db.prepare(`SELECT d FROM ${L} WHERE xoa IS NULL`), db.prepare(`SELECT d FROM ${T} WHERE xoa IS NULL AND tt='con'`)]);
      let n = 0, v = 0, nm = 0, vm = 0;
      for (const x of (r[0].results || []).map(lkRa)) { const c = lkCon(x); if (c.sl > 0 && x.ngay && x.ngay < moc) { n++; v += c.v || 0; } }
      for (const x of r[1].results || []) { let d = {}; try { d = JSON.parse(x.d) || {}; } catch {} if (d.ngn && d.ngn < moc) { nm++; vm += (d.gn || 0) + (Array.isArray(d.lk) ? d.lk.reduce((s, y) => s + (+y.p || 0), 0) : 0); } }
      return J({ ok: true, n, v, nm, vm });
    }
    if (b.act === 'kho-lk-xoa') {
      const id = I(b.id), cu = id && (await db.prepare(`SELECT * FROM ${L} WHERE id=? AND xoa IS NULL`).bind(id).first());
      if (!cu) return E('Không tìm thấy món này nữa, tải lại trang.', 404);
      await db.prepare(`UPDATE ${L} SET xoa=?, ts=? WHERE id=?`).bind(now, Math.max(now, cu.ts + 1), id).run();
      return J({ ok: true });
    }
    if (b.act === 'kho-lk-ra-huy') {
      // ráp lại máy đã rã: các món chưa bán, chưa dùng thì bỏ, máy về kho
      const id = I(b.id), cu = id && (await khoDoc(db, ns, id));
      if (!cu || cu.xoa || cu.tt !== 'ra') return E('Máy này không còn ở trạng thái đã rã, tải lại trang.', 409);
      const M = ((await db.prepare(`SELECT * FROM ${L} WHERE xoa IS NULL AND d LIKE ?`).bind(`%"ra":${id}%`).all()).results || []).map(lkRa).filter((x) => x.ra === id);
      if (M.some((x) => x.x.length)) return E('Có món của máy này đã bán hoặc đã dùng sửa, không ráp lại được. Xoá từng món còn lại nếu cần.');
      const p = khoRa(cu); delete p.ra;
      const m = khoSach({ ...p, tt: 'con' }), ts = Math.max(now, cu.ts + 1);
      await db.batch([db.prepare(`UPDATE ${T} SET tt='con', d=?, ts=? WHERE id=?`).bind(JSON.stringify(m.d), ts, id), ...M.map((x) => db.prepare(`UPDATE ${L} SET xoa=?, ts=? WHERE id=?`).bind(now, now, x.id))]);
      return J({ ok: true, p: khoRa(await khoDoc(db, ns, id)), bo: M.map((x) => x.id) });
    }
    // lưu một hoặc nhiều món; ra = {id, ts}: máy xác vừa rã ra các món này
    const R = (Array.isArray(b.r) ? b.r : []).slice(0, 40);
    if (!R.length) return E('Chưa có món nào.');
    const S = R.map(lkSach), bad = S.find((x) => x.err);
    if (bad) return E(bad.err);
    let ra = null, raQ = null;
    if (b.ra) {
      const id = I(b.ra.id), cu = id && (await khoDoc(db, ns, id));
      if (!cu || cu.xoa) return E('Không tìm thấy máy này nữa, tải lại danh sách.', 404);
      if (+b.ra.ts !== cu.ts || cu.tt === 'ban' || cu.tt === 'ra') return E('Máy này vừa được sửa ở nơi khác. Tải lại danh sách rồi làm lại.', 409);
      const p = khoRa(cu), m = khoSach({ ...p, tt: 'ra', ra: { ngay: vnNay() } });
      ra = { id, ts: Math.max(now, cu.ts + 1) };
      raQ = db.prepare(`UPDATE ${T} SET tt='ra', d=?, ts=? WHERE id=? AND ts=?`).bind(JSON.stringify(m.d), ra.ts, id, cu.ts);
      for (const x of S) { x.d.ra = id; x.d.ng = 'ra'; }
    }
    const Q = [], cuT = [];
    for (let i = 0; i < S.length; i++) {
      const id = I(R[i].id), d = JSON.stringify(S[i].d);
      if (id) {
        const cu = await db.prepare(`SELECT ts,xoa FROM ${L} WHERE id=?`).bind(id).first();
        if (!cu || cu.xoa) return E('Không tìm thấy món này nữa, tải lại trang.', 404);
        if (+R[i].ts !== cu.ts) return E('Món này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
        Q.push(db.prepare(`UPDATE ${L} SET d=?, ts=? WHERE id=? AND ts=? RETURNING *`).bind(d, Math.max(now, cu.ts + 1), id, cu.ts));
      } else Q.push(db.prepare(`INSERT INTO ${L}(d,tao,ts) VALUES(?,?,?) RETURNING *`).bind(d, now, now));
    }
    const out = await db.batch(raQ ? [raQ, ...Q] : Q), rows = out.slice(raQ ? 1 : 0).map((x) => x.results?.[0]);
    if (rows.some((x) => !x)) return E('Món này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
    return J({ ok: true, ds: rows.map(lkRa), p: ra ? khoRa(await khoDoc(db, ns, ra.id)) : null });
  }
  if (b.act === 'kho-so') {
    // nhập sổ lợi nhuận cũ một lần: r = [[ngày, việc, lời, ghi chú]]; xoa = gỡ cả sổ. Dòng còn đang có thì bỏ qua, dòng đã gỡ thì hiện lại
    if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Nhập ở trang quản trị thật.');
    const so = String(b.ma || '');
    if (!/^[a-z0-9]{2,12}$/.test(so)) return E('Sổ không đúng mẫu.');
    if (b.xoa) { await db.prepare(`UPDATE tc${ns} SET xoa=?, ts=? WHERE ma LIKE ? AND xoa IS NULL`).bind(now, now, so + '-%').run(); return J({ ok: true }); }
    const R = Array.isArray(b.r) ? b.r.slice(0, 1000).map((x) => [bhNg(x?.[0]), String(x?.[1] ?? '').trim().slice(0, 60) || 'Khác', x?.[2], String(x?.[3] ?? '').trim().slice(0, 300), so + '-' + (+x?.[4] || 0)]) : [];
    if (!R.length || R.some((x) => !x[0] || !Number.isInteger(x[2]) || x[2] <= 0 || x[2] > 5e6)) return E('Sổ có dòng sai ngày hoặc sai tiền.');
    const cu = new Map(((await db.prepare(`SELECT id,ma,xoa FROM tc${ns} WHERE ma LIKE ?`).bind(so + '-%').all()).results || []).map((x) => [x.ma, x])), L = [];
    for (const [ngay, t, p, ghi, ma] of R) {
      const c = cu.get(ma);
      if (c && !c.xoa) continue;
      cu.set(ma, { ma });
      L.push(c ? db.prepare(`UPDATE tc${ns} SET ngay=?,k='loi',t=?,p=?,von=NULL,ghi=?,ts=?,xoa=NULL WHERE id=?`).bind(ngay, t, p, ghi, now, c.id)
        : db.prepare(`INSERT INTO tc${ns}(ngay,k,t,p,ghi,ma,ts,tao) VALUES(?,'loi',?,?,?,?,?,?)`).bind(ngay, t, p, ghi, ma, now, now));
    }
    if (L.length) await db.batch(L);
    return J({ ok: true, n: L.length });
  }
  if (b.act === 'kho-no-luu') {
    // ghi hoặc sửa một khoản nợ. k + ref (vd bh:12, lk:5:1700000000) là duy nhất: ghi lại thì sửa dòng cũ. p = 0 và chưa trả lần nào thì xoá
    if (db.fake) return E('Bản xem thử chưa nối dữ liệu.');
    const x = b.x || {}, T2 = (v, n) => String(v ?? '').trim().slice(0, n), k = ['bh', 'lk', 'khac'].includes(x.k) ? x.k : 'khac', ref = T2(x.ref, 60), p = Number.isInteger(x.p) && x.p >= 0 && x.p <= 5e6 ? x.p : NaN, ngay = bhNg(x.ngay);
    const tra = (Array.isArray(x.tra) ? x.tra : []).slice(0, 100).filter((t) => t && bhNg(t.ngay) && Number.isInteger(t.p) && t.p > 0).map((t) => ({ ngay: bhNg(t.ngay), p: t.p }));
    if (Number.isNaN(p) || !ngay) return E('Số tiền nợ hoặc ngày chưa đúng.');
    if (tra.reduce((s2, t) => s2 + t.p, 0) > p) return E('Trả nhiều hơn số nợ.');
    const cu = x.id ? await db.prepare(`SELECT * FROM no${ns} WHERE id=? AND xoa IS NULL`).bind(x.id).first() : ref ? await db.prepare(`SELECT * FROM no${ns} WHERE k=? AND ref=? AND xoa IS NULL`).bind(k, ref).first() : null;
    if (cu && x.ts && +x.ts !== cu.ts) return E('Khoản nợ này vừa được sửa ở nơi khác. Tải lại rồi làm lại.', 409);
    if (!p && !tra.length) { if (cu) await db.prepare(`UPDATE no${ns} SET xoa=?, ts=? WHERE id=?`).bind(now, now, cu.id).run(); return J({ ok: true, x: null, bo: cu?.id || 0 }); }
    const v = [k, ref, T2(x.ten, 60), bhSo(x.sdt), p, JSON.stringify(tra), ngay, T2(x.ghi, 200)];
    const row = cu ? await db.prepare(`UPDATE no${ns} SET k=?, ref=?, ten=?, sdt=?, p=?, tra=?, ngay=?, ghi=?, ts=? WHERE id=? RETURNING *`).bind(...v, Math.max(now, cu.ts + 1), cu.id).first()
      : await db.prepare(`INSERT INTO no${ns}(k,ref,ten,sdt,p,tra,ngay,ghi,tao,ts) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING *`).bind(...v, now, now).first();
    return J({ ok: true, x: noRa(row) });
  }
  // chi phí cố định (anh Hiếu 2/1/2027: tiền mạng, quảng cáo, tiền thuê, tiền ăn): cả danh sách lưu một chỗ, trang tự tính dần theo ngày vào lợi nhuận
  if (b.act === 'kho-cd') {
    if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Ghi ở trang quản trị thật.');
    if (!Array.isArray(b.ds) || b.ds.length > 40) return E('Danh sách chi phí cố định không đúng.');
    const ds = [];
    for (const x of b.ds) {
      const t = String(x?.t ?? '').trim().slice(0, 40), p = Number(x?.p), tu = bhNg(x?.tu), den = x?.den ? bhNg(x.den) : '';
      if (!t) return E('Ghi tên khoản chi.');
      if (!(p > 0 && p < 1e7)) return E('Nhập số tiền cho ' + t + ', ghi kiểu 350k hoặc 1tr2.');
      if (!tu) return E('Chọn ngày bắt đầu tính cho ' + t + '.');
      if ((x?.den && !den) || (den && den < tu)) return E('Ngày ngừng của ' + t + ' phải sau ngày bắt đầu.');
      ds.push({ id: String(x?.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 16) || Math.random().toString(36).slice(2, 10), t, p: Math.round(p * 10) / 10, chu: x?.chu === 'ngay' ? 'ngay' : 'thang', tu, den: den || '' });
    }
    await cfgSet(db, ns, 'kho_cd', JSON.stringify(ds)).run();
    return J({ ok: true, ds });
  }
  if (b.act === 'kho-dc') {
    // đối chiếu tài khoản: goc = mốc số dư (ngày, số), ls = các lần đối chiếu {ngay, so, phai, luc}. Số tiền nghìn đồng
    let dc = jDoc(await cfgGet(db, ns, 'kho_dc'), {});
    const so = (v) => (Number.isInteger(v) && Math.abs(v) <= 1e9 ? v : NaN);
    if (b.goc) { const g = { ngay: bhNg(b.goc.ngay), so: so(b.goc.so) }; if (!g.ngay || Number.isNaN(g.so)) return E('Số dư chưa đúng.'); dc.goc = g; }
    if (b.lan) { const l = { ngay: bhNg(b.lan.ngay), so: so(b.lan.so), phai: so(b.lan.phai), luc: now }; if (!l.ngay || Number.isNaN(l.so) || Number.isNaN(l.phai)) return E('Số dư chưa đúng.'); dc.ls = [...(Array.isArray(dc.ls) ? dc.ls : []), l].slice(-200); }
    if (b.goc || b.lan) await cfgSet(db, ns, 'kho_dc', JSON.stringify(dc)).run();
    return J({ ok: true, dc });
  }
  if (b.act === 'kho-gg-xem') {
    // moi = lần đổi gần nhất của kho, bán máy, bảo hành (kể cả nhân viên làm): mới hơn lần ghi Sheet trước thì trình duyệt ghi lại
    if (ns || db.fake) return J({ ok: true, noi: false, moi: 0 });
    let gg = jDoc(await cfgGet(db, ns, 'kho_gg'), {});
    const c = await slDoc(db);
    if (!c.grt) return J({ ok: true, noi: false, moi: 0 });
    await bhInit(db, ns);
    const r = await db.batch([db.prepare(`SELECT MAX(ts) AS m FROM ${T}`), db.prepare(`SELECT MAX(ts) AS m, MAX(xoa) AS x FROM bh${ns}`), db.prepare(`SELECT MAX(ts) AS m FROM tc${ns}`), db.prepare(`SELECT MAX(ts) AS m FROM gia_ls${ns} WHERE k='muamay'`), db.prepare(`SELECT MAX(ts) AS m FROM lk${ns}`), db.prepare(`SELECT MAX(ts) AS m FROM no${ns}`)]);
    return J({ ok: true, noi: true, tat: !!gg.tat, ts: gg.ts || 0, moi: Math.max(0, ...r.flatMap((x) => Object.values(x.results?.[0] || {}).map(Number))) });
  }
  if (b.act === 'kho-luu') {
    const p = b.p && typeof b.p === 'object' ? b.p : {}, id = Number.isInteger(p.id) && p.id > 0 ? p.id : 0, m = khoSach(p);
    if (m.err) return E(m.err);
    const L = db.fake ? await khoFake() : null, cu = id ? (db.fake ? L.find((x) => x.id === id) : await khoDoc(db, ns, id)) : null;
    if (id && (!cu || cu.xoa)) return E('Không tìm thấy máy này nữa, tải lại danh sách.', 404);
    // máy khác vừa lưu sau khi trang này tải: không ghi đè, tránh bán một máy hai lần
    if (id && +p.ts !== cu.ts) return E('Máy này vừa được sửa ở nơi khác. Tải lại danh sách rồi làm lại.', 409);
    // cu = máy web đã bán từ trước, tính bù vào sổ
    if (m.tt === 'ban' && !b.cu && !coMa(m.im, m.d.sn) && !(cu && cu.tt === m.tt && !coMa(cu.imei, khoRa(cu).sn))) return E(THIEU_MA);
    if (m.im && m.tt !== 'ban') {
      const tr = db.fake ? L.find((x) => x.imei === m.im && x.id !== id && !x.xoa && x.tt !== 'ban' && x.tt !== 'ra') : await db.prepare(`SELECT id FROM ${T} WHERE imei=? AND id<>? AND xoa IS NULL AND tt NOT IN ('ban','ra') LIMIT 1`).bind(m.im, id).first();
      if (tr) return E('IMEI này đang có trong kho rồi.', 409, { trung: tr.id });
    }
    // máy không có IMEI thì so số sê-ri; máy cũ đã lưu sẵn số này thì cho sửa tiếp
    const snM = /^[A-Z0-9]{8,14}$/.test(String(m.d.sn || '')) ? m.d.sn : '';
    if (snM && m.tt !== 'ban' && !(cu && khoRa(cu).sn === snM)) {
      const tr = db.fake ? L.find((x) => x.id !== id && !x.xoa && x.tt !== 'ban' && x.tt !== 'ra' && khoRa(x).sn === snM) : await db.prepare(`SELECT id FROM ${T} WHERE d LIKE ? AND id<>? AND xoa IS NULL AND tt NOT IN ('ban','ra') LIMIT 1`).bind(`%"sn":"${snM}"%`, id).first();
      if (tr) return E('Số sê-ri này đang có trong kho rồi.', 409, { trung: tr.id });
    }
    const d = JSON.stringify(m.d), ts = id ? Math.max(now, cu.ts + 1) : now;
    let row;
    if (db.fake) {
      row = id ? Object.assign(cu, { imei: m.im, tt: m.tt, d, ts }) : { id: L.reduce((a, x) => Math.max(a, x.id), 0) + 1, imei: m.im, tt: m.tt, d, anh: '[]', tao: now, ts, xoa: null };
      if (!id) L.unshift(row);
      await khoFakeGhi(L);
    } else row = id
      ? await db.prepare(`UPDATE ${T} SET imei=?, tt=?, d=?, ts=? WHERE id=? AND ts=? RETURNING *`).bind(m.im, m.tt, d, ts, id, cu.ts).first()
      : await db.prepare(`INSERT INTO ${T}(imei,tt,d,anh,tao,ts) VALUES(?,?,?,'[]',?,?) RETURNING *`).bind(m.im, m.tt, d, now, ts).first();
    if (!row) return E('Máy này vừa được sửa ở nơi khác. Tải lại danh sách rồi làm lại.', 409);
    return J({ ok: true, p: khoRa(row) });
  }
  const id = Number.isInteger(b.id) ? b.id : 0;
  if (b.act === 'kho-tra') {
    // khách trả máy: máy về kho, lần bán cũ vẫn nằm trong sổ của ngày bán, tiền trả lại ghi vào ngày trả. nham = ghi bán nhầm, xoá hẳn lần bán
    if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Ghi ở trang quản trị thật.');
    const cu = id && (await khoDoc(db, ns, id)), p = cu && khoRa(cu);
    if (!cu || cu.xoa) return E('Không tìm thấy máy này nữa, tải lại danh sách.', 404);
    if (+b.ts !== cu.ts || p.tt !== 'ban') return E('Máy này vừa được sửa ở nơi khác. Tải lại danh sách rồi làm lại.', 409);
    if (!b.nham && (!Number.isInteger(b.hoan) || b.hoan < 0 || b.hoan > p.bn.p - p.bn.no)) return E('Tiền trả lại không thể nhiều hơn số khách đã đưa.');
    if (!b.nham && (!bhNg(b.ngay) || b.ngay < p.bn.ngay || b.ngay > vnNay())) return E('Ngày trả phải từ ngày bán tới hôm nay.');
    if (cu.imei && (await db.prepare(`SELECT id FROM ${T} WHERE imei=? AND id<>? AND xoa IS NULL AND tt NOT IN ('ban','ra') LIMIT 1`).bind(cu.imei, id).first())) return E('Trong kho đang có máy khác cùng IMEI này.', 409);
    const c = khoGhiDong(db, ns, cu, khoTraDong(p, b));
    if (!c || !(await c.run()).meta?.changes) return E('Máy này vừa được sửa ở nơi khác. Tải lại danh sách rồi làm lại.', 409);
    const huy = b.huy ? await bhHuyMay(db, ns, { im: p.im, sdt: p.bn.sdt, n: p.n, ngay: p.bn.ngay }, b.nham ? vnNay() : b.ngay) : 0;
    return J({ ok: true, huy, p: khoRa(await khoDoc(db, ns, id)) });
  }
  if (b.act === 'kho-xoa') {
    const cu = id && (await khoDoc(db, ns, id));
    if (!cu) return E('Không tìm thấy máy', 404);
    if (b.lai && cu.imei && cu.tt !== 'ban' && cu.tt !== 'ra') {
      const tr = db.fake ? (await khoFake()).find((x) => x.imei === cu.imei && x.id !== id && !x.xoa && x.tt !== 'ban' && x.tt !== 'ra') : await db.prepare(`SELECT id FROM ${T} WHERE imei=? AND id<>? AND xoa IS NULL AND tt NOT IN ('ban','ra') LIMIT 1`).bind(cu.imei, id).first();
      if (tr) return E('Trong kho đang có máy khác cùng IMEI này.', 409);
    }
    const xoa = b.lai ? null : now, ts = Math.max(now, cu.ts + 1);
    if (db.fake) { const L = await khoFake(); Object.assign(L.find((x) => x.id === id), { xoa, ts }); await khoFakeGhi(L); } else await db.prepare(`UPDATE ${T} SET xoa=?, ts=?, tt=CASE WHEN tt='tk' THEN 'con' ELSE tt END WHERE id=?`).bind(xoa, ts, id).run();
    return J({ ok: true, p: khoRa(await khoDoc(db, ns, id)) });
  }
  if (b.act === 'kho-anh') {
    // ảnh máy và ảnh chụp IMEI: tối đa 12 ảnh mỗi máy, chỉ xem được khi đăng nhập chủ tiệm (GET ?kha=)
    const cu = id && (await khoDoc(db, ns, id));
    if (!cu) return E('Không tìm thấy máy', 404);
    let ds = []; try { ds = JSON.parse(cu.anh || '[]') || []; } catch {}
    let them = null;
    if (b.xoa) ds = ds.filter((x) => x.k !== b.k);
    else {
      if (ds.length >= 12) return E('Mỗi máy tối đa 12 ảnh');
      let bin; try { bin = Uint8Array.from(atob(String(b.b64 || '')), (c) => c.charCodeAt(0)); } catch { return E('Ảnh lỗi'); }
      if (!bin.length || bin.length > 1.5e6) return E('Ảnh quá lớn');
      const a = crypto.getRandomValues(new Uint8Array(6));
      them = { k: `${id}-${now.toString(36)}${[...a].map((x) => x.toString(36)).join('')}`, bin, mime: /^image\/(webp|png|jpeg)$/.test(b.mime) ? b.mime : 'image/jpeg' };
      ds.push({ k: them.k, l: b.l === 'imei' ? 'imei' : 'may' });
    }
    const anh = JSON.stringify(ds);
    if (db.fake) {
      if (them) await ckPut('kho:' + them.k, them.bin, them.mime);
      const L = await khoFake(); L.find((x) => x.id === id).anh = anh; await khoFakeGhi(L);
    } else await db.batch([
      them ? db.prepare(`INSERT INTO kho_anh${ns}(k,kho,mime,data,ts) VALUES(?,?,?,?,?)`).bind(them.k, id, them.mime, them.bin, now) : db.prepare(`UPDATE kho_anh${ns} SET xoa=? WHERE k=? AND kho=?`).bind(now, String(b.k || ''), id),
      db.prepare(`UPDATE ${T} SET anh=? WHERE id=?`).bind(anh, id),
    ]);
    return J({ ok: true, anh: ds });
  }
  if (b.act === 'kho-gg') {
    // ghi cả kho sang một Google Sheet (tệp Excel do trình duyệt gói, Drive tự đổi thành Sheet). Dùng chung quyền Google của mục Sao lưu Drive. Một chiều: web ghi đè Sheet.
    if (ns || db.fake) return E('Google Sheet chỉ nối được ở trang quản trị thật apple49.id.vn/quan-tri');
    let gg = jDoc(await cfgGet(db, ns, 'kho_gg'), {});
    if ('tat' in b) { gg.tat = !!b.tat; await cfgSet(db, ns, 'kho_gg', JSON.stringify(gg)).run(); return J({ ok: true }); }
    const c = await slDoc(db);
    if (!c.grt) return E('Chưa nối Google Drive');
    let bin; try { bin = Uint8Array.from(atob(String(b.b64 || '')), (x) => x.charCodeAt(0)); } catch { return E('Dữ liệu lỗi'); }
    if (!bin.length) return E('Dữ liệu lỗi');
    let err = '';
    try { gg.fid = await khoDaySheet(gg.fid, await slToken(c), bin); gg.ts = +b.ts || 0; gg.luc = now; } catch (e) { err = String(e.message || e).slice(0, 200); }
    gg.err = err; await cfgSet(db, ns, 'kho_gg', JSON.stringify(gg)).run();
    return err ? E(err, 502) : J({ ok: true, gg: { noi: true, fid: gg.fid, ts: gg.ts, luc: gg.luc, tat: !!gg.tat, err: '' } });
  }
  return E('Thiếu dữ liệu');
}
// ----- Đồng bộ kho với Bán máy và Bảo hành theo IMEI (máy chủ tự làm, nên nhân viên bán máy thì kho của chủ tiệm cũng đổi theo) -----
const khoIm = (x) => { const s = String(x ?? '').replace(/\D/g, ''); return s.length === 15 ? s : ''; };
const khoGhiDong = (db, ns, cu, p) => { // trả câu lệnh ghi, hoặc null nếu dữ liệu chưa đủ
  const m = khoSach(p), now = Date.now(); if (m.err) return null;
  const d = JSON.stringify(m.d);
  if (!cu) return db.prepare(`INSERT INTO kho${ns}(imei,tt,d,anh,tao,ts) VALUES(?,?,?,'[]',?,?)`).bind(m.im, m.tt, d, now, now);
  if (cu.d === d && cu.tt === m.tt && cu.imei === m.im) return null;
  return db.prepare(`UPDATE kho${ns} SET imei=?, tt=?, d=?, ts=? WHERE id=? AND ts=?`).bind(m.im, m.tt, d, Math.max(now, cu.ts + 1), cu.id, cu.ts);
};
async function khoTuMm(db, ns, cuMay, moiMay, tra) {
  if (db.fake) return;
  const cu = new Map((Array.isArray(cuMay) ? cuMay : []).filter((x) => x && x.id != null).map((x) => [x.id, x]));
  const doi = moiMay.filter((u) => u && u.id != null && !giongNhau(cu.get(u.id), u));
  if (!doi.length) return;
  await khoInit(db, ns);
  const nay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  for (const u of doi) {
    const o = cu.get(u.id), im = khoIm(u.im) || khoIm(u.bn?.imei);
    const ma = String(u.id).replace(/[^\w-]/g, ''), snU = /^[A-Z0-9]{8,14}$/.test(String(u.sn || '')) ? u.sn : '';
    if (!im && !ma) continue;
    // nối theo IMEI, máy không có IMEI thì nối theo mã tin đăng
    const L = ((await db.prepare(`SELECT * FROM kho${ns} WHERE xoa IS NULL AND ((?<>'' AND imei=?) OR (?<>'' AND d LIKE ?) OR (?<>'' AND d LIKE ?)) ORDER BY id DESC`).bind(im, im, ma, `%"mm":"${ma}"%`, snU, `%"sn":"${snU}"%`).all()).results || [])
      .filter((x) => !im || !x.imei || x.imei === im).sort((a, c) => (c.imei === im) - (a.imei === im));
    const con = L.find((x) => x.tt !== 'ban'), gia = Math.round(+u.p) || null;
    const may = { l: u.l === 'cu' ? 'cu' : '99', b: u.b, n: u.n, t: u.t, mau: u.mau, a: u.a, ma: u.ma, mm: u.id, im, sn: u.sn, pin: u.tt?.pin, ngoai: u.tt?.ngoai, gb: gia };
    // chỉ điền chỗ kho còn trống, không đè số liệu chủ tiệm đã ghi
    const oMay = o ? { b: o.b, n: o.n, t: o.t, mau: o.mau, a: o.a, ma: o.ma, sn: o.sn, pin: o.tt?.pin, ngoai: o.tt?.ngoai } : {};
    // ô trống thì điền; ô vừa sửa trên web thì kho đổi theo (một máy, hai chỗ xem)
    const bu = (p) => { const z = { ...p, mm: u.id, im: p.im || im }; for (const k of ['b', 'n', 't', 'mau', 'a', 'ma', 'sn', 'pin', 'ngoai']) if (may[k] && (!z[k] || String(may[k]) !== String(oMay[k] ?? ''))) z[k] = may[k]; if (im && khoIm(o?.im) !== im) z.im = im; if (z.tt === 'tk') z.tt = 'con'; return z; }; // máy chỉ thống kê mà đem đăng bán thì thành hàng bán
    let c = null;
    if (u.ban) {
      const g = Math.round(+u.bn?.p); if (!(g > 0)) continue;
      const bn = { p: g, ngay: bhNg(u.bn.ngay) || nay, ten: u.bn.ten, sdt: u.bn.sdt, ghi: u.bn.ghi, no: Math.min(g, Math.max(0, Math.round(+u.bn.no) || 0)) };
      const da = L.find((x) => { if (x.tt !== 'ban') return false; const q = khoRa(x).bn?.ngay; return q === bn.ngay || (o?.ban && q === o.bn?.ngay); });
      if (con) c = khoGhiDong(db, ns, con, { ...bu(khoRa(con)), tt: 'ban', bn });
      else if (da) { const p = khoRa(da), gop = khoGop(p.bn), gt = gop.reduce((s, x) => s + x.p, 0); c = gt > g ? null : khoGhiDong(db, ns, da, { ...p, mm: p.mm || u.id, im: p.im || im, bn: { ...bn, no: Math.min(p.bn?.no || 0, g - gt), gop } }); } // tiền nợ, tiền góp ghi trong kho là chuẩn
      else c = khoGhiDong(db, ns, null, { ...may, tt: 'ban', bn });
    } else if (o?.ban && !con) {
      const da = L.find((x) => x.tt === 'ban' && khoRa(x).bn?.ngay === o.bn?.ngay); // bấm Bán lại: máy về kho
      const t = tra && tra.id === u.id ? tra : { nham: true };
      if (da) c = khoGhiDong(db, ns, da, { ...khoTraDong(khoRa(da), t), gb: gia });
      else if (!t.nham && o.bn?.p > 0) c = khoGhiDong(db, ns, null, khoTraDong({ ...may, tt: 'ban', bn: { ...o.bn, ngay: bhNg(o.bn.ngay) || nay, no: 0 } }, t));
      if (t.huy) await bhHuyMay(db, ns, { im, sdt: o.bn?.sdt, n: u.n, ngay: o.bn?.ngay }, bhNg(t.ngay) || nay);
    } else if (con) { c = khoGhiDong(db, ns, con, { ...bu(khoRa(con)), gb: gia || khoRa(con).gb }); }
    else if (!L.some((x) => khoRa(x).mm === u.id) && (!o || khoIm(o.im) !== im)) c = khoGhiDong(db, ns, null, { ...may, tt: 'con', ngn: nay }); // đăng máy mới (có hay không có IMEI): tự nhập kho, chờ ghi giá nhập. Máy trong kho đã bán theo đúng tin này thì không nhập lại
    if (c) await c.run();
  }
}
// mở Kho: bù những tin đăng web chưa nối với máy nào trong kho (tin cũ trước khi có đồng bộ, tin không IMEI).
// ds = các dòng kho vừa đọc. Chỉ thêm dòng mới hoặc ghi bán cho máy còn hàng, không sửa tin trên web
async function khoBuWeb(db, ns, ds) {
  let mm = {}; try { mm = JSON.parse((await db.prepare(`SELECT v FROM cfg${ns} WHERE k='muamay'`).first())?.v || '{}') || {}; } catch {}
  const may = (Array.isArray(mm.may) ? mm.may : []).filter((u) => u && u.id != null && u.l !== 'moi' && u.l !== 'pk');
  const R = ds.filter((x) => !x.xoa).map((x) => ({ x, p: khoRa(x) })), lenh = [], kq = { moi: 0, ban: 0, an: 0 }, doiCu = [];
  const vn = (ms) => new Date((+ms || Date.now()) + 7 * 36e5).toISOString().slice(0, 10);
  // anh chốt 31/12: ẩn trên web là đã bán. Tin ẩn (trừ máy khách giữ, máy khách trả đang chờ xem lại) thành Đã bán, giá bán = giá web, ngày = lần sửa tin cuối
  const tra = (u) => R.some((r) => r.p.mm === u.id && r.p.tt !== 'ban' && (r.p.ls || []).length);
  let doiMm = false;
  for (const u of may) if (u.an && !u.ban && !u.giu && !u.cho && Math.round(+u.p) > 0 && !tra(u)) { u.ban = true; u.an = false; u.bn = { p: Math.round(+u.p), ngay: vn(u.sts || u.ts), ts: Date.now(), ai: 'Ẩn trên web' }; doiMm = true; kq.an++; }
  if (doiMm) {
    try { let bu = jDoc(await cfgGet(db, ns, 'kho_bu_web'), []); bu.push({ ts: Date.now(), muamay: true, truoc: (await db.prepare(`SELECT v FROM cfg${ns} WHERE k='muamay'`).first())?.v?.slice(0, 200000) }); await cfgSet(db, ns, 'kho_bu_web', JSON.stringify(bu.slice(-5))).run(); } catch {}
    await db.prepare(`INSERT INTO cfg${ns}(k,v) VALUES('muamay',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(JSON.stringify({ ...mm, may: mm.may })).run();
  }
  const conIm = new Set(R.filter((r) => r.p.tt !== 'ban' && r.p.tt !== 'ra' && r.x.imei).map((r) => r.x.imei));
  for (const u of may) {
    const im = khoIm(u.im), cung = R.filter((r) => r.p.mm === u.id);
    if (!u.ban) {
      // máy đã nối: kho lấy theo tin web những ô web có (giá, màu, pin, ngoại hình, IMEI, SN), để hai nơi là một máy
      const r0 = cung.find((r) => r.p.tt === 'con' || r.p.tt === 'sua') || (im && R.find((r) => (r.p.tt === 'con' || r.p.tt === 'sua') && r.x.imei === im));
      if (r0) {
        const z = { ...r0.p, mm: u.id }, set = (k, v) => { if (v && z[k] !== v) z[k] = v; };
        set('gb', Math.round(+u.p) || null); set('mau', u.mau); set('pin', String(u.tt?.pin || '').replace(/\D/g, '')); set('ngoai', u.tt?.ngoai); if (!z.im) set('im', im); if (!z.sn) set('sn', u.sn); set('ma', u.ma); set('a', u.a);
        const c = khoGhiDong(db, ns, r0.x, z); if (c) { lenh.push(c); doiCu.push({ id: r0.x.id, tt: r0.x.tt, d: r0.x.d, ts: r0.x.ts }); kq.dong = (kq.dong || 0) + 1; }
        continue;
      }
      if (cung.length || (im && conIm.has(im))) continue; // đã có trong kho (kể cả đã bán trong kho theo đúng tin này)
      const sn = /^[A-Z0-9]{8,14}$/.test(String(u.sn || '')) ? u.sn : '';
      if (sn && R.some((r) => r.p.tt !== 'ban' && r.p.tt !== 'ra' && r.p.sn === sn)) continue;
      const c = khoGhiDong(db, ns, null, { l: u.l === 'cu' ? 'cu' : '99', b: u.b, n: u.n, t: u.t, mau: u.mau, a: u.a, ma: u.ma, mm: u.id, im, sn, pin: u.tt?.pin, ngoai: u.tt?.ngoai, gb: Math.round(+u.p) || null, gn: null, ngn: vn(u.ts), tt: 'con' });
      if (c) { lenh.push(c); kq.moi++; if (im) conIm.add(im); }
      continue;
    }
    // tin đã bán trên web mà máy trong kho vẫn còn hàng: ghi bán theo tin
    const g = Math.round(+u.bn?.p), ngay = bhNg(u.bn?.ngay); if (!(g > 0) || !ngay) continue;
    const imB = khoIm(u.im) || khoIm(u.bn?.imei);
    const r = cung.find((r) => r.p.tt === 'con' || r.p.tt === 'sua') || (imB && R.find((r) => (r.p.tt === 'con' || r.p.tt === 'sua') && r.x.imei === imB && !r.p.mm && (!r.p.ngn || r.p.ngn <= ngay)));
    if (!r) continue;
    const c = khoGhiDong(db, ns, r.x, { ...r.p, mm: u.id, im: r.p.im || imB, tt: 'ban', bn: { p: g, ngay, ten: u.bn.ten, sdt: u.bn.sdt, ghi: u.bn.ghi, no: Math.min(g, Math.max(0, Math.round(+u.bn.no) || 0)) } });
    if (c) { lenh.push(c); kq.ban++; doiCu.push({ id: r.x.id, tt: r.x.tt, d: r.x.d, ts: r.x.ts }); }
  }
  if (!lenh.length) return kq;
  // giữ bản cũ của những máy sắp đổi (để gỡ lại nếu nối sai): dòng mới thì đã có tao, dòng ghi bán thì lưu d cũ
  try { let bu = jDoc(await cfgGet(db, ns, 'kho_bu_web'), []); bu.push({ ts: Date.now(), cu: doiCu }); await cfgSet(db, ns, 'kho_bu_web', JSON.stringify(bu.slice(-20))).run(); } catch {}
  for (let i = 0; i < lenh.length; i += 50) await db.batch(lenh.slice(i, i + 50));
  return kq;
}
// 31/12: bỏ mục "Chỉ thống kê". Máy (có IMEI, SN hoặc tên máy) về Còn hàng; món linh kiện không IMEI (màn, cam, pin...) sang kho linh kiện với đúng vốn.
// Trùng IMEI/SN với máy đang còn hàng thì xoá mềm dòng thống kê (lấy lại được ở Đã xoá). Bản cũ giữ ở cfg kho_bu_tk.
const LK_TEN = /^\s*(màn|man hinh|cảm ứng|cam|camera|pin|main|bo mạch|vỏ|sườn|kính|mặt kính|mặt lưng|lưng|nắp lưng|face ?id|loa|sạc|chân sạc|cụm sạc|cáp|ic\b|flex|khay sim|nút|phím|rung|mic|ổ cứng|ram|chip|anten|ron|jack)/i;
async function khoGopTk(db, ns, ds) {
  const R = ds.filter((x) => !x.xoa).map((x) => ({ x, p: khoRa(x) })), tk = R.filter((r) => r.p.tt === 'tk'), kq = { may: 0, lk: 0, trung: 0 };
  if (!tk.length) return kq;
  const conIm = new Set(R.filter((r) => r.p.tt !== 'tk' && r.p.tt !== 'ban' && r.p.tt !== 'ra' && r.x.imei).map((r) => r.x.imei));
  const conSn = new Set(R.filter((r) => r.p.tt !== 'tk' && r.p.tt !== 'ban' && r.p.tt !== 'ra' && r.p.sn).map((r) => r.p.sn));
  const lenh = [], now = Date.now(), cu = [];
  for (const { x, p } of tk) {
    const coMa = !!(x.imei || p.sn), cuX = { id: x.id, tt: x.tt, d: x.d, ts: x.ts };
    if (!coMa && LK_TEN.test(p.n || '')) {
      const tv = p.gn == null ? null : p.gn + (p.lk || []).reduce((s, y) => s + (y.p || 0), 0);
      const m = lkSach({ t: [p.n, p.t, p.mau].filter(Boolean).join(' '), sl: 1, tv, ngay: p.ngn || new Date(now + 7 * 36e5).toISOString().slice(0, 10), ng: 'tay', nguon: p.nguon, ghi: p.ghi, x: [] });
      if (m.err) continue;
      lenh.push(db.prepare(`INSERT INTO lk${ns}(d,tao,ts) VALUES(?,?,?)`).bind(JSON.stringify(m.d), now, now));
      lenh.push(db.prepare(`UPDATE kho${ns} SET xoa=?, ts=? WHERE id=? AND ts=?`).bind(now, Math.max(now, x.ts + 1), x.id, x.ts));
      cu.push(cuX); kq.lk++; continue;
    }
    if ((x.imei && conIm.has(x.imei)) || (p.sn && conSn.has(p.sn))) { lenh.push(db.prepare(`UPDATE kho${ns} SET xoa=?, ts=? WHERE id=? AND ts=?`).bind(now, Math.max(now, x.ts + 1), x.id, x.ts)); cu.push(cuX); kq.trung++; continue; }
    const c = khoGhiDong(db, ns, x, { ...p, tt: 'con' });
    if (c) { lenh.push(c); cu.push(cuX); kq.may++; if (x.imei) conIm.add(x.imei); if (p.sn) conSn.add(p.sn); }
  }
  if (!lenh.length) return kq;
  try { let bu = jDoc(await cfgGet(db, ns, 'kho_bu_tk'), []); bu.push({ ts: now, cu }); await cfgSet(db, ns, 'kho_bu_tk', JSON.stringify(bu.slice(-10))).run(); } catch {}
  for (let i = 0; i < lenh.length; i += 50) await db.batch(lenh.slice(i, i + 50));
  return kq;
}
// phiếu bảo hành bán máy: bù tên khách, số điện thoại, sê-ri còn thiếu cho đúng máy trong kho. Không tự ghi bán vì phiếu không có giá.
async function khoTuBh(db, ns, r) {
  const im = khoIm(String(r.imei || '').split('/')[0]);
  const sn = /^[A-Z0-9]{8,14}$/.test(String(r.sn || '')) ? r.sn : '';
  if (db.fake || r.loai === 'pk' || (!im && !sn)) return;
  await khoInit(db, ns);
  const x = im ? await db.prepare(`SELECT * FROM kho${ns} WHERE imei=? AND xoa IS NULL ORDER BY id DESC LIMIT 1`).bind(im).first()
    : await db.prepare(`SELECT * FROM kho${ns} WHERE d LIKE ? AND xoa IS NULL ORDER BY id DESC LIMIT 1`).bind(`%"sn":"${sn}"%`).first();
  if (!x) return;
  const p = khoRa(x); if (!p.sn && r.sn) p.sn = r.sn;
  if (r.loai === 'ban' && p.tt === 'ban' && p.bn) p.bn = { ...p.bn, ten: p.bn.ten || r.ten, sdt: p.bn.sdt || r.sdt };
  const c = khoGhiDong(db, ns, x, p); if (c) await c.run();
}
// quét IMEI hoặc sê-ri ở bất kỳ mục nào: tìm máy tiệm từng ghi để điền sẵn. Không trả giá nhập; tên khách chỉ trả cho người được làm bảo hành.
async function mayTra(b, env, db, ns, ai) {
  const im = khoIm(b.im), sn = /^[A-Z0-9]{8,14}$/.test(String(b.sn || '')) ? b.sn : '', xemKhach = ai.chu || (ai.nv?.q || []).includes('bh');
  if ((!im && !sn) || db.fake) return J({ ok: true, may: null });
  await khoInit(db, ns); await bhInit(db, ns);
  const ra = {}, tin = [], phieu = [], dien = (o) => { for (const [k, v] of Object.entries(o)) if (v && !ra[k]) ra[k] = v; };
  const K = ((await db.prepare(`SELECT * FROM kho${ns} WHERE xoa IS NULL AND ((?<>'' AND imei=?) OR (?<>'' AND d LIKE ?)) ORDER BY id DESC LIMIT 3`).bind(im, im, sn, `%"sn":"${sn}"%`).all()).results || []).map(khoRa);
  for (const p of K) { dien({ b: p.b, n: p.n, t: p.t, mau: p.mau, a: p.a, ma: p.ma, im: p.im, sn: p.sn, pin: p.pin }); if (p.tt === 'ban' && p.bn && xemKhach) dien({ ban: { ngay: p.bn.ngay, ten: p.bn.ten, sdt: p.bn.sdt } }); }
  for (const u of ((await state(env, ns, true)).mm || {}).may || []) if (u && ((im && (khoIm(u.im) === im || khoIm(u.bn?.imei) === im)) || (sn && u.sn === sn))) { tin.push({ id: u.id, ban: !!u.ban }); dien({ b: u.b, n: u.n, t: u.t, mau: u.mau, a: u.a, ma: u.ma, im, sn: u.sn }); if (u.ban && u.bn && xemKhach) dien({ ban: { ngay: u.bn.ngay, ten: u.bn.ten, sdt: u.bn.sdt } }); }
  if (xemKhach) {
    const B = (await db.prepare(`SELECT id,loai,may,sua,imei,sn,ngay,ten,sdt FROM bh${ns} WHERE xoa IS NULL AND ((?<>'' AND imei LIKE ?) OR (?<>'' AND sn=?)) ORDER BY id DESC LIMIT 5`).bind(im, `%${im}%`, sn, sn).all()).results || [];
    for (const r of B) { phieu.push({ id: r.id, loai: r.loai, may: r.may, sua: r.sua, ngay: r.ngay }); dien({ may: r.may, im: khoIm(String(r.imei || '').split('/')[0]), sn: r.sn }); if (r.loai === 'ban') dien({ ban: { ngay: r.ngay, ten: r.ten, sdt: r.sdt } }); }
  }
  // co = những chỗ đã ghi máy này, để trang báo trùng và mở đúng bản cũ
  const co = { kho: ai.chu ? K.map((p) => ({ id: p.id, tt: p.tt })) : [], tin, bh: phieu };
  return J({ ok: true, may: Object.keys(ra).length ? ra : null, co });
}
// Lịch sử một máy theo IMEI hoặc SN, gom từ kho, tin đăng web, phiếu sửa và bảo hành. Chỉ khớp đủ số (IMEI 15 số, SN nguyên chuỗi), không đoán theo vài số cuối.
// Vốn, mua của ai: chỉ chủ tiệm. Khách mua trên web: chủ tiệm hoặc nhân viên bán máy. Khách của phiếu: chủ tiệm hoặc nhân viên bảo hành.
async function mayLs(b, env, db, ns, ai) {
  const q = new Set(ai.nv?.q || []), chu = !!ai.chu, xBan = chu || q.has('ban'), xBh = chu || q.has('bh');
  const snOk = (x) => { const v = String(x || '').replace(/\s/g, '').toUpperCase(); return /^[A-Z0-9]{8,14}$/.test(v) ? v : ''; };
  let IM = new Set([khoIm(b.im)].filter(Boolean)), SN = new Set([snOk(b.sn)].filter(Boolean));
  if ((!IM.size && !SN.size) || db.fake) return J({ ok: true, ls: [], canh: [] });
  await khoInit(db, ns); await bhInit(db, ns);
  const mm = ((await state(env, ns, true)).mm || {}).may || [];
  let K = [], B = [], W = [];
  // hai vòng: IMEI tìm ra SN (hoặc ngược lại) thì tìm tiếp theo mã kia
  for (let vong = 0; vong < 2; vong++) {
    const ims = [...IM], sns = [...SN], w1 = [], a1 = [], w2 = [], a2 = [];
    for (const v of ims) { w1.push('imei=?'); a1.push(v); w2.push("REPLACE(imei,' ','') LIKE ?"); a2.push(`%${v}%`); }
    for (const v of sns) { w1.push('d LIKE ?'); a1.push(`%"sn":"${v}"%`); w2.push('UPPER(REPLACE(sn,\' \',\'\'))=?'); a2.push(v); }
    K = ((await db.prepare(`SELECT * FROM kho${ns} WHERE xoa IS NULL AND (${w1.join(' OR ')}) ORDER BY id LIMIT 50`).bind(...a1).all()).results || []).map(khoRa)
      .filter((p) => (p.im && IM.has(p.im)) || (p.sn && SN.has(snOk(p.sn))));
    B = (await db.prepare(`SELECT id,loai,may,sua,imei,sn,ngay,het,han,ten,sdt,tien,huy FROM bh${ns} WHERE xoa IS NULL AND (${w2.join(' OR ')}) ORDER BY id LIMIT 100`).bind(...a2).all()).results || [];
    B = B.filter((r) => String(r.imei || '').replace(/\s/g, '').split(/[^\d]+/).some((x) => IM.has(x)) || SN.has(snOk(r.sn)));
    W = mm.filter((u) => u && ((IM.size && (IM.has(khoIm(u.im)) || IM.has(khoIm(u.bn?.imei)))) || SN.has(snOk(u.sn))) );
    const n0 = IM.size + SN.size;
    for (const p of K) { if (p.im) IM.add(p.im); if (snOk(p.sn)) SN.add(snOk(p.sn)); }
    for (const u of W) { for (const v of [khoIm(u.im), khoIm(u.bn?.imei)]) if (v) IM.add(v); if (snOk(u.sn)) SN.add(snOk(u.sn)); }
    for (const r of B) { for (const v of String(r.imei || '').replace(/\s/g, '').split(/[^\d]+/)) if (khoIm(v)) IM.add(v); if (snOk(r.sn)) SN.add(snOk(r.sn)); }
    if (IM.size + SN.size === n0) break;
  }
  // tin đăng nối với kho bằng mã tin, kể cả máy không có IMEI
  for (const p of K) if (p.mm && !W.some((u) => u.id === p.mm)) { const u = mm.find((x) => x && x.id === p.mm); if (u) W.push(u); }
  const ls = [], canh = [], kh = (o, xem) => (xem ? [o?.ten, o?.sdt].filter(Boolean).join(' · ') : '');
  for (const p of K) {
    if (chu && p.ngn) ls.push({ ngay: p.ngn, k: 'nhap', t: p.l === 'xac' ? 'Nhập máy xác' : 'Nhập kho', ct: [p.nguon, p.nsdt].filter(Boolean).join(' · '), p: p.gn, kho: p.id });
    for (const h of p.ls || []) { ls.push({ ngay: h.ngay, k: 'ban', t: 'Bán', ct: kh(h, chu), p: h.p, kho: p.id }); ls.push({ ngay: h.tra, k: 'tra', t: 'Khách trả máy', ct: '', p: h.hoan, kho: p.id }); }
    if (p.tt === 'ban' && p.bn) ls.push({ ngay: p.bn.ngay, k: 'ban', t: 'Bán', ct: kh(p.bn, chu), p: p.bn.p, kho: p.id, ...(chu && p.gn != null ? { loi: p.bn.p - p.gn - (p.lk || []).reduce((s, x) => s + (x.p || 0), 0) } : {}) });
    if (p.tt === 'ra' && p.ra) ls.push({ ngay: p.ra.ngay, k: 'ra', t: 'Rã lấy linh kiện', ct: '', kho: p.id });
  }
  for (const u of W) {
    const ng = u.ts ? new Date(+u.ts + 7 * 36e5).toISOString().slice(0, 10) : '';
    ls.push({ ngay: ng, k: 'web', t: u.l === 'cu' ? 'Đăng web (thanh lý)' : 'Đăng web (99%)', ct: [u.n, u.t].filter(Boolean).join(' '), p: Math.round(+u.p) || null, web: u.id });
    // bán trên web mà kho đã ghi cùng ngày thì không ghi hai lần
    if (u.ban && u.bn && !ls.some((e) => e.k === 'ban' && e.ngay === u.bn.ngay)) ls.push({ ngay: u.bn.ngay, k: 'ban', t: 'Bán (trên web)', ct: kh(u.bn, xBan), p: Math.round(+u.bn.p) || null, web: u.id });
  }
  for (const r of B) ls.push({ ngay: r.ngay, k: r.loai === 'ban' ? 'bh' : 'sua', t: r.loai === 'ban' ? 'Phiếu bảo hành bán máy' : 'Sửa: ' + String(r.sua || '').slice(0, 80), ct: [kh(r, xBh), r.huy ? 'đã ngừng' : r.het ? 'bảo hành đến ' + r.het.split('-').reverse().join('/') : ''].filter(Boolean).join(' · '), p: r.loai === 'ban' ? null : r.tien, bh: r.id });
  ls.sort((a, c) => String(a.ngay || '').localeCompare(String(c.ngay || '')));
  // chỗ cần anh xem lại, không tự gộp
  const con = K.filter((p) => p.tt !== 'ban' && p.tt !== 'ra');
  if (con.length > 1) canh.push(`Máy này đang có ${con.length} dòng còn hàng trong kho. Xoá bớt dòng nhập trùng.`);
  if (SN.size > 1) canh.push(`Có ${SN.size} số SN khác nhau ghi cho máy này: ${[...SN].join(', ')}. Kiểm tra lại số nào đúng.`);
  if (IM.size > 2) canh.push(`Có ${IM.size} IMEI khác nhau ghi cho máy này. Kiểm tra lại.`);
  const tin = W.filter((u) => !u.ban);
  if (tin.length > 1) canh.push(`Máy này đang có ${tin.length} tin đăng web cùng lúc.`);
  if (tin.length && K.length && !con.length && K.some((p) => p.tt === 'ban' && p.mm === tin[0].id)) canh.push('Kho ghi đã bán nhưng tin trên web vẫn đang bán.');
  const cu = K.find((p) => p.n) || W[0] || {};
  return J({ ok: true, ten: [cu.n || B[0]?.may || '', cu.t || ''].filter(Boolean).join(' '), im: [...IM], sn: [...SN], ls, canh, kho: chu ? K.map((p) => p.id) : [] });
}
async function khoDaySheet(fid, tk, bin) {
  const XL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bien = 'kho' + b64u(crypto.getRandomValues(new Uint8Array(12))).replace(/[-_]/g, '');
  const gui = (id) => {
    const meta = id ? {} : { name: 'Sổ máy TrungHieuStore', mimeType: 'application/vnd.google-apps.spreadsheet', description: 'Trang quản trị apple49.id.vn tự ghi. Sửa trong Sheet sẽ bị ghi đè ở lần lưu sau.' };
    const body = new Blob([`--${bien}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${bien}\r\ncontent-type: ${XL}\r\n\r\n`, bin, `\r\n--${bien}--`]);
    return fetch(`https://www.googleapis.com/upload/drive/v3/files${id ? '/' + encodeURIComponent(id) : ''}?uploadType=multipart&fields=id,trashed`, { method: id ? 'PATCH' : 'POST', headers: { authorization: 'Bearer ' + tk, 'content-type': 'multipart/related; boundary=' + bien }, body });
  };
  let r = await gui(fid), j = await r.json().catch(() => ({}));
  if (fid && (r.status === 404 || (r.ok && j.trashed))) { r = await gui(null); j = await r.json().catch(() => ({})); } // Sheet cũ đã bị xoá thì tạo tệp mới
  if (!r.ok || !j.id) throw new Error('Google không nhận bảng (' + r.status + ')');
  return j.id;
}

// Khách tra bảo hành bằng số điện thoại, IMEI hoặc SN (/bao-hanh/ gọi POST /api/bh). Luôn đọc bảng bh của web thật, kể cả ở bản xem thử.
// Chỉ trả máy, sửa gì, ngày, hạn, chế độ; số điện thoại, IMEI, SN bị che; tên khách và ghi chú riêng không trả.
// Giới hạn: 1 máy tra 10 lần trong 10 phút; cả web 2000 lần trong 1 giờ.
const BH_TRA = { may: [10, 10 * 60e3], tong: [2000, 60 * 60e3] };
const bhChe = (s) => { s = String(s || '').replace(/\s/g, ''); return s.length > 4 ? '•••' + s.slice(-4) : ''; };
// Bản xem thử chưa nối D1: trả phiếu mẫu cho số 0900000000 để xem giao diện.
const BH_MAU = [
  { may: 'iPhone 13 Pro Max', sua: 'Thay pin nguyên quả, ép kính', ngay: '', han: '12 tháng', het: '', che: 'Lỗi do linh kiện thì đổi linh kiện mới, không mất phí. Không bảo hành khi máy rơi vỡ, vào nước, cấn móp, hoặc tem bảo hành bị rách.', imei: '•••5678', sn: '•••Q2LX' },
  { may: 'iPad Gen 9', sua: 'Thay màn hình', ngay: '', han: '3 tháng', het: '', che: 'Lỗi do linh kiện thì đổi linh kiện mới, không mất phí.', imei: '', sn: '•••K7PA' },
];
const bhLuhn = (v) => { let t = 0; for (let i = 0; i < 15; i++) { let d = +v[14 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } t += d; } return t % 10 === 0; };
// khách nhập 1 trong 3: số điện thoại, IMEI, số sê-ri (SN). Trả { sdt }, { imei } hoặc { sn }, sai thì null
const bhSn = (x) => { const v = String(x || '').replace(/[\s.-]/g, '').toUpperCase(); return /^[A-Z0-9]{6,20}$/.test(v) && /[A-Z]/.test(v) ? v : ''; };
function bhHoi(b) {
  const raw = String((b && (b.q ?? b.sdt)) ?? '').trim().replace(/^(imei\s*\d?\s*[:：]|imei|(s\/?n|serial|số sê-?ri)(\s*[:：]|\s))\s*/i, ''), sn = bhSn(raw);
  if (sn) return { sn, nhan: 'SN •••' + sn.slice(-4) };
  const d = raw.replace(/\D/g, '');
  if (/^\d{15}$/.test(d) && !/^0/.test(d) && bhLuhn(d)) return { imei: d, nhan: 'IMEI •••' + d.slice(-4) };
  const sdt = bhSo(raw);
  return /^0\d{9,10}$/.test(sdt) ? { sdt, nhan: 'số ' + sdt.slice(0, 3) + '****' + sdt.slice(-3) } : null;
}
const BH_SAI = 'Chưa đúng số. Nhập 1 trong 3: số điện thoại (10 số), IMEI (15 số) hoặc số sê-ri SN (chữ và số).';
// Gom phiếu theo 1 trong 3 mã. Máy trong Kho và tin Bán máy cho biết IMEI nào đi với SN nào, nên phiếu chỉ ghi một mã vẫn tra được bằng mã kia.
// Máy tiệm đã bán mà chưa có phiếu thì tính bảo hành từ ngày bán. Kho chỉ dùng để dò, không trả giá, tên khách, nguồn nhập.
const BH_BAN = { 99: '1 tháng', cu: '1 tháng', moi: 'Theo hãng' };
async function bhGom(db, h) {
  await khoInit(db, '');
  const ims = (x) => String(x || '').replace(/\s/g, '').split(/\D+/).filter((v) => khoIm(v)), goc = h.sn ? { SN: [h.sn], IM: [] } : { SN: [], IM: h.imei ? [h.imei] : [] };
  const IM = new Set(goc.IM), SN = new Set(goc.SN), cot = 'id, loai, sdt, may, sua, ngay, han, het, che, imei, sn, huy';
  const trung = (m) => m.im.some((v) => IM.has(v)) || (m.sn && SN.has(m.sn));
  let mm = []; try { mm = JSON.parse((await db.prepare(`SELECT v FROM cfg WHERE k='muamay'`).first())?.v || '{}').may || []; } catch {}
  const W = (Array.isArray(mm) ? mm : []).filter((u) => u && u.l !== 'pk').map((u) => ({ l: u.l, n: u.n, t: u.t, im: [...new Set([...ims(u.im), ...ims(u.bn?.imei)])], sn: bhSn(u.sn), tt: u.ban ? 'ban' : 'con', mm: String(u.id ?? ''), bn: u.ban ? u.bn : null }));
  const khoMay = (r) => { const p = khoRa(r); return { l: p.l, n: p.n, t: p.t, im: ims(p.im), sn: bhSn(p.sn), tt: p.tt, mm: String(p.mm ?? ''), bn: p.tt === 'ban' ? p.bn : null }; };
  let M = [], P = new Map();
  const phieu = async (dk, a) => { for (const r of (await db.prepare(`SELECT ${cot} FROM bh WHERE xoa IS NULL AND (${dk}) ORDER BY id DESC LIMIT 60`).bind(...a).all()).results || []) P.set(r.id, r); };
  if (h.sdt) {
    await phieu('sdt=?', [h.sdt]);
    const K = ((await db.prepare(`SELECT * FROM kho WHERE xoa IS NULL AND tt='ban' AND d LIKE ? ORDER BY id DESC LIMIT 30`).bind(`%"sdt":"${h.sdt}"%`).all()).results || []).map(khoMay);
    M = [...K, ...W].filter((m) => m.bn && bhSo(m.bn.sdt) === h.sdt);
    // phiếu bán của đúng máy khách đã mua mà phiếu quên ghi số hoặc ghi số khác (ngày lệch tối đa 7 hôm)
    for (const m of M) { m.im.forEach((v) => IM.add(v)); if (m.sn) SN.add(m.sn); }
    if (IM.size || SN.size) { const Q = P; P = new Map(); await theoMa(); for (const [id, r] of P) if (r.loai === 'ban' && M.some((m) => Math.abs(Date.parse(r.ngay) - Date.parse(m.bn.ngay)) <= 7 * 864e5)) Q.set(id, r); P = Q; }
  } else for (let vong = 0; vong < 2; vong++) {
    // hai vòng: SN tìm ra IMEI (hoặc ngược lại) rồi tìm tiếp theo mã kia
    const n0 = IM.size + SN.size, w = [], a = [];
    for (const v of IM) { w.push('imei=?'); a.push(v); }
    for (const v of SN) { w.push('d LIKE ?'); a.push(`%"sn":"${v}"%`); }
    const K = ((await db.prepare(`SELECT * FROM kho WHERE xoa IS NULL AND (${w.join(' OR ')}) ORDER BY id DESC LIMIT 20`).bind(...a).all()).results || []).map(khoMay);
    M = [...K, ...W].filter(trung);
    await theoMa();
    for (const m of [...M, ...[...P.values()].map((r) => ({ im: ims(r.imei), sn: bhSn(r.sn) }))]) { m.im.forEach((v) => IM.add(v)); if (m.sn) SN.add(m.sn); }
    if (IM.size + SN.size === n0) break;
  }
  async function theoMa() {
    const w = [], a = [];
    for (const v of IM) { w.push("REPLACE(imei,' ','') LIKE ?"); a.push(`%${v}%`); }
    for (const v of SN) { w.push("UPPER(REPLACE(REPLACE(sn,' ',''),'-',''))=?"); a.push(v); }
    await phieu(w.join(' OR '), a);
  }
  const L = [...P.values()], ds = L.filter((r) => !r.huy), da = [];
  for (const m of M) {
    const ngay = bhNg(m.bn?.ngay), han = BH_BAN[m.l];
    if (!ngay || !han) continue;
    const tuan = new Date(Date.parse(ngay) - 7 * 864e5).toISOString().slice(0, 10); // phiếu ghi lệch ngày bán vài hôm vẫn là một lần bán
    const cung = (o) => o.im.some((v) => m.im.includes(v)) || !!(m.sn && o.sn === m.sn);
    // đã có phiếu bán của lần bán này (kể cả phiếu đã ngừng) thì theo phiếu
    if (L.some((r) => r.loai === 'ban' && (cung({ im: ims(r.imei), sn: bhSn(r.sn) }) ? !r.ngay || r.ngay >= (r.huy ? ngay : tuan) : h.sdt && r.ngay === ngay && khoHopTen(r.may, m.n)))) continue;
    if (da.some((o) => (o.mm && o.mm === m.mm) || (o.ngay === ngay && cung(o)))) continue;
    da.push({ im: m.im, sn: m.sn, mm: m.mm, ngay });
    ds.push({ id: 0, loai: 'ban', may: [m.n, m.t].filter(Boolean).join(' '), sua: '', ngay, han, het: bhHet(ngay, han), che: '', imei: m.im[0] || '', sn: m.sn });
  }
  ds.sort((x, y) => String(y.het || '').localeCompare(String(x.het || '')) || y.id - x.id);
  return { ds: ds.slice(0, 30), chua: !ds.length && M.some((m) => m.tt === 'con' || m.tt === 'sua') };
}
async function bhTra(request, db, ns) {
  if (request.method !== 'POST') return J({ ok: false }, 405);
  if (!db && ns) {
    let b = {}; try { b = JSON.parse((await request.text()).slice(0, 500)) || {}; } catch {}
    const h = bhHoi(b);
    if (!h) return J({ ok: false, err: BH_SAI }, 400);
    const hom = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), lui = (n) => new Date(Date.parse(hom) - n * 864e5).toISOString().slice(0, 10);
    const ds = h.sdt === '0900000000' || h.imei === '356679081234560' || h.sn === 'F2LX9ABCQ2LX' ? BH_MAU.map((x, i) => Object.assign({}, x, { ngay: lui(i ? 120 : 20) }, { het: bhHet(lui(i ? 120 : 20), x.han) })) : [];
    return J({ ok: true, mau: true, tra: h.nhan, hom, ds });
  }
  if (!db || db.fake) return J({ ok: false, err: 'Tra bảo hành tạm chưa chạy. Gọi 0372 659 937 để tiệm kiểm tra giúp.' }, 503);
  const og = request.headers.get('origin');
  if (og && og !== new URL(request.url).origin) return J({ ok: false, err: 'Không được phép' }, 403);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 500)); } catch { return J({ ok: false, err: 'Dữ liệu lỗi' }, 400); }
  const h = bhHoi(b);
  if (!h) return J({ ok: false, err: BH_SAI }, 400);
  await bhInit(db, '');
  const ip = ipCua(request), now = Date.now();
  const r = (await db.prepare(`SELECT ip, n, ts FROM bh_tra WHERE ip IN (?, '*')`).bind(ip).all()).results || [];
  for (const x of r) {
    const [lim, w] = x.ip === '*' ? BH_TRA.tong : BH_TRA.may;
    if (x.n >= lim && now - x.ts < w) return J({ ok: false, err: `Bạn tra nhiều lần quá. Thử lại sau ${Math.ceil((w - (now - x.ts)) / 60e3)} phút, hoặc gọi 0372 659 937.` }, 429);
  }
  const up = (k, w) => db.prepare(`INSERT INTO bh_tra(ip,n,ts) VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET n=CASE WHEN ?-ts>${w} THEN 1 ELSE n+1 END, ts=CASE WHEN ?-ts>${w} THEN ? ELSE ts END`).bind(k, now, now, now, now);
  await db.batch([
    up(ip, BH_TRA.may[1]), up('*', BH_TRA.tong[1]), db.prepare(`DELETE FROM bh_tra WHERE ts<?`).bind(now - 864e5),
  ]);
  const g = await bhGom(db, h);
  const ds = g.ds.map((x) => ({ loai: x.loai === 'ban' || x.loai === 'pk' ? 'ban' : 'sua', may: x.may, sua: x.sua, ngay: x.ngay, han: x.han, het: x.het, che: x.che, imei: bhChe(x.imei), sn: bhChe(x.sn) }));
  return J({ ok: true, tra: h.nhan, hom: new Date(now + 7 * 36e5).toISOString().slice(0, 10), ds, ...(g.chua ? { chua: true } : {}) });
}

// ----- Bản xem thử khi Cloudflare chưa nối D1 cho nhánh thử: giả D1 bằng bộ nhớ đệm Cloudflare (chỉ dùng để xem thử) -----
const CK = (k) => new Request('https://qt-thu.invalid/' + encodeURIComponent(k));
async function ckGet(k) { const r = await caches.default.match(CK(k)); return r ? r : null; }
async function ckPut(k, body, type) { await caches.default.put(CK(k), new Response(body, { headers: { 'content-type': type || 'application/json', 'cache-control': 'public, max-age=2592000' } })); }
function fakeDB() {
  let doc = null;
  const load = async () => { if (doc) return doc; const r = await ckGet('doc'); doc = r ? await r.json() : { gia: {}, cfg: {}, anh: {}, ls: [] }; return doc; };
  const save = async () => { if (doc.ls.length > 300) doc.ls = doc.ls.slice(-300); await ckPut('doc', JSON.stringify(doc)); };
  const run = async (sql, a) => {
    const d = await load();
    if (/^CREATE/.test(sql)) return [];
    if (/^SELECT k, v FROM gia/.test(sql)) return Object.entries(d.gia).map(([k, v]) => ({ k, v }));
    if (/^SELECT v FROM cfg\S* WHERE k='(\w+)'/.test(sql)) { const k = sql.match(/k='(\w+)'/)[1]; return k in d.cfg ? [{ v: d.cfg[k] }] : []; }
    if (/^SELECT k, ts FROM anh/.test(sql)) return Object.entries(d.anh).map(([k, ts]) => ({ k, ts }));
    if (/^SELECT ts,k,cu,moi FROM gia_ls/.test(sql)) return d.ls.slice().reverse();
    if (/^SELECT mime, data FROM anh/.test(sql)) { const r = await ckGet('anh:' + a[0]); return r ? [{ mime: r.headers.get('content-type'), data: new Uint8Array(await r.arrayBuffer()) }] : []; }
    if (/^INSERT INTO cfg\S*\(k,v\) VALUES\('(\w+)',\?\)/.test(sql)) { d.cfg[sql.match(/VALUES\('(\w+)'/)[1]] = a[0]; await save(); return []; }
    if (/^INSERT INTO cfg\S*\(k,v\) VALUES\(\?,\?\)/.test(sql)) return [];
    if (/^INSERT INTO gia_ls/.test(sql)) { d.ls.push({ ts: a[0], k: a[1], cu: a[2], moi: a[3] }); await save(); return []; }
    if (/^INSERT INTO gia\S*\(k,v,ts\)/.test(sql)) { d.gia[a[0]] = a[1]; await save(); return []; }
    if (/^DELETE FROM gia/.test(sql)) { delete d.gia[a[0]]; await save(); return []; }
    if (/^INSERT INTO anh/.test(sql)) { await ckPut('anh:' + a[0], a[2], a[1]); d.anh[a[0]] = a[3]; await save(); return []; }
    if (/^DELETE FROM anh/.test(sql)) { delete d.anh[a[0]]; await save(); return []; }
    return [];
  };
  const st = (sql) => { const o = { a: [], bind(...x) { o.a = x; return o; }, async all() { return { results: await run(sql, o.a) }; }, async first() { return (await run(sql, o.a))[0] || null; }, async run() { await run(sql, o.a); return {}; }, _r() { return run(sql, o.a); } }; return o; };
  return { fake: true, prepare: st, async batch(l) { const out = []; for (const x of l) out.push({ results: await x._r() }); return out; } };
}

// ===== 2/1/2027 Cửa hàng khác mượn phần mềm quản lý =====
// Anh Hiếu: "tôi là chủ luôn, tôi cấp quyền tk cho cửa hàng khác", "lưu về 1 máy chủ là tôi, phân loại theo từng tài khoản, lưu vào gg sheet và drive".
// Mỗi cửa hàng có bộ bảng riêng trong cùng D1 (kho_tm<mã>, bh_tm<mã>…), dùng lại nguyên khoLam, bhLam với ns riêng; bảng của Trung Hieu Store không đổi gì.
// Cửa hàng chỉ gọi được việc trong TM_DOC, TM_GHI: không đụng giá, ảnh, trang khách, thống kê, nhân viên, sao lưu của chủ web.
// Chủ web xem số liệu một cửa hàng bằng b.xem = mã (chỉ đọc). Tự đăng ký thì ở trạng thái 'cho', chủ duyệt mới vào được.
const TM_QUYEN = ['kho', 'dt', 'bh'];
const TM_ID = /^[a-z0-9]{8}$/;
const tmNs = (ns, id) => { if (!TM_ID.test(id)) throw new Error('ma tiem'); return `${ns}_tm${id}`; };
const tmReady = {};
async function tmInit(db, ns) {
  if (tmReady[ns]) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS tiem${ns}(id TEXT PRIMARY KEY, sdt TEXT UNIQUE, ten TEXT, chu TEXT, pw TEXT, q TEXT, tt TEXT, v INTEGER, ip TEXT, tao INTEGER, dn INTEGER, sua INTEGER, day INTEGER, con INTEGER, gg TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS qt_sai${ns}_tk(ip TEXT PRIMARY KEY, n INTEGER, ts INTEGER)`), // đếm sai riêng: cửa hàng gõ sai không khoá đăng nhập của chủ web
  ]);
  tmReady[ns] = true;
}
const tmSdt = (u) => { const d = bhSo(u); return /^0\d{9}$/.test(d) ? d : ''; };
async function tmLay(db, ns, id) { if (!TM_ID.test(String(id || ''))) return null; await tmInit(db, ns); return db.prepare(`SELECT * FROM tiem${ns} WHERE id=?`).bind(id).first(); }
async function tmTheoSdt(db, ns, sdt) { await tmInit(db, ns); return db.prepare(`SELECT * FROM tiem${ns} WHERE sdt=?`).bind(sdt).first(); }
const tmQ = (x) => { try { const a = JSON.parse(x.q || '[]'); return TM_QUYEN.filter((k) => a.includes(k)); } catch { return []; } };
const tmGg = (x) => { try { return JSON.parse(x.gg || '{}') || {}; } catch { return {}; } };
const tmRa = (x) => { const g = tmGg(x); return { id: x.id, sdt: x.sdt, ten: x.ten, chu: x.chu || '', q: tmQ(x), tt: x.tt, tao: x.tao || 0, dn: x.dn || 0, gg: { th: g.th || '', sh: g.sh || '', luc: g.luc || 0, err: g.err || '' } }; };
async function tmPhien(db, ns, x) {
  const het = Date.now() + PHIEN_NGAY * 864e5;
  return `qt=${het}.T${x.id}.${x.v}.${await kyPhien(await phienKey(db, ns, false, 'phien_t'), `${het}|T${x.id}|${x.v}`)}; Path=/api/gia; Max-Age=${PHIEN_NGAY * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
const tmMa = () => { const A = 'abcdefghijkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(8))].map((x) => A[x & 31]).join(''); };
const tmO = (b) => {
  const ten = clean(b.ten, 60), chu = clean(b.chu, 60), sdt = tmSdt(b.sdt), pw = typeof b.pw === 'string' ? b.pw.trim() : '';
  return { ten, chu, sdt, pw, err: !ten ? 'Nhập tên cửa hàng' : !sdt ? 'Số điện thoại chưa đúng: 10 số, bắt đầu bằng 0' : pw && (pw.length < 8 || pw.length > 60) ? 'Mật khẩu từ 8 ký tự' : '' };
};
const tmThem = async (db, ns, o, tt, q, ip) => {
  const x = { id: tmMa(), sdt: o.sdt, ten: o.ten, chu: o.chu, q: JSON.stringify(q), tt, v: 1, tao: Date.now() };
  const r = await db.prepare(`INSERT OR IGNORE INTO tiem${ns}(id,sdt,ten,chu,pw,q,tt,v,ip,tao) VALUES(?,?,?,?,?,?,?,?,?,?)`).bind(x.id, x.sdt, x.ten, x.chu, await p2Tao(o.pw), x.q, tt, 1, ip || '', x.tao).run();
  return r.meta?.changes ? x : null;
};
const TM_ANH_NGAY = 300;
const TM_TRUNG = 'Số điện thoại này đã có tài khoản';
// người lạ tự đăng ký: chỉ tạo một dòng chờ duyệt. 1 nơi tối đa 3 lần mỗi giờ, cả web tối đa 60 lượt mỗi giờ, 200 tài khoản đang chờ
async function tmDangKy(b, request, db, ns, ctx) {
  if (db.fake) return J({ ok: false, err: 'Bản xem thử không tạo được tài khoản.' }, 400);
  const o = tmO(b);
  if (!o.pw && !o.err) o.err = 'Mật khẩu từ 8 ký tự';
  if (o.err) return J({ ok: false, err: o.err }, 400);
  await tmInit(db, ns);
  // đếm cả lượt trùng số, để không ai dò được số nào đã có tài khoản
  const ip = ipCua(request), B = `qt_sai${ns}_tk`, nhieu = J({ ok: false, err: 'Đang có nhiều lượt đăng ký, thử lại sau một giờ.' }, 429);
  if (!(await dem(db, B, 'dk:' + ip, 6, 36e5)) || !(await dem(db, B, 'dk:*' + Math.floor(Date.now() / 36e5), 60, 36e5))) return nhieu;
  const r = await db.prepare(`SELECT SUM(ip=? AND tao>?) AS a, SUM(tt='cho') AS c FROM tiem${ns}`).bind(ip, Date.now() - 36e5).first();
  if ((r?.a || 0) >= 3 || (r?.c || 0) >= 200) return nhieu;
  if ((await nvDs(db, ns)).some((z) => z.u === o.sdt) || !(await tmThem(db, ns, o, 'cho', TM_QUYEN, ip))) return J({ ok: false, err: TM_TRUNG }, 400);
  baoNen(ctx, db, ns, '', 'Có cửa hàng xin tài khoản', `${o.ten}, ${o.sdt}${noiCua(request)}. Bấm để xem và duyệt.`, 'ch');
  return J({ ok: true, cho: true });
}
async function tmDangNhap(b, request, db, ns, sdt) {
  const cho = () => new Promise((r) => setTimeout(r, 1200));
  await tmInit(db, ns);
  const ip = ipCua(request), { phut } = await saiThu(db, ns + '_tk', ip, dnQuen(db, ns, 1));
  if (phut) return { res: J({ ok: false, err: SAI_CHU(phut) }, 429) };
  const x = await tmTheoSdt(db, ns, sdt);
  if (!x) await p2Tao('x'); // số chưa có tài khoản cũng tính lâu như có, không đoán được qua thời gian
  if (!x || !(await nvPwOk(x, b.pw))) { await saiGhi(db, ns + '_tk'); await dnGhi(db, ns, request, 'Cửa hàng ' + (x ? x.ten : sdt), 0, x ? 'sai mật khẩu' : 'số chưa có tài khoản'); await cho(); return { res: J({ ok: false, err: 'Sai tên đăng nhập hoặc mật khẩu' }, 403) }; }
  if (x.tt !== 'mo') return { res: J({ ok: false, err: x.tt === 'cho' ? 'Tài khoản đang chờ duyệt. Duyệt xong là đăng nhập được.' : 'Tài khoản này đang bị khoá' }, 403) };
  await db.batch([db.prepare(`UPDATE tiem${ns} SET dn=? WHERE id=?`).bind(Date.now(), x.id), db.prepare(`DELETE FROM qt_sai${ns}_tk WHERE ip=?`).bind(ip)]);
  await dnGhi(db, ns, request, 'Cửa hàng ' + x.ten, 1, 'đăng nhập');
  return { ai: { chu: true, tiem: x }, ck: await tmPhien(db, ns, x) };
}
// việc một cửa hàng gọi được, và cần mục nào; '' = mục nào cũng được. Không có trong hai bảng này thì từ chối
const TM_DOC = { login: '', 'mm-doc': '', 'mm-bac': '', 'kho-ds': '', 'kho-lk-dong': '', 'may-tra': '', 'may-ls': '', 'bh-ds': 'bh', 'bh-xuat': '' };
const TM_GHI = { 'kho-luu': 'kho', 'kho-xoa': 'kho', 'kho-anh': 'kho', 'kho-tra': 'kho', 'kho-lk-luu': 'kho', 'kho-lk-xoa': 'kho', 'kho-lk-ra-huy': 'kho', 'kho-tc': 'dt', 'kho-so': 'dt', 'kho-cd': 'dt', 'kho-dc': 'dt', 'kho-no-luu': '', 'kho-bh-tien': '', 'bh-luu': 'bh', 'bh-huy': 'bh', 'bh-anh': 'bh', 'bh-anh-lai': 'bh', 'bh-xoa': 'bh', pw: '' };
function tmCam(b, ai) {
  const a = String(b.act), can = Object.hasOwn(TM_DOC, a) ? TM_DOC[a] : Object.hasOwn(TM_GHI, a) ? TM_GHI[a] : null;
  if (can === null || (a === 'mm-bac' && b.bac)) return 'Tài khoản cửa hàng không có mục này.';
  if (ai.xem) return Object.hasOwn(TM_DOC, a) || (a === 'bh-anh-lai' && !b.k) ? '' : 'Đang xem số liệu của cửa hàng này, chỉ xem, không sửa được.';
  return can && !tmQ(ai.tiem).includes(can) ? 'Tài khoản này chưa được mở mục này.' : '';
}
async function tmLam(b, request, env, db, ns, ai, ck) {
  const x = ai.tiem, cam = tmCam(b, ai);
  if (cam) return J({ ok: false, err: cam }, 403, ck);
  if (b.act === 'login') return J({ ok: true, ai: { chu: true, tiem: { id: x.id, ten: x.ten, chu: x.chu || '', sdt: x.sdt, q: ai.xem ? TM_QUYEN : tmQ(x) }, ...(ai.xem ? { xem: true } : {}) } }, 200, ck);
  if (b.act === 'pw') {
    const ip = ipCua(request), { phut } = await saiThu(db, ns + '_tk', ip, dnQuen(db, ns, 1)), n = String(b.moi || '').trim();
    if (phut) return J({ ok: false, err: SAI_CHU(phut) }, 429);
    if (await nvPwOk(x, b.cu)) await saiXoa(db, ns + '_tk', ip);
    else { await saiGhi(db, ns + '_tk'); await new Promise((r) => setTimeout(r, 1200)); return J({ ok: false, err: 'Mật khẩu đang dùng chưa đúng' }, 403); }
    if (n.length < 8 || n.length > 60) return J({ ok: false, err: 'Mật khẩu mới phải từ 8 ký tự' }, 400);
    await db.prepare(`UPDATE tiem${ns} SET pw=?, v=v+1 WHERE id=?`).bind(await p2Tao(n), x.id).run();
    return J({ ok: true }, 200, await tmPhien(db, ns, { ...x, v: x.v + 1 }));
  }
  const t = tmNs(ns, x.id);
  // kho dùng chung một máy chủ: một cửa hàng (hay kẻ chiếm được tài khoản đó) không được làm đầy kho của mọi người
  if (Object.hasOwn(TM_GHI, b.act) && donDap('ghi:' + x.id, 120, 60e3)) return J({ ok: false, err: 'Lưu dồn dập quá, chờ một phút rồi làm tiếp.' }, 429, ck);
  if (/^(kho|bh)-anh$/.test(b.act) && b.b64 && !(await dem(db, `qt_sai${ns}_tk`, `anh:${x.id}:${vnNay()}`, TM_ANH_NGAY, 2 * 864e5))) return J({ ok: false, err: `Hôm nay đã lưu đủ ${TM_ANH_NGAY} ảnh, mai lưu tiếp.` }, 429, ck);
  await qtInit(db, t);
  const res = await apiLam(b, env, t, db, { chu: true });
  if (res.ok && Object.hasOwn(TM_GHI, b.act)) { try { await db.prepare(`UPDATE tiem${ns} SET sua=? WHERE id=?`).bind(Date.now(), x.id).run(); } catch {} }
  if (ck) res.headers.append('set-cookie', ck);
  return res;
}
// chủ web: danh sách, tạo, duyệt, khoá, đổi mật khẩu, đẩy Drive ngay
async function tmChu(b, db, ns) {
  const E = (err, st = 400) => J({ ok: false, err }, st), T = `tiem${ns}`;
  if (db.fake) return E('Bản xem thử chưa nối kho dữ liệu. Làm ở trang quản trị thật.');
  await tmInit(db, ns);
  const ds = async () => J({ ok: true, noi: !ns && !!(await slDoc(db)).grt, ds: ((await db.prepare(`SELECT * FROM ${T} ORDER BY tt='cho' DESC, tao DESC LIMIT 500`).all()).results || []).map(tmRa) });
  if (b.act === 'tiem-ds') return ds();
  if (b.act === 'tiem-cho') { const L = (await db.prepare(`SELECT id, ten, chu, sdt, tao, COUNT(*) OVER () AS n FROM ${T} WHERE tt='cho' ORDER BY tao DESC LIMIT 5`).all()).results || []; return J({ ok: true, n: L[0]?.n || 0, ds: L.map(({ n, ...x }) => x) }); }
  const x = b.id ? await tmLay(db, ns, b.id) : null;
  if (b.id && !x) return E('Không thấy cửa hàng này', 404);
  if (b.act === 'tiem-luu') {
    const o = tmO(b), q = TM_QUYEN.filter((k) => Array.isArray(b.q) && b.q.includes(k));
    if (!x && !o.pw && !o.err) o.err = 'Đặt mật khẩu từ 8 ký tự';
    if (o.err) return E(o.err);
    if (!q.length) return E('Chọn ít nhất một mục cho cửa hàng dùng');
    if ((await nvDs(db, ns)).some((z) => z.u === o.sdt)) return E('Số này đang là tên đăng nhập của nhân viên');
    if (!x) return (await tmThem(db, ns, o, 'mo', q)) ? ds() : E(TM_TRUNG);
    const trung = await db.prepare(`SELECT id FROM ${T} WHERE sdt=? AND id<>?`).bind(o.sdt, x.id).first();
    if (trung) return E(TM_TRUNG);
    await db.prepare(`UPDATE ${T} SET ten=?, chu=?, sdt=?, q=?, pw=?, v=v+? WHERE id=?`).bind(o.ten, o.chu, o.sdt, JSON.stringify(q), o.pw ? await p2Tao(o.pw) : x.pw, o.pw ? 1 : 0, x.id).run();
    return ds();
  }
  if (!x) return E('Thiếu cửa hàng');
  if (b.act === 'tiem-tt') {
    // mo = duyệt hoặc mở khoá, khoa = khoá (máy đang đăng nhập bị thoát ngay, số liệu giữ nguyên)
    const mo = b.mo === true;
    await db.prepare(`UPDATE ${T} SET tt=?, v=v+1 WHERE id=?`).bind(mo ? 'mo' : 'khoa', x.id).run();
    return ds();
  }
  if (b.act === 'tiem-xoa') {
    // chỉ bỏ được đăng ký chưa duyệt (chưa có số liệu nào)
    const r = await db.prepare(`DELETE FROM ${T} WHERE id=? AND tt='cho'`).bind(x.id).run();
    return r.meta?.changes ? ds() : E('Cửa hàng này đã có số liệu, chỉ khoá lại được');
  }
  if (b.act === 'tiem-day') {
    if (ns) return E('Google Drive chỉ nối ở trang quản trị thật');
    await db.prepare(`UPDATE ${T} SET day=? WHERE id=?`).bind(Date.now(), x.id).run();
    const g = await tmDay(db, x);
    return g.err ? E(g.err, 502) : ds();
  }
  return E('Thiếu dữ liệu');
}
// ===== 2/1/2027 Thông báo đẩy về điện thoại, máy tính của chủ web (anh Hiếu: "Phải thông báo khi có cửa hàng khác muốn tạo tk") =====
// Chuẩn Web Push (RFC 8291, 8292), không tốn phí, không cần dịch vụ ngoài. Khoá ký tạo ngẫu nhiên, chỉ nằm trong kho (cfg 'bao_k'). Máy nhận nằm ở bảng bao, chỉ chủ web bật được.
const BAO_NOI = /^https:\/\/(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)\//;
const noiCua = (request) => { const c = request.cf || {}, n = S([c.city, c.country !== 'VN' ? c.country : ''].filter(Boolean).join(', '), 60); return n ? ', từ ' + n : ''; };
const noiByte = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
let baoSan = false;
async function baoInit(db) { if (!baoSan) { await db.prepare('CREATE TABLE IF NOT EXISTS bao(ep TEXT PRIMARY KEY, p TEXT, a TEXT, may TEXT, ts INTEGER)').run(); baoSan = true; } }
const baoBoHet = async (db, ns) => { if (ns || db.fake) return; await baoInit(db); await db.prepare('DELETE FROM bao').run(); };
async function baoKhoa(db) {
  let v = await cfgGet(db, '', 'bao_k');
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    await db.prepare(`INSERT OR IGNORE INTO cfg(k,v) VALUES('bao_k',?)`).bind(JSON.stringify({ r: await crypto.subtle.exportKey('jwk', k.privateKey), c: b64u(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))) })).run();
    v = await cfgGet(db, '', 'bao_k');
  }
  return JSON.parse(v);
}
async function baoKhoaTin(x, chu) {
  const ua = unb64u(x.p), auth = unb64u(x.a), salt = crypto.getRandomValues(new Uint8Array(16)), EC = { name: 'ECDH', namedCurve: 'P-256' };
  const cap = await crypto.subtle.generateKey(EC, true, ['deriveBits']), as = new Uint8Array(await crypto.subtle.exportKey('raw', cap.publicKey));
  const chung = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, cap.privateKey, 256);
  const hk = async (ikm, sl, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sl, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const ikm = await hk(chung, auth, noiByte(enc.encode('WebPush: info\0'), ua, as), 32);
  const key = await crypto.subtle.importKey('raw', await hk(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hk(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 12);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, noiByte(enc.encode(chu), new Uint8Array([2]))));
  return noiByte(salt, new Uint8Array([0, 0, 16, 0, as.length]), as, ct);
}
async function baoGui(db, x, tin) {
  const k = await baoKhoa(db), ky = await crypto.subtle.importKey('jwk', k.r, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(enc.encode(JSON.stringify({ aud: new URL(x.ep).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: `https://${MAIN}` })));
  const c = b64u(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, ky, enc.encode(t))));
  const r = await fetch(x.ep, { method: 'POST', redirect: 'manual', headers: { authorization: `vapid t=${t}.${c}, k=${k.c}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' }, body: await baoKhoaTin(x, JSON.stringify(tin)) });
  if (r.status === 404 || r.status === 410) await db.prepare('DELETE FROM bao WHERE ep=?').bind(x.ep).run(); // máy đã gỡ app hoặc tắt thông báo
  return r.status;
}
// gửi tới mọi máy đã bật, chạy nền. loai: cùng loại thì cách nhau ít nhất 1 giờ ('' = gửi luôn)
function baoNen(ctx, db, ns, loai, tua, chu, mo) {
  if (ns || db.fake || !ctx?.waitUntil) return;
  ctx.waitUntil((async () => {
    await baoInit(db);
    const L = (await db.prepare('SELECT * FROM bao ORDER BY ts DESC LIMIT 10').all()).results || [];
    if (!L.length || (loai && !(await dem(db, 'qt_sai', 'bao:' + loai, 1, 36e5)))) return;
    for (const r of await Promise.allSettled(L.map((x) => baoGui(db, x, { t: tua, b: chu, mo })))) if (r.status === 'rejected' || r.value >= 400) console.log('bao loi', String(r.reason || r.value));
  })().catch((e) => console.log('bao loi', String(e))));
}
async function baoLam(b, db, ns, request) {
  const E = (err, st = 400) => J({ ok: false, err }, st);
  if (ns || db.fake) return E('Thông báo chỉ bật được ở trang quản trị thật.');
  await baoInit(db);
  const ep = S(b.ep, 1000), cua = ep ? await db.prepare('SELECT * FROM bao WHERE ep=?').bind(ep).first() : null;
  if (b.act === 'bao-xem') return J({ ok: true, k: (await baoKhoa(db)).c, co: !!cua, n: (await db.prepare('SELECT COUNT(*) AS n FROM bao').first())?.n || 0 });
  if (b.act === 'bao-bat') {
    if (!BAO_NOI.test(ep) || !/^[A-Za-z0-9_-]{86,88}$/.test(b.p || '') || !/^[A-Za-z0-9_-]{20,24}$/.test(b.a || '')) return E('Máy này chưa nhận được thông báo.');
    const u = parseUA(request.headers.get('user-agent'));
    await db.batch([
      db.prepare('INSERT INTO bao(ep,p,a,may,ts) VALUES(?,?,?,?,?) ON CONFLICT(ep) DO UPDATE SET p=excluded.p, a=excluded.a, ts=excluded.ts').bind(ep, b.p, b.a, S([u.dev, u.br].filter(Boolean).join(' · '), 80), Date.now()),
      db.prepare('DELETE FROM bao WHERE ep NOT IN (SELECT ep FROM bao ORDER BY ts DESC LIMIT 10)'),
    ]);
    return J({ ok: true });
  }
  if (b.act === 'bao-tat') { await db.prepare('DELETE FROM bao WHERE ep=?').bind(ep).run(); return J({ ok: true }); }
  if (b.act === 'bao-thu') {
    if (!cua) return E('Máy này chưa bật thông báo.');
    const st = await baoGui(db, cua, { t: 'Thông báo đã bật', b: 'Có cửa hàng xin tài khoản hoặc có người dò mật khẩu là máy này báo ngay.', mo: '' });
    return st < 300 ? J({ ok: true }) : E(`Chưa gửi được thông báo (${st}). Tắt rồi bật lại.`, 502);
  }
  return E('Thiếu dữ liệu');
}
// máy lạ: loại máy và nơi này chưa từng đăng nhập đúng. Lần đầu dùng (nhật ký trống) thì không báo
async function dnLa(db, ns, request) {
  if (ns || db.fake) return '';
  try {
    const cf = request.cf || {}, u = parseUA(request.headers.get('user-agent')), noi = S([cf.city, cf.country].filter(Boolean).join(', '), 60), may = S([u.dev, u.br].filter(Boolean).join(' · '), 80);
    const r = await db.prepare(`SELECT COUNT(*) AS c, SUM(may=? AND noi=?) AS q FROM dn_ls WHERE ok=1 AND ai='Chủ tiệm'`).bind(may, noi).first();
    return r?.c && !r.q ? [may || 'Máy không rõ', noi].filter(Boolean).join(', ') : '';
  } catch { return ''; }
}
// ----- Mỗi cửa hàng một thư mục trong Google Drive của chủ web: Sheet số liệu (để xem), tệp sao lưu JSON (đủ dữ liệu), thư mục Ảnh -----
// Dùng chung quyền Google của mục Sao lưu Drive. Có thay đổi thì vài phút sau tự đẩy, mỗi lượt một cửa hàng và vài ảnh cho nhẹ máy chủ.
const crcB = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc32 = (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = crcB[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zipGoi(tep) { // gói zip không nén, đủ cho tệp .xlsx
  const P = [], D = []; let o = 0;
  for (const [ten, chu] of tep) {
    const n = enc.encode(ten), d = enc.encode(chu), c = crc32(d), dau = (k) => { const h = new DataView(new ArrayBuffer(k ? 46 : 30)); let p = 0; const w = (v, s) => { s === 4 ? h.setUint32(p, v, true) : h.setUint16(p, v, true); p += s; };
      w(k ? 0x02014b50 : 0x04034b50, 4); if (k) w(20, 2); w(20, 2); w(0x800, 2); w(0, 2); w(0, 2); w(0x5c22, 2); w(c, 4); w(d.length, 4); w(d.length, 4); w(n.length, 2); w(0, 2); if (k) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(o, 4); } return new Uint8Array(h.buffer); };
    D.push(dau(1), n); P.push(dau(0), n, d); o += 30 + n.length + d.length;
  }
  const dl = D.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, tep.length, true); e.setUint16(10, tep.length, true); e.setUint32(12, dl, true); e.setUint32(16, o, true);
  const out = new Uint8Array(o + dl + 22); let p = 0; for (const x of [...P, ...D, new Uint8Array(e.buffer)]) { out.set(x, p); p += x.length; }
  return out;
}
// bảng Excel: chữ luôn ghi kiểu chữ (không thành công thức), số ghi kiểu số
function xlsxGoi(bang) {
  const X = (s) => S(s, 2000).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const o = (v, s) => (v == null || v === '' ? '<c/>' : typeof v === 'number' ? `<c s="2"><v>${v}</v></c>` : `<c t="inlineStr"${s ? ' s="1"' : ''}><is><t xml:space="preserve">${X(v)}</t></is></c>`);
  const D = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', K = 'http://schemas.openxmlformats.org/package/2006/';
  return zipGoi([
    ['[Content_Types].xml', `${D}<Types xmlns="${K}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${bang.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${D}<Relationships xmlns="${K}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${D}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${bang.map((b, i) => `<sheet name="${X(b[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${D}<Relationships xmlns="${K}relationships">${bang.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${bang.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${D}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf fontId="1" applyFont="1" xfId="0"/><xf numFmtId="3" applyNumberFormat="1" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...bang.map(([, dau, dong], i) => [`xl/worksheets/sheet${i + 1}.xml`, `${D}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15" baseColWidth="16"/><sheetData><row>${dau.map((v) => o(v, 1)).join('')}</row>${dong.map((r) => `<row>${r.map((v) => o(v)).join('')}</row>`).join('')}</sheetData></worksheet>`]),
  ]);
}
async function tmGom(db, t) {
  await qtInit(db, t); await khoInit(db, t); await bhInit(db, t);
  const r = (await db.batch(['kho', 'bh', 'tc', 'lk', 'no'].map((k) => db.prepare(`SELECT * FROM ${k}${t} ORDER BY id LIMIT 20000`)))).map((x) => x.results || []);
  return { kho: r[0], bh: r[1], tc: r[2], lk: r[3], no: r[4], cd: await cfgGet(db, t, 'kho_cd'), dc: await cfgGet(db, t, 'kho_dc') };
}
function tmBang(d) {
  const tien = (p) => (p == null || p === '' ? null : Math.round(p * 1000)), co = (L) => L.filter((x) => !x.xoa), L1 = (v) => (Array.isArray(v) ? v : []), ngVN = (ts) => (ts ? slNgayVN(ts) : '');
  const K = co(d.kho).map(khoRa).reverse(), lkT = (p) => L1(p.lk).reduce((s, y) => s + (+y.p || 0), 0);
  let cd = []; try { cd = L1(JSON.parse(d.cd || '[]')); } catch {}
  return [
    ['Kho máy', ['Tên máy', 'Bản', 'Màu', 'IMEI', 'SN', 'Pin %', 'Ngoại hình', 'Trạng thái', 'Ngày nhập', 'Mua của ai', 'SĐT người bán', 'Giá nhập', 'Tiền linh kiện', 'Giá định bán', 'Ngày bán', 'Giá bán', 'Lời', 'Khách mua', 'SĐT khách', 'Khách còn nợ', 'Ghi chú'],
      K.map((p) => { const b = p.tt === 'ban' ? p.bn || {} : {}; return [p.n, p.t, p.mau, p.im, p.sn, p.pin, p.ngoai, { con: 'Còn hàng', sua: 'Đang sửa', ban: 'Đã bán', ra: 'Đã rã' }[p.tt] || p.tt, p.ngn, p.nguon, p.nsdt, tien(p.gn), tien(lkT(p)), tien(p.gb), b.ngay, tien(b.p), b.p != null && p.gn != null ? tien(b.p - p.gn - lkT(p)) : null, b.ten, b.sdt, tien(b.no || null), p.ghi]; })],
    ['Phiếu sửa, bảo hành', ['Số phiếu', 'Loại', 'Ngày', 'Khách', 'SĐT', 'Máy', 'IMEI', 'SN', 'Việc', 'Thời hạn', 'Hết hạn', 'Khách trả', 'Tiền linh kiện', 'Ghi chú'],
      co(d.bh).reverse().map((r) => [String(r.id), { ban: 'Bán máy', pk: 'Phụ kiện, linh kiện' }[r.loai] || 'Sửa máy', r.ngay, r.ten, r.sdt, r.may, r.imei, r.sn, r.sua, r.han, r.huy ? 'Đã ngừng' : r.het, tien(r.tien), tien(r.von), r.ghi])],
    ['Thu chi', ['Ngày', 'Thu hay chi', 'Khoản', 'Số tiền', 'Vốn', 'Ghi chú'],
      [...cd.map((x) => [x.tu, x.chu === 'ngay' ? 'Chi cố định mỗi ngày' : 'Chi cố định mỗi tháng', x.t, tien(x.p), null, x.den ? 'Ngừng ' + x.den : '']), ...co(d.tc).reverse().map((x) => [x.ngay, { thu: 'Thu', chi: 'Chi', loi: 'Lời (sổ cũ)' }[x.k] || x.k, x.t, tien(x.p), tien(x.von), x.ghi])]],
    ['Linh kiện', ['Món', 'Nhập', 'Còn', 'Vốn cả lô', 'Ngày nhập', 'Mua ở đâu', 'Bán được', 'Ghi chú'],
      co(d.lk).map(lkRa).reverse().map((x) => [x.t, +x.sl || 0, lkCon(x).sl, tien(x.tv), x.ngay, x.nguon, tien(x.x.filter((y) => y.k === 'ban').reduce((s, y) => s + (+y.p || 0), 0)), x.ghi])],
    ['Khách nợ', ['Ngày', 'Ai nợ', 'SĐT', 'Số nợ', 'Đã trả', 'Còn nợ', 'Ghi chú'],
      co(d.no).map(noRa).reverse().map((x) => { const da = L1(x.tra).reduce((s, y) => s + y.p, 0); return [x.ngay, x.ten, x.sdt, tien(x.p), tien(da), tien(x.p - da), x.ghi]; })],
  ].concat([['Cập nhật', ['Lúc', 'Ghi chú'], [[new Date(Date.now() + H).toISOString().slice(0, 16).replace('T', ' '), 'Trang quản trị tự ghi, chỉ để xem. Sửa trong Sheet sẽ bị ghi đè ở lần sau. Tiền tính bằng đồng.']]]]);
}
// tạo mới hoặc ghi đè một tệp; tệp cũ đã mất hay nằm thùng rác thì tạo lại
async function gTep(tk, id, meta, kieu, bin) {
  const bien = 'tm' + tmMa() + tmMa(), A = { authorization: 'Bearer ' + tk };
  const gui = (i) => fetch(`https://www.googleapis.com/upload/drive/v3/files${i ? '/' + encodeURIComponent(i) : ''}?uploadType=multipart&fields=id,trashed`, { method: i ? 'PATCH' : 'POST', headers: { ...A, 'content-type': 'multipart/related; boundary=' + bien }, body: new Blob([`--${bien}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(i ? {} : meta)}\r\n--${bien}\r\ncontent-type: ${kieu}\r\n\r\n`, bin, `\r\n--${bien}--`]) });
  let r = await gui(id), j = await r.json().catch(() => ({}));
  if (id && (r.status === 404 || (r.ok && j.trashed))) { r = await gui(null); j = await r.json().catch(() => ({})); }
  if (!r.ok || !j.id) throw new Error('Google Drive không nhận tệp (' + r.status + ')');
  return j.id;
}
async function gThuMuc(tk, id, ten, cha) {
  const A = { authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, G = 'https://www.googleapis.com/drive/v3/files';
  if (id) {
    const r = await fetch(`${G}/${encodeURIComponent(id)}?fields=id,name,trashed`, { headers: A }), j = await r.json().catch(() => ({}));
    if (r.ok && !j.trashed) { if (j.name !== ten) await fetch(`${G}/${encodeURIComponent(id)}?fields=id`, { method: 'PATCH', headers: A, body: JSON.stringify({ name: ten }) }); return { id, moi: false }; }
    if (!r.ok && r.status !== 404) throw new Error('Google Drive không mở được thư mục (' + r.status + ')');
  }
  const r = await fetch(`${G}?fields=id`, { method: 'POST', headers: A, body: JSON.stringify({ name: ten, mimeType: 'application/vnd.google-apps.folder', ...(cha ? { parents: [cha] } : {}) }) }), j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error('Google Drive không tạo được thư mục (' + r.status + ')');
  return { id: j.id, moi: true };
}
const TM_ANH_LUOT = 8;
async function tmDay(db, x) {
  let g = tmGg(x), con = 0;
  try {
    const c = await slDoc(db);
    if (!c.grt) throw new Error('Chưa nối Google Drive (mục Sao lưu Drive)');
    const tk = await slToken(c), t = tmNs('', x.id), d = await tmGom(db, t);
    const goc = await gThuMuc(tk, await cfgGet(db, '', 'tm_goc'), 'Quản lý cửa hàng - các tài khoản');
    if (goc.moi) await cfgSet(db, '', 'tm_goc', goc.id).run();
    const th = await gThuMuc(tk, goc.moi ? '' : g.th, `${x.ten} - ${x.sdt}`, goc.id);
    if (th.moi) g = { th: th.id }; // thư mục mới thì tạo lại mọi tệp, ảnh bên trong
    g.sh = await gTep(tk, g.sh, { name: 'Số liệu ' + x.ten, mimeType: 'application/vnd.google-apps.spreadsheet', parents: [th.id] }, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xlsxGoi(tmBang(d)));
    g.js = await gTep(tk, g.js, { name: 'sao-luu.json', mimeType: 'application/json', parents: [th.id] }, 'application/json', enc.encode(JSON.stringify({ v: 1, tao: Date.now(), tiem: { id: x.id, ten: x.ten, sdt: x.sdt, chu: x.chu }, ...d })));
    // ảnh: chỉ thêm ảnh mới theo thứ tự lưu, mỗi lượt vài ảnh, chưa hết thì lượt sau làm tiếp
    let n = TM_ANH_LUOT;
    for (const [bang, cot, moc, ten] of [['kho_anh', 'kho', 'ak', 'may'], ['bh_anh', 'bh', 'ab', 'phieu']]) {
      const L = (await db.prepare(`SELECT rowid AS r, k, ${cot} AS cua, mime FROM ${bang}${t} WHERE rowid>? ORDER BY rowid LIMIT ?`).bind(g[moc] || 0, n + 1).all()).results || [];
      if (L.length > n) con = 1;
      if (L.length && n && !g.an) g.an = (await gThuMuc(tk, '', 'Ảnh', th.id)).id;
      for (const a of L.slice(0, n)) {
        const b = await db.prepare(`SELECT data FROM ${bang}${t} WHERE k=?`).bind(a.k).first();
        if (b?.data) await gTep(tk, null, { name: `${ten}-${a.k}.${(a.mime || '').split('/')[1] || 'jpg'}`, parents: [g.an] }, a.mime || 'image/jpeg', b.data instanceof ArrayBuffer ? b.data : new Uint8Array(b.data));
        g[moc] = a.r; n--;
      }
    }
    g.luc = Date.now(); delete g.err;
  } catch (e) {
    g.err = S(e.message || e, 200); con = 1;
    if (/thu hồi/.test(g.err)) { const c2 = await slDoc(db); if (c2.grt) { delete c2.grt; c2.mat = Date.now(); await slGhi(db, c2); } }
  }
  await db.prepare('UPDATE tiem SET gg=?, con=? WHERE id=?').bind(JSON.stringify(g), con, x.id).run();
  return g;
}
// Pages không có hẹn giờ: ai vào web cũng được dùng làm nhịp. Mỗi phút xem một lần, cửa hàng nào có thay đổi và lần đẩy trước đã quá 5 phút thì đẩy
let tmXem = 0;
async function tmTuDong(db) {
  const now = Date.now(); if (now - tmXem < 60e3) return; tmXem = now;
  await tmInit(db, '');
  const x = await db.prepare(`SELECT * FROM tiem WHERE (sua>=COALESCE(day,0) OR con=1) AND sua IS NOT NULL AND COALESCE(day,0)<? ORDER BY COALESCE(day,0) LIMIT 1`).bind(now - 5 * 60e3).first();
  if (!x || !(await slDoc(db)).grt) return;
  const r = await db.prepare('UPDATE tiem SET day=? WHERE id=? AND COALESCE(day,0)=?').bind(now, x.id, x.day || 0).run();
  if (r.meta?.changes > 0) await tmDay(db, x);
}

// Lớp bảo vệ trình duyệt: chỉ cho chạy mã của chính web (chặn mã lạ chèn quảng cáo tải từ ngoài), không cho trang lạ nhúng web vào khung, v.v.
// Trang quản trị (và trang chủ mở trong khung của trang quản trị, ?qt=1) cần thêm 'unsafe-eval' vì đọc bảng giá bằng eval.
function cspOf(url) {
  const qt = url.pathname.startsWith('/quan-tri') || url.searchParams.get('qt') === '1';
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${qt ? " 'unsafe-eval'" : ''} https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "connect-src 'self' https://cloudflareinsights.com",
    "worker-src 'self' blob:",
    "frame-src 'self'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}
// Khách vào bằng http:// thì chuyển sang https:// để trình duyệt hiện ổ khóa (không còn dấu chấm than "không an toàn")

// ===== 28/12 Sao lưu phiếu và ảnh bảo hành sang Google Drive của chủ tiệm =====
// Mật mã do chủ tiệm đặt trong trang quản trị, chỉ dùng trên trình duyệt: trình duyệt tạo cặp khoá ECDH, khoá riêng được khoá bằng mật mã (PBKDF2 + AES-GCM).
// Máy chủ chỉ giữ khoá công khai, nên tự khoá được tệp mỗi đêm mà không đọc lại được. Mở tệp cần mật mã.
// Pages không có giờ hẹn chạy: lần đầu có người vào web sau 2 giờ sáng (giờ VN) mỗi ngày thì chạy một lần.
const SL_TEN = 'TrungHieuStore-sao-luu-bao-hanh.thsl';
const SL_GG_CB = `https://${MAIN}/api/sl-gg`;
const slB64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const slNgayVN = (t) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
async function slDoc(db) { return jDoc(await cfgGet(db, '', 'sl'), {}); }
const slGhi = (db, o) => cfgSet(db, '', 'sl', JSON.stringify(o)).run();
const slRa = (c) => ({ mk: !!c.pub, gg: !!c.grt, mat: c.mat || 0, gid: c.gid ? String(c.gid).slice(0, 18) + '…' : '', fid: !!c.fid, kq: c.kq || null });
async function slGom(db) {
  await bhInit(db, ''); await khoInit(db, '');
  const kho = (await db.prepare('SELECT * FROM kho ORDER BY id').all()).results || []; // kho máy: chỉ dữ liệu, không kèm ảnh
  const tc = (await db.prepare('SELECT * FROM tc ORDER BY id').all()).results || [];
  const phieu = (await db.prepare('SELECT * FROM bh ORDER BY id').all()).results || [];
  const ds = (await db.prepare('SELECT k, bh, mime, ts, xoa, ai_xoa FROM bh_anh ORDER BY ts').all()).results || [];
  const bufs = [], anh = [];
  for (let i = 0; i < ds.length; i += 15) {
    const ks = ds.slice(i, i + 15).map((x) => x.k);
    const r = (await db.prepare(`SELECT k, data FROM bh_anh WHERE k IN (${ks.map(() => '?').join(',')})`).bind(...ks).all()).results || [];
    const m = new Map(r.map((x) => [x.k, x.data instanceof ArrayBuffer ? new Uint8Array(x.data) : new Uint8Array(x.data || [])]));
    for (const x of ds.slice(i, i + 15)) { const d = m.get(x.k); if (!d) continue; anh.push({ ...x, n: d.length }); bufs.push(d); }
  }
  const dau = new TextEncoder().encode(JSON.stringify({ v: 1, tao: Date.now(), phieu, anh, kho, tc }));
  const tong = 4 + dau.length + bufs.reduce((a, b) => a + b.length, 0), out = new Uint8Array(tong);
  new DataView(out.buffer).setUint32(0, dau.length); out.set(dau, 4);
  let o = 4 + dau.length; for (const b of bufs) { out.set(b, o); o += b.length; }
  return { out, so_phieu: phieu.length, so_anh: anh.length };
}
async function slKhoa(c, data) {
  const pub = await crypto.subtle.importKey('jwk', c.pub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const e = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, e.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, data.out));
  const vo = new TextEncoder().encode(JSON.stringify({ v: 1, tao: Date.now(), so_phieu: data.so_phieu, so_anh: data.so_anh, khoa: c.khoa, epub: await crypto.subtle.exportKey('jwk', e.publicKey), iv: slB64(iv) }));
  const f = new Uint8Array(5 + 4 + vo.length + ct.length);
  f.set(new TextEncoder().encode('THSL1')); new DataView(f.buffer).setUint32(5, vo.length); f.set(vo, 9); f.set(ct, 9 + vo.length);
  return f;
}
async function slToken(c) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: c.gid, client_secret: c.gsec, refresh_token: c.grt, grant_type: 'refresh_token' }) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error(j.error === 'invalid_grant' ? 'Google đã thu hồi quyền ghi Drive, cần bấm Nối Google Drive lại' : 'Không lấy được quyền Google: ' + (j.error || r.status));
  return j.access_token;
}
async function slDay(c, tk, f) {
  const H = { authorization: 'Bearer ' + tk, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': 'application/octet-stream', 'x-upload-content-length': String(f.length) };
  const mo = async (fid) => fid
    ? fetch(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fid)}?uploadType=resumable`, { method: 'PATCH', headers: H, body: '{}' })
    : fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', { method: 'POST', headers: H, body: JSON.stringify({ name: SL_TEN, mimeType: 'application/octet-stream', description: 'Sao lưu phiếu và ảnh bảo hành Trung Hiếu Store. Mở bằng trang quản trị, mục Sao lưu Drive, cần mật mã sao lưu.' }) });
  let r = await mo(c.fid);
  if (c.fid && (r.status === 404 || r.status === 403)) r = await mo(null);
  const loc = r.headers.get('location');
  if (!r.ok || !loc) throw new Error('Drive không nhận tệp (' + r.status + ')');
  const u = await fetch(loc, { method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: f });
  const j = await u.json().catch(() => ({}));
  if (!u.ok || !j.id) throw new Error('Đẩy lên Drive lỗi (' + u.status + ')');
  return j.id;
}
// 31/12: dọn Drive sau mỗi lần sao lưu. Drive giữ bản cũ của tệp sao lưu (tính vào dung lượng), nên chỉ giữ 2 bản mới nhất.
// Tệp trùng tên do chính web tạo (tệp sao lưu, Sổ máy) thì bỏ vào thùng rác, giữ tệp đang dùng. Quyền drive.file chỉ thấy tệp web tạo, không đụng tệp khác của anh.
async function slDon(tk, fid, sheetId) {
  const H = { authorization: 'Bearer ' + tk }, G = 'https://www.googleapis.com/drive/v3/files';
  const kq = { xoa_ban: 0, rac: 0 };
  try {
    const r = await fetch(`${G}/${encodeURIComponent(fid)}/revisions?fields=revisions(id,modifiedTime,keepForever)&pageSize=200`, { headers: H });
    const L = ((await r.json().catch(() => ({}))).revisions || []).sort((a, b) => String(a.modifiedTime).localeCompare(String(b.modifiedTime)));
    for (const v of L.slice(0, Math.max(0, L.length - 2))) { const d = await fetch(`${G}/${encodeURIComponent(fid)}/revisions/${encodeURIComponent(v.id)}`, { method: 'DELETE', headers: H }); if (d.ok) kq.xoa_ban++; }
  } catch {}
  for (const [ten, giu] of [[SL_TEN, fid], ['Sổ máy TrungHieuStore', sheetId]]) {
    if (!giu) continue;
    try {
      const q = `name='${ten.replace(/'/g, "\\'")}' and trashed=false`;
      const r = await fetch(`${G}?q=${encodeURIComponent(q)}&fields=files(id)&pageSize=50`, { headers: H });
      for (const f of (await r.json().catch(() => ({}))).files || []) {
        if (f.id === giu) continue;
        const u = await fetch(`${G}/${encodeURIComponent(f.id)}`, { method: 'PATCH', headers: { ...H, 'content-type': 'application/json' }, body: '{"trashed":true}' });
        if (u.ok) kq.rac++;
      }
    } catch {}
  }
  return kq;
}
async function slChay(db) {
  const c = await slDoc(db), t0 = Date.now();
  let kq;
  try {
    if (!c.pub || !c.khoa) throw new Error('Chưa đặt mật mã sao lưu');
    if (!c.grt) throw new Error('Chưa nối Google Drive');
    const d = await slGom(db), f = await slKhoa(c, d), tk = await slToken(c);
    c.fid = await slDay(c, tk, f);
    let gg = jDoc(await cfgGet(db, '', 'kho_gg'), {});
    const don = await slDon(tk, c.fid, gg.fid);
    kq = { ok: true, ts: t0, kb: Math.round(f.length / 1024), so_phieu: d.so_phieu, so_anh: d.so_anh, don };
  } catch (e) { kq = { ok: false, ts: t0, err: String(e.message || e).slice(0, 200) }; }
  const c2 = await slDoc(db); c2.kq = kq; if (c.fid) c2.fid = c.fid; if (!kq.ok && /thu hồi/.test(kq.err)) { delete c2.grt; c2.mat = kq.ts; } await slGhi(db, c2);
  return kq;
}
let slXem = 0;
async function slTuDong(env) {
  const now = Date.now();
  if (now - slXem < 10 * 60e3) return; slXem = now;
  if (new Date(now + 7 * 3600e3).getUTCHours() < 2) return;
  const db = env.DB, hom = slNgayVN(now), cu = (await cfgGet(db, '', 'sl_ngay')) || '';
  if (cu === hom) return;
  const c = await slDoc(db); if (!c.pub || !c.grt) return;
  // giành lượt chạy: chỉ một yêu cầu đổi được ngày
  await cfgSet(db, '', 'sl_ngay', cu).run();
  const r = await db.prepare(`UPDATE cfg SET v=? WHERE k='sl_ngay' AND v=?`).bind(hom, cu).run();
  if (!(r.meta?.changes > 0)) return;
  await slChay(db);
}
async function slLam(b, db) {
  if (b.act === 'sl-xem') return J({ ok: true, sl: slRa(await slDoc(db)) });
  if (b.act === 'sl-dat') {
    const ok = b.pub && b.pub.kty === 'EC' && b.pub.crv === 'P-256' && !b.pub.d && b.khoa && typeof b.khoa.ct === 'string' && b.khoa.ct.length < 2000;
    if (!ok) return J({ ok: false, err: 'Dữ liệu mật mã lỗi' }, 400);
    const c = await slDoc(db); c.pub = { kty: 'EC', crv: 'P-256', x: String(b.pub.x), y: String(b.pub.y) }; c.khoa = b.khoa; await slGhi(db, c);
    return J({ ok: true, sl: slRa(c) });
  }
  if (b.act === 'sl-gg') {
    const gid = String(b.gid || '').trim(), gsec = String(b.gsec || '').trim();
    if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(gid) || gsec.length < 10 || gsec.length > 200) return J({ ok: false, err: 'Client ID hoặc Client secret chưa đúng' }, 400);
    const c = await slDoc(db), st = slB64(crypto.getRandomValues(new Uint8Array(18))).replace(/[+/=]/g, '');
    c.gid = gid; c.gsec = gsec; c.st = st; c.stt = Date.now(); await slGhi(db, c);
    const u = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: gid, redirect_uri: SL_GG_CB, response_type: 'code', scope: 'https://www.googleapis.com/auth/drive.file', access_type: 'offline', prompt: 'consent', state: st });
    return J({ ok: true, url: u });
  }
  if (b.act === 'sl-chay') { const kq = await slChay(db); return J({ ok: true, kq, sl: slRa(await slDoc(db)) }); }
  if (b.act === 'sl-tat') { const c = await slDoc(db); delete c.grt; delete c.fid; await slGhi(db, c); return J({ ok: true, sl: slRa(c) }); }
  if (b.act === 'sl-khoi-phieu') {
    await bhInit(db, '');
    const cols = ((await db.prepare('PRAGMA table_info(bh)').all()).results || []).map((x) => x.name);
    const ds = Array.isArray(b.ds) ? b.ds.slice(0, 500) : [];
    let n = 0;
    for (const p of ds) {
      const ks = Object.keys(p || {}).filter((k) => cols.includes(k));
      if (!ks.includes('id')) continue;
      const r = await db.prepare(`INSERT OR IGNORE INTO bh(${ks.join(',')}) VALUES(${ks.map(() => '?').join(',')})`).bind(...ks.map((k) => (p[k] == null ? null : typeof p[k] === 'object' ? JSON.stringify(p[k]) : p[k]))).run();
      n += r.meta?.changes || 0;
    }
    return J({ ok: true, them: n });
  }
  if (b.act === 'sl-khoi-kho') {
    await khoInit(db, '');
    let n = 0;
    for (const p of Array.isArray(b.ds) ? b.ds.slice(0, 500) : []) {
      if (!Number.isInteger(p?.id) || typeof p.d !== 'string') continue;
      const co = await db.prepare('SELECT 1 AS c FROM kho_anh WHERE kho=? LIMIT 1').bind(p.id).first(); // ảnh không nằm trong tệp sao lưu: mất cả ảnh thì bỏ danh sách ảnh cũ
      const r = await db.prepare('INSERT OR IGNORE INTO kho(id,imei,tt,d,anh,tao,ts,xoa) VALUES(?,?,?,?,?,?,?,?)').bind(p.id, String(p.imei || ''), String(p.tt || 'con'), p.d, co ? String(p.anh || '[]') : '[]', +p.tao || Date.now(), +p.ts || Date.now(), p.xoa || null).run();
      n += r.meta?.changes || 0;
    }
    return J({ ok: true, them: n });
  }
  if (b.act === 'sl-khoi-anh') {
    await bhInit(db, '');
    const a = b.a || {};
    let bin; try { bin = Uint8Array.from(atob(String(b.b64 || '')), (x) => x.charCodeAt(0)); } catch { return J({ ok: false, err: 'Ảnh lỗi' }, 400); }
    if (!a.k || !bin.length || bin.length > 2e6) return J({ ok: false, err: 'Ảnh lỗi' }, 400);
    const r = await db.prepare('INSERT OR IGNORE INTO bh_anh(k,bh,mime,data,ts,xoa,ai_xoa) VALUES(?,?,?,?,?,?,?)').bind(String(a.k), +a.bh || 0, /^image\/(webp|png|jpeg)$/.test(a.mime) ? a.mime : 'image/jpeg', bin, +a.ts || Date.now(), a.xoa || null, a.ai_xoa || null).run();
    return J({ ok: true, them: r.meta?.changes || 0 });
  }
  return null;
}
async function slGgVe(request, env) {
  // 31/12: cookie phiên chỉ gửi cho /api/gia (và SameSite=Strict không đi theo lượt Google chuyển về), nên ở đây không dựa vào cookie.
  // Chặn giả mạo bằng mã state ngẫu nhiên: chỉ chủ tiệm đã đăng nhập mới tạo được (act sl-gg), dùng một lần, hết hạn sau 30 phút.
  const url = new URL(request.url), db = env.DB;
  const ve = (m) => Response.redirect(`https://${MAIN}/quan-tri/#sl=` + encodeURIComponent(m), 302);
  const c = await slDoc(db), st = url.searchParams.get('state') || '';
  if (!c.st || !sameStr(st, c.st) || Date.now() - (c.stt || 0) > 30 * 60e3) return ve('Phiên nối Google đã cũ, bấm Nối Google Drive lại');
  delete c.st; await slGhi(db, c); // mã state chỉ dùng một lần
  if (url.searchParams.get('error')) return ve('Anh chưa cho phép ghi Drive');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: c.gid, client_secret: c.gsec, redirect_uri: SL_GG_CB, grant_type: 'authorization_code' }) });
  const j = await r.json().catch(() => ({}));
  if (!j.refresh_token) { await slGhi(db, c); return ve('Google chưa cấp quyền (' + (j.error || r.status) + ')'); }
  c.grt = j.refresh_token; delete c.mat; await slGhi(db, c);
  return ve('ok');
}

export default {
  async fetch(request, env, ctx) {
    const res = await handle(request, env, ctx);
    const url = new URL(request.url);
    if (env.DB && url.hostname === MAIN && ctx && ctx.waitUntil) { ctx.waitUntil(slTuDong(env).catch(() => {})); ctx.waitUntil(tmTuDong(env.DB).catch((e) => console.log('day cua hang loi', String(e)))); }
    const hd = new Headers(res.headers);
    // 2/1/2027 anh Hiếu "mỗi lần mở web lại lâu": tệp tĩnh mặc định max-age=0 nên mỗi lần mở, trình duyệt hỏi lại từng tệp (hơn 70 lượt).
    // Tệp có ?v= (sửa tệp là tăng số) giữ 1 năm; ảnh, phông không có ?v= dùng 1 giờ, sau đó vẫn hiện bản cũ ngay trong lúc hỏi lại máy chủ.
    if (res.status === 200 && request.method === 'GET' && !url.pathname.startsWith('/api/')) {
      const cc = hd.get('cache-control') || '', coV = url.searchParams.has('v') && /\.(js|css|webp|png|jpe?g|svg|woff2?|bin|json)$/.test(url.pathname);
      if (url.pathname.startsWith('/quan-tri/')) { if (coV && /\.(js|css)$/.test(url.pathname)) hd.set('cache-control', 'public, max-age=31536000, immutable'); }
      else if (/max-age=0/.test(cc)) {
        if (coV) hd.set('cache-control', 'public, max-age=31536000, immutable');
        else if (/\.(webp|png|jpe?g|gif|svg|ico|woff2?|mp4|bin)$/.test(url.pathname)) hd.set('cache-control', 'public, max-age=3600, stale-while-revalidate=604800');
      }
    }
    if (url.protocol === 'https:') hd.set('strict-transport-security', 'max-age=31536000');
    hd.set('x-content-type-options', 'nosniff');
    hd.set('x-frame-options', 'SAMEORIGIN');
    hd.set('referrer-policy', 'strict-origin-when-cross-origin');
    hd.set('cross-origin-opener-policy', 'same-origin');
    if (url.pathname === '/api/gia' || url.pathname === '/api/bh') hd.set('cross-origin-resource-policy', 'same-origin');
    hd.set('permissions-policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
    if ((hd.get('content-type') || '').includes('text/html')) hd.set('content-security-policy', cspOf(url));
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: hd });
  },
};
async function handle(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && url.hostname !== 'localhost') {
      url.protocol = 'https:';
      url.port = '';
      if (url.hostname !== MAIN && !isPreview(url.hostname)) url.hostname = MAIN;
      return Response.redirect(url.toString(), 301);
    }
    if (url.hostname !== MAIN && url.hostname !== 'localhost' && !isPreview(url.hostname)) {
      url.hostname = MAIN;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    const ns = nsOf(url);
    if (url.pathname === '/api/bh') {
      try { return await bhTra(request, ns ? null : env.DB, ns); } catch (e) { return J({ ok: false, err: 'Lỗi máy chủ, thử lại sau.' }, 500); }
    }
    if (ns) env = Object.assign({}, env, { DB: fakeDB() }); // địa chỉ *.pages.dev chỉ dùng kho giả, không chạm kho thật
    if (url.pathname === '/api/e') {
      const og = request.headers.get('origin'), ipE = ipCua(request);
      // chặn gửi giả hàng loạt: làm sai số khách và làm hết lượt ghi trong ngày của kho
      if (request.method === 'POST' && !ns && (!og || og === url.origin) && !(+request.headers.get('content-length') > 4000) && !donDap('e:' + ipE, 60, 60e3) && !donDap('e:*', 1500, 60e3)) {
        const text = (await request.text()).slice(0, 2000);
        const cf = request.cf || {};
        const vn = { 'Ho Chi Minh': 'TP.HCM', 'Hanoi': 'Hà Nội', 'Ha Noi': 'Hà Nội' };
        const city = [cf.city, cf.region].filter(Boolean).map((x) => vn[x] || x).filter((x, i, a) => a.indexOf(x) === i).join(', ') + (cf.country && cf.country !== 'VN' ? ' (' + cf.country + ')' : '');
        const net = { ip: request.headers.get('cf-connecting-ip') || '', city, isp: ispName(cf.asOrganization) };
        ctx.waitUntil(logEvent(text, request.headers.get('user-agent'), net, env).catch(() => {}));
      }
      return new Response(null, { status: 204 });
    }
    // số liệu khách chỉ xem trong /quan-tri sau khi đăng nhập; link thống kê cũ thôi dùng ở mọi địa chỉ
    if (url.pathname === '/thong-ke' || url.pathname === '/thong-ke/') return Response.redirect(`${url.origin}/quan-tri/`, 302);
    if (url.pathname === '/api/sl-gg' && !ns && env.DB) {
      try { return await slGgVe(request, env); } catch (e) { return Response.redirect(`https://${MAIN}/quan-tri/#sl=` + encodeURIComponent('Lỗi: ' + e.message), 302); }
    }
    if (url.pathname === '/api/gia') {
      try { return await api(request, env, ns, ctx); } catch (e) { console.log('api loi', String(e && e.stack || e)); return J({ ok: false, err: 'Lỗi máy chủ, thử lại sau. Nếu lặp lại, báo Claude kiểm tra.' }, 500); }
    }
    if (url.pathname.startsWith('/quan-tri')) {
      const r = await env.ASSETS.fetch(request);
      const hd = new Headers(r.headers);
      hd.set('x-robots-tag', 'noindex'); hd.set('cache-control', 'no-cache');
      return new Response(r.body, { status: r.status, headers: hd });
    }
    if (/^\/(ph|img|u|pk|dv)\//.test(url.pathname) && request.method === 'GET') {
      try { const r = await serveAnh(url, env, ns); if (r) return r; } catch {}
      if (url.pathname.startsWith('/u/')) return new Response('Không có ảnh', { status: 404 });
    }
    if ((request.method === 'GET' || request.method === 'HEAD') && /(\/|\.html)$/.test(url.pathname)) {
      try { return await servePage(request, env, ns, url); } catch { return env.ASSETS.fetch(request); }
    }
    return env.ASSETS.fetch(request);
}
