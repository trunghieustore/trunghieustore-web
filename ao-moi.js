/* Áo mới trắng xanh (25/12/2026): đầu trang thay pin 3D theo từng lướt, khối bung linh kiện, bấm món nào chạy tới giá món đó.
   Nội dung, giá, cách chọn máy vẫn dùng mã cũ trong index.html (st, renderFrom, glide...). */
(()=>{
const el=document.documentElement,cham=matchMedia("(hover:none) and (pointer:coarse)").matches,V=window.AOV||"";
const kep=(x,a,b)=>Math.min(b,Math.max(a,x)),hen=ms=>new Promise(r=>setTimeout(r,ms));
let snapOff=0;const nhaSnap=(ms=1800)=>{snapOff=performance.now()+ms;el.classList.remove("snap")};
/* chạy tới đâu bằng mã thì tạm thả nấc dừng */
{const g=glide;glide=(t,...a)=>{if(!st.chon&&(t===$("s3")||t===$("s4")||t===$("result")))t=$("s2");if(coBung()){if(t===$("s4")||t===$("result"))return moMon();if(t===$("s3"))return chayBung()}nhaSnap(1000);g(t,...a)}}
/* logo: chờ ảnh giải mã xong mới bật ra, dấu TL trước, chữ tràn ra sau. Phần 3D đợi logo chạy xong mới tải */
const logoXong=(async()=>{await Promise.race([Promise.all([...document.querySelectorAll("#logo img")].map(i=>i.decode().catch(()=>{}))),hen(1500)]);el.classList.add("lg-on");await hen(2150)})();

/* ===== Đầu trang ===== */
const hero=$("hero"),stage=hero.querySelector(".stage"),cv=$("m3d"),anh=$("m3dAnh"),caps=[...$("scap").children],BUOC=.55,CUOI=6;
const G=[[80,160,.70,.60,.725],[170,140,.97,.62,.56],[158,178,.97,.66,.56],[200,170,.98,.66,.56],[196,170,.98,.66,.56],[126,176,.94,.66,.56],[80,160,.9,.78,.525]];
let step=-1,M=null;
/* ảnh đứng của từng cảnh: hiện ngay khi mở trang, thay bằng mô hình 3D khi tải xong (máy không chạy được 3D thì dùng luôn) */
const PX=[6,5.6471,5.3933,4.8,4.898,5.4545,6];
const datAnh=()=>{if(M)return;const W=stage.clientWidth,H=stage.clientHeight,i=Math.max(0,step),g=G[i],px=Math.min(W*g[2]/g[0],H*g[3]/g[1]),c=1200/PX[i]*px;
  const src=`may3d/canh-${i}.webp${V}`;if(anh.getAttribute("src")!==src)anh.src=src;anh.style.cssText=`width:${c}px;height:${c}px;left:${W/2-c/2}px;top:${H*g[4]-c/2}px`};
const datCanh=n=>{if(n===step)return;step=n;caps.forEach((c,i)=>c.classList.toggle("on",i===n-1));stage.dataset.canh=n;$("minihead").classList.toggle("show",n>0||scrollY>hero.offsetHeight*.9);M?M.toi(n):datAnh()};
/* màn hình khoá vẽ thẳng lên mặt kính của mô hình nên máy nghiêng thì chữ nghiêng theo */
const taiAnh=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
const manKhoa=(nen,logo,chu,ds,cuoi)=>{const c=document.createElement("canvas");c.width=1440;c.height=3072;const x=c.getContext("2d"),F='-apple-system,"SF Pro Text","Be Vietnam Pro",system-ui,sans-serif';
  x.drawImage(nen,0,0,1440,3072);const d=x.createLinearGradient(0,0,0,3072);d.addColorStop(0,"#0006");d.addColorStop(.5,"#0002");d.addColorStop(.72,cuoi?"#0009":"#0003");d.addColorStop(1,"#0006");x.fillStyle=d;x.fillRect(0,0,1440,3072);
  const hopAnh=(i,X,Y,w)=>x.drawImage(i,X,Y,w,w*i.height/i.width),n=new Date;x.textAlign="center";x.fillStyle="#fff";x.font=`600 74px ${F}`;if(!window.CHUP)x.fillText(`Thứ ${n.getDay()?n.getDay()+1:"CN"}, ${n.getDate()} thg ${n.getMonth()+1}`.replace("Thứ CN","Chủ nhật"),720,330);
  x.font=`800 350px "SF Pro Rounded",${F}`;x.fillStyle="#fffffff0";x.fillText("10:07",720,650);
  const xuong=(t,w)=>{const o=[];let d="";for(const k of t.split(" ")){if(d&&x.measureText(d+" "+k).width>w){o.push(d);d=k}else d=d?d+" "+k:k}o.push(d);return o};
  let y=cuoi?820:790;for(const[a,b,t]of ds){x.font=`400 60px ${F}`;const dg=xuong(t,1010),h=150+dg.length*74;x.fillStyle="#1d2430d9";x.beginPath();x.roundRect(60,y,1320,h,88);x.fill();x.lineWidth=3;x.strokeStyle="#ffffff30";x.stroke();
    x.fillStyle="#000";x.beginPath();x.roundRect(105,y+h/2-78,156,156,36);x.fill();hopAnh(logo,122,y+h/2-122*logo.height/logo.width/2,122);
    x.textAlign="right";x.fillStyle="#ffffff99";x.font=`400 50px ${F}`;x.fillText(b,1325,y+88);x.textAlign="left";x.fillStyle="#fff";x.font=`700 62px ${F}`;x.fillText(a,305,y+90);x.fillStyle="#fffffff0";x.font=`400 60px ${F}`;dg.forEach((l,i)=>x.fillText(l,305,y+166+i*74));y+=h+34}
  if(cuoi){hopAnh(logo,520,2210,400);hopAnh(chu,190,2480,1060)}return c};
const mo3d=async()=>{if(heroLite)return;try{
  const[mod,nen,logo,chu]=await Promise.all([import("./may3d/may3d.js"+V),taiAnh("may3d/tex/front_on.jpg"),taiAnh("logo-mark.png"),taiAnh("logo-text.png"),document.fonts?.ready]);
  const N=[["TrungHieuStore","bây giờ","Máy của bạn đã sửa xong ✓"],["Quà tặng","5 phút trước","Tặng cường lực cho mọi dịch vụ."],["Đang sửa","20 phút trước","Sửa trước mặt khách, lấy liền 30–45 phút."],["Báo giá","28 phút trước","Thay pin iPhone 11: 550k, bảo hành 12 tháng."],["Đã nhận máy","30 phút trước","Kiểm tra miễn phí, báo giá trước rồi mới sửa."]];
  const X=[["TrungHieuStore","bây giờ","Máy của bạn đã sửa xong ✓"],["Pin mới","bây giờ","Pin nguyên quả, bảo hành 12 tháng, lỗi là đổi."],["Quà tặng","bây giờ","Tặng cường lực cho mọi dịch vụ."]];
  const m=await mod.default(cv,{manDau:manKhoa(nen,logo,chu,N),manCuoi:manKhoa(nen,logo,chu,X,1)});
  M=m;M.toi(Math.max(0,step),1);stage.classList.add("co3d");window.MAY=M;
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();M=null;stage.classList.remove("co3d");datAnh()});
}catch(e){console.warn("3D",e)}};

