# Trung Hieu Store – apple49.id.vn

Web tĩnh báo giá sửa điện thoại, không có bước build. Cloudflare Pages tự đăng khi nhánh `main` đổi. Chủ tiệm viết tiếng Việt, trả lời ngắn gọn bằng tiếng Việt.

## Tiết kiệm token (bắt buộc)

`index.html` khoảng 500 KB, có dòng dài tới 50.000 ký tự. Đọc cả file rất tốn.

- KHÔNG đọc cả `index.html`, `ao-moi.js`, `quan-tri/index.html`. Tìm trước, rồi chỉ đọc đoạn cần.
- Tìm luôn phải cắt dòng: `grep -n "từ khóa" index.html | cut -c1-160`. Không grep trần, vì trúng dòng dữ liệu là ra cả khối.
- Đọc đoạn cũng cắt dòng: `sed -n '1491,1533p' index.html | cut -c1-400`.
- Xem một mục trong dòng dữ liệu dài: `grep -oE '"iPhone 13 Pro Max":[^]]*\]' index.html | head`.
- Sửa trong dòng dài: dùng Python `replace` kèm kiểm tra chuỗi cũ chỉ có đúng 1 lần, không in lại cả dòng.
- KHÔNG đọc, không quét: `ph/` `img/` `bung/anh/` (gần 10.000 ảnh), `*.min.js`, `audit.json`, `sitemap.xml`, `quan-tri/anh.json`.
- KHÔNG đọc các trang `sua-*/`, `thay-*/`, `ep-kinh-iphone/`, `thu-mua-iphone-cu/`: gần 800 trang do script tạo ra.
- KHÔNG chạy `/graphify .` ở thư mục này: gần như toàn ảnh và HTML nên quét rất tốn.
- `git diff` cũng dài: dùng `git diff --stat`, cần xem thì thêm `| cut -c1-300`.

## Cái gì nằm ở đâu

