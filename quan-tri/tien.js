/* Giữ chặt tiền (31/12/2026): tiền nào cũng về tài khoản, nên chỉ cần
   1) theo dõi ai còn nợ (máy bán chịu ghi ở chính máy; phiếu sửa, bán linh kiện, khoản khác ghi ở bảng nợ),
   2) đối chiếu số dư tài khoản với số app tính ra, báo lệch.
   Tiền tính bằng nghìn đồng như cả trang Kho. */
const TIEN_CSS=`<style id="tienCss">
.tien-hai{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}.tien-hai button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:12px 13px;border-radius:18px;border:1px solid var(--line);background:var(--glass,rgba(255,255,255,.62));color:var(--tx);font:inherit;min-width:0;-webkit-tap-highlight-color:transparent}
.tien-hai small{color:var(--mu);font-size:12.5px;font-weight:600}.tien-hai b{font-size:17px;font-weight:800}.tien-hai span{font-size:12px;color:var(--mu);overflow-wrap:anywhere}.tien-hai .lech{color:var(--rdn)}.tien-hai .khop{color:#0b7d4f}
.tno{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;padding:11px 0;border:0;border-bottom:1px solid rgba(25,40,70,.08);background:none;color:var(--tx);text-align:left;font:inherit;-webkit-tap-highlight-color:transparent}.tno:last-child{border-bottom:0}
.tno b{display:block;font-size:14.5px}.tno small{display:block;color:var(--mu);font-size:12.5px;overflow-wrap:anywhere}.tno em{font-style:normal;font-weight:800;font-size:15px;color:var(--rdn)}
.mm-f .tno em{background:none;padding:0;border-radius:0;font-size:15px;color:var(--rdn)}
.mm-sh:has([data-tnm]) .mm-luu .sec,.mm-sh:has(.tdc) .mm-luu .sec{display:none}.mm-sh:has([data-tnm]) .mm-luu,.mm-sh:has(.tdc) .mm-luu{grid-template-columns:1fr}.mm-sh:has([data-tnm]) .mm-luu .btn,.mm-sh:has(.tdc) .mm-luu .btn{flex:1;width:100%}
.tdc{font-size:15px;line-height:1.5;margin:4px 0 0}.tdc b{font-size:20px;display:block}.tdc .lech{color:var(--rdn)}.tdc .khop{color:#0b7d4f}
.tdc-ls{margin:6px 0 0;font-size:13px;color:var(--mu)}.tdc-ls div{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid rgba(25,40,70,.06)}
</style>`;
const tienCss=()=>{if(!document.getElementById("tienCss"))document.head.insertAdjacentHTML("beforeend",TIEN_CSS);};
const noCon=x=>Math.max(0,(x.p||0)-(x.tra||[]).reduce((s,t)=>s+t.p,0));
const noBh=id=>(khoUi.no||[]).find(x=>x.k==="bh"&&x.ref===String(id));
/* tất cả khoản còn nợ, máy trước: {loai, ten, viec, con, ngay, may?, x?} */
function noDs(){const L=[];
  for(const p of (khoUi.ds||[]))if(!p.xoa&&p.tt==="ban"&&p.bn?.no>0)L.push({loai:"may",ten:p.bn.ten||bhSoDep(p.bn.sdt)||"Khách mua máy",viec:"Mua "+khoTen(p),con:p.bn.no,ngay:p.bn.ngay,may:p});
  for(const x of (khoUi.no||[])){const c=noCon(x);if(c>0)L.push({loai:x.k,ten:x.ten||bhSoDep(x.sdt)||(x.k==="lk"?"Thợ mua linh kiện":"Khách"),viec:x.ghi||(x.k==="bh"?"Phiếu sửa":x.k==="lk"?"Mua linh kiện":"Khoản khác"),con:c,ngay:x.ngay,x});}
  return L.sort((a,b)=>String(a.ngay).localeCompare(String(b.ngay)));}
