/* 2/1/2027 Cho cửa hàng khác mượn phần mềm quản lý (anh Hiếu: "tôi là chủ luôn, tôi cấp quyền tk cho cửa hàng khác").
   Máy chủ: khối "Cửa hàng khác mượn phần mềm" trong _worker.js. Cửa hàng đăng nhập bằng số điện thoại, AI.tiem = {id,ten,sdt,q}; laChu() vẫn đúng với kho, doanh thu, bảo hành của chính họ,
   các mục của web Trung Hieu Store (giá, trang, thống kê, nhân viên, sao lưu) thì ẩn. AI.xem = chủ web đang xem số liệu một cửa hàng, chỉ đọc. */
const TMQ=[["kho","Kho máy, linh kiện","Nhập máy, quét IMEI, giá nhập, bán máy"],["dt","Doanh thu","Lời, thu chi, chi phí cố định"],["bh","Bảo hành, phiếu sửa","Nhập phiếu, in, tìm theo số điện thoại, IMEI"]];
const tmQs=()=>AI.xem?"&xem="+AI.tiem.id:"";
const tmLuc=t=>t?new Date(t).toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"}):"";
document.head.insertAdjacentHTML("beforeend",`<style>
.login .dk{display:block;width:100%;margin-top:14px;background:none;border:0;color:var(--orn,#ea580c);font-weight:700;font-size:15px;padding:10px;cursor:pointer}
.login input+input{margin-top:10px}.login .xong{text-align:left;line-height:1.55;font-size:15px}
.tm-xem{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;background:#eff4ff;color:#1e3a8a;border:1px solid #c7d7fe;border-radius:12px;padding:8px 12px;margin:8px 12px;font-size:14px}
.tm-xem button{border:0;border-radius:999px;background:#2563eb;color:#fff;font-weight:700;font-size:13px;padding:7px 14px;cursor:pointer}
.tm-cho{border-color:#fdba74!important}.tm-gg{font-size:13px;color:var(--mu);line-height:1.5}.tm-gg a{color:#2563eb;font-weight:600}.tm-gg .lo{color:var(--rd)}
.nv-tt .tm-cho-n{align-self:flex-start;font-size:12px;font-weight:700;color:#9a3412;background:#ffedd5;border-radius:999px;padding:3px 9px}
body.tm .top a[href="/"],body.tm #pcBar>.pc-ph>a,body.tm [data-v="web"],body.tm .kho-gg2,body.tm #khoGg,body.tm #bhXem,body.tm .pcn .mon b{display:none!important}
body.tm .pc-lg{pointer-events:none}body.tm .pcn .mon{pointer-events:none}
</style>`);

