/* ---------- Kho linh kiện (chỉ chủ tiệm) ----------
   Mỗi món: t tên, sl số nhập, tv tổng vốn cả món (nghìn đồng), ngay ngày nhập, ng = lo (nhập lô) | ra (rã từ máy xác) | tay,
   ra = id máy đã rã, x = các lần xuất [{i, k: ban | sua, sl, p (tiền bán cả lần), ngay, bh (phiếu sửa), ghi}].
   Tiền: nhập lô tính là tiền ra ở ngày nhập (mảng Linh kiện). Rã máy không tính tiền ra lần nữa (đã tính lúc nhập máy).
   Bán: tiền vào và lời ở mảng Linh kiện. Dùng sửa: vốn món đó trừ vào lời mảng Sửa chữa, không tính tiền ra lần nữa. */
const LK_DONG=30;
const lkCon=x=>{const da=(x.x||[]).reduce((s,y)=>s+y.sl,0);return {sl:x.sl-da,v:x.tv==null?null:x.tv-(x.x||[]).reduce((s,y)=>s+lkVx(x,y),0)};};
const lkVx=(x,y)=>x.tv==null?0:Math.round(x.tv*y.sl/x.sl);
const lkNgay=x=>x.ngay?Math.max(0,Math.round((Date.parse(hnay())-Date.parse(x.ngay))/864e5)):0;
const lkMay=x=>x.ra?khoUi.ds.find(p=>p.id===x.ra):null;
const lkChu=t=>{t=String(t||"");return [[/face/i,"Face ID"],[/màn|lcd|oled/i,"Màn"],[/pin/i,"Pin"],[/cam/i,"Cam"],[/main|bo mạch/i,"Main"],[/lưng/i,"Lưng"],[/vỏ|sườn|khung/i,"Vỏ"],[/loa/i,"Loa"],[/sạc/i,"Sạc"],[/cáp|cap/i,"Cáp"]].find(r=>r[0].test(t))?.[1]||t.split(/\s+/)[0].slice(0,5);};
/* mọi lần xuất, phẳng ra một lần cho trang Doanh thu */
let lkXc=null;
const lkX=()=>lkXc||(lkXc=(khoUi.lk||[]).flatMap(it=>(it.x||[]).map(y=>({it,y,v:lkVx(it,y)}))));
const lkVBh=r=>lkX().filter(z=>z.y.k==="sua"&&z.y.bh===r.id).reduce((s,z)=>s+z.v,0);
const lkThay=L=>{for(const x of L){const i=khoUi.lk.findIndex(y=>y.id===x.id);if(i<0)khoUi.lk.unshift(x);else khoUi.lk[i]=x;}lkXc=null;};
async function lkLuu(r,ra){const j=await api({act:"kho-lk-luu",r,ra});lkThay(j.ds);if(j.p)khoThay(j.p);return j.ds;}
const lkTong=()=>{const L=(khoUi.lk||[]).map(x=>({x,c:lkCon(x)})).filter(z=>z.c.sl>0),D=L.filter(z=>lkNgay(z.x)>LK_DONG),S=a=>a.reduce((s,z)=>s+(z.c.v||0),0);
  return {L,n:L.length,cai:L.reduce((s,z)=>s+z.c.sl,0),v:S(L),D,vD:S(D)};};
/* công tắc Máy | Linh kiện: vẽ ở vị trí cũ rồi trượt sang, giọt nước chạy như các nút khác */
const khoSw=()=>{const i=khoUi.kt==="lk"?1:0,i0=khoUi.ktCu==null?i:(khoUi.ktCu==="lk"?1:0);khoUi.ktCu=null;
  return `<div class="mm-loc nam kho-sw" id="khoSw" style="--n:2;--i:${i0}" data-i="${i}"><button data-kt="may" aria-pressed="${!i}">Máy<small>${khoHang().length}</small></button><button data-kt="lk" aria-pressed="${!!i}">Linh kiện<small>${lkTong().cai}</small></button></div>`;};
const khoTruot=()=>{const e=$("#khoSw");if(e&&e.style.getPropertyValue("--i")!==e.dataset.i)requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.setProperty("--i",e.dataset.i)));};
const khoKt=k=>{if(k===khoUi.kt)return;khoUi.ktCu=khoUi.kt;khoUi.kt=k;localStorage.setItem("khoKt",k);khoUi.lkXem=0;khoVe();};

