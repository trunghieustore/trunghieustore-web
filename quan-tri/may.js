/* 2/1/2027 tối, anh Hiếu: "khi lướt thanh tác vụ giống rơ chuột qua nó to lên", "bấm vào ưu tiên hiện lên màn, hạn chế mở tab mới",
   "bấm vào 14prm 128 cần thấy nhiều thông tin của máy đó", "giá nhập, ngày tháng năm còn nhỏ". Nạp sau bang.js.
   1. cột nút phóng to quanh con chuột (chỉ transform); 2. bảng đủ thông tin một máy, một phiếu, một món, một khoản, mở ngay trên trang đang đứng;
   3. bấm ảnh thì phóng to tại chỗ. khoXem, khoLkXem, khoVe, khoDt được bọc lại: sửa xong thì vẽ lại bảng và trang phía sau. */
document.head.insertAdjacentHTML("beforeend",`<style>
body:has(#bgO) .mm-sh{z-index:1300}body:has(#bgO) .toast{z-index:2100}
#bgO .lui{flex:none;width:38px;height:38px;margin-left:-6px;border:0;border-radius:12px;background:#f1f1f3;display:grid;place-items:center;cursor:pointer}
#bgO.ct{width:min(800px,calc(100vw - 20px));max-height:min(820px,calc(100dvh - 24px))}#bgO.ct h3{font-size:20px}#bgO.ct .bd1 small{font-size:14.5px;color:#4a4d55}
#bgO.ct .tr{display:grid;gap:14px}#bgO.ct .tr>div{min-width:0}
#bgO .so{display:grid;grid-template-columns:1fr 1fr;gap:8px}#bgO .so button{min-width:0;padding:11px 13px;border:0;border-radius:15px;background:#f5f5f6;text-align:left;cursor:pointer;color:#17181b;transition:background .18s,transform .18s}#bgO .so button:hover{background:#ececee}#bgO .so button:active{transform:scale(.98)}
#bgO .so small{display:block;font-size:13.5px;color:#4a4d55}#bgO .so b{display:block;margin-top:2px;font-size:21px;line-height:1.25;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bgO .so b.thieu{color:#b93a1e;font-size:17px;line-height:1.55}#bgO .so .ch{background:#fdeae5}#bgO .so .ch:hover{background:#fbdcd4}#bgO .so .la{color:#15803d}#bgO .so .do{color:#c8321f}
#bgO.ct .hg{font-size:15.5px;min-height:46px}#bgO.ct .hg>span:first-child{color:#4a4d55}#bgO.ct .hg>span small{font-size:13.5px}#bgO.ct .hg b{flex:0 1 auto;max-width:62%;white-space:normal;overflow-wrap:anywhere;text-align:right;font-size:15.5px}#bgO.ct .hg b.thieu{color:#b93a1e;font-weight:600}#bgO.ct h4{font-size:15px;color:#17181b;margin-top:18px}
#bgO .anhs{display:flex;flex-wrap:wrap;gap:8px}#bgO .anhs a,#bgO .anhs label{width:62px;height:62px;border-radius:13px;background:#f5f5f6;overflow:hidden;display:grid;place-items:center;font-size:12px;color:#4a4d55;text-align:center;cursor:pointer}#bgO .anhs img{width:100%;height:100%;object-fit:cover}#bgO .anhs input{display:none}
#bgO.ct .anh{height:210px;cursor:zoom-in}#bgO.ct .anh img{height:182px}#bgO.ct .anh img+img{height:168px;margin-left:-18px}
#bgO .viec{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#bgO .viec button{height:40px;padding:0 14px;border:0;border-radius:12px;background:#f1f1f3;color:#17181b;font-size:14px;font-weight:600;cursor:pointer}#bgO .viec button:hover{background:#e7e7ea}#bgO .viec .xo{color:#c8321f}
#bgO .tin{margin:0 0 12px;padding:11px 13px;border-radius:13px;background:#fdeae5;color:#8f2a14;font-size:14.5px;line-height:1.45}#bgO .ls i{flex:none;width:30px;height:30px;border-radius:10px;background:#f1f1f3;display:grid;place-items:center;font-style:normal;font-size:14px}#bgO.ct .ls>span:first-of-type{color:#17181b}#bgO .ls svg{width:16px;height:16px;margin:0}
@media(min-width:760px){#bgO.ct .tr{grid-template-columns:300px minmax(0,1fr);gap:22px}#bgO.ct .anh{height:270px}#bgO.ct .anh img{height:236px}#bgO.ct .anh img+img{height:218px}}
@media(max-width:759px){#bgO.ct .tr>div{display:contents}#bgO.ct .so{order:1}#bgO.ct .viec{order:2;margin:0}#bgO.ct .anhs{order:3}#bgO.ct .con{order:4;min-width:0}}#bgO{outline:0}
@media(max-width:430px){#bgO.ct .chan button{font-size:13.5px;padding:0 4px}}
/* xem ảnh to tại chỗ */
#xaNen{position:fixed;inset:0;z-index:1500;background:rgba(18,19,22,.86);display:grid;place-items:center}#xaNen img{max-width:94vw;max-height:88dvh;object-fit:contain;border-radius:12px}#xaNen button{position:absolute;width:46px;height:46px;border:0;border-radius:14px;background:#fff;color:#17181b;display:grid;place-items:center;cursor:pointer}#xaNen svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#xaNen .x{top:16px;right:16px}#xaNen .l{left:16px;top:50%}#xaNen .p{right:16px;top:50%}
/* cột nút phóng to quanh chuột */
#pcRay button{transform-origin:0 50%}#pcRay .vet{transform-origin:0 var(--vo,0)}
@media(hover:hover) and (prefers-reduced-motion:no-preference){#pcRay button{transition:transform .3s cubic-bezier(.16,.84,.24,1),background .18s,color .18s,box-shadow .25s}#pcRay .vet{transition:translate .3s cubic-bezier(.16,.84,.24,1),scale .3s cubic-bezier(.16,.84,.24,1)}#pcRay.to button,#pcRay.to .vet{transition-duration:.1s}#pcRay.to button{z-index:0}#pcRay.to button[aria-current]{background:none;box-shadow:none!important;z-index:2}#pcRay.to button:hover{z-index:3;box-shadow:0 14px 26px -12px rgba(23,24,27,.45)}#pcRay.to button::after{scale:var(--sn,1);transform-origin:0 50%}
 body.pc .pc-ph :is(button,a),body.pc #pcTim>button{transition:transform .26s cubic-bezier(.16,.84,.24,1),background .18s}body.pc .pc-ph :is(button,a):not(.chu):hover{transform:scale(1.18)}body.pc .pc-ph .chu:hover,body.pc #pcTim>button:hover{transform:scale(1.06)}}
@media(prefers-reduced-motion:no-preference){#tabs button svg{transition:transform .28s cubic-bezier(.16,.84,.24,1)}#tabs button:active svg{transform:scale(1.32)}}
</style>`);

