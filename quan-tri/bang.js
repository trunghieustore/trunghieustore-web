/* 2/1/2027 anh Hiếu: "Khi bấm vào cái loa hay cam hiện bảng nhỏ thôi hạn chế chuyển trang, các phần khác cũng vậy, hiệu ứng vào thị giác là ưu tiên"
   và "phần lướt chuột vào các ô chưa nổi khối". Bảng nhỏ bung ra từ đúng ô vừa bấm, xem và sửa tại chỗ; cần cả trang thì có nút ở cuối bảng.
   Ô nổi khối: nhấc lên, nghiêng theo chuột, loé sáng chỗ chuột, chỉ khi có chuột. Chỉ đổi transform, opacity. Nạp sau pc.js. */
document.head.insertAdjacentHTML("beforeend",`<style>
#bgNen{position:fixed;inset:0;z-index:1200;background:rgba(23,24,27,.2)}
#bgO{position:fixed;z-index:1201;width:min(372px,calc(100vw - 24px));max-height:min(620px,calc(100dvh - 32px));display:flex;flex-direction:column;background:#fff;color:#17181b;border-radius:22px;box-shadow:0 0 0 1px rgba(23,24,27,.05),0 12px 24px -8px rgba(23,24,27,.22),0 44px 80px -24px rgba(23,24,27,.5);will-change:transform,opacity}
#bgO *{box-sizing:border-box;font-family:inherit}#bgO .bd1{display:flex;align-items:center;gap:12px;padding:16px 14px 10px 18px}#bgO .bd1>span{flex:1;min-width:0}#bgO h3{margin:0;font-size:17px;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:#17181b}#bgO .bd1 small{display:block;margin-top:2px;font-size:13px;color:#6a6d75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bgO .x{flex:none;width:38px;height:38px;border:0;border-radius:12px;background:#f1f1f3;display:grid;place-items:center;cursor:pointer;transition:background .18s,transform .18s}#bgO .x:hover{background:#e4e4e8}#bgO .x:active{transform:scale(.92)}#bgO svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#bgO .than{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 18px 4px}#bgO .to{font-size:34px;line-height:1.15;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin:0 0 12px}
#bgO .anh{height:150px;border-radius:16px;background:radial-gradient(circle at 50% 42%,#fff,#eeeef0 78%);display:flex;align-items:center;justify-content:center;margin-bottom:10px}#bgO .anh img{height:126px;max-width:84%;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(23,24,27,.28))}
#bgO .hg{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 0;border:0;border-bottom:1px solid #efeff1;background:none;text-align:left;font-size:14.5px;color:#17181b}#bgO .hg:last-child{border-bottom:0}#bgO .hg>span{flex:1;min-width:0}#bgO .hg>span small{display:block;font-size:12.5px;color:#6a6d75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bgO .hg b{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
#bgO button.hg{cursor:pointer;transition:transform .22s cubic-bezier(.16,.84,.24,1)}@media(hover:hover){#bgO button.hg:hover{transform:translate3d(4px,0,0)}}
#bgO .th1{display:block;height:7px;margin-top:6px;border-radius:9px;background:#f1f1f3;overflow:hidden}#bgO .th1 i{display:block;height:100%;border-radius:9px;background:#f04e30;transform-origin:left}
#bgO .la{color:#15803d}#bgO .do{color:#c8321f}#bgO h4{margin:14px 0 2px;font-size:13px;font-weight:600;color:#6a6d75}#bgO .rg{padding:14px 0;color:#6a6d75;font-size:14px}
#bgO .gi{position:relative;flex:none}#bgO .gi input{width:96px;height:38px;border:1px solid #dcdde1;border-radius:11px;padding:0 10px;text-align:right;font-size:15px;font-weight:700;background:#fff;color:#17181b}#bgO .gi input:focus{outline:2px solid #f04e30;outline-offset:0;border-color:transparent}#bgO .gi.sai input{outline:2px solid #c8321f}
#bgO .cot7{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;height:120px;margin:2px 0 4px}#bgO .cot7 div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;font-size:12px;color:#6a6d75}#bgO .cot7 i{width:100%;border-radius:8px 8px 3px 3px;background:#c9d0da;transform-origin:bottom}#bgO .cot7 .nay i{background:#f04e30}#bgO .cot7 b{font-size:12.5px;color:#17181b}
#bgO .chan{display:flex;gap:8px;padding:10px 18px 18px}#bgO .chan button{flex:1;height:44px;border:0;border-radius:13px;background:#f1f1f3;color:#17181b;font-size:14px;font-weight:700;cursor:pointer;transition:transform .18s,background .18s}#bgO .chan button:hover{background:#e7e7ea}#bgO .chan button:active{transform:scale(.97)}#bgO .chan .ch{background:#f04e30;color:#fff}#bgO .chan .ch:hover{background:#de4226}#bgO .chan button:disabled{opacity:.45;cursor:default}
#bgO button:focus-visible{outline:2px solid #f04e30;outline-offset:2px}
@media(hover:hover) and (min-width:1100px) and (prefers-reduced-motion:no-preference){
 body.pc-nha .main{min-height:0;min-width:0;overflow:clip!important;overflow-clip-margin:26px}body.pc .pcn .c3{overflow:clip;overflow-clip-margin:26px}
 body.pc .pcn .cuon{margin:0 -14px -8px;padding:6px 14px 14px}
 body.pc .noi{position:relative;transition:transform .32s cubic-bezier(.16,.84,.24,1),box-shadow .32s cubic-bezier(.16,.84,.24,1),background .2s;transform-style:preserve-3d}body.pc .mon.noi{position:absolute}body.pc :is(.m0,.m2,.m4).noi{transform-origin:0 50%}body.pc :is(.m1,.m3,.m5).noi{transform-origin:100% 50%}
 body.pc .noi.len{z-index:6;will-change:transform;transition-duration:.14s,.32s,.2s;transform:perspective(620px) translate3d(0,-7px,0) scale(var(--ns,1.045)) rotateX(var(--nx,0deg)) rotateY(var(--ny,0deg));background:#fff;box-shadow:0 0 0 1px rgba(23,24,27,.05),calc(var(--nb,0)*1px) 10px 14px -6px rgba(23,24,27,.16),calc(var(--nb,0)*2px) 30px 38px -14px rgba(23,24,27,.42)}
 body.pc .noi::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(circle 130px at var(--gx,50%) var(--gy,50%),rgba(240,78,48,.13),transparent 72%)}body.pc .noi.len::after{opacity:1}
 body.pc .cots .noi::after{background:radial-gradient(circle 110px at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.5),transparent 72%)}body.pc .cots .noi.len{background:repeating-linear-gradient(135deg,#f4f4f5 0 4px,#e9e9ec 4px 5px)}
 body.pc .noi.len:active{transform:perspective(620px) translate3d(0,-2px,0) scale(.985)}
 body.pc .th.noi{--ns:1.02}body.pc .th.noi[aria-pressed=true].len{box-shadow:inset 0 0 0 2px var(--nh),0 24px 34px -16px rgba(23,24,27,.42)}
 body.pc .pcn .o>span,body.pc .pcn .o>b{transition:transform .32s cubic-bezier(.16,.84,.24,1)}body.pc .pcn .o.len>span{transform:translate3d(0,0,18px)}body.pc .pcn .o.len>b{transform:translate3d(0,0,30px)}
 body.pc .mon.len img{transform:translate3d(0,-1px,24px) scale(1.07)!important}body.pc .th.len .a img{transform:translate3d(-5px,-4px,24px) scale(1.07)!important}
 body.pc .pcn .k:not(.c3){transition:box-shadow .32s}body.pc .pcn .k:not(.c3):hover{box-shadow:0 0 0 1px rgba(23,24,27,.03),0 22px 36px -22px rgba(23,24,27,.34)}
 body.pc:not(.pc-nha) #main :is(.kho-h,.dt-hai>button,.nv-the,.mm-the){transition:transform .28s cubic-bezier(.16,.84,.24,1),box-shadow .28s}body.pc:not(.pc-nha) #main :is(.kho-h,.dt-hai>button,.nv-the,.mm-the):hover{transform:translate3d(0,-4px,0);box-shadow:0 0 0 1px rgba(23,24,27,.05),0 22px 32px -16px rgba(23,24,27,.36);position:relative;z-index:2}
}
</style>`);

