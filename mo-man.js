/* Màn mở (26/12/2026): giọt nước nhẹ rơi xuống, chạm mặt nước, nảy lên rồi chảy thành từng chữ và dấu TL của logo. Xong thì cả logo bay vào đúng chỗ trên banner, nền đen rút lên theo.
   Vẽ ngay trên máy khách bằng WebGL từ khuôn mo-man.webp, không dùng video nên không phải chờ tải. Chạm, cuộn hoặc bấm phím là vào trang ngay.
   Đổi logo thì chạy lại tools/mo-man/khuon.py rồi dán hai dòng CHU, DAU mới vào đây */
window.MOMAN=(()=>{
const el=document.documentElement,mo=document.getElementById("moMan"),hen=ms=>new Promise(r=>setTimeout(r,ms)),khung=()=>new Promise(requestAnimationFrame);
/* mỗi chữ: ô trong khuôn x, y, rộng, cao; tâm chữ trên ảnh logo x, y; bán kính giọt nước cùng diện tích. DAU: nửa cam, nửa trắng của logo-mark.png */
const CHU=[[0,0,68,56,31,24,19],[68,0,71,56,93,24,24],[139,0,68,56,160,24,22],[207,0,62,56,224.5,24,23],[0,56,67,56,288.5,24,24],[67,56,64,56,378.5,24,22],[131,56,31,56,422,24,14],[162,56,61,56,464,24,24],[223,56,68,56,525,24,22],[0,112,68,56,617.5,24,24],[68,112,68,56,676.5,23.5,19],[136,112,72,56,737,24,24],[208,112,71,56,809,24,24],[0,168,61,56,873,24,24]],
  DAU=[[0,224,154,146,131.5,123.5,96],[0,370,155,146,287,123.5,97]],KHUON=[300,516];
/* nhịp (giây): rơi, chạm mặt nước, nảy lên, đáp xuống chỗ; NHIP: giọt sau cách giọt trước */
const ROI=.62,CHAM=.16,NAY=.3,DAP=.2,NHIP=.068;

const VS=`attribute vec2 q;uniform vec4 v;uniform vec4 k;varying vec2 p;varying float s;
void main(){p=v.xy+q*v.zw;vec2 c=p;c.y=mix(c.y,2.*k.z-c.y,k.w);s=c.y-k.z;gl_Position=vec4(c.x/k.x*2.-1.,1.-c.y/k.y*2.,0.,1.);}`;
/* o: ô khuôn; c: tâm chữ và nửa ô; g: tâm giọt và hai bán kính; n: px của kênh khoảng cách, độ loang, độ dính, độ đậm;
   m: màu (0 cam, 1 trắng, 2 vòng sóng), bề dài bóng dưới nước, độ mịn mép, đã thành chữ mấy phần (giọt trong như nước, thành chữ thì đặc lại) */
const FS=`precision highp float;varying vec2 p;varying float s;uniform sampler2D K;uniform vec4 o,c,g,n,k,m;
float gop(float a,float b,float r){float h=clamp(.5+.5*(a-b)/r,0.,1.);return mix(b,a,h)+r*h*(1.-h);}
void main(){
 vec2 r=p-g.xy,e=r/g.zw;if(n.y<=0.)e.x/=1.-n.z*smoothstep(.35,-1.,e.y);float l0=length(e);
 if(m.x>1.5){float w=(l0-1.)*g.z/n.x,a=exp(-w*w)*n.w*(.6+.4*e.y/max(l0,.01));gl_FragColor=vec4(vec3(1.,.80,.62)*a,a);return;}
 float d=g.z<.3?-99.:l0<1e-3?min(g.z,g.w):l0*(1.-l0)/max(length(e/g.zw),1e-4),h=0.;vec2 N=e;
 if(n.y>0.){
  vec2 u=(p-c.xy)/c.zw*.5+.5;vec3 t=texture2D(K,o.xy+clamp(u,.004,.996)*o.zw).rgb;
  float x=(t.r-.5)*n.x,f=n.y-length(r);vec2 T=t.gb*2.-1.;
  x=-gop(-x,-f,n.z*.6);T=mix(T,normalize(r+1e-3),.8*(1.-smoothstep(0.,n.z,f)));
  h=clamp(.5+.5*(x-d)/n.z,0.,1.);d=mix(d,x,h)+n.z*h*(1.-h);N=mix(e,T,h);
 }
 float a=smoothstep(-m.z,m.z,d);if(a<.004)discard;
 float q=dot(N,N);if(q>.985)N*=sqrt(.985/q);vec3 V=vec3(N,sqrt(1.-dot(N,N))),R=2.*V.z*V-vec3(0.,0.,1.);
 float C=smoothstep(.15,.95,m.w),sang=.5+.5*dot(V,normalize(vec3(-.42,-.74,.52))),
  z=dot(R,normalize(vec3(-.40,-.72,.57))),den=smoothstep(.80,.93,z)*(.55+.45*smoothstep(.8,1.,z)),
  phu=smoothstep(.93,.985,dot(R,normalize(vec3(.62,-.30,.42))))*mix(.10,.4,C),
  vien=pow(1.-V.z,3.),day=pow(max(0.,dot(V,normalize(vec3(.36,.80,.46)))),2.4),
  lot=smoothstep(-.75,.95,N.y*.95+N.x*.3);
 vec3 chu,giot;
 if(m.x<.5){
  chu=mix(vec3(.50,.10,.0),vec3(1.,.40,.0),smoothstep(.12,.72,sang))+vec3(1.,.50,.10)*day*.55;
  giot=mix(vec3(.60,.15,.0),vec3(1.,.46,.03),lot)+vec3(1.,.62,.22)*(day*.35+vien*.35);
 }else{
  chu=mix(vec3(.50,.55,.64),vec3(1.),smoothstep(.10,.70,sang))+vec3(.20,.16,.12)*day;
  giot=mix(vec3(.10,.12,.16),vec3(.80,.88,.97),lot*lot)+vec3(.85,.92,1.)*(day*.45+vien*.5);
 }
 vec3 M=mix(giot,chu+vien*mix(m.x<.5?vec3(1.,.45,.12):vec3(.9,.95,1.),vec3(.75,.85,1.),step(V.y,0.)*.6)*.55,C);
 M=min(mix(M,vec3(1.),den*(m.x<.5?.86:.95))+phu,1.);
 a*=n.w*mix(m.x<.5?.96:clamp(.42+lot*.5+vien*.5+den,0.,1.),1.,C);
 if(k.w>.5)a*=.3*exp(-s/m.y);
 gl_FragColor=vec4(M*a,a);
}`;

/* dựng bối cảnh theo cỡ màn: s là px của một điểm ảnh chữ logo. Điện thoại dựng đứng xếp hai hàng cho chữ to, màn rộng một hàng như banner */
const boTri=(W,H)=>{
  const hai=W<700&&H>W,s=hai?Math.min(W*.88/556,H*.05/47):Math.min(W*(H>W?.82:.62),1040,H*1.12)/900,cao=47*s,m=(hai?W*.5:s*900*.36)/420,ke=hai?15*s+4:0,
    san=Math.round(H*(hai?.5:.56)),h1=hai?san-cao-ke:san,x1=hai?W/2-277.5*s:W/2-450*s,x2=hai?W/2-743*s:x1,dinh=h1-cao,md=dinh-Math.max(12,16*s)-247*m;
  return{W,H,hai,s,m,cao,san,h1,x1,x2,dinh,mx:W/2-210*m,md}};
const giot=B=>{
  const {s,m}=B,ra=[];
  CHU.forEach((c,i)=>{const duoi=i>8;ra.push({o:c,ti:s,luoi:1.25,tam:17.5*s,mau:duoi?1:0,x:(duoi?B.x2:B.x1)+c[4]*s,y:(duoi?B.san:B.h1)-B.cao/2,cao:B.cao,R:(c[6]+22)*.52*s,t0:.06+i*NHIP+((i*7)%5-2)*.008,san:B.san,len:duoi&&B.hai?.26:.5})});
  DAU.forEach((c,i)=>ra.push({o:c,ti:m,luoi:2,tam:60*m,mau:i,dau:1,x:B.mx+c[4]*m,y:B.md+c[5]*m,cao:247*m,R:c[6]*m*.94,t0:1.05+i*.19,san:B.dinh-1,len:.16,lech:(i?1:-1)*c[6]*m*.2}));
  ra.forEach(h=>h.cham=h.t0+ROI);
  return ra};
const em=x=>x<0?0:x>1?1:x*x*(3-2*x);
/* giọt h ở giây t: tâm x y, hai bán kính, g: đã chảy đầy khuôn mấy phần, dan: co giãn chữ khi đáp */
const dang=(h,t)=>{
  let u=t-h.t0;if(u<0)return null;const R=h.R,L=h.lech||0;
  if(u<ROI){u/=ROI;const k=1+.32*u;return{x:h.x+L,y:-1.4*R+(h.san-R*1.32+1.4*R)*(.38*u+.62*u*u),a:R/Math.sqrt(k),b:R*k,g:0,dan:1,nhon:.5*Math.min(1,u*1.6)}}
  u-=ROI;
  if(u<CHAM){const q=Math.sin(Math.PI*u/CHAM),k=1.32-(h.dau?.66:.92)*q;return{x:h.x+L,y:h.san-R*k,a:R/Math.sqrt(k),b:R*k,g:0,dan:1}}
  u-=CHAM;
  const yb=h.san-R*1.32,ya=h.y-h.cao*h.len,g=em((u-NAY*.5)/(NAY*.5+DAP*.7)),k=1+.32*Math.max(0,1-u/NAY),x=h.x+L*(1-em(u/(NAY+DAP)));let y,dan=1;
  if(u<NAY)y=ya+(yb-ya)*(1-u/NAY)**2;
  else if(u<NAY+DAP)y=ya+(h.y-ya)*((u-NAY)/DAP)**2;
  else{y=h.y;const w=u-NAY-DAP;dan=1-(h.dau?.07:.2)*Math.exp(-w*9)*Math.sin(w*24)}
  return{x,y,a:R/Math.sqrt(k),b:R*k,g,dan}};
/* máy vẽ: trả về hàm ve(giây), máy không chạy được WebGL thì trả về null */
const mayVe=(cv,anh,B,G)=>{
  const gl=cv.getContext("webgl",{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});if(!gl)return null;
  const P=gl.createProgram();for(const[k,ma]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(k);gl.shaderSource(x,ma);gl.compileShader(x);gl.attachShader(P,x)}
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const q=gl.getAttribLocation(P,"q");gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,anh);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  const U={};for(const n of"vkogcnm")U[n]=gl.getUniformLocation(P,n);
  const W=cv.clientWidth,H=cv.clientHeight,r=cv.width/W,min=.62/r,{s,san}=B;gl.viewport(0,0,cv.width,cv.height);
  const tam=(x0,y0,x1,y1,lat)=>{gl.uniform4f(U.v,x0,y0,x1-x0,y1-y0);gl.uniform4f(U.k,W,H,san,lat);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const hat=(x,y,a,b,mau,dam,lat)=>{gl.uniform4f(U.g,x,y,a,b);gl.uniform4f(U.n,1,0,0,dam);gl.uniform4f(U.m,mau,26*s,min,0);tam(x-a-1,y-b-1,x+a+1,y+b+1,lat)};
  /* hàng chữ trên nhún xuống khi giọt lớn của dấu TL đáp lên */
  const nhun=(h,t)=>{let y=0;if(!h.dau&&h.y<B.h1)for(const d of G)if(d.dau){const x=Math.abs(h.x-d.x-d.lech),w=t-d.cham-x/1500;if(w>0)y+=d.R*.2*Math.exp(-((x/d.R/1.9)**2)-w*7.5)*Math.sin(w*21)}return y};
  const chuG=(h,d,t,lat,dam=1)=>{
    const g=d.g,co=1-em(g*1.12),a=Math.max(.01,d.a*co),b=Math.max(.01,d.b*co),w=h.o[2]*h.luoi*h.ti/2*(1+(1-d.dan)*.55),c=h.o[3]*h.luoi*h.ti/2*d.dan,y=d.y+nhun(h,t)+h.cao/2*(1-d.dan),dinh=g>0?g*Math.hypot(w,c)*1.25+h.R*.5:0,k=g>0?Math.max(.02,h.R*.62*(1-em(g*1.05))):d.nhon||0;
    gl.uniform4f(U.o,h.o[0]/KHUON[0],h.o[1]/KHUON[1],h.o[2]/KHUON[0],h.o[3]/KHUON[1]);gl.uniform4f(U.c,d.x,y,w,c);gl.uniform4f(U.g,d.x,y,a,b);gl.uniform4f(U.n,h.tam,dinh,k,dam);gl.uniform4f(U.m,h.mau,26*s,min,g);
    const X=g>0?Math.max(w,a):a+1,Y=g>0?Math.max(c,b):b+1;tam(d.x-X,y-Y,d.x+X,y+Y,lat)};
  const ve=t=>{
    gl.clear(gl.COLOR_BUFFER_BIT);
    const D=G.map(h=>dang(h,t)),bong=1-em((t-2.25)/.35);
    if(bong>0)G.forEach((h,i)=>{if(D[i]&&!h.dau&&san-D[i].y<150*s)chuG(h,D[i],t,1,bong)});
    G.forEach((h,i)=>{const w=t-h.cham;if(w<0||h.dau)return;
      for(let j=0;j<2;j++){const v=(w-j*.13)/.9;if(v>0&&v<1){const R=h.R*(1.1+4.4*Math.pow(v,.62));gl.uniform4f(U.g,h.x,san,R,R*.2);gl.uniform4f(U.n,2+1.8*s,0,1,(j?.2:.42)*(1-v)*(1-v));gl.uniform4f(U.m,2,1,min,0);tam(h.x-R-9,san-R*.2-4,h.x+R+9,san+R*.2+4,0)}}});
    for(const nhom of[h=>h.mau&&!h.dau,h=>!h.mau&&!h.dau,h=>h.dau])G.forEach((h,i)=>{if(D[i]&&nhom(h))chuG(h,D[i],t,0)});
    /* hạt nước li ti bắn lên lúc chạm */
    G.forEach((h,i)=>{const w=t-h.cham-.02,y0=h.san;if(w<0||w>.6)return;const n=h.dau?7:5,R=h.dau?h.R*.42:h.R;
      for(let j=0;j<n;j++){const e=(j+.5)/n*2-1,f=((i*5+j*7)%6)/6,vy=-R*(7+7*f),x=h.x+(h.lech||0)+(h.dau?h.R:0)*e*1.1+R*e*(3.2+2*f)*w,y=y0+vy*w+R*32*w*w,b=R*(.07+.075*((i*3+j*5)%4)/3)*(1-em((w-.3)/.3));if(y<y0&&b>.25)hat(x,y,b,b,h.mau,1,0)}})};
  ve.don=()=>gl.getExtension("WEBGL_lose_context")?.loseContext();return ve};

/* ===== Chạy ===== */
/* CHU_NHO: dòng chữ nhỏ hiện ra; THAY: chữ nước nhường chỗ cho ảnh logo thật; BAY: thời gian bay vào biển hiệu (mili giây) */
const CHU_NHO=2.4,THAY=2.78,BAY=950;
/* đường cong nhịp giống cubic-bezier trong CSS */
const cong=(a,b,c,d)=>t=>{if(t<=0)return 0;if(t>=1)return 1;let l=0,h=1,m=t;for(let i=0;i<18;i++){m=(l+h)/2;3*a*(1-m)**2*m+3*c*(1-m)*m*m+m**3<t?l=m:h=m}return 3*b*(1-m)**2*m+3*d*(1-m)*m*m+m**3},NHAP=[.6,0,.14,1],E=cong(...NHAP);
/* bốn mảnh của logo thật: dấu TL, TRUNG HIEU, STORE, dòng chữ nhỏ. o: vùng cắt trên ảnh gốc x, y, rộng, cao; k: cỡ lúc dựng; x, y: chỗ đứng lúc dựng */
const manhLogo=B=>{
  const {s,m,W}=B,n=B.hai?Math.min(s,W*.78/680):s,T=y=>y-B.cao/2-24*s;
  return[["logo-mark.png",420,[0,0,420,247],m,B.mx,B.md],["logo-text.png",900,[0,0,571,52],s,B.x1,T(B.h1)],["logo-text.png",900,[571,0,329,52],s,B.x2+571*s,T(B.san)],["logo-text.png",900,[0,52,900,38],n,W/2-450*n,B.san+(B.hai?12:10)*s]].map(([src,w,o,k,x,y])=>{
    const d=document.createElement("div"),i=new Image;d.className="mm-l";i.src=src;i.alt="";i.style.cssText=`left:${-o[0]*k}px;top:${-o[1]*k}px;width:${w*k}px`;d.style.cssText=`width:${o[2]*k}px;height:${o[3]*k}px;transform:translate(${x}px,${y}px)`;d.append(i);mo.append(d);return{d,w,o,k,x,y}})};
return(async()=>{
  const xong=()=>{try{history.scrollRestoration="auto"}catch(e){}el.classList.remove("dang-intro","lg-may");el.classList.add("lg-on","vua-mo");hen(700).then(()=>el.classList.remove("vua-mo"))};
  if(!mo){el.classList.add("lg-on");return}
  let dung=0;scrollTo(0,0);mo.addEventListener("wheel",e=>e.preventDefault(),{passive:false});
  const rong=innerWidth,boQua=new Promise(r=>{const f=e=>{if(e.type==="resize"&&innerWidth===rong)return;dung=1;r()};["wheel","touchstart","pointerdown","keydown","resize"].forEach(k=>addEventListener(k,f,{passive:true}))});
  const khuon=new Image;khuon.src="mo-man.webp?v=1";const anh=khuon.decode().then(()=>1,()=>0);
  /* đợi mã của trang chạy xong rồi mới thả giọt đầu tiên để không bị khựng; mở ở thẻ nền thì đợi khách bật sang */
  if(document.readyState==="loading")await new Promise(r=>document.addEventListener("DOMContentLoaded",r,{once:true}));
  if(document.hidden)await new Promise(r=>document.addEventListener("visibilitychange",()=>document.hidden||r()));
  /* khuôn chữ quá 2,5 giây chưa tải xong thì thôi giọt nước, logo hiện nhẹ lên */
  const co=await Promise.race([anh,hen(2500),boQua]);
  if(!dung){
    const W=mo.clientWidth,H=innerHeight,B=boTri(W,H),L=manhLogo(B),cv=document.createElement("canvas"),cao=Math.min(H,Math.ceil(B.san+90*B.s+30)),r=Math.min(3,devicePixelRatio||1,Math.sqrt(3.2e6/W/cao));
    cv.width=Math.round(W*r);cv.height=Math.round(cao*r);cv.style.cssText=`width:${W}px;height:${cao}px`;mo.append(cv);
    let ve=null,mat=0;try{ve=co&&mayVe(cv,khuon,B,giot(B))}catch(e){}
    cv.addEventListener("webglcontextlost",()=>{mat=1});
    const hien=(l,ms,tre=0,y=8)=>{l.d.style.opacity=1;l.d.animate([{opacity:0,transform:`translate(${l.x}px,${l.y+y}px)`},{opacity:1,transform:`translate(${l.x}px,${l.y}px)`}],{duration:ms,delay:tre,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"})};
    if(ve){
      /* máy yếu vẽ dưới chừng 12 hình mỗi giây, hoặc giữa chừng khựng trễ hơn đồng hồ thật 1,2 giây, thì thôi giọt nước, hiện logo rồi nhập luôn */
      let t=0,cu=0,nho=0,k=0,dau=0;
      while(t<THAY&&!dung&&!mat){const n=await khung();if(cu)t+=Math.min(.05,(n-cu)/1000);else dau=n;cu=n;ve(t);if(++k===12&&n-dau>900||(n-dau)/1000-t>1.2)break;if(!nho&&t>CHU_NHO){nho=1;hien(L[3],420)}}
      if(!dung){L.forEach(l=>l.d.style.opacity=1);await cv.animate([{opacity:1},{opacity:0}],{duration:240,fill:"forwards"}).finished}
    }else{L.forEach((l,i)=>hien(l,700,i*110,-22));await Promise.race([hen(1500),boQua])}
    cv.remove();ve&&ve.don();
    if(!dung){
      /* nhập vào biển hiệu: nền đen rút lên, từng mảnh logo bay về đúng chỗ. Đo chỗ của logo ngay lúc này vì phông chữ tải xong có thể làm nó xê dịch */
      const S=document.querySelector("#hero .stage"),D=mo.querySelector(".mm-tam").offsetHeight-mo.querySelector(".mm-vien").getBoundingClientRect().height+5-S.getBoundingClientRect().top,nhip={duration:BAY,easing:`cubic-bezier(${NHAP})`,fill:"forwards"};
      mo.querySelector(".mm-man").animate([{transform:"translateY(0)"},{transform:`translateY(${-D}px)`}],nhip);
      const nen=mo.querySelector(".mm-nen"),c=getComputedStyle(nen),q=new DOMMatrix(c.transform);
      nen.animate([{transform:`translateY(${q.f}px) scale(${q.a})`,opacity:c.opacity},{transform:`translateY(${D}px) scale(1)`,opacity:1}],nhip);
      L.forEach((l,i)=>{const q=document.querySelector(i?".lg-text":".lg-mark").getBoundingClientRect(),f=q.width/l.w,x=q.left+l.o[0]*f-l.x,y=q.top+l.o[1]*f-l.y,N=30;
        /* xếp hai hàng: TRUNG HIEU thu sang trái, STORE dạt sang phải sớm hơn chút, hàng dưới lên sau hàng trên một nhịp, để không mảnh nào đè mảnh nào */
        const bx=B.hai&&(i===1||i===2)?.6:1,ty=B.hai?[0,0,.04,.08][i]:0;
        l.d.animate(Array.from({length:N+1},(_,j)=>{const t=j/N,X=E(t/bx),Y=E((t-ty)/(1-ty)),K=1+(f/l.k-1)*X;return{transform:`translate(${l.x+x*X}px,${l.y+y*Y}px) scale(${K})`}}),{duration:BAY,fill:"forwards"})});
      await hen(160);el.classList.add("lg-may");await hen(BAY-160);
    }
  }
  /* logo thật trên trang nằm đúng ngay dưới, màn mở mờ đi là xong */
  xong();mo.classList.add("tat");await hen(380);mo.remove()})().catch(()=>{mo?.remove();el.classList.remove("dang-intro");el.classList.add("lg-on")});
})();