const noTong=()=>noDs().reduce((s,x)=>s+x.con,0);
/* ghi nợ cho một phiếu sửa hoặc lần bán linh kiện; p = 0 thì bỏ */
async function noGhi(k,ref,o){const cu=(khoUi.no||[]).find(x=>x.k===k&&x.ref===ref);if(!cu&&!(o.p>0))return;if(cu&&cu.p===o.p&&!o.ten&&!o.ghi)return;
  const tra=cu?cu.tra:[];if(o.p<tra.reduce((s,t)=>s+t.p,0))throw new Error("Khách đã trả nhiều hơn số nợ mới");
  const j=await api({act:"kho-no-luu",x:{k,ref,p:o.p||0,ten:o.ten??cu?.ten??"",sdt:o.sdt??cu?.sdt??"",ghi:o.ghi??cu?.ghi??"",ngay:o.ngay||cu?.ngay||hnay(),tra}});
  khoUi.no=(khoUi.no||[]).filter(x=>!(x.k===k&&x.ref===ref));if(j.x)khoUi.no.unshift(j.x);}
async function noMo(){tienCss();const L=noDs(),T=v=>khoUi.an?"•••":khoT(v);
  const v=await mmSheet("Khách, thợ còn nợ",`<input type="hidden" data-k="go" value="">${L.length?`<p class="note" style="margin:0 0 4px">Tổng còn nợ <b class="tien">${T(noTong())}</b>. Bấm từng dòng khi người đó trả.</p>
   <div class="tnos">${L.map((r,i)=>`<button type="button" class="tno" data-tno="${i}"><span><b>${esc(r.ten)}</b><small>${esc([r.viec,r.ngay?"từ "+bhNgDep(r.ngay):""].filter(Boolean).join(" · "))}</small></span><em>${T(r.con)}</em></button>`).join("")}</div>`:`<p class="mm-rong">Không ai còn nợ.</p>`}
   <button type="button" class="btn sec sm" data-tnm="1" style="margin-top:8px">＋ Ghi một khoản nợ khác</button>`,"Đóng");
  if(!v||!v.go)return;if(v.go==="moi")return noMoi();const r=L[+v.go];if(!r)return;
  if(r.may){if(ui.sec!=="kho"){khoUi.moXem=r.may.id;khoUi.kt="may";ui.sec="kho";return render();}return khoXemMo(r.may.id);}
  return noTra(r.x);}
async function noTra(x){const c=noCon(x);
  const f=await mmSheet("Trả nợ",`<p class="note" style="margin:0">${esc([x.ten,x.ghi].filter(Boolean).join(" · "))} · còn nợ ${esc(khoT(c))}</p><div class="mm-2"><label><span>Trả bao nhiêu</span><input data-k="p" data-tien value="${esc(vndO(c))}" autocomplete="off"></label><label><span>Ngày trả</span><input data-k="ngay" type="date" value="${hnay()}" max="${hnay()}"></label></div>`,"Ghi đã trả");if(!f)return;
  const p=khoP(f.p);if(!(p>0)||p>c)return toast("Số tiền trả từ 1k tới "+khoT(c),1);
  try{const j=await api({act:"kho-no-luu",x:{...x,tra:[...x.tra,{ngay:f.ngay||hnay(),p}]}});khoUi.no=khoUi.no.map(y=>y.id===x.id?j.x:y);toast(p===c?"Đã trả hết":"Đã ghi trả "+khoT(p)+", còn "+khoT(c-p));tienVeLai();}catch(e){toast(e.message,1);}}
async function noMoi(){const f=await mmSheet("Ghi khoản nợ",`<div class="mm-2"><label><span>Ai nợ</span><input data-k="ten" placeholder="Ví dụ anh Tâm thợ" autocomplete="off"></label><label><span>Số tiền</span><input data-k="p" data-tien placeholder="Ví dụ 500k" autocomplete="off"></label></div>
   <div class="mm-2"><label><span>Nợ tiền gì</span><input data-k="ghi" placeholder="Ví dụ mua màn 13 Pro" autocomplete="off"></label><label><span>Ngày</span><input data-k="ngay" type="date" value="${hnay()}" max="${hnay()}"></label></div>
   <p class="note" style="margin:0">Chỉ ghi khoản chưa có ở đâu khác. Máy bán chịu ghi ở nút Bán của máy, phiếu sửa ghi ở ô Khách nợ lại của phiếu.</p>`,"Lưu");if(!f)return;
  const p=khoP(f.p);if(!(p>0)||!f.ten.trim())return toast("Ghi tên người nợ và số tiền",1);
  try{const j=await api({act:"kho-no-luu",x:{k:"khac",ref:"",ten:f.ten.trim(),ghi:f.ghi.trim(),p,ngay:f.ngay||hnay(),tra:[]}});khoUi.no=[j.x,...(khoUi.no||[])];toast("Đã ghi nợ");tienVeLai();}catch(e){toast(e.message,1);}}