/* ---------- ô nổi khối theo chuột ---------- */
{const CH=".pcn .o,.pcn .th,.pcn .mon,.pcn .cots button";let o=null,cho=0,ev=null;
 const bo=()=>{if(!o)return;o.classList.remove("len");for(const k of ["--nx","--ny","--nb"])o.style.removeProperty(k);o=null;};
 document.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;ev=e;if(cho)return;cho=requestAnimationFrame(()=>{cho=0;const b=ev.target.closest?.(CH);if(b!==o){bo();if(b&&!pcUi.bay&&!document.getElementById("bgO")){o=b;if(!b.classList.contains("noi")){b.classList.add("noi");b.offsetWidth;}b.classList.add("len");}}
  if(!o)return;const w=o.offsetWidth,q=o.getBoundingClientRect(),x=Math.min(1,Math.max(0,(ev.clientX-q.left)/q.width)),y=Math.min(1,Math.max(0,(ev.clientY-q.top)/q.height)),n=w>200?5:9;
  o.style.setProperty("--ny",((x-.5)*2*n).toFixed(2)+"deg");o.style.setProperty("--nx",((.5-y)*2*n*.8).toFixed(2)+"deg");o.style.setProperty("--nb",((.5-x)*12).toFixed(1));o.style.setProperty("--gx",(x*100).toFixed(0)+"%");o.style.setProperty("--gy",(y*100).toFixed(0)+"%");});},{passive:true});
 document.addEventListener("pointerleave",bo);window.bgHa=bo;}

