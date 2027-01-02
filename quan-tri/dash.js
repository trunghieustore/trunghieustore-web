/* Doanh thu kiểu dashboard (1/1/2027, anh Hiếu gửi mẫu Power BI tông xanh navy trên nền trắng):
   thẻ số có so kỳ trước, mục nào mang tiền về nhiều nhất, sửa gì nhiều nhất, lời đến từ đâu (thác nước),
   so với kỳ trước theo mảng, lịch nhiệt tiền vào. Số lấy từ khoTong như trước, không có nguồn mới. */
const DB_CSS=`<style id="dbCss">
.db-kpi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}
.db-k{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:12px 13px;min-width:0;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-k small{display:block;font-size:12px;font-weight:700;color:#6b7280;letter-spacing:.02em;text-transform:uppercase}
.db-k b{display:block;font-size:17px;font-weight:800;color:#1f2328;margin:3px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.db-k span{display:block;font-size:12px;color:#6b7280}.db-k em{display:block;font-style:normal;font-size:12px;color:#6b7280;margin-top:3px;line-height:1.3}.db-k em.xanh{color:#c2410c;font-weight:600}.db-k em.do{color:#b45309;font-weight:600}.db-pt{grid-column:1/-1;font-size:12.5px;color:#6b7280;text-align:center;line-height:1.5;margin:-2px 0 0}.db-pt b{color:#1f2328;font-weight:700;white-space:nowrap}.db-pt.do{color:#b45309}button.db-k{font:inherit;text-align:left;color:inherit;cursor:pointer;width:100%}.db-k small i{font-style:normal;float:right;color:#3b82f6;font-size:15px;line-height:12px}
.db-bo h4{display:flex;gap:8px;align-items:baseline;margin:16px 0 4px;font-size:14px;color:#1f2328}.db-bo h4 em{margin-left:auto;font-style:normal}.db-br{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f3f4f6}.db-br span{flex:1;min-width:0}.db-br b{display:block;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-br small{display:block;font-size:12px;color:#6b7280}.db-bo em,.db-bo h4 em{background:none!important;padding:0!important;border-radius:0!important;box-shadow:none!important;color:#1f2328!important;font-size:14px!important;font-style:normal;font-weight:700;white-space:nowrap}.db-bo em.cv{color:#b45309!important;font-weight:600;font-size:12.5px!important}.db-br[data-bx],.db-br[data-bp],.db-br[data-bl],.db-br[data-bt]{cursor:pointer}.db-br[data-bx] em:after,.db-br[data-bp] em:after,.db-br[data-bl] em:after,.db-br[data-bt] em:after{content:" ›";color:#3b82f6}
.db-btong{background:#f3f4f6;border:1px solid #f3f4f6;border-radius:14px;padding:12px}.db-btong span{font-size:12px;font-weight:700;color:#374151;text-transform:uppercase}.db-btong b{display:block;font-size:24px;color:#1f2328;margin:2px 0 4px}.db-btong small{font-size:12.5px;color:#374151}.db-bkho{margin-top:18px;padding:2px 12px 10px;border-radius:14px;background:#f3f4f6;border:1px dashed #e5e7eb}.db-bkho h4{color:#c2410c}.db-bkho>small{display:block;font-size:12px;color:#6b7280;margin-top:8px}.db-k .up{color:#16a34a;font-weight:700}.db-k .dn{color:#c2413b;font-weight:700}
/* 2/1/2027 anh Hiếu chọn mẫu 1 (xu hướng) ghép lịch từng ngày của mẫu 4, cả trang quản trị cùng tông xanh lá, nền sáng */
html:has(.dt2){background:#fff}.dt2 .lai{color:#15803d}.dt2 .lo{color:#c2361f}
.dt2{padding-bottom:20px}.dt-dau{display:flex;align-items:center;gap:8px;margin:2px 0 14px}.dt-dau h2{flex:1;font-size:26px;font-weight:800;letter-spacing:-.02em;color:#1f2328}
.dt-mg select{appearance:none;-webkit-appearance:none;font:inherit;font-size:14px;font-weight:600;color:#374151;height:40px;border:0;border-radius:20px;padding:0 32px 0 15px;background:#f3f4f6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2324352d' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M1.5 1.5 6 6l4.5-4.5'/%3E%3C/svg%3E") no-repeat right 13px center}
.dt-mat{width:40px;height:40px;border:0;border-radius:50%;background:#f3f4f6;padding:0;display:grid;place-items:center}.dt-mat svg{width:20px;height:20px;fill:none;stroke:#374151;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.dt-ky{display:flex;align-items:center;gap:2px;margin:0 0 12px}.dt-ky>button{width:34px;height:40px;border:0;background:none;font-size:24px;line-height:1;color:#374151;padding:0}.dt-ky>button:first-child{margin-left:-10px}.dt-ky>button:disabled{opacity:.25}.dt-ky>b{font-size:16px;font-weight:700;color:#1f2328;white-space:nowrap}
.dt-seg{margin-left:auto;display:flex;background:#f3f4f6;border-radius:12px;padding:3px}.dt-seg button{border:0;background:none;border-radius:9px;height:34px;padding:0 11px;font:inherit;font-size:13.5px;font-weight:600;color:#6b7280}.dt-seg button[aria-pressed=true]{background:#fff;color:#1f2328;box-shadow:0 1px 3px rgba(16,24,40,.14)}
.dt-loi{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;width:100%;border:0;background:none;padding:0;font:inherit;text-align:left;color:inherit}.dt-loi small{display:block;font-size:14.5px;color:#6b7280}.dt-loi b{display:block;font-size:46px;line-height:1.14;font-weight:800;letter-spacing:-.03em;color:#15803d;white-space:nowrap}.dt-loi b.am{color:#c2361f}
.dt-loi em{font-style:normal;text-align:right;font-size:12.5px;line-height:1.35;color:#6b7280;padding-bottom:7px}.dt-loi em i{display:table;margin:0 0 4px auto;font-style:normal;font-size:14px;font-weight:700;border-radius:16px;padding:5px 11px;background:#f3f4f6;color:#c2410c;white-space:nowrap}.dt-loi em i.dn{background:#f3f4f6;color:#c2410c}
.dt-xu{margin:0 0 18px}.dt-xu svg{display:block;width:100%;height:auto;max-width:600px;margin:0 auto;touch-action:pan-y;user-select:none;-webkit-user-select:none}.dt-xu text{font-size:11.5px;fill:#6b7280;text-anchor:middle}.dt-xu text.mu{text-anchor:end;font-size:11px}.dt-xu text.bo{fill:#fff;font-size:12.5px;font-weight:700}.dt-xu .re{pointer-events:none}.dt-xu .cu{transition:opacity .2s}
.dt-xu p{display:flex;flex-wrap:wrap;gap:4px 18px;margin:10px 0 0;font-size:13px;color:#6b7280;min-height:19px}.dt-xu p span{display:flex;align-items:center;gap:6px}.dt-xu p b{color:#1f2328;font-weight:700}.dt-xu p i{width:10px;height:10px;border-radius:50%;background:#16a34a}.dt-xu p i.tr{background:#8ea2f5}
.dt-xu.chay .ne{stroke-dasharray:1;animation:xuNe .9s cubic-bezier(.4,0,.2,1) backwards}.dt-xu.chay .to{animation:xuTo .6s ease .45s backwards}.dt-xu.chay .cu{animation:xuTo .35s ease .75s backwards}@keyframes xuNe{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes xuTo{from{opacity:0}to{opacity:1}}@media(prefers-reduced-motion:reduce){.dt-xu.chay .ne,.dt-xu.chay .to,.dt-xu.chay .cu{animation:none}}
.dt-hai{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 18px}.dt-hai button{border:0;border-radius:18px;padding:13px 15px;font:inherit;text-align:left;min-width:0;background:#f3f4f6;color:#1f2328}.dt-hai button+button{background:#f3f4f6}.dt-hai small{display:block;font-size:13.5px;color:#3f5248}.dt-hai button+button small{color:#6b5a2b}.dt-hai b{display:block;font-size:25px;line-height:1.25;font-weight:800;letter-spacing:-.02em;white-space:nowrap}.dt-hai span{display:block;font-size:12.5px;color:#4d5f55}.dt-hai button+button span{color:#6b5a2b}
.dt-nhanh{display:grid;grid-template-columns:repeat(4,1fr);margin:0 0 22px}.dt-nhanh button{border:0;background:none;padding:0;font:inherit;font-size:12.5px;font-weight:600;color:#374151;display:flex;flex-direction:column;align-items:center;gap:7px}.dt-nhanh i{width:52px;height:52px;border-radius:17px;display:grid;place-items:center;background:#f3f4f6;color:#c2410c}.dt-nhanh svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.dt-nhanh button:nth-child(2) i{background:#f3f4f6;color:#c2410c}.dt-nhanh button:nth-child(3) i{background:#f3f4f6;color:#b45309}.dt-nhanh button:nth-child(4) i{background:#f3f4f6;color:#5636c9}
.dt-h{margin:0 0 10px;font-size:17px;font-weight:700;color:#1f2328}.dt-lich{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:0 0 14px}.dt-lich.nam{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.dt-lich>em{font-style:normal;text-align:center;font-size:12px;font-weight:600;color:#6b7280}
.dt-lich>button{height:50px;min-width:0;border:0;border-radius:13px;padding:0;font:inherit;background:#f3f4f6;color:#1f2328;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;-webkit-tap-highlight-color:transparent}.dt-lich.nam>button{height:60px}.dt-lich small{font-size:12px;color:inherit}.dt-lich b{font-size:12px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;min-height:15px;line-height:15px}.dt-lich.nam b{font-size:14px;min-height:18px}.dt-lich .m1{background:#f3f4f6}.dt-lich .m2{background:#f6dcc7}.dt-lich .m3{background:#9fe0c0}.dt-lich .am{background:#ffdcd2}.dt-lich .sau{background:none;color:#8a9790}.dt-lich .chon{box-shadow:0 0 0 2px #ea580c}
.dt-ct{background:#fff;border:1px solid #e5e7eb;border-radius:22px;padding:15px 16px 4px;margin:0 0 20px;box-shadow:0 8px 24px -14px rgba(20,70,45,.35);scroll-margin:90px}.dt-ct>div:first-child{display:flex;justify-content:space-between;align-items:baseline}.dt-ct h3{margin:0;font-size:17px;font-weight:700}.dt-ct>div:first-child b{font-size:20px;font-weight:800}.dt-ct .kho-v{padding:0;margin:0;border:0;background:none}.dt-ct .note{margin:4px 0 12px}
.dt2 .kho-ds2.kho-v>button.d.ca{grid-template-columns:36px minmax(0,1.5fr) minmax(0,1fr) 12px}.dt2 .kho-ds2.kho-v .d>span:not(.ha){color:#1f2328;font-weight:600}.d.ca .ha{display:grid;place-items:center;height:50px}.d.ca .ha img{max-width:36px;max-height:50px;object-fit:contain;border-radius:6px}.d.ca .ha .ph{width:26px;height:46px;border-radius:7px;background:#f3f4f6}
.dt-top{margin:0 0 20px}.dt-top button{display:flex;align-items:center;gap:12px;width:100%;padding:8px 0;border:0;border-top:1px solid #f3f4f6;background:none;font:inherit;text-align:left;color:#1f2328}.dt-top h3+button{border-top:0}.dt-top img{width:36px;height:50px;object-fit:contain;border-radius:6px}.dt-top .ph{width:36px;height:50px;border-radius:7px;background:#f3f4f6}.dt-top button>span:not(.ph){flex:1;min-width:0;font-size:15px;font-weight:600}.dt-top small{display:block;font-size:13px;font-weight:400;color:#6b7280;margin-top:2px}.dt-top b{font-size:16px;font-weight:700;color:#c2410c}
.dt2 .kinh{border-radius:20px;box-shadow:none}.dt2 .kho-vk{padding:16px;margin:0 0 14px}.dt2 .kho-vk .tt b{font-size:16px;font-weight:700;color:#1f2328}.dt2 .kho-cot .st{background:#f3f4f6}
.dt2 .dt-ds{padding:2px 16px;margin:0}.dt2 .dt-ds>*+*{border-top:1px solid #f3f4f6}.dt2 .dt-ds details.kho-ct{margin:0}.dt2 .dt-ds .kho-ct>summary,.dt-dong{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:54px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font:inherit;font-size:15px;font-weight:600;color:#1f2328;text-align:left}.dt-dong b{margin-left:auto;font-weight:700}.dt-dong .lech{color:#b91c1c}.dt-dong .khop{color:#c2410c}
.dt2 .dt-ds .kho-ct>summary:after,.dt-dong:after{content:"";flex:none;width:7px;height:7px;margin:0 3px 0 12px;border:solid #9aa7a0;border-width:0 2px 2px 0;transform:rotate(-45deg)}.dt2 .dt-ds .kho-ct[open]>summary:after{transform:rotate(45deg)}.dt2 .dt-ds .kho-ct>summary small{font-weight:500;color:#6b7280;margin-left:3px}.dt2 .dt-ds .kho-ct[open]{padding-bottom:12px}.dt2 .dt-ds .kho-ds2{padding:0}
.dt2 .dt-ds .kho-can .lk{border:0;background:#f3f4f6;color:#374151;border-radius:20px;padding:8px 15px;font:inherit;font-weight:700}.dt2 .dt-ds .kho-can>div{padding:5px 0}.dt2 .dt-ds .kho-can{margin:0;padding:0;font-size:14px;color:#3c4a43}.dt-cham{display:inline-block;width:8px;height:8px;border-radius:50%;background:#d09a3a;margin-right:8px;vertical-align:1px}.dt2 .dt-ds .db-k,.dt2 .dt-ds .db-p,.dt2 .dt-ds .kinh.kho-vk{border:0;box-shadow:none;background:#f3f4f6}

.db-p{background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:13px 13px 10px;margin:0 0 12px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-p>.t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 2px}.db-p>.t b{font-size:15px;color:#1f2328}.db-p>.t small{font-size:12px;color:#6b7280;flex:none}
.db-p>.g{font-size:12.5px;color:#6b7280;margin:0 0 8px}
.db-h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;width:100%;padding:7px 0;border:0;background:none;text-align:left;font:inherit;color:#1f2328;-webkit-tap-highlight-color:transparent}
.db-h>span{font-size:14px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-h>b{font-size:14px;font-weight:800}
.db-h>i{grid-column:1/-1;display:block;height:10px;border-radius:5px;background:#f3f4f6;overflow:hidden}.db-h>i>u{display:block;height:100%;width:100%;border-radius:5px;transform-origin:left center}
.db-h>small{grid-column:1/-1;font-size:12px;color:#6b7280}
.db-w{display:grid;grid-template-columns:82px minmax(0,1fr) 92px;gap:8px;align-items:center;padding:5px 0;font-size:13px;color:#1f2328}
.db-w span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.db-w b{text-align:right;font-weight:800}.db-w .tr{position:relative;height:16px}
.db-w .tr u{position:absolute;top:0;bottom:0;border-radius:4px}.db-w.tong{border-top:1px solid #e5e7eb;margin-top:4px;padding-top:9px}
.db-d{display:grid;grid-template-columns:78px 1fr 1fr 92px;gap:0 6px;align-items:center;padding:5px 0;font-size:13px;color:#1f2328}
.db-d span{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-d .am,.db-d .duong{position:relative;height:14px}.db-d .am{border-right:1px solid #e5e7eb}
.db-d .am u{position:absolute;right:0;top:0;bottom:0;border-radius:4px 0 0 4px;background:#d9675f}.db-d .duong u{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0;background:#3b82f6}.db-d b{text-align:right;font-weight:800}
.db-n{display:grid;gap:4px}.db-n.c7{grid-template-columns:repeat(7,1fr)}.db-n.c4{grid-template-columns:repeat(4,1fr)}
.db-n>em{font-style:normal;text-align:center;font-size:11px;font-weight:700;color:#6b7280;padding:2px 0}
.db-n>button{aspect-ratio:1/1;min-width:0;border:0;border-radius:8px;font:inherit;font-size:12px;font-weight:700;color:#1f2328;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0;-webkit-tap-highlight-color:transparent}
.db-n.c4>button{aspect-ratio:auto;padding:10px 2px}.db-n>button small{font-size:10px;font-weight:600;opacity:.85}.db-n>button.dam{color:#fff}.db-n>button.chon{box-shadow:0 0 0 2px #d09a3a inset}.db-n>i{display:block}
.db-chu{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0 0;font-size:12px;color:#6b7280}.db-chu i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
/* 2/1/2027 gọn: số lời, biểu đồ, ô, nút nhỏ lại để một màn hình thấy nhiều hơn */
.dt-dau{margin:0 0 8px}.dt-dau h2{font-size:20px}.dt-mg select{height:34px;font-size:13px}.dt-mat{width:34px;height:34px}.dt-ky{margin:0 0 6px}.dt-seg button{height:30px;font-size:13px;padding:0 10px}
.dt-loi small{font-size:13px}.dt-loi b{font-size:30px;line-height:1.15}.dt-loi em{padding-bottom:3px}.dt-xu{margin:0 0 10px}.dt-xu p{margin:4px 0 0;font-size:12px}
.dt-hai{gap:8px;margin:0 0 10px}.dt-hai button{padding:9px 11px;border-radius:14px}.dt-hai small{font-size:12px;color:#6b7280}.dt-hai b{font-size:19px}.dt-hai span{font-size:11.5px;color:#6b7280}
.dt-nhanh{margin:0 0 12px}.dt-nhanh button{font-size:11.5px;gap:4px}.dt-nhanh i{width:38px;height:38px;border-radius:12px}.dt-nhanh i svg{width:18px;height:18px}
.dt-h{font-size:15px;margin:0 0 6px}.dt-lich{gap:4px;margin:0 0 10px}.dt-lich>button{height:40px;border-radius:10px;font-size:12px}
.dt-ct{padding:11px 12px 2px;margin:0 0 12px;border-radius:16px}.dt-top{margin:0 0 12px}.dt-top button{padding:6px 0}.dt2 .dt-ds .kho-ct>summary,.dt-dong{min-height:44px}
/* 2/1/2027 anh Hiếu: "tông ấm nhưng nhiều màu xíu, đừng đồng bộ 1 màu". Lời xanh lá, doanh thu xanh két, tồn kho vàng nghệ, mỗi nút làm nhanh một màu */
.dt-hai button:first-child{background:#f3f4f6}.dt-hai button:first-child b{color:#2563eb}.dt-hai button+button{background:#f3f4f6}.dt-hai button+button b{color:#b45309}
.dt-nhanh button:nth-child(1) i{background:#f3f4f6;color:#15803d}.dt-nhanh button:nth-child(2) i{background:#f3f4f6;color:#dc2626}.dt-nhanh button:nth-child(3) i{background:#f3f4f6;color:#b45309}.dt-nhanh button:nth-child(4) i{background:#f3f4f6;color:#2563eb}
.dt-lich .m1{background:#dcfce7}.dt-lich .m2{background:#86efac}.dt-lich .m3{background:#22c55e;color:#fff}
.dt-h small{font-size:12px;font-weight:500;color:#6b7280}
.dt-cd{display:flex;align-items:center;gap:10px;width:100%;margin:2px 0 14px;padding:9px 12px;border:1px solid #e5e7eb;border-radius:14px;background:#fff;font:inherit;text-align:left;color:#1f2328;-webkit-tap-highlight-color:transparent}
.dt-cd i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#fef2f2;color:#dc2626}.dt-cd svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dt-cd span{flex:1;min-width:0}.dt-cd b{display:block;font-size:14px}.dt-cd small{display:block;font-size:12px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dt-cd em{flex:none;font-style:normal;font-weight:800;font-size:15px;color:#dc2626}
</style>`;
const dbCss=()=>{if(!document.getElementById("dbCss"))document.head.insertAdjacentHTML("beforeend",DB_CSS);};
const DB_XANH=["#c2410c","#3b82f6","#d1d5db","#f6dcc7"];
const dbT=v=>khoUi.an?"•••":khoT(v);
/* % so kỳ trước; tot = tăng là tốt (thu, lời) hay xấu (chi) */
function dbSo(a,b,tot=1){if(!b&&!a)return "";if(!b)return `<span class="${a*tot>=0?"up":"dn"}">mới có</span>`;const p=Math.round((a-b)/Math.abs(b)*100);if(!p)return "bằng kỳ trước";return `<span class="${p*tot>0?"up":"dn"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</span> so kỳ trước`;}
/* 2/1/2027 anh Hiếu chọn: mẫu 1 (xu hướng) ghép lịch từng ngày của mẫu 4.
   Kỳ đang chạy thì so với kỳ trước tính tới đúng ngày này, để đầu tháng không bị báo giảm oan */
