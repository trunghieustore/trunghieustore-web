/* Áo mới trắng xanh (25/12/2026): đầu trang, lướt, khối bung linh kiện, bấm món nào chạy tới giá món đó.
   Nội dung, giá, cách chọn máy vẫn dùng mã cũ trong index.html (st, renderFrom, glide...). */
(()=>{
const el=document.documentElement,cham=matchMedia("(hover:none) and (pointer:coarse)").matches,V="?v=32";
const kep=(x,a,b)=>Math.min(b,Math.max(a,x)),hen=ms=>new Promise(r=>setTimeout(r,ms));
let snapOff=0,san=0;const nhaSnap=(ms=1800)=>{san=0;snapOff=performance.now()+ms;el.classList.remove("snap")};
/* chạy tới đâu bằng mã thì tạm thả nấc dừng */
{const g=glide;glide=(t,...a)=>{if(CHO&&st.chon&&t===$("s3"))return moDv(CHO);if(!st.chon&&(t===$("s3")||t===$("s4")||t===$("result")))t=$("s2");if(coBung()){if(t===$("s4")||t===$("result"))return moMon();if(t===$("s3"))return chayBung()}nhaSnap(1000);const n=cham?nacCua(t):null;if(n!=null)a=[n-t.getBoundingClientRect().top-scrollY];g(t,...a)}}
/* màn mở giọt nước nằm ở mo-man.js. File đó không tải được thì gỡ màn mở ngay */
Promise.resolve(window.MOMAN).then(()=>{$("moMan")?.remove();el.classList.remove("dang-intro");el.classList.add("lg-on")});

/* ===== Đầu trang ===== */
/* Biển hiệu và ảnh chiếc 15 Pro Max đứng yên, CSS lo hết chỗ đứng (cảnh lướt thay pin chủ tiệm cho bỏ 26/12/2026). BUOC: mỗi nấc của khối bung dài mấy phần màn hình */
const hero=$("hero"),BUOC=.55;
/* chiều cao một màn hình tính theo --hv: innerHeight của iPhone to ra khi thanh địa chỉ thu lại, đo theo nó thì nấc bị lệch */
const manHinh=()=>Math.round(parseFloat(el.style.getPropertyValue("--hv"))*100)||innerHeight;

/* ===== Khối bung linh kiện ===== */
const bs=$("bung"),bh=$("bungHop"),DUNG=[0,.67,1],MA_BENH=[[/^XS?( Max)?$/,"x"],[/^XR$|^SE/,"xr"],[/^11/,"11"],[/^12/,"12"],[/^1[34]/,"14"],[/^15/,"15"],[/^16 Pro/,"16p"],[/^1[67]e/,"16e"],[/^17 Pro|^18/,"17p"],[/^Air/,"air"],[/^1[67]/,"16"]];
let K=null,DL=null,dang=0,bp=0,bn=0,maNay="",bt0=0;
/* hãng của đời máy: Android ghi hẳn hãng trong bảng dữ liệu */
const hangMa=ma=>DL?.[ma]?.hang||(ma.startsWith("ipad")?"ipad":"iphone");
/* 28/12: ảnh linh kiện theo đúng máy đang chọn. dv/m/<đời>.webp là dải 16 ô: đời đó thiếu món nào thì đã lấy của máy cùng hãng */
const LKO={manzin:0,pin:1,lung:2,cam:3,face:4,kc:5,sac:6,loa:7,loatrong:8,mic:9,rung:10,nut:11,long:12,den:13,man:14,main:15},LKH={iphone:1,ipad:1,samsung:1,xiaomi:1,oppo:1,vivo:1,realme:1};
window.__anhLK=(b,n,d)=>{if(!b||!d)return null;const f=String(d[4]||"").split("/").pop().replace(/\.webp$/,"");let c=/^lung-/.test(f)?2:/^mic-/.test(f)?9:LKO[f];
 if(/^15-\d/.test(f)){if(/^(iphone|ipad)$/.test(b))return null;c=15}if(c==null)return null;
 const ma=n&&DL?Object.keys(DL).find(k=>DL[k].ten===n&&hangMa(k)===b)||"":"",sp=ma||(LKH[b]?"hang-"+b:"");return sp?{sp,c}:null};
window.__oLK=x=>x?`<i class="lk-sp" style="background-image:url(dv/m/${x.sp}.webp?v=1);background-position:${(x.c/15*100).toFixed(3)}% 50%"></i>`:"";
const maCua=()=>{if(!DL||!st.chon||st.mi<0)return"";const n=model().n;return Object.keys(DL).find(k=>DL[k].ten===n&&hangMa(k)===st.b)||""};
const coBung=()=>!!maCua()&&!bh.hidden&&!document.body.classList.contains("mua");
const hienBung=()=>!bh.hidden&&!document.body.classList.contains("mua");
/* mỗi lướt một chặng: máy nguyên, bung ra kèm giá. từng món bay vào ô thành bảng giá. Lướt lên thì gom lại đúng như vậy. Từng chặng tự chạy theo thời gian */
const tienDo=()=>{if(el.classList.contains("co-o")){bt0=performance.now();return bp}const t=performance.now(),dt=Math.min(.05,(t-bt0)/1000);bt0=t;const d=DUNG[bn]-bp;if(d){const toc=(bp<.36?.17:bp<(d>0?.67:.68)?.21:.206)*(d<0?1.7:1);bp=Math.abs(d)<=toc*dt?DUNG[bn]:bp+Math.sign(d)*toc*dt;if(bp===DUNG[bn])setTimeout(()=>{try{luot()}catch(e){}},30)}return bp};
window.DAT_BUNG=(n)=>{bn=n;bp=DUNG[n]};
const doiMay=async()=>{const ma=maCua(),cu=bh.hidden;bh.hidden=!ma;document.body.classList.toggle("co-bung",!!ma);veLoi(ma);if(cu!==bh.hidden)xin();if(dang===3){bh.hidden=true;document.body.classList.remove("co-bung");veLoi("");return}if(!ma||ma===maNay)return;if(cheTrang()){choBung=1;return}maNay=ma;if(K&&dang===2)await K.may(ma);else if(!dang&&gan)moBung()};
/* 28/12 hiệu năng: khách chọn máy ở trang Dịch vụ thì khối bung 3D ở trang chủ (đang bị che) đợi khách về trang chủ mới tải hình máy đó. Tải ngay là giải mã cả chục ảnh lớn đúng lúc khách đang lướt trang Dịch vụ */
let choBung=0;const cheTrang=()=>/\bco-(trang|dv|thu)\b/.test(document.documentElement.className);
new MutationObserver(()=>{if(choBung&&!cheTrang()){choBung=0;doiMay()}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
let gan=0;
const moBung=async()=>{if(dang||!maNay)return;dang=1;const ma=maNay;try{const B=await import("./bung/bung.js"+V);giaAndroid(Object.fromEntries(Object.entries(B.DL).filter(([,x])=>x.hang)));K=await B.default(bs,ma,{gia:window.GIA_SUA||{},tienDo,nhom:nhomCua});dang=2;window.K=K;window.NHOM=nhomCua;if(maNay!==ma)await K.may(maNay)}catch(e){console.warn("bung",e);dang=3;bh.hidden=true;document.body.classList.remove("co-bung");veLoi("")}};
Promise.all([import("./bung/du-lieu.js"+V),import("./bung/anh-them.js"+V),import("./bung/du-lieu-ipad.js"+V),import("./bung/du-lieu-android.js"+V)]).then(([m,t,p,a])=>{DL={...m.default,...p.default,...a.default};setTimeout(()=>dispatchEvent(new Event("dl-xong")));CO={...t.default};for(const[k,x]of Object.entries(a.default)){CO[k]=x.co;if(x.kc)KC[k]=x.kc}giaAndroid(a.default);doiMay();new IntersectionObserver(e=>{if(e[0].isIntersecting){gan=1;moBung()}},{rootMargin:"120% 0px"}).observe($("s2"))}).catch(()=>{});
{const f=renderFrom;renderFrom=l=>{document.body.classList.toggle("chua-chon",!st.chon);f(l);doiMay()}}
document.body.classList.toggle("chua-chon",!st.chon);
{const f=setMode;setMode=(...a)=>{f(...a);xin()}}
/* Android: giá trong hình bung lấy thẳng từ bảng giá của trang, nên sửa ở /quan-tri là đổi theo */
const giaAndroid=ds=>{for(const x of Object.values(ds))Object.defineProperty(x,"gia",{configurable:true,get(){
  const m=mayTen(x.ten,x.hang),L=s=>types(x.hang,m,s),g=t=>[null,t?.p??null,t?.from?1:0],tim=(s,re)=>g(L(s).find(t=>re.test(t.n)));
  return{man:L("man").filter(t=>!/^Màn phụ/.test(t.n)).map(t=>[(t.nn||t.n).replace(/^Màn (thay thế |hình )?/,"").replace(/ \(.*/,"").replace(/^./,c=>c.toUpperCase()),...g(t)]),pin:g(L("pin").find(t=>t.p!=null)||L("pin")[0]),lung:g(L("lung")[0]),sac:tim("sac",/cả cụm/i),cam:tim("cam",/camera sau/i),face:tim("cam",/camera trước/i),loa:g(L("loa")[0]),rung:g(L("loa")[0]),nut:g(L("nut")[0]),main:tim("main",/Lỗi cơ bản/)}}})};
/* Mỗi nhóm gồm các món, các bệnh liên quan nhau: tên, giá, dịch vụ + số loại trên trang, ảnh thật riêng */
const giaChu=t=>t.p==null?(t.na||"Liên hệ").replace("Máy mới, chưa","Chưa"):t.p===0?"Miễn phí":(t.from?"từ ":"")+vnd(t.p)+"đ";
const mayTen=(n,b)=>{for(const l of Object.values(BR[b].series))for(const m of l)if(m.n===n)return m};
let CO={},CHO=null; /* CHO: dịch vụ khách chọn trong menu ba gạch trước khi chọn đời máy */
const anhIpad=(ten,n)=>{const a=partImg(ten,n,"man"),u=Array.isArray(a)?a[0]:a;return u?(/[\/.]/.test(u)?u:`ph/${u}.webp`):""};
/* ảnh màn riêng từng loại: zin chụp từ máy zin mở ra (iFixit), LCD và OLED là ảnh màn thay thế. Đời dưới đây chưa có ảnh LCD, OLED riêng */
const MANLO=new Set(["iphone-17e","iphone-18-pro","iphone-18-pro-max"]);
const nhomCua=ma=>{const b=hangMa(ma),pad=b==="ipad",an=!!DL[ma].hang,m=mayTen(DL[ma].ten,b),d=n=>`bung/anh/${ma}/${n}.webp`,co=CO[ma]||{},o={},ds={},L=s=>ds[s]??=types(b,m,s);
  const M=(s,re,ten,anh,k)=>{const i=L(s).findIndex(t=>re.test(t.n));return i<0?null:{ten:ten||L(s)[i].nn||L(s)[i].n,gia:giaChu(L(s)[i]),s,t:i,anh,...k}},loc=a=>a.filter(Boolean);
  o.man=L("man").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"man",t:i,mau:"man",lk:an||ma==="iphone-duo"?d(/^Màn (ngoài|phụ)/.test(t.n)&&(co.manngoai||ma==="iphone-duo")?"manngoai":co.manden?"den":"manzin"):pad?anhIpad(t.n,m.n)||d("den"):d(MANLO.has(ma)&&!/zin/i.test(t.n)?"manlk":/zin/i.test(t.n)?"manzin":/OLED/i.test(t.n)?"manoled":ma==="iphone-air"?"manoled":"manlcd")}));
  o.man.sort((x,y)=>/^Màn phụ/.test(x.ten)-/^Màn phụ/.test(y.ten)); /* máy gập: màn chính trước, khớp thứ tự trong hình bung */
  o.pin=L("pin").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"pin",t:i,anh:d("pin")}));
  o.lung=loc([M("lung",/./,VONHOM.test(m.n)?"Thay vỏ lưng":"Kính lưng","",{mau:"lung"})]);
  if(pad)o.lung=loc([M("vo",/./,"Vỏ lưng","",{mau:"lung"})]);
  const tr=pad?/^$/:an?/./:/trong|mic/i,mic=M("loa",tr,"Mic","bung/anh/benh/mic-1.webp",{anh2:"bung/anh/benh/mic-2.webp",mo:"Chỉ thay con mic rời, giữ nguyên cáp sạc của máy nên giá nhẹ. Nếu cáp sạc hư thì thay nguyên cáp sạc, đã gồm luôn mic."}),trong=M("loa",tr,"Loa trong",d(co.loatrong?"loatrong":an?"loa":"rung")),rung=an&&!co.rung?null:M("loa",tr,"Rung",d("rung"));
  o.sac=an?loc([M("sac",/cả cụm/i,"Cụm chân sạc",d("sac")),M("sac",/đầu cắm/i,"Đầu cắm sạc",d("sac"))]):loc([M("sac",/./,"Chân sạc",d("sac"))]); /* cáp sạc thay nguyên cáp, gồm luôn mic. Mic rời nằm bên loa, rung */
  o.cam=loc([M("cam",/camera sau/i,"Camera sau",d("cam")),M("cam",/camera trước/i,"Camera trước",d("face")),M("cam",/kính camera/i,"Kính camera",d("kc"),KC[ma]?{ek:1,kc:1}:{})]);
  o.loa=loc([pad?M("loa",/./,"Loa, mic",d("loa")):M("loa",an?/./:/loa ngoài/i,"Loa ngoài",d("loa")),trong,rung,mic]);
  o.rung=loc([rung,mic,o.loa[0],trong]);o.loa.quay=o.rung.quay=2; /* trên lưới mỗi ô nhảy hai món đầu để các ô không hiện trùng nhau, bấm vào thì đủ */
  o.face=m.fid&&FID[m.fid]?["Face ID","Lỗi cảm biến"].slice(0,FID_CB(m.fid)?2:1).map((ten,i)=>{const p=FID[m.fid][1][i];return{ten,gia:p==null?"Liên hệ":"từ "+vnd(p)+"đ",s:"faceid",t:0,p,anh:d("face")}}):an?[M("cam",/camera trước/i,"Camera trước",d("face"))||{ten:"Camera trước",gia:"Liên hệ",s:"cam",t:0,p:null,mo:"Camera trước mờ, đen hình, chụp không được. Tiệm xem máy miễn phí rồi báo giá đúng đời.",anh:d("face")}]:[o.cam[1]];
  const bo=an?"sam":pad?/M4|M5|Air.*M[23]/.test(m.n)?"pm4":/Pro.*20(18|2\d)/.test(m.n)?"p18":/mini [67]/.test(m.n)?"p17":/Air [45]$|Gen 1[01]/.test(m.n)?"p14":/Air 3|mini 5|Gen [89]/.test(m.n)?"p12":"p10":MA_BENH.find(([r])=>r.test(m.n.replace("iPhone ","")))?.[1]||"14";
  o.main=loc([[/Lỗi cơ bản/,"Lỗi nhẹ"],[/Hư IC/,"Hư IC"],[/Mất sóng/,"Mất sóng"],[/Mất wifi/,"Mất wifi"],[/Không lên nguồn/,"Mất nguồn"],[/tắt nguồn/,"Nóng, tự tắt"],[/ổ cứng/,"Ổ cứng"],[/Treo logo/,an?"Treo logo":"Treo táo"]].map(([r,t],i)=>M("main",r,t,an&&DL[ma].hang!=="samsung"?d("main"):`bung/anh/benh/${bo}-${i}.webp`,{kin:!an||DL[ma].hang==="samsung"?1:0})));
  o.epkinh=loc([M("epkinh",/ép kính/i,"",d("den"),{ek:1}),M("epkinh",/cảm ứng/i,"",d("man"))]);
  o.nuoc=L("nuoc").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"nuoc",t:i}));
  o.nut=L("nut").map((t,i)=>({ten:t.nn||t.n,gia:giaChu(t),s:"nut",t:i,anh:d(co.nut||pad?"nut":DL[ma].long?"long":"main")}));
  o.vo=loc([DL[ma].long?M("vo",/./,"Thay vỏ",d("long")):M("vo",/./,"Thay vỏ","",{mau:"lung"})]);
  return o};
/* ảnh theo màu máy: lưng hoặc hình nền */
const anhMau=(ma,loai)=>DL[ma].mau.map(([c])=>`bung/anh/${ma}/${loai==="lung"?"lung-"+c:CO[ma]?.man.includes(c)?"man-"+c:"man"}.webp`);
/* bấm thẳng vào linh kiện, nhãn giá hoặc ô ảnh: mở ô thông tin của đúng món đang hiện */
const bamMon=e=>{const x=e.target.closest(".bung-o li,.n"),li=x&&x.matches("li"),m=x?(li&&bp<.9?null:x.dataset.m):K&&K.cham(e.clientX,e.clientY);if(m)moO(m,K&&(li||m==="man")?K.muc(m):0,li?[...x.querySelectorAll("img")].sort((a,b)=>getComputedStyle(b).opacity-getComputedStyle(a).opacity)[0]?.getBoundingClientRect():K&&K.khung(m))};bs.addEventListener("click",bamMon);
bs.addEventListener("keydown",e=>{const x=e.target.closest(".bung-o li");if(x&&(e.key==="Enter"||e.key===" ")){e.preventDefault();moO(x.dataset.m,K?K.muc(x.dataset.m):0)}});

/* ô thông tin: dùng đúng phần giá có sẵn của trang, xếp lại cho vừa một màn điện thoại, đóng thì trả về chỗ cũ */
const om=document.createElement("dialog");om.id="oMon";om.setAttribute("aria-labelledby","omT");
om.innerHTML='<header><div><h3 id="omT"></h3><p></p></div><button type="button" class="om-x" aria-label="Đóng">✕</button></header><div class="om-than"><div class="om-chon"></div></div>';document.body.append(om);
{const d=document.createElement("p");d.id="dangMo";d.setAttribute("role","status");document.body.append(d)}
const than=om.lastChild,chon=than.firstChild,NHN={man:"Màn hình",cam:"Camera",nut:"Nút bấm",pin:"Pin",main:"Sửa main",epkinh:"Ép kính, cảm ứng",nuoc:"Máy vào nước"};
let oN=null,oJ=0,oG="",oT=0;
const doiMuc=j=>{oJ=j;const x=oN[j];st.s=x.s;st.t=x.t;[...chon.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===j));renderResult(true)};
/* phần giá vẽ xong thì thay ảnh thật đúng món, đúng bệnh; lưng và màn đổi màu theo máy */
/* hình lấy phần chỗ còn lại của màn hình (màn hình thì luôn to để thấy khác nhau giữa các loại), nút gọi và Zalo dính ở đáy ô */
const vuaMan=()=>{const r=$("result"),b=r.querySelector(".big"),m=r.querySelector(".tang")||r.querySelector(".facts"),c=r.querySelector(".r-cta");if(!b||!m||!c||!than.clientHeight)return;b.style.setProperty("--cao","0px");const du=than.clientHeight-(m.getBoundingClientRect().bottom-than.getBoundingClientRect().top+than.scrollTop)-c.offsetHeight-44;b.style.setProperty("--cao",than.classList.contains("main")?"0px":Math.max(oG==="man"?224:oN?.[oJ]?.ek?264:140,Math.min(320,du))+"px")};
addEventListener("resize",()=>{if(om.open)vuaMan()});
/* ép kính: máy bể kính, gỡ kính cũ, dán kính mới, màn sáng lại như mới. Toàn ảnh thật của đúng đời máy, chỉ trượt và mờ dần, chạy lặp lại */
const EKB=["Kính bị bể","Gỡ kính cũ","Dán kính mới","Sáng như mới"];
const veEk=(big,ma)=>{const u=n=>`bung/anh/${ma}/${n}.webp`,ten=model().n;big.className="big om-anh ek "+hangMa(ma);
  big.innerHTML=`<div class="ek-may${/1[27]-pro/.test(ma)?" toi":""}" style="aspect-ratio:${hangMa(ma)==="ipad"?.72:.49}"><img src="${u("den")}" alt="Ép kính ${ten}"><img class="ek-sang" src="${u(/17-pro/.test(ma)?"man-cosmicorange":"man")}" alt=""><div class="ek-cu"><img src="${u("kinh")}" alt=""><i style="-webkit-mask-image:url(${u("den")});mask-image:url(${u("den")})"><img src="bung/anh/benh/kinh-be.webp" alt=""></i></div><img class="ek-moi" src="${u("kinh")}" alt=""><i class="ek-loe" style="-webkit-mask-image:url(${u("den")});mask-image:url(${u("den")})"></i></div><ol class="ek-buoc" aria-hidden="true">${EKB.map(b=>`<li>${b}</li>`).join("")}</ol>`;
  chayEk(big)};
const chayEk=big=>{  /* đủ ảnh, máy bay vào ô xong rồi mới chạy, nên không có lúc nào thiếu lớp */
  const may=big.firstChild,goc=may.firstChild,cao=()=>{if(goc.naturalWidth)may.style.aspectRatio=goc.naturalWidth/goc.naturalHeight};cao();goc.addEventListener("load",cao);
  const cho=new Promise(r=>setTimeout(r,om.open?150:1000));Promise.all([cho,...[...big.querySelectorAll("img")].map(i=>i.decode().catch(()=>{}))]).then(()=>big.isConnected&&big.classList.add("chay"))};
/* kính camera: cũng bể, gỡ, dán như ép kính. KC: ô kính trên ảnh kc.webp của từng đời (trái, trên, rộng, cao, tính theo %) */
const KC={"iphone-6":[33.04,38.35,17.93,23.3],"iphone-6-plus":[33.19,38.55,17.62,22.9],"iphone-6s":[33.04,38.35,17.93,23.3],"iphone-6s-plus":[33.21,38.57,17.58,22.86],"iphone-7":[30.08,34.5,23.85,31.0],"iphone-7-plus":[30.49,35.04,23.01,29.91],"iphone-8":[30.23,34.99,23.08,30.01],"iphone-8-plus":[26.96,35.04,23.01,29.91],"iphone-duo":[19.85,24.0,32.31,42.0],"ipad-air-1":[39.82,37.28,19.58,25.43],"ipad-air-11-m2":[25.86,28.98,32.35,42.04],"ipad-air-11-m3":[25.86,28.98,32.35,42.04],"ipad-air-11-m4":[25.86,28.98,32.35,42.04],"ipad-air-13-m2":[25.93,29,32.33,42.01],"ipad-air-13-m3":[25.93,29,32.33,42.01],"ipad-air-13-m4":[25.93,29,32.33,42.01],"ipad-air-2":[39.82,37.28,19.58,25.43],"ipad-air-3":[39.82,37.28,19.58,25.43],"ipad-air-4":[27.98,28.98,32.37,42.04],"ipad-air-5":[27.98,28.98,32.37,42.04],"ipad-gen-10":[35.82,27.75,34.26,44.51],"ipad-gen-11":[35.82,27.75,34.26,44.51],"ipad-gen-5":[39.82,37.28,19.58,25.43],"ipad-gen-6":[39.82,37.28,19.58,25.43],"ipad-gen-7":[39.82,37.28,19.58,25.43],"ipad-gen-8":[39.82,37.28,19.58,25.43],"ipad-gen-9":[39.82,37.28,19.58,25.43],"ipad-mini-4":[39.82,37.28,19.58,25.43],"ipad-mini-5":[39.82,37.28,19.58,25.43],"ipad-mini-6":[35.71,24.28,39.6,51.45],"ipad-mini-7":[34.59,22.4,42.49,55.2],"ipad-pro-10-5":[39.82,37.28,19.58,25.43],"ipad-pro-11-2018":[25.93,29,32.33,42.01],"ipad-pro-11-2020":[28.28,31.99,27.74,36.02],"ipad-pro-11-2021":[28.28,31.99,27.74,36.02],"ipad-pro-11-2022":[28.28,31.99,27.74,36.02],"ipad-pro-11-m4":[27.26,32.09,27.71,36.01],"ipad-pro-11-m5":[27.26,32.09,27.71,36.01],"ipad-pro-12-9-2015":[39.82,37.28,19.58,25.43],"ipad-pro-12-9-2017":[39.82,37.28,19.58,25.43],"ipad-pro-12-9-2018":[25.93,29,32.33,42.01],"ipad-pro-12-9-2020":[28.28,31.99,27.74,36.02],"ipad-pro-12-9-2021":[28.28,31.99,27.74,36.02],"ipad-pro-12-9-2022":[28.28,31.99,27.74,36.02],"ipad-pro-13-m4":[26.84,31.99,27.73,36.02],"ipad-pro-13-m5":[26.84,31.99,27.73,36.02],"ipad-pro-9-7":[39.82,37.28,19.58,25.43],"iphone-11-pro-max":[25.98,29.09,32.35,42.04],"iphone-11-pro":[25.95,28.97,32.37,42.06],"iphone-11":[25.96,29.09,32.34,42],"iphone-12-mini":[21.25,27.46,32.33,42.03],"iphone-12-pro-max":[24.01,29.06,32.37,42.07],"iphone-12-pro":[25.9,28.99,32.34,42.02],"iphone-12":[25.95,28.98,32.36,42.05],"iphone-13-mini":[16.74,21.47,32.35,42.06],"iphone-13-pro-max":[20.4,26,32.39,42.05],"iphone-13-pro":[19.91,25.59,32.35,42.06],"iphone-13":[19.42,24.76,32.33,42.02],"iphone-14-plus":[18.96,24.14,32.36,42.04],"iphone-14-pro-max":[20.12,25.83,32.37,42.04],"iphone-14-pro":[20.91,27.02,33.59,43.64],"iphone-14":[17.23,22.39,32.36,42.06],"iphone-15-plus":[18.91,23.91,32.34,42],"iphone-15-pro-max":[19.57,25.29,32.35,42.06],"iphone-15-pro":[21.02,26.3,34.71,45.09],"iphone-15":[18.81,23.99,32.34,42.03],"iphone-16-plus":[18.23,22.95,32.34,42.03],"iphone-16-pro-max":[19.88,25.38,32.37,42.04],"iphone-16-pro":[20.36,26.45,34.04,44.22],"iphone-16":[18.58,26.16,34.48,44.8],"iphone-16e":[19.8,25.44,32.35,42.06],"iphone-17-pro-max":[19.59,25,32.35,42.01],"iphone-17-pro":[20.8,26.73,34.04,44.22],"iphone-17":[18.69,26.59,34.93,45.38],"iphone-17e":[19.68,25.74,32.35,42.06],"iphone-18-pro-max":[18.69,24.13,32.48,42.2],"iphone-18-pro":[20.36,25.87,35.37,45.95],"iphone-air":[25.06,29.05,32.36,42.04],"iphone-se-2020":[25.85,28.97,32.39,42.07],"iphone-se-2022":[25.98,29.1,32.38,42.03],"iphone-x":[23.78,10.08,26.28,80],"iphone-xr":[25.98,29.09,32.35,42.04],"iphone-xs-max":[31.37,4.77,21.13,90.46],"iphone-xs":[34.15,2.46,22.25,95.09]};
const veKc=(big,ma)=>{const u=`bung/anh/${ma}/kc.webp`,[l,t,w,h]=KC[ma],o=`left:${l}%;top:${t}%;width:${w}%;height:${h}%`,k=`<i style="background:url(${u}) ${l/(100-w)*100}% ${t/(100-h)*100}%/${1e4/w}% ${1e4/h}%"></i>`;
  big.className="big om-anh ek "+hangMa(ma);big.innerHTML=`<div class="ek-may ek-kc"><img src="${u}" alt="Thay kính camera ${model().n}"><b class="kc-trong" style="${o}"></b><b class="ek-cu" style="${o}">${k}<img src="bung/anh/benh/kinh-be-cam.webp" alt=""></b><b class="ek-moi" style="${o}">${k}<i class="ek-loe"></i></b></div><ol class="ek-buoc" aria-hidden="true">${["Kính bị bể","Gỡ kính cũ","Dán kính mới","Sáng như mới"].map(b=>`<li>${b}</li>`).join("")}</ol>`;chayEk(big)};
const TACH=[["man","Màn hình",0,0,"p",360,175,600,330],["face","Camera trước",0,4,"t",330,375,170,80],["cam","Camera sau",0,3,"t",330,470,240,110],["main","Main",1,3,"p",360,610,420,210],
 ["pin","Pin",0,1,"t",380,790,400,210],["nut","Nút nguồn",0,11,"t",250,905,190,90],["loa","Loa ngoài",0,7,"p",560,950,230,120],["sac","Chân sạc",0,6,"p",470,1040,340,150],
 ["long","Vỏ máy",0,12,"p",410,1150,600,330],["lung","Kính lưng",0,2,"t",420,1395,600,330]];