/* ---------- bảng nhỏ ---------- */
let bgDang=null;
const bgX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
/* tu = ô vừa bấm; than = HTML; nut = [[chữ, việc, chính?]]; xong(o) chạy sau khi dựng */
function bgMo(tu,{ten,phu="",than,nut=[],xong}){bgDong(1);window.bgHa?.();const r=tu.getBoundingClientRect(),n=document.createElement("div"),o=document.createElement("div");n.id="bgNen";o.id="bgO";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",ten);o.tabIndex=-1;
  o.innerHTML=`<div class="bd1"><span><h3>${esc(ten)}</h3>${phu?`<small>${esc(phu)}</small>`:""}</span><button class="x" aria-label="Đóng">${bgX}</button></div><div class="than">${than}</div>${nut.length?`<div class="chan">${nut.map(([c,,ch],i)=>`<button data-n="${i}"${ch?' class="ch"':""}>${esc(c)}</button>`).join("")}</div>`:""}`;
  document.body.append(n,o);bgDang={o,n,tu,r};bgDat();
  n.onclick=()=>bgDong();o.querySelector(".x").onclick=()=>bgDong();o.querySelector(".chan")?.addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(b)nut[+b.dataset.n][1](b);});
  xong?.(o);bgDat();o.focus({preventScroll:true});
  const q=o.getBoundingClientRect(),dx=r.left+r.width/2-q.left-q.width/2,dy=r.top+r.height/2-q.top-q.height/2,s=Math.max(.2,Math.min(.8,r.width/q.width));
  huA(n,[{opacity:0},{opacity:1}],260);huA(o,[{opacity:0,transform:`translate3d(${dx.toFixed(0)}px,${dy.toFixed(0)}px,0) scale(${s.toFixed(2)})`},{opacity:1,offset:.45},{opacity:1,transform:"none"}],440);
  huLan(o.querySelectorAll(".to,.anh,.hg,.cot7,h4,.rg"),{y:12,ms:420,cho:150,buoc:38});huLan(o.querySelectorAll(".anh img"),{y:18,s:.7,ms:620,cho:190});bgThanh(o);}