function dbTruoc(K,o){const nay=hnay(),k=khoKy(khoUi.ky,khoCong(K.tu,-1)),dang=K.den>nay,n=Math.round((Date.parse(nay)-Date.parse(K.tu))/864e5),d=dang?khoCong(k.tu,n):k.den;return {k,dang,t:khoTong(k.tu,d>k.den?k.den:d,o)};}
function dbKpi(t,tr,K,mg,C){dbCss();let R={von:0,nM:0,nL:0};try{R=ttKho();}catch(e){}
  const phu=[t.n&&t.n+" máy bán",t.nS&&t.nS+" phiếu sửa",t.XB.length&&t.XB.length+" linh kiện"].filter(Boolean).slice(0,2).join(", "),P=dbTruoc(K,{mg}),h=t.loi-P.t.loi,ten={tuan:"tuần trước",thang:"tháng trước",nam:"năm trước"}[khoUi.ky],cung={tuan:"cùng ngày ",thang:"cùng ngày ",nam:"cùng lúc "}[khoUi.ky];
  return `<button type="button" class="dt-loi" data-bloi="1"><span><small>Lợi nhuận</small><b class="tien${t.loi<0?" am":""}">${t.co?dbT(t.loi):"0đ"}</b></span>${P.t.co&&h?`<em><i class="${h<0?"dn":""}">${h<0?"▼":"▲"} <span class="tien">${dbT(Math.abs(h))}</span></i>so với ${P.dang?cung:""}${ten}</em>`:""}</button>
  ${dbXu(C,P,K,mg)}
  <div class="dt-hai"><button type="button" data-bthu="1"><small>Doanh thu tổng</small><b class="tien">${dbT(t.thu)}</b><span>${phu||"chưa có"}</span></button><button type="button" data-bton="1"><small>Đang tồn kho</small><b class="tien">${dbT(R.von)}</b><span>${R.nM} máy${R.nL?", "+R.nL+" linh kiện":""}</span></button></div>`;}