function khoVeLk(){const m=$("#main"),T=lkTong();khoUi.lkLoc=khoUi.lkLoc||"con";
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><div class="kho-dau"><h2>Kho</h2>${khoMatNut()}</div>${khoSw()}
  ${khoTom([["Đang có",T.cai+" cái",""],["Vốn",khoT(T.v),"tien"],["Quá 30 ngày",T.D.length+" món",T.D.length?"lo":""]])}
  <div class="kho-quet"><button class="q" id="lkLo">＋ Nhập lô linh kiện</button><button class="t" id="lkRa">Rã máy xác</button></div>
  <input class="kho-tim" id="lkTim" type="search" placeholder="Tìm tên món, đời máy" value="${esc(khoUi.lkQ||"")}" autocomplete="off">
  <div id="lkDs"></div></div>`;
  khoTruot();khoVeLkDs();
  $("#lkTim").oninput=e=>{khoUi.lkQ=e.target.value;khoVeLkDs();};
  m.oninput=m.onchange=null;
  m.onclick=async e=>{const b=e.target.closest("button"),h=e.target.closest(".kho-h[data-lk]");
    if(!b){if(h)khoLkXemMo(+h.dataset.lk);return;}const d=b.dataset;
    if(b.id==="khoMat")return khoMatBam();
    if(d.kt)return khoKt(d.kt);
    if(b.id==="lkLo")return khoLkLo();
    if(b.id==="lkRa")return khoRaChon();
    if(d.ll){khoUi.lkLoc=d.ll;return khoVeLkDs();}};}
function khoVeLkDs(){const el=$("#lkDs");if(!el)return;const q=(khoUi.lkQ||"").trim();
  const L=(khoUi.lk||[]).filter(x=>!q||gKhop([x.t,x.nguon,x.ghi,lkMay(x)?.n].join(" "),q)).map(x=>({x,c:lkCon(x)}));
  const NH=[["con","Còn hàng",z=>z.c.sl>0],["het","Đã hết",z=>z.c.sl<=0]],i=NH.findIndex(n=>n[0]===khoUi.lkLoc),A=L.filter(NH[i][2]).sort((a,b)=>i?(b.x.ts-a.x.ts):(b.x.ngay||"").localeCompare(a.x.ngay||"")||b.x.id-a.x.id);
  el.innerHTML=`<div class="mm-loc nam" style="--n:2;--i:${i}">${NH.map(([k,n,f])=>`<button data-ll="${k}" aria-pressed="${k===khoUi.lkLoc}">${n}<small>${L.filter(f).length}</small></button>`).join("")}</div>
  ${!i&&!q&&A.length?khoLkNhom(A):A.length?A.slice(0,300).map(({x,c})=>khoLkThe(x,c)).join(""):`<p class="mm-rong">${q?"Không có món nào khớp.":i?"Chưa có món nào bán hết.":"Chưa có linh kiện nào. Bấm Nhập lô linh kiện, hoặc Rã máy xác."}</p>`}`;}
function khoLkThe(x,c){const ng=lkNgay(x),p=lkMay(x),g=x.tv==null?null:x.tv/x.sl;
  const phu=[x.ng==="ra"?"Rã "+khoDM(x.ngay):"Nhập "+khoDM(x.ngay),g==null?"chưa ghi vốn":khoT(Math.round(g))+"/cái"].filter(Boolean).join(" · ");
  const s=p&&khoTh(p),anh=s?mmImg(s):`<span class="lk-chu">${esc(lkChu(x.t))}</span>`;
  return `<div class="kho-h" data-lk="${x.id}">${anh}<div><b>${esc(x.t)}</b><small>${esc(phu)}</small>${c.sl>0?khoNgChip(ng):""}</div><div class="g"><b>${c.sl>0?"còn "+c.sl:"hết"}<small class="lk-tr">/${x.sl}</small></b>${c.sl>0&&c.v!=null?`<small class="tien">vốn ${khoT(c.v)}</small>`:""}</div></div>`;}

/* ---------- Một món ---------- */
function khoLkXemMo(id){khoUi.lkXem=id;khoLkXem();khoCuon();}
function khoLkXem(){const x=(khoUi.lk||[]).find(y=>y.id===khoUi.lkXem);if(!x){khoUi.lkXem=0;return khoVe();}
  const m=$("#main"),c=lkCon(x),p=lkMay(x),g=x.tv==null?null:Math.round(x.tv/x.sl),ban=x.x.filter(y=>y.k==="ban"),lai=ban.reduce((s,y)=>s+y.p-lkVx(x,y),0);
  const bhT=id=>{const r=(khoUi.bh||[]).find(z=>z.id===id);return r?[r.may,r.sua].filter(Boolean).join(" · "):"";};
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><div class="kho-dau"><button class="mm-lui" data-lui="1" style="flex:1;text-align:left">‹ ${khoUi.tab==="dt"?"Doanh thu":"Kho linh kiện"}</button><button class="kho-mat" data-v="sua">${SV.but}Sửa</button></div>
  <div class="kho-dau2">${p&&khoTh(p)?mmImg(khoTh(p)):`<span class="lk-chu to">${esc(lkChu(x.t))}</span>`}<div><h2>${esc(x.t)}</h2><small>${esc([x.ng==="ra"?"Rã máy ngày "+bhNgDep(x.ngay):"Nhập ngày "+bhNgDep(x.ngay),x.nguon,c.sl>0&&lkNgay(x)?"nằm kho "+lkNgay(x)+" ngày":""].filter(Boolean).join(" · "))}</small></div></div>
  <div class="kho-tien" style="margin:0 0 11px"><div><small>Còn</small><b>${c.sl}/${x.sl} cái</b></div><div><small>Vốn mỗi cái</small><b class="${g==null?"thieu":"tien"}">${g==null?"Chưa ghi":khoT(g)}</b></div><div><small>${ban.length?"Đã bán lời":"Vốn còn"}</small><b class="tien ${ban.length?khoMau(lai):""}">${ban.length?khoT(lai):c.v==null?"–":khoT(c.v)}</b></div></div>
  ${c.sl>0?`<div class="mm-nut" style="margin:0 0 12px"><button data-v="ban" class="chinh">Bán</button><button data-v="dung">Dùng sửa</button></div>`:""}
  <div class="kinh kho-v kho-ds2" style="border-radius:18px">${p?`<button type="button" class="d" data-may="${p.id}"><span>Rã từ máy</span><b>${esc(khoTen(p))}</b><em>›</em></button>`:""}
   ${x.tv!=null?`<div class="d2"><span>Tổng vốn cả món</span><b class="tien">${khoT(x.tv)}</b></div>`:""}${x.ghi?`<div class="d2"><span>Ghi chú</span><b>${esc(x.ghi)}</b></div>`:""}
   ${x.x.slice().reverse().map(y=>{const v=lkVx(x,y);return `<button type="button" class="d" data-bo="${y.i}"><span>${y.k==="ban"?"Bán "+y.sl+" cái":"Dùng sửa "+y.sl+" cái"}<small>${esc([khoDM(y.ngay),y.k==="sua"?bhT(y.bh):"",y.ghi].filter(Boolean).join(" · "))}</small></span><b class="tien">${y.k==="ban"?"+"+khoT(y.p)+`<small class="${khoMau(y.p-v)}">${y.p<v?"lỗ ":"lời "}${khoT(Math.abs(y.p-v))}</small>`:"vốn "+khoT(v)}</b><em>›</em></button>`;}).join("")}</div>
  ${x.x.length?`<p class="note" style="margin:-4px 4px 12px">Ghi nhầm lần nào thì chạm vào để bỏ, số lượng cộng lại vào kho.</p>`:""}
  <div class="mm-nut"><button data-v="xoa" class="do">Xoá món này</button></div></div>`;
  m.oninput=m.onchange=null;
  m.onclick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.lui){khoUi.lkXem=0;khoUi.tab==="dt"?khoDt():khoVe();return khoCuon();}
    if(d.may)return khoXemMo(+d.may);
    b.disabled=true;try{await khoLkViec(x,d.v||"",+d.bo||0);}catch(er){toast(er.message,1);}b.disabled=false;};}
