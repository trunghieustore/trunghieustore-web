'use strict';
/* =====================================================================
   Chế độ 3: THỢ SỬA 3D — đi lại trong khu phố 3D làm nhiệm vụ, điều khiển bằng tay.
   Camera trước ở nửa trên (giống Thợ Sửa Bay), thế giới 3D (Three.js) ở dưới.
   Tay như cần lái: đưa tay lên = đi tới, hạ xuống = dừng/lùi, sang trái/phải = rẽ;
   chụm rồi bật mở ngón cái + trỏ = nhảy. Cảm ứng: cần ảo + nút nhảy. Phím: WASD/mũi tên + Space.
   Dùng chung với index.html: S, save, rankOf, RANKS, PHONES, HAND, video, ctx (canvas 2D phủ trên), W, H, DPR...
   ===================================================================== */
(() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
  let T = null;              // thư viện three
  let Q = null;              // trạng thái lượt chơi
  let world = null;          // cảnh đã dựng (dựng 1 lần)
  const cv3 = document.createElement('canvas');
  cv3.id = 'cv3d';
  cv3.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;display:none';
  document.getElementById('cv').before(cv3);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const FONT = () => getComputedStyle(document.body).fontFamily;
  const F = (w, px) => `${w} ${px}px ${FONT()}`;
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  /* ---------------- Nhiệm vụ ---------------- */
  const NPCS = [
    {n:'Chú Ba', c:0x2563eb}, {n:'Cô Tư', c:0xdb2777}, {n:'Anh Năm', c:0x16a34a}, {n:'Bé Na', c:0xf59e0b}, {n:'Bác Sáu', c:0x7c3aed},
  ];
  // k: goto | collect | deliver | catch ; t = giây (0 = không giới hạn)
  const BASE = [
    {k:'goto',    t:0,  txt:() => 'Đi tới tiệm APPLE49 nhận việc', to:'home'},
    {k:'collect', n:6,  t:0,  txt:n => `Nhặt ${n} linh kiện rơi trên phố`},
    {k:'deliver', t:0,  from:'npc', to:'home', txt:(n, a) => `Nhận máy hỏng của ${a} rồi mang về tiệm APPLE49`},
    {k:'catch',   n:3,  t:0,  txt:n => `Bắt ${n} máy dựng đang chạy lung tung`},
    {k:'deliver', t:70, from:'home', to:'npc', txt:(n, a) => `Giao máy đã sửa cho ${a}`},
    {k:'collect', n:12, t:70, txt:n => `Nhặt ${n} linh kiện`},
    {k:'goto',    t:45, to:'shop', txt:(n, a) => `Chạy tới tiệm ${a}`},
    {k:'catch',   n:6,  t:90, txt:n => `Bắt ${n} máy dựng`},
  ];
  function missionDef(i) {
    const b = BASE[i % BASE.length], lap = Math.floor(i / BASE.length);
    return {...b, n:b.n ? Math.round(b.n * (1 + lap * .5)) : 0, t:b.t ? Math.max(25, Math.round(b.t * Math.pow(.85, lap))) : (lap ? 90 : 0), i};
  }
  const prizeOf = i => { const P = PHONES.slice().sort((a, b) => a.r - b.r || a.t - b.t); return P[i % P.length]; };

  /* ---------------- Nạp three + dựng thế giới ---------------- */
  async function loadThree() { if (!T) T = await import(THREE_URL); return T; }
  function labelTex(text, bg, fg, w, h) {
    const c = document.createElement('canvas'); c.width = w || 256; c.height = h || 64; const k = c.getContext('2d');
    k.fillStyle = bg; k.fillRect(0, 0, c.width, c.height);
    k.fillStyle = fg || '#fff'; k.font = `900 ${Math.round(c.height * .55)}px ${FONT()}`; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(text, c.width / 2, c.height / 2 + 2, c.width - 12);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function sprite(text, bg, scale, fg) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const k = c.getContext('2d');
    k.font = `900 44px ${FONT()}`; const tw = Math.min(244, k.measureText(text).width + 34);
    k.fillStyle = bg; k.beginPath(); k.roundRect ? k.roundRect((256 - tw) / 2, 8, tw, 64, 32) : k.rect((256 - tw) / 2, 8, tw, 64); k.fill();
    k.fillStyle = fg || '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, 128, 42, 236);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true}));
    s.scale.set(scale * 3.2, scale, 1); s.renderOrder = 10; return s;
  }
  function emojiSprite(e, size) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d');
    k.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(e, 64, 70);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({map:t, transparent:true})); s.scale.set(size, size, 1); return s;
  }
  const SIGNS = ['SỬA ĐT', 'ÉP KÍNH', 'THAY PIN', 'PHỤ KIỆN', 'THU MUA', 'SỬA MAIN', 'FACE ID', 'CAMERA'];
  const SIGN_COL = ['#c0392b', '#1d4ed8', '#047857', '#7c2d12', '#6d28d9', '#0f766e'];
  const ROAD = 30, ROADW = 8, LIM = 74;
  function buildWorld() {
    const scene = new T.Scene();
    scene.background = new T.Color(0x8fd3ff); scene.fog = new T.Fog(0x8fd3ff, 45, 110);
    scene.add(new T.HemisphereLight(0xffffff, 0x556655, 1.6));
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(30, 60, 20); scene.add(sun);
    const M = c => new T.MeshLambertMaterial({color:c});
    // nền + đường
    const ground = new T.Mesh(new T.PlaneGeometry(260, 260), M(0x9bbf7a)); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const roadM = M(0x3b3833), walkM = M(0xcfc8bc), lineM = new T.MeshBasicMaterial({color:0xffffff});
    for (let k = -2; k <= 2; k++) {
      const p = k * ROAD;
      for (const [w, h, x, z] of [[ROADW + 3, 170, p, 0], [170, ROADW + 3, 0, p]]) { const s = new T.Mesh(new T.PlaneGeometry(w, h), walkM); s.rotation.x = -Math.PI / 2; s.position.set(x, .01, z); scene.add(s); }
    }
    for (let k = -2; k <= 2; k++) {
      const p = k * ROAD;
      for (const [w, h, x, z] of [[ROADW, 170, p, 0], [170, ROADW, 0, p]]) { const r = new T.Mesh(new T.PlaneGeometry(w, h), roadM); r.rotation.x = -Math.PI / 2; r.position.set(x, .02, z); scene.add(r); }
      for (let d = -80; d < 80; d += 6) {
        const a = new T.Mesh(new T.PlaneGeometry(.35, 2.4), lineM); a.rotation.x = -Math.PI / 2; a.position.set(p, .03, d); scene.add(a);
        const b = new T.Mesh(new T.PlaneGeometry(2.4, .35), lineM); b.rotation.x = -Math.PI / 2; b.position.set(d, .03, p); scene.add(b);
      }
    }
    // nhà: mỗi khối phố 4 căn ở 4 góc, biển hiệu quay ra đường gần nhất
    const boxes = [], spots = [];
    let si = 0;
    for (let bx = -2; bx < 2; bx++) for (let bz = -2; bz < 2; bz++) {
      const cx = bx * ROAD + ROAD / 2, cz = bz * ROAD + ROAD / 2;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const w = 8.5, d = 8.5, h = 5 + Math.random() * 9;
        const x = cx + sx * 5.6, z = cz + sz * 5.6;
        const home = bx === 0 && bz === -1 && sx === -1 && sz === -1;
        const col = home ? 0xfff1e6 : [0xe9d3b0, 0xcfe0d6, 0xf0c8b8, 0xd6d2ec, 0xf3e3a6, 0xdbe4ee][Math.floor(Math.random() * 6)];
        const b = new T.Mesh(new T.BoxGeometry(w, h, d), M(col)); b.position.set(x, h / 2, z); scene.add(b);
        boxes.push({x0:x - w / 2, x1:x + w / 2, z0:z - d / 2, z1:z + d / 2});
        // mặt tiền: quay về phía z (đường ngang) hoặc x (đường dọc)
        const faceZ = home ? true : Math.random() < .5;
        const name = home ? 'APPLE49' : SIGNS[si++ % SIGNS.length];
        const tex = labelTex(name, home ? '#ff7a1a' : SIGN_COL[si % SIGN_COL.length], '#fff', 512, 128);
        const sign = new T.Mesh(new T.PlaneGeometry(home ? 7.6 : 6.4, home ? 1.9 : 1.6), new T.MeshBasicMaterial({map:tex}));
        const glass = new T.Mesh(new T.PlaneGeometry(5.6, 2.4), new T.MeshLambertMaterial({color:0x2a4258}));
        const awn = new T.Mesh(new T.BoxGeometry(7, .25, 1.4), M(home ? 0xe05a00 : [0xe05a00, 0x1d4ed8, 0x047857][si % 3]));
        let fx, fz, ry;
        if (faceZ) { fx = x; fz = z + sz * (d / 2 + .02); ry = sz > 0 ? 0 : Math.PI; }
        else { fx = x + sx * (w / 2 + .02); fz = z; ry = sx > 0 ? Math.PI / 2 : -Math.PI / 2; }
        for (const [m, y] of [[sign, Math.min(h - .9, 4.4)], [glass, 1.4], [awn, 2.9]]) { m.position.set(fx, y, fz); m.rotation.y = ry; scene.add(m); }
        const out = faceZ ? [0, sz] : [sx, 0];
        awn.position.x += out[0] * .6; awn.position.z += out[1] * .6;
        spots.push({name, home, x:fx + out[0] * 2.4, z:fz + out[1] * 2.4});
      }
    }
    // cây + đèn đường dọc vỉa hè
    const trunk = M(0x7c4a21), leaf = M(0x2f8a3e), pole = M(0x444444), lamp = new T.MeshBasicMaterial({color:0xffe9a8});
    const trees = [];
    for (let k = -2; k <= 2; k++) for (let d = -66; d <= 66; d += 22) {
      for (const [x, z] of [[k * ROAD + 5.2, d + 7], [d + 7, k * ROAD - 5.2]]) {
        if (Math.random() < .5) {
          const t1 = new T.Mesh(new T.CylinderGeometry(.18, .25, 2, 6), trunk); t1.position.set(x, 1, z); scene.add(t1);
          const t2 = new T.Mesh(new T.ConeGeometry(1.3, 2.8, 7), leaf); t2.position.set(x, 3.2, z); scene.add(t2); trees.push({x, z, m:[t1, t2]});
        } else {
          const p1 = new T.Mesh(new T.CylinderGeometry(.08, .1, 4, 6), pole); p1.position.set(x, 2, z); scene.add(p1);
          const p2 = new T.Mesh(new T.SphereGeometry(.3, 8, 6), lamp); p2.position.set(x, 4.1, z); scene.add(p2);
        }
      }
    }
    // mục tiêu: cột sáng + vòng
    const beam = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 30, 20, 1, true), new T.MeshBasicMaterial({color:0xff7a1a, transparent:true, opacity:.28, side:T.DoubleSide, depthWrite:false}));
    beam.position.y = 15; const ring = new T.Mesh(new T.RingGeometry(1.4, 2, 28), new T.MeshBasicMaterial({color:0xffb020, side:T.DoubleSide}));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .06;
    const marker = new T.Group(); marker.add(beam, ring); scene.add(marker);
    // mũi tên chỉ đường trên đầu nhân vật
    const arrow = new T.Mesh(new T.ConeGeometry(.45, 1.2, 12), new T.MeshBasicMaterial({color:0xff7a1a}));
    arrow.geometry.rotateX(Math.PI / 2); scene.add(arrow);
    const hero = makeHero(); scene.add(hero.g);
    const carry = emojiSprite('📱', 1.1); carry.visible = false; hero.g.add(carry); carry.position.set(0, 3.1, 0);
    // khách hàng
    const npcs = NPCS.map((n, i) => {
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(.45, .5, 1.5, 10), M(n.c)); body.position.y = .95; g.add(body);
      const head = new T.Mesh(new T.SphereGeometry(.42, 12, 10), M(0xf1c27d)); head.position.y = 2.05; g.add(head);
      const tag = sprite(n.n, 'rgba(22,19,17,.85)', .7); tag.position.y = 3; g.add(tag);
      const ex = sprite('❗ CẦN GIÚP', '#e11d48', .7); ex.position.y = 3.8; ex.visible = false; g.add(ex);
      const sp = spots.filter(s => !s.home)[(i * 3 + 2) % (spots.length - 1)];
      g.position.set(sp.x + .8, 0, sp.z + .8); scene.add(g);
      return {...n, g, ex, sp};
    });
    const cam = new T.PerspectiveCamera(62, 1, .1, 200);
    return {scene, cam, trees, boxes, spots, marker, arrow, hero, carry, npcs, items:[], foes:[]};
  }
  // Anh thợ sửa: mũ cam "49", áo cam, tạp dề nâu, balo đồ nghề
  function makeHero() {
    const M = c => new T.MeshLambertMaterial({color:c});
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const legGeo = new T.BoxGeometry(.32, .9, .32);
    const legL = new T.Mesh(legGeo, M(0x1f2a44)), legR = legL.clone();
    legGeo.translate(0, -.45, 0);
    legL.position.set(-.2, .95, 0); legR.position.set(.2, .95, 0); body.add(legL, legR);
    const torso = new T.Mesh(new T.BoxGeometry(.9, 1, .55), M(0xff7a1a)); torso.position.y = 1.45; body.add(torso);
    const apron = new T.Mesh(new T.BoxGeometry(.7, .7, .05), M(0x3a2a1f)); apron.position.set(0, 1.35, .3); body.add(apron);
    const pack = new T.Mesh(new T.BoxGeometry(.7, .8, .35), M(0x7c2d12)); pack.position.set(0, 1.5, -.45); body.add(pack);
    const armGeo = new T.BoxGeometry(.22, .8, .22); armGeo.translate(0, -.4, 0);
    const armL = new T.Mesh(armGeo, M(0xf1c27d)), armR = armL.clone(); armL.position.set(-.58, 1.9, 0); armR.position.set(.58, 1.9, 0); body.add(armL, armR);
    const head = new T.Mesh(new T.SphereGeometry(.42, 16, 12), M(0xf1c27d)); head.position.y = 2.3; body.add(head);
    const cap = new T.Mesh(new T.SphereGeometry(.44, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe05a00)); cap.position.y = 2.38; body.add(cap);
    const brim = new T.Mesh(new T.BoxGeometry(.5, .06, .45), M(0xe05a00)); brim.position.set(0, 2.42, .45); body.add(brim);
    const eyeM = new T.MeshBasicMaterial({color:0x111111});
    for (const x of [-.14, .14]) { const e = new T.Mesh(new T.SphereGeometry(.05, 6, 6), eyeM); e.position.set(x, 2.32, .38); body.add(e); }
    const tag = new T.Mesh(new T.PlaneGeometry(.5, .25), new T.MeshBasicMaterial({map:labelTex('49', '#e05a00', '#fff', 128, 64)}));
    tag.position.set(0, 2.62, .33); tag.rotation.x = -.5; body.add(tag);
    const shadow = new T.Mesh(new T.CircleGeometry(.6, 16), new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.25, depthWrite:false}));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .04;
    return {g, body, legL, legR, armL, armR, shadow};
  }

  /* ---------------- Bắt đầu / kết thúc ---------------- */
  async function start3D(mode) {
    toast('⏳ Đang tải thế giới 3D...', 4000);
    try { await loadThree(); } catch (e) { console.warn('three', e); toast('Không tải được 3D (mạng yếu). Thử lại nhé!', 3000); show('sMenu'); return; }
    if (!world) { world = buildWorld(); world.scene.add(world.hero.shadow); }
    if (!Q) {
      try { Q = {renderer: new T.WebGLRenderer({canvas:cv3, antialias:true, powerPreference:'high-performance'})}; }
      catch (e) { toast('Máy chưa hỗ trợ 3D (WebGL).', 3000); show('sMenu'); return; }
    }
    const r = Q.renderer;
    Object.assign(Q, {on:true, paused:false, mode, t:0, x:-14, z:-9, y:0, vy:0, yaw:0, speed:0, jumps:0, walk:0,
      done:0, coins:0, xp:0, parts:0, ctl:{turn:0, fwd:0}, joy:null, ctlIdx:-1, jumpFx:0, yawPend:0, G:newG(),
      pr:Math.min(devicePixelRatio || 1, 1.5), slow:0, fr:0, prizes:[]});
    r.setPixelRatio(Q.pr);
    running = false; lastGame = '3d';
    show(null); $('hud').hidden = true; $('tools').hidden = true; $('camBox').style.display = 'none';
    cv3.style.display = 'block'; Q.box = '';
    startMission();
    toast(mode === 'cam' ? '✋ Đưa tay lên để đi, sang trái/phải để rẽ' : '🕹 Kéo cần ở góc trái để đi, nút NHẢY ở góc phải', 3000);
  }
  function end3D() {
    if (!Q || !Q.on) return;
    Q.on = false; cv3.style.display = 'none';
    const rv = $('runVid'); rv.style.display = 'none'; rv.dataset.box = '';
    clearMissionStuff();
    endLabels(['Nhiệm vụ xong', 'Linh kiện nhặt', 'Phút chơi']);
    $('eTitle').textContent = Q.done ? '🏙 Xong ca ngoài phố!' : 'Hết ca!';
    $('eScore').textContent = Q.done; $('eFix').textContent = Q.parts; $('eCombo').textContent = Math.max(1, Math.round(Q.t / 60));
    $('eXp').textContent = '+' + fmt(Q.xp); $('eCoin').textContent = '+' + fmt(Q.coins); $('eBest').textContent = 'NV ' + ((S.m3 || 0) + 1);
    $('eBest').nextElementSibling.textContent = 'Nhiệm vụ đang tới';
    $('eUp').innerHTML = Q.prizes.length ? `<div class="up">🎁</div><p class="sub"><b style="color:var(--gold)">Máy nhận được: ${Q.prizes.join(', ')}</b></p>` : '';
    rankHTML('e'); show('sEnd');
  }
  function pause3D() { if (!Q || !Q.on || Q.paused) return; Q.paused = true; show('sPause'); }
  window.start3D = start3D;
  w3Hook = {
    on: () => !!(Q && Q.on),
    frame(dt) { if (!Q.paused) update(dt); draw(); },
    resume() { Q.paused = false; },
    quit() { end3D(); },
    again() { start3D(Q ? Q.mode : 'touch'); },
    state: () => Q,
    shareText: RK => `Mình vừa làm ${Q.done} nhiệm vụ trong khu phố 3D của game Thợ Sửa 3D (TrungHieuStore), cấp "${RK.n}". Đi lại bằng tay qua camera, chơi thử:`,
  };
  $('b3dCam').onclick = () => startCamera('3d');
  $('b3dTouch').onclick = () => { stopCam(); start3D('touch'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause3D(); });

  /* ---------------- Nhiệm vụ: tạo / kiểm tra ---------------- */
  function clearMissionStuff() {
    if (!world) return;
    for (const it of world.items) world.scene.remove(it.s);
    for (const f of world.foes) world.scene.remove(f.g);
    world.items = []; world.foes = [];
    world.npcs.forEach(n => n.ex.visible = false); world.carry.visible = false;
  }
  function roadPoint(near, rad) {
    // điểm ngẫu nhiên trên đường/vỉa hè quanh 1 vị trí
    for (let k = 0; k < 40; k++) {
      const onX = Math.random() < .5, line = Math.round((onX ? near.x : near.z) / ROAD + rnd(-1, 1)) * ROAD;
      const along = clamp((onX ? near.z : near.x) + rnd(-rad, rad), -LIM + 4, LIM - 4);
      const off = rnd(-3, 3), p = onX ? {x:clamp(line, -60, 60) + off, z:along} : {x:along, z:clamp(line, -60, 60) + off};
      if (!blocked(p.x, p.z, .8)) return p;
    }
    return {x:near.x, z:near.z};
  }
  function startMission() {
    clearMissionStuff();
    const i = S.m3 || 0, M = missionDef(i), w = world;
    const npc = w.npcs[i % w.npcs.length], home = w.spots.find(s => s.home);
    const shops = w.spots.filter(s => !s.home), shop = shops[(i * 5 + 3) % shops.length];
    Q.m = {...M, npc, home, shop, got:0, phase:0, left:M.t};
    Q.m.title = M.txt(M.n, M.k === 'goto' && M.to === 'shop' ? shop.name : npc.n);
    if (M.k === 'collect') for (let k = 0; k < M.n; k++) { const p = roadPoint({x:Q.x, z:Q.z}, 32), e = ['🔋', '📱', '🔩', '💾', '🔌', '📷'][k % 6], s = emojiSprite(e, 1.4); s.position.set(p.x, 1.2, p.z); w.scene.add(s); w.items.push({s, x:p.x, z:p.z}); }
    if (M.k === 'catch') for (let k = 0; k < M.n; k++) { const p = roadPoint({x:Q.x, z:Q.z}, 30); const f = makeFoe(); f.g.position.set(p.x, 0, p.z); w.scene.add(f.g); w.foes.push(f); }
    if (M.k === 'deliver' && M.from === 'npc') npc.ex.visible = true;
    if (M.k === 'deliver' && M.from === 'home') world.carry.visible = false;
    Q.banner = 3;
    toast('📋 Nhiệm vụ ' + (i + 1) + ': ' + Q.m.title, 3200);
  }
  function makeFoe() {
    const g = new T.Group();
    const b = new T.Mesh(new T.BoxGeometry(.9, 1.6, .25), new T.MeshLambertMaterial({color:0x20222a})); b.position.y = 1.1; g.add(b);
    const scr = new T.Mesh(new T.PlaneGeometry(.75, 1.4), new T.MeshBasicMaterial({map:labelTex('⚠', '#7a0f14', '#ffd23f', 64, 128)})); scr.position.set(0, 1.1, .13); g.add(scr);
    const tag = sprite('MÁY DỰNG', '#e11d48', .65); tag.position.y = 2.5; g.add(tag);
    return {g, dir:Math.random() * 6.28, sp:rnd(2.5, 4), t:0};
  }
  function missionTarget() {
    const m = Q.m;
    if (m.k === 'goto') return m.to === 'home' ? m.home : m.shop;
    if (m.k === 'deliver') {
      const a = m.from === 'npc' ? {x:m.npc.g.position.x, z:m.npc.g.position.z} : m.home;
      const b = m.to === 'npc' ? {x:m.npc.g.position.x, z:m.npc.g.position.z} : m.home;
      return m.phase === 0 ? a : b;
    }
    const L = m.k === 'collect' ? world.items.map(i => ({x:i.s.position.x, z:i.s.position.z})) : world.foes.map(f => ({x:f.g.position.x, z:f.g.position.z}));
    let best = null, bd = 1e9; for (const p of L) { const d = Math.hypot(p.x - Q.x, p.z - Q.z); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  function missionDone() {
    const i = S.m3 || 0, coins = 40 + i * 15, xp = Math.round((60 + i * 20) * (Q.mode === 'cam' ? 1.5 : 1)), ph = prizeOf(i);
    S.m3 = i + 1; S.coin += coins; S.xp += xp; S.fixed++;
    S.col[ph.m] = (S.col[ph.m] || 0) + 1; save();
    Q.done++; Q.coins += coins; Q.xp += xp; Q.prizes.push(ph.m);
    sfx('up'); toast(`✅ Xong! +${coins}🪙 +${xp} KN · 🎁 ${ph.m}`, 2800);
    setTimeout(() => { if (Q && Q.on) startMission(); }, 1600);
    Q.m.finished = true;
  }
  function checkMission(dt) {
    const m = Q.m; if (!m || m.finished) return;
    if (m.t) { m.left -= dt; if (m.left <= 0) { sfx('miss'); toast('⏰ Hết giờ! Làm lại nhiệm vụ này nhé', 2400); startMission(); return; } }
    const near = (p, r) => p && Math.hypot(p.x - Q.x, p.z - Q.z) < (r || 2.6);
    if (m.k === 'goto' && near(missionTarget())) missionDone();
    if (m.k === 'deliver') {
      if (m.phase === 0 && near(missionTarget())) { m.phase = 1; world.carry.visible = true; m.npc.ex.visible = false; sfx('done'); toast(m.from === 'npc' ? `📱 Đã nhận máy của ${m.npc.n}! Mang về tiệm` : `📱 Đã lấy máy! Giao cho ${m.npc.n}`, 2200); }
      else if (m.phase === 1 && near(missionTarget())) { world.carry.visible = false; missionDone(); }
    }
    if (m.k === 'collect') {
      for (const it of world.items.slice()) if (Math.hypot(it.s.position.x - Q.x, it.s.position.z - Q.z) < 1.6 && Q.y < 2.5) {
        world.scene.remove(it.s); world.items.splice(world.items.indexOf(it), 1); m.got++; Q.parts++; sfx('step');
      }
      if (m.got >= m.n) missionDone();
    }
    if (m.k === 'catch') {
      for (const f of world.foes.slice()) if (Math.hypot(f.g.position.x - Q.x, f.g.position.z - Q.z) < 1.5) {
        world.scene.remove(f.g); world.foes.splice(world.foes.indexOf(f), 1); m.got++; sfx('done'); toast(`🚫 Bắt được máy dựng! ${m.got}/${m.n}`, 1200);
      }
      if (m.got >= m.n) missionDone();
    }
  }

  /* ---------------- Va chạm ---------------- */
  function blocked(x, z, r) { for (const b of world.boxes) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return b; return null; }
  function pushOut(r) {
    for (const b of world.boxes) {
      if (Q.x > b.x0 - r && Q.x < b.x1 + r && Q.z > b.z0 - r && Q.z < b.z1 + r) {
        const dx0 = Q.x - (b.x0 - r), dx1 = (b.x1 + r) - Q.x, dz0 = Q.z - (b.z0 - r), dz1 = (b.z1 + r) - Q.z, m = Math.min(dx0, dx1, dz0, dz1);
        if (m === dx0) Q.x = b.x0 - r; else if (m === dx1) Q.x = b.x1 + r; else if (m === dz0) Q.z = b.z0 - r; else Q.z = b.z1 + r;
      }
    }
    Q.x = clamp(Q.x, -LIM, LIM); Q.z = clamp(Q.z, -LIM, LIM);
  }

  /* ---------------- Bố cục 2D phủ trên (camera + HUD) ---------------- */
  function lay() {
    const cam = Q.mode === 'cam';
    const camH = cam ? Math.round(H * (W > H ? .44 : .4)) : 0;
    const camW = cam ? Math.min(W, Math.round(camH * 16 / 9)) : 0;
    const gy = cam ? camH + 6 : 0;
    return {cam, camH, camW, camX:(W - camW) / 2, gy, gh:H - gy};
  }
  function camMap(L) {
    const vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const sc = Math.max(L.camW / vw, L.camH / vh), sw = L.camW / sc, sh = L.camH / sc, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    return p => [L.camX + L.camW - (p.x * vw - sx) * sc, (p.y * vh - sy) * sc];
  }
  /* ---------------- Cử chỉ tay ----------------
     👆 gõ ngón liên tục (như bấm phím) = đi tới, tay đứng yên = dừng
     👋 vẩy sang trái/phải = quay 90° (góc nhìn quay theo)
     ✊ nắm tay rồi vẩy lên = nhảy                                   */
  const GS = [1, .78, .6]; // hệ số ngưỡng theo độ nhạy (Vừa / Nhạy / Rất nhạy)
  const TIPS = [[8, 5], [12, 9], [16, 13], [20, 17]];
  function newG() {
    let sv = 0; try { sv = Math.max(0, Math.min(2, +localStorage.getItem('th_sens') || 0)); } catch (e) {}
    return {sens:sv, lm:null, t:0, s:0, hist:[], vec:null, act:0, nf:.5, walk:0, fistT:-9, cool:0, jcool:0, lastDir:0, lastSwT:-9, flash:null, flashT:0, trail:[]};
  }
  function gestureCtl(h) {
    const G = Q.G, lm = h.lm;
    if (lm === G.lm) return; // chưa có khung camera mới
    const now = performance.now() / 1000, fdt = G.t ? clamp(now - G.t, .008, .2) : .033;
    G.lm = lm; G.t = now;
    const vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const P = i => ({x:(1 - lm[i].x) * vw, y:lm[i].y * vh, z:lm[i].z * vw}); // soi gương như màn hình
    const w = P(0), m5 = P(5), m9 = P(9), m17 = P(17);
    const ps = Math.hypot(w.x - m9.x, w.y - m9.y) || 1;
    G.s = G.s ? G.s + (ps - G.s) * .25 : ps;
    const s = G.s, k = GS[G.sens] || 1;
    const c = {t:now, x:(w.x + m5.x + m9.x + m17.x) / 4, y:(w.y + m5.y + m9.y + m17.y) / 4};
    G.palmPt = c;
    G.trail.push(c); while (G.trail.length && now - G.trail[0].t > .35) G.trail.shift();
    G.hist.push(c); while (G.hist.length > 1 && now - G.hist[0].t > .28) G.hist.shift();
    const o = G.hist[0], dx = (c.x - o.x) / s, dy = (c.y - o.y) / s;
    const prev = G.trail.length > 1 ? G.trail[G.trail.length - 2] : c, pv = Math.hypot(c.x - prev.x, c.y - prev.y) / s / fdt;
    // ✊ nắm tay (4 ngón gập)
    const f = h.f || [1, 1, 1, 1, 1], fist = !f[1] && !f[2] && !f[3] && !f[4];
    if (fist) G.fistT = now;
    G.fist = fist;
    // ✊ + vẩy lên = nhảy
    if (now > G.jcool && now - G.fistT < .55 && -dy > .85 * k && -dy > Math.abs(dx) * 1.2) {
      jump(); G.jcool = now + .45; G.cool = Math.max(G.cool, now + .3); G.hist = [c]; G.flash = '⤒ NHẢY'; G.flashT = now;
    }
    // 👋 vẩy trái / phải = quay
    else if (now > G.cool && Math.abs(dx) > 1.05 * k && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const dir = Math.sign(dx);
      if (dir === -G.lastDir && now - G.lastSwT < 1.1) { G.hist = [c]; } // tay đưa về chỗ cũ: bỏ qua
      else {
        Q.yawPend += -dir * Math.PI / 2; G.lastDir = dir; G.lastSwT = now; G.cool = now + .38; G.hist = [c];
        G.flash = dir < 0 ? '⟲ QUẸO TRÁI' : 'QUẸO PHẢI ⟳'; G.flashT = now; sfx('step');
      }
    }
    // 👆 gõ ngón = đi: đo cử động riêng của từng ngón so với gốc ngón (bỏ phần cả bàn tay xoay/dời)
    const v = TIPS.map(([t, m]) => { const a = P(t), b = P(m); return [(a.x - b.x) / s, (a.y - b.y) / s, (a.z - b.z) / s * .6]; });
    if (G.vec) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) v[i][j] = G.vec[i][j] + (v[i][j] - G.vec[i][j]) * .4; // lọc rung
      const d = v.map((x, i) => x.map((y, j) => y - G.vec[i][j]));
      const mean = [0, 1, 2].map(j => (d[0][j] + d[1][j] + d[2][j] + d[3][j]) / 4);
      let act = 0; for (const x of d) act += Math.hypot(x[0] - mean[0] * .6, x[1] - mean[1] * .6, x[2] - mean[2] * .6);
      let rate = act / fdt;
      if (pv > 2.2) rate *= .15; // đang vẩy cả tay: không tính là gõ ngón
      if (now - G.fistT < .3) rate = 0; // đang nắm tay để nhảy
      G.act += (rate - G.act) * (1 - Math.exp(-fdt * 6));
      // nền nhiễu tự thích nghi theo bàn tay/camera của từng người
      // 1 giây đầu khi tay vào khung: dò nhanh độ rung của camera; sau đó chỉ nâng nền khi gần mức rung
      if (G.calT == null) G.calT = now;
      G.cal = now - G.calT < 1;
      if (G.cal) G.nf += (G.act - G.nf) * (1 - Math.exp(-fdt * 4));
      else if (G.act < G.nf) G.nf += (G.act - G.nf) * (1 - Math.exp(-fdt * 3));
      else if (G.act < G.nf * 1.3 + .15) G.nf += (G.act - G.nf) * (1 - Math.exp(-fdt * .5));
      const e = G.cal ? 0 : G.act - G.nf * 1.15 - .25 * k;
      G.walk = clamp(e / (2 * k), 0, 1);
    }
    G.vec = v;
  }
  function jump() { if (!Q || Q.jumps >= 2) return; Q.vy = Q.jumps ? 7 : 8.5; Q.jumps++; Q.jumpFx = .3; sfx('step'); }

  /* ---------------- Điều khiển cảm ứng / phím ---------------- */
  function joyBase() { const L = Q.L, r = Math.min(70, L.gh * .16); return {x:24 + r, y:H - 24 - r - 60, r}; }
  function jumpBtn() { const L = Q.L, r = Math.min(46, L.gh * .11); return {x:W - 24 - r, y:H - 24 - r - 60, r}; }
  function pauseBtn() { return {x:W - 46, y:Q.L.gy + 8, s:38}; }
  cv.addEventListener('pointerdown', e => {
    if (!Q || !Q.on || Q.paused) return;
    const x = e.clientX, y = e.clientY, pb = pauseBtn();
    if (x >= pb.x && x <= pb.x + pb.s && y >= pb.y && y <= pb.y + pb.s) { pause3D(); return; }
    const jb = jumpBtn(); if (Math.hypot(x - jb.x, y - jb.y) < jb.r * 1.3) { jump(); return; }
    if (Q.mode !== 'cam' && y > Q.L.gy && x < W * .6) { Q.joy = {id:e.pointerId, x0:x, y0:y, x, y}; }
  });
  cv.addEventListener('pointermove', e => { if (Q && Q.joy && Q.joy.id === e.pointerId) { Q.joy.x = e.clientX; Q.joy.y = e.clientY; } });
  addEventListener('pointerup', e => { if (Q && Q.joy && Q.joy.id === e.pointerId) Q.joy = null; });
  const KEYS = {};
  addEventListener('keydown', e => { if (!Q || !Q.on) return; const k = e.key.toLowerCase(); KEYS[k] = 1; if (k === ' ') { e.preventDefault(); jump(); } if (k === 'escape' || k === 'p') pause3D(); });
  addEventListener('keyup', e => { KEYS[e.key.toLowerCase()] = 0; });

  /* ---------------- Cập nhật ---------------- */
  function update(dt) {
    const L = Q.L = lay();
    Q.t += dt; Q.jumpFx = Math.max(0, Q.jumpFx - dt); Q.banner = Math.max(0, (Q.banner || 0) - dt);
    let turn = 0, fwd = 0;
    if (Q.mode === 'cam') {
      const hs = HAND.hands || [];
      if (hs.length) {
        const h = hs[hs.length - 1]; Q.ctlIdx = hs.length - 1;
        gestureCtl(h); fwd = Q.G.walk;
      } else { Q.ctlIdx = -1; Q.G.walk = 0; Q.G.act *= .9; Q.G.lm = null; Q.G.vec = null; Q.G.calT = null; Q.G.hist = []; Q.G.trail = []; Q.G.palmPt = null; }
    } else if (Q.joy) {
      const jb = joyBase(), dx = (Q.joy.x - Q.joy.x0) / jb.r, dy = (Q.joy.y0 - Q.joy.y) / jb.r;
      turn = clamp(dx, -1, 1); fwd = clamp(dy, -1, 1);
    }
    if (KEYS.arrowleft || KEYS.a) turn = -1; if (KEYS.arrowright || KEYS.d) turn = 1;
    if (KEYS.arrowup || KEYS.w) fwd = 1; if (KEYS.arrowdown || KEYS.s) fwd = -1;
    Q.ctl = {turn, fwd};
    // di chuyển kiểu xe tăng: rẽ + đi tới/lùi
    Q.yaw -= turn * 2.4 * dt;
    { const st = Q.yawPend * (1 - Math.exp(-dt * 7)); Q.yaw += st; Q.yawPend -= st; }
    const target = fwd > 0 ? fwd * 8.5 : fwd * 3;
    Q.speed += (target - Q.speed) * (1 - Math.exp(-dt * 8));
    Q.x += Math.sin(Q.yaw) * Q.speed * dt; Q.z += Math.cos(Q.yaw) * Q.speed * dt;
    pushOut(.55);
    Q.vy -= 22 * dt; Q.y += Q.vy * dt; if (Q.y <= 0) { Q.y = 0; Q.vy = 0; Q.jumps = 0; }
    Q.walk += Math.abs(Q.speed) * dt * 2.2;
    // máy dựng chạy lung tung, né người chơi
    for (const f of world.foes) {
      f.t -= dt; if (f.t <= 0) { f.dir = Math.random() * 6.28; f.t = rnd(1, 2.5); }
      const dx = f.g.position.x - Q.x, dz = f.g.position.z - Q.z, d = Math.hypot(dx, dz);
      if (d < 7) f.dir = Math.atan2(dx, dz) + rnd(-.4, .4);
      const nx = f.g.position.x + Math.sin(f.dir) * f.sp * dt, nz = f.g.position.z + Math.cos(f.dir) * f.sp * dt;
      if (!blocked(nx, nz, .5) && Math.abs(nx) < LIM && Math.abs(nz) < LIM) { f.g.position.x = nx; f.g.position.z = nz; } else f.dir += Math.PI / 2;
      f.g.rotation.y = f.dir; f.g.position.y = Math.abs(Math.sin(Q.t * 9 + f.sp)) * .25;
    }
    for (const it of world.items) it.s.position.y = 1.2 + Math.sin(Q.t * 3 + it.x) * .2;
    checkMission(dt);
    // độ nét tự hạ khi máy chậm
    Q.slow = Q.slow * .97 + (dt > 1 / 40 ? 1 : 0) * .03; Q.fr++;
    if (Q.fr > 90 && Q.slow > .5 && Q.pr > .75) { Q.pr = Math.max(.75, Q.pr - .25); Q.renderer.setPixelRatio(Q.pr); Q.box = ''; Q.fr = 0; Q.slow = 0; }
  }

  /* ---------------- Vẽ ---------------- */
  function draw() {
    const L = Q.L || (Q.L = lay()), w = world, h3 = L.gh;
    // khung 3D
    const box = `${L.gy}|${W}|${h3}|${Q.pr}`;
    if (Q.box !== box) { Q.box = box; Object.assign(cv3.style, {top:L.gy + 'px', width:W + 'px', height:h3 + 'px'}); Q.renderer.setSize(W, h3, false); w.cam.aspect = W / h3; w.cam.updateProjectionMatrix(); }
    const hero = w.hero;
    hero.g.position.set(Q.x, Q.y, Q.z); hero.g.rotation.y = Q.yaw;
    hero.shadow.position.set(Q.x, .04, Q.z); hero.shadow.scale.setScalar(1 - Math.min(.5, Q.y / 6));
    const sw = Math.sin(Q.walk) * Math.min(1, Math.abs(Q.speed) / 4) * .8;
    hero.legL.rotation.x = Q.y > .1 ? -.6 : sw; hero.legR.rotation.x = Q.y > .1 ? .3 : -sw;
    hero.armL.rotation.x = -sw * .8; hero.armR.rotation.x = sw * .8;
    hero.body.position.y = Q.y > .05 ? 0 : Math.abs(Math.sin(Q.walk)) * .08 * Math.min(1, Math.abs(Q.speed) / 4);
    // camera theo sau lưng
    const fx = Math.sin(Q.yaw), fz = Math.cos(Q.yaw), cam = w.cam, k = 1 - Math.exp(-(Q.dtc || .016) * 6);
    // kéo camera lại gần khi sau lưng có nhà, để không bị che
    let D = 7.5;
    for (let d = 1; d <= 7.5; d += .5) if (blocked(Q.x - fx * d, Q.z - fz * d, .5)) { D = Math.max(1.8, d - .7); break; }
    const want = {x:Q.x - fx * D, y:Q.y + 4.6 + (7.5 - D) * .35, z:Q.z - fz * D};
    if (!Q.camInit) { cam.position.set(want.x, want.y, want.z); Q.camInit = true; }
    const cl = D < 7.5 ? .3 : .12;
    cam.position.x += (want.x - cam.position.x) * cl; cam.position.y += (want.y - cam.position.y) * cl; cam.position.z += (want.z - cam.position.z) * cl;
    // ẩn cây nằm giữa camera và nhân vật
    { const ax = cam.position.x, az = cam.position.z, bx = Q.x - ax, bz = Q.z - az, L2 = bx * bx + bz * bz || 1;
      for (const tr of w.trees) {
        const u = clamp(((tr.x - ax) * bx + (tr.z - az) * bz) / L2, 0, 1), ex = ax + bx * u - tr.x, ez = az + bz * u - tr.z;
        const vis = ex * ex + ez * ez > 2.6 || u > .97; if (tr.m[1].visible !== vis) tr.m[0].visible = tr.m[1].visible = vis;
      } }
    cam.lookAt(Q.x + fx * 3, Q.y + 1.6, Q.z + fz * 3);
    // mục tiêu + mũi tên
    const tg = Q.m && !Q.m.finished ? missionTarget() : null;
    w.marker.visible = !!tg && (Q.m.k === 'goto' || Q.m.k === 'deliver');
    if (tg) w.marker.position.set(tg.x, 0, tg.z);
    w.marker.children[1].scale.setScalar(1 + Math.sin(Q.t * 4) * .1);
    w.arrow.visible = !!tg;
    if (tg) { w.arrow.position.set(Q.x, Q.y + 3.9 + Math.sin(Q.t * 4) * .15, Q.z); w.arrow.lookAt(tg.x, Q.y + 3.9, tg.z); }
    Q.tgDist = tg ? Math.hypot(tg.x - Q.x, tg.z - Q.z) : 0;
    Q.renderer.render(w.scene, cam);
    // lớp 2D phủ trên: camera + HUD
    ctx.clearRect(0, 0, W, H);
    drawCamera(L);
    drawHud(L);
  }
  const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
  function drawCamera(L) {
    if (!L.cam) return;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, L.camH);
    const rv = $('runVid');
    if (rv.srcObject !== video.srcObject) { rv.srcObject = video.srcObject; rv.play().catch(() => {}); }
    const box = `${L.camX}|${L.camW}|${L.camH}`;
    if (rv.dataset.box !== box) { rv.dataset.box = box; Object.assign(rv.style, {left:L.camX + 'px', width:L.camW + 'px', height:L.camH + 'px', display:'block'}); }
    ctx.clearRect(L.camX, 0, L.camW, L.camH);
    const P = camMap(L), hs = HAND.hands || [];
    for (const h of hs) {
      const pts = h.lm.map(P);
      ctx.beginPath(); for (const [a, b] of BONES) { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); }
      ctx.strokeStyle = 'rgba(110,255,215,.28)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = 'rgba(120,255,220,.95)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#fff'; for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, 7); ctx.fill(); }
      h.pts = pts;
    }
    const G = Q.G, now = performance.now() / 1000;
    const M = p => P({x:1 - p.x / (video.videoWidth || 640), y:p.y / (video.videoHeight || 480)});
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // vệt lòng bàn tay (thấy rõ cú vẩy)
    if (G.trail.length > 1) {
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,176,32,.9)'; ctx.lineWidth = 6; ctx.beginPath();
      G.trail.forEach((p, i) => { const q = M(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.lineCap = 'butt';
    }
    if (G.palmPt) {
      const q = M(G.palmPt); ctx.fillStyle = G.fist ? '#ef4444' : '#ff7a1a'; ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      if (G.fist) { ctx.fillStyle = '#fff'; ctx.font = F(900, 13); ctx.fillText('✊ vẩy lên = NHẢY', q[0], q[1] - 24); }
    } else {
      ctx.fillStyle = 'rgba(22,19,17,.82)'; rr(W / 2 - 140, L.camH / 2 - 22, 280, 44, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(800, 14); ctx.fillText('✋ Đưa bàn tay vào khung', W / 2, L.camH / 2);
    }
    // chữ báo cú vẩy / nhảy
    if (G.flash && now - G.flashT < .7) {
      ctx.globalAlpha = 1 - (now - G.flashT) / .7;
      ctx.fillStyle = 'rgba(255,122,26,.92)'; rr(W / 2 - 110, L.camH * .32 - 26, 220, 52, 16); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(900, 24); ctx.fillText(G.flash, W / 2, L.camH * .32); ctx.globalAlpha = 1;
    }
    // thước "gõ ngón = đi"
    const bw = Math.min(260, L.camW - 40), bx = W / 2 - bw / 2, by = L.camH - 40;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(bx - 8, by - 22, bw + 16, 40, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(bx, by + 4, bw, 8, 4); ctx.fill();
    ctx.fillStyle = G.walk > .05 ? '#22c55e' : '#94a3b8'; rr(bx, by + 4, Math.max(8, bw * G.walk), 8, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = F(800, 12);
    ctx.fillText(G.cal ? '✋ Giữ tay yên 1 giây để dò tay…' : G.walk > .05 ? '👆 ĐANG ĐI · gõ nhanh = chạy nhanh' : '👆 Gõ ngón liên tục để ĐI · tay yên = dừng', W / 2, by - 8);
    const lb = '🔴 👆 gõ ngón = đi · 👋 vẩy = quay · ✊+vẩy lên = nhảy'; ctx.font = F(800, 11); ctx.fillStyle = 'rgba(0,0,0,.5)'; rr(L.camX + 8, 8 + (SAt()), ctx.measureText(lb).width + 18, 22, 11); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(lb, L.camX + 16, 19 + SAt());
    const g = ctx.createLinearGradient(0, L.camH, 0, L.gy); g.addColorStop(0, '#e05a00'); g.addColorStop(1, '#7c2d12');
    ctx.fillStyle = g; ctx.fillRect(0, L.camH, W, L.gy - L.camH);
  }
  let saEl = null;
  function SAt() { if (Q.mode === 'cam') return 0; if (!saEl) { saEl = document.createElement('div'); saEl.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)'; document.body.appendChild(saEl); } return parseFloat(getComputedStyle(saEl).paddingTop) || 0; }
  function drawHud(L) {
    const y0 = L.gy + 8 + (L.cam ? 0 : (Q.sat == null ? (Q.sat = SAt()) : Q.sat)), m = Q.m;
    // bảng nhiệm vụ
    const mw = Math.min(W - 64, 460);
    ctx.fillStyle = 'rgba(22,19,17,.85)'; rr(8, y0, mw, m && m.t ? 64 : 48, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    if (m) {
      ctx.fillStyle = '#ffb020'; ctx.font = F(800, 11); ctx.fillText(`📋 NHIỆM VỤ ${m.i + 1}`, 18, y0 + 13);
      ctx.fillStyle = '#fff'; ctx.font = F(800, 14);
      const prog = m.k === 'collect' || m.k === 'catch' ? `  ${m.got}/${m.n}` : m.k === 'deliver' ? (m.phase ? '  (đang mang máy 📱)' : '') : '';
      ctx.fillText(m.title + prog, 18, y0 + 33, mw - 20);
      if (m.t) { const left = Math.max(0, Math.ceil(m.left)); ctx.fillStyle = left <= 10 ? '#ff5a5f' : '#a69d94'; ctx.font = F(800, 12); ctx.fillText(`⏰ còn ${left} giây`, 18, y0 + 52); }
    }
    // khoảng cách + xu
    const y1 = y0 + (m && m.t ? 72 : 56);
    const info = `📍 còn ${Math.round(Q.tgDist || 0)} m   ·   🪙 ${fmt(S.coin)}   ·   ✅ ${Q.done}`;
    ctx.font = F(800, 12); const iw = ctx.measureText(info).width + 20;
    ctx.fillStyle = 'rgba(22,19,17,.7)'; rr(8, y1, iw, 24, 12); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(info, 18, y1 + 12);
    // tạm dừng
    const pb = pauseBtn(); ctx.fillStyle = 'rgba(22,19,17,.75)'; rr(pb.x, y0, pb.s, pb.s, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(pb.x + 13, y0 + 11, 4, 16); ctx.fillRect(pb.x + 21, y0 + 11, 4, 16);
    // nút nhảy (luôn có) + cần ảo (cảm ứng)
    const jb = jumpBtn();
    ctx.fillStyle = Q.jumpFx > 0 ? 'rgba(34,197,94,.9)' : 'rgba(255,122,26,.85)'; ctx.beginPath(); ctx.arc(jb.x, jb.y, jb.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = F(900, Math.max(12, jb.r * .4)); ctx.textAlign = 'center'; ctx.fillText('NHẢY', jb.x, jb.y);
    if (Q.mode !== 'cam') {
      const b = joyBase();
      ctx.fillStyle = 'rgba(22,19,17,.45)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.stroke();
      let kx = b.x, ky = b.y;
      if (Q.joy) { const dx = Q.joy.x - Q.joy.x0, dy = Q.joy.y - Q.joy.y0, d = Math.hypot(dx, dy) || 1, s = Math.min(1, b.r / d); kx += dx * s; ky += dy * s; }
      ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(kx, ky, b.r * .42, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = F(800, 11); ctx.fillText('kéo để đi', b.x, b.y + b.r + 12);
    }
  }
})();