/* món đang xem ứng với món nào trên hình */
const tachNay=x=>({man:"man",epkinh:"man",pin:"pin",lung:"lung",sac:"sac",nut:"nut",vo:"long",main:"main",nuoc:"main",face:"face"})[oG]||(oG==="cam"?(/sau/i.test(x.ten)?"cam":/trước/i.test(x.ten)?"face":""):oG==="loa"?(/^loa(, mic| ngoài)?$/i.test(x.ten)?"loa":""):"");
const tachHtml=(ma,x)=>{if(!ma)return"";const m=model(),pt=(v,t)=>(v/t*100).toFixed(2)+"%",nay=tachNay(x),gia=d=>{try{const L=types(st.b,m,d[1]).filter(t=>d[3].test(t.n)),p=minPrice(L);return p==null?"Xem giá":p===0?"Miễn phí":(L.length>1||L.some(t=>t.from)?"từ ":"")+vnd(p)+"đ"}catch(e){return"Xem giá"}};
 const vung=TACH.map(([k,t,g,i,,cx,cy,w,hh])=>DV[g]?.[1]?.[i]?`<button type="button" class="dv2-tvung" data-tach="${g},${i}" tabindex="-1" aria-hidden="true" style="left:${pt(cx-w*.4,780)};top:${pt(cy-hh*.4,1560)};width:${pt(w*.8,780)};height:${pt(hh*.8,1560)}"></button>`:"").join("");
 const nhan=TACH.map(([k,t,g,i,b,cx,cy])=>{const d=DV[g]?.[1]?.[i];if(!d)return"";const gi=gia(d);return `<button type="button" class="dv2-tn ${b}${k===nay?" nay":""}" data-tach="${g},${i}" style="top:${pt(cy,1560)};--x:${pt(cx,780)}" aria-label="${t}: ${gi}"${k===nay?' aria-current="true"':""}><span class="dv2-tl"><b>${t}</b><em>${gi}</em></span><i class="dv2-td"></i><i class="dv2-tc"></i></button>`}).join("");
 return `<figure class="lk-khung tong"><div class="dv2-tach"><img src="dv/t/${ma}.webp?v=1" width="780" height="1560" alt="Linh kiện ${m.n} tách rời" loading="lazy" decoding="async" onerror="this.closest('figure').remove()">${vung}${nhan}</div><figcaption>Linh kiện ${m.n}. Bấm vào món khác để xem giá món đó</figcaption></figure>`};
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-tach]");if(!b)return;const[g,i]=b.dataset.tach.split(",").map(Number),d=DV[g]?.[1]?.[i];if(d){window.__moGia?.(d);$("result")?.closest(".om-than")&&(than.scrollTop=0)}});
const veO=()=>{clearInterval(oT);if(!oN)return;const x=oN[oJ],ma=maCua(),r=$("result"),big=r.querySelector(".big");om.querySelector("h3").textContent=NHN[oG]||x.ten;
  r.querySelector("h3").textContent=x.ten;
  /* 28/12 anh Hiếu: cuối bảng chi tiết của mọi món (kể cả mic) là hình tổng thể máy tách linh kiện của đúng đời, có nhãn giá. Món đang xem được làm nổi.
     Hình tĩnh dv/t/<đời>.webp (tools/lam-anh-tach.py), vị trí từng món khớp bảng TACH. Bấm nhãn hoặc bấm vào món thì chuyển sang bảng chi tiết món đó */
  {r.querySelector(".lk-khung")?.remove();const h=tachHtml(ma,x);if(h)r.insertAdjacentHTML("beforeend",h)}
  {const cu=r.querySelector(".lydo"),moi=lyDo(x.s,x.ten)||lyDo(x.s,types(st.b,model(),x.s)[x.t]?.n||"");if(cu&&moi)cu.outerHTML=moi}
  {const c=r.querySelector("#copyq"),l=r.querySelector(".lydo");if(c&&l)l.after(c);const d=r.querySelector(".rdesc"),f=r.querySelector(".facts");if(d&&f)f.before(d)}
  if(x.p!==undefined&&(oJ||x.s!=="faceid")){const p=r.querySelector(".price");p.classList.toggle("na",x.p==null);p.innerHTML=x.p==null?"Liên hệ báo giá":`<small>từ </small>${vnd(x.p)}<small> đ</small>`;const c=r.querySelector(".r-old");if(c&&x.p==null)c.remove();else if(c)c.innerHTML=`<s>${vnd(oldP(x.p,model().n+x.ten))} đ</s><b>Giảm ${offOf(x.p,model().n+x.ten)}%</b>`}
  if(x.mo){const d=r.querySelector(".rdesc");if(d)d.textContent=x.mo}
  if(x.kc)return veKc(big,ma);if(x.ek)return veEk(big,ma);
  const ds=x.mau?anhMau(ma,x.mau):x.anh?[x.anh,...(x.anh2?[x.anh2]:[])]:null;if(!ds)return;
  if(x.lk){big.className="big om-anh doi";big.innerHTML=`<figure><span><img src="${ds[0]}" alt="${model().n}"><img alt=""></span><figcaption>Máy của bạn</figcaption></figure><figure><span><img src="${x.lk}" alt="${x.ten} ${model().n}" onerror="const f=this.closest('figure'),b=f.parentNode;f.remove();b.classList.add('mot')"></span><figcaption>${x.ten}</figcaption></figure>`}else{  big.className="big om-anh"+(x.kin?" kin":"");big.innerHTML=`<img src="${ds[0]}" alt="${x.ten} ${model().n}"><img alt="">`}
  if(ds.length>1&&motionOK){let i=0,f=0;const im=x.lk?big.querySelectorAll("figure:first-child img"):big.children;oT=setInterval(async()=>{i=(i+1)%ds.length;const n=im[1-f],c=im[f];n.src=ds[i];await n.decode().catch(()=>{});if(!x.mau&&!x.lk){n.style.transition="opacity .4s .2s";c.style.transition="opacity .22s"}n.style.opacity=1;c.style.opacity=0;f=1-f},2100)}};
/* con dấu đỏ bảo hành: số tháng lấy đúng ô "Bảo hành" của món (kể cả số chủ tiệm sửa ở /quan-tri), món không bảo hành thì không đóng dấu.
   Nhóm main không có hình nên dấu đóng cạnh tên và giá */