/* ---------- cột nút phóng to quanh chuột, các nút bên cạnh né ra ---------- */
{const A=.52,R=118;let cho=0,y=null;const F=u=>{u=Math.max(-R,Math.min(R,u));return A*(u/2+R/(2*Math.PI)*Math.sin(Math.PI*u/R));};
 const dat=()=>{cho=0;const N=document.getElementById("pcRay");if(!N)return;const v=N.querySelector(".vet");
  if(y==null||!huOn()){N.classList.remove("to");N.querySelectorAll("button").forEach(b=>{b.style.transform="";b.style.removeProperty("--sn");});if(v)v.style.scale=v.style.translate="";return;}
  N.classList.add("to");const top=N.offsetTop,m=y-top;for(const g of N.querySelectorAll(":scope>div")){const B=[...g.children],V=B.map(b=>{const h=b.offsetHeight,c=b.offsetTop+h/2,d=c-m,s=Math.abs(d)<R?1+A*Math.cos(Math.PI*d/2/R)**2:1;return {b,h,c,s,t:F(d)*h/(h+8)};});
   /* đừng để nút trên cùng đè thanh trên, nút dưới cùng ra khỏi màn hình */
   const a=V[0],z=V[V.length-1],len=Math.max(0,66-top-(a.c+a.t-a.h*a.s/2)),xuong=Math.max(0,z.c+z.t+z.h*z.s/2-(innerHeight-top-6));
   for(const x of V){x.t+=len-xuong;x.b.style.transform=x.s===1&&Math.abs(x.t)<.3?"":`translate3d(0,${x.t.toFixed(1)}px,0) scale(${x.s.toFixed(3)})`;x.b.style.setProperty("--sn",(1/x.s).toFixed(3));if(v&&x.b.hasAttribute("aria-current")){v.style.setProperty("--vo",x.c+"px");v.style.scale=x.s.toFixed(3);v.style.translate=`0 ${x.t.toFixed(1)}px`;}}}};
 document.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const trong=!!e.target.closest?.("#pcRay");if(!trong&&y==null)return;y=trong?e.clientY:null;cho||(cho=requestAnimationFrame(dat));},{passive:true});
 document.documentElement.addEventListener("pointerleave",()=>{if(y!=null){y=null;cho||(cho=requestAnimationFrame(dat));}});
 /* đổi mục thì cột nút dựng lại: giữ nguyên cỡ đang phóng */
 const t0=gTimGan;gTimGan=function(){t0.apply(this,arguments);if(y!=null)dat();};}

/* ---------- bấm ảnh: phóng to tại chỗ, không mở tab mới ---------- */
document.addEventListener("click",e=>{const a=e.target.closest?.('a[target="_blank"]');if(!a||!a.querySelector("img")||a.classList.contains("pc-lg"))return;e.preventDefault();e.stopPropagation();const L=[...a.parentNode.querySelectorAll('a[target="_blank"]')].filter(x=>x.querySelector("img"));xaMo(L.map(x=>x.href),L.indexOf(a));},true);
function xaMo(L,i=0){document.getElementById("xaNen")?.remove();const n=document.createElement("div"),truoc=document.activeElement;n.id="xaNen";n.setAttribute("role","dialog");n.setAttribute("aria-modal","true");n.setAttribute("aria-label","Xem ảnh");
  n.innerHTML=`<img alt=""><button class="x" aria-label="Đóng">${bgX}</button>${L.length>1?`<button class="l" aria-label="Ảnh trước"><svg viewBox="0 0 24 24"><path d="m14.500 6-6 6 6 6"/></svg></button><button class="p" aria-label="Ảnh sau"><svg viewBox="0 0 24 24"><path d="m9.500 6 6 6-6 6"/></svg></button>`:""}`;
  const ve=()=>{const m=n.querySelector("img");m.src=L[i];huA(m,[{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}],320);},di=k=>{i=(i+k+L.length)%L.length;ve();},dong=()=>{n.remove();document.removeEventListener("keydown",ph,true);truoc?.focus?.({preventScroll:true});},
   ph=e=>{if(e.key==="Escape")dong();else if(L.length>1&&e.key==="ArrowLeft")di(-1);else if(L.length>1&&e.key==="ArrowRight")di(1);else return;e.stopPropagation();e.preventDefault();};
  n.onclick=e=>{const b=e.target.closest("button");if(!b)return e.target.tagName==="IMG"?0:dong();b.className==="x"?dong():di(b.className==="l"?-1:1);};document.addEventListener("keydown",ph,true);document.body.append(n);ve();n.querySelector(".x").focus({preventScroll:true});}

