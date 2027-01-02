/* Quản trị trên máy tính (từ 1100px): cột nút bên trái, thanh trên có ô tìm ở giữa, trang Hôm nay ba cột.
   2/1/2027 anh Hiếu gửi video bảng điều khiển FleetX, muốn bản máy tính giống vậy. Điện thoại không đổi gì.
   Nạp sau đoạn mã chính của index.html: chỉ bọc thêm render, secNha, loginView; dữ liệu và các mục khác dùng chung. */
const PC_MQ=matchMedia("(min-width:1100px)");
const pcUi={id:0,z:1,x:0,y:0,lk:false,ds:"con",ky:hnay().slice(8)<="07"?"tuan":"thang"/* đầu tháng đường lời chưa có gì để xem */,cb:false,bao:false,hien:false};
const pcI=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PC_IC={len:'<path d="M7 17 17 7M9 7h8v8"/>',cham:'<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',lui:'<path d="m14.5 6-6 6 6 6"/>',toi:'<path d="m9.500 6 6 6-6 6"/>',lai:'<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 4v4.500h-4.500"/>',tru:'<path d="M6 12h12"/>',cong:'<path d="M12 6v12M6 12h12"/>',
  tach:'<rect x="9" y="7" width="6" height="10" rx="1.500"/><path d="M5 8V5h3M19 8V5h-3M5 16v3h3M19 16v3h-3"/>',may:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',cot:'<path d="M5 20V11M12 20V5M19 20v-6"/>',duong:'<path d="M5 19c0-6 7-4 7-9s3-5 7-5"/><circle cx="5" cy="19" r="1.800"/><circle cx="19" cy="5" r="1.800"/>',tien:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.600"/>',vi:'<path d="M4 7.500A2.500 2.500 0 0 1 6.500 5H17v3.500"/><rect x="4" y="8" width="16" height="11" rx="2.500"/><path d="M15.500 13.500h1"/>',
  nguoi:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>',hop:'<path d="M3 7.500 12 3l9 4.500-9 4.500z"/><path d="M3 7.500v9L12 21l9-4.500v-9"/><path d="M12 12v9"/>',pin:'<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21.500 11v3M6 11v3M9.500 11v3"/>',the:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>',lich:'<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.500 2.700 3.800 5.700 3.800 9s-1.300 6.300-3.800 9c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3z"/>',
  dat:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',chuong:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',mat:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',an:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><path d="M4 4l16 16"/>',tai:'<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>',loi:'<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>'};
const pcT=v=>khoUi.an?"•••":khoT(v),pcD=v=>khoUi.an?"•••":v?khoDau(v):"0đ";

/* ---------- Khung: cột nút, thanh trên ---------- */
const pcMuc=()=>{const co=new Set([...tabsCo().map(t=>t[0]),...menuCo().map(t=>t[0])]),ic=k=>(TABS.find(t=>t[0]===k)||[])[2]||MENU_IC[k];
  return [["nha","Hôm nay"],["kho","Kho máy, linh kiện"],["mua","Bán máy"],["bh","Bảo hành"],["dt","Doanh thu"],["gia","Sửa giá"],["thu","Thu máy"],["tk","Khách vào web"]].filter(([k])=>co.has(k)).map(([k,n])=>[k,n,ic(k)]);};
function pcBo(){document.body.classList.remove("pc","pc-nha");for(const i of ["pcRay","pcBar"])document.getElementById(i)?.remove();}
function pcKhung(){const B=document.body;document.getElementById("pcRay")?.remove();document.getElementById("pcBar")?.remove();B.classList.add("pc");B.classList.toggle("pc-nha",ui.sec==="nha"&&laChu());
  const M=pcMuc(),dang=M.some(m=>m[0]===ui.sec)?ui.sec:"",cai=matchMedia("(display-mode: standalone)").matches;
  B.insertAdjacentHTML("beforeend",`<nav id="pcRay" aria-label="Các mục"><i class="vet" aria-hidden="true"></i>
   <div>${M.map(([k,n,ic])=>`<button data-k="${k}" data-ten="${n}" aria-label="${n}"${k===dang?' aria-current="page"':""}>${pcI(ic)}</button>`).join("")}</div>
   <div><button data-k="them" data-ten="Cài đặt, mục khác" aria-label="Cài đặt, mục khác"${dang?"":' aria-current="page"'}>${pcI(PC_IC.dat)}</button><button data-k="ra" data-ten="Đăng xuất" aria-label="Đăng xuất">${pcI(MENU_IC.lo)}</button></div></nav>
  <header id="pcBar"><a class="pc-lg" href="/" target="_blank" title="Xem web"><img src="/logo-mark.png" alt=""><b>TrungHieuStore</b></a>
   <div class="pc-tim" id="pcTim">${laChu()?`<button id="pcNhap" title="Nhập máy vào kho">${pcI(PC_IC.cong)}<span>Nhập máy</span></button>`:""}</div>
   <div class="pc-ph">${cai?"":`<button id="pcCai" class="chu">${pcI(PC_IC.tai)}<span>Cài vào máy tính</span></button>`}${laChu()?`<button id="pcMat" aria-pressed="${khoUi.an}" title="${khoUi.an?"Hiện số tiền":"Che số tiền"}" aria-label="${khoUi.an?"Hiện số tiền":"Che số tiền"}">${pcI(khoUi.an?PC_IC.an:PC_IC.mat)}</button><button id="pcChuong" title="Cần xử lý" aria-label="Cần để ý" aria-expanded="false">${pcI(PC_IC.chuong)}<em id="sDyN"></em></button>`:""}<a href="/" target="_blank" title="Xem web" aria-label="Xem web">${pcI(PC_IC.web)}</a></div>
   <section id="pcBao" hidden><h3>Cần xử lý</h3><div class="nha-ds nha-dy" id="sDy"><p class="mu">Đang xem…</p></div></section></header>`);
  /* ô tìm của trang chính dời lên thanh trên, vẫn là ô cũ nên cách tìm giữ nguyên */
  const g=document.querySelector("#app .gtim"),r=document.querySelector("#app .gres"),t=$("#pcTim");if(g){g.hidden=false;t.prepend(g);t.append(r);$("#gq").placeholder="Tìm máy, IMEI, giá sửa (Ctrl K)";}
  pcVet();
  $("#pcRay").onclick=async e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;
    if(k==="them"){$("#tabs [data-tab=them]").click();return;}
    if(k==="ra"){if(await hoi("Đăng xuất khỏi trang quản trị?",{nut:"Đăng xuất"}))$("#them [data-lo]").click();return;}
    if(k==="kho"){khoUi.xem=0;khoUi.lkXem=0;}ui.sec=k;render();};
  if(!cai)$("#pcCai").onclick=pcCai;
  if(!laChu())return;
  $("#pcNhap").onclick=()=>{ui.sec="kho";khoUi.tab="may";khoUi.kt="may";khoUi.lkXem=0;khoUi.sua=khoMoBan(khoTrong({}));khoUi.xem=0;khoUi.ct=false;khoUi.tin="";khoUi.cho=[];render();};
  $("#pcMat").onclick=()=>{khoUi.an=!khoUi.an;localStorage.setItem("khoAn",khoUi.an?"1":"0");render();};
  $("#pcChuong").onclick=()=>{if(ui.sec!=="nha"){pcUi.bao=true;ui.sec="nha";return render();}pcBaoMo($("#pcBao").hidden);};}
