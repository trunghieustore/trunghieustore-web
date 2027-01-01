/* ================= BẢO HÀNH =================
   Anh nhập phiếu bảo hành: số điện thoại, máy, IMEI, SN, sửa gì, bảo hành bao lâu, chế độ bảo hành.
   Mỗi phiếu lưu ngay khi bấm Lưu (act "bh-luu"), không qua thanh Lưu chung. Xoá là xoá mềm, khôi phục được ở "Đã xoá".
   Khách tra bằng số điện thoại chỉ thấy máy, sửa gì, ngày giao, hạn bảo hành, chế độ; số điện thoại, IMEI, SN bị che. Tên khách và ghi chú riêng không hiện cho khách. */
"use strict";
const BH_CSS=`<style id="bhCss">
.bh-top{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:2px 0 10px}.bh-top h2{margin:0;font-size:20px}
.bh-tim{position:relative;margin-bottom:8px}.bh-tim input{width:100%;background:var(--c2);border:1px solid var(--line);border-radius:14px;padding:12px 12px 12px 38px;color:var(--tx);font-size:16px;outline:none}
.bh-tim input:focus{border-color:var(--or)}.bh-tim i{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-style:normal;color:var(--mu)}
.bh-loc{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:10px;scrollbar-width:none}
.bh-loc button{flex:none;padding:7px 13px;border-radius:999px;border:1px solid var(--line);background:var(--c2);color:var(--tx);font-size:14px}
.bh-loc button[aria-pressed=true]{background:var(--tx);color:var(--bg);border-color:var(--tx);font-weight:700}
.bh-the{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:9px;color:var(--tx)}
.bh-the b{display:block;font-size:15px;line-height:1.3}.bh-the small{display:block;color:var(--mu);font-size:13px;margin-top:3px;line-height:1.4}
.bh-the .sua{font-size:14px;margin-top:4px;color:var(--tx);opacity:.9}
.bh-dau{display:flex;gap:8px;justify-content:space-between;align-items:flex-start}
.bh-tag{flex:none;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--c2);white-space:nowrap}
.bh-tien{margin-top:4px;font-size:13px;font-weight:700;color:var(--tx)}.bh-tien.chua{color:var(--orn)}.bh-loc2{display:flex;justify-content:center;margin:0 0 10px}.bh-ghi{display:block;width:100%;margin:0 0 12px;border:1px solid rgba(37,99,235,.45);background:linear-gradient(180deg,rgba(96,142,245,.5),rgba(37,99,235,.3));color:#1e3a8a;font-weight:800;font-size:15px;border-radius:16px;padding:13px;-webkit-tap-highlight-color:transparent}
.bh-tag.con{color:var(--gr);background:#3ecf8e1f}.bh-tag.sap{color:#ffc46b;background:#ffb02e22}.bh-tag.het{color:#ffb4b4;background:#ff5d5d1c}.bh-tag.khong{color:var(--mu)}
.bh-f{display:grid;gap:13px}.bh-f label>span,.bh-f .lb{display:block;font-size:13px;color:var(--mu);margin-bottom:6px}.bh-f .lb em{font-style:normal;color:var(--orn)}
.bh-f input,.bh-f textarea{width:100%;background:var(--c2);border:1px solid var(--line);border-radius:10px;padding:11px 12px;color:var(--tx);font-size:16px;outline:none;font-family:inherit}
.bh-f textarea{min-height:64px;resize:vertical;line-height:1.45}.bh-f input:focus,.bh-f textarea:focus{border-color:var(--or)}
.bh-f input.loi{border-color:var(--rd)}
.bh-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.bh-pg{overflow-x:clip}
.bh-f{grid-template-columns:minmax(0,1fr)}.bh-f>*,.bh-2>*,.bh-f label{min-width:0}.bh-f label{display:block}.bh-f datalist{display:none}
.bh-f input,.bh-f textarea{box-sizing:border-box;max-width:100%;min-width:0}
.bh-f input[type=date],.bh-f input[type=time]{-webkit-appearance:none;appearance:none;display:block;min-height:46px;text-align:left;line-height:1.2}
.bh-f input::-webkit-date-and-time-value{text-align:left}
.bh-the{box-sizing:border-box}.bh-tim input{box-sizing:border-box}
@media(max-width:380px){.bh-anh{grid-template-columns:repeat(3,1fr)}}
.bh-chip{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}
.bh-chip button{padding:7px 11px;border-radius:999px;border:1px solid var(--line);background:none;color:var(--tx);font-size:13px}
.bh-chip button[aria-pressed=true]{background:var(--or);border-color:var(--or);color:#fff;font-weight:700}
.bh-luu{position:sticky;bottom:8px;display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:6px;margin:0 -4px;border-radius:999px;background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 12px 26px -14px rgba(40,60,110,.35);z-index:3;transform:translateZ(0)}
.bh-luu .btn{background:var(--or);color:#fff}.bh-luu .btn.sec{background:var(--c2);color:var(--tx)}
.bh-lui{border:0;background:none;color:var(--orn);font-size:15px;padding:4px 0;font-weight:600}
.bh-rong{text-align:center;color:var(--mu);padding:30px 10px;font-size:14px;line-height:1.5}
.bh-khach{background:var(--c2);border:1px dashed var(--line);border-radius:14px;padding:10px 12px;font-size:13px;color:var(--mu);line-height:1.5}
.bh-khach b{color:var(--tx)}
.bh-anh{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.bh-anh>*{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:var(--c2);border:1px solid var(--line)}
.bh-anh a img,.bh-anh span img{width:100%;height:100%;object-fit:cover;display:block}
.bh-anh .x{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.72);color:#fff;font-size:16px;line-height:26px;padding:0}
.bh-anh label{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-style:dashed;color:var(--mu);font-size:12px;cursor:pointer}
.bh-anh label i{font-style:normal;font-size:24px;line-height:1;color:var(--tx);font-weight:300}.bh-anh label input{display:none}
.bh-lai{margin-top:8px}.bh-lai .lk{border:0;background:none;color:var(--ort);font-weight:700;font-size:13px;padding:4px 0}
.bh-lai .bh-anh span{display:block}.bh-lai .lai{position:absolute;left:4px;right:4px;bottom:20px;border:0;border-radius:999px;background:var(--or);color:#fff;font-weight:700;font-size:12px;padding:5px 0}
.bh-lai .bh-anh small{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.65);color:#fff;font-size:11px;text-align:center;padding:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bh-anh .cho{opacity:.6}.bh-anh .cho::after{content:"Chờ lưu";position:absolute;left:0;right:0;bottom:0;background:rgba(20,32,60,.32);color:#fff;font-size:11px;text-align:center;padding:2px}
.bh-quet{width:100%;margin-top:8px;padding:12px;border-radius:10px;border:1.5px dashed var(--or);background:var(--or)1a;color:var(--orn);font-weight:700;font-size:15px}
.bh-quet:disabled{opacity:.6}.bh-quet-tt{display:block;margin-top:6px;font-size:13px;color:var(--mu);line-height:1.45}.bh-quet-tt.ok{color:var(--gr)}.bh-quet-tt.loi{color:var(--rdn)}
.bh-f input.quet{border-color:var(--gr);box-shadow:0 0 0 2px #3ecf8e33}
.bh-loai{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.68),rgba(255,255,255,.57));border:1px solid rgba(25,40,70,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.9)}
.bh-loai::before{content:"";position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:14px;background:linear-gradient(180deg,rgba(37,99,235,.55),rgba(37,99,235,.32));box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 6px 18px -8px var(--or);transform:translateX(calc(var(--i,0)*100%));transition:transform .45s cubic-bezier(.3,1.4,.5,1)}
.bh-loai button{position:relative;z-index:1;border:0;background:none;color:var(--mu);font-weight:700;font-size:15px;padding:11px 6px;-webkit-tap-highlight-color:transparent}
.bh-loai.ba{grid-template-columns:repeat(3,1fr)}.bh-loai.ba::before{width:calc((100% - 8px)/3)}.bh-loai.ba button{font-size:14.5px;padding:11px 2px}
.bh-loai button[aria-pressed=true]{color:#1e3a8a}
.bh-loai.bon{grid-template-columns:repeat(4,1fr);margin-bottom:10px}.bh-loai.bon::before{width:calc((100% - 8px)/4)}.bh-loai.bon button{font-size:14px;padding:10px 2px}
.bh-them{border:1px solid var(--line);border-radius:14px;background:var(--c2)}.bh-them>summary{list-style:none;cursor:pointer;padding:13px 14px;font-weight:700;font-size:15px;display:flex;justify-content:space-between;gap:10px}.bh-them>summary::-webkit-details-marker{display:none}.bh-them>summary small{color:var(--mu);font-weight:500;font-size:13px}.bh-them>summary::after{content:"＋";color:var(--ort)}.bh-them[open]>summary::after{content:"−"}.bh-them>div{display:grid;gap:13px;padding:2px 12px 14px}.bh-them input,.bh-them textarea{background:#fff}
.bh-viec{display:flex;gap:7px;margin:0 0 12px}.bh-viec button{flex:1;padding:12px 6px;border-radius:12px;border:1px solid var(--line);background:var(--c2);color:var(--tx);font-size:14px;font-weight:600}
.bh-x{background:var(--c2);border:1px solid var(--line);border-radius:18px;padding:12px;margin-bottom:12px;display:grid;gap:10px}
.bh-x .bh-loai{grid-template-columns:1fr 1fr 1fr}.bh-x .bh-loai::before{width:calc((100% - 8px)/3)}
.bh-x .bh-ng{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.bh-x .bh-ng label{display:grid;gap:4px;font-size:13px;color:var(--mu);min-width:0}
.bh-x .bh-ng input{min-width:0;width:100%;-webkit-appearance:none;appearance:none;background:var(--c1,#111);border:1px solid var(--line);border-radius:10px;color:var(--tx);padding:10px;font-size:15px}
.bh-x .bh-ng input:disabled{opacity:.6}.bh-x .bh-xtt{font-size:13px;color:var(--mu);text-align:center}
.bh-v-dau{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:6px 0 12px}.bh-v-dau h2{margin:0;font-size:20px;min-width:0;overflow-wrap:anywhere}.bh-v-dau .bh-tag{flex:none;margin-top:3px}
.bh-v{background:linear-gradient(180deg,rgba(255,255,255,.65),rgba(255,255,255,.56));border:1px solid rgba(25,40,70,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.9);border-radius:18px;padding:4px 14px;margin-bottom:12px;}
.bh-v-d{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.6fr);gap:10px;padding:11px 0;border-bottom:1px solid rgba(25,40,70,.1)}.bh-v-d:last-child{border-bottom:0}
.bh-v-d span{color:var(--mu);font-size:14px}.bh-v-d b{font-weight:600;font-size:15px;overflow-wrap:anywhere;text-align:right}.bh-v-d b.mono{font-variant-numeric:tabular-nums;letter-spacing:.3px}.bh-v-d a{color:var(--orn);text-decoration:none}
.bh-v-t{font-size:13px;color:var(--mu);padding:11px 0 6px}.bh-v p{margin:0 0 12px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.bh-v .bh-anh,.bh-v .bh-ls{padding-bottom:12px}
.bh-v-tren{display:flex;align-items:center;justify-content:space-between;gap:10px}.bh-v-sua{flex:none;border:1px solid rgba(198,155,255,.35);background:linear-gradient(180deg,rgba(37,99,235,.28),rgba(37,99,235,.14));color:var(--orn);font-weight:700;font-size:14px;padding:6px 12px;border-radius:999px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9);-webkit-tap-highlight-color:transparent}
@media(prefers-reduced-motion:reduce){.bh-loai::before{transition:none}}
.bh-tag.ban{color:var(--bln);background:#2f7bff22;margin-right:6px}
.bh-ls{display:grid;gap:6px}.bh-ls button{text-align:left;background:var(--c2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;color:var(--tx);font-size:14px}
.bh-ls button small{display:block;color:var(--mu);font-size:12px;margin-top:2px}
</style>`;
const BH_HAN=["7 ngày","1 tháng","3 tháng","6 tháng","9 tháng","12 tháng","Không bảo hành"];
const BH_SUA=[["Thay pin","12 tháng"],["Màn OLED","9 tháng"],["Màn LCD/zin","6 tháng"],["Màn linh kiện","3 tháng"],["Ép kính","3 tháng"],["Thay camera","6 tháng"],["Sửa Face ID","3 tháng"],["Thay chân sạc","6 tháng"],["Thay kính lưng","3 tháng"],["Sửa main","3 tháng"],["Thay loa mic","3 tháng"]];
const BH_BAN=[["Máy mới","12 tháng"],["Máy 99%","1 tháng"],["Máy thanh lý","1 tháng"]];
const BH_PK=[["Phụ kiện","30 ngày"],["Cáp sạc","30 ngày"],["Củ sạc","30 ngày"],["Tai nghe","30 ngày"],["Ốp lưng",""],["Cường lực",""],["Pin","12 tháng"],["Màn hình","6 tháng"]];
/* ba loại phiếu: sua, ban (bán máy), pk (bán linh kiện, phụ kiện). Phiếu bán phụ kiện nhập trước 31/12 đang ghi là ban, đoán theo nội dung */
const bhLa=p=>p.loai==="pk"||p.loai==="ban"&&!p.imei&&!p.sn&&khoMgBh(p)==="lk"?"pk":p.loai==="ban"?"ban":"sua",BH_MON={sua:BH_SUA,ban:BH_BAN,pk:BH_PK};
const BH_CHE_BAN="Lỗi phần cứng do nhà sản xuất thì tiệm sửa hoặc đổi miễn phí. Không bảo hành khi máy rơi vỡ, vào nước, cấn móp, hoặc tem bảo hành bị rách.";
const bhThang=h=>{const m=String(h||"").match(/(\d+)\s*(ngày|tháng|năm)/);return m?(m[2]==="ngày"?+m[1]/30:m[2]==="năm"?+m[1]*12:+m[1]):0;};
const bhMuc=s=>String(s||"").split(/\s*,\s*/).map(x=>x.trim()).filter(Boolean);
const bhCo=(s,t)=>bhMuc(s).some(x=>x.toLowerCase().startsWith(t.toLowerCase()));
const BH_CHE=["Lỗi do linh kiện thì đổi linh kiện mới, không mất phí.","Không bảo hành khi máy rơi vỡ, vào nước, cấn móp, hoặc tem bảo hành bị rách.","Khi cần bảo hành, mang máy tới tiệm và báo số điện thoại này."];
const bhUi={q:"",loc:"con",ds:null,n:0,sua:null,xem:null,chua:false};
/* phiếu sửa chưa ghi tiền khách trả: chưa vào Doanh thu */
const bhChuaTien=p=>bhChu()&&p.loai!=="ban"&&p.loai!=="pk"&&!p.huy&&p.tien==null;
const bhHom=()=>new Date(Date.now()+7*36e5).toISOString().slice(0,10);
const bhGioNay=()=>new Date(Date.now()+7*36e5).toISOString().slice(11,16);
const bhLuc=ts=>ts?new Date(+ts+7*36e5).toISOString().replace(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d).*/,"$3/$2/$1 $4"):"";
const bhAnhDs=p=>{try{return JSON.parse(p.anh||"[]")||[]}catch(e){return []}};
const bhAnhSrc=k=>"/api/gia?bha="+encodeURIComponent(k);
async function bhNen(file){const u=URL.createObjectURL(file);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("Không đọc được ảnh"));i.src=u;});
  const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const bl=await new Promise(r=>c.toBlob(r,"image/jpeg",.82));if(!bl)throw new Error("Không nén được ảnh");
  const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(",")[1]);fr.readAsDataURL(bl);});return {b64,mime:"image/jpeg",url:URL.createObjectURL(bl)};}