/* ---------- bảng đủ thông tin ---------- */
let bgVua=null;document.addEventListener("pointerdown",e=>{if(!e.target.closest?.("#bgO,.mm-sh,.hoi-nen"))bgVua=e.target.closest("button,.kho-h,[data-id],input")||e.target;},true);
const bgTu=()=>bgVua?.isConnected?bgVua:$("#main");
/* một dòng bấm được; d = thuộc tính data để biết mở gì */
const mD=(a,b,d="",phu="",c="")=>`<${d?`button type="button" ${d}`:"div"} class="hg"><span>${esc(a)}${phu?`<small>${esc(phu)}</small>`:""}</span><b class="${c||(b?"":"thieu")}">${esc(b||"Ghi thêm")}</b></${d?"button":"div"}>`;
const mO=(ten,so,o,c="",ch=0)=>`<button type="button" data-o="${o}"${ch?' class="ch"':""}><small>${ten}</small><b class="${so?c:"thieu"}">${esc(so||"Ghi vào")}</b></button>`;
const mTien=v=>khoUi.an?"•••":khoT(v);
/* giữ nguyên chỗ cuộn khi vẽ lại */
function bgThay(o){const d=bgDang,y=d&&d.la===o.la?d.o.querySelector(".than").scrollTop:0;if(d&&d.la===o.la&&d.id===o.id){const t=document.createElement("div");d.o.querySelector("h3").textContent=o.ten;const s=d.o.querySelector(".bd1 small");if(s)s.textContent=o.phu||"";d.o.querySelector(".than").innerHTML=o.than;
   const c=d.o.querySelector(".chan"),n=o.nut||[];if(c){c.innerHTML=n.map(([x,,ch],i)=>`<button data-n="${i}"${ch?' class="ch"':""}>${esc(x)}</button>`).join("");d.nut=n;}d.o.querySelector(".than").scrollTop=y;o.xong?.(d.o);return d;}
  const tu=o.tu||bgTu(),lui=o.lui;bgMo(tu,o);const q=bgDang;q.la=o.la;q.id=o.id;q.lui=lui;if(lui){const b=document.createElement("button");b.className="lui";b.setAttribute("aria-label","Quay lại");b.innerHTML='<svg viewBox="0 0 24 24"><path d="m14.500 6-6 6 6 6"/></svg>';b.onclick=lui;q.o.querySelector(".bd1").prepend(b);}return q;}
const mLoi=f=>async b=>{if(b)b.disabled=true;try{await f();}catch(e){toast(e.message,1);}if(b)b.disabled=false;};