/* ---------- Đăng ký (chờ chủ web duyệt) ---------- */
function tmDk(){const o=document.querySelector(".login");if(!o)return;
  o.innerHTML=`<img src="/logo-mark.png" alt=""><h1>Đăng ký cho cửa hàng</h1><p>Quản lý kho máy, doanh thu, bảo hành</p>
  <form id="dkf"><input id="dkT" placeholder="Tên cửa hàng" maxlength="60" autocomplete="organization"><input id="dkC" placeholder="Tên chủ cửa hàng" maxlength="60" autocomplete="name"><input id="dkS" type="tel" inputmode="tel" placeholder="Số điện thoại (dùng để đăng nhập)" maxlength="15" autocomplete="username"><input id="dkP" type="password" placeholder="Mật khẩu, ít nhất 8 ký tự" maxlength="60" autocomplete="new-password"><input id="dkP2" type="password" placeholder="Gõ lại mật khẩu" maxlength="60" autocomplete="new-password"><button class="btn">Gửi đăng ký</button><div class="err" role="alert"></div></form><button class="dk" type="button" id="dkL">‹ Đã có tài khoản, đăng nhập</button>`;
  $("#dkL").onclick=()=>loginView();
  $("#dkf").onsubmit=async e=>{e.preventDefault();const v=i=>$(i).value.trim(),er=o.querySelector(".err"),b=o.querySelector(".btn");er.textContent="";
    if(!v("#dkT"))return er.textContent="Nhập tên cửa hàng";if(!/^(0|84|\+84)\d{9}$/.test(v("#dkS").replace(/[\s.-]/g,"")))return er.textContent="Số điện thoại chưa đúng: 10 số, bắt đầu bằng 0";
    if(v("#dkP").length<8)return er.textContent="Mật khẩu từ 8 ký tự";if(v("#dkP")!==v("#dkP2"))return er.textContent="Hai lần gõ mật khẩu chưa giống nhau";
    b.disabled=true;PW="";try{await api({act:"tiem-dk",ten:v("#dkT"),chu:v("#dkC"),sdt:v("#dkS"),pw:v("#dkP")});
      o.innerHTML=`<img src="/logo-mark.png" alt=""><h1>Đã gửi đăng ký</h1><p class="xong">Tài khoản đang chờ duyệt. Duyệt xong, đăng nhập bằng số điện thoại và mật khẩu vừa đặt.</p><button class="btn" id="dkL">Về trang đăng nhập</button>`;$("#dkL").onclick=()=>loginView();
    }catch(x){er.textContent=x.message;b.disabled=false;}};
  $("#dkT").focus();}

/* ---------- Chủ web: danh sách cửa hàng ---------- */
let TM=null;
function secCh(){$("#sub").innerHTML="";const w=$("#main");w.onclick=w.onchange=w.oninput=null;if(ui.tmF)return tmForm();
  w.innerHTML=`<div class="pg nha"><div class="loading"><i></i>Đang tải…</div></div>`;
  api({act:"tiem-ds"}).then(j=>{if(ui.sec!=="ch"||ui.tmF)return;TM=j;tmVe();}).catch(e=>{if(ui.sec==="ch")w.innerHTML=`<div class="pg"><p class="note">${esc(e.message)}</p></div>`;});}