const VET=[...Array(46)].map((_,i)=>{const g=i*2.4,r=40+i*37%19;return`<circle cx="${(60+r*Math.cos(g)).toFixed(1)}" cy="${(60+r*Math.sin(g)).toFixed(1)}" r="${(.35+i*7%9/10).toFixed(2)}"/>`}).join("");
const dongDau=()=>{const r=$("result"),v=r.querySelector(".fact .v"),b=r.querySelector(".big"),m=v?.textContent.match(/(\d+)\s*(tháng|năm|ngày)/i);if(!m||!b)return;
  v.insertAdjacentHTML("afterend",'<div class="bh-doi">Lỗi do shop là đổi, không cần lý do</div>');
  (oN&&oG==="main"?r:b).insertAdjacentHTML("beforeend",`<div class="dau" role="img" aria-label="Bảo hành ${m[0]}, lỗi là đổi, không cần lý do"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="dauTr" d="M17 60a43 43 0 0 1 86 0"/><path id="dauD" d="M7 60a53 53 0 0 0 106 0"/><mask id="dauVet"><rect width="120" height="120" fill="#fff"/>${VET}</mask></defs><circle class="dau-nen" cx="60" cy="60" r="59"/><g mask="url(#dauVet)"><circle class="dau-v" cx="60" cy="60" r="57.2" stroke-width="3"/><circle class="dau-v" cx="60" cy="60" r="38.5" stroke-width="1.4"/><text class="dau-c"><textPath href="#dauTr" startOffset="50%">LỖI LÀ ĐỔI</textPath></text><text class="dau-c"><textPath href="#dauD" startOffset="50%">BẢO HÀNH</textPath></text><text class="dau-s" x="60" y="68">${m[1]}</text><text class="dau-t" x="60" y="84">${m[2].toUpperCase()}</text></g></svg></div>`)};
{const f=renderResult;renderResult=p=>{f(p);if(oN)veO();if(st.s!=="khac")dongDau();if(oN&&om.open)vuaMan()}}
/* món vừa bấm trồi lên từ chỗ cũ, bay lớn dần vào ô thông tin, chạm chỗ rồi chữ và giá mới lần lượt bung ra */
const bayVao=tu=>{om.querySelectorAll(".bay").forEach(x=>x.remove());om.classList.remove("vao","bat");void om.offsetWidth;if(!motionOK)return;om.classList.add("vao");
  const dich=om.querySelector(".om-than.main .om-chon [aria-pressed=true] img,.om-than:not(.main) .om-anh img")||om.querySelector(".big>svg");if(!tu||!dich)return om.classList.add("bat");
  const a=tu.length?tu:[tu.left,tu.top,tu.width,tu.height],xong=()=>{const d=dich.getBoundingClientRect();if(!d.width||!a[2])return om.classList.add("bat");
    const c=dich.cloneNode(true);c.classList.add("bay");c.style.cssText=`left:${d.left}px;top:${d.top}px;width:${d.width}px;height:${d.height}px`;om.append(c);dich.style.visibility="hidden";
    const k=Math.max(.12,Math.min(a[2]/d.width,a[3]/d.height)),dx=a[0]+a[2]/2-d.left-d.width/2,dy=a[1]+a[3]/2-d.top-d.height/2;
    const an=c.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`,easing:"cubic-bezier(.3,0,.3,1)"},{offset:.22,transform:`translate(${dx}px,${dy-26}px) scale(${k*1.25})`,easing:"cubic-bezier(.45,0,.2,1)"},{offset:.74,transform:"translate(0,-6px) scale(1.09)",easing:"ease-in-out"},{offset:.88,transform:"scale(.975)",easing:"ease-in-out"},{transform:"none"}],{duration:980,fill:"both"});
    setTimeout(()=>om.classList.add("bat"),560);const het=()=>{dich.style.visibility="";c.remove()};an.onfinish=het;an.oncancel=het};
  dich.complete===false?dich.decode().then(xong,xong):xong()};
const moO=(g,j=0,tu=null)=>{const ma=maCua();if(!ma)return;const N=nhomCua(ma)[g];oG=g;oN=g==="khac"?null:N;oJ=Math.min(j,(N?.length||1)-1);
  than.className="om-than "+g;chon.hidden=!oN||oN.length<2;
  if(oN){const coAnh=/^(main|cam|loa|rung|sac)$/.test(g);chon.dataset.n=oN.length;chon.innerHTML=oN.map((x,i)=>`<button type="button" data-j="${i}">${coAnh?`<img class="${x.kin?"kin":""}" src="${x.lk||x.anh}" alt="">`:""}<b>${x.ten}</b><span>${x.gia}</span></button>`).join("");doiMuc(oJ)}
  else{st.s="khac";st.t=0;renderFrom(3);om.querySelector("h3").textContent="Lỗi khác"}
  om.querySelector("p").textContent=model().n;
  if(!om.open){than.append($("stage4"),$("result"));om.showModal();el.classList.add("co-o")}than.scrollTop=0;if(oN)vuaMan();bayVao(tu)};window.__moGia=d=>{try{const ma=maCua();if(!ma)return false;const[,,g,re]=d;const N=nhomCua(ma)[g];moO(N?.length?g:"khac",Math.max(0,(N||[]).findIndex(x=>re.test(x.ten))));return true}catch(e){console.warn("moGia",e);return false}};
chon.addEventListener("click",e=>{const b=e.target.closest("button");if(b)doiMuc(+b.dataset.j)});
/* tới từ thanh tìm kiếm, banner: mở đúng món theo dịch vụ đang chọn */
const moMon=()=>{const s=st.s,N=nhomCua(maCua()),g={faceid:"face",camung:"epkinh"}[s]||s;moO(N[g]?g:"khac",Math.max(0,(N[g]||[]).findIndex(x=>x.t===st.t)))};
om.addEventListener("close",()=>{if(om.open)return;clearInterval(oT);om.classList.remove("vao","bat");om.querySelectorAll(".bay").forEach(x=>x.remove());oN=null;const h=document.querySelector("#s4 .other-hint");h.before($("stage4"),$("result"));el.classList.remove("co-o")});
om.addEventListener("click",e=>{if(e.target===om||e.target.closest(".om-x"))om.close()});

/* chọn đời xong: chạy tới hình máy nguyên rồi dừng ở đó. Khách lướt thì máy mới bung ra */
const chayBung=async()=>{gan=1;moBung();bn=0;bp=0;const id=++glideId,ma=maCua();
  /* hình máy vẽ sẵn xong mới trôi xuống, để lúc trôi không phải vừa tải vừa chạy */
  if(!K||!K.san(ma)){const x=$("dangMo");x.textContent=`Đang mở ${model().n}…`;x.classList.add("hien");for(let i=0;i<70&&dang!==3&&!(K&&K.san(ma));i++)await hen(60);x.classList.remove("hien");if(id!==glideId||maCua()!==ma)return}
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const LAU=2100;nhaSnap(LAU+500);window.DANG_TROI=1;const a=scrollY,t0=performance.now(),b=()=>bh.getBoundingClientRect().top+scrollY;if(!motionOK)return scrollTo(0,b());
  const y1=b(),f=t=>{if(id!==glideId){window.DANG_TROI=0;return}const k=kep((t-t0)/LAU,0,1),e=k<.5?4*k*k*k:1-(2-2*k)**3/2;scrollTo(0,k<1?a+(y1-a)*e:b());if(k<1)requestAnimationFrame(f);else{window.DANG_TROI=0;snapOff=0;xin()}};requestAnimationFrame(f)};

/* các lỗi ngoài chín món đã có trong hình bung. Bệnh main gộp một ô, bấm vào mới hiện từng bệnh */
const s3h=$("s3").querySelector("h2"),s3p=$("s3").querySelector(".sec-head>p"),s3n=$("s3").querySelector(".n"),S3=[s3h.textContent,s3p.textContent];
const veLoi=ma=>{s3h.textContent=ma?"Các lỗi khác":S3[0];s3p.textContent=ma?"Bấm vào lỗi của máy để xem giá, bảo hành.":S3[1];s3n.textContent=ma?4:3;
  const hop=$("svcs");if(!ma){if(hop.dataset.ma){hop.dataset.ma="";renderSvcs()}return}if(hop.dataset.ma===ma&&hop.querySelector("[data-g]"))return;hop.dataset.ma=ma;
  const N=nhomCua(ma),m=model(),b=hangMa(ma),o=[],O=(g,j,ten,gia)=>{const x=N[g]?.[j];if(x)o.push([g,j,ten||x.ten,gia||x.gia,x.anh?`<img class="anhl" src="${x.anh}" alt="" loading="lazy">`:x.mau?`<img class="anhl" src="${anhMau(ma,x.mau)[0]}" alt="" loading="lazy">`:ill(x.s,b,m)])};
  N.epkinh.forEach((x,i)=>O("epkinh",i));O("cam",2);O("cam",1);O("loa",1);O("loa",3);O("loa",2);
  const gm=minPrice(types(b,m,"main"));o.push(["main",0,"Sửa main",gm==null?"Liên hệ":"từ "+vnd(gm)+"đ",`<img class="anhl" src="bung/anh/${ma}/main.webp" alt="" loading="lazy">`]);
  O("nuoc",0,"Máy vào nước");if(b==="ipad")O("nut",N.nut.length-1);else O("nut",0,"Nút nguồn, âm lượng, flash");O("vo",0);o.push(["khac",0,"Lỗi khác","Tả lỗi, tiệm gọi lại",ill("khac",b,m)]);
  hop.innerHTML=o.map(([g,j,n,p,a])=>`<button class="svc" type="button" data-g="${g}" data-j="${j}" data-n="${n}">${a}<span class="sn">${n}</span><span class="sp">${p}</span></button>`).join("")};
$("svcs").addEventListener("click",e=>{const t=e.target.closest(".svc");if(!t||!coBung())return;e.stopImmediatePropagation();moO(t.dataset.g,+t.dataset.j,t.querySelector("img,svg")?.getBoundingClientRect())},true);

/* chọn đời iPhone: bảy máy thông dụng, còn lại nằm sau dòng "Bạn dùng máy khác" (dùng chung cho bên sửa và bên bán) */
const PHO=["17","16","15","14","13","12","11"].map(x=>`iPhone ${x} Pro Max`),moRong={};
const gonMay=(hop,o,tenCua,ip)=>{const gon=ip&&!o.value.trim();hop.classList.toggle("gon",gon);const mo=()=>!gon||moRong[hop.id];
  if(gon){const nut=[...hop.querySelectorAll(".model")],pho=PHO.map(n=>nut.find(b=>tenCua(b)===n)).filter(Boolean),d=document.createElement("button");
    if(nut.some(b=>b.getAttribute("aria-pressed")==="true"&&!pho.includes(b)))moRong[hop.id]=1;
    pho.forEach(b=>{b.classList.add("pho");b.classList.remove("ani");const n=tenCua(b),u=anhMay(n)||devImg("iphone",{n});b.dataset.may=MAYM[n]?n:"";b.innerHTML=(u?`<i class="hai"><img src="${u}" alt=""><img alt=""></i>`:"")+`<span>${n.replace("iPhone ","").replace(" ","<br>")}</span>`;b.setAttribute("aria-label",n)});
    d.type="button";d.className="them-may";d.textContent="Bạn dùng máy khác";d.setAttribute("aria-expanded",!!mo());
    d.addEventListener("click",e=>{e.stopPropagation();const y=d.getBoundingClientRect().top;moRong[hop.id]=!moRong[hop.id];const m=!!moRong[hop.id];hop.classList.toggle("mo",m);o.hidden=!m;d.setAttribute("aria-expanded",m);scrollBy(0,d.getBoundingClientRect().top-y)});
    hop.prepend(...pho,d)}
  hop.classList.toggle("mo",!!mo());if(document.activeElement!==o)o.hidden=!mo()};
{const f=renderModels;renderModels=()=>{f();gonMay($("models"),$("q"),b=>b.dataset.mi==null?"":BR[st.b].series[b.dataset.ser][+b.dataset.mi].n,st.b==="iphone")};$("q").addEventListener("input",()=>renderModels())}
{const f=tmRender;tmRender=()=>{f();gonMay($("tmM"),$("tmQ"),b=>b.dataset.m,tm.b==="iphone")};$("tmQ").addEventListener("input",()=>tmRender())}
/* ảnh máy theo từng màu: tên máy → [thư mục ảnh, các màu]; bung/anh/<thư mục>/may-<màu>.webp ghép từ ảnh lưng và mặt trước */
const MAYM={"iPhone 6":["iphone-6",["gray","silver","gold"]],"iPhone 6 Plus":["iphone-6-plus",["gray","silver","gold"]],"iPhone 6s":["iphone-6s",["gray","silver","gold","rosegold"]],"iPhone 6s Plus":["iphone-6s-plus",["gray","silver","gold","rosegold"]],"iPhone 7":["iphone-7",["black","jetblack","silver","gold","rosegold","red"]],"iPhone 7 Plus":["iphone-7-plus",["black","jetblack","silver","gold","rosegold","red"]],"iPhone 8":["iphone-8",["gray","silver","gold","red"]],"iPhone 8 Plus":["iphone-8-plus",["gray","silver","gold","red"]],"iPhone Duo":["iphone-duo",["sao","dem"]],"iPhone X":["iphone-x",["gray","silver"]],"iPhone XR":["iphone-xr",["black","blue","coral","red","white","yellow"]],"iPhone XS":["iphone-xs",["gold","silver","spacegray"]],"iPhone XS Max":["iphone-xs-max",["gold","silver","spacegray"]],"iPhone 11":["iphone-11",["black","green","purple","red","white","yellow"]],"iPhone 11 Pro":["iphone-11-pro",["gold","midnight-green","silver","space"]],"iPhone 11 Pro Max":["iphone-11-pro-max",["gold","midnight-green","silver","space"]],"iPhone SE 2020":["iphone-se-2020",["red"]],"iPhone 12 mini":["iphone-12-mini",["black","blue","green","product-red","purple","white"]],"iPhone 12":["iphone-12",["black","blue","green","product-red","purple","white"]],"iPhone 12 Pro":["iphone-12-pro",["blue","gold","graphite","silver"]],"iPhone 12 Pro Max":["iphone-12-pro-max",["blue","gold","graphite","silver"]],"iPhone 13 mini":["iphone-13-mini",["blue","green","midnight","pink","product-red","starlight"]],"iPhone 13":["iphone-13",["blue","green","midnight","pink","red","starlight"]],"iPhone 13 Pro":["iphone-13-pro",["alpinegreen","gold","graphite","sierrablue","silver"]],"iPhone 13 Pro Max":["iphone-13-pro-max",["alpinegreen","gold","graphite","sierrablue","silver"]],"iPhone SE 2022":["iphone-se-2022",["midnight","product-red","starlight"]],"iPhone 14":["iphone-14",["blue","midnight","product-red","purple","starlight","yellow"]],"iPhone 14 Plus":["iphone-14-plus",["blue","midnight","product-red","purple","starlight","yellow"]],"iPhone 14 Pro":["iphone-14-pro",["deeppurple","gold","silver","spaceblack"]],"iPhone 14 Pro Max":["iphone-14-pro-max",["deeppurple","gold","silver","spaceblack"]],"iPhone 15":["iphone-15",["black","blue","green","pink","yellow"]],"iPhone 15 Plus":["iphone-15-plus",["black","blue","green","pink","yellow"]],"iPhone 15 Pro":["iphone-15-pro",["blacktitanium","bluetitanium","naturaltitanium","whitetitanium"]],"iPhone 15 Pro Max":["iphone-15-pro-max",["blacktitanium","bluetitanium","naturaltitanium","whitetitanium"]],"iPhone 16e":["iphone-16e",["black","white"]],"iPhone 16":["iphone-16",["black","pink","teal","ultramarine","white"]],"iPhone 16 Plus":["iphone-16-plus",["black","pink","teal","ultramarine","white"]],"iPhone 16 Pro":["iphone-16-pro",["blacktitanium","deserttitanium","naturaltitanium","whitetitanium"]],"iPhone 16 Pro Max":["iphone-16-pro-max",["blacktitanium","deserttitanium","naturaltitanium","whitetitanium"]],"iPhone 17e":["iphone-17e",["black","softpink","white"]],"iPhone 17":["iphone-17",["black","lavender","mistblue","sage","white"]],"iPhone Air":["iphone-air",["cloudwhite","lightgold","skyblue","spaceblack"]],"iPhone 17 Pro":["iphone-17-pro",["cosmicorange","deepblue","silver"]],"iPhone 17 Pro Max":["iphone-17-pro-max",["cosmicorange","deepblue","silver"]],"iPhone 18 Pro":["iphone-18-pro",["black","burgundy","glacier","silver"]],"iPhone 18 Pro Max":["iphone-18-pro-max",["black","burgundy","glacier","silver"]]};
const anhMay=(n,i=0)=>{const x=MAYM[n];return x?`bung/anh/${x[0]}/may-${x[1][i%x[1].length]}.webp${V}`:""};
/* mọi ô chọn đời đều có ảnh máy thật */
const themHinh=(hop,b,tenCua)=>hop.querySelectorAll(".model:not(.pho,.other,.xb,.co-hinh)").forEach(o=>{const n=tenCua(o),m=n&&b==="iphone"&&anhMay(n),u=m||n&&devImg(b,mayTen(n,b)||{n});if(!u)return;const i=new Image;i.loading="lazy";i.alt="";i.src=u;i.onerror=()=>{(m?i.parentNode:i).remove();o.classList.remove("co-hinh")};if(m){const h=document.createElement("i"),k=new Image;h.className="hai";k.alt="";h.append(i,k);o.prepend(h);o.dataset.may=n}else o.prepend(i);o.classList.add("co-hinh")});
{const f=renderModels;renderModels=()=>{f();themHinh($("models"),st.b,b=>b.dataset.mi==null?"":BR[st.b].series[b.dataset.ser]?.[+b.dataset.mi]?.n)}}
{const f=tmRender;tmRender=()=>{f();if(BR[tm.b])themHinh($("tmM"),tm.b,b=>b.dataset.m)}}
{const u=document.querySelector(".updating");if(u){u.classList.add("nam");$("gs").after(u)}}
renderModels();tmRender();
/* ô chọn đời iPhone: vỏ và hình nền đổi màu lần lượt từng ô, từ trên xuống dưới. Đang lướt hoặc khuất màn hình thì nghỉ */
let luotLuc=0,banPho=0;const hienO=new Set,ioO=new IntersectionObserver(e=>e.forEach(x=>hienO[x.isIntersecting?"add":"delete"](x.target)));
const doiO=async b=>{const x=MAYM[b.dataset.may],im=b.querySelectorAll(".hai img"),f=+(b.dataset.f||0),n=+(b.dataset.n||0)+1,k=im[1-f];if(!x||x[1].length<2||!k)return;
  k.src=anhMay(b.dataset.may,n);try{await k.decode()}catch{return}k.style.opacity=1;im[f].style.opacity=0;b.dataset.f=1-f;b.dataset.n=n};
if(motionOK)setInterval(async()=>{if(banPho||document.hidden||performance.now()-luotLuc<250||(window.__ranh&&!window.__ranh(null,1)))return;
  for(const h of[$("models"),$("tmM")])h.querySelectorAll("[data-may]:not([data-may=''],[data-xem])").forEach(b=>{b.dataset.xem=1;ioO.observe(b)});
  const o=[...hienO].filter(b=>b.isConnected||(hienO.delete(b),ioO.unobserve(b),0)).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);if(!o.length)return;banPho=1;
  for(const b of o){if(document.hidden||performance.now()-luotLuc<250)break;if(window.__ranh&&!window.__ranh(b))continue;doiO(b);await hen(Math.min(150,1500/o.length))}banPho=0},2600);
addEventListener("scroll",()=>{luotLuc=performance.now()},{passive:true});

/* phần nào khuất màn hình thì cho hiệu ứng lặp của phần đó nghỉ: đây là chỗ ngốn máy nhất khi lướt */
{const io=new IntersectionObserver(e=>e.forEach(x=>x.target.classList.toggle("nghi",!x.isIntersecting)),{rootMargin:"60px 0px"});
  document.querySelectorAll("body>:not(script,style,link,dialog,main,.fabs,.updating),main>*,.gs>*").forEach(x=>{if(getComputedStyle(x).position!=="fixed")io.observe(x)});io.observe($("brandline"))}

/* ===== Lướt: nấc dừng của khối bung ===== */
let tk=0,nghiS=0,vuotLen=false,tay=0,tDung=0;
/* mỗi cú vuốt lên chỉ lùi một chặng: bảng giá, rồi linh kiện bung, rồi máy nguyên. san là chặng thấp nhất cú vuốt này được lùi tới.
   Trang có lỡ trôi quá thì hình vẫn đứng ở chặng đó, trang dừng xong mới dời vị trí về cho khớp. Khối đang ghim nên dời không ai thấy */
const uBung=()=>-bh.getBoundingClientRect().top/(manHinh()*BUOC);
const veNac=()=>{if(tay||!san||el.classList.contains("co-o"))return;const u=uBung(),lech=u<bn-.12;if(!lech||!hienBung())return;
  el.classList.remove("snap");snapOff=performance.now()+(u<-.02?900:200);scrollTo({top:bh.getBoundingClientRect().top+scrollY+bn*manHinh()*BUOC,behavior:u<-.02?"smooth":"instant"})};
const luot=()=>{tk=0;if(el.classList.contains("co-o"))return;const y=scrollY,H=innerHeight,hv=manHinh(),b=hv*BUOC;
  $("minihead").classList.toggle("show",y>hv*.5);
  document.body.classList.toggle("o-dau0",y<hero.offsetHeight-H*.35);
  let trong=false,cuoi=false,vung=false;
  if(hienBung()){const t=bh.getBoundingClientRect().top,cao=bh.offsetHeight,u=-t/b;/* đo theo đúng khoảng cách nấc dừng: innerHeight của iPhone to ra khi thanh địa chỉ thu lại, đo theo nó thì không bao giờ tới nấc cuối */trong=t<H*.4&&t+cao>H*.45;const xongB=Math.abs(bp-DUNG[bn])<.004;while(xongB&&bn<2&&u>bn+.35)bn++;while(xongB&&bn>san&&u<bn-.65)bn--;if(san&&!tay){clearTimeout(tDung);tDung=setTimeout(veNac,240)}vung=t<H*.22&&t+cao>H-6&&!vuotLen;cuoi=(u>=1.97||(nghiS&&bn===2))&&t+cao>4}
  /* đứng ở nấc cuối một nhịp thì thả nấc, vuốt nhẹ cũng qua được phần dưới */
  if(!cuoi)nghiS=0;else if(!nghiS){nghiS=performance.now();setTimeout(xin,680)}else if(performance.now()-nghiS>650)vung=false;
  document.body.classList.toggle("trong-bung",trong);
  /* chỉ bật nấc khi khối đã ghim kín màn hình: lúc đó trình duyệt có dời trang cũng không ai thấy. Bật sớm hơn là trang giật một cái */
  const gb=hienBung()?bh.getBoundingClientRect():null,ghim=!!gb&&gb.top<=2&&gb.bottom>=H-2;
  const sn=cham&&motionOK&&vung&&performance.now()>snapOff&&(ghim||el.classList.contains("snap"));if(sn!==el.classList.contains("snap"))el.classList.toggle("snap",sn)};
/* đang ở bảng giá mà khách đặt tay lướt tiếp thì thả nấc liền, không giữ khách lại */
/* máy đang bung hoặc đang gom: chặn lướt tới khi chạy xong, khách lướt 2, 3 lần cũng phải đợi */
const bungChay=()=>{if(el.classList.contains("xa-mo")||!hienBung()||dang!==2||Math.abs(bp-DUNG[bn])<.004)return false;const r=bh.getBoundingClientRect();return r.top<=4&&r.bottom>=innerHeight-4};
document.addEventListener("touchmove",e=>{if(e.cancelable&&!document.querySelector("dialog[open]")&&bungChay())e.preventDefault()},{passive:false});
addEventListener("wheel",e=>{if(bungChay())e.preventDefault()},{passive:false});
addEventListener("touchstart",()=>{if(hienBung()&&bn===2&&-bh.getBoundingClientRect().top>=manHinh()*BUOC*1.9)el.classList.remove("snap")},{passive:true});
/* vuốt lên trong khối bung: trang tự giữ, không giao cho trình duyệt cuộn (iPhone cuộn theo đà rồi hút về nấc cũ nên hình chạy ngược lại bảng giá).
   Một cú vuốt lùi đúng một chặng: bảng giá, linh kiện rời, máy nguyên. Đã là máy nguyên thì vuốt nữa mới cuộn lên phía trên như thường */
let nam=0,vX=0,vY=0,luiLuc=0;
addEventListener("touchstart",e=>{nam=e.touches.length>1?2:0;vX=e.touches[0].clientX;vY=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(nam===2||e.touches.length>1)return;const t=e.touches[0],dy=t.clientY-vY,dx=t.clientX-vX;
  if(!nam){if(!dy&&!dx)return;const u=hienBung()?uBung():9,dangGom=bn===0&&bp>.3;
    if(dy<=0||Math.abs(dx)>dy||!e.cancelable||el.classList.contains("co-o")||window.DANG_TROI||u<-.05||u>2.42||(!bn&&!dangGom)){nam=2;return}nam=1}
  if(e.cancelable)e.preventDefault();
  if(nam===1&&dy>14){nam=3;const luc=performance.now();if(bn&&luc-luiLuc>350&&bp-DUNG[bn]<.12){luiLuc=luc;bn--;san=0;clearTimeout(tDung);el.classList.remove("snap");snapOff=luc+250;setTimeout(xin,270);
    scrollTo({top:bh.getBoundingClientRect().top+scrollY+bn*manHinh()*BUOC,behavior:"instant"})}}},{passive:false});
/* đứng ở máy nguyên mà vuốt lên lại thì thả nấc: nấc phía trên nằm tận đầu trang, còn giữ nấc là trang bắn vượt cả phần chọn máy */
let chY=0,oDau=false;
addEventListener("touchstart",e=>{vuotLen=false;chY=e.touches[0].clientY;oDau=hienBung()&&uBung()<.35&&bn===0},{passive:true});
addEventListener("touchstart",()=>{clearTimeout(tDung);tay=0;if(san)veNac();tay=1;san=0},{passive:true});
for(const n of["touchend","touchcancel"])addEventListener(n,e=>{if(e.touches.length)return;tay=0;if(san){clearTimeout(tDung);tDung=setTimeout(veNac,240)}},{passive:true});
addEventListener("touchmove",e=>{if(!san&&bn&&nam===2&&hienBung()&&!el.classList.contains("co-o")&&e.touches[0].clientY-chY>3)san=uBung()>2.45?2:bn-1;if(!oDau)return;const d=e.touches[0].clientY-chY;if(Math.abs(d)<3)return;if(d>0!==vuotLen){vuotLen=d>0;if(vuotLen)el.classList.remove("snap");else xin()}},{passive:true});
const xin=()=>{if(!tk)tk=requestAnimationFrame(luot)};

/* ===== Dừng nhẹ ở chỗ cần chọn (điện thoại): tìm kiếm, chọn hãng, các lỗi khác =====
   KHÔNG dùng scroll-snap ở đây: iPhone kéo trang về mốc ngay khi khách mới vuốt nhẹ (video 26/12/2026), nhìn là khựng.
   Trang lướt tự do. Chỉ khi trang đã tự dừng mà còn thiếu một chút là tới tiêu đề thì trôi nốt cho ngay ngắn, theo đúng chiều vừa lướt, không bao giờ kéo ngược. Chạm tay là thôi liền */
const dinh=x=>{let y=0;for(;x;x=x.offsetParent)y+=x.offsetTop;return y},thay=x=>!!x&&x.offsetParent!==null&&x.offsetHeight>0;
/* mép dưới của logo + ô tìm kiếm đang ghim ở trên */
const mepTren=()=>$("minihead").offsetHeight+78;
/* phần đang hiện → vị trí trang khi tiêu đề nằm gọn ngay dưới ô tìm kiếm */
const nacCua=t=>{const h=t&&/^(s[1-4]|thu-mua)$/.test(t.id)&&t.querySelector("h2");return thay(h)?Math.max(0,Math.round(dinh(h)-mepTren())):null};
if(cham&&motionOK){let tu=null,cho=0;const THEM=110;
  const troiNot=()=>{if(tay||tu==null||performance.now()<snapOff||window.DANG_TROI||el.classList.contains("snap")||el.classList.contains("co-o"))return;
    const y=scrollY,d=Math.sign(y-tu),xa=Math.abs(y-tu);tu=null;if(xa<60)return;
    const n=[hero.offsetHeight,...["thu-mua","s1","s3"].map(id=>nacCua($(id)))].find(v=>v!=null&&(v-y)*d>3&&(v-y)*d<=THEM);if(n==null)return;
    const id=++glideId,t0=performance.now(),LAU=420+Math.abs(n-y)*3,f=t=>{if(id!==glideId)return;const k=kep((t-t0)/LAU,0,1);scrollTo(0,y+(n-y)*(.5-Math.cos(Math.PI*k)/2));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const hoan=()=>{clearTimeout(cho);if(tu!=null)cho=setTimeout(troiNot,110)};
  addEventListener("touchstart",e=>{clearTimeout(cho);tu=e.touches.length>1?null:scrollY},{passive:true});
  for(const n of["touchend","touchcancel","scroll"])addEventListener(n,hoan,{passive:true})}
addEventListener("scroll",xin,{passive:true});addEventListener("resize",xin);
 
/* ===== Xem máy 3D: bấm nút mới tải mô hình, khách xoay bằng ngón tay ===== */
/* màn hình khoá vẽ thẳng lên mặt kính của mô hình nên máy nghiêng thì chữ nghiêng theo */
const taiAnh=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
const manKhoa=(nen,logo,ds)=>{const c=document.createElement("canvas");c.width=1440;c.height=3072;const x=c.getContext("2d"),F='-apple-system,"SF Pro Text","Be Vietnam Pro",system-ui,sans-serif';
  x.drawImage(nen,0,0,1440,3072);const d=x.createLinearGradient(0,0,0,3072);d.addColorStop(0,"#0006");d.addColorStop(.5,"#0002");d.addColorStop(.72,"#0003");d.addColorStop(1,"#0006");x.fillStyle=d;x.fillRect(0,0,1440,3072);
  const hopAnh=(i,X,Y,w)=>x.drawImage(i,X,Y,w,w*i.height/i.width),n=new Date;x.textAlign="center";x.fillStyle="#fff";x.font=`600 74px ${F}`;if(!window.CHUP)x.fillText(`Thứ ${n.getDay()?n.getDay()+1:"CN"}, ${n.getDate()} thg ${n.getMonth()+1}`.replace("Thứ CN","Chủ nhật"),720,330);
  x.font=`800 350px "SF Pro Rounded",${F}`;x.fillStyle="#fffffff0";x.fillText("10:07",720,650);
  const xuong=(t,w)=>{const o=[];let d="";for(const k of t.split(" ")){if(d&&x.measureText(d+" "+k).width>w){o.push(d);d=k}else d=d?d+" "+k:k}o.push(d);return o};
  let y=790;for(const[a,b,t]of ds){x.font=`400 60px ${F}`;const dg=xuong(t,1010),h=150+dg.length*74;x.fillStyle="#1d2430d9";x.beginPath();x.roundRect(60,y,1320,h,88);x.fill();x.lineWidth=3;x.strokeStyle="#ffffff30";x.stroke();
    x.fillStyle="#000";x.beginPath();x.roundRect(105,y+h/2-78,156,156,36);x.fill();hopAnh(logo,122,y+h/2-122*logo.height/logo.width/2,122);
    x.textAlign="right";x.fillStyle="#ffffff99";x.font=`400 50px ${F}`;x.fillText(b,1325,y+88);x.textAlign="left";x.fillStyle="#fff";x.font=`700 62px ${F}`;x.fillText(a,305,y+90);x.fillStyle="#fffffff0";x.font=`400 60px ${F}`;dg.forEach((l,i)=>x.fillText(l,305,y+166+i*74));y+=h+34}return c};
const cv=document.createElement("canvas");cv.id="m3d";let M=null,tai3d=null;
const mo3d=async()=>{try{
  const[mod,nen,logo]=await Promise.all([import("./may3d/may3d.js?v=2"),taiAnh("may3d/tex/front_on.jpg"),taiAnh("logo-mark.webp"),document.fonts?.ready]);
  const N=[["TrungHieuStore","bây giờ","Máy của bạn đã sửa xong ✓"],["Quà tặng","5 phút trước","Tặng cường lực cho mọi dịch vụ."],["Đang sửa","20 phút trước","Sửa trước mặt khách, lấy liền 30–45 phút."],["Báo giá","28 phút trước","Thay pin iPhone 11: 550k, bảo hành 12 tháng."],["Đã nhận máy","30 phút trước","Kiểm tra miễn phí, báo giá trước rồi mới sửa."]];
  const k=manKhoa(nen,logo,N),m=await mod.default(cv,{manDau:k,manCuoi:k});M=m;M.toi(0,1);
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();M=null});cv.addEventListener("webglcontextrestored",()=>{M=m;M.toi(0,1)});
}catch(e){console.warn("3D",e)}};
const x3=document.createElement("dialog");x3.id="x3d";x3.setAttribute("aria-labelledby","x3T");
x3.innerHTML='<header><div><h3 id="x3T">iPhone 15 Pro Max</h3><p>Kéo để xoay, chụm hai ngón để phóng to</p></div><button type="button" class="om-x" aria-label="Đóng">✕</button></header><div class="x3-san"><p class="x3-cho">Đang tải mô hình 3D…</p></div><nav><button type="button" data-g="0,0">Mặt trước</button><button type="button" data-g="180,0">Mặt lưng</button><button type="button" data-g="78,6">Cạnh bên</button><button type="button" data-g="mo" aria-pressed="false">Mở máy</button></nav>';document.body.append(x3);
const xs=x3.querySelector(".x3-san");xs.append(cv);const V3={x:-28,y:10,z:1,o:0,b:0,mo:0,sang:1,sangD:1};let vx=0,vy=0,tuXoay=1,dich3=null;
V3.nhip=dt=>{if(dich3){let c=0;for(const k of["x","y","z"]){const e=dich3[k]-V3[k];V3[k]+=e*Math.min(1,dt*5);if(Math.abs(e)>.05)c=1}if(!c)dich3=null;return 1}
  if(ngon.size)return 0;if(tuXoay){V3.x+=dt*24;return 1}if(Math.abs(vx)+Math.abs(vy)<2)return 0;V3.x+=vx*dt;V3.y=kep(V3.y+vy*dt,-85,85);vx*=.94;vy*=.94;return 1};
const ngon=new Map;let kc=0,tc=0;
xs.addEventListener("pointerdown",e=>{if(!M)return;xs.setPointerCapture(e.pointerId);ngon.set(e.pointerId,[e.clientX,e.clientY]);tuXoay=0;dich3=null;vx=vy=0;kc=0;tc=e.timeStamp});
xs.addEventListener("pointermove",e=>{const c=ngon.get(e.pointerId);if(!c||!M)return;const dx=e.clientX-c[0],dy=e.clientY-c[1];c[0]=e.clientX;c[1]=e.clientY;
  if(ngon.size>1){const[a,b]=[...ngon.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(kc)V3.z=kep(V3.z*d/kc,.7,3.2);kc=d}
  else{const k=.42/Math.sqrt(V3.z),dt=Math.max(8,e.timeStamp-tc)/1000;tc=e.timeStamp;V3.x-=dx*k;V3.y=kep(V3.y+dy*k,-85,85);vx=vx*.5-dx*k/dt*.5;vy=vy*.5+dy*k/dt*.5}M.veLai()});
["pointerup","pointercancel"].forEach(v=>xs.addEventListener(v,e=>{ngon.delete(e.pointerId);kc=0;if(e.timeStamp-tc>90)vx=vy=0;M&&M.veLai()}));
xs.addEventListener("wheel",e=>{e.preventDefault();V3.z=kep(V3.z*Math.exp(-e.deltaY*.0015),.7,3.2);tuXoay=0;M&&M.veLai()},{passive:false});
x3.querySelector("nav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!M)return;tuXoay=0;vx=vy=0;
  if(b.dataset.g==="mo"){V3.mo=V3.mo?0:1;V3.sangD=1-V3.mo;b.setAttribute("aria-pressed",!!V3.mo);b.textContent=V3.mo?"Đóng máy":"Mở máy";if(V3.mo)dich3={x:Math.round(V3.x/360)*360+22,y:16,z:1}}
  else{const[x,y]=b.dataset.g.split(",").map(Number);dich3={x:x+Math.round((V3.x-x)/360)*360,y,z:1}}M.veLai()});
const mo3=async()=>{x3.showModal();el.classList.add("co-o");if(!M)await(tai3d??=mo3d());if(!x3.open){M?.nghi(true);return}if(!M){x3.querySelector(".x3-cho").textContent="Máy này chưa mở được hình 3D.";return}
  Object.assign(V3,{x:-28,y:10,z:1});vx=vy=0;tuXoay=motionOK?1:0;x3.classList.add("co");M.nghi(false);M.xem(V3)};
x3.addEventListener("close",()=>{el.classList.remove("co-o");x3.classList.remove("co");V3.mo=V3.o=V3.b=0;V3.sang=V3.sangD=1;const b=x3.querySelector('[data-g="mo"]');b.textContent="Mở máy";b.setAttribute("aria-pressed",false);if(M){M.xem(null);M.nghi(true)}});
x3.addEventListener("click",e=>{if(e.target===x3||e.target.closest(".om-x"))x3.close()});
$("sskip").addEventListener("click",mo3);if(!motionOK||navigator.connection?.saveData)$("sskip").hidden=true;
/* nút ba gạch: bung ra mọi dịch vụ. Mỗi dòng: tên, dịch vụ, nhóm món, tên món trong nhóm, ảnh thật */
const LK="bung/anh/iphone-15-pro-max/",DV=[["Thay linh kiện",[["Thay màn hình","man","man",/./,LK+"manzin.webp"],["Thay pin","pin","pin",/./,LK+"pin.webp"],["Thay kính lưng","lung","lung",/./,LK+"lung-naturaltitanium.webp"],["Camera sau","cam","cam",/camera sau/i,LK+"cam.webp"],["Camera trước","cam","cam",/camera trước/i,LK+"face.webp"],["Kính camera","cam","cam",/kính camera/i,LK+"kc.webp"],["Chân sạc","sac","sac",/sạc/i,LK+"sac.webp"],["Loa ngoài","loa","loa",/loa ngoài|^loa, mic/i,LK+"loa.webp"],["Loa trong","loa","loa",/loa trong|^loa, mic/i,LK+"loatrong.webp"],["Mic","loa","loa",/mic/i,"bung/anh/benh/mic-1.webp"],["Rung","loa","loa",/rung/i,LK+"rung.webp"],["Nút nguồn, âm lượng, đèn flash","nut","nut",/./,LK+"nut.webp"],["Thay vỏ","vo","vo",/./,LK+"long.webp"]]],
 ["Ép kính, sửa Face ID, sửa main",[["Ép kính màn hình","epkinh","epkinh",/ép kính/i,LK+"den.webp"],["Ép cảm ứng","epkinh","epkinh",/cảm ứng/i,LK+"man.webp"],["Sửa Face ID","faceid","face",/face/i,LK+"face.webp"],...[["Lỗi nhẹ trên main",/lỗi (nhẹ|cơ bản)/i],["Hư IC",/hư ic/i],["Mất sóng",/mất sóng/i],["Mất wifi",/wifi/i],["Mất nguồn",/nguồn$/i],["Nóng, tự tắt nguồn",/tắt/i],["Lỗi ổ cứng",/ổ cứng/i],["Treo táo",/treo/i]].map(([t,r],i)=>[t,"main","main",r,`bung/anh/benh/15-${i}.webp`]),["Máy vào nước","nuoc","nuoc",/./,LK+"main.webp"],["Lỗi khác","khac","khac",/./,""]]]];
/* bảng giá mọi đời máy: mỗi bảng một dịch vụ, mỗi cột một loại [tên cột, loại nào]. Giá đọc thẳng từ types() nên đã gồm giá anh sửa ở /quan-tri */
const BGIA=[["man","Màn hình","man",[["Màn LCD",/^màn lcd(?!.*linh kiện)/i],["Màn OLED",/oled/i],["Zin tháo máy",/zin/i],["Kính cảm ứng",/^(ép kính|thay) cảm ứng/i],["Cả bộ màn",/nguyên bộ|^thay màn lcd/i],["Màn thay thế",/linh kiện|loại tốt|màn phụ/i,[/màn phụ/i,"màn ngoài"]],["Chính hãng",/chính hãng|màn chính \(/i,[/màn chính \(/i,"màn gập"]]]],
 ["pin","Pin","pin",[["Thay pin",/nguyên quả|^thay pin/i],["Pin chính hãng",/chính hãng/i]]],
 ["faceid","Face ID","faceid",[]],
 ["epkinh","Ép kính, cảm ứng","epkinh",[["Ép kính",/^ép kính/i],["Cảm ứng",/^(ép|thay) cảm ứng/i]]],
 ["lung","Kính lưng","lung",[["Thay kính lưng",/./]]],
 ["cam","Camera","cam",[["Camera sau",/camera sau/i],["Camera trước",/camera trước/i],["Kính camera (1 kính)",/kính camera/i]]],
 ["sac","Chân sạc","sac",[["Cụm chân sạc",/cụm/i],["Đầu cắm",/đầu cắm/i]]],
 ["loa","Loa, mic, rung","loa",[["Loa ngoài",/loa ngoài/i],["Loa trong, mic, rung",/trong|^loa, mic/i]]],
 ["main1","Main: IC, nguồn, sóng","main",[["Lỗi nhẹ",/lỗi cơ bản/i],["Hư IC",/hư ic/i],["Mất nguồn",/không lên nguồn/i],["Mất sóng",/mất sóng/i]]],
 ["main2","Main: wifi, treo táo","main",[["Mất wifi",/mất wifi/i],["Treo táo",/treo/i],["Nóng, tự tắt",/tắt nguồn/i],["Lỗi ổ cứng",/ổ cứng/i]]],
 ["vo","Thay vỏ","vo",[["Thay vỏ",/./]]],
 ["nut","Nút, đèn flash","nut",[["Nút nguồn",/nguồn/i],["Nút âm lượng",/âm lượng/i],["Đèn flash",/flash/i]]],
 ["nuoc","Máy vào nước","nuoc",[["Sấy, vệ sinh",/sấy/i],["Xử lý main",/main/i]]],
 ["mua","Giá thu mua","mua",[["Máy đẹp"],["Trầy, móp"],["Xác sạch iCloud"],["Xác dính iCloud"]]]];
/* bảng vỏ, nút chỉ hiện những hãng đã có giá, chưa có giá nào thì không bày ra bảng toàn chữ Liên hệ */
const dsBg=()=>BGIA.filter(k=>!/^(vo|nut)$/.test(k[0])||hangBg(k).length);
let bg=null; /* {k: bảng đang xem, b: hãng} */
/* ghi gọn cho vừa cột: 1tr26, 760k */
const chuGia=v=>{if(v<1000)return v+"k";const t=Math.floor(v/1000),d=Math.round((v%1000)/10);return d>99?t+1+"tr":t+"tr"+(d?String(d).padStart(2,"0").replace(/0$/,""):"")};
const oGia=(t,nho)=>!t?"":t.p==null?`<i>${(t.na||"Liên hệ").replace(/Máy mới, chưa.*/,"Chưa có")}</i>`:t.p===0?"Miễn phí":(t.from?"<small>từ</small> ":"")+chuGia(t.p)+(nho?`<small class="d">${nho}</small>`:"");
/* giá thu của một máy, tính bằng đúng công thức ở phần thu mua: máy đẹp dung lượng thấp nhất, xác vỡ màn còn lên nguồn */
const giaThu=(b,n)=>{if(!BUY[n])return null;const cu={...tm};const tinh=(mode,ic,c=0)=>{Object.assign(tm,{mode,b,m:n,g:0,c,f:new Set(),x:{ic}});return tmPrice()};
  try{const a=tinh("cu",0),x=tinh("xac",0),y=/^(iphone|ipad)$/.test(b)?tinh("xac",1):null;return[a,tinh("cu",0,2),x,y].map(p=>p?{p:p[1]}:{p:null})}finally{Object.assign(tm,cu)}};
const hangBg=k=>Object.keys(BR).filter(b=>b!=="khac"&&Object.values(BR[b].series).some(l=>l.some(m=>!m.other&&(k[2]==="mua"?BUY[m.n]:services(b,m).includes(k[2])&&(!/^(vo|nut)$/.test(k[2])||types(b,m,k[2]).some(t=>t.p!=null))))));
const bangBg=(k,b)=>{const[,,s,cots]=k,cot=(s==="faceid"?FID_COLS:cots.map(c=>c[0])).slice(),hang=[];
  for(const[ser,ds]of Object.entries(BR[b].series)){const o=[];ds.forEach((m,mi)=>{if(m.other)return;let g;
    if(s==="mua")g=giaThu(b,m.n);else if(!services(b,m).includes(s))return;else if(s==="faceid")g=(FID[m.fid]?.[1]||cot.map(()=>null)).map((p,i)=>i===1&&!FID_CB(m.fid)?{p:null,na:"–"}:{p,gk:m.fid?`f|${m.fid}|${i}`:""});else{const ts=types(b,m,s);g=cots.map(c=>{const t=ts.find(t=>c[1].test(t.n));return t&&c[2]?.[0].test(t.n)?{...t,nho:c[2][1]}:t}).map(t=>t?{...t,gk:`s|${m.n}|${s}|${t.n}`}:t)}
    if(g)o.push({n:m.n,ser,mi,g})});if(o.length)hang.push([ser,o])}
  /* cột nào không máy nào có giá thì bỏ, ghi chú ở dưới */
  const all=hang.flatMap(h=>h[1]),co=cot.map((_,i)=>all.some(r=>r.g[i]?.p!=null)),het=cot.filter((_,i)=>!co[i]&&all.some(r=>r.g[i]?.na==="Tạm hết hàng"));
  if(!co.includes(true))co[0]=true;return{cot:cot.filter((_,i)=>co[i]),het,hang:hang.map(([t,o])=>[t,o.map(r=>({...r,g:r.g.filter((_,i)=>co[i])}))])}};
const veBang=()=>{const k=BGIA.find(x=>x[0]===bg.k),hs=hangBg(k);if(!hs.includes(bg.b))bg.b=hs[0];const B=bangBg(k,bg.b),mua=k[0]==="mua",nh=n=>n.replace(/^(iPhone|Galaxy|vivo|Xiaomi|OPPO|Realme) (?=\S)/,"");
  mn.querySelector("#mnT").textContent=mua?"Giá thu mua":"Bảng giá "+k[1].toLowerCase().replace("face id","Face ID").replace(/\bic\b/,"IC").replace("main:","sửa main:");
  const than=mn.querySelector(".mn-than");
  than.innerHTML=`<div class="bg-chon" role="group" aria-label="Chọn bảng giá">${dsBg().map(x=>`<button type="button" data-bg="${x[0]}" aria-pressed="${x===k}">${x[1]}</button>`).join("")}</div>
   <div class="bg-chon hang" role="group" aria-label="Chọn hãng">${hs.map(b=>`<button type="button" data-bh="${b}" aria-pressed="${b===bg.b}">${BR[b].n}</button>`).join("")}</div>
   <input class="bg-tim" type="search" placeholder="Tìm đời máy, ví dụ 13 Pro" aria-label="Tìm đời máy" autocomplete="off">
   <table class="bg-bang c${B.cot.length}"><thead><tr><th scope="col">Đời máy</th>${B.cot.map(c=>`<th scope="col">${c}</th>`).join("")}</tr></thead>${B.hang.map(([t,o])=>`<tbody>${B.hang.length>1?`<tr class="nhom"><th colspan="${B.cot.length+1}" scope="colgroup">${bg.b==="iphone"?"iPhone "+t:t}</th></tr>`:""}${o.map(r=>`<tr data-ser="${r.ser}" data-mi="${r.mi}" data-n="${r.n}"><th scope="row"><button type="button">${nh(r.n)}</button></th>${r.g.map(t=>`<td${t?.gk?` data-gk="${t.gk.replace(/&/g,"&amp;").replace(/"/g,"&quot;")}"`:""}>${oGia(t,t?.nho)||'<i aria-label="Không có">–</i>'}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}</table>
   <p class="bg-khong" hidden>Không thấy máy này, anh chị thử gõ tên khác.</p>
   <p class="bg-ghi">${mua?"Máy cũ tính bản dung lượng thấp nhất. Xác tính máy vỡ màn, còn lên nguồn. Bấm vào máy để định giá theo tình trạng thật.":"Bấm vào máy để xem bảo hành và đặt sửa."}${B.het.length?` ${B.het.join(", ")} đang tạm hết hàng.`:""} ${mua?"":"Giá tham khảo."}</p>`;
  for(const x of than.querySelectorAll(".bg-chon [aria-pressed=true]")){const h=x.parentElement;h.scrollLeft=x.offsetLeft-h.offsetLeft-(h.clientWidth-x.offsetWidth)/2}
  for(const h of than.querySelectorAll(".bg-chon")){const w=document.createElement("div");w.className="bg-cuon";h.before(w);w.append(h);const n=document.createElement("button");n.type="button";n.className="bg-toi";n.setAttribute("aria-label","Xem thêm");n.innerHTML="<i></i>";w.append(n);
   const cap=()=>{const het=h.scrollLeft+h.clientWidth>=h.scrollWidth-4;w.classList.toggle("het",het);w.classList.toggle("ngan",h.scrollWidth<=h.clientWidth+4)};
   n.addEventListener("click",e=>{e.stopPropagation();w.classList.contains("het")?h.scrollTo({left:0,behavior:"smooth"}):h.scrollBy({left:h.clientWidth*.7,behavior:"smooth"})});h.addEventListener("scroll",()=>requestAnimationFrame(cap),{passive:true});requestAnimationFrame(cap)}
  than.querySelector(".bg-tim").addEventListener("input",e=>{const q=e.target.value.trim();let c=0;for(const tb of than.querySelectorAll("tbody")){let n=0;for(const r of tb.querySelectorAll("[data-n]")){const ok=!q||qMatch(r.dataset.n,qTerm(q));r.hidden=!ok;n+=ok}tb.hidden=!n;c+=n}than.querySelector(".bg-khong").hidden=c>0})};
let dmCuon=0;const moBang=k=>{if(!mn.classList.contains("bang"))dmCuon=mn.querySelector(".dm-phai")?.scrollTop||0;bg={k,b:bg?.b||"iphone"};mn.classList.add("bang");mn.classList.toggle("mua",k==="mua");mn.querySelector(".mn-than").scrollTop=0;veBang()};
const mn=document.createElement("dialog");mn.id="mnDv";mn.setAttribute("aria-labelledby","mnT");
const NUT3=dong=>`<button type="button" class="ba-gach${dong?" x":""}" aria-label="${dong?"Đóng danh sách dịch vụ":"Mở danh sách dịch vụ"}"><i></i><i></i><i></i></button>`;
{const t=document.createElement("template");t.innerHTML=NUT3();document.body.append(t.content);document.body.append(mn)}
const nutMn=document.querySelector("body>.ba-gach");nutMn.setAttribute("aria-haspopup","dialog");
/* bảng danh mục: cột trái là nhóm lớn, bên phải là các ô nhánh. Nút ba gạch và các ô ở thanh dưới đều mở bảng này */
const ICD={kt:'<path d="M9 11l2 2 4-4"/><circle cx="12" cy="12" r="9"/>',ban:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',xac:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10 7l2 3-2 2 3 4"/>',gia:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',goi:'<path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z"/>',doi:'<path d="M4 9h13l-3-3M20 15H7l3 3"/>',mua:'<path d="M5 7h14l-1.2 12.2a2 2 0 01-2 1.8H8.2a2 2 0 01-2-1.8z"/><path d="M9 7a3 3 0 016 0"/>',moi:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',qt:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'};
let dmK="noi";
const lkLh=c=>document.querySelector("#lhBung ."+c)?.getAttribute("href")||"";
/* logo hãng (bộ biểu tượng Simple Icons, tô màu bằng mask); realme, Tablet, Hãng khác dùng chữ hoặc hình chung */
const SI="/logo/hang/",LOGO={iphone:["apple","#111",0],ipad:["apple","#111",0],samsung:["samsung","#1428A0",1],vivo:["vivo","#415FFF",1],xiaomi:["xiaomi","#FF6900",0],oppo:["oppo","#1f8a4c",1]};
const logoH=k=>{const L=LOGO[k];if(L)return `<i class="lg-h${L[2]?" ch":""}" style="--lu:url(${SI}${L[0]}.svg);--lc:${L[1]}" aria-hidden="true"></i>`;
  if(/^h-/.test(k))return `<i class="lg-t lg-k lg-${k.slice(2)}" aria-hidden="true">${hN(k)}</i>`;
  if(k==="realme")return `<i class="lg-t" aria-hidden="true">realme</i>`;
  if(k==="tablet")return `<svg class="lg-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>`;
  return `<svg class="lg-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>`};window.__logoH=logoH;
/* 2/1/2027 anh Hiếu: lưới Hãng máy chỉ hiện logo từng hãng, không hiện tên. Logo cắt sát viền ở logo/hang/m/, chiều cao chỉnh để các logo nặng nhẹ như nhau */
const LGM={iphone:12.5,ipad:12.5,samsung:10,vivo:14.5,xiaomi:22.5,oppo:14,realme:15.5,"h-honor":12,"h-huawei":21.5,"h-motorola":22.5,"h-meizu":18.5,"h-htc":16.5,"h-nokia":14,"h-google":22.5,"h-oneplus":22.5,"h-sony":11,"h-asus":13,"h-lg":16.5,"h-tecno":13,"h-itel":18.5,"h-nubia":16,"h-zte":17,"h-infinix":14,"h-tcl":18.5};
const logoM=k=>LGM[k]?`<img class="lg-m" src="/logo/hang/m/${k}.svg?v=1" alt="" style="--h:${LGM[k]}px" decoding="async">`:logoH(k);
const DM=()=>{const dv=(i,j)=>({t:DV[i][1][j][0],a:DV[i][1][j][4],d:`data-dv="${i},${j}"`}),
  tim=re=>{for(let i=0;i<DV.length;i++){const j=DV[i][1].findIndex(d=>re.test(d[0]));if(j>=0)return dv(i,j)}},
  hangs=[...document.querySelectorAll("#brands .brand")].map(b=>({t:b.querySelector(".bn")?.textContent||"",a:b.querySelector("img")?.getAttribute("src"),k:b.dataset.k})),
  coThu=k=>BR[k]&&Object.values(BR[k].series).some(l=>l.some(m=>BUY[m.n])),
  MAY=c=>LK+"may-"+c+"titanium.webp",XAC="bung/anh/benh/15-4.webp",
  ZL={t:"Zalo",a:"logo/zalo.webp",lg:1,h:lkLh("lh-zl")},goi={t:"Gọi 0372 659 937",i:"goi",h:"tel:0372659937"};
 return[
  ["noi","Nổi bật",[["Hay sửa nhất",[tim(/^thay màn/i),tim(/^thay pin/i),tim(/face id/i),tim(/^ép kính/i),tim(/camera sau/i),tim(/kính lưng/i)]],
   ["Của tiệm",[{t:"Mua máy mới, 99%, cũ",a:MAY("natural"),d:'data-mua="moi"'},{t:"Kiểm tra máy miễn phí",i:"kt",d:'data-go="kt"'},{t:"Bán máy cũ giá cao",a:MAY("black"),d:'data-go="cu"'},{t:"Thu xác máy hư",a:XAC,d:'data-go="xac"'}]]]],
  ["dvg","Giá dịch vụ",[["Bảng giá theo dịch vụ",[...document.querySelectorAll(".dvlinks a")].map(a=>{const t=a.textContent.trim(),h=a.getAttribute("href"),hg=k=>hangs.find(x=>x.k===k)?.a;
    const anh=/từng đời iPhone/i.test(t)?hg("iphone"):/face id/i.test(t)?tim(/face id/i)?.a:/màn hình/i.test(t)?tim(/^thay màn/i)?.a:/pin/i.test(t)?tim(/^thay pin/i)?.a:/ép kính/i.test(t)?tim(/^ép kính/i)?.a:/camera/i.test(t)?tim(/camera sau/i)?.a:/kính lưng/i.test(t)?tim(/kính lưng/i)?.a:/main/i.test(t)?tim(/main/i)?.a:/chân sạc/i.test(t)?tim(/chân sạc/i)?.a:/ipad/i.test(t)?hg("ipad"):/samsung/i.test(t)?hg("samsung"):/xiaomi/i.test(t)?hg("xiaomi"):/oppo/i.test(t)?hg("oppo"):/vivo/i.test(t)?hg("vivo"):/realme/i.test(t)?hg("realme"):/tính bảng/i.test(t)?hg("tablet"):/thu mua/i.test(t)?MAY("white"):null;
    /* mở bảng giá ngay trong menu (bấm đời máy là chạy tới báo giá), không chuyển trang */
    const bgk=/face id/i.test(t)?"faceid":/pin/i.test(t)?"pin":/ép kính/i.test(t)?"epkinh":/camera/i.test(t)?"cam":/kính lưng/i.test(t)?"lung":/main/i.test(t)?"main1":/chân sạc/i.test(t)?"sac":/thu mua/i.test(t)?"mua":"man",
      bgh=/^sửa ipad/i.test(t)?"ipad":/samsung/i.test(t)?"samsung":/xiaomi/i.test(t)?"xiaomi":/oppo/i.test(t)?"oppo":/vivo/i.test(t)?"vivo":/realme/i.test(t)?"realme":/tính bảng/i.test(t)?"tablet":"iphone",
      d=`data-bg="${bgk}" data-bgb="${bgh}"`;
    return anh?{t,a:anh,d}:{t,i:/thu mua/i.test(t)?"ban":"gia",d}})]]],
  ["sua","Sửa chữa",DV.map(([ten,ds],i)=>[ten,ds.map((_,j)=>dv(i,j))])],
  ["hang","Sửa theo hãng",[["Chọn hãng máy",hangs.map(h=>({t:h.t,lo:h.k,d:`data-hang="${h.k}"`}))]]],
  ["gia","Bảng giá",[["Bảng giá tất cả các đời",dsBg().map(x=>{const a=anhBg(x[0]);return a?{t:x[1],a,d:`data-bg="${x[0]}"`}:{t:x[1],i:x[0]==="mua"?"ban":"gia",d:`data-bg="${x[0]}"`}})]]],
  ["mua","Mua máy",[["Loại máy", [{t:"Máy mới",a:MAY("natural"),d:'data-mua="moi"'},{t:"Máy 99%",a:MAY("white"),d:'data-mua="99"'},{t:"Máy cũ thanh lý",a:MAY("black"),d:'data-mua="cu"'},{t:"Phụ kiện",a:"pk/tai.svg",d:'data-mua="pk"'}]],
   ["Mua theo hãng",hangs.filter(h=>h.k!=="khac"&&BR[h.k]).map(h=>({t:h.t,a:h.a,d:`data-muah="${h.k}"`}))],
   ["Hỏi máy đang có",[{...ZL,t:"Hỏi máy qua Zalo"},{...goi,t:"Gọi hỏi máy"},{t:"Thu cũ đổi mới",i:"doi",d:'data-go="cu"'}]]]],
  ["ban","Thu mua",[["Bạn muốn bán gì",[{t:"Bán máy cũ",a:MAY("black"),d:'data-go="cu"'},{t:"Bán xác máy hư",a:XAC,d:'data-go="xac"'},{t:"Bảng giá thu mua",a:MAY("white"),d:'data-bg="mua"'},{...ZL,t:"Gửi ảnh định giá qua Zalo"}]],
   ["Bán theo hãng",hangs.filter(h=>coThu(h.k)).map(h=>({t:"Bán "+h.t,a:h.a,d:`data-banh="${h.k}"`}))]]],
  ["tiem","Cửa hàng",[["Trung Hieu Store",[{t:"Kiểm tra máy miễn phí",i:"kt",d:'data-go="kt"'},{t:"Quy trình sửa máy",i:"qt",d:'data-go="qt"'},{t:"Chỉ đường tới tiệm",a:"logo/maps.webp",lg:1,h:lkLh("lh-map")},goi]],
   ["Theo dõi tiệm",[ZL,{t:"Facebook",a:"logo/facebook.webp",lg:1,h:lkLh("lh-fb")},{t:"TikTok",a:"logo/tiktok.webp",lg:1,h:lkLh("lh-tt")}]]]]]};
/* ảnh thật cho từng bảng giá: ảnh linh kiện nét nhất đang có (bộ ảnh bung 15 Pro Max) */
const anhBg=k=>({man:LK+"man-naturaltitanium.webp",pin:LK+"pin.webp",faceid:LK+"face.webp",epkinh:LK+"den.webp",lung:LK+"lung-naturaltitanium.webp",cam:LK+"cam.webp",sac:LK+"sac.webp",loa:LK+"loatrong.webp",
  main1:"bung/anh/benh/15-1.webp",main2:"bung/anh/benh/15-3.webp",vo:LK+"long.webp",nut:LK+"nut.webp",nuoc:"bung/anh/benh/15-5.webp",mua:document.querySelector('#brands .brand[data-k="iphone"] img')?.getAttribute("src")})[k]||null;
const oDm=(x,k)=>{if(!x)return"";const nd=`<span class="dm-a${x.lo?" dm-lg":""}">${x.lo?logoH(x.lo):x.a?`<img src="${x.a}" alt="" decoding="async"${x.lg?' class="lg"':""}>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICD[x.i]||""}</svg>`}</span><span class="dm-t">${x.t}</span>`;
  return x.h?`<a class="dm-o" style="--k:${k}" href="${x.h}"${/^http/.test(x.h)?' target="_blank" rel="noopener"':" data-nosheet"}>${nd}</a>`:`<button type="button" class="dm-o" style="--k:${k}" ${x.d}>${nd}</button>`};
/* mục Sửa chữa trong menu: thẻ lớn có ảnh linh kiện đúng đời máy đang chọn, lỗi hay gặp, giá từ, bảo hành */
const DVMO={"Thay màn hình":"Vỡ, sọc, chảy mực, liệt cảm ứng","Thay pin":"Pin chai, sập nguồn, phồng pin","Thay kính lưng":"Kính lưng nứt, vỡ","Camera sau":"Rung, mờ, không lấy nét","Camera trước":"Mờ, đen hình, chụp không được","Kính camera":"Kính camera nứt, bể","Chân sạc":"Sạc chập chờn, không nhận sạc","Loa ngoài":"Rè, nhỏ, mất tiếng","Loa trong":"Nghe gọi nhỏ, rè","Mic":"Gọi bên kia không nghe","Rung":"Không rung, rung yếu","Nút nguồn, âm lượng, đèn flash":"Liệt nút, đèn flash không sáng","Thay vỏ":"Vỏ móp, cong, trầy nặng","Ép kính màn hình":"Bể kính, màn còn lên hình tốt","Ép cảm ứng":"Liệt, loạn cảm ứng","Sửa Face ID":"Face ID không kích hoạt","Sửa main":"Mất nguồn, mất sóng, treo máy","Máy vào nước":"Sấy, vệ sinh, cứu dữ liệu","Lỗi khác":"Tả lỗi, tiệm báo giá"};window.__DVx={DV,DVMO};
const anhDvMay=(d)=>{const a=d[4];if(!a)return{src:""};const ma=typeof maCua==="function"?maCua():"";if(!ma||!/^bung\/anh\/iphone-15-pro-max\//.test(a))return{src:a};
  const f=a.split("/").pop().replace(".webp",""),an=st.b!=="iphone",mau=DL?.[ma]?.mau?.[0]?.[0];
  const ten=f==="manzin"?(an?"man":"manzin"):/^lung-/.test(f)?(mau?"lung-"+mau:"lung"):f==="long"?(an?"lung-"+(mau||""):"long"):f==="den"?"den":f;
  return{src:`bung/anh/${ma}/${ten}.webp`,du:a}};
const giaDv=(d)=>{if(!st.chon||st.mi<0)return null;try{const L=types(st.b,model(),d[1]).filter(t=>d[3].test(t.n));if(!L.length)return null;const p=minPrice(L);return{p,from:L.length>1||L.some(t=>t.from),bh:L.find(t=>t.bh)?.bh||"",t:L.find(t=>t.t)?.t||""}}catch(e){return null}};
const veSua=()=>{let k=0;const may=false;
  return `<div class="sv-dau"><div><span>Báo giá sửa</span><b>Chọn dịch vụ, rồi chọn máy</b></div></div>`+
   DV.map(([ten,ds],i)=>`<h3 class="sv-nhom" style="--k:${k}">${ten}</h3><div class="sv-ds">${ds.map((d,j)=>{const ap=/^(iphone|ipad)$/.test(st.b);if(!ap&&/face ?id/i.test(d[0]))return"";const a={src:d[4]||""},lk=(()=>{try{return st.chon?window.__anhLK(st.b,st.mi>=0?model().n:"",d):null}catch(e){return null}})(),g=null,tn=(ap?d[0]:d[0].replace(/treo táo/i,"Treo logo")).replace("Nút nguồn, âm lượng, đèn flash","Nút bấm, đèn flash");k++;
    return `<button type="button" class="sv-o" style="--k:${k}" data-dv="${i},${j}"><span class="sv-anh">${lk?window.__oLK(lk):a.src?`<img src="${a.src}" alt="" decoding="async" fetchpriority="low"${a.du?` onerror="this.onerror=null;this.src='${a.du}'"`:""}>`:""}</span><span class="sv-tt"><b>${tn}</b><small>${DVMO[d[0]]||""}</small>${g?`<span class="sv-gia">${g.p==null?"Liên hệ báo giá":g.p===0?"Sấy miễn phí":(g.from?"<i>từ</i> ":"")+vnd(g.p)+"đ"}</span>`:may?`<span class="sv-gia na">Liên hệ báo giá</span>`:""}${g&&((g.bh&&!/không áp dụng/i.test(g.bh))||g.t)?`<span class="sv-the">${g.bh&&!/không áp dụng/i.test(g.bh)?`<em>BH ${String(g.bh).replace(/^bảo hành\s*/i,"")}</em>`:""}${g.t?`<em>${g.t}</em>`:""}</span>`:""}</span><span class="sv-mui" aria-hidden="true">›</span></button>`}).join("")}</div>`).join("")};
const vePhai=(ds=DM())=>{const c=ds.find(c=>c[0]===dmK)||ds[0],p=mn.querySelector(".dm-phai");if(!p)return;let k=0;
  if(c[0]==="sua"){p.innerHTML=veSua();p.scrollTop=0;mn.querySelectorAll("[data-dm]").forEach(b=>b.setAttribute("aria-selected",b.dataset.dm===c[0]));p.classList.remove("doi");void p.offsetWidth;p.classList.add("doi");return}
  p.innerHTML=(c[3]?`<p class="dm-ghi">${c[3]}</p>`:"")+(/^(noi|sua)$/.test(c[0])?`<p class="mn-may">Bấm dịch vụ, chọn đời máy là có giá.</p>`:"")+
   c[2].map(([t,xs])=>`<h3 style="--k:${k}">${t}</h3><div class="dm-luoi">${xs.filter(Boolean).map(x=>oDm(x,k++)).join("")}</div>`).join("");
  p.scrollTop=0;mn.querySelectorAll("[data-dm]").forEach(b=>b.setAttribute("aria-selected",b.dataset.dm===c[0]));p.classList.remove("doi");void p.offsetWidth;p.classList.add("doi")};
const veMn=cat=>{if(cat)dmK=cat;const ds=DM();if(!ds.some(c=>c[0]===dmK))dmK="noi";
  bg=null;mn.classList.remove("bang","mua");
  mn.innerHTML=`<header><button type="button" class="mn-lui" data-go="lui" aria-label="Quay lại danh mục"><i></i><span>Quay lại</span></button><h2 id="mnT">Danh mục</h2>${NUT3(1)}</header><div class="mn-than dm" tabindex="-1" autofocus>
   <div class="dm-trai" role="tablist" aria-label="Nhóm danh mục">${ds.map(c=>`<button type="button" role="tab" data-dm="${c[0]}" aria-selected="${c[0]===dmK}">${c[1]}</button>`).join("")}</div><div class="dm-phai" role="tabpanel"></div></div>
   <div class="bg-nhan"><p>Giá trong bảng chỉ là tham khảo. Nhắn tình trạng máy và vài ảnh để có giá chính xác nhất.</p><a class="btn btn-zalo" href="https://zalo.me/0372659937" target="_blank" rel="noopener">Nhắn tin hỏi giá chính xác nhất</a></div>`;
  vePhai(ds)};
/* đang mở ô thông tin, menu, xem 3D: trang phía sau đứng yên tuyệt đối. iPhone không nghe overflow:hidden nên phải chặn ngay cú vuốt,
   chỉ cho cuộn phần bên trong ô khi phần đó còn cuộn được */
let chamY=0,chamX=0;
const cuonDuoc=(t,dy,dx)=>{for(let e=t;e&&e.nodeType===1&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);
  if(Math.abs(dy)>=Math.abs(dx)?/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1&&(dy>0?e.scrollTop>0:e.scrollTop+e.clientHeight<e.scrollHeight-1):/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1)return true;if(e.tagName==="DIALOG")break}return false};
const dangMo=()=>document.querySelector("dialog[open]");
document.addEventListener("touchstart",e=>{chamY=e.touches[0].clientY;chamX=e.touches[0].clientX},{passive:true});
document.addEventListener("touchmove",e=>{if(!dangMo()||e.touches.length>1)return;const t=e.touches[0];if(e.cancelable&&!cuonDuoc(e.target,t.clientY-chamY,t.clientX-chamX))e.preventDefault()},{passive:false});
document.addEventListener("wheel",e=>{if(dangMo()&&!cuonDuoc(e.target,-e.deltaY,-e.deltaX))e.preventDefault()},{passive:false});
let tDongMn=0;const moMn=(cat,tu)=>{clearTimeout(tDongMn);tDongMn=0;document.querySelector(".fabs.thanh")?.classList.remove("an-thanh");{const f=document.querySelector(".fabs.thanh"),cs=f&&getComputedStyle(f);el.style.setProperty("--thH",(f&&cs.display!=="none"&&innerWidth<=760?f.offsetHeight+(parseFloat(cs.bottom)||0)+6:0)+"px")}veMn(cat||"noi");mn.classList.remove("dong");mn.style.removeProperty("--ox");mn.style.removeProperty("--oy");if(!mn.open)mn.showModal();el.classList.add("co-o");
  if(tu){const r=tu.getBoundingClientRect(),d=mn.getBoundingClientRect();mn.style.setProperty("--ox",Math.round(r.left+r.width/2-d.left)+"px");mn.style.setProperty("--oy",Math.round(r.top+r.height/2-d.top)+"px")}};
const dongMn=()=>new Promise(r=>{if(!mn.open)return r();clearTimeout(tDongMn);if(!motionOK){mn.close();return r()}mn.classList.add("dong");tDongMn=setTimeout(()=>{tDongMn=0;mn.close();r()},300)});
/* ===== Nút 3 gạch trên cùng: menu chung của web (trượt từ phải), khác bảng Dịch vụ ở thanh dưới ===== */
const mc=document.createElement("dialog");mc.className="mc";mc.setAttribute("aria-label","Menu Trung Hieu Store");
{const ic={pk:'<path d="M8 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3zM16 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3z"/><path d="M8 15v5M16 15v5"/>',nha:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',sua:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',gia:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',moi:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',sao:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',thu:'<path d="M4 7h11l-3-3M20 17H9l3 3"/>',bh:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',tra:'<path d="M11 3l6.5 2.4v4.8c0 1-.2 2-.5 2.9"/><path d="M11 3L4.5 5.4v4.8c0 3.7 2.7 6.5 6.5 7.3"/><circle cx="15.5" cy="16.5" r="3"/><path d="M17.8 18.8L20.5 21.5"/>',lh:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'};
 const sv=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
 const MUC=[["nha","Trang chủ","Tìm nhanh giá sửa, giá thu"],["sua","Dịch vụ sửa chữa","Chọn lỗi, chọn máy là có giá"],["gia","Bảng giá các đời","Màn, pin, Face ID, camera..."],["moi","Mua máy mới","Giá tận kho, đủ màu, dung lượng"],["sao","Máy 99%, máy thanh lý","Đẹp như mới, giá mềm"],["pk","Phụ kiện","Tai nghe, củ sạc, bút, pin dự phòng"],["thu","Thu mua máy cũ, thu xác","Máy còn dùng hay đã hư đều thu"],["tra","Tra bảo hành","Tra phiếu, xem chính sách bảo hành"],["bh","Quy trình và bảo hành","Kiểm tra miễn phí, bảo hành rõ ràng"],["lh","Địa chỉ cửa hàng","32/9D Phan Văn Đối, Bà Điểm, Hóc Môn"]];
 mc.innerHTML=`<div class="mc-dau"><img src="logo-mark.webp" alt="" class="mc-lg"><div><b>Trung Hieu Store</b><span>Mua bán · Sửa chữa · Thu cũ đổi mới</span></div><button type="button" class="mc-x" aria-label="Đóng menu">×</button></div>
  <div class="mc-lien"><a href="tel:0372659937"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Gọi</a><a href="https://zalo.me/0372659937" target="_blank" rel="noopener"><b class="mc-zl">Zalo</b>Nhắn Zalo</a><a href="https://www.google.com/maps/dir/?api=1&destination=32%2F9D%20Phan%20V%C4%83n%20%C4%90%E1%BB%91i%2C%20B%C3%A0%20%C4%90i%E1%BB%83m%2C%20H%C3%B3c%20M%C3%B4n%2C%20TP.HCM" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>Chỉ đường</a></div>
  <nav class="mc-ds">${MUC.map(([k,t,d])=>`<button type="button" data-mc="${k}"><i>${sv(k)}</i><span><b>${t}</b><small>${d}</small></span><em aria-hidden="true">›</em></button>`).join("")}</nav>
  <div class="mc-cuoi"><a href="https://www.facebook.com/share/1CiXipCWGW/" target="_blank" rel="noopener">Facebook</a><a href="https://www.tiktok.com/@trunghieu.apple49" target="_blank" rel="noopener">TikTok</a><span>Hotline 0372 659 937</span></div>`;
 document.body.append(mc);}
let tDongMc=0;const dongMc=()=>{if(!mc.open)return;clearTimeout(tDongMc);mc.classList.add("dong");tDongMc=setTimeout(()=>{tDongMc=0;mc.close();mc.classList.remove("dong")},220)};window.__dongMc=dongMc;
const toi=id=>{const t=document.getElementById(id);if(t)scrollTo({top:Math.max(0,t.getBoundingClientRect().top+scrollY-70),behavior:"smooth"})};
mc.addEventListener("click",e=>{if(e.target===mc||e.target.closest(".mc-x"))return dongMc();const b=e.target.closest("[data-mc]");if(!b)return;const k=b.dataset.mc;
 if(k==="tra"){mc.close();location.href="/bao-hanh/";return}
 if(k==="gia"){mc.close();moMn("gia");return}
 /* 28/12 anh Hiếu: bấm mục trong menu ở bất kỳ trang nào cũng phải mở đúng trang đó, bung ra từ dòng vừa bấm. Trước đây đang ở trang Dịch vụ, Thu mua thì trang mới mở nằm dưới, nhìn như đứng im */
 const goc=b,p0=["trangDv","trangThu","trangMua"].map(i=>document.getElementById(i)).find(e=>e&&!e.hidden);dongMc();
 if(k==="sua"){window.__dongThu?.(1);dongTrang(1);window.__moDv?.();window.__bungTu?.(goc,p0);return}
 if(k==="moi"||k==="sao"||k==="pk"){window.__dongDv?.(1);window.__dongThu?.(1);moTrang(k==="moi"?"moi":k==="pk"?"pk":"99");window.__bungTu?.(goc,p0);return}
 if(k==="thu"){window.__dongDv?.(1);dongTrang(1);window.__moThu?.();window.__bungTu?.(goc,p0);return}
 window.__dongDv?.(1);window.__dongThu?.(1);dongTrang(1);setTimeout(()=>{if(k==="nha"){setMode("sua");toi("gs")}else toi(k==="bh"?"quy-trinh":"lien-he");window.__datTab?.()},60)});
nutMn.setAttribute("aria-label","Mở menu");nutMn.addEventListener("click",()=>{clearTimeout(tDongMn);tDongMn=0;if(mn.open)mn.close();clearTimeout(tDongMc);tDongMc=0;mc.classList.remove("dong");if(!mc.open)mc.showModal()});
const luiDm=()=>{veMn();const t=mn.querySelector(".mn-than"),p=mn.querySelector(".dm-phai");t?.classList.add("ve");if(p)requestAnimationFrame(()=>{p.scrollTop=dmCuon})};
mn.addEventListener("cancel",e=>{e.preventDefault();if(mn.classList.contains("bang"))return luiDm();dongMn()});
mn.addEventListener("close",()=>{mn.classList.remove("dong");if(!om.open&&!el.classList.contains("co-trang"))el.classList.remove("co-o")});
/* mở đúng món của máy đã chọn; máy chưa có hình bung thì tới phần chọn loại */
const moDv=(d,tu=null)=>{CHO=null;nhacCho();const[,s,g,re]=d;setMode("sua");
  if(coBung()){gan=1;moBung();nhaSnap(1200);scrollTo(0,bh.getBoundingClientRect().top+scrollY);const N=nhomCua(maCua())[g];return moO(N?.length?g:"khac",Math.max(0,(N||[]).findIndex(x=>re.test(x.ten))),tu)}
  st.s=services(st.b,model()).includes(s)?s:"khac";st.t=Math.max(0,types(st.b,model(),st.s).findIndex(t=>re.test(t.n)));renderFrom(0);setTimeout(()=>glide($("s4"),-70),60)};
const nhacCho=()=>{let p=$("dvCho");if(!CHO){p?.remove();return}if(!p){p=document.createElement("p");p.id="dvCho";$("p2").after(p)}p.innerHTML=`<b>${CHO[0]}</b> Chọn đời máy để xem giá.`};
mn.addEventListener("click",e=>{if(e.target!==mn)return;const r=mn.getBoundingClientRect();if(e.clientY<=r.bottom)return;e.stopImmediatePropagation();const x=e.clientX,y=e.clientY;mn.close();const t=document.elementFromPoint(x,y)?.closest("[data-tb],button,a");if(t&&t.dataset.tb!=="dv")t.click()},true);
mn.addEventListener("click",async e=>{if(e.target.closest(".ba-gach"))return dongMn();const dong=e.target.closest("tr[data-n]"),b=e.target.closest("button");
  if(dong){const{ser,mi,n}=dong.dataset,k=BGIA.find(x=>x[0]===bg.k),br=bg.b;await dongMn();dongTrang();CHO=null;nhacCho();
    if(k[2]==="mua")return gsGo({s:"mua",b:br,ser,n});
    gsGo({b:br,ser,mi:+mi,s:k[2]});return}
  if(!b)return;const{dv,hang,go}=b.dataset;
  if(b.dataset.dm){dmK=b.dataset.dm;return vePhai()}
  if(b.dataset.mua||b.dataset.muah){const{mua,muah}=b.dataset;await dongMn();return moTrang(mua,muah)}
  if(b.dataset.banh){const h=b.dataset.banh;await dongMn();dongTrang(1);window.__moThu?.();return setTimeout(()=>document.querySelector(`#tmB [data-b="${h}"]`)?.click(),140)}
  if(b.dataset.bg){if(b.dataset.bgb)bg={b:b.dataset.bgb};return moBang(b.dataset.bg)}if(b.dataset.bh){bg.b=b.dataset.bh;return veBang()}
  if(go==="lui")return luiDm();
  if(go==="nha"){await dongMn();dongTrang();setMode("sua");nhaSnap?.(1200);return scrollTo({top:0,behavior:motionOK?"smooth":"auto"})}
  if(dv){const[i,j]=dv.split(",");dongTrang(1);await dongMn();window.__moDv?.(+i,+j);return}
  await dongMn();dongTrang();
  if(hang){window.__moDv?.(null,null,hang);return}
  if(go==="doi"){setMode("sua");return glide($("s2"),-70)}
  if(go==="cu")return window.__moThu?.();if(go==="xac")return gsGo({info:{xac:1}});
  setMode("sua");const t=go==="lh"?$("lien-he"):go==="qt"?$("quy-trinh"):[...document.querySelectorAll("h2")].find(x=>/^Kiểm tra máy/.test(x.textContent.trim()))?.closest("section");if(t)glide(t,-70)});

/* ===== Dải chữ chạy: thêm "Giá tận kho", bấm mục nào thì qua đúng mục đó ===== */
(()=>{const BD=[...document.querySelectorAll(".band .track")];if(!BD.length)return;
 const them=(tr,moi)=>{const sp=[...tr.children].map(x=>x.textContent);let n=sp.findIndex((t,i)=>i&&t===sp[0]);if(n<1)n=sp.length;const bo=sp.slice(0,n),lan=Math.round(sp.length/n)||1;
  if(bo.some(t=>t===moi))return;bo.unshift(moi);tr.innerHTML=Array(lan).fill(bo.map(t=>`<span>${t}</span>`).join("")).join("")};
 BD.forEach(tr=>{if(tr.closest(".band.top,.band.b2"))them(tr,"Giá tận kho")});
 const tim=t=>{for(let i=0;i<DV.length;i++){const j=DV[i][1].findIndex(d=>d[0].toLowerCase()===t||d[0].toLowerCase().includes(t));if(j>=0)return DV[i][1][j]}};
 const di=t=>{const k=t.toLowerCase().trim();
  if(/giá tận kho|mua máy/.test(k))return moTrang("moi");
  if(/thu mua|máy cũ/.test(k))return setMode("mua",true);
  if(/thu xác/.test(k))return gsGo({info:{xac:1}});
  if(/kiểm tra|báo giá|trước mặt|bảo hành|cường lực/.test(k)){setMode("sua");const s=[...document.querySelectorAll("h2")].find(x=>/^Kiểm tra máy/.test(x.textContent.trim()))?.closest("section");return s&&glide(s,-70)}
  const br=[...document.querySelectorAll("#brands .brand")].find(b=>(b.querySelector(".bn")?.textContent||"").trim().toLowerCase()===k);
  if(br){setMode("sua");br.click();return glide($("s2"),-70)}
  const d=tim(k==="camera"?"camera sau":k==="face id"?"face id":k);if(!d)return;
  if(st.chon&&st.mi>=0)return moDv(d);CHO=d;setMode("sua");nhacCho();glide($("s2"),-70)};
 document.querySelectorAll(".band").forEach(b=>{b.classList.add("bam");b.addEventListener("click",e=>{const s=e.target.closest(".track>span");if(s)di(s.textContent)})})})();

/* ===== TRANG MUA MÁY (26/12/2026): trang riêng song song bên sửa. Bản khung: đời máy, màu, dung lượng lấy từ dữ liệu sẵn có;
   giá, tồn kho, cấu hình, bảo hành để trống chờ anh nhập. Sau này đổ vào window.MUA_MAY theo khoá "tên máy|loại|dung lượng|mã màu" = {p: giá nghìn đồng, sl: số máy còn} ===== */
const LOAI=[["moi","Máy mới","Giá tận kho"],["99","Máy 99%","Đẹp như mới"],["cu","Máy cũ thanh lý","Giá mềm, đã kiểm tra"],["pk","Phụ kiện","Tai nghe, sạc, bút"]];
/* phụ kiện: b là loại phụ kiện, ảnh minh hoạ pk/<loại>.svg khi chưa có ảnh thật */
const PKL=[["tai","Tai nghe"],["sac","Củ sạc, bộ sạc"],["but","Bút cảm ứng"],["pin","Pin dự phòng"],["loa","Loa"],["bao","Bao da, cường lực"]],PKN=Object.fromEntries(PKL),/* 2/1/2027 anh Hiếu: "Hãng khác" tách ra từng hãng. Khoá là "h-"+tên */
HKT={honor:"Honor",huawei:"Huawei",motorola:"Motorola",tecno:"Tecno",itel:"itel",infinix:"Infinix",nubia:"nubia",zte:"ZTE",meizu:"Meizu",htc:"HTC",nokia:"Nokia",google:"Google",oneplus:"OnePlus",sony:"Sony",asus:"Asus",tcl:"TCL",lg:"LG"},HKN=Object.keys(HKT),hN=b=>PKN[b]||BR[b]?.n||HKT[String(b).slice(2)]||(b==="tat"?"Tất cả":b);
const tm2={loai:"99",b:"tat",ser:null,m:null,k:null,pb:0,mau:0,gb:0,q:""};let trDay=0;
const tr=document.createElement("div");tr.id="trangMua";tr.hidden=true;tr.setAttribute("role","region");tr.setAttribute("aria-label","Mua máy");document.body.append(tr);
const gbx=v=>v>=1024?v/1024+"TB":v+"GB";
const dsMay=b=>Object.entries(BR[b]?.series||{}).map(([ser,l])=>[ser,l.filter(m=>m.n&&!m.other&&!/Duo/.test(m.n))]).filter(x=>x[1].length);
const hangMua=()=>Object.keys(BR).filter(b=>b!=="khac"&&dsMay(b).length);
const mauMay=(b,m)=>{try{const g=BR[b].kind==="ip"?grpOf(m.n):grpAnd(b,m);return g&&IMG[g]?IMG[g].map(c=>({ma:c[0],ten:c[1],hex:c[2],src:imgSrc(g,c[0])})):[]}catch(e){return[]}};
const timMay=n=>{for(const b of hangMua())for(const[ser,l]of dsMay(b)){const m=l.find(x=>x.n===n);if(m)return{b,ser,m}}return null};
const tenLoai=k=>LOAI.find(x=>x[0]===k)[1];
const khoMay=(n,gb,ma)=>{const K=window.MUA_MAY||{};return K[[n,tm2.loai,gb??"",ma??""].join("|")]||K[[n,tm2.loai,gb??"",""].join("|")]||K[[n,tm2.loai,"",""].join("|")]||null};
const giaO=k=>k&&k.p!=null?(k.p*1000).toLocaleString("vi-VN")+"đ":"Liên hệ";
const oMay=(b,m)=>{const a=mauMay(b,m)[0];return `<button type="button" class="tm2-may" data-may="${m.n}">${a?`<img src="${a.src}" alt="" loading="lazy" decoding="async">`:'<span class="tm2-khong">📱</span>'}<b>${m.n}</b><span class="tm2-tk">${tm2.loai==="99"?"Giá máy 99%":"Giá tận kho"}</span><span class="tm2-gia">${giaO(khoMay(m.n))}</span></button>`};
const veDs=()=>{const hs=hangMua();if(!hs.includes(tm2.b))tm2.b=hs[0];const ds=dsMay(tm2.b);if(!ds.some(x=>x[0]===tm2.ser))tm2.ser=ds[0]?.[0];
  let ket="";if(tm2.q){let t="";try{t=qTerm(tm2.q)}catch(e){t=tm2.q.toLowerCase()}const kq=[];for(const b of hs)for(const[,l]of dsMay(b))for(const m of l){let ok;try{ok=qMatch(m.n,t)}catch(e){ok=m.n.toLowerCase().includes(t)}if(ok&&kq.length<40)kq.push(oMay(b,m))}
    ket=`<h3>Kết quả tìm</h3><div class="tm2-luoi">${kq.join("")||'<p class="tm2-ghi">Chưa thấy máy này. Anh chị nhắn Zalo để hỏi nhé.</p>'}</div>`}
  return `<div class="tm2-buoc"><div class="tm2-nhan"><i>1</i>Hãng máy</div><div class="tm2-hang" role="group" aria-label="Chọn hãng">${hs.map(b=>`<button type="button" data-th="${b}" aria-pressed="${b===tm2.b}" aria-label="${BR[b].n}" style="--bc:${BR[b].glow||"#0a5cff"}"><span class="tm2-lg">${logoM(b)}</span><span>${BR[b].n}</span></button>`).join("")}</div></div>
   <div class="tm2-buoc"><div class="tm2-nhan"><i>2</i>Dòng máy</div><div class="tm2-dong" role="group" aria-label="Chọn dòng">${ds.map(([ser])=>`<button type="button" data-ts="${ser}" aria-pressed="${ser===tm2.ser}">${tm2.b==="iphone"?"iPhone "+ser:ser}</button>`).join("")}</div></div>
   ${ket||`<div class="tm2-buoc"><div class="tm2-nhan"><i>3</i>Chọn máy</div><div class="tm2-luoi">${(ds.find(x=>x[0]===tm2.ser)?.[1]||[]).map(m=>oMay(tm2.b,m)).join("")}</div></div>`}
   <p class="tm2-ghi">Giá và số máy còn trong kho đang được cập nhật. Bấm vào máy để xem màu, dung lượng và hỏi giá.</p>`};
const veMay=()=>{const{b,m}=tm2,M=mauMay(b,m),mau=M[tm2.mau]||M[0],G=BUY[m.n]?.[1]||[];if(tm2.gb>=G.length)tm2.gb=0;const gbv=G[tm2.gb],k=khoMay(m.n,gbv,mau?.ma),pin=window.PCAP?.[m.n]??(typeof PCAP==="object"?PCAP[m.n]:null);
  const ch=[["Màn hình"],["Chip"],["RAM"],["Bộ nhớ",G.length?G.map(gbx).join(", "):null],["Camera"],["Pin",pin?pin+" mAh":null],["Bảo hành",null],["Trả góp",null]];
  return `<button type="button" class="tm2-lui" data-tg="ds">‹ ${BR[b].n} ${tm2.b==="iphone"?"":"· "+tm2.ser}</button>
   <div class="tm2-sp"><figure class="tm2-anh">${mau?`<img src="${mau.src}" alt="${m.n} ${mau.ten}" decoding="async">`:'<span class="tm2-khong to">📱</span>'}</figure>
   <div class="tm2-tt"><h2>${m.n}</h2><p class="tm2-loai-n">${tenLoai(tm2.loai)}</p>
    <div class="tm2-gia-to"><small>Giá tận kho</small><b>${giaO(k)}</b><span>${k&&k.sl!=null?(k.sl>0?"Còn "+k.sl+" máy":"Tạm hết máy"):"Giá và kho đang cập nhật"}</span></div>
    <div class="tm2-nhom"><div class="tm2-nhan">Loại máy</div><div class="tm2-chip" role="group" aria-label="Chọn loại máy">${LOAI.map(([id,t])=>`<button type="button" data-tl="${id}" aria-pressed="${id===tm2.loai}">${t}</button>`).join("")}</div></div>
    ${G.length?`<div class="tm2-nhom"><div class="tm2-nhan">Dung lượng</div><div class="tm2-chip" role="group" aria-label="Chọn dung lượng">${G.map((v,i)=>`<button type="button" data-tgb="${i}" aria-pressed="${i===tm2.gb}">${gbx(v)}</button>`).join("")}</div></div>`:""}
    ${M.length?`<div class="tm2-nhom"><div class="tm2-nhan">Màu sắc: <b>${mau.ten}</b></div><div class="tm2-mau" role="group" aria-label="Chọn màu">${M.map((c,i)=>`<button type="button" data-tm="${i}" aria-pressed="${i===tm2.mau}" aria-label="${c.ten}" title="${c.ten}" style="--c:${c.hex}"></button>`).join("")}</div></div>`:""}
   </div></div>
   <h3>Thông số và chính sách</h3><table class="tm2-bang"><tbody>${ch.map(([t,v])=>`<tr><th scope="row">${t}</th><td>${v||'<i>Đang cập nhật</i>'}</td></tr>`).join("")}</tbody></table>
   <button type="button" class="tm2-doi" data-go="cu">Có máy cũ? Thu cũ đổi mới, trừ tiền ngay ›</button>`};

/* ===== Máy đang có: window.MUA_KHO (mua-may.js). Giá bán, nghìn đồng.
   Mỗi máy: l loại (moi/99/cu), b hãng, s dòng, n tên, m tên máy trong BR để lấy ảnh và màu, dh đặt hàng, mau màu còn hàng, g ghi chú, c [[dung lượng, phiên bản, giá]] ===== */
/* MUA_SUA (từ trang quản trị): gia "loại|tên|dung lượng|phiên bản" = giá bán (-1 là hết), an "loại|tên" = ẩn máy, may = máy 99% và thanh lý chủ tiệm đăng kèm ảnh, tình trạng */
let KHO_={};const KHO=()=>{const K=window.MUA_KHO,S=window.MUA_SUA||{};if(!Array.isArray(K))return null;if(KHO_.k===K&&KHO_.s===S)return KHO_.l;const G=S.gia||{},A=S.an||{},AN=S.anh&&typeof S.anh==="object"?S.anh:{};
  const okA=a=>/^u\/[\w.-]+\.(webp|png|jpe?g)$/.test(a),M=[...(Array.isArray(S.moi)?S.moi:[]),...(Array.isArray(S.pk)?S.pk.map(x=>({...x,l:"pk"})):[])].filter(x=>x&&x.n&&Array.isArray(x.c)).map(x=>({l:x.l==="pk"?"pk":"moi",b:x.l==="pk"?(PKN[x.b]?x.b:"tai"):BR[x.b]?x.b:"khac",s:x.s||"Khác",n:String(x.n),m:"",dh:0,mau:x.mau||"",g:[],c:x.c,t:x.t||{},anh:(x.anh||[]).filter(okA)}));
  const l=[...K,...M].filter(x=>!A[x.l+"|"+x.n]).map(x=>({...x,...(Array.isArray(AN[x.l+"|"+x.n])&&AN[x.l+"|"+x.n].filter(okA).length?{anh:AN[x.l+"|"+x.n].filter(okA)}:{}),c:x.c.map(c=>{const k=[x.l,x.n,c[0],c[1]].join("|");return A[k]?null:k in G?[c[0],c[1],G[k]]:c}).filter(c=>c&&c[2]!=null&&c[2]>=0)})).filter(x=>x.c.length);
  for(const u of Array.isArray(S.may)?S.may:[])if(u&&!u.ban&&!u.an&&u.n&&+u.p>0){const an=(u.anh||[]).filter(okA),ma=/^[\w-]+$/.test(u.ma||"")&&/^[\w-]+$/.test(u.a||"")?u.ma:"";
    l.push({l:u.l==="cu"?"cu":"99",b:BR[u.b]?u.b:"khac",s:u.s||"Khác",n:String(u.n),m:u.m||"",dh:0,mau:u.mau||"",g:[],c:[[u.t||"","",+u.p]],tt:u.tt||{},dang:+u.ts||1,anh:an.length?an:undefined,...(!an.length&&ma?{a:u.a,am:[[ma,u.mau||"","","man-"+ma]]}:{})})}
  for(const x of l)if(x.b==="khac"&&x.l!=="pk"){const h=HKN.find(k=>k===x.s.toLowerCase())||HKN.find(k=>k===x.n.toLowerCase().split(" ")[0]);if(h)x.b="h-"+h}
  KHO_={k:K,s:S,l:l.length?l:null};return KHO_.l};
/* ảnh hãng cho máy chưa có ảnh: ph/mua/<tên máy>.webp, nền trong. Máy tính bảng bỏ cỡ màn và Wifi, 4G, 5G khi dò tên. Thêm ảnh thì thêm tên tệp vào đây */
const HINHM=new Set("galaxy-a07s-4g galaxy-s26-fe galaxy-tab-a11 galaxy-tab-a11-plus galaxy-tab-s10-fe galaxy-tab-s10-fe-plus galaxy-tab-s10-lite galaxy-tab-s11 galaxy-tab-s11-ultra honor-600s-5g honor-pad-x8b honor-pad-x9a honor-play-10 honor-x6c honor-x7d honor-x8d honor-x9d htc-e5-plus itel-p55-plus meizu-lucky-08 meizu-mblu-22 meizu-mblu-22-pro motorola-signature nubia-air-5g nubia-neo-5-5g nubia-neo-5-gt-5g oppo-a6 oppo-a6c oppo-a6t oppo-a6t-pro oppo-a6x oppo-a7-pro-5g oppo-find-n6-5g oppo-reno-16-5g oppo-reno-16-pro-5g oppo-reno-16f-5g poco-c81-pro poco-c85 poco-c95-pro poco-m8-pro-5g poco-pad-c1 poco-pad-m1 poco-pad-x1 poco-x8-pro-max poco-x8s-5g realme-c100 realme-c100i realme-c100x realme-note-80 realme-note-p4-lite redmi-17-4g redmi-17-5g redmi-a7 redmi-a7-pro redmi-pad-2 redmi-pad-2-pro tcl-nxtpaper-11 tcl-nxtpaper-11-plus tcl-nxtpaper-14 tecno-spark-50 vivo-v80-lite-5g vivo-y03t vivo-y05 vivo-y05e vivo-y11d vivo-y21d vivo-y31d xiaomi-pad-2 xiaomi-pad-8 xiaomi-pad-8-pro zte-a56 zte-a57 zte-v80-design zte-v80-max".split(" "));
const hinhM=n=>{let k=String(n).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!HINHM.has(k)&&/(^|-)(tab|pad|nxtpaper)(-|$)/.test(k))k=k.replace(/-\d+(-\d)?-inch.*$/,"").replace(/-(wifi|4g|5g)(?=-|$)/g,"");return HINHM.has(k)?"ph/mua/"+k+".webp":""};
const SPEC={"iPhone 17 Pro Max":["6.9 inch, ProMotion 120Hz","Apple A19 Pro","3 camera 48MP"],"iPhone 17 Pro":["6.3 inch, ProMotion 120Hz","Apple A19 Pro","3 camera 48MP"],
 "iPhone 17":["6.3 inch, ProMotion 120Hz","Apple A19","2 camera 48MP"],"iPhone 16 Pro Max":["6.9 inch, ProMotion 120Hz","Apple A18 Pro","48MP chính, 48MP góc rộng, 12MP tele 5x"],
 "Galaxy S25 Ultra":["6.9 inch QHD+, 120Hz","Snapdragon 8 Elite for Galaxy","200MP chính"],"Galaxy S25+":["6.7 inch QHD+, 120Hz","Snapdragon 8 Elite for Galaxy","50MP chính"],
 "Galaxy S25":["6.2 inch FHD+, 120Hz","Snapdragon 8 Elite for Galaxy","50MP chính"],"Galaxy S25 FE":["6.7 inch FHD+, 120Hz","Exynos 2400","50MP chính"],
 "iPad mini 7 (A17 Pro)":["8.3 inch Liquid Retina","Apple A17 Pro",null],"iPad Gen 11 (A16)":["11 inch Liquid Retina","Apple A16",null],"iPad Pro 11 M5":["11 inch OLED Ultra Retina XDR","Apple M5",null]};
const mBR=x=>{const s=BR[x.b]?.series;if(!s||!x.m)return null;for(const l of Object.values(s)){const m=l.find(y=>y.n===x.m);if(m)return m}return null};
const mauK=x=>{if(x.anh?.length)return[{ma:"u",ten:x.mau||"",hex:"",src:"/"+x.anh[0]}];if(x.l==="pk")return[{ma:"pk",ten:"",hex:"",src:"pk/"+(PKN[x.b]?x.b:"tai")+".svg"}];if(x.a&&x.am?.length)return x.am.map(([ma,ten,hex,tr])=>({ma,ten,hex,src:`bung/anh/${x.a}/lung-${ma}.webp`,truoc:`bung/anh/${x.a}/${tr}.webp`}));const hm=hinhM(x.n);if(hm)return[{ma:"hm",ten:"",hex:"",src:hm}];const m=mBR(x),M=m?mauMay(x.b,m):[];if(!x.mau||M.length<2)return M;const ws=x.mau.split(/,\s*/),t=c=>c.ten.toLowerCase();
  const f=M.filter(c=>ws.some(w=>t(c).includes(w)||w.includes(t(c))||t(c).split(" ")[0]===w.split(" ")[0]));return f.length?f:M};
const tienK=p=>(p*1000).toLocaleString("vi-VN")+"đ";
/* 2/1/2027 anh Hiếu: máy tiệm và nhân viên đăng có ảnh thật lên đầu, máy mới đăng nằm trên cùng; rồi máy 99%, thanh lý; giá tận kho xuống dưới */
const hangUT=x=>x.l==="pk"?0:x.dang&&x.anh?.length?4:x.dang?3:x.l==="99"||x.l==="cu"?2:1,giaM=x=>Math.max(...x.c.map(c=>c[2])),xepK=(x,y)=>hangUT(y)-hangUT(x)||(hangUT(x)===4?y.dang-x.dang:0)||giaM(y)-giaM(x);
const hangK=()=>{const K=KHO(),co=new Set(K.filter(x=>x.l===tm2.loai&&x.c.length).map(x=>x.b));if(/^(99|cu)$/.test(tm2.loai)&&co.size>1)co.add("tat");return (tm2.loai==="pk"?[]:["tat"]).concat(tm2.loai==="pk"?PKL.map(z=>z[0]):[...Object.keys(BR).filter(b=>b!=="khac"),...HKN.map(h=>"h-"+h),"khac"]).filter(b=>co.has(b))};
const dsK=b=>{const K=KHO(),l=[];K.forEach((x,i)=>{if(x.l===tm2.loai&&(b==="tat"||x.b===b)&&x.c.length)l.push(i)});
  return l.length?[["Tất cả",l.sort((i,j)=>xepK(K[i],K[j]))]]:[]};
/* ảnh đại diện ô máy. Ảnh chụp thật: phóng gần vào máy, phủ kín đầu ô, hậu cảnh mờ tối dần như chụp chân dung. Ảnh hãng: mặt trước sau lưng máy, nền theo màu máy */
const anhO=(src,c="")=>`<img src="${src}"${c?` class="${c}"`:""} alt="" loading="lazy" decoding="async">`;
const daiDien=(x,a)=>{if(!a)return `<span class="mk-a mk-hinh"><span class="tm2-khong hg">${x.b==="khac"?`<b>${x.s}</b>`:logoH(x.b)}</span></span>`;if(x.l==="pk")return anhO(a.src);
  if(a.ma==="u"){const pin=/pin|sạc/i.test(x.n)?"":String(x.tt?.pin||"").replace("%","").trim();
    return `<span class="mk-a mk-thuc">${anhO(a.src,"mk-mo")}${anhO(a.src,"mk-net")}${/^\d{2,3}$/.test(pin)?`<i class="mk-pin">Pin ${pin}%</i>`:""}</span>`}
  return `<span class="mk-a mk-hinh${a.truoc?" mk-doi":""}"${/^#[\da-f]{3,8}$/i.test(a.hex||"")?` style="--mc:${a.hex}"`:""}>${a.truoc?anhO(a.truoc,"mk-truoc"):""}${anhO(a.src,"mk-sau")}</span>`};
const oMayK=i=>{const x=KHO()[i],a=mauK(x)[0],lo=Math.min(...x.c.map(c=>c[2])),logo=document.querySelector(`#brands .brand[data-k="${x.b}"] img`)?.getAttribute("src");
  return `<button type="button" class="tm2-may" data-mk="${i}">${daiDien(x,a)}<b>${x.n}</b>${x.c.length>1||x.c[0][0]?`<span class="tm2-ten-n">${[...new Set(x.c.map(c=>c[0]).filter(Boolean))].join(" · ")}</span>`:""}<span class="tm2-tk">${x.l==="99"?"Giá máy 99%":x.l==="cu"?"Giá thanh lý":"Giá tận kho"}</span><span class="tm2-gia">${x.c.length>1?"<small>từ</small>":""}${tienK(lo)}</span>${x.dh?'<span class="tm2-dh">Đặt hàng</span>':""}</button>`};
const veDsK=()=>{const K=KHO(),hs=hangK(),pkM=tm2.loai==="pk";if(!hs.length)return `<div class="tm2-trong"><b>${tenLoai(tm2.loai)}</b> đang cập nhật.<br>Anh chị nhắn Zalo để hỏi máy đang có nhé.</div>`;
  if(!hs.includes(tm2.b))tm2.b=hs[0];const ds=dsK(tm2.b);if(!ds.some(x=>x[0]===tm2.ser))tm2.ser=ds[0]?.[0];
  let ket="";if(tm2.q){const t=tm2.q.toLowerCase().replace(/\s+/g," "),kq=[];K.forEach((x,i)=>{if(x.l===tm2.loai&&x.c.length&&x.n.toLowerCase().replace(/\s+/g," ").includes(t)&&kq.length<40)kq.push(oMayK(i))});
    ket=`<h3>Kết quả tìm</h3><div class="tm2-luoi">${kq.join("")||'<p class="tm2-ghi">Chưa thấy máy này. Anh chị nhắn Zalo để hỏi nhé.</p>'}</div>`}
  return `<div class="tm2-buoc"><div class="tm2-nhan"><i>1</i>${pkM?"Loại phụ kiện":"Hãng máy"}</div><div class="tm2-hang" role="group" aria-label="Chọn hãng">${hs.map(b=>`<button type="button" data-th="${b}" aria-pressed="${b===tm2.b}" aria-label="${hN(b)}" style="--bc:${BR[b]?.glow||"#ff7a1a"}"><span class="tm2-lg${pkM?" pk":""}">${pkM?`<img src="pk/${b}.svg" alt="">`:logoM(b)}</span><span>${hN(b)}</span></button>`).join("")}</div></div>
   ${ds.length>1?`<div class="tm2-buoc"><div class="tm2-nhan"><i>2</i>Dòng máy</div><div class="tm2-dong" role="group" aria-label="Chọn dòng">${ds.map(([ser])=>`<button type="button" data-ts="${ser}" aria-pressed="${ser===tm2.ser}">${tm2.b==="iphone"?"iPhone "+ser:ser}</button>`).join("")}</div></div>`:""}
   ${ket||`<div class="tm2-buoc"><div class="tm2-nhan"><i>${ds.length>1?3:2}</i>${pkM?"Chọn phụ kiện":tm2.loai==="moi"?"Chọn máy":"Chọn "+tenLoai(tm2.loai).toLowerCase()}</div><div class="tm2-luoi">${(ds.find(x=>x[0]===tm2.ser)?.[1]||[]).map(oMayK).join("")}</div></div>`}
   <p class="tm2-ghi">${pkM?"Giá có thể đổi theo ngày. Bấm vào phụ kiện để xem từng loại, rồi nhắn Zalo để chốt giá.":"Giá tận kho có thể đổi theo ngày. Bấm vào máy để xem màu, dung lượng, thông số, rồi nhắn Zalo để chốt giá."}</p>`};
const veMayK=()=>{const x=KHO()[tm2.k],ts=[...new Set(x.c.map(c=>c[0]))];if(tm2.gb>=ts.length)tm2.gb=0;const cs=x.c.filter(c=>c[0]===ts[tm2.gb]),vs=[...new Set(cs.map(c=>c[1]))].sort((u,v)=>(v==="VN chính hãng")-(u==="VN chính hãng"));if((tm2.pb||0)>=vs.length)tm2.pb=0;
  const cc=cs.find(c=>c[1]===vs[tm2.pb||0])||cs[0],M=mauK(x),mau=M[tm2.mau]||M[0],sp=SPEC[x.m]||[],pin=x.m&&(window.PCAP?.[x.m]??(typeof PCAP==="object"?PCAP[x.m]:null)),
   ram=/\//.test(cc[0])?cc[0].split("/")[0]+"GB":null,net=/5G/.test(x.n)?"5G":/4G/.test(x.n)?"4G":null,logo=document.querySelector(`#brands .brand[data-k="${x.b}"] img`)?.getAttribute("src");
  const t=x.t||{},ch=[["Màn hình",t.man||sp[0]],["Chip",t.chip||sp[1]],["Camera sau",t.cam||sp[2]],["Camera trước",t.truoc],["RAM",ram],["Bộ nhớ",ts.filter(Boolean).map(t=>t.replace(/^\d+\//,"")).join(", ")||null],["Pin",t.pin||(pin?pin+" mAh":null)],["Sạc",t.sac],["Hệ điều hành",t.os],["Kháng nước, bụi",t.ip],["Trọng lượng",t.nang],["Mạng",net],["Phiên bản",[...new Set(x.c.map(c=>c[1]).filter(Boolean))].join(", ")||null],
   ["Màu còn hàng",x.mau?x.mau.replace(/^./,c=>c.toUpperCase()):null],["Điểm nổi bật",x.g.join(". ")||null],["Pin còn",x.tt?.pin?(/%/.test(x.tt.pin)?x.tt.pin:x.tt.pin+"%"):null],["Ngoại hình",x.tt?.ngoai],["Phụ kiện",x.tt?.pk],["Bảo hành",x.tt?.bh||(x.l==="99"?"1 tháng":null)],["Ghi chú",x.tt?.ghi],["Trả góp","Có hỗ trợ, nhắn Zalo để tính"]].filter(r=>r[1]||["Màn hình","Chip","Camera sau","Pin"].includes(r[0]));
  if(x.l==="pk")ch.splice(0,ch.length,...[["Hãng",t.hang],["Loại",hN(x.b)],["Mã sản phẩm",t.ma],["Dùng cho",t.tt],["Đặc điểm",t.ts],["Các loại",ts.filter(Boolean).length>1?ts.join(", "):null],["Màu",x.mau?x.mau.replace(/^./,c=>c.toUpperCase()):null],["Trả góp",cc[2]>=3000?"Có hỗ trợ, nhắn Zalo để tính":null]].filter(r=>r[1]));
  return `<button type="button" class="tm2-lui" data-tg="ds">‹ ${hN(x.b)}${x.b==="iphone"||x.l==="pk"||/^h-/.test(x.b)?"":" · "+x.s}</button>
   <div class="tm2-sp">${x.anh?.length?`<figure class="tm2-anh tm2-thuc">${x.anh.map((a,i)=>`<span class="tm2-o" style="--nen:url('/${a}')"><img src="/${a}" alt="${x.n}, ảnh ${i+1}" loading="lazy" decoding="async"></span>`).join("")}</figure>`:`<figure class="tm2-anh${mau?.truoc?" tm2-2mat":""}"${mau?.hex?` style="--mc:${mau.hex}"`:""}>${mau?(mau.truoc?`<img src="${mau.src}" alt="${x.n} ${mau.ten}, mặt sau" decoding="async"><img src="${mau.truoc}" alt="${x.n}, mặt trước" decoding="async"><figcaption><span>Mặt sau</span><span>Mặt trước</span></figcaption>`:`<img src="${mau.src}" alt="${x.n} ${mau.ten}" decoding="async">`):`<span class="tm2-khong hg to">${x.b==="khac"?`<b>${x.s}</b>`:logoH(x.b)}</span>`}</figure>`}
   <div class="tm2-mau-duoi">${M.length&&x.l!=="pk"&&M[0].ma!=="hm"?`<div class="tm2-nhom tm2-mau-hang"><div class="tm2-nhan">Màu sắc: <b>${mau.ten}</b></div><div class="tm2-mau" role="group" aria-label="Chọn màu">${M.map((c,i)=>`<button type="button" data-tm="${i}" aria-pressed="${i===tm2.mau}" aria-label="${c.ten}" title="${c.ten}" style="--c:${c.hex}"></button>`).join("")}</div></div>`:x.mau?`<p class="tm2-con">Màu còn hàng: ${x.mau}</p>`:""}</div>
   <div class="tm2-tt"><h2>${x.n}</h2><p class="tm2-loai-n">${tenLoai(tm2.loai)}${x.l==="pk"?" · "+hN(x.b):""}${x.dh?" · Đặt hàng":""}</p>
    <div class="tm2-gia-to"><small>Giá tận kho</small><b>${tienK(cc[2])}</b><span>${ts.length>1||cc[0]?(cc[0]||"")+(cc[1]?" · "+cc[1]:""):""}</span></div>
    ${(()=>{const tin=["Chào tiệm, mình hỏi",tenLoai(tm2.loai).toLowerCase()+":",x.n,cc[0],cc[1],x.l!=="pk"&&mau?.ten?"màu "+mau.ten:"","giá "+tienK(cc[2])].filter(Boolean).join(" ");
      return `<div class="tm2-lh"><a class="tm2-lh-goi" href="tel:0372659937"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Gọi tiệm</a><a class="tm2-lh-zl" href="https://zalo.me/0372659937" target="_blank" rel="noopener" data-zl-tin="${tin.replace(/"/g,"&quot;")}"><img src="logo/zalo.webp" alt="" aria-hidden="true">Nhắn Zalo</a></div><p class="tm2-lh-g">Bấm Nhắn Zalo, tên máy và giá được chép sẵn, chỉ cần dán vào tin nhắn.</p>`})()}
    ${x.l==="pk"?"":`<div class="tm2-nhom"><div class="tm2-nhan">Loại máy</div><div class="tm2-chip" role="group" aria-label="Chọn loại máy">${LOAI.filter(z=>z[0]!=="pk").map(([id,t])=>`<button type="button" data-tl="${id}" aria-pressed="${id===tm2.loai}">${t}</button>`).join("")}</div></div>`}
    ${ts.length>1||ts[0]?`<div class="tm2-nhom"><div class="tm2-nhan">${x.l==="pk"?"Chọn loại":"Dung lượng"}</div><div class="tm2-chip" role="group" aria-label="${x.l==="pk"?"Chọn loại":"Chọn dung lượng"}">${ts.map((t,i)=>`<button type="button" data-tgb="${i}" aria-pressed="${i===tm2.gb}">${t}</button>`).join("")}</div></div>`:""}
    ${vs.length>1?`<div class="tm2-nhom"><div class="tm2-nhan">Phiên bản</div><div class="tm2-chip" role="group" aria-label="Chọn phiên bản">${vs.map((v,i)=>`<button type="button" data-tpb="${i}" aria-pressed="${i===(tm2.pb||0)}">${v}</button>`).join("")}</div></div>`:""}
   </div></div>
   <h3>Thông số và chính sách</h3><table class="tm2-bang"><tbody>${ch.map(([t,v])=>`<tr><th scope="row">${t}</th><td>${v||'<i>Đang cập nhật</i>'}</td></tr>`).join("")}</tbody></table>
   ${x.l==="pk"?"":`<button type="button" class="tm2-doi" data-go="cu">Có máy cũ? Thu cũ đổi mới, trừ tiền ngay ›</button>`}`};
/* đang xem một máy mà đổi loại (máy mới, 99%, thanh lý): mở đúng máy đó ở loại mới; không có thì báo và cho bấm quay lại */
const goc=n=>String(n||"").split(",")[0].toLowerCase().replace(/\s+/g," ").trim();
const doiLoaiK=l=>{const K=KHO(),x=K&&tm2.k!=null?K[tm2.k]:null;tm2.loai=l;if(!x)tm2.b=l==="moi"?"iphone":"tat";if(!x){tm2.k=null;tm2.tv=null;return}if(l==="pk"||x.l==="pk"){tm2.k=null;tm2.tv=null;return}
  if(x.l===l)return;
  const j=K.findIndex(y=>y.l===l&&y.c.length&&y.b===x.b&&(goc(y.n)===goc(x.n)||(x.m&&y.m===x.m)));
  if(j>=0){tm2.tv=null;tm2.k=j;tm2.gb=0;tm2.pb=0;tm2.mau=0;return}
  tm2.tv={k:tm2.k,l:x.l,n:goc(x.n)===x.n.toLowerCase()?x.n:x.n.split(",")[0]};tm2.k=null;tm2.b=x.b;tm2.q=""};
const baoTv=()=>tm2.tv&&tm2.k==null?`<div class="tm2-tv"><p>Hiện chưa có <b>${tm2.tv.n}</b> ở mục ${tenLoai(tm2.loai)}. ${KHO().some(y=>y.l===tm2.loai&&y.c.length)?`Các ${tenLoai(tm2.loai).toLowerCase()} khác ở bên dưới.`:""}</p><button type="button" data-tv="1">‹ Quay lại ${tm2.tv.n} ${tenLoai(tm2.tv.l).toLowerCase()}</button></div>`:"";
/* máy tính: khung riêng ở pc-web.js dùng chung dữ liệu này */
window.__pcW={KHO,xep:xepK,mauK,mauMay,SPEC,anhMau,DL:()=>DL,ten:hN,logo:logoM,thuTu:l=>l==="pk"?PKL.map(z=>z[0]):[...Object.keys(BR).filter(b=>b!=="khac"),...HKN.map(h=>"h-"+h),"khac"]};
const noiTrang=()=>KHO()?(tm2.k!=null?veMayK():baoTv()+veDsK()):(tm2.m?veMay():veDs());
const veTrang=()=>{tr.innerHTML=`<header class="tm2-dau"><button type="button" class="tm2-ve" data-tg="dong" aria-label="Về trang chủ">‹</button><h1>Mua máy</h1><span class="tm2-logo"><img src="logo-mark.webp" alt=""> Trung Hieu Store</span></header>
  <div class="tm2-than"><div class="tm2-noibat"><b>${TD_[tm2.loai]}</b><span>${KHO()?"Máy mới, máy 99% và phụ kiện đang có ở tiệm. Giá tận kho cập nhật "+(window.MUA_KHO_NGAY||"")+".":"Máy mới, máy 99% và máy cũ thanh lý. Nhắn Zalo để có giá mới nhất."}</span></div><div class="tm2-loai" role="tablist" aria-label="Loại máy">${["99","cu","moi","pk"].map(k=>LOAI.find(x=>x[0]===k)).map(([id,t,mt])=>{const l=id==="99"||id==="cu"?(KHO()||[]).filter(x=>x.l===id&&x.c.length):[];if(!l.length)return `<button type="button" role="tab" data-tl="${id}" aria-selected="${id===tm2.loai}"><b>${t}</b><span>${mt}</span></button>`;
   const re=Math.min(...l.flatMap(x=>x.c.map(c=>c[2]))),h=id==="99"?l.find(x=>x.am?.length):null,a=h?mauK(h)[0]:{src:"bung/anh/iphone-11-pro-max/lung-gold.webp"};
   return `<button type="button" role="tab" class="tl-noi tl-${id==="99"?"c99":"cu"}" data-tl="${id}" aria-selected="${id===tm2.loai}"><b>${id==="cu"?"Máy thanh lý":t}</b><span>${id==="cu"?"Đã kiểm tra":mt}</span><em>${l.length} máy, từ<strong>${tienK(re)}</strong></em><img src="${a.src}" alt="" decoding="async"></button>`}).join("")}</div>
  ${(tm2.m||tm2.k!=null)?"":`<input class="tm2-tim" type="search" placeholder="${tm2.loai==="pk"?"Tìm phụ kiện, ví dụ AirPods":"Tìm máy muốn mua, ví dụ 15 Pro Max"}" aria-label="${tm2.loai==="pk"?"Tìm phụ kiện":"Tìm máy muốn mua"}" autocomplete="off" value="${tm2.q.replace(/"/g,"&quot;")}">`}
  <div class="tm2-noi">${noiTrang()}</div></div>`};
let lanD=0;const veNoi=()=>{lanD++;const n=tr.querySelector(".tm2-noi");if(n)n.innerHTML=noiTrang()};
/* 2/1/2027 anh Hiếu: bấm đổi ô bị khựng. Không dựng lại cả trang nữa: chỉ đổi danh sách, hàng ô hãng giữ nguyên nếu vẫn hãng đó.
   Danh sách cũ mờ đi, chờ ảnh mới giải mã xong (tối đa 0,26 giây) rồi mới hiện, nên ảnh không nháy */
const TD_={"99":"Máy 99% đẹp như mới",cu:"Máy cũ thanh lý giá mềm",pk:"Phụ kiện chính hãng",moi:"Máy mới giá tận kho"};
const doiNoi=async()=>{const n=tr.querySelector(".tm2-noi");if(!n)return;if(!motionOK||!n.animate)return veNoi();
  const lan=++lanD,t=document.createElement("div");t.innerHTML=noiTrang();
  /* đang đổi ô: nền loang và vệt sáng nghỉ nhường máy */
  document.body.classList.add("dang-luot");clearTimeout(doiNoi.t);doiNoi.t=setTimeout(()=>document.body.classList.remove("dang-luot"),620);
  const ks=h=>h?[...h.children].map(x=>x.dataset.th||"").filter(Boolean).join():"",hc=n.querySelector(".tm2-hang"),hm=t.querySelector(".tm2-hang"),giu=hc&&ks(hc)===ks(hm)?hc.closest(".tm2-buoc"):null;
  if(giu)hc.querySelectorAll("[data-th]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.th===tm2.b));
  const cho=ms=>new Promise(k=>setTimeout(k,ms));
  [...n.children].forEach(x=>x!==giu&&x.animate([{opacity:0}],{duration:130,easing:"ease-out",fill:"forwards"}));
  const anh=[...new Set([...t.querySelectorAll(".tm2-may")].slice(0,4).flatMap(x=>[...x.querySelectorAll("img")].map(i=>i.getAttribute("src"))))].map(u=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})});
  await Promise.all([cho(130),Promise.race([Promise.all(anh),cho(260)])]);
  if(lan!==lanD||!n.isConnected)return;
  const moi=[...t.children];
  if(giu){const k=moi.indexOf(hm.closest(".tm2-buoc")),truoc=moi.slice(0,k),sau=moi.slice(k+1);[...n.children].forEach(x=>x!==giu&&x.remove());giu.before(...truoc);giu.after(...sau);moi.splice(k,1)}else n.replaceChildren(...moi);
  moi.forEach(x=>x.animate([{opacity:0,transform:"translate3d(0,10px,0)"},{opacity:1,transform:"none"}],{duration:340,easing:"cubic-bezier(.22,1,.36,1)"}))};
const doiLoaiMuot=()=>{tr.querySelectorAll(".tm2-loai>[data-tl]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tl===tm2.loai));
  const h=tr.querySelector(".tm2-noibat b"),i=tr.querySelector(".tm2-tim");
  if(h){h.textContent=TD_[tm2.loai];motionOK&&h.animate?.([{opacity:0},{opacity:1}],{duration:320,easing:"ease-out"})}
  if(i){const pk=tm2.loai==="pk";i.placeholder=pk?"Tìm phụ kiện, ví dụ AirPods":"Tìm máy muốn mua, ví dụ 15 Pro Max";i.setAttribute("aria-label",pk?"Tìm phụ kiện":"Tìm máy muốn mua")}
  return doiNoi()};
const moTrang=(loai,b)=>{if(loai&&loai!==tm2.loai&&tm2.k==null&&!b)tm2.b=loai==="moi"?"iphone":"tat";if(loai)tm2.loai=loai;if(b){tm2.b=b;tm2.ser=null;tm2.m=null;tm2.q=""}if(b)tm2.k=null;if(!loai&&!b&&tr.hidden){tm2.m=null;tm2.k=null}
  const moi=tr.hidden;tr.hidden=false;veTrang();if(moi){tr.scrollTop=0;el.classList.add("co-o","co-trang")}
  if(location.hash!=="#mua-may"){history.pushState({trang:"mua"},"","#mua-may");trDay=1}window.__datTab?.()};
const dongTrang=lui=>{if(tr.hidden)return;tr.hidden=true;el.classList.remove("co-trang","tm2-an");if(!om.open&&!mn.open)el.classList.remove("co-o");
  if(!lui&&location.hash==="#mua-may"){if(trDay){trDay=0;history.back()}else history.replaceState(null,"",location.pathname+location.search)}window.__datTab?.()};window.__dongTrang=dongTrang;
/* mở một máy trong trang Mua máy, có ghi lịch sử */
const moMayK=i=>{const x=KHO()?.[i];if(!x)return;Object.assign(tm2,{loai:x.l,k:i,b:x.b,ser:x.s,mau:0,gb:0,pb:0,tv:null});moTrang(x.l);
  if(history.state?.may!==i)history.pushState({trang:"mua",may:i},"","#mua-may");tr.scrollTo({top:0})};
addEventListener("popstate",()=>{if(location.hash==="#mua-may"){const m=history.state?.may;if(m!=null&&KHO()?.[m]){if(tm2.k!==m){Object.assign(tm2,{loai:KHO()[m].l,k:m,b:KHO()[m].b,mau:0,gb:0,pb:0,tv:null});if(!tr.hidden){veTrang();tr.scrollTo({top:0})}}}else if(tm2.k!=null){tm2.k=null;if(!tr.hidden){veTrang();tr.scrollTo({top:0})}}moTrang()}else{trDay=0;dongTrang(1)}});
/* nút quay lại nổi: hiện khi thanh trên cùng đã ẩn lúc lướt */
{const b=document.createElement("button");b.type="button";b.className="tm2-luinoi";b.setAttribute("aria-label","Quay lại");b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
 document.body.appendChild(b);b.addEventListener("click",e=>{e.stopPropagation();if(tm2.k!=null||tm2.m){if(history.state?.may!=null)return history.back();tm2.k=null;tm2.m=null;veTrang();tr.scrollTo({top:0})}else dongTrang()})}
/* trang Mua máy: lướt xuống ẩn thanh logo trên đầu, lướt lên hiện lại */
{let y0=0,don=0,tk=0;tr.addEventListener("scroll",()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;const y=tr.scrollTop,d=y-y0;y0=y;
  if(y<80){don=0;el.classList.remove("tm2-an");return}if(d&&Math.sign(d)!==Math.sign(don))don=0;don+=d;
  if(don>18)el.classList.add("tm2-an");else if(don<-14)el.classList.remove("tm2-an")})},{passive:true})}
if(location.hash==="#mua-may")setTimeout(()=>moTrang(),0);
tr.addEventListener("input",e=>{if(!e.target.matches(".tm2-tim"))return;tm2.q=e.target.value.trim();veNoi()});
tr.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.tg==="dong")return dongTrang();
  if(d.tg==="ds"){if(history.state?.may!=null)return history.back();tm2.m=null;tm2.k=null;veTrang();return tr.scrollTo({top:0,behavior:motionOK?"smooth":"auto"})}
  if(d.tl){const xem=tm2.k!=null;if(KHO()&&!xem&&!tm2.m&&!tm2.tv&&b.closest(".tm2-loai")){if(d.tl!==tm2.loai){doiLoaiK(d.tl);doiLoaiMuot()}return}if(KHO())doiLoaiK(d.tl);else{tm2.loai=d.tl;tm2.k=null}const y=tr.scrollTop;veTrang();tr.scrollTop=xem&&tm2.k!=null?y:Math.min(y,tr.querySelector(".tm2-tv")?.offsetTop-80||y);return}
  if(d.tv&&tm2.tv){tm2.loai=tm2.tv.l;tm2.k=tm2.tv.k;tm2.tv=null;veTrang();return}
  if(d.th){tm2.tv=null;tm2.b=d.th;tm2.ser=null;tm2.q="";const i=tr.querySelector(".tm2-tim");if(i)i.value="";return KHO()?doiNoi():veNoi()}
  if(d.ts){tm2.ser=d.ts;return veNoi()}
  if(d.may){const f=timMay(d.may);if(!f)return;Object.assign(tm2,{b:f.b,ser:f.ser,m:f.m,mau:0,gb:0});veTrang();return tr.scrollTo({top:0})}
  if(d.tgb){tm2.gb=+d.tgb;tm2.pb=0;return veNoi()}
  if(d.tpb){tm2.pb=+d.tpb;return veNoi()}
  if(d.mk){const x=KHO()?.[+d.mk];if(!x)return;moMayK(+d.mk);return}
  if(d.tm){tm2.mau=+d.tm;return veNoi()}
  if(d.go==="cu"){dongTrang();return setTimeout(()=>setMode("mua",true),60)}});

/* dòng chữ dưới ô tìm: chạy liền mạch bằng transform (GPU), không cuộn từng nấc nữa nên iPhone không khựng.
   Thay hộp cũ bằng bản sao để vòng cuộn cũ ngừng hẳn; chạm vào thì dừng, buông 2,5 giây chạy tiếp */
{const cu=$("gsChips");if(cu&&motionOK&&cu.querySelector(".gs-rail button")){const box=cu.cloneNode(true);cu.replaceWith(box);const r=box.querySelector(".gs-rail");r.classList.remove("bnc");
  [...r.children].forEach(b=>{const c=b.cloneNode(true);c.setAttribute("aria-hidden","true");c.tabIndex=-1;r.append(c)});box.classList.add("chay");
  const dat=()=>{const w=r.scrollWidth/2;if(w)r.style.setProperty("--t",Math.max(18,w/38).toFixed(1)+"s")};dat();document.fonts?.ready.then(dat);
  let ht=0;const dung=()=>{clearTimeout(ht);box.classList.add("dung")},chay=()=>{clearTimeout(ht);ht=setTimeout(()=>box.classList.remove("dung"),2500)};
  box.addEventListener("touchstart",dung,{passive:true});box.addEventListener("touchend",chay,{passive:true});box.addEventListener("touchcancel",chay,{passive:true});
  box.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")dung()});box.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")chay()});
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("gq").value=b.dataset.q+" ";$("gq").focus();gsRender()})}}

/* thanh dưới: Trang chủ, Dịch vụ, Thu mua, Giá tận kho, Phụ kiện, nút Liên hệ bung ra */
{const nav=document.querySelector("nav.thanh"),phu=document.querySelector(".lh-mo"),lhW=document.querySelector("nav.thanh .lh");if(nav&&phu&&lhW){const nut=lhW.querySelector(".lh-nut");
  const lh=v=>{lhW.classList.toggle("mo-lh",v);nav.classList.toggle("co-lh",v);phu.classList.toggle("on",v);nut.setAttribute("aria-expanded",v);nut.setAttribute("aria-label",v?"Đóng liên hệ":"Liên hệ: gọi, Zalo, Facebook, TikTok, chỉ đường")};
  nut.addEventListener("click",()=>lh(!lhW.classList.contains("mo-lh")));phu.addEventListener("click",()=>lh(false));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&lhW.classList.contains("mo-lh"))lh(false)});
  lhW.querySelectorAll(".lh-o").forEach(a=>a.addEventListener("click",()=>setTimeout(()=>lh(false),300)));
  nav.addEventListener("click",e=>{const t=e.target.closest("[data-tb]");if(!t)return;lh(false);const k=t.dataset.tb,dangTrang=!tr.hidden;if(k!=="dv")window.__dongDv?.(1);if(k!=="ban")window.__dongThu?.(1);
    if(k==="nha"){const v=!tr.hidden;if(mn.open)dongMn();dongTrang();setMode("sua");nhaSnap?.(1200);
      /* Trang chủ: về ô Tìm nhanh giá sửa & thu mua, ngay trên Tôi cần sửa / Tôi muốn bán */
      return setTimeout(()=>{const g=$("gs");scrollTo({top:g?Math.max(0,g.getBoundingClientRect().top+scrollY-62):0,behavior:motionOK?"smooth":"auto"})},v?120:0)}
    if(k==="mua"||k==="pk"){if(mn.open)dongMn();let l=k==="pk"?"pk":t._bam?.()||t.dataset.loai||(tm2.loai==="pk"?"moi":tm2.loai);if(k==="mua"&&l!=="moi"){const K=KHO(),co=x=>!K||K.some(y=>y.l===x&&y.c.length);if(!co(l))l=co(l==="99"?"cu":"99")?(l==="99"?"cu":"99"):"moi"}if(l!==tm2.loai||k==="mua"){tm2.k=null;tm2.tv=null}if(k==="mua")tm2.q="";moTrang(l);
      /* 30/12 anh Hiếu: bấm lúc hiện Máy 99% (Máy cũ, Thanh lý) thì tới thẳng chỗ các máy đó, không dừng ở đầu trang; máy mới thì về đầu trang */
      if(k==="mua"){const n=l==="moi"?null:tr.querySelector(".tm2-noi"),d=tr.querySelector(".tm2-dau");tr.scrollTo({top:n?Math.max(0,n.getBoundingClientRect().top-tr.getBoundingClientRect().top+tr.scrollTop-(d?.offsetHeight||0)-10):0,behavior:"instant"})}return}
    if(k==="ban"){if(mn.open)dongMn();dongTrang(1);window.__dongDv?.(1);window.__moThu?.();return datTab()}
    if(k==="dv"){if(mn.open)mn.close();window.__moDv?.();return datTab()}tabTam=null;moMn(k,t);datTab()});
  /* ô đang mở: Trang chủ, Giá tận kho (đang ở trang mua), Bán máy (đang ở phần bán), Dịch vụ (đang mở danh mục sửa hoặc đã chọn máy để sửa) */
  let tabTam=null;
  let tabCu=null;const datTab=()=>{const k=tabTam&&mn.open?tabTam:window.__dvMo?.()?"dv":!tr.hidden?(tm2.loai==="pk"?"pk":"mua"):window.__thuMo?.()?"ban":"nha";
    if(k===tabCu)return;tabCu=k;nav.querySelectorAll("[data-tb]").forEach(b=>{const on=b.dataset.tb===k;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")})};
  document.addEventListener("click",()=>setTimeout(datTab,60),true);mn.addEventListener("close",()=>{tabTam=null;datTab()});addEventListener("popstate",()=>setTimeout(datTab,30));window.__datTab=datTab;datTab();
  /* 30/12: ô Giá tận kho đổi chữ lần lượt: Giá tận kho, Máy 99%, Máy cũ, Thanh lý (trượt lên nhẹ, chỉ transform/opacity); bấm lúc đang hiện chữ nào thì mở đúng mục đó */
  {const b=nav.querySelector(".tb-mua"),fl=b&&b.querySelector(".fl");if(fl){const CH=[["Giá tận kho","moi"],["Máy 99%","99"],["Máy cũ","cu"],["Thanh lý","cu"]];
    fl.classList.add("tk-xoay");fl.innerHTML=CH.map(([c],i)=>`<span class="tk-o${i?"":" on"}" aria-hidden="true">${c}</span>`).join("");
    b.setAttribute("aria-label","Mua máy: máy mới giá tận kho, máy 99%, máy cũ thanh lý");b.dataset.loai="moi";b.dataset.tk=0;
    const O=[...fl.children];let i=0,hien=true,luc=performance.now(),giu=null;
    /* nhớ chữ khách nhìn thấy lúc đặt tay: chữ vừa đổi chưa tới 0,35 giây thì tính theo chữ trước đó */
    b.addEventListener("pointerdown",()=>{const t=performance.now();giu={l:CH[t-luc<350?(i+CH.length-1)%CH.length:i][1],t}});
    b._bam=()=>{const g=giu;giu=null;return g&&performance.now()-g.t<1500?g.l:null};
    if("IntersectionObserver" in window)new IntersectionObserver(es=>{hien=es[0].isIntersecting},{threshold:0}).observe(b);
    /* mỗi 3 giây đổi chữ và màu; đang lướt thì chờ lướt xong. Đang mở trang mua máy thì chữ đứng yên ở loại đang xem, chỉ đổi màu, để khách biết đang ở mục nào */
    const sang=n=>{if(n===i)return;const cu=O[i],moi=O[n];i=n;cu.classList.remove("on");cu.classList.add("ra");moi.classList.remove("ra");moi.classList.add("on");b.dataset.loai=CH[n][1];setTimeout(()=>cu.classList.remove("ra"),480)};
    let mau=0;setInterval(()=>{if(document.hidden||!hien||document.body.classList.contains("dang-luot"))return;const t=performance.now(),o=b.classList.contains("on");
      if(o&&CH[i][1]!==tm2.loai){const n=CH.findIndex(c=>c[1]===tm2.loai);if(n>=0)sang(n)}
      if(t-luc<2950)return;luc=t;mau=(mau+1)%O.length;b.dataset.tk=mau;if(!o)sang((i+1)%O.length)},100)}}
  let tkT=0;addEventListener("scroll",()=>{if(tkT)return;tkT=requestAnimationFrame(()=>{tkT=0;datTab()})},{passive:true});
  }}
luot();
/* ===== Trang chủ: phần Mua máy giá tận kho chen ngay sau phần sửa (sau 2 dải chữ chạy), rồi tới phần Bán máy cũ ===== */
(()=>{const mc=document.querySelector(".band.b2");if(!mc||!KHO())return;const K=KHO(),thu=["iphone","samsung","oppo","xiaomi","vivo","realme","ipad","tablet"];
 /* 28/12: anh Hiếu muốn nhiều máy cho khách lướt hơn: 3 nhóm Máy mới / Máy 99% / Phụ kiện, chọn bằng chip kính lỏng, mỗi nhóm nhiều thẻ, ảnh thật, giá từ bảng giá chung */
 const gia=x=>Math.max(...x.c.map(c=>c[2])),coAnh=x=>x.c?.length&&mauK(x)[0],that=x=>x.dang&&x.anh?.length&&x.c?.length;
 const NH={moi:()=>{const o=[];for(const b of thu)o.push(...K.map((x,i)=>[x,i]).filter(([x])=>x.l==="moi"&&x.b===b&&coAnh(x)).sort((a,c)=>gia(c[0])-gia(a[0])).slice(0,b==="iphone"?4:b==="samsung"?2:1).map(z=>z[1]));return o},
  that:()=>K.map((x,i)=>[x,i]).filter(([x])=>that(x)).sort((a,c)=>xepK(a[0],c[0])).slice(0,16).map(z=>z[1]),
  "99":()=>K.map((x,i)=>[x,i]).filter(([x])=>x.l==="99"&&!that(x)&&x.c?.length&&coAnh(x)).sort((a,c)=>gia(c[0])-gia(a[0])).slice(0,10).map(z=>z[1]),
  /* 31/12 anh Hiếu: bảng máy thanh lý ngay dưới máy 99% (máy đăng loại Thanh lý ở quản trị Bán máy); máy có ảnh lên trước, rồi giá cao trước */
  cu:()=>K.map((x,i)=>[x,i]).filter(([x])=>x.l==="cu"&&!that(x)&&x.c?.length).sort((a,c)=>(coAnh(c[0])?1:0)-(coAnh(a[0])?1:0)||gia(c[0])-gia(a[0])).slice(0,8).map(z=>z[1]),
  pk:()=>{/* mỗi loại phụ kiện một ít cho đa dạng */const L=K.map((x,i)=>[x,i]).filter(([x])=>x.l==="pk"&&x.c?.length&&coAnh(x)).sort((a,c)=>gia(c[0])-gia(a[0])),dem={},o=[];
   const G={};for(const [x,i] of L)(G[x.b||"khac"]||=[]).push(i);
   /* mỗi loại lấy món đắt nhất và món rẻ nhất (sạc lấy 3), sạc và tai nghe lên trước */
   const TT=["sac","tai","pin","bao","cap","but","loa"];Object.keys(G).sort((a,c)=>((TT.indexOf(a)+99)%99)-((TT.indexOf(c)+99)%99)).forEach(k=>{const g=G[k],n=k==="sac"?3:2,c=[g[0],g[g.length-1],g[1]].filter((v,j,A)=>v!=null&&A.indexOf(v)===j).slice(0,n);o.push(...c)});return o.slice(0,14)}};
 const TD={moi:["Máy mới","giá tận kho","Bấm máy để xem màu, dung lượng, thông số."],"99":["Máy 99%","đẹp như mới","Máy đẹp, pin tốt, bảo hành 1 tháng."],cu:["Máy thanh lý","giá mềm","Đã kiểm tra, giá mềm."],pk:["Phụ kiện","chính hãng","Tai nghe, sạc, cáp, pin dự phòng, cường lực."]};
 const TC={that:"Máy tại tiệm",moi:"Máy mới","99":"Máy 99%",cu:"Thanh lý",pk:"Phụ kiện"},co=["that","99","cu","moi","pk"].filter(k=>NH[k]().length);if(!co.length)return;
 /* 28/12 (sau): anh Hiếu muốn khách lướt, không phải chọn: một dải liền máy mới, rồi máy 99%, rồi phụ kiện, mỗi thẻ có nhãn nhỏ */
 const the=(i,k)=>oMayK(i).replace('class="tm2-may"',`class="tm2-may nm-${(k==="that"?K[i].l:k)==="99"?"c99":k==="that"?"cu":k}"`).replace(/^(<button[^>]*>)/,`$1<i class="nm-tag">${TC[k==="that"?K[i].l:k]}</i>`);
 const sec=document.createElement("section");sec.className="nha-mua";sec.id="nhaMua";
 /* 28/12 anh Hiếu: tiêu đề nhóm nhìn quê, không chia rõ. Mỗi nhóm một thanh tiêu đề riêng: biểu tượng, tên, dòng phụ, số mẫu, nút Xem tất cả ngay trên thanh */
 const PHU={that:"Ảnh thật, máy mới đăng nằm trên đầu",moi:"Nguyên seal, bảo hành hãng",99:"Đã kiểm tra kỹ, bảo hành 1 tháng",cu:"Đã kiểm tra, giá mềm hơn máy 99%",pk:"Sạc, tai nghe, cường lực, pin dự phòng"};
 const ICN={that:'<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20V19H4z"/><circle cx="12" cy="13.3" r="3.3"/>',moi:'<rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M10.5 5h3"/>',99:'<rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M9.6 12.2l1.7 1.7 3.2-3.4"/>',cu:'<path d="M3.5 12.4V4.5a1 1 0 0 1 1-1h7.9l8.1 8.1a1.4 1.4 0 0 1 0 2l-6.9 6.9a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>',pk:'<path d="M9 3v5M15 3v5M6.8 8h10.4v3.2a5.2 5.2 0 0 1-10.4 0z"/><path d="M12 16.4V21"/>'};
 const soMau=k=>K.filter(x=>(k==="that"?that(x):x.l===k)&&x.c?.length).length;
 const thanh=k=>`<div class="nm-nhom nm-n${k==="99"?"c99":k}" role="heading" aria-level="3"><span class="nm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICN[k]}</svg></span><span class="nm-tt"><b>${k==="cu"?"Máy thanh lý":TC[k]}<em class="nm-so">${soMau(k)} mẫu</em></b><small>${PHU[k]}</small></span>${k==="that"?"":`<button type="button" class="nm-xem" data-nm="${k}">Xem tất cả<i aria-hidden="true">›</i></button>`}</div>`;
 sec.innerHTML=`<div class="nm-dau"><div><span class="nm-e">Mua máy</span><h2>Máy bán <span>tại tiệm</span></h2><p>Cập nhật ${window.MUA_KHO_NGAY||""} · Bấm máy để xem màu, dung lượng</p></div></div>
  <div class="nm-luoi">${co.map(k=>thanh(k)+NH[k]().map(i=>the(i,k)).join("")).join("")}</div>
  <button type="button" class="nm-ban" data-nm="ban"><b>Bán máy cũ, thu xác máy hư</b><span>Máy còn dùng hay đã hư vỡ đều thu. Xem giá thu ›</span></button>`;
 mc.after(sec);
 sec.addEventListener("click",e=>{const m=e.target.closest("[data-mk]");if(m)return moMayK(+m.dataset.mk);const b=e.target.closest("[data-nm]");if(!b)return;const k=b.dataset.nm;
  if(k==="ban")return setMode("mua",true);moTrang(k)})})();

/* ===== Trang chủ: tách riêng Sửa chữa và Thu mua; vuốt ngang để đổi trang theo thanh dưới: Trang chủ ⇄ Dịch vụ ⇄ Bán máy (thu mua) ⇄ Giá tận kho ===== */
(()=>{const ms=document.getElementById("modeSw");if(ms){const h=document.createElement("div");h.className="sec-head sua-dau";h.id="suaDau";h.innerHTML='<div class="eyebrow">Sửa chữa</div><h2>Báo giá <span>sửa máy</span></h2><p>Chọn hãng, đời máy và lỗi cần sửa để xem giá.</p>';ms.after(h)}
 const nav=document.querySelector("nav.thanh");if(!nav)return;const T=["nha","dv","mua","ban","pk"];
 const hien=()=>{const o=nav.querySelector("[data-tb].on");return o?.dataset.tb||"nha"};
 const keo=el=>{for(let e=el;e&&e!==document.body;e=e.parentElement){if(e.matches?.("input,textarea,select,.kmx,.nm-ds,.tm2-anh,.tm2-mau,.tm2-chip,.chips,table,.xa-xem"))return true;const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4)return true}return false};
 let x0=0,y0=0,t0=0,bo=1,khoa=0,dx=0,L=[],raf=0,chay=0;
 const trg=()=>[$("trangDv"),$("trangThu")].find(x=>x&&!x.hidden);
 const lop=()=>{const g=trg();return g?[g]:!tr.hidden?[tr]:[...document.querySelectorAll("body>header.hero,body>main,body>.band,body>nav.dvlinks,body>footer,#nhaMua")]};
 /* 28/12: dọn mọi dịch chuyển còn sót (lỗi lướt ngang làm lệch trang, ô tìm kiếm lệch ra ngoài) */
 const sach=()=>document.querySelectorAll("body>header.hero,body>main,body>.band,body>nav.dvlinks,body>footer,#nhaMua,#trangMua,#trangDv,#trangThu").forEach(e=>{if(e.style.transform||e.style.opacity||e.style.willChange){e.style.transition=e.style.transform=e.style.opacity=e.style.willChange=""}});
 const dat=(ls,x,o,tt)=>ls.forEach(e=>{e.style.transition=tt||"none";e.style.transform=x?`translate3d(${x}px,0,0)`:"";e.style.opacity=o==null||o>=1?"":o});
 const xoa=ls=>ls.forEach(e=>{e.style.transition=e.style.transform=e.style.opacity=e.style.willChange=""});
 const den=k=>{const tc=y=>scrollTo({top:Math.max(0,y),behavior:"instant"});
  if(k==="dv"&&window.__moDv){window.__dongThu?.(1);window.__dongTrang?.(1);return window.__moDv()}
  if(k==="ban"&&window.__moThu){window.__dongDv?.(1);return window.__moThu()}
  if(k!=="dv")window.__dongDv?.(1);if(k!=="ban")window.__dongThu?.(1);
  if(k==="mua"||k==="pk"){const l=k==="pk"?"pk":tm2.loai==="pk"?"moi":tm2.loai;if(l!==tm2.loai){tm2.k=null;tm2.tv=null}moTrang(l);return}
  dongTrang();if(k==="ban"){setMode("mua");const b=$("tmKhung");if(b)tc(b.getBoundingClientRect().top+scrollY-125);return}
  setMode("sua");const g=k==="nha"?$("gs"):$("s1");tc(g?g.getBoundingClientRect().top+scrollY-(k==="nha"?62:70):0)};
 const bat=e=>{if(chay)return;if(!khoa)sach();const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();khoa=0;dx=0;
  bo=e.touches.length>1||keo(e.target)||document.querySelector("dialog[open],.dv2-ds")||x0<16||x0>innerWidth-16||(!tr.hidden&&(tm2.k!=null||tm2.m))};
 const keoTay=e=>{if(bo||chay)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
  if(!khoa){if(Math.abs(ddx)<10&&Math.abs(ddy)<10)return;if(Math.abs(ddx)>Math.abs(ddy)*1.3){khoa=1;L=lop();L.forEach(x=>x.style.willChange="transform,opacity");el.classList.add("vt-tay")}else{bo=1;return}}
  if(e.cancelable)e.preventDefault();const i=T.indexOf(hien()),j=i+(ddx<0?1:-1);dx=(j<0||j>=T.length)?ddx*.25:ddx*.75;
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;dat(L,dx,1-Math.min(.45,Math.abs(dx)/innerWidth*.6))})};
 const tha=e=>{if(bo||!khoa||chay)return;khoa=0;cancelAnimationFrame(raf);raf=0;const t=e.changedTouches[0],ddx=t.clientX-x0,v=Math.abs(ddx)/Math.max(1,Date.now()-t0);
  const i=T.indexOf(hien()),j=i+(ddx<0?1:-1),di=(Math.abs(ddx)>70||(Math.abs(ddx)>30&&v>.45))&&j>=0&&j<T.length;
  if(!di){dat(L,0,1,"transform .28s cubic-bezier(.2,.9,.3,1),opacity .28s");const cu=L;setTimeout(()=>{xoa(cu);sach();el.classList.remove("vt-tay")},300);return}
  chay=1;const s=ddx<0?-1:1,W=innerWidth,cu=L;dat(cu,s*W*.38,0,"transform .17s cubic-bezier(.4,0,1,1),opacity .17s");
  setTimeout(()=>{let moi=[];try{den(T[j])}catch(e){}xoa(cu);try{window.__datTab?.();moi=lop();dat(moi,-s*W*.3,0);void document.body.offsetWidth}catch(e){}
   const xong=()=>{xoa(moi);sach();el.classList.remove("vt-tay");chay=0};
   requestAnimationFrame(()=>{try{dat(moi,0,1,"transform .32s cubic-bezier(.2,.85,.25,1),opacity .26s")}catch(e){}setTimeout(xong,340)});setTimeout(()=>{if(chay)xong()},900)},175)};
 document.addEventListener("touchstart",bat,{passive:true});document.addEventListener("touchmove",keoTay,{passive:false});document.addEventListener("touchend",tha,{passive:true});
 document.addEventListener("touchcancel",()=>{if(khoa&&!chay){khoa=0;cancelAnimationFrame(raf);raf=0;dat(L,0,1,"transform .25s");const cu=L;setTimeout(()=>{xoa(cu);sach();el.classList.remove("vt-tay")},280)}},{passive:true});
 /* lướt dọc trang mà còn sót dịch chuyển thì dọn ngay */
 addEventListener("scroll",()=>{if(!khoa&&!chay)sach()},{passive:true})})();
/* ===== Xem ảnh máy: chạm ảnh để mở, lướt qua lại giữa các ảnh, chụm 2 ngón hoặc chạm đúp để phóng to ===== */
{const xv=document.createElement("div");xv.className="xa-xem";xv.hidden=true;xv.setAttribute("role","dialog");xv.setAttribute("aria-label","Xem ảnh máy");
 xv.innerHTML=`<div class="xa-ds"></div><div class="xa-dem"></div><button type="button" class="xa-dong" aria-label="Đóng xem ảnh">×</button>`;document.body.append(xv);
 const ds=xv.querySelector(".xa-ds"),dem=xv.querySelector(".xa-dem");let N=0,z=1,tx=0,ty=0,d0=0,z0=1,p0=[0,0],img=null,cham0=0;
 const anhCua=()=>{const x=KHO()?.[tm2.k];if(!x)return[];if(x.anh?.length)return x.anh.map((a,i)=>["/"+a,x.n+", ảnh "+(i+1)]);const M=mauK(x)||[],m=M[tm2.mau]||M[0],o=[];
  if(m){o.push([m.src,x.n+" "+m.ten+(m.truoc?", mặt sau":"")]);if(m.truoc)o.push([m.truoc,x.n+", mặt trước"])}M.forEach(c=>{if(c!==m&&c.src)o.push([c.src,x.n+" "+c.ten])});return o};
 const soDem=()=>{dem.textContent=N>1?`${Math.round(ds.scrollLeft/Math.max(1,ds.clientWidth))+1} / ${N}`:""};
 const ap=()=>{if(img)img.style.transform=z>1.01?`translate(${tx}px,${ty}px) scale(${z})`:"";ds.classList.toggle("zoom",z>1.01)};
 const moXem=i=>{const A=anhCua();if(!A.length)return;N=A.length;z=1;tx=ty=0;img=null;ds.innerHTML=A.map(([s,a])=>`<div class="xa-o"><img src="${s}" alt="${a}" draggable="false"></div>`).join("");
  xv.hidden=false;el.classList.add("xa-mo");requestAnimationFrame(()=>{ds.scrollLeft=i*ds.clientWidth;soDem()});history.pushState({...(history.state||{}),xem:1},"")};
 const dongXem=lui=>{if(xv.hidden)return;xv.hidden=true;el.classList.remove("xa-mo");ds.innerHTML="";img=null;if(!lui&&history.state?.xem)history.back()};
 ds.addEventListener("scroll",()=>requestAnimationFrame(soDem),{passive:true});
 xv.querySelector(".xa-dong").onclick=()=>dongXem();addEventListener("popstate",()=>dongXem(true));addEventListener("keydown",e=>{if(e.key==="Escape")dongXem()});
 tr.addEventListener("click",e=>{const im=e.target.closest(".tm2-anh img")||e.target.closest(".tm2-o")?.querySelector("img");if(!im)return;const f=im.closest(".tm2-anh");moXem(Math.max(0,[...f.querySelectorAll("img")].indexOf(im)))});
 const lay=o=>{const im=o.querySelector("img");if(im!==img){if(img)img.style.transform="";img=im;z=1;tx=ty=0;ap()}};
 const gioi=()=>{const mx=(z-1)*img.clientWidth/2,my=(z-1)*img.clientHeight/2;tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty))};
 const dup=(cx,cy)=>{if(z>1.01){z=1;tx=ty=0}else{z=2.5;const r=img.getBoundingClientRect();tx=(r.left+r.width/2-cx)*1.5;ty=(r.top+r.height/2-cy)*1.5;gioi()}img.style.transition="transform .25s";ap();setTimeout(()=>img&&(img.style.transition=""),260)};
 ds.addEventListener("touchstart",e=>{const o=e.target.closest(".xa-o");if(!o)return;lay(o);
  if(e.touches.length===2){const[a,b]=e.touches;d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);z0=z}
  else if(e.touches.length===1){const t=e.touches[0];p0=[t.clientX-tx,t.clientY-ty];const n=Date.now();if(n-cham0<300){dup(t.clientX,t.clientY);cham0=0}else cham0=n}},{passive:true});
 ds.addEventListener("touchmove",e=>{if(!img)return;if(e.touches.length===2){e.preventDefault();const[a,b]=e.touches;z=Math.min(5,Math.max(1,z0*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/d0));if(z<=1.01){tx=ty=0}gioi();ap()}
  else if(e.touches.length===1&&z>1.01){e.preventDefault();tx=e.touches[0].clientX-p0[0];ty=e.touches[0].clientY-p0[1];gioi();ap()}},{passive:false});
 ds.addEventListener("touchend",e=>{if(!e.touches.length&&z<1.05&&img){z=1;tx=ty=0;ap()}if(e.touches.length===1){const t=e.touches[0];p0=[t.clientX-tx,t.clientY-ty]}},{passive:true});
 ds.addEventListener("dblclick",e=>{const o=e.target.closest(".xa-o");if(!o)return;lay(o);dup(e.clientX,e.clientY)});
 ds.addEventListener("wheel",e=>{if(!e.ctrlKey)return;const o=e.target.closest(".xa-o");if(!o)return;e.preventDefault();lay(o);z=Math.min(5,Math.max(1,z*(e.deltaY<0?1.1:.9)));if(z<=1.01){tx=ty=0}gioi();ap()},{passive:false});
}
/* ===== Ô tìm kiếm: tìm được cả máy đang bán, máy 99%, phụ kiện, các mục của web (bảng giá, bảo hành...), gõ sai chính tả, không dấu vẫn ra; bấm là tới đúng chỗ ===== */
{const gq=$("gq"),gr=$("gsRes");if(gq&&gr&&typeof gsRender==="function"&&typeof gsGo==="function"){
 const don=t=>" "+t.replace(/\b(sdp|pdp)\b/g,"sac du phong").replace(/\bdp\b/g,"du phong").replace(/[^a-z0-9 +]/g," ").replace(/\s+/g," ").trim()+" ";
 /* chuan: so tên máy (có sửa lỗi gõ của ô tìm); tron: chữ thường bỏ dấu, để so các mục */
 const chuan=v=>{let t="";try{t=qTerm(v)}catch(e){t=String(v).toLowerCase()}return don(t.replace(/([a-z])(\d)/g,"$1 $2"))};
 const tron=v=>{let t="";try{t=norm(v)}catch(e){t=String(v).toLowerCase()}return don(t)};
 const tu=t=>t.trim().split(" ").filter(Boolean);
 const giong=(w,x)=>w===x||(typeof fz==="function"&&(fz(w,x)||fz(x,w)));
 /* cụm từ khớp khi mọi chữ trong cụm có trong câu gõ (cho sai 1, 2 chữ cái với từ dài) */
 const khop=(T,cum)=>tu(cum).every(c=>T.some(w=>giong(w,c)));
 const coCum=(T,ds)=>ds.some(c=>khop(T,c));
 const vao=(l,b,k)=>()=>{dongMn?.();if(l!==tm2.loai||k==null){tm2.k=null;tm2.tv=null}if(b){tm2.b=b;tm2.ser=null}tm2.q="";moTrang(l)};
 const MUC=[
  [["mua may","may moi","gia tan kho","tan kho","mua dien thoai","mua iphone","mua ipad","new"],"🆕","Mua máy mới, giá tận kho","iPhone, Samsung, OPPO, Xiaomi, iPad... đủ màu, dung lượng",vao("moi")],
  [["99","may 99","like new","may cu","thanh ly","may luot","cu dep","hang 99"],"✨","Máy 99%, máy cũ thanh lý","Đẹp như mới, giá mềm",vao("99")],
  [["phu kien","phukien","pk"],"🎧","Phụ kiện","Tai nghe, củ sạc, bút, pin dự phòng, loa, cường lực",vao("pk")],
  [["tai nghe","tai nge","tainghe","airpod","airpods","buds","earbuds","headphone"],"🎧","Tai nghe","AirPods, Galaxy Buds...",vao("pk","tai")],
  [["cu sac","coc sac","bo sac","sac nhanh","adapter","cap sac","day sac"],"🔌","Củ sạc, bộ sạc","Apple, Samsung, sạc nhanh",vao("pk","sac")],
  [["pin du phong","sac du phong","du phong","power bank","powerbank","sac dp","pin dp"],"🔋","Pin dự phòng","Xiaomi, Anker...",vao("pk","pin")],
  [["but cam ung","pencil","apple pencil","s pen"],"✏️","Bút cảm ứng","Apple Pencil",vao("pk","but")],
  [["loa bluetooth","loa nghe nhac","loa mini","loa xiaomi","loa di dong"],"🔊","Loa","Loa bluetooth mang đi",vao("pk","loa")],
  [["cuong luc","kinh cuong luc","chong nhin trom","dan man","op lung","bao da"],"🛡️","Kính cường lực, bao da","Cường lực mọi đời máy, chống nhìn trộm",vao("pk","bao")],
  [["bang gia","gia sua","bang gia sua","gia cac doi"],"📋","Bảng giá các đời","Màn, pin, Face ID, camera... tất cả các đời",()=>{moMn("gia")}],
  [["bao hanh","tra bao hanh","kiem tra bao hanh","phieu bao hanh","bh"],"🔎","Tra bảo hành","Nhập số điện thoại là ra phiếu bảo hành",()=>{location.href="/bao-hanh/"}]];
 /* chữ chung chung, không dùng để so tên máy */
 const BO=new Set(["mua","ban","gia","bao","nhieu","may","moi","cu","dien","thoai","cho","cua","toi","em","anh","chi","co","khong","con","hang","tan","kho","phu","kien","loai","cai","nao","nay","the","va","voi","de","la"]);
 const timHang=T=>{const K=KHO();if(!K)return[];const q=T.filter(w=>!BO.has(w));if(!q.length)return[];
  const kq=[];K.forEach((x,i)=>{if(!x.c?.length||!["moi","99","pk"].includes(x.l))return;const N=tu(chuan(x.n+" "+(x.l==="pk"?hN(x.b)+" "+(x.t?.hang||""):"")));
   let d=0;for(const w of q){if(N.includes(w))d+=2;else if(N.some(n=>(w.length>=5&&giong(w,n))||(w.length>=4&&n.startsWith(w))))d+=1;else return}
   /* số phải khớp đúng: gõ 17 thì không ra 7 hay 18 */
   if(q.some(w=>/^\d+$/.test(w)&&!N.includes(w)))return;kq.push([d-N.length*.01,i])});
  return kq.sort((a,b)=>b[0]-a[0]).slice(0,4).map(z=>z[1])};
 const nhan=x=>x.l==="pk"?"Phụ kiện · "+hN(x.b):x.l==="99"?"Máy 99% · bảo hành 1 tháng":x.l==="cu"?"Máy thanh lý · giá mềm":"Máy mới · giá tận kho";
 const them=()=>{const v=gq.value;if(!v.trim()||gr.hidden&&!gr.innerHTML)return;gr.querySelectorAll(".gs-ex").forEach(e=>e.remove());
  const t=chuan(v),T=tu(t),T2=tu(tron(v));if(!T.length)return;const muc=MUC.filter(m=>coCum(T2,m[0])||coCum(T,m[0])),hang=timHang(T),K=KHO()||[];
  if(!muc.length&&!hang.length)return;
  let h="";
  hang.forEach(i=>{const x=K[i],a=mauK(x)[0],lo=Math.min(...x.c.map(c=>c[2]));gsL.push({fn:()=>moMayK(i)});
   h+=`<button type="button" class="gs-ex" data-g="${gsL.length-1}" style="--g:${x.l==="pk"?"#0e8aa8":"#7a4cd8"}">${a?`<span class="gi ph"><img src="${a.src}" alt="" loading="lazy"></span>`:""}<span class="gn"><b>${x.n}</b><small>${nhan(x)}</small></span><span class="gp">${x.c.length>1?"từ ":""}${gk(lo)}</span></button>`});
  muc.forEach(m=>{gsL.push({fn:m[4]});h+=`<button type="button" class="gsi gs-ex" data-g="${gsL.length-1}"><span class="gi">${m[1]}</span><span class="gn"><b>${m[2]}</b><small>${m[3]}</small></span><span class="gp">›</span></button>`});
  const trong=gr.querySelector(".ge");if(trong&&!gr.querySelector("button"))trong.remove();
  /* đưa lên đầu khi khách muốn mua, hoặc khi kết quả sửa máy ở trên chỉ là gần đúng, không khớp chữ khách gõ */
  const q0=T.filter(w=>!BO.has(w)),b0=gr.querySelector("button:not(.gs-ex) .gn b"),N0=b0?tu(chuan(b0.textContent)):[];
  const lech=!b0||gr.querySelector(".ge")||!q0.length||q0.some(w=>!N0.some(n=>n===w||giong(w,n)));
  const mua=lech||hang.some(i=>K[i].l==="pk")||coCum(T2,["mua","phu kien","tai nghe","airpod","airpods","pin du phong","sac du phong","cuong luc","pencil","bao hanh","bang gia"]);
  /* kết quả sửa máy ở trên không dính gì tới chữ khách gõ (chỉ là danh sách gợi ý chung) thì bỏ đi cho gọn, giữ các dòng thông tin */
  if(lech)gr.querySelectorAll("button:not(.gs-ex):not(.gsi)").forEach(b=>{const N=tu(chuan(b.querySelector(".gn b")?.textContent||""));if(!q0.length||!q0.some(w=>N.some(n=>n===w||giong(w,n))))b.remove()});
  gr.querySelectorAll(".ge").forEach(e=>{if(!gr.querySelector("button:not(.gs-ex)"))e.remove()});
  if(mua)gr.insertAdjacentHTML("afterbegin",h);else gr.insertAdjacentHTML("beforeend",h);
  /* số thứ tự trong gsL phải theo thứ tự nút cho phím mũi tên và Enter: sắp lại */
  const bs=[...gr.querySelectorAll("button[data-g]")],L=bs.map(b=>gsL[+b.dataset.g]);gsL.length=0;L.forEach((x,j)=>{gsL.push(x);bs[j].dataset.g=j});
  gr.hidden=false};
 const goc=gsRender;gsRender=function(){goc.apply(this,arguments);try{them()}catch(e){}};
 gq.addEventListener("input",()=>{try{them()}catch(e){}});
 const goGoc=gsGo;gsGo=function(x){if(x&&x.fn){gr.hidden=true;gq.blur();try{window.gsFocusOff&&window.gsFocusOff()}catch(e){}return x.fn()}return goGoc.apply(this,arguments)};}}
})();