/* một máy: giá, ngày, mã, tình trạng, linh kiện, người mua, phiếu, lịch sử; dòng nào cũng bấm sửa được ngay */
function bgMay(tu,id,{lui,tin}={}){const p=khoUi.ds?.find(x=>x.id===id&&!x.xoa);if(!p||!laChu())return;const cu=bgDang?.la==="may"&&bgDang.id===id?bgDang:null;if(cu){lui=cu.lui;tin=tin??cu.tin;}
  const ban=p.tt==="ban",ra=p.tt==="ra",tk=p.tt==="tk"||ra,bn=p.bn||{},w=khoWeb(p),web=w&&!w.ban,von=khoVon(p),lk=khoLk(p),loi=khoLoi(p),n=khoNgay(p),nv=khoNv(p),gb=web&&w.p>0?w.p:p.gb,loai=(KHO_LOAI.find(x=>x[0]===p.l)||[,""])[1],
   d=pcDoi(p),th=khoTh(p),hai=d&&(!th||th.startsWith("/bung/")),A=[...khoWebAnh(p).map(k=>["/"+k,"Ảnh trên web"]),...(p.anh||[]).map(x=>[khoSrc(x.k),x.l==="imei"?"Ảnh IMEI":"Ảnh máy"])],B=khoBhDs(p),im=x=>`<img src="${esc(x)}" alt="" onerror="this.remove()">`;
  const than=`${tin?`<p class="tin">${esc(tin)}</p>`:""}<div class="tr"><div>
    <div class="anh">${hai?im(`/bung/anh/${d.a}/lung-${d.c}.webp`)+im(`/bung/anh/${d.a}/man-${d.c}.webp`):th?im(th):`<p class="rg">Máy này chưa có ảnh</p>`}</div>
    <div class="anhs">${A.map(([s,t])=>`<a href="${esc(s)}" target="_blank" rel="noopener" title="${t}"><img src="${esc(s)}" alt="${t}" loading="lazy"></a>`).join("")}${(p.anh||[]).length<12?`<label>Thêm ảnh<input type="file" accept="image/*" multiple></label>`:""}</div>
    <div class="viec">${[...(ban?[["lai","Khách trả máy"],...(bn.no>0?[["tra","Khách trả nợ"]]:[])]:ra?[["rap","Ráp lại máy"]]:[["lk","Thêm linh kiện"],...(tk?[]:[["web",web?"Sửa tin web":"Đăng lên web"]]),...(p.l==="xac"&&!tk?[["ra","Rã lấy linh kiện"]]:[])]),["sua","Sửa hết"]].map(([v,t])=>`<button type="button" data-v="${v}">${t}</button>`).join("")}<button type="button" class="xo" data-v="xoa">Xoá máy</button></div></div>
   <div><div class="so">${mO("Giá nhập",p.gn==null?"":mTien(p.gn),"gia","",1)}${mO("Ngày nhập",bhNgDep(p.ngn),"nhap","",1)}${tk?"":mO(ban?"Bán được":web?"Giá bán, đang trên web":"Giá bán",ban?mTien(bn.p):gb>0?khoT(gb):"","gia")}${tk?"":`<button type="button" data-o="gia"><small>${loi<0?"Lỗ":ban?"Lời":"Lời dự kiến"}</small><b class="${loi==null?"":loi<0?"do":"la"}">${loi==null?"Chưa tính được":mTien(Math.abs(loi))}</b></button>`}${lk?mO("Vốn cả linh kiện",von==null?"":mTien(von),"gia"):""}${ban?mO("Ngày bán",bhNgDep(bn.ngay),"ban"):""}</div><div class="con">
    ${nv?`<p class="rg">${esc(nv)} đăng bán máy này, chưa tính vào tồn kho.</p>`:""}
    <h4>Thông tin máy</h4>${mD("IMEI",p.im,'data-o="ma"')}${mD("Số SN",p.sn,'data-o="ma"')}${mD("Dung lượng, màu",[p.t,p.mau].filter(Boolean).join(", "),'data-v="sua"')}${mD("Loại máy",loai,'data-o="tinh"')}${mD("Pin",p.pin?p.pin+"%":"",'data-o="tinh"')}${mD("Ngoại hình",p.ngoai,'data-o="tinh"')}${web&&w.tt?.bh?mD("Bảo hành ghi trên web",w.tt.bh):""}${!ban&&!tk?mD("Đang ở",[p.tt==="sua"?"Đang sửa":"Còn hàng",web&&!w.an&&"đang trên web",n==null?"":n?"nằm kho "+n+" ngày":"nhập hôm nay"].filter(Boolean).join(", ")):""}
    <h4>Nhập từ</h4>${mD("Mua của ai",p.nguon,'data-o="nhap"')}${mD("Số điện thoại",bhSoDep(p.nsdt),'data-o="nhap"')}
    ${(p.lk||[]).length?`<h4>Linh kiện đã thay, ${esc(mTien(lk))}</h4>${p.lk.map(x=>mD(x.t||"Linh kiện",mTien(x.p),"",x.ng?"Ngày "+bhNgDep(x.ng):"")).join("")}`:""}
    ${ban?`<h4>Khách mua</h4>${mD("Tên khách",bn.ten,'data-o="ban"')}${mD("Số điện thoại",bhSoDep(bn.sdt),'data-o="ban"')}${bn.no>0?mD("Còn nợ",mTien(bn.no),'data-o="gia"',"","do"):""}${(bn.gop||[]).map((g,i)=>mD("Đã trả nợ",mTien(g.p),`data-gop="${i}"`,"Ngày "+bhNgDep(g.ngay))).join("")}${bn.ghi?mD("Ghi lúc bán",bn.ghi,'data-o="ban"'):""}`:""}
    ${(p.ls||[]).map(h=>mD("Từng bán rồi khách trả lại",mTien(h.p),"",`Bán ${bhNgDep(h.ngay)}, trả ${bhNgDep(h.tra)}, đưa lại ${mTien(h.hoan)}`)).join("")}
    ${B.length?`<h4>Phiếu bảo hành, sửa chữa</h4>${B.map(r=>mD(r.loai==="ban"?"Bảo hành bán máy":r.sua||"Sửa máy",r.huy?"Đã ngừng":r.het?"đến "+bhNgDep(r.het):"Xem",`data-p="${r.id}"`,"Ngày "+bhNgDep(r.ngay))).join("")}`:""}
    <h4>Ghi chú</h4>${mD(p.ghi||"Chưa ghi gì",p.ghi?"Sửa":"",'data-o="ghi"')}
    <div class="lsu"></div></div></div></div>`;
  const viec=v=>mLoi(async()=>{const q=khoUi.ds.find(x=>x.id===id);if(!q)return;
    if(v==="sua"){bgDong(1);khoUi.cho=[];khoUi.sua=khoMoBan(q);khoUi.tin="";khoUi.ct=true;khoUi.goc="";khoUi.kt="may";khoUi.lkXem=0;khoUi.xem=ui.sec==="kho"?id:0;khoUi.moXem=0;ui.sec="kho";return render();}
    if(v==="dsra"){bgDong(1);await khoViec(q,v);return render();}
    await khoViec(q,v);});
  const nut=ban?[["Lịch sử máy",()=>{bgLs(id,1);}],["Phiếu bảo hành",viec("bh"),1]]:ra?[["Xem các món đã rã",viec("dsra"),1]]:tk?[["Chuyển sang bán",viec("deban"),1]]:[["Đóng",()=>bgDong()],["Bán máy này",viec("ban"),1]];
  const g=bgThay({la:"may",id,tu,lui,ten:khoTen(p),phu:[p.mau,ban?"Đã bán "+bhNgDep(bn.ngay):ra?"Đã rã lấy linh kiện":tk?"Chỉ thống kê":n==null?"Còn hàng":n?"Trong kho "+n+" ngày":"Nhập hôm nay"].filter(Boolean).join(", "),than,nut,xong:o=>{o.classList.add("ct");const T=o.querySelector(".than");
     T.onclick=async e=>{const b=e.target.closest("[data-o],[data-v],[data-p],[data-gop]"),q=khoUi.ds.find(x=>x.id===id);if(!b){const a=e.target.closest(".anh");if(a)xaMo([...a.querySelectorAll("img")].map(x=>x.src));return;}if(!q)return;const s=b.dataset;
       if(s.v)return viec(s.v)(b);if(s.p)return bgPhieu(b,+s.p,{lui:()=>bgMay(tu,id,{lui,tin})});
       if(s.gop!=null){const x=q.bn.gop?.[+s.gop];if(!x||!await hoi(`Bỏ lần trả ${khoT(x.p)} ngày ${bhNgDep(x.ngay)}? Số này cộng lại vào tiền nợ.`,{nut:"Bỏ"}))return;return mLoi(async()=>{await khoLuu({...q,bn:{...q.bn,no:q.bn.no+x.p,gop:q.bn.gop.filter(y=>y!==x)}});toast("Đã bỏ");bgTuoi();})();}
       khoSuaO(q,s.o);};
     T.onchange=async e=>{if(e.target.type!=="file")return;const q=khoUi.ds.find(x=>x.id===id),F=[...e.target.files].slice(0,12-(q.anh||[]).length);e.target.disabled=true;let k=0;for(const f of F)try{await khoLenAnh(q,await bhNen(f),"may");k++;}catch(er){toast("Ảnh lỗi: "+er.message,1);}if(k)toast("Đã lưu "+k+" ảnh");bgTuoi();};}});
  g.tin=tin;bgLs(id);}