async function khoLkViec(x,v,bo){const c=lkCon(x),ve=()=>{if(khoUi.lkXem===x.id)khoLkXem();};
  if(bo){const y=x.x.find(z=>z.i===bo);if(!y||!await hoi(`Bỏ lần ${y.k==="ban"?"bán":"dùng sửa"} ${y.sl} cái ngày ${khoDM(y.ngay)}? Số lượng cộng lại vào kho.`,{nut:"Bỏ"}))return;
    await lkLuu([{...x,x:x.x.filter(z=>z!==y)}]);try{await noGhi("lk",x.id+":"+y.i,{p:0});}catch(e){}toast("Đã bỏ");return ve();}
  if(v==="xoa"){if(!await hoi(x.x.length?"Xoá món này? Các lần bán, dùng sửa của món cũng mất khỏi Doanh thu.":"Xoá món này khỏi kho?"))return;
    await api({act:"kho-lk-xoa",id:x.id});khoUi.lk=khoUi.lk.filter(y=>y.id!==x.id);lkXc=null;khoUi.lkXem=0;toast("Đã xoá");return khoUi.tab==="dt"?khoDt():khoVe();}
  const sl=(a,mx)=>`<label><span>Số lượng (còn ${mx})</span><input data-k="sl" inputmode="numeric" value="${a}" autocomplete="off"></label>`,soL=s=>{const n=parseInt(String(s).replace(/\D/g,""),10);return n>0?n:0;};
  if(v==="ban"){const g=x.tv==null?null:Math.round(x.tv/x.sl);
    const f=await mmSheet("Bán "+x.t,`<div class="mm-2">${sl(1,c.sl)}<label><span>Giá bán mỗi cái</span><input data-k="p" data-tien inputmode="numeric" placeholder="${g==null?"Ví dụ 350.000":"Vốn "+esc(khoT(g))}" autocomplete="off"></label></div>
      <div class="mm-2"><label><span>Ngày bán</span><input data-k="ngay" type="date" value="${hnay()}" max="${hnay()}"></label><label><span>Bán cho ai</span><input data-k="ghi" placeholder="Ví dụ anh Tâm thợ" autocomplete="off"></label></div>
      <label><span>Còn nợ (chưa chuyển)</span><input data-k="no" data-tien inputmode="numeric" placeholder="Trả đủ thì để trống" autocomplete="off"></label>`,"Lưu bán");if(!f)return;
    const n=soL(f.sl),p=khoP(f.p);if(!n||n>c.sl)return toast(`Số lượng từ 1 tới ${c.sl}`,1);if(!(p>=0)||p===null)return toast("Ghi giá bán, kiểu 350k",1);if(!f.ngay)return toast("Chọn ngày bán",1);
    const no=khoP(f.no)||0;if(Number.isNaN(no)||no>p*n)return toast("Tiền nợ chưa đúng",1);if(no&&!f.ghi.trim())return toast("Ghi tên người nợ ở ô Bán cho ai",1);
    const y={i:Date.now(),k:"ban",sl:n,p:p*n,ngay:f.ngay,ghi:f.ghi.trim()},q=(await lkLuu([{...x,x:[...x.x,y]}]))[0],l=y.p-lkVx(q,y);
    if(no)try{await noGhi("lk",x.id+":"+y.i,{p:no,ten:f.ghi.trim(),ghi:"Mua "+n+" "+x.t,ngay:f.ngay});}catch(e){toast("Đã bán, nhưng chưa ghi được nợ: "+e.message,1);}
    toast(x.tv==null?"Đã bán":l<0?"Đã bán, lỗ "+khoT(-l):"Đã bán, lời "+khoT(l));return ve();}
  if(v==="dung"){const tu=khoCong(hnay(),-45),P=(khoUi.bh||[]).filter(r=>r.loai!=="ban"&&r.loai!=="pk"&&r.ngay&&r.ngay>=tu).sort((a,b)=>b.ngay.localeCompare(a.ngay)||b.id-a.id).slice(0,40);
    const f=await mmSheet("Dùng sửa: "+x.t,`<div class="mm-2">${sl(1,c.sl)}<label><span>Ngày</span><input data-k="ngay" type="date" value="${hnay()}" max="${hnay()}"></label></div>
      <label><span>Sửa cho phiếu nào</span><select data-k="bh"><option value="">Không gắn phiếu</option>${P.map(r=>`<option value="${r.id}">${esc([khoDM(r.ngay),r.may,r.sua].filter(Boolean).join(" · ").slice(0,70))}</option>`).join("")}</select></label>
      <p class="note" style="margin:0">Vốn món này trừ vào lời sửa chữa, không tính là tiền ra lần nữa. Ở phiếu sửa đừng ghi lại tiền linh kiện này.</p>`,"Lưu");if(!f)return;
    const n=soL(f.sl),r=P.find(z=>z.id===+f.bh);if(!n||n>c.sl)return toast(`Số lượng từ 1 tới ${c.sl}`,1);
    const y={i:Date.now(),k:"sua",sl:n,p:0,ngay:r?r.ngay:f.ngay||hnay(),bh:r?r.id:null,ghi:""};await lkLuu([{...x,x:[...x.x,y]}]);toast("Đã trừ "+n+" cái khỏi kho");return ve();}
  if(v==="sua"){const da=x.sl-c.sl;
    const f=await mmSheet("Sửa món",`<label><span>Tên món</span><input data-k="t" value="${esc(x.t)}" autocomplete="off"></label>
      <div class="mm-2"><label><span>Số lượng nhập</span><input data-k="sl" inputmode="numeric" value="${x.sl}" autocomplete="off"></label><label><span>Tổng vốn cả món</span><input data-k="tv" data-tien inputmode="numeric" value="${esc(bhTienChu(x.tv))}" placeholder="Ví dụ 2.000.000" autocomplete="off"></label></div>
      <div class="mm-2"><label><span>Ngày nhập</span><input data-k="ngay" type="date" value="${esc(x.ngay)}" max="${hnay()}"></label><label><span>Mua của ai</span><input data-k="nguon" value="${esc(x.nguon||"")}" autocomplete="off"></label></div>
      <label><span>Ghi chú</span><input data-k="ghi" value="${esc(x.ghi||"")}" placeholder="Không bắt buộc" autocomplete="off"></label>`,"Lưu");if(!f)return;
    const n=soL(f.sl),tv=khoP(f.tv);if(!f.t.trim())return toast("Ghi tên món",1);if(!n||n<da)return toast(da?`Đã xuất ${da} cái, số lượng phải từ ${da} trở lên`:"Số lượng phải từ 1",1);if(khoLoiTien([tv]))return;if(!f.ngay)return toast("Chọn ngày nhập",1);
    await lkLuu([{...x,t:f.t.trim(),sl:n,tv,ngay:f.ngay,nguon:f.nguon.trim(),ghi:f.ghi.trim()}]);toast("Đã lưu");return ve();}}