const bgThanh=o=>{o.querySelectorAll(".th1 i").forEach((i,k)=>huA(i,[{transform:"scaleX(0)"},{transform:"scaleX(1)"}],620,260+k*70));o.querySelectorAll(".cot7 i").forEach((i,k)=>huA(i,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],560,240+k*55));};
/* đặt cạnh ô vừa bấm, bên nào đủ chỗ thì đặt; điện thoại thì giữa màn hình */
function bgDat(){if(!bgDang)return;const {o,r}=bgDang,w=o.offsetWidth,h=o.offsetHeight,W=innerWidth,H=innerHeight,g=14;let x=W<760?(W-w)/2:r.right+g+w<=W-12?r.right+g:r.left-g-w>=12?r.left-g-w:(W-w)/2,y=W<760?(H-h)/2:r.top+r.height/2-h*.4;o.style.left=Math.max(12,Math.min(W-w-12,x))+"px";o.style.top=Math.max(12,Math.min(H-h-12,y))+"px";}
function bgDong(ngay){const d=bgDang;if(!d)return;bgDang=null;const xoa=()=>{d.o.remove();d.n.remove();};if(ngay||!huOn())return xoa();
  const q=d.o.getBoundingClientRect(),r=d.tu.isConnected?d.tu.getBoundingClientRect():d.r,s=Math.max(.2,Math.min(.8,r.width/q.width));d.n.style.pointerEvents=d.o.style.pointerEvents="none";
  d.n.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"});d.o.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translate3d(${(r.left+r.width/2-q.left-q.width/2).toFixed(0)}px,${(r.top+r.height/2-q.top-q.height/2).toFixed(0)}px,0) scale(${s.toFixed(2)})`}],{duration:220,easing:"cubic-bezier(.5,0,.8,.4)",fill:"forwards"});setTimeout(xoa,225);d.tu.focus?.({preventScroll:true});}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bgDang&&!document.querySelector(".hoi-nen,.mm-sh")){e.stopPropagation();bgDong();}},true);
addEventListener("resize",bgDat);
{const r0=render;render=function(){bgDong(1);return r0.apply(this,arguments);};}

/* ---------- nội dung ---------- */
const bgHg=(a,b,c="",phu="",tl)=>`<div class="hg"><span>${esc(a)}${phu?`<small>${esc(phu)}</small>`:""}${tl!=null?`<span class="th1"><i style="width:${Math.max(0,Math.min(100,tl)).toFixed(0)}%"></i></span>`:""}</span><b class="${c}">${esc(b)}</b></div>`;
const bgMau=v=>v<0?"do":v>0?"la":"";
const bgDi=(sec,f)=>()=>{f?.();ui.sec=sec;render();};
/* các khoản trong kỳ của một mảng: [tên, chú thích, lời] */
function bgMuc(t){const L=[];for(const p of t.B)L.push([khoTen(p),"Bán "+khoDM(p.bn.ngay)+(p.bn.ten?", "+p.bn.ten:""),khoLoi(p),p.bn.ngay]);for(const r of t.R)L.push([[r.sua,r.may].filter(Boolean).join(" · ")||"Phiếu sửa",khoDM(r.ngay)+(r.ten?", "+r.ten:""),(+r.tien||0)-(+r.von||0),r.ngay]);
  for(const z of t.XB)L.push([z.it.t||"Linh kiện","Bán "+khoDM(z.y.ngay),(+z.y.p||0)-(z.v||0),z.y.ngay]);for(const x of t.C)L.push([x.t||"Khoản khác",khoDM(x.ngay)+(x.ghi?", "+x.ghi:""),x.k==="chi"?-x.p:x.k==="loi"?x.p:x.p-(x.von||0),x.ngay]);
  return L.sort((a,b)=>String(b[3]).localeCompare(String(a[3])));}
const bgMucHtml=(L,n=6)=>L.length?L.slice(0,n).map(x=>bgHg(x[0],x[2]==null?"Chưa ghi vốn":pcD(x[2]),bgMau(x[2]),x[1])).join("")+(L.length>n?`<p class="rg">Còn ${L.length-n} khoản nữa ở trang Doanh thu.</p>`:""):`<p class="rg">Chưa có khoản nào.</p>`;

function bgLoi(tu){const n=hnay(),t=khoTong(n,n),M=KHO_MG.filter(x=>x[0]).map(([k,ten])=>[ten,khoTong(n,n,{mg:k}).loi]),mx=Math.max(1,...M.map(x=>Math.abs(x[1])));
  bgMo(tu,{ten:"Lời hôm nay",than:`<p class="to ${bgMau(t.loi)}">${pcD(t.loi)}</p>${M.map(([a,v])=>bgHg(a,pcD(v),bgMau(v),"",Math.abs(v)/mx*100)).join("")}<h4>Từng khoản hôm nay</h4>${bgMucHtml(bgMuc(t))}`,nut:[["Mở trang Doanh thu",bgDi("dt",()=>{khoUi.mg="";khoUi.ky="thang";khoUi.moc="";})]]});}
function bgTien(tu){const n=hnay(),t=khoTong(n,n),du=t.mat-(t.thu-t.chi),D=[["Thu vào",t.thu,"Bán máy, sửa, linh kiện"],["Nhập máy",-t.nhap],["Mua linh kiện",-t.lk],["Chi khác",-t.khac,"Gồm chi phí cố định"],["Khách nợ, khách trả nợ",du]].filter((x,i)=>!i||x[1]);
  const mx=Math.max(1,...D.map(x=>Math.abs(x[1])));bgMo(tu,{ten:"Tiền về tài khoản hôm nay",than:`<p class="to ${bgMau(t.mat)}">${pcD(t.mat)}</p>${D.map(([a,v,p])=>bgHg(a,pcD(v),bgMau(v),p||"",Math.abs(v)/mx*100)).join("")}`,nut:[["Mở trang Doanh thu",bgDi("dt",()=>{khoUi.mg="";khoUi.ky="thang";khoUi.moc="";})]]});}
function bgKho(tu){const M=khoHang(),vM=M.reduce((s,p)=>s+(khoVon(p)||0),0),L=lkTong(),r=ttKho(),mx=Math.max(1,vM,L.v||0),lau=M.slice().sort((a,b)=>(khoNgay(b)??-1)-(khoNgay(a)??-1)).slice(0,4);
  bgMo(tu,{ten:"Vốn tồn kho",than:`<p class="to">${pcT(r.von)}</p>${bgHg("Máy",pcT(vM),"",M.length+" máy còn hàng",vM/mx*100)}${bgHg("Linh kiện",pcT(L.v||0),"",r.nL+" món",(L.v||0)/mx*100)}${lau.length?`<h4>Nằm kho lâu nhất</h4>${lau.map(p=>{const g=khoNgay(p);return `<button class="hg" data-m="${p.id}"><span>${esc(khoTen(p))}<small>${g==null?"Chưa ghi ngày nhập":g?g+" ngày":"Nhập hôm nay"}</small></span><b>${khoVon(p)==null?"Chưa ghi giá":pcT(khoVon(p))}</b></button>`;}).join("")}`:""}`,
    nut:[["Mở Kho",bgDi("kho",()=>{khoUi.kt="may";khoUi.lkXem=0;khoUi.loc="con";})]],xong:o=>{o.querySelector(".than").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;const id=+b.dataset.m;bgDong();
      if($("#pcSan")){if(pcUi.ds!=="con"){pcUi.ds="con";pcVeDs(1);}pcChon(id);}else{khoUi.moXem=id;khoUi.kt="may";khoUi.lkXem=0;khoUi.sua=null;ui.sec="kho";render();}};}});}