/* ô cam trượt tới mục vừa bấm; lần đầu mở thì các nút hiện lần lượt, chữ trong ô tìm tự gõ */
function pcVet(){const R=$("#pcRay"),v=R.querySelector(".vet"),b=R.querySelector("[aria-current]");if(!b){v.hidden=true;return;}
  const a=R.getBoundingClientRect(),c=b.getBoundingClientRect(),y=c.top-a.top,x=c.left-a.left;v.style.cssText=`width:${c.width}px;height:${c.height}px;transform:translate3d(${x}px,${y}px,0)`;
  if(pcUi.vet!=null&&Math.abs(pcUi.vet-y)>2){huA(v,[{transform:`translate3d(${x}px,${pcUi.vet}px,0)`},{transform:`translate3d(${x}px,${y}px,0)`}],460,0,HU_IO);huA(b,[{color:"#17181b"},{color:"#17181b",offset:.45},{color:"#fff"}],460);}
  const dau=pcUi.vet==null;pcUi.vet=y;if(!dau||!huOn())return;
  huA(v,[{opacity:0},{opacity:1}],420,60);huLan(R.querySelectorAll("button"),{y:10,s:.86,ms:520,cho:60,buoc:55});huLan(document.querySelectorAll(".pc-lg,#pcTim"),{y:-8,ms:600,buoc:90});huLan(document.querySelectorAll(".pc-ph>*"),{x:14,ms:520,cho:320,buoc:70});
  const q=$("#gq"),t=q?.placeholder||"";let i=0;if(!q)return;q.placeholder="";const go=setInterval(()=>{i++;q.placeholder=document.activeElement===q?t:t.slice(0,i);if(i>=t.length||document.activeElement===q){q.placeholder=t;clearInterval(go);}},32);}
addEventListener("resize",()=>{const v=document.querySelector("#pcRay .vet");if(v&&!v.hidden)pcVet();});
function pcBaoMo(mo){const b=$("#pcBao");if(!b)return;if(mo&&b.hidden){b.hidden=false;huA(b,[{opacity:0,transform:"translate3d(0,-10px,0) scale(.97)"},{opacity:1,transform:"none"}],300);}b.hidden=!mo;$("#pcChuong").setAttribute("aria-expanded",mo);}
async function pcCai(){if(window.__qtCai){const c=window.__qtCai;c.prompt();try{if((await c.userChoice).outcome==="accepted"){window.__qtCai=null;toast("Đã cài. Tìm “THS Quản trị” ở màn hình nền hoặc menu Start.");}}catch(e){}return;}
  hoi("Mở trang này bằng Chrome hoặc Edge, bấm biểu tượng cài đặt ở cuối thanh địa chỉ rồi chọn Cài đặt. Nếu đã cài rồi, mở “THS Quản trị” trong menu Start.",{nut:"Đã hiểu"});}

/* Doanh thu: gom lịch từng ngày và các khoản của ngày vào cột phải */
{const d0=khoDt;khoDt=function(){const r=d0.apply(this,arguments),g=$("#main>.pg.dt2"),L=g&&[...g.querySelectorAll(":scope>.dt-h,:scope>.dt-lich,:scope>.dt-ct")];
  if(L?.length){const o=document.createElement("div");o.className="dt-phai";L[0].before(o);o.append(...L);}return r;};}

/* ---------- Hôm nay, ba cột ---------- */
const pcSk=(n,c="")=>Array.from({length:n},()=>`<i class="sk ${c}"></i>`).join("");
function pcNha(){const m=$("#main"),d=new Date(),thu=["Chủ nhật","Thứ hai","Thứ ba","Thứ tư","Thứ năm","Thứ sáu","Thứ bảy"][d.getDay()];
  const o=(k,ic,ten,id,go)=>`<button class="o" data-go="${go}"><span><i>${pcI(PC_IC[ic])}</i><i class="mt">${pcI(PC_IC.len)}</i></span><small>${ten}</small><b id="${id}"><i class="sk"></i></b><em id="${id}2"></em></button>`;
  m.innerHTML=`<div class="pcn${pcUi.hien?"":" moi"}"><header class="pcd"><h2><span><b>Tiệm</b> <svg viewBox="0 0 60 14" aria-hidden="true"><path pathLength="1" d="M2 7h54"/><path pathLength="1" d="M50 2l6 5-6 5"/></svg></span><b>hôm nay</b><small>${thu}, ${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}</small></h2><div id="pcViec"></div></header><div class="c1">
    <div class="o4">${o(0,"loi","Lời hôm nay","pcLoi","dt")}${o(1,"vi","Tiền về tài khoản","pcMatT","dt")}${o(2,"hop","Vốn tồn kho","pcVon","kho")}${o(3,"nguoi","Khách vào web","sKh","tk")}</div>
    <section class="k" id="pcTin"><div class="kd"><i>${pcI(PC_IC.may)}</i><h3>Thông tin máy</h3></div>${pcSk(7,"d")}</section></div>
   <div class="c2"><section id="pcSan">${pcSk(1,"to")}</section>
    <div class="d2"><section class="k" id="pcMang">${pcSk(1,"to")}</section><section class="k" id="pcDuong">${pcSk(1,"to")}</section></div></div>
   <section class="k c3" id="pcDs">${pcSk(5,"the")}</section></div>`;
  pcUi.hu=!pcUi.hien?1:huDoi?.5:0;if(pcUi.hu<1||!huOn())return;
  const [a,b]=m.querySelectorAll(".pcd h2 b"),[v1,v2]=m.querySelectorAll(".pcd h2 path"),ve=(p,c,ms)=>huA(p,[{strokeDasharray:"1 1",strokeDashoffset:1,opacity:0},{opacity:1,offset:.08},{strokeDasharray:"1 1",strokeDashoffset:0,opacity:1}],ms,c,HU_IO);
  huGo(a,{cho:260,buoc:75});ve(v1,560,420);ve(v2,900,200);huGo(b,{cho:700,buoc:60});huA(m.querySelector(".pcd h2 small"),[{opacity:0},{opacity:1}],500,1150);}