/* lịch sử theo IMEI, SN: nhập, đăng web, sửa, bán, bảo hành; hỏi máy chủ một lần cho mỗi bảng */
async function bgLs(id,cuon){const d=bgDang,p=khoUi.ds.find(x=>x.id===id),el=()=>bgDang===d?d.o.querySelector(".lsu"):null;if(!d||!p)return;const xem=()=>{if(cuon)el()?.scrollIntoView({block:"start",behavior:huOn()?"smooth":"auto"});};if(!p.im&&!p.sn){if(el())el().innerHTML=`<h4>Lịch sử máy</h4><p class="rg">Ghi IMEI hoặc SN thì mới dò được lịch sử.</p>`;return xem();}
  const khoa=p.im+"|"+p.sn+"|"+p.ts,ve=j=>{const E=el();if(!E)return;E.innerHTML=`<h4>Lịch sử máy</h4>${(j.canh||[]).map(c=>`<p class="tin">${esc(c)}</p>`).join("")}${j.ls.length?j.ls.map(x=>`<div class="hg ls"><i>${MLS_IC(x.k)||"•"}</i><span>${esc(x.t)}<small>${esc([bhNgDep(x.ngay),x.ct].filter(Boolean).join(", "))}</small></span>${x.p==null?"":`<b>${esc(mTien(x.p))}</b>`}</div>`).join(""):`<p class="rg">Chưa có gì thêm.</p>`}`;xem();};
  if(d.ls?.khoa===khoa)return ve(d.ls.j);el().innerHTML=`<h4>Lịch sử máy</h4><p class="rg">Đang dò…</p>`;
  try{const j=await api({act:"may-ls",im:String(p.im||""),sn:String(p.sn||"")});d.ls={khoa,j};ve(j);}catch(e){if(el())el().innerHTML=`<h4>Lịch sử máy</h4><p class="rg">Chưa dò được: ${esc(e.message)}</p>`;}}