function bgKhach(tu){const nut=[["Mở trang Khách vào web",bgDi("tk")]];bgMo(tu,{ten:"Khách vào web",phu:"7 ngày gần nhất",than:`<p class="rg">Đang tải…</p>`,nut});const d=bgDang;
  api({act:"thong-ke",n:7}).then(j=>{if(bgDang!==d)return;const S=j.so||{},L=(S.byDay||[]).slice().reverse(),mx=Math.max(1,...L.map(x=>+x.k||0)),hn=hnay(),h=L.find(x=>x.d===hn)||{},G=(S.gia||[]).slice(0,5),b=d.o.querySelector(".than");
    b.innerHTML=`<p class="to">${h.k||0} khách hôm nay</p>${L.length?`<div class="cot7">${L.map(x=>`<div class="${x.d===hn?"nay":""}"><b>${x.k||0}</b><i style="height:${Math.max(4,(x.k||0)/mx*72).toFixed(0)}px"></i>${+x.d.slice(8)}/${+x.d.slice(5,7)}</div>`).join("")}</div>`:""}${bgHg("Bấm gọi hôm nay",String(h.goi||0))}${bgHg("Bấm Zalo hôm nay",String(h.zalo||0))}${G.length?`<h4>Xem giá nhiều nhất</h4>${G.map(x=>bgHg(x.l,String(x.c))).join("")}`:""}`;
    bgDat();huLan(b.querySelectorAll(".to,.hg,.cot7,h4"),{y:10,ms:380,buoc:34});bgThanh(d.o);}).catch(e=>{if(bgDang===d)d.o.querySelector(".rg").textContent="Chưa tải được: "+e.message;});}