/* ---------- Nhập lô: nhiều dòng, một tổng tiền, chia vốn ---------- */
const LK_GOI=["Màn hình","Pin","Camera sau","Camera trước","Main","Face ID","Vỏ, sườn","Kính lưng","Loa","Chân sạc","Cáp nguồn"];
/* chia tổng tiền: dòng có giá/cái giữ nguyên, phần còn lại chia đều theo số cái của các dòng chưa có giá, cộng lại đúng bằng tổng */
function lkChia(D,tong){const co=D.filter(d=>d.g!=null),ko=D.filter(d=>d.g==null),daCo=co.reduce((s,d)=>s+d.g*d.sl,0);
  if(tong==null){if(ko.length)return {err:"Ghi tổng tiền cả lô, hoặc ghi giá từng dòng"};return {D:D.map(d=>({...d,tv:d.g*d.sl})),tong:daCo};}
  if(daCo>tong)return {err:"Giá từng dòng cộng lại nhiều hơn tổng tiền lô"};
  if(!ko.length){if(daCo!==tong)return {err:`Giá từng dòng cộng lại ${khoT(daCo)}, khác tổng tiền lô ${khoT(tong)}`};return {D:D.map(d=>({...d,tv:d.g*d.sl})),tong};}
  const con=tong-daCo,cai=ko.reduce((s,d)=>s+d.sl,0);let du=con;const R=D.map(d=>{if(d.g!=null)return {...d,tv:d.g*d.sl};const v=Math.floor(con*d.sl/cai);du-=v;return {...d,tv:v};});
  for(const d of R)if(du>0&&d.g==null){d.tv++;du--;}return {D:R,tong};}