/* ===== Lướt xuống: ô tìm kiếm trượt lên thay chỗ logo, nút 3 gạch nằm trong ô tìm kiếm, ở cuối ô. Lướt lên: logo co giãn trở lại ===== */
(()=>{const H=document.documentElement,g=document.getElementById("gs"),bx=g&&g.querySelector(".gs-box");if(!bx)return;let y0=scrollY,don=0,tk=0,kp=0,tkp=0,tayK=0;
 /* 28/12 hiệu năng: --kp chỉ đặt trên 3 phần tử cần nó. Đặt trên html là bắt trình duyệt tính lại kiểu cho cả trang mỗi khung hình (đo: 3,4 giây tính kiểu trong 14 giây lướt) */
 const mh=document.getElementById("minihead"),bg=document.querySelector("body>.ba-gach"),KE=[mh,g,bg].filter(Boolean);let kpS="";
 const datK=v=>{kp=Math.max(0,Math.min(1,v));const s=kp.toFixed(3);if(s!==kpS){kpS=s;for(const e of KE)e.style.setProperty("--kp",s)}const a=kp>.5;if(mh&&mh.classList.contains("kp-an")!==a)mh.classList.toggle("kp-an",a)};
 const dat=v=>{if(H.classList.contains("an-dau")===v)return;if(v){H.style.setProperty("--dh",bx.offsetHeight+"px");const r=g.getBoundingClientRect();H.style.setProperty("--gsr",Math.max(0,document.documentElement.clientWidth-(parseFloat(g.style.getPropertyValue("--gsl"))||r.left)-(parseFloat(g.style.getPropertyValue("--gsw"))||r.width))+"px")}H.classList.toggle("an-dau",v)};
 /* TP_BU: thay-pin.js vừa thu vùng ghim và bù vị trí trang, cú dời đó không phải khách lướt lên */
 const up=()=>{tk=0;const y=scrollY,d=window.TP_BU?0:y-y0;window.TP_BU=0;y0=y;if(H.classList.contains("co-o")||H.classList.contains("co-trang"))return;
  /* 28/12: chuyển cảnh theo tay lướt: --kp đi từ 0 (thanh logo) tới 1 (ô tìm kiếm lên đầu) theo đúng số px khách lướt, lướt ngược chạy ngược. Thả tay thì tự về nấc gần nhất */
  if(!g.classList.contains("pin")){don=0;if(kp)datK(0);return}
  if(!d)return;if(!tayK){tayK=1;for(const e of KE)e.classList.add("kp-tay")}datK(kp+d/90);clearTimeout(tkp);tkp=setTimeout(()=>{tayK=0;for(const e of KE)e.classList.remove("kp-tay");datK(kp>.5?1:0)},130)};
 addEventListener("scroll",()=>{if(!tk)tk=requestAnimationFrame(up)},{passive:true})
})();