function tmVe(){const w=$("#main"),L=TM.ds,gg=x=>!TM.noi?"":x.gg.err?`<span class="lo">Lần ghi Google Drive gần nhất lỗi: ${esc(x.gg.err)}</span>`:x.gg.luc?`Google Drive cập nhật ${tmLuc(x.gg.luc)}`:"Chưa có gì trên Google Drive";
  w.innerHTML=`<div class="pg nha"><div class="nv-dau"><div><h2>Cửa hàng khác</h2><p class="mu" style="margin:2px 0 0">Mỗi cửa hàng một tài khoản, số liệu riêng.</p></div><button class="btn" data-moi="1">＋ Tạo</button></div>
  ${TM.noi||THU?"":`<button class="kinh nv-mo" data-noi="1"><span class="ic">${SV.web}</span><span><b>Nối Google Drive</b><small>Nối rồi thì số liệu từng cửa hàng mới tự lưu sang Drive, Sheet</small></span><i>›</i></button>`}
  ${L.map(x=>{const cho=x.tt==="cho",kh=x.tt==="khoa";return `<div class="kinh nv-the${kh?" khoa":""}${cho?" tm-cho":""}"><div class="nv-tt"><span class="nv-av">${esc(x.ten.slice(0,1).toUpperCase())}</span><div><b>${esc(x.ten)}</b><small>${esc(x.chu?x.chu+" · ":"")}<a href="tel:${esc(x.sdt)}">${esc(x.sdt)}</a></small>${cho?`<span class="tm-cho-n">Chờ duyệt, gửi lúc ${tmLuc(x.tao)}</span>`:`<small>${kh?"Đang khoá":x.dn?"Đăng nhập gần nhất "+tmLuc(x.dn):"Chưa đăng nhập lần nào"}</small>`}</div></div>
    ${cho?`<p class="tm-gg" style="margin:0">Gọi số này hỏi lại trước khi duyệt, phòng người khác đăng ký bằng số của họ.</p><div class="nv-nut" style="grid-template-columns:2fr 1fr"><button data-mo="${x.id}" class="on">Duyệt cho dùng</button><button data-xoa="${x.id}" class="do">Từ chối</button></div>`
    :`<div class="nv-q">${x.q.map(k=>`<span>${esc(TMQ.find(z=>z[0]===k)[1])}</span>`).join("")}</div><div class="tm-gg">${gg(x)}${x.gg.sh?` · <a href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(x.gg.sh)}" target="_blank" rel="noopener">Mở Sheet</a>`:""}${x.gg.th?` · <a href="https://drive.google.com/drive/folders/${encodeURIComponent(x.gg.th)}" target="_blank" rel="noopener">Mở thư mục</a>`:""}</div>
    <div class="nv-nut nv4"><button data-xem="${x.id}">Xem số liệu</button><button data-sua="${x.id}">Sửa</button><button data-day="${x.id}"${TM.noi?"":" disabled"}>Lưu Drive</button><button data-${kh?"mo":"khoa"}="${x.id}" class="${kh?"on":"do"}">${kh?"Mở khoá":"Khoá"}</button></div>`}</div>`;}).join("")
  ||`<div class="kinh nha-app"><b>Chưa có cửa hàng nào</b><p>Bấm ＋ Tạo để làm sẵn tài khoản rồi gửi họ. Hoặc họ tự mở apple49.id.vn/quan-tri, bấm “Đăng ký cho cửa hàng”, anh duyệt ở đây.</p></div>`}</div>`;
  const goi=async(b,body,chu)=>{b.disabled=true;try{TM=await api(body);tmVe();if(chu)toast(chu);}catch(e){toast(e.message,1);b.disabled=false;if(body.act==="tiem-day")secCh();}};
  w.onclick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,x=L.find(z=>z.id===(d.mo||d.khoa||d.xoa||d.day||d.xem));
    if(d.moi||d.sua){ui.tmF=d.sua||"moi";tmForm();w.scrollTop=0;return;}
    if(d.noi){ui.sec="sl";return render();}
    if(d.xem){sessionStorage.setItem("xemTiem",d.xem);location.reload();return;}
    if(d.mo)return goi(b,{act:"tiem-tt",id:d.mo,mo:true},x.tt==="cho"?"Đã duyệt "+x.ten+". Họ đăng nhập được rồi.":"Đã mở khoá "+x.ten);
    if(d.khoa){if(await hoi("Khoá "+x.ten+"? Máy đang đăng nhập bị thoát ngay, số liệu vẫn giữ nguyên.",{nut:"Khoá"}))goi(b,{act:"tiem-tt",id:d.khoa,mo:false},"Đã khoá "+x.ten);return;}
    if(d.xoa){if(await hoi("Từ chối và xoá đăng ký của "+x.ten+"?",{nut:"Từ chối"}))goi(b,{act:"tiem-xoa",id:d.xoa},"Đã xoá đăng ký");return;}
    if(d.day){b.textContent="Đang lưu…";return goi(b,{act:"tiem-day",id:d.day},"Đã lưu sang Google Drive");}};}
function tmForm(){const w=$("#main"),x=ui.tmF==="moi"?null:TM?.ds.find(z=>z.id===ui.tmF);if(ui.tmF!=="moi"&&!x){ui.tmF=null;return secCh();}
  const q=new Set(x?x.q:TMQ.map(z=>z[0])),o=(id,ten,v,them="")=>`<label class="fld"><span>${ten}</span><input id="${id}" value="${esc(v||"")}" autocomplete="off" ${them}></label>`;
  w.innerHTML=`<div class="pg nha"><button class="btn sec sm" data-lui="1" style="align-self:flex-start">‹ Danh sách cửa hàng</button><h2 style="margin:0">${x?"Sửa "+esc(x.ten):"Tạo tài khoản cửa hàng"}</h2>
  <div class="kinh nv-form">${o("tmT","Tên cửa hàng",x?.ten,'maxlength="60"')}${o("tmC","Tên chủ cửa hàng",x?.chu,'maxlength="60"')}${o("tmS","Số điện thoại (họ dùng để đăng nhập)",x?.sdt,'type="text" inputmode="tel" maxlength="15"')}${o("tmP",x?"Mật khẩu mới (để trống nếu giữ nguyên)":"Mật khẩu (ít nhất 8 ký tự)","",'type="text" autocapitalize="none" maxlength="60"')}</div>
  <h3 class="nha-h">Được dùng những mục</h3><div class="kinh nv-form">${TMQ.map(([k,n,m])=>`<label class="nv-ck"><input type="checkbox" value="${k}"${q.has(k)?" checked":""}><span><b>${n}</b><small>${m}</small></span></label>`).join("")}</div>
  <button class="btn" id="tmOk" style="align-self:stretch;padding:13px">${x?"Lưu thay đổi":"Tạo tài khoản"}</button></div>`;
  w.onclick=e=>{if(e.target.closest("[data-lui]")){ui.tmF=null;secCh();}};
  $("#tmOk").onclick=async()=>{const b=$("#tmOk"),v=i=>$(i).value.trim();b.disabled=true;
    try{TM=await api({act:"tiem-luu",...(x?{id:x.id}:{}),ten:v("#tmT"),chu:v("#tmC"),sdt:v("#tmS"),pw:v("#tmP"),q:[...w.querySelectorAll(".nv-ck input:checked")].map(i=>i.value)});ui.tmF=null;tmVe();toast(x?"Đã lưu":"Đã tạo tài khoản. Gửi họ số điện thoại và mật khẩu này để đăng nhập.");}
    catch(e){toast(e.message,1);b.disabled=false;}};}

/* ---------- Phía cửa hàng ---------- */
function secTktm(){$("#sub").innerHTML="";const w=$("#main"),t=AI.tiem;w.onclick=null;
  w.innerHTML=`<div class="pg nha"><div class="kinh nv-the"><div class="nv-tt"><span class="nv-av">${esc(t.ten.slice(0,1).toUpperCase())}</span><div><b>${esc(t.ten)}</b><small>${esc([t.chu,"đăng nhập bằng số "+t.sdt].filter(Boolean).join(" · "))}</small></div></div>
  <div class="nv-q">${t.q.map(k=>`<span>${esc((TMQ.find(z=>z[0]===k)||[,k])[1])}</span>`).join("")}</div></div>${AI.xem?"":`<button class="btn sec" id="tmMk">Đổi mật khẩu</button>`}</div>`;
  if($("#tmMk"))$("#tmMk").onclick=doiMk;}
const tmThoat=()=>{sessionStorage.removeItem("xemTiem");location.reload();};
/* gọi khi vào trang: khung máy tính (pc.js) ghi tên cửa hàng, ô "Khách vào web" đổi thành số máy đã bán */
let tmDa=false;
function tmVao(){if(!AI.tiem||tmDa)return;tmDa=true;document.body.classList.add("tm");if(typeof pcKhung!=="function")return;
  const k0=pcKhung;pcKhung=function(){k0();const b=document.querySelector(".pc-lg b"),q=$("#gq");if(b)b.textContent=AI.tiem.ten;if(q)q.placeholder="Tìm máy, IMEI trong kho (Ctrl K)";};
  pcGia=()=>null;
  const n0=pcNha;pcNha=function(){n0();const o=document.querySelector('.pcn .o[data-go="tk"]');if(o){o.dataset.go="kho";o.querySelector("small").textContent="Bán tháng này";}};
  const v0=pcVe;pcVe=function(){v0();const e=document.getElementById("sKh");if(e){e.textContent=tmBanThang()+" máy";document.getElementById("sKh2").textContent="";}};}
const tmBanThang=()=>khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&(p.bn?.ngay||"").startsWith(hnay().slice(0,7))).length;
