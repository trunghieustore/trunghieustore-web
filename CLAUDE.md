# Trung Hieu Store – apple49.id.vn

Web tĩnh báo giá sửa điện thoại, không có bước build. Cloudflare Pages tự đăng khi nhánh `main` đổi. Chủ tiệm viết tiếng Việt, trả lời ngắn gọn bằng tiếng Việt.

## Tiết kiệm token (bắt buộc)

`index.html` khoảng 500 KB, có dòng dài tới 50.000 ký tự. Đọc cả file rất tốn.

- KHÔNG đọc cả `index.html`, `ao-moi.js`, `quan-tri/index.html`. Tìm trước, rồi chỉ đọc đoạn cần.
- Tìm luôn phải cắt dòng: `grep -n "từ khóa" index.html | cut -c1-160`. Không grep trần, vì trúng dòng dữ liệu là ra cả khối.
- Đọc đoạn cũng cắt dòng: `sed -n '1491,1533p' index.html | cut -c1-400`.
- Xem một mục trong dòng dữ liệu dài: `grep -oE '"iPhone 13 Pro Max":[^]]*\]' index.html | head`.
- Sửa trong dòng dài: dùng Python `replace` kèm kiểm tra chuỗi cũ chỉ có đúng 1 lần, không in lại cả dòng.
- KHÔNG đọc, không quét: `ph/` `img/` `bung/anh/` (gần 10.000 ảnh), `phong/` (video intro, ảnh phông), `*.min.js`, `may3d/*.bin`, `audit.json`, `sitemap.xml`, `quan-tri/anh.json`.
- KHÔNG đọc các trang `sua-*/`, `thay-*/`, `ep-kinh-iphone/`, `thu-mua-iphone-cu/`: gần 800 trang do script tạo ra.
- KHÔNG chạy `/graphify .` ở thư mục này: gần như toàn ảnh và HTML nên quét rất tốn.
- `git diff` cũng dài: dùng `git diff --stat`, cần xem thì thêm `| cut -c1-300`.

## Cái gì nằm ở đâu

| Cần sửa | Chỗ sửa |
|---|---|
| Giao diện đang chạy (đè lên CSS cũ) | `ao-moi.css` |
| Đầu trang, màn mở, lướt, khối bung linh kiện, ô thông tin món, nút ba gạch, bảng giá mọi đời | `ao-moi.js` |
| CSS cũ, khung HTML, dữ liệu giá, cách chọn máy, tìm kiếm, thu mua | `index.html` |
| Hình bung linh kiện | `bung/bung.js`, `bung/bung.css`; dữ liệu ở `bung/du-lieu.js` (iPhone), `du-lieu-ipad.js`, `du-lieu-android.js` |
| Video intro khi mở trang, nhập vào biển logo | khung `#moMan` và đoạn mã `window.INTRO` trong `index.html`, phần chạy ở mục "Màn mở" trong `ao-moi.js`, video ở `phong/intro-doc.mp4` (điện thoại), `phong/intro-ngang.mp4` (máy tính) |
| Phông nền thương hiệu | ảnh trong `phong/`: `nen`, `kinh` (đầu trang, chân trang), `sang` (thân trang), `bien` (biển logo); đặt ở `ao-moi.css` |
| Mô hình 3D | `may3d/may3d.js` |
| Trang quản trị `/quan-tri` | `quan-tri/index.html` |
| Máy chủ: chuyển tên miền, `/api/gia`, `/thong-ke`, áp phần sửa của chủ tiệm vào trang | `_worker.js` |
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
- Sửa `ao-moi.js`, `ao-moi.css` hoặc `bung/bung.css` thì tăng số `?v=` tương ứng trong `index.html`, không thì khách vẫn thấy bản cũ. File do `ao-moi.js` tự nạp thì tăng hằng `V` ở đầu file đó.
- Đổi giá trong `index.html` thì chạy lại `node tools/dich-vu/gen.js` (cần playwright) để cập nhật trang dịch vụ và `sitemap.xml`.
- Thêm `?goc=1` vào link để xem trang gốc, chưa áp phần sửa ở `/quan-tri`.
- Thay video intro thì đo lại vị trí biển, dấu TH, chữ ở khung cuối (các số trong mục "Màn mở" của `ao-moi.js`), không thì lúc nhập vào logo bị lệch.
- Kho mã này công khai: không ghi mật khẩu, khóa API hay dữ liệu khách vào đây.