document.addEventListener("click",e=>{const b=e.target.closest(".mm-sh [data-tno],.mm-sh [data-tnm]");if(!b)return;const h=b.closest(".mm-sh");h.querySelector("[data-k=go]").value=b.dataset.tnm?"moi":b.dataset.tno;h.querySelector("[data-ok]").click();},true);
/* ---------- đối chiếu tài khoản ---------- */
/* số app tính ra phải có trong tài khoản: mốc + tiền về tài khoản từ hôm sau ngày mốc tới hôm nay */
function dcPhai(){const g=khoUi.dc?.goc;if(!g)return null;const nay=hnay();if(g.ngay>=nay)return g.so;return g.so+khoTong(khoCong(g.ngay,1),nay).mat;}
const dcCuoi=()=>{const L=khoUi.dc?.ls||[];return L[L.length-1]||null;};
function dcChu(l){if(!l)return ["Chưa đối chiếu",""];const d=l.so-l.phai;return [Math.abs(d)<1?"Khớp":(d>0?"Dư ":"Thiếu ")+khoT(Math.abs(d)),Math.abs(d)<1?"khop":"lech"];}
async function dcMo(){tienCss();const g=khoUi.dc?.goc,nay=hnay();
  if(!g){const f=await mmSheet("Đối chiếu tài khoản",`<p class="note" style="margin:0">Lần đầu: anh mở app ngân hàng, ghi số dư hiện giờ để làm mốc. Ghi sau khi đã nhận và chi xong các khoản hôm nay. Từ mai, mỗi lần anh ghi số dư, app so với số phải có và báo lệch.</p><label><span>Số dư tài khoản lúc này</span><input data-k="so" data-tien placeholder="Ví dụ 25tr4" autocomplete="off"></label>`,"Lưu mốc");if(!f)return;
    const so=khoP(f.so);if(so==null||Number.isNaN(so))return toast("Ghi số dư, ví dụ 25tr4",1);
    try{khoUi.dc=(await api({act:"kho-dc",goc:{ngay:nay,so}})).dc;toast("Đã lưu mốc "+khoT(so));tienVeLai();}catch(e){toast(e.message,1);}return;}
  const phai=dcPhai(),L=(khoUi.dc.ls||[]).slice(-5).reverse();
  const f=await mmSheet("Đối chiếu tài khoản",`<p class="note" style="margin:0">Theo sổ, tài khoản phải có <b class="tien">${esc(khoT(phai))}</b> (mốc ${esc(khoT(g.so))} ngày ${esc(bhNgDep(g.ngay))}, cộng tiền về, trừ tiền ra từ đó tới nay).</p>
   <label><span>Số dư trong app ngân hàng</span><input data-k="so" data-tien placeholder="Ví dụ 25tr4" autocomplete="off"></label>
   <button type="button" class="mm-bat" data-bat="moc" aria-pressed="false"><i></i>Lấy số này làm mốc mới (khi đã kiểm và sửa xong chỗ lệch)</button>
   ${L.length?`<div class="tdc-ls">${L.map(l=>{const [c,k]=dcChu(l);return `<div><span>${esc(bhNgDep(l.ngay))} · có ${esc(khoT(l.so))}</span><b class="${k}">${esc(c)}</b></div>`;}).join("")}</div>`:""}`,"So ngay");if(!f)return;
  const so=khoP(f.so);if(so==null||Number.isNaN(so))return toast("Ghi số dư, ví dụ 25tr4",1);
  try{khoUi.dc=(await api({act:"kho-dc",lan:{ngay:nay,so,phai},...(f.moc?{goc:{ngay:nay,so}}:{})})).dc;}catch(e){return toast(e.message,1);}
  const d=so-phai;tienVeLai();
  if(Math.abs(d)<1)return toast("Khớp, tài khoản đúng bằng sổ");
  await mmSheet("Kết quả đối chiếu",`<div class="tdc"><b class="lech">${d>0?"Tài khoản dư":"Tài khoản thiếu"} ${esc(khoT(Math.abs(d)))}</b>${d>0?"Có khoản tiền về chưa ghi (phiếu sửa chưa ghi tiền, máy bán chưa vào sổ, khách trả nợ chưa ghi) hoặc có khoản chi ghi dư.":"Có khoản chi chưa ghi (nhập máy, linh kiện, chi khác) hoặc có khoản thu ghi dư, ghi bán mà khách chưa chuyển."}</div>
   <p class="note" style="margin:8px 0 0">Xem từng ngày ở Doanh thu để tìm khoản thiếu. Sửa xong thì đối chiếu lại.${f.moc?" Anh đã lấy số này làm mốc mới.":""}</p>`,"Đã hiểu");}