/* mã vạch Code 128 từ IMEI hay SN: súng quét ở quầy đọc được thẳng trên màn hình */
const PC_128="212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232".match(/.{6}/g);
function pcVach(s){if(!s)return "";const c=[];let i=0;
  if(/^\d{2,}$/.test(s)){c.push(105);for(;i+1<s.length;i+=2)c.push(+s.slice(i,i+2));if(i<s.length)c.push(100,s.charCodeAt(i)-32);}
  else{c.push(104);for(const k of s){const v=k.charCodeAt(0)-32;if(v<0||v>94)return "";c.push(v);}}
  c.push(c.reduce((t,v,j)=>t+v*(j||1),0)%103);let x=10,h="";
  for(const w of [...c.map(v=>PC_128[v]),"2331112"])[...w].forEach((n,j)=>{if(!(j%2))h+=`M${x} 0h${n}v40h-${n}z`;x+=+n;});
  return `<svg class="vach" viewBox="0 0 ${x+10} 40" preserveAspectRatio="none" role="img" aria-label="Mã vạch ${esc(s)}"><path d="${h}"/></svg>`;}
const pcCon=()=>khoHang().slice().sort((a,b)=>(b.gn==null)-(a.gn==null)||(a.ngn||"9").localeCompare(b.ngn||"9")||a.id-b.id);
const pcBan=()=>khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&p.bn).sort((a,b)=>(b.bn.ngay||"").localeCompare(a.bn.ngay||"")||b.id-a.id).slice(0,40);
const pcL=()=>pcUi.ds==="ban"?pcBan():pcCon();
const pcMay=()=>{const L=pcL();return L.find(p=>p.id===pcUi.id)||L[0]||null;};
/* đời máy trong bộ ảnh linh kiện: mã thư mục và màu, dùng cho mặt trước, mặt lưng, từng món */
const pcDoi=p=>{const o=p?.n&&mmMods(p.b).find(x=>x.n===p.n);return o?.a?{a:o.a,c:p.ma||o.mau?.[0]?.[0]||""}:null;};
const pcTt=p=>{const w=khoWeb(p),n=khoNgay(p);return p.tt==="ban"?["Bán "+khoDM(p.bn.ngay),"xa"]:p.tt==="sua"?["Đang sửa","xd"]:n>LK_DONG?["Nằm "+n+" ngày","cam"]:w&&!w.ban&&!w.an?["Trên web","la"]:n===0?["Mới nhập","xa"]:["Còn hàng","xa"];};

function pcVeTin(doi){const el=$("#pcTin"),p=pcMay();if(!el)return;const maCu=el.querySelector("strong")?._huT||el.querySelector("strong")?.textContent||"";if(!p){el.innerHTML=`<div class="kd"><i>${pcI(PC_IC.may)}</i><h3>Thông tin máy</h3></div><p class="rong">Chưa có máy nào ở đây. Bấm Nhập máy ở thanh trên.</p>`;return;}
  const ban=p.tt==="ban",loi=khoLoi(p),w=khoWeb(p),n=khoNgay(p),lk=khoLk(p),loai=(KHO_LOAI.find(x=>x[0]===p.l)||[,"Máy"])[1],r=(ic,a,b,c="")=>`<div><span>${pcI(PC_IC[ic])}${a}</span><b class="${c}">${esc(b)}</b></div>`;
  el.innerHTML=`<div class="kd"><i>${pcI(PC_IC.may)}</i><h3>Thông tin máy</h3><button data-mo="${p.id}" title="Xem đủ thông tin" aria-label="Xem đủ thông tin">${pcI(PC_IC.len)}</button></div>
   <small class="ma">${p.im?"IMEI":p.sn?"Số SN":"IMEI"}</small><strong>${esc(p.im||p.sn||"Chưa ghi")}</strong>${pcVach(p.im||p.sn)}
   <div class="h2"><div><small>Giá nhập</small><b class="${p.gn==null?"cam":""}">${p.gn==null?"Chưa ghi":pcT(p.gn)}</b></div><div><small>Ngày nhập</small><b class="${p.ngn?"":"cam"}">${bhNgDep(p.ngn)||"Chưa ghi"}</b></div></div>
   <div class="h">${r("the","Loại",[loai,p.ngoai].filter(Boolean).join(", "))}${r("hop","Bản, màu",[p.t,p.mau].filter(Boolean).join(", ")||"Chưa ghi")}${r("pin","Pin",p.pin?p.pin+"%":"Chưa ghi")}${lk?r("tien","Vốn cả linh kiện",p.gn==null?"Chưa ghi":pcT(khoVon(p))):""}${r("web",ban?"Bán được":"Giá bán",ban?pcT(p.bn.p):(w?.p||p.gb)>0?khoT(w?.p||p.gb):"Chưa ghi")}${r("loi",ban?"Lời":"Lời dự kiến",loi==null?"Chưa tính được":pcD(loi),loi==null?"":loi<0?"do":"la")}${r("lich",ban?"Khách mua":"Trong kho",ban?(p.bn.ten||"Chưa ghi"):n==null?"Chưa ghi ngày":n?n+" ngày":"Nhập hôm nay")}</div>`;
  const k=doi?.4:pcUi.hu;if(!k||!huOn())return;const S=el.querySelector("strong"),t=S.textContent,tre=k===1?300:0;
  huGo(S,{cho:doi?80:tre,buoc:doi?14:k===1?42:16});
  huA(el.querySelector(".vach"),[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],700*Math.max(k,.7),tre+60,HU_IO);
  if(doi)huLan(el.querySelectorAll(".h b"),{x:12*(pcUi.huong||1),ms:420,buoc:32});else huLan(el.querySelectorAll(".h>div"),{x:-14,ms:560,cho:tre+220*k,buoc:85*k});}

