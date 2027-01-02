/* Doanh thu kiểu dashboard (1/1/2027, anh Hiếu gửi mẫu Power BI tông xanh navy trên nền trắng):
   thẻ số có so kỳ trước, mục nào mang tiền về nhiều nhất, sửa gì nhiều nhất, lời đến từ đâu (thác nước),
   so với kỳ trước theo mảng, lịch nhiệt tiền vào. Số lấy từ khoTong như trước, không có nguồn mới. */
const DB_CSS=`<style id="dbCss">
.db-kpi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}
.db-k{background:#fff;border:1px solid #e7e4de;border-radius:16px;padding:12px 13px;min-width:0;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-k small{display:block;font-size:12px;font-weight:700;color:#6b6e74;letter-spacing:.02em;text-transform:uppercase}
.db-k b{display:block;font-size:22px;font-weight:800;color:#23262b;margin:3px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.db-k span{display:block;font-size:12px;color:#6b6e74}.db-k em{display:block;font-style:normal;font-size:12px;color:#6b6e74;margin-top:3px;line-height:1.3}.db-k em.xanh{color:#a8562a;font-weight:600}.db-k em.do{color:#b45309;font-weight:600}.db-pt{grid-column:1/-1;font-size:12.5px;color:#6b6e74;text-align:center;line-height:1.5;margin:-2px 0 0}.db-pt b{color:#23262b;font-weight:700;white-space:nowrap}.db-pt.do{color:#b45309}button.db-k{font:inherit;text-align:left;color:inherit;cursor:pointer;width:100%}.db-k small i{font-style:normal;float:right;color:#c8703a;font-size:15px;line-height:12px}
.db-bo h4{display:flex;gap:8px;align-items:baseline;margin:16px 0 4px;font-size:14px;color:#23262b}.db-bo h4 em{margin-left:auto;font-style:normal}.db-br{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #efede8}.db-br span{flex:1;min-width:0}.db-br b{display:block;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-br small{display:block;font-size:12px;color:#6b6e74}.db-bo em,.db-bo h4 em{background:none!important;padding:0!important;border-radius:0!important;box-shadow:none!important;color:#23262b!important;font-size:14px!important;font-style:normal;font-weight:700;white-space:nowrap}.db-bo em.cv{color:#b45309!important;font-weight:600;font-size:12.5px!important}.db-br[data-bx],.db-br[data-bp],.db-br[data-bl],.db-br[data-bt]{cursor:pointer}.db-br[data-bx] em:after,.db-br[data-bp] em:after,.db-br[data-bl] em:after,.db-br[data-bt] em:after{content:" ›";color:#c8703a}
.db-btong{background:#f5f2ec;border:1px solid #e6e0d5;border-radius:14px;padding:12px}.db-btong span{font-size:12px;font-weight:700;color:#3a3f47;text-transform:uppercase}.db-btong b{display:block;font-size:24px;color:#23262b;margin:2px 0 4px}.db-btong small{font-size:12.5px;color:#3a3f47}.db-bkho{margin-top:18px;padding:2px 12px 10px;border-radius:14px;background:#f7f5f1;border:1px dashed #d9d5cc}.db-bkho h4{color:#a8562a}.db-bkho>small{display:block;font-size:12px;color:#6b6e74;margin-top:8px}.db-k .up{color:#16a34a;font-weight:700}.db-k .dn{color:#dc2626;font-weight:700}
/* 2/1/2027 anh Hiếu: "xanh lè chói mắt": trang Doanh thu dùng xám than của logo, nền ngà, một màu nhấn cam đất. Chỉ trang này, các trang khác giữ tông xanh */
html:has(.dt2){background:#f6f4f0}body:has(.dt2){--or:#c8703a;--ort:#a8562a;--orn:#2d3138;--bl:#c8703a;--bln:#a8562a;--tx:#23262b;--mu:#6b6e74;--line:#e7e4de;--hd:#f6f4f0}
body:has(.dt2) .tabs button[aria-pressed=true]{color:#23262b}body:has(.dt2) .tabs button.chinh svg{background:#2d3138;box-shadow:none}body:has(.dt2) .hd h1 span{color:#23262b}body:has(.dt2) .tgiot{background:#eceae5;box-shadow:none}body:has(.dt2) .btn:not(.sec){background:#2d3138}.dt2 .lai{color:#3b7a5a}.dt2 .lo{color:#b5483f}
.dt2{padding-bottom:20px}.dt-dau{display:flex;align-items:center;gap:8px;margin:2px 0 14px}.dt-dau h2{flex:1;font-size:26px;font-weight:800;letter-spacing:-.02em;color:#23262b}
.dt-mg select{appearance:none;-webkit-appearance:none;font:inherit;font-size:14px;font-weight:600;color:#3a3f47;height:40px;border:0;border-radius:20px;padding:0 32px 0 15px;background:#eceae5 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%233a3f47' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M1.5 1.5 6 6l4.5-4.5'/%3E%3C/svg%3E") no-repeat right 13px center}
.dt-mat{width:40px;height:40px;border:0;border-radius:50%;background:#eceae5;padding:0;display:grid;place-items:center}.dt-mat svg{width:20px;height:20px;fill:none;stroke:#3a3f47;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.dt-ky{display:flex;align-items:center;gap:2px;margin:0 0 12px}.dt-ky>button{width:34px;height:40px;border:0;background:none;font-size:24px;line-height:1;color:#3a3f47;padding:0}.dt-ky>button:first-child{margin-left:-10px}.dt-ky>button:disabled{opacity:.25}.dt-ky>b{font-size:16px;font-weight:700;color:#23262b;white-space:nowrap}
.dt-seg{margin-left:auto;display:flex;background:#eceae5;border-radius:12px;padding:3px}.dt-seg button{border:0;background:none;border-radius:9px;height:34px;padding:0 11px;font:inherit;font-size:13.5px;font-weight:600;color:#6b6e74}.dt-seg button[aria-pressed=true]{background:#fff;color:#23262b;box-shadow:0 1px 3px rgba(16,24,40,.14)}
.dt-the{background:#2d3138;border-radius:26px;color:#fff;margin:0 0 14px;overflow:hidden}.dt-the button{display:block;border:0;background:none;color:inherit;font:inherit;text-align:left;padding:0;min-width:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.dt-the button:active{background:rgba(255,255,255,.07)}
.dt-the .l{width:100%;padding:20px 20px 18px}.dt-the small{display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:500;color:#b9bcc2}.dt-the b{display:block;font-weight:800;letter-spacing:-.02em;white-space:nowrap}.dt-the .l b{font-size:46px;line-height:1.15;margin:4px 0 2px}.dt-the button>span{display:block;font-size:13px;color:#b9bcc2}
.dt-the i{font-style:normal;font-size:12.5px;font-weight:700;border-radius:20px;padding:4px 10px;background:rgba(255,255,255,.12)}.dt-the i.up{color:#a7f3c5}.dt-the i.dn{color:#ffc9c9}
.dt-the>div{display:grid;grid-template-columns:1fr 1fr;background:rgba(255,255,255,.07)}.dt-the>div button{padding:14px 12px 16px 20px}.dt-the>div button+button{border-left:1px solid rgba(255,255,255,.1)}.dt-the>div b{font-size:23px;margin:2px 0 1px}
.dt2 .kinh{border:0;border-radius:22px;box-shadow:none}.dt2 .kho-vk{padding:16px;margin:0 0 14px}.dt2 .kho-vk .tt b,.dt-t{font-size:16px;font-weight:700;color:#23262b}.dt2 .kho-cot .st{background:#efede8}
.dt-ngay{padding:16px 16px 4px;margin:0 0 12px}.dt-t{display:block;margin:0 0 4px}.dt-ngay .kho-bg{table-layout:fixed}.dt-ngay .kho-bg td{padding:11px 0;border-top:1px solid #efede8;font-size:15px}.dt-ngay .kho-bg tr:first-child td{border-top:0}.dt-ngay .kho-bg tr td:first-child{color:#23262b;font-weight:600}.dt-ngay .kho-bg tr[data-ngay] td:first-child:after{display:none}.dt-ngay .kho-bg tr.mo td{background:none}.dt-ngay .kho-bg td>small{display:block;font-size:13px;font-weight:400;color:#6b6e74;margin-top:1px}.dt-ngay .kho-bg td>b{font-size:16px;font-weight:700}
.dt-nut{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}.dt-nut button{height:46px;border:0;border-radius:16px;background:#eceae5;color:#3a3f47;font:inherit;font-size:14.5px;font-weight:700}
.dt2 .dt-ds{padding:2px 16px;margin:0}.dt2 .dt-ds>*+*{border-top:1px solid #efede8}.dt2 .dt-ds details.kho-ct{margin:0}.dt2 .dt-ds .kho-ct>summary,.dt-dong{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:54px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font:inherit;font-size:15px;font-weight:600;color:#23262b;text-align:left}.dt-dong b{margin-left:auto;font-weight:700}.dt-dong .lech{color:#b91c1c}.dt-dong .khop{color:#0b7d4f}
.dt2 .dt-ds .kho-ct>summary:after,.dt-dong:after{content:"";flex:none;width:7px;height:7px;margin:0 3px 0 12px;border:solid #a5a6a8;border-width:0 2px 2px 0;transform:rotate(-45deg)}.dt2 .dt-ds .kho-ct[open]>summary:after{transform:rotate(45deg)}.dt2 .dt-ds .kho-ct>summary small{font-weight:500;color:#6b6e74;margin-left:3px}.dt2 .dt-ds .kho-ct[open]{padding-bottom:12px}.dt2 .dt-ds .kho-ds2{padding:0}
.dt-ngay .kho-bg,.dt-ngay .kho-bg tr,.dt-ngay .kho-bg tr td{border-bottom:0!important}.dt2 .dt-ds .kho-can .lk{border:0;background:#eceae5;color:#3a3f47;border-radius:20px;padding:8px 15px;font:inherit;font-weight:700}.dt2 .dt-ds .kho-can>div{padding:5px 0}.dt2 .dt-ds .kho-can{margin:0;padding:0;font-size:14px;color:#44474d}.dt-cham{display:inline-block;width:8px;height:8px;border-radius:50%;background:#f59e0b;margin-right:8px;vertical-align:1px}.dt2 .dt-ds .db-k,.dt2 .dt-ds .db-p,.dt2 .dt-ds .kinh.kho-vk{border:0;box-shadow:none;background:#f7f5f1}

.db-p{background:#fff;border:1px solid #e7e4de;border-radius:18px;padding:13px 13px 10px;margin:0 0 12px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-p>.t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 2px}.db-p>.t b{font-size:15px;color:#23262b}.db-p>.t small{font-size:12px;color:#6b6e74;flex:none}
.db-p>.g{font-size:12.5px;color:#6b6e74;margin:0 0 8px}
.db-h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;width:100%;padding:7px 0;border:0;background:none;text-align:left;font:inherit;color:#23262b;-webkit-tap-highlight-color:transparent}
.db-h>span{font-size:14px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-h>b{font-size:14px;font-weight:800}
.db-h>i{grid-column:1/-1;display:block;height:10px;border-radius:5px;background:#efede8;overflow:hidden}.db-h>i>u{display:block;height:100%;width:100%;border-radius:5px;transform-origin:left center}
.db-h>small{grid-column:1/-1;font-size:12px;color:#6b6e74}
.db-w{display:grid;grid-template-columns:92px minmax(0,1fr) 62px;gap:8px;align-items:center;padding:5px 0;font-size:13px;color:#23262b}
.db-w span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.db-w b{text-align:right;font-weight:800}.db-w .tr{position:relative;height:16px}
.db-w .tr u{position:absolute;top:0;bottom:0;border-radius:4px}.db-w.tong{border-top:1px solid #e7e4de;margin-top:4px;padding-top:9px}
.db-d{display:grid;grid-template-columns:86px 1fr 1fr 58px;gap:0 6px;align-items:center;padding:5px 0;font-size:13px;color:#23262b}
.db-d span{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-d .am,.db-d .duong{position:relative;height:14px}.db-d .am{border-right:1px solid #d9d5cc}
.db-d .am u{position:absolute;right:0;top:0;bottom:0;border-radius:4px 0 0 4px;background:#ef4444}.db-d .duong u{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0;background:#c8703a}.db-d b{text-align:right;font-weight:800}
.db-n{display:grid;gap:4px}.db-n.c7{grid-template-columns:repeat(7,1fr)}.db-n.c4{grid-template-columns:repeat(4,1fr)}
.db-n>em{font-style:normal;text-align:center;font-size:11px;font-weight:700;color:#6b6e74;padding:2px 0}
.db-n>button{aspect-ratio:1/1;min-width:0;border:0;border-radius:8px;font:inherit;font-size:12px;font-weight:700;color:#23262b;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0;-webkit-tap-highlight-color:transparent}
.db-n.c4>button{aspect-ratio:auto;padding:10px 2px}.db-n>button small{font-size:10px;font-weight:600;opacity:.85}.db-n>button.dam{color:#fff}.db-n>button.chon{box-shadow:0 0 0 2px #f59e0b inset}.db-n>i{display:block}
.db-chu{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0 0;font-size:12px;color:#6b6e74}.db-chu i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
</style>`;
const dbCss=()=>{if(!document.getElementById("dbCss"))document.head.insertAdjacentHTML("beforeend",DB_CSS);};
const DB_XANH=["#3a3f47","#c8703a","#e0a27a","#f0d3bf"];
const dbT=v=>khoUi.an?"•••":khoT(v);
/* % so kỳ trước; tot = tăng là tốt (thu, lời) hay xấu (chi) */
function dbSo(a,b,tot=1){if(!b&&!a)return "";if(!b)return `<span class="${a*tot>=0?"up":"dn"}">mới có</span>`;const p=Math.round((a-b)/Math.abs(b)*100);if(!p)return "bằng kỳ trước";return `<span class="${p*tot>0?"up":"dn"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</span> so kỳ trước`;}
/* 2/1/2027 anh Hiếu: đầu trang chỉ ba số trong một thẻ: Lợi nhuận (không trừ hàng tồn kho), Doanh thu tổng, Đang tồn kho. Giải thích nằm trong bảng mở ra khi bấm. Số khác ở mục gập (dbPhu) */
function dbKpi(t,tr,K,mg){dbCss();let R={von:0,nM:0,nL:0};try{R=ttKho();}catch(e){}
  const phu=[t.n&&t.n+" máy bán",t.nS&&t.nS+" phiếu sửa",t.XB.length&&t.XB.length+" linh kiện"].filter(Boolean).slice(0,2).join(", "),p=tr.loi?Math.round((t.loi-tr.loi)/Math.abs(tr.loi)*100):0;
  return `<div class="dt-the"><button type="button" class="l" data-bloi="1"><small>Lợi nhuận${p?`<i class="${p>0?"up":"dn"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</i>`:""}</small><b class="tien">${t.co?dbT(t.loi):"0đ"}</b><span>${t.lO?`Gồm <span class="tien">${dbT(t.lO)}</span> từ sổ cũ, chưa`:"Chưa"} trừ hàng tồn kho</span></button>
   <div><button type="button" data-bthu="1"><small>Doanh thu tổng</small><b class="tien">${dbT(t.thu)}</b><span>${phu||"chưa có"}</span></button><button type="button" data-bton="1"><small>Đang tồn kho</small><b class="tien">${dbT(R.von)}</b><span>${R.nM} máy${R.nL?", "+R.nL+" linh kiện":""}</span></button></div></div>`;}
/* hai số phụ trong mục gập */
function dbPhu(t,tr){return `<div class="db-kpi"><button type="button" class="db-k bam" data-bora="1"><small>Giá vốn, chi phí<i>›</i></small><b class="tien">${dbT(gv(t))}</b><span>${dbSo(gv(t),gv(tr),-1)}</span><em>vốn hàng đã bán, chi khác</em></button>
   <button type="button" class="db-k bam" data-bmat="1"><small>Tiền về tài khoản<i>›</i></small><b class="tien" style="color:${t.mat<0?"#dc2626":"#23262b"}">${t.mat?(t.mat>0?"+":"−")+dbT(Math.abs(t.mat)):"0đ"}</b><span>${t.mat<0&&t.nhap?"âm vì tiền đang nằm ở tồn kho":"tiền vào trừ tiền chi, trừ nợ"}</span></button></div>`;}
/* Giá vốn, chi phí (trước gọi Bỏ ra) = vốn của hàng đã bán trong kỳ + linh kiện đã dùng + chi khác. Máy nhập còn trong kho không trừ (anh Hiếu 1/1/2027: "Đang ở kho là đã bán đâu mà đã trừ rồi"), tiền đó nằm ở Vốn kho */
/* tồn kho bây giờ (không theo kỳ) và số máy còn trong kho chưa ghi giá nhập, vì máy đó chưa cộng được vào tồn kho */
function dbTonKho(){try{return {von:ttKho().von,thieu:khoHang().filter(p=>p.gn==null).length};}catch(e){return {von:0,thieu:0};}}
const gv=t=>(t.vMay||0)+(t.vLk||0)+(t.khac||0);
const dbConKy=t=>(t.N||[]).filter(p=>p.tt!=="ban"&&p.tt!=="ra"&&p.tt!=="tk"&&!khoNv(p));
/* bảng chi tiết khi bấm một ô: mỗi dòng bấm được mở đúng bản ghi (máy, phiếu, linh kiện, khoản thu chi) */
const dbDong=(a,b,c,mo,cls)=>`<div class="db-br${cls?" "+cls:""}"${mo?` data-${mo[0]}="${mo[1]}"`:""}><span><b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:""}</span>${c==="<cv>"?`<em class="cv">chưa ghi vốn</em>`:`<em class="tien">${c}</em>`}</div>`;
const dbPM=v=>v<0?"−"+dbT(-v):"+"+dbT(v);
const dbTenBh=r=>[r.may,r.sua].filter(Boolean).join(" · ")||"Phiếu sửa";
async function dbSheet(tieu,h){h=`<div class="db-bo">${h}</div><style>.mm-sh:has(.db-bo) .mm-luu .btn.sec{display:none}</style>`;
  const pr=mmSheet(tieu,h,"Đóng"),sh=[...document.querySelectorAll(".mm-sh")].pop();
  if(sh)sh.addEventListener("click",e=>{const x=e.target.closest("[data-bx],[data-bp],[data-bl],[data-bt]");if(!x)return;const d=x.dataset;sh.querySelector("[data-x]").click();
    if(d.bx){ui.sec="kho";khoUi.tab="may";khoUi.kt="may";khoUi.lkXem=0;khoUi.moXem=+d.bx;return render();}
    if(d.bl){ui.sec="kho";khoUi.tab="may";khoUi.kt="lk";khoUi.lkXem=+d.bl;return render();}
    if(d.bp){const r=(khoUi.bh||[]).find(y=>y.id===+d.bp);if(r&&typeof bhUi!=="undefined"){bhUi.sua=null;bhUi.cho=[];bhUi.xem=r;ui.sec="bh";return render();}}
    if(d.bt){const y=(khoUi.tc||[]).find(z=>z.id===+d.bt);if(y)return khoTcMo(y);}});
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
  let h=dbDau("Lợi nhuận "+K.ten.toLowerCase(),t.co?dbT(t.loi):"0đ","Mỗi món: tiền khách trả trừ vốn của đúng món đó. Chi khác trừ ở cuối. Máy còn trong kho không tính.");
  h+=dbNhom("Bán máy",dbPM(t.lB),may)+dbNhom("Sửa chữa",dbPM(t.lS),sua)+dbNhom("Linh kiện",dbPM(t.lL),lk)+dbNhom("Thu khác, sổ cũ",dbPM(t.lU+t.lO),khac)+dbNhom("Chi khác",t.khac?"−"+dbT(t.khac):"0đ",chi);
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
  let h=dbDau("Tiền về tài khoản "+K.ten.toLowerCase(),t.mat?dbPM(t.mat):"0đ","Tiền thật vào tài khoản trừ tiền thật chi ra. Nhập hàng là tiền ra nên số này có thể âm dù vẫn có lời, vì tiền đang nằm ở tồn kho.");
  h+=`<h4>Tiền vào<em class="tien">${dbPM(t.mat+t.chi)}</em></h4>${V.join("")||`<p class="note">Chưa có.</p>`}<h4>Tiền ra<em class="tien">${t.chi?"−"+dbT(t.chi):"0đ"}</em></h4>${R.join("")||`<p class="note">Chưa có.</p>`}`;
  return dbSheet("Tiền về tài khoản",h);}
async function dbBoraMo(K,mg){const t=khoTong(K.tu,K.den,{mg}),S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0),r=(a,b,c,id)=>dbDong(a,b,c,id?["bx",id]:null);
  const B=t.B,con=dbConKy(t),LK=[["Linh kiện mua cho phiếu sửa",t.lkS],["Linh kiện trong kho dùng sửa",t.cS],["Vốn linh kiện đã bán",t.cL]].filter(x=>x[1]>0);
  let h=`<div class="db-bo"><div class="db-btong"><span>Giá vốn, chi phí ${esc(K.ten.toLowerCase())}</span><b class="tien">${dbT(gv(t))}</b><small>Chỉ tính vốn của đúng món đã bán, linh kiện đã dùng và chi khác. Máy còn trong kho chưa trừ, tiền đó nằm ở Tồn kho.</small></div>`;
  if(B.length||t.H.length)h+=`<h4>Vốn máy đã bán · ${B.length+t.H.length} máy<em class="tien">${dbT(t.vMay+S(B.filter(p=>p.gn!=null),khoLk))}</em></h4>`+B.map(p=>r(khoTen(p),"Bán "+khoDM(p.bn.ngay)+" · giá "+khoT(p.bn.p),p.gn==null?"<cv>":dbT(khoVon(p)),p.id)).join("")+(t.H.length?r("Lần bán đã bị trả lại",t.H.length+" lần",dbT(S(t.H,x=>x.v))):"");
  if(LK.length)h+=`<h4>Linh kiện đã dùng<em class="tien">${dbT(S(LK,x=>x[1]))}</em></h4>`+LK.map(([n,v])=>r(n,"",dbT(v))).join("");
  if(t.X.length)h+=`<h4>Chi khác · ${t.X.length} khoản<em class="tien">${dbT(t.khac)}</em></h4>`+t.X.map(x=>dbDong(x.t||"Chi khác",[x.ngay&&khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "),dbT(x.p),["bt",x.id])).join("");
  if(!B.length&&!t.H.length&&!LK.length&&!t.X.length)h+=`<p class="note">Chưa bỏ ra khoản nào trong kỳ này.</p>`;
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
function dbThac(t,K){const khac=(t.X||[]).reduce((s,x)=>s+x.p,0);
  const B=[["Sửa chữa",t.lS],["Bán máy",t.lB],["Linh kiện",t.lL],["Thu khác",t.lU],["Sổ cũ",t.lO],["Chi khác",-khac]].filter(x=>x[1]);if(!B.length)return "";
  let c=0,lo=0,hi=0;const S=B.map(([n,v])=>{const a=c;c+=v;lo=Math.min(lo,a,c);hi=Math.max(hi,a,c);return {n,v,a,b:c};});const W=hi-lo||1,x=v=>((v-lo)/W*100).toFixed(2);
  return `<div class="db-p"><div class="t"><b>Lợi nhuận đến từ đâu</b><small>${esc(K.ten)}</small></div><div class="g">Xanh là cộng vào lợi nhuận, đỏ là trừ ra</div>
   ${S.map(s=>`<div class="db-w"><span>${esc(s.n)}</span><div class="tr"><u style="left:${x(Math.min(s.a,s.b))}%;width:${Math.max(.8,Math.abs(s.v)/W*100).toFixed(2)}%;background:${s.v<0?"#ef4444":"#c8703a"}"></u></div><b class="tien" style="color:${s.v<0?"#dc2626":"#23262b"}">${s.v<0?"−":"+"}${dbT(Math.abs(s.v))}</b></div>`).join("")}
   <div class="db-w tong"><span>Lợi nhuận</span><div class="tr"><u style="left:${x(Math.min(0,c))}%;width:${Math.max(.8,Math.abs(c)/W*100).toFixed(2)}%;background:#3a3f47"></u></div><b class="tien" style="color:${c<0?"#dc2626":"#23262b"}">${dbT(c)}</b></div></div>`;}
/* so với kỳ trước theo mảng: lời tăng (xanh, bên phải) hay giảm (đỏ, bên trái) */
function dbDoi(K,kt){const tu=khoKy(khoUi.ky,khoCong(K.tu,-1)).tu,den=khoCong(K.tu,-1);
  const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>{const a=khoTong(K.tu,K.den,{mg:k}),b=khoTong(tu,den,{mg:k});return {n,d:a.loi-b.loi,co:a.co||b.co};}).filter(x=>x.co);if(!M.length)return "";
  const mx=Math.max(1,...M.map(x=>Math.abs(x.d)));
  return `<div class="db-p"><div class="t"><b>Lợi nhuận thay đổi so với ${esc(kt)}</b></div><div class="g">Mảng nào kéo lợi nhuận lên, mảng nào kéo xuống</div>
   ${M.sort((a,b)=>b.d-a.d).map(x=>`<div class="db-d"><span>${esc(x.n)}</span><div class="am">${x.d<0?`<u style="width:${(Math.abs(x.d)/mx*100).toFixed(1)}%"></u>`:""}</div><div class="duong">${x.d>0?`<u style="width:${(x.d/mx*100).toFixed(1)}%"></u>`:""}</div><b class="tien" style="color:${x.d<0?"#dc2626":"#23262b"}">${x.d?(x.d>0?"+":"−")+dbT(Math.abs(x.d)):"0"}</b></div>`).join("")}</div>`;}
/* lịch nhiệt tiền vào: tháng = lịch từng ngày, tuần = 7 ngày, năm = 12 tháng */
function dbNhiet(C,K){const mx=Math.max(0,...C.map(c=>c.thu));if(!(mx>0))return "";const nam=khoUi.ky==="nam";
  const o=c=>{const r=c.thu/mx,a=c.thu>0?.12+.88*r:0;return `background:${c.thu>0?`rgba(200,112,58,${a.toFixed(2)})`:"#f3f1ec"}`;},dam=c=>c.thu>0&&c.thu/mx>.5;
  const nut=c=>`<button type="button" ${c.vao?`data-den="${c.tu}"`:`data-ngay="${c.tu}"`} class="${dam(c)?"dam":""}${khoUi.ngay===c.tu?" chon":""}" style="${o(c)}">${esc(c.ten)}${c.thu>0&&nam?`<small class="tien">${dbT(c.thu)}</small>`:""}</button>`;
  let ruot;if(nam)ruot=`<div class="db-n c4">${C.map(nut).join("")}</div>`;
  else{const lech=khoUi.ky==="thang"?(new Date(K.tu).getUTCDay()+6)%7:0;ruot=`<div class="db-n c7">${["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<em>${x}</em>`).join("")}${"<i></i>".repeat(lech)}${C.map(nut).join("")}</div>`;}
  return `<div class="db-p"><div class="t"><b>Ngày nào tiền vào nhiều</b><small>cao nhất ${dbT(mx)}</small></div><div class="g">Màu càng đậm tiền vào càng nhiều, bấm để xem chi tiết</div>${ruot}</div>`;}
