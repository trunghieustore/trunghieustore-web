/* Doanh thu kiểu dashboard (1/1/2027, anh Hiếu gửi mẫu Power BI tông xanh navy trên nền trắng):
   thẻ số có so kỳ trước, mục nào mang tiền về nhiều nhất, sửa gì nhiều nhất, lời đến từ đâu (thác nước),
   so với kỳ trước theo mảng, lịch nhiệt tiền vào. Số lấy từ khoTong như trước, không có nguồn mới. */
const DB_CSS=`<style id="dbCss">
.db-kpi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}
.db-k{background:#fff;border:1px solid #e3e8f1;border-radius:16px;padding:12px 13px;min-width:0;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.db-k small{display:block;font-size:12px;font-weight:700;color:#5b6883;letter-spacing:.02em;text-transform:uppercase}
.db-k b{display:block;font-size:22px;font-weight:800;color:#0f2452;margin:3px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.db-k span{display:block;font-size:12px;color:#5b6883}.db-k em{display:block;font-style:normal;font-size:12px;color:#5b6883;margin-top:3px;line-height:1.3}.db-k em.xanh{color:#1d4ed8;font-weight:600}.db-k em.do{color:#b45309;font-weight:600}.db-pt{grid-column:1/-1;font-size:12.5px;color:#5b6883;text-align:center;line-height:1.5;margin:-2px 0 0}.db-pt b{color:#0f2452;font-weight:700;white-space:nowrap}.db-pt.do{color:#b45309}button.db-k{font:inherit;text-align:left;color:inherit;cursor:pointer;width:100%}.db-k small i{font-style:normal;float:right;color:#2563eb;font-size:15px;line-height:12px}
.db-bo h4{display:flex;gap:8px;align-items:baseline;margin:16px 0 4px;font-size:14px;color:#0f1b36}.db-bo h4 em{margin-left:auto;font-style:normal}.db-br{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #eef1f6}.db-br span{flex:1;min-width:0}.db-br b{display:block;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.db-br small{display:block;font-size:12px;color:#5b6883}.db-bo em,.db-bo h4 em{background:none!important;padding:0!important;border-radius:0!important;box-shadow:none!important;color:#0f2452!important;font-size:14px!important;font-style:normal;font-weight:700;white-space:nowrap}.db-bo em.cv{color:#b45309!important;font-weight:600;font-size:12.5px!important}.db-br[data-bx]{cursor:pointer}.db-br[data-bx] em:after{content:" ›";color:#2563eb}
.db-btong{background:#eef4ff;border:1px solid #d6e3fb;border-radius:14px;padding:12px}.db-btong span{font-size:12px;font-weight:700;color:#1e3a8a;text-transform:uppercase}.db-btong b{display:block;font-size:24px;color:#0f2452;margin:2px 0 4px}.db-btong small{font-size:12.5px;color:#1e3a8a}.db-bkho{margin-top:18px;padding:2px 12px 10px;border-radius:14px;background:#f6f8fc;border:1px dashed #cdd7e8}.db-bkho h4{color:#1d4ed8}.db-bkho>small{display:block;font-size:12px;color:#5b6883;margin-top:8px}.db-k .up{color:#16a34a;font-weight:700}.db-k .dn{color:#dc2626;font-weight:700}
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
function dbKpi(t,tr,K,mg){dbCss();const nCon=dbConKy(t).length,vK=dbConKy(t).reduce((a,p)=>a+(khoVon(p)||0),0),eq=t.co&&Math.abs(t.thu-gv(t)+(t.lO||0)-t.loi)<1,TK=dbTonKho();const khac=a=>(a.X||[]).reduce((s,x)=>s+x.p,0);
  const phu=[t.nS&&t.nS+" phiếu sửa",t.n&&t.n+" máy bán",t.XB.length&&t.XB.length+" lần bán linh kiện"].filter(Boolean).join(" · ");
  return `<div class="db-kpi"><div class="db-k chinh"><div><small>Lợi nhuận ${esc(K.ten.toLowerCase())}${mg?" · "+esc((KHO_MG.find(x=>x[0]===mg)||["",""])[1].toLowerCase()):""}</small><b class="tien">${t.co?dbT(t.loi):"0đ"}</b><span>${phu||"chưa có việc nào"}</span></div><div class="r"><span>${dbSo(t.loi,tr.loi)}</span></div></div>
   ${eq?`<div class="db-pt">Doanh thu <b class="tien">${dbT(t.thu)}</b> − Giá vốn và chi phí <b class="tien">${dbT(gv(t))}</b>${t.lO?` + Lời sổ cũ <b class="tien">${dbT(t.lO)}</b>`:""} = Lợi nhuận <b class="tien">${dbT(t.loi)}</b></div>`:t.thieu&&t.ho?`<div class="db-pt do">${t.thieu} máy bán chưa ghi giá nhập, <b class="tien">${dbT(t.ho)}</b> doanh thu chưa tính vào lợi nhuận</div>`:""}
   <div class="db-k"><small>Doanh thu</small><b class="tien">${dbT(t.thu)}</b><span>${dbSo(t.thu,tr.thu)}</span><em>tiền khách trả</em></div>
   <button type="button" class="db-k bam" data-bora="1"><small>Giá vốn, chi phí<i>›</i></small><b class="tien">${dbT(gv(t))}</b><span>${dbSo(gv(t),gv(tr),-1)}</span><em>vốn hàng đã bán, chi khác</em></button>
   <div class="db-k"><small>Tồn kho</small><b class="tien">${dbT(TK.von)}</b><span>vốn máy, linh kiện chưa bán, tính tới bây giờ</span>${TK.thieu?`<em class="do">${TK.thieu} máy trong kho chưa ghi giá nhập, chưa cộng vào</em>`:""}${nCon?`<em class="xanh">${nCon} máy nhập ${esc(K.ten.toLowerCase())} còn trong kho, ${dbT(vK)}</em>`:""}</div>
   <div class="db-k"><small>Tiền về tài khoản</small><b class="tien" style="color:${t.mat<0?"#dc2626":"#0f2452"}">${t.mat?(t.mat>0?"+":"−")+dbT(Math.abs(t.mat)):"0đ"}</b><span>${t.mat<0&&t.nhap?"âm vì tiền đang nằm ở tồn kho":"tiền vào trừ tiền chi, trừ nợ"}</span></div></div>`;}