/* sân khấu: ảnh thật mặt lưng và mặt trước đúng màu máy, phóng to, kéo, tách linh kiện */
const PC_MON=[["man","manzin","Màn hình"],["pin","pin","Pin"],["cam","cam","Camera"],["main","main","Main"],["sac","sac","Chân sạc"],["loa","loa","Loa"]];
function pcGia(p,s){for(const b of D.brands||[])for(const m of b.models)if(m.n===p.n&&m.sv[s]){const L=m.sv[s].map(t=>eff(`s|${m.n}|${s}|${t[0]}`,t[1])).filter(v=>v>0);return L.length?Math.min(...L):null;}return null;}
function pcVeSan(kieu){const el=$("#pcSan"),p=pcMay();if(!el)return;const cu=huOn()&&$("#pcKeo"),cao=cu?.offsetHeight||0,giaCu=el.querySelector(".gia b"),giaT=giaCu?._huT||giaCu?.textContent||"",tenCu=el.querySelector(".sd h3")?.textContent,soCu=[...el.querySelectorAll(".gia b")].map(b=>b._huT||b.textContent);
  let ma=null;if(kieu==="doi"&&cu){ma=cu.cloneNode(true);ma.removeAttribute("id");ma.classList.add("ma");ma.style.left=cu.offsetLeft+"px";ma.style.top=cu.offsetTop+"px";ma.style.width=cu.offsetWidth+"px";}if(!p){el.innerHTML=`<div class="sd"><i>${pcI(PC_IC.may)}</i><h3>Chưa có máy</h3></div><div class="san"><p class="rong">${pcUi.ds==="ban"?"Chưa bán máy nào.":"Kho đang trống."}</p></div>`;return;}
  const d=pcDoi(p),that=khoTh(p),rieng=that&&!that.startsWith("/bung/"),L=pcL(),i=L.indexOf(p),anh=s=>`<img src="${esc(s)}" alt="" draggable="false" onerror="this.remove()">`,A=`/bung/anh/${d?.a}/`;
  const gia=p.tt==="ban"?pcT(p.bn.p):(khoWeb(p)?.p||p.gb)>0?khoT(khoWeb(p)?.p||p.gb):"";
  el.innerHTML=`<div class="sd"><i>${pcI(PC_IC.may)}</i><h3>${esc(khoTen(p))}</h3><button data-mo="${p.id}">Xem đủ thông tin</button></div>
   <div class="san${pcUi.lk&&d?" tach":""}"><i class="qs" aria-hidden="true"></i><div class="may${d?"":" mot"}" id="pcKeo"${d?` role="button" tabindex="0" aria-label="${pcUi.lk?"Bấm để gom linh kiện lại":"Bấm để tách linh kiện"}"`:""}>${d?(rieng&&!pcUi.lk?`<img class="ch" src="${esc(that)}" alt="" draggable="false">`:anh(A+`lung-${d.c}.webp`))+anh(A+`man-${d.c}.webp`):that?anh(that):`<p class="rong">Máy này chưa có ảnh</p>`}</div>
    ${pcUi.lk&&d?PC_MON.map(([s,f,t],j)=>{const v=pcGia(p,s);return `<button class="mon m${j}" data-sua="${s}" title="Xem, sửa giá"><img src="${A+f}.webp" alt="" onerror="this.closest('.mon').remove()"><span>${t}<b>${v?"từ "+fmt(v):"Liên hệ"}</b></span></button>`;}).join(""):""}
    ${!pcUi.lk?`<button class="gia" data-mo="${p.id}" title="Xem đủ thông tin"><small>${p.tt==="ban"?"Bán được":"Giá bán"}</small><b class="${gia?"":"thieu"}">${gia||"Chưa ghi"}</b><small>Giá nhập</small><b class="${p.gn==null?"thieu":""}">${p.gn==null?"Chưa ghi":pcT(p.gn)}</b></button><button class="gia g2" data-mo="${p.id}" title="Xem đủ thông tin"><small>Ngày nhập</small><b class="${p.ngn?"":"thieu"}">${bhNgDep(p.ngn)||"Chưa ghi"}</b>${p.tt==="ban"?`<small>Ngày bán</small><b>${bhNgDep(p.bn.ngay)}</b>`:khoNgay(p)==null?"":`<small>Nằm kho</small><b>${khoNgay(p)?khoNgay(p)+" ngày":"Mới nhập"}</b>`}</button>`:""}</div>
   <div class="sn"><span class="cap"><button data-z="-1" aria-label="Thu nhỏ">${pcI(PC_IC.tru)}</button><button data-z="1" aria-label="Phóng to">${pcI(PC_IC.cong)}</button></span><button data-z="0">${pcI(PC_IC.lai)}Về như cũ</button><em>${L.length>1?"<span>Lăn chuột để đổi máy</span>":""}${i+1} / ${L.length} máy</em><span class="cap"><button data-buoc="-1" aria-label="Máy trước">${pcI(PC_IC.lui)}</button><button data-buoc="1" aria-label="Máy sau">${pcI(PC_IC.toi)}</button></span></div>`;
  pcKeo();pcSanVao(el,kieu,{ma,cao,giaT,tenCu,soCu});
  /* tải sẵn ảnh máy kế bên để bấm là có ngay */
  for(const q of [L[i+1],L[i-1]]){const e=q&&pcDoi(q);if(e)for(const s of ["lung","man"])new Image().src=`/bung/anh/${e.a}/${s}-${e.c}.webp`;}}
