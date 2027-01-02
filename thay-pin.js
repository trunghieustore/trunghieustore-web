/* Cảnh thay pin iPhone 15 Pro Max (2/1/2027): nằm cuối trang chủ, dưới phần liên hệ, trên bảng giá theo dịch vụ và chân trang (anh Hiếu dời xuống tối 2/1/2027).
   Anh Hiếu: "dừng lại đúng khung hình rồi khách tự lướt 4 lần". Lướt tới là trang dừng đúng khung cảnh (khung ghim lại),
   mỗi lần khách lướt chạy đúng một bước rồi đứng yên ở hình nét: máy nguyên, mở màn, nhấc pin, pin mới, úp màn sáng lên. 4 lần lướt là xong, lướt tiếp thì trang đi tiếp.
   Ở hình đầu lướt lên thì trang đi lên như thường. Đi từ dưới lên thì không giữ, hình lùi theo trang.
   Không dùng scroll-snap (iPhone kéo trang về mốc, nhìn khựng). Khung ghim bằng sticky nên trang có dời trong vùng ghim cũng không ai thấy.
   thay-pin/canh-1..6.webp: ảnh nét lúc đứng yên. thay-pin/doan-2..6.bin: khung hình webp nối nhau, đầu tệp là bảng cỡ từng khung (4 byte mỗi khung), chụp từ mô hình 3D may3d.
   Chỉ tải khi khách gần tới. Mỗi lúc chỉ giữ vài khung đã giải mã để máy yếu không hết bộ nhớ. */
