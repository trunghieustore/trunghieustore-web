/* Áo mới trắng xanh (25/12/2026): đầu trang thay pin 3D theo từng lướt, khối bung linh kiện, bấm món nào chạy tới giá món đó.
   Nội dung, giá, cách chọn máy vẫn dùng mã cũ trong index.html (st, renderFrom, glide...). */
(()=>{
const el=document.documentElement,cham=matchMedia("(hover:none) and (pointer:coarse)").matches,V="?v=29";
const kep=(x,a,b)=>Math.min(b,Math.max(a,x)),hen=ms=>new Promise(r=>setTimeout(r,ms));
let snapOff=0,san=0;const nhaSnap=(ms=1800)=>{san=0;snapOff=performance.now()+ms;el.classList.remove("snap");datNac(null)};
/* chạy tới đâu bằng mã thì tạm thả nấc dừng */
{const g=glide;glide=(t,...a)=>{if(CHO&&st.chon&&t===$("s3"))return moDv(CHO);if(!st.chon&&(t===$("s3")||t===$("s4")||t===$("result")))t=$("s2");if(coBung()){if(t===$("s4")||t===$("result"))return moMon();if(t===$("s3"))return chayBung()}nhaSnap(1000);const n=cham&&nacCua(t);if(n!=null)a=[n-t.getBoundingClientRect().top-scrollY];g(t,...a)}}
/* màn mở giọt nước nằm ở mo-man.js, chạy xong mới tải phần 3D. File đó không tải được thì gỡ màn mở ngay */
const logoXong=Promise.resolve(window.MOMAN).then(()=>{$("moMan")?.remove();el.classList.remove("dang-intro");el.classList.add("lg-on")});

/* ===== Đầu trang ===== */
const hero=$("hero"),stage=hero.querySelector(".stage"),cv=$("m3d"),anh=$("m3dAnh"),caps=[...$("scap").children],BUOC=.55,BD=.3,CUOI=6,NAN=7,DD=[0,3,7],DS=[0,3,6];let jd=0;/* BD: mỗi cảnh đầu trang chừng 0,3 màn hình, hai cú vuốt là thay pin xong */
const G=[[80,160,.70,.60,.725],[170,140,.97,.62,.56],[158,178,.97,.66,.56],[200,170,.98,.66,.56],[196,170,.98,.66,.56],[126,176,.94,.66,.56],[80,160,.9,.78,.525]];
let step=-1,M=null,tai3d=null;
/* ảnh đứng của từng cảnh: hiện ngay khi mở trang, thay bằng mô hình 3D khi tải xong (máy không chạy được 3D thì dùng luôn) */
const PX=[6,5.6471,5.3933,4.8,4.898,5.4545,6];
const datAnh=()=>{if(M||PH.dang)return;const W=stage.clientWidth,H=stage.clientHeight,i=Math.max(0,step),g=G[i],px=Math.min(W*g[2]/g[0],H*g[3]/g[1]),c=1200/PX[i]*px;
  const src=`may3d/canh-${i}.webp${V}`;if(anh.getAttribute("src")!==src)anh.src=src;anh.style.cssText=`width:${c}px;height:${c}px;left:${W/2-c/2}px;top:${H*g[4]-c/2}px`};
const datCanh=n=>{if(n===step)return;step=n;caps.forEach((c,i)=>c.classList.toggle("on",i===n-1));stage.dataset.canh=n;$("minihead").classList.toggle("show",n>0||scrollY>hero.offsetHeight*.9);M?M.toi(n):(PH.toi(n),datAnh())};
/* Phim các cảnh tháo máy, thay pin: chụp sẵn từ chính mô hình 3D (may3d/doan-1..6.bin, khoảng 30 khung mỗi giây, số khung từng đoạn: KH). Mở trang là lướt xem được ngay,
   mô hình 3D tải xong thì thay vào. Máy hết bộ nhớ, không chạy được 3D thì vẫn còn phim này */
const PH={s:0,dich:0,dang:0,cu:0,kho:{},goi:{},GIAY:[.9,.9,1.33,1.27,.97,1.07],KH:[27,27,40,38,29,32],cv:document.createElement("canvas"),
  /* tải về ngay từ đầu, nhưng đợi màn mở xong mới giải mã ảnh để giọt nước rơi không bị khựng */
  lay(i){return this.goi[i]??=fetch(`may3d/doan-${i}.bin?v=2`).then(r=>r.arrayBuffer()).catch(e=>{delete this.goi[i];throw e})},
  tai(i){return this.kho[i]??=(async()=>{const b=await this.lay(i);await logoXong;delete this.goi[i];const d=new DataView(b),o=[],N=this.KH[i-1];let p=N*4;for(let k=0;k<N;k++){const n=d.getUint32(k*4,true);o.push(new Blob([new Uint8Array(b,p,n)],{type:"image/webp"}));p+=n}
    this.kho[i].anh=await Promise.all(o.map(async x=>{const m=new Image;m.src=URL.createObjectURL(x);await m.decode().catch(()=>{});return m}))})().catch(()=>{this.kho[i]=null})},
  async taiHet(){(async()=>{for(let i=1;i<7;i++)await this.lay(i)})().catch(()=>{});for(let i=1;i<7;i++)await this.tai(i)},
  toi(n){this.dich=n;if(!this.dang&&this.s!==n){this.dang=1;this.cu=0;requestAnimationFrame(t=>this.chay(t))}},
  ve(){const s=this.s,i=Math.min(5,Math.floor(s-1e-6<0?0:s-1e-6)),f=s-i,m=this.kho[i+1]?.anh?.[Math.max(0,Math.min(this.KH[i]-1,Math.round(f*this.KH[i])-1))];if(!m?.naturalWidth)return false;
    const W=stage.clientWidth,H=stage.clientHeight,e=f*f*(3-2*f),c=j=>{const g=G[j];return Math.log(1200/PX[j]*Math.min(W*g[2]/g[0],H*g[3]/g[1]))},k=Math.exp(c(i)+(c(i+1)-c(i))*e),y=H*(G[i][4]+(G[i+1][4]-G[i][4])*e),r=Math.min(2,devicePixelRatio||1),v=this.cv,x=v.getContext("2d");
    /* kích thước: khung phim chụp ở tỉ lệ nội suy theo log, giống hệt máy quay của mô hình */
    if(v.width!==Math.round(W*r)||v.height!==Math.round(H*r)){v.width=Math.round(W*r);v.height=Math.round(H*r)}x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);x.drawImage(m,W/2-k/2,y-k/2,k,k);return true},
  chay(t){const dt=Math.min(.05,this.cu?(t-this.cu)/1000:.016);this.cu=t;const d=this.dich-this.s;
    if(d&&!M){const i=Math.min(5,Math.max(0,d>0?Math.floor(this.s+1e-6):Math.ceil(this.s-1e-6)-1)),b=dt/this.GIAY[i]*Math.max(1,Math.abs(d)*.9);this.s=Math.abs(d)<=b?this.dich:this.s+Math.sign(d)*b;
      const ok=this.s>0&&this.ve();if(!ok)this.s=this.s>0&&!this.kho[Math.ceil(this.s)]?.anh?this.dich:this.s;stage.classList.toggle("co-phim",ok);if(this.s!==this.dich)return requestAnimationFrame(t=>this.chay(t))}
    /* tới nơi: hiện ảnh nét của cảnh đó rồi mới cất phim */
    this.dang=0;this.s=this.dich;if(M){stage.classList.remove("co-phim");return}datAnh();anh.decode().catch(()=>{}).then(()=>{if(!this.dang)stage.classList.remove("co-phim")})}};
window.PH=PH;PH.cv.id="m3dP";PH.cv.setAttribute("aria-hidden","true");anh.after(PH.cv);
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
/* chờ khách ngừng lướt rồi mới làm việc nặng, để không khựng giữa cú vuốt */
let choHet=0;const ranh=async()=>{while(choHet<5000&&(PH.dang||performance.now()-luotLuc<200)){await hen(60);choHet+=60}};
const mo3d=async()=>{if(heroLite)return;for(let i=1;i<7;i++)new Image().src=`may3d/canh-${i}.webp${V}`;try{
  const[mod,nen,logo,chu]=await Promise.all([import("./may3d/may3d.js?v=2"),taiAnh("may3d/tex/front_on.jpg"),taiAnh("logo-mark.png"),taiAnh("logo-text.png"),document.fonts?.ready]);
  const N=[["TrungHieuStore","bây giờ","Máy của bạn đã sửa xong ✓"],["Quà tặng","5 phút trước","Tặng cường lực cho mọi dịch vụ."],["Đang sửa","20 phút trước","Sửa trước mặt khách, lấy liền 30–45 phút."],["Báo giá","28 phút trước","Thay pin iPhone 11: 550k, bảo hành 12 tháng."],["Đã nhận máy","30 phút trước","Kiểm tra miễn phí, báo giá trước rồi mới sửa."]];
  const X=[["TrungHieuStore","bây giờ","Máy của bạn đã sửa xong ✓"],["Pin mới","bây giờ","Pin nguyên quả, bảo hành 12 tháng, lỗi là đổi."],["Quà tặng","bây giờ","Tặng cường lực cho mọi dịch vụ."]];
  const m=await mod.default(cv,{manDau:manKhoa(nen,logo,chu,N),manCuoi:manKhoa(nen,logo,chu,X,1),ranh});
  choHet=0;await ranh();M=m;M.toi(Math.max(0,step),1);stage.classList.add("co3d");window.MAY=M;
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();M=null;PH.s=PH.dich=Math.max(0,step);stage.classList.remove("co3d");datAnh()});
  cv.addEventListener("webglcontextrestored",()=>{M=m;M.toi(Math.max(0,step),1);stage.classList.add("co3d")});
  new IntersectionObserver(e=>{if(!x3.open)m.nghi(!e[e.length-1].isIntersecting)},{rootMargin:"30% 0px"}).observe(stage);
}catch(e){console.warn("3D",e)}};