function khoLkLo(){const m=$("#main"),ten=[...new Set([...(khoUi.lk||[]).map(x=>x.t),...LK_GOI])].slice(0,200);khoUi.loN=khoUi.loN||5;
  const dong=i=>`<div class="lk-lo" data-d="${i}"><input data-m="t" list="lkGoi" placeholder="${i?"Món "+(i+1):"Ví dụ Cam sau 13 Pro Max"}" autocomplete="off"><input data-m="sl" inputmode="numeric" placeholder="SL" autocomplete="off"><input data-m="g" data-tien inputmode="numeric" placeholder="Giá/cái" autocomplete="off"></div>`;
  m.innerHTML=`<div class="pg kho"><div class="kho-dau"><button class="mm-lui" data-lui="1" style="flex:1;text-align:left">‹ Kho linh kiện</button></div><h2 style="margin:0 0 10px">Nhập lô linh kiện</h2>
  <div class="kinh kho-o mm-f"><div class="mm-2"><label><span>Ngày nhập</span><input id="loNg" type="date" value="${hnay()}" max="${hnay()}"></label><label><span>Tổng tiền cả lô</span><input id="loTong" data-tien inputmode="numeric" placeholder="Ví dụ 2.000.000" autocomplete="off"></label></div>
   <label><span>Mua của ai</span><input id="loNguon" placeholder="Không bắt buộc" autocomplete="off"></label></div>
  <div class="kinh kho-o"><div class="lk-lo lk-lo-dau"><span>Món</span><span>SL</span><span>Giá/cái</span></div><div id="loDs">${Array.from({length:khoUi.loN},(_,i)=>dong(i)).join("")}</div>
   <button type="button" class="btn sec sm" id="loThem" style="width:100%;margin-top:4px">＋ Thêm dòng</button>
   <p class="note" style="margin:10px 0 0">Dòng nào để trống giá/cái thì web chia đều phần tiền còn lại của lô theo số cái.</p></div>
  <div class="kho-bao" id="loXem" style="margin:0 0 12px">Ghi món và số lượng, web tính vốn mỗi cái ở đây.</div>
  <datalist id="lkGoi">${ten.map(t=>`<option value="${esc(t)}">`).join("")}</datalist>
  <button class="btn" id="loOk" style="width:100%;padding:14px;font-size:16px">Nhập vào kho</button></div>`;
  const doc=()=>{const D=[...m.querySelectorAll("#loDs .lk-lo")].map(r=>{const v=k=>r.querySelector(`[data-m=${k}]`).value.trim();return {t:v("t"),sl:parseInt(v("sl").replace(/\D/g,""),10)||0,g:khoP(v("g"))};}).filter(d=>d.t||d.sl);
    const tong=khoP($("#loTong").value);if(!D.length)return {err:"Ghi ít nhất một món"};
    if(D.some(d=>!d.t))return {err:"Có dòng chưa ghi tên món"};if(D.some(d=>!d.sl))return {err:"Có dòng chưa ghi số lượng"};if(Number.isNaN(tong)||D.some(d=>Number.isNaN(d.g)))return {err:"Có ô tiền chưa đúng, ghi kiểu 350.000, 1.200.000"};
    return lkChia(D,tong);};
  const xem=()=>{const k=doc(),e=$("#loXem");if(!e)return;e.innerHTML=k.err?esc(k.err):k.D.map(d=>`${esc(d.t)}: ${d.sl} cái × <b class="tien">${khoT(Math.round(d.tv/d.sl))}</b>`).join("<br>")+`<br>Cộng <b class="tien">${khoT(k.tong)}</b>`;};
  m.oninput=xem;m.onchange=null;
  m.onclick=async e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.lui){khoUi.loN=0;khoVe();return khoCuon();}
    if(b.id==="loThem"){khoUi.loN++;$("#loDs").insertAdjacentHTML("beforeend",dong(khoUi.loN-1));return;}
    if(b.id!=="loOk")return;const k=doc(),ng=$("#loNg").value;if(k.err)return toast(k.err,1);if(!ng)return toast("Chọn ngày nhập",1);
    b.disabled=true;try{const lo=String(Date.now()).slice(-8);await lkLuu(k.D.map(d=>({t:d.t,sl:d.sl,tv:d.tv,ngay:ng,ng:"lo",lo,nguon:$("#loNguon").value.trim(),x:[]})));
      khoUi.loN=0;khoUi.kt="lk";khoUi.lkLoc="con";toast("Đã nhập "+k.D.length+" món, "+khoT(k.tong));khoVe();khoCuon();}catch(er){toast(er.message,1);b.disabled=false;}};}

