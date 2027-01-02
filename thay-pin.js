/* Cảnh thay pin iPhone 15 Pro Max, 4 bước (2/1/2027): nằm giữa khối chọn đời máy và dải chữ chạy.
   Tự chạy khi khách lướt tới, khuất màn hình thì nghỉ, không giữ hay kéo lướt. Chạm một bước thì xem lại từ bước đó, chạm hình thì dừng hoặc chạy tiếp.
   thay-pin/canh-1..6.webp: ảnh nét lúc đứng yên. thay-pin/doan-2..6.bin: khung hình webp nối nhau, đầu tệp là bảng cỡ từng khung (4 byte mỗi khung), chụp từ mô hình 3D may3d.
   Chỉ tải khi khách gần tới. Mỗi lúc chỉ giữ vài khung đã giải mã để máy yếu không hết bộ nhớ. */
(()=>{
const hop=document.getElementById("thayPin");if(!hop)return;
const cv=hop.querySelector("canvas"),x=cv.getContext("2d"),khung=hop.querySelector(".tp-hinh"),nut=[...hop.querySelectorAll(".tp-buoc button")];
const KH={2:27,3:40,4:38,5:29,6:32},V="?v=1",NHIP=1000/25,CHO={1:500,2:900,3:900,4:900,5:700,6:3200};
/* góc từng cảnh: bề ngang, bề cao của máy trong cảnh, phần khung được chiếm, cỡ điểm ảnh của ảnh chụp */
const G={1:[170,140,.9,.8,5.6471],2:[158,178,.94,.8,5.3933],3:[200,170,.92,.86,4.8],4:[196,170,.9,.84,4.898],5:[126,176,.94,.84,5.4545],6:[80,160,.9,.9,6]};
const tinh=matchMedia("(prefers-reduced-motion:reduce)").matches,hen=ms=>new Promise(r=>setTimeout(r,ms));
let W=0,H=0,cuoi=null,hien=false,dung=false,luot=0,bat=false,anh={},tep={};
const co=i=>{const g=G[i];return Math.log(1200/g[4]*Math.min(W*g[2]/g[0],H*g[3]/g[1]))};
/* vẽ một hình ở vị trí s (2,5 là giữa cảnh 2 và 3); mo: độ rõ, để hình sau hiện dần lên hình trước */
const ve=(m,s,mo=1,xoa=true)=>{if(!m||!W)return;const i=Math.min(5,Math.floor(s)),f=s-i,e=f*f*(3-2*f),k=Math.exp(co(i)+(co(i+1)-co(i))*e);
  if(xoa)x.clearRect(0,0,W,H);x.globalAlpha=mo;x.drawImage(m,(W-k)/2,(H-k)/2,k,k);x.globalAlpha=1};
const do_=()=>{const r=Math.min(2,devicePixelRatio||1),w=khung.clientWidth,h=khung.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;cv.width=Math.round(w*r);cv.height=Math.round(h*r);x.setTransform(r,0,0,r,0,0);x.imageSmoothingQuality="high";if(cuoi)ve(...cuoi)};
const layAnh=i=>anh[i]??=new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=()=>{delete anh[i];no()};m.src=`thay-pin/canh-${i}.webp${V}`});
const layTep=i=>tep[i]??=fetch(`thay-pin/doan-${i}.bin${V}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const d=new DataView(b),o=[],n=KH[i];let p=n*4;for(let k=0;k<n;k++){const c=d.getUint32(k*4,true);o.push(new Blob([new Uint8Array(b,p,c)],{type:"image/webp"}));p+=c}return o}).catch(e=>{delete tep[i];throw e});
const giai=b=>window.createImageBitmap?createImageBitmap(b):new Promise((ok,no)=>{const m=new Image,u=URL.createObjectURL(b);m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=no;m.src=u});
const buoc=n=>nut.forEach((b,i)=>{b.classList.toggle("on",i+1===n);b.classList.toggle("qua",i+1<n);if(i+1===n)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
/* chờ hết nhịp, không tính lúc khuất màn hình hay đang dừng. Trả false khi khách đã chọn bước khác */
const nghi=async(ms,l)=>{let t=0;while(t<ms||!hien||dung||document.hidden){await hen(60);if(l!==luot)return false;if(hien&&!dung&&!document.hidden)t+=60}return true};
const khungHinh=()=>new Promise(requestAnimationFrame);
/* hiện ảnh nét của cảnh i, chồng dần lên hình đang có */
const dung_=async(i,ms,l)=>{const m=await layAnh(i);if(l!==luot)return;const cu=cuoi,t0=performance.now();let p=0;
  while(p<1&&cu&&ms){p=Math.min(1,(await khungHinh()-t0)/ms);if(l!==luot)return;if(p<0)p=0;if(cu[1]===i)ve(...cu);else{x.clearRect(0,0,W,H);ve(cu[0],cu[1],1-p,false)}ve(m,i,p,false)}
  ve(m,i);cuoi=[m,i]};
/* chạy phim từ cảnh i-1 tới cảnh i */
const chay=async(i,l)=>{const o=await layTep(i),n=o.length,kho=[];let k=0,truoc=-1,t=0,cu=0;const nap=()=>{for(let j=k;j<Math.min(n,k+7);j++)kho[j]??=giai(o[j]).then(m=>kho[j]=m,()=>kho[j]=null)};
  const don=den=>{for(let j=0;j<den;j++){const m=kho[j];if(m&&m!==1){kho[j]=1;Promise.resolve(m).then(a=>{if(a!==cuoi?.[0])a?.close?.()})}}};
  nap();await Promise.all(kho.slice(0,4));if(l!==luot){don(n);return false}
  for(;;){const g=await khungHinh();if(l!==luot){don(n);return false}
    if(!hien||dung||document.hidden){cu=0;if(!hien)await hen(120);continue}
    t+=cu?Math.min(60,g-cu):0;cu=g;k=Math.min(n-1,Math.floor(t/NHIP));nap();
    let m=kho[k];if(m instanceof Promise){t=Math.max(0,t-16);k=truoc;if(k<0)k=0;continue}
    if(k!==truoc){const s=i-1+(k+1)/n;if(m&&m!==1){ve(m,s);cuoi=[m,s]}truoc=k;don(k)}
    if(k>=n-1)break}
  /* giữ khung cuối cho tới khi ảnh nét lên xong */
  await dung_(i,140,l);don(n);return l===luot};
const phim=async(tu)=>{const l=++luot;try{
  for(let b=tu;;b=1){buoc(b);await dung_(b,b===1&&cuoi?450:200,l);if(l!==luot||!await nghi(CHO[1],l))return;
    for(let i=b+1;i<=5;i++){buoc(i-1);if(i<5)layTep(i+1).catch(()=>{});if(!await chay(i,l))return;if(!await nghi(CHO[i],l))return}
    buoc(5);if(!await chay(6,l))return;if(!await nghi(CHO[6],l))return}
}catch{/* mất mạng giữa chừng: giữ hình đang có, lướt lại thì thử tiếp */if(l===luot)bat=false}};
const mo=()=>{if(bat)return;bat=true;if(tinh){buoc(1);dung_(2,0,luot).catch(()=>{bat=false});return}phim(1)};
nut.forEach((b,i)=>b.addEventListener("click",()=>{dung=false;khung.classList.remove("dung");bat=true;if(tinh){const l=++luot;buoc(i+1);dung_(i+2,0,l).catch(()=>{});return}phim(i+1)}));
if(!tinh)khung.addEventListener("click",()=>{dung=!dung;khung.classList.toggle("dung",dung);khung.setAttribute("aria-label",dung?"Chạy tiếp cảnh thay pin":"Dừng cảnh thay pin")});
do_();new ResizeObserver(do_).observe(khung);
/* gần tới thì tải sẵn ảnh đầu và đoạn đầu, thấy hình rồi mới chạy */
new IntersectionObserver((e,o)=>{if(e.some(a=>a.isIntersecting)){o.disconnect();layAnh(1).then(m=>{if(!cuoi){ve(m,1);cuoi=[m,1]}}).catch(()=>{});if(!tinh)layTep(2).catch(()=>{})}},{rootMargin:"900px 0px"}).observe(khung);
new IntersectionObserver(e=>{hien=e[e.length-1].isIntersecting;if(hien)mo()},{threshold:.3}).observe(khung);
})();