/* ===== Khối bung linh kiện ===== */
const bs=$("bung"),bh=$("bungHop"),DUNG=[0,.67,1],MA_BENH=[[/^XS?( Max)?$/,"x"],[/^XR$|^SE/,"xr"],[/^11/,"11"],[/^12/,"12"],[/^1[34]/,"14"],[/^15/,"15"],[/^16 Pro/,"16p"],[/^1[67]e/,"16e"],[/^17 Pro|^18/,"17p"],[/^Air/,"air"],[/^1[67]/,"16"]];
let K=null,DL=null,dang=0,bp=0,bn=0,maNay="",bt0=0;
/* hãng của đời máy: Android ghi hẳn hãng trong bảng dữ liệu */
const hangMa=ma=>DL?.[ma]?.hang||(ma.startsWith("ipad")?"ipad":"iphone");
const maCua=()=>{if(!DL||!st.chon||st.mi<0)return"";const n=model().n;return Object.keys(DL).find(k=>DL[k].ten===n&&hangMa(k)===st.b)||""};
const coBung=()=>!!maCua()&&!bh.hidden&&!document.body.classList.contains("mua");
const hienBung=()=>!bh.hidden&&!document.body.classList.contains("mua");
/* mỗi lướt một chặng: máy nguyên, bung ra kèm giá. từng món bay vào ô thành bảng giá. Lướt lên thì gom lại đúng như vậy. Từng chặng tự chạy theo thời gian */
const tienDo=()=>{if(el.classList.contains("co-o")){bt0=performance.now();return bp}const t=performance.now(),dt=Math.min(.05,(t-bt0)/1000);bt0=t;const d=DUNG[bn]-bp;if(d){const toc=(bp<.36?.17:bp<(d>0?.67:.68)?.21:.206)*(d<0?1.7:1);bp=Math.abs(d)<=toc*dt?DUNG[bn]:bp+Math.sign(d)*toc*dt}return bp};
window.DAT_BUNG=(n)=>{bn=n;bp=DUNG[n]};
const doiMay=async()=>{const ma=maCua(),cu=bh.hidden;bh.hidden=!ma;document.body.classList.toggle("co-bung",!!ma);veLoi(ma);if(cu!==bh.hidden)xin();if(dang===3){bh.hidden=true;document.body.classList.remove("co-bung");veLoi("");return}if(!ma||ma===maNay)return;maNay=ma;if(K&&dang===2)await K.may(ma);else if(!dang&&gan)moBung()};
let gan=0;
const moBung=async()=>{if(dang||!maNay)return;dang=1;const ma=maNay;try{const B=await import("./bung/bung.js"+V);giaAndroid(Object.fromEntries(Object.entries(B.DL).filter(([,x])=>x.hang)));K=await B.default(bs,ma,{gia:window.GIA_SUA||{},tienDo,nhom:nhomCua});dang=2;window.K=K;window.NHOM=nhomCua;if(maNay!==ma)await K.may(maNay)}catch(e){console.warn("bung",e);dang=3;bh.hidden=true;document.body.classList.remove("co-bung");veLoi("")}};
Promise.all([import("./bung/du-lieu.js"+V),import("./bung/anh-them.js"+V),import("./bung/du-lieu-ipad.js"+V),import("./bung/du-lieu-android.js"+V)]).then(([m,t,p,a])=>{DL={...m.default,...p.default,...a.default};CO={...t.default};for(const[k,x]of Object.entries(a.default)){CO[k]=x.co;if(x.kc)KC[k]=x.kc}giaAndroid(a.default);doiMay();new IntersectionObserver(e=>{if(e[0].isIntersecting){gan=1;moBung()}},{rootMargin:"120% 0px"}).observe($("s2"))}).catch(()=>{});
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
  o.face=m.fid&&FID[m.fid]?["Face ID","Lỗi hồng ngoại"].map((ten,i)=>{const p=FID[m.fid][1][i];return{ten,gia:p==null?"Liên hệ":"từ "+vnd(p)+"đ",s:"faceid",t:0,p,anh:d("face")}}):an?[M("cam",/camera trước/i,"Camera trước",d("face"))||{ten:"Camera trước",gia:"Liên hệ",s:"cam",t:0,p:null,mo:"Camera trước mờ, đen hình, chụp không được. Tiệm xem máy miễn phí rồi báo giá đúng đời.",anh:d("face")}]:ma==="iphone-duo"?[{ten:"Camera trước",gia:"Liên hệ",s:"cam",t:0,p:null,mo:"Camera trước mờ, đen hình, chụp không được. Tiệm xem máy miễn phí rồi báo giá đúng đời.",anh:d("face")}]:[o.cam[1]];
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
const veO=()=>{clearInterval(oT);if(!oN)return;const x=oN[oJ],ma=maCua(),r=$("result"),big=r.querySelector(".big");om.querySelector("h3").textContent=NHN[oG]||x.ten;
  r.querySelector("h3").textContent=x.ten;
  {const cu=r.querySelector(".lydo"),moi=lyDo(x.s,x.ten)||lyDo(x.s,types(st.b,model(),x.s)[x.t]?.n||"");if(cu&&moi)cu.outerHTML=moi}
  {const c=r.querySelector("#copyq"),l=r.querySelector(".lydo");if(c&&l)l.after(c);const d=r.querySelector(".rdesc"),f=r.querySelector(".facts");if(d&&f)f.before(d)}
  if(x.p!==undefined&&(oJ||x.s!=="faceid")){const p=r.querySelector(".price");p.classList.toggle("na",x.p==null);p.innerHTML=x.p==null?"Liên hệ báo giá":`<small>từ </small>${vnd(x.p)}<small> đ</small>`;const c=r.querySelector(".r-old");if(c&&x.p==null)c.remove();else if(c)c.innerHTML=`<s>${vnd(oldP(x.p,model().n+x.ten))} đ</s><b>Giảm ${offOf(x.p,model().n+x.ten)}%</b>`}
  if(x.mo){const d=r.querySelector(".rdesc");if(d)d.textContent=x.mo}
  if(x.kc)return veKc(big,ma);if(x.ek)return veEk(big,ma);
  const ds=x.mau?anhMau(ma,x.mau):x.anh?[x.anh,...(x.anh2?[x.anh2]:[])]:null;if(!ds)return;
  if(x.lk){big.className="big om-anh doi";big.innerHTML=`<figure><span><img src="${ds[0]}" alt="${model().n}"><img alt=""></span><figcaption>Máy của bạn</figcaption></figure><figure><span><img src="${x.lk}" alt="${x.ten} ${model().n}"></span><figcaption>${x.ten}</figcaption></figure>`}else{  big.className="big om-anh"+(x.kin?" kin":"");big.innerHTML=`<img src="${ds[0]}" alt="${x.ten} ${model().n}"><img alt="">`}
  if(ds.length>1&&motionOK){let i=0,f=0;const im=x.lk?big.querySelectorAll("figure:first-child img"):big.children;oT=setInterval(async()=>{i=(i+1)%ds.length;const n=im[1-f],c=im[f];n.src=ds[i];await n.decode().catch(()=>{});if(!x.mau&&!x.lk){n.style.transition="opacity .4s .2s";c.style.transition="opacity .22s"}n.style.opacity=1;c.style.opacity=0;f=1-f},2100)}};
{const f=renderResult;renderResult=p=>{f(p);if(oN){veO();if(om.open)vuaMan()}}}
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
  if(!om.open){than.append($("stage4"),$("result"));om.showModal();el.classList.add("co-o")}than.scrollTop=0;if(oN)vuaMan();bayVao(tu)};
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
if(motionOK)setInterval(async()=>{if(banPho||document.hidden||performance.now()-luotLuc<250)return;
  for(const h of[$("models"),$("tmM")])h.querySelectorAll("[data-may]:not([data-may=''],[data-xem])").forEach(b=>{b.dataset.xem=1;ioO.observe(b)});
  const o=[...hienO].filter(b=>b.isConnected||(hienO.delete(b),ioO.unobserve(b),0)).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);if(!o.length)return;banPho=1;
  for(const b of o){if(document.hidden||performance.now()-luotLuc<250)break;doiO(b);await hen(Math.min(150,1500/o.length))}banPho=0},2600);
