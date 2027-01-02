/* 2/1/2027 anh Hiếu: "Phải thông báo khi có cửa hàng khác muốn tạo tk chứ".
   1) Đang mở trang: thẻ báo ở trên cùng mọi mục, số đỏ ở Menu; hỏi máy chủ mỗi phút.
   2) Trang đang đóng: thông báo đẩy về máy (sw.js, khối "Thông báo đẩy" trong _worker.js). Chỉ chủ web. */
let baoTT={n:0,ds:[]},baoMay={co:null,k:""};
const baoLa=()=>laChu()&&!AI.tiem&&!THU;
const baoDuoc=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const baoIp=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const baoDk=()=>navigator.serviceWorker.getRegistration("/quan-tri/");
const baoSub=async()=>{const r=baoDuoc()&&await baoDk();return r?r.pushManager.getSubscription():null;};
const baoNhac=()=>baoLa()&&baoDuoc()&&baoMay.co===false&&Notification.permission!=="denied";
document.head.insertAdjacentHTML("beforeend",`<style>
#baoThe{position:fixed;left:0;right:0;margin:0 auto;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:1500;width:min(430px,calc(100vw - 24px));background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:14px;box-shadow:0 2px 4px rgba(17,24,39,.08),0 18px 40px -12px rgba(17,24,39,.35);color:#1f2328}
#baoThe b{display:block;font-size:15px}#baoThe p{margin:4px 0 12px;font-size:14px;line-height:1.45;overflow-wrap:anywhere}#baoThe a{color:#2563eb;font-weight:600}
#baoThe div{display:flex;gap:8px}#baoThe button{flex:1;border:1px solid #e5e7eb;background:#fff;color:#1f2328;border-radius:11px;padding:11px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}#baoThe button.on{flex:2;background:#ea580c;border-color:#ea580c;color:#fff}
.bao-n{position:absolute;min-width:18px;height:18px;border-radius:9px;background:#dc2626;color:#fff;font:700 11px/18px inherit;font-size:11px;line-height:18px;text-align:center;padding:0 5px;font-style:normal;pointer-events:none}
#tabs [data-tab=them],#pcRay [data-k=them]{position:relative}#tabs .bao-n{top:3px;left:calc(50% + 5px)}#pcRay .bao-n{top:2px;right:2px}#them .bao-n{position:static;margin-left:auto}
@media(min-width:1100px){#baoThe{top:74px;margin-right:20px;width:380px}}
</style>`);
/* số đỏ: Menu (điện thoại), Cài đặt (máy tính), dòng Cửa hàng khác */
function baoSo(){document.querySelectorAll(".bao-n").forEach(e=>e.remove());if(!baoTT.n||!baoLa())return;
  for(const q of ["#tabs [data-tab=them]","#pcRay [data-k=them]","#them [data-sec=ch]"]){const e=document.querySelector(q);if(!e)continue;const i=document.createElement("em");i.className="bao-n";i.textContent=baoTT.n;i.setAttribute("aria-label",baoTT.n+" cửa hàng chờ duyệt");const m=e.querySelector(":scope>i");m&&q.includes("sec")?m.before(i):e.append(i);}}
const baoDa=()=>{try{return JSON.parse(localStorage.getItem("baoDa")||"[]")}catch(e){return []}};
function baoThe(){const moi=baoTT.ds.filter(x=>!baoDa().includes(x.id));document.getElementById("baoThe")?.remove();if(!moi.length||ui.sec==="ch")return;
  const x=moi[0],o=document.createElement("div");o.id="baoThe";o.setAttribute("role","alert");
  o.innerHTML=`<b>${baoTT.n>1?baoTT.n+" cửa hàng xin tài khoản":"Có cửa hàng xin tài khoản"}</b><p>${esc(x.ten)}${x.chu?", "+esc(x.chu):""}, <a href="tel:${esc(x.sdt)}">${esc(x.sdt)}</a>${baoTT.n>1?" và "+(baoTT.n-1)+" cửa hàng nữa":""}</p><div><button data-k="0">Để sau</button><button data-k="1" class="on">Xem và duyệt</button></div>`;
  o.onclick=e=>{const b=e.target.closest("button");if(!b)return;localStorage.setItem("baoDa",JSON.stringify([...baoTT.ds.map(z=>z.id),...baoDa()].slice(0,60)));o.remove();if(b.dataset.k==="1"){ui.sec="ch";ui.tmF=null;render();}};
  document.body.append(o);if(typeof huA==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)o.animate([{opacity:0,transform:"translateY(-16px)"},{opacity:1,transform:"none"}],{duration:320,easing:"cubic-bezier(.2,.8,.2,1)"});}
let baoLuc=0;
async function baoHoi(){if(!D||!baoLa()||document.hidden||Date.now()-baoLuc<15e3)return;baoLuc=Date.now();
  try{const j=await api({act:"tiem-cho"}),doi=j.n!==baoTT.n;baoTT={n:j.n||0,ds:j.ds||[]};baoSo();baoThe();if(doi&&ui.sec==="ch"&&!ui.tmF&&TM)secCh();}catch(e){}}