/* một phiếu sửa, bảo hành; r = phiếu hoặc số phiếu */
function bgPhieu(tu,r,{lui}={}){const id=typeof r==="object"?r.id:r,tim=()=>(typeof bhUi!=="undefined"&&bhUi.ds||[]).find(x=>x.id===id)||(khoUi.bh||[]).find(x=>x.id===id);r=typeof r==="object"?r:tim();if(!r)return khoMoBh(id);if(bgDang?.la==="phieu"&&bgDang.id===id)lui=bgDang.lui;
  const k2=(khoUi.bh||[]).find(x=>x.id===id),chu=laChu(),ban=r.loai==="ban"||r.loai==="pk",tien=k2?.tien??r.tien,von=(k2?.von??r.von),vk=chu&&khoUi.lk?lkVBh(r):0,[c,tt]=bhTT(r),so=bhSo(r.sdt),M=chu&&khoUi.ds?khoUi.ds.find(p=>!p.xoa&&(p.im||p.sn)&&khoCung(r,p)):null,A=bhAnhDs(r),loi=tien==null||von==null&&!vk?null:tien-(von||0)-vk;
  const tr=()=>bgPhieu(tu,id,{lui});
  bgThay({la:"phieu",id,tu,lui,ten:r.may||"Phiếu chưa ghi tên máy",phu:[ban?"Phiếu bán":"Phiếu sửa",tt].filter(Boolean).join(", "),than:`<div class="so"><button type="button" data-t="1"${chu&&!ban?"":" disabled"} class="ch"><small>Khách trả</small><b class="${tien==null?"thieu":""}">${tien==null?"Chưa ghi":esc(mTien(tien))}</b></button><button type="button" disabled class="ch"><small>${ban?"Ngày bán":"Ngày sửa"}</small><b>${esc(bhNgDep(r.ngay)||"Chưa ghi")}</b></button>${chu&&!ban?`<button type="button" data-t="1"><small>Tiền linh kiện</small><b class="${von==null&&!vk?"thieu":""}">${von==null&&!vk?"Chưa ghi":esc(mTien((von||0)+vk))}</b></button><button type="button" data-t="1"><small>${loi<0?"Lỗ":"Lời"}</small><b class="${loi==null?"":loi<0?"do":"la"}">${loi==null?"Chưa tính được":esc(mTien(Math.abs(loi)))}</b></button>`:""}</div>
    <h4>Thông tin phiếu</h4>${[[ban?"Bán gì":"Sửa gì",r.sua],["Bảo hành",[r.han,r.het&&"đến "+bhNgDep(r.het)].filter(Boolean).join(", ")],["Tên khách",r.ten],["Số điện thoại",bhSoDep(so)],["IMEI",r.imei],["Số SN",r.sn],["Giờ nhận",r.gio],["Ngừng ngày",bhNgDep(r.huy)]].filter(x=>x[1]).map(([a,b])=>mD(a,b)).join("")}
    ${M?`<h4>Máy này trong kho</h4>${mD(khoTen(M),M.gn==null?"Xem":"nhập "+mTien(M.gn),`data-m="${M.id}"`,M.ngn?"Ngày nhập "+bhNgDep(M.ngn):"")}`:""}
    ${r.che?`<h4>Chế độ bảo hành</h4><p class="rg" style="padding-top:4px">${esc(r.che)}</p>`:""}${r.ghi?`<h4>Ghi chú</h4><p class="rg" style="padding-top:4px">${esc(r.ghi)}</p>`:""}${A.length?`<h4>Ảnh</h4><div class="anhs">${A.map(k=>`<a href="${bhAnhSrc(k)}" target="_blank" rel="noopener"><img src="${bhAnhSrc(k)}" alt="" loading="lazy"></a>`).join("")}</div>`:""}`,
   nut:[...(so?[["Gọi khách",()=>{location.href="tel:"+so;}]]:[]),["Mở phiếu để sửa",()=>{if(ui.sec==="bh"&&bhUi.ds?.includes(r)){bgDong(1);bhUi.xem=r;secBh();scrollTo(0,0);}else khoMoBh(id);},1]],
   xong:o=>{o.classList.add("ct");o.style.width="min(520px,calc(100vw - 20px))";o.querySelector(".than").onclick=e=>{const b=e.target.closest("[data-t],[data-m]");if(!b||b.disabled)return;if(b.dataset.m)return bgMay(b,+b.dataset.m,{lui:tr});const q=(khoUi.bh||[]).find(x=>x.id===id)||r;khoTienBh(q);};}});}

/* một khoản thu chi, dòng sổ cũ. Dòng chỉ ghi tên máy (14prm 128) thì dò máy cùng đời trong kho để mở tiếp */
const mGon=s=>String(s||"").toLowerCase().replace(/iphone|ip(?=\s?\d)/g," ").replace(/pro\s?max|prm|pm\b/g," promax ").replace(/(\d)\s?(pro|plus|mini)/g,"$1 $2").replace(/(\d)\s?(gb|g|tb|t)\b/g,"$1 ").replace(/[^a-z0-9]+/g," ").trim();
function mCung(x){const G=mGon((x.ghi||"")+" "+(x.t||"")),m=G.match(/\b(\d{1,2}|x|xs|xr|se) ?(promax|pro|plus|mini|max)?\b/);if(!m||!/\d|x/.test(m[1]))return [];const doi=(m[1]+" "+(m[2]||"")).trim(),gb=(G.match(/\b(64|128|256|512)\b/)||[])[1],cach=p=>Math.abs(Date.parse(p.bn?.ngay||p.ngn||x.ngay)-Date.parse(x.ngay));
  return (khoUi.ds||[]).filter(p=>{if(p.xoa||p.b!=="iphone")return false;const q=mGon(p.n).match(/^(\d{1,2}|x|xs|xr|se) ?(promax|pro|plus|mini|max)?/);return q&&(q[1]+" "+(q[2]||"")).trim()===doi&&(!gb||!p.t||mGon(p.t).includes(gb));}).sort((a,b)=>cach(a)-cach(b)).slice(0,6);}