addEventListener("scroll",()=>{luotLuc=performance.now()},{passive:true});

/* phần nào khuất màn hình thì cho hiệu ứng lặp của phần đó nghỉ: đây là chỗ ngốn máy nhất khi lướt */
{const io=new IntersectionObserver(e=>e.forEach(x=>x.target.classList.toggle("nghi",!x.isIntersecting)),{rootMargin:"60px 0px"});
  document.querySelectorAll("body>:not(script,style,link,dialog,main,.fabs,.updating),main>*,.gs>*").forEach(x=>{if(getComputedStyle(x).position!=="fixed")io.observe(x)});io.observe($("brandline"))}

/* ===== Lướt: chọn cảnh + nấc dừng ===== */
let tk=0,nghiS=0,vuotLen=false,tay=0,tDung=0;
/* mỗi cú vuốt lên chỉ lùi một chặng: bảng giá, rồi linh kiện bung, rồi máy nguyên. san là chặng thấp nhất cú vuốt này được lùi tới.
   Trang có lỡ trôi quá thì hình vẫn đứng ở chặng đó, trang dừng xong mới dời vị trí về cho khớp. Khối đang ghim nên dời không ai thấy */
const uBung=()=>-bh.getBoundingClientRect().top/(stage.offsetHeight*BUOC);
const veNac=()=>{if(tay||!san||el.classList.contains("co-o"))return;const u=uBung(),lech=u<bn-.12;if(!lech||!hienBung())return;
  el.classList.remove("snap");snapOff=performance.now()+(u<-.02?900:200);scrollTo({top:bh.getBoundingClientRect().top+scrollY+bn*stage.offsetHeight*BUOC,behavior:u<-.02?"smooth":"instant"})};