/* ===== Thanh dưới: giọt kính lỏng trượt từ ô cũ sang ô mới (kéo dãn giữa đường rồi co lại như giọt nước) ===== */
(()=>{const nav=document.querySelector("nav.thanh");if(!nav)return;
 const g=document.createElement("span");g.className="tb-giot";g.setAttribute("aria-hidden","true");nav.prepend(g);
 const motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;let cu=null,anim=null;
 const hop=b=>{const w=Math.min(b.offsetWidth-4,66);return{x:b.offsetLeft+(b.offsetWidth-w)/2,y:b.offsetTop+2,w,h:b.offsetHeight-4}};
 const dat=r=>{g.style.left=r.x+"px";g.style.top=r.y+"px";g.style.width=r.w+"px";g.style.height=r.h+"px"};
 const dangO=()=>{const n=nav.getBoundingClientRect(),q=g.getBoundingClientRect();return q.width?{x:q.left-n.left-nav.clientLeft,y:q.top-n.top-nav.clientTop,w:q.width,h:q.height}:null};
 const ve=chay=>{const b=nav.querySelector(".tb.on");if(!b||!b.offsetWidth){anim?.cancel();anim=null;g.classList.remove("hien");nav.classList.remove("co-giot");cu=null;return}
  const r=hop(b);g.style.setProperty("--tc",getComputedStyle(b).getPropertyValue("--tc")||"#ff7a1a");
  nav.classList.add("co-giot");
  if(!g.classList.contains("hien")||!cu||!chay||!motion||!g.animate){anim?.cancel();anim=null;dat(r);g.classList.add("hien");cu=b;return}
  if(cu===b&&!anim){dat(r);return}
  /* đang trượt dở mà khách bấm tiếp: đi tiếp từ đúng chỗ giọt đang ở, không nhảy */
  const a=(anim&&dangO())||hop(cu);anim?.cancel();anim=null;dat(r);cu=b;
  const kc=r.x-a.x,dir=Math.sign(kc)||1,xa=Math.abs(kc),dai=Math.min(xa*.55,90),T=Math.round(Math.min(760,520+xa*.6));
  const f=(x,w,y,h,o,e)=>{const k={left:x+"px",width:w+"px",top:y+"px",height:h+"px"};if(o!=null)k.offset=o;if(e)k.easing=e;return k};
  const cx=r.x+r.w/2;
  anim=g.animate(xa<4?[
    f(a.x,a.w,a.y,a.h,0,"ease-out"),f(r.x-4,r.w+8,r.y+2,r.h-4,.35,"ease-in-out"),f(r.x+2,r.w-4,r.y-2,r.h+4,.65,"ease-in-out"),f(r.x,r.w,r.y,r.h,1)
   ]:[
    f(a.x,a.w,a.y,a.h,0,"cubic-bezier(.4,0,.6,1)"),
    /* rời ô cũ: kéo dài về phía trước, dẹt lại */
    f(dir>0?a.x:a.x-dai,a.w+dai,a.y+3,a.h-6,.32,"cubic-bezier(.3,0,.4,1)"),
    /* tới ô mới: trườn quá một chút, phình ngang */
    f(cx-(r.w+14)/2+dir*7,r.w+14,r.y+2,r.h-4,.6,"cubic-bezier(.3,0,.5,1)"),
    /* nảy ngược lại, cao lên như giọt nước rung */
    f(cx-(r.w-8)/2-dir*3,r.w-8,r.y-3,r.h+6,.78,"cubic-bezier(.4,0,.5,1)"),
    f(cx-(r.w+3)/2+dir,r.w+3,r.y+1,r.h-2,.9,"ease-in-out"),
    f(r.x,r.w,r.y,r.h,1)
   ],{duration:xa<4?380:T});
  anim.onfinish=()=>{anim=null}};
 const mo=new MutationObserver(()=>{if(nav.querySelector(".tb.on")!==cu)ve(true)});nav.querySelectorAll(".tb").forEach(b=>mo.observe(b,{attributes:true,attributeFilter:["class"]}));
 addEventListener("resize",()=>ve(false));ve(false);setTimeout(()=>ve(false),400);
})();