const bhSo=s=>{let d=String(s??"").replace(/\D/g,"");if(/^84\d{9,10}$/.test(d))d="0"+d.slice(2);return d.slice(0,11);};
const bhSoDep=s=>{s=String(s||"");return s.length===10?s.slice(0,4)+" "+s.slice(4,7)+" "+s.slice(7):s;};
const bhNgDep=s=>s?s.split("-").reverse().join("/"):"";
function bhHet(ngay,han){const m=String(han||"").toLowerCase().match(/^(\d{1,3})\s*(ngày|tháng|năm)/);if(!ngay||!m)return "";
  const[y,mo,d]=ngay.split("-").map(Number),n=+m[1];
  if(m[2]==="ngày")return new Date(Date.UTC(y,mo-1,d+n)).toISOString().slice(0,10);
  const th=mo-1+(m[2]==="tháng"?n:n*12),cuoi=new Date(Date.UTC(y,th+1,0)).getUTCDate();return new Date(Date.UTC(y,th,Math.min(d,cuoi))).toISOString().slice(0,10);}
function bhTT(p){if(p.huy)return["khong","Đã ngừng"];if(/không/i.test(p.han||""))return["khong","Không bảo hành"];if(!p.het)return["khong","Chưa có hạn"];
  const n=Math.round((Date.parse(p.het)-Date.parse(bhHom()))/864e5);
  return n<0?["het","Hết hạn "+bhNgDep(p.het)]:n<=7?["sap",n?"Còn "+n+" ngày":"Hết hạn hôm nay"]:["con","Còn "+(n>60?Math.round(n/30)+" tháng":n+" ngày")];}