const luot=()=>{tk=0;if(el.classList.contains("co-o"))return;const y=scrollY,H=innerHeight,hv=stage.offsetHeight||H,b=hv*BUOC,bd=hv*BD;
  if(!heroLite){const ut=y/bd;/* ba nấc: máy nguyên, nhấc pin, xong. Chạm qua nấc là cảnh tự chạy hết chặng theo thời gian, lướt nhanh hay chậm đều như nhau */while(jd<2&&ut>DD[jd]+.35)jd++;while(jd>0&&ut<DD[jd]-.65)jd--;if(y<hero.offsetHeight+H)datCanh(DS[jd])}
  $("minihead").classList.toggle("show",step>0||y>hv*.5);
  document.body.classList.toggle("o-dau0",y<hero.offsetHeight-H*.35);document.body.classList.toggle("o-dau",!heroLite&&y>bd*.4&&y<hero.offsetHeight-H*.35);
  let trong=false,cuoi=!heroLite&&y>=NAN*bd-3&&y<hero.offsetHeight,vung=!heroLite&&y<hero.offsetHeight-4;
  if(hienBung()){const t=bh.getBoundingClientRect().top,cao=bh.offsetHeight,u=-t/b;/* đo theo đúng khoảng cách nấc dừng: innerHeight của iPhone to ra khi thanh địa chỉ thu lại, đo theo nó thì không bao giờ tới nấc cuối */trong=t<H*.4&&t+cao>H*.45;while(bn<2&&u>bn+.35)bn++;while(bn>san&&u<bn-.65)bn--;if(san&&!tay){clearTimeout(tDung);tDung=setTimeout(veNac,240)}vung=vung||(t<H*.22&&t+cao>H-6&&!vuotLen);cuoi=cuoi||((u>=1.97||(nghiS&&bn===2))&&t+cao>4)}
  /* đứng ở nấc cuối một nhịp thì thả nấc, vuốt nhẹ cũng qua được phần dưới */
  if(!cuoi)nghiS=0;else if(!nghiS){nghiS=performance.now();setTimeout(xin,680)}else if(performance.now()-nghiS>650)vung=false;
  document.body.classList.toggle("trong-bung",trong);
  const sn=cham&&motionOK&&vung&&performance.now()>snapOff&&!nacD;/* đang trôi tới mốc .nc thì để yên, đổi nấc giữa đà là trang dừng lưng chừng */if(sn!==el.classList.contains("snap"))el.classList.toggle("snap",sn)};
/* đang ở bảng giá mà khách đặt tay lướt tiếp thì thả nấc liền, không giữ khách lại */
addEventListener("touchstart",()=>{if(hienBung()&&bn===2&&-bh.getBoundingClientRect().top>=stage.offsetHeight*BUOC*1.9)el.classList.remove("snap")},{passive:true});
/* vuốt lên trong khối bung: trang tự giữ, không giao cho trình duyệt cuộn (iPhone cuộn theo đà rồi hút về nấc cũ nên hình chạy ngược lại bảng giá).
   Một cú vuốt lùi đúng một chặng: bảng giá, linh kiện rời, máy nguyên. Đã là máy nguyên thì vuốt nữa mới cuộn lên phía trên như thường */
let nam=0,vX=0,vY=0,luiLuc=0;
addEventListener("touchstart",e=>{nam=e.touches.length>1?2:0;vX=e.touches[0].clientX;vY=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(nam===2||e.touches.length>1)return;const t=e.touches[0],dy=t.clientY-vY,dx=t.clientX-vX;
  if(!nam){if(!dy&&!dx)return;const u=hienBung()?uBung():9,dangGom=bn===0&&bp>.3;
    if(dy<=0||Math.abs(dx)>dy||!e.cancelable||el.classList.contains("co-o")||window.DANG_TROI||u<-.05||u>2.42||(!bn&&!dangGom)){nam=2;return}nam=1}
  if(e.cancelable)e.preventDefault();
  if(nam===1&&dy>14){nam=3;const luc=performance.now();if(bn&&luc-luiLuc>350&&bp-DUNG[bn]<.12){luiLuc=luc;bn--;san=0;clearTimeout(tDung);el.classList.remove("snap");snapOff=luc+250;setTimeout(xin,270);
    scrollTo({top:bh.getBoundingClientRect().top+scrollY+bn*stage.offsetHeight*BUOC,behavior:"instant"})}}},{passive:false});