/* đường lợi nhuận cộng dồn: nét xanh là kỳ này (tới hôm nay), mảng nhạt phía sau là cả kỳ trước. 2/1/2027 anh Hiếu chê bản gấp khúc "thô sơ": vẽ cong mượt, có vạch mức tiền, chạm hoặc rê để xem từng ngày */
/* nối điểm bằng đường cong không vọt quá số thật (monotone cubic) */
function dbCong(P){const n=P.length;if(n<2)return n?`M${P[0]}`:"";const d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  let r=`M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;for(let i=0;i<n-1;i++){const h=(P[i+1][0]-P[i][0])/3;r+=`C${[P[i][0]+h,P[i][1]+m[i]*h,P[i+1][0]-h,P[i+1][1]-m[i+1]*h,P[i+1][0],P[i+1][1]].map(x=>x.toFixed(1)).join(" ")}`;}return r;}
function dbXu(C,P,K,mg){const nay=hnay(),don=a=>{let s=0;return [0,...a.map(x=>s+=x.loi||0)];},A=don(C.filter(c=>c.tu<=nay)),B=don(P.k.con.map(c=>khoTong(c.tu,c.den,{mg})));khoUi.xu=null;
  const n=Math.max(C.length,B.length-1),hi0=Math.max(0,...A,...B),lo0=Math.min(0,...A,...B);if(!(hi0-lo0>0))return "";
  const tho=(hi0-lo0)/3,mu=10**Math.floor(Math.log10(tho)),bu=[1,2,2.5,5,10].map(x=>x*mu).find(x=>x>=tho),hi=Math.ceil(hi0/bu)*bu,lo=Math.floor(lo0/bu)*bu;
  const co=khoUi.xuCo,W=co?.W||340,R=W-(co?56:40),T=28,H=co?.H||78,X=i=>3+i*(R-6)/n,Y=v=>T+(hi-v)/(hi-lo)*H,e=A.length-1,coB=B.some(Boolean);
  /* tháng có 31 điểm, mỗi 3 ngày lấy một mốc cho đường cong êm; số khi chạm vẫn là số thật từng ngày */
  const moc=a=>{const z=a.length-1,b=z>14?3:1;return a.map((v,i)=>[X(i),Y(v),i]).filter(q=>q[2]===z||q[2]%b===0&&(z-q[2]>=b||b===1));},pA=dbCong(moc(A)),pB=dbCong(moc(B)),day=(d,z)=>`${d}L${X(z).toFixed(1)},${Y(0)}L${X(0)},${Y(0)}Z`;
  const V=[];for(let v=lo;v<=hi+bu/2;v+=bu)V.push(Math.round(v));
  const nh=C.map((c,i)=>khoUi.ky==="thang"?([0,7,14,21].includes(i)||i===C.length-1?c.ten:""):c.ten),chu=dbT(A[e]),bw=chu.length*7+18,bx=Math.max(1,Math.min(R-bw,X(e)-bw/2)),by=Math.max(1,Y(A[e])-33),kh=khoUi.ky+K.tu+mg,chay=khoUi.xuK!==kh;khoUi.xuK=kh;
  khoUi.xu={A,B,C,P,K,X,Y,n,coB};
  return `<div class="dt-xu${chay?" chay":""}"><svg viewBox="0 0 ${W} ${T+H+22}" role="img" aria-label="Lợi nhuận cộng dồn so với kỳ trước"><defs><linearGradient id="xuA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22c55e" stop-opacity=".46"/><stop offset=".6" stop-color="#86efac" stop-opacity=".18"/><stop offset="1" stop-color="#22c55e" stop-opacity=".03"/></linearGradient><linearGradient id="xuB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8ff5" stop-opacity=".26"/><stop offset="1" stop-color="#6d8ff5" stop-opacity=".02"/></linearGradient><linearGradient id="xuL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#4ade80"/><stop offset=".6" stop-color="#16a34a"/><stop offset="1" stop-color="#0f8a3c"/></linearGradient><linearGradient id="xuM" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#c7d2fe"/><stop offset="1" stop-color="#7c93f3"/></linearGradient><filter id="xuF" x="-10%" y="-40%" width="120%" height="190%"><feGaussianBlur stdDeviation="6"/></filter></defs>
   ${V.map(v=>`<path d="M0 ${Y(v).toFixed(1)}H${R}" stroke="${v?"#d9dbe0":"#c9ccd3"}"${v?' stroke-dasharray="2 5"':""}/><text class="mu" x="${W}" y="${(Y(v)+4).toFixed(1)}">${v?(khoUi.an?"•••":(v/1000).toLocaleString("vi-VN")+" triệu"):"0"}</text>`).join("")}
   ${coB?`<path d="${day(pB,B.length-1)}" fill="url(#xuB)"/><path d="${pB}" fill="none" stroke="url(#xuM)" stroke-width="2.6" stroke-linecap="round"/>`:""}
   <path class="to" d="${day(pA,e)}" fill="url(#xuA)"/><path class="to" d="${pA}" transform="translate(0 9)" fill="none" stroke="#16a34a" stroke-opacity=".34" stroke-width="5" filter="url(#xuF)"/><path class="ne" pathLength="1" d="${pA}" fill="none" stroke="${e>1?"url(#xuL)":"#16a34a"}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
   <g class="cu"><circle cx="${X(e).toFixed(1)}" cy="${Y(A[e]).toFixed(1)}" r="10" fill="#22c55e" class="nhip"/><circle cx="${X(e).toFixed(1)}" cy="${Y(A[e]).toFixed(1)}" r="6.5" fill="#16a34a" stroke="#fff" stroke-width="3"/><rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="21" rx="10.5" fill="#15803d"/><text class="bo" x="${(bx+bw/2).toFixed(1)}" y="${(by+14.8).toFixed(1)}">${chu}</text></g>
   <g class="re" visibility="hidden"><path d="M0 ${T}V${T+H}" stroke="#7f9489" stroke-width="1.2"/><circle class="b" r="4.5" fill="#9fb3a8" stroke="#fff" stroke-width="2"/><circle class="a" r="5.5" fill="#16a34a" stroke="#fff" stroke-width="2.2"/></g>
   ${nh.map((x,i)=>x?`<text x="${Math.max(6,X(i+1)).toFixed(1)}" y="${T+H+18}">${x}</text>`:"").join("")}</svg>
   <p>${dbXuChu()}</p></div>`;}
/* dòng chú thích: bình thường là tên hai kỳ, đang rê thì là số của đúng ngày đó */
function dbXuChu(i){const {A,B,C,P,K,coB}=khoUi.xu,co=i!=null,a=co?A[i]:null,b=co?B[Math.min(i,B.length-1)]:B[B.length-1],T=v=>`<b class="tien">${dbT(v)}</b>`,ng=co?khoUi.ky==="nam"?"hết "+C[Math.min(i,C.length)-1].dai.toLowerCase():"tới "+(khoUi.ky==="tuan"?C[i-1].ten:"ngày "+i):"";
  return `<span><i></i>${esc(K.ten)}${co?(a==null?" chưa tới":" "+ng+" "+T(a)):""}</span>${coB?`<span><i class="tr"></i>${esc(P.k.ten)} ${T(b)}</span>`:""}`;}
function dbXuNoi(m){const s=m.querySelector(".dt-xu svg"),D=khoUi.xu;if(!s||!D)return;const g=s.querySelector(".re"),p=s.parentNode.querySelector("p"),cu=s.querySelector(".cu");let cho=0;
  const di=ev=>{const r=s.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*(s.viewBox.baseVal.width||340),i=Math.max(1,Math.min(Math.max(D.C.length,1),Math.round((x-3)/(D.X(1)-D.X(0))))),X=D.X(i),b=D.B[Math.min(i,D.B.length-1)],a=D.A[i],ca=g.querySelector(".a"),cb=g.querySelector(".b");
    g.setAttribute("visibility","visible");cu.style.opacity=i===D.A.length-1?1:.25;g.querySelector("path").setAttribute("transform",`translate(${X} 0)`);
    cb.setAttribute("cx",X);cb.setAttribute("cy",D.Y(b));cb.style.display=D.coB?"":"none";ca.style.display=a==null?"none":"";if(a!=null){ca.setAttribute("cx",X);ca.setAttribute("cy",D.Y(a));}p.innerHTML=dbXuChu(i);clearTimeout(cho);},
   thoi=()=>{g.setAttribute("visibility","hidden");cu.style.opacity=1;p.innerHTML=dbXuChu();};
  s.onpointerdown=s.onpointermove=di;s.onpointerleave=s.onpointercancel=()=>{clearTimeout(cho);cho=setTimeout(thoi,1800);};}
const DT_IC={thu:'<path d="M12 5v14M5 12h14"/>',chi:'<path d="M5 12h14"/>',may:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',xl:'<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>'};
const dbCdHang=K=>{const D=khoUi.cd||[],t=khoCd(K.tu,K.den);return `<button type="button" class="dt-cd" data-cdm="1"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></i><span><b>Chi phí cố định</b><small>${D.length?D.length+" khoản · "+D.slice(0,3).map(x=>x.t).join(", "):"Tiền mạng, quảng cáo, tiền thuê, tiền ăn"}</small></span><em class="tien">${D.length?(t.v?"−"+dbT(t.v):"0đ"):"Đặt"}</em></button>`;};
const dbNhanh=()=>`<div class="dt-nhanh">${[['data-tcm="thu"',"thu","Khoản thu"],['data-tcm="chi"',"chi","Khoản chi"],['data-nhapm="1"',"may","Nhập máy"],['id="khoXl"',"xl","Xuất Excel"]].map(([a,i,n])=>`<button type="button" ${a}><i><svg viewBox="0 0 24 24" aria-hidden="true">${DT_IC[i]}</svg></i>${n}</button>`).join("")}</div>`;
/* lịch lợi nhuận: ô càng đậm lời càng nhiều, chạm ngày nào hiện việc ngày đó ngay bên dưới. Xem cả năm thì mỗi ô một tháng */
const dbO=v=>dbT(Math.abs(v)>=10000?Math.round(v/100)*100:Math.abs(v)>=1000?Math.round(v/10)*10:v);
function dbLich(C,K){const nay=hnay(),nam=khoUi.ky==="nam",mx=Math.max(1,...C.map(c=>(c.loi||0)+(c.cd||0))),coV=C.filter(c=>c.tu<=nay&&(c.co||c.chi-(c.cd||0)>0)),cuoi=coV[coV.length-1];
  if(!nam&&!C.some(c=>c.tu===khoUi.ngay))khoUi.ngay=cuoi?cuoi.tu:nay>=K.tu&&nay<=K.den?nay:K.tu;
  /* kỳ đang chạy: bỏ các hàng chưa tới cho đỡ trống */
  const den=nam?(K.den>nay?K.tu.slice(0,5)+String(Math.min(12,Math.ceil(+nay.slice(5,7)/4)*4)).padStart(2,"0")+"-31":K.den):khoCong(nay,6-(new Date(nay).getUTCDay()+6)%7);
  const o=c=>{const l=c.co?c.loi+(c.cd||0):0,lv=l<0?"am":l>0?(l/mx>.66?"m3":l/mx>.33?"m2":"m1"):"";return `<button type="button" ${nam?`data-den="${c.tu}"`:`data-ngay="${c.tu}" aria-pressed="${khoUi.ngay===c.tu}"`} class="${lv}${c.tu>nay?" sau":""}${!nam&&khoUi.ngay===c.tu?" chon":""}" aria-label="${esc(c.dai)}"><small>${nam?"Tháng "+c.ten.slice(1):+c.tu.slice(8)}</small><b class="tien">${l?nam?dbT(l):dbO(l):c.co||c.chi-(c.cd||0)>0?"•":""}</b></button>`;};
  const c=nam?null:C.find(x=>x.tu===khoUi.ngay),viec=c?khoViecNgay(c):"";
  return `<h3 class="dt-h">${nam?"Lời từng tháng":"Lời từng ngày"}${(khoUi.cd||[]).length?"<small> chưa trừ cố định</small>":""}</h3><div class="dt-lich${nam?" nam":""}">${nam?"":["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<em>${x}</em>`).join("")+"<i></i>".repeat((new Date(K.tu).getUTCDay()+6)%7)}${C.filter(x=>khoUi.lichDu||x.tu<=den).map(o).join("")}</div>
  ${c?`<div class="dt-ct" id="dtCt"><div><h3>${["Chủ Nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"][new Date(c.tu).getUTCDay()]}, ${khoDM(c.tu)}</h3><b class="tien ${khoMau(c.co&&c.loi?c.loi:null)}">${c.co&&(c.loi||!c.thieu)?khoDau(c.loi):""}</b></div>${viec?`<div class="kho-v kho-ds2">${viec}</div>`:`<p class="note">Ngày này chưa ghi việc nào.</p>`}</div>`:""}`;}
function dbTop(t){const L=t.B.map(p=>({p,l:khoLoi(p)})).filter(x=>x.l>0).sort((a,b)=>b.l-a.l).slice(0,3);if(L.length<2)return "";
  return `<div class="dt-top"><h3 class="dt-h" style="margin:0 0 2px">Máy lời nhiều nhất</h3>${L.map(({p,l})=>`<button type="button" data-xem="${p.id}">${mmImg(khoTh(p))}<span>${esc(khoTen(p))}<small>Bán <span class="tien">${dbT(p.bn.p)}</span></small></span><b class="tien">+${dbT(l)}</b></button>`).join("")}</div>`;}
/* hai số phụ trong mục gập */
function dbPhu(t,tr){return `<div class="db-kpi"><button type="button" class="db-k bam" data-bora="1"><small>Giá vốn, chi phí<i>›</i></small><b class="tien">${dbT(gv(t))}</b><span>${dbSo(gv(t),gv(tr),-1)}</span><em>vốn hàng đã bán, cố định, chi khác</em></button>
   <button type="button" class="db-k bam" data-bmat="1"><small>Tiền về tài khoản<i>›</i></small><b class="tien" style="color:${t.mat<0?"#c2413b":"#1f2328"}">${t.mat?(t.mat>0?"+":"−")+dbT(Math.abs(t.mat)):"0đ"}</b><span>${t.mat<0&&t.nhap?"âm vì tiền đang nằm ở tồn kho":"tiền vào trừ tiền chi, trừ nợ"}</span></button></div>`;}
/* Giá vốn, chi phí (trước gọi Bỏ ra) = vốn của hàng đã bán trong kỳ + linh kiện đã dùng + chi khác. Máy nhập còn trong kho không trừ (anh Hiếu 1/1/2027: "Đang ở kho là đã bán đâu mà đã trừ rồi"), tiền đó nằm ở Vốn kho */
/* tồn kho bây giờ (không theo kỳ) và số máy còn trong kho chưa ghi giá nhập, vì máy đó chưa cộng được vào tồn kho */
function dbTonKho(){try{return {von:ttKho().von,thieu:khoHang().filter(p=>p.gn==null).length};}catch(e){return {von:0,thieu:0};}}
const gv=t=>(t.vMay||0)+(t.vLk||0)+(t.khac||0);
const dbConKy=t=>(t.N||[]).filter(p=>p.tt!=="ban"&&p.tt!=="ra"&&p.tt!=="tk"&&!khoNv(p));
/* bảng chi tiết khi bấm một ô: mỗi dòng bấm được mở đúng bản ghi (máy, phiếu, linh kiện, khoản thu chi) */
const dbDong=(a,b,c,mo,cls)=>`<div class="db-br${cls?" "+cls:""}"${mo?` data-${mo[0]}="${mo[1]}"`:""}><span><b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:""}</span>${c==="<cv>"?`<em class="cv">chưa ghi vốn</em>`:`<em class="tien">${c}</em>`}</div>`;
const dbCdRows=(t,dau)=>(t.cdL||[]).map(z=>dbDong(z.x.t,khoCdChu(z.x),dau?dbPM(-z.v):"−"+dbT(z.v),["bcd",z.x.id],"tru"));
const dbPM=v=>v<0?"−"+dbT(-v):"+"+dbT(v);
const dbTenBh=r=>[r.may,r.sua].filter(Boolean).join(" · ")||"Phiếu sửa";
async function dbSheet(tieu,h){h=`<div class="db-bo">${h}</div><style>.mm-sh:has(.db-bo) .mm-luu .btn.sec{display:none}</style>`;
  const pr=mmSheet(tieu,h,"Đóng"),sh=[...document.querySelectorAll(".mm-sh")].pop();
  if(sh)sh.addEventListener("click",e=>{const x=e.target.closest("[data-bx],[data-bp],[data-bl],[data-bt],[data-bcd]");if(!x)return;const d=x.dataset;sh.querySelector("[data-x]").click();
    if(d.bx)return khoXemMo(+d.bx);
    if(d.bl)return khoLkXemMo(+d.bl);
    if(d.bp){const r=(khoUi.bh||[]).find(y=>y.id===+d.bp);if(r)return bgPhieu(bgTu(),r);}
    if(d.bt){const y=(khoUi.tc||[]).find(z=>z.id===+d.bt);if(y)return khoTcMo(y);}
    if(d.bcd){const y=(khoUi.cd||[]).find(z=>z.id===d.bcd);if(y||d.bcd==="moi")return khoCdMo(y||null);}});
  await pr;}
const dbNhom=(ten,tong,rows)=>rows.length?`<h4>${esc(ten)}<em class="tien">${tong}</em></h4>${rows.join("")}`:"";
const dbDau=(ten,so,ghi)=>`<div class="db-btong"><span>${esc(ten)}</span><b class="tien">${so}</b>${ghi?`<small>${esc(ghi)}</small>`:""}</div>`;
/* Doanh thu: tiền khách trả, từng khoản */
function dbThuMo(K,mg){const t=khoTong(K.tu,K.den,{mg}),S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
  const may=[...t.B.map(p=>dbDong(khoTen(p),"Bán "+khoDM(p.bn.ngay)+(p.bn.ten?" · "+p.bn.ten:""),dbT(p.bn.p),["bx",p.id])),...t.H.map(x=>dbDong(khoTen(x.p),"Bán "+khoDM(x.h.ngay)+", sau đó khách trả lại",dbT(x.h.p),["bx",x.p.id])),...t.Q.map(x=>dbDong(khoTen(x.p),"Khách trả máy "+khoDM(x.h.tra),"−"+dbT(x.h.hoan+x.h.no),["bx",x.p.id]))];
  const sua=t.R.map(r=>dbDong(dbTenBh(r),khoDM(r.ngay)+(r.ten?" · "+r.ten:""),dbT(r.tien),["bp",r.id]));
  const lk=t.XB.map(z=>dbDong(z.it.t+(z.y.sl>1?" ×"+z.y.sl:""),"Bán "+khoDM(z.y.ngay),dbT(z.y.p),["bl",z.it.id]));
  const U=t.C.filter(x=>x.k==="thu"),khac=U.map(x=>dbDong(x.ghi||x.t,khoDM(x.ngay)+" · "+x.t,dbT(x.p),["bt",x.id]));
  let h=dbDau("Doanh thu "+K.ten.toLowerCase(),dbT(t.thu),"Tiền khách trả cho máy, phiếu sửa, linh kiện và khoản thu khác. Chưa trừ vốn.");
  h+=dbNhom("Bán máy · "+(t.B.length+t.H.length)+" lần",dbT(t.tB),may)+dbNhom("Sửa chữa · "+t.R.length+" phiếu",dbT(t.tS),sua)+dbNhom("Bán linh kiện",dbT(t.tL),lk)+dbNhom("Thu khác",dbT(t.tU),khac);
  if(!may.length&&!sua.length&&!lk.length&&!khac.length)h+=`<p class="note">Chưa có tiền vào trong kỳ này.</p>`;
  return dbSheet("Doanh thu "+K.ten.toLowerCase(),h);}
/* Lợi nhuận: lời từng món, chi khác trừ đi */
function dbLoiMo(K,mg){const t=khoTong(K.tu,K.den,{mg});
  const may=[...t.B.map(p=>{const l=khoLoi(p);return dbDong(khoTen(p),"Bán "+dbT(p.bn.p)+(p.gn!=null?" · vốn "+dbT(khoVon(p)):""),l==null?"<cv>":dbPM(l),["bx",p.id]);}),...t.H.filter(x=>x.v!=null).map(x=>dbDong(khoTen(x.p),"Lần bán sau bị trả lại",dbPM(x.h.p-x.v),["bx",x.p.id])),...t.Q.filter(x=>x.v!=null).map(x=>dbDong(khoTen(x.p),"Khách trả máy "+khoDM(x.h.tra),dbPM(x.v-x.h.hoan-x.h.no),["bx",x.p.id]))];
  const sua=[...t.R.map(r=>{const v=(r.von||0)+lkVBh(r);return dbDong(dbTenBh(r),"Khách trả "+dbT(r.tien)+(v?" · linh kiện "+dbT(v):""),dbPM(r.tien-v),["bp",r.id]);})];
  const lk=t.XB.map(z=>dbDong(z.it.t+(z.y.sl>1?" ×"+z.y.sl:""),"Bán "+dbT(z.y.p)+" · vốn "+dbT(z.v),dbPM(z.y.p-z.v),["bl",z.it.id]));
  const U=t.C.filter(x=>x.k==="thu"),O=t.C.filter(x=>x.k==="loi");
  const khac=[...U.map(x=>dbDong(x.ghi||x.t,khoDM(x.ngay)+" · "+x.t,dbPM(x.p-(x.von||0)),["bt",x.id])),...O.map(x=>dbDong(x.ghi||x.t,khoDM(x.ngay)+" · sổ cũ",dbPM(x.p),["bt",x.id]))];
  const chi=t.X.map(x=>dbDong(x.t||"Chi khác",[khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "),"−"+dbT(x.p),["bt",x.id],"tru"));
  let h=dbDau("Lợi nhuận "+K.ten.toLowerCase(),t.co?dbT(t.loi):"0đ","Mỗi món: tiền khách trả trừ vốn của đúng món đó. Chi phí cố định và chi khác trừ ở cuối. Máy còn trong kho không tính.");
  h+=dbNhom("Bán máy",dbPM(t.lB),may)+dbNhom("Sửa chữa",dbPM(t.lS),sua)+dbNhom("Linh kiện",dbPM(t.lL),lk)+dbNhom("Thu khác, sổ cũ",dbPM(t.lU+t.lO),khac)+dbNhom("Chi phí cố định",t.cd?"−"+dbT(t.cd):"0đ",dbCdRows(t))+dbNhom("Chi khác",t.khac-t.cd?"−"+dbT(t.khac-t.cd):"0đ",chi);
  if(t.thieu)h+=`<p class="note" style="color:#b45309">${t.thieu} máy bán chưa ghi giá nhập nên chưa tính lời. Bấm vào máy để ghi.</p>`;
  return dbSheet("Lợi nhuận "+K.ten.toLowerCase(),h);}
/* Tồn kho bây giờ: máy chưa ghi giá nhập lên đầu, rồi máy, rồi linh kiện */
function dbTonMo(K){const M=khoHang(),S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0),thieu=M.filter(p=>p.gn==null),co=M.filter(p=>p.gn!=null).sort((a,b)=>(a.ngn||"").localeCompare(b.ngn||""));
  const L=(khoUi.lk||[]).map(x=>({x,c:lkCon(x)})).filter(z=>z.c.sl>0);
  let h=dbDau("Tồn kho bây giờ",dbT(S(co,khoVon)+S(L,z=>z.c.v||0)),"Vốn của máy và linh kiện chưa bán. Khi bán mới trừ vào giá vốn.");
  if(thieu.length)h+=`<div class="db-bkho cam"><h4>Chưa ghi giá nhập · ${thieu.length} máy</h4>${thieu.map(p=>dbDong(khoTen(p),p.ngn?"Nhập "+khoDM(p.ngn):"Từ web","<cv>",["bx",p.id])).join("")}<small>Bấm vào máy để ghi giá nhập, tồn kho và lợi nhuận mới đủ.</small></div>`;
  h+=dbNhom("Máy · "+co.length+" máy",dbT(S(co,khoVon)),co.map(p=>dbDong(khoTen(p),(p.ngn?"Nhập "+khoDM(p.ngn):"")+(p.ngn>=K.tu&&p.ngn<=K.den?" · nhập "+K.ten.toLowerCase():""),dbT(khoVon(p)),["bx",p.id])));
  h+=dbNhom("Linh kiện · "+S(L,z=>z.c.sl)+" cái",dbT(S(L,z=>z.c.v||0)),L.map(z=>dbDong(z.x.t,"Còn "+z.c.sl+" cái",z.c.v==null?"<cv>":dbT(z.c.v),["bl",z.x.id])));
  if(!M.length&&!L.length)h+=`<p class="note">Kho đang trống.</p>`;
  const NV=khoCon().filter(khoNv);if(NV.length)h+=`<div class="db-bkho"><h4>Nhân viên đăng bán, không tính · ${NV.length} máy</h4>${NV.map(p=>dbDong(khoTen(p),khoNv(p)+" đăng"+(p.ngn?" "+khoDM(p.ngn):""),p.gb?"giá "+dbT(p.gb):"",["bx",p.id])).join("")}<small>Máy nào là hàng của tiệm thì bấm vào ghi giá nhập, sẽ tính vào tồn kho.</small></div>`;
  return dbSheet("Tồn kho",h);}
/* Tiền về tài khoản: tiền thật vào và ra trong kỳ, khớp đúng số trên thẻ */
function dbMatMo(K,mg){const t=khoTong(K.tu,K.den,{mg}),tr=d=>!!d&&d>=K.tu&&d<=K.den,V=[],R=[];
  const no=b=>(b.no||0)+khoGopT(b);
  for(const p of t.B){const c=p.bn.p-no(p.bn);V.push(dbDong(khoTen(p),"Bán "+khoDM(p.bn.ngay)+(no(p.bn)?" · khách nợ "+dbT(no(p.bn)):""),dbPM(c),["bx",p.id]));}
  for(const x of t.H){const c=x.h.p-no(x.h);V.push(dbDong(khoTen(x.p),"Bán "+khoDM(x.h.ngay)+", sau đó khách trả lại",dbPM(c),["bx",x.p.id]));}
  for(const x of t.Q)V.push(dbDong(khoTen(x.p),"Đưa lại khách khi trả máy "+khoDM(x.h.tra),dbPM(-x.h.hoan),["bx",x.p.id]));
  for(const x of t.G)V.push(dbDong(khoTen(x.p),"Khách trả nợ "+khoDM(x.g.ngay),dbPM(x.g.p),["bx",x.p.id]));
  for(const r of t.R)V.push(dbDong(dbTenBh(r),"Phiếu sửa "+khoDM(r.ngay),dbPM(r.tien),["bp",r.id]));
  for(const z of t.XB)V.push(dbDong(z.it.t,"Bán linh kiện "+khoDM(z.y.ngay),dbPM(z.y.p),["bl",z.it.id]));
  for(const x of t.C.filter(x=>x.k==="thu"))V.push(dbDong(x.ghi||x.t,khoDM(x.ngay)+" · "+x.t,dbPM(x.p),["bt",x.id]));
  const NO=(khoUi.no||[]).filter(x=>!mg||(x.k==="bh"?"sua":x.k==="lk"?"lk":"khac")===mg);
  for(const x of NO.filter(x=>tr(x.ngay)))V.push(dbDong((x.ten||"Khách")+" còn nợ",khoDM(x.ngay)+(x.ghi?" · "+x.ghi:""),dbPM(-x.p)));
  for(const x of NO)for(const y of (x.tra||[]).filter(y=>tr(y.ngay)))V.push(dbDong((x.ten||"Khách")+" trả nợ",khoDM(y.ngay),dbPM(y.p)));
  for(const p of t.N.filter(p=>p.gn!=null))R.push(dbDong(khoTen(p),"Nhập máy "+khoDM(p.ngn),dbPM(-p.gn),["bx",p.id]));
  const L=!mg||mg==="may"?khoUi.ds.filter(p=>!p.xoa&&p.tt!=="tk"):[];
  for(const p of L)for(const x of (p.lk||[]).filter(x=>tr(x.ng||p.ngn)))R.push(dbDong((x.t||"Linh kiện")+" lắp vào "+khoTen(p),khoDM(x.ng||p.ngn),dbPM(-(+x.p||0)),["bx",p.id]));
  for(const r of t.R.filter(r=>r.von))R.push(dbDong("Linh kiện mua ngoài · "+dbTenBh(r),khoDM(r.ngay),dbPM(-r.von),["bp",r.id]));
  for(const x of t.C.filter(x=>x.k==="thu"&&x.von))R.push(dbDong("Vốn · "+(x.ghi||x.t),khoDM(x.ngay),dbPM(-x.von),["bt",x.id]));
  for(const x of t.LP)R.push(dbDong("Nhập lô "+x.t,khoDM(x.ngay)+" · "+x.sl+" cái",dbPM(-x.tv),["bl",x.id]));
  for(const x of t.X)R.push(dbDong(x.t||"Chi khác",[khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "),dbPM(-x.p),["bt",x.id],"tru"));
  R.push(...dbCdRows(t,1));
  let h=dbDau("Tiền về tài khoản "+K.ten.toLowerCase(),t.mat?dbPM(t.mat):"0đ","Tiền thật vào tài khoản trừ tiền thật chi ra. Nhập hàng là tiền ra nên số này có thể âm dù vẫn có lời, vì tiền đang nằm ở tồn kho.");
  h+=`<h4>Tiền vào<em class="tien">${dbPM(t.mat+t.chi)}</em></h4>${V.join("")||`<p class="note">Chưa có.</p>`}<h4>Tiền ra<em class="tien">${t.chi?"−"+dbT(t.chi):"0đ"}</em></h4>${R.join("")||`<p class="note">Chưa có.</p>`}`;
  return dbSheet("Tiền về tài khoản",h);}
async function dbBoraMo(K,mg){const t=khoTong(K.tu,K.den,{mg}),S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0),r=(a,b,c,id)=>dbDong(a,b,c,id?["bx",id]:null);
  const B=t.B,con=dbConKy(t),LK=[["Linh kiện mua cho phiếu sửa",t.lkS],["Linh kiện trong kho dùng sửa",t.cS],["Vốn linh kiện đã bán",t.cL]].filter(x=>x[1]>0);
  let h=`<div class="db-bo"><div class="db-btong"><span>Giá vốn, chi phí ${esc(K.ten.toLowerCase())}</span><b class="tien">${dbT(gv(t))}</b><small>Chỉ tính vốn của đúng món đã bán, linh kiện đã dùng, chi phí cố định và chi khác. Máy còn trong kho chưa trừ, tiền đó nằm ở Tồn kho.</small></div>`;
  if(B.length||t.H.length)h+=`<h4>Vốn máy đã bán · ${B.length+t.H.length} máy<em class="tien">${dbT(t.vMay+S(B.filter(p=>p.gn!=null),khoLk))}</em></h4>`+B.map(p=>r(khoTen(p),"Bán "+khoDM(p.bn.ngay)+" · giá "+khoT(p.bn.p),p.gn==null?"<cv>":dbT(khoVon(p)),p.id)).join("")+(t.H.length?r("Lần bán đã bị trả lại",t.H.length+" lần",dbT(S(t.H,x=>x.v))):"");
  if(LK.length)h+=`<h4>Linh kiện đã dùng<em class="tien">${dbT(S(LK,x=>x[1]))}</em></h4>`+LK.map(([n,v])=>r(n,"",dbT(v))).join("");
  if(t.cdL.length)h+=`<h4>Chi phí cố định · ${t.cdL.length} khoản<em class="tien">${dbT(t.cd)}</em></h4>`+t.cdL.map(z=>dbDong(z.x.t,khoCdChu(z.x),dbT(z.v),["bcd",z.x.id])).join("");
  if(t.X.length)h+=`<h4>Chi khác · ${t.X.length} khoản<em class="tien">${dbT(t.khac-t.cd)}</em></h4>`+t.X.map(x=>dbDong(x.t||"Chi khác",[x.ngay&&khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "),dbT(x.p),["bt",x.id])).join("");
  if(!B.length&&!t.H.length&&!LK.length&&!t.X.length&&!t.cdL.length)h+=`<p class="note">Chưa bỏ ra khoản nào trong kỳ này.</p>`;
  if(con.length||t.nhapLk)h+=`<div class="db-bkho"><h4>Không trừ, đang nằm ở Tồn kho</h4>${con.map(p=>r(khoTen(p),"Nhập "+khoDM(p.ngn)+(p.gb>0?" · giá bán "+khoT(p.gb):" · chưa có giá bán"),p.gn==null?"<cv>":dbT(khoVon(p)),p.id)).join("")}${t.nhapLk?dbDong("Nhập lô linh kiện",t.LP.length+" món, phần chưa dùng vẫn ở kho linh kiện",dbT(t.nhapLk)):""}<small>Máy còn trong kho chỉ trừ vốn khi bán ra.</small></div>`;
  return dbSheet("Giá vốn, chi phí "+K.ten.toLowerCase(),h.replace(/^<div class="db-bo">/,""));}
/* mục nào mang tiền về nhiều nhất (thu theo mảng), bấm để xem riêng mảng */
function dbMang(K){const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>({k,n,c:khoTong(K.tu,K.den,{mg:k})})).sort((a,b)=>b.c.thu-a.c.thu),T=M.reduce((s,x)=>s+Math.max(0,x.c.thu),0),mx=Math.max(1,...M.map(x=>x.c.thu));if(!M.some(x=>x.c.co||x.c.chi))return "";
  return `<div class="db-p"><div class="t"><b>Mảng nào mang tiền về nhiều nhất</b><small>${esc(K.ten)}</small></div><div class="g">Tiền vào theo mảng, bấm để xem riêng</div>
   ${M.map(x=>`<button type="button" class="db-h" data-mgd="${x.k}"><span>${esc(x.n)}</span><b class="tien">${x.c.thu?dbT(x.c.thu):"–"}</b><i><u style="transform:scaleX(${(Math.max(0,x.c.thu)/mx).toFixed(3)});background:${KHO_MGM[x.k]}"></u></i><small>${T&&x.c.thu>0?Math.round(x.c.thu/T*100)+"% tiền vào · ":""}${x.c.co?(x.c.loi<0?"lỗ ":"lời ")+dbT(Math.abs(x.c.loi)):x.c.chi?"chi "+dbT(x.c.chi):"chưa có"}</small></button>`).join("")}</div>`;}
/* sửa gì nhiều nhất: gom phiếu sửa có tiền theo loại việc đọc từ chữ "sửa gì" */
const DB_LOAI=[["Face ID",/face ?id/i],["Thay pin",/pin/i],["Ép kính",/ép|mặt kính|kính/i],["Màn hình",/màn|lcd|oled|cảm ứng/i],["Camera",/cam/i],["Main, IC, nguồn",/main|\bic\b|mạch|nguồn|chết/i],["Chân sạc, loa, mic",/sạc|loa|mic|rung|jack/i],["Vỏ, lưng",/vỏ|lưng|sườn/i],["Phần mềm",/phần mềm|icloud|ios|unlock|mở mạng|up /i]];
const dbLoai=s=>(DB_LOAI.find(([,r])=>r.test(s||""))||["Việc khác"])[0];
function dbSua(t,K){const R=t.R.filter(r=>r.tien>0);if(!R.length)return "";const G=new Map();
  for(const r of R){const k=dbLoai(r.sua),g=G.get(k)||{n:0,thu:0,loi:0};g.n++;g.thu+=r.tien;g.loi+=r.tien-(r.von||0)-(typeof lkVBh==="function"?lkVBh(r):0);G.set(k,g);}
  const L=[...G].sort((a,b)=>b[1].thu-a[1].thu),mx=Math.max(...L.map(x=>x[1].thu));
  return `<div class="db-p"><div class="t"><b>Sửa gì mang tiền về nhiều nhất</b><small>${R.length} phiếu</small></div><div class="g">Theo chữ ghi ở ô Sửa gì của phiếu</div>
   ${L.map(([n,g],i)=>`<div class="db-h"><span>${esc(n)}</span><b class="tien">${dbT(g.thu)}</b><i><u style="transform:scaleX(${(g.thu/mx).toFixed(3)});background:${DB_XANH[Math.min(i,3)]}"></u></i><small>${g.n} phiếu · lời ${dbT(g.loi)}</small></div>`).join("")}</div>`;}
/* lời đến từ đâu: cộng dồn từng mảng, chi khác trừ đi, ra tổng lời */
function dbThac(t,K){const khac=(t.X||[]).reduce((s,x)=>s+x.p,0),cd=t.cd||0;
  const B=[["Sửa chữa",t.lS],["Bán máy",t.lB],["Linh kiện",t.lL],["Thu khác",t.lU],["Sổ cũ",t.lO],["Cố định",-cd],["Chi khác",-khac]].filter(x=>x[1]);if(!B.length)return "";
  let c=0,lo=0,hi=0;const S=B.map(([n,v])=>{const a=c;c+=v;lo=Math.min(lo,a,c);hi=Math.max(hi,a,c);return {n,v,a,b:c};});const W=hi-lo||1,x=v=>((v-lo)/W*100).toFixed(2);
  return `<div class="db-p"><div class="t"><b>Lợi nhuận đến từ đâu</b><small>${esc(K.ten)}</small></div><div class="g">Xanh là cộng vào lợi nhuận, đỏ là trừ ra</div>
   ${S.map(s=>`<div class="db-w"><span>${esc(s.n)}</span><div class="tr"><u style="left:${x(Math.min(s.a,s.b))}%;width:${Math.max(.8,Math.abs(s.v)/W*100).toFixed(2)}%;background:${s.v<0?"#d9675f":"#3b82f6"}"></u></div><b class="tien" style="color:${s.v<0?"#c2413b":"#1f2328"}">${s.v<0?"−":"+"}${dbT(Math.abs(s.v))}</b></div>`).join("")}
   <div class="db-w tong"><span>Lợi nhuận</span><div class="tr"><u style="left:${x(Math.min(0,c))}%;width:${Math.max(.8,Math.abs(c)/W*100).toFixed(2)}%;background:#374151"></u></div><b class="tien" style="color:${c<0?"#c2413b":"#1f2328"}">${dbT(c)}</b></div></div>`;}
/* so với kỳ trước theo mảng: lời tăng (xanh, bên phải) hay giảm (đỏ, bên trái) */
function dbDoi(K,kt){const tu=khoKy(khoUi.ky,khoCong(K.tu,-1)).tu,den=khoCong(K.tu,-1);
  const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>{const a=khoTong(K.tu,K.den,{mg:k}),b=khoTong(tu,den,{mg:k});return {n,d:a.loi-b.loi,co:a.co||b.co};}).filter(x=>x.co);if(!M.length)return "";
  const mx=Math.max(1,...M.map(x=>Math.abs(x.d)));
  return `<div class="db-p"><div class="t"><b>Lợi nhuận thay đổi so với ${esc(kt)}</b></div><div class="g">Mảng nào kéo lợi nhuận lên, mảng nào kéo xuống</div>
   ${M.sort((a,b)=>b.d-a.d).map(x=>`<div class="db-d"><span>${esc(x.n)}</span><div class="am">${x.d<0?`<u style="width:${(Math.abs(x.d)/mx*100).toFixed(1)}%"></u>`:""}</div><div class="duong">${x.d>0?`<u style="width:${(x.d/mx*100).toFixed(1)}%"></u>`:""}</div><b class="tien" style="color:${x.d<0?"#c2413b":"#1f2328"}">${x.d?(x.d>0?"+":"−")+dbT(Math.abs(x.d)):"0"}</b></div>`).join("")}</div>`;}
/* lịch nhiệt tiền vào: tháng = lịch từng ngày, tuần = 7 ngày, năm = 12 tháng */
