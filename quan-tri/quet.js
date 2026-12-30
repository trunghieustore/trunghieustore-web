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
  let W=null;
  async function chu(img,bao){await napJS(D+"tesseract.min.js");
    if(!W){bao&&bao("Đang tải bộ đọc chữ (lần đầu hơi lâu)…");
      W=await window.Tesseract.createWorker("eng",1,{workerPath:D+"worker.min.js",corePath:D,langPath:D,gzip:true,workerBlobURL:false});}
    bao&&bao("Đang đọc chữ trong ảnh…");
    // 30/12: IMEI trên màn Giới thiệu là chữ xám nhạt, đọc ảnh thường là mất cả dòng số. San đều nền trước rồi mới đọc.
    const xam=ve(img,2400,1400),nen=san(xam),n=goc(xam),co=r=>r.imei.length||(r.sn.length&&!r.snDoan);let hay=null;
    const doc=async(c,psm)=>{await W.setParameters({tessedit_pageseg_mode:psm});const r=docChu((await W.recognize(c)).data.text||"");if(!hay||co(r))hay=r;return co(r);};
    // ảnh chụp xiên (vd màn *#06# cầm tay) thì xoay thẳng trước, Tesseract chỉ đọc tốt chữ nằm ngang
    if(Math.abs(n)>=3&&await doc(xoayGoc(nen,-n),"3"))return hay;
    if(await doc(nen,"3"))return hay;
    bao&&bao("Đang đọc lại lần nữa…");
    for(const [c,p] of [[nen,"6"],[xam,"3"],[nen,"11"]])if(await doc(c,p))return hay;
    return hay;}
  /* đổi ra xám rồi so từng điểm với độ sáng trung bình quanh nó: nền loá, ám màu thành trắng, chữ nhạt thành đậm */
  function san(c0){const w=c0.width,h=c0.height,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(c0,0,0);const px=g.getImageData(0,0,w,h),a=px.data,L=new Float32Array(w*h),W1=w+1,S=new Float64Array(W1*(h+1)),r=Math.max(8,Math.round(w/40));
    for(let i=0;i<w*h;i++)L[i]=.299*a[i*4]+.587*a[i*4+1]+.114*a[i*4+2];
    for(let y=0;y<h;y++){let q=0;for(let x=0;x<w;x++){q+=L[y*w+x];S[(y+1)*W1+x+1]=S[y*W1+x+1]+q;}}
    for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),tb=(S[y1*W1+x1]-S[y0*W1+x1]-S[y1*W1+x0]+S[y0*W1+x0])/((x1-x0)*(y1-y0)),i=(y*w+x)*4;
      a[i]=a[i+1]=a[i+2]=Math.max(0,Math.min(255,255+(L[y*w+x]-tb)*3));}}
    g.putImageData(px,0,0);return c;}
  function docChu(t){
    const ds=[],dong=t.split(/\n/),NH=/serial|s[eéè]\s*-?\s*ri|\bs\/?n\b|s[oố]\s*serial/i,sua=x=>x.length===11?x:x.replace(/O/g,"0").replace(/I/g,"1");   // số sê-ri Apple (10, 12 ký tự) không có chữ O, I
    for(const l of dong){
      if(/IME[I1l|\]]\s*[-:]?\s*2(?!\d{1,14}\b)|IMEI\s*thứ\s*2|\b(EID|MEID)\b(?!.*IMEI)/i.test(l)&&!/IMEI\s*\/\s*MEID/i.test(l))continue;   // bỏ dòng IMEI 2, EID, MEID: anh chỉ lấy IMEI 1
      // dãy số có thể bị cách: 35 667908 123456 7; chữ O, I, l lẫn trong dãy số thì đổi thành 0, 1
      for(const m of l.matchAll(/[\dOIl|](?:[\s\-]?[\dOIl|]){13,40}/g)){const s=m[0].replace(/[O]/g,"0").replace(/[Il|]/g,"1").replace(/[\s\-]/g,"");
        if(s.length===15)ds.push(s);
        else if(s.length<=17){const w=[];for(let i=0;i+15<=s.length;i++){const x=s.slice(i,i+15);if(luhn(x))w.push(x);}   // dính chữ số của nhãn "IMEI2" hoặc IMEISV
          const x=w.find(v=>/^(35|01|86|99)/.test(v))||w[0];if(x)ds.push(x);}}
      if(NH.test(l)){const m=l.toUpperCase().match(/(?<!\S)[A-Z0-9]{10,12}(?!\S)/g);if(m)ds.push(...m.map(sua));}}
    let r=loc(ds);
    /* không đọc được dòng IMEI mà có dòng MEID: trên iPhone MEID là 14 số đầu của IMEI, số thứ 15 tính ra được */
    if(!r.imei.length)for(const l of dong){const m=/MEID/i.test(l)&&l.replace(/[\s\-]/g,"").match(/(?:^|\D)((?:35|01)\d{12})(?!\d)/);if(m){for(let i=0;i<10;i++)if(luhn(m[1]+i))r.imei.push(m[1]+i);break;}}
    const mm=t.match(/i ?Phone[ \t]*(1[0-9]e?|[6-9]|X[RS]?|SE)\b(\s*(Pro\s*Max|Pro|Plus|Max|mini)\b)?/i);   // tên kiểu máy trên màn Giới thiệu
    if(mm)r.may=("iPhone "+mm[1].toUpperCase().replace(/(\d)E$/,"$1e")+(mm[3]?" "+mm[3].replace(/\s+/g," ").replace(/^max$/i,"Max").replace(/^pro/i,"Pro").replace(/plus/i,"Plus"):"")).trim();
    const dl=t.match(/(?<![\d.,])(16|32|64|128|256|512)\s?GB\b|\b([12])\s?TB\b/i);if(dl)r.dl=dl[1]?dl[1]+"GB":dl[2]+"TB";   // dung lượng in trên hộp hoặc màn Giới thiệu
    if(!r.sn.length){const m=t.toUpperCase().match(/\b(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]{10}(?:[A-Z0-9]{2})?\b/g)||[];r.sn=[...new Set(m)].filter(x=>!r.imei.includes(x)).map(sua);if(r.sn.length&&!(r.sn.length===1&&dong.some(l=>NH.test(l))))r.snDoan=true;r.sn=r.sn.slice(0,1);}   // không thấy nhãn sê-ri, chỉ đoán theo dạng chữ
    return r;}
  window.bhDocChu=docChu;
  window.bhQuet=async function(file,bao){const img=await anh(file);
    try{bao&&bao("Đang tìm mã vạch…");let r=loc(await maVach(img));
      if(r.imei.length||r.sn.length)return Object.assign(r,{cach:"mã vạch"});
      r=await chu(img,bao);return Object.assign(r,{cach:"chữ"});}
    finally{URL.revokeObjectURL(img.src);}};
  window.bhLuhn=luhn;
})();