/* ảnh giải mã xong mới cho chạy, chờ nhiều nhất 0,35 giây */
const pcAnhXong=k=>Promise.race([Promise.all([...k.querySelectorAll("img")].map(x=>x.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,350))]);
async function pcSanVao(el,kieu,{ma,cao,giaT,tenCu,soCu}){const s=el.querySelector(".san"),k=$("#pcKeo"),gia=el.querySelector(".gia"),hu=pcUi.hu;if(!s||!k||!huOn()||!kieu&&!hu)return;
  if(kieu==="tach"||kieu==="gom"){if(cao&&cao!==k.offsetHeight)huA(k,[{scale:cao/k.offsetHeight},{scale:1}],620,0,HU_IO);if(kieu==="tach")pcMonBay(s,true);else huA(gia,[{opacity:0,transform:"translate3d(0,16px,0)"},{opacity:1,transform:"none"}],480,260);return;}
  const I=[...k.querySelectorAll("img")],h=pcUi.huong||1,tre=kieu?0:hu===1?200:0;if(ma){s.prepend(ma);const q=ma.animate([{opacity:1,translate:"0 0"},{opacity:.9,offset:.6},{opacity:0,translate:`0 ${-h*105}cqh`,scale:.86}],{duration:360,easing:"cubic-bezier(.55,0,.85,.45)",fill:"forwards"});q.onfinish=()=>ma.remove();setTimeout(()=>ma.remove(),900);}
  if(kieu){const t=el.querySelector(".sd h3");if(t.textContent!==tenCu)huA(t,[{opacity:0,transform:`translate3d(${h*14}px,0,0)`},{opacity:1,transform:"none"}],420);}
  k.style.opacity=0;if(gia&&!kieu)gia.style.opacity=0;await pcAnhXong(k);if(!k.isConnected)return;k.style.opacity="";if(gia)gia.style.opacity="";
  if(kieu){/* máy mới lao lên từ dưới như lướt TikTok, nảy nhẹ rồi đứng; quầng sáng loé sau lưng, vệt sáng quét qua */
    I.forEach((x,i)=>huA(x,[{opacity:0,translate:`0 ${h*85}cqh`,scale:.72,rotate:`${(i?7:-7)*h}deg`,easing:"cubic-bezier(.2,.8,.3,1)"},{opacity:1,offset:.3},{opacity:1,translate:`0 ${-h*3.5}cqh`,scale:1.06,rotate:`${(i?-1.5:1.5)*h}deg`,offset:.56,easing:"ease-in-out"},{opacity:1,translate:`0 ${h*1.2}cqh`,scale:.985,rotate:"0deg",offset:.78,easing:"ease-in-out"},{opacity:1,translate:"0 0",scale:1,rotate:"0deg"}],860,90+i*80,"linear"));
    const q=el.querySelector(".qs");huA(q,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.12)",offset:.42},{opacity:0,transform:"scale(1.3)"}],1050,140,"ease-out");}
  else{huA(k,[{scale:1.07},{scale:1}],1500*Math.max(hu,.6),tre);I.forEach((x,i)=>huA(x,[{opacity:0,translate:`${i?90:-90}px 0`},{opacity:1,translate:"0 0"}],1100*Math.max(hu,.6),tre+i*90));}
  if(gia){const b=gia.querySelector("b"),t=b.textContent;if(kieu)[...el.querySelectorAll(".gia")].forEach((g,i)=>{huA(g,[{scale:.94},{scale:1.03,offset:.5},{scale:1}],520,160+i*90,"ease-out");g.querySelectorAll("b").forEach(x=>{const v=x.textContent,cu=soCu[[...el.querySelectorAll(".gia b")].indexOf(x)]||"";
      if(/\d/.test(v))huSo(x,v,{tu:cu,cho:180,ms:430,vong:3,khi:()=>huA(x,[{scale:1},{scale:1.1,offset:.55},{scale:1}],560,0,"ease-out")});else huA(x,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],380,260);});});else{const g2=el.querySelector(".g2");huA(gia,[{opacity:0,transform:"translate3d(-18px,0,0)"},{opacity:1,transform:"none"}],560,tre+560*hu);huA(g2,[{opacity:0,transform:"translate3d(18px,0,0)"},{opacity:1,transform:"none"}],560,tre+660*hu);huSo(b,t,{tu:hu===1?"":t,cho:tre+300});}}
  if(!kieu)huLan(el.querySelectorAll(".sd>*,.sn>*"),{y:8,ms:460,cho:tre*.5,buoc:45*hu});}
/* tách: từng món bay từ giữa máy ra chỗ của nó; gom: bay ngược về */
function pcMonBay(s,ra){const g=s.getBoundingClientRect(),x0=g.left+g.width/2,y0=g.top+g.height/2;let c=null;
  s.querySelectorAll(".mon").forEach((m,i)=>{const b=m.getBoundingClientRect(),x=x0-b.left-b.width/2,y=y0-b.top-b.height/2,o={opacity:0,transform:`translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0) scale(.5)`},d={opacity:1,transform:"none"};
    c=m.animate(ra?[o,{opacity:1,offset:.55},d]:[d,o],{duration:ra?760:360,delay:ra?40+i*65:(5-i)*22,easing:ra?HU_E:"cubic-bezier(.5,0,.75,.3)",fill:ra?"backwards":"both"});});return c;}
function pcTach(){const s=document.querySelector("#pcSan .san");if(pcUi.bay)return;pcUi.z=1;pcUi.x=pcUi.y=0;
  const c=pcUi.lk&&s&&huOn()?pcMonBay(s,false):null,ve=()=>{pcUi.bay=0;pcUi.lk=!pcUi.lk;pcVeSan(pcUi.lk?"tach":"gom");};if(!c)return ve();pcUi.bay=1;setTimeout(ve,430);}
