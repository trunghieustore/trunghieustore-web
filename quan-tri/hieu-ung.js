/* Hiệu ứng chung cho /quan-tri, điện thoại và máy tính (2/1/2027, anh Hiếu: "hiệu ứng mượt mà như link video").
   Luật: chỉ đổi transform, opacity; đi chậm dần, không nảy quá đà; đổi mục thì chạy, vẽ lại tại chỗ thì đứng yên;
   máy bật "giảm chuyển động" thì tắt hết. Nạp trước pc.js. */
const huTat=matchMedia("(prefers-reduced-motion: reduce)"),huOn=()=>!huTat.matches&&!document.hidden&&!!document.body.animate;
const HU_E="cubic-bezier(.16,.84,.24,1)",HU_IO="cubic-bezier(.6,0,.2,1)";
let huDoi=false,huSecCu="",huHuong=1,huCho=0;
const huA=(el,k,ms,cho=0,e=HU_E)=>el&&huOn()?el.animate(k,{duration:ms,delay:cho,easing:e,fill:"backwards"}):null;
/* hiện lần lượt: dx, dy là chỗ bắt đầu */
const huLan=(L,{x=0,y=0,s=1,ms=520,cho=0,buoc=45}={})=>[...L].forEach((el,i)=>huA(el,[{opacity:0,transform:`translate3d(${x}px,${y}px,0) scale(${s})`},{opacity:1,transform:"none"}],ms,cho+i*buoc));
document.head.insertAdjacentHTML("beforeend",`<style>hu-d{display:inline-block;overflow:hidden;vertical-align:top;position:relative;-webkit-mask-image:linear-gradient(transparent,#000 24%,#000 76%,transparent);mask-image:linear-gradient(transparent,#000 24%,#000 76%,transparent)}hu-d>hu-o{visibility:hidden}hu-d>hu-s{position:absolute;left:0;top:0;will-change:transform}hu-s>hu-c{display:block}
@media(prefers-reduced-motion:no-preference){.mg .o,.mg button,.dt-hai button,.dt-loi,.kho-h,#tabs button svg{transition:transform .22s cubic-bezier(.16,.84,.24,1)}.mg button:active,.dt-hai button:active,.dt-loi:active,.kho-h:active{transform:scale(.975)}#tabs button:active svg{transform:scale(.88)}}</style>`);
/* số lăn: từng chữ số cuộn từ số cũ tới số mới, xong trả lại chữ thường */
function huSo(el,t,{tu,cho=0,ms=950,vong=false}={}){if(!el)return;const cu=String(tu??el._huT??"");el._huT=t;const ma=el._huM=(el._huM||0)+1;
  if(!huOn()||!/\d/.test(t)||cu===t){el.textContent=t;return;}
  const a=cu.replace(/\D/g,""),so=t.replace(/\D/g,"").length;let j=0;
  el.setAttribute("aria-label",t);
  el.innerHTML=[...t].map(c=>{if(!/\d/.test(c))return c===" "?" ":`<hu-c>${c.replace(/[&<]/g,"")}</hu-c>`;const k=so-j++,d=+(a[a.length-k]||0),m=(+c-d+10)%10+(vong?10:0);
    return m?`<hu-d data-m="${m}"><hu-o>${c}</hu-o><hu-s>${Array.from({length:m+1},(_,i)=>`<hu-c>${(d+i)%10}</hu-c>`).join("")}</hu-s></hu-d>`:c;}).join("");
  const R=[...el.querySelectorAll("hu-d")];let cuoi=null;
  R.forEach((d,i)=>{const m=+d.dataset.m;cuoi=huA(d.lastElementChild,[{transform:"translate3d(0,0,0)"},{transform:`translate3d(0,${-m/(m+1)*100}%,0)`}],ms+i*55,cho);if(cuoi)cuoi.effect.updateTiming({fill:"both"});});
  const xong=()=>{if(el._huM===ma){el.textContent=t;el.removeAttribute("aria-label");}};
  if(cuoi){cuoi.onfinish=xong;setTimeout(xong,cho+ms+R.length*55+400);}else xong();}
