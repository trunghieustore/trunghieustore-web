// Khối "bung linh kiện" cho iPhone X đến 18 Pro Max. Ảnh chụp thật, giá trong du-lieu.js.
// Dùng: import bung from './bung.js'; const k = await bung(document.querySelector('#cho'), 'iphone-15-pro'); await k.may('iphone-13'); k.go();
// Tuỳ chọn thứ ba: {anh:'đường dẫn thư mục ảnh/', gia:'/api/gia' (lấy giá mới nhất đang chạy trên web)}
import * as T from './three.module.min.js';
import DLIP from './du-lieu.js?v=29';
import DLPAD from './du-lieu-ipad.js?v=29';
import DLAN from './du-lieu-android.js?v=29';
import THEM from './anh-them.js?v=29';
const DL={...DLIP,...DLPAD,...DLAN};
for(const k in DLAN)THEM[k]=DLAN[k].co;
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
 {n:'cam',day:3.6,to:2.1,that:[20,2,-50],bung:[10,92,-42]},
 {n:'chepin',w:27.3,day:.5,to:1.1,that:[18,5.2,-20],bung:[36,76,-8],them:1},
 {n:'main',day:1.5,to:1.3,that:[20,3.2,-10],bung:[-17,57,-6]},
 {n:'main2',w:26,day:1.5,to:1.3,that:[20,1.4,-10],bung:[25,44,-2],them:1},
 {n:'pin',day:3.6,that:[-3,1.2,12],bung:[-1,8,6]},
 {n:'rung',day:3,to:1.1,that:[-18,2,64],bung:[-28,-12,60]},
 {n:'nut',day:1.2,to:1.1,that:[-18,2,64],bung:[-38,-3,12]},
 {n:'loa',day:3,to:1.1,that:[17,2,60],bung:[14,-20,62]},
 {n:'sac',day:.8,that:[0,1.1,28],bung:[-2,-46,26]},
 {n:'vien',day:7,that:[0,0,0],bung:[0,-82,0]},
 {n:'long',day:.3,that:[0,.9,0],bung:[0,-80.6,0]},
 {n:'sim',w:17,day:.9,to:1.1,that:[24,2.4,-4],bung:[56,-82,-4],them:1},
 {n:'lung',day:.9,lat:1,that:[0,0,0],bung:[0,-170,0]},
];
// món, tên, lỗi hay gặp, bên, điểm chỉ (tỉ lệ trên ảnh)
const CHI=[
 ['man','Màn hình','','r',.72,.3],['face','Face ID','Không nhận mặt','l',.3,.6],['cam','Camera sau','Mờ, rung, đen hình','l',-.01,.5],
 ['main','Main','Mất nguồn, treo táo','r',.6,.45],['pin','Pin','Tụt nhanh, sập nguồn','l',.3,.75],['rung','Rung','Không rung, nghe gọi nhỏ','l',.35,.45],
 ['nut','Nút nguồn','Bấm không ăn','l',.35,.45],
 ['loa','Loa ngoài','Rè, nhỏ, mất tiếng','r',.6,.4],['sac','Chân sạc','Sạc không vào','r',.55,.8],['lung','Kính lưng','','l',.3,.82],
];
const tien=(v,tu)=>v==null?'Liên hệ':v<0?'Tạm hết hàng':(tu?'từ ':'')+(v*1000).toLocaleString('vi-VN')+'đ';
const NHIP=3400; // cứ 3,4 giây một lượt đổi: màu máy, loại màn, camera, loa, main...
// thứ tự ô giá: món hay sửa đứng trước
const OTU=['man','pin','lung','sac','cam','loa','rung','nut','face','main'];
// trượt êm: khởi hành từ từ, tới chỗ thì chậm lại rồi dừng, không vọt quá, không dội, giữa đường không phóng nhanh
const em=x=>x<=0?0:x>=1?1:.5-Math.cos(Math.PI*x)/2;
// sắc hình trên màn theo loại: LCD nhạt hơn, OLED và zin đậm đủ màu
const SAC={LCD:[.8,.86,.96],OLED:[1,1,1],'Zin tháo máy':[1.06,1.04,1.02]};

