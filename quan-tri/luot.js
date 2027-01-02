/* Điện thoại lướt không bị kẹt (2/1/2027, anh Hiếu: "lướt xuống không được, nhiều trang cũng bị vậy").
   Chỉ #main được lướt, khung ngoài khoá đứng yên: trước đây iPhone kéo nhầm cả khung ngoài, hoặc đóng bàn phím xong khung bị lệch nên lướt không ăn.
   Lúc bàn phím mở, khung co lại vừa phần còn thấy để lướt được tới cuối trang */
(()=>{const MQ=matchMedia("(max-width:1099.9px)"),vv=window.visualViewport,B=document.body;
 document.head.insertAdjacentHTML("beforeend",`<style>@media(max-width:1099.9px){html{height:100%;overflow:hidden!important;overscroll-behavior:none}body{position:fixed;top:var(--vt,0px);right:0;bottom:var(--vb,0px);left:0;width:auto;height:auto!important;overflow:hidden!important;overscroll-behavior:none}.main{min-height:0;overscroll-behavior-y:contain}body.ban-phim #tabs{display:none}body.ban-phim .kho-tinh{position:static!important}}</style>`);
 if(!vv)return;let cho=0;
 const dat=()=>{cho=0;const a=document.activeElement,go=a&&a.matches("input,textarea,select")&&a.closest("#main"),h=innerHeight-vv.height*vv.scale,mo=MQ.matches&&go&&vv.scale<1.05&&h>120;
  if(mo){B.style.setProperty("--vt",Math.round(vv.offsetTop)+"px");B.style.setProperty("--vb",Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop))+"px");if(!B.classList.contains("ban-phim")){B.classList.add("ban-phim");a.scrollIntoView({block:"center"});}}
  else if(B.classList.contains("ban-phim")){B.classList.remove("ban-phim");B.style.removeProperty("--vt");B.style.removeProperty("--vb");if(h<120)scrollTo(0,0);}};
 const goi=()=>{if(!cho)cho=requestAnimationFrame(dat)};vv.addEventListener("resize",goi);vv.addEventListener("scroll",goi);
 document.addEventListener("focusout",()=>setTimeout(()=>{goi();if(MQ.matches&&vv.scale<1.05&&innerHeight-vv.height<120&&(scrollY||document.scrollingElement.scrollTop))scrollTo(0,0)},320));})();