(()=>{
const hop=document.getElementById("thayPin");if(!hop)return;
const el=document.documentElement,cv=hop.querySelector("canvas"),x=cv.getContext("2d"),khung=hop.querySelector(".tp-hinh"),nut=[...hop.querySelectorAll(".tp-buoc button")],vung=hop.querySelector(".tp-luot"),dinh=hop.querySelector(".tp-dinh");
const KH={2:27,3:40,4:38,5:29,6:32},V="?v=1",NHIP=1000/25;
/* 5 chỗ dừng, cảnh (ảnh nét) của mỗi chỗ; đi tới chỗ n chạy các đoạn phim DI[n] */
const CANH=[1,2,3,4,6],DI={1:[2],2:[3],3:[4],4:[5,6]},CUOI=4;
/* góc từng cảnh: bề ngang, bề cao của máy trong cảnh, phần khung được chiếm, cỡ điểm ảnh của ảnh chụp */
const G={1:[170,140,.9,.8,5.6471],2:[158,178,.94,.8,5.3933],3:[200,170,.92,.86,4.8],4:[196,170,.9,.84,4.898],5:[126,176,.94,.84,5.4545],6:[80,160,.9,.9,6]};
const tinh=matchMedia("(prefers-reduced-motion:reduce)").matches,cham=matchMedia("(pointer:coarse)").matches,khungHinh=()=>new Promise(requestAnimationFrame);
let W=0,H=0,cuoi=null,anh={},tep={};
const co=i=>{const g=G[i];return Math.log(1200/g[4]*Math.min(W*g[2]/g[0],H*g[3]/g[1]))};
/* vẽ một hình ở vị trí s (2,5 là giữa cảnh 2 và 3); mo: độ rõ, để hình sau hiện dần lên hình trước */
const ve=(m,s,mo=1,xoa=true)=>{if(!m||!W)return;const i=Math.min(5,Math.floor(s)),f=s-i,e=f*f*(3-2*f),k=Math.exp(co(i)+(co(i+1)-co(i))*e);
  if(xoa)x.clearRect(0,0,W,H);x.globalAlpha=mo;x.drawImage(m,(W-k)/2,(H-k)/2,k,k);x.globalAlpha=1};
const do_=()=>{const r=Math.min(2,devicePixelRatio||1),w=khung.clientWidth,h=khung.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;cv.width=Math.round(w*r);cv.height=Math.round(h*r);x.setTransform(r,0,0,r,0,0);x.imageSmoothingQuality="high";if(cuoi)ve(...cuoi)};
const layAnh=i=>anh[i]??=new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=()=>{delete anh[i];no()};m.src=`thay-pin/canh-${i}.webp${V}`});
const layTep=i=>tep[i]??=fetch(`thay-pin/doan-${i}.bin${V}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const d=new DataView(b),o=[],n=KH[i];let p=n*4;for(let k=0;k<n;k++){const c=d.getUint32(k*4,true);o.push(new Blob([new Uint8Array(b,p,c)],{type:"image/webp"}));p+=c}return o}).catch(e=>{delete tep[i];throw e});
const giai=b=>window.createImageBitmap?createImageBitmap(b):new Promise((ok,no)=>{const m=new Image,u=URL.createObjectURL(b);m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=no;m.src=u});
/* ô bước: n là bước đang sáng (0: chưa bước nào). Ghi vào trang ở khung hình kế, để lúc lướt không bắt trình duyệt tính lại cả trang giữa chừng */
let bHien=-1,bCho=0;const buoc=n=>{bCho=n;if(bHien===-2)return;bHien=-2;requestAnimationFrame(()=>{bHien=bCho;const n=bCho;hop.dataset.buoc=n;hop.classList.toggle("da-luot",n>0);
  nut.forEach((b,i)=>{b.classList.toggle("on",i+1===n);b.classList.toggle("qua",i+1<n);if(i+1===n)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")})})};

/* ===== Vẽ: đi dần tới chỗ dừng muc. dang: chỗ đang đứng, dangToi: chỗ phim đang chạy tới ===== */
let muc=0,dang=0,dangToi=-1,tok=0,dangChay=false;
/* hiện ảnh nét của cảnh i, chồng dần lên hình đang có */
const dungO=async(i,ms,l)=>{const m=await layAnh(i);if(l!==tok)return;const cu=cuoi,t0=performance.now();let p=0;
  while(p<1&&cu&&ms){p=Math.min(1,(await khungHinh()-t0)/ms);if(l!==tok)return;if(p<0)p=0;if(cu[1]===i)ve(...cu);else{x.clearRect(0,0,W,H);ve(cu[0],cu[1],1-p,false)}ve(m,i,p,false)}
  ve(m,i);cuoi=[m,i]};
/* chạy phim từ cảnh i-1 tới cảnh i. nhanh(): hệ số tốc độ, khách lướt dồn nhiều bước thì phim chạy nhanh hơn chứ không nhảy cảnh */
const phim=async(i,l,nhanh)=>{const o=await layTep(i),n=o.length,kho=[];let k=0,truoc=-1,t=0,cu=0;const nap=()=>{for(let j=k;j<Math.min(n,k+7);j++)kho[j]??=giai(o[j]).then(m=>kho[j]=m,()=>kho[j]=null)};
  const don=den=>{for(let j=0;j<den;j++){const m=kho[j];if(m&&m!==1){kho[j]=1;Promise.resolve(m).then(a=>{if(a!==cuoi?.[0])a?.close?.()})}}};
  nap();await Promise.all(kho.slice(0,4));if(l!==tok){don(n);return false}
  for(;;){const g=await khungHinh();if(l!==tok){don(n);return false}
    if(document.hidden){cu=0;continue}
    t+=cu?Math.min(60,g-cu)*nhanh():0;cu=g;k=Math.min(n-1,Math.floor(t/NHIP));nap();
    let m=kho[k];if(m instanceof Promise){t=Math.max(0,t-16*nhanh());k=truoc;if(k<0)k=0;continue}
    if(k!==truoc){const s=i-1+(k+1)/n;if(m&&m!==1){ve(m,s);cuoi=[m,s]}truoc=k;don(k)}
    if(k>=n-1)break}
  don(n);return l===tok};
const toi=async()=>{if(dangChay)return;dangChay=true;const l=tok;try{
  while(dang!==muc&&l===tok){
    if(muc<dang||tinh){/* lùi (hoặc khách tắt hiệu ứng): hình nét của chỗ đó hiện dần lên */const n=muc;dangToi=n;buoc(n);await dungO(CANH[n],tinh?0:260,l);if(l!==tok)break;dang=n;continue}
    const n=dang+1;dangToi=n;buoc(n);DI[n+1]?.forEach(i=>layTep(i).catch(()=>{}));
    const nhanh=()=>(n===CUOI?1.45:1)*(1+Math.max(0,muc-n)*.9);
    let xong=true;for(const i of DI[n]){if(!await phim(i,l,nhanh)){xong=false;break}}if(!xong)break;
    await dungO(CANH[n],120,l);if(l!==tok)break;dang=n}
}catch{/* mất mạng giữa chừng: giữ hình đang có, lướt lại thì thử tiếp */}finally{dangChay=false;dangToi=-1}
  if(l!==tok||dang!==muc)toi()};
/* đặt chỗ dừng cần tới. Lùi lại giữa lúc phim đang chạy tới thì bỏ phim, hiện hình nét chỗ lùi về */
const datMuc=n=>{n=Math.max(0,Math.min(CUOI,n));if(n===muc)return;muc=n;
  if(dangChay&&dangToi>dang&&n<dangToi){tok++;dang=dangToi}toi()};

/* ===== Lướt: ghim khung, mỗi lần vuốt xuống một bước =====
   Trong lúc lướt 4 bước, trang đứng yên ở chỗ dừng đầu (S0), chỉ hình chạy. Tới bước cuối thì trang dời xuống cuối vùng ghim (SN, khung đứng yên nên không ai thấy), lướt tiếp là trang đi tiếp ngay.
   Anh Hiếu 2/1: "lướt lên không cần": vuốt lên thì trang đi lên như thường, không lùi bước, không ghim. Lướt qua rồi thì vùng ghim thu lại (khi đã khuất hẳn phía trên, trang đứng yên), từ dưới lướt lên không bị giữ. Lên quá khỏi cảnh thì mở lại, lần sau lướt xuống lại bắt đầu từ hình đầu.
   Vị trí đo sẵn mỗi khi trang đổi cỡ, lúc lướt không đọc lại để khỏi bắt trình duyệt tính lại cả trang */
let bat=false,tha=false,gon=false,tay=false,nhaTay=0,cap=0,sy=0,sx=0,quyet=0,daDi=false,banhT=0,banhCong=0,s0=0,dd=1,an=true,ro=null,tGon=0;
const doVT=()=>{const h=vung.offsetHeight;an=!h||hop.offsetParent===null;if(an)return;s0=Math.round(vung.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(dinh).top)||0));dd=gon?0:Math.max(1,(h-dinh.offsetHeight)/CUOI)};
/* chỗ trang đứng khi khung đang ghim: đầu vùng, tới bước cuối thì cuối vùng */
const S=k=>Math.round(s0+k*dd),nghi=()=>ro??S(0);
const trong=y=>!gon&&y>=S(0)-1&&y<=S(CUOI)+1;
const tuDo=()=>tha||gon||!!window.DANG_TROI||an;
const dat=y=>scrollTo(0,y);
/* chặn đà trôi của iPhone đúng chỗ dừng: khoá cuộn trên html 2 khung hình (chỉ html, không đụng body để khung ghim không rơi), rồi canh lại vài khung nếu đà còn trôi. Khung đang ghim nên canh lại không ai thấy */
const khoa=y=>{if(cham){el.classList.add("tp-khoa");requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove("tp-khoa")))}dat(y);
  let n=8;const canh=()=>{if(tay||tuDo()||--n<0)return;if(Math.abs(scrollY-y)>1&&trong(scrollY))scrollTo(0,y);requestAnimationFrame(canh)};requestAnimationFrame(canh)};
const di=n=>{n=Math.max(0,Math.min(CUOI,n));datMuc(n);if(bat&&!an&&n===CUOI&&trong(scrollY)){ro=S(CUOI);dat(ro)}};
/* thả cho trang đi lên: về đầu vùng ghim (khung đứng yên nên không ai thấy) rồi để trình duyệt cuộn */
const thaLen=()=>{tha=true;const c=S(0);if(Math.abs(scrollY-c)>1&&trong(scrollY))dat(c)};
/* thu vùng ghim khi nó đã khuất hẳn phía trên và trang đang đứng yên; bù lại vị trí trang trong cùng lúc nên không thấy gì dời */
const thuGon=()=>{if(gon||tay||an||window.DANG_TROI)return;const r=vung.getBoundingClientRect();/* cuối trang không cuộn thêm được nữa thì cũng thu, dù cảnh chưa khuất hẳn (màn máy tính cao hơn chân trang) */if(r.bottom>-20&&(scrollY<S(CUOI)||scrollY+innerHeight<el.scrollHeight-4))return;const h=vung.offsetHeight,y=scrollY;/* tắt neo cuộn của trình duyệt lúc này, không thì trình duyệt bù thêm một lần nữa */el.style.overflowAnchor="none";hop.classList.add("tp-gon");const bot=h-vung.offsetHeight;if(bot>0){window.TP_BU=1;scrollTo(0,y-bot)}requestAnimationFrame(()=>requestAnimationFrame(()=>el.style.overflowAnchor=""));gon=true;tha=false;ro=null;doVT()};
const moLai=()=>{hop.classList.remove("tp-gon");gon=false;tha=false;ro=null;datMuc(0);doVT()};
const luotT=()=>{if(!bat||an)return;const y=scrollY,H=innerHeight;
  /* khung đã khuất hẳn phía dưới màn hình: về hình đầu, mở lại vùng ghim */
  if(y<s0-H+20){if(gon)moLai();else{tha=false;ro=null;if(muc)datMuc(0)}return}
  if(gon)return;
  if(y<s0-40)tha=false;
  if(y>S(CUOI)+40){tha=true;ro=null;clearTimeout(tGon);tGon=setTimeout(thuGon,250)}
  if(!trong(y))return;
  if(tuDo())return;
  /* trang tự trôi vào vùng ghim (đà vuốt, hoặc tay kéo từ phía trên): dừng đúng khung đang đứng */
  const can=nghi();if(Math.abs(y-can)<2||tay)return;
  if(performance.now()-nhaTay<3000)khoa(can);else dat(can)};
addEventListener("scroll",luotT,{passive:true});
addEventListener("touchstart",e=>{tay=true;cap=0;quyet=0;daDi=false;const t=e.touches[0];sy=t.clientY;sx=t.clientX;if(e.touches.length>1||!bat||tuDo())return;if(trong(scrollY))cap=1},{passive:true});
addEventListener("touchmove",e=>{if(!cap||e.touches.length>1)return;const t=e.touches[0],dy=t.clientY-sy,dx=t.clientX-sx;
  if(!quyet){if(!dy&&!dx)return;quyet=1;
    /* vuốt ngang: để yên. Vuốt lên: thả cho trang đi lên. Ở hình cuối vuốt xuống: thả cho trang đi tiếp */
    if(Math.abs(dx)>Math.abs(dy)){cap=0;return}
    if(dy>0){cap=0;thaLen();return}
    if(muc===CUOI){cap=0;tha=true;const c=S(CUOI);if(Math.abs(scrollY-c)>1)dat(c);return}}
  if(e.cancelable)e.preventDefault();
  if(!daDi&&dy<-14){daDi=true;di(muc+1)}},{passive:false});
for(const n of["touchend","touchcancel"])addEventListener(n,e=>{if(e.touches.length)return;tay=false;nhaTay=performance.now();
  if(bat&&!tuDo()&&trong(scrollY)&&Math.abs(scrollY-nghi())>1)khoa(nghi());if(tha&&!gon){clearTimeout(tGon);tGon=setTimeout(thuGon,400)}cap=0},{passive:true});
/* chuột, bàn di: mỗi cú cuộn xuống một bước, cuộn lên thì đi lên như thường */
addEventListener("wheel",e=>{if(!bat||tuDo()||e.ctrlKey)return;const y=scrollY,dy=e.deltaY,luc=performance.now();
  if(!trong(y)){if(y<s0&&dy>0&&y+dy>=s0-1){e.preventDefault();dat(s0);banhT=luc;banhCong=-1e9}return}
  if(dy<0){thaLen();return}
  if(muc===CUOI&&luc-banhT>500){tha=true;const c=S(CUOI);if(Math.abs(y-c)>1)dat(c);return}
  e.preventDefault();if(luc-banhT>220)banhCong=0;banhT=luc;banhCong+=dy;
  if(banhCong>40){banhCong=-1e9;di(muc+1)}},{passive:false});

nut.forEach((b,i)=>b.addEventListener("click",()=>{tha=false;tuDuoi=false;di(i+1)}));
do_();new ResizeObserver(do_).observe(khung);
/* đo lại vị trí khi trang đổi cỡ (chọn máy phía trên làm trang dài ra, xoay máy, thanh địa chỉ) */
new ResizeObserver(doVT).observe(document.body);new ResizeObserver(doVT).observe(vung);addEventListener("resize",doVT);addEventListener("load",doVT);
/* gần tới thì tải sẵn ảnh đầu và đoạn đầu */
new IntersectionObserver((e,o)=>{if(e.some(a=>a.isIntersecting)){o.disconnect();layAnh(1).then(m=>{if(!cuoi){ve(m,1);cuoi=[m,1]}}).catch(()=>{});if(!tinh)layTep(2).catch(()=>{})}},{rootMargin:"900px 0px"}).observe(khung);
buoc(0);
/* khách tắt hiệu ứng: không ghim, chạm ô bước là đổi hình */
if(!tinh){hop.classList.add("tp-on");doVT();bat=true;luotT()}
})();