function pcDat(){const k=$("#pcKeo");if(k)k.style.transform=`translate(${pcUi.x}px,${pcUi.y}px) scale(${pcUi.z})`;}
function pcZoom(v){pcUi.z=v?Math.min(3,Math.max(.7,+(pcUi.z*(v>0?1.25:.8)).toFixed(3))):1;if(!v||pcUi.z<=1)pcUi.x=pcUi.y=0;pcDat();}
function pcKeo(){pcDat();const k=$("#pcKeo"),s=k?.parentNode;if(!k)return;let g=null;
  k.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pcUi.daKeo=0;k.click();}};let x0=0,y0=0;k.onpointerdown=e=>{pcUi.daKeo=0;x0=e.clientX;y0=e.clientY;if(pcUi.z<=1)return;g=[e.clientX-pcUi.x,e.clientY-pcUi.y];k.setPointerCapture(e.pointerId);k.classList.add("keo");};
  k.onpointermove=e=>{if(!g)return;if(Math.hypot(e.clientX-x0,e.clientY-y0)>5)pcUi.daKeo=1;pcUi.x=e.clientX-g[0];pcUi.y=e.clientY-g[1];pcDat();};
  k.onpointerup=k.onpointercancel=()=>{g=null;k.classList.remove("keo");};
  /* chuột đi tới đâu hai mặt máy nghiêng nhẹ theo, có chiều sâu */
  let cho=0;s.onpointermove=e=>{if(g||cho||e.pointerType==="touch")return;cho=requestAnimationFrame(()=>{cho=0;const r=s.getBoundingClientRect();k.style.setProperty("--px",((e.clientX-r.left)/r.width*2-1).toFixed(3));k.style.setProperty("--py",((e.clientY-r.top)/r.height*2-1).toFixed(3));});};
  s.onpointerleave=()=>{k.style.setProperty("--px",0);k.style.setProperty("--py",0);};
  /* lăn chuột trên ảnh: đổi máy như lướt TikTok, một cái là một máy; giữ Ctrl thì phóng to */
  s.onwheel=e=>{e.preventDefault();if(e.ctrlKey)return pcZoom(e.deltaY<0?1:-1);const t=performance.now(),d=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;/* chuột cảm ứng còn trôi thì chưa tính là lăn cái mới */const troi=t-(pcUi.lanT||0)<90&&Math.abs(d)<=(pcUi.lanD||0);pcUi.lanT=t;pcUi.lanD=Math.abs(d);if(Math.abs(d)<4||troi&&t-(pcUi.lan||0)<1100||t-(pcUi.lan||0)<420||pcUi.bay||pcL().length<2)return;pcUi.lan=t;pcBuoc(d>0?1:-1);};}