/* ===== Khối bung linh kiện ===== */
const bs=$("bung"),bh=$("bungHop"),DUNG=[0,.36,.67,1],MA_BENH=[[/^XS?( Max)?$/,"x"],[/^XR$|^SE/,"xr"],[/^11/,"11"],[/^12/,"12"],[/^1[34]/,"14"],[/^15/,"15"],[/^16 Pro/,"16p"],[/^1[67]e/,"16e"],[/^17 Pro|^18/,"17p"],[/^Air/,"air"],[/^1[67]/,"16"]];
let K=null,DL=null,dang=0,bp=0,bn=0,maNay="",bt0=0;
const maCua=()=>{if(!DL||BR[st.b].kind!=="ip"||st.b!=="iphone"||!st.chon||st.mi<0)return"";const n=model().n;return Object.keys(DL).find(k=>DL[k].ten===n)||""};
const coBung=()=>!!maCua()&&!bh.hidden&&!document.body.classList.contains("mua");
const hienBung=()=>!bh.hidden&&!document.body.classList.contains("mua");
/* mỗi lướt một chặng: máy nguyên, bung ra, chiếu giá, xếp thành ô. Từng chặng tự chạy theo thời gian */
const tienDo=()=>{const t=performance.now(),dt=Math.min(.05,(t-bt0)/1000);bt0=t;const d=DUNG[bn]-bp;if(d){const toc=(Math.min(bp,DUNG[bn])<.355?.25:.36)*Math.max(1,Math.abs(d)/.36);bp=Math.abs(d)<=toc*dt?DUNG[bn]:bp+Math.sign(d)*toc*dt}return bp};
window.DAT_BUNG=(n)=>{bn=n;bp=DUNG[n]};
const doiMay=async()=>{const ma=maCua(),cu=bh.hidden;bh.hidden=!ma;document.body.classList.toggle("co-bung",!!ma);veLoi(ma);if(cu!==bh.hidden)xin();if(dang===3){bh.hidden=true;document.body.classList.remove("co-bung");veLoi("");return}if(!ma||ma===maNay)return;maNay=ma;if(K&&dang===2)await K.may(ma);else if(!dang&&gan)moBung()};
let gan=0;
const moBung=async()=>{if(dang||!maNay)return;dang=1;const ma=maNay;try{K=await(await import("./bung/bung.js"+V)).default(bs,ma,{gia:window.GIA_SUA||{},tienDo,nhom:nhomCua});dang=2;window.K=K;window.NHOM=nhomCua;if(maNay!==ma)await K.may(maNay)}catch(e){console.warn("bung",e);dang=3;bh.hidden=true;document.body.classList.remove("co-bung");veLoi("")}};
Promise.all([import("./bung/du-lieu.js"+V),import("./bung/anh-them.js"+V)]).then(([m,t])=>{DL=m.default;CO=t.default;doiMay();new IntersectionObserver(e=>{if(e[0].isIntersecting){gan=1;moBung()}},{rootMargin:"120% 0px"}).observe($("s2"))}).catch(()=>{});
{const f=renderFrom;renderFrom=l=>{document.body.classList.toggle("chua-chon",!st.chon);f(l);doiMay()}}
document.body.classList.toggle("chua-chon",!st.chon);
{const f=setMode;setMode=(...a)=>{f(...a);xin()}}
/* Mỗi nhóm gồm các món, các bệnh liên quan nhau: tên, giá, dịch vụ + số loại trên trang, ảnh thật riêng */
const giaChu=t=>t.p==null?(t.na||"Liên hệ").replace("Máy mới, chưa","Chưa"):t.p===0?"Miễn phí":(t.from?"từ ":"")+vnd(t.p)+"đ";
const mayTen=n=>{for(const l of Object.values(BR.iphone.series))for(const m of l)if(m.n===n)return m};
let CO={};
const nhomCua=ma=>{const m=mayTen(DL[ma].ten),d=n=>`bung/anh/${ma}/${n}.webp`,co=CO[ma]||{},o={},ds={},L=s=>ds[s]??=types("iphone",m,s);
  const M=(s,re,ten,anh,k)=>{const i=L(s).findIndex(t=>re.test(t.n));return i<0?null:{ten:ten||L(s)[i].nn||L(s)[i].n,gia:giaChu(L(s)[i]),s,t:i,anh,...k}},loc=a=>a.filter(Boolean);
  o.man=L("man").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"man",t:i,mau:"man"}));
  o.pin=L("pin").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"pin",t:i,anh:d("pin")}));
  o.lung=loc([M("lung",/./,"Kính lưng","",{mau:"lung"})]);
  const tr=/trong|mic/i,mic=M("loa",tr,"Mic",d("mic")),trong=M("loa",tr,"Loa trong",d(co.loatrong?"loatrong":"rung")),rung=M("loa",tr,"Rung",d("rung"));
  o.sac=loc([M("sac",/./,"Chân sạc",d("sac")),mic]);
  o.cam=loc([M("cam",/camera sau/i,"Camera sau",d("cam")),M("cam",/camera trước/i,"Camera trước",d("face")),M("cam",/kính camera/i,"Kính camera",d("kinhcam"))]);
  o.loa=loc([M("loa",/loa ngoài/i,"Loa ngoài",d("loa")),trong,rung,mic]);
  o.rung=loc([rung,o.loa[0],trong,mic]);o.loa.quay=o.rung.quay=2; /* trên lưới mỗi ô nhảy hai món đầu để các ô không hiện trùng nhau, bấm vào thì đủ */
  o.face=m.fid&&FID[m.fid]?["Face ID","Lỗi hồng ngoại"].map((ten,i)=>{const p=FID[m.fid][1][i];return{ten,gia:p==null?"Liên hệ":"từ "+vnd(p)+"đ",s:"faceid",t:0,p,anh:d("face")}}):[o.cam[1]];
  const bo=MA_BENH.find(([r])=>r.test(m.n.replace("iPhone ","")))?.[1]||"14";
  o.main=loc([[/Lỗi cơ bản/,"Lỗi nhẹ"],[/Hư IC/,"Hư IC"],[/Mất sóng/,"Mất sóng"],[/Mất wifi/,"Mất wifi"],[/Không lên nguồn/,"Mất nguồn"],[/tắt nguồn/,"Nóng, tự tắt"],[/ổ cứng/,"Ổ cứng"],[/Treo logo/,"Treo táo"]].map(([r,t],i)=>M("main",r,t,`bung/anh/benh/${bo}-${i}.webp`,{kin:1})));
  o.epkinh=loc([M("epkinh",/ép kính/i,"",d("den")),M("epkinh",/cảm ứng/i,"",d("man"))]);
  o.nuoc=L("nuoc").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"nuoc",t:i}));
  o.nut=L("nut").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"nut",t:i,anh:d(co.nut?"nut":DL[ma].long?"long":"main")}));
  o.vo=loc([DL[ma].long?M("vo",/./,"Thay vỏ",d("long")):M("vo",/./,"Thay vỏ","",{mau:"lung"})]);
  return o};
