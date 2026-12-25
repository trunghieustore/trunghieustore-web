// Khối "bung linh kiện" cho iPhone X đến 18 Pro Max. Ảnh chụp thật, giá trong du-lieu.js.
// Dùng: import bung from './bung.js'; const k = await bung(document.querySelector('#cho'), 'iphone-15-pro'); await k.may('iphone-13'); k.go();
// Tuỳ chọn thứ ba: {anh:'đường dẫn thư mục ảnh/', gia:'/api/gia' (lấy giá mới nhất đang chạy trên web)}
import * as T from './three.module.min.js';
import DL from './du-lieu.js';
export {DL};
const GOC=new URL('.',import.meta.url).href,NS='http://www.w3.org/2000/svg',R1=Math.PI/180;
const muot=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),pha=(a,b,k)=>a+(b-a)*k;
// Chỗ của từng món tính trên máy rộng 77,8mm cao 158mm rồi co theo máy thật.
// that: chỗ trong máy [x,cao,z], bung: chỗ khi bung ra, day: dày mm, to: phóng khi bung
const MON=[
 {n:'man',day:1.6,vien:[0x0d0f0f,0x3a3f44,0xa9b0b6],that:[0,6.6,0],bung:[0,178,0]},
 {n:'cheman',w:27.5,day:.5,to:1.1,that:[18,5.4,-20],bung:[31,136,-34],them:1},
 {n:'nap',w:19,day:.5,to:1.1,that:[-18,5.4,-20],bung:[-30,150,-6],them:1},
 {n:'face',day:1.6,to:1.25,that:[0,4.6,-50],bung:[-4,128,-40]},
 {n:'cam',day:3,to:1.3,that:[20,2,-50],bung:[8,94,-42]},
 {n:'chepin',w:27.3,day:.5,to:1.1,that:[18,5.2,-20],bung:[36,76,-8],them:1},
 {n:'main',day:1.5,to:1.3,that:[20,3.2,-10],bung:[-17,57,-6]},
 {n:'main2',w:26,day:1.5,to:1.3,that:[20,1.4,-10],bung:[25,44,-2],them:1},
 {n:'pin',day:3.6,that:[-3,1.2,12],bung:[-1,8,6]},
 {n:'rung',day:3,to:1.1,that:[-18,2,64],bung:[-28,-12,60]},
 {n:'loa',day:3,to:1.1,that:[17,2,60],bung:[14,-20,62]},
 {n:'sac',day:.8,that:[0,1.1,28],bung:[-2,-46,26]},
 {n:'vien',day:7,that:[0,0,0],bung:[0,-82,0]},
 {n:'long',day:.3,that:[0,.9,0],bung:[0,-80.6,0]},
 {n:'sim',w:17,day:.9,to:1.1,that:[24,2.4,-4],bung:[56,-82,-4],them:1},
 {n:'lung',day:.9,lat:1,that:[0,0,0],bung:[0,-170,0]},
];
// món, tên, lỗi hay gặp, bên, điểm chỉ (tỉ lệ trên ảnh)
const CHI=[
 ['man','Màn hình','','r',.72,.3],['face','Face ID','Không nhận mặt','l',.3,.6],['cam','Camera sau','Mờ, rung, đen hình','l',.3,.3],
 ['main','Main','Mất nguồn, treo táo','r',.6,.45],['pin','Pin','Tụt nhanh, sập nguồn','l',.3,.75],['rung','Rung, loa trong','Không rung, nghe gọi nhỏ','l',.35,.45],
 ['loa','Loa ngoài','Rè, nhỏ, mất tiếng','r',.6,.4],['sac','Chân sạc','Sạc không vào','r',.55,.8],['lung','Kính lưng','','l',.3,.82],
];
const tien=(v,tu)=>v==null?'Liên hệ':v<0?'Tạm hết hàng':(tu?'từ ':'')+(v*1000).toLocaleString('vi-VN')+'đ';
const NHIP=1700; // cứ 1,7 giây màn hình đổi loại, kính lưng đổi màu
// sắc hình trên màn theo loại: LCD nhạt hơn, OLED và zin đậm đủ màu
const SAC={LCD:[.8,.86,.96],OLED:[1,1,1],'Zin tháo máy':[1.06,1.04,1.02]};