setInterval(baoHoi,60e3);document.addEventListener("visibilitychange",baoHoi);

/* ---------- bật, tắt trên máy này ---------- */
const baoGon=s=>{const j=s.toJSON();return {ep:j.endpoint,p:j.keys.p256dh,a:j.keys.auth};};
const baoKh=k=>Uint8Array.from(atob(k.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-k.length%4)%4)),c=>c.charCodeAt(0));
/* mỗi lần vào trang: máy đã bật rồi thì báo lại địa chỉ nhận cho máy chủ (trình duyệt có lúc tự đổi; đổi mật khẩu xong máy chủ xoá hết) */
async function baoLai(){if(!baoLa()||!baoDuoc())return;try{const s=await baoSub();if(s&&Notification.permission==="granted"){await api({act:"bao-bat",...baoGon(s)});baoMay.co=true;}else baoMay.co=false;}catch(e){}}
async function baoBat(){
  if(await Notification.requestPermission()!=="granted")throw new Error("Máy đang chặn thông báo của trang này. Mở cài đặt thông báo, cho phép rồi bấm lại.");
  const k=(await api({act:"bao-xem"})).k;await navigator.serviceWorker.register("/quan-tri/sw.js",{scope:"/quan-tri/"});const r=await navigator.serviceWorker.ready;
  const cu=await r.pushManager.getSubscription();if(cu)await cu.unsubscribe();
  const s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:baoKh(k)});await api({act:"bao-bat",...baoGon(s)});baoMay.co=true;await api({act:"bao-thu",ep:s.endpoint});}
async function baoTat(){const s=await baoSub();if(s){const ep=s.endpoint;await s.unsubscribe();try{await api0({act:"bao-tat",ep});}catch(e){}}baoMay.co=false;}
async function baoO(o){if(!o)return;if(!baoLa()){o.remove();return;}
  const ve=(tt,chu,nut)=>{o.innerHTML=`<h3>Thông báo trên máy này <small>${tt}</small></h3><p class="note" style="margin:0 0 10px">${chu}</p>${nut?`<div class="btns">${nut}</div>`:""}`;};
  if(!baoDuoc())return ve("chưa bật được",baoIp?"Trên iPhone, mở trang này bằng Safari, bấm Chia sẻ, Thêm vào MH chính, rồi mở từ biểu tượng đó và vào lại mục này để bật.":"Trình duyệt này không nhận được thông báo. Dùng Chrome, Edge hoặc Safari bản mới.");
  const s=await baoSub().catch(()=>null),co=!!s&&Notification.permission==="granted";if(!o.isConnected)return;
  if(co)ve("đang bật","Có cửa hàng xin tài khoản, có người dò mật khẩu hoặc máy mới đăng nhập là máy này báo, kể cả khi đang đóng trang.",`<button class="btn sec sm" data-b="thu">Gửi thử</button><button class="btn sec sm" data-b="tat">Tắt</button>`);
  else ve("chưa bật","Bật lên thì có cửa hàng xin tài khoản, có người dò mật khẩu hoặc máy mới đăng nhập là máy này báo, kể cả khi đang đóng trang. Mỗi máy bật một lần.",`<button class="btn sm" data-b="bat">Bật thông báo</button>`);
  o.onclick=async e=>{const b=e.target.closest("[data-b]");if(!b)return;b.disabled=true;
    try{if(b.dataset.b==="bat"){await baoBat();toast("Đã bật. Máy này vừa nhận một thông báo thử.");}else if(b.dataset.b==="thu"){await api({act:"bao-thu",ep:s.endpoint});toast("Đã gửi, chờ vài giây.");b.disabled=false;return;}else{await baoTat();toast("Đã tắt thông báo trên máy này.");}}
    catch(x){toast(x.message||"Chưa bật được",1);}baoO(o);};}

const api0=api;
api=async function(b){ /* đăng xuất thì máy này thôi nhận; đổi mật khẩu, đăng xuất máy khác thì máy chủ xoá hết máy nhận, đăng ký lại máy này */
  if(b.act==="logout"&&baoLa()&&baoMay.co)try{await baoTat();}catch(e){}
  const j=await api0(b);if(b.act==="pw"||b.act==="dx-het"||b.act==="t2-bat")baoLai();return j;};
{const r0=render;let dau=true;render=function(){const r=r0.apply(this,arguments);baoSo();const t=document.getElementById("baoThe");if(t&&ui.sec==="ch")t.remove();if(dau&&D){dau=false;baoLai();baoHoi();}return r;};
 const di=mo=>{if(!/^(ch|bm)$/.test(mo)||!baoLa())return;ui.sec=mo;ui.tmF=null;if(D)render();};
 const m=(location.hash.match(/^#mo=(ch|bm)$/)||[])[1];if(m){ui.sec=m;history.replaceState(null,"",location.pathname);}
 if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>di(e.data&&e.data.mo));}