/* gõ chữ: từng chữ hiện ra, chỗ trống giữ sẵn nên không xô bố cục */
function huGo(el,{cho=0,buoc=34}={}){if(!el||!huOn())return;const t=el.textContent,ma=el._huM=(el._huM||0)+1;el.textContent="";let c=null;
  [...t].forEach((k,i)=>{const s=document.createElement("hu-c");s.textContent=k;el.append(s);c=s.animate([{opacity:0},{opacity:1}],{duration:130,delay:cho+i*buoc,fill:"backwards"});});
  const xong=()=>{if(el._huM===ma)el.textContent=t;};if(c)c.onfinish=xong;}
/* ô số do trang Hôm nay điền sau: thấy số mới là lăn */
const huMat=new MutationObserver(L=>{for(const el of new Set(L.map(m=>m.target.nodeType===1?m.target:m.target.parentNode))){if(!el?._huX||el.querySelector("hu-d"))continue;const t=el.textContent;if(t!==el._huT)huSo(el,t,{tu:el._huT||"",vong:true});}});
const huXem=el=>{el._huX=1;el._huT="";huMat.observe(el,{childList:true});};

/* đổi mục: trang mới trượt vào từ phía mục vừa bấm, các khối nối nhau */
const huTt=k=>{const L=document.body.classList.contains("pc")?["nha","kho","mua","bh","dt","gia","thu","tk"]:TABS.map(t=>t[0]),i=L.indexOf(k);return i<0?9:i;};
function huVao(){const m=$("#main");if(!m)return;const g=m.querySelector(":scope>.pg")||m,pc=document.body.classList.contains("pc");if(g.classList.contains("pcn")||m.querySelector(".pcn"))return;
  const L=[];for(const c of g.children){if(/^(STYLE|SCRIPT)$/.test(c.tagName))continue;if(/^(khoDs|bhDs)$/.test(c.id))L.push(...[...c.children].slice(0,10));else L.push(c);if(L.length>14)break;}
  huLan(L.slice(0,16),{x:pc?0:huHuong*26,y:pc?16:6,ms:pc?560:440,buoc:pc?38:30});}
new MutationObserver(()=>{if(!huCho||Date.now()>huCho)return;const m=$("#main");if(!m?.firstElementChild||m.textContent.trim().length<24)return;huCho=0;huVao();}).observe(document.getElementById("app"),{childList:true,subtree:true});
{const r0=render;render=function(){huDoi=ui.sec!==huSecCu;if(huDoi){huHuong=huTt(ui.sec)>=huTt(huSecCu)?1:-1;huSecCu=ui.sec;huCho=Date.now()+4000;khoUi.huK="";}return r0.apply(this,arguments);};
 const n0=secNha;secNha=function(){const r=n0.apply(this,arguments);if(huDoi&&!document.body.classList.contains("pc"))document.querySelectorAll("#sTien b,.mg .nha-so b").forEach(huXem);return r;};
 /* Doanh thu: đổi kỳ, đổi mảng thì số lăn từ số cũ, lịch hiện lần lượt */
 const d0=khoDt;khoDt=function(){const so=()=>[...document.querySelectorAll("#main .dt-loi b.tien,#main .dt-hai b.tien")],cu=so().map(x=>x._huT||x.textContent),K=khoUi.ky+khoUi.moc+khoUi.mg,doi=K!==khoUi.huK,dau=!khoUi.huK,r=d0.apply(this,arguments);
  if(doi&&!khoUi.an){so().forEach((b,i)=>{const t=b.textContent;b._huT=cu[i]||"";huSo(b,t,{tu:dau?"":cu[i]||"",vong:dau,cho:dau?120:0});});
   huLan(document.querySelectorAll("#main .dt-lich>button"),{s:.9,ms:380,cho:dau?260:40,buoc:11});}
  khoUi.huK=K;return r;};}