| Cần sửa | Chỗ sửa |
|---|---|
| Giao diện đang chạy (đè lên CSS cũ) | `ao-moi.css` |
| Màn mở giọt nước (chạy mỗi lần mở trang, xong bay vào logo trên banner) | `mo-man.js`; CSS ở mục "màn mở" và `.mm-nen` trong `ao-moi.css`; `mo-man.webp` (khuôn chữ và 12 hình nặn giọt lớn thành dấu TL) do `tools/mo-man/khuon.py` tạo từ hai file logo |
| Màn đầu: biển hiệu và ảnh đứng yên chiếc 15 Pro Max (`may3d/canh-0.webp`) | `.stage`, `#m3dAnh` trong `ao-moi.css`. Cảnh lướt thay pin ở đầu trang chủ tiệm đã cho bỏ 26/12/2026, đừng đưa lại lên đầu trang |
| Cảnh thay pin 15 Pro Max 4 bước (2/1/2027), dưới khối chọn đời máy, trên dải chữ chạy. Anh Hiếu: "dừng lại đúng khung hình rồi khách tự lướt 4 lần": lướt tới là khung ghim (sticky) dừng đúng khung, mỗi lần vuốt chạy một bước rồi đứng yên ở hình nét (cảnh 1, 2, 3, 4, 6; bước 4 chạy liền đoạn 5 và 6), lần vuốt thứ 5 trang đi tiếp. Anh Hiếu "lướt lên không cần": vuốt lên không lùi bước, không ghim; lướt qua rồi thì vùng ghim thu lại (`.tp-gon`, bù vị trí, báo `window.TP_BU` cho thanh tìm kiếm ở `ao-moi.js`), khuất hẳn phía dưới thì mở lại từ hình đầu. Bỏ 4 ô bước bằng chữ. Không dùng scroll-snap; đà trôi chặn bằng `html.tp-khoa`; lúc lướt không đọc vị trí (đo sẵn bằng ResizeObserver) | `thay-pin.js`, `#thayPin` trong `index.html` và cuối `ao-moi.css`, hình ở `thay-pin/` |
| Đầu trang, lướt, khối bung linh kiện, ô thông tin món, nút ba gạch, bảng giá mọi đời | `ao-moi.js` |
| CSS cũ, khung HTML, dữ liệu giá, cách chọn máy, tìm kiếm, thu mua | `index.html` |
| Hình bung linh kiện | `bung/bung.js`, `bung/bung.css`; dữ liệu ở `bung/du-lieu.js` (iPhone), `du-lieu-ipad.js`, `du-lieu-android.js` |
| Mô hình 3D, chỉ tải khi bấm nút "Xem máy 3D" (nút này chủ tiệm đang ẩn ở `/quan-tri`) | `may3d/may3d.js` |
| Trang quản trị `/quan-tri` | `quan-tri/index.html` |
| Quản trị trên máy tính (từ 1100px, 2/1/2027, theo video FleetX anh Hiếu gửi): cột nút trái, ô tìm giữa, Hôm nay 3 cột (số và thông tin máy kèm mã vạch IMEI, ảnh máy lớn có nút tách linh kiện, danh sách máy), các mục khác xếp nhiều cột. Điện thoại không nạp `pc.css`, không đổi gì. Cài thành app bằng nút “Cài vào máy tính” (manifest, không tốn phí). Sửa thì tăng `?v=` trong `quan-tri/index.html` | `quan-tri/pc.js` (bọc `render`, `secNha`, `gTimGan`, `khoDt`), `quan-tri/pc.css`, `quan-tri/manifest.webmanifest` |
| Hiệu ứng `/quan-tri` cả máy tính lẫn điện thoại (2/1/2027, anh Hiếu: "hiệu ứng mượt mà như link video", "cả pc và app dt làm theo combo"): số lăn `huSo` (anh Hiếu: số này xong mới tới số kia, mọi số vào hàng chờ `huHang`, chạy từ trên xuống, đừng cho chạy cùng lúc), gõ chữ `huGo`, hiện lần lượt `huLan`, đổi mục `huVao`. Chỉ transform, opacity, không nảy quá đà; vẽ lại tại chỗ thì không chạy; tôn trọng "giảm chuyển động". Phần riêng máy tính (ô cam trượt, đổi máy, tách linh kiện, cột, đường lời) ở `pc.js`, `pcUi.hu` là độ dài (1 lần đầu, 0.5 đổi mục, 0 đứng yên) | `quan-tri/hieu-ung.js` (nạp trước `pc.js`) |
| App Windows (Electron bọc `/quan-tri`, web đổi là app đổi theo, chỉ đóng gói lại khi sửa vỏ app) | `tools/app-pc/`: `npm i`, `npm run dong-goi` (cần `makensis`), tệp cài ở `dist/`, đừng đưa vào kho mã |
| Kho máy (IMEI, giá nhập, linh kiện, lời lãi, Google Sheet) trong `/quan-tri` | `quan-tri/kho.js`; máy chủ ở `function khoLam` trong `_worker.js` (bảng D1 `kho`, `kho_anh`, chỉ chủ tiệm đọc) |
| Kho linh kiện (nhập lô, rã máy xác, bán, dùng sửa) trong `/quan-tri`, tab Linh kiện ở mục Kho | `quan-tri/lk.js`; máy chủ ở `kho-lk-*` trong `function khoLam` (bảng D1 `lk`). Doanh thu tính phần linh kiện trong `khoTong` ở `kho.js` |
| Nối máy theo IMEI/SN: mở Kho thì máy đăng web chưa có trong kho tự vào kho, tin bán rồi thì kho ghi bán; trang Lịch sử máy gom kho, web, sửa, bảo hành | `khoBuWeb` (gọi trong `kho-ds`, bản cũ giữ ở cfg `kho_bu_web`), `khoTuMm` khi lưu Bán máy, `mayLs` (act `may-ls`) trong `_worker.js`; giao diện `mayLsMo` trong `kho.js` |
| Giữ chặt tiền: khách, thợ còn nợ (bảng D1 `no`), đối chiếu số dư tài khoản (cfg `kho_dc`), bắt ghi giá nhập khi bán, phiếu sửa hỏi tiền | `quan-tri/tien.js` (noDs, noMo, dcMo, lkChoBh); máy chủ `kho-no-luu`, `kho-dc` trong `khoLam`; `mat` trong `khoTong` trừ nợ, cộng tiền trả |
| Doanh thu kiểu dashboard (thẻ số so kỳ trước, lịch nhiệt, mảng nào nhiều, sửa gì nhiều, lời đến từ đâu, so kỳ trước) và giao diện quản trị nền trắng tông xanh | `quan-tri/dash.js` (dbKpi, dbNhiet, dbMang, dbSua, dbThac, dbDoi), gọi trong `khoDt`; màu nền và tông xanh ở khối CSS cuối `<style>` của `quan-tri/index.html` |
| Máy chủ: chuyển tên miền, `/api/gia`, áp phần sửa của chủ tiệm vào trang | `_worker.js` |
| Thống kê khách: thanh xếp hạng tông xanh (thay bánh tròn), nơi ở rút gọn (`cityNgan`), máy quét tự động (Linux máy tính, mạng Google/Amazon/… `BOT_W`) mặc định bỏ khỏi số khách, nút "Tính cả vào" | `_worker.js` statsData/statsBody, `quan-tri/index.html` loadTk |
| Thanh dưới quản trị (1/1/2027): Hôm nay, Bảo hành, Kho (giữa, nổi), Doanh thu, Menu 3 gạch; Bán máy, Sửa giá, Thu máy và mục ít dùng nằm trong Menu | `quan-tri/index.html` TABS, MENU |
| Doanh thu (2/1/2027, anh Hiếu: "Nhìn vẫn khó hiểu"): một thẻ ba số: Lợi nhuận (không trừ tồn kho), Doanh thu tổng, Đang tồn kho (`dbKpi`), biểu đồ cột, danh sách ngày, còn lại gom trong một khung dòng bấm `.dt-ds`; số phụ trong mục gập (`dbPhu`). Ít chữ, ít khung. Máy nhân viên đăng bán (`khoNv`, máy chủ lấy từ `nv_ls`) không tính tồn kho khi chưa có giá nhập. Giá vốn chi phí (= vốn đúng món đã bán + linh kiện đã dùng + chi khác, `gv(t)`; máy nhập chưa bán KHÔNG trừ); bấm Giá vốn mở danh sách `dbBoraMo` | `quan-tri/dash.js` |
| Giao diện quản trị từ 2/1/2027 tối (anh Hiếu chê xanh chói, rồi chê xanh xám "nhợt nhạt quá lấy tông ấm đi"): tông ấm, màu chính cam đất `#c8622a` (đậm `#b4561f`), nút nền `#fbe8d9`, nền kem `#faf6f1`, chữ nâu `#2b2420`; lời vẫn xanh lá ấm `--grn #3f7a33`, lỗ đỏ. Mảng Hôm nay: Tiền cam, Máy mận, Khách xanh két, Làm nhanh vàng nghệ, Cần để ý đỏ san hô (`.mg` biến `--n --m --c --v`). Gọn 2/1 tối: Tiền 3 số một hàng, chữ và khoảng cách nhỏ; Doanh thu số lời 30px, biểu đồ thấp; nhiều màu ấm (lời xanh lá, doanh thu xanh két, tồn kho vàng nghệ, thanh dưới mỗi mục một màu, Kho nút cam đậm). Còn hàng không đếm máy người khác đăng bán (`khoNv`), các máy đó ở dòng nhỏ cuối danh sách. Logo `logo-mark.png` có phần trắng nên đặt trên ô đen. 2/1 tối anh Hiếu "lấy màu cơ bản, như vậy quá xấu": bỏ hết nền kem, cam nhạt, pastel. Nền #f4f5f7, thẻ trắng viền #e5e7eb, chữ #1f2328, chữ phụ #6b7280, nút chính cam đặc #ea580c chữ trắng, lời #16a34a, lỗ đỏ, xanh dương #2563eb để tách phần. Khối ghi đè cuối CSS đầu index.html (tiền tố `html `). Trước đó: tông xanh lá, nền sáng (anh Hiếu chọn mẫu 1 ghép lịch mẫu 4; trước đó chê xanh dương chói, xám than u tối; rồi chê xanh lá đậm nên dùng xanh bạc hà nhạt: nút nền `#cfefdf` chữ `#245f45`, đừng dùng mảng xanh đậm; không dùng emoji màu, chỉ hình nét một màu `SV` trong `quan-tri/index.html`). Trang Hôm nay chia theo mảng `.mg` (Tiền xanh lá, Máy tím, Khách xanh trời, Làm nhanh cam, Cần để ý vàng), mỗi mảng đúng một màu dịu, thẻ trắng nổi bên trong. Doanh thu: số lời + đường cộng dồn so kỳ trước (`dbXu`), hai ô, nút làm nhanh (`dbNhanh`), lịch lời từng ngày (`dbLich`), máy lời nhiều (`dbTop`). Nhắc máy nằm quá 30 ngày ở Hôm nay và Kho (`khoLau`, `khoLauChu`) | `quan-tri/dash.js`, `quan-tri/kho.js`, `quan-tri/index.html` |
| Chi phí cố định (2/1/2027, anh Hiếu: "tiền mạng, tiền qc, tiền thuê, tiền ăn") | Danh sách ở cfg `kho_cd` (act `kho-cd` lưu cả danh sách, `kho-ds` trả `cd`). Mỗi khoản {id,t,p nghìn,chu thang/ngay,tu,den}. `khoCd(tu,den)` (kho.js) tính dần theo ngày tới hôm nay, khoản mỗi tháng chia đều cho số ngày của tháng đó, làm tròn nghìn theo từng khoản. Cộng vào `khac` trong `khoTong` (mảng "khac") nên Lợi nhuận, Giá vốn chi phí, Tiền về tài khoản đều trừ; `t.cd`, `t.cdL` để liệt kê. Lịch lời từng ngày cộng lại `cd` (ghi "chưa trừ cố định") để ngày không bán không đỏ. Hàng "Chi phí cố định" dưới các nút Khoản thu/chi ở trang Doanh thu. |
| Vuốt xuống để làm mới (2/1/2027, anh Hiếu: app trên điện thoại phải thoát ra vô lại mới mới) | `quan-tri/keo.js`: chỉ khi mở từ màn hình chính (standalone) và có cảm ứng, chỉ khi `#main` ở trên cùng và không có bảng `.mm-sh`. Vòng tròn giữa, ngay dưới `.top`, kéo đủ 70px (nửa quãng ngón tay) thì `location.reload()`. Sự kiện passive, chỉ đổi transform/opacity. Web khách chưa cài được thành app (không có manifest) nên chưa thêm. |
| Khách tra bảo hành (`/bao-hanh/`) bằng 1 trong 3: số điện thoại, IMEI, SN. Dò chéo mã qua Kho; máy đã bán chưa có phiếu thì tính 1 tháng từ ngày bán; không trả giá, tên khách. Làm lại 2/1/2027 (anh Hiếu "sơ sài quá"): nền loang sơn, kính nổi, thẻ kết quả có số ngày còn lại, thanh thời hạn, việc cần làm; thời hạn chia 3 ô Sửa chữa, Mua máy, Phụ kiện (giọt kính trượt); 3 bước nhận bảo hành, cam kết, hỏi đáp, thanh dưới Gọi, Zalo. CSS riêng trong trang, không nạp ao-moi.css. Ảnh máy cắt nền `bao-hanh/may.webp` (từ `may3d/canh-0.webp`). Màn mở thẻ kết quả khoảng 3 giây (anh Hiếu "phải có intro, số chạy"): số ngày và ngày tháng lật như đồng hồ (`odo()`, cột 0-9 trượt bằng transform), thanh thời hạn chạy rồi loé một lần, nhãn trạng thái bật ra; biến `--b` (lúc bắt đầu) và `--x` (hệ số thời gian) trên từng thẻ | `bao-hanh/index.html`; `bhHoi`, `bhGom`, `bhTra` trong `_worker.js` |
| Ảnh máy mới ở Mua máy chưa có ảnh chụp: `ph/mua/<tên máy>.webp` nền trong; thêm ảnh thì thêm tên tệp vào `HINHM`. "Hãng khác" tự tách theo tên hãng trong `HKT` | `hinhM`, `mauK`, `hangK` trong `ao-moi.js` |
| Chiều sâu (2/1/2027, anh Hiếu "có chiều sâu"): bóng nhiều lớp theo một nguồn sáng trên. Web khách: biến `--do-1/2/3`, `--mep-kinh` (cạnh kính) ở khối cuối `ao-moi.css`, `--o-vien`/`--bong`/`--bong-noi` trỏ vào đó. Quản trị: `--d1/2/3`, `--lom` (rãnh lõm cho ô nhập, thanh chọn), `--mep` ở khối cuối `<style>` đầu `quan-tri/index.html`. Chỉ bóng tĩnh, không đổi màu, không thêm chuyển động | `ao-moi.css`, `quan-tri/index.html` |
| Cửa hàng khác mượn phần mềm quản lý (2/1/2027, anh Hiếu: "tôi cấp quyền tk cho cửa hàng khác", "lưu về 1 máy chủ là tôi, phân loại theo từng tài khoản", "tôi cho mượn": không làm gói cước, hạn dùng; không ghi dòng "chủ web xem được số liệu", cũng đừng viết ngược lại). Đăng nhập bằng số điện thoại; tự đăng ký thì chờ duyệt. Mỗi cửa hàng có bộ bảng D1 riêng đuôi `_tm<mã>`, danh sách ở bảng `tiem`. Thêm act mới cho kho, bảo hành mà cửa hàng cũng cần thì ghi vào `TM_DOC`/`TM_GHI`, không ghi là bị từ chối. Có thay đổi thì vài phút sau đẩy sang Drive của anh: mỗi cửa hàng một thư mục (Sheet, `sao-luu.json`, Ảnh) | khối "Cửa hàng khác mượn phần mềm" (tm…) trong `_worker.js`; giao diện `quan-tri/tiem.js` (`AI.tiem` = cửa hàng khác, `AI.xem` = anh đang xem số liệu của họ) |
| Báo về máy khi có cửa hàng xin tài khoản, có người dò mật khẩu, máy mới đăng nhập (2/1/2027, anh Hiếu: "Phải thông báo khi có cửa hàng khác muốn tạo tk") | `quan-tri/bao.js` (thẻ báo, số đỏ ở Menu, nút bật ở Bảo mật), `quan-tri/sw.js` (chỉ nhận thông báo, đừng thêm bộ nhớ đệm), khối "Thông báo đẩy" (`baoNen`, act `bao-*`, bảng D1 `bao`, khoá ký ở cfg `bao_k`) trong `_worker.js` |
| Chống tấn công trong `_worker.js` (rà 2/1/2027) | `saiThu` giữ chỗ trước khi thử mật khẩu, `dem` đếm trong D1, `donDap` chặn gửi dồn dập trong bộ nhớ. `cfgGet` lỗi kho thì ném lỗi, đừng bọc lại thành "chưa có". Địa chỉ `*.pages.dev` luôn dùng kho giả `fakeDB`, không chạm kho thật. Chữ từ nhân viên, cửa hàng, khách ghép vào HTML phải qua `esc()` |
| Trang dịch vụ (SEO) | sửa `tools/dich-vu/gen.js` rồi chạy lại, CSS ở `dich-vu.css` |

