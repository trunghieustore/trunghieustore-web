/* Vuốt xuống để làm mới (anh Hiếu 2/1/2027: "app trên đt mỗi lần muốn làm mới phải thoát ra vô lại").
   Chỉ chạy khi mở từ màn hình chính (standalone) và #main đang ở trên cùng, không chạy khi đang mở bảng kéo lên.
   Vòng tròn nằm giữa, ngay dưới thanh trên, không hiện chỗ ngón tay. Chỉ đổi transform và opacity cho mượt */
(()=>{const app=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;if(!app||!("ontouchstart" in window))return;
  const K=70,MAX=104;
  document.head.insertAdjacentHTML("beforeend",`<style>#keoMoi{position:fixed;left:50%;top:0;z-index:60;width:38px;height:38px;margin-left:-19px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(17,24,39,.12),0 6px 16px -6px rgba(17,24,39,.3);display:grid;place-items:center;opacity:0;transform:translate3d(0,-60px,0);pointer-events:none;will-change:transform,opacity}
#keoMoi svg{width:20px;height:20px;fill:none;stroke:#9ca3af;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}#keoMoi.du svg{stroke:#ea580c}
#keoMoi.quay svg{stroke:#ea580c;animation:keoQuay .7s linear infinite}@keyframes keoQuay{to{transform:rotate(360deg)}}</style>`);
  const o=document.createElement("div");o.id="keoMoi";o.setAttribute("aria-hidden","true");o.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';document.body.appendChild(o);
  const g=o.firstChild;let m=null,y0=null,x0=0,d=0,tai=0,dau=0;
  const dat=v=>{o.style.transform=`translate3d(0,${(dau+v-46).toFixed(1)}px,0)`;o.style.opacity=Math.min(1,v/K).toFixed(2);if(!tai)g.style.transform=`rotate(${Math.round(v*3.2)}deg)`;};
  document.addEventListener("touchstart",e=>{m=document.getElementById("main");y0=null;
    if(tai||!m||e.touches.length!==1||m.scrollTop>0||document.querySelector(".mm-sh"))return;
    y0=e.touches[0].clientY;x0=e.touches[0].clientX;d=0;const tp=document.querySelector(".top");dau=Math.max(0,m.getBoundingClientRect().top,tp&&tp.offsetHeight?tp.getBoundingClientRect().bottom:0);o.style.transition="none";},{passive:true});
  document.addEventListener("touchmove",e=>{if(y0==null)return;const t=e.touches[0],dy=t.clientY-y0;
    if(d===0&&(m.scrollTop>0||(dy>0&&Math.abs(t.clientX-x0)>dy))){y0=null;return;}
    d=dy>0?Math.min(MAX,dy*.5):0;dat(d);o.classList.toggle("du",d>=K);},{passive:true});
  const tha=()=>{if(y0==null)return;y0=null;o.style.transition="transform .28s cubic-bezier(.2,.8,.2,1),opacity .28s";
    if(d>=K){tai=1;o.classList.add("quay");dat(K-6);setTimeout(()=>location.reload(),120);}else{o.classList.remove("du");dat(0);}d=0;};
  document.addEventListener("touchend",tha,{passive:true});document.addEventListener("touchcancel",tha,{passive:true});
})();