/* đứng ở máy nguyên mà vuốt lên lại thì thả nấc: nấc phía trên nằm tận đầu trang, còn giữ nấc là trang bắn vượt cả phần chọn máy */
let chY=0,oDau=false;
addEventListener("touchstart",e=>{vuotLen=false;chY=e.touches[0].clientY;oDau=hienBung()&&uBung()<.35&&bn===0},{passive:true});
addEventListener("touchstart",()=>{clearTimeout(tDung);tay=0;if(san)veNac();tay=1;san=0},{passive:true});
for(const n of["touchend","touchcancel"])addEventListener(n,e=>{if(e.touches.length)return;tay=0;if(san){clearTimeout(tDung);tDung=setTimeout(veNac,240)}},{passive:true});
addEventListener("touchmove",e=>{if(!san&&bn&&nam===2&&hienBung()&&!el.classList.contains("co-o")&&e.touches[0].clientY-chY>3)san=uBung()>2.45?2:bn-1;if(!oDau)return;const d=e.touches[0].clientY-chY;if(Math.abs(d)<3)return;if(d>0!==vuotLen){vuotLen=d>0;if(vuotLen)el.classList.remove("snap");else xin()}},{passive:true});
const xin=()=>{if(!tk)tk=requestAnimationFrame(luot)};

/* ===== Khựng ở chỗ cần chọn (điện thoại): tìm kiếm, hãng, đời máy, "Bạn dùng máy khác", lỗi khác, các bước thu mua =====
   Đặt tay là đo lại các chỗ dừng, trang đứng yên thì tắt nấc (html.nac), nên lúc mã tự chạy trang không bị nấc kéo. Khối thay pin, khối bung vẫn dùng nấc riêng (html.snap) */
const dinh=x=>{let y=0;for(;x;x=x.offsetParent)y+=x.offsetTop;return y},thay=x=>!!x&&x.offsetParent!==null&&x.offsetHeight>0;
/* mép dưới của logo + ô tìm kiếm đang ghim ở trên */
const mepTren=()=>$("minihead").offsetHeight+78;
/* phần đang hiện → vị trí trang khi tiêu đề nằm gọn ngay dưới ô tìm kiếm */
const nacCua=t=>{const h=t&&/^(s[1-4]|thu-mua)$/.test(t.id)&&t.querySelector("h2");return thay(h)?Math.max(0,dinh(h)-mepTren()):null};
const dsNac=()=>{const H=innerHeight,D=mepTren(),ds=[{y:hero.offsetHeight,o:[$("modeSw")]}],
  them=(y,o,xa=.35)=>{if(y-ds[ds.length-1].y>=H*xa)ds.push({y:Math.round(y),o:[o]})},
  day=(x,o)=>{if(thay(x))them(dinh(x)+x.offsetHeight-H+96,o)};/* danh sách dài hơn màn hình: thêm chỗ dừng ở cuối, để lướt lên từ dưới không vượt qua */
  if(document.body.classList.contains("mua")){const s=$("thu-mua");them(nacCua(s),s,.1);for(const x of s.querySelectorAll(".tm-step"))if(thay(x))them(dinh(x)-D,x);if(thay($("tmR")))them(dinh($("tmR"))-D,$("tmR"));return ds}
  for(const[id,hop]of[["s1","brands"],["s2","models"],["s3","svcs"],["s4","result"]]){const s=$(id),y=nacCua(s);if(y==null)continue;them(y,s,.1);
    const k=id==="s2"&&$("models").classList.contains("mo")&&s.querySelector(".them-may");if(thay(k))them(dinh(k)-D+4,s);day($(hop),s)}
  return ds};
/* Mỗi cú vuốt chỉ có một chỗ đến: đo tốc độ tay, đoán chỗ trang sẽ trôi tới, rồi đặt một mốc .nc duy nhất ở đó. Chỉ một mốc nên vuốt mạnh cỡ nào cũng không vượt.
   Kéo nhẹ thì về chỗ cũ. Đang xem giữa danh sách dài mà lướt chậm thì không giữ */
let nac=[],nacM=null,nacY=0,nacT=[],nacH=0,nacD=null,toi=true;
const datNac=n=>{if(n===nacD)return;nacD=n;if(!n)return el.classList.remove("nac");nacM.style.top=n.y+"px";el.classList.remove("snap");el.classList.add("nac")};
/* đang ở giữa khối thay pin, khối bung và còn chặng phía trước: để nấc riêng của khối đó lo */
const trongKhoi=d=>{const h=stage.offsetHeight,b=hienBung()?dinh(bh):1/0;
  return nacY<hero.offsetHeight-8&&!(d>0&&nacY>=h*2.1-8)||nacY>b-8&&nacY<b+2*BUOC*h+8&&(d>0?nacY<b+2*BUOC*h-8:nacY>b+8)};
/* tới nơi thì cả phần đó nhún nhẹ theo chiều vừa lướt rồi về chỗ */
const nhun=(n,d)=>n.o?.forEach(x=>x.animate({translate:["0 0",`0 ${-13*d}px`,`0 ${6*d}px`,`0 ${-2*d}px`,"0 0"],offset:[0,.26,.56,.8,1],easing:"ease-in-out"},{duration:680}));
const nghiNac=()=>{clearTimeout(nacH);nacH=setTimeout(()=>{if(tay||!nacD)return;const n=nacD,y=scrollY;nacD=null;el.classList.remove("nac");xin();
  if(Math.abs(n.y-y)>8&&!el.classList.contains("snap")&&!el.classList.contains("co-o"))scrollTo({top:n.y,behavior:"smooth"})},200)};