async function bhNap(){const j=await api({act:"bh-ds",q:bhUi.q,xoa:bhUi.loc==="xoa"});bhUi.ds=j.ds;bhUi.n=j.n;}
function secBh(){if(!document.getElementById("bhCss"))document.head.insertAdjacentHTML("beforeend",BH_CSS);
  $("#sub").innerHTML="";{const br=document.querySelector(".bar");if(br)br.style.display="none";}
  if(bhUi.sua)return bhForm();
  if(bhUi.xem)return bhXemTrang();
  const m=$("#main");
  m.innerHTML=`<div class="pg bh-pg"><div class="bh-top"><h2>Bảo hành</h2><span style="display:flex;gap:6px">${laChu()?'<button class="btn sec" id="bhXuatN">⇩ Excel</button>':""}<button class="btn" id="bhMoi" style="background:var(--or);color:#fff">＋ Nhập phiếu</button></span></div><div id="bhX"></div>
  <div class="bh-tim"><i>⌕</i><input id="bhQ" type="search" inputmode="search" placeholder="Tìm số điện thoại, IMEI, SN, tên máy" value="${esc(bhUi.q)}" autocomplete="off"></div>
  <div class="bh-loai bon" id="bhLoc" style="--i:${["con","het","tat","xoa"].indexOf(bhUi.loc)}">${[["con","Còn hạn"],["het","Hết hạn"],["tat","Tất cả"],["xoa","Đã xoá"]].map(([k,t])=>`<button data-l="${k}" aria-pressed="${bhUi.loc===k}">${t}</button>`).join("")}</div>
  <div id="bhDs"><div class="bh-rong">Đang tải…</div></div></div>`;
  if($("#bhXuatN"))$("#bhXuatN").onclick=bhXuatMo;
  $("#bhMoi").onclick=()=>{bhUi.xem=null;bhUi.sua={ngay:bhHom(),gio:bhGioNay(),han:"",che:localStorage.getItem("bhChe")||BH_CHE.slice(0,2).join(" ")};secBh();};
  let t;$("#bhQ").oninput=e=>{const v=e.target.value.trim();clearTimeout(t);t=setTimeout(async()=>{bhUi.q=v;await bhVe(true);},350);};
  $("#bhLoc").onclick=async e=>{const b=e.target.closest("[data-l]");if(!b)return;const cu=bhUi.loc;bhUi.loc=b.dataset.l;$("#bhLoc").style.setProperty("--i",["con","het","tat","xoa"].indexOf(bhUi.loc));
    $("#bhLoc").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));await bhVe(cu==="xoa"||bhUi.loc==="xoa");};
  $("#bhDs").onclick=async e=>{if(e.target.closest("[data-chua]")){bhUi.chua=!bhUi.chua;return bhVe(false);}const x=e.target.closest("[data-id]");if(!x)return;const p=bhUi.ds.find(r=>r.id===+x.dataset.id);if(!p)return;
    if(bhUi.loc==="xoa"){if(!await hoi("Khôi phục phiếu này?"))return;try{await api({act:"bh-xoa",id:p.id,lai:1});toast("Đã khôi phục phiếu.");await bhVe(true);}catch(er){toast("Chưa khôi phục được: "+er.message,1);}return;}
    bhUi.xem=p;secBh();scrollTo(0,0);};
  bhVe(!bhUi.ds);}
async function bhVe(nap){const el=$("#bhDs");if(!el)return;
  if(nap){try{await bhNap();}catch(e){el.innerHTML=`<div class="bh-rong">${esc(e.message)}</div>`;return;}}
  if(!$("#bhDs"))return;
  const hom=bhHom(),nChua=bhUi.loc==="xoa"?0:bhUi.ds.filter(bhChuaTien).length;if(!nChua)bhUi.chua=false;
  const L=bhUi.ds.filter(p=>bhUi.chua?bhChuaTien(p):bhUi.loc==="tat"||bhUi.loc==="xoa"?1:bhUi.loc==="con"?(!p.huy&&p.het&&p.het>=hom):!(!p.huy&&p.het&&p.het>=hom));
  el.innerHTML=(nChua?`<div class="bh-chip bh-loc2"><button type="button" data-chua="1" aria-pressed="${bhUi.chua}">Chưa ghi tiền · ${nChua}${bhUi.chua?" ✕":""}</button></div>`:"")+(L.length?`<p class="note">${bhUi.loc==="xoa"?"Bấm vào phiếu để khôi phục.":`${L.length} phiếu${bhUi.q?" khớp":""}${L.length<bhUi.n?" trong "+bhUi.n+" phiếu đang lưu":""}`}</p>`+L.map(p=>{const[c,tt]=bhTT(p);
    return `<button type="button" class="bh-the" data-id="${p.id}"><div class="bh-dau"><b>${p.loai==="ban"||p.loai==="pk"?`<span class="bh-tag ban">Bán</span>`:""}${esc(p.may||(bhLa(p)==="pk"?"Linh kiện, phụ kiện":"Máy chưa ghi tên"))}</b><span class="bh-tag ${c}">${esc(tt)}</span></div>
    <div class="sua">${esc([p.sua,p.ngay?bhNgDep(p.ngay):"chưa ghi ngày"].filter(Boolean).join(" · "))}</div>
    <small>${esc([p.ten,bhSoDep(p.sdt)||(p.imei?"IMEI …"+String(p.imei).replace(/\s/g,"").slice(-4):""),p.het&&!p.huy?"đến "+bhNgDep(p.het):"",bhAnhDs(p).length?"📷 "+bhAnhDs(p).length:"",p.ai_tao&&p.ai_tao!=="Chủ tiệm"?p.ai_tao+" nhập":""].filter(Boolean).join(" · "))}</small>${bhChuaTien(p)?`<div class="bh-tien chua">Chưa ghi tiền khách trả</div>`:bhChu()&&p.loai!=="ban"&&p.tien!=null?`<div class="bh-tien">Khách trả ${esc(khoT(p.tien))}${p.von!=null&&p.tien>0?" · lời "+esc(khoT(p.tien-(p.von||0))):""}</div>`:""}</button>`;}).join("")
   :`<div class="bh-rong">${bhUi.q?"Không có phiếu nào khớp.":bhUi.loc==="xoa"?"Chưa xoá phiếu nào.":bhUi.n?"Không có phiếu nào ở mục này.":"Chưa có phiếu bảo hành nào.<br>Bấm <b>＋ Nhập phiếu</b> để nhập phiếu đầu tiên."}</div>`);}