function bgKhoan(tu,id,{lui}={}){const x=(khoUi.tc||[]).find(y=>y.id===id);if(!x)return;if(bgDang?.la==="tc"&&bgDang.id===id)lui=bgDang.lui;const so=x.k==="loi",chi=x.k==="chi",C=chi?[]:mCung(x);
  bgThay({la:"tc",id,tu,lui,ten:so&&x.ghi?x.ghi:x.t||"Khoản khác",phu:so?"Dòng trong sổ lợi nhuận cũ":chi?"Khoản chi":"Khoản thu",than:`<div class="so"><button type="button" data-s="1" class="ch"><small>${so?"Lời":chi?"Chi ra":"Thu vào"}</small><b>${esc(mTien(x.p))}</b></button><button type="button" data-s="1" class="ch"><small>Ngày</small><b>${esc(bhNgDep(x.ngay))}</b></button>${!so&&!chi?`<button type="button" data-s="1"><small>Tiền gốc</small><b>${esc(mTien(x.von||0))}</b></button><button type="button" data-s="1"><small>Lời</small><b class="${x.p<(x.von||0)?"do":"la"}">${esc(mTien(x.p-(x.von||0)))}</b></button>`:""}</div>
    <h4>Chi tiết</h4>${mD("Việc",x.t,'data-s="1"')}${so?"":mD("Ghi chú",x.ghi,'data-s="1"')}${so?`<p class="rg">Sổ cũ chỉ ghi tên máy và tiền lời, không có IMEI, giá nhập.</p>`:""}
    ${C.length?`<h4>Máy cùng đời trong kho</h4>${C.map(p=>mD(khoTen(p),p.gn==null?"Xem":"nhập "+mTien(p.gn),`data-m="${p.id}"`,[p.ngn&&"Nhập "+bhNgDep(p.ngn),p.tt==="ban"&&"bán "+bhNgDep(p.bn.ngay),p.im&&"IMEI …"+p.im.slice(-5)].filter(Boolean).join(", "))).join("")}`:""}`,
   nut:[["Đóng",()=>bgDong()],["Sửa khoản này",()=>khoTcMo(x),1]],xong:o=>{o.classList.add("ct");o.style.width="min(480px,calc(100vw - 20px))";o.querySelector(".than").onclick=e=>{const b=e.target.closest("[data-s],[data-m]");if(!b)return;b.dataset.m?bgMay(b,+b.dataset.m,{lui:()=>bgKhoan(tu,id,{lui})}):khoTcMo(khoUi.tc.find(y=>y.id===id)||x);};}});}

/* một món linh kiện trong kho */
function bgLk(tu,id,{lui}={}){const x=(khoUi.lk||[]).find(y=>y.id===id);if(!x)return;if(bgDang?.la==="lk"&&bgDang.id===id)lui=bgDang.lui;const c=lkCon(x),p=lkMay(x),g=x.tv==null?null:Math.round(x.tv/x.sl),n=lkNgay(x),B=x.x.filter(y=>y.k==="ban"),lai=B.reduce((s,y)=>s+y.p-lkVx(x,y),0),bh=i=>{const r=(khoUi.bh||[]).find(z=>z.id===i);return r?[r.may,r.sua].filter(Boolean).join(", "):"";};
  const viec=(v,bo)=>mLoi(async()=>{const q=khoUi.lk.find(y=>y.id===id);if(!q)return;khoUi.lkXem=id;await khoLkViec(q,v,bo||0);if(bgDang?.la==="lk")khoUi.lkXem=0;});
  bgThay({la:"lk",id,tu,lui,ten:x.t,phu:[x.ng==="ra"?"Rã từ máy":"Nhập mua",c.sl>0&&n?"nằm kho "+n+" ngày":""].filter(Boolean).join(", "),than:`<div class="so"><button type="button" data-v="sua" class="ch"><small>Giá nhập mỗi cái</small><b class="${g==null?"thieu":""}">${g==null?"Ghi vào":esc(mTien(g))}</b></button><button type="button" data-v="sua" class="ch"><small>Ngày nhập</small><b>${esc(bhNgDep(x.ngay)||"Ghi vào")}</b></button><button type="button" data-v="sua"><small>Còn</small><b>${c.sl}/${x.sl} cái</b></button><button type="button" data-v="sua"><small>${B.length?"Đã bán lời":"Vốn còn"}</small><b class="${B.length?lai<0?"do":"la":""}">${B.length?esc(mTien(lai)):c.v==null?"–":esc(mTien(c.v))}</b></button></div>
    <h4>Chi tiết</h4>${mD("Mua của ai",x.nguon,'data-v="sua"')}${x.tv!=null?mD("Tổng vốn cả món",mTien(x.tv)):""}${p?mD("Rã từ máy",khoTen(p),`data-m="${p.id}"`):""}${x.ghi?mD("Ghi chú",x.ghi,'data-v="sua"'):""}
    ${x.x.length?`<h4>Đã bán, đã dùng</h4>${x.x.slice().reverse().map(y=>mD((y.k==="ban"?"Bán ":"Dùng sửa ")+y.sl+" cái",y.k==="ban"?mTien(y.p):"vốn "+mTien(lkVx(x,y)),`data-bo="${y.i}"`,["Ngày "+bhNgDep(y.ngay),y.k==="sua"?bh(y.bh):"",y.ghi].filter(Boolean).join(", "))).join("")}<p class="rg">Ghi nhầm lần nào thì bấm vào để bỏ.</p>`:""}
    <div class="viec"><button type="button" data-v="sua">Sửa món này</button><button type="button" class="xo" data-v="xoa">Xoá món này</button></div>`,
   nut:c.sl>0?[["Dùng sửa",viec("dung")],["Bán",viec("ban"),1]]:[["Đóng",()=>bgDong()]],xong:o=>{o.classList.add("ct");o.style.width="min(480px,calc(100vw - 20px))";o.querySelector(".than").onclick=e=>{const b=e.target.closest("[data-v],[data-bo],[data-m]");if(!b)return;const s=b.dataset;s.m?bgMay(b,+s.m,{lui:()=>bgLk(tu,id,{lui})}):viec(s.v||"",+s.bo||0)(b);};}});}

