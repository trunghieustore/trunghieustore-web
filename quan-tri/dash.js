/* Doanh thu kiểu dashboard (1/1/2027, anh Hiếu gửi mẫu Power BI tông xanh navy trên nền trắng):
   thẻ số có so kỳ trước, mục nào mang tiền về nhiều nhất, sửa gì nhiều nhất, lời đến từ đâu (thác nước),
   so với kỳ trước theo mảng, lịch nhiệt tiền vào. Số lấy từ khoTong như trước, không có nguồn mới. */
const DB_CSS=`<style id="dbCss">
.db-kpi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}
.db-k{background:#fff;border:1px solid #e3e8f1;border-radius:16px;padding:12px 13px;min-width:0;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-k small{display:block;font-size:12px;font-weight:700;color:#5b6883;letter-spacing:.02em;text-transform:uppercase}
.db-k b{display:block;font-size:22px;font-weight:800;color:#0f2452;margin:3px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.db-k span{display:block;font-size:12px;color:#5b6883}.db-k .up{color:#16a34a;font-weight:700}.db-k .dn{color:#dc2626;font-weight:700}
.db-k.chinh{grid-column:1/-1;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;background:linear-gradient(135deg,#1e3a8a,#2563eb);border:0;color:#fff}
.db-k.chinh small,.db-k.chinh span{color:rgba(255,255,255,.82)}.db-k.chinh b{color:#fff;font-size:28px}.db-k.chinh .up{color:#bbf7d0}.db-k.chinh .dn{color:#fecaca}
.db-k.chinh .r{text-align:right;flex:none}
.db-p{background:#fff;border:1px solid #e3e8f1;border-radius:18px;padding:13px 13px 10px;margin:0 0 12px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-p>.t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 2px}.db-p>.t b{font-size:15px;color:#0f2452}.db-p>.t small{font-size:12px;color:#5b6883;flex:none}
.db-p>.g{font-size:12.5px;color:#5b6883;margin:0 0 8px}
.db-h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;width:100%;padding:7px 0;border:0;background:none;text-align:left;font:inherit;color:#0f2452;-webkit-tap-highlight-color:transparent}
.db-h>span{font-size:14px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-h>b{font-size:14px;font-weight:800}
.db-h>i{grid-column:1/-1;display:block;height:10px;border-radius:5px;background:#eef2f8;overflow:hidden}.db-h>i>u{display:block;height:100%;width:100%;border-radius:5px;transform-origin:left center}
.db-h>small{grid-column:1/-1;font-size:12px;color:#5b6883}
.db-w{display:grid;grid-template-columns:92px minmax(0,1fr) 62px;gap:8px;align-items:center;padding:5px 0;font-size:13px;color:#0f2452}
.db-w span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.db-w b{text-align:right;font-weight:800}.db-w .tr{position:relative;height:16px}
.db-w .tr u{position:absolute;top:0;bottom:0;border-radius:4px}.db-w.tong{border-top:1px solid #e3e8f1;margin-top:4px;padding-top:9px}
.db-d{display:grid;grid-template-columns:86px 1fr 1fr 58px;gap:0 6px;align-items:center;padding:5px 0;font-size:13px;color:#0f2452}
.db-d span{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-d .am,.db-d .duong{position:relative;height:14px}.db-d .am{border-right:1px solid #cfd8e6}
.db-d .am u{position:absolute;right:0;top:0;bottom:0;border-radius:4px 0 0 4px;background:#ef4444}.db-d .duong u{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0;background:#2563eb}.db-d b{text-align:right;font-weight:800}
.db-n{display:grid;gap:4px}.db-n.c7{grid-template-columns:repeat(7,1fr)}.db-n.c4{grid-template-columns:repeat(4,1fr)}
.db-n>em{font-style:normal;text-align:center;font-size:11px;font-weight:700;color:#5b6883;padding:2px 0}
.db-n>button{aspect-ratio:1/1;min-width:0;border:0;border-radius:8px;font:inherit;font-size:12px;font-weight:700;color:#0f2452;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0;-webkit-tap-highlight-color:transparent}
.db-n.c4>button{aspect-ratio:auto;padding:10px 2px}.db-n>button small{font-size:10px;font-weight:600;opacity:.85}.db-n>button.dam{color:#fff}.db-n>button.chon{box-shadow:0 0 0 2px #f59e0b inset}.db-n>i{display:block}
.db-chu{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0 0;font-size:12px;color:#5b6883}.db-chu i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
</style>`;
const dbCss=()=>{if(!document.getElementById("dbCss"))document.head.insertAdjacentHTML("beforeend",DB_CSS);};
const DB_XANH=["#1e3a8a","#2563eb","#60a5fa","#bfdbfe"];
const dbT=v=>khoUi.an?"•••":khoT(v);
/* % so kỳ trước; tot = tăng là tốt (thu, lời) hay xấu (chi) */
function dbSo(a,b,tot=1){if(!b&&!a)return "";if(!b)return `<span class="${a*tot>=0?"up":"dn"}">mới có</span>`;const p=Math.round((a-b)/Math.abs(b)*100);if(!p)return "bằng kỳ trước";return `<span class="${p*tot>0?"up":"dn"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</span> so kỳ trước`;}
function dbKpi(t,tr,K,mg){dbCss();const khac=a=>(a.X||[]).reduce((s,x)=>s+x.p,0);
  const phu=[t.nS&&t.nS+" phiếu sửa",t.n&&t.n+" máy bán",t.XB.length&&t.XB.length+" lần bán linh kiện"].filter(Boolean).join(" · ");
  return `<div class="db-kpi"><div class="db-k chinh"><div><small>Lời ${esc(K.ten.toLowerCase())}${mg?" · "+esc((KHO_MG.find(x=>x[0]===mg)||["",""])[1].toLowerCase()):""}</small><b class="tien">${t.co?dbT(t.loi):"0đ"}</b><span>${phu||"chưa có việc nào"}</span></div><div class="r"><span>${dbSo(t.loi,tr.loi)}</span></div></div>
   <div class="db-k"><small>Thu vào</small><b class="tien">${dbT(t.thu)}</b><span>${dbSo(t.thu,tr.thu)}</span></div>
   <div class="db-k"><small>Bỏ ra</small><b class="tien">${dbT(t.chi)}</b><span>${dbSo(t.chi,tr.chi,-1)}</span></div>
   <div class="db-k"><small>Tiền về tài khoản</small><b class="tien" style="color:${t.mat<0?"#dc2626":"#0f2452"}">${t.mat?(t.mat>0?"+":"−")+dbT(Math.abs(t.mat)):"0đ"}</b><span>${t.mat<0&&t.nhap?"âm vì đang nằm trong máy nhập":"thu trừ chi, trừ nợ"}</span></div>
   <div class="db-k"><small>Vốn nằm trong kho</small><b class="tien">${dbT((()=>{try{return ttKho().von;}catch(e){return 0;}})())}</b><span>máy và linh kiện, lúc này</span></div></div>`;}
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
  return `<div class="db-p"><div class="t"><b>Lời đến từ đâu</b><small>${esc(K.ten)}</small></div><div class="g">Xanh là cộng vào lời, đỏ là trừ ra</div>
   ${S.map(s=>`<div class="db-w"><span>${esc(s.n)}</span><div class="tr"><u style="left:${x(Math.min(s.a,s.b))}%;width:${Math.max(.8,Math.abs(s.v)/W*100).toFixed(2)}%;background:${s.v<0?"#ef4444":"#3b82f6"}"></u></div><b class="tien" style="color:${s.v<0?"#dc2626":"#0f2452"}">${s.v<0?"−":"+"}${dbT(Math.abs(s.v))}</b></div>`).join("")}
   <div class="db-w tong"><span>Tổng lời</span><div class="tr"><u style="left:${x(Math.min(0,c))}%;width:${Math.max(.8,Math.abs(c)/W*100).toFixed(2)}%;background:#1e3a8a"></u></div><b class="tien" style="color:${c<0?"#dc2626":"#0f2452"}">${dbT(c)}</b></div></div>`;}