/* ---------- Rã máy xác ra linh kiện ---------- */
async function khoRaChon(){const L=khoHang().filter(p=>p.tt!=="ra").sort((a,b)=>(b.l==="xac")-(a.l==="xac")||b.id-a.id);
  if(!L.length)return toast("Chưa có máy nào trong kho. Nhập máy xác ở mục Máy trước",1);
  const f=await mmSheet("Rã máy nào",`<label><span>Máy trong kho</span><select data-k="id">${L.map(p=>`<option value="${p.id}">${esc([khoTen(p),p.l==="xac"?"xác":"",p.im?"…"+p.im.slice(-4):""].filter(Boolean).join(" · "))}</option>`).join("")}</select></label><p class="note" style="margin:0">Máy xác nhập ở mục Máy, chọn loại Xác máy, rồi rã ở đây.</p>`,"Tiếp");
  if(!f)return;const p=khoUi.ds.find(x=>x.id===+f.id);if(p)return khoRaMay(p);}
async function khoRaMay(p){if(p.gn==null)return toast("Ghi giá nhập máy này trước, để web chia vốn cho từng món",1);const v=khoVon(p);
  const f=await mmSheet("Rã "+khoTen(p),`<p class="note" style="margin:0">Chọn các món tháo ra để bán hoặc dùng sửa. Vốn máy ${esc(khoT(v))} chia đều cho các món, sửa vốn từng món sau được.</p>
    <div class="bh-chip">${LK_GOI.map((t,i)=>`<button type="button" data-bat="g${i}" aria-pressed="false">${esc(t)}</button>`).join("")}</div>
    <label><span>Món khác (cách nhau dấu phẩy)</span><input data-k="khac" placeholder="Ví dụ Rung, Mic" autocomplete="off"></label>`,"Rã máy");if(!f)return;
  const ten=[...LK_GOI.filter((t,i)=>f["g"+i]),...f.khac.split(",").map(s=>s.trim()).filter(Boolean)].slice(0,20);if(!ten.length)return toast("Chọn ít nhất một món",1);
  const ch=lkChia(ten.map(t=>({t,sl:1,g:null})),v),dt=String(p.n||"").replace(/\s+\d+\s?(GB|TB)$/i,"").trim();
  try{await lkLuu(ch.D.map(d=>({t:(d.t+" "+dt).trim(),sl:1,tv:d.tv,ngay:hnay(),ng:"ra",x:[]})),{id:p.id,ts:p.ts});
    khoUi.xem=0;khoUi.kt="lk";khoUi.lkLoc="con";toast("Đã rã ra "+ten.length+" món");khoVe();khoCuon();}catch(er){toast(er.message,1);}}