function bgMang(tu,mg){const K=khoKy(pcUi.ky,hnay()),t=khoTong(K.tu,K.den,{mg}),ten=KHO_MG.find(x=>x[0]===mg)[1],L=bgMuc(t),mx=Math.max(1,t.thu,Math.abs(t.loi));
  bgMo(tu,{ten,phu:K.ten+", "+L.length+" khoản",than:`<p class="to ${bgMau(t.loi)}">${pcD(t.loi)}</p>${bgHg("Thu vào",pcT(t.thu),"","",t.thu/mx*100)}${bgHg("Lời",pcD(t.loi),bgMau(t.loi),"",Math.abs(t.loi)/mx*100)}<h4>Mới nhất</h4>${bgMucHtml(L)}`,nut:[["Mở trang Doanh thu",bgDi("dt",()=>{khoUi.mg=mg;khoUi.ky=pcUi.ky;khoUi.moc="";})]]});}
function bgMay(tu,id){const p=khoUi.ds.find(x=>x.id===id);if(!p)return;const ban=p.tt==="ban",w=khoWeb(p),loi=khoLoi(p),n=khoNgay(p),A=[...khoWebAnh(p).map(k=>"/"+k),...p.anh.map(x=>khoSrc(x.k))],D=[["Giá nhập",p.gn==null?"Chưa ghi":pcT(p.gn),"",[p.ngn&&"Ngày "+khoDM(p.ngn),p.nguon].filter(Boolean).join(", ")],...(p.lk||[]).map(x=>[x.t||"Linh kiện",pcT(x.p),"","Linh kiện đã thay"]),[ban?"Bán được":"Giá bán",ban?pcT(p.bn.p):(w?.p||p.gb)>0?khoT(w?.p||p.gb):"Chưa ghi","",ban?["Ngày "+khoDM(p.bn.ngay),p.bn.ten].filter(Boolean).join(", "):w&&!w.ban?"Đang đăng trên web":n==null?"":n?"Trong kho "+n+" ngày":"Nhập hôm nay"],[ban?"Lời":"Lời dự kiến",loi==null?"Chưa tính được":pcD(loi),bgMau(loi)]];
  bgMo(tu,{ten:khoTen(p),phu:[p.mau,p.im&&"IMEI "+p.im].filter(Boolean).join(", "),than:`${A.length?`<div class="anh"><img src="${esc(A[0])}" alt=""></div>`:""}${D.map(x=>bgHg(...x)).join("")}${p.ghi?`<h4>Ghi chú</h4><p class="rg" style="padding-top:4px">${esc(p.ghi)}</p>`:""}`,
    nut:[...(p.im||p.sn?[["Lịch sử máy",()=>{bgDong(1);mayLsMo(p.im,p.sn);}]]:[]),["Mở để sửa, bán",bgDi("kho",()=>{khoUi.moXem=id;khoUi.kt="may";khoUi.lkXem=0;khoUi.sua=null;}),1]]});}