/* ===== Thanh dưới: chỉ ẩn khi khách tự vuốt xuống, hiện lại khi vuốt lên; bấm ô ở thanh dưới thì thanh vẫn ở đó ===== */
/* 30/12 anh Hiếu: bỏ ẩn khi lướt, thanh dưới luôn hiện */
(()=>{const H=document.documentElement,nav=document.querySelector("nav.thanh");if(!nav||1)return;
 let tay=0,khoa=0,don=0,yCu=new WeakMap();
 const cham=()=>{tay=Date.now()};["touchstart","touchmove","wheel","keydown"].forEach(k=>addEventListener(k,cham,{passive:true,capture:true}));
 const hien=()=>{don=0;if(nav.classList.contains("an-thanh"))nav.classList.remove("an-thanh")};
 nav.addEventListener("click",()=>{hien();khoa=Date.now()+1600},true);
 addEventListener("scroll",e=>{const t=e.target===document?document.scrollingElement:e.target;if(!t||t.nodeType!==1)return;
  const y=t.scrollTop,c=yCu.has(t)?yCu.get(t):y,d=y-c;yCu.set(t,y);
  if(y<60)return hien();if(!d)return;
  if(Math.sign(d)!==Math.sign(don))don=0;don+=d;
  /* vuốt lên: luôn hiện lại, kể cả lúc máy còn trôi theo đà; vuốt xuống: chỉ ẩn khi chính khách vuốt */
  if(don<-10)return hien();
  if(don>40&&Date.now()>=khoa&&Date.now()-tay<1500&&!nav.classList.contains("an-thanh"))nav.classList.add("an-thanh")},{passive:true,capture:true});
 /* chạm vào thanh dưới khi nó đang ẩn mép dưới, hoặc vừa chạm màn hình ở sát đáy: cũng hiện lại */
 addEventListener("touchstart",e=>{const t=e.touches&&e.touches[0];if(t&&t.clientY>innerHeight-70)hien()},{passive:true});
 addEventListener("scrollend",e=>{if(!nav.classList.contains("an-thanh"))return;const t=e.target===document?document.scrollingElement:e.target;if(t&&t.nodeType===1&&t.scrollTop<60)hien()},{passive:true,capture:true});
})();
/* 27/12: giọt kính trượt cho mọi nhóm ô chọn (anh Hiếu: "bấm vào các ô cũng có hiệu ứng di chuyển, tất cả").
   Bấm ô mới: viên kính cam đi từ ô cũ sang ô mới, kéo dài, vượt nhẹ, nảy lại rồi đứng yên. Bấm giữa chừng thì đi tiếp từ chỗ đang đứng. */
