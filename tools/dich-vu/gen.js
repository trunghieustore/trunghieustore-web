/* Tạo các trang dịch vụ riêng (SEO) từ bảng giá trong index.html.
   Giá KHÔNG gõ tay ở đây: script mở index.html bằng trình duyệt, đọc đúng hàm types()/FID/BUY của trang chủ.
   Mỗi lần đổi giá trong index.html: chạy  node tools/dich-vu/gen.js  rồi commit cả các thư mục trang dịch vụ + sitemap.xml.
   Cần: node + playwright (require('playwright')). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const SITE = 'https://apple49.id.vn';
const TODAY = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const TEL = '0372659937', TEL_SHOW = '0372 659 937';
const ZALO = 'https://zalo.me/0372659937';
const MAP = 'https://www.google.com/maps/dir/?api=1&destination=32%2F9D%20Phan%20V%C4%83n%20%C4%90%E1%BB%91i%2C%20B%C3%A0%20%C4%90i%E1%BB%83m%2C%20H%C3%B3c%20M%C3%B4n%2C%20TP.HCM';
const ADDR = '32/9D Phan Văn Đối, Bà Điểm, Hóc Môn, TP.HCM';

/* ---------- 1. Đọc dữ liệu giá từ index.html ---------- */
async function extract() {
  const srv = http.createServer((q, r) => {
    let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.end(d); });
  }).listen(0);
  const port = srv.address().port;
  const b = await chromium.launch();
  const pg = await b.newPage();
  // Giá anh sửa trong /quan-tri (lưu ở D1) cũng phải vào trang dịch vụ
  let gia = {};
  try { gia = (await (await fetch(SITE + '/api/gia')).json()).gia || {}; } catch (e) { console.warn('Không đọc được giá đã sửa:', e.message); }
  await pg.addInitScript((g) => { window.GIA_SUA = g; }, gia);
  await pg.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
  await pg.waitForFunction(() => typeof types0 === 'function' && typeof BR === 'object');
  const d = await pg.evaluate(() => {
    const out = { ip: [], ipad: [], and: {}, fid: FID, fidcols: FID_COLS, buy: BUY, thu: {} };
    for (const n in BUY) out.thu[n] = BUY[n][1].map((_, i) => thuGia(n, i ? 'g' + i : '')); // giá máy đẹp từng dung lượng
    const T = (b, m, s) => types0(b, m, s).map((t) => ({ n: t.n, p: t.p, bh: t.bh, t: t.t, from: !!t.from, na: t.na || null, old: t.p ? oldP(t.p, m.n + t.n) : null }));
    const skip = ['khac', 'nuoc', 'loa'];
    const skip2 = ['khac']; // trang riêng từng máy: lấy đủ dịch vụ
    for (const [ser, list] of Object.entries(BR.iphone.series)) for (const m of list) {
      if (!m.n || /Duo/.test(m.n)) continue;
      const o = { n: m.n, ser, fid: m.fid, lcd: m.lcd, s: {}, img: devImg('iphone', m), ecu: ECU[m.n] ?? null };
      for (const s of services('iphone', m)) if (!skip2.includes(s)) o.s[s] = T('iphone', m, s);
      out.ip.push(o);
    }
    for (const [ser, list] of Object.entries(BR.ipad.series)) for (const m of list) {
      const o = { n: m.n, ser, fid: m.fid, s: {}, img: devImg('ipad', m) };
      for (const s of services('ipad', m)) if (!skip2.includes(s)) o.s[s] = T('ipad', m, s);
      out.ipad.push(o);
    }
    for (const b of ['samsung', 'vivo', 'xiaomi', 'oppo', 'realme', 'tablet']) {
      out.and[b] = { n: BR[b].n, ser: {} };
      for (const [ser, list] of Object.entries(BR[b].series))
        out.and[b].ser[ser] = list.filter((m) => !m.other).map((m) => {
          const o = { n: m.n, s: {}, img: devImg(b, m) };
          for (const s of services(b, m)) if (!skip2.includes(s)) o.s[s] = T(b, m, s);
          return o;
        });
    }
    return out;
  });
  await b.close(); srv.close();
  return d;
}

