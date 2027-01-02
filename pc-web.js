/* Web khách trên máy tính, từ 1100px (2/1/2027, anh Hiếu: "làm giống một trang quản trị web", "máy ở giữa, hai bên là thông tin, nhấn chuyển đổi, các thanh bên cạnh").
   Một khung kín cửa sổ: cột nút trái, ô chọn, ảnh máy lớn ở giữa, danh sách bên phải. Điện thoại không nạp tệp này.
   Dữ liệu dùng chung với bản điện thoại: máy bán lấy từ window.__pcW (ao-moi.js), giá sửa từ types(), giá thu từ tmPrice() trong index.html */
(()=>{const P=window.__pcW,MQ=matchMedia("(min-width:1100px)"),H=document.documentElement;if(!P||document.getElementById("pcW"))return;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),D=p=>(p*1000).toLocaleString("vi-VN")+"đ",hoa=s=>String(s||"").replace(/^./,c=>c.toUpperCase());
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,IC={anh:'<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20V19H4z"/><circle cx="12" cy="13.3" r="3.3"/>',mua:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',sua:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.300 20l5.200-5.200a4 4 0 0 0 5-5.300l-2.500 2.500-2.500-.7-.7-2.500z"/>',thu:'<path d="M4 9h13l-3.500-3.500M20 15H7l3.500 3.500"/>',pk:'<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.500" y="14" width="4" height="6" rx="1.500"/><rect x="16.500" y="14" width="4" height="6" rx="1.500"/>',bh:'<path d="M12 3l7 3v5c0 4.7-3 8.300-7 10-4-1.7-7-5.300-7-10V6z"/><path d="M9 12l2.200 2.200L15.200 10"/>',may:'<rect x="7" y="2.500" width="10" height="19" rx="2.400"/><path d="M10.500 5h3"/>',tim:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',lui:'<path d="M14.500 5.500L8 12l6.500 6.500"/>',toi:'<path d="M9.500 5.500L16 12l-6.500 6.500"/>',len:'<path d="M7 17L17 7M9 7h8v8"/>',sao:'<path d="M12 4l2.400 5 5.400.7-4 3.800 1 5.400-4.800-2.7-4.800 2.7 1-5.400-4-3.800 5.400-.7z"/>',the:'<path d="M3.500 12.400V4.500a1 1 0 0 1 1-1h7.900l8.100 8.100a1.400 1.400 0 0 1 0 2l-6.900 6.900a1.400 1.400 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.400"/>',ds:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',ban:'<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16M10 10v9"/>',goi:'<path d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',mui:'<path d="M2 11C14 4 34 2 58 5M6 14c12-5 26-6 40-5"/>'};
const TEL="tel:0372659937",ZALO="https://zalo.me/0372659937",MAP=document.querySelector("#lhBung .lh-map")?.href||"#",FB=document.querySelector("#lhBung .lh-fb")?.href||"#",TT=document.querySelector("#lhBung .lh-tt")?.href||"#";
const nhe=matchMedia("(prefers-reduced-motion: reduce)"),hu=()=>!nhe.matches&&!document.hidden,EZ="cubic-bezier(.16,.84,.24,1)";
const chay=(el,k,ms,cho=0,e=EZ)=>el&&hu()?el.animate(k,{duration:ms,delay:cho,easing:e,fill:"backwards"}):null;
const lan=(L,{x=0,y=12,ms=460,cho=0,buoc=34,n=14}={})=>[...L].slice(0,n).forEach((c,i)=>chay(c,[{opacity:0,transform:`translate3d(${x}px,${y}px,0)`},{opacity:1,transform:"none"}],ms,cho+i*buoc));
/* số lăn từng chữ số, số trước xong mới tới số sau */
let hangSo=Promise.resolve();const so=(el,t,cu="")=>{if(!el)return;el.textContent=t;if(!hu()||t===cu||!/\d/.test(t))return;const ma=el._m=(el._m||0)+1;
  hangSo=hangSo.then(()=>new Promise(r=>{if(el._m!==ma||!el.isConnected)return r();const a=cu.replace(/\D/g,""),n=t.replace(/\D/g,"").length;let j=0;
    el.innerHTML=[...t].map(c=>{if(!/\d/.test(c))return c===" "?" ":`<i class="w-c">${esc(c)}</i>`;const d=+(a[a.length-(n-j++)]||0),m=(+c-d+10)%10;return m?`<i class="w-d"><i>${c}</i><i class="w-s" data-m="${m}">${Array.from({length:m+1},(_,i)=>`<i>${(d+i)%10}</i>`).join("")}</i></i>`:c}).join("");
    const S=[...el.querySelectorAll(".w-s")];S.forEach((s,i)=>{const m=+s.dataset.m;s.animate([{transform:"none"},{transform:`translate3d(0,${-m/(m+1)*100}%,0)`}],{duration:380,delay:i*14,easing:"cubic-bezier(.3,.6,.3,1)",fill:"both"})});
    setTimeout(()=>{if(el._m===ma)el.textContent=t;r()},400+S.length*14)}))};

const W={tab:"mua",loai:"",b:"",i:null,gb:0,pb:0,mau:0,q:"",z:1,huong:1,s:{b:"iphone",ser:"",n:"iPhone 15 Pro Max",sv:"man",t:0,mau:0,tach:0},tach:0,tq:"",tmau:0};
const LOAI={that:["Ảnh thật","anh","#e0532f"],"99":["Máy 99%","sao","#16a34a"],cu:["Thanh lý","the","#d97706"],moi:["Máy mới","may","#2563eb"],pk:["Phụ kiện","pk","#8b5cf6"]};
const SUB={that:"đang có tại tiệm",moi:"giá tận kho","99":"đẹp như mới",cu:"giá mềm",pk:"chính hãng"};
const g=document.createElement("div");g.id="pcW";
g.innerHTML=`<header class="w-bar"><button type="button" class="w-lg" data-tab="mua" aria-label="Trung Hieu Store"><span><img src="/logo-mark.webp" alt=""></span><b>Trung Hieu <em>Store</em></b></button>
 <div class="w-tim">${ic(IC.tim)}<input type="search" placeholder="Tìm máy muốn mua hoặc cần sửa, ví dụ 13 pro max pin" aria-label="Tìm máy" autocomplete="off"><div class="w-kq" hidden></div></div>
 <div class="w-lh"><a href="${TEL}" class="goi">${ic(IC.goi)}0372 659 937</a><a href="${ZALO}" target="_blank" rel="noopener" class="zl"><img src="/logo/zalo.webp" alt="">Nhắn Zalo</a></div></header>
 <nav class="w-ray" aria-label="Mục chính"><div>${[["mua","Mua máy"],["sua","Sửa chữa"],["thu","Bán máy"],["pk","Phụ kiện"]].map(([k,t])=>`<button type="button" data-tab="${k}">${ic(IC[k])}<span>${t}</span></button>`).join("")}<a href="/bao-hanh/">${ic(IC.bh)}<span>Bảo hành</span></a></div>
 <div class="w-mxh"><a href="${MAP}" target="_blank" rel="noopener" aria-label="Chỉ đường tới tiệm" data-ten="32/9D Phan Văn Đối, Bà Điểm"><img src="/logo/maps.webp" alt=""></a><a href="${FB}" target="_blank" rel="noopener" aria-label="Facebook" data-ten="Facebook"><img src="/logo/facebook.webp" alt=""></a><a href="${TT}" target="_blank" rel="noopener" aria-label="TikTok" data-ten="TikTok"><img src="/logo/tiktok.webp" alt=""></a></div></nav>
 <main class="w-main"></main>`;
document.body.append(g);const M=g.querySelector(".w-main"),q$=s=>M.querySelector(s);
const ray=()=>g.querySelectorAll(".w-ray [data-tab]").forEach(b=>{const on=b.dataset.tab===(W.tab==="mua"&&W.loai==="pk"?"pk":W.tab);on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
const dau=(a,b,nho)=>`<div class="w-t"><h1><span>${a}<svg viewBox="0 0 60 15" aria-hidden="true">${IC.mui}</svg></span><b>${b}</b></h1>${nho?`<small>${nho}</small>`:""}</div>`;
const kd=(i,t,x="")=>`<div class="kd"><i>${ic(IC[i])}</i><h2>${t}</h2>${x}</div>`;
const hangO=(b,on,ten)=>`<button type="button" data-b="${b}" aria-pressed="${on}" aria-label="${esc(ten)}" title="${esc(ten)}">${P.logo(b)}</button>`;
const zalo=(tin,c="")=>`<a class="w-zl ${c}" href="${ZALO}" target="_blank" rel="noopener" data-zl-tin="${esc(tin)}"><img src="/logo/zalo.webp" alt="">Nhắn Zalo</a>`;
const goi=`<a class="w-goi" href="${TEL}">${ic(IC.goi)}Gọi tiệm</a>`;
const u=s=>/^(https?:|\/)/.test(s)?s:"/"+s,img=(s,c="")=>`<img src="${esc(u(s))}"${c?` class="${c}"`:""} alt="" draggable="false" decoding="async" onerror="this.remove()">`;
/* mặt lưng và mặt trước theo màu: [{ten,hex,sau,truoc}] */
const hinhSua=(b,m)=>{const d=P.DL(),ma=d&&Object.keys(d).find(k=>d[k].ten===m.n);if(ma){const L=P.anhMau(ma,"lung"),T=P.anhMau(ma,"man");return d[ma].mau.map((c,i)=>({ten:c[1],hex:c[2]?.[2]||c[2]?.[0]||"#ccc",sau:L[i],truoc:T[i],ma}))}
  const x=P.mauMay(b,m);if(x.length)return x.map(c=>({ten:c.ten,hex:c.hex,sau:c.src}));const a=typeof devImg==="function"&&devImg(b,m);return a?[{ten:"",hex:"",sau:a}]:[]};
const mayCua=(b,n)=>{for(const[ser,l]of Object.entries(BR[b]?.series||{}))for(const m of l)if(m.n===n)return{ser,m};return null};

/* ---------- sân khấu: máy lớn, hai bên là thông tin ---------- */
const san=({ten,nhan,anh,mau,im,trai,phai,dem,tach="",goiY=""})=>`<div class="sd"><i>${ic(IC.may)}</i><h2>${esc(ten)}</h2>${nhan?`<em>${esc(nhan)}</em>`:""}</div>
 <div class="san${tach?" tach":""}"><div class="may${anh.length>1?"":" mot"}"${goiY?` role="button" tabindex="0" aria-label="${goiY}" title="${goiY}"`:""}>${anh.join("")||'<p class="rong">Ảnh máy đang cập nhật</p>'}</div>${tach}${tach?"":`<div class="tin t1">${trai}</div><div class="tin t2">${phai}</div>`}</div>
 <div class="sn">${mau.length>1&&mau[0].that?`<div class="w-mau w-anh" role="group" aria-label="Chọn ảnh">${mau.slice(0,8).map((c,i)=>`<button type="button" data-mau="${i}" aria-pressed="${i===im}" aria-label="${esc(c.ten)}"><img src="${esc(u(c.sau))}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>`:mau.length>1?`<div class="w-mau" role="group" aria-label="Chọn màu">${mau.map((c,i)=>`<button type="button" data-mau="${i}" aria-pressed="${i===im}" aria-label="${esc(c.ten)}" title="${esc(c.ten)}" style="--c:${esc(c.hex||"#ccc")}"></button>`).join("")}<span>${esc(mau[im]?.ten||"")}</span></div>`:`<div class="w-mau"><span>${esc(mau[0]?.ten||"")}</span></div>`}<em>${dem||""}</em><span class="cap"><button type="button" data-buoc="-1" aria-label="Máy trước">${ic(IC.lui)}</button><button type="button" data-buoc="1" aria-label="Máy sau">${ic(IC.toi)}</button></span></div>`;
/* đổi máy: máy cũ trôi ra, chờ ảnh mới giải mã xong rồi trôi vào */
async function veSan(o,kieu){const el=q$("#wSan");if(!el)return;const c=el.querySelector(".may"),giaCu=el.querySelector(".gia")?._t||"";let ma=null;
  if(c&&hu()&&kieu==="doi"){ma=c.cloneNode(true);ma.className+=" ma";ma.removeAttribute("role");ma.style.cssText=`left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.offsetWidth}px;height:${c.offsetHeight}px`}
  el.innerHTML=san(o);const k=el.querySelector(".may"),s=el.querySelector(".san"),b=el.querySelector(".gia"),t=b?.textContent||"";if(b)b._t=t;
  if(ma){s.prepend(ma);const a=ma.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translate3d(${-W.huong*110}px,0,0)`}],{duration:340,easing:"cubic-bezier(.5,0,.8,.4)",fill:"forwards"});a.onfinish=()=>ma.remove();setTimeout(()=>ma.remove(),800)}
  nghieng(s,k);{const I=[...k.querySelectorAll("img")],vua=()=>{if(I.length>1)k.style.setProperty("--r",(I.reduce((a,x)=>a+(x.naturalWidth/x.naturalHeight||.5),0)*.98).toFixed(3))};I.forEach(x=>x.addEventListener("load",vua));vua()}
  if(!kieu||!hu())return;
  if(kieu==="tach"){const r=s.getBoundingClientRect();return s.querySelectorAll(".mon").forEach((m,i)=>{const z=m.getBoundingClientRect();chay(m,[{opacity:0,transform:`translate3d(${(r.left+r.width/2-z.left-z.width/2).toFixed(0)}px,${(r.top+r.height/2-z.top-z.height/2).toFixed(0)}px,0) scale(.5)`},{opacity:1,offset:.55},{opacity:1,transform:"none"}],740,30+i*60)})}
  const I=[...k.querySelectorAll("img")];k.style.opacity=0;await Promise.race([Promise.all(I.map(x=>x.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,500))]);if(!k.isConnected)return;k.style.opacity="";
  const h=W.huong;if(kieu==="mau")I.forEach(x=>chay(x,[{opacity:.2},{opacity:1}],320));else if(kieu!=="gom")I.forEach((x,i)=>chay(x,[{opacity:0,translate:kieu==="doi"?`${h*(130+i*50)}px 0`:`${i?90:-90}px 0`},{opacity:1,translate:"0 0"}],kieu==="doi"?680:950,(kieu==="doi"?90:120)+i*70));
  if(kieu==="doi"||kieu==="vao"){lan(el.querySelectorAll(".t1>*"),{x:-14,y:0,cho:200,buoc:40});lan(el.querySelectorAll(".t2>*"),{x:14,y:0,cho:240,buoc:40})}
  if(t!==giaCu)so(b,t,giaCu)}
/* chuột đi tới đâu hai mặt máy nghiêng nhẹ theo */
function nghieng(s,k){let cho=0;s.onpointermove=e=>{if(cho||e.pointerType==="touch")return;cho=requestAnimationFrame(()=>{cho=0;const r=s.getBoundingClientRect();k.style.setProperty("--px",((e.clientX-r.left)/r.width*2-1).toFixed(3));k.style.setProperty("--py",((e.clientY-r.top)/r.height*2-1).toFixed(3))})};s.onpointerleave=()=>{k.style.setProperty("--px",0);k.style.setProperty("--py",0)}}

/* ---------- Mua máy ---------- */
const KHO=()=>P.KHO()||[],gia=x=>Math.min(...x.c.map(c=>c[2])),dsL=l=>KHO().map((x,i)=>[x,i]).filter(([x])=>(l==="that"?x.dang&&x.anh?.length:x.l===l)&&x.c.length);
const loaiDau=()=>["that","99","cu","moi"].find(l=>dsL(l).length)||"moi",tenB=b=>b==="tat"?"Tất cả":P.ten(b);
const dsB=()=>dsL(W.loai).filter(([x])=>W.b==="tat"||x.b===W.b).sort((a,c)=>P.xep(a[0],c[0]));
const hangM=()=>{const co=new Set(dsL(W.loai).map(([x])=>x.b));const l=P.thuTu(W.loai).filter(b=>co.has(b));return /^(that|99|cu)$/.test(W.loai)&&l.length>1?["tat",...l]:l};
const hinhMua=x=>{const M=P.mauK(x);if(x.anh?.length)return x.anh.map((a,i)=>({ten:x.anh.length>1?"Ảnh "+(i+1):hoa(x.mau),hex:"#d4d4d8",sau:a,that:1}));return M.map(c=>({ten:c.ten,hex:c.hex,sau:c.src,truoc:c.truoc}))};
const chuan=()=>{if(!W.loai)W.loai=loaiDau();const hs=hangM();if(!hs.includes(W.b))W.b=hs[0]||"";const L=dsB();if(!L.some(z=>z[1]===W.i))W.i=L[0]?.[1]??null;return L};
const dangM=()=>{const x=KHO()[W.i];if(!x)return null;const ts=[...new Set(x.c.map(c=>c[0]))];if(W.gb>=ts.length)W.gb=0;const cs=x.c.filter(c=>c[0]===ts[W.gb]),vs=[...new Set(cs.map(c=>c[1]))].map(v=>[v,Math.min(...cs.filter(c=>c[1]===v).map(c=>c[2]))]).sort((a,b)=>a[1]-b[1]).map(v=>v[0]);if(W.pb>=vs.length)W.pb=0;const h=hinhMua(x);if(W.mau>=h.length)W.mau=0;return{x,ts,vs,cs,c:cs.find(c=>c[1]===vs[W.pb])||cs[0],h}};
const tsM=({x,c,ts})=>{const t=x.t||{},sp=P.SPEC[x.m]||[],tt=x.tt||{};return (x.l==="pk"?[["Hãng",t.hang],["Dùng cho",t.tt],["Đặc điểm",t.ts],["Mã sản phẩm",t.ma],["Màu",hoa(x.mau)]]:[["Pin còn",tt.pin?String(tt.pin).replace("%","")+"%":""],["Ngoại hình",tt.ngoai],["Phụ kiện",tt.pk],["Ghi chú",tt.ghi],["Màn hình",t.man||sp[0]],["Chip",t.chip||sp[1]],["RAM",/\//.test(c[0])?c[0].split("/")[0]+"GB":""],["Camera sau",t.cam||sp[2]],["Camera trước",t.truoc],["Pin",t.pin],["Sạc",t.sac],["Hệ điều hành",t.os],["Kháng nước",t.ip],["Trọng lượng",t.nang],["Màu còn hàng",hoa(x.mau)],["Điểm nổi bật",(x.g||[]).join(". ")]]).filter(r=>r[1])};
function veMua(kieu="vao"){const L=chuan(),dem=["that","99","cu","moi"].map(k=>[k,dsL(k)]).filter(([k,l])=>l.length);
  M.className="w-main mua";M.innerHTML=`<div class="c1">${dau(W.loai==="pk"?"Phụ kiện":"Mua máy",SUB[W.loai],/^(moi|pk)$/.test(W.loai)?"Giá cập nhật "+esc(window.MUA_KHO_NGAY||""):"Máy mới đăng nằm trên đầu")}
   <div class="o4">${dem.map(([k,l])=>`<button type="button" class="o" data-loai="${k}" aria-pressed="${k===W.loai}" style="--m:${LOAI[k][2]}"><span><i>${ic(IC[LOAI[k][1]])}</i><i class="mt">${ic(IC.len)}</i></span><small>${LOAI[k][0]}</small><b>${l.length} mẫu</b><em>từ ${D(Math.min(...l.map(([x])=>gia(x))))}</em></button>`).join("")}</div>
   <section class="k dan">${kd("ds",W.loai==="pk"?"Loại phụ kiện":"Hãng máy")}<div class="w-hang${W.loai==="pk"?" pk":hangM().length<6?" it":""}">${hangM().map(b=>W.loai!=="pk"&&hangM().length<6?`<button type="button" data-b="${b}" aria-pressed="${b===W.b}">${b==="tat"?"<b>Tất cả</b>":P.logo(b)}<small>${dsL(W.loai).filter(([x])=>b==="tat"||x.b===b).length} máy</small></button>`:W.loai==="pk"?`<button type="button" data-b="${b}" aria-pressed="${b===W.b}"><img src="/pk/${b}.svg" alt="">${esc(P.ten(b))}</button>`:b==="tat"?`<button type="button" data-b="tat" aria-pressed="${W.b===b}"><b>Tất cả</b></button>`:hangO(b,b===W.b,P.ten(b))).join("")}</div></section></div>
   <div class="c2"><section id="wSan"></section><div class="d2"><section class="k" id="wChon"></section><section class="k" id="wTs"></section></div></div>
   <section class="k c3">${kd("may",W.b==="tat"?LOAI[W.loai][0]:esc(tenB(W.b)),`<em class="sl">${L.length} mẫu</em>`)}<div class="w-loc">${ic(IC.tim)}<input type="search" placeholder="Tìm trong danh sách" aria-label="Tìm trong danh sách" value="${esc(W.q)}"></div><div class="cu" id="wDs"></div></section>`;
  veDsM();veMayM(kieu)}
function veDsM(){const el=q$("#wDs"),t=W.q.toLowerCase().trim(),L=dsB().filter(([x])=>!t||x.n.toLowerCase().includes(t));el.innerHTML=L.map(([x,i])=>{const a=hinhMua(x)[0];return `<button type="button" class="th" data-i="${i}" aria-pressed="${i===W.i}"><span class="a${a?.that?" that":""}">${a?`<img src="${esc(u(a.sau))}" alt="" loading="lazy" decoding="async">`:P.logo(x.b)}</span><span><b>${esc(x.n)}</b><small>${W.loai==="that"?LOAI[x.l][0]+" ":""}${esc([...new Set(x.c.map(c=>c[0]).filter(Boolean))].join(", ")||(x.dh?"Đặt hàng":"Có sẵn"))}</small></span><strong>${x.c.length>1?"<small>từ</small>":""}${D(gia(x))}</strong></button>`}).join("")||'<p class="rong">Không thấy máy này.<br>Nhắn Zalo để hỏi tiệm nhé.</p>'}
function veMayM(kieu){const d=dangM();if(!d){q$("#wSan").innerHTML='<div class="san"><p class="rong">Mục này đang cập nhật.</p></div>';q$("#wChon").innerHTML=q$("#wTs").innerHTML="";return}
  const{x,ts,vs,c,h}=d,L=dsB(),j=L.findIndex(z=>z[1]===W.i),a=h[W.mau]||h[0],tt=x.tt||{},bh=tt.bh||(x.l==="99"?"1 tháng":"");
  const bg=mayTen(x.n),ma=bg&&maMay(x.n);
  const phai=[["Dung lượng",c[0]],["Bản",c[1]],[tt.pin?"Pin còn":"",tt.pin?String(tt.pin).replace("%","")+"%":""],["Bảo hành",bh],[x.dh?"Tình trạng":"",x.dh?"Đặt hàng":""]].filter(r=>r[0]&&r[1]).slice(0,3);
  veSan({ten:x.n,nhan:W.tach&&ma?D(c[2]):x.l==="pk"?P.ten(x.b):LOAI[x.l][0],anh:a?[img(a.sau,a.that?"that":""),...(a.truoc?[img(a.truoc)]:[])]:[],mau:h,im:W.mau,dem:`${j+1} / ${L.length}`,tach:W.tach&&bg?monMay(bg.b,bg.m,ma):"",goiY:ma&&bg?(W.tach?"Bấm để gom linh kiện lại":"Bấm để tách linh kiện"):"",trai:`<small>${x.l==="99"?"Giá máy 99%":x.l==="cu"?"Giá thanh lý":"Giá tận kho"}</small><b class="gia" data-gia="1" role="button" tabindex="0">${D(c[2])}</b>${ma&&bg?'<small class="nhac">Bấm vào máy để xem linh kiện</small>':""}`,phai:phai.map(([a,b])=>`<small>${a}</small><b>${esc(b)}</b>`).join("")},kieu);
  const tin=["Chào tiệm, mình hỏi",LOAI[x.l][0].toLowerCase()+":",x.n,c[0],c[1],a?.hex&&!a.that&&a.ten?"màu "+a.ten:"","giá "+D(c[2])].filter(Boolean).join(" ");
  q$("#wChon").innerHTML=kd("the",ts.length>1||vs.length>1?"Chọn bản":"Mua máy này")+`<div class="w-chon">${ts.length>1||ts[0]?`<div class="w-chip" role="group" aria-label="Dung lượng">${ts.map((t,i)=>{const p=Math.min(...x.c.filter(z=>z[0]===t).map(z=>z[2]));return `<button type="button" data-gb="${i}" aria-pressed="${i===W.gb}"><b>${esc(t||"Bản thường")}</b><small>${D(p)}</small></button>`}).join("")}</div>`:""}${vs.length>1?`<div class="w-chip hai" role="group" aria-label="Phiên bản">${vs.map((v,i)=>`<button type="button" data-pb="${i}" aria-pressed="${i===W.pb}"><b>${esc(v||"Bản thường")}</b></button>`).join("")}</div>`:""}${ts.length<2&&vs.length<2?[["Giờ mở cửa","7:30 đến 22:00"],["Xem máy tại","32/9D Phan Văn Đối, Bà Điểm"]].filter(r=>r[1]).map(r=>dongH(r[0],esc(r[1]))).join(""):""}</div><div class="w-nut">${goi}${zalo(tin)}</div>`;
  const T=tsM(d);q$("#wTs").innerHTML=kd("ban","Thông tin máy")+`<dl class="w-ts">${T.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")||'<p class="rong">Nhắn Zalo để hỏi thêm thông tin.</p>'}</dl>`;
  M.querySelectorAll("#wDs .th").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===W.i));
  for(const z of [L[j+1],L[j-1]]){const e=z&&hinhMua(z[0])[0];if(e)for(const s of [e.sau,e.truoc])if(s)new Image().src=u(s)}}
/* bấm máy đang bán cũng tách linh kiện như bên Sửa chữa (anh Hiếu: "bấm vào máy thì phải bung linh kiện") */
const maMay=n=>{const d=P.DL();return d&&Object.keys(d).find(k=>d[k].ten===n)||""},mayTen=n=>{for(const b in BR){const f=mayCua(b,n);if(f&&!f.m.other)return{b,m:f.m}}return null};
const monMay=(b,m,ma,dang)=>{const sv=services(b,m);return MON.filter(([s])=>sv.includes(s)).map(([s,f],i)=>`<button type="button" class="mon m${i}" data-sv="${s}" data-mon="1" aria-pressed="${s===dang}"><img src="/bung/anh/${ma}/${f}.webp" alt="" onerror="if(this.src.includes('manzin'))this.src=this.src.replace('manzin','man');else this.closest('.mon').remove()"><span>${esc(SVN[s])}<b>${tuGia(types(b,m,s))}</b></span></button>`).join("")};
const chonM=(i,kieu="doi")=>{const L=dsB(),a=L.findIndex(z=>z[1]===W.i),b=L.findIndex(z=>z[1]===i);W.huong=b>=a?1:-1;Object.assign(W,{i,gb:0,pb:0,mau:0});veMayM(kieu);q$(`#wDs [data-i="${i}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"})};

/* ---------- Sửa chữa ---------- */
const S=W.s,SV_A={man:"manzin",pin:"pin",lung:"lung-x",cam:"cam",faceid:"face",sac:"sac",loa:"loa",nut:"nut",vo:"long",main:"main",epkinh:"den",camung:"den",nuoc:"main",khac:"main"},anhSv=s=>window.__oLK?.(window.__anhLK?.(S.b,S.n,[0,0,0,0,"x/"+SV_A[s]+".webp"]))||"";
const MON=[["man","manzin"],["pin","pin"],["cam","cam"],["main","main"],["sac","sac"],["loa","loa"]];
const giaChu=t=>t.p==null?(t.na||"Liên hệ"):t.p===0?"Miễn phí":(t.from?"từ ":"")+D(t.p);
const reNhat=L=>{const a=L.filter(t=>t.p!=null).map(t=>t.p);return a.length?Math.min(...a):null},tuGia=L=>{const p=reNhat(L);return p==null?"Liên hệ":p===0?"Miễn phí":(L.length>1||L[0].from?"từ ":"")+D(p)};
const hangS=()=>Object.keys(BR).filter(b=>b!=="khac"&&Object.values(BR[b].series).flat().some(m=>!m.other));
const chuanS=()=>{let f=mayCua(S.b,S.n);if(!f){const[ser,l]=Object.entries(BR[S.b].series)[0];f={ser,m:l.find(m=>!m.other&&!/Duo/.test(m.n))||l[0]};S.n=f.m.n}if(!S.ser||!BR[S.b].series[S.ser])S.ser=f.ser;const sv=services(S.b,f.m);if(!sv.includes(S.sv))S.sv=sv[0];return{m:f.m,sv}};
const dongChu=(b,s)=>b==="iphone"?"iPhone "+s:s;
const dayMay=(b,ser,n,ok=()=>1)=>(BR[b].series[ser]||[]).filter(m=>!m.other&&ok(m)).map(m=>`<button type="button" data-n="${esc(m.n)}" aria-pressed="${m.n===n}">${esc(m.n.replace(b==="iphone"?/^iPhone /:b==="ipad"?/^iPad /:/^$/,""))}</button>`).join("");
const dongCh=(b,ser,ok=()=>1)=>{const L=Object.keys(BR[b].series).filter(k=>BR[b].series[k].some(m=>!m.other&&ok(m)));return L.length>1?`<div class="w-dong">${L.map(k=>`<button type="button" data-ser="${esc(k)}" aria-pressed="${k===ser}">${esc(k)}</button>`).join("")}</div>`:""};
function veSua(kieu="vao"){const{m}=chuanS();M.className="w-main sua";M.innerHTML=`<div class="c1">${dau("Sửa chữa","có giá ngay","Giá tham khảo, kiểm tra máy miễn phí")}
   <section class="k">${kd("ds","Hãng máy")}<div class="w-hang">${hangS().map(b=>hangO(b,b===S.b,BR[b].n)).join("")}</div></section>
   <section class="k dan">${kd("may","Đời máy")}<div id="wDoi"></div></section></div>
   <div class="c2"><section id="wSan"></section><section class="k" id="wLoai"></section></div>
   <section class="k c3">${kd("sua","Máy bị gì")}<div class="cu" id="wSv"></div></section>`;veDoiS();veMayS(kieu)}
function veDoiS(){q$("#wDoi").innerHTML=dongCh(S.b,S.ser)+`<div class="w-may">${dayMay(S.b,S.ser,S.n)}</div>`}
function veMayS(kieu){const{m,sv}=chuanS();q$("#wSv").innerHTML=sv.map(s=>{const L=types(S.b,m,s);return `<button type="button" class="th" data-sv="${s}" aria-pressed="${s===S.sv}"><span class="a">${anhSv(s)}</span><span><b>${esc(SVN[s])}</b><small>${esc([L[0]?.t,L[0]?.bh&&"bảo hành "+L[0].bh].filter(Boolean)[0]||"")}</small></span><strong>${L.length?tuGia(L):"Liên hệ"}</strong></button>`}).join("");
  q$("#wDoi").querySelectorAll("[data-n]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===S.n));veSanS(kieu);veLoai(kieu)}
function veSanS(kieu){const{m,sv}=chuanS(),h=hinhSua(S.b,m);if(S.mau>=h.length)S.mau=0;const a=h[S.mau],L=types(S.b,m,S.sv),l=BR[S.b].series[mayCua(S.b,S.n).ser].filter(x=>!x.other),j=l.findIndex(x=>x.n===S.n),t=L.find(z=>z.p!=null)||L[0]||{};
  const mon=S.tach&&a?.ma?monMay(S.b,m,a.ma,S.sv):"";
  veSan({ten:m.n,nhan:SVN[S.sv],anh:a?[img(a.sau),...(a.truoc?[img(a.truoc)]:[])]:[],mau:h,im:S.mau,dem:`${j+1} / ${l.length}`,tach:mon,goiY:a?.ma?(S.tach?"Bấm để gom linh kiện lại":"Bấm để tách linh kiện"):"",
   trai:`<small>${esc(SVN[S.sv])}</small><b class="gia" data-gia="1" role="button" tabindex="0">${L.length?tuGia(L):"Liên hệ"}</b>${a?.ma?'<small class="nhac">Bấm vào máy để xem linh kiện</small>':""}`,phai:`${t.t?`<small>Thời gian</small><b>${esc(t.t)}</b>`:""}${t.bh?`<small>Bảo hành</small><b>${esc(t.bh)}</b>`:""}`},kieu)}
function veLoai(kieu){const{m}=chuanS(),L=types(S.b,m,S.sv);if(S.t>=L.length)S.t=0;const x=L[S.t];try{thLater("gia",m.n+" · "+SVN[S.sv])}catch(e){}
  q$("#wLoai").innerHTML=kd("the",esc(SVN[S.sv])+" "+esc(m.n),`<div class="w-nut">${goi}${zalo(`Chào tiệm, mình hỏi sửa ${m.n}: ${x?x.nn||x.n:SVN[S.sv]}${x?.p>0?", giá "+giaChu(x):""}. Tiệm tư vấn giúp mình.`)}</div>`)+`<div class="w-lo n${Math.min(L.length,4)}">${L.map((t,i)=>`<button type="button" data-t="${i}" aria-pressed="${i===S.t}"><b>${esc(t.nn||t.n)}</b><strong class="${t.p==null?"na":""}">${giaChu(t)}</strong><small>${[t.bh&&"Bảo hành "+t.bh,t.t].filter(Boolean).map(esc).join("<br>")}</small>${L.length<5&&t.d?`<p>${esc(t.d)}</p>`:""}</button>`).join("")||`<p class="rong">Nhắn Zalo để tiệm báo giá.</p>`}</div>`;
  if(kieu==="sv")lan(q$("#wLoai").querySelectorAll(".w-lo>*"),{y:14,buoc:45})}

/* ---------- Bán máy (thu mua): dùng chung biến tm và công thức tmPrice của trang ---------- */
const co=m=>!!BUY[m.n];
const chuanT=()=>{if(!Object.values(BR[tm.b]?.series||{}).flat().some(co))tm.b="iphone";let f=tm.m&&mayCua(tm.b,tm.m);if(!f||!BUY[tm.m]){for(const[ser,l]of Object.entries(BR[tm.b].series)){const m=l.find(z=>co(z)&&!/Duo/.test(z.n))||l.find(co);if(m){f={ser,m};break}}tm.m=f.m.n;tm.g=0}if(!tm.s||!BR[tm.b].series[tm.s])tm.s=f.ser;if(tm.g>=BUY[tm.m][1].length)tm.g=0;if(tm.mode==="xac"&&tm.x.ng==null)tmXacDat(tm.c);return f.m};
const bon=v=>v>=1024?v/1024+"TB":v+"GB";
function veThu(kieu="vao"){chuanT();M.className="w-main thu";M.innerHTML=`<div class="c1">${dau("Bán máy cũ","biết giá ngay","Máy còn dùng hay đã hư vỡ đều thu")}
   <section class="k">${kd("ds","Hãng máy")}<div class="w-hang">${hangS().filter(b=>Object.values(BR[b].series).flat().some(co)).map(b=>hangO(b,b===tm.b,BR[b].n)).join("")}</div></section>
   <section class="k dan">${kd("may","Đời máy")}<div id="wDoi"></div></section></div>
   <div class="c2"><section id="wSan"></section><section class="k" id="wGb"></section></div><section class="k c3">${kd("sao","Máy của bạn ra sao")}<div class="cu" id="wTt"></div></section>`;
  q$("#wDoi").innerHTML=dongCh(tm.b,tm.s,co)+`<div class="w-may">${dayMay(tm.b,tm.s,tm.m,co)}</div>`;veMayT(kieu)}
function veMayT(kieu){const m=chuanT(),h=hinhSua(tm.b,m);if(W.tmau>=h.length)W.tmau=0;const a=h[W.tmau],xac=tm.mode==="xac",l=BR[tm.b].series[mayCua(tm.b,tm.m).ser].filter(co),j=l.findIndex(x=>x.n===tm.m),thieu=!xac&&tm.z==null,p=thieu?null:tmPrice(),[a1,b1]=p||[];tm.col=h.length>1?a.ten:null;
  try{thLater("thu",(xac?"Xác ":"")+tm.m)}catch(e){}
  const B=BUY[tm.m][1];
  veSan({ten:m.n,nhan:xac?"Thu xác":"Thu máy",anh:a?[img(a.sau),...(a.truoc?[img(a.truoc)]:[])]:[],mau:h,im:W.tmau,dem:`${j+1} / ${l.length}`,trai:`<small>${xac?"Giá thu xác":"Giá thu tới"}</small><b class="gia${p?"":" chu"}"${p?' data-gia="1" role="button" tabindex="0"':""}>${p?D(b1):thieu?"Chọn máy zin hay đã sửa":"Liên hệ"}</b>${p&&a1<b1?`<small>thấp nhất</small><b class="g2">${D(a1)}</b>`:""}`,phai:`${B.length&&tmCoGb()?`<small>Dung lượng</small><b>${bon(B[tm.g])}</b>`:""}<small>Tình trạng</small><b>${esc(tmShort(tmCond()[tm.c][0]))}</b>`},kieu);
  q$("#wGb").innerHTML=kd("the","Nhận giá tốt hơn",`<div class="w-nut">${goi}${zalo(tmText())}</div>`)+`<div class="w-gb">${B.length&&tmCoGb()?`<div class="w-chip" role="group" aria-label="Dung lượng">${B.map((v,i)=>`<button type="button" data-g="${i}" aria-pressed="${i===tm.g}"><b>${bon(v)}</b></button>`).join("")}</div>`:""}<p class="w-g">Giá tham khảo. Bấm Nhắn Zalo, tình trạng máy được chép sẵn, gửi kèm vài ảnh để tiệm chốt giá.</p></div>`;
  const nut=(d,on,t,n="",c="")=>`<button type="button" ${d} aria-pressed="${!!on}" class="${c}"><b>${esc(t)}</b>${n?`<small>${esc(n)}</small>`:""}</button>`;
  const y=q$("#wTt").scrollTop;q$("#wTt").innerHTML=`<div class="w-sw">${nut('data-mode="cu"',!xac,"Máy còn dùng")}${nut('data-mode="xac"',xac,"Xác, máy hư")}</div>`+(xac?TMQ.map(([k,q,o,n])=>`<fieldset class="w-f"><legend>${q()}</legend><div>${o.map((t,i)=>nut(`data-x="${k}:${i}"`,n?tm.x[k]?.has(i):tm.x[k]===i,k==="ic"&&!/^(iphone|ipad)$/.test(tm.b)?["Tài khoản sạch","Còn dính tài khoản"][i]:t)).join("")}</div></fieldset>`).join("")
   :`<fieldset class="w-f${thieu?" can":""}"><legend>Máy zin hay đã sửa?</legend><div>${nut('data-z="0"',tm.z===0,"Máy zin")}${nut('data-z="1"',tm.z===1,"Đã qua sửa")}</div></fieldset><fieldset class="w-f mot"><legend>Bề ngoài</legend><div>${TMC.map((c,i)=>nut(`data-c="${i}"`,i===tm.c,c[0],c[1])).join("")}</div></fieldset><fieldset class="w-f"><legend>Máy có lỗi gì không?</legend><div>${TMF.slice(1).map(f=>nut(`data-f="${f[0]}"`,tm.f.has(f[0]),tmShort(f[1]))).join("")}</div></fieldset>`);q$("#wTt").scrollTop=y;
  M.querySelectorAll("#wDoi [data-n]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===tm.m))}

/* ---------- ô nhỏ hiện tại chỗ: bấm giá, bấm linh kiện (anh Hiếu: "bấm vô giá nào thì hiện cái ô giá đó ra, hạn chế chuyển trang") ---------- */
let hopO=null,hopTu=null;
function hop(tu,{anh="",ten,phu="",gia="",than="",tin}){const r=tu?.getBoundingClientRect?.()||{left:(tu?.clientX||innerWidth/2)-20,top:(tu?.clientY||innerHeight/2)-20,width:40,height:40},x=r.left+r.width/2-innerWidth/2,y=r.top+r.height/2-innerHeight/2;
  const cu=hopO;hopTu=cu?hopTu:document.activeElement;cu?.remove();const o=hopO=document.createElement("div");o.id="wHop";
  o.innerHTML=`<div class="h-o" role="dialog" aria-modal="true" aria-label="${esc(ten)}"><button type="button" class="h-x" data-dong="1" aria-label="Đóng">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button><div class="h-a">${anh}</div><div class="h-t"><h2>${esc(ten)}</h2>${phu?`<small>${esc(phu)}</small>`:""}${gia?`<strong class="h-g">${gia}</strong>`:""}<div class="h-d">${than}</div><div class="w-nut">${goi}${zalo(tin)}</div></div></div>`;
  g.append(o);const k=o.firstChild;chay(o,[{opacity:0},{opacity:1}],200);chay(k,[{opacity:0,transform:`translate3d(${x*.55}px,${y*.55}px,0) scale(.55)`},{opacity:1,offset:.5},{opacity:1,transform:"none"}],460);chay(k.querySelector(".h-a img"),[{opacity:0,transform:"scale(.86)"},{opacity:1,transform:"none"}],520,140);lan(k.querySelectorAll(".h-d>*"),{y:10,cho:160,buoc:36});const s=k.querySelector(".h-g");if(s&&/^[\d.]+đ$/.test(s.textContent))so(s,s.textContent);k.querySelector(".h-x").focus({preventScroll:true})}
function dongHop(){const o=hopO;if(!o)return;hopO=null;const a=chay(o,[{opacity:1},{opacity:0}],170,0,"ease-in");o.style.pointerEvents="none";if(a){o.style.opacity=0;a.onfinish=()=>o.remove();setTimeout(()=>o.remove(),400)}else o.remove();if(hopTu?.isConnected)hopTu.focus({preventScroll:true})}
function hopBam(e){if(e.target.id==="wHop"||e.target.closest("[data-dong]"))return dongHop()}
const dongH=(a,b)=>`<div class="h-r"><span>${a}</span><b>${b}</b></div>`;
/* một món sửa: ảnh linh kiện thật và giá từng loại */
function hopSua(tu,b,m,s,chon=-1,ban=null){const L=types(b,m,s),h=hinhSua(b,m)[0],f=MON.find(z=>z[0]===s),ten=SVN[s]+" "+m.n,x=L[chon];
  hop(tu,{ten,phu:ban?"Giá thay, sửa tại tiệm":x?.t||"",anh:h?.ma&&f?`<img src="/bung/anh/${h.ma}/${f[1]}.webp" alt="" onerror="if(this.src.includes('manzin'))this.src=this.src.replace('manzin','man');else this.remove()">`:h?img(h.truoc&&/man|epkinh|camung/.test(s)?h.truoc:h.sau):"",
   than:L.map((t,i)=>`<div class="h-l${i===chon?" on":""}"><span><b>${esc(t.nn||t.n)}</b><small>${[t.bh&&"Bảo hành "+t.bh,t.t].filter(Boolean).map(esc).join(", ")}</small></span><strong>${giaChu(t)}</strong>${t.d&&(i===chon||L.length===1)?`<p>${esc(t.d)}</p>`:""}</div>`).join("")||'<p class="rong">Nhắn Zalo để tiệm báo giá.</p>',
   tin:`Chào tiệm, mình hỏi sửa ${m.n}: ${x?x.nn||x.n:SVN[s]}${x?.p>0?", giá "+giaChu(x):""}. Tiệm tư vấn giúp mình.`});
  hopO.querySelector(".on")?.scrollIntoView({block:"nearest"})}
function moGia(tu){if(W.tab==="sua")return hopSua(tu,S.b,mayCua(S.b,S.n).m,S.sv,S.t);
  if(W.tab==="thu"){const m=chuanT(),p=tmPrice(),h=hinhSua(tm.b,m)[W.tmau]||{};if(!p||tm.mode!=="xac"&&tm.z==null)return;const B=BUY[tm.m][1];return hop(tu,{ten:m.n,phu:tm.mode==="xac"?"Giá thu xác, máy hư":"Giá tiệm thu lại",gia:D(p[1]),anh:h.sau?img(h.sau):"",than:(p[0]<p[1]?dongH("Thấp nhất",D(p[0])):"")+(B.length&&tmCoGb()?dongH("Dung lượng",bon(B[tm.g])):"")+dongH("Tình trạng",esc(tmShort(tmCond()[tm.c][0]))),tin:tmText()})}
  const d=dangM();if(!d)return;const{x,c,h}=d,a=h[W.mau]||h[0],tt=x.tt||{},bh=tt.bh||(x.l==="99"?"1 tháng":"");
  hop(tu,{ten:x.n,phu:[c[0],c[1]].filter(Boolean).join(", "),gia:D(c[2]),anh:a?img(a.sau,a.that?"that":""):"",
   than:[["Loại máy",LOAI[x.l][0]],["Màu",a&&!a.that?a.ten:hoa(x.mau)],["Pin còn",tt.pin?String(tt.pin).replace("%","")+"%":""],["Ngoại hình",tt.ngoai],["Phụ kiện",tt.pk],["Bảo hành",bh]].filter(r=>r[1]).map(r=>dongH(r[0],esc(r[1]))).join(""),
   tin:["Chào tiệm, mình hỏi",LOAI[x.l][0].toLowerCase()+":",x.n,c[0],c[1],"giá "+D(c[2])].filter(Boolean).join(" ")})}

/* ---------- chuyển mục, bấm ---------- */
const HASH={mua:"#mua-may",sua:"#dich-vu",thu:"#thu-mua"};
function ve(kieu){ray();({mua:veMua,sua:veSua,thu:veThu})[W.tab](kieu);if(kieu==="vao"){lan(M.querySelectorAll(".c1>*,.o4>*"),{x:-16,y:0,ms:560,buoc:45});lan(M.querySelectorAll(".d2>*,.c2>.k"),{y:18,ms:600,cho:220,buoc:70});lan(M.querySelectorAll(".c3"),{x:22,y:0,ms:620,cho:200});lan(M.querySelectorAll(".c3 .cu>*"),{cho:340,buoc:36});M.querySelectorAll(".w-t path").forEach(p=>chay(p,[{opacity:0},{opacity:1}],700,500))}}
function mo(t){dongHop();if(t==="pk"){W.tab="mua";W.loai="pk";W.i=null}else{if(t==="mua"&&W.loai==="pk"){W.loai="";W.b="";W.i=null}W.tab=t}W.q="";history.replaceState(null,"",location.pathname+location.search+HASH[W.tab]);ve("vao")}
const kep=(L,j,d)=>L[(j+d+L.length)%L.length];
function buoc(d){W.huong=d;if(W.tab==="mua"){const L=dsB();if(L.length<2)return;const z=kep(L,L.findIndex(z=>z[1]===W.i),d);chonM(z[1]);W.huong=d}
  else if(W.tab==="sua"){const l=BR[S.b].series[mayCua(S.b,S.n).ser].filter(x=>!x.other);S.n=kep(l,l.findIndex(x=>x.n===S.n),d).n;S.mau=0;veMayS(S.tach?"tach":"doi")}
  else{const l=BR[tm.b].series[mayCua(tm.b,tm.m).ser].filter(co);tm.m=kep(l,l.findIndex(x=>x.n===tm.m),d).n;tm.g=0;W.tmau=0;veMayT("doi")}}
g.addEventListener("click",e=>{if(hopO&&e.target.closest("#wHop"))return hopBam(e);const gi=e.target.closest("[data-gia]");if(gi)return moGia(gi);const k=e.target.closest(".may[role=button]");if(k&&W.tab==="mua"){W.tach=!W.tach;return veMayM(W.tach?"tach":"gom")}if(k&&W.tab==="sua"){S.tach=!S.tach;return veSanS(S.tach?"tach":"gom")}
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.tab)return mo(d.tab);if(d.kq)return moKq(d);if(d.buoc)return buoc(+d.buoc);
  if(W.tab==="mua"){if(d.loai){if(d.loai===W.loai)return;W.loai=d.loai;W.b="";W.i=null;W.q="";W.gb=W.pb=W.mau=0;W.huong=1;ray();veMua("doi");return lan(q$("#wDs").children,{})}
    if(d.b){W.b=d.b;W.i=null;W.q="";W.gb=W.pb=W.mau=0;veMua("doi");return lan(q$("#wDs").children,{})}
    if(d.mon){const x=mayTen(KHO()[W.i].n);return hopSua(b,x.b,x.m,d.sv,-1,KHO()[W.i])}if(d.i){if(+d.i!==W.i)chonM(+d.i,W.tach?"tach":"doi");else return moGia(b);if(e.target.closest("strong"))moGia(b);return}if(d.gb){W.gb=+d.gb;W.pb=0;veMayM("gia");return moGia(e)}if(d.pb){W.pb=+d.pb;veMayM("gia");return moGia(e)}if(d.mau){W.mau=+d.mau;return veMayM("mau")}}
  if(W.tab==="sua"){if(d.b){Object.assign(S,{b:d.b,ser:"",n:"",mau:0,t:0});return veSua("doi")}if(d.ser){S.ser=d.ser;veDoiS();return lan(q$(".w-may").children,{buoc:14,n:30})}
    if(d.n){W.huong=1;S.n=d.n;S.mau=0;S.t=0;return veMayS(S.tach?"tach":"doi")}if(d.sv){const cu=S.sv===d.sv;if(d.mon||cu||e.target.closest("strong"))hopSua(b,S.b,mayCua(S.b,S.n).m,d.sv,cu?S.t:-1);if(cu)return;S.sv=d.sv;S.t=0;M.querySelectorAll("[data-sv]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.sv===S.sv));if(!S.tach)veSanS("gia");return veLoai("sv")}
    if(d.t){S.t=+d.t;hopSua(b,S.b,mayCua(S.b,S.n).m,S.sv,S.t);return veLoai()}if(d.mau){S.mau=+d.mau;return veSanS("mau")}}
  if(W.tab==="thu"){if(d.b){Object.assign(tm,{b:d.b,s:null,m:null,g:0});W.tmau=0;return veThu("doi")}if(d.ser){tm.s=d.ser;q$("#wDoi").innerHTML=dongCh(tm.b,tm.s,co)+`<div class="w-may">${dayMay(tm.b,tm.s,tm.m,co)}</div>`;return lan(q$(".w-may").children,{buoc:14,n:30})}
    if(d.n){tm.m=d.n;tm.g=0;W.tmau=0;W.huong=1;return veMayT("doi")}if(d.mau){W.tmau=+d.mau;return veMayT("mau")}
    if(d.g)tm.g=+d.g;else if(d.mode){tm.mode=d.mode;tm.c=0;tm.x={}}else if(d.z){tm.z=+d.z;tm.z?tm.f.add("sua"):tm.f.delete("sua")}else if(d.c)tm.c=+d.c;else if(d.f)tm.f.has(d.f)?tm.f.delete(d.f):tm.f.add(d.f);
    else if(d.x){const[k,j]=d.x.split(":"),i=+j;if(k==="be"){const s=tm.x.be??=new Set;s.has(i)?s.delete(i):(i===4?s.clear():s.delete(4),s.add(i))}else tm.x[k]=i;tmXacMuc()}else return;veMayT("gia")}});
g.addEventListener("keydown",e=>{const k=e.target.closest?.(".may[role=button],[data-gia]");if(k&&(e.key==="Enter"||e.key===" ")){e.preventDefault();k.click()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&hopO)return dongHop();if(hopO||!H.classList.contains("pcw")||/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector("dialog[open]"))return;if(e.key==="ArrowRight")buoc(1);if(e.key==="ArrowLeft")buoc(-1)});
g.addEventListener("input",e=>{if(e.target.closest(".w-loc")){W.q=e.target.value;veDsM()}});

/* ---------- tìm chung: máy cần sửa và máy đang bán ---------- */
const oT=g.querySelector(".w-tim input"),oK=g.querySelector(".w-kq");
function tim(){const v=oT.value.trim();if(v.length<2){oK.hidden=true;return}let r={list:[]};try{r=gsSearch(v)||r}catch(e){}
  const A=(r.list||[]).filter(x=>x.b!=="khac").slice(0,6),t=String(r.term||v).toLowerCase().replace(/\s+/g," ").trim(),B=KHO().map((x,i)=>[x,i]).filter(([x])=>t&&x.c.length&&t.split(" ").every(w=>x.n.toLowerCase().includes(w))).slice(0,6);
  oK.innerHTML=(B.length?`<h3>Mua máy</h3>${B.map(([x,i])=>`<button type="button" data-kq="mua" data-i="${i}"><b>${esc(x.n)}</b><small>${LOAI[x.l][0]}</small><strong>${x.c.length>1?"từ ":""}${D(gia(x))}</strong></button>`).join("")}`:"")+(A.length?`<h3>Sửa chữa</h3>${A.map(x=>`<button type="button" data-kq="sua" data-b="${x.b}" data-n="${esc(x.n)}" data-sv="${x.s||""}"><b>${esc(x.n)}</b><small>${esc(x.s?SVN[x.s]:"Xem giá sửa")}</small><strong>${x.p>0?"từ "+D(x.p):""}</strong></button>`).join("")}`:"")||'<p class="rong">Chưa thấy máy này. Thử gõ tên khác hoặc nhắn Zalo cho tiệm.</p>';oK.hidden=false;
  try{thLater("tim",v,2500)}catch(e){}}
function moKq(d){oK.hidden=true;oT.value="";oT.blur();if(d.kq==="mua"){const x=KHO()[+d.i];if(!x)return;Object.assign(W,{tab:"mua",loai:x.l,b:x.b,i:+d.i,gb:0,pb:0,mau:0,q:""});ve("vao");q$(`#wDs [data-i="${d.i}"]`)?.scrollIntoView({block:"center"})}
  else{Object.assign(S,{b:d.b,ser:"",n:d.n,sv:d.sv||"man",t:0,mau:0,tach:0});W.tab="sua";ve("vao")}history.replaceState(null,"",location.pathname+location.search+HASH[W.tab])}
oT.addEventListener("input",tim);oT.addEventListener("focus",tim);oT.addEventListener("keydown",e=>{if(e.key==="Escape"){oK.hidden=true;oT.blur()}if(e.key==="Enter")oK.querySelector("button")?.click()});
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".w-tim"))oK.hidden=true});

/* ---------- bật, tắt theo cỡ cửa sổ ---------- */
W.tab=location.hash==="#dich-vu"?"sua":/thu-mua|thu-xac/.test(location.hash)?"thu":"mua";
let da=0;const bat=()=>{const on=MQ.matches;H.classList.toggle("pcw",on);g.hidden=!on;if(on&&!da){da=1;ve("vao")}};
const vao=()=>{bat();MQ.addEventListener("change",bat)};
/* đang chạy màn mở giọt nước thì đợi xong mới vào để thấy được hiệu ứng */
if(H.classList.contains("dang-intro")){const o=new MutationObserver(()=>{if(!H.classList.contains("dang-intro")){o.disconnect();vao()}});o.observe(H,{attributes:true,attributeFilter:["class"]})}else vao();
/* dữ liệu ảnh linh kiện tải sau: có rồi thì vẽ lại ảnh máy */
addEventListener("dl-xong",()=>{if(da&&!hopO)W.tab==="mua"?veMayM("gom"):ve("gom")})})();