/* so với kỳ trước theo mảng: lời tăng (xanh, bên phải) hay giảm (đỏ, bên trái) */
function dbDoi(K,kt){const tu=khoKy(khoUi.ky,khoCong(K.tu,-1)).tu,den=khoCong(K.tu,-1);
  const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>{const a=khoTong(K.tu,K.den,{mg:k}),b=khoTong(tu,den,{mg:k});return {n,d:a.loi-b.loi,co:a.co||b.co};}).filter(x=>x.co);if(!M.length)return "";
  const mx=Math.max(1,...M.map(x=>Math.abs(x.d)));
  return `<div class="db-p"><div class="t"><b>Lời thay đổi so với ${esc(kt)}</b></div><div class="g">Mảng nào kéo lời lên, mảng nào kéo xuống</div>
   ${M.sort((a,b)=>b.d-a.d).map(x=>`<div class="db-d"><span>${esc(x.n)}</span><div class="am">${x.d<0?`<u style="width:${(Math.abs(x.d)/mx*100).toFixed(1)}%"></u>`:""}</div><div class="duong">${x.d>0?`<u style="width:${(x.d/mx*100).toFixed(1)}%"></u>`:""}</div><b class="tien" style="color:${x.d<0?"#dc2626":"#0f2452"}">${x.d?(x.d>0?"+":"−")+dbT(Math.abs(x.d)):"0"}</b></div>`).join("")}</div>`;}
/* lịch nhiệt tiền vào: tháng = lịch từng ngày, tuần = 7 ngày, năm = 12 tháng */
function dbNhiet(C,K){const mx=Math.max(0,...C.map(c=>c.thu));if(!(mx>0))return "";const nam=khoUi.ky==="nam";
  const o=c=>{const r=c.thu/mx,a=c.thu>0?.12+.88*r:0;return `background:${c.thu>0?`rgba(37,99,235,${a.toFixed(2)})`:"#f1f4f9"}`;},dam=c=>c.thu>0&&c.thu/mx>.5;
  const nut=c=>`<button type="button" ${c.vao?`data-den="${c.tu}"`:`data-ngay="${c.tu}"`} class="${dam(c)?"dam":""}${khoUi.ngay===c.tu?" chon":""}" style="${o(c)}">${esc(c.ten)}${c.thu>0&&nam?`<small class="tien">${dbT(c.thu)}</small>`:""}</button>`;
  let ruot;if(nam)ruot=`<div class="db-n c4">${C.map(nut).join("")}</div>`;
  else{const lech=khoUi.ky==="thang"?(new Date(K.tu).getUTCDay()+6)%7:0;ruot=`<div class="db-n c7">${["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<em>${x}</em>`).join("")}${"<i></i>".repeat(lech)}${C.map(nut).join("")}</div>`;}
  return `<div class="db-p"><div class="t"><b>Ngày nào tiền vào nhiều</b><small>cao nhất ${dbT(mx)}</small></div><div class="g">Màu càng đậm tiền vào càng nhiều, bấm để xem chi tiết</div>${ruot}</div>`;}