async function khoRaHuy(p){if(!await hoi("Ráp lại máy này? Các món rã ra chưa bán thì bỏ khỏi kho linh kiện, máy về lại kho máy.",{nut:"Ráp lại"}))return;
  const j=await api({act:"kho-lk-ra-huy",id:p.id});khoThay(j.p);khoUi.lk=khoUi.lk.filter(x=>!j.bo.includes(x.id));lkXc=null;toast("Máy đã về kho");khoXem();}

/* ---------- Kho nhìn nhanh: vốn đang nằm kho, chia theo số ngày đã nằm ---------- */
/* dòng tình trạng cho menu Thêm và khung tiền ở Hôm nay */
function ttKho(){const n=hnay(),M=khoHang(),vM=M.reduce((s,p)=>s+(khoVon(p)||0),0),L=lkTong(),t=khoTong(n,n),th=khoTong(n.slice(0,8)+"01",n);
  TT.kho=`${M.length} máy, ${L.cai} linh kiện · vốn ${khoT(vM+L.v)}`;TT.dt=`Hôm nay lời ${t.co?khoDau(t.loi):"0đ"} · tháng này ${th.co?khoDau(th.loi):"0đ"}`;
  return {t,von:vM+L.v,nM:M.length,nL:L.cai};}
const khoTom=C=>`<div class="kinh kho-tom">${C.map(([a,b,c])=>`<div><small>${a}</small><b class="${c||""}">${b}</b></div>`).join("")}</div>`;
const KHO_TUOI=[["Dưới 15 ngày","#0f9d63"],["15 đến 30 ngày","#f59a23"],["Quá 30 ngày","#d92d3a"]];
const khoTuoiK=n=>n>30?2:n>=15?1:0;
const khoNgChip=n=>`<span class="mm-tag kho-ng t${khoTuoiK(n)}">${n?n+" ngày":"hôm nay"}</span>`;
function khoKhoHero(ten,von,ngs,ba,ghi){const C=KHO_TUOI.map((t,i)=>ngs.filter(n=>khoTuoiK(n)===i).length);
  return `<div class="kinh kho-hero kho-kh"><small>${ten}</small><b class="tien">${khoT(von)}</b>
   ${ngs.length?`<div class="kho-th kho-th2" style="margin:10px 0 6px">${C.map((n,i)=>n?`<i style="flex-grow:${n};background:${KHO_TUOI[i][1]}"></i>`:"").join("")}</div><div class="kho-cg kho-cg2">${C.map((n,i)=>n?`<span><i style="background:${KHO_TUOI[i][1]}"></i>${KHO_TUOI[i][0]}: ${n}</span>`:"").join("")}</div>`:""}
   <div class="ba">${ba.map(([a,b,c])=>`<div><small>${a}</small><b class="${c||""}">${b}</b></div>`).join("")}</div>${ghi?`<p>${esc(ghi)}</p>`:""}</div>`;}