function bhMayDs(){try{return [...new Set((D&&D.brands||[]).flatMap(b=>b.models.map(m=>m.n)))];}catch(e){return [];}}
/* tiền của phiếu (nghìn đồng, null = chưa ghi): khách không thấy; tiền linh kiện chỉ chủ tiệm thấy */
const bhChu=()=>typeof laChu!=="function"||laChu(),bhTienChu=v=>v==null?"":v===0?"0":vndO(v);
const bhTienO=p=>{const o=(k,lb)=>`<label><span>${lb}</span><input data-f="${k}T" data-tien value="${esc(p[k+"T"]??bhTienChu(p[k]))}" placeholder="Ví dụ 350k" autocomplete="off"></label>`;
  const no=p.loai!=="ban"&&p.loai!=="pk"&&bhChu()?`<label style="margin-top:8px;display:block"><span>Khách nợ lại (chưa chuyển)</span><input data-f="noT" data-tien value="${esc(p.noT??(p.id&&typeof noBh==="function"&&noBh(p.id)?vndO(noBh(p.id).p):""))}" placeholder="Trả đủ thì để trống" autocomplete="off"></label>`:"";
  return `<div><div class="bh-2">${o("tien","Khách trả")}${bhChu()?o("von","Tiền linh kiện"):"<span></span>"}</div>${no}<small class="bh-quet-tt">${p.loai==="pk"?"Khách không thấy.":p.loai==="ban"?"Bán máy có trong Kho máy thì để trống, kho đã tính rồi.":"Khách không thấy. Sửa miễn phí thì ghi 0."}</small></div>`;};