if(cham&&motionOK){
  nacM=document.body.appendChild(Object.assign(document.createElement("i"),{className:"nc"}));
  addEventListener("touchstart",e=>{clearTimeout(nacH);datNac(null);nac=[];toi=true;
    if(e.touches.length>1||el.classList.contains("co-o")||$("gs").dataset.fly||(visualViewport?.scale||1)>1.05)return;
    nacY=scrollY;nacT=[[e.timeStamp,e.touches[0].clientY]];nacT.dau=nacT[0][1];nac=dsNac();
    if(hienBung()){const y=dinh(bh);nac.push({y},{y:Math.round(y+2*BUOC*stage.offsetHeight)});nac.sort((a,b)=>a.y-b.y)}},{passive:true});
  addEventListener("touchmove",e=>{if(!nac.length)return;if(e.touches.length>1){nac=[];return datNac(null)}
    const t=e.timeStamp,c=e.touches[0].clientY,H=innerHeight;nacT.push([t,c]);while(nacT.length>2&&t-nacT[0][0]>90)nacT.shift();
    const di=nacT.dau-c,y=nacY+di;/* tính theo ngón tay: scrollY lúc này còn trễ */if(Math.abs(di)<4||trongKhoi(Math.sign(di)))return datNac(null);
    const d=Math.sign(di),v=(nacT[0][1]-c)/Math.max(8,t-nacT[0][0]);if(v*d<-.05)return datNac(null);/* đang kéo ngược lại */
    const den=y+v*400,/* tay kéo nhanh lỡ qua chỗ chọn một chút thì vẫn dừng ở đó */qua=n=>(y-n.y)*d>H*.3||(n.y-nacY)*d<8,truoc=nac.filter(n=>!qua(n)),sau=nac.filter(n=>qua(n)&&(y-n.y)*d>=-2),S=d>0?truoc[0]:truoc[truoc.length-1],A=d>0?sau[sau.length-1]:sau[0],cach=S&&A?Math.abs(S.y-A.y):1/0;
    let n=null;
    if(cach<=H*.95)n=(den-A.y)*d<cach*.25?A:S;
    else if(S&&(S.y-den)*d<H*.25)n=S;
    else if(A&&Math.abs(A.y-nacY)<8&&(den-A.y)*d<110)n=A;
    toi=!n||Math.abs(n.y-nacY)<8;datNac(n)},{passive:true});
  for(const n of["touchend","touchcancel"])addEventListener(n,e=>{if(!e.touches.length)nghiNac()},{passive:true});
  addEventListener("scroll",()=>{if(!nacD)return;nghiNac();if(!tay&&!toi&&Math.abs(nacD.y-scrollY)<5){toi=true;nhun(nacD,Math.sign(nacD.y-nacY))}},{passive:true})}
addEventListener("scroll",xin,{passive:true});addEventListener("resize",()=>{datAnh();xin()});
 
/* ===== Xem máy 3D: mượn đúng mô hình ở đầu trang, khách xoay bằng ngón tay ===== */
const x3=document.createElement("dialog");x3.id="x3d";x3.setAttribute("aria-labelledby","x3T");
x3.innerHTML='<header><div><h3 id="x3T">iPhone 15 Pro Max</h3><p>Kéo để xoay, chụm hai ngón để phóng to</p></div><button type="button" class="om-x" aria-label="Đóng">✕</button></header><div class="x3-san"><p class="x3-cho">Đang tải mô hình 3D…</p></div><nav><button type="button" data-g="0,0">Mặt trước</button><button type="button" data-g="180,0">Mặt lưng</button><button type="button" data-g="78,6">Cạnh bên</button><button type="button" data-g="mo" aria-pressed="false">Mở máy</button></nav>';document.body.append(x3);
const xs=x3.querySelector(".x3-san"),V3={x:-28,y:10,z:1,o:0,b:0,mo:0,sang:1,sangD:1};let vx=0,vy=0,tuXoay=1,dich3=null;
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
const mo3=async()=>{x3.showModal();el.classList.add("co-o");if(!M)await(tai3d??=mo3d());if(!x3.open)return;if(!M){x3.querySelector(".x3-cho").textContent="Máy này chưa mở được hình 3D.";return}
  Object.assign(V3,{x:-28,y:10,z:1});vx=vy=0;tuXoay=motionOK?1:0;xs.append(cv);x3.classList.add("co");M.nghi(false);M.xem(V3)};
x3.addEventListener("close",()=>{el.classList.remove("co-o");x3.classList.remove("co");V3.mo=V3.o=V3.b=0;V3.sang=V3.sangD=1;const b=x3.querySelector('[data-g="mo"]');b.textContent="Mở máy";b.setAttribute("aria-pressed",false);anh.after(cv);if(M){M.xem(null);M.nghi(stage.getBoundingClientRect().bottom<0)}});
x3.addEventListener("click",e=>{if(e.target===x3||e.target.closest(".om-x"))x3.close()});
$("sskip").addEventListener("click",mo3);if(heroLite)$("sskip").hidden=true;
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
 ["nuoc","Máy vào nước","nuoc",[["Sấy, vệ sinh",/sấy/i],["Xử lý main",/main/i]]],
 ["mua","Giá thu mua","mua",[["Máy đẹp"],["Trầy, móp"],["Xác sạch iCloud"],["Xác dính iCloud"]]]];
/* bảng vỏ chỉ hiện khi anh đã ghi giá ở /quan-tri, chưa có giá nào thì không bày ra bảng toàn chữ Liên hệ */
const dsBg=()=>BGIA.filter(k=>k[0]!=="vo"||hangBg(k).some(b=>Object.values(BR[b].series).some(l=>l.some(m=>!m.other&&services(b,m).includes("vo")&&types(b,m,"vo")[0]?.p!=null))));
let bg=null; /* {k: bảng đang xem, b: hãng} */
/* ghi gọn cho vừa cột: 1tr26, 760k */
const chuGia=v=>{if(v<1000)return v+"k";const t=Math.floor(v/1000),d=Math.round((v%1000)/10);return d>99?t+1+"tr":t+"tr"+(d?String(d).padStart(2,"0").replace(/0$/,""):"")};
const oGia=(t,nho)=>!t?"":t.p==null?`<i>${(t.na||"Liên hệ").replace(/Máy mới, chưa.*/,"Chưa có")}</i>`:t.p===0?"Miễn phí":(t.from?"<small>từ</small> ":"")+chuGia(t.p)+(nho?`<small class="d">${nho}</small>`:"");
/* giá thu của một máy, tính bằng đúng công thức ở phần thu mua: máy đẹp dung lượng thấp nhất, xác vỡ màn còn lên nguồn */
const giaThu=(b,n)=>{if(!BUY[n])return null;const cu={...tm};const tinh=(mode,ic,c=0)=>{Object.assign(tm,{mode,b,m:n,g:0,c,f:new Set(),x:{ic}});return tmPrice()};
  try{const a=tinh("cu",0),x=tinh("xac",0),y=/^(iphone|ipad)$/.test(b)?tinh("xac",1):null;return[a,tinh("cu",0,2),x,y].map(p=>p?{p:p[1]}:{p:null})}finally{Object.assign(tm,cu)}};