/* ảnh theo màu máy: lưng hoặc hình nền */
const anhMau=(ma,loai)=>DL[ma].mau.map(([c])=>`bung/anh/${ma}/${loai==="lung"?"lung-"+c:CO[ma]?.man.includes(c)?"man-"+c:"man"}.webp`);
/* bấm thẳng vào linh kiện, nhãn giá hoặc ô ảnh: mở ô thông tin của đúng món đang hiện */
bs.addEventListener("click",e=>{const x=e.target.closest(".bung-o li,.n"),li=x&&x.matches("li"),m=x?(li&&bp<.9?null:x.dataset.m):K&&K.cham(e.clientX,e.clientY);if(m)moO(m,K&&(li||m==="man")?K.muc(m):0)});
bs.addEventListener("keydown",e=>{const x=e.target.closest(".bung-o li");if(x&&(e.key==="Enter"||e.key===" ")){e.preventDefault();moO(x.dataset.m,K?K.muc(x.dataset.m):0)}});

/* ô thông tin: dùng đúng phần giá có sẵn của trang, xếp lại cho vừa một màn điện thoại, đóng thì trả về chỗ cũ */
const om=document.createElement("dialog");om.id="oMon";om.setAttribute("aria-labelledby","omT");
om.innerHTML='<header><div><h3 id="omT"></h3><p></p></div><button type="button" class="om-x" aria-label="Đóng">✕</button></header><div class="om-than"><div class="om-chon"></div></div>';document.body.append(om);
const than=om.lastChild,chon=than.firstChild,NHN={man:"Màn hình",pin:"Pin",main:"Sửa main",epkinh:"Ép kính, cảm ứng",nuoc:"Máy vào nước"};
let oN=null,oJ=0,oG="",oT=0;
const doiMuc=j=>{oJ=j;const x=oN[j];st.s=x.s;st.t=x.t;[...chon.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===j));renderResult(true)};
/* phần giá vẽ xong thì thay ảnh thật đúng món, đúng bệnh; lưng và màn đổi màu theo máy */
const veO=()=>{clearInterval(oT);if(!oN)return;const x=oN[oJ],ma=maCua(),r=$("result"),big=r.querySelector(".big");om.querySelector("h3").textContent=NHN[oG]||x.ten;
  r.querySelector("h3").textContent=x.ten;
  if(x.p!==undefined&&oJ){const p=r.querySelector(".price");p.classList.toggle("na",x.p==null);p.innerHTML=x.p==null?"Liên hệ báo giá":`<small>từ </small>${vnd(x.p)}<small> đ</small>`;const c=r.querySelector(".r-old");if(c&&x.p==null)c.remove();else if(c)c.innerHTML=`<s>${vnd(oldP(x.p,model().n+x.ten))} đ</s><b>Giảm ${offOf(x.p,model().n+x.ten)}%</b>`}
  const ds=x.mau?anhMau(ma,x.mau):x.anh?[x.anh]:null;if(!ds)return;
  big.className="big om-anh"+(x.kin?" kin":"");big.innerHTML=`<img src="${ds[0]}" alt="${x.ten} ${model().n}"><img alt="">`;
  if(ds.length>1&&motionOK){let i=0,f=0;const im=big.children;oT=setInterval(async()=>{i=(i+1)%ds.length;const n=im[1-f],c=im[f];n.src=ds[i];await n.decode().catch(()=>{});n.style.opacity=1;c.style.opacity=0;f=1-f},2100)}};
{const f=renderResult;renderResult=p=>{f(p);if(oN)veO()}}
const moO=(g,j=0)=>{const ma=maCua();if(!ma)return;const N=nhomCua(ma)[g];oG=g;oN=g==="khac"?null:N;oJ=Math.min(j,(N?.length||1)-1);
  than.className="om-than "+g;chon.hidden=!oN||oN.length<2;
  if(oN){const coAnh=/^(main|cam|loa|rung|sac)$/.test(g);chon.dataset.n=oN.length;chon.innerHTML=oN.map((x,i)=>`<button type="button" data-j="${i}">${coAnh?`<img class="${x.kin?"kin":""}" src="${x.anh}" alt="">`:""}<b>${x.ten}</b><span>${x.gia}</span></button>`).join("");doiMuc(oJ)}
  else{st.s="khac";st.t=0;renderFrom(3);om.querySelector("h3").textContent="Lỗi khác"}
  om.querySelector("p").textContent=model().n;
  if(!om.open){than.append($("stage4"),$("result"));om.showModal();el.classList.add("co-o")}than.scrollTop=0};