function bhForm(){const p=bhUi.sua,moi=!p.id,m=$("#main"),la=p.loai=bhLa(p),bn=la!=="sua",thieuCu=!moi&&(p.thieuCu??=!coMa(p.imei,p.sn));
  const f=(k,lb,o={})=>`<label><span>${lb}</span><input data-f="${k}" value="${esc(p[k]||"")}"${o.t?` type="${o.t}"`:""}${o.im?` inputmode="${o.im}"`:""}${o.ph?` placeholder="${esc(o.ph)}"`:""}${o.l?` list="${o.l}"`:""} autocomplete="off"></label>`;
  m.innerHTML=`<div class="pg bh-pg"><button class="bh-lui" id="bhLui">${moi?"‹ Danh sách bảo hành":"‹ Quay lại phiếu"}</button><h2 style="margin:6px 0 12px">${moi&&p.goc?"Bảo hành lại":moi?"Nhập phiếu bảo hành":"Sửa phiếu bảo hành"}</h2>
  <div class="bh-f" id="bhF">
   <div class="bh-loai ba" id="bhLoai" style="--i:${["sua","ban","pk"].indexOf(la)}">${[["sua","Sửa máy"],["ban","Bán máy"],["pk","Linh kiện, phụ kiện"]].map(([k,t])=>`<button type="button" data-loai="${k}" aria-pressed="${la===k}">${t}</button>`).join("")}</div>
   <div${la==="pk"?" hidden":""}><button type="button" class="bh-quet" id="bhQuetN" style="margin:0">📷 Chụp IMEI, SN để tự điền</button><input type="file" accept="image/*" multiple id="bhQuetF" hidden>
    <small class="bh-quet-tt" id="bhQuetTT">Chụp hộp máy, *#06# hoặc màn Giới thiệu. Tự điền và lưu ảnh vào phiếu.</small>
    <div class="bh-2" style="margin-top:10px">${f("imei","IMEI",{im:"numeric",ph:"15 số"})}${f("sn","Số SN",{ph:"Hoặc ghi SN"})}</div><small class="bh-quet-tt" id="bhMaTT"></small></div>
   ${f("sdt",la==="pk"?"Số điện thoại khách":"Số điện thoại khách (để khách tự tra)",{im:"tel",ph:"0372 659 937"})}
   ${f("may",la==="pk"?"Dùng cho máy (không bắt buộc)":"Máy",{ph:"VD: iPhone 13 Pro Max",l:"bhMayL"})}<datalist id="bhMayL">${bhMayDs().map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
   <div><label><span>${bn?"Bán gì":"Sửa gì"}</span><textarea data-f="sua" placeholder="${la==="pk"?"VD: Tai nghe AirPods, cáp sạc":la==="ban"?"VD: Máy 99%, kèm cáp sạc":"VD: Thay pin nguyên quả, thay màn OLED"}">${esc(p.sua||"")}</textarea></label>
    <div class="bh-chip" id="bhSuaC">${BH_MON[la].map(([t,h])=>`<button type="button" data-s="${esc(t)}" aria-pressed="${bhCo(p.sua,t)}">${esc(t)}${h?` <small style="opacity:.7">${esc(h.replace(" tháng","th"))}</small>`:""}</button>`).join("")}</div>
    <small class="bh-quet-tt">Thời hạn bảo hành tự lấy theo món lâu nhất.</small></div>
   ${bhTienO(p)}
   <div class="bh-2">${f("ngay",bn?"Ngày bán":"Ngày giao máy",{t:"date"})}${f("ten","Tên khách",{ph:"Không bắt buộc"})}</div>
   <div><div class="lb">Bảo hành bao lâu</div><div class="bh-chip" id="bhHanC">${BH_HAN.map(t=>`<button type="button" data-h="${esc(t)}" aria-pressed="${p.han===t}">${esc(t)}</button>`).join("")}</div>
    <input data-f="han" value="${esc(p.han||"")}" placeholder="Hoặc gõ: 45 ngày, 2 năm…" style="margin-top:8px"></div>
   <div><div class="lb">Ảnh chụp máy (chỉ anh xem, khách không thấy)</div><div class="bh-anh" id="bhAnh"></div></div>
   <details class="bh-them" id="bhThem"${bhUi.them?" open":""}><summary><span>Chi tiết khác <small>ngày hết hạn, chế độ, ghi chú</small></span></summary><div>
   <div class="bh-2">${f("het","Hết hạn (tự tính)",{t:"date"})}${f("gio","Giờ giao",{t:"time"})}</div>
   <div><label><span>Chế độ bảo hành (khách thấy)</span><textarea data-f="che" rows="3">${esc(p.che||"")}</textarea></label>
    <div class="bh-chip" id="bhCheC">${BH_CHE.map((t,i)=>`<button type="button" data-c="${i}">＋ ${esc(t.split(/[,.]/)[0])}</button>`).join("")}<button type="button" data-c="x">Xoá chữ</button></div></div>
   ${f("ghi","Ghi chú riêng (khách không thấy)",{ph:"VD: tem số 123"})}
   </div></details>
   <div class="bh-khach" id="bhXem"></div>
   ${moi?"":`<p class="note" style="margin:0">Nhập lúc ${esc(bhLuc(p.tao)||"?")}${p.ai_tao?" bởi "+esc(p.ai_tao):""}${p.ts&&p.ts!==p.tao?" · sửa lần cuối "+esc(bhLuc(p.ts))+(p.ai_sua?" bởi "+esc(p.ai_sua):""):""}</p>`}
   <div id="bhLs"></div>
   <div class="bh-luu">${moi||(typeof laChu==="function"&&!laChu())?"":`<button class="btn red sm" id="bhXoa">Xoá</button>`}<span style="flex:1"></span><button class="btn sec" id="bhHuy">Huỷ</button><button class="btn" id="bhLuu">Lưu phiếu</button></div>
  </div></div>`;
  $("#bhThem").ontoggle=e=>{bhUi.them=e.target.open;};
  const F=$("#bhF"),g=k=>F.querySelector(`[data-f="${k}"]`);
  const im15=()=>(String(p.imei||"").replace(/[\s-]/g,"").match(/\d{15}/)||[""])[0],xem=()=>{const s=bhSo(p.sdt);$("#bhXem").innerHTML=s.length<10&&!im15()?"Chưa có số điện thoại hay IMEI nên khách không tự tra bảo hành được.":`Khách tra ${s.length>=10?"số <b>"+esc(s.slice(0,3)+"****"+s.slice(-3)):"IMEI <b>…"+esc(im15().slice(-4))}</b> sẽ thấy: <b>${esc(p.may||"máy")}</b>${p.sua?", "+esc(p.sua):""}${p.het?`, bảo hành đến <b>${esc(bhNgDep(p.het))}</b>`:/không/i.test(p.han||"")?", không bảo hành":""}${p.imei?", IMEI …"+esc(String(p.imei).replace(/\s/g,"").slice(-4)):""}${p.sn?", SN …"+esc(String(p.sn).slice(-4).toUpperCase()):""}. Tên khách và ghi chú riêng không hiện.`;};
  const datHan=h=>{p.han=h;g("han").value=h;F.querySelectorAll("#bhHanC button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.h===h));
    if(/không/i.test(h)){p.het="";g("het").value="";}else{const t=bhHet(p.ngay,h);if(t){p.het=t;g("het").value=t;}}xem();};
  const laImei=d=>/^[1-9]\d{14}$/.test(d)&&(!window.bhLuhn||window.bhLuhn(d));
  const maTT=()=>{const t=$("#bhMaTT");if(!t)return;const d=String(p.imei||"").replace(/\D/g,""),ok=coMa(p.imei,p.sn);
    t.className="bh-quet-tt"+(ok?" ok":"");t.textContent=ok?(im15()&&!laImei(im15())?"IMEI này sai số kiểm tra, anh so lại từng số.":"✓ Đã có "+[im15()?"IMEI":"",coMa("",p.sn)?"SN":""].filter(Boolean).join(" và ")):d?"IMEI đang có "+d.length+" số, cần đủ 15.":thieuCu?"Phiếu cũ chưa có IMEI hay SN, có thì bổ sung.":"Bắt buộc có IMEI hoặc SN, một trong hai là được.";};
  /* máy đã có phiếu: báo ngay, chọn mở phiếu cũ để sửa hoặc làm phiếu mới (khách quay lại sửa món khác) */
  let daHoi="";const hoiCu=async L=>{L=(L||[]).filter(r=>r.id!==p.id&&r.id!==p.goc);if(!L.length||bhUi.sua!==p||daHoi===String(L[0].id))return false;daHoi=String(L[0].id);const r=L[0];
    if(!await hoi(`Máy này đã có ${L.length} phiếu. Gần nhất ngày ${bhNgDep(r.ngay)||"?"}: ${[r.may,r.sua||(r.loai==="ban"?"bán máy":"")].filter(Boolean).join(", ")}. Mở phiếu cũ để sửa hay làm phiếu mới?`,{nut:"Mở phiếu cũ",thoi:"Phiếu mới"}))return false;
    khoMoBh(r.id);return true;};
  const dongSua=()=>F.querySelectorAll("#bhSuaC button").forEach(b=>b.setAttribute("aria-pressed",bhCo(p.sua,b.dataset.s)));
  F.oninput=e=>{const i=e.target.closest("[data-f]");if(!i)return;const k=i.dataset.f;p[k]=i.value;
    if(k==="imei"||k==="sn"||k==="sdt"){i.classList.remove("loi");
      /* quen tay gõ số điện thoại vào ô IMEI thì chuyển sang đúng ô */
      if(k==="imei"&&!p.sdt&&/^0\d{9}$/.test(i.value.replace(/\D/g,""))){p.sdt=i.value.replace(/\D/g,"");p.imei="";g("sdt").value=p.sdt;i.value="";g("sdt").focus();toast("Số điện thoại, đã chuyển xuống ô dưới");}
      maTT();if(k==="imei"&&moi&&laImei(im15()))api({act:"may-tra",im:im15()}).then(j=>hoiCu(j.co?.bh)).catch(()=>{});}
    if(k==="sua")dongSua();
    if(k==="han"){hanTay=true;datHan(i.value.trim());}
    if(k==="ngay"&&p.han){const t=bhHet(p.ngay,p.han);if(t){p.het=t;g("het").value=t;}}
    xem();};
  let hanTay=false;const DS=BH_MON[la];
  $("#bhLoai").onclick=e=>{const b=e.target.closest("[data-loai]");if(!b||(p.loai||"sua")===b.dataset.loai)return;const ve=b.dataset.loai;
    $("#bhLoai").style.setProperty("--i",["sua","ban","pk"].indexOf(ve));$("#bhLoai").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));
    setTimeout(()=>{const cheSua=localStorage.getItem("bhChe")||BH_CHE.slice(0,2).join(" ");
      if(ve!=="sua"&&(!p.che||p.che===cheSua))p.che=localStorage.getItem("bhCheBan")||BH_CHE_BAN;
      else if(ve==="sua"&&(!p.che||p.che===(localStorage.getItem("bhCheBan")||BH_CHE_BAN)))p.che=cheSua;
      const cu=BH_MON[la];p.sua=bhMuc(p.sua).filter(x=>!cu.some(z=>x.toLowerCase().startsWith(z[0].toLowerCase()))).join(", ");
      p.loai=ve;bhForm();},250);};
  $("#bhHanC").onclick=e=>{const b=e.target.closest("[data-h]");if(b){hanTay=true;datHan(b.dataset.h);}};
  $("#bhSuaC").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;const t=b.dataset.s,ta=g("sua");let L=bhMuc(ta.value);
    if(bhCo(ta.value,t))L=L.filter(x=>!x.toLowerCase().startsWith(t.toLowerCase()));
    else{const h=(DS.find(x=>x[0]===t)||[])[1];L.push(t+(h?" (BH "+h+")":""));}
    ta.value=L.join(", ");p.sua=ta.value;dongSua();
    if(!hanTay){let mx="",mt=0;for(const x of L){const c=DS.find(z=>x.toLowerCase().startsWith(z[0].toLowerCase()));if(c&&bhThang(c[1])>mt){mt=bhThang(c[1]);mx=c[1];}}if(mx)datHan(mx);}
    xem();};
  $("#bhCheC").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;const ta=g("che");
    if(b.dataset.c==="x")ta.value="";else{const t=BH_CHE[+b.dataset.c];if(!ta.value.includes(t))ta.value=(ta.value.trim()?ta.value.trim()+" ":"")+t;}p.che=ta.value;ta.focus();};
  const cho=bhUi.cho=bhUi.cho||[];
  const veAnh=()=>{const A=bhAnhDs(p);$("#bhAnh").innerHTML=A.map(k=>`<a href="${bhAnhSrc(k)}" target="_blank" rel="noopener"><img src="${bhAnhSrc(k)}" alt="" loading="lazy" decoding="async"><button type="button" class="x" data-xa="${esc(k)}" aria-label="Xoá ảnh">×</button></a>`).join("")+
    cho.map((x,i)=>`<span class="cho"><img src="${x.url}" alt="" decoding="async"><button type="button" class="x" data-xc="${i}" aria-label="Bỏ ảnh">×</button></span>`).join("")+
    (A.length+cho.length<12?`<label><i>＋</i>Thêm ảnh<input type="file" accept="image/*" multiple></label>`:"");
    /* 28/12: ảnh đã xoá chỉ ẩn, chủ tiệm bấm để xem và lấy lại */
    let z=$("#bhAnhLai");if(!moi&&p.id&&typeof laChu==="function"&&laChu()){if(!z){z=document.createElement("div");z.id="bhAnhLai";z.className="bh-lai";$("#bhAnh").after(z);}z.onclick=laiClick;z.innerHTML=`<button type="button" class="lk" id="bhAnhLaiM">Ảnh đã xoá, lấy lại ›</button>`;}else if(z)z.remove();};
  const len=async(x)=>{const j=await api({act:"bh-anh",id:p.id,b64:x.b64,mime:x.mime});p.anh=j.p.anh;};
  $("#bhAnh").onclick=async e=>{const a=e.target.closest("[data-xa]"),c=e.target.closest("[data-xc]");if(!a&&!c)return;e.preventDefault();
    if(c){cho.splice(+c.dataset.xc,1);return veAnh();}
    if(!await hoi("Xoá ảnh này?"))return;try{const j=await api({act:"bh-anh",id:p.id,k:a.dataset.xa,xoa:1});p.anh=j.p.anh;veAnh();toast("Đã xoá ảnh.");}catch(er){toast("Chưa xoá được: "+er.message,1);}};
  async function laiClick(e){const m=e.target.closest("#bhAnhLaiM"),l=e.target.closest("[data-lai]");if(!m&&!l)return;const z=$("#bhAnhLai");if(!z)return;
    try{if(l){const j=await api({act:"bh-anh-lai",id:p.id,k:l.dataset.lai});p.anh=j.p.anh;veAnh();toast("Đã lấy lại ảnh.");}
      const j=await api({act:"bh-anh-lai",id:p.id});const D=j.ds||[];const z2=$("#bhAnhLai");if(!z2)return;
      z2.innerHTML=D.length?`<div class="lb">Ảnh đã xoá (${D.length}), bấm Lấy lại để trả về phiếu</div><div class="bh-anh">${D.map(x=>`<span><img src="${bhAnhSrc(x.k)}" alt="" loading="lazy" decoding="async"><button type="button" class="lai" data-lai="${esc(x.k)}">Lấy lại</button><small>${esc(x.ai_xoa||"")} ${new Date(x.xoa).toLocaleDateString("vi-VN")}</small></span>`).join("")}</div>`:`<div class="lb">Phiếu này chưa có ảnh nào bị xoá.</div>`;}
    catch(er){toast("Chưa lấy được: "+er.message,1);}}
  const themAnh=async(fs,im)=>{fs=fs.slice(0,12-bhAnhDs(p).length-cho.length);if(!fs.length)return 0;
    const lb=$("#bhAnh label");if(lb)lb.innerHTML="<i>…</i>Đang nén";
    let n=0;for(const fl of fs){try{const x=await bhNen(fl);if(moi)cho.push(x);else await len(x);n++;}catch(er){toast("Ảnh lỗi: "+er.message,1);}}
    veAnh();if(!im){if(!moi&&n)toast("Đã lưu "+n+" ảnh.");else if(moi)toast("Ảnh sẽ lưu khi bấm Lưu phiếu.");}return n;};
  $("#bhAnh").onchange=e=>themAnh([...(e.target.files||[])]);
  $("#bhQuetN").onclick=()=>{if(typeof khoNapTruoc==="function")khoNapTruoc();$("#bhQuetF").click();};
  $("#bhQuetF").onchange=async e=>{const fs=[...(e.target.files||[])].slice(0,6);e.target.value="";if(!fs.length)return;
    const nut=$("#bhQuetN"),tt=$("#bhQuetTT"),bao=t=>{tt.className="bh-quet-tt";tt.textContent=t;};nut.disabled=true;bao("Đang mở ảnh…");
    try{const r=await khoDocAnh(fs,bao),x=r.tra||{},dien=[];if(bhUi.sua!==p||!$("#bhQuetTT"))return;
      if(moi&&await hoiCu(r.co2?.bh))return;
      const v=r.imei[0]||x.im||"",sn=r.sn[0]||x.sn||"",ten=r.co?[r.co.n,r.t,mmNorm(x.n)===mmNorm(r.co.n)&&x.mau||r.mau?.ten].filter(Boolean).join(" "):x.n?[x.n,x.t,x.mau].filter(Boolean).join(" "):x.may||"";
      if(v){p.imei=v;g("imei").value=v;g("imei").classList.add("quet");maTT();dien.push("IMEI "+v);}
      if(sn){p.sn=sn;g("sn").value=sn;g("sn").classList.add("quet");maTT();dien.push("SN "+sn);}
      if(ten&&!String(p.may||"").trim()){p.may=ten;g("may").value=ten;g("may").classList.add("quet");dien.push(ten);}
      if(dien.length||ten){const du=!r.ngo&&(String(p.may||"").trim()||String(p.sua||"").trim())&&coMa(p.imei,p.sn);tt.className="bh-quet-tt ok";
        const cu=x.ban&&p.loai!=="ban"?` Máy này tiệm bán ngày ${bhNgDep(x.ban.ngay)}${x.ban.ten||x.ban.sdt?" cho "+[x.ban.ten,bhSoDep(x.ban.sdt)].filter(Boolean).join(", "):""}.`:"";
        tt.textContent="Đã điền "+(dien.join(", ")||"đủ rồi")+"."+(r.ngo?" "+KHO_NGO:"")+cu+(du?" Đang tự lưu phiếu…":coMa(p.imei,p.sn)?" Chọn sửa gì hoặc ghi tên máy là lưu được.":" Ảnh không có IMEI hay SN: bấm *#06# rồi chụp thêm.");
        xem();nut.disabled=false;await themAnh(fs,1);
        if(du){bhUi.tuLuu=1;$("#bhLuu").click();}
        return;}
      else{tt.className="bh-quet-tt loi";tt.textContent="Chưa đọc được IMEI, SN hay tên máy. Chụp gần hơn, đủ sáng, không loá, giữ máy thẳng; hoặc chụp màn Cài đặt › Cài đặt chung › Giới thiệu. Không được thì nhập tay.";}
      xem();
    }catch(er){tt.className="bh-quet-tt loi";tt.textContent="Lỗi khi đọc ảnh: "+er.message+". Anh nhập tay giúp.";}
    finally{nut.disabled=false;}
    await themAnh(fs,1);};
  veAnh();
  if(!moi&&p.sdt)api({act:"bh-ds",q:p.sdt}).then(j=>{const L=j.ds.filter(r=>r.id!==p.id&&r.sdt===p.sdt);if(!L.length||!$("#bhLs"))return;
    $("#bhLs").innerHTML=`<div class="lb" style="font-size:13px;color:var(--mu);margin-bottom:6px">Các lần sửa khác của số này (${L.length})</div><div class="bh-ls">${L.map(r=>`<button type="button" data-lid="${r.id}"><b>${esc(r.may||"Máy")}</b> · ${esc(r.sua||"")}<small>${esc(bhNgDep(r.ngay)||"?")}${r.gio?" "+esc(r.gio):""} · ${esc(bhTT(r)[1])}</small></button>`).join("")}</div>`;
    $("#bhLs").onclick=e=>{const b=e.target.closest("[data-lid]");if(!b)return;const r=L.find(x=>x.id===+b.dataset.lid);if(r){bhUi.sua=null;bhUi.cho=[];bhUi.xem=r;secBh();scrollTo(0,0);}};}).catch(()=>{});
  const ve=()=>{bhUi.sua=null;bhUi.cho=[];secBh();};
  $("#bhLui").onclick=$("#bhHuy").onclick=ve;
  if($("#bhXoa"))$("#bhXoa").onclick=async()=>{if(!await hoi("Xoá phiếu bảo hành này? Khôi phục được ở mục Đã xoá."))return;
    try{await api({act:"bh-xoa",id:p.id});toast("Đã xoá phiếu.");bhUi.xem=null;bhUi.sua=null;bhUi.cho=[];bhUi.ds=null;secBh();}catch(e){toast("Chưa xoá được: "+e.message,1);}};
  $("#bhLuu").onclick=async()=>{const tuLuu=bhUi.tuLuu;bhUi.tuLuu=0;const s=bhSo(p.sdt),sai=(k,t)=>{g(k).classList.add("loi");g(k).focus();return toast(t,1);};
    if(la!=="pk"&&!thieuCu&&!coMa(p.imei,p.sn))return sai("imei",THIEU_MA);
    if(la!=="pk"&&String(p.imei||"").trim()&&!im15())return sai("imei","IMEI phải đủ 15 số.");
    if(s&&!/^0\d{9,10}$/.test(s)||la==="pk"&&!s)return sai("sdt",s?"Số điện thoại chưa đúng, cần 10 số.":"Nhập số điện thoại khách để sau này tra bảo hành.");
    if(!String(p.may||"").trim()&&!String(p.sua||"").trim())return toast("Nhập tên máy hoặc sửa gì.",1);
    if(!p.ngay){g("ngay").focus();return toast("Chọn ngày, thiếu ngày thì phiếu không vào Doanh thu.",1);}
    const td={};for(const k of ["tien","von"])if(p[k+"T"]!==undefined){td[k]=khoP(p[k+"T"]);if(Number.isNaN(td[k])){g(k+"T").focus();return toast("Ô tiền chưa đúng, ghi kiểu 350k, 1tr2",1);}}
    /* phiếu sửa: chưa ghi tiền khách trả thì hỏi, máy còn đang sửa thì lưu tạm, Hôm nay sẽ nhắc */
    const tienCo="tien" in td?td.tien:p.tien;
    if(la==="sua"&&bhChu()&&tienCo==null&&!tuLuu&&!await hoi("Phiếu sửa chưa ghi tiền khách trả. Máy còn đang sửa thì Lưu tạm, sửa xong nhớ ghi tiền. Sửa miễn phí thì ghi 0.",{nut:"Lưu tạm"}))return setTimeout(()=>g("tienT")?.focus(),50);
    const noV=p.noT!==undefined?khoP(p.noT)||0:null;if(Number.isNaN(noV)||noV>0&&noV>(tienCo||0)){g("noT")?.focus();return toast("Tiền khách nợ lại phải nhỏ hơn tiền khách trả",1);}
    const b=$("#bhLuu");b.disabled=true;b.textContent="Đang lưu…";
    try{const j=await api({act:"bh-luu",p:Object.assign({},p,{sdt:s},td)});
      if(noV!=null&&typeof noGhi==="function")try{if(!khoUi.ds)await khoNap();await noGhi("bh",String(j.p.id),{p:noV,ten:j.p.ten||"",sdt:j.p.sdt||"",ghi:"Sửa "+[j.p.may,j.p.sua].filter(Boolean).join(", ").slice(0,120),ngay:j.p.ngay});}catch(er){toast("Đã lưu phiếu, chưa ghi được nợ: "+er.message,1);}if(p.che)localStorage.setItem(bn?"bhCheBan":"bhChe",p.che);
      let hong=0;if(cho.length){b.textContent="Đang lưu ảnh…";p.id=j.p.id;for(const x of cho.splice(0)){try{await len(x)}catch(er){hong++;}}}
      if(hong)toast("Đã lưu phiếu, còn "+hong+" ảnh chưa lưu được. Mở phiếu thêm lại.",1);else
      toast(moi?"Đã lưu phiếu bảo hành"+(s?" số "+bhSoDep(s):"")+".":"Đã lưu thay đổi.");
      bhUi.xem=moi?null:j.p;bhUi.sua=null;bhUi.cho=[];bhUi.q="";bhUi.loc=j.p.het&&j.p.het>=bhHom()?"con":"tat";bhUi.ds=null;secBh();}
    catch(e){b.disabled=false;b.textContent="Lưu phiếu";toast("Chưa lưu được: "+e.message,1);}};
  xem();maTT();if(moi)setTimeout(()=>g(la==="pk"?"sdt":"imei").focus({preventScroll:true}),50);}