/* linh kiện: xem và sửa giá ngay trong bảng, lưu thẳng lên web */
function bgMon(tu,s){const p=pcMay(),d=pcDoi(p),[, tep,ten]=PC_MON.find(x=>x[0]===s);let m=null;for(const b of D.brands||[])for(const x of b.models)if(x.n===p.n&&x.sv[s])m=x;
  const mo=bgDi("gia",()=>{ui.b=p.b;ui.q=p.n;ui.s=s;}),L=m?m.sv[s]:[],k=t=>`s|${m.n}|${s}|${t[0]}`;
  bgMo(tu,{ten:ten+" "+p.n,phu:L.length?"Giá đang hiện trên web":"Chưa có giá",than:`<div class="anh"><img src="/bung/anh/${esc(d.a)}/${tep}.webp" alt="${esc(ten)}"></div>${L.map((t,i)=>{const v=eff(k(t),t[1]);return `<div class="hg"><span>${esc(t[0])}${t[5]?`<small>Bảo hành ${esc(t[5])}</small>`:""}</span><label class="gi"><input data-i="${i}" value="${esc(fmt(v))}" placeholder="${esc(t[2]&&t[2].length<12?t[2]:"Liên hệ")}" aria-label="Giá ${esc(t[0])}" autocomplete="off" inputmode="text"></label></div>`;}).join("")||`<p class="rg">Máy này chưa có giá cho món này.</p>`}`,
    nut:[["Mở bảng giá",mo],...(L.length?[["Lưu lên web",async b=>{const o=bgDang.o,doi={};let sai=0;o.querySelectorAll("[data-i]").forEach(i=>{const t=L[+i.dataset.i],v=parse(i.value),q=k(t);i.parentNode.classList.toggle("sai",v===undefined);if(v===undefined)return sai++;if(v!==eff(q,t[1]))doi[q]=v===t[1]?"goc":v;});
      if(sai)return toast("Ghi chưa đúng, gõ kiểu 1tr2 hoặc 700k",1);if(!Object.keys(doi).length)return bgDong();b.disabled=true;b.textContent="Đang lưu…";
      try{took(await api({act:"luu",doi}));for(const q in doi)delete P[q];bgDong();document.querySelectorAll(".mon").forEach(x=>{const v=pcGia(p,x.dataset.sua),e=x.querySelector("b"),c=v?"từ "+fmt(v):"Liên hệ";if(e&&e.textContent!==c)huSo(e,c,{tu:e.textContent});});toast("Đã lưu giá "+ten.toLowerCase()+" lên web.");}catch(e){toast(e.message,1);b.disabled=false;b.textContent="Lưu lên web";}},1]]:[])],
    xong:o=>{o.onkeydown=e=>{if(e.key==="Enter"&&e.target.dataset.i){e.preventDefault();o.querySelector(".chan .ch")?.click();}};o.querySelectorAll("input").forEach(i=>i.onfocus=()=>setTimeout(()=>i.select(),0));}});}

/* bấm ô nào thì mở bảng của ô đó; false = ô này vẫn chuyển trang như cũ */
function bgBam(b){const d=b.dataset;if(d.sua&&b.classList.contains("mon"))return bgMon(b,d.sua),true;if(d.mo)return bgMay(b,+d.mo),true;if(d.mg&&b.closest(".cots"))return bgMang(b,d.mg),true;
  if(!b.classList.contains("o"))return false;const id=b.querySelector(":scope>b")?.id;if(id!=="sKh"&&b.querySelector(".sk"))return true;if(id==="pcLoi")bgLoi(b);else if(id==="pcMatT")bgTien(b);else if(id==="pcVon")bgKho(b);else if(id==="sKh"&&!AI.tiem)bgKhach(b);else return false;return true;}
/* điện thoại: ba ô tiền và ô khách ở trang Hôm nay cũng mở bảng nhỏ */
document.addEventListener("click",e=>{if(ui.sec!=="nha"||document.body.classList.contains("pc"))return;const b=e.target.closest(".nha-tien button");if(b&&khoUi.ds&&!/…/.test(b.textContent)){e.stopPropagation();return [bgLoi,bgTien,bgKho][[...b.parentNode.children].indexOf(b)](b);}
  const k=e.target.closest(".mg-k .o");if(k&&!AI.tiem&&k.querySelector("#sKh,#sLh")){e.stopPropagation();bgKhach(k);}},true);