/* ---------- 2. Tiện ích ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vnd = (v) => String(Math.round(v * 1000)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const gk = (v) => v < 1000 ? v + 'k' : Math.floor(v / 1000) + 'tr' + (v % 1000 ? String(v % 1000).padStart(3, '0').replace(/0+$/, '') : '');
/* Giá gạch giống hệt trang chủ (giảm 8–15% theo máy/dịch vụ) */
const offPct = (k) => { let h = 2166136261; for (const c of String(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return 8 + ((h >>> 0) % 8); };
const oldP = (p, k) => Math.round(p / (1 - offPct(k) / 100) / 10) * 10;
const r50 = (v) => Math.round(v / 50) * 50;
const img = (p) => (p ? '/' + p.replace(/^\//, '') : null);
const short = (n) => n.replace(/^iPhone /, '').replace(/^Galaxy /, '');

/* ô giá trong bảng */
function cell(t, opt = {}) {
  if (!t) return '<td class="na">—</td>';
  if (t.p == null) return `<td class="na">${esc(t.na || 'Liên hệ')}</td>`;
  const from = opt.from || t.from;
  const old = opt.noOld ? null : (t.old || null);
  return `<td><b>${from ? '<small>từ </small>' : ''}${vnd(t.p)}đ</b>${old && old > t.p ? `<s>${vnd(old)}đ</s>` : ''}</td>`;
}
const find = (arr, re) => (arr || []).find((t) => re.test(t.n));
const minT = (arr) => { const v = (arr || []).filter((t) => t.p != null); if (!v.length) return arr && arr[0] ? { p: null, na: arr[0].na } : null; const m = v.reduce((a, c) => (c.p < a.p ? c : a)); return { ...m, from: v.length > 1 }; };

function table(cols, rows, opt = {}) {
  /* cols: tiêu đề cột giá; rows: [{n, img, cells:[html td]}] */
  return `<div class="tbl"><table class="pt${cols.length > 2 ? ' c3' : ''}" style="--n:${cols.length}">
<thead><tr><th>${esc(opt.first || 'Đời máy')}</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr><th scope="row">${r.img ? `<img src="${esc(img(r.img))}" alt="${esc(r.n)}" width="34" height="34" loading="lazy" decoding="async">` : '<i class="noimg"></i>'}${MURL[r.n] ? `<a class="ml" href="${MURL[r.n]}">${esc(r.n)}</a>` : `<span>${esc(r.n)}</span>`}</th>${r.cells.map((c, i) => c.replace('<td', `<td data-l="${esc(cols[i])}"`)).join('')}</tr>`).join('\n')}</tbody></table></div>`;
}

/* ---------- 3. Thông tin dùng chung ---------- */
const STORE = {
  '@type': 'MobilePhoneRepair',
  '@id': SITE + '/#store',
  name: 'Trung Hiếu Store',
  alternateName: ['TrungHieuStore', 'Trung Hieu Store', 'Apple49'],
  url: SITE + '/',
  telephone: '+84372659937',
  image: SITE + '/logo-full.png',
  logo: SITE + '/favicon-512.png',
  priceRange: '₫₫',
  address: { '@type': 'PostalAddress', streetAddress: '32/9D Phan Văn Đối, Bà Điểm, Hóc Môn', addressLocality: 'Hóc Môn', addressRegion: 'TP. Hồ Chí Minh', addressCountry: 'VN' },
  areaServed: ['Hóc Môn', 'Bà Điểm', 'Quận 12', 'Củ Chi', 'TP. Hồ Chí Minh'],
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:30', closes: '22:00' }],
  sameAs: ['https://www.facebook.com/share/1CiXipCWGW/', 'https://www.tiktok.com/@trunghieu.apple49', ZALO],
};

const PAGES = []; // {slug, nav, title, ...}
const MURL = {}; // tên máy iPhone -> link trang riêng đời máy
const NAV = [
  ['sua-iphone', 'Sửa iPhone theo đời máy'],
  ['sua-face-id-iphone', 'Sửa Face ID'],
  ['thay-man-hinh-iphone', 'Thay màn hình iPhone'],
  ['thay-pin-iphone', 'Thay pin iPhone'],
  ['ep-kinh-iphone', 'Ép kính, ép cảm ứng'],
  ['sua-camera-iphone', 'Sửa camera iPhone'],
  ['thay-kinh-lung-iphone', 'Thay kính lưng'],
  ['sua-main-iphone', 'Sửa main iPhone'],
  ['thay-chan-sac-iphone', 'Thay chân sạc'],
  ['sua-ipad', 'Sửa iPad'],
  ['sua-samsung', 'Sửa Samsung'],
  ['sua-xiaomi', 'Sửa Xiaomi, Redmi'],
  ['sua-oppo', 'Sửa OPPO'],
  ['sua-vivo', 'Sửa Vivo'],
  ['sua-realme', 'Sửa Realme'],
  ['sua-tablet', 'Sửa máy tính bảng'],
  ['thu-mua-iphone-cu', 'Thu mua iPhone cũ'],
];

const TRACK = `<script>/* Ghi lượt vào và lượt bấm (không lưu thông tin cá nhân) */
(function(){var sid,no=false;try{no=localStorage.getItem("thno")==="1";sid=localStorage.getItem("thsid");if(!sid){sid=Math.random().toString(36).slice(2,12);localStorage.setItem("thsid",sid)}}catch(e){sid="x"+Math.random().toString(36).slice(2,10)}
var mob=0;try{mob=matchMedia("(pointer:coarse)").matches?1:0}catch(e){}
function ref(){try{var h=document.referrer?new URL(document.referrer).hostname.replace(/^www\\./,""):"";return h===location.hostname?"":h}catch(e){return""}}
function send(t,l){if(no||!/apple49\\.id\\.vn$/.test(location.hostname))return;try{var d=JSON.stringify({t:t,l:String(l||"").slice(0,140),s:sid,r:t==="view"?ref():"",m:mob});if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/e",d)))fetch("/api/e",{method:"POST",body:d,keepalive:true})}catch(e){}}
send("view",location.pathname);
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.href,t=/^tel:/.test(h)?"goi":/zalo\\.me/.test(h)?"zalo":/google\\.[a-z.]+\\/maps/.test(h)?"map":/facebook\\.com/.test(h)?"fb":/tiktok\\.com/.test(h)?"tiktok":"";if(!t)return;send(t,"Trang "+document.body.dataset.p)},true);
})();</script>`;

const ICON = {
  call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" fill="currentColor"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7z" fill="#ea4335"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>',
};

function shell(p, main) {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      STORE,
      {
        '@type': 'Service',
        '@id': `${SITE}/${p.slug}/#service`,
        name: p.service,
        serviceType: p.serviceType || p.service,
        description: p.desc,
        url: `${SITE}/${p.slug}/`,
        provider: { '@id': SITE + '/#store' },
        areaServed: STORE.areaServed.map((n) => ({ '@type': 'Place', name: n })),
        ...(p.offers && p.offers.length ? {
          offers: { '@type': 'AggregateOffer', priceCurrency: 'VND', lowPrice: Math.min(...p.offers) * 1000, highPrice: Math.max(...p.offers) * 1000, offerCount: p.offers.length },
        } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trung Hiếu Store', item: SITE + '/' },
          ...(p.parent ? [{ '@type': 'ListItem', position: 2, name: p.parent[1], item: `${SITE}/${p.parent[0]}/` }] : []),
          { '@type': 'ListItem', position: p.parent ? 3 : 2, name: p.crumb, item: `${SITE}/${p.slug}/` },
        ],
      },
      ...(p.faq && p.faq.length ? [{
        '@type': 'FAQPage',
        mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }] : []),
    ],
  };
  const others = NAV.filter(([s]) => s !== p.slug);
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${SITE}/${p.slug}/">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="Trung Hiếu Store">
<meta property="og:url" content="${SITE}/${p.slug}/">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${SITE}${img(p.hero)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/dich-vu.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
${TRACK}
</head>
<body data-p="${esc(p.slug)}">
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Trung Hiếu Store - trang chủ"><img src="/logo-full.png" alt="Trung Hiếu Store" width="900" height="344"></a>
  <a class="tcall" href="tel:${TEL}">${ICON.call}<span>${TEL_SHOW}</span></a>
</div></header>
<nav class="crumb wrap" aria-label="Đường dẫn"><a href="/">Trang chủ</a><span>›</span>${p.parent ? `<a href="/${p.parent[0]}/">${esc(p.parent[1])}</a><span>›</span>` : ''}<span>${esc(p.crumb)}</span></nav>
<main>
<section class="hero wrap">
  <div class="htext">
    <p class="kick">${esc(p.kick)}</p>
    <h1>${p.h1}</h1>
    <p class="lead">${p.lead}</p>
    ${p.from != null ? `<div class="from"><span>Giá ${esc(p.fromLabel || 'chỉ từ')}</span><b>${vnd(p.from)}<small>đ</small></b></div>` : ''}
    <ul class="chips">${p.chips.map((c) => `<li>${c}</li>`).join('')}</ul>
    <div class="cta"><a class="btn call" href="tel:${TEL}">${ICON.call}Gọi ${TEL_SHOW}</a><a class="btn zalo" href="${ZALO}" target="_blank" rel="noopener"><b>Zalo</b>Nhắn Zalo hỏi giá</a></div>
  </div>
  <div class="hpic"><img src="${esc(img(p.hero))}" alt="${esc(p.heroAlt)}" width="420" height="420" fetchpriority="high"></div>
</section>
<p class="wrap tmp"><span class="dot"></span>Giá bên dưới là giá tham khảo tại tiệm, đang cập nhật. Gọi hoặc nhắn Zalo để có giá chính xác cho máy của bạn.</p>
${main}
${p.faq && p.faq.length ? `<section class="wrap blk faq"><h2>Câu hỏi thường gặp</h2>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}
<section class="wrap blk steps"><h2>Sửa tại Trung Hiếu Store như thế nào?</h2><ol>
<li><b>Kiểm tra miễn phí</b><span>Mang máy tới tiệm hoặc nhắn Zalo mô tả lỗi. Tiệm kiểm tra và báo đúng lỗi, đúng giá trước khi làm.</span></li>
<li><b>Sửa lấy liền</b><span>Phần lớn lỗi làm trong ngày, bạn có thể ngồi chờ. Linh kiện rõ loại, rõ giá.</span></li>
<li><b>Bảo hành rõ ràng</b><span>Có bảo hành theo từng dịch vụ, tặng kính cường lực khi sửa tại tiệm. Đóng lại ron chống nước.</span></li>
</ol></section>
<section class="wrap blk more"><h2>Dịch vụ khác tại tiệm</h2><div class="links">${others.map(([s, n]) => `<a href="/${s}/">${esc(n)}</a>`).join('')}<a class="all" href="/">Xem bảng giá đầy đủ tất cả máy →</a></div></section>
<section class="wrap blk store"><h2>Địa chỉ cửa hàng</h2>
  <div class="card"><b>Trung Hiếu Store</b><p>${ADDR}</p><p>Mở cửa 7:30 – 22:00, tất cả các ngày trong tuần</p><p>Điện thoại, Zalo: <a href="tel:${TEL}">${TEL_SHOW}</a></p>
  <div class="cta"><a class="btn map" href="${MAP}" target="_blank" rel="noopener">${ICON.map}Chỉ đường tới tiệm</a><a class="btn ghost" href="/">Bảng giá đầy đủ</a></div></div>
</section>
</main>
<footer class="wrap foot"><img src="/logo-full.png" alt="Trung Hiếu Store" width="900" height="344" loading="lazy"><p><b>Trung Hiếu Store</b> · Mua bán, sửa chữa, thu cũ đổi mới điện thoại, iPad tại Hóc Môn, Bà Điểm, gần Quận 12, Củ Chi.</p><p>Giá trên trang là giá tham khảo, có thể thay đổi theo linh kiện.</p></footer>
<nav class="dock" aria-label="Liên hệ nhanh">
  <a class="d-map" href="${MAP}" target="_blank" rel="noopener">${ICON.map}<span>Chỉ đường</span></a>
  <a class="d-zalo" href="${ZALO}" target="_blank" rel="noopener"><b>Zalo</b><span>Nhắn Zalo</span></a>
  <a class="d-call" href="tel:${TEL}">${ICON.call}<span>Gọi ngay</span></a>
</nav>
</body>
</html>
`;
}

const note = (html) => `<div class="note">${html}</div>`;
const sec = (h2, body, id) => `<section class="wrap blk"${id ? ` id="${id}"` : ''}><h2>${h2}</h2>${body}</section>`;
const prose = (ps) => ps.map(([h, t]) => `<section class="wrap blk prose"><h2>${h}</h2>${[].concat(t).map((x) => `<p>${x}</p>`).join('')}</section>`).join('');

/* ---------- 4. Từng trang ---------- */
function build(d) {
  const ip = d.ip;
  const ipF = ip;
  const priced = (list) => list.filter((x) => x != null && x > 0);

  /* Face ID */
  {
    const G = d.fid, cols = d.fidcols;
    const order = ['X', '11', '12', '13t', '13', '14t', '14', '15t', '15', '16t', '16', '17', '18'];
    const pad = ['p18', 'p20', 'p21', 'p22', 'pm4', 'pm5'];
    const imgOf = (k) => { const m = ip.find((x) => x.fid === k); return m && m.img; };
    const padImg = { p18: 'ph/pd-pro11in3rdgeneration-silver.webp', pm4: 'ph/pd-pro11inm4-spaceblack.webp' };
    const row = (k, im) => ({ n: G[k][0], img: im, cells: G[k][1].map((v, i) => (v == null ? '<td class="na">Liên hệ</td>' : `<td><b>${vnd(v)}đ</b>${`<s>${vnd(oldP(v, G[k][0] + cols[i]))}đ</s>`}</td>`)) });
    const all = priced(order.concat(pad).flatMap((k) => G[k][1]));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'sua-face-id-iphone', crumb: 'Sửa Face ID iPhone, iPad', service: 'Sửa Face ID iPhone, iPad Pro',
      title: `Sửa Face ID iPhone tại Hóc Môn, giá từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Sửa Face ID iPhone X đến 17 Pro Max và iPad Pro tại Bà Điểm, Hóc Môn: lỗi TrueDepth, hồng ngoại, mất Face ID sau rơi, vào nước. Giá từ ${vnd(from)}đ, kiểm tra miễn phí. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Chuyên sâu Apple · Hóc Môn, Bà Điểm',
      h1: 'Sửa Face ID iPhone, iPad Pro tại Hóc Môn',
      lead: 'Face ID không hoạt động, báo “Đã phát hiện sự cố với Face ID”, hay mất Face ID sau khi rơi, vào nước, thay màn? Trung Hiếu Store sửa Face ID cho iPhone X đến iPhone 17 Pro Max và iPad Pro, sửa cả lỗi cụm TrueDepth (chiếu điểm) lẫn hồng ngoại, giữ nguyên camera trước.',
      from, chips: ['Kiểm tra lỗi miễn phí', 'Bảo hành 3 tháng', 'Sửa 30 phút – 1 giờ', 'Tặng kính cường lực'],
      hero: 'ph/fid-15pm.webp', heroAlt: 'Cụm Face ID iPhone 15 Pro Max',
      offers: all,
      main: sec('Bảng giá sửa Face ID iPhone', table(cols, order.map((k) => row(k, imgOf(k))), { first: 'Dòng máy' }) +
        note('Giá theo lỗi: <b>Face ID TrueDepth</b> (cụm chiếu điểm) hay <b>lỗi hồng ngoại, cảm biến</b> (camera hồng ngoại, cảm biến tiệm cận). Tiệm kiểm tra miễn phí để biết máy bị lỗi nào rồi mới báo giá.'), 'bang-gia') +
        sec('Bảng giá sửa Face ID iPad Pro', table(cols, pad.map((k) => row(k, padImg[k] || 'ph/pd-pro11in4thgeneration-silver.webp')), { first: 'Đời iPad' })) +
        prose([
          ['Dấu hiệu iPhone bị lỗi Face ID', ['Máy báo “Không thể kích hoạt Face ID trên iPhone này”, “Đã phát hiện sự cố với Face ID”, mục cài đặt Face ID bị xám, hoặc quét khuôn mặt mãi không nhận. Lỗi hay gặp sau khi rơi máy, máy vào nước, thay màn hình hoặc mở máy ở nơi không chuyên.']],
          ['Sửa Face ID có giữ được camera trước không?', ['Có. Tiệm sửa đúng linh kiện bị lỗi (cụm chiếu điểm hoặc camera hồng ngoại), camera trước vẫn chụp, quay bình thường. Sau khi sửa máy cài lại Face ID như mới, dùng được để mở khoá và thanh toán.']],
        ]),
      faq: [
        ['Sửa Face ID iPhone bao nhiêu tiền?', `Giá sửa Face ID tại Trung Hiếu Store từ ${vnd(from)}đ tuỳ đời máy và lỗi cụm TrueDepth hay hồng ngoại. iPhone X đến 12 khoảng ${gk(G.X[1][0])} đến ${gk(G['12'][1][0])}, iPhone 13 đến 16 từ ${gk(G['13t'][1][0])}. Kiểm tra lỗi miễn phí.`],
        ['Sửa Face ID mất bao lâu?', 'Khoảng 30 phút đến 1 giờ, có thể ngồi chờ lấy liền. Tiệm báo trước thời gian khi nhận máy.'],
        ['iPhone rơi nước mất Face ID có sửa được không?', 'Đa số sửa được. Nên mang máy tới sớm, tắt nguồn và không sạc. Tiệm sấy, vệ sinh miễn phí rồi kiểm tra Face ID.'],
        ['Sửa Face ID có bảo hành không?', 'Có, bảo hành 3 tháng và tặng kính cường lực khi sửa tại tiệm.'],
      ],
    });
  }

  /* Màn hình */
  {
    const rows = ipF.filter((m) => m.s.man).map((m) => {
      const a = m.s.man, lcd = find(a, /LCD/), oled = find(a, /OLED/), zin = find(a, /zin/);
      return { n: m.n, img: m.img, cells: [cell(lcd), oled ? cell(oled) : '<td class="na">—</td>', cell(zin)] };
    });
    const all = priced(ipF.flatMap((m) => (m.s.man || []).map((t) => t.p)));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'thay-man-hinh-iphone', crumb: 'Thay màn hình iPhone', service: 'Thay màn hình iPhone',
      title: `Thay màn hình iPhone tại Hóc Môn, giá từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Bảng giá thay màn hình iPhone 6 đến 17 Pro Max tại Bà Điểm, Hóc Môn: màn LCD, OLED, màn zin tháo máy. Thay lấy liền 30–45 phút, bảo hành đến 9 tháng, tặng cường lực. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Thay lấy liền 30–45 phút',
      h1: 'Thay màn hình iPhone tại Hóc Môn',
      lead: 'Màn iPhone bị vỡ, sọc, chảy mực, đốm đen, liệt cảm ứng hay không lên hình? Tiệm có đủ 3 loại màn cho từng đời iPhone: LCD giá rẻ, OLED đẹp gần như zin và màn zin tháo máy giữ True Tone. Thay lấy liền, ngồi chờ được.',
      from, chips: ['LCD bảo hành 6 tháng', 'OLED bảo hành 9 tháng', 'Zin tháo máy 6 tháng', 'Tặng kính cường lực'],
      hero: 'ph/mh-ip-15.webp', heroAlt: 'Màn hình iPhone 15', offers: all,
      main: sec('Bảng giá thay màn hình iPhone', table(['Màn LCD', 'Màn OLED', 'Màn zin tháo máy'], rows) +
        note('iPhone 6 đến 8, SE, XR, 11 dùng màn LCD gốc nên chỉ có LCD thay thế và màn zin. Máy chưa có giá ghi “Liên hệ”, gọi tiệm để báo giá.'), 'bang-gia') +
        prose([
          ['Nên chọn màn LCD, OLED hay zin?', ['<b>Màn LCD</b> rẻ nhất, viền dày hơn một chút, màu nhạt hơn và hao pin hơn. <b>Màn OLED</b> màu rực, đen sâu, mỏng gần như zin, là lựa chọn cân bằng giữa giá và chất lượng. <b>Màn zin tháo máy</b> là màn Apple chính hãng, giữ True Tone, đẹp như màn gốc.']],
          ['Thay màn có mất dữ liệu, mất Face ID không?', ['Không. Thay màn không đụng tới dữ liệu và Face ID. Tiệm giữ nguyên cụm loa trong, cảm biến và đóng lại ron chống nước như lúc xuất xưởng.']],
        ]),
      faq: [
        ['Thay màn hình iPhone bao nhiêu tiền?', `Tại Trung Hiếu Store thay màn iPhone từ ${vnd(from)}đ tuỳ đời máy và loại màn LCD, OLED hay zin tháo máy. Xem bảng giá chi tiết từng đời ở trên.`],
        ['Thay màn iPhone mất bao lâu?', 'Khoảng 30 đến 45 phút, có thể ngồi chờ lấy liền.'],
        ['Màn thay được bảo hành bao lâu?', 'Màn LCD và màn zin tháo máy bảo hành 6 tháng, màn OLED bảo hành 9 tháng. Tặng kính cường lực.'],
        ['Chỉ vỡ kính, màn vẫn lên hình thì sao?', 'Nên ép kính để giữ màn zin, rẻ hơn thay màn. Xem bảng giá ép kính iPhone.'],
      ],
    });
  }

  /* Pin */
  {
    const rows = ipF.filter((m) => m.s.pin).map((m) => ({ n: m.n, img: m.img, cells: [cell(find(m.s.pin, /nguyên quả/))] }));
    const all = priced(ipF.map((m) => (find(m.s.pin, /nguyên quả/) || {}).p));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'thay-pin-iphone', crumb: 'Thay pin iPhone', service: 'Thay pin iPhone',
      title: `Thay pin iPhone tại Hóc Môn, giá từ ${gk(from)}, bảo hành 12 tháng | Trung Hiếu Store`,
      desc: `Thay pin iPhone 6 đến 16 Pro Max tại Bà Điểm, Hóc Môn, giá từ ${vnd(from)}đ. Pin nguyên quả, thay 20–30 phút, bảo hành 12 tháng lỗi là đổi. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Thay 20–30 phút · Bảo hành 12 tháng',
      h1: 'Thay pin iPhone tại Hóc Môn',
      lead: 'iPhone sụt pin nhanh, tình trạng pin dưới 80%, tự tắt nguồn khi còn pin, máy nóng hay pin phồng đẩy màn? Thay pin nguyên quả tại Trung Hiếu Store, làm nhanh 20–30 phút, bảo hành 12 tháng, lỗi là đổi không mất phí.',
      from, chips: ['Bảo hành 12 tháng', 'Lỗi là đổi', 'Thay 20–30 phút', 'Tặng kính cường lực'],
      hero: 'ph/pin-15pm.webp', heroAlt: 'Pin iPhone 15 Pro Max', offers: all,
      main: sec('Bảng giá thay pin iPhone', table(['Pin nguyên quả'], rows) +
        note('Pin chính hãng Apple hiện <b>tạm hết hàng</b>. Bảo hành 12 tháng cho mọi pin.'), 'bang-gia') +
        prose([
          ['Khi nào nên thay pin iPhone?', ['Khi tình trạng pin (Cài đặt → Pin → Tình trạng pin) dưới 80%, máy báo “Bảo dưỡng”, sạc đầy mà dùng nửa ngày đã hết, hoặc máy tự sập nguồn khi còn 20–30%. Pin phồng làm hở màn cần thay ngay để tránh hư màn.']],
        ]),
      faq: [
        ['Thay pin iPhone bao nhiêu tiền?', `Thay pin iPhone tại Trung Hiếu Store từ ${vnd(from)}đ tuỳ đời máy, bảo hành 12 tháng. Xem giá từng đời ở bảng trên.`],
        ['Thay pin iPhone mất bao lâu?', 'Khoảng 20 đến 30 phút, ngồi chờ lấy liền.'],
        ['Pin thay có bảo hành không?', 'Có, bảo hành 12 tháng, pin lỗi là đổi, không mất phí.'],
      ],
    });
  }

  /* Ép kính + ép cảm ứng */
  {
    const list = ipF.filter((m) => m.s.epkinh);
    const rows = list.map((m) => ({ n: m.n, img: m.img, cells: [cell(find(m.s.epkinh, /Ép kính/)), cell(find(m.s.epkinh, /cảm ứng/))] }));
    const all = priced(list.flatMap((m) => m.s.epkinh.map((t) => t.p)));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'ep-kinh-iphone', crumb: 'Ép kính, ép cảm ứng iPhone', service: 'Ép kính, ép cảm ứng iPhone',
      title: `Ép kính iPhone, ép cảm ứng tại Hóc Môn, giá từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Ép kính màn hình iPhone, ép cảm ứng giữ nguyên màn zin tại Bà Điểm, Hóc Môn. Giá từ ${vnd(from)}đ, làm 2–3 giờ, bảo hành 3 tháng. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Giữ nguyên màn zin của máy',
      h1: 'Ép kính iPhone, ép cảm ứng tại Hóc Môn',
      lead: 'Màn iPhone chỉ vỡ mặt kính, hình vẫn lên đẹp và cảm ứng còn tốt thì không cần thay màn. Ép kính giữ nguyên màn zin, chỉ thay lớp kính ngoài, rẻ hơn nhiều so với thay màn. Cảm ứng liệt, loạn thì ép cảm ứng, vẫn giữ màn hiển thị zin.',
      from, chips: ['Giữ màn zin', 'Bảo hành 3 tháng', 'Làm 2–3 giờ', 'Tặng kính cường lực'],
      hero: 'ph/ek-ip15.webp', heroAlt: 'Ép kính màn hình iPhone 15', offers: all,
      main: sec('Bảng giá ép kính, ép cảm ứng iPhone', table(['Ép kính màn hình', 'Ép cảm ứng'], rows) +
        note('Ép cảm ứng hiện làm cho iPhone X đến 12 Pro Max. Máy hiện “—” là đời đó tiệm chưa nhận ép cảm ứng, nhắn Zalo để được tư vấn thay màn.'), 'bang-gia') +
        prose([
          ['Ép kính khác thay màn thế nào?', ['Ép kính là tách lớp kính vỡ ra và ép kính mới lên chính màn zin của máy, nên màu sắc, độ sáng, True Tone giữ nguyên như cũ. Thay màn là thay cả tấm màn khác. Nếu màn đã sọc, chảy mực, không lên hình thì phải thay màn.']],
        ]),
      faq: [
        ['Ép kính iPhone giá bao nhiêu?', `Ép kính iPhone tại Trung Hiếu Store từ ${vnd(from)}đ tuỳ đời máy, bảo hành 3 tháng.`],
        ['Ép kính mất bao lâu?', 'Khoảng 2 đến 3 giờ.'],
        ['Khi nào cần ép cảm ứng?', 'Khi cảm ứng liệt, loạn, tự bấm hoặc nhảy, nhưng màn vẫn lên hình đẹp.'],
      ],
    });
  }

  /* Camera */
  {
    const list = ipF.filter((m) => m.s.cam);
    const rows = list.map((m) => ({ n: m.n, img: m.img, cells: [cell(find(m.s.cam, /kính camera/)), cell(find(m.s.cam, /cụm camera/)), cell(find(m.s.cam, /camera trước/))] }));
    const all = priced(list.flatMap((m) => m.s.cam.map((t) => t.p)));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'sua-camera-iphone', crumb: 'Sửa camera iPhone', service: 'Sửa camera iPhone, thay kính camera',
      title: `Sửa camera iPhone, thay kính camera tại Hóc Môn từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Sửa camera iPhone rung, mờ, không lấy nét, đen camera; thay kính camera nứt vỡ tại Bà Điểm, Hóc Môn. Thay kính camera từ ${vnd(from)}đ, làm 20–60 phút. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Làm nhanh 20–60 phút',
      h1: 'Sửa camera iPhone, thay kính camera tại Hóc Môn',
      lead: 'Camera iPhone bị rung, mờ, không lấy nét, chụp bị đen, hay kính camera nứt vỡ làm ảnh nhoè? Tiệm thay kính camera riêng từng mắt, thay cụm camera sau hoặc camera trước, làm nhanh trong ngày.',
      from, chips: ['Thay từng mắt kính', 'Cụm camera bảo hành 6 tháng', 'Làm 20–60 phút', 'Tặng kính cường lực'],
      hero: 'ph/cam-15pm.webp', heroAlt: 'Cụm camera sau iPhone 15 Pro Max', offers: all,
      main: sec('Bảng giá sửa camera iPhone', table(['Kính camera (mỗi kính)', 'Cụm camera sau', 'Camera trước'], rows) +
        note('Kính camera tính theo mỗi mắt kính bị vỡ, giữ nguyên cụm camera. Camera rung, mờ, không lấy nét, đen camera thì thay cụm camera sau (bảo hành 6 tháng). Camera trước (selfie) mờ, nhoè, đen thì thay camera trước, bảo hành 6 tháng.'), 'bang-gia'),
      faq: [
        ['Thay kính camera iPhone bao nhiêu tiền?', `Thay kính camera iPhone từ ${vnd(from)}đ mỗi kính, làm 20 đến 30 phút.`],
        ['Camera iPhone bị rung, không lấy nét sửa sao?', 'Thường do cụm camera sau bị hỏng chống rung, cần thay cụm camera. Tiệm kiểm tra miễn phí trước.'],
      ],
    });
  }

  /* Kính lưng */
  {
    const list = ipF.filter((m) => m.s.lung);
    const rows = list.map((m) => ({ n: m.n, img: m.img, cells: [cell(m.s.lung[0])] }));
    const all = priced(list.map((m) => m.s.lung[0].p));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'thay-kinh-lung-iphone', crumb: 'Thay kính lưng iPhone', service: 'Thay kính lưng iPhone bằng máy laser',
      title: `Thay kính lưng iPhone bằng laser tại Hóc Môn từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Thay kính lưng iPhone 8 đến 17 bị nứt, vỡ bằng máy laser tại Bà Điểm, Hóc Môn. Giữ nguyên khung và linh kiện, giá từ ${vnd(from)}đ, làm 1–2 giờ. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Bóc kính bằng máy laser',
      h1: 'Thay kính lưng iPhone tại Hóc Môn',
      lead: 'Mặt lưng iPhone nứt, vỡ, bể góc camera? Tiệm bóc kính vỡ bằng máy laser, không cần thay vỏ, giữ nguyên khung và toàn bộ linh kiện bên trong, lưng mới đẹp như máy mới.',
      from, chips: ['Máy laser chuyên dụng', 'Giữ nguyên khung', 'Làm 1–2 giờ', 'Bảo hành 3 tháng'],
      hero: 'ph/kl-ip-15.webp', heroAlt: 'Kính lưng iPhone 15', offers: all,
      main: sec('Bảng giá thay kính lưng iPhone', table(['Thay kính lưng'], rows), 'bang-gia'),
      faq: [
        ['Thay kính lưng iPhone bao nhiêu tiền?', `Từ ${vnd(from)}đ tuỳ đời máy, làm 1 đến 2 giờ, bảo hành 3 tháng.`],
        ['Thay kính lưng có phải thay vỏ không?', 'Không. Tiệm dùng máy laser bóc kính vỡ, giữ nguyên khung và linh kiện bên trong.'],
      ],
    });
  }

  /* Main */
  {
    const list = ipF.filter((m) => m.s.main);
    const rows = list.map((m) => ({ n: m.n, img: m.img, cells: [cell(find(m.s.main, /cơ bản/)), cell(find(m.s.main, /Không lên nguồn/)), cell(find(m.s.main, /Mất sóng/)), cell(find(m.s.main, /Hư IC/))] }));
    /* mỗi lỗi hiện giá thấp nhất trong các đời máy */
    const faults = list[0].s.main.map((t) => ({ ...t, p: Math.min(...priced(list.map((m) => (m.s.main.find((x) => x.n === t.n) || {}).p))) }));
    const all = priced(list.flatMap((m) => m.s.main.map((t) => t.p)));
    const from = Math.min(...priced(list.map((m) => (find(m.s.main, /cơ bản/) || {}).p)));
    PAGES.push({
      slug: 'sua-main-iphone', crumb: 'Sửa main iPhone', service: 'Sửa main iPhone, thay IC',
      title: `Sửa main iPhone tại Hóc Môn: mất nguồn, mất sóng, treo táo từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Sửa main iPhone tại Bà Điểm, Hóc Môn: không lên nguồn, treo táo, mất sóng, mất wifi, hư IC sạc, IC nguồn, lỗi ổ cứng. Từ ${vnd(from)}đ, đo kiểm miễn phí. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Chuyên sâu main Apple',
      h1: 'Sửa main iPhone tại Hóc Môn',
      lead: 'iPhone không lên nguồn, treo táo, khởi động lại liên tục, mất sóng, mất wifi, nóng máy, không nhận sạc? Đây là lỗi trên main, thế mạnh chuyên sâu của Trung Hiếu Store. Tiệm đo kiểm miễn phí, báo đúng lỗi và giá trước khi sửa.',
      from, fromLabel: 'lỗi cơ bản từ', chips: ['Đo kiểm miễn phí', 'Bảo hành 3 tháng', 'Không sửa được không lấy tiền', 'Tặng kính cường lực'],
      hero: 'ph/mn-ip-15.webp', heroAlt: 'Main iPhone 15', offers: all,
      main: sec('Các lỗi main thường gặp', `<ul class="faults">${faults.map((t) => `<li><span>${esc(t.n)}</span><b>${t.from ? 'từ ' : ''}${vnd(t.p)}đ</b></li>`).join('')}</ul>` +
        note('Giá trên là giá khởi điểm cho lỗi nhẹ. Tiệm đo kiểm main miễn phí rồi báo giá chính xác trước khi làm.')) +
        sec('Bảng giá sửa main, thay IC theo đời máy', table(['Lỗi main cơ bản', 'Không lên nguồn', 'Mất sóng', 'Hư IC (sạc, nguồn, âm thanh…)'], rows), 'bang-gia'),
      faq: [
        ['Sửa main iPhone bao nhiêu tiền?', `Lỗi main cơ bản từ ${vnd(from)}đ. Không lên nguồn, mất sóng, hư IC tuỳ đời máy, xem bảng trên. Tiệm đo kiểm miễn phí và báo giá trước.`],
        ['iPhone không lên nguồn có sửa được không?', 'Đa số sửa được. Mang máy tới để tiệm đo kiểm miễn phí, biết lỗi pin, chân sạc hay main.'],
        ['iPhone treo táo có mất dữ liệu không?', 'Tiệm ưu tiên sửa giữ dữ liệu. Trường hợp lỗi ổ cứng sẽ báo rõ trước khi làm.'],
      ],
    });
  }

  /* Chân sạc */
  {
    const list = ipF.filter((m) => m.s.sac);
    const rows = list.map((m) => ({ n: m.n, img: m.img, cells: [cell(m.s.sac[0])] }));
    const all = priced(list.map((m) => m.s.sac[0].p));
    const from = Math.min(...all);
    const sm = d.and.samsung; const sAll = priced(Object.values(sm.ser).flat().flatMap((m) => (m.s.sac || []).map((t) => t.p)));
    PAGES.push({
      slug: 'thay-chan-sac-iphone', crumb: 'Thay chân sạc iPhone', service: 'Thay chân sạc iPhone, Samsung',
      title: `Thay chân sạc iPhone tại Hóc Môn: sạc không vào, lỏng cáp từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Thay cụm chân sạc iPhone Lightning, Type-C (gồm mic) tại Bà Điểm, Hóc Môn: không nhận sạc, sạc chập chờn, lỏng cáp. Từ ${vnd(from)}đ, làm 30–60 phút, bảo hành 6 tháng. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Làm 30–60 phút · Bảo hành 6 tháng',
      h1: 'Thay chân sạc iPhone tại Hóc Môn',
      lead: 'iPhone cắm sạc không vào, sạc chập chờn, phải cắm nghiêng mới nhận, lỏng cáp hay mic dưới không nghe? Tiệm thay nguyên cụm chân sạc (gồm mic dưới), hết lỗi triệt để, làm nhanh trong ngày.',
      from, chips: ['Gồm cả mic dưới', 'Bảo hành 6 tháng', 'Làm 30–60 phút', 'Tặng kính cường lực'],
      hero: 'ph/cs-ip-15.webp', heroAlt: 'Cụm chân sạc iPhone 15', offers: all,
      main: sec('Bảng giá thay chân sạc iPhone', table(['Cụm chân sạc'], rows) +
        note(`Samsung, Xiaomi, OPPO, Vivo, Realme: thay đầu cắm Type-C từ ${vnd(Math.min(...sAll))}đ, thay cả cụm chân sạc gồm mic tuỳ máy. Xem giá từng máy trên <a href="/">trang bảng giá</a> hoặc <a href="/sua-samsung/">trang sửa Samsung</a>.`), 'bang-gia') +
        prose([['Mẹo trước khi thay chân sạc', ['Lỗ sạc dính bụi, xơ vải cũng làm sạc chập chờn. Tiệm vệ sinh chân sạc miễn phí trước, sạc lại ổn thì không phải thay.']]]),
      faq: [
        ['Thay chân sạc iPhone bao nhiêu tiền?', `Từ ${vnd(from)}đ tuỳ đời máy, gồm cả mic dưới, bảo hành 6 tháng.`],
        ['Thay chân sạc mất bao lâu?', 'Khoảng 30 đến 60 phút.'],
      ],
    });
  }

  /* iPad */
  {
    const pads = d.ipad;
    const rows = pads.map((m) => ({ n: m.n, img: m.img, cells: [cell(minT(m.s.man), { noOld: true }), cell(minT(m.s.epkinh), { noOld: true }), cell(minT(m.s.pin), { noOld: true }), m.fid && d.fid[m.fid] ? (d.fid[m.fid][1][0] != null ? `<td><b>${vnd(d.fid[m.fid][1][0])}đ</b></td>` : '<td class="na">Liên hệ</td>') : '<td class="na">—</td>'] }));
    const all = priced(pads.flatMap((m) => ['man', 'epkinh', 'pin'].flatMap((s) => (m.s[s] || []).map((t) => t.p))));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'sua-ipad', crumb: 'Sửa iPad', service: 'Sửa iPad: thay màn, ép kính, thay pin, Face ID',
      title: `Sửa iPad tại Hóc Môn: thay màn, ép kính, thay pin từ ${gk(from)} | Trung Hiếu Store`,
      desc: `Sửa iPad Gen, mini, Air, Pro tại Bà Điểm, Hóc Môn: thay màn, ép kính cảm ứng, thay pin, sửa Face ID iPad Pro, chân sạc, main. Giá từ ${vnd(from)}đ, kiểm tra miễn phí. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'iPad Gen, mini, Air, Pro',
      h1: 'Sửa iPad tại Hóc Môn',
      lead: 'iPad vỡ kính, liệt cảm ứng, màn sọc, chai pin, không nhận sạc hay iPad Pro mất Face ID? Trung Hiếu Store sửa đủ các dòng iPad Gen, mini, Air, Pro. Kiểm tra miễn phí, báo giá trước khi làm.',
      from, chips: ['Kiểm tra miễn phí', 'Ép kính giữ màn zin', 'Pin bảo hành 12 tháng', 'Tặng kính cường lực'],
      hero: 'ph/pd-pro11inm4-spaceblack.webp', heroAlt: 'iPad Pro 11 M4', offers: all,
      main: sec('Bảng giá sửa iPad', table(['Màn hình', 'Ép kính, cảm ứng', 'Thay pin', 'Face ID'], rows, { first: 'Đời iPad' }) +
        note('“từ” là giá thấp nhất trong các loại linh kiện của đời máy đó. Xem từng loại màn, cảm ứng trên <a href="/">trang bảng giá</a>. Ô “Liên hệ” là đời máy tiệm báo giá theo linh kiện hiện có.'), 'bang-gia'),
      faq: [
        ['Ép kính iPad bao nhiêu tiền?', 'Tuỳ đời iPad, xem cột Ép kính, cảm ứng ở bảng trên. Ép kính giữ nguyên màn zin.'],
        ['Thay pin iPad bảo hành bao lâu?', 'Bảo hành 12 tháng.'],
        ['iPad Pro mất Face ID có sửa được không?', 'Được, tiệm sửa Face ID iPad Pro từ 2018 đến M4. Xem trang sửa Face ID.'],
      ],
    });
  }

  /* Samsung */
  {
    const sm = d.and.samsung;
    const body = Object.entries(sm.ser).map(([ser, list]) => sec(`Giá sửa Samsung ${esc(ser)}`, table(['Thay màn', 'Thay pin', 'Chân sạc'], list.map((m) => ({ n: m.n, img: m.img, cells: [cell(minT(m.s.man), { noOld: true }), cell(minT(m.s.pin), { noOld: true }), cell(minT(m.s.sac), { noOld: true })] }))))).join('');
    const all = priced(Object.values(sm.ser).flat().flatMap((m) => ['man', 'pin', 'sac'].flatMap((s) => (m.s[s] || []).map((t) => t.p))));
    const manAll = priced(Object.values(sm.ser).flat().flatMap((m) => (m.s.man || []).map((t) => t.p)));
    const from = Math.min(...all);
    PAGES.push({
      slug: 'sua-samsung', crumb: 'Sửa điện thoại Samsung', service: 'Sửa điện thoại Samsung',
      title: `Sửa Samsung tại Hóc Môn: thay màn, thay pin, chân sạc | Trung Hiếu Store`,
      desc: `Sửa điện thoại Samsung Galaxy S, Note, Z Fold, Z Flip, A, M tại Bà Điểm, Hóc Môn: thay màn hình từ ${vnd(Math.min(...manAll))}đ, thay pin, chân sạc, ép kính, camera. Kiểm tra miễn phí. Gọi/Zalo ${TEL_SHOW}.`,
      kick: 'Galaxy S, Note, Z, A, M',
      h1: 'Sửa điện thoại Samsung tại Hóc Môn',
      lead: 'Samsung vỡ màn, sọc màn, chai pin, không nhận sạc, camera mờ? Trung Hiếu Store sửa đủ các dòng Galaxy S, Note, Z Fold, Z Flip, A, M. Kiểm tra miễn phí, báo giá trước khi làm.',
      from, chips: ['Kiểm tra miễn phí', 'Màn chính hãng và loại tốt', 'Pin bảo hành 12 tháng', 'Tặng kính cường lực'],
      hero: 'ph/s26u-black.webp', heroAlt: 'Samsung Galaxy S26 Ultra', offers: all,
      main: body + `<p class="wrap note">“từ” là giá loại linh kiện rẻ nhất của máy đó. Xem từng loại và dịch vụ khác (ép kính, camera, kính lưng, main) trên <a href="/">trang bảng giá</a>.</p>`,
      faq: [
        ['Thay màn Samsung bao nhiêu tiền?', `Từ ${vnd(Math.min(...manAll))}đ tuỳ máy và loại màn (chính hãng hoặc thay thế loại tốt). Xem bảng trên.`],
        ['Thay pin Samsung bảo hành bao lâu?', 'Bảo hành 12 tháng.'],
      ],
    });
  }

  /* Thu mua iPhone cũ */
  {
    const list = ip.filter((m) => d.buy[m.n]);
    const rng = (m) => { const [p, g] = d.buy[m.n]; return { a: Math.max(100, r50(p * 0.94)), b: r50(p), g: g[0] }; };
    const gb = (v) => (v >= 1024 ? v / 1024 + 'TB' : v + 'GB');
    const rows = list.map((m) => { const r = rng(m); return { n: m.n, img: m.img, cells: [`<td>${gb(r.g)}</td>`, `<td><b>${vnd(r.a)} – ${vnd(r.b)}đ</b></td>`] }; });
    const top = Math.max(...list.map((m) => rng(m).b));
    PAGES.push({
      slug: 'thu-mua-iphone-cu', crumb: 'Thu mua iPhone cũ', service: 'Thu mua iPhone cũ, điện thoại cũ', serviceType: 'Thu mua điện thoại cũ',
      title: `Thu mua iPhone cũ giá cao tại Hóc Môn, Bà Điểm | Trung Hiếu Store`,
      desc: `Thu mua iPhone cũ, điện thoại cũ, iPad, Samsung giá cao tại Bà Điểm, Hóc Môn. Bảng giá thu tham khảo iPhone 7 đến 17 Pro Max, thu cả máy lỗi, xác máy vỡ. Định giá nhanh qua Zalo ${TEL_SHOW}.`,
      kick: 'Thu cũ đổi mới · Trả tiền ngay',
      h1: 'Thu mua iPhone cũ giá cao tại Hóc Môn',
      lead: 'Cần bán iPhone cũ, đổi máy mới? Trung Hiếu Store thu mua iPhone, iPad, Samsung và các hãng, thu cả máy lỗi, máy vỡ màn, xác máy hư. Định giá nhanh qua Zalo, kiểm máy tại tiệm, trả tiền ngay.',
      from: null, chips: ['Định giá nhanh qua Zalo', 'Trả tiền ngay', 'Thu cả máy lỗi, vỡ', 'Thu cũ đổi mới'],
      hero: 'ph/g16p-deserttitanium.webp', heroAlt: 'iPhone 16 Pro cũ', offers: [],
      main: sec('Bảng giá thu iPhone cũ tham khảo', table(['Bản', 'Giá thu máy đẹp'], rows) +
        note(`Giá cho máy đẹp như mới, bản dung lượng thấp nhất, máy zin chưa sửa. Bản dung lượng cao hơn thu giá cao hơn, bấm vào từng đời để xem. Máy trầy, pin dưới 85%, đã thay màn, lỗi Face ID thì trừ theo tình trạng. Đời cao nhất thu tới khoảng ${gk(top)}. Muốn biết giá chính xác vui lòng gửi ảnh máy qua Zalo hoặc mang tới tiệm.`), 'bang-gia') +
        sec('Thu cả xác máy hư, vỡ', `<p class="ptxt">Máy vỡ màn còn lên nguồn, không lên nguồn, vào nước nặng hay thiếu linh kiện tiệm vẫn thu. Xem giá thu xác từng đời và giá thu Samsung, Xiaomi, OPPO, Vivo, iPad, tablet trên <a href="/#thu-mua">mục Thu mua của trang chủ</a>.</p>`),
      faq: [
        ['Bán iPhone cũ ở Hóc Môn chỗ nào giá tốt?', 'Trung Hiếu Store tại 32/9D Phan Văn Đối, Bà Điểm, Hóc Môn thu mua iPhone cũ giá sát thị trường, đời càng cao thu càng sát giá bán. Gửi ảnh máy qua Zalo để định giá nhanh.'],
        ['Máy bị lỗi, vỡ màn có thu không?', 'Có, tiệm thu cả máy lỗi, máy vỡ màn, xác máy hư.'],
        ['Có thu cũ đổi mới không?', 'Có, tiệm thu máy cũ và trừ thẳng vào máy mới hoặc máy cũ khác bạn muốn mua.'],
      ],
    });
  }
}

/* ---------- 4b. Trang riêng từng đời iPhone (khách tìm "sửa face id 14 pro max giá bao nhiêu") ---------- */
const mslug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* cách khách hay gõ tắt: 14 Pro Max -> 14prm, ip14 prm */
function aliases(n) {
  const s = short(n), out = [];
  if (/Pro Max/.test(s)) { const b = s.replace(' Pro Max', ''); out.push(`${b} PRM`, `${b}prm`, `ip ${b} pro max`); }
  else if (/ Pro$/.test(s)) { const b = s.replace(' Pro', ''); out.push(`${b}pro`, `ip ${b} pro`); }
  else if (/XS Max/.test(s)) out.push('Xs Max', 'ip xsm');
  else out.push(`ip ${s.toLowerCase()}`);
  return out;
}
function buildModels(d) {
  const G = d.fid, cols = d.fidcols;
  const gb = (v) => (v >= 1024 ? v / 1024 + 'TB' : v + 'GB');
  const li = (name, t) => {
    if (!t) return '';
    const price = t.p == null ? `<b class="na">${esc(t.na || 'Liên hệ')}</b>` : t.p === 0 ? '<b>Miễn phí</b>' : `<b>${t.from ? 'từ ' : ''}${vnd(t.p)}đ${t.old && t.old > t.p ? `<s>${vnd(t.old)}đ</s>` : ''}</b>`;
    const bh = t.bh && !/Không áp dụng/.test(t.bh) ? (/^\d/.test(t.bh) ? `Bảo hành ${t.bh}` : t.bh) : '';
    return `<li><span>${esc(name)}${bh ? `<small>${esc(bh)}</small>` : ''}</span>${price}</li>`;
  };
  const one = (m, cfg) => {
    const n = m.n, S = m.s, groups = [], faq = [], offers = [], svc = [];
    const add = (key, h2, items, link, q, label) => {
      const its = items.filter((x) => x && x[1]);
      if (!its.length) return;
      const priced = its.filter(([, t]) => t.p != null && t.p > 0);
      if (key !== 'thu-mua') priced.forEach(([, t]) => offers.push(t.p));
      groups.push({ id: key, h: h2, html: `<section class="wrap blk mg" id="${key}"><h2>${h2} ${esc(n)}</h2><ul class="faults">${its.map(([nm, t]) => li(nm, t)).join('')}</ul>${link ? `<p class="mlink"><a href="${link[0]}">${esc(link[1])} →</a></p>` : ''}</section>` });
      if (label) svc.push(label);
      if (q && priced.length) {
        const lo = Math.min(...priced.map(([, t]) => t.p)), hi = Math.max(...priced.map(([, t]) => t.p));
        faq.push([`${q} ${n} giá bao nhiêu?`, `${q} ${n} tại Trung Hiếu Store (Bà Điểm, Hóc Môn) ${lo === hi ? `giá ${vnd(lo)}đ` : `từ ${vnd(lo)}đ đến ${vnd(hi)}đ`}: ${priced.map(([nm, t]) => `${nm.replace(/ \(.*\)/, '')} ${gk(t.p)}`).join(', ')}. Giá tham khảo, kiểm tra máy miễn phí. Gọi/Zalo ${TEL_SHOW}.`]);
      }
    };
    const L = (slug, txt) => [`/${slug}/`, txt];
    const ip = cfg.kind === 'iphone';
    const rows = (k) => (S[k] || []).map((t) => [t.n, t.p == null && /chính hãng/.test(t.n) ? { ...t, na: 'Tạm hết hàng' } : t]);
    add('man', 'Thay màn hình', rows('man'), ip ? L('thay-man-hinh-iphone', 'Giá thay màn các đời iPhone khác') : null, 'Thay màn hình', 'thay màn');
    if (m.fid && G[m.fid]) {
      const f = G[m.fid][1].map((v, i) => [`Sửa ${cols[i].replace(/^Lỗi/, 'lỗi')}`, v == null ? { p: null, na: 'Liên hệ', bh: '3 tháng' } : { p: v, old: oldP(v, G[m.fid][0] + cols[i]), bh: '3 tháng' }]);
      add('face-id', 'Sửa Face ID', f, L('sua-face-id-iphone', 'Giá sửa Face ID các đời khác'), 'Sửa Face ID', 'sửa Face ID');
    }
    add('pin', 'Thay pin', rows('pin'), ip ? L('thay-pin-iphone', 'Giá thay pin các đời khác') : null, 'Thay pin', 'thay pin');
    add('ep-kinh', 'Ép kính, ép cảm ứng', rows('epkinh').concat(rows('camung')), ip ? L('ep-kinh-iphone', 'Giá ép kính các đời khác') : null, 'Ép kính', 'ép kính');
    add('camera', 'Sửa camera', rows('cam'), ip ? L('sua-camera-iphone', 'Giá sửa camera các đời khác') : null, 'Sửa camera', 'camera');
    add('kinh-lung', 'Thay kính lưng', rows('lung'), ip ? L('thay-kinh-lung-iphone', 'Giá thay kính lưng các đời khác') : null, 'Thay kính lưng', 'kính lưng');
    add('chan-sac', 'Thay chân sạc', rows('sac'), ip ? L('thay-chan-sac-iphone', 'Giá thay chân sạc các đời khác') : null, 'Thay chân sạc', 'chân sạc');
    add('loa', 'Sửa loa, mic, rung', rows('loa'), null, 'Sửa loa', 'loa, mic');
    const coGia = (k) => rows(k).filter(([, t]) => t.p != null);
    add('nut', 'Thay nút, đèn flash', coGia('nut'), null, 'Thay nút', 'nút bấm');
    add('vo', 'Thay vỏ', coGia('vo'), null, 'Thay vỏ', 'vỏ');
    add('vao-nuoc', 'Sửa máy vào nước', rows('nuoc'), null, 'Sửa máy vào nước', 'vào nước');
    add('main', 'Sửa main', rows('main'), ip ? L('sua-main-iphone', 'Giá sửa main các đời khác') : null, 'Sửa main', 'sửa main');
    const bu = d.buy[n];
    if (bu) {
      const [p0, g] = bu, a0 = Math.max(100, r50(p0 * 0.94)), b0 = r50(p0);
      const its = g.slice(0, 4).map((x, i) => { const p = d.thu[n][i]; return [`Bản ${gb(x)}`, { p: r50(p), from: false, na: null, bh: '', lo: Math.max(100, r50(p * 0.94)) }]; });
      groups.push({ id: 'thu-mua', h: 'Thu mua', html: `<section class="wrap blk mg" id="thu-mua"><h2>Thu mua ${esc(n)} cũ</h2><ul class="faults">${its.map(([nm, t]) => `<li><span>${esc(nm)}</span><b>${vnd(t.lo)} – ${vnd(t.p)}đ</b></li>`).join('')}</ul><p class="ptxt" style="margin-top:10px">Giá thu tham khảo cho máy đẹp, zin chưa sửa. Máy trầy, pin dưới 85%, đã thay màn hay lỗi Face ID thì trừ theo tình trạng. Thu cả máy lỗi, vỡ, xác máy. Gửi ảnh máy qua Zalo ${TEL_SHOW} để định giá nhanh, trả tiền ngay.</p>${ip ? '<p class="mlink"><a href="/thu-mua-iphone-cu/">Giá thu các đời iPhone khác →</a></p>' : ''}</section>` });
      svc.push('thu mua máy cũ');
      faq.push([`Thu mua ${n} cũ giá bao nhiêu?`, `Trung Hiếu Store thu ${n} máy đẹp bản ${gb(g[0])} khoảng ${vnd(a0)}đ đến ${vnd(b0)}đ, bản dung lượng cao hơn thu giá cao hơn. Thu cả máy lỗi, vỡ. Định giá qua Zalo ${TEL_SHOW}.`]);
    }
    if (!offers.length && !bu) return null;
    const from = offers.length ? Math.min(...offers) : null;
    const al = cfg.alias ? cfg.alias(n) : [];
    const jump = `<nav class="wrap mjump" aria-label="Chọn dịch vụ">${groups.map((g) => `<a href="#${g.id}">${g.h}</a>`).join('')}</nav>`;
    faq.push([`Sửa ${n} ở đâu tại Hóc Môn?`, `Trung Hiếu Store ở ${ADDR}, mở cửa 7:30 đến 22:00 tất cả các ngày. Kiểm tra miễn phí, báo giá trước khi sửa, tặng kính cường lực khi sửa.`]);
    const url = `${cfg.base}/${mslug(n)}`;
    PAGES.push({
      slug: url, parent: [cfg.base, cfg.parentName], crumb: n,
      service: `Sửa ${n}`, serviceType: cfg.type,
      title: `Bảng giá sửa ${n}: ${svc.slice(0, 3).join(', ')} | Trung Hiếu Store Hóc Môn`,
      desc: `Giá sửa ${n}${al[0] ? ` (${al[0]})` : ''} tại Bà Điểm, Hóc Môn: ${svc.join(', ')}.${from ? ` Giá từ ${vnd(from)}đ,` : ''} kiểm tra miễn phí, tặng cường lực. Gọi/Zalo ${TEL_SHOW}.`,
      kick: al.length ? `${n} · còn gọi ${al.slice(0, 2).join(', ')}` : `${n} · Hóc Môn, Bà Điểm`,
      h1: `Bảng giá sửa ${esc(n)} tại Hóc Môn`,
      lead: `Tất cả giá ${esc(n)} ở một chỗ: ${svc.join(', ')}. Đây là giá tham khảo tại Trung Hiếu Store, Bà Điểm, Hóc Môn. Mang máy tới để kiểm tra miễn phí và báo đúng giá trước khi sửa.`,
      from, chips: ['Kiểm tra miễn phí', 'Báo giá trước khi sửa', 'Tặng kính cường lực', 'Mở cửa 7:30–22:00'],
      hero: m.img || 'logo-full.png', heroAlt: n, offers,
      main: jump + groups.map((g) => g.html).join(''), faq,
    });
    return { n, img: m.img, from, url: `/${url}/` };
  };
  /* iPhone */
  const hub = d.ip.filter((m) => MURL[m.n]).map((m) => one(m, { kind: 'iphone', base: 'sua-iphone', parentName: 'Sửa iPhone', type: 'Sửa điện thoại iPhone', alias: aliases })).filter(Boolean);
  PAGES.push({
    slug: 'sua-iphone', crumb: 'Sửa iPhone', service: 'Sửa iPhone tất cả các đời', serviceType: 'Sửa điện thoại iPhone',
    title: 'Sửa iPhone tại Hóc Môn: bảng giá từng đời máy | Trung Hiếu Store',
    desc: `Bảng giá sửa iPhone theo từng đời, từ iPhone 6 đến 17 Pro Max, tại Bà Điểm, Hóc Môn: thay màn, thay pin, sửa Face ID, ép kính, camera, chân sạc, loa, vào nước, sửa main, thu mua máy cũ. Gọi/Zalo ${TEL_SHOW}.`,
    kick: 'Chuyên sâu Apple · Hóc Môn, Bà Điểm',
    h1: 'Sửa iPhone tại Hóc Môn: chọn đời máy để xem giá',
    lead: 'Bấm vào đời iPhone của bạn để xem toàn bộ giá của máy đó: màn hình, pin, Face ID, ép kính, camera, kính lưng, chân sạc, loa, vào nước, main và giá thu mua máy cũ.',
    from: Math.min(...hub.filter((h) => h.from).map((h) => h.from)), chips: ['Kiểm tra miễn phí', 'Sửa lấy liền', 'Tặng kính cường lực', 'Mở cửa 7:30–22:00'],
    hero: 'ph/g16p-deserttitanium.webp', heroAlt: 'Sửa iPhone tại Hóc Môn', offers: hub.filter((h) => h.from).map((h) => h.from),
    main: sec('Chọn đời iPhone', grid(hub), 'chon-may'),
    faq: [['Sửa iPhone ở Hóc Môn chỗ nào uy tín?', `Trung Hiếu Store ở ${ADDR}, chuyên sâu iPhone (main, Face ID, camera), kiểm tra miễn phí, báo giá trước khi sửa, bảo hành rõ ràng. Gọi/Zalo ${TEL_SHOW}.`]],
  });
  /* iPad: trang riêng nằm dưới /sua-ipad/ */
  const pads = d.ipad.map((m) => one(m, { kind: 'ipad', base: 'sua-ipad', parentName: 'Sửa iPad', type: 'Sửa máy tính bảng iPad' })).filter(Boolean);
  /* Samsung: trang riêng nằm dưới /sua-samsung/ */
  const sams = Object.values(d.and.samsung.ser).flat().map((m) => one(m, { kind: 'samsung', base: 'sua-samsung', parentName: 'Sửa Samsung', type: 'Sửa điện thoại Samsung', alias: (n) => [`Samsung ${short(n)}`, `SS ${short(n)}`] })).filter(Boolean);
  for (const [slug, list, h] of [['sua-ipad', pads, 'Chọn đời iPad để xem đủ giá'], ['sua-samsung', sams, 'Chọn máy Samsung để xem đủ giá']]) {
    const pg = PAGES.find((p) => p.slug === slug);
    pg.main += sec(h, grid(list), 'chon-may');
  }
  /* Các hãng Android còn lại + máy tính bảng: trang chung từng hãng + trang riêng từng máy */
  const BRANDS = {
    xiaomi: ['Xiaomi, Redmi', 'Xiaomi, Redmi, POCO', 'Sửa điện thoại Xiaomi'],
    oppo: ['OPPO', 'OPPO Find, Reno, A, F', 'Sửa điện thoại OPPO'],
    vivo: ['Vivo', 'Vivo X, V, Y, S', 'Sửa điện thoại Vivo'],
    realme: ['Realme', 'Realme số, GT, C, Note', 'Sửa điện thoại Realme'],
    tablet: ['máy tính bảng', 'Samsung Tab, Xiaomi Pad, Lenovo, OPPO Pad, Huawei', 'Sửa máy tính bảng'],
  };
  for (const [b, [nm, lines, type]] of Object.entries(BRANDS)) {
    const o = d.and[b]; if (!o) continue;
    const base = `sua-${b}`, parentName = `Sửa ${nm}`;
    const secs = Object.entries(o.ser).map(([ser, list]) => [ser, list.map((m) => one(m, { kind: b, base, parentName, type, alias: b === 'tablet' ? null : (n) => [`${o.n} ${n}`.replace(/^(\w+) \1 /i, '$1 ')] })).filter(Boolean)]).filter(([, l]) => l.length);
    const all = secs.flatMap(([, l]) => l).filter((h) => h.from);
    PAGES.push({
      slug: base, crumb: parentName, service: `Sửa ${nm}`, serviceType: type,
      title: `Sửa ${nm} tại Hóc Môn: bảng giá thay màn, pin, chân sạc từng máy | Trung Hiếu Store`,
      desc: `Bảng giá sửa ${nm} (${lines}) tại Bà Điểm, Hóc Môn: thay màn, thay pin, ép kính, camera, chân sạc, loa, vào nước, sửa main, thu mua máy cũ. Kiểm tra miễn phí. Gọi/Zalo ${TEL_SHOW}.`,
      kick: lines, h1: `Sửa ${nm} tại Hóc Môn`,
      lead: `Bấm vào máy ${nm} của bạn để xem đủ giá: màn hình, pin, ép kính, camera, chân sạc, loa, vào nước, main và giá thu mua. Kiểm tra miễn phí, báo giá trước khi sửa.`,
      from: all.length ? Math.min(...all.map((h) => h.from)) : null,
      chips: ['Kiểm tra miễn phí', 'Pin bảo hành 12 tháng', 'Tặng kính cường lực', 'Mở cửa 7:30–22:00'],
      hero: (secs[0] && secs[0][1].find((h) => h.img) || {}).img || 'logo-full.png', heroAlt: `Sửa ${nm}`, offers: all.map((h) => h.from),
      main: secs.map(([ser, l]) => sec(`${esc(/^Dòng|^Realme|^Redmi|^Xiaomi|^Samsung|^OPPO|^Lenovo|^Huawei/.test(ser) ? ser : nm + ' ' + ser)}`, grid(l))).join(''),
      faq: [[`Sửa ${nm} ở Hóc Môn ở đâu?`, `Trung Hiếu Store ở ${ADDR}, sửa đủ các dòng ${lines}. Kiểm tra miễn phí, báo giá trước khi sửa. Gọi/Zalo ${TEL_SHOW}.`]],
    });
  }
}
const grid = (list) => `<div class="mgrid">${list.map((h) => `<a href="${h.url}">${h.img ? `<img src="${esc(img(h.img))}" alt="${esc(h.n)}" width="56" height="56" loading="lazy" decoding="async">` : ''}<span>${esc(h.n)}</span>${h.from ? `<small>từ ${gk(h.from)}</small>` : '<small>Xem giá</small>'}</a>`).join('')}</div>`;

/* ---------- 5. Ghi file ---------- */
(async () => {
  const d = await extract();
  for (const m of d.ip) MURL[m.n] = `/sua-iphone/${mslug(m.n)}/`;
  for (const m of d.ipad) MURL[m.n] = `/sua-ipad/${mslug(m.n)}/`;
  for (const [b, o] of Object.entries(d.and)) for (const m of Object.values(o.ser).flat()) MURL[m.n] = `/sua-${b}/${mslug(m.n)}/`;
  build(d);
  buildModels(d);
  for (const p of PAGES) {
    const dir = path.join(ROOT, p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), shell(p, p.main));
  }
  // sitemap
  // mỗi địa chỉ chỉ ghi 1 lần (máy có dấu "+" trùng trang với máy thường)
  const urls = [['', '1.0', 'weekly'], ['bao-hanh/', '0.6', 'monthly']].concat([...new Set(PAGES.map((p) => p.slug))].map((s) => [s + '/', '0.8', 'weekly']));
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr, cf]) => `  <url>
    <loc>${SITE}/${u}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${cf}</changefreq>
    <priority>${pr}</priority>
  </url>`).join('\n')}
</urlset>
`);
  console.log('Đã tạo', PAGES.length, 'trang:', PAGES.map((p) => '/' + p.slug + '/').join(' '));
})().catch((e) => { console.error(e); process.exit(1); });