/* ===== Xuất Excel (.xlsx) phiếu bảo hành: chọn 1 tháng, từ ngày đến ngày, hoặc tất cả ===== */
const bhX={k:0};
function bhXuatMo(){const h=$("#bhX");if(h.innerHTML){h.innerHTML="";return;}
  const hom=bhHom(),d=new Date(Date.parse(hom));d.setMonth(d.getMonth()-1);const t1=d.toISOString().slice(0,10);
  h.innerHTML=`<div class="bh-x"><div class="bh-loai" id="bhXk" style="--i:${bhX.k}">${["1 tháng","Chọn ngày","Tất cả"].map((t,i)=>`<button data-k="${i}" aria-pressed="${bhX.k===i}">${t}</button>`).join("")}</div>
  <div class="bh-ng" id="bhXng"><label>Từ ngày<input type="date" id="bhXtu" value="${t1}"></label><label>Đến ngày<input type="date" id="bhXden" value="${hom}"></label></div>
  <button class="btn" id="bhXgo" style="background:var(--gr2);color:#fff;width:100%">Tải file Excel</button><div class="bh-xtt" id="bhXtt">Tính theo ngày sửa, ngày bán. Không kèm ảnh.</div></div>`;
  const ve=()=>{$("#bhXk").style.setProperty("--i",bhX.k);$("#bhXk").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.k===bhX.k));
    $("#bhXng").style.display=bhX.k===2?"none":"";$("#bhXtu").disabled=$("#bhXden").disabled=bhX.k===0;
    if(bhX.k===0){$("#bhXtu").value=t1;$("#bhXden").value=hom;}};
  $("#bhXk").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;bhX.k=+b.dataset.k;ve();};ve();
  $("#bhXgo").onclick=bhXuat;}