export default async function bung(el,id,{anh=GOC+'anh/',gia=null,tim=(ma,ten)=>`${anh}${ma}/${ten}.webp`,tienDo=null}={}){
  el.classList.add('bung');
  el.innerHTML=`<div class="bung-san"><header class="bung-dau"><i>3</i><h2>Máy bị hư ở đâu?</h2><p></p></header><canvas></canvas><svg class="bung-k" aria-hidden="true"></svg><div class="bung-nhan"></div><p class="bung-nhac">Lướt xuống để mở máy<i></i></p><p class="bung-bam">Bấm vào món bị hư để xem giá, bảo hành</p><div class="bung-luoi"><h3></h3><ul class="bung-o"></ul><div class="bung-nut"><a href="https://zalo.me/0372659937">Nhắn Zalo</a><a href="tel:0372659937">0372 659 937</a></div></div></div>`;
  const $=q=>el.querySelector(q),san=$('.bung-san'),svg=$('.bung-k'),yen=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,alpha:true});R.setPixelRatio(Math.min(3,Math.max(2,devicePixelRatio)));
  const C=new T.PerspectiveCamera(18,1,10,6000);
  let sua=null;if(gia&&typeof gia=='object')sua=gia;else if(gia)try{const r=await(await fetch(gia)).json();sua=r.gia||r}catch{}
  // giá mới sửa trên web đè lên giá có sẵn
  const lay=g=>{const[k,v,tu]=g;if(!sua||!k)return[v,tu];if(k[0]=='f'){const a=[0,1].map(i=>sua[k+'|'+i]).filter(x=>x>0);return a.length?[Math.min(...a),tu]:[v,tu]}return k in sua?[sua[k],tu]:[v,tu]};
  let S,theo,nhan,o9,kho,D,W,H,he,mau0=0,loai0=0,gio=0,gt=0,luotDoi=0,ban=0,ma,den,vet,sangMan=0;
  const nap=async u=>{const t=await new T.TextureLoader().loadAsync(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const ve2=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),c);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const bong=i=>{const k=Math.min(1,700/i.height);return ve2(i.width*k,i.height*k,g=>{g.drawImage(i,0,0,i.width*k,i.height*k);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,3000,3000)})};
  // vành khung máy: lấy mép kim loại từ chính ảnh lưng thật
  const vanh=i=>ve2(i.width,i.height,g=>{const w=i.width,h=i.height,e=w*.035;g.drawImage(i,0,0);g.globalCompositeOperation='destination-out';g.beginPath();g.roundRect(e,e,w-2*e,h-2*e,w*.145);g.fill()});
  const vl=o=>new T.MeshBasicMaterial({alphaTest:.5,side:T.DoubleSide,...o});
  const mauVien=(o,ds)=>{const[a,z,v]=ds.map(x=>new T.Color(x)),l=o.l,n=l.count;for(let k=0;k<n;k++)l.setColorAt(k,k==n-1?v:a.clone().lerp(z,k/(n-1)));l.instanceColor.needsUpdate=true};
  const sangGoc=n=>n=='lung'?1:/man|long|vien|sim|chepin|nap/.test(n)?1.05:n=='cheman'?1.1:1.4;
  function dung(m,t,ds){
    const i=t.image,sangM=D.sang[m.n]??sangGoc(m.n),h=m.w*i.height/i.width,g=new T.Group,p=new T.PlaneGeometry(m.w,h).rotateX(-Math.PI/2),n=Math.max(3,Math.ceil(m.day/.22)),l=new T.InstancedMesh(p,vl({map:bong(i)}),n),M=new T.Matrix4,to=1+.5/m.w;
    for(let k=0;k<n;k++){M.makeScale(to,1,to).setPosition(0,m.day*k/(n-1)-.02,0);l.setMatrixAt(k,M)}
    const sang=sangM,tren=new T.Mesh(p,vl({map:t,color:new T.Color().setScalar(sang)}));tren.position.y=m.day+.02;g.add(l,tren);
    g.userData={...m,h,tren,l,sang,p};mauVien(g.userData,ds||m.vien||[0x1b1d21,0x4d525a,0xc3cad3]);
    if(m.n=='lung'||m.n=='vien'){const sau=new T.Mesh(p,new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));sau.position.y=m.day+.12;sau.visible=false;g.add(sau);g.userData.sau=sau}
    S.add(g);theo[m.n]=g;return g}
  const bo=s=>s?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const k of['map','alphaMap'])o.material[k]?.dispose();o.material.dispose()}});
  const layMau=async i=>kho[i]??=(async()=>{const t=await nap(await tim(ma,'lung-'+D.mau[i][0]));return{t,v:vanh(t.image)}})();
  let phien=0;
  async function may(x){
    const ph=++phien;if(!DL[x])x='iphone-15-pro';const cu=S;S=null;D=DL[x];ma=x;kho={};mau0=loai0=luotDoi=sangMan=0;
    const s=D.w/77.8,sz=D.h/158;he=(s+sz)/2;
    const ds=MON.filter(m=>(!m.them||D.them)&&(m.n!='long'||D.long)).map(m=>({...m,w:m.n=='man'?D.w-.9:/vien|long/.test(m.n)?D.w-.6:m.n=='lung'?D.w-.4:D.mon[m.n]??m.w,that:[m.that[0]*s,m.that[1],m.that[2]*sz],bung:[m.bung[0]*s,m.bung[1]*he,m.bung[2]*sz]}));
    const[lm,kinh,...ta]=await Promise.all([layMau(0),nap(await tim(x,'den')),...ds.map(async m=>/lung|vien/.test(m.n)?null:nap(await tim(x,m.n)))]);
    if(ph!=phien)return;bo(cu);S=new T.Scene;theo={};
    ds.forEach((m,i)=>dung(m,m.n=='lung'?lm.t:m.n=='vien'?lm.v:ta[i],/lung|vien/.test(m.n)?D.mau[0][2]:0));theo.ds=ds;
    // màn tắt: kính đen có vệt sáng lướt qua, hiện dần khi máy bung ra
    const mg=theo.man,pm=mg.userData.p,sg=o=>ve2(256,512,g=>{g.fillStyle='#000';g.fillRect(0,0,256,512);const l=g.createLinearGradient(0,110,256,430);for(const[a,c]of o)l.addColorStop(a,`rgb(${c},${c},${c+3})`);g.fillStyle=l;g.fillRect(0,0,256,512)});
    den=new T.Mesh(pm,new T.MeshBasicMaterial({map:kinh,transparent:true,depthWrite:false}));den.position.y=1.72;
    vet=new T.Mesh(pm,new T.MeshBasicMaterial({map:sg([[0,14],[.2,34],[.36,84],[.44,30],[.6,18],[.69,96],[.75,40],[1,10]]),alphaMap:bong(kinh.image),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));vet.position.y=1.8;
    den.renderOrder=1;vet.renderOrder=2;mg.add(den,vet);
    $('.bung-dau p').textContent=D.ten+' mở ra đây, bấm vào món bị hư.';$('.bung-luoi h3').textContent='Giá sửa '+D.ten;
    svg.innerHTML='';$('.bung-nhan').innerHTML='';$('.bung-o').innerHTML='';
    const chu=(m,ten,loi)=>{const doi=m=='man'||m=='lung';return`<b>${m=='face'&&!D.face?'Camera trước':ten}</b><em class="${doi?'loai':''}"><span class="doi">${m=='face'&&!D.face?'Mờ, đen hình':loi}</span></em><strong><span class="${m=='man'?'doi':''}">${m=='man'?'':tien(...lay(D.gia[m]))}</span></strong>`};
    nhan=CHI.map(([m,ten,loi,ben,u,v],i)=>{const e=document.createElement('div');e.className='n '+ben;e.dataset.m=m;e.innerHTML=chu(m,ten,loi);$('.bung-nhan').append(e);
      const l=document.createElementNS(NS,'g'),c=document.createElementNS(NS,'circle');l.innerHTML='<polyline pathLength="1"/><polyline pathLength="1"/>';svg.append(l,c);return{n:m,m:theo[m],e,l,c,ben,u,v,i}});
    o9=CHI.map(([m,ten,loi])=>{const e=document.createElement('li');e.innerHTML='<i></i><p></p>';e.dataset.m=m;e.tabIndex=0;e.setAttribute('role','button');const p=e.lastChild;p.innerHTML=chu(m,ten,loi);if(m!='man'&&m!='lung')p.querySelector('em').remove();$('.bung-o').append(e);theo[m].userData.o=e;return e});
    $('.bung-nhan').style.display='';
    // giữ bề ngang nhãn cố định để không giật khi đổi chữ
    for(const x of nhan)if(x.n=='man'||x.n=='lung'){let r=0;const n=x.n=='man'?D.gia.man.length:D.mau.length;for(let i=0;i<n;i++){ghi(x.n,i,[x.e]);r=Math.max(r,x.e.offsetWidth)}x.e.style.width=r+1+'px'}
    ghi('man',0);ghi('lung',0);co();
    D.mau.forEach((_,i)=>i&&layMau(i)); // nạp sẵn các màu còn lại
  }
  function ghi(m,i,es){
    es??=[nhan.find(x=>x.n==m).e,theo[m].userData.o];
    for(const e of es){const s=e.querySelectorAll('.doi');if(m=='man'){const g=D.gia.man[i];s[0].textContent='Màn '+(g[0]=='Zin tháo máy'?'zin tháo máy':g[0]);s[1].textContent=tien(...lay(g.slice(1)))}
      else{s[0].innerHTML=`<u></u>`;s[0].firstChild.style.background=D.mau[i][2][3];s[0].append(D.mau[i][1])}}}
  // sang loại màn kế tiếp và màu lưng kế tiếp
  async function nhay(){
    if(luotDoi||ban)return;ban=1;const ph=phien;loai0=(loai0+1)%D.gia.man.length;const mm=(mau0+1)%D.mau.length,k=await layMau(mm).finally(()=>ban=0);if(ph!=phien)return;
    const es=['man',D.mau.length>1&&'lung'].filter(Boolean).flatMap(m=>[nhan.find(x=>x.n==m).e,theo[m].userData.o]);
    if(!yen)es.forEach(e=>e.classList.add('an'));sangMan=1;
    if(D.mau.length>1){mau0=mm;for(const[n,t]of[['lung',k.t],['vien',k.v]]){const u=theo[n].userData;u.sau.material.map=t;u.sau.material.needsUpdate=true;u.sau.visible=true;u.moi=t}luotDoi=yen?1:.001}
    setTimeout(()=>{if(ph!=phien)return;ghi('man',loai0);if(D.mau.length>1)ghi('lung',mau0);es.forEach(e=>e.classList.remove('an'));if(yen)ve()},yen?0:230);
  }
  const v3=new T.Vector3,qM=new T.Quaternion,NGUA=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),TRUC=new T.Vector3(0,0,1);
  const an=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
  const co=()=>{if(!S)return;W=san.clientWidth;H=san.clientHeight;R.setSize(W,H,false);C.aspect=W/H;const s=san.getBoundingClientRect();for(const e of o9){const r=e.firstChild.getBoundingClientRect();e.r=[r.left-s.left+r.width/2,r.top-s.top+r.height/2,r.width,r.height]}ve()};
  const tien_do=()=>window.EP??tienDo?.()??Math.min(1,Math.max(0,-el.getBoundingClientRect().top/(el.offsetHeight-H)));
  function ve(){
    if(!S||!W)return;
    // p chạy 0→1 theo lướt: máy nguyên → bung → chỉ giá → xếp thành ô ảnh có giá
    const p=tien_do(),k=(p-.08)/.28,K=muot(k),mob=W/H<.8,L=(p-.7)/.2,s=he;
    const g=muot(k*1.1),nghieng=pha(76,28,g)*R1,yaw=pha(8,-40,g)*R1,tg=Math.tan(9*R1);
    const xa=(cao,rong)=>Math.max(cao/2/tg,rong/2/tg/C.aspect)*s,d=pha(xa(mob?290:262,mob?124:118),xa(mob?484:462,mob?196:240),muot(k*1.6));
    const tam=new T.Vector3(0,pha(3,mob?12:4,K)*s,0);
    C.position.set(Math.sin(yaw)*Math.cos(nghieng),Math.sin(nghieng),Math.cos(yaw)*Math.cos(nghieng)).multiplyScalar(d).add(tam);C.lookAt(tam);C.setViewOffset(W,H,0,pha(-H*.03,0,K),W,H);
    // đang đổi màu lưng, khung
    if(luotDoi){const t=Math.min(1,luotDoi);for(const n of['lung','vien']){const u=theo[n].userData;if(!u.moi)continue;u.sau.material.opacity=t;if(t>=1){u.tren.material.map=u.moi;u.tren.material.needsUpdate=true;u.sau.visible=false;u.sau.material.opacity=0;u.moi=0;mauVien(u,D.mau[mau0][2])}}if(t>=1)luotDoi=0}
    const sac=SAC[D.gia.man[loai0][0]]||[1,1,1];
    theo.ds.forEach((m,i)=>{
      const tre=m.n=='man'?0:m.n=='lung'?.04:.06+.16*(i/theo.ds.length),q=muot((k-tre)/.74),o=theo[m.n],n=yen?0:Math.sin(gio*1.1+i*1.7)*1.1*q;
      o.position.set(pha(m.that[0],m.bung[0],q),pha(m.that[1],m.bung[1],q)+n,pha(m.that[2],m.bung[2],q));
      let cc=pha(1,m.to||1,q);o.visible=m.n=='man'||m.n=='vien'||q>.004;if(m.n=='lung')o.visible=true;
      o.quaternion.setFromAxisAngle(TRUC,m.lat?Math.PI*(1-muot((k-.3)/.6)):0);
      // cuối cùng: mỗi món bay về đúng ô ảnh của nó, quay mặt thẳng ra ngoài
      const u=o.userData,x=u.o?muot((L-.35*o9.indexOf(u.o)/9)/.65):muot(L/.4);
      if(x>0){
        if(u.o){const[ox,oy,ow,oh]=u.o.r,px=2*d*tg/H,vua=Math.min(ow*.84/u.w,oh*.88/u.h,oh*.88/42)*px;
          v3.set((ox-W/2)*px,(H/2-oy)*px,-d).applyQuaternion(C.quaternion).add(C.position);
          o.position.lerp(v3,x);o.quaternion.slerp(qM.copy(C.quaternion).multiply(NGUA),x);cc=pha(cc,vua,x)}
        else{cc*=1-x;o.visible=x<.99}}
      const c=pha(u.sang,m.n=='man'?1:Math.min(u.sang,1.08),Math.max(0,x));
      if(m.n=='man'){const z=Math.max(K,0);u.tren.material.color.setRGB(c*pha(1,sac[0],z),c*pha(1,sac[1],z),c*pha(1,sac[2],z))}else u.tren.material.color.setScalar(c);
      if(u.sau)u.sau.material.color.copy(u.tren.material.color);
      o.scale.setScalar(Math.max(.001,cc));
      if(u.o){const xong=x>.97;u.l.visible=!xong;u.tren.material.transparent=xong;u.tren.material.alphaTest=xong?.02:.5;u.o.style.opacity=muot((x-.55)/.4)}
      if(m.n=='man'){const mo=1-muot((x-.3)/.5);den.material.opacity=muot(k/.35)*mo*(1-.94*sangMan);vet.material.opacity=muot((k-.1)/.5)*mo*(1-.55*sangMan)}
    });
    S.updateMatrixWorld();R.render(S,C);
    an($('.bung-dau'),1-muot((p-.08)/.08));an($('.bung-nhac'),1-muot((p-.04)/.05));$('.bung-luoi').style.visibility=L>0?'visible':'hidden';$('.bung-luoi h3').style.opacity=muot((L-.5)/.4);$('.bung-nut').style.opacity=muot((L-.75)/.25);
    an($('.bung-bam'),muot((p-.3)/.05)*(1-muot((p-.68)/.03)));const tat=1-muot((p-.68)/.03),mo=p>.35&&tat>0;svg.style.visibility=mo?'visible':'hidden';$('.bung-nhan').style.display=mo?'':'none';
    if(!mo)return;svg.style.opacity=tat;
    const le=mob?8:Math.max(24,W/2-Math.min(W/2-24,H*.6));
    for(const b of['l','r']){
      const ds=nhan.filter(x=>x.ben==b).map(x=>{const u=x.m.userData,a=x.m.localToWorld(new T.Vector3((x.u-.5)*u.w,u.day,(x.v-.5)*u.h)).project(C),h=x.e.offsetHeight,ay=(1-a.y)/2*H;return{x,ax:(a.x+1)/2*W,ay,h,w:x.e.offsetWidth,y:ay-h/2}}).sort((p,q)=>p.ay-q.ay);
      // đẩy các nhãn chồng nhau ra hai phía cho đều, nhãn nào cũng gần ngang với món của nó
      for(let v=0;v<60;v++){let chong=0;for(let i=1;i<ds.length;i++){const t=ds[i-1],s=ds[i],d=t.y+t.h+7-s.y;if(d>.3){t.y-=d/2;s.y+=d/2;chong=1}}if(ds[0].y<6)ds[0].y=6;const z=ds[ds.length-1];z.y=Math.min(z.y,H-z.h-8);if(!chong)break}
      for(const{x,ax,ay,h,w,y}of ds){
        const X=b=='l'?le:W-le-w,hien=muot((p-.37-x.i*.031)/.03),keo=muot((p-.38-x.i*.031)/.05);
        x.e.style.transform=`translate(${X}px,${y}px)`;an(x.e,hien*tat);
        const lx=b=='l'?X+w:X,ly=y+h/2,huong=b=='l'?1:-1,xien=Math.min(Math.abs(ax-lx)*.8,Math.max(10,Math.abs(ay-ly)*2.4)),gx=ax-huong*xien,pt=`${lx},${ly} ${gx},${ly} ${ax},${ay}`;
        for(const d of x.l.children){d.setAttribute('points',pt);d.style.strokeDashoffset=1-keo}
        x.l.style.opacity=hien;x.c.setAttribute('cx',ax);x.c.setAttribute('cy',ay);x.c.setAttribute('r',6*muot((keo-.8)/.2));x.c.style.opacity=keo>.8?1:0;
      }}
  }
  // món nào nằm dưới ngón tay (toạ độ màn hình). Không trúng hẳn thì lấy món gần nhất
  const tia=new T.Raycaster,LA={main2:'main',cheman:'main',chepin:'pin'};
  function cham(x,y){
    if(!S)return null;const p=tien_do();if(p<.2||p>.72)return null;const r=san.getBoundingClientRect(),X=x-r.left,Y=y-r.top;
    tia.setFromCamera(new T.Vector2(X/W*2-1,1-Y/H*2),C);
    for(const h of tia.intersectObjects(theo.ds.map(m=>theo[m.n].userData.tren))){const n=h.object.parent.userData.n,m=LA[n]||n;if(theo[m]?.userData.o)return m}
    let g=null,gan=64;for(const n of nhan){const u=n.m.userData,a=n.m.localToWorld(new T.Vector3((n.u-.5)*u.w,u.day,(n.v-.5)*u.h)).project(C),d=Math.hypot((a.x+1)/2*W-X,(1-a.y)/2*H-Y);if(d<gan){gan=d;g=n.n}}return g}
  let song=1,hien=true;const io=new IntersectionObserver(e=>hien=e[0].isIntersecting);io.observe(san);
  addEventListener('resize',co);await document.fonts?.ready;await may(id);
  // sangMan: màn sáng lên mỗi lần đổi loại rồi tắt dần
  const buoc=dt=>{if(!S)return;if(luotDoi)luotDoi+=dt/500;sangMan=Math.max(0,sangMan-dt/ (NHIP*.85)*.9);if(tien_do()>.3){gt+=dt;if(gt>=NHIP){gt=0;nhay()}}else gt=NHIP*.4};
  if(!window.TINH){
    if(yen){addEventListener('scroll',ve,{passive:true});var hg=setInterval(()=>{if(hien&&tien_do()>.3){sangMan=0;nhay().then(ve)}},4000)}
    else{let t0=0;const chay=t=>{if(!song)return;const dt=Math.min(250,t-t0);t0=t;gio=t/1000;if(hien){buoc(dt);ve()}requestAnimationFrame(chay)};requestAnimationFrame(chay)}}
  return{may,ve,cham,nhay,buoc,go(){song=0;clearInterval(hg);removeEventListener('resize',co);removeEventListener('scroll',ve);io.disconnect();phien++;bo(S);R.dispose();el.innerHTML=''}};
}