(()=>{
 const O='.dv2-seg>button,.dv2-hang>button,.dv2-dong>button,.dv2-may>button,#mnDv .dm-trai>button,.brand,.ser,.model,.svc,.type,.tm-tab,.tm2-loai>button,.tm2-hang>button,.tm2-dong>button,.tm2-chip>button,.bg-chon>button,#tmC>button,#tmZ>button,.mc-ds>button,.dv2-ds-ds>button';
 const CHON='[aria-pressed="true"],[aria-selected="true"],.on';
 if(!Element.prototype.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const khoa=c=>c.id?"#"+CSS.escape(c.id):(c.tagName.toLowerCase()+[...c.classList].filter(k=>!/^(truot|ani|on)$/.test(k)).map(k=>"."+CSS.escape(k)).join("")+(c.getAttribute("aria-label")?`[aria-label="${CSS.escape(c.getAttribute("aria-label"))}"]`:""));
 const tuong=(r,c)=>{const q=c.getBoundingClientRect();return{x:r.left-q.left+c.scrollLeft-c.clientLeft,y:r.top-q.top+c.scrollTop-c.clientTop,w:r.width,h:r.height}};
 const chonTrong=c=>[...c.children].find(b=>b.matches(O)&&b.matches(CHON)&&b.offsetWidth);
 const dang=new Map();
 document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest(O);if(!b||b.matches("[data-x]"))return;
  const c=b.parentElement;if(!c||[...c.children].filter(x=>x.matches(O)).length<2)return;
  const k=khoa(c),cu=dang.get(k);let tu=null;
  if(cu&&cu.g.isConnected){tu=tuong(cu.g.getBoundingClientRect(),c)}
  else{const s=chonTrong(c);if(!s||s===b)return;tu=tuong(s.getBoundingClientRect(),c)}
  const vi=c.getBoundingClientRect(),cx=vi.left,cy=vi.top;
  setTimeout(()=>requestAnimationFrame(()=>chay(k,tu,cx,cy)),0);
 },true);
 const chay=(k,tu,cx,cy)=>{
  let best=null,dd=1e9;
  document.querySelectorAll(k).forEach(c=>{const s=chonTrong(c);if(!s)return;const r=c.getBoundingClientRect(),d=Math.abs(r.left-cx)+Math.abs(r.top-cy);if(d<dd){dd=d;best=[c,s]}});
  if(!best)return;const[c,s]=best,den=tuong(s.getBoundingClientRect(),c);
  const dx=den.x+den.w/2-(tu.x+tu.w/2),dy=den.y+den.h/2-(tu.y+tu.h/2),xa=Math.hypot(dx,dy);
  if(xa<3&&Math.abs(den.w-tu.w)<3)return;
  const cu=dang.get(k);if(cu){cu.a.cancel();cu.g.remove();cu.c.classList.remove("truot")}
  if(getComputedStyle(c).position==="static")c.style.position="relative";
  /* trang Mua máy: ô tự chuyển màu êm, chỉ thêm một tấm kính xanh lướt qua rồi tan dần, không nảy, không dừng khựng */
  if(c.closest("#trangMua")){const g=document.createElement("i");g.className="giot-m";g.setAttribute("aria-hidden","true");Object.assign(g.style,{left:den.x+"px",top:den.y+"px",width:den.w+"px",height:den.h+"px",borderRadius:getComputedStyle(s).borderRadius});c.append(g);
   const a=g.animate([{transform:`translate3d(${-dx}px,${-dy}px,0) scale(${tu.w/den.w},${tu.h/den.h})`,opacity:.9},{opacity:.75,offset:.45},{transform:"none",opacity:0}],{duration:460,easing:"cubic-bezier(.22,1,.36,1)",fill:"forwards"});
   const x={a,g,c};dang.set(k,x);a.onfinish=()=>{g.remove();if(dang.get(k)===x)dang.delete(k)};return}
  const g=document.createElement("i");g.className="giot-o";g.setAttribute("aria-hidden","true");
  g.style.borderRadius=getComputedStyle(s).borderRadius;c.append(g);c.classList.add("truot");
  /* chỉ dùng transform: giọt đứng sẵn ở chỗ đến, trượt từ chỗ cũ tới bằng translate + scale, Safari chạy trên GPU nên không khựng */
  Object.assign(g.style,{left:den.x+"px",top:den.y+"px",width:den.w+"px",height:den.h+"px"});
  const ox0=tu.x+tu.w/2-(den.x+den.w/2),oy0=tu.y+tu.h/2-(den.y+den.h/2);
  const T=(t,sx,sy,px=0,py=0)=>`translate3d(${ox0*(1-t)+px}px,${oy0*(1-t)+py}px,0) scale(${sx},${sy})`;
  const ex=Math.abs(dx),ey=Math.abs(dy),vx=dx/(xa||1),vy=dy/(xa||1),os=Math.min(8,xa*.05);
  const sw=tu.w/den.w,sh=tu.h/den.h,kx=1+Math.min(.35,ex*.0016),ky=1+Math.min(.2,ey*.0016);
  const f=[
   {transform:T(0,sw,sh),offset:0},
   {transform:T(.45,(sw+1)/2*kx,(sh+1)/2/Math.sqrt(kx)*ky),offset:.38},
   {transform:T(1,1.05,.95,vx*os,vy*os),offset:.66},
   {transform:T(1,.985,1.02),offset:.84},
   {transform:T(1,1,1),offset:1}];
  const a=g.animate(f,{duration:Math.min(620,Math.max(420,380+xa*.5)),easing:"cubic-bezier(.3,.7,.2,1)",fill:"forwards"});
  const x={a,g,c};dang.set(k,x);
  /* tới nơi: ô mới hiện màu chọn, giọt tan nhẹ, chữ trong ô phồng lên một chút như nhìn qua kính rồi về lại */
  a.onfinish=()=>{if(dang.get(k)!==x)return;c.classList.remove("truot");dang.delete(k);
   const m=chonTrong(c);try{m&&m.animate([{scale:1},{scale:1.045,offset:.45},{scale:1}],{duration:300,easing:"cubic-bezier(.3,.7,.2,1)"})}catch(e){}
   g.animate([{opacity:1},{opacity:0}],{duration:160,easing:"ease-out",fill:"forwards"}).onfinish=()=>g.remove()};
 };
})();

/* 27/12 → 28/12: TRANG DỊCH VỤ RIÊNG (anh Hiếu: bấm tab là ra trang riêng, không trượt trang chủ; mỗi dịch vụ một hàng gọn có ảnh linh kiện thật).
   Bấm dịch vụ: đã biết máy thì mở ngay bảng giá chi tiết (ảnh máy, ảnh linh kiện, tem bảo hành, quà tặng) như trang giá sửa; chưa biết máy thì chọn máy trước.
   Giá đọc từ bảng giá chung types(), sửa giá ở /quan-tri là đổi theo. */
