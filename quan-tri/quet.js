/* Chụp IMEI, SN để tự điền vào phiếu bảo hành (chạy hết trên máy anh, không gửi ảnh đi đâu).
   1) Đọc mã vạch (hộp máy, tem máy): BarcodeDetector của trình duyệt nếu có, không thì ZXing (quan-tri/ocr/zxing.min.js),
      quét từng dải ngang vì ZXing mỗi lần chỉ đọc 1 mã.
   2) Không có mã vạch thì đọc chữ (màn Cài đặt > Giới thiệu, khay sim, tem): Tesseract (quan-tri/ocr/), chỉ tải lần đầu (~7 MB).
   IMEI chỉ nhận khi đúng 15 số và qua kiểm tra số cuối (Luhn), nên số đọc sai gần như không lọt vào. */
"use strict";
(function(){
  const D="/quan-tri/ocr/";
  const luhn=s=>{let t=0;for(let i=0;i<15;i++){let d=+s[14-i];if(i%2){d*=2;if(d>9)d-=9;}t+=d;}return t%10===0;};
  const nap={};
  const napJS=src=>nap[src]||(nap[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete nap[src];no(new Error("Không tải được bộ đọc"));};document.head.appendChild(s);}));
  function anh(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("Không mở được ảnh"));i.src=u;});}
  function ve(img,maxW,minW){const w0=img.naturalWidth||img.width,h0=img.naturalHeight||img.height;let k=Math.min(1,maxW/Math.max(w0,h0));if(minW&&w0*k<minW)k=minW/w0;
    const c=document.createElement("canvas");c.width=Math.round(w0*k);c.height=Math.round(h0*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c;}
  function xoay(c){const r=document.createElement("canvas");r.width=c.height;r.height=c.width;const g=r.getContext("2d");g.translate(r.width,0);g.rotate(Math.PI/2);g.drawImage(c,0,0);return r;}
  // ước độ nghiêng của ảnh (chụp xiên tay): xoay thử -40..40 độ, góc nào làm các cạnh chữ, vạch dồn thành hàng ngang rõ nhất thì lấy
  function goc(c0){const k=Math.min(1,500/Math.max(c0.width,c0.height)),w=Math.max(1,Math.round(c0.width*k)),h=Math.max(1,Math.round(c0.height*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(c0,0,0,w,h);const d=g.getImageData(0,0,w,h).data,L=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)L[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;
    const P=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(Math.abs(L[i+1]-L[i-1])+Math.abs(L[i+w]-L[i-w])>60)P.push(x,y);}
    if(P.length<200)return 0;let best=0,bv=-1;const bins=new Float32Array(2*(w+h)+4);
    for(let a=-40;a<=40;a++){const r=a*Math.PI/180,s=Math.sin(r),co=Math.cos(r);bins.fill(0);for(let i=0;i<P.length;i+=2)bins[Math.round(-P[i]*s+P[i+1]*co)+w]++;
      let v=0;for(let i=0;i<bins.length;i++)v+=bins[i]*bins[i];if(v>bv){bv=v;best=a;}}
    return best;}
  function xoayGoc(c,deg){const a=deg*Math.PI/180,W=Math.ceil(Math.abs(c.width*Math.cos(a))+Math.abs(c.height*Math.sin(a))),H=Math.ceil(Math.abs(c.width*Math.sin(a))+Math.abs(c.height*Math.cos(a)));
    const r=document.createElement("canvas");r.width=W;r.height=H;const g=r.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,W,H);g.translate(W/2,H/2);g.rotate(a);g.drawImage(c,-c.width/2,-c.height/2);return r;}
  function cat(c,y,h){const r=document.createElement("canvas");r.width=c.width;r.height=h;r.getContext("2d").drawImage(c,0,y,c.width,h,0,0,c.width,h);return r;}
  function loc(ds){const imei=[],sn=[];
    for(const v0 of ds){const v=String(v0||"").trim().toUpperCase().replace(/\s+/g,"");
      if(/^\d{15}$/.test(v)){if(luhn(v)&&!imei.includes(v))imei.push(v);continue;}
      const m=v.match(/^S?([A-Z0-9]{10,12})$/);           // mã vạch số máy trên hộp Apple thường có chữ S đứng đầu
      if(m&&/[A-Z]/.test(m[1])&&/\d/.test(m[1])){const s=(v.length===11||v.length===13)&&v[0]==="S"?v.slice(1):v;if(!sn.includes(s))sn.push(s);}}
    return {imei,sn};}
  async function maVach(img){const out=new Map(),them=(t,y)=>{if(t&&(!out.has(t)||y<out.get(t)))out.set(t,y);},xep=()=>[...out.entries()].sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    if("BarcodeDetector" in window){try{const d=new BarcodeDetector({formats:["code_128","code_39","qr_code","data_matrix","ean_13"]});(await d.detect(img)).forEach(x=>them(x.rawValue,x.boundingBox?x.boundingBox.y:0));if(out.size)return xep();}catch(e){}}
    await napJS(D+"zxing.min.js");const Z=window.ZXing,h=new Map();
    h.set(Z.DecodeHintType.TRY_HARDER,true);h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.CODE_128,Z.BarcodeFormat.CODE_39,Z.BarcodeFormat.QR_CODE,Z.BarcodeFormat.DATA_MATRIX]);
    const rd=new Z.MultiFormatReader();rd.setHints(h);
    const thu=(cv,y0)=>{try{const r=rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))));const pt=(r.getResultPoints()||[])[0];them(r.getText(),y0+(pt?pt.getY():0));}catch(e){}try{rd.reset();}catch(e){}};
    const quet=c=>{thu(c,0);const n=12,hh=Math.max(40,Math.round(c.height/n*2));for(let i=0;i<n;i++){const y=Math.max(0,Math.min(c.height-hh,Math.round(i*c.height/n-hh/4)));thu(cat(c,y,hh),y);}};
    const c=ve(img,2000);quet(c);if(!out.size){const a=goc(c);if(Math.abs(a)>=3)quet(xoayGoc(c,-a));}if(!out.size)quet(xoay(c));
    return xep();}
  let W=null,Wp=null;
  /* 1/1/2027: nạp sẵn bộ đọc chữ ngay lúc anh bấm nút chụp, trong lúc chọn ảnh thì bộ đọc đã sẵn sàng */
  const lamW=()=>Wp||(Wp=(async()=>{await napJS(D+"tesseract.min.js");W=await window.Tesseract.createWorker("eng",1,{workerPath:D+"worker.min.js",corePath:D,langPath:D,gzip:true,workerBlobURL:false});return W;})().catch(e=>{Wp=null;throw e;}));
  window.bhNapTruoc=()=>{lamW().catch(()=>{});};
  async function chu(img,bao,man){
    if(!W){bao&&bao(Wp?"Đang mở bộ đọc chữ…":"Đang tải bộ đọc chữ (lần đầu hơi lâu)…");await lamW();}
    bao&&bao("Đang đọc chữ trong ảnh…");
    // 30/12: IMEI trên màn Giới thiệu là chữ xám nhạt, đọc ảnh thường là mất cả dòng số. San đều nền trước rồi mới đọc.
    const xam=ve(img,2400,1400);let nen0=null,n0=null;const NEN=()=>nen0||(nen0=san(xam)),N=()=>n0==null?(n0=goc(xam)):n0;   // 1/1/2027: san nền, đo độ nghiêng chỉ làm khi cần đọc cách khác
    const MA=/\b(CPH\d{4}|RMX\d{4}|SM-?[A-Z]\d{3}|V2\d{3})/,co=r=>(r.imei.length||r.sn.length)&&!r.thieu||(MA.test(r.chu)&&!/IME[I1l]|s[eéè]\s*-?\s*ri\b|serial/i.test(r.chu));   // màn Giới thiệu Android chỉ có tên máy, không có IMEI: khỏi đọc lại
    let hay=null;
    /* cách chính: tự tìm hàng chữ, đọc trang đã xếp gọn. IMEI phải được hai lần đọc khác cỡ ra giống nhau (hoặc khớp dòng MEID) mới nhận là chắc */
    const phieu=new Map(),bau=(r,d)=>{for(const x of r.imei.slice(0,1))phieu.set(x,(phieu.get(x)||0)+d);};
    const theoHang=async(anhVao,co1,manh)=>{const T=timHang(anhVao,manh);let q=0;for(const [cao,loc] of [[co1,0],[co1+14,1],[co1-10,1]]){
        const H={hang:loc?T.hang.filter(h=>h.phan.reduce((s,p)=>s+p.n,0)>=14):T.hang,catDong:T.catDong},c=trang(H,cao);if(!c)return false;
        await W.setParameters({tessedit_pageseg_mode:"6"});const r=docChu((await W.recognize(c)).data.text||"");bau(r,r.meid?2:1);
        if(!hay)hay=r;else{if(!hay.sn.length)hay.sn=r.sn;for(const k of ["may","dl","ram","dlNhieu"])if(!hay[k]&&r[k])hay[k]=r[k];hay.chu+="\n"+r.chu;hay.coIm=hay.coIm||r.coIm;hay.coSn=hay.coSn||r.coSn;}
        const nhat=[...phieu].sort((a,b)=>b[1]-a[1])[0];if(nhat){hay.imei=[nhat[0]];hay.ngo=nhat[1]<2;}
        hay.thieu=(hay.coIm&&!hay.imei.length)||(hay.coSn&&!hay.sn.length);
        if(hay.imei.length?!hay.ngo&&!(hay.coSn&&!hay.sn.length):co(hay))return true;
        if(!hay.coIm&&!hay.coSn&&!hay.imei.length)return false;
        bao&&bao("Đang đọc lại cho chắc…");}
      return !!(hay.imei.length||hay.sn.length);};
    /* ảnh nằm ngang: hàng chữ hiện ra rõ hơn hẳn khi xoay 90 độ */
    const dem=c=>timHang(c).hang.reduce((s,h)=>s+(h.n>=8&&Math.abs(h.k)<.3?h.n:0),0),nga=man?null:ve(img,1500,900),nga9=man?null:xoay(nga),tu=Date.now(),lau=()=>Date.now()-tu>14000;
    if(!man&&dem(nga9)>dem(nga)*1.6+20){for(const c of [xoay(xam),xoay(xoay(xoay(xam)))])if(await theoHang(c,40)||co(hay||{imei:[],sn:[],chu:""}))return hay;}
    const xong=await theoHang(xam,40);if(xong&&(hay.sn.length||!/EID/.test(hay.chu)))return hay;   // có dòng EID là màn *#06#, Giới thiệu: thường có cả số sê-ri, đọc thêm cách mảnh để lấy
    if(await theoHang(xam,40,true)||xong)return hay;
    if(Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height)>2800&&hay&&(hay.coIm||hay.coSn)&&await theoHang(ve(img,3600,1400),40))return hay;
    bao&&bao("Đang đọc cách khác…");
    const doc=async(c,psm)=>{await W.setParameters({tessedit_pageseg_mode:psm});const r=docChu((await W.recognize(c)).data.text||"");
      /* gộp các lần đọc: lần này được IMEI, lần kia được sê-ri thì lấy cả hai */
      if(r.imei.length&&!r.meid&&!(hay&&hay.imei.length))r.ngo=true;
      if(!hay)hay=r;else{if(!hay.imei.length&&r.ngo)hay.ngo=true;if(!hay.imei.length)hay.imei=r.imei;if(!hay.sn.length)hay.sn=r.sn;for(const k of ["may","dl","ram","dlNhieu"])if(!hay[k]&&r[k])hay[k]=r[k];hay.chu+="\n"+r.chu;hay.coIm=hay.coIm||r.coIm;hay.coSn=hay.coSn||r.coSn;}
      hay.thieu=(hay.coIm&&!hay.imei.length)||(hay.coSn&&!hay.sn.length);   // thấy chữ IMEI hoặc Số sê-ri mà chưa đọc ra số thì đọc thêm lần nữa
      return co(hay);};
    // ảnh chụp xiên (vd màn *#06# cầm tay) thì xoay thẳng trước, Tesseract chỉ đọc tốt chữ nằm ngang
    if(Math.abs(N())>=3&&await doc(xoayGoc(NEN(),-N()),"3"))return hay;
    if(!lau()&&await doc(NEN(),"3"))return hay;
    bao&&bao("Đang đọc lại lần nữa…");
    if(!hay)hay=docChu("");
    const it=r=>(r.chu.match(/[A-Za-z0-9]{3,}/g)||[]).length<8;let vang=it(hay);
    for(const [c,p] of [[NEN(),"6"],[xam,"3"],[NEN(),"11"]]){if(lau())break;if(await doc(c,p))return hay;vang=vang&&it(hay);if(vang&&p==="3")break;}   // gần như không có chữ: ảnh mặt lưng máy, khỏi đọc thêm
    return hay;}
  /* đổi ra xám rồi so từng điểm với độ sáng trung bình quanh nó: nền loá, ám màu thành trắng, chữ nhạt thành đậm. Chỗ nền tối (máy để giao diện tối) thì đảo, chữ sáng cũng thành đậm */
  function san(c0){const w=c0.width,h=c0.height,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(c0,0,0);const px=g.getImageData(0,0,w,h),a=px.data,L=new Float32Array(w*h),W1=w+1,S=new Float64Array(W1*(h+1)),r=Math.max(8,Math.round(w/40));
    for(let i=0;i<w*h;i++)L[i]=.299*a[i*4]+.587*a[i*4+1]+.114*a[i*4+2];
    for(let y=0;y<h;y++){let q=0;for(let x=0;x<w;x++){q+=L[y*w+x];S[(y+1)*W1+x+1]=S[y*W1+x+1]+q;}}
    for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),tb=(S[y1*W1+x1]-S[y0*W1+x1]-S[y1*W1+x0]+S[y0*W1+x0])/((x1-x0)*(y1-y0)),i=(y*w+x)*4,q=L[y*w+x]-tb;
      a[i]=a[i+1]=a[i+2]=Math.max(0,Math.min(255,255+(tb<110?-q:q)*3));}}
    g.putImageData(px,0,0);return c;}
  /* 31/12: chụp cả bàn làm việc, nền màn hình loang màu thì đọc nguyên ảnh là ra chữ rác. Nên tự tìm các hàng chữ trước (các nét cùng cỡ, đứng thẳng hàng),
     cắt từng hàng ra nền trắng chữ đen, xoay thẳng, rồi mới đưa cho bộ đọc. Chữ sáng và chữ tối tìm riêng, không đảo lẫn trong một hàng. */
  /* 2/1/2027: máy viền đen, số nằm sát mép màn hình (vd *#06# trên iPhone 15, 16) thì nền trung bình bị viền đen kéo xuống, số cuối và chữ IMEI, SN dính vào nền nên mất.
     Cách "mảnh" chỉ giữ nét mỏng hơn 15 điểm: vùng rộng như nền, viền máy tự mất, không phụ thuộc chỗ chữ đứng */
  function netManh(L,w,h,r){const loc1=(A,ngang,lon)=>{const B=new Float32Array(w*h),n=ngang?w:h,m=ngang?h:w,b=ngang?1:w,c=ngang?w:1,Q=new Int32Array(n);
      for(let j=0;j<m;j++){const o=j*c;let d=0,e=0;for(let i=0;i<n+r;i++){if(i<n){const v=A[o+i*b];while(e>d&&(lon?A[o+Q[e-1]*b]<=v:A[o+Q[e-1]*b]>=v))e--;Q[e++]=i;}const k=i-r;if(k>=0){while(Q[d]<k-r)d++;B[o+k*b]=A[o+Q[d]*b];}}}return B;};
    const hai=(A,lon)=>loc1(loc1(A,true,lon),false,lon),mo=hai(hai(L,false),true),dong=hai(hai(L,true),false),D=new Float32Array(w*h);for(let i=0;i<w*h;i++)D[i]=2*L[i]-mo[i]-dong[i];return D;}
  function timHang(c0,manh){const w=c0.width,h=c0.height,a=c0.getContext("2d").getImageData(0,0,w,h).data,L=new Float32Array(w*h),W1=w+1,S=new Float64Array(W1*(h+1)),r=Math.max(10,Math.round(Math.min(w,h)/45));
    for(let i=0;i<w*h;i++)L[i]=.299*a[i*4]+.587*a[i*4+1]+.114*a[i*4+2];
    for(let y=0;y<h;y++){let q=0;for(let x=0;x<w;x++){q+=L[y*w+x];S[(y+1)*W1+x+1]=S[y*W1+x+1]+q;}}
    const D=manh?netManh(L,w,h,Math.max(6,Math.round(Math.min(w,h)/200))):new Float32Array(w*h);if(!manh)for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1);D[y*w+x]=L[y*w+x]-(S[y1*W1+x1]-S[y0*W1+x1]-S[y1*W1+x0]+S[y0*W1+x0])/((x1-x0)*(y1-y0));}}
    const hang=[],st=new Int32Array(w*h),cao=h/14;
    for(const s of [1,-1]){const da=new Uint8Array(w*h),N=[];
      for(let i0=0;i0<w*h;i0++){if(da[i0]||D[i0]*s<22)continue;let n=0,k=0,x0=w,x1=0,y0=h,y1=0,dm=0;st[n++]=i0;da[i0]=1;
        while(n){const i=st[--n],x=i%w,y=(i-x)/w;k++;dm+=D[i]*s;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
          for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!da[j]&&D[j]*s>=22){da[j]=1;st[n++]=j;}}}
        const W=x1-x0+1,H=y1-y0+1;if(H<9||H>cao||W>H*3.2||k<H*1.2||k>W*H*.93&&W>H*.5)continue;N.push({x0,x1,y0,y1,W,H,cx:(x0+x1)/2,cy:(y0+y1)/2,d:dm/k});}
      N.sort((p,q)=>p.x0-q.x0);
      /* nối nét với nét kế bên phải: cùng cỡ, cùng hàng, cách không quá xa */
      const sau=new Array(N.length).fill(-1),truoc=new Array(N.length).fill(-1);
      for(let i=0;i<N.length;i++){const p=N[i];let b=-1,bv=1e9;for(let j=i+1;j<N.length&&N[j].x0<p.x1+p.H*1.5;j++){const q=N[j],m=Math.max(p.H,q.H);
          if(q.cx<=p.cx||q.x0<p.x1-p.H*.3||Math.min(p.H,q.H)<m*.62||Math.abs(q.y1-p.y1)>m*.3||q.d<p.d*.45||p.d<q.d*.45)continue;const v=q.x0-p.x1+Math.abs(q.y1-p.y1)*2;if(v<bv){bv=v;b=j;}}
        if(b>=0&&truoc[b]<0){sau[i]=b;truoc[b]=i;}}
      const G=[];for(let i=0;i<N.length;i++)if(truoc[i]<0){const g=[];for(let j=i;j>=0;j=sau[j])g.push(N[j]);if(g.length>1)G.push(g);}
      const T=G.map(g=>{const H=g.map(x=>x.H).sort((p,q)=>p-q)[g.length>>1],n=g.length;let mx,my,k,g1=g;
        for(let l=0;l<3;l++){const m=g1.length;mx=g1.reduce((t,x)=>t+x.cx,0)/m;my=g1.reduce((t,x)=>t+x.y1,0)/m;let u=0,v=0;for(const x of g1){u+=(x.cx-mx)*(x.y1-my);v+=(x.cx-mx)**2;}k=v?u/v:0;
          const g2=g.filter(x=>Math.abs(x.y1-my-k*(x.cx-mx))<Math.max(1.6,H*.09));if(g2.length<Math.max(5,n*.6)||g2.length===m)break;g1=g2;}   // chữ Q, dấu phẩy có đuôi thò xuống làm lệch đường kẻ hàng thì bỏ ra
        return {n,H,mx,my,k,x0:g[0].x0,x1:g[n-1].x1,s,d:g.reduce((t,x)=>t+x.d,0)/n};});
      /* hàng chính có từ 8 nét; nhãn (IMEI, SN) nằm cùng đường kẻ thì ghép vào bên trái */
      const dung=new Set(),C=T.filter(t=>(t.n>=8||manh&&t.n>=5&&t.x1-t.x0>t.H*5.5)&&Math.abs(t.k)<.6).sort((p,q)=>q.n-p.n);
      for(const t of C){if(dung.has(t))continue;dung.add(t);const z=[t];for(const o of T)if(!dung.has(o)&&o.H>t.H*.6&&o.H<t.H*1.6&&Math.abs(o.my-(t.my+t.k*(o.mx-t.mx)))<t.H*(.45+Math.abs(o.mx-t.mx)*.0004)){z.push(o);dung.add(o);}
        hang.push({...t,phan:z.sort((p,q)=>p.x0-q.x0)});}
      for(const t of T)if(!dung.has(t)&&t.n>=4&&Math.abs(t.k)<.3)hang.push({...t,phan:[t]});}
    /* cắt một đoạn chữ thành ảnh cao cỡ cao px, thẳng hàng, chữ đen nền trắng */
    const catDong=(t,cao)=>{const k=cao/t.H,le=t.H*.75,x0=t.x0-le,W=Math.max(8,Math.round((t.x1-t.x0+le*2)*k)),H=Math.round(cao*1.8),o=document.createElement("canvas");o.width=W;o.height=H;const g=o.getContext("2d"),im=g.createImageData(W,H),R=im.data,m=235/Math.max(30,t.d*1.15);
      const co=1/Math.sqrt(1+t.k*t.k),si=t.k*co,yb=t.my+t.k*((t.x0+t.x1)/2-t.mx),xb=(t.x0+t.x1)/2;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x-W/2)/k,v=(y-cao*1.38)/k,X=xb+u*co-v*si,Y=yb+u*si+v*co,i=(y*W+x)*4;let q=0;const xi=Math.floor(X),yi=Math.floor(Y);
        if(xi>=0&&yi>=0&&xi<w-1&&yi<h-1){const fx=X-xi,fy=Y-yi,j=yi*w+xi;q=((D[j]*(1-fx)+D[j+1]*fx)*(1-fy)+(D[j+w]*(1-fx)+D[j+w+1]*fx)*fy)*t.s;}
        R[i]=R[i+1]=R[i+2]=Math.max(0,Math.min(255,255-q*m));R[i+3]=255;}
      g.putImageData(im,0,0);return o;};
    return {hang:hang.sort((p,q)=>p.my-q.my),catDong};}
  /* xếp các hàng tìm được thành một trang giấy trắng gọn gàng; hai đoạn cùng hàng đặt cạnh nhau */
  function trang(T,cao){const D=T.hang.map(h=>h.phan.map(p=>T.catDong(p,cao)));if(!D.length)return null;const W=Math.max(...D.map(d=>d.reduce((s,c)=>s+c.width+cao*.3,0)))+cao*2,H=Math.round(D.length*cao*2.1+cao*2);
    if(W*H>14e6)return null;const c=document.createElement("canvas");c.width=Math.round(W);c.height=H;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,H);let y=cao;for(const d of D){let x=cao;for(const o of d){g.drawImage(o,x,y);x+=Math.round(o.width+cao*.3);}y+=Math.round(cao*2.1);}
    return c;}
  function docChu(t){
    const ds=[],dong=t.split(/\n/).filter(l=>l.trim()),NH=/serial|\bs[eéè]\s*-?\s*ri\b|^[^A-Za-z0-9]{0,4}s\/?n\b/i,sua=x=>x.length===11?x:x.replace(/O/g,"0").replace(/I/g,"1");   // số sê-ri Apple (10, 12 ký tự) không có chữ O, I
    for(const l of dong){
      if(/IME[I1l|\]]\s*[-:]?\s*2(?!\d{1,14}\b)|IMEI\s*thứ\s*2|\b(EID|MEID)\b(?!.*IMEI)/i.test(l)&&!/IMEI\s*\/\s*MEID/i.test(l))continue;   // bỏ dòng IMEI 2, EID, MEID: anh chỉ lấy IMEI 1
      // dãy số có thể bị cách: 35 667908 123456 7; chữ O, I, l lẫn trong dãy số thì đổi thành 0, 1
      for(const m of l.matchAll(/[\dOIl|](?:[\s\-]?[\dOIl|]){13,40}/g)){const s=m[0].replace(/[O]/g,"0").replace(/[Il|]/g,"1").replace(/[\s\-]/g,"");
        if(s.length===15)ds.push(s);
        else if(s.length<=17){const w=[];for(let i=0;i+15<=s.length;i++){const x=s.slice(i,i+15);if(luhn(x))w.push(x);}   // dính chữ số của nhãn "IMEI2" hoặc IMEISV
          const x=w.find(v=>/^(35|01|86|99)/.test(v))||w[0];if(x)ds.push(x);}}
      if(NH.test(l)){const lay=x=>(x||"").toUpperCase().match(/(?<!\S)[A-Z0-9]{10,12}(?!\S)/g),sau=dong[dong.indexOf(l)+1]||"",m=lay(l)||(/^\s*[A-Z0-9]{10,12}\s*$/.test(sau)?lay(sau):null);if(m)ds.push(...m.filter(x=>/\d/.test(x)&&/[A-Z]/.test(x)).map(sua));}}
    let r=loc(ds);r.chu=t;r.coIm=dong.some(l=>/\bIME[I1l|]\b/.test(l)&&!/EID/.test(l));r.coSn=dong.some(l=>NH.test(l));
    /* không đọc được dòng IMEI mà có dòng MEID: trên iPhone MEID là 14 số đầu của IMEI, số thứ 15 tính ra được */
    for(const l of dong){const m=/MEID/i.test(l)&&!/IMEI/i.test(l)&&l.replace(/[\s\-]/g,"").match(/(?:^|\D)((?:35|01|86|99)\d{12})(?!\d)/);if(!m)continue;
      const x=[..."0123456789"].map(i=>m[1]+i).find(luhn);if(!r.imei.length){r.imei=[x];}else if(r.imei[0]===x)r.meid=true;break;}
    const mm=t.match(/i ?Phone[ \t]*(1[0-9]e?|[6-9]|X[RS]?|SE)\b(\s*(Pro\s*Max|Pro|Plus|Max|mini)\b)?/i);   // tên kiểu máy trên màn Giới thiệu
    if(mm)r.may=("iPhone "+mm[1].toUpperCase().replace(/(\d)E$/,"$1e")+(mm[3]?" "+mm[3].replace(/\s+/g," ").replace(/^max$/i,"Max").replace(/^pro/i,"Pro").replace(/plus/i,"Plus"):"")).trim();
    const dl=t.match(/(?<![\d.,])(16|32|64|128|256|512)\s?GB\b|\b([12])\s?TB\b/i);if(dl)r.dl=dl[1]?dl[1]+"GB":dl[2]+"TB";   // dung lượng in trên hộp hoặc màn Giới thiệu
    {const a=t.match(/\bRAM\b[\s\S]{0,40}?(?<![\d+])(2|3|4|6|8|12|16)(?:[.,]0+)?\s?GB\b/);if(a)r.ram=a[1];const s=new Set([...t.matchAll(/(?<![\d.,])(16|32|64|128|256|512)\s?GB\b/g)].map(x=>x[1]));if(s.size>1)r.dlNhieu=true;}
    /* 31/12: bỏ hẳn việc đoán số sê-ri theo dạng chữ, vì ảnh nhiều đồ vật là đoán bừa ra số không có thật */
    return r;}
  window.bhDocChu=docChu;
  /* ảnh chụp màn hình điện thoại (PNG, khung dọc dài): màn Giới thiệu, *#06#. Không có mã vạch nên đọc chữ luôn, khỏi dò mã vạch */
  const laMan=(file,img)=>{const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;return /png/i.test(file.type||"")&&h>w*1.9;};
  window.bhQuet=async function(file,bao){const img=await anh(file);
    try{if(laMan(file,img)){const c=await chu(img,bao,true);if(c.imei.length||c.sn.length||c.may)return Object.assign(c,{cach:"chữ"});}
      bao&&bao("Đang tìm mã vạch…");let r=loc(await maVach(img));
      if(r.imei.length&&r.sn.length)return Object.assign(r,{cach:"mã vạch"});
      if(r.imei.length||r.sn.length){   // mã vạch mới có 1 trong 2: đọc thêm chữ để lấy số còn lại, tên máy, dung lượng; số từ mã vạch luôn được ưu tiên
        try{const c=await chu(img,bao);if(!r.imei.length){r.imei=c.imei;r.ngo=c.ngo;}if(!r.sn.length)r.sn=c.sn;for(const k of ["may","dl","ram","dlNhieu","chu"])r[k]=c[k];}catch(e){}
        return Object.assign(r,{cach:"mã vạch"});}
      r=bauSn(await chu(img,bao));return Object.assign(r,{cach:"chữ"});}
    finally{URL.revokeObjectURL(img.src);}};
  /* số sê-ri không có số kiểm tra như IMEI: các lần đọc lệch nhau một ký tự (4 với A, 8 với B) thì lấy bản ra nhiều lần nhất */
  const bauSn=r=>{const s=r.sn[0];if(!s||!r.chu)return r;const P=new Map();for(const m of r.chu.toUpperCase().matchAll(/(?<![A-Z0-9])[A-Z0-9]{10,12}(?![A-Z0-9])/g)){const x=m[0].length===11?m[0]:m[0].replace(/O/g,"0").replace(/I/g,"1");if(x.length!==s.length||!/\d/.test(x))continue;let d=0;for(let i=0;i<x.length;i++)d+=x[i]!==s[i];if(d<=1)P.set(x,(P.get(x)||0)+1);}
    const h=[...P].sort((a,b)=>b[1]-a[1])[0];if(h&&h[1]>(P.get(s)||0))r.sn[0]=h[0];return r;};
  /* nhiều ảnh của CÙNG một máy (vd một ảnh có tên máy và sê-ri, một ảnh có IMEI): đọc từng ảnh rồi gộp. r.lech = các ảnh ra IMEI khác nhau */
  window.bhQuetNhieu=async function(files,bao){files=[...files];const g={imei:[],sn:[],chu:"",cach:"",lung:[]};let loi=null;
    for(let i=0;i<files.length;i++){let r;try{r=await window.bhQuet(files[i],bao&&(t=>bao(files.length>1?`Ảnh ${i+1}/${files.length}: ${t}`:t)));}catch(e){loi=e;continue;}
      if(!r.imei.length&&!r.sn.length&&!r.may&&!r.dl){r.sn=[];g.lung.push(files[i]);}
      if(r.imei[0]){if(g.imei[0]&&!g.imei.includes(r.imei[0])&&!r.imei.includes(g.imei[0]))g.lech=true;if(!g.imei.length&&r.ngo)g.ngo=true;else if(g.imei.includes(r.imei[0]))g.ngo=false;for(const x of r.imei)if(!g.imei.includes(x))g.imei.push(x);}
      if(r.sn[0]){if(!g.sn.length)g.sn=[r.sn[0]];}
      if(r.may&&!g.may)g.may=r.may;if(r.dl&&!g.dl)g.dl=r.dl;if(r.ram&&!g.ram)g.ram=r.ram;if(r.dlNhieu)g.dlNhieu=true;g.chu+="\n"+(r.chu||"");g.cach=g.cach||r.cach;}
    if(loi&&!g.cach)throw loi;
    return g;};
  /* đoán màu máy từ ảnh mặt lưng: lấy màu chiếm nhiều nhất ở giữa ảnh, so với bảng màu của đúng đời máy đó.
     ds=[[mã,tên,"#hex"]]. Trả {ma,ten} khi một màu gần hơn hẳn, {ngo:[tên,tên]} khi hai màu gần ngang nhau, null khi không giống màu nào */
  const lab=(r,g,b)=>{const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92;},h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;r=f(r);g=f(g);b=f(b);
    const x=h((.4124*r+.3576*g+.1805*b)/.95047),y=h(.2126*r+.7152*g+.0722*b),z=h((.0193*r+.1192*g+.9505*b)/1.08883);return [116*y-16,500*(x-y),200*(y-z)];};
  window.bhMau=async function(file,ds){ds=ds.filter(x=>/^#[0-9a-f]{6}$/i.test(x[2]||""));if(!ds.length)return null;const img=await anh(file);
    const c=ve(img,240),w=c.width,h=c.height;URL.revokeObjectURL(img.src);const d=c.getContext("2d").getImageData(Math.round(w*.3),Math.round(h*.3),Math.round(w*.4),Math.round(h*.45)).data,O=new Map();
    for(let i=0;i<d.length;i+=4){const L=lab(d[i],d[i+1],d[i+2]),k=L.map(v=>Math.round(v/9)).join();let o=O.get(k);if(!o)O.set(k,o=[0,0,0,0]);o[0]++;for(let j=0;j<3;j++)o[j+1]+=L[j];}
    const o=[...O.values()].sort((a,b)=>b[0]-a[0])[0],m=[1,2,3].map(j=>o[j]/o[0]);
    const L=ds.map(([ma,ten,x])=>{const q=lab(...[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)));return {ma,ten,k:Math.hypot((m[0]-q[0])*.55,m[1]-q[1],m[2]-q[2])};}).sort((a,b)=>a.k-b.k);   // độ sáng đổi theo đèn nên tính nhẹ hơn sắc màu
    if(L[0].k>32)return null;if(L[1]&&L[1].k<L[0].k*1.6+3)return {ngo:[L[0].ten,L[1].ten]};return L[0];};
  window.bhLuhn=luhn;
})();