chon.addEventListener("click",e=>{const b=e.target.closest("button");if(b)doiMuc(+b.dataset.j)});
/* tới từ thanh tìm kiếm, banner: mở đúng món theo dịch vụ đang chọn */
const moMon=()=>{const s=st.s,N=nhomCua(maCua()),g={faceid:"face",camung:"epkinh"}[s]||s;moO(N[g]?g:"khac",Math.max(0,(N[g]||[]).findIndex(x=>x.t===st.t)))};
om.addEventListener("close",()=>{if(om.open)return;clearInterval(oT);oN=null;const h=document.querySelector("#s4 .other-hint");h.before($("stage4"),$("result"));el.classList.remove("co-o")});
om.addEventListener("click",e=>{if(e.target===om||e.target.closest(".om-x"))om.close()});

/* chọn đời xong: chạy tới hình máy nguyên rồi dừng ở đó. Khách lướt thì máy mới bung ra */
const chayBung=()=>{nhaSnap(1100);gan=1;moBung();bn=0;bp=0;const id=++glideId,a=scrollY,t0=performance.now(),b=()=>bh.getBoundingClientRect().top+scrollY;if(!motionOK)return scrollTo(0,b());
  const f=t=>{if(id!==glideId)return;const k=kep((t-t0)/620,0,1);scrollTo(0,a+(b()-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f);else{snapOff=0;xin()}};requestAnimationFrame(f)};

/* các lỗi ngoài chín món đã có trong hình bung. Bệnh main gộp một ô, bấm vào mới hiện từng bệnh */
const s3h=$("s3").querySelector("h2"),s3p=$("s3").querySelector(".sec-head>p"),s3n=$("s3").querySelector(".n"),S3=[s3h.textContent,s3p.textContent];
const veLoi=ma=>{s3h.textContent=ma?"Các lỗi khác":S3[0];s3p.textContent=ma?"Bấm vào lỗi của máy để xem giá, bảo hành.":S3[1];s3n.textContent=ma?4:3;
  const hop=$("svcs");if(!ma){if(hop.dataset.ma){hop.dataset.ma="";renderSvcs()}return}if(hop.dataset.ma===ma&&hop.querySelector("[data-g]"))return;hop.dataset.ma=ma;
  const N=nhomCua(ma),m=model(),o=[],O=(g,j,ten,gia)=>{const x=N[g]?.[j];if(x)o.push([g,j,ten||x.ten,gia||x.gia,x.anh?`<img class="anhl" src="${x.anh}" alt="" loading="lazy">`:x.mau?`<img class="anhl" src="${anhMau(ma,x.mau)[0]}" alt="" loading="lazy">`:ill(x.s,"iphone",m)])};
  N.epkinh.forEach((x,i)=>O("epkinh",i));O("cam",2);O("cam",1);O("loa",1);O("loa",3);O("loa",2);
  const gm=minPrice(types("iphone",m,"main"));o.push(["main",0,"Sửa main",gm==null?"Liên hệ":"từ "+vnd(gm)+"đ",`<img class="anhl" src="bung/anh/${ma}/main.webp" alt="" loading="lazy">`]);
  O("nuoc",0,"Máy vào nước");O("nut",0,"Nút nguồn, âm lượng, flash");O("vo",0);o.push(["khac",0,"Lỗi khác","Tả lỗi, tiệm gọi lại",ill("khac","iphone",m)]);
  hop.innerHTML=o.map(([g,j,n,p,a])=>`<button class="svc" type="button" data-g="${g}" data-j="${j}" data-n="${n}">${a}<span class="sn">${n}</span><span class="sp">${p}</span></button>`).join("")};
$("svcs").addEventListener("click",e=>{const t=e.target.closest(".svc");if(!t||!coBung())return;e.stopImmediatePropagation();moO(t.dataset.g,+t.dataset.j)},true);

/* chọn đời iPhone: bảy máy thông dụng, còn lại nằm sau dòng "Bạn dùng máy khác" (dùng chung cho bên sửa và bên bán) */
const PHO=["17","16","15","14","13","12","11"].map(x=>`iPhone ${x} Pro Max`),moRong={};
const gonMay=(hop,o,tenCua,ip)=>{const gon=ip&&!o.value.trim();hop.classList.toggle("gon",gon);const mo=()=>!gon||moRong[hop.id];
  if(gon){const nut=[...hop.querySelectorAll(".model")],pho=PHO.map(n=>nut.find(b=>tenCua(b)===n)).filter(Boolean),d=document.createElement("button");
    if(nut.some(b=>b.getAttribute("aria-pressed")==="true"&&!pho.includes(b)))moRong[hop.id]=1;
    pho.forEach(b=>{b.classList.add("pho");b.classList.remove("ani");const n=tenCua(b),u=devImg("iphone",{n});b.dataset.g=grpOf(n)||"";b.innerHTML=(u?`<i class="hai"><img src="${u}" alt=""><img alt=""></i>`:"")+`<span>${n.replace("iPhone ","").replace(" ","<br>")}</span>`;b.setAttribute("aria-label",n)});
    d.type="button";d.className="them-may";d.textContent="Bạn dùng máy khác";d.setAttribute("aria-expanded",!!mo());
    d.addEventListener("click",e=>{e.stopPropagation();const y=d.getBoundingClientRect().top;moRong[hop.id]=!moRong[hop.id];const m=!!moRong[hop.id];hop.classList.toggle("mo",m);o.hidden=!m;d.setAttribute("aria-expanded",m);scrollBy(0,d.getBoundingClientRect().top-y)});
    hop.prepend(...pho,d)}
  hop.classList.toggle("mo",!!mo());if(document.activeElement!==o)o.hidden=!mo()};
{const f=renderModels;renderModels=()=>{f();gonMay($("models"),$("q"),b=>b.dataset.mi==null?"":BR[st.b].series[b.dataset.ser][+b.dataset.mi].n,st.b==="iphone")};$("q").addEventListener("input",()=>renderModels())}
{const f=tmRender;tmRender=()=>{f();gonMay($("tmM"),$("tmQ"),b=>b.dataset.m,tm.b==="iphone")};$("tmQ").addEventListener("input",()=>tmRender())}
renderModels();tmRender();
/* bảy ô đổi màu cùng một lúc: tải xong hết ảnh màu kế tiếp rồi mới chuyển. Đang lướt hoặc khuất màn hình thì nghỉ */
let mauPho=0,luotLuc=0,banPho=0;
if(motionOK)setInterval(async()=>{if(banPho||document.hidden||performance.now()-luotLuc<250)return;const hop=[$("models"),$("tmM")].find(h=>{const y=h.getBoundingClientRect();return h.offsetParent&&y.bottom>0&&y.top<innerHeight});if(!hop)return;
  const o=[...hop.querySelectorAll(".pho[data-g]")].filter(b=>IMG[b.dataset.g]);if(!o.length)return;banPho=1;const n=mauPho+1;
  const ds=await Promise.all(o.map(async b=>{const c=IMG[b.dataset.g],im=b.querySelectorAll(".hai img"),f=+(b.dataset.f||0),k=im[1-f];k.src=imgSrc(b.dataset.g,c[n%c.length][0]);await k.decode().catch(()=>{});return[b,k,im[f],1-f]}));
  ds.forEach(([b,k,c,f])=>{k.style.opacity=1;c.style.opacity=0;b.dataset.f=f});mauPho=n;banPho=0},1900);
addEventListener("scroll",()=>{luotLuc=performance.now()},{passive:true});

/* phần nào khuất màn hình thì cho hiệu ứng lặp của phần đó nghỉ: đây là chỗ ngốn máy nhất khi lướt */
{const io=new IntersectionObserver(e=>e.forEach(x=>x.target.classList.toggle("nghi",!x.isIntersecting)),{rootMargin:"60px 0px"});
  document.querySelectorAll("body>:not(script,style,link,dialog,main,.fabs,.updating),main>*,.gs>*").forEach(x=>{if(getComputedStyle(x).position!=="fixed")io.observe(x)});io.observe($("brandline"))}

/* ===== Lướt: chọn cảnh + nấc dừng ===== */
let tk=0,nghiS=0;
const luot=()=>{tk=0;const y=scrollY,H=innerHeight,hv=stage.offsetHeight||H,b=hv*BUOC;
  if(!heroLite){const ut=y/b;let n=Math.max(0,step);while(n<CUOI&&ut>n+.35)n++;while(n>0&&ut<n-.65)n--;if(y<hero.offsetHeight+H)datCanh(n)}
  $("minihead").classList.toggle("show",step>0||y>hv*.5);
  document.body.classList.toggle("o-dau0",y<hero.offsetHeight-H*.35);document.body.classList.toggle("o-dau",!heroLite&&y>b*.4&&y<hero.offsetHeight-H*.35);
  let trong=false,cuoi=!heroLite&&y>=CUOI*b-3&&y<hero.offsetHeight,vung=!heroLite&&y<hero.offsetHeight-4;
  if(hienBung()){const t=bh.getBoundingClientRect().top,cao=bh.offsetHeight,u=-t/(H*BUOC);trong=t<H*.4&&t+cao>H*.45;while(bn<3&&u>bn+.35)bn++;while(bn>0&&u<bn-.65)bn--;vung=vung||(t<H*.22&&t+cao>4);cuoi=cuoi||(u>=2.99&&t+cao>4)}
  /* đứng ở nấc cuối một nhịp thì thả nấc, vuốt nhẹ cũng qua được phần dưới */
  if(!cuoi)nghiS=0;else if(!nghiS){nghiS=performance.now();setTimeout(xin,380)}else if(performance.now()-nghiS>350)vung=false;
  document.body.classList.toggle("trong-bung",trong);
  const sn=cham&&motionOK&&vung&&performance.now()>snapOff;if(sn!==el.classList.contains("snap"))el.classList.toggle("snap",sn)};
const xin=()=>{if(!tk)tk=requestAnimationFrame(luot)};
addEventListener("scroll",xin,{passive:true});addEventListener("resize",()=>{datAnh();xin()});
$("sskip").addEventListener("click",()=>glide($("gs"),-60));
datCanh(0);datAnh();luot();
/* tải mô hình 3D sau khi logo đã bung xong để hai việc không giành máy */
if(!heroLite)Promise.all([logoXong,document.readyState==="complete"?0:new Promise(r=>addEventListener("load",r,{once:true}))]).then(mo3d);
})();