const hangBg=k=>Object.keys(BR).filter(b=>b!=="khac"&&Object.values(BR[b].series).some(l=>l.some(m=>!m.other&&(k[2]==="mua"?BUY[m.n]:services(b,m).includes(k[2])))));
const bangBg=(k,b)=>{const[,,s,cots]=k,cot=(s==="faceid"?FID_COLS:cots.map(c=>c[0])).slice(),hang=[];
  for(const[ser,ds]of Object.entries(BR[b].series)){const o=[];ds.forEach((m,mi)=>{if(m.other)return;let g;
    if(s==="mua")g=giaThu(b,m.n);else if(!services(b,m).includes(s))return;else if(s==="faceid")g=(FID[m.fid]?.[1]||cot.map(()=>null)).map(p=>({p}));else{const ts=types(b,m,s);g=cots.map(c=>{const t=ts.find(t=>c[1].test(t.n));return t&&c[2]?.[0].test(t.n)?{...t,nho:c[2][1]}:t})}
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
   <table class="bg-bang c${B.cot.length}"><thead><tr><th scope="col">Đời máy</th>${B.cot.map(c=>`<th scope="col">${c}</th>`).join("")}</tr></thead>${B.hang.map(([t,o])=>`<tbody>${B.hang.length>1?`<tr class="nhom"><th colspan="${B.cot.length+1}" scope="colgroup">${bg.b==="iphone"?"iPhone "+t:t}</th></tr>`:""}${o.map(r=>`<tr data-ser="${r.ser}" data-mi="${r.mi}" data-n="${r.n}"><th scope="row"><button type="button">${nh(r.n)}</button></th>${r.g.map(t=>`<td>${oGia(t,t?.nho)||'<i aria-label="Không có">–</i>'}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}</table>
   <p class="bg-khong" hidden>Không thấy máy này, anh chị thử gõ tên khác.</p>
   <p class="bg-ghi">${mua?"Máy cũ tính bản dung lượng thấp nhất. Xác tính máy vỡ màn, còn lên nguồn. Bấm vào máy để định giá theo tình trạng thật.":"Bấm vào máy để xem bảo hành và đặt sửa."}${B.het.length?` ${B.het.join(", ")} đang tạm hết hàng.`:""} ${mua?"":"Giá tham khảo."}</p>`;
  for(const x of than.querySelectorAll(".bg-chon [aria-pressed=true]")){const h=x.parentElement;h.scrollLeft=x.offsetLeft-h.offsetLeft-(h.clientWidth-x.offsetWidth)/2}
  than.querySelector(".bg-tim").addEventListener("input",e=>{const q=e.target.value.trim();let c=0;for(const tb of than.querySelectorAll("tbody")){let n=0;for(const r of tb.querySelectorAll("[data-n]")){const ok=!q||qMatch(r.dataset.n,qTerm(q));r.hidden=!ok;n+=ok}tb.hidden=!n;c+=n}than.querySelector(".bg-khong").hidden=c>0})};
const moBang=k=>{bg={k,b:bg?.b||(st.chon?st.b:"iphone")};mn.classList.add("bang");mn.classList.toggle("mua",k==="mua");mn.querySelector(".mn-than").scrollTop=0;veBang()};
const mn=document.createElement("dialog");mn.id="mnDv";mn.setAttribute("aria-labelledby","mnT");
const NUT3=dong=>`<button type="button" class="ba-gach${dong?" x":""}" aria-label="${dong?"Đóng danh sách dịch vụ":"Mở danh sách dịch vụ"}"><i></i><i></i><i></i></button>`;
{const t=document.createElement("template");t.innerHTML=NUT3();document.body.append(t.content);document.body.append(mn)}
const nutMn=document.querySelector("body>.ba-gach");nutMn.setAttribute("aria-haspopup","dialog");
const veMn=()=>{let k=0;const o=(c,t,anh,thuoc)=>`<button type="button" class="${c}" style="--k:${k++}" ${thuoc}>${anh?`<img src="${anh}" alt="" decoding="async">`:""}<span>${t}</span></button>`;
  bg=null;mn.classList.remove("bang","mua");
  mn.innerHTML=`<header><button type="button" class="mn-lui" data-go="lui" aria-label="Quay lại danh sách"><i></i></button><h2 id="mnT">Tất cả dịch vụ</h2>${NUT3(1)}</header><div class="mn-than" tabindex="-1" autofocus>
   <button type="button" class="mn-nha" data-go="nha" style="--k:${k++}">Về trang chủ</button>
   <h3 style="--k:${k}">Xem bảng giá tất cả các đời</h3><div class="mn-hang">${dsBg().map(x=>o("mn-c gia"+(x[0]==="mua"?" mua":""),x[1],"",`data-bg="${x[0]}"`)).join("")}</div><p class="mn-may">${st.chon?`Giá cho <b>${st.mi<0?"máy của bạn":model().n}</b> <button type="button" data-go="doi">Đổi máy</button>`:"Bấm dịch vụ, chọn đời máy là có giá."}</p>`+
   DV.map(([ten,ds],i)=>`<h3 style="--k:${k}">${ten}</h3><div class="mn-luoi">${ds.map((d,j)=>o("mn-o",d[0],d[4],`data-dv="${i},${j}"`)).join("")}</div>`).join("")+
   `<h3 style="--k:${k}">Sửa theo hãng</h3><div class="mn-luoi">${[...document.querySelectorAll("#brands .brand")].map(b=>o("mn-o",b.querySelector(".bn").textContent,b.querySelector("img")?.getAttribute("src"),`data-hang="${b.dataset.k}"`)).join("")}</div>`+
   `<h3 style="--k:${k}">Bán máy và cửa hàng</h3><div class="mn-hang">${[["Bán máy cũ","cu"],["Bán xác máy","xac"],["Kiểm tra máy miễn phí","kt"],["Quy trình sửa máy","qt"],["Liên hệ, chỉ đường","lh"]].map(([t,g])=>o("mn-c",t,"",`data-go="${g}"`)).join("")}</div></div>
   <div class="bg-nhan"><p>Giá trong bảng chỉ là tham khảo. Nhắn tình trạng máy và vài ảnh để có giá chính xác nhất.</p><a class="btn btn-zalo" href="https://zalo.me/0372659937" target="_blank" rel="noopener">Nhắn tin hỏi giá chính xác nhất</a></div>`};
/* đang mở ô thông tin, menu, xem 3D: trang phía sau đứng yên tuyệt đối. iPhone không nghe overflow:hidden nên phải chặn ngay cú vuốt,
   chỉ cho cuộn phần bên trong ô khi phần đó còn cuộn được */
let chamY=0,chamX=0;
const cuonDuoc=(t,dy,dx)=>{for(let e=t;e&&e.nodeType===1&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);
  if(Math.abs(dy)>=Math.abs(dx)?/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1&&(dy>0?e.scrollTop>0:e.scrollTop+e.clientHeight<e.scrollHeight-1):/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1)return true;if(e.tagName==="DIALOG")break}return false};
const dangMo=()=>document.querySelector("dialog[open]");
document.addEventListener("touchstart",e=>{chamY=e.touches[0].clientY;chamX=e.touches[0].clientX},{passive:true});
document.addEventListener("touchmove",e=>{if(!dangMo()||e.touches.length>1)return;const t=e.touches[0];if(e.cancelable&&!cuonDuoc(e.target,t.clientY-chamY,t.clientX-chamX))e.preventDefault()},{passive:false});
document.addEventListener("wheel",e=>{if(dangMo()&&!cuonDuoc(e.target,-e.deltaY,-e.deltaX))e.preventDefault()},{passive:false});
const moMn=()=>{veMn();mn.classList.remove("dong");mn.showModal();el.classList.add("co-o")};
const dongMn=()=>new Promise(r=>{if(!mn.open)return r();if(!motionOK){mn.close();return r()}mn.classList.add("dong");setTimeout(()=>{mn.close();r()},300)});
nutMn.addEventListener("click",moMn);
mn.addEventListener("cancel",e=>{e.preventDefault();dongMn()});
mn.addEventListener("close",()=>{mn.classList.remove("dong");if(!om.open)el.classList.remove("co-o")});
/* mở đúng món của máy đã chọn; máy chưa có hình bung thì tới phần chọn loại */
const moDv=(d,tu=null)=>{CHO=null;nhacCho();const[,s,g,re]=d;setMode("sua");
  if(coBung()){gan=1;moBung();nhaSnap(1200);scrollTo(0,bh.getBoundingClientRect().top+scrollY);const N=nhomCua(maCua())[g];return moO(N?.length?g:"khac",Math.max(0,(N||[]).findIndex(x=>re.test(x.ten))),tu)}
  st.s=services(st.b,model()).includes(s)?s:"khac";st.t=Math.max(0,types(st.b,model(),st.s).findIndex(t=>re.test(t.n)));renderFrom(0);setTimeout(()=>glide($("s4"),-70),60)};
const nhacCho=()=>{let p=$("dvCho");if(!CHO){p?.remove();return}if(!p){p=document.createElement("p");p.id="dvCho";$("p2").after(p)}p.innerHTML=`<b>${CHO[0]}</b> Chọn đời máy để xem giá.`};
mn.addEventListener("click",async e=>{if(e.target.closest(".ba-gach"))return dongMn();const dong=e.target.closest("tr[data-n]"),b=e.target.closest("button");
  if(dong){const{ser,mi,n}=dong.dataset,k=BGIA.find(x=>x[0]===bg.k),br=bg.b;await dongMn();CHO=null;nhacCho();
    if(k[2]==="mua")return gsGo({s:"mua",b:br,ser,n});
    gsGo({b:br,ser,mi:+mi,s:k[2]});return}
  if(!b)return;const{dv,hang,go}=b.dataset;
  if(b.dataset.bg)return moBang(b.dataset.bg);if(b.dataset.bh){bg.b=b.dataset.bh;return veBang()}
  if(go==="lui")return veMn();
  if(go==="nha"){await dongMn();setMode("sua");nhaSnap?.(1200);return scrollTo({top:0,behavior:motionOK?"smooth":"auto"})}
  if(dv){const[i,j]=dv.split(","),d=DV[i][1][j],r=b.querySelector("img")?.getBoundingClientRect();b.classList.add("chon");
    if(st.chon&&st.mi>=0){await dongMn();return moDv(d,r)}
    CHO=d;await dongMn();setMode("sua");nhacCho();return glide($("s2"),-70)}
  await dongMn();
  if(hang){CHO=null;setMode("sua");document.querySelector(`#brands .brand[data-k="${hang}"]`)?.click();return}
  if(go==="doi"){setMode("sua");return glide($("s2"),-70)}
  if(go==="cu")return setMode("mua",true);if(go==="xac")return gsGo({info:{xac:1}});
  setMode("sua");const t=go==="lh"?$("lien-he"):go==="qt"?$("quy-trinh"):[...document.querySelectorAll("h2")].find(x=>/^Kiểm tra máy/.test(x.textContent.trim()))?.closest("section");if(t)glide(t,-70)});

datCanh(0);datAnh();luot();
/* tải mô hình 3D sau khi logo đã bung xong để hai việc không giành máy */
if(!heroLite){const phim=PH.taiHet();Promise.all([logoXong,phim,document.readyState==="complete"?0:new Promise(r=>addEventListener("load",r,{once:true}))]).then(()=>hen(900)).then(()=>tai3d??=mo3d())}
})();