export default async function bung(el,id,{anh=GOC+'anh/',gia=null,tim=(ma,ten)=>`${anh}${ma}/${ten}.webp`,tienDo=null,nhom=null}={}){
  el.classList.add('bung');
  el.innerHTML=`<div class="bung-san"><header class="bung-dau"><i>3</i><h2>Máy bị hư ở đâu?</h2><p></p></header><canvas></canvas><svg class="bung-k" aria-hidden="true"></svg><div class="bung-nhan"></div><p class="bung-nhac">Lướt xuống để mở máy<i></i></p><p class="bung-bam">Bấm vào món bị hư để xem giá, bảo hành</p><div class="bung-luoi"><h3></h3><ul class="bung-o"></ul><div class="bung-nut"><a href="https://zalo.me/0372659937">Nhắn Zalo</a><a href="tel:0372659937">0372 659 937</a></div></div></div>`;
    const nho={},$=q=>nho[q]??=el.querySelector(q),san=$('.bung-san'),svg=$('.bung-k'),yen=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,alpha:true});const NET=Math.min(2.5,Math.max(2,devicePixelRatio||1));R.setPixelRatio(NET);
  const C=new T.PerspectiveCamera(18,1,10,6000);
  let sua=null;if(gia&&typeof gia=='object')sua=gia;else if(gia)try{const r=await(await fetch(gia)).json();sua=r.gia||r}catch{}
  // giá mới sửa trên web đè lên giá có sẵn
  const lay=g=>{const[k,v,tu]=g;if(!sua||!k)return[v,tu];if(k[0]=='f'){const a=[0,1].map(i=>sua[k+'|'+i]).filter(x=>x>0);return a.length?[Math.min(...a),tu]:[v,tu]}return k in sua?[sua[k],tu]:[v,tu]};
  let S,theo,nhan,o9,kho,D,W,H,he,mau0=0,loai0=0,gio=0,gt=0,luotDoi=0,ban=0,ma,vet;
  const nghi=()=>new Promise(r=>setTimeout(r));
  // giải mã ảnh xong mới dùng, để lúc đang lướt không phải dừng lại giải mã
  const nap=async u=>{const i=new Image;i.src=u;await i.decode();const t=new T.Texture(i);t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const ve2=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),c);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const bong=i=>{const k=Math.min(1,700/i.height);return ve2(i.width*k,i.height*k,g=>{g.drawImage(i,0,0,i.width*k,i.height*k);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,3000,3000)})};
  // vành khung máy: lấy mép kim loại từ chính ảnh lưng thật
  const vanh=i=>ve2(i.width,i.height,g=>{const w=i.width,h=i.height,e=w*.035;g.drawImage(i,0,0);g.globalCompositeOperation='destination-out';g.beginPath();g.roundRect(e,e,w-2*e,h-2*e,w*.145);g.fill()});
  const vl=o=>new T.MeshBasicMaterial({transparent:true,alphaTest:.02,side:T.DoubleSide,...o});
  const mauVien=(o,ds)=>{const[a,z,v]=ds.map(x=>new T.Color(x)),l=o.l,n=l.count;for(let k=0;k<n;k++)l.setColorAt(k,k==n-1?v:a.clone().lerp(z,k/(n-1)));l.instanceColor.needsUpdate=true};
  const sangGoc=n=>n=='lung'?1:/man|long|vien|sim|chepin|nap/.test(n)?1.05:n=='cheman'?1.1:1.4;
  function dung(Sm,m,t,ds){
    const i=t.image,sangM=D.sang[m.n]??sangGoc(m.n),h=m.w*i.height/i.width,g=new T.Group,p=new T.PlaneGeometry(m.w,h).rotateX(-Math.PI/2),n=Math.max(3,Math.ceil(m.day/.22)),l=new T.InstancedMesh(p,vl({map:bong(i)}),n),M=new T.Matrix4,to=1+.5/m.w;
    for(let k=0;k<n;k++){M.makeScale(to,1,to).setPosition(0,m.day*k/(n-1)-.02,0);l.setMatrixAt(k,M)}
    const sang=sangM,tren=new T.Mesh(p,vl({map:t,color:new T.Color().setScalar(sang)}));tren.position.y=m.day+.02;g.add(l,tren);
    g.userData={...m,h,tren,l,sang,p};l.renderOrder=m.bung[1]*4;tren.renderOrder=m.bung[1]*4+1;mauVien(g.userData,ds||m.vien||[0x1b1d21,0x4d525a,0xc3cad3]);
    if(m.n=='lung'||m.n=='vien'||m.n=='man'){const sau=new T.Mesh(p,new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));sau.position.y=m.day+.06;sau.visible=false;sau.renderOrder=m.bung[1]*4+2;g.add(sau);g.userData.sau=sau}
    Sm.add(g);theo[m.n]=g;return g}
  const bo=s=>s?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const k of['map','alphaMap'])o.material[k]?.dispose();o.material.dispose()}});
  // mỗi màu máy đủ bộ ba: kính lưng, viền, hình nền
  const nenCua=i=>THEM[ma]?.man.includes(D.mau[i][0])?'man-'+D.mau[i][0]:'man';
  const layMau=i=>kho[i]??=(async()=>{const[t,m]=await Promise.all([nap(await tim(ma,'lung-'+D.mau[i][0])),nap(await tim(ma,nenCua(i)))]);await nghi();const v=vanh(t.image);for(const x of[t,v,m]){R.initTexture(x);await nghi()}return{t,v,m}})();
  let phien=0;
  async function may(x){
    const ph=++phien;xep=dangXep=0;el.classList.remove('xep');if(!DL[x])x='iphone-15-pro';const cu=S;S=null;D=DL[x];ma=x;kho={};mau0=loai0=luotDoi=0;
    const s=D.w/77.8,sz=D.h/158;he=(s+sz)/2;
    const ds=MON.filter(m=>(!m.them||D.them)&&(!/^(rung|nut)$/.test(m.n)||D.mon[m.n])&&(m.n!='long'||D.long)).map(m=>({...m,...(m.n=='cam'?{to:Math.min(m.to,48/D.mon.cam)}:0),w:m.n=='man'?D.w-.9:/vien|long/.test(m.n)?D.w-.6:m.n=='lung'?D.w-.4:D.mon[m.n]??m.w,that:[m.that[0]*s,m.that[1],m.that[2]*sz],bung:[m.bung[0]*s,m.bung[1]*he,m.bung[2]*sz]}));
    const[lm,...ta]=await Promise.all([layMau(0),...ds.map(async m=>/^(lung|vien|man)$/.test(m.n)?null:nap(await tim(x,m.n)))]);
    if(ph!=phien)return;bo(cu);const Sm=new T.Scene;theo={};
    for(let i=0;i<ds.length;i++){const m=ds[i];dung(Sm,m,m.n=='lung'?lm.t:m.n=='vien'?lm.v:m.n=='man'?lm.m:ta[i],/lung|vien/.test(m.n)?D.mau[0][2]:0);if(ta[i])R.initTexture(ta[i]);R.initTexture(theo[m.n].userData.l.material.map);await nghi();if(ph!=phien)return}
    theo.ds=ds;
    // vệt sáng trên mặt kính
    const mg=theo.man,pm=mg.userData.p,sg=o=>ve2(256,512,g=>{g.fillStyle='#000';g.fillRect(0,0,256,512);const l=g.createLinearGradient(0,110,256,430);for(const[a,c]of o)l.addColorStop(a,`rgb(${c},${c},${c+3})`);g.fillStyle=l;g.fillRect(0,0,256,512)});
    vet=new T.Mesh(pm,new T.MeshBasicMaterial({map:sg([[0,14],[.2,34],[.36,84],[.44,30],[.6,18],[.69,96],[.75,40],[1,10]]),alphaMap:bong(lm.m.image),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));vet.position.y=1.8;vet.renderOrder=9999;mg.add(vet);
    try{await R.compileAsync(Sm,C)}catch{}if(ph!=phien)return;S=Sm;
    $('.bung-dau p').textContent=D.ten;$('.bung-luoi h3').textContent='Giá sửa '+D.ten;
    svg.innerHTML='';$('.bung-nhan').innerHTML='';$('.bung-o').innerHTML='';
    const chu=(m,ten,loi)=>{const doi=m=='man'||m=='lung';return`<b>${m=='face'&&!D.face?'Camera trước':m=='lung'&&/^iPhone (6|6s|7)( Plus)?$/.test(D.ten)?'Thay vỏ lưng':m=='lung'&&D.mon.nut&&!D.hang?'Vỏ lưng':m=='loa'&&D.mon.nut&&!D.hang?'Loa, mic':ten}</b><em class="${doi?'loai':''}"><span class="doi">${m=='face'&&!D.face?'Mờ, đen hình':loi}</span></em><strong><span class="${m=='man'?'doi':''}">${m=='man'?'':tien(...lay(D.gia[m]))}</span></strong>`};
    const CH=CHI.filter(c=>theo[c[0]]);nhan=CH.map(([m,ten,loi,ben,u,v],i)=>{const e=document.createElement('div');e.className='n '+ben;e.dataset.m=m;e.innerHTML=chu(m,ten,loi);$('.bung-nhan').append(e);
      const l=document.createElementNS(NS,'g'),c=document.createElementNS(NS,'circle');l.innerHTML='<polyline pathLength="1"/><polyline pathLength="1"/>';svg.append(l,c);return{n:m,m:theo[m],e,l,c,ben,u,v,i}});
    // ô giá: mỗi ô một nhóm món liên quan, tự đổi tên, ảnh, giá
    nh=nhom?.(ma)||{};for(const x of nhan)if(x.n!='man'&&nh[x.n]?.[0])x.e.querySelector('strong span').textContent=nh[x.n][0].gia;
    o9=OTU.filter(m=>theo[m]).map(m=>{const e=document.createElement('li');e.innerHTML='<i><img alt=""><img alt=""></i><p></p>';e.dataset.m=m;e.tabIndex=0;e.setAttribute('role','button');const p=e.lastChild,c=CHI.find(x=>x[0]==m);p.innerHTML=chu(m,c[1],c[2]);if(m=='lung'&&nh.lung?.[0])p.querySelector('strong span').textContent=nh.lung[0].gia;
      if(m!='man'&&m!='lung'){p.querySelector('em').remove();p.querySelector('b').className='doi';p.querySelector('span').className='doi'}
      e.im=[...e.querySelectorAll('img')];e.lat=0;e.j=0;$('.bung-o').append(e);theo[m].userData.o=e;return e});
    $('.bung-nhan').style.display='';
    // giữ bề ngang nhãn cố định để không giật khi đổi chữ
    for(const x of nhan){if(x.n=='man'||x.n=='lung'){let r=0;const n=x.n=='man'?D.gia.man.length:D.mau.length;for(let i=0;i<n;i++){ghi(x.n,i,[x.e]);r=Math.max(r,x.e.offsetWidth)}x.e.style.width=r+1+'px'}}
    ghi('man',0);ghi('lung',0);for(const m of OTU)if(theo[m]&&m!='man'&&m!='lung')ghiO(m,0);co(1);
    (async()=>{for(let i=1;i<D.mau.length;i++){do await new Promise(r=>setTimeout(r,120));while(window.DANG_TROI);if(ph!=phien)return;await layMau(i).catch(()=>{})}})() // nạp dần các màu còn lại, trang đang trôi thì chờ
  }
  function ghi(m,i,es){
    es??=[nhan.find(x=>x.n==m).e,theo[m].userData.o];
    for(const e of es){const s=e.querySelectorAll('.doi');if(m=='man'){const g=D.gia.man[i];s[0].textContent=e.matches('.n')?g[0]:D.hang?'Màn '+g[0].replace(/^(?!LCD|OLED)./,c=>c.toLowerCase()):D.mon.nut?g[0]:'Màn '+(g[0]=='Zin tháo máy'?'zin tháo máy':g[0]);s[1].textContent=tien(...lay(g.slice(1)))}
      else{s[0].innerHTML=`<u></u>`;s[0].firstChild.style.background=D.mau[i][2][3];s[0].append(D.mau[i][1])}}}
  // ô giá: ghi mục thứ j của nhóm m (tên, giá)
  function ghiO(m,j){const e=theo[m].userData.o,g=nh[m]?.[j];e.j=j;if(!g)return;const s=e.querySelectorAll('.doi');s[0].textContent=g.ten;s[1].textContent=g.gia}
  const urlO=e=>{const m=e.dataset.m;return m=='man'?tim(ma,nenCua(mau0)):m=='lung'?tim(ma,'lung-'+D.mau[mau0][0]):(!e.j&&nh[m]?.[0]?.kin?'':nh[m]?.[e.j]?.[e.mat?'anh2':'anh'])||tim(ma,m)};
  // bề ngang của món trong ô (px): theo cỡ thật, ảnh gốc nhỏ thì không phóng quá để khỏi nhoè. Hình 3D bay vào cũng dừng đúng cỡ này
  const vuaO=(m,rong)=>{const u=theo[m].userData,[,,ow,oh]=u.o.r;return Math.min(ow*.84,oh*.88*u.w/u.h,oh*.88/42*u.w,m=='man'||m=='lung'?1e4:rong/1.25)};
  const coAnh=(e,i)=>{const m=e.dataset.m,g=nh[m]?.[e.j],u=theo[m].userData,goc=m=='man'||m=='lung'||!g||!e.j,w=vuaO(m,i.naturalWidth||1e4),t=i.style;
    i.className=goc?'':g?.kin?'kin':'vua';t.width=goc?w+'px':'';t.height=goc?w*u.h/u.w+'px':'';t.filter=goc?`brightness(${m=='man'?1:Math.min(u.sang,1.08)})`:'';t.maxWidth=goc||g.kin?'':i.naturalWidth/1.25+'px';t.maxHeight=goc||g.kin?'':i.naturalHeight/1.25+'px'};
  // đổi ảnh một ô: ảnh mới giải mã xong thì hiện dần lên trên ảnh cũ
  const napO=async e=>{const i=e.im[1-e.lat];i.src=urlO(e);await i.decode().catch(()=>{})};
  const thayO=e=>{const i=e.im[1-e.lat],c=e.im[e.lat];coAnh(e,i);e.lat=1-e.lat;if(!/man|lung/.test(e.dataset.m)){i.style.transition='opacity .4s .2s';c.style.transition='opacity .22s'}i.style.zIndex=2;c.style.zIndex=1;i.style.opacity=1;c.style.opacity=0};
  let xep=0,dangXep=0,nh={},DAY=70,DINH=46;
  // món bay tới ô xong: ảnh thật hiện lên đúng chỗ rồi mới tắt hình 3D, nên không có lúc nào ô bị trắng
  // nạp và giải mã sẵn 9 ảnh ô khi máy còn đứng yên, tới lúc món vào ô chỉ việc thay hình, không phải chờ
  const datO=e=>{const i=e.im[e.lat],u=urlO(e);if(i.getAttribute('src')!=u)i.src=u;return i};
  const chuanBi=()=>{for(const e of o9)datO(e).decode().catch(()=>{})};
  async function xepXong(b){
    if(!b){if(xep||dangXep){xep=dangXep=0;el.classList.remove('xep');for(const e of o9){const m=e.dataset.m;e.mat=0;e.classList.toggle('mo',e.j>0);e.classList.remove('an');if(m!='man'&&m!='lung')ghiO(m,0)}ghi('man',loai0);ghi('lung',mau0)}return}
    if(xep||dangXep)return;const ma1=dangXep={},ph=phien;ketDoi();
    const ok=await Promise.all(o9.map(async e=>{const i=datO(e);return i.decode().then(()=>1,()=>i.complete&&i.naturalWidth>0)}));
    if(ph!=phien||dangXep!==ma1)return;if(ok.includes(false)){setTimeout(()=>{if(dangXep===ma1)dangXep=0},800);return}
    for(const e of o9){const i=e.im[e.lat],j=e.im[1-e.lat];coAnh(e,i);i.style.transition=j.style.transition='none';i.style.opacity=1;j.style.opacity=0}xep=1;dangXep=0;el.classList.add('xep');
    // ảnh hiện ngay, không mờ dần; từ lượt đổi sau mới mờ dần như thường
    void el.offsetWidth;for(const e of o9)for(const i of e.im)i.style.transition=''}
  const ketDoi=()=>{for(const n of['lung','vien','man']){const u=theo[n].userData;if(!u.moi)continue;u.tren.material.map=u.moi;u.sau.visible=false;u.sau.material.opacity=0;u.moi=0;if(n!='man')mauVien(u,D.mau[mau0][2])}luotDoi=0};
  // sang màu máy kế tiếp: lưng, viền, hình nền đổi cùng nhau. Tên, giá thì đổi lần lượt từ trên xuống dưới, cả lượt chừng 1,3 giây
  async function nhay(){
    if(luotDoi||ban)return;ban=1;const ph=phien,mm=(mau0+1)%D.mau.length,k=await layMau(mm).catch(()=>0);if(ph!=phien||!S||!k){ban=0;return}
    loai0=(loai0+1)%D.gia.man.length;const nhieu=D.mau.length>1,n=m=>nhan.find(x=>x.n==m).e;if(nhieu)mau0=mm;
    const oq=xep?o9.filter(e=>{const m=e.dataset.m;if(m=='man')return 1;if(m=='lung')return nhieu;if(!(nh[m]?.length>1))return 0;/* món có hai mặt thì xoay qua mặt sau rồi mới tới món kế */if(nh[m][e.j].anh2&&!e.mat)return e.mat=1;e.mat=0;e.j=(e.j+1)%(nh[m].quay||nh[m].length);return 1}):[];
    await Promise.all(oq.map(napO));if(ph!=phien||!S){ban=0;return}
    if(!xep)chuanBi();
    if(nhieu){if(!xep&&!yen){for(const[x,t]of[['lung',k.t],['vien',k.v],['man',k.m]]){const u=theo[x].userData;u.sau.material.map=t;u.sau.visible=true;u.moi=t}luotDoi=.001}
      else{for(const[x,t]of[['lung',k.t],['vien',k.v],['man',k.m]])theo[x].userData.tren.material.map=t;for(const x of['lung','vien'])mauVien(theo[x].userData,D.mau[mm][2])}}
    const lat=(e,cho,f)=>setTimeout(()=>{if(ph!=phien||(!xep&&e.matches('li')))return;e.classList.add('an');setTimeout(()=>{if(ph!=phien)return;f();e.classList.remove('an')},yen?0:220)},yen?0:cho);
    if(!oq.length){lat(n('man'),0,()=>ghi('man',loai0));if(nhieu)lat(n('lung'),900,()=>ghi('lung',mau0))}else{ghi('man',loai0,[n('man')]);ghi('lung',mau0,[n('lung')])}
    oq.forEach(e=>{const m=e.dataset.m;lat(e,o9.indexOf(e)*140,()=>{if(!xep)return;thayO(e);if(m=='man')ghi(m,loai0,[e]);else if(m=='lung')ghi(m,mau0,[e]);else ghiO(m,e.j)})});
    setTimeout(()=>{ban=0;if(yen)ve()},yen?0:1500)}
  const v3=new T.Vector3,qM=new T.Quaternion,NGUA=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),TRUC=new T.Vector3(0,0,1);
  const an=(e,o)=>{o=Math.round(o*100)/100;if(e._o===o)return;e._o=o;e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
  // đo nhãn: nhãn đang ẩn thì cho hiện lại rồi mới đo, đo lúc ẩn ra số 0 làm nhãn văng khỏi màn
  const doNhan=()=>{const h=$('.bung-nhan'),c=h.style.display;h.style.display='';for(const x of nhan){x.rong=x.e.offsetWidth;x.cao=x.e.offsetHeight}h.style.display=c};
  const co=ep=>{if(!S||!hien||(ep!==1&&W==san.clientWidth&&H==san.clientHeight))return;W=san.clientWidth;H=san.clientHeight;R.setSize(W,H,false);C.aspect=W/H;{const s=san.getBoundingClientRect();for(const e of o9){const r=e.firstChild.getBoundingClientRect();e.r=[r.left-s.left+r.width/2,r.top-s.top+r.height/2,r.width,r.height];if(xep)coAnh(e,e.im[e.lat])}}{const b=$('.bung-bam');DAY=H-b.offsetTop+10;DINH=(document.querySelector('.minihead')?.offsetHeight||0)+6}doNhan();ve()};
  const tien_do=()=>window.EP??tienDo?.()??Math.min(1,Math.max(0,-el.getBoundingClientRect().top/(el.offsetHeight-H)));
  function ve(){
    if(!S||!W)return;
    // p chạy theo lướt: 0 máy nguyên → .36 bung hết → .67 đủ nhãn giá → 1 từng món bay vào ô thành bảng. Lướt lên thì chạy ngược lại
    const p=tien_do();if(p>=.999){if(xep)return;xepXong(1)}else if(xep||dangXep)xepXong(0);const k=(p-.05)/.31,K=muot(k),mob=W/H<.8,L=(p-.69)/.305,s=he;
    const g=muot(k*1.1),nghieng=pha(76,28,g)*R1,yaw=pha(8,-40,g)*R1,tg=Math.tan(9*R1);
    const xa=(cao,rong)=>Math.max(cao/2/tg,rong/2/tg/C.aspect)*s,d=pha(xa(mob?290:262,mob?124:118),xa(mob?448:440,mob?D.mon.nut&&!D.hang?272:222:240)*H/(H-DAY-DINH),muot(k*1.6));
    const tam=new T.Vector3(0,pha(3,mob?12:4,K)*s,0);
    C.position.set(Math.sin(yaw)*Math.cos(nghieng),Math.sin(nghieng),Math.cos(yaw)*Math.cos(nghieng)).multiplyScalar(d).add(tam);C.near=d*.4;C.far=d*2.5;C.lookAt(tam);C.setViewOffset(W,H,0,pha(-H*.03,(DAY-DINH)/2,K),W,H);
    // đang đổi màu lưng, khung
    if(luotDoi){const t=Math.min(1,luotDoi);if(t>=1)ketDoi();else for(const n of['lung','vien','man'])if(theo[n].userData.moi)theo[n].userData.sau.material.opacity=muot(t)}
    const sac=SAC[D.gia.man[loai0][0]]||[1,1,1];
    theo.ds.forEach((m,i)=>{
      const tre=m.n=='man'?0:m.n=='lung'?.05:.05+.2*(i/theo.ds.length),q=em((k-tre)/.75),o=theo[m.n],n=0;
      o.position.set(pha(m.that[0],m.bung[0],q),pha(m.that[1],m.bung[1],q)+n,pha(m.that[2],m.bung[2],q));
      let cc=pha(1,m.to||1,q);o.visible=m.n=='man'||m.n=='vien'||q>.004;if(m.n=='lung')o.visible=true;
      o.quaternion.setFromAxisAngle(TRUC,m.lat?Math.PI*(1-muot((k-.3)/.6)):0);
      const u=o.userData,xt=u.o?Math.min(1,Math.max(0,(L-.3*o9.indexOf(u.o)/o9.length)/.7)):0,x=u.o?em(xt):muot(L/.4);
      if(x>0){
        if(u.o){const[ox,oy]=u.o.r,px=2*d*tg/H,vua=vuaO(m.n,u.tren.material.map.image.width)/u.w*px;
          v3.set((ox-W/2)*px,(H/2-oy-(DAY-DINH)/2*K)*px,-d).applyQuaternion(C.quaternion).add(C.position);
          o.position.lerp(v3,x);o.quaternion.slerp(qM.copy(C.quaternion).multiply(NGUA),Math.min(1,x));cc=pha(cc,vua,x)}
        else{cc*=1-x;o.visible=x<.99}}
      const c=pha(u.sang,m.n=='man'?1:Math.min(u.sang,1.08),Math.max(0,x));if(u.o){u.l.visible=xt<=.8}
      if(m.n=='man'){const z=Math.max(K,0);u.tren.material.color.setRGB(c*pha(1,sac[0],z),c*pha(1,sac[1],z),c*pha(1,sac[2],z));vet.material.opacity=.4*muot((k-.1)/.5)*(1-muot((x-.3)/.5))}else u.tren.material.color.setScalar(c);
      if(u.sau)u.sau.material.color.copy(u.tren.material.color);
      o.scale.setScalar(Math.max(.001,cc))
    });
    S.updateMatrixWorld();R.render(S,C);
    an($('.bung-dau'),1-muot((p-.005)/.05));an($('.bung-nhac'),1-muot((p-.04)/.05));$('.bung-luoi').style.visibility=L>0?'visible':'hidden';an($('.bung-o'),muot(L/.22));$('.bung-luoi h3').style.opacity=muot((L-.5)/.4);
    an($('.bung-bam'),muot((p-.3)/.05)*(1-muot((p-.68)/.03)));const tat=1-muot((p-.68)/.03),mo=p>.35&&tat>0;svg.style.visibility=mo?'visible':'hidden';$('.bung-nhan').style.display=mo?'':'none';
    if(!mo)return;svg.style.opacity=tat;if(nhan[0]&&!nhan[0].rong)doNhan();
    const le=mob?4:Math.max(24,W/2-Math.min(W/2-24,H*.6));
    for(const b of['l','r']){
      const ds=nhan.filter(x=>x.ben==b).map(x=>{const u=x.m.userData,a=x.m.localToWorld(new T.Vector3((x.u-.5)*u.w,u.day,(x.v-.5)*u.h)).project(C),h=x.cao,ay=(1-a.y)/2*H;return{x,ax:(a.x+1)/2*W-(x.n=='cam'?14:0),ay,h,w:x.rong,y:ay-h/2}}).sort((p,q)=>p.ay-q.ay);
      // đẩy các nhãn chồng nhau ra hai phía cho đều, nhãn nào cũng gần ngang với món của nó
      for(let v=0;v<60;v++){let chong=0;for(let i=1;i<ds.length;i++){const t=ds[i-1],s=ds[i],d=t.y+t.h+7-s.y;if(d>.3){t.y-=d/2;s.y+=d/2;chong=1}}if(ds[0].y<DINH)ds[0].y=DINH;const z=ds[ds.length-1];z.y=Math.min(z.y,H-z.h-DAY);if(!chong)break}
      for(const{x,ax:a0,ay,h,w,y}of ds){const ax=x.n=='cam'&&b=='l'?Math.max(a0,le+w+9):a0;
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
  // điểm này có nằm ngay trên linh kiện không (để kiểm nhãn giá không che món)
  const trung=(x,y)=>{if(!S)return false;const r=san.getBoundingClientRect();tia.setFromCamera(new T.Vector2((x-r.left)/W*2-1,1-(y-r.top)/H*2),C);return tia.intersectObjects(theo.ds.map(m=>theo[m.n].userData.tren)).length>0};
  // khung của món m trên màn hình [trái, trên, rộng, cao] và ảnh của nó, để ô thông tin cho hình bay lên từ đúng chỗ
  function khung(m){const g=theo?.[m];if(!S||!g)return null;const r=san.getBoundingClientRect(),u=g.userData,X=[],Y=[];for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){v3.set(a*u.w,u.day,b*u.h);g.localToWorld(v3).project(C);X.push((v3.x+1)/2*W+r.left);Y.push((1-v3.y)/2*H+r.top)}const x=Math.min(...X),y=Math.min(...Y);return[x,y,Math.max(...X)-x,Math.max(...Y)-y]}
  let song=1,hien=true;const io=new IntersectionObserver(e=>{hien=e[e.length-1].isIntersecting;/* khuất màn hình thì trả bộ nhớ hình cho điện thoại, quay lại thì dựng lại */if(!hien){W=0;R.setSize(2,2,false)}else co(1)},{rootMargin:'40% 0px'});io.observe(san);
  let henK=0;const doK=new ResizeObserver(()=>{clearTimeout(henK);henK=setTimeout(co,120)});doK.observe(san);addEventListener('resize',co);await document.fonts?.ready;await may(id);
  const buoc=dt=>{if(!S)return;if(luotDoi)luotDoi+=dt/650;const p=tien_do();if(hien&&((p>.36&&p<=.671)||xep)){gt+=dt;if(gt>=NHIP){gt=0;nhay()}}else gt=0};
  // đang chuyển cảnh thì vẽ đủ nhịp, đứng yên chỉ vẽ nửa nhịp, xếp ô xong thì thôi vẽ. Máy yếu tự giảm độ nét một nấc
  let cuP=-1,cuVe=0,nangT=0,giam=0;
  if(!window.TINH){
    if(yen){addEventListener('scroll',ve,{passive:true});var hg=setInterval(()=>{if(hien&&((tien_do()>.36&&tien_do()<=.671)||xep))nhay().then(ve)},4000)}
    else{let t0=0;const chay=t=>{if(!song)return;const dt=Math.min(250,t-t0);t0=t;gio=t/1000;if(hien&&S&&!document.documentElement.classList.contains('co-o')){const p=tien_do(),dong=p!==cuP||luotDoi>0;buoc(dt);
      if(dong&&cuP>=0&&dt>30&&dt<200){nangT++}
      // chỉ giảm độ nét lúc hình đứng yên, giảm giữa đường thì khựng một nhịp
      if(!dong&&nangT>14&&!giam){giam=1;R.setPixelRatio(2);R.setSize(W,H,false);cuVe=0}
      if((p>.36)!=(cuP>.36)&&p>.36)chuanBi();
      cuP=p;if(dong||t-cuVe>200){cuVe=t;ve()}}requestAnimationFrame(chay)};requestAnimationFrame(chay)}}
  return{may,san:x=>!!S&&ma===x,ve,cham,trung,khung,nhay,buoc,muc:m=>m=='man'?loai0:theo?.[m]?.userData.o?.j||0,mau:()=>mau0,go(){song=0;doK.disconnect();clearInterval(hg);removeEventListener('resize',co);removeEventListener('scroll',ve);io.disconnect();phien++;bo(S);R.dispose();el.innerHTML=''}};
}