Tìm theo tên trong `index.html` (số dòng hay đổi, tên thì ít đổi):

- Danh sách máy: `const IPRAW`, `const ANRAW`, `const BR`. Dịch vụ: `const SVN`, `function services`.
- Giá: `function types0` (nơi ghép giá), `const OVR` (màn), `const BAT` và `const PIN` (pin), `const EK` (ép kính), `const FID` (Face ID), `const NGUON`, `const SONG`, `const CAMT`, `const LO`, `const AOV`.
- Ảnh: `const IMG`, `PINX`, `MANX`, `LUNGX`, `CAMX`, `EKI`, `function phStack`, `function devImg`.
- Các bước chọn máy: `renderBrands`, `renderSeries`, `renderModels`, `renderSvcs`, `renderStage4`, `renderResult`, `renderFrom`.
- Tìm kiếm: `const ALIAS`, `const TYPO`, `const GSV`, `function gsSearch`, `function gsRender`.
- Thu mua: `const BUY`, `const TMC`, `const TMX`, `function tmPrice`, `function tmResult`.
- Lý do hư: `const LYDO`.
- Khối HTML: `id="hero"`, `thu-mua`, `s1`–`s4`, `bungHop`, `quy-trinh`, `lien-he`, `kmx` (ưu đãi).