/* Giá vốn, chi phí (trước gọi Bỏ ra) = vốn của hàng đã bán trong kỳ + linh kiện đã dùng + chi khác. Máy nhập còn trong kho không trừ (anh Hiếu 1/1/2027: "Đang ở kho là đã bán đâu mà đã trừ rồi"), tiền đó nằm ở Vốn kho */
/* tồn kho bây giờ (không theo kỳ) và số máy còn trong kho chưa ghi giá nhập, vì máy đó chưa cộng được vào tồn kho */
function dbTonKho(){try{return {von:ttKho().von,thieu:khoHang().filter(p=>p.gn==null).length};}catch(e){return {von:0,thieu:0};}}
const gv=t=>(t.vMay||0)+(t.vLk||0)+(t.khac||0);
const dbConKy=t=>(t.N||[]).filter(p=>p.tt!=="ban"&&p.tt!=="ra"&&p.tt!=="tk");
async function dbBoraMo(K,mg){const t=khoTong(K.tu,K.den,{mg}),S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0),r=(a,b,c,id)=>`<div class="db-br"${id?` data-bx="${id}"`:""}><span><b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:""}</span>${c==="<cv>"?`<em class="cv">chưa ghi vốn</em>`:`<em class="tien">${c}</em>`}</div>`;
  const B=t.B,con=dbConKy(t),LK=[["Linh kiện mua cho phiếu sửa",t.lkS],["Linh kiện trong kho dùng sửa",t.cS],["Vốn linh kiện đã bán",t.cL]].filter(x=>x[1]>0);
  let h=`<div class="db-bo"><div class="db-btong"><span>Giá vốn, chi phí ${esc(K.ten.toLowerCase())}</span><b class="tien">${dbT(gv(t))}</b><small>Chỉ tính vốn của đúng món đã bán, linh kiện đã dùng và chi khác. Máy còn trong kho chưa trừ, tiền đó nằm ở Tồn kho.</small></div>`;
  if(B.length||t.H.length)h+=`<h4>Vốn máy đã bán · ${B.length+t.H.length} máy<em class="tien">${dbT(t.vMay+S(B.filter(p=>p.gn!=null),khoLk))}</em></h4>`+B.map(p=>r(khoTen(p),"Bán "+khoDM(p.bn.ngay)+" · giá "+khoT(p.bn.p),p.gn==null?"<cv>":dbT(khoVon(p)),p.id)).join("")+(t.H.length?r("Lần bán đã bị trả lại",t.H.length+" lần",dbT(S(t.H,x=>x.v))):"");
  if(LK.length)h+=`<h4>Linh kiện đã dùng<em class="tien">${dbT(S(LK,x=>x[1]))}</em></h4>`+LK.map(([n,v])=>r(n,"",dbT(v))).join("");
  if(t.X.length)h+=`<h4>Chi khác · ${t.X.length} khoản<em class="tien">${dbT(t.khac)}</em></h4>`+t.X.map(x=>r(x.t||"Chi khác",[x.ngay&&khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "),dbT(x.p))).join("");
  if(!B.length&&!t.H.length&&!LK.length&&!t.X.length)h+=`<p class="note">Chưa bỏ ra khoản nào trong kỳ này.</p>`;
  if(con.length||t.nhapLk)h+=`<div class="db-bkho"><h4>Không trừ, đang nằm ở Tồn kho</h4>${con.map(p=>r(khoTen(p),"Nhập "+khoDM(p.ngn)+(p.gb>0?" · giá bán "+khoT(p.gb):" · chưa có giá bán"),p.gn==null?"<cv>":dbT(khoVon(p)),p.id)).join("")}${t.nhapLk?r("Nhập lô linh kiện",t.LP.length+" món, phần chưa dùng vẫn ở kho linh kiện",dbT(t.nhapLk)):""}<small>Máy còn trong kho chỉ trừ vốn khi bán ra.</small></div>`;
  h+=`</div><style>.mm-sh:has(.db-bo) .mm-luu .btn.sec{display:none}</style>`;
  const p=mmSheet("Giá vốn, chi phí "+K.ten.toLowerCase(),h,"Đóng"),sh=[...document.querySelectorAll(".mm-sh")].pop();
  if(sh)sh.addEventListener("click",e=>{const x=e.target.closest("[data-bx]");if(!x)return;const id=+x.dataset.bx;sh.querySelector("[data-x]").click();ui.sec="kho";khoUi.tab="may";khoUi.moXem=id;render();});
  await p;}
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
   ${S.map(s=>`<div class="db-w"><span>${esc(s.n)}</span><div class="tr"><u style="left:${x(Math.min(s.a,s.b))}%;width:${Math.max(.8,Math.abs(s.v)/W*100).toFixed(2)}%;background:${s.v<0?"#ef4444":"#3b82f6"}"></u></div><b class="tien" style="color:${s.v<0?"#dc2626":"#0f2452"}">${s.v<0?"−":"+"}${dbT(Math.abs(s.v))}</b></div>`).join("")}
   <div class="db-w tong"><span>Lợi nhuận</span><div class="tr"><u style="left:${x(Math.min(0,c))}%;width:${Math.max(.8,Math.abs(c)/W*100).toFixed(2)}%;background:#1e3a8a"></u></div><b class="tien" style="color:${c<0?"#dc2626":"#0f2452"}">${dbT(c)}</b></div></div>`;}
/* so với kỳ trước theo mảng: lời tăng (xanh, bên phải) hay giảm (đỏ, bên trái) */
function dbDoi(K,kt){const tu=khoKy(khoUi.ky,khoCong(K.tu,-1)).tu,den=khoCong(K.tu,-1);
  const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>{const a=khoTong(K.tu,K.den,{mg:k}),b=khoTong(tu,den,{mg:k});return {n,d:a.loi-b.loi,co:a.co||b.co};}).filter(x=>x.co);if(!M.length)return "";
  const mx=Math.max(1,...M.map(x=>Math.abs(x.d)));
  return `<div class="db-p"><div class="t"><b>Lợi nhuận thay đổi so với ${esc(kt)}</b></div><div class="g">Mảng nào kéo lợi nhuận lên, mảng nào kéo xuống</div>
   ${M.sort((a,b)=>b.d-a.d).map(x=>`<div class="db-d"><span>${esc(x.n)}</span><div class="am">${x.d<0?`<u style="width:${(Math.abs(x.d)/mx*100).toFixed(1)}%"></u>`:""}</div><div class="duong">${x.d>0?`<u style="width:${(x.d/mx*100).toFixed(1)}%"></u>`:""}</div><b class="tien" style="color:${x.d<0?"#dc2626":"#0f2452"}">${x.d?(x.d>0?"+":"−")+dbT(Math.abs(x.d)):"0"}</b></div>`).join("")}</div>`;}
/* lịch nhiệt tiền vào: tháng = lịch từng ngày, tuần = 7 ngày, năm = 12 tháng */
function dbNhiet(C,K){const mx=Math.max(0,...C.map(c=>c.thu));if(!(mx>0))return "";const nam=khoUi.ky==="nam";
  const o=c=>{const r=c.thu/mx,a=c.thu>0?.12+.88*r:0;return `background:${c.thu>0?`rgba(37,99,235,${a.toFixed(2)})`:"#f1f4f9"}`;},dam=c=>c.thu>0&&c.thu/mx>.5;
  const nut=c=>`<button type="button" ${c.vao?`data-den="${c.tu}"`:`data-ngay="${c.tu}"`} class="${dam(c)?"dam":""}${khoUi.ngay===c.tu?" chon":""}" style="${o(c)}">${esc(c.ten)}${c.thu>0&&nam?`<small class="tien">${dbT(c.thu)}</small>`:""}</button>`;
  let ruot;if(nam)ruot=`<div class="db-n c4">${C.map(nut).join("")}</div>`;
  else{const lech=khoUi.ky==="thang"?(new Date(K.tu).getUTCDay()+6)%7:0;ruot=`<div class="db-n c7">${["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<em>${x}</em>`).join("")}${"<i></i>".repeat(lech)}${C.map(nut).join("")}</div>`;}
  return `<div class="db-p"><div class="t"><b>Ngày nào tiền vào nhiều</b><small>cao nhất ${dbT(mx)}</small></div><div class="g">Màu càng đậm tiền vào càng nhiều, bấm để xem chi tiết</div>${ruot}</div>`;}