/* vẽ lại trang đang mở sau khi ghi nợ hoặc đối chiếu */
function tienVeLai(){try{ttKho();}catch(e){}if(ui.sec==="dt")return khoVeLai();if(ui.sec==="kho"){const m=$("#main"),y=m.scrollTop;khoUi.xem?khoXem():khoVe();m.scrollTop=y;return;}if(ui.sec==="nha")render();}
/* hai ô ở Doanh thu: đối chiếu tài khoản, ai còn nợ */
function tienHai(){tienCss();const l=dcCuoi(),[c,k]=dcChu(l),n=noTong(),dsN=noDs().length,T=v=>khoUi.an?"•••":khoT(v);
  return `<div class="tien-hai"><button type="button" data-tdc="1"><small>Đối chiếu tài khoản</small><b class="${k}">${khoUi.dc?.goc?esc(c):"Ghi số dư"}</b><span>${l?"lần cuối "+esc(bhNgDep(l.ngay)):khoUi.dc?.goc?"chưa so lần nào":"làm mốc một lần"}</span></button>
   <button type="button" data-tno2="1"><small>Khách, thợ còn nợ</small><b class="${n?"lech":""}">${n?T(n):"0đ"}</b><span>${dsN?dsN+" người":"không ai nợ"}</span></button></div>`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tdc],[data-tno2]");if(!b||b.closest(".mm-sh"))return;e.stopPropagation();b.dataset.tdc?dcMo():noMo();},true);
/* chọn linh kiện trong kho cho một phiếu sửa */
async function lkChoBh(r){const L=(khoUi.lk||[]).filter(x=>lkCon(x).sl>0).sort((a,b)=>a.t.localeCompare(b.t));if(!L.length)return toast("Kho linh kiện đang trống",1);
  const f=await mmSheet("Lấy linh kiện cho phiếu",`<p class="note" style="margin:0">${esc([r.may,r.sua].filter(Boolean).join(" · "))}</p><label><span>Món</span><select data-k="id">${L.map(x=>`<option value="${x.id}">${esc(x.t)} · còn ${lkCon(x).sl}</option>`).join("")}</select></label><label><span>Số lượng</span><input data-k="sl" inputmode="numeric" value="1" autocomplete="off"></label><p class="note" style="margin:0">Vốn món này trừ vào lời của phiếu, không ghi lại ở ô Linh kiện mua ngoài.</p>`,"Lấy ra");if(!f)return;
  const x=L.find(y=>y.id===+f.id),n=parseInt(f.sl,10);if(!x||!(n>0)||n>lkCon(x).sl)return toast("Số lượng chưa đúng",1);
  try{await lkLuu([{...x,x:[...x.x,{i:Date.now(),k:"sua",sl:n,p:0,ngay:r.ngay||hnay(),bh:r.id,ghi:""}]}]);toast("Đã lấy "+n+" "+x.t+" cho phiếu");}catch(e){toast(e.message,1);}}