## Dễ sai

- Giá tính bằng nghìn đồng: `490` là 490.000đ.
- Giá chủ tiệm sửa ở `/quan-tri` lưu trong kho D1 và đè lên giá trong mã. Đổi giá trong mã mà web không đổi thì kiểm tra chỗ này trước. Chỉ đổi vài giá thì nhắc chủ tiệm tự sửa ở `/quan-tri`.
- Từ 2/1/2027 tệp có `?v=` được trình duyệt giữ 1 năm (`_worker.js`, khối cache-control trong `fetch`): sửa tệp nào có `?v=` mà quên tăng số thì khách kẹt bản cũ rất lâu. Ảnh không có `?v=` giữ 1 giờ.
- Sửa `ao-moi.js`, `ao-moi.css`, `mo-man.js` hoặc `bung/bung.css` thì tăng số `?v=` tương ứng trong `index.html`, không thì khách vẫn thấy bản cũ. File do `ao-moi.js` tự nạp thì tăng hằng `V` ở đầu file đó.
- Đổi giá trong `index.html` thì chạy lại `node tools/dich-vu/gen.js` (cần playwright) để cập nhật trang dịch vụ và `sitemap.xml`.
- Thêm `?goc=1` vào link để xem trang gốc, chưa áp phần sửa ở `/quan-tri`.
- Kho mã này công khai: không ghi mật khẩu, khóa API hay dữ liệu khách vào đây.