(()=>{
 const H=document.documentElement,X=window.__DVx;if(!X||typeof BR==="undefined"||typeof types!=="function")return;
 const {DV,DVMO}=X,$q=s=>document.querySelector(s);
 const pg=document.createElement("section");pg.id="trangDv";pg.hidden=true;pg.setAttribute("aria-label","Dịch vụ sửa chữa");document.body.appendChild(pg);
 const S={lv:0,g:0,i:null,j:null,b:null,ser:null,mi:null,push:0,day:0};
 const MAU={xd:"#2f6bff",xl:"#13a150",ca:"#ff7a1a",ti:"#7c4dff"};
 const IC={man:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 5h3"/>',
  lung:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><rect x="8.3" y="4.8" width="4.6" height="4.6" rx="1.2"/>',
  cam:'<path d="M4 8.5h3.2L8.8 6h6.4l1.6 2.5H20V19H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
  self:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><circle cx="12" cy="11" r="2"/><path d="M8.8 16.6a3.4 3.4 0 0 1 6.4 0M11.2 5h1.6"/>',
  lens:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/><path d="M14.6 8.6l1.4-1.4"/>',
  ep:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M8.6 10l3.4-3.4M8.6 15l6.8-6.8M12 17.4l3.4-3.4"/>',
  tay:'<path d="M9 11.5V5.6a1.5 1.5 0 0 1 3 0v4.6l4.1.8a2 2 0 0 1 1.6 2.3l-.8 4.7A3 3 0 0 1 14 20.5h-2.6a3 3 0 0 1-2.4-1.2l-3-3.9a1.4 1.4 0 0 1 2.1-1.8L9 14.5"/>',
  pin:'<rect x="3" y="7" width="16" height="10" rx="2.2"/><path d="M21.2 10.5v3M6.5 10v4M9.7 10v4M12.9 10v4"/>',
  sac:'<path d="M9 3v5M15 3v5M6.8 8h10.4v3.2a5.2 5.2 0 0 1-10.4 0z"/><path d="M12 16.4V21"/>',
  nguon:'<path d="M12 3v8"/><path d="M6.4 7.3a8 8 0 1 0 11.2 0"/>',
  nong:'<path d="M10 14.6V5a2 2 0 0 1 4 0v9.6a4 4 0 1 1-4 0z"/><path d="M12 10.5v5.5"/>',
  loa:'<path d="M4 9.5h3.6L12 6v12l-4.4-3.5H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>',
  goi:'<path d="M5.2 3.8h3.6l1.8 4.6-2.3 1.4a11 11 0 0 0 5.9 5.9l1.4-2.3 4.6 1.8v3.6a1.4 1.4 0 0 1-1.5 1.4A16.5 16.5 0 0 1 3.8 5.3a1.4 1.4 0 0 1 1.4-1.5z"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.6 11a6.4 6.4 0 0 0 12.8 0M12 17.4V21"/>',
  rung:'<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.6 8.5v7M2 10.5v3M19.4 8.5v7M22 10.5v3"/>',
  nut:'<path d="M13 2.5L5.5 13H11l-1 8.5L18.5 11H13z"/>',
  vo:'<rect x="5" y="2.5" width="14" height="19" rx="3.6"/><rect x="7.6" y="5" width="8.8" height="14" rx="1.6"/>',
  face:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.3v1.2M15 9.3v1.2M12 9.3v3.6h-1M9.4 15.4a3.6 3.6 0 0 0 5.2 0"/>',
  chip:'<rect x="7" y="7" width="10" height="10" rx="1.6"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  song:'<path d="M5 19v-3M10 19v-6M15 19v-9M20 19V5"/>',
  wifi:'<path d="M2.6 9a14 14 0 0 1 18.8 0M5.6 12.5a9.6 9.6 0 0 1 12.8 0M8.6 16a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r=".9"/>',
  o:'<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6"/>',
  treo:'<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.6L20 16M20 20v-4h-4"/>',
  nuoc:'<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>',
  hoi:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.6v.5M12 17h.01"/>'};
 const MAP=[[/^thay màn/i,"man","xd"],[/kính lưng/i,"lung","xd"],[/camera sau/i,"cam","xd"],[/camera trước/i,"self","xd"],[/kính camera/i,"lens","xd"],[/ép kính/i,"ep","xd"],[/cảm ứng/i,"tay","xd"],
  [/pin/i,"pin","xl"],[/sạc/i,"sac","xl"],[/mất nguồn/i,"nguon","xl"],[/nóng/i,"nong","xl"],
  [/loa ngoài/i,"loa","ca"],[/loa trong/i,"goi","ca"],[/^mic/i,"mic","ca"],[/rung/i,"rung","ca"],[/nút|flash/i,"nut","ca"],[/vỏ/i,"vo","ca"],
  [/face/i,"face","ti"],[/sóng/i,"song","ti"],[/wifi/i,"wifi","ti"],[/ổ cứng/i,"o","ti"],[/treo/i,"treo","ti"],[/nước/i,"nuoc","ti"],[/main|\bic\b/i,"chip","ti"],[/./,"hoi","ti"]];
 const NHOM=["Thay linh kiện","Ép kính, main, Face ID"];
 const apple=()=>!S.b||/^(iphone|ipad)$/.test(S.b);
 const ten=d=>(apple()?d[0]:d[0].replace(/treo táo/i,"Treo logo")).replace("Nút nguồn, âm lượng, đèn flash","Nút bấm, đèn flash");
 const anh=(i,j,d)=>{const m=may(),x=S.b&&m?window.__anhLK?.(S.b,m.other?"":m.n,d):null;if(x)return `<span class="dv2-anh">${window.__oLK(x)}</span>`;
  return `<span class="dv2-anh${/^bung\/anh\/benh\/15-/.test(d[4]||"")?" phu":""}"><img src="dv/g${i}-${j}.webp?v=1" alt="" decoding="async"></span>`};
 addEventListener("dl-xong",()=>{if(!pg.hidden)ve()});
 const hangs=()=>[...document.querySelectorAll("#brands .brand")].map(b=>({k:b.dataset.k,t:b.querySelector(".bn")?.textContent||"",a:b.querySelector("img")?.getAttribute("src")||""})).filter(x=>BR[x.k]);
 const dsSer=b=>Object.keys(BR[b]?.series||{}).filter(k=>(BR[b].series[k]||[]).length);
 const may=()=>{if(!S.b||S.mi==null)return null;return S.mi<0?BR[S.b].oth:(BR[S.b].series[S.ser]||[])[S.mi]||null};
 const giaL=(d,m)=>{if(!m||m.other)return[];try{return types(S.b,m,d[1]).filter(t=>d[3].test(t.n))}catch(e){return[]}};
 const tuGia=(d,m)=>{const L=giaL(d,m),p=minPrice(L);if(p==null)return"";return p===0?"Miễn phí":(L.length>1||L.some(t=>t.from)?"từ ":"")+vnd(p)+"đ"};
 const tenMay=m=>m?(m.other?"Máy khác":String(mName(m.n,S.b)).replace(/<[^>]+>/g,"")):"";
 const zl=()=>$q('a[href*="zalo.me"]')?.getAttribute("href")||"https://zalo.me/0372659937",tel=()=>$q('a[href^="tel:"]')?.getAttribute("href")||"tel:0372659937";
 /* đưa máy đã chọn sang phần báo giá chung, để bảng giá chi tiết dùng đúng máy đó */
 const datSt=()=>{if(typeof st==="undefined"||!S.b||S.mi==null)return;Object.assign(st,{b:S.b,ser:S.ser,mi:S.mi,pick:true,chon:S.mi>=0});try{renderFrom(0)}catch(e){}};
 const chiTiet=d=>{const m=may();if(!m||m.other)return false;datSt();return !!window.__moGia?.(d)};
 const dau=()=>`<header class="tm2-dau"><button type="button" class="tm2-ve" data-dv2="dong" aria-label="Về trang chủ">‹</button><h1>Sửa chữa</h1><span class="tm2-logo"><img src="logo-mark.webp" alt=""> Trung Hieu Store</span></header>`;
 const gia1=d=>{const m=may(),L=giaL(d,m);return L.length?L.map(t=>{const bh=t.bh&&!/không áp dụng/i.test(t.bh)?"BH "+String(t.bh).replace(/^bảo hành\s*/i,""):"";return `<div class="dv2-hg" data-gk="${("s|"+m.n+"|"+d[1]+"|"+t.n).replace(/&/g,"&amp;").replace(/"/g,"&quot;")}"><div><b>${t.n}</b>${bh||t.t?`<small>${[bh,t.t].filter(Boolean).join(" · ")}</small>`:""}</div><strong>${t.p==null?"Liên hệ":t.p===0?"Miễn phí":(t.from?"<i>từ</i> ":"")+vnd(t.p)+"đ"}</strong></div>`}).join(""):`<p class="dv2-lh">${m?.other?"Nhắn tiệm tên máy của bạn, tiệm báo giá ngay.":"Tiệm báo giá khi xem máy. Gọi hoặc nhắn Zalo để có giá."}</p>`};
 const lgH=k=>window.__logoH?window.__logoH(k):"";
 const chonMay=()=>{const d=S.i!=null?DV[S.i][1][S.j]:null;
  return `<div class="dv2-pick"><p class="dv2-pt">${d?`Chọn máy để xem giá <b>${ten(d)}</b>`:"Chọn máy của bạn để xem giá"}</p><button type="button" class="dv2-xo" data-dv2="xo" aria-haspopup="dialog"><span><small>Hãng và đời máy</small><b>Bấm để chọn máy</b></span><i aria-hidden="true">▾</i></button></div>`};
 const dsHop=()=>{if(!S.ds)return"";const d=S.i!=null?DV[S.i][1][S.j]:null,hs=hangs().filter(h=>!d||!/face ?id/i.test(d[0])||/^(iphone|ipad)$/.test(h.k));
  let h=`<div class="dv2-ds${S.dsMoi?" moi":""}" role="dialog" aria-modal="true" aria-label="Chọn máy"><button type="button" class="dv2-ds-nen" data-dv2="dsdong" aria-label="Đóng"></button><div class="dv2-ds-hop">`;
  if(S.ds===1||!S.b||!BR[S.b])return h+`<header><b>Chọn hãng máy</b><button type="button" data-dv2="dsdong" aria-label="Đóng">✕</button></header>${d?`<p class="dv2-ds-ph">để xem giá ${ten(d)}</p>`:""}<div class="dv2-hang dv2-hl" role="group" aria-label="Chọn hãng">${hs.map(x=>`<button type="button" data-dv2b="${x.k}" aria-label="${x.t}" aria-pressed="${x.k===S.b}"><span class="dv2-lg">${lgH(x.k)}</span><span>${x.t}</span></button>`).join("")}</div></div></div>`;
  const sr=dsSer(S.b),ten0=hs.find(x=>x.k===S.b)?.t||"";
  return h+`<header><button type="button" class="lui" data-dv2="dslui" aria-label="Chọn lại hãng">‹</button><span class="dv2-lg">${lgH(S.b)}</span><b>Chọn đời ${ten0}</b><button type="button" data-dv2="dsdong" aria-label="Đóng">✕</button></header>`+
  (sr.length>1?`<div class="dv2-dong" role="group" aria-label="Chọn dòng">${sr.map(k=>`<button type="button" data-dv2r="${k}" aria-pressed="${k===S.ser}">${BR[S.b].kind==="ip"?"iPhone "+k:k}</button>`).join("")}</div>`:"")+
  `<div class="dv2-ds-ds">${dsMay()}</div></div></div>`};
 const dsMay=()=>(BR[S.b].series[S.ser]||[]).map((x,k)=>`<button type="button" data-dv2m="${k}" aria-pressed="${k===S.mi}">${tenMay(x)}</button>`).join("")+`<button type="button" class="khac" data-dv2m="-1" aria-pressed="${S.mi===-1}">Máy khác, không có trong danh sách</button>`;
 const ve0=()=>{const m=may(),ds=DV[S.g][1].map((d,j)=>[d,j]).filter(([d])=>apple()||!/face ?id/i.test(d[0]));
  let h=dau()+`<div class="dv2-than"><div class="dv2-chon"><span>Máy của bạn</span><b>${m?tenMay(m):"Chưa chọn"}</b><button type="button" data-dv2="doimay">${m?"Đổi máy":"Chọn máy"}</button></div>`+
  `<div class="dv2-seg" role="tablist" aria-label="Nhóm dịch vụ">${NHOM.map((t,i)=>`<button type="button" role="tab" data-dv2s="${i}" aria-selected="${i===S.g}">${t}</button>`).join("")}</div>`+
  `<div class="dv2-o4">${ds.map(([d,j])=>`<button type="button" class="dv2-v${S.i===S.g&&S.j===j&&S.ds?" cho":""}" data-dv2o="${j}">${anh(S.g,j,d)}<b>${(t=>t[0].toUpperCase()+t.slice(1))(ten(d).replace(/^Thay /,""))}</b></button>`).join("")}</div>`;
  if(!m)h+=chonMay();
  else h+=`<div class="dv2-bg"><p class="dv2-pt">Giá cho <b>${tenMay(m)}</b></p>${ds.map(([d,j])=>{const g=tuGia(d,m);return `<button type="button" class="dv2-gr" data-dv2o="${j}"><span>${ten(d)}</span><em>${g||"Xem giá"}</em><i aria-hidden="true">›</i></button>${S.x===S.g+","+j?`<div class="dv2-gia">${gia1(d)}<div class="dv2-nut"><a class="dv2-goi" href="${tel()}">Gọi đặt lịch</a><a class="dv2-zl" href="${zl()}" target="_blank" rel="noopener">Nhắn Zalo</a></div></div>`:""}`}).join("")}</div>`;
  return h+`<p class="dv2-ghi">Kiểm tra máy miễn phí · Báo giá trước khi sửa · Bảo hành rõ ràng</p></div>`+dsHop()};
 /* 28/12: trang đã được dựng sẵn lúc rảnh (pg.__h) mà nội dung không đổi thì giữ nguyên, khỏi dựng lại lúc khách bấm mở */
 const ve=()=>{const mo0=!!pg.querySelector(".dv2-ds");S.dsMoi=S.ds&&!mo0;const h=ve0();if(!(pg.__h&&h===pg.__h))pg.innerHTML=h;pg.__h=null;S.dsMoi=0;window.__datTab?.()};
 const toi=sel=>requestAnimationFrame(()=>{const e=pg.querySelector(sel);if(!e)return;const r=e.getBoundingClientRect();if(r.top>innerHeight-160)pg.scrollTo({top:pg.scrollTop+r.top-90,behavior:"smooth"})});
 const bam=(d,j)=>{const m=may();if(m&&!m.other){if(chiTiet(d))return;S.x=S.x===S.g+","+j?null:S.g+","+j;ve();return}if(m?.other){S.x=S.g+","+j;ve();return}S.i=S.g;S.j=j;S.ds=1;ve()};
 pg.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset;
  if(D.dv2==="dong")return dong();
  if(D.dv2==="xo"){S.ds=1;ve();return}
  if(D.dv2==="dslui"){S.ds=1;ve();return}
  if(D.dv2==="dsdong"){S.ds=0;S.i=S.j=null;ve();return}
  if(D.dv2==="doimay"){S.i=S.j=null;S.ds=1;ve();return}
  if(D.dv2s!=null){S.g=+D.dv2s;S.x=null;ve();return}
  if(D.dv2o!=null){const j=+D.dv2o,d=DV[S.g][1][j];
   if(/face ?id/i.test(d[0])&&S.b&&!/^(iphone|ipad)$/.test(S.b)){S.b="iphone";S.ser=dsSer("iphone")[0]||null;S.mi=null}
   return bam(d,j)}
  if(D.dv2b!=null){if(S.b!==D.dv2b){S.b=D.dv2b;S.ser=dsSer(S.b)[0]||null;S.mi=S.ser?null:-1}if(S.ser){S.ds=2;ve();return}S.mi=-1;S.ds=0;S.x=null;const d=S.i!=null?DV[S.i][1][S.j]:null,j=S.j;S.i=S.j=null;if(d)S.x=S.g+","+j;ve();toi(".dv2-bg");return}
  if(D.dv2r!=null){S.ser=D.dv2r;const L=pg.querySelector(".dv2-ds-ds");if(!L){ve();return}
   b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
   L.innerHTML=dsMay();L.scrollTop=0;return}
  if(D.dv2m!=null){S.mi=+D.dv2m;S.mo=0;S.ds=0;S.x=null;datSt();const d=S.i!=null?DV[S.i][1][S.j]:null,j=S.j;S.i=S.j=null;ve();toi(".dv2-bg");if(d){if(!chiTiet(d)){S.x=S.g+","+j;ve()}}return}});
 /* bảng giá chi tiết đóng lại: vẫn đứng ở trang Dịch vụ */
 document.addEventListener("close",e=>{if(!pg.hidden&&e.target?.tagName==="DIALOG")setTimeout(()=>{if(!pg.hidden)H.classList.add("co-o","co-trang","co-dv")},0)},true);
 const mo=(i,j,hang)=>{const moi=pg.hidden;
  if(hang&&BR[hang]){S.b=hang;S.ser=dsSer(hang)[0]||null;S.mi=S.ser?null:-1}
  else if(moi&&!S.b&&typeof st!=="undefined"&&st.chon&&BR[st.b]){S.b=st.b;S.ser=st.ser;S.mi=st.mi}
  if(!S.b){S.b="iphone";S.ser=dsSer("iphone")[0]||null;S.mi=null}
  window.__dongTrang?.(1);window.__dongThu?.(1);const mn=$q("#mnDv");if(mn?.open)mn.close();
  S.mo=0;S.ds=0;S.x=null;let d=null;
  if(i!=null&&j!=null&&DV[i]?.[1]?.[j]){S.g=i;d=DV[i][1][j]}
  pg.hidden=false;pg.classList.remove("san");ve();pg.scrollTop=0;H.classList.add("co-o","co-trang","co-dv");
  if(/^#(dich-vu|mua-may)$/.test(location.hash))history.replaceState({trang:"dv",dv:0},"","#dich-vu");else{history.pushState({trang:"dv",dv:0},"","#dich-vu");S.push=1}
  if(d)bam(d,j);
  window.__datTab?.()};
 addEventListener("keydown",e=>{if(e.key==="Escape"&&S.ds&&!pg.hidden){S.ds=0;S.i=S.j=null;ve()}});
 const dong=lui=>{if(pg.hidden)return;pg.hidden=true;pg.__h=null;setTimeout(()=>{if(pg.hidden&&!pg.__h)dungSan()},450);H.classList.remove("co-dv");S.mo=0;S.x=null;S.ds=0;
  if($q("#trangMua")?.hidden!==false)H.classList.remove("co-trang");if(!$q("dialog[open]"))H.classList.remove("co-o");
  if(location.hash==="#dich-vu"){if(!lui&&S.push){S.push=0;history.back()}else{history.replaceState(null,"",location.pathname+location.search);S.push=0}}
  S.day=0;window.__datTab?.()};
 addEventListener("popstate",()=>{if(location.hash!=="#dich-vu"&&!pg.hidden)dong(1)});
 /* 28/12 anh Hiếu: bấm Dịch vụ phải mở mượt như app. Lúc trang chủ rảnh thì dựng sẵn trang Dịch vụ, đặt ngoài màn hình (đã tính kiểu, dàn trang xong).
    Bấm mở chỉ còn kéo trang vào, không phải dựng 600 phần tử ngay lúc bấm */
 const dungSan=()=>{if(!pg.hidden||pg.__h)return;const S0={...S};const moi=1;
  if(!S.b&&typeof st!=="undefined"&&st.chon&&BR[st.b]){S.b=st.b;S.ser=st.ser;S.mi=st.mi}if(!S.b){S.b="iphone";S.ser=dsSer("iphone")[0]||null;S.mi=null}S.mo=0;S.ds=0;S.x=null;
  let h="";try{h=ve0()}catch(e){}for(const k of Object.keys(S))if(!(k in S0))delete S[k];Object.assign(S,S0);if(!h)return;pg.innerHTML=h;pg.__h=h;pg.classList.add("san")};
 const ranhRoi=f=>("requestIdleCallback" in window)?requestIdleCallback(f,{timeout:4000}):setTimeout(f,1200);
 addEventListener("load",()=>setTimeout(()=>ranhRoi(dungSan),2500),{once:true});
 window.__moDv=mo;window.__dongDv=dong;window.__dvMo=()=>!pg.hidden;
 /* tìm kiếm "sac xsm", "man 16prm": mở thẳng trang Dịch vụ đúng máy, bật bảng giá chi tiết của đúng dịch vụ */
 window.__dvMay=(b,ser,mi,i,j)=>{if(!BR[b]||!DV[i]?.[1]?.[j])return false;S.b=b;S.ser=ser;S.mi=mi;S.ds=0;S.i=S.j=null;mo(i,j);return true};
})();

/* 28/12: TRANG THU MUA RIÊNG (anh Hiếu: tab Thu mua cũng là trang riêng, giữ nguyên kết cấu cũ). Mở thì đưa nguyên phần #thu-mua vào trang riêng, đóng thì trả về chỗ cũ ở trang chủ. */
(()=>{
 const H=document.documentElement,sec=document.getElementById("thu-mua");if(!sec||typeof setMode!=="function")return;
 const pg=document.createElement("div");pg.id="trangThu";pg.hidden=true;pg.setAttribute("role","region");pg.setAttribute("aria-label","Thu mua máy cũ, máy hư");
 pg.innerHTML=`<header class="tm2-dau"><button type="button" class="tm2-ve" data-thu="dong" aria-label="Về trang chủ">‹</button><h1>Thu mua</h1><span class="tm2-logo"><img src="logo-mark.webp" alt=""> Trung Hieu Store</span></header><div class="thu2-than"></div>`;
 document.body.appendChild(pg);const than=pg.querySelector(".thu2-than"),cho=document.createComment("cho-thu-mua");let push=0;
 const mo=()=>{window.__dongDv?.(1);window.__dongTrang?.(1);const m=document.getElementById("mnDv");if(m?.open)m.close();
  if(!sec.parentNode||sec.parentNode!==than){sec.before(cho);than.appendChild(sec)}
  setMode("mua");pg.hidden=false;pg.scrollTop=0;H.classList.add("co-o","co-trang","co-thu");
  if(/^#(dich-vu|mua-may|thu-mua)$/.test(location.hash))history.replaceState({trang:"thu"},"","#thu-mua");else{history.pushState({trang:"thu"},"","#thu-mua");push=1}
  window.__datTab?.()};
 const dong=lui=>{if(pg.hidden)return;pg.hidden=true;if(cho.parentNode){cho.replaceWith(sec)}setMode("sua");H.classList.remove("co-thu");
  if(document.getElementById("trangMua")?.hidden!==false&&document.getElementById("trangDv")?.hidden!==false)H.classList.remove("co-trang");if(!document.querySelector("dialog[open]"))H.classList.remove("co-o");
  if(location.hash==="#thu-mua"){if(!lui&&push){push=0;history.back()}else{history.replaceState(null,"",location.pathname+location.search);push=0}}
  window.__datTab?.()};
 pg.addEventListener("click",e=>{if(e.target.closest('[data-thu="dong"]'))dong()});
 addEventListener("popstate",()=>{if(location.hash!=="#thu-mua"&&!pg.hidden)dong(1)});
 /* trong trang Thu mua: các bước tự cuộn tới bước kế thì cuộn trong trang này, không cuộn trang chủ */
 const g0=glide;glide=(t,...a)=>{if(!pg.hidden&&t&&pg.contains(t)){const r=t.getBoundingClientRect(),q=pg.getBoundingClientRect();pg.scrollTo({top:Math.max(0,pg.scrollTop+r.top-q.top-64),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return}return g0(t,...a)};
 document.addEventListener("close",e=>{if(!pg.hidden&&e.target?.tagName==="DIALOG")setTimeout(()=>{if(!pg.hidden)H.classList.add("co-o","co-trang","co-thu")},0)},true);
 window.__moThu=mo;window.__dongThu=dong;window.__thuMo=()=>!pg.hidden;
})();

/* 28/12: TÌM KIẾM ĐƯA KHÁCH TỚI ĐÍCH (anh Hiếu: gõ "sach xsm" là ra luôn bảng giá chân sạc XS Max).
   Kết quả có đủ máy + dịch vụ thì bấm vào mở thẳng bảng giá chi tiết của đúng dịch vụ cho đúng máy. */
(()=>{
 try{if(typeof TYPO!=="undefined"&&Array.isArray(TYPO))TYPO.unshift(
  [/\b(sach|sac\s?s|sacc|sạc)\b/g,"sac"],[/\bchan s(ach|at)\b/g,"chan sac"],
  [/\b(thay )?(mat kinh|kinh mat truoc|kinh truoc|be kinh|vo kinh|nut kinh)\b/g," ep kinh "],
  [/\b(be|vo|nut|soc|liet) man( hinh)?\b/g," man hinh "],
  [/\b(cam|camera) (sau|truoc)\b/g,m=>m],[/\b(may anh|camra sau)\b/g,"camera"],
  [/\b(pjn|pinh|pịn|bin)\b/g,"pin"],[/\b(faiz|feid|fe ai di)\b/g,"face id"]);}catch(e){}
 if(typeof gsGo!=="function")return;const g0=gsGo,X=window.__DVx;
 const tim=x=>{if(!X)return null;const s=x.s==="camung"?"epkinh":x.s;let gi=-1,gj=-1;
  X.DV.forEach((g,i)=>g[1].forEach((d,j)=>{if(d[1]!==s)return;if(gi<0||(x.tn&&d[3]?.test?.(x.tn)&&!(x.tn&&X.DV[gi][1][gj][3]?.test?.(x.tn)))){gi=i;gj=j}}));
  return gi<0?null:[gi,gj]};
 window.gsGo=gsGo=function(x){try{if(x&&!x.info&&!x.go&&x.b&&x.s&&x.s!=="mua"&&x.xac==null&&window.__dvMay){const k=tim(x);
   if(k){const box=document.getElementById("gsRes"),q=document.getElementById("gq");if(box)box.hidden=true;q?.blur();try{window.gsFocusOff&&window.gsFocusOff()}catch(e){}
    if(window.__dvMay(x.b,x.ser,x.mi,k[0],k[1]))return}}}catch(e){}
  return g0(x)};
})();

/* 28/12: bấm Trang chủ (thanh dưới, menu 3 gạch, logo ở đầu trang riêng) là về trang chủ như vừa mở web: lên đầu trang, đóng mọi bảng, bỏ lựa chọn tạm. Không chạy lại màn mở */
(()=>{const ve=()=>{try{sessionStorage.setItem("boIntro","1")}catch(e){}try{history.scrollRestoration="manual"}catch(e){}location.replace(location.origin+location.pathname)};
 window.__veNha=ve;
 /* 28/12 anh Hiếu: bấm Trang chủ thì về đúng chỗ "Tất cả dịch vụ trong tìm kiếm" nằm ngay dưới thanh logo, không phải tận đầu trang. Ảnh tải xong làm trang dài ra thì canh lại, khách chạm tay là thôi */
 if(window.__veNhaCho){try{history.scrollRestoration="manual"}catch(e){}let thoi=0;
  const toi=()=>{if(thoi)return;const g=document.getElementById("gs"),m=document.getElementById("minihead");if(!g)return;const y=Math.max(0,Math.round(g.getBoundingClientRect().top+scrollY-(m?m.offsetHeight:0)-2));if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:"instant"})};
  ["touchstart","wheel","keydown"].forEach(k=>addEventListener(k,()=>{thoi=1},{once:true,passive:true,capture:true}));
  toi();requestAnimationFrame(toi);setTimeout(toi,120);addEventListener("load",()=>{toi();setTimeout(toi,350);setTimeout(()=>{toi();thoi=1},1200)},{once:true})}
 document.addEventListener("click",e=>{const b=e.target.closest?.('nav.thanh [data-tb="nha"],[data-go="nha"],[data-mc="nha"],.tm2-logo');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(b.matches("[data-mc]"))window.__dongMc?.();if(window.__veNhaMem?.(b.matches('nav.thanh [data-tb]')?b:document.querySelector('nav.thanh [data-tb="nha"]')))return;ve()},true)})();

/* 28/12 hiệu năng: đánh dấu body đang lướt (cả trang chính lẫn các trang riêng) để các hiệu ứng lặp nghỉ, dừng tay 0,3 giây thì bỏ dấu */
(()=>{const b=document.body;let t=0,on=0;const tat=()=>{on=0;b.classList.remove("dang-luot")};
 addEventListener("scroll",()=>{if(!on){on=1;b.classList.add("dang-luot")}clearTimeout(t);t=setTimeout(tat,300)},{passive:true,capture:true})})();

/* 28/12 anh Hiếu: "như mở app iPhone, bung app ra", "bấm liên tục đi lại vẫn mất hiệu ứng".
   Bấm Dịch vụ, Thu mua, Giá tận kho, Phụ kiện: trang phóng ra từ đúng ô vừa bấm, kể cả đổi qua lại giữa các trang hay giữa Giá tận kho và Phụ kiện (cùng một trang).
   Đang có trang mở mà bấm Trang chủ: trang thu nhỏ về ô Trang chủ rồi đóng, trang chủ đứng sẵn ở ô tìm kiếm (không tải lại).
   Bấm dồn dập: hiệu ứng đang chạy bị cắt ngang, hiệu ứng mới chạy từ ô vừa bấm. Chỉ transform, opacity */
(()=>{const nav=document.querySelector("nav.thanh"),H=document.documentElement;if(!nav||!Element.prototype.animate)return;const nhe=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const TR=()=>["trangDv","trangThu","trangMua"].map(id=>document.getElementById(id)).filter(Boolean);
 const trangMo=()=>TR().find(e=>!e.hidden);
 const tamO=b=>{const r=b.getBoundingClientRect();return{x:Math.round(r.left+r.width/2-innerWidth/2),y:Math.round(r.top+r.height/2-innerHeight/2)}};
 const cat=()=>{for(const e of TR())for(const a of e.getAnimations())if(a.id==="zoom"||a.id==="thu")a.cancel()};
 let phien=0,tabCu=null;
 /* 28/12 anh Hiếu "vẫn bị nháy": chỗ cũ (trang chủ hoặc trang đang mở) đứng yên phía sau tới khi trang mới bung ra phủ kín, rồi mới ẩn; không còn khung trống */
 let giu=null;const thaGiu=()=>{H.classList.remove("dang-bung");if(giu){giu.classList.remove("dang-ra");giu=null}};
 const bung=(pg,g,p0)=>{cat();thaGiu();pg.classList.add("da-zoom");if(nhe)return;pg.classList.add("zoom-vao");
  /* cùng một trang đổi nội dung (Giá tận kho <-> Phụ kiện): nội dung cũ đã thay, nên không phóng từ nhỏ (sẽ lộ nền trống), chỉ trượt nhẹ từ phía ô vừa bấm */
  if(p0===pg){const a=pg.animate([{transform:`translate3d(${Math.round(g.x*.12)}px,18px,0) scale(.97)`,opacity:.55},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.2,.85,.25,1)"});a.id="zoom";a.onfinish=a.oncancel=()=>{if(!pg.getAnimations().some(x=>x.id==="zoom"&&x!==a))pg.classList.remove("zoom-vao")};return}
  if(!p0)H.classList.add("dang-bung");else if(p0!==pg&&p0.hidden){giu=p0;p0.classList.add("dang-ra")}
  const a=pg.animate([{transform:`translate3d(${g.x}px,${g.y}px,0) scale(.1)`,opacity:0},{opacity:1,offset:.3},{transform:"none",opacity:1}],{duration:420,easing:"cubic-bezier(.2,.85,.25,1)"});a.id="zoom";
  a.onfinish=a.oncancel=()=>{if(!pg.getAnimations().some(x=>x.id==="zoom"&&x!==a)){pg.classList.remove("zoom-vao");thaGiu()}}};
 /* chạy sau khi trang đã mở xong (các xử lý bấm khác chạy trước) */
 nav.addEventListener("click",e=>{const b=e.target.closest("[data-tb]");if(!b)return;const k=b.dataset.tb;if(!/^(dv|ban|mua|pk)$/.test(k))return;cat();const g=tamO(b),p0=trangMo(),cu=tabCu;phien++;
  /* khung hình kế tiếp (trước khi vẽ), không dùng setTimeout: setTimeout có thể chạy sau một khung đã vẽ trang mới to đủ rồi mới thu về nhỏ, gây nháy */
  requestAnimationFrame(()=>{const p=trangMo();if(!p)return;tabCu=k;if(p===p0&&cu===k)return;bung(p,g,p0)})},true);
 /* mở trang từ chỗ khác (menu 3 gạch): bung ra từ dòng vừa bấm */
 window.__bungTu=(b,p0)=>{const g=b?tamO(b):{x:0,y:0};phien++;requestAnimationFrame(()=>{const p=trangMo();if(p){tabCu=null;bung(p,g,p0)}})};
 /* về trang chủ có hiệu ứng: dùng ở nút Trang chủ khi đang có trang mở */
 const veToi=()=>{const g=document.getElementById("gs"),m=document.getElementById("minihead");if(!g)return;const y=Math.max(0,Math.round(g.getBoundingClientRect().top+scrollY-(m?m.offsetHeight:0)-2));scrollTo({top:y,behavior:"instant"})};
 const dongHet=()=>{window.__dongDv?.(1);window.__dongThu?.(1);window.__dongTrang?.(1);tabCu=null;window.__datTab?.()};
 window.__veNhaMem=b=>{const p=trangMo();if(!p)return false;cat();thaGiu();tabCu=null;const ph=++phien,g=b?tamO(b):{x:0,y:Math.round(innerHeight/2)};
  H.classList.remove("co-trang");veToi();
  if(nhe){dongHet();return true}
  const a=p.animate([{transform:"none",opacity:1},{opacity:1,offset:.6},{transform:`translate3d(${g.x}px,${g.y}px,0) scale(.1)`,opacity:0}],{duration:320,easing:"cubic-bezier(.45,0,.7,.4)",fill:"forwards"});a.id="thu";
  a.onfinish=()=>{if(ph!==phien)return;dongHet();a.cancel();requestAnimationFrame(veToi)};
  /* đang thu nhỏ mà khách bấm sang ô khác: ô mới tự mở trang của nó, chỉ cần trả lại lớp che trang chủ nếu trang cũ vẫn mở */
  a.oncancel=()=>{if(ph!==phien&&trangMo())H.classList.add("co-trang")};return true};
})();

/* 30/12: nút Nhắn Zalo ở trang từng máy: chép sẵn tên máy, dung lượng, màu, giá để khách dán vào Zalo (Zalo không nhận chữ điền sẵn qua đường dẫn) */
document.addEventListener("click",e=>{const a=e.target.closest("[data-zl-tin]");if(!a)return;const tin=a.dataset.zlTin,g=a.closest(".tm2-tt")?.querySelector(".tm2-lh-g");
 const xong=()=>{if(g){g.textContent="Đã chép tên máy và giá, mở Zalo rồi dán vào tin nhắn nhé.";g.classList.add("ok")}};
 try{if(navigator.clipboard?.writeText){navigator.clipboard.writeText(tin).then(xong,()=>{});}else{const t=document.createElement("textarea");t.value=tin;t.setAttribute("readonly","");t.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();xong()}}catch(er){}},true);