async function bhXuat(){const tt=$("#bhXtt"),nut=$("#bhXgo");
  const tu=bhX.k===2?"":$("#bhXtu").value,den=bhX.k===2?"":$("#bhXden").value;
  if(tu&&den&&tu>den){tt.textContent="Ngày bắt đầu đang sau ngày kết thúc.";return;}
  nut.disabled=true;tt.textContent="Đang lấy phiếu…";
  try{const j=await api({act:"bh-xuat",tu,den});if(!j.ok)throw new Error(j.err||"Lỗi");
    if(!j.ds.length){tt.textContent="Khoảng này chưa có phiếu nào.";return;}
    const hom=bhHom();
    const H=["Ngày","Giờ","Loại","Tên khách","SĐT","IMEI","SN","Máy","Sửa gì / Bán gì","Bảo hành","Hết hạn","Tình trạng","Chế độ bảo hành","Ghi chú","Người nhập","Người sửa","Mã phiếu"];
    const R=j.ds.map(r=>[bhNgDep(r.ngay),r.gio||"",r.loai==="ban"?"Bán":r.loai==="pk"?"Linh kiện, phụ kiện":"Sửa",r.ten||"",r.sdt||"",r.imei||"",r.sn||"",r.may||"",r.sua||"",r.han||"",bhNgDep(r.het),bhTT(r)[1],r.che||"",r.ghi||"",r.ai_tao||"",r.ai_sua||"",r.id]);
    const ten=`bao-hanh_${tu?tu.split("-").reverse().join("-"):"tu-dau"}_den_${(den||hom).split("-").reverse().join("-")}.xlsx`;
    const blob=bhXlsx("Bảo hành",H,R,[11,7,6,18,12,17,14,18,30,11,11,14,34,24,14,14,8]);
    let f=null;try{f=new File([blob],ten,{type:blob.type});}catch{}
    if(f&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&"ontouchend" in document&&navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});tt.textContent=`Xong ${R.length} phiếu.`;return;}catch(e){if(e.name==="AbortError"){tt.textContent="Đã huỷ.";return;}}}
    const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=ten;document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(u);a.parentNode&&a.parentNode.removeChild(a);},6e4);
    tt.textContent=`Xong ${R.length} phiếu, file ${ten}.`;
  }catch(e){tt.textContent="Chưa xuất được: "+e.message;}finally{nut.disabled=false;}}
/* tạo file .xlsx tối giản (zip không nén), không cần thư viện */
function bhXlsx(tenSheet,H,R,W){
  const x=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const col=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26;}return s;};
  const o=(r,ri,st)=>`<row r="${ri}">`+r.map((v,ci)=>{const c=col(ci)+ri;
    return typeof v==="number"?`<c r="${c}"${st}><v>${v}</v></c>`:`<c r="${c}" t="inlineStr"${st}><is><t xml:space="preserve">${x(v)}</t></is></c>`;}).join("")+"</row>";
  const last=col(H.length-1)+(R.length+1);
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${o(H,1,' s="1"')}${R.map((r,i)=>o(r,i+2,"")).join("")}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`;
  const F={"[Content_Types].xml":`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels":`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml":`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(tenSheet)}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${x(tenSheet)}'!$A$1:$${col(H.length-1)}$${R.length+1}</definedName></definedNames></workbook>`,
    "xl/_rels/workbook.xml.rels":`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml":`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDE4FB"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml":sheet};
  const enc=new TextEncoder(),T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
  const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0;};
  const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>>24&255];
  const parts=[],cd=[];let off=0;
  for(const[n,t]of Object.entries(F)){const nb=enc.encode(n),db=enc.encode(t),c=crc(db);
    const h=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)]);
    parts.push(h,nb,db);
    cd.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=h.length+nb.length+db.length;}
  const cdl=cd.reduce((a,b)=>a+b.length,0),n=Object.keys(F).length;
  const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(n),...u16(n),...u32(cdl),...u32(off),...u16(0)]);
  return new Blob([...parts,...cd,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});}

