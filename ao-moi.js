/* Áo mới trắng xanh (25/12/2026): đầu trang thay pin 3D theo từng lướt, khối bung linh kiện, bấm món nào chạy tới giá món đó.
   Nội dung, giá, cách chọn máy vẫn dùng mã cũ trong index.html (st, renderFrom, glide...). */
(()=>{
const el=document.documentElement,cham=matchMedia("(hover:none) and (pointer:coarse)").matches,V=window.AOV||"";
const kep=(x,a,b)=>Math.min(b,Math.max(a,x)),hen=ms=>new Promise(r=>setTimeout(r,ms));
let snapOff=0;const nhaSnap=(ms=1800)=>{snapOff=performance.now()+ms;el.classList.remove("snap")};
/* chạy tới đâu bằng mã thì tạm thả nấc dừng */
{const g=glide;glide=(...a)=>{nhaSnap(1700);g(...a)}}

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
const bs=$("bung"),bh=$("bungHop"),DUNG=[0,.36,.67,1],MONG={man:"man",face:"faceid",cam:"cam",main:"main",pin:"pin",rung:"loa",loa:"loa",sac:"sac",lung:"lung"},CHI=["man","face","cam","main","pin","rung","loa","sac","lung"];
let nhanh=0;let K=null,DL=null,dang=0,bp=0,bn=0,maNay="",bt0=0;
const maCua=()=>{if(!DL||BR[st.b].kind!=="ip"||st.b!=="iphone"||!st.pick||st.mi<0)return"";const n=model().n;return Object.keys(DL).find(k=>DL[k].ten===n)||""};
const hienBung=()=>!bh.hidden&&!document.body.classList.contains("mua");
/* mỗi lướt một chặng: máy nguyên, bung ra, chiếu giá, xếp thành ô. Từng chặng tự chạy theo thời gian */
const tienDo=()=>{const t=performance.now(),dt=Math.min(.05,(t-bt0)/1000);bt0=t;const d=DUNG[bn]-bp;if(d){const toc=(performance.now()<nhanh?.85:.36)*Math.max(1,Math.abs(d)/.36);bp=Math.abs(d)<=toc*dt?DUNG[bn]:bp+Math.sign(d)*toc*dt}return bp};
window.DAT_BUNG=(n)=>{bn=n;bp=DUNG[n]};
const doiMay=async()=>{const ma=maCua(),cu=bh.hidden;bh.hidden=!ma;if(cu!==bh.hidden)xin();if(!ma||ma===maNay)return;maNay=ma;if(K&&dang===2)await K.may(ma);else if(!dang&&gan)moBung()};
let gan=0;
const moBung=async()=>{if(dang||!maNay)return;dang=1;const ma=maNay;try{K=await(await import("./bung/bung.js"+V)).default(bs,ma,{gia:window.GIA_SUA||{},tienDo});dang=2;window.K=K;if(maNay!==ma)await K.may(maNay)}catch(e){console.warn("bung",e);dang=3;bh.hidden=true}};
import("./bung/du-lieu.js"+V).then(m=>{DL=m.default;doiMay();new IntersectionObserver(e=>{if(e[0].isIntersecting){gan=1;moBung()}},{rootMargin:"120% 0px"}).observe($("s2"))}).catch(()=>{});
{const f=renderFrom;renderFrom=l=>{f(l);doiMay()}}
{const f=setMode;setMode=(...a)=>{f(...a);xin()}}
const chonMon=m=>{st.s=MONG[m];if(!services(st.b,model()).includes(st.s))st.s="cam";st.t=0;
  if(st.s!=="faceid"){const re=m==="loa"?/loa ngoài/i:m==="rung"?/loa trong/i:m==="face"?/camera trước/i:null,i=re?types(st.b,model(),st.s).findIndex(t=>re.test(t.n)):0;if(i>0)st.t=i}
  document.querySelectorAll(".svc").forEach(x=>x.setAttribute("aria-pressed",x.dataset.s===st.s));$("svcs").classList.add("done");renderFrom(3)};
bs.addEventListener("click",e=>{const li=e.target.closest(".bung-o li");if(!li||bn<3)return;chonMon(CHI[[...li.parentNode.children].indexOf(li)]);glide($("s4"),-60)});
/* bấm một dịch vụ: tự lướt qua cảnh bung máy rồi tới bảng giá món đó. Khách chạm màn hình thì dừng, để khách tự lướt */
let phim=0;const dungPhim=()=>{phim++};["wheel","touchstart","keydown"].forEach(v=>addEventListener(v,dungPhim,{passive:true}));
const chayPhim=async s=>{const id=++phim,con=()=>id===phim;nhaSnap(9000);nhanh=performance.now()+9000;const cho=performance.now()+2500;gan=1;moBung();
  await hen(80);while(con()&&(dang!==2)&&performance.now()<cho)await hen(80);if(!con())return;
  if(dang!==2||!hienBung()||!motionOK){glide($("s4"),-60);return}
  glideId++;const lan=(a,b,ms)=>new Promise(r=>{const t0=performance.now(),f=t=>{if(!con())return r();const k=kep((t-t0)/ms,0,1);scrollTo(0,a+(b-a)*(k*k*(3-2*k)));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  const dau=bh.getBoundingClientRect().top+scrollY,buoc=innerHeight*BUOC;await lan(scrollY,dau,500);
  for(let i=1;i<4&&con();i++){await lan(dau+buoc*(i-1),dau+buoc*i,220);const het=performance.now()+1500;while(con()&&bp<DUNG[i]-.001&&performance.now()<het)await hen(30)}
  const li=bs.querySelectorAll(".bung-o li")[CHI.findIndex(k=>MONG[k]===s)];if(li&&con()){li.classList.add("chon");await hen(420);setTimeout(()=>li.classList.remove("chon"),900)}
  if(con())glide($("s4"),-60);nhanh=0};
$("svcs").addEventListener("click",e=>{const t=e.target.closest(".svc");if(!t)return;e.stopImmediatePropagation();st.s=t.dataset.s;st.t=0;$("svcs").classList.add("done");document.querySelectorAll(".svc").forEach(x=>x.setAttribute("aria-pressed",x===t));renderFrom(3);
  CHI.some(k=>MONG[k]===st.s)&&hienBung()?chayPhim(st.s):setTimeout(()=>glide($("s4"),-60),350)},true);

/* ===== Lướt: chọn cảnh + nấc dừng ===== */
let tk=0,nghiS=0;
const luot=()=>{tk=0;const y=scrollY,H=innerHeight,hv=stage.offsetHeight||H,b=hv*BUOC;
  if(!heroLite){const ut=y/b;let n=Math.max(0,step);while(n<CUOI&&ut>n+.35)n++;while(n>0&&ut<n-.65)n--;if(y<hero.offsetHeight+H)datCanh(n)}
  $("minihead").classList.toggle("show",step>0||y>hv*.5);
  document.body.classList.toggle("o-dau0",y<hero.offsetHeight-H*.35);document.body.classList.toggle("o-dau",!heroLite&&y>b*.4&&y<hero.offsetHeight-H*.35);
  let trong=false,vung=!heroLite&&y<hero.offsetHeight-4;
  if(hienBung()){const t=bh.getBoundingClientRect().top,cao=bh.offsetHeight,u=-t/(H*BUOC);trong=t<H*.4&&t+cao>H*.45;while(bn<3&&u>bn+.35)bn++;while(bn>0&&u<bn-.65)bn--;vung=vung||(t<H*.22&&t+cao>4)}
  document.body.classList.toggle("trong-bung",trong);
  const sn=cham&&motionOK&&vung&&performance.now()>snapOff;if(sn!==el.classList.contains("snap"))el.classList.toggle("snap",sn)};
const xin=()=>{if(!tk)tk=requestAnimationFrame(luot)};
addEventListener("scroll",xin,{passive:true});addEventListener("resize",()=>{datAnh();xin()});
$("sskip").addEventListener("click",()=>glide($("gs"),-60));
datCanh(0);datAnh();luot();
if(!heroLite){if(document.readyState==="complete")mo3d();else addEventListener("load",mo3d)}
})();
