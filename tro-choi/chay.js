'use strict';
/* =====================================================================
   Chế độ 2: THỢ SỬA BAY
   Camera trước ở nửa trên (soi gương, vẽ khung xương 2 tay), game chạy ngang ở nửa dưới.
   Dây con rối nối đầu ngón tay với thợ sửa: nâng/hạ tay = bay lên/xuống.
   Cử chỉ = kỹ năng: ☝️ bắn ốc · 👍 khiên kính cường lực · 🤘 máy khò · 🖐🖐 (hoặc 4 ngón) nam châm.
   Dùng chung với index.html: S, save, rankOf, RANKS, PHONES, BRAND_COL, HAND, video, ctx, W, H, DPR, sfx, toast, show...
   ===================================================================== */
(() => {
  const SKILLS = [
    {k:'shoot',  ic:'🔩', n:'Bắn ốc',   g:'☝️',   cd:.26},
    {k:'shield', ic:'🛡️', n:'Khiên',    g:'👍',   cd:9,  dur:3.5},
    {k:'blast',  ic:'🔥', n:'Máy khò',  g:'🤘',   cd:5},
    {k:'magnet', ic:'🧲', n:'Nam châm', g:'🖐', cd:13, dur:5},
  ];
  const PARTS = ['🔋', '📱', '🔩', '💾', '🔌', '📷'];
  const SIGNS = ['SỬA ĐT', 'ÉP KÍNH', 'THAY PIN', 'APPLE49', 'PHỤ KIỆN', 'THU MUA', 'SỬA MAIN', 'FACE ID'];
  const TIPS = ['🤏 Chụm rồi bật mở ngón cái + trỏ = NHẢY (2 lần = nhảy đôi)', 'Vật cản THẤP: nhảy qua · vật cản CAO: đứng yên chạy dưới', 'Thợ sửa tự bắn ốc khi có vật cản', 'Tay còn lại: 👍 khiên · 🤘 máy khò · 🖐 nam châm', 'Hoặc chạm nút chiêu ở góc dưới', 'Càng chạy lâu càng nhanh!'];
  let R = null; // trạng thái lượt chơi
  // Thang nhiệm vụ: làm xong trong 1 lượt chạy → nhận máy, lên dần tới iPhone 18 Pro Max
  // k: dist = chạy được m · coin = nhặt xu · smash = phá vật cản · clean = chạy m không bị trúng · boss = hạ trùm
  const MIS = [
    {k:'dist',  n:200,  t:'Chạy được 200 m',              p:'iPhone 6s'},
    {k:'coin',  n:20,   t:'Nhặt 20 xu',                   p:'iPhone 7'},
    {k:'smash', n:5,    t:'Phá 5 vật cản',                p:'iPhone 8 Plus'},
    {k:'dist',  n:400,  t:'Chạy được 400 m',              p:'iPhone X'},
    {k:'clean', n:250,  t:'Chạy 250 m không bị trúng',    p:'iPhone XR'},
    {k:'boss',  n:1,    t:'Hạ 1 Trùm Hàng Dựng',          p:'iPhone 11'},
    {k:'coin',  n:60,   t:'Nhặt 60 xu',                   p:'iPhone 12'},
    {k:'dist',  n:800,  t:'Chạy được 800 m',              p:'iPhone 13'},
    {k:'smash', n:25,   t:'Phá 25 vật cản',               p:'iPhone 14 Pro'},
    {k:'clean', n:500,  t:'Chạy 500 m không bị trúng',    p:'iPhone 15 Pro Max'},
    {k:'boss',  n:2,    t:'Hạ 2 Trùm trong 1 lượt',       p:'iPhone 16 Pro Max'},
    {k:'dist',  n:1500, t:'Chạy được 1.500 m',            p:'iPhone 17 Pro Max'},
    {k:'dist',  n:2500, t:'Chạy được 2.500 m',            p:'iPhone 18 Pro Max'},
  ];
  window.RUN_MIS = MIS;
  const misNow = () => MIS[S.mis || 0] || null;
  function misVal(M) {
    const m = Math.floor(R.dist / 50);
    return M.k === 'dist' ? m : M.k === 'coin' ? R.coins : M.k === 'smash' ? R.smash : M.k === 'boss' ? R.bosses : Math.floor((R.dist - R.lastHit) / 50);
  }
  function checkMission() {
    const M = misNow(); if (!M || misVal(M) < M.n) return;
    const i = S.mis || 0, bonus = 30 + i * 20;
    S.mis = i + 1; S.tu = (S.tu || []).concat(M.p); S.coin += bonus; save();
    R.gotPrizes.push(M.p);
    toast(`🎁 Nhiệm vụ xong! Nhận ${M.p} (+${bonus}🪙)`, 2600); sfx('up');
    fxText(R.L.cx + R.L.cs * 2, R.y - R.L.cs * 1.6, '🎁 ' + M.p, '#ffd23f'); burst(R.L.cx, R.y, '#ffd23f', 24);
    // nhiệm vụ "không bị trúng" mới tính lại từ bây giờ
    R.lastHit = R.dist;
  }
  // Độ nhạy bay: quãng tay cần di chuyển (tính theo chiều cao khung camera)
  // Điều khiển bằng độ mở ngón cái ↔ ngón trỏ (so với cỡ bàn tay): span = độ mở cần để bay cao hết cỡ
  const SENS = [{n:'Vừa', span:1}, {n:'Nhạy', span:.7}, {n:'Rất nhạy', span:.45}];
  const PINCH0 = .22; // chụm hẳn (dưới mức này = chạy dưới đất)
  let sens = 1; try { const v = localStorage.getItem('th_sens'); if (v !== null) sens = Math.max(0, Math.min(2, +v || 0)); } catch (e) {}
  // độ mở 0..1 của 1 bàn tay: khoảng cách đầu ngón cái - đầu ngón trỏ chia cho cỡ lòng bàn tay
  function pinchOpen(lm) {
    const vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const d = (a, b) => Math.hypot((a.x - b.x) * vw, (a.y - b.y) * vh);
    const o = d(lm[4], lm[8]) / (d(lm[0], lm[9]) || 1);
    return clamp((o - PINCH0) / SENS[sens].span, 0, 1);
  }
  // Ô chọn độ nhạy (màn thử tay + màn tạm dừng)
  function sensUI() {
    document.querySelectorAll('.sensRow').forEach(row => {
      row.innerHTML = '<span>Độ nhạy bay:</span>' + SENS.map((o, i) => `<button type="button" data-s="${i}" class="${i === sens ? 'on' : ''}">${o.n}</button>`).join('');
      row.querySelectorAll('button').forEach(b => b.onclick = () => { sens = +b.dataset.s; try { localStorage.setItem('th_sens', sens); } catch (e) {} sensUI(); });
    });
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FONT = () => getComputedStyle(document.body).fontFamily;
  let fontCache = null;
  const F = (w, px) => `${w} ${px}px ${fontCache || (fontCache = FONT())}`;

  // Emoji vẽ sẵn ra ảnh nhỏ cho nhanh
  const EMO = new Map();
  function emo(e, size, x, y, rot) {
    const s = Math.max(8, Math.round(size)), key = e + '|' + s;
    let c = EMO.get(key);
    if (!c) {
      c = document.createElement('canvas'); const px = Math.ceil(s * 1.5 * DPR); c.width = c.height = px;
      const k = c.getContext('2d'); k.scale(DPR, DPR); k.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(e, s * .75, s * .8);
      EMO.set(key, c);
    }
    if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c, -s * .75, -s * .75, s * 1.5, s * 1.5); ctx.restore(); }
    else ctx.drawImage(c, x - s * .75, y - s * .75, s * 1.5, s * 1.5);
  }
  // vùng an toàn (tai thỏ / thanh home) đọc 1 lần mỗi khi đổi cỡ
  const SA = {t:0, b:0}, saEl = document.createElement('div');
  saEl.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.appendChild(saEl);
  const readSA = () => { const c = getComputedStyle(saEl); SA.t = parseFloat(c.paddingTop) || 0; SA.b = parseFloat(c.paddingBottom) || 0; };
  readSA();
  addEventListener('resize', () => { EMO.clear(); readSA(); fontCache = null; });
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  /* ---------------- Bố cục ---------------- */
  function lay() {
    const cam = R.mode === 'cam';
    const camH = cam ? Math.round(H * (W > H ? .48 : .5)) : 0; // nửa trên = camera trước trực tiếp
    const camW = cam ? Math.min(W, Math.round(camH * 16 / 9)) : 0;
    const gy = cam ? camH + 6 : 0, gh = H - gy, hudY = cam ? gy : SA.t;
    const cs = clamp(Math.min(gh * .12, W * .11), 26, 64);                 // cỡ nhân vật
    const ground = gy + gh * .82;
    // vùng bay gọn: chỉ ~45% chiều cao game phía trên mặt đất (đỡ phải nâng hạ tay nhiều)
    const top = Math.max(gy + (cam ? 96 : 102 + SA.t) + cs * .6, ground - gh * .45);
    return {hudY, cam, camH, camW, camX:(W - camW) / 2, gy, gh, cs, ground, top, cx: Math.min(W * .22, 260), sc: clamp(Math.min(gh, W) / 480, .6, 1.4)};
  }

  /* ---------------- Bắt đầu / kết thúc ---------------- */
  function startRun(mode) {
    const r = rankOf(S.xp);
    R = {on:true, paused:false, mode, rank:r, t:0, dist:0, lives:5 + upg('heart'), maxLives:5 + upg('heart'), inv:0,
         coins:0, parts:0, phones:0, bosses:0, newModels:[], ents:[], bul:[], fx:[], cd:{shoot:0, shield:0, blast:0, magnet:0},
         shieldT:0, magnetT:0, spawnT:1.2, phoneT:5, nextBoss:450, boss:null, y:null, ty:null, vyAnim:0, shake:0,
         smash:0, lastHit:0, gotPrizes:[], touchY:null, kb:{up:0, down:0}, autoShoot: mode !== 'cam', tip:0, tipT:0};
    running = false; lastGame = 'run'; hideRunVid();
    show(null); $('hud').hidden = true; $('tools').hidden = true; $('camBox').style.display = 'none';
    R.L = lay(); R.y = R.ty = R.L.ground - R.L.cs * .9;
    toast(mode === 'cam' ? '🤏 Chụm rồi bật mở ngón cái + trỏ để NHẢY' : '👆 Chạm màn hình để nhảy (chạm 2 lần = nhảy đôi)', 2600);
  }
  function hideRunVid() { const rv = $('runVid'); rv.style.display = 'none'; rv.dataset.box = ''; }
  function endRun() {
    if (!R || !R.on) return;
    R.on = false; hideRunVid();
    const m = Math.floor(R.dist / 50);
    const xp = Math.round((m * .5 + R.parts * 2 + R.phones * 15 + R.bosses * 150) * (R.mode === 'cam' ? 1.5 : 1));
    const coins = Math.round(R.coins * (1 + .2 * upg('sign')));
    const before = rankOf(S.xp);
    S.xp += xp; S.coin += coins; S.fixed += R.phones;
    const newBest = m > (S.runBest || 0); if (newBest) S.runBest = m;
    save();
    const after = rankOf(S.xp);
    endLabels(['Mét bay được', 'Linh kiện nhặt', 'Trùm đã hạ']);
    $('eTitle').textContent = newBest && m > 0 ? '🎉 Kỷ lục bay mới!' : 'Thợ sửa đã kiệt sức!';
    $('eScore').textContent = fmt(m) + ' m'; $('eFix').textContent = R.parts; $('eCombo').textContent = R.bosses;
    $('eXp').textContent = '+' + fmt(xp); $('eCoin').textContent = '+' + fmt(coins); $('eBest').textContent = fmt(S.runBest || 0) + ' m';
    let up = '';
    if (after > before) { up = `<div class="up">${RANKS[after].ic}</div><p class="sub"><b style="color:var(--gold)">LÊN CẤP: ${RANKS[after].n}!</b><br>${RANKS[after].u}</p>`; setTimeout(() => sfx('up'), 300); }
    if (R.gotPrizes.length) up += `<div class="up">🎁</div><p class="sub"><b style="color:var(--gold)">Nhận thưởng: ${R.gotPrizes.join(', ')}</b></p>`;
    if (R.newModels.length) up += `<p class="sub">📚 Mẫu máy mới: <b>${R.newModels.slice(0, 4).join(', ')}${R.newModels.length > 4 ? '…' : ''}</b></p>`;
    $('eUp').innerHTML = up;
    rankHTML('e'); show('sEnd');
  }
  function pauseRun() { if (!R || !R.on || R.paused) return; R.paused = true; show('sPause'); }

  runHook = {
    on: () => !!(R && R.on),
    frame(dt) {
      if (!R.paused) update(dt);
      // máy vẽ không kịp (dưới ~45 hình/giây trong 1,5 giây) → giảm độ nét canvas một nấc
      R.slow = (R.slow || 0) * .97 + (dt > 1 / 45 ? 1 : 0) * .03; R.fr = (R.fr || 0) + 1;
      if (R.fr > 90 && R.slow > .5 && DPR_CAP > 1.25) { DPR_CAP = Math.max(1.25, Math.min(DPR, DPR_CAP) - .25); resize(); EMO.clear(); R.fr = 0; R.slow = 0; }
      draw();
    },
    resume() { R.paused = false; },
    quit() { endRun(); },
    again() { startRun(R ? R.mode : 'touch'); },
    state: () => R, // để thử nghiệm
    shareText: RK => `Mình vừa bay ${fmt(Math.floor(R.dist / 50))} m, hạ ${R.bosses} Trùm Hàng Dựng, cấp "${RK.n}" trong game Thợ Sửa Bay của TrungHieuStore! Điều khiển bằng 2 tay qua camera, chơi thử:`,
  };
  window.startRun = startRun;
  sensUI();
  // Menu: phần thưởng kế tiếp + màn tủ máy
  function misMenu() {
    const i = S.mis || 0, M = MIS[i];
    $('mMis').textContent = M ? `· tiếp: ${M.p} (${i}/${MIS.length})` : '· đã đủ 👑';
  }
  const _refresh = refreshMenu; refreshMenu = function () { _refresh(); misMenu(); }; misMenu();
  $('bTu').onclick = () => {
    const i = S.mis || 0;
    $('tuList').innerHTML = MIS.map((M, k) => `<div class="it ${k === i ? 'cur' : k > i ? 'lock' : ''}"><div class="ic">${k < i ? '📱' : k === i ? '🎯' : '🔒'}</div><div class="tx"><b>${M.p}${k === MIS.length - 1 ? ' 👑' : ''}</b><small>${k < i ? '✅ Đã nhận' : (k === i ? 'Đang làm: ' : '') + M.t + ' · +' + (30 + k * 20) + '🪙'}</small></div></div>`).join('');
    backTo = 'sMenu'; show('sTu');
  };
  $('bRunCam').onclick = () => startCamera('run');
  $('bRunTouch').onclick = () => { stopCam(); startRun('touch'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseRun(); });

  /* ---------------- Điều khiển ---------------- */
  function skillBtns() {
    const L = R.L, s = clamp(L.gh * .1, 40, 62), gap = 8, n = SKILLS.length;
    const x0 = W - (s + gap) * n - 6, y = H - s - 10 - SA.b;
    return SKILLS.map((k, i) => ({k, x:x0 + i * (s + gap), y, s}));
  }
  function pauseBtn() { const L = R.L; return {x:W - 46, y:L.hudY + 8, s:38}; }
  cv.addEventListener('pointerdown', e => {
    if (!R || !R.on || R.paused) return;
    const x = e.clientX, y = e.clientY, pb = pauseBtn();
    if (x >= pb.x && x <= pb.x + pb.s && y >= pb.y && y <= pb.y + pb.s) { pauseRun(); return; }
    for (const b of skillBtns()) if (x >= b.x && x <= b.x + b.s && y >= b.y && y <= b.y + b.s) { use(b.k.k); return; }
    jump();
  });
  cv.addEventListener('pointermove', e => { if (R && R.on && R.dragging) R.touchY = e.clientY; });
  addEventListener('pointerup', () => { if (R) R.dragging = false; });
  addEventListener('keydown', e => {
    if (!R || !R.on) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w' || k === ' ') { e.preventDefault(); jump(); }
    if (k === '1') use('shoot');
    if (k === 't') use('shield');
    if (k === 'r') use('blast');
    if (k === 'm' || k === '5') use('magnet');
    if (k === 'escape' || k === 'p') pauseRun();
  });
  addEventListener('keyup', e => { if (!R) return; const k = e.key.toLowerCase(); if (k === 'arrowup' || k === 'w') R.kb.up = 0; if (k === 'arrowdown' || k === 's') R.kb.down = 0; });

  function jump() {
    if (!R || !R.on || R.paused || (R.jumps || 0) >= 2) return;
    R.vy = -16.5 * R.L.cs * (R.jumps ? .85 : 1); R.jumps = (R.jumps || 0) + 1; R.jumpFx = .25; sfx('step');
  }
  function use(k) {
    if (!R || R.cd[k] > 0) return false;
    const L = R.L, sk = SKILLS.find(s => s.k === k);
    R.cd[k] = sk.cd;
    const cy = R.y;
    if (k === 'shoot') { R.bul.push({x:L.cx + L.cs * .6, y:cy - L.cs * .1, vx:760 * L.sc, r:L.cs * .14, rot:0}); sfx('step'); }
    if (k === 'shield') { R.shieldT = sk.dur; sfx('up'); fxText(L.cx, cy - L.cs * 1.6, '🛡️ Kính cường lực!', '#8fd3ff'); }
    if (k === 'blast') { R.bul.push({x:L.cx + L.cs * .6, y:cy, vx:520 * L.sc, r:L.cs * .9, blast:1, life:1.1, t:0}); sfx('bad'); fxText(L.cx, cy - L.cs * 1.6, '🔥 Máy khò!', '#ffb020'); }
    if (k === 'magnet') { R.magnetT = sk.dur; sfx('done'); fxText(L.cx, cy - L.cs * 1.6, '🧲 Nam châm!', '#ff7a1a'); }
    return true;
  }

  /* ---------------- Sinh vật thể ---------------- */
  // Chạy dưới đất: vật cản THẤP (nhảy qua) hoặc CAO ngang đầu khi nhảy (đứng yên chạy luồn dưới)
  function spawnPattern() {
    const L = R.L, x0 = W + 40, lv = R.rank + R.dist / 50 / 600, G = L.ground, cs = L.cs;
    const LOW = G - cs * .45, HIGH = G - cs * 2.5;
    const roll = Math.random();
    if (roll < .4) {
      // hàng linh kiện: sát đất (chạy là ăn), vòng cung (nhảy), trên cao (nhảy)
      const n = 5 + Math.floor(Math.random() * 3), shape = Math.floor(Math.random() * 3), e = PARTS[Math.floor(Math.random() * PARTS.length)];
      for (let i = 0; i < n; i++) {
        const y = shape === 0 ? G - cs * .8 : shape === 1 ? G - cs * .9 - Math.sin(i / (n - 1) * Math.PI) * cs * 2.4 : G - cs * 3;
        R.ents.push({t:'part', e, x:x0 + i * cs * .95, y, r:cs * .32});
      }
    } else {
      const opts = ['hammer', 'puddle', 'fake'];
      if (R.rank >= 1 || R.dist > 50 * 250) opts.push('swell');
      if (R.rank >= 1 || R.dist > 50 * 150) opts.push('cable');
      const t = opts[Math.floor(Math.random() * opts.length)], high = Math.random() < .35;
      let low = true;
      if (t === 'hammer') { low = !high; R.ents.push({t, x:x0, y:high ? HIGH : LOW, r:cs * .38, vx:rnd(60, 140) * L.sc, rot:0, hp:1, bad:1}); }
      if (t === 'puddle') R.ents.push({t, x:x0, y:G + cs * .05, r:cs * .7, bad:1, ground:1});
      if (t === 'fake') { low = !high; R.ents.push({t, x:x0, y:high ? HIGH : G - cs * .75, r:cs * .55, hp:2 + Math.floor(lv / 3), bad:1, fly:high, ph:Math.random() * 6}); }
      if (t === 'swell') { low = !high; R.ents.push({t, x:x0, y:high ? HIGH : LOW, r:cs * .42, hp:1, bad:1, ph:Math.random() * 6}); }
      if (t === 'cable') R.ents.push({t, x:x0, y:G - cs * .32, r:cs * .45, bad:1});
      // xu thưởng: vòng cung phía trên vật thấp (nhảy qua là ăn), hoặc hàng sát đất dưới vật cao
      if (Math.random() < .7) for (let i = 0; i < 4; i++) R.ents.push({t:'part', e:'🪙', x:x0 + (i - 1.5) * cs * .9, y:low ? G - cs * (2.2 + Math.sin((i + .5) / 4 * Math.PI) * .9) : G - cs * .8, r:cs * .3, coin:1});
    }
  }
  function spawnPhone() {
    const L = R.L, P = PHONES.filter(p => p.r <= R.rank);
    const wsum = P.reduce((s, p) => s + [6, 4, 2.2, 1][p.t], 0); let x = Math.random() * wsum, ph = P[0];
    for (const p of P) { x -= [6, 4, 2.2, 1][p.t]; if (x <= 0) { ph = p; break; } }
    R.ents.push({t:'phone', ph, x:W + 40, y:L.ground - L.cs * (Math.random() < .5 ? .9 : 3), r:L.cs * .5, ph2:Math.random() * 6});
  }
  function spawnBoss() {
    const L = R.L, hp = 24 + R.rank * 6 + R.bosses * 12;
    R.boss = {x:W + L.cs * 3, y:(L.top + L.ground) / 2, hp, max:hp, t:0, atk:2, hit:0, w:L.cs * 2.1, h:L.cs * 3.6};
    toast('⚠ TRÙM HÀNG DỰNG xuất hiện! Giơ ☝️ để bắn!', 2400); sfx('miss');
  }

  /* ---------------- Cập nhật ---------------- */
  function hurt(src) {
    if (R.inv > 0) return;
    if (R.shieldT > 0) { R.shieldT = Math.max(0, R.shieldT - .8); sfx('step'); return; }
    R.lastHit = R.dist; R.lives--; R.inv = 1.4; R.shake = .35; sfx('miss');
    fxText(R.L.cx + R.L.cs * 1.2, R.y - R.L.cs * 1.5, src || 'Ui da!', '#ff5a5f', clamp(R.L.cs * .5, 20, 30));
    if (R.lives <= 0) setTimeout(endRun, 350);
  }
  function fxText(x, y, text, col, size) { R.fx.push({x, y, text, col, size, t:0, life:1.1, vy:-50}); }
  function burst(x, y, col, n) { for (let i = 0; i < (n || 14); i++) { const a = Math.random() * 6.28, s = rnd(80, 300); R.fx.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 60, t:0, life:.7, col, dot:1, r:rnd(2, 5)}); } }
  function collect(e) {
    const L = R.L;
    if (e.t === 'part') {
      if (e.coin) { R.coins += 1; } else { R.parts++; R.coins += 2; }
      sfx('step');
    } else if (e.t === 'phone') {
      R.phones++; R.coins += 15;
      if (!S.col[e.ph.m]) R.newModels.push(e.ph.m);
      S.col[e.ph.m] = (S.col[e.ph.m] || 0) + 1;
      fxText(e.x, e.y - L.cs, '📱 ' + e.ph.m + ' +15🪙', BRAND_COL[e.ph.b] || '#fff'); burst(e.x, e.y, BRAND_COL[e.ph.b] || '#fff'); sfx('done');
    } else if (e.t === 'heart') { R.lives = Math.min(R.maxLives, R.lives + 1); fxText(e.x, e.y - L.cs, '+1 ❤️', '#ff5a5f'); sfx('up'); }
  }
  function gesturesNow() {
    const hs = HAND.hands || [], gs = hs.map(h => h.g).filter(Boolean);
    return {hs, gs, has: g => gs.includes(g), two5: gs.filter(g => g === '5').length >= 2};
  }
  function update(dt) {
    const L = R.L = lay();
    R.t += dt; R.inv = Math.max(0, R.inv - dt); R.shake = Math.max(0, R.shake - dt);
    R.shieldT = Math.max(0, R.shieldT - dt); R.magnetT = Math.max(0, R.magnetT - dt);
    for (const k in R.cd) R.cd[k] = Math.max(0, R.cd[k] - dt);
    const m = R.dist / 50;
    // càng chạy lâu càng nhanh: +5,5 px/s mỗi giây, tối đa ~3,5 lần lúc đầu
    const speed = Math.min(640, 215 + R.t * 5 + R.rank * 8) * L.sc;
    R.speedX = speed / L.sc / 215;
    R.speed = speed; R.dist += speed * dt / L.sc;
    // chạy dưới đất, cử động ngón tay (chụm rồi bật mở ngón cái + trỏ) = nhảy; trên không bật thêm = nhảy đôi
    const lo = L.top, hi = L.ground - L.cs * .9;
    if (R.mode === 'cam') {
      const g = gesturesNow();
      if (g.hs.length) {
        const ctl = g.hs[g.hs.length - 1], t = pinchOpen(ctl.lm);
        R.handT = t; R.ctlIdx = g.hs.length - 1;
        // phát hiện "bật mở": độ mở tăng nhanh so với mức thấp nhất gần đây
        if (R.pMin == null) R.pMin = t;
        if (t < R.pMin) R.pMin = t; else R.pMin += (t - R.pMin) * (1 - Math.exp(-dt * 2.5));
        if (t - R.pMin > .4 && t > .5) { jump(); R.pMin = t; }
        if (g.hs.length > 1) { const o = g.hs[0].g; if (o === 'T') use('shield'); if (o === 'R') use('blast'); if (o === '5' || o === '4') use('magnet'); }
      } else R.ctlIdx = -1;
    }
    if (R.boss || R.ents.some(e => e.hp && e.x < W && e.x > L.cx)) use('shoot'); // tự bắn ốc
    // trọng lực
    const GRAV = 48 * L.cs;
    R.vy = (R.vy || 0) + GRAV * dt; R.y += R.vy * dt;
    if (R.y >= hi) { R.y = hi; R.vy = 0; R.jumps = 0; }
    R.vyAnim = R.vy;
    R.flying = R.y < hi - L.cs * .25;
    R.jumpFx = Math.max(0, (R.jumpFx || 0) - dt);
    // gợi ý
    R.tipT -= dt; if (R.tipT <= 0) { R.tip = (R.tip + 1) % TIPS.length; R.tipT = 6; }
    // sinh vật thể
    const bossOn = !!R.boss;
    R.spawnT -= dt;
    if (R.spawnT <= 0) { spawnPattern(); R.spawnT = (bossOn ? 2.4 : clamp(1.6 - R.t / 100 - R.rank * .03, .8, 1.6)) * rnd(.8, 1.2); }
    checkMission();
    R.phoneT -= dt; if (R.phoneT <= 0) { spawnPhone(); R.phoneT = rnd(5, 9); if (R.lives < R.maxLives && Math.random() < .25) R.ents.push({t:'heart', x:W + 80, y:rnd(L.top, hi), r:L.cs * .35}); }
    if (!R.boss && m >= R.nextBoss) spawnBoss();
    const cx = L.cx, cy = R.y, cr = L.cs * .55;
    // vật thể
    for (const e of R.ents) {
      e.x -= (speed + (e.vx || 0)) * dt;
      if (e.t === 'hammer') e.rot += dt * 9;
      if (e.t === 'swell') e.y += Math.sin(R.t * 3 + e.ph) * 30 * dt;
      if (e.t === 'fake' && e.fly) e.y += Math.sin(R.t * 2.5 + e.ph) * 40 * dt;
      if (e.t === 'phone') e.y += Math.sin(R.t * 2 + e.ph2) * 20 * dt;
      const good = e.t === 'part' || e.t === 'phone' || e.t === 'heart';
      if (good && R.magnetT > 0 && e.x < W + 20) { const dx = cx - e.x, dy = cy - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * 700 * L.sc * dt; e.y += dy / d * 700 * L.sc * dt; }
      // va chạm
      let hit;
      if (e.t === 'puddle') hit = R.y > hi - L.cs * .3 && Math.abs(e.x - cx) < e.r + cr * .3;
      else hit = Math.hypot(e.x - cx, e.y - cy) < e.r + cr;
      if (hit && !e.dead) {
        if (good) { e.dead = 1; collect(e); }
        else if (R.shieldT > 0 && e.t !== 'puddle') { e.dead = 1; R.smash++; burst(e.x, e.y, '#8fd3ff'); R.coins += 1; sfx('ok'); }
        else if (!e.hitOnce) { e.hitOnce = 1; hurt(e.t === 'puddle' ? 'Vô nước 💧' : e.t === 'swell' ? 'Pin phồng nổ 💥' : e.t === 'fake' ? 'Dính máy dựng ⚠' : e.t === 'cable' ? 'Vướng cáp 🔌' : 'Trúng búa 🔨'); if (e.t === 'swell' || e.t === 'hammer') { e.dead = 1; burst(e.x, e.y, '#ff5a5f'); } }
      }
    }
    // đạn
    for (const b of R.bul) {
      b.x += b.vx * dt; b.rot = (b.rot || 0) + dt * 20;
      if (b.blast) { b.t += dt; b.r += dt * 40; if (b.t > b.life) b.dead = 1; }
      for (const e of R.ents) {
        if (e.dead || !e.bad || e.t === 'puddle') continue;
        if (e.t === 'cable') { if (b.blast && Math.abs(e.x - b.x) < b.r) { e.dead = 1; R.smash++; burst(e.x, e.y, '#ffb020'); } continue; }
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          if (b.blast) { e.dead = 1; R.smash++; R.coins += 2; burst(e.x, e.y, '#ffb020'); continue; }
          e.hp = (e.hp || 1) - 1; b.dead = 1; burst(e.x, e.y, '#ddd', 5);
          if (e.hp <= 0) { e.dead = 1; R.smash++; R.coins += e.t === 'fake' ? 4 : 2; fxText(e.x, e.y - L.cs * .6, e.t === 'fake' ? '+4🪙' : '+2🪙', '#ffb020'); burst(e.x, e.y, '#ff7a1a'); sfx('ok'); }
          break;
        }
      }
      const B = R.boss;
      if (B && !b.dead && B.x - B.w / 2 < W && Math.abs(b.x - B.x) < B.w / 2 + b.r && Math.abs(b.y - B.y) < B.h / 2 + b.r) {
        B.hp -= b.blast ? 5 : 1; B.hit = .12; if (!b.blast) b.dead = 1; else b.life = Math.min(b.life, b.t + .05);
        burst(b.x, b.y, b.blast ? '#ffb020' : '#ddd', 4);
        if (B.hp <= 0) bossDown();
      }
      if (b.x > W + 60) b.dead = 1;
    }
    // trùm
    const B = R.boss;
    if (B) {
      B.t += dt; B.hit = Math.max(0, B.hit - dt);
      const tx = W - Math.max(B.w * .9, W * .14);
      B.x += (tx - B.x) * (1 - Math.exp(-dt * 2));
      B.y = (L.top + L.ground - L.cs * .9) / 2 + Math.sin(B.t * 1.2) * (hi - lo) * .38;
      B.atk -= dt;
      if (B.atk <= 0 && B.x < W) {
        B.atk = clamp(1.6 - R.bosses * .15 - R.rank * .05, .7, 1.6);
        const dx = cx - B.x, dy = cy - B.y, d = Math.hypot(dx, dy) || 1, v = 300 * L.sc;
        const e = Math.random() < .6 ? '🦠' : '🔋';
        R.ents.push({t:'shot', e, x:B.x - B.w / 2, y:B.y, vx:-dx / d * v - speed, vy:dy / d * v, r:L.cs * .3, bad:1, hp:1});
      }
      if (Math.hypot(B.x - cx, B.y - cy) < B.w * .5 + cr) hurt('Bị Trùm húc 😵');
    }
    for (const e of R.ents) if (e.t === 'shot') e.y += e.vy * dt;
    R.ents = R.ents.filter(e => !e.dead && e.x > -120 && e.y > L.gy - 80 && e.y < H + 80);
    R.bul = R.bul.filter(b => !b.dead);
    for (const f of R.fx) { f.t += dt; if (f.dot) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; } else f.y += f.vy * dt; }
    R.fx = R.fx.filter(f => f.t < f.life);
  }
  function bossDown() {
    const B = R.boss, L = R.L;
    R.bosses++; R.coins += 60; R.lives = Math.min(R.maxLives, R.lives + 1);
    for (let i = 0; i < 4; i++) burst(B.x + rnd(-B.w / 2, B.w / 2), B.y + rnd(-B.h / 2, B.h / 2), ['#ff7a1a', '#ffb020', '#22c55e', '#fff'][i], 18);
    fxText(B.x, B.y - B.h / 2, '🏆 Hạ Trùm! +60🪙 +1❤️', '#ffb020');
    for (let i = 0; i < 10; i++) R.ents.push({t:'part', e:'🪙', x:B.x + rnd(-40, 40), y:clamp(B.y + rnd(-80, 80), L.top, L.ground - L.cs), r:L.cs * .3, coin:1});
    R.boss = null; R.nextBoss = Math.floor(R.dist / 50) + 550; sfx('up'); R.shake = .4;
    toast('🏆 Đã hạ Trùm Hàng Dựng!', 2000);
  }

  /* ---------------- Vẽ ---------------- */
  function skyCols(m) {
    // ngày → hoàng hôn → đêm → bình minh, mỗi pha 400 m
    const P = [['#7cc8ff', '#fde8c4'], ['#ff8a4c', '#ffd29a'], ['#151b44', '#3a3270'], ['#5b6fb8', '#ffc59a']];
    const f = (m / 400) % 4, i = Math.floor(f), k = f - i, a = P[i], b = P[(i + 1) % 4];
    const mix = (c1, c2) => { const p = s => [1, 3, 5].map(j => parseInt(s.substr(j, 2), 16)); const x = p(c1), y = p(c2); return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * k)).join(',')})`; };
    return {top:mix(a[0], b[0]), bot:mix(a[1], b[1]), night: i === 2 ? 1 - k : i === 1 ? k : 0};
  }
  function drawWorld() {
    const L = R.L, m = R.dist / 50, sky = skyCols(m);
    ctx.save(); ctx.beginPath(); ctx.rect(0, L.gy, W, L.gh); ctx.clip();
    const g = ctx.createLinearGradient(0, L.gy, 0, L.ground); g.addColorStop(0, sky.top); g.addColorStop(1, sky.bot);
    ctx.fillStyle = g; ctx.fillRect(0, L.gy, W, L.gh);
    // mặt trời / trăng
    if (sky.night > .3) { ctx.globalAlpha = sky.night; emo('🌙', L.cs * 1.1, W * .72, L.gy + L.gh * .2); for (let i = 0; i < 14; i++) { ctx.fillStyle = '#fff'; ctx.fillRect(hash(i) * W, L.gy + hash(i + 50) * L.gh * .45, 2, 2); } ctx.globalAlpha = 1; }
    else { ctx.fillStyle = 'rgba(255,240,200,.85)'; ctx.beginPath(); ctx.arc(W * .72, L.gy + L.gh * .22, L.cs * .55, 0, 7); ctx.fill(); }
    // nhà cao tầng xa
    const d1 = R.dist * L.sc * .15, bw = 70 * L.sc;
    for (let i = Math.floor(d1 / bw) - 1; i * bw - d1 < W + bw; i++) {
      const h = (.25 + hash(i) * .35) * L.gh, x = i * bw - d1;
      ctx.fillStyle = sky.night > .5 ? '#1c1f3d' : 'rgba(70,80,110,.45)'; ctx.fillRect(x, L.ground - h, bw - 6, h);
      if (sky.night > .3) { ctx.fillStyle = `rgba(255,214,120,${sky.night * .8})`; for (let w = 0; w < 6; w++) if (hash(i * 7 + w) > .5) ctx.fillRect(x + 8 + (w % 3) * 18 * L.sc, L.ground - h + 10 + Math.floor(w / 3) * 22 * L.sc, 7 * L.sc, 9 * L.sc); }
    }
    // dãy tiệm sửa điện thoại
    const d2 = R.dist * L.sc * .45, sw = 170 * L.sc;
    for (let i = Math.floor(d2 / sw) - 1; i * sw - d2 < W + sw; i++) {
      const x = i * sw - d2, h = L.gh * (.3 + hash(i + 9) * .08), y = L.ground - h, col = ['#e9d3b0', '#cfe0d6', '#f0c8b8', '#d6d2ec', '#f3e3a6'][Math.floor(hash(i + 3) * 5)];
      ctx.fillStyle = sky.night > .5 ? '#2c2a40' : col; ctx.fillRect(x, y, sw - 10, h);
      // biển hiệu
      const sg = SIGNS[Math.floor(hash(i + 21) * SIGNS.length)], sy = y + h * .08, shh = h * .2;
      ctx.fillStyle = sg === 'APPLE49' ? '#ff7a1a' : ['#c0392b', '#1d4ed8', '#047857', '#7c2d12'][Math.floor(hash(i + 5) * 4)]; ctx.fillRect(x + 6, sy, sw - 22, shh);
      ctx.fillStyle = '#fff'; ctx.font = F(900, Math.min(shh * .62, 22 * L.sc)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sg, x + (sw - 10) / 2, sy + shh / 2 + 1);
      // mái hiên sọc
      const ay = sy + shh + 4;
      for (let s = 0; s < 8; s++) { ctx.fillStyle = s % 2 ? '#fff' : (hash(i) > .5 ? '#e05a00' : '#1d4ed8'); ctx.fillRect(x + s * (sw - 10) / 8, ay, (sw - 10) / 8, h * .08); }
      // cửa kính + tủ điện thoại
      ctx.fillStyle = sky.night > .5 ? 'rgba(255,220,150,.55)' : 'rgba(40,60,80,.5)'; ctx.fillRect(x + 12, ay + h * .14, sw - 34, h * .55);
      ctx.fillStyle = 'rgba(255,255,255,.65)'; for (let p = 0; p < 4; p++) rr(x + 20 + p * (sw - 50) / 4, ay + h * .3, 9 * L.sc, 16 * L.sc, 2), ctx.fill();
    }
    // vỉa hè + đường
    ctx.fillStyle = sky.night > .5 ? '#55505e' : '#c9c2b6'; ctx.fillRect(0, L.ground, W, L.gh * .05);
    ctx.fillStyle = sky.night > .5 ? '#1e1c22' : '#3b3833'; ctx.fillRect(0, L.ground + L.gh * .05, W, H);
    const d3 = R.dist * L.sc, dl = 90 * L.sc;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = Math.floor(d3 / dl) - 1; i * dl - d3 < W + dl; i++) ctx.fillRect(i * dl - d3, L.ground + L.gh * .1, dl * .5, 4);
    // hoa giấy trước mặt (lớp gần)
    const d4 = R.dist * L.sc * 1.15, fw = 120 * L.sc;
    for (let i = Math.floor(d4 / fw) - 1; i * fw - d4 < W + fw; i++) {
      if (hash(i + 77) < .45) continue;
      const x = i * fw - d4 + hash(i) * 40, y = L.ground + 2;
      ctx.fillStyle = '#2f6b3a'; ctx.beginPath(); ctx.ellipse(x, y, 22 * L.sc, 9 * L.sc, 0, 0, 7); ctx.fill();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#ff5fa2', '#ffd23f', '#ff7a1a', '#fff'][(i + k) % 4]; ctx.beginPath(); ctx.arc(x + (hash(i * 3 + k) - .5) * 36 * L.sc, y - 6 * L.sc - hash(i + k) * 8 * L.sc, 3.5 * L.sc, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  // Nhãn chữ to nền đỏ cho vật gây hại (dễ nhìn khi chạy nhanh)
  function badTag(text, x, y) {
    const fs = clamp(R.L.cs * .38, 14, 24);
    ctx.font = F(900, fs); const w = ctx.measureText(text).width + fs * 1.1, h = fs * 1.5;
    ctx.fillStyle = '#e11d48'; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function drawEnt(e) {
    const L = R.L, s = e.r * 2;
    if (e.t === 'part') { if (!e.coin) { ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(e.x - e.r, e.y - e.r, s, s, e.r * .4); ctx.fill(); } emo(e.e, s * .78, e.x, e.y); return; }
    if (e.t === 'heart') { emo('❤️', s, e.x, e.y + Math.sin(R.t * 4) * 3); return; }
    if (e.t === 'hammer') { emo('🔨', s * 1.3, e.x, e.y, e.rot); badTag('BÚA', e.x, e.y + e.r + L.cs * .45); return; }
    if (e.t === 'shot') { emo(e.e, s * 1.2, e.x, e.y, R.t * 6); badTag(e.e === '🦠' ? 'VIRUS' : 'PIN NỔ', e.x, e.y + e.r + L.cs * .4); return; }
    if (e.t === 'puddle') { ctx.fillStyle = 'rgba(80,160,255,.8)'; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * 1.1, e.r * .26, 0, 0, 7); ctx.fill(); emo('💧', L.cs * .65, e.x, e.y - L.cs * .55 + Math.sin(R.t * 5) * 3); badTag('VŨNG NƯỚC', e.x, e.y - L.cs * 1.25); return; }
    if (e.t === 'swell') {
      ctx.strokeStyle = `rgba(255,90,95,${.5 + .5 * Math.sin(R.t * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.05, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1.15 + Math.sin(R.t * 8) * .06, .9); ctx.fillStyle = '#5d6b78'; rr(-e.r * .6, -e.r * .8, e.r * 1.2, e.r * 1.6, e.r * .4); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#ffd23f'; ctx.font = F(900, e.r * .7); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚡', e.x, e.y);
      badTag('PIN PHỒNG', e.x, e.y + e.r * 1.6); return;
    }
    if (e.t === 'cable') {
      ctx.strokeStyle = '#f1f1f1'; ctx.lineWidth = Math.max(3, R.L.cs * .09);
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(e.x + (k - 1.5) * e.r * .35, e.y + Math.sin(k * 2) * 3, e.r * .55, e.r * .4, k * .7, 0, 7); ctx.stroke(); }
      emo('🔌', R.L.cs * .55, e.x + e.r * .7, e.y - e.r * .3, -.5);
      badTag('CÁP RỐI', e.x, e.y - e.r - R.L.cs * .45); return;
    }
    if (e.t === 'fake') {
      const w = e.r * 1.2, h = e.r * 2;
      ctx.save(); ctx.translate(e.x, e.y + (e.fly ? 0 : Math.abs(Math.sin(R.t * 10)) * -4));
      ctx.fillStyle = '#20222a'; rr(-w / 2, -h / 2, w, h, w * .18); ctx.fill();
      ctx.fillStyle = '#5a0f12'; rr(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, w * .14); ctx.fill();
      ctx.strokeStyle = '#ff5a5f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w * .3, -h * .18); ctx.lineTo(-w * .08, -h * .1); ctx.moveTo(w * .3, -h * .18); ctx.lineTo(w * .08, -h * .1); ctx.stroke();
      ctx.fillStyle = '#ff5a5f'; ctx.beginPath(); ctx.arc(-w * .17, -h * .04, 3, 0, 7); ctx.arc(w * .17, -h * .04, 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(900, Math.max(8, w * .2)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚠ DỰNG', 0, h * .22);
      if (e.fly) emo('🪰', w * .5, w * .55, -h * .45);
      ctx.restore(); badTag('MÁY DỰNG', e.x, e.y + h / 2 + R.L.cs * .4); return;
    }
    if (e.t === 'phone') {
      const w = e.r * 1.1, h = e.r * 2, c = BRAND_COL[e.ph.b] || '#fff';
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(R.t * 3 + e.ph2) * .15);
      ctx.fillStyle = c; ctx.globalAlpha = .35; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, w * .25); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = e.ph.c; rr(-w / 2, -h / 2, w, h, w * .2); ctx.fill();
      ctx.fillStyle = '#0b0b0d'; rr(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, w * .15); ctx.fill();
      ctx.fillStyle = c; ctx.font = F(900, Math.max(8, w * .26)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.ph.b, 0, -h * .06);
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = F(800, Math.max(9, R.L.cs * .22)); ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3;
      ctx.strokeText(e.ph.m, e.x, e.y + h * .7); ctx.fillText(e.ph.m, e.x, e.y + h * .7);
    }
  }
  function drawBoss() {
    const B = R.boss; if (!B) return;
    const L = R.L, w = B.w, h = B.h;
    ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(Math.sin(B.t * 2) * .06);
    // cánh chuồn chuồn
    ctx.fillStyle = 'rgba(220,240,255,.55)'; const fl = Math.sin(B.t * 30) * .3;
    ctx.beginPath(); ctx.ellipse(-w * .1, -h * .45, w * .55, h * .14, -.5 + fl, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(w * .2, -h * .45, w * .55, h * .14, .5 - fl, 0, 7); ctx.fill();
    ctx.fillStyle = B.hit ? '#fff' : '#1b1c22'; rr(-w / 2, -h / 2, w, h, w * .16); ctx.fill();
    const sg = ctx.createLinearGradient(0, -h / 2, 0, h / 2); sg.addColorStop(0, '#7a0f14'); sg.addColorStop(1, '#2a0508');
    ctx.fillStyle = sg; rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, w * .12); ctx.fill();
    ctx.fillStyle = '#000'; rr(-w * .18, -h / 2 + 10, w * .36, h * .04, 8); ctx.fill();
    // mặt giận
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * .34, -h * .2); ctx.lineTo(-w * .08, -h * .12); ctx.moveTo(w * .34, -h * .2); ctx.lineTo(w * .08, -h * .12); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(-w * .2, -h * .05, w * .07, 0, 7); ctx.arc(w * .2, -h * .05, w * .07, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, h * .14, w * .2, 3.6, 5.8); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = F(900, w * .13); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HÀNG DỰNG', 0, h * .3);
    ctx.restore();
    // thanh máu
    const bw = Math.min(W * .5, 300), bx = W / 2 - bw / 2, by = L.hudY + 96;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(bx - 4, by - 4, bw + 8, 22, 8); ctx.fill();
    ctx.fillStyle = '#5a0f12'; rr(bx, by, bw, 14, 6); ctx.fill();
    ctx.fillStyle = '#ff5a5f'; rr(bx, by, bw * Math.max(0, B.hp / B.max), 14, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = F(900, 11); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👾 TRÙM HÀNG DỰNG', W / 2, by + 7);
  }
  // Thợ sửa: mũ cam "49", áo cam, tạp dề, balo đồ nghề phun lửa khi bay
  function charPoints() {
    const L = R.L, x = L.cx, y = R.y, s = L.cs;
    return {head:[x + s * .05, y - s * .78], lh:[x - s * .42, y - s * .02], rh:[x + s * .55, y - s * .1], body:[x, y]};
  }
  function drawChar() {
    const L = R.L, x = L.cx, y = R.y, s = L.cs, t = R.t;
    if (R.inv > 0 && Math.floor(R.inv * 12) % 2) return;
    ctx.save(); ctx.translate(x, y);
    const tilt = clamp(R.vy / (60 * s), -.25, .25); ctx.rotate(tilt);
    // balo + lửa
    ctx.fillStyle = '#7c2d12'; rr(-s * .62, -s * .42, s * .3, s * .7, 6); ctx.fill();
    if (R.jumpFx > 0) { const fl = s * (.35 + Math.random() * .25); ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(-s * .6, s * .28); ctx.lineTo(-s * .47, s * .28 + fl); ctx.lineTo(-s * .34, s * .28); ctx.fill(); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.moveTo(-s * .55, s * .28); ctx.lineTo(-s * .47, s * .28 + fl * .55); ctx.lineTo(-s * .39, s * .28); ctx.fill(); }
    // chân
    ctx.strokeStyle = '#1f2a44'; ctx.lineWidth = s * .16; ctx.lineCap = 'round';
    const run = R.flying ? 0 : Math.sin(t * 16), legY = s * .35;
    ctx.beginPath(); ctx.moveTo(-s * .1, legY); ctx.lineTo(-s * .1 + (R.flying ? -s * .25 : run * s * .28), legY + s * .45);
    ctx.moveTo(s * .12, legY); ctx.lineTo(s * .12 + (R.flying ? -s * .12 : -run * s * .28), legY + s * .45); ctx.stroke();
    // thân
    ctx.fillStyle = '#ff7a1a'; rr(-s * .32, -s * .4, s * .64, s * .8, s * .2); ctx.fill();
    ctx.fillStyle = '#3a2a1f'; rr(-s * .22, -s * .1, s * .44, s * .5, s * .1); ctx.fill();
    ctx.fillStyle = '#ffb020'; ctx.font = F(900, s * .16); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('49', 0, s * .12);
    // tay cầm tua vít
    ctx.strokeStyle = '#f1c27d'; ctx.lineWidth = s * .13;
    ctx.beginPath(); ctx.moveTo(s * .25, -s * .25); ctx.lineTo(s * .55, -s * .1); ctx.moveTo(-s * .25, -s * .25); ctx.lineTo(-s * .42, R.flying ? -s * .3 : s * .05 + run * s * .08); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; rr(s * .5, -s * .17, s * .16, s * .13, 3); ctx.fill();
    ctx.fillStyle = '#c0c6cc'; ctx.fillRect(s * .66, -s * .125, s * .26, s * .05);
    // đầu
    ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(s * .05, -s * .72, s * .3, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(s * .14, -s * .75, s * .04, 0, 7); ctx.arc(s * .28, -s * .75, s * .04, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a3b1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s * .2, -s * .66, s * .09, .3, 2.6); ctx.stroke();
    // mũ lưỡi trai
    ctx.fillStyle = '#e05a00'; ctx.beginPath(); ctx.arc(s * .05, -s * .8, s * .31, Math.PI, 0); ctx.fill();
    ctx.fillRect(s * .05, -s * .84, s * .45, s * .08);
    ctx.fillStyle = '#fff'; ctx.font = F(900, s * .13); ctx.fillText('49', s * .02, -s * .93);
    ctx.restore();
    // khiên kính cường lực
    if (R.shieldT > 0) {
      ctx.strokeStyle = `rgba(143,211,255,${.6 + .3 * Math.sin(t * 12)})`; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(143,211,255,.15)';
      ctx.beginPath(); ctx.arc(x, y - s * .2, s * 1.05, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x, y - s * .2, s * .85, 3.6, 4.4); ctx.stroke();
    }
    if (R.magnetT > 0) { ctx.strokeStyle = 'rgba(255,122,26,.5)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(x, y - s * .2, s * 1.4 + Math.sin(t * 8) * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawBullets() {
    for (const b of R.bul) {
      if (b.blast) {
        const a = 1 - b.t / b.life; ctx.globalAlpha = Math.max(0, a);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(.5, 'rgba(255,140,30,.7)'); g.addColorStop(1, 'rgba(255,60,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, -1.2, 1.2); ctx.lineTo(b.x - b.r * .2, b.y); ctx.fill(); ctx.globalAlpha = 1;
      } else {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = '#d7dde2'; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-b.r * .6, 0); ctx.lineTo(b.r * .6, 0); ctx.moveTo(0, -b.r * .6); ctx.lineTo(0, b.r * .6); ctx.stroke();
        ctx.restore();
      }
    }
  }
  // Camera nửa trên: hình soi gương + khung xương tay; trả về toạ độ màn hình của các điểm
  const BONES2 = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
  function camMap() {
    const L = R.L, vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const sc = Math.max(L.camW / vw, L.camH / vh), sw = L.camW / sc, sh = L.camH / sc, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    return {vw, vh, sc, sw, sh, sx, sy, P: p => [L.camX + L.camW - (p.x * vw - sx) * sc, (p.y * vh - sy) * sc]};
  }
  function drawCamera() {
    const L = R.L; if (!L.cam) return null;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, L.camH);
    const M = camMap();
    // hình camera do trình duyệt tự vẽ (thẻ video nằm dưới canvas) → không phải chép ảnh mỗi khung
    const rv = $('runVid');
    if (rv.srcObject !== video.srcObject) { rv.srcObject = video.srcObject; rv.play().catch(() => {}); }
    const box = `${L.camX}|${L.camW}|${L.camH}`;
    if (rv.dataset.box !== box) { rv.dataset.box = box; Object.assign(rv.style, {left:L.camX + 'px', width:L.camW + 'px', height:L.camH + 'px', display:'block'}); }
    ctx.clearRect(L.camX, 0, L.camW, L.camH);
    const hs = HAND.hands || [];
    for (const h of hs) {
      // khung xương tay kiểu video: nét xanh ngọc mảnh có phát sáng, khớp chấm trắng
      const pts = h.lm.map(M.P);
      // phát sáng = nét mờ to + nét rõ mảnh (rẻ hơn shadowBlur nhiều)
      ctx.beginPath(); for (const [a, b] of BONES2) { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); }
      ctx.strokeStyle = 'rgba(110,255,215,.28)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = 'rgba(120,255,220,.95)'; ctx.lineWidth = 1.6; ctx.stroke();
      pts.forEach((p, i) => {
        const tip = [4, 8, 12, 16, 20].indexOf(i);
        ctx.fillStyle = tip >= 0 && h.f[tip] ? '#b9ffe9' : 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.arc(p[0], p[1], tip >= 0 ? 3.2 : 2.2, 0, 7); ctx.fill();
      });
      h.pts = pts;
    }
    // chữ trên camera
    ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(L.camX + 8, 8 + SA.t, 150, 22, 11); ctx.fill();
    ctx.fillStyle = Math.floor(R.t * 2) % 2 ? '#ff3b30' : '#a11'; ctx.beginPath(); ctx.arc(L.camX + 20, 19 + SA.t, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = F(800, 11); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('TRỰC TIẾP · Camera trước', L.camX + 30, 19 + SA.t);
    // cử chỉ đang nhận (góc phải dưới camera, gọn)
    const gl = hs.map(h => h.g ? TOOL[h.g].g : '·').join('  ');
    if (hs.length) { ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(L.camX + L.camW - 84, L.camH - 32, 76, 24, 12); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = F(800, 14); ctx.textAlign = 'center'; ctx.fillText(gl, L.camX + L.camW - 46, L.camH - 20); }
    if (!hs.length) {
      ctx.fillStyle = 'rgba(22,19,17,.82)'; rr(W / 2 - 140, L.camH / 2 - 22, 280, 44, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(800, 14); ctx.textAlign = 'center'; ctx.fillText('✋ Giơ 1 hoặc 2 tay vào khung', W / 2, L.camH / 2);
    }
    if (L.camX > 150) {
      const sideW = L.camX - 24;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ff7a1a'; ctx.font = F(900, 22); ctx.fillText('THỢ SỬA BAY', 16, 34, sideW);
      ctx.fillStyle = '#a69d94'; ctx.font = F(700, 12); ctx.fillText('Chụm rồi bật mở ngón cái + trỏ = nhảy', 16, 58, sideW);
      SKILLS.forEach((k, i) => { const yy = 92 + i * Math.min(46, (L.camH - 110) / 4); emo(k.g.length > 2 ? '🖐' : k.g, 22, 30, yy); ctx.fillStyle = '#fff'; ctx.font = F(800, 14); ctx.fillText(k.n, 52, yy - 7, sideW - 40); ctx.fillStyle = '#a69d94'; ctx.font = F(700, 11); ctx.fillText({shoot:'Tự động', shield:'Tay trái: giơ ngón cái', blast:'Tay trái: trỏ + út', magnet:'Tay trái: xòe tay'}[k.k], 52, yy + 9, sideW - 40); });
      const RK = RANKS[rankOf(S.xp)], rx = L.camX + L.camW + 16;
      ctx.fillStyle = '#a69d94'; ctx.font = F(700, 12); ctx.fillText('Cấp bậc', rx, 34);
      emo(RK.ic, 26, rx + 14, 64); ctx.fillStyle = '#fff'; ctx.font = F(900, 16); ctx.fillText(RK.n, rx + 34, 64, sideW - 40);
      ctx.fillStyle = '#a69d94'; ctx.font = F(700, 12); ctx.fillText(`Kỷ lục bay: ${fmt(S.runBest || 0)} m`, rx, 96, sideW); ctx.fillText(`Xu: ${fmt(S.coin)} 🪙`, rx, 116, sideW);
      ctx.fillText('TrungHieuStore · apple49.id.vn', rx, L.camH - 20, sideW);
    }
    // điều khiển bằng ngón tay: vạch cam nối đầu ngón cái ↔ ngón trỏ + cột đo độ mở bên phải
    {
      const ch = R.ctlIdx >= 0 && hs[R.ctlIdx];
      if (ch && ch.pts) {
        const a = ch.pts[4], b = ch.pts[8];
        ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
        ctx.strokeStyle = 'rgba(255,122,26,.35)'; ctx.lineWidth = 10; ctx.stroke();
        ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      }
      const gx = L.camX + L.camW - 22, gy0 = L.camH * .2, gy1 = L.camH * .78;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(gx - 9, gy0 - 6, 18, gy1 - gy0 + 12, 9); ctx.fill();
      const tt = R.handT == null ? 0 : R.handT;
      ctx.fillStyle = '#ffb020'; rr(gx - 5, gy1 - (gy1 - gy0) * tt, 10, (gy1 - gy0) * tt, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(800, 11); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText('mở 👌', gx - 14, gy0 + 4); ctx.fillText('chụm 🤏', gx - 14, gy1 - 4);
      ctx.font = F(900, 13); ctx.fillStyle = R.jumpFx > 0 ? '#22c55e' : '#ffb020'; ctx.fillText(R.jumpFx > 0 ? 'NHẢY!' : 'bật mở = nhảy', gx - 14, (gy0 + gy1) / 2);
    }
    // dải ngăn cách
    const g = ctx.createLinearGradient(0, L.camH, 0, L.gy); g.addColorStop(0, '#e05a00'); g.addColorStop(1, '#7c2d12');
    ctx.fillStyle = g; ctx.fillRect(0, L.camH, W, L.gy - L.camH);
    return hs;
  }
  // Dây điều khiển kiểu video: đường thẳng mảnh từ đầu ngón cái, trỏ, giữa của mỗi tay thả thẳng xuống thợ sửa
  function drawStrings(hs) {
    if (!hs || !hs.length) return;
    const cp = charPoints(), s = R.L.cs;
    const left = [cp.lh, cp.head, [cp.body[0] - s * .2, cp.body[1] - s * .2]], right = [cp.head, cp.rh, [cp.body[0] + s * .15, cp.body[1] + s * .1]];
    hs.forEach((h, hi) => {
      if (!h.pts) return;
      const tg = hs.length === 1 ? [cp.lh, cp.head, cp.rh] : (hi === 0 ? left : right);
      [4, 8, 12].forEach((tip, i) => {
        const a = h.pts[tip], b = tg[i];
        ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a[0], a[1], 2.6, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(b[0], b[1], 1.8, 0, 7); ctx.fill();
      });
    });
  }
  function drawHud() {
    const L = R.L, y0 = L.hudY + 8, m = Math.floor(R.dist / 50);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    // tim
    let x = 10;
    for (let i = 0; i < R.maxLives; i++) emo(i < R.lives ? '❤️' : '🖤', 15, x + 9 + i * 19, y0 + 12);
    x = 14 + R.maxLives * 19 + 8;
    ctx.font = F(800, 13); const bag = `🔩 ${R.parts}  🪙 ${R.coins}  📱 ${R.phones}`, bw = ctx.measureText(bag).width + 20;
    ctx.fillStyle = 'rgba(22,19,17,.75)'; rr(x, y0, bw, 24, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(bag, x + 10, y0 + 12);
    // hàng 2: mét · kỷ lục · trùm
    const line2 = `🏃 ${fmt(m)} m  ·  ⚡ x${R.speedX.toFixed(1)}  ·  Kỷ lục ${fmt(S.runBest || 0)} m` + (R.boss ? '' : `   ·   👾 Trùm sau ${Math.max(0, R.nextBoss - m)} m`);
    ctx.font = F(800, 12); const lw = Math.min(W - 70, ctx.measureText(line2).width + 20);
    ctx.fillStyle = 'rgba(22,19,17,.6)'; rr(8, y0 + 30, lw, 22, 11); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(line2, 18, y0 + 41, lw - 20);
    // hàng 3: nhiệm vụ hiện tại → phần thưởng
    const M = misNow(), mw = Math.min(W - 16, 420);
    ctx.fillStyle = 'rgba(22,19,17,.78)'; rr(8, y0 + 58, mw, 26, 13); ctx.fill();
    if (M) {
      const v = Math.min(M.n, misVal(M));
      ctx.fillStyle = 'rgba(255,210,63,.35)'; rr(8, y0 + 58, mw * v / M.n, 26, 13); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(800, 12);
      ctx.fillText(`🎯 ${M.t}  ${fmt(v)}/${fmt(M.n)}  →  🎁 ${M.p}`, 18, y0 + 71, mw - 20);
    } else { ctx.fillStyle = '#ffd23f'; ctx.font = F(800, 12); ctx.fillText('👑 Đã nhận đủ tới iPhone 18 Pro Max!', 18, y0 + 71, mw - 20); }
    // nút tạm dừng
    const pb = pauseBtn(); ctx.fillStyle = 'rgba(22,19,17,.75)'; rr(pb.x, pb.y, pb.s, pb.s, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(pb.x + 13, pb.y + 11, 4, 16); ctx.fillRect(pb.x + 21, pb.y + 11, 4, 16);
    // đồng hồ trùm sắp tới
    // kỹ năng (bấm được)
    for (const b of skillBtns()) {
      const sk = b.k, cd = R.cd[sk.k], full = sk.cd, active = (sk.k === 'shield' && R.shieldT > 0) || (sk.k === 'magnet' && R.magnetT > 0);
      ctx.fillStyle = active ? 'rgba(255,122,26,.9)' : 'rgba(22,19,17,.82)'; rr(b.x, b.y, b.s, b.s, 14); ctx.fill();
      ctx.strokeStyle = cd > 0 ? '#3a322b' : '#ff7a1a'; ctx.lineWidth = 2; ctx.stroke();
      emo(sk.ic, b.s * .42, b.x + b.s / 2, b.y + b.s * .4);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = F(800, Math.max(9, b.s * .2)); ctx.fillText(R.mode === 'cam' ? (sk.k === 'shoot' ? 'tự bắn' : sk.g) : sk.n, b.x + b.s / 2, b.y + b.s * .82);
      if (cd > 0 && full > 1) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.moveTo(b.x + b.s / 2, b.y + b.s / 2); ctx.arc(b.x + b.s / 2, b.y + b.s / 2, b.s * .6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cd / full); ctx.closePath(); ctx.save(); rr(b.x, b.y, b.s, b.s, 14); ctx.clip(); ctx.fill(); ctx.restore(); ctx.fillStyle = '#fff'; ctx.font = F(900, b.s * .28); ctx.fillText(Math.ceil(cd), b.x + b.s / 2, b.y + b.s * .45); }
    }
    // gợi ý
    const sb = skillBtns()[0], tw = sb.x - 18;
    if (tw > 260) { ctx.textAlign = 'left'; ctx.font = F(700, 13); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText('💡 ' + TIPS[R.tip], 12, sb.y + sb.s / 2, tw); }
  }
  function drawFx() {
    for (const f of R.fx) {
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      if (f.dot) { ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
      else { ctx.font = F(900, f.size || 17); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y); }
    }
    ctx.globalAlpha = 1;
  }
  function draw() {
    if (!R.L) R.L = lay();
    ctx.save();
    if (R.shake) ctx.translate((Math.random() - .5) * 14 * R.shake, (Math.random() - .5) * 14 * R.shake);
    const hs = drawCamera();
    drawWorld();
    ctx.save(); ctx.beginPath(); ctx.rect(0, R.L.gy, W, R.L.gh); ctx.clip();
    for (const e of R.ents) drawEnt(e);
    drawBoss(); drawBullets(); drawChar(); drawFx();
    ctx.restore();
    drawStrings(hs);
    drawHud();
    ctx.restore();
  }
})();