/* danh sách còn hàng chia nhóm theo số ngày nằm kho, nhóm lâu nhất lên đầu */
function khoNhomTuoi(L,ng,von,the,dv){return [2,1,0].map(k=>{const A=L.filter(x=>khoTuoiK(ng(x))===k);if(!A.length)return "";
  return `<div class="kho-nh"><span><i style="background:${KHO_TUOI[k][1]}"></i>${KHO_TUOI[k][0]}</span><small>${A.length} ${dv} · vốn <span class="tien">${khoT(A.reduce((s,x)=>s+von(x),0))}</span></small></div>${A.map(the).join("")}`;}).join("");}
/* linh kiện còn hàng: chia theo loại món, nhóm nhiều vốn lên đầu */
function khoLkNhom(A){const G=new Map();for(const z of A){const k=lkChu(z.x.t);if(!G.has(k))G.set(k,[]);G.get(k).push(z);}
  return [...G].map(([k,a])=>({k,a,v:a.reduce((s,z)=>s+(z.c.v||0),0),cai:a.reduce((s,z)=>s+z.c.sl,0)})).sort((a,b)=>b.v-a.v).map(g=>`<div class="kho-nh"><span>${esc(g.k==="Cam"?"Camera":g.k==="Màn"?"Màn hình":g.k)}</span><small>${g.cai} cái · vốn <span class="tien">${khoT(g.v)}</span></small></div>${g.a.sort((a,b)=>lkNgay(b.x)-lkNgay(a.x)).map(({x,c})=>khoLkThe(x,c)).join("")}`).join("");}
const LK_CSS=`<style id="lkCss">
.kho-kh{margin-bottom:10px}.kho-kh>b{font-size:32px}
.kho-ng.t0{color:#c2410c}.kho-ng.t1{color:#b25f00;background:rgba(245,154,35,.12)}.kho-ng.t2{color:var(--rdn);background:rgba(217,45,58,.1)}
.kho-nh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:14px 4px 7px;font-size:14px;font-weight:700}.kho-nh small{color:var(--mu);font-weight:500;font-size:12.5px;text-align:right}.kho-nh span>i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:7px}
.lk-chu{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:12.5px;font-weight:800;color:#c2410c;background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(17,24,39,.16));border:1px solid rgba(17,24,39,.25);box-shadow:inset 0 1px 0 #fff;text-align:center;line-height:1.1;overflow:hidden}
.lk-chu.to{width:64px;height:64px;font-size:15px;border-radius:18px}
.kho-h small.lk-tr{display:inline;font-weight:500;color:var(--mu);font-size:12.5px}
.kho-sw{margin-bottom:10px}
.lk-lo{display:grid;grid-template-columns:minmax(0,1fr) 54px 86px;gap:6px;margin-bottom:6px}
.lk-lo input{width:100%;min-width:0;background:var(--c2);border:1px solid var(--line);border-radius:10px;padding:10px 9px;color:var(--tx);font-size:16px;outline:none}.lk-lo input:focus{border-color:var(--or)}
.lk-lo-dau span{font-size:12.5px;color:var(--mu);padding:0 2px}
.kho-vk{padding:12px 14px;margin-bottom:12px}.kho-vk .tt{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px}.kho-vk .tt small{color:var(--mu);font-size:12.5px}
.kho-vk .h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:9px 0;border-bottom:1px solid rgba(17,24,39,.08);font-size:14px;align-items:baseline}.kho-vk .h:last-of-type{border-bottom:0}
.kho-vk .h small{grid-column:1/-1;color:var(--mu);font-size:12.5px}.kho-vk .h b{font-variant-numeric:tabular-nums}
.kho-vk .vach{grid-column:1/-1;height:6px;border-radius:999px;background:rgba(17,24,39,.07);overflow:hidden}.kho-vk .vach i{display:block;height:100%;border-radius:999px;transform-origin:left}
.kho-vk .lk{border:0;background:none;color:var(--ort);font-weight:700;padding:6px 0 0;font-size:13.5px}
</style>`;
