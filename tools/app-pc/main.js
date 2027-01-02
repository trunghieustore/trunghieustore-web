/* App Windows cho trang quản trị: một cửa sổ riêng mở thẳng apple49.id.vn/quan-tri.
   Giao diện và dữ liệu lấy từ web nên web đổi là app đổi theo, không phải cài lại. */
const { app, BrowserWindow, Menu, shell, session, dialog } = require('electron');
const fs = require('fs'), path = require('path');
const GOC = (!app.isPackaged && process.env.THS_THU) || 'https://apple49.id.vn';
const TRANG = GOC + '/quan-tri/';
const cuaMinh = (u) => { try { return new URL(u).origin === new URL(GOC).origin; } catch { return false; } };
const raNgoai = (u) => { if (/^(https?|tel|mailto):/i.test(u)) shell.openExternal(u); };
const RONG = 1120; // hẹp hơn mức này web chuyển sang kiểu điện thoại, nên app thu nhỏ trang cho đủ
const NEN = '#eeeef0', BIEU = path.join(__dirname, 'build', 'icon.png');
let cs = null;

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (cs) { if (cs.isMinimized()) cs.restore(); cs.show(); cs.focus(); } });
  app.whenReady().then(mo);
  app.on('window-all-closed', () => app.quit());
}

const TEP = () => path.join(app.getPath('userData'), 'cua-so.json');
const docCo = () => { try { const c = JSON.parse(fs.readFileSync(TEP(), 'utf8')); return c.width > 400 && c.height > 300 ? c : {}; } catch { return {}; } };

/* cửa sổ phụ (xem ảnh): cùng giới hạn như cửa sổ chính */
const CHUNG = { backgroundColor: NEN, icon: BIEU, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } };
function giu(wc) {
  wc.setWindowOpenHandler(({ url }) => {
    // ảnh trong kho cần đăng nhập nên mở trong app; web khách và trang ngoài mở bằng trình duyệt
    if (cuaMinh(url) && /^\/(api\/gia|ph|u|img|bung|pk)\b/.test(new URL(url).pathname)) return { action: 'allow', overrideBrowserWindowOptions: { ...CHUNG, width: 900, height: 820, autoHideMenuBar: true } };
    raNgoai(url); return { action: 'deny' };
  });
  const chan = (e) => { if (!cuaMinh(e.url)) { e.preventDefault(); raNgoai(e.url); } };
  wc.on('will-navigate', chan);
  wc.on('will-redirect', chan);
  wc.on('did-create-window', (w) => giu(w.webContents));
}

function mo() {
  Menu.setApplicationMenu(null);
  const ses = session.defaultSession, duoc = (q, u) => cuaMinh(u) && ['clipboard-sanitized-write', 'clipboard-read', 'media', 'fullscreen'].includes(q);
  ses.setPermissionRequestHandler((wc, q, tl, ct) => tl(duoc(q, ct.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, q, u) => duoc(q, u));
  ses.on('will-download', (e, t) => t.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), t.getFilename()) }));

  const cu = docCo();
  cs = new BrowserWindow({ ...CHUNG, width: cu.width || 1440, height: cu.height || 900, x: cu.x, y: cu.y, minWidth: 900, minHeight: 600, title: 'THS Quản trị', show: false });
  const wc = cs.webContents;
  giu(wc);
  cs.on('page-title-updated', (e) => e.preventDefault());
  cs.once('ready-to-show', () => { if (cu.toiDa !== false) cs.maximize(); cs.show(); });
  const vua = () => { if (!cs.isDestroyed()) wc.setZoomFactor(Math.min(1, cs.getContentSize()[0] / RONG)); };
  cs.on('resize', vua);
  wc.on('did-finish-load', vua);
  wc.on('dom-ready', () => wc.insertCSS('#pcCai,.nha-app{display:none!important}').catch(() => {})); // đã là app, khỏi mời cài
  cs.on('close', () => { try { fs.writeFileSync(TEP(), JSON.stringify({ ...cs.getNormalBounds(), toiDa: cs.isMaximized() })); } catch {} });
  // trang đang gõ dở có thể chặn đóng: hỏi bằng tiếng Việt thay vì im lặng không đóng
  wc.on('will-prevent-unload', (e) => { if (dialog.showMessageBoxSync(cs, { type: 'question', buttons: ['Ở lại', 'Bỏ và đóng'], defaultId: 0, cancelId: 0, message: 'Còn phần chưa lưu. Bỏ luôn không?' }) === 1) e.preventDefault(); });
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F5' || (i.control && i.key.toLowerCase() === 'r')) { e.preventDefault(); wc.getURL().startsWith('file:') ? cs.loadURL(TRANG) : wc.reload(); }
    else if (i.key === 'F11') { e.preventDefault(); cs.setFullScreen(!cs.isFullScreen()); }
  });
  wc.on('did-fail-load', (e, ma, mt, u, chinh) => { if (chinh && ma !== -3) cs.loadFile(path.join(__dirname, 'mat-mang.html'), { query: { ve: TRANG } }); });
  wc.on('render-process-gone', () => cs.loadURL(TRANG));
  wc.on('context-menu', (e, p) => {
    const m = [];
    if (p.isEditable) m.push({ label: 'Cắt', role: 'cut' }, { label: 'Chép', role: 'copy' }, { label: 'Dán', role: 'paste' });
    else if (p.selectionText) m.push({ label: 'Chép', role: 'copy' });
    m.push({ label: 'Tải lại trang', click: () => cs.loadURL(TRANG) });
    Menu.buildFromTemplate(m).popup();
  });
  cs.loadURL(TRANG);
}