/* ---------- bọc các chỗ cũ: mở bảng thay vì đổi trang; lưu xong thì vẽ lại trang phía sau rồi tới bảng ---------- */
{const v0=khoVe,d0=khoDt,r0=render;let giu=0;
 const nen=()=>{const m=$("#main"),y=m.scrollTop,c=m.querySelector(".cuon")?.scrollTop;giu=1;try{khoUi.lkXem=0;khoUi.xem=0;if(ui.sec==="dt")d0();else if(ui.sec==="kho")v0();else if(ui.sec==="nha"){if($("#pcSan")){pcUi.hu=0;pcVe();}else render();}}finally{giu=0;}m.scrollTop=y;const k=m.querySelector(".cuon");if(k&&c)k.scrollTop=c;};
 window.bgTuoi=()=>{const d=bgDang,la=d?.la,id=d?.id;nen();if(!d||bgDang!==d||!la)return;const con=la==="may"?khoUi.ds.some(x=>x.id===id&&!x.xoa):la==="lk"?khoUi.lk.some(x=>x.id===id):la==="tc"?khoUi.tc.some(x=>x.id===id):1;if(!con)return d.lui?d.lui():bgDong();({may:bgMay,lk:bgLk,tc:bgKhoan,phieu:bgPhieu})[la](d.tu,id);};
 /* trang danh sách phải có sẵn phía sau bảng */
 const sau=()=>{if(khoUi.sua){khoUi.sua=null;khoUi.cho=[];khoUi.goc="";}khoUi.xem=0;khoUi.lkXem=0;if(ui.sec==="kho"&&!document.querySelector("#khoDs,#lkDs")||ui.sec==="dt"&&!document.querySelector("#main .dt2")){bgDong(1);v0();}};
 khoVe=function(){if(!giu&&bgDang?.la)return bgTuoi();return v0.apply(this,arguments);};
 khoDt=function(){if(giu)return d0.apply(this,arguments);if(bgDang?.la||ui.sec!=="dt")return bgTuoi();return d0.apply(this,arguments);};
 khoXemMo=function(id,tin){if(bgDang?.la==="may"&&bgDang.id===id)return bgTuoi();sau();bgMay(bgTu(),id,{tin});};
 khoXem=function(){const id=khoUi.xem||bgDang?.la==="may"&&bgDang.id;if(!khoUi.ds?.some(x=>x.id===id&&!x.xoa))return khoVe();khoXemMo(id);};
 khoLkXemMo=function(id){sau();bgLk(bgTu(),id);};
 khoLkXem=function(){const id=khoUi.lkXem;khoUi.lkXem=0;if(!(khoUi.lk||[]).some(x=>x.id===id))return khoVe();if(bgDang?.la==="lk"&&bgDang.id===id)return bgTuoi();khoLkXemMo(id);};
 khoMoCu=function(c){document.querySelector(".mm-sh")?.remove();if(ui.sec!=="kho"&&ui.sec!=="dt"){ui.sec="kho";khoUi.sua=null;khoUi.moXem=0;khoUi.kt="may";khoUi.lkXem=0;khoUi.tab="may";v0();}khoXemMo(c.id,"Máy này đã có trong kho"+(c.ngn?" từ ngày "+bhNgDep(c.ngn):"")+", không nhập thêm. Bấm dòng nào để sửa dòng đó.");};
 render=function(){if(giu){const d=bgDang;bgDang=null;try{return r0.apply(this,arguments);}finally{bgDang=d;}}return r0.apply(this,arguments);};}
/* khoản thu chi, sổ cũ ở Doanh thu và phiếu ở Bảo hành: cũng mở bảng. Phiếu còn thiếu tiền thì vẫn hỏi tiền ngay như cũ */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest?.("#main"))return;const c=ui.sec==="dt"&&t.closest("button[data-tc]");if(c){e.stopPropagation();return bgKhoan(c,+c.dataset.tc);}
  const h=ui.sec==="dt"&&t.closest("button[data-bht]"),r=h&&khoUi.bh.find(x=>x.id===+h.dataset.bht);if(r&&r.tien!=null){e.stopPropagation();return bgPhieu(h,r);}
  const b=ui.sec==="bh"&&bhUi.loc!=="xoa"&&t.closest("#bhDs [data-id]"),p=b&&bhUi.ds?.find(x=>x.id===+b.dataset.id);if(p){e.stopPropagation();bgPhieu(b,p);}},true);