function pcChon(id){const L=pcL(),cu=pcMay();if(id===cu?.id)return;pcUi.huong=pcUi.buoc||(L.findIndex(p=>p.id===id)>=L.indexOf(cu)?1:-1);pcUi.id=id;pcUi.z=1;pcUi.x=pcUi.y=0;pcVeSan(pcUi.lk?"tach":"doi");pcVeTin(true);document.querySelectorAll("#pcDs [data-chon]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.chon===id));}
function pcBuoc(n){const L=pcL();if(!L.length)return;const i=Math.max(0,L.indexOf(pcMay()));pcUi.buoc=n;pcChon(L[(i+n+L.length)%L.length].id);pcUi.buoc=0;document.querySelector(`#pcDs .th[aria-pressed=true]`)?.scrollIntoView({block:"nearest",behavior:huOn()?"smooth":"auto"});}

const PC_KY=[["tuan","Tuần"],["thang","Tháng"],["nam","Năm"]];
const pcKyNut=()=>`<span class="ky">${PC_KY.map(([k,n])=>`<button data-ky="${k}" aria-pressed="${k===pcUi.ky}">${n}</button>`).join("")}</span>`;
function pcVeMang(doi){const el=$("#pcMang");if(!el)return;const cu=doi?[...el.querySelectorAll(".cots button")].map(b=>[+b.querySelector("i").dataset.h,b.querySelector("b")._huT||b.querySelector("b").textContent]):[];const K=khoKy(pcUi.ky,hnay()),M=KHO_MG.filter(x=>x[0]).map(([k,n])=>({k,n,c:khoTong(K.tu,K.den,{mg:k})})),mx=Math.max(1,...M.map(x=>(x.c.thu))),top=M.reduce((a,b)=>b.c.thu>a.c.thu?b:a);
  M.forEach(x=>x.h=x.c.thu>0?+Math.max(3,x.c.thu/mx*80).toFixed(1):0);
  el.innerHTML=`<div class="kd"><i>${pcI(PC_IC.cot)}</i><h3>Doanh thu</h3>${pcKyNut()}</div><div class="cots">${M.map(x=>`<button data-mg="${x.k}" class="${x===top&&x.c.thu>0?"nhat":""} g-${x.k}" title="${x.n}: thu ${pcT(x.c.thu)}, lời ${pcT(x.c.loi)}"><small>${x.n}</small><i data-h="${x.h}" style="transform:translate3d(${x.h-100}%,0,0)"></i><b>${pcT(Math.round(x.c.thu))}</b></button>`).join("")}</div>`;
  const k=doi?.5:pcUi.hu;if(!k||!huOn())return;const tre=k===1?420:0;
  const T=pcUi.soCot||(pcUi.soCot={});el.querySelectorAll(".cots button").forEach((b,i)=>{const c=b.querySelector("i"),s=b.querySelector("b"),t=s.textContent,y=100-M[i].h,y0=100-(cu[i]?.[0]||0),kh=b.dataset.mg;if(y!==y0)c.style.transform=`translate3d(${-y0}%,0,0)`;
    /* cột mọc đúng lúc số của nó chạy */
    huSo(s,t,{tu:doi?cu[i]?.[1]||"":k===1?"":T[kh]||"",cho:tre,khi:lan=>{c.style.transform=`translate3d(${-y}%,0,0)`;if(y!==y0)huA(c,[{transform:`translate3d(${-y0}%,0,0)`},{transform:`translate3d(${-y}%,0,0)`}],lan?560:620,lan?0:i*70);}});T[kh]=t;});}
function pcVeDuong(doi){const el=$("#pcDuong");if(!el)return;const soCu=$("#pcDSo")?._huT||$("#pcDSo")?.textContent||"";const nay=hnay(),K=khoKy(pcUi.ky,nay),C=K.con.filter(c=>c.tu<=nay).map(c=>({...c,loi:khoTong(c.tu,c.den).loi||0}));let s=0;const A=C.map(c=>s+=c.loi),W=400,H=170,tr=14,du=30,n=K.con.length;
  const mx=Math.max(1,...A),mn=Math.min(0,...A),X=i=>18+(W-36)*i/Math.max(1,n-1),Y=v=>H-du-(H-du-tr-22)*(v-mn)/(mx-mn),P=A.map((v,i)=>[+X(i).toFixed(1),+Y(v).toFixed(1)]),d=dbCong(P),e=P[P.length-1];
  const ghim=C.map((c,i)=>({i,v:c.loi})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,3);
  el.innerHTML=`<div class="kd"><i>${pcI(PC_IC.duong)}</i><h3>Lời ${K.ten.toLowerCase()}</h3><b class="${s<0?"do":"la"}" id="pcDSo">${pcD(s)}</b></div><div class="bd"><svg class="ve" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f04e30" stop-opacity=".44"/><stop offset=".6" stop-color="#ffb08f" stop-opacity=".16"/><stop offset="1" stop-color="#f04e30" stop-opacity="0"/></linearGradient><linearGradient id="pcL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${Math.max(60,e[0])}" y2="0"><stop offset="0" stop-color="#ffb26b"/><stop offset=".5" stop-color="#ff7a50"/><stop offset="1" stop-color="#e63a1c"/></linearGradient><filter id="pcB" x="-5%" y="-40%" width="110%" height="190%"><feGaussianBlur stdDeviation="5"/></filter></defs>
   <path class="nen" d="M18 ${Y(0).toFixed(1)}H${W-18}"/><path d="${d}L${e[0]} ${H-du}L${P[0][0]} ${H-du}Z" fill="url(#pcG)"/><path class="ray" d="${d}" transform="translate(0 9)" filter="url(#pcB)"/><path class="duong" d="${d}"/></svg>
   ${ghim.map(x=>`<i class="ghim" style="left:${P[x.i][0]/W*100}%;top:${P[x.i][1]/H*100}%" title="${esc(C[x.i].dai)}: lời ${pcT(x.v)}"></i>`).join("")}<i class="cuoi" style="left:${e[0]/W*100}%;top:${e[1]/H*100}%"></i><i class="tro" hidden></i>
   ${K.con.map((c,i)=>n>12&&i%5&&i!==n-1||n>12&&i===n-2?"":`<small style="left:${X(i)/W*100}%">${esc(c.ten)}</small>`).join("")}</div><p id="pcDChu">${ghim.length?`Ngày lời nhiều nhất: ${esc(C[ghim[0].i].dai)}, ${pcT(ghim[0].v)}`:"Chưa có khoản lời nào."}</p>`;
  if(pcUi.ky==="nam"&&ghim.length)$("#pcDChu").textContent=`Tháng lời nhiều nhất: ${C[ghim[0].i].dai}, ${pcT(ghim[0].v)}`;
  {const k=doi?.5:pcUi.hu;if(k&&huOn()){const tre=k===1?520:60,ms=k===1?1400:850;huA(el.querySelector("svg.ve"),[{clipPath:"inset(-20px 100% -20px 0)"},{clipPath:"inset(-20px -2% -20px 0)"}],ms,tre,HU_IO);
    el.querySelectorAll(".ghim").forEach((g,i)=>huA(g,[{opacity:0,translate:"0 -18px"},{opacity:1,translate:"0 0"}],480,tre+ms*(P[ghim[i].i][0]/W)*.9+80));const b=$("#pcDSo");huSo(b,b.textContent,{tu:doi?soCu:k===1?"":b.textContent});
    huLan(el.querySelectorAll(".bd small"),{y:6,ms:360,cho:tre*.6,buoc:40});}}
  const bd=el.querySelector(".bd"),tro=bd.querySelector(".tro"),chu=$("#pcDChu"),goc=chu.textContent;
  bd.onpointermove=e=>{const r=bd.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;let i=0;P.forEach((p,j)=>{if(Math.abs(p[0]-x)<Math.abs(P[i][0]-x))i=j;});tro.hidden=false;tro.style.left=P[i][0]/W*100+"%";tro.style.top=P[i][1]/H*100+"%";chu.textContent=`${C[i].dai}: lời ${pcT(C[i].loi)}, cộng dồn ${pcT(A[i])}`;};
  bd.onpointerleave=()=>{tro.hidden=true;chu.textContent=goc;};}
function pcVeDs(doi){const el=$("#pcDs");if(!el)return;const L=pcL(),cu=pcMay(),y=el.querySelector(".cuon")?.scrollTop||0;
  el.innerHTML=`<div class="kd"><i>${pcI(PC_IC.hop)}</i><h3>Máy trong kho</h3><button class="chu" data-go="kho">Xem hết</button></div><div class="ky rong2"><button data-ds="con" aria-pressed="${pcUi.ds==="con"}">Còn hàng ${pcCon().length}</button><button data-ds="ban" aria-pressed="${pcUi.ds==="ban"}">Vừa bán</button></div>
   <div class="cuon">${L.length?L.slice(0,60).map(p=>{const [t,c]=pcTt(p),d=pcDoi(p),a=khoTh(p),hai=d&&a.startsWith("/bung/");return `<button class="th" data-chon="${p.id}" aria-pressed="${p===cu}"><span class="d"><span><b>${esc(p.n||"Máy chưa ghi tên")}</b><small>${esc([p.t,p.mau].filter(Boolean).join(", ")||"Chưa ghi bản, màu")}</small></span><em class="${c}">${esc(t)}</em></span>
     <span class="a">${mmImg(a)}${hai?mmImg(`/bung/anh/${d.a}/man-${d.c}.webp`):""}</span><span class="c"><span>${p.tt==="ban"?"Bán "+bhNgDep(p.bn.ngay):p.ngn?"Nhập "+bhNgDep(p.ngn):"Chưa ghi ngày nhập"}<small>${p.im?"IMEI …"+p.im.slice(-5):p.sn?"SN …"+esc(p.sn.slice(-5)):"Chưa có IMEI"}</small></span><b${p.gn==null&&p.tt!=="ban"?' class="thieu"':""}>${p.tt==="ban"?pcT(p.bn.p):p.gn==null?"Chưa ghi giá":pcT(khoVon(p))}</b></span></button>`;}).join(""):`<p class="rong">${pcUi.ds==="ban"?"Chưa bán máy nào.":"Kho đang trống. Bấm Nhập máy ở thanh trên."}</p>`}</div>`;el.querySelector(".cuon").scrollTop=y;
  const k=doi?.5:pcUi.hu;if(!k||!huOn())return;const T=[...el.querySelectorAll(".th")].slice(0,7),tre=k===1?260:0;huLan(T,{y:12,ms:480,cho:tre,buoc:80*k});
  T.forEach((t,i)=>huA(t.querySelector(".a"),[{opacity:0,translate:"70px 0"},{opacity:1,translate:"0 0"}],760,tre+140+i*130*k));}
function pcVe(){const r=ttKho(),g=(id,v,c,p)=>{const e=document.getElementById(id);if(e){e.className=c||"";const T=pcUi.so||(pcUi.so={}),i=["pcLoi","pcMatT","pcVon"].indexOf(id),h=pcUi.hu;e._huT=T[id]||"";huSo(e,v,{tu:h===1?"":T[id]??"",cho:h===1?180:0});T[id]=v;}const f=document.getElementById(id+"2");if(f)f.textContent=p||"";};
  const x=r.t;g("pcLoi",pcD(x.loi),x.loi<0?"do":x.loi>0?"la":"",[x.n&&x.n+" máy bán",x.nS&&x.nS+" máy sửa"].filter(Boolean).join(", ")||"Chưa có khoản nào");g("pcMatT",pcD(x.mat),x.mat<0?"do":x.mat>0?"la":"",x.mat<0?"Chi nhiều hơn thu":"Thu trừ chi hôm nay");g("pcVon",pcT(r.von),"",`${r.nM} máy, ${r.nL} linh kiện`);
  if(pcUi.hu)document.querySelectorAll(".pcn .o").forEach((o,i)=>huLan(o.querySelectorAll(":scope>span,:scope>small,:scope>em"),{y:7,ms:460,cho:i*130*pcUi.hu,buoc:60*pcUi.hu}));
  pcVeDs();pcVeSan();pcVeTin();pcVeMang();pcVeDuong();pcUi.hien=true;pcUi.hu=0;}
/* chạy trang Hôm nay cũ để lấy phần "Cần để ý", số khách; rồi thay phần nhìn bằng ba cột */
{const cu=secNha,nap=khoNap;secNha=function(){if(!document.body.classList.contains("pc")||!laChu())return cu();
  let P=null;const g=khoNap;khoNap=()=>P||(P=nap());const den=document.querySelector("#pcBao");den.remove();
  try{cu();}finally{khoNap=g;}
  const m=$("#main");m.onclick=null;document.querySelector("#pcBar").append(den);pcNha();if(pcUi.hu){huXem($("#sKh"));for(const i of ["pcLoi","pcMatT","pcVon"]){const e=$("#"+i);e._huL=performance.now();e.dataset.hux=1;}}pcBaoMo(pcUi.bao);pcUi.bao=false;
  const lk=()=>document.getElementById("mmCss")||document.head.insertAdjacentHTML("beforeend",MM_CSS);lk();
  Promise.all([P||nap(),mmNap()]).then(()=>{if(ui.sec==="nha"&&$("#pcSan"))pcVe();}).catch(e=>{if(ui.sec==="nha"&&$("#pcSan"))$("#pcSan").innerHTML=`<p class="rong">Chưa tải được kho: ${esc(e.message)}. Bấm F5 để thử lại.</p>`;});
  m.onclick=e=>{/* bấm thẳng vào ảnh máy: linh kiện tách ra, bấm lần nữa gom lại */const k=e.target.closest("#pcKeo[role=button]");if(k)return pcUi.daKeo?void 0:pcTach();const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.chon){pcChon(+d.chon);if(typeof bgBam==="function")bgBam(b);return;}if(d.buoc)return pcBuoc(+d.buoc);if(d.z)return pcZoom(+d.z);
        if(typeof bgBam==="function"&&bgBam(b))return; /* bảng nhỏ tại chỗ, bang.js */
    if(d.mo){khoUi.moXem=+d.mo;khoUi.kt="may";khoUi.lkXem=0;khoUi.sua=null;ui.sec="kho";return render();}
    if(d.sua){const p=pcMay();ui.sec="gia";ui.b=p.b;ui.q=p.n;ui.s=d.sua;return render();}
    if(d.ky){pcUi.ky=d.ky;pcVeMang(1);return pcVeDuong(1);}
    if(d.ds){pcUi.ds=d.ds;pcUi.id=0;pcUi.huong=d.ds==="ban"?1:-1;pcVeDs(1);pcVeSan(pcUi.lk?"tach":"doi");return pcVeTin(true);}
    if(d.mg){khoUi.mg=d.mg;khoUi.ky=pcUi.ky;khoUi.moc="";ui.sec="dt";return render();}
    if(d.go){if(d.go==="kho"){khoUi.kt="may";khoUi.lkXem=0;khoUi.loc="con";}if(d.go==="dt"){khoUi.mg="";khoUi.ky="thang";khoUi.moc="";}ui.sec=d.go;render();}};};}
{const r0=render;render=function(){document.body.classList.toggle("pc",PC_MQ.matches);if(!PC_MQ.matches)pcBo();return r0.apply(this,arguments);};
 /* gTimGan chạy sau khi khung trang vừa vẽ, trước khi mục đang mở vẽ: chỗ đúng để dựng cột nút và thanh trên */
 const t0=gTimGan;gTimGan=function(){t0();if(PC_MQ.matches)pcKhung();};
 const l0=loginView;loginView=function(){pcBo();return l0.apply(this,arguments);};
 const s0=start;start=function(){pcBo();return s0.apply(this,arguments);};
 /* kéo cửa sổ qua ngưỡng: đổi khung tại chỗ, không vẽ lại mục đang gõ dở */
 PC_MQ.addEventListener("change",()=>{if(!$("#tabs"))return;if(ui.sec==="nha")return render();
  if(PC_MQ.matches)return pcKhung();const g=document.querySelector("#pcTim .gtim"),r=document.querySelector("#pcTim .gres"),h=document.querySelector("#app .hd");if(g){h.after(g,r);g.hidden=GON.includes(ui.sec);}pcBo();});
 document.addEventListener("click",e=>{if(!$("#pcBao")||$("#pcBao").hidden)return;if(e.target.closest("#sDy button")||!e.target.closest("#pcBao,#pcChuong"))pcBaoMo(false);},true);
 document.addEventListener("keydown",e=>{if(!document.body.classList.contains("pc"))return;const q=$("#gq");
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&q){e.preventDefault();q.focus();q.select();return;}
  if(e.key==="Escape"&&$("#pcBao")&&!$("#pcBao").hidden)return pcBaoMo(false);
  if(ui.sec==="nha"&&$("#pcKeo")&&!e.target.closest("input,select,textarea")&&!document.querySelector(".mm-sh,.hoi-nen")&&$("#them").hidden&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();pcBuoc(e.key==="ArrowLeft"?-1:1);}});
 /* lối tắt của app (chuột phải vào biểu tượng): /quan-tri/#mo=kho */
 const mo=(location.hash.match(/^#mo=(nha|kho|mua|bh|dt)$/)||[])[1];if(mo){ui.sec=mo;history.replaceState(null,"",location.pathname);}}