/* ===== Xem phiếu (chỉ xem): bấm phiếu trong danh sách mở trang này; muốn chỉnh thì bấm nút Sửa phiếu ===== */
function bhXemTrang(){const p=bhUi.xem,m=$("#main"),[c,tt]=bhTT(p),A=bhAnhDs(p),ban=p.loai==="ban"||p.loai==="pk";
  const d=(lb,v,o={})=>v?`<div class="bh-v-d"><span>${lb}</span><b${o.mono?' class="mono"':""}>${o.html?v:esc(v)}</b></div>`:"";
  const so=bhSo(p.sdt);
  m.innerHTML=`<div class="pg bh-pg"><div class="bh-v-tren"><button class="bh-lui" id="bhVLui">‹ Danh sách bảo hành</button><button type="button" class="bh-v-sua" id="bhVSua">✎ Sửa</button></div>
  <div class="bh-v-dau"><h2>${ban?`<span class="bh-tag ban">Bán</span>`:""}${esc(p.may||"Máy chưa ghi tên")}</h2><span class="bh-tag ${c}">${esc(tt)}</span></div>
  ${p.huy?`<p class="note">Khách đã trả máy ngày ${esc(bhNgDep(p.huy))}. Phiếu ngừng hiệu lực, khách không tra ra nữa.</p>`:""}
  ${bhChuaTien(p)?`<button type="button" class="bh-ghi" id="bhGhiTien">Ghi tiền khách trả</button>`:""}
  <div class="bh-viec">${p.huy?`<button type="button" id="bhVHuy">Dùng lại phiếu này</button>`:p.loai==="pk"?"":`<button type="button" id="bhVLai">Bảo hành lại máy này</button>`}</div>
  <div class="bh-v">
   ${d(ban?"Bán gì":"Sửa gì",p.sua)}
   ${d("Khách trả",p.tien==null?"":khoT(p.tien))}${bhChu()&&p.tien!=null?d("Tiền linh kiện",p.von==null?"chưa ghi":khoT(p.von))+d("Lời",p.von==null?"":khoT(p.tien-p.von)):""}
   ${d(ban?"Ngày bán":"Ngày sửa",(bhNgDep(p.ngay)||"")+(p.gio?" lúc "+p.gio:""))}
   ${d("Bảo hành",[p.han,p.het?"đến "+bhNgDep(p.het):""].filter(Boolean).join(", "))}
   ${d("Số điện thoại",so?`<a href="tel:${esc(so)}">${esc(bhSoDep(so))}</a>`:"",{html:1})}
   ${d("Tên khách",p.ten)}
   ${d("IMEI",p.imei,{mono:1})}
   ${d("Số SN",p.sn,{mono:1})}
  </div>
  ${coMa(p.imei,p.sn)||p.sn||(p.loai==="sua"&&bhChu())?`<div class="mm-nut" style="margin:0 0 12px">${coMa(p.imei,p.sn)||p.sn?`<button type="button" class="btn sec" id="bhMls">Lịch sử máy này</button>`:""}${p.loai==="sua"&&bhChu()?`<button type="button" class="btn sec" id="bhLk">＋ Linh kiện trong kho</button>`:""}</div>`:""}
  ${p.che?`<div class="bh-v"><div class="bh-v-t">Chế độ bảo hành</div><p>${esc(p.che)}</p></div>`:""}
  ${p.ghi?`<div class="bh-v"><div class="bh-v-t">Ghi chú (khách không thấy)</div><p>${esc(p.ghi)}</p></div>`:""}
  ${A.length?`<div class="bh-v"><div class="bh-v-t">Ảnh (${A.length})</div><div class="bh-anh">${A.map(k=>`<a href="${bhAnhSrc(k)}" target="_blank" rel="noopener"><img src="${bhAnhSrc(k)}" alt="" loading="lazy" decoding="async"></a>`).join("")}</div></div>`:""}
  <p class="note" style="margin:2px 2px 12px">Nhập lúc ${esc(bhLuc(p.tao)||"?")}${p.ai_tao?" bởi "+esc(p.ai_tao):""}${p.ts&&p.tao&&p.ts!==p.tao?" · sửa lần cuối "+esc(bhLuc(p.ts))+(p.ai_sua?" bởi "+esc(p.ai_sua):""):""}</p>
  <div id="bhVLs"></div></div>`;
  $("#bhVLui").onclick=()=>{bhUi.xem=null;secBh();};
  /* bảo hành lại: phiếu mới nối với phiếu này, hạn vẫn theo phiếu gốc, khách không trả tiền; tiền linh kiện ghi vào thì trừ lời */
  if($("#bhGhiTien"))$("#bhGhiTien").onclick=()=>{bhUi.xem=null;bhUi.sua={...p};secBh();setTimeout(()=>{const i=document.querySelector('[data-f="tienT"]');if(i){i.focus();i.scrollIntoView({block:"center"});}},120);};
  if($("#bhLk"))$("#bhLk").onclick=async()=>{if(!khoUi.ds)await khoNap();await lkChoBh(p);};
  if($("#bhMls"))$("#bhMls").onclick=()=>mayLsMo((String(p.imei||"").replace(/\s/g,"").match(/\d{15}/)||[""])[0],p.sn);
  if($("#bhVLai"))$("#bhVLai").onclick=()=>{bhUi.sua={loai:"sua",goc:p.goc||p.id,sdt:p.sdt,ten:p.ten,may:p.may,imei:p.imei,sn:p.sn,sua:"Bảo hành lại: "+String(p.sua||"").replace(/^Bảo hành lại: /,""),ngay:bhHom(),gio:bhGioNay(),han:"",het:p.het,che:p.che,tien:0};bhUi.cho=[];secBh();scrollTo(0,0);};
  if($("#bhVHuy"))$("#bhVHuy").onclick=async()=>{try{bhUi.xem=(await api({act:"bh-huy",id:p.id,lai:1})).p;bhUi.ds=null;toast("Phiếu có hiệu lực lại.");secBh();}catch(e){toast(e.message,1);}};
  $("#bhVSua").onclick=()=>{bhUi.sua=Object.assign({},p);secBh();scrollTo(0,0);};
  const khoa=so||String(p.imei||"").replace(/\s/g,"").slice(0,15);
  if(khoa)api({act:"bh-ds",q:khoa}).then(j=>{const L=j.ds.filter(r=>r.id!==p.id&&(so?r.sdt===so:String(r.imei||"").replace(/\s/g,"").startsWith(khoa)));if(!L.length||!$("#bhVLs")||bhUi.xem!==p)return;
    $("#bhVLs").innerHTML=`<div class="bh-v"><div class="bh-v-t">Các lần khác của ${so?"số này":"máy này"} (${L.length})</div><div class="bh-ls">${L.map(r=>`<button type="button" data-lid="${r.id}"><b>${esc(r.may||"Máy")}</b> · ${esc(r.sua||"")}<small>${esc(bhNgDep(r.ngay)||"?")}${r.gio?" "+esc(r.gio):""} · ${esc(r.goc===p.id?"bảo hành lại của phiếu này":r.id===p.goc?"phiếu gốc":bhTT(r)[1])}</small></button>`).join("")}</div></div>`;
    $("#bhVLs").onclick=e=>{const b=e.target.closest("[data-lid]");if(!b)return;const r=L.find(x=>x.id===+b.dataset.lid);if(r){bhUi.xem=r;secBh();scrollTo(0,0);}};}).catch(()=>{});}
