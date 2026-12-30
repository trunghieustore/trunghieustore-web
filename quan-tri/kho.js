/* ================= KHO MÁY =================
   Chủ tiệm ghi từng máy theo IMEI: giá nhập, linh kiện đã thay, giá bán, lời lãi, ảnh. Nhân viên và khách không xem được (chặn ở _worker.js).
   Lưu ngay khi bấm Lưu (act "kho-..."), không qua thanh Lưu chung. Tiền tính bằng nghìn đồng.
   Lời = giá bán thật - giá nhập - tiền linh kiện. Máy chưa ghi giá nhập thì không tính lời.
   Quét IMEI dùng chung bộ đọc với Bảo hành (quet.js). Google Sheet: trình duyệt gói tệp Excel, máy chủ ghi đè lên một Sheet (một chiều, anh chốt 30/12/2026 là Sheet chỉ để xem). */
"use strict";
const KHO_CSS=`<style id="khoCss">
.kho h2{margin:0}.kho-dau{display:flex;align-items:center;gap:8px;margin:2px 0 10px}.kho-dau h2{flex:1;font-size:20px}
.kho-mat{border:1px solid var(--line);background:var(--c2);border-radius:999px;padding:7px 12px;font-size:13px;color:var(--tx)}
.kho-an .tien{filter:blur(7px);user-select:none}
.kho-quet{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:8px;margin-bottom:8px}
.kho-quet button{border:0;border-radius:18px;padding:15px 10px;font-weight:800;font-size:16px;-webkit-tap-highlight-color:transparent}
.kho-quet .q{background:linear-gradient(180deg,#ff9446,var(--or));color:#2a1000;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 10px 22px -12px var(--or)}
.kho-quet .t{background:var(--c2);border:1px solid var(--line);color:var(--tx);font-size:15px}.kho-quet button:disabled{opacity:.6}
.kho-tt{display:block;font-size:13px;color:var(--mu);line-height:1.45;margin:0 2px 10px}.kho-tt.ok{color:var(--grn)}.kho-tt.loi{color:var(--rdn)}
.kho .nha-so{margin-bottom:10px}.kho .nha-so b{font-size:25px}.kho .nha-so span{white-space:normal}
.kho-bd{padding:12px;margin-bottom:12px}.kho-bd .tt{display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:14px}.kho-bd .tt small{color:var(--mu)}
.kho-bd .cot{height:128px}.kho-bd .cc{border:0;background:none;padding:0;color:var(--tx);opacity:.6;-webkit-tap-highlight-color:transparent}.kho-bd .cc[aria-pressed=true]{opacity:1}
.kho-bd .cc.lo i{background:linear-gradient(180deg,#f58a8d,var(--rd))}.kho-bd .cc.nay i{background:linear-gradient(180deg,#ffb06b,#ff7a1a)}.kho-bd .cc.nay.lo i{background:linear-gradient(180deg,#f58a8d,var(--rd))}
.kho-tim{width:100%;background:var(--c2);border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--tx);font-size:16px;outline:none;margin-bottom:8px}.kho-tim:focus{border-color:var(--or)}
.kho-the{cursor:pointer}.kho-the .so{font-variant-numeric:tabular-nums}
.kho-the .mm-dau{align-items:flex-start}.kho-tien{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
.kho-tien div{background:var(--c2);border:1px solid var(--line);border-radius:12px;padding:7px 9px;min-width:0}.kho-tien small{display:block;font-size:12px;color:var(--mu)}.kho-tien b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kho .lai{color:var(--grn)}.kho .lo{color:var(--rdn)}.kho .thieu{color:var(--orn)}
.kho-bao{margin-top:9px;padding:9px 11px;border-radius:12px;background:rgba(255,122,26,.08);border:1px solid rgba(255,122,26,.22);font-size:13.5px;line-height:1.45}
.kho-bao .lk{border:0;background:none;color:var(--ort);font-weight:700;padding:0;font-size:13.5px}
.kho-o{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px;margin-bottom:11px}.kho-o h3{margin:0 0 11px;font-size:15.5px}
.kho-tinh{position:sticky;top:0;z-index:4;background:rgba(255,255,255,.95);border:1px solid var(--line);border-radius:18px;padding:11px 13px;margin-bottom:11px;box-shadow:0 12px 24px -18px rgba(40,60,110,.4)}
body.gon .kho-tinh{top:50px}
.kho-tinh .d{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.kho-tinh .d b{font-size:19px}.kho-tinh .d span{font-size:13.5px;color:var(--mu)}
.kho-th{display:flex;gap:2px;height:12px;border-radius:999px;overflow:hidden;background:var(--c2);margin:8px 0 7px}.kho-th i{display:block;height:100%}
.kho-cg{display:flex;gap:4px 12px;flex-wrap:wrap;font-size:12.5px;color:var(--mu)}.kho-cg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px}
.kho-lk{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) 32px;gap:7px;margin-bottom:7px}.kho-lk button{border:0;background:none;color:var(--rdn);font-size:21px;padding:0}
.kho .bh-chip button{background:var(--c2)}
.kho-anh{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.kho-anh>*{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:var(--c2);border:1px solid var(--line)}
.kho-anh img{width:100%;height:100%;object-fit:cover;display:block}.kho-anh .x{position:absolute;top:0;right:0;width:36px;height:36px;border:0;background:none;padding:4px}.kho-anh .x::before{content:"×";display:block;width:26px;height:26px;margin-left:auto;border-radius:50%;background:rgba(0,0,0,.72);color:#fff;font-size:16px;line-height:26px}
.kho-anh em{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.6);color:#fff;font-size:11px;font-style:normal;text-align:center;padding:2px}
.kho-anh label{display:flex;flex-direction:column;align-items:center;justify-content:center;border-style:dashed;color:var(--mu);font-size:12px;cursor:pointer}.kho-anh label i{font-style:normal;font-size:24px;color:var(--tx);line-height:1}.kho-anh label input{display:none}
.kho-gg{padding:12px;margin:12px 0;font-size:14px;line-height:1.5}.kho-gg p{margin:4px 0 9px;color:var(--mu);font-size:13px}
.kho input.quet{border-color:var(--gr)!important;box-shadow:0 0 0 2px #3ecf8e33}
</style>`;
const KHO_LOAI=[["99","Máy 99%"],["cu","Thanh lý"],["moi","Máy mới"],["xac","Xác máy"]];
const KHO_LK=["Pin","Màn hình","Ép kính","Kính lưng","Vỏ","Camera","Face ID","Chân sạc","Loa","Công thợ","Phí ship"];
const khoUi={loc:"con",q:"",ds:null,gg:null,sua:null,cho:[],thang:"",web:false,hien:60,an:localStorage.getItem("khoAn")==="1"};
const khoLk=p=>(p.lk||[]).reduce((s,x)=>s+(+x.p||0),0);
const khoVon=p=>p.gn==null?null:p.gn+khoLk(p);
const khoLoi=p=>{const v=khoVon(p),b=p.tt==="ban"?p.bn?.p:p.gb;return v==null||!(b>0)?null:b-v;};
const khoT=v=>v==null?"–":(v<0?"−":"")+(v===0?"0đ":fmt(Math.abs(v)));
const khoDau=v=>v==null?"–":(v>0?"+":"")+khoT(v);
const khoMau=v=>v==null?"":v<0?"lo":"lai";
const khoNgay=p=>p.ngn?Math.max(0,Math.round((Date.parse(hnay())-Date.parse(p.ngn))/864e5)):null;
const khoSrc=k=>"/api/gia?kha="+encodeURIComponent(k);
const khoTh=p=>{const a=(p.anh||[]).find(x=>x.l==="may");if(a)return khoSrc(a.k);const o=p.n&&mmMods(p.b).find(x=>x.n===p.n),c=p.ma||o?.mau?.[0]?.[0];return o?.a&&c?mmLung(o.a,c):(p.anh||[])[0]?khoSrc(p.anh[0].k):"";};
const khoWeb=p=>p.im&&MM?MM.may.find(u=>u.im===p.im&&(!u.ban||p.tt!=="ban")):null;
const khoTen=p=>[p.n||"Máy chưa ghi tên",p.t].filter(Boolean).join(" ");
const khoCon=()=>khoUi.ds.filter(p=>!p.xoa&&p.tt!=="ban");
const khoCuon=()=>{const m=$("#main");if(m)m.scrollTop=0;};
/* ô tiền: trống = null, gõ sai = NaN */
const khoP=v=>{const s=String(v??"").trim();if(!s)return null;const r=parse(s);return r==null||r<0?NaN:r;};
function khoThay(p){const i=khoUi.ds.findIndex(x=>x.id===p.id);if(i<0)khoUi.ds.unshift(p);else khoUi.ds[i]=p;khoGgHen();return p;}
async function khoNap(){const j=await api({act:"kho-ds"});khoUi.ds=j.ds;khoUi.gg=j.gg;}
async function khoLuu(p){return khoThay((await api({act:"kho-luu",p})).p);}
async function khoLenAnh(p,x,l){const j=await api({act:"kho-anh",id:p.id,b64:x.b64,mime:x.mime,l});p.anh=j.anh;const d=khoUi.ds.find(z=>z.id===p.id);if(d)d.anh=j.anh;}

/* ---------- Trang chính ---------- */
async function secKho(){if(!document.getElementById("khoCss"))document.head.insertAdjacentHTML("beforeend",KHO_CSS);
  if(!document.getElementById("mmCss"))document.head.insertAdjacentHTML("beforeend",MM_CSS);if(!document.getElementById("bhCss"))document.head.insertAdjacentHTML("beforeend",BH_CSS);
  $("#sub").innerHTML="";const m=$("#main");m.onclick=m.onchange=m.oninput=null;
  m.innerHTML=`<div class="loading"><i></i>Đang mở kho…</div>`;
  try{await Promise.all([khoNap(),mmNap()]);}catch(e){if(ui.sec==="kho")m.innerHTML=`<div class="pg"><p class="note">${esc(e.message)}</p></div>`;return;}
  if(ui.sec!=="kho")return;khoUi.sua?khoForm():khoVe();khoGgHen();}
function khoThangDs(){const L=[],[y,mo]=hnay().split("-").map(Number);for(let i=5;i>=0;i--)L.push(new Date(Date.UTC(y,mo-1-i,1)).toISOString().slice(0,7));return L;}
function khoTinhThang(th){const L=khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&(p.bn?.ngay||"").startsWith(th)),co=L.filter(p=>p.gn!=null);
  return {n:L.length,thu:L.reduce((s,p)=>s+p.bn.p,0),loi:co.reduce((s,p)=>s+khoLoi(p),0),thieu:L.length-co.length};}
const khoTenTh=th=>"tháng "+(+th.slice(5));
function khoVe(){const m=$("#main"),TH=khoThangDs();if(!TH.includes(khoUi.thang))khoUi.thang=TH[5];
  const con=khoCon(),coGia=con.filter(p=>p.gn!=null),von=coGia.reduce((s,p)=>s+khoVon(p),0),dk=con.filter(p=>khoLoi(p)!=null),dkL=dk.reduce((s,p)=>s+khoLoi(p),0),T=TH.map(khoTinhThang),t=T[TH.indexOf(khoUi.thang)],mx=Math.max(1,...T.map(x=>Math.abs(x.loi)));
  const no=khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&p.bn.no>0),tno=no.reduce((s,p)=>s+p.bn.no,0);
  const chua=MM.may.filter(u=>!u.ban&&!con.some(p=>p.im&&p.im===u.im));
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><div class="kho-dau"><h2>Kho máy</h2><button class="kho-mat" id="khoMat" aria-pressed="${khoUi.an}">${khoUi.an?"👁 Hiện tiền":"👁 Che tiền"}</button></div>
  <div class="kho-quet"><button class="q" id="khoQ">📷 Quét IMEI, sê-ri</button><button class="t" id="khoTay">＋ Nhập tay</button></div><input type="file" accept="image/*" id="khoQF" hidden>
  <small class="kho-tt" id="khoTT">Chụp thấy IMEI hoặc số sê-ri là đủ: màn Cài đặt › Giới thiệu, *#06#, hoặc mã vạch trên hộp. Máy đã có trong kho thì mở ra, chưa có thì tự nhập kho và lưu ảnh.</small>
  <div class="nha-so">
   <div class="o kinh c1"><small>Còn trong kho</small><b>${con.length} máy</b><span>Vốn <span class="tien">${khoT(von)}</span>${coGia.length<con.length?` · ${con.length-coGia.length} máy chưa ghi giá nhập`:""}</span></div>
   <div class="o kinh c4"><small>Bán hết thì lời</small><b class="tien ${khoMau(dkL)}">${dk.length?khoDau(dkL):"–"}</b><span>tính trên ${dk.length} máy đủ giá</span></div>
   <div class="o kinh c2"><small>Lời ${khoTenTh(khoUi.thang)}</small><b class="tien ${khoMau(t.loi)}">${t.n?khoDau(t.loi):"–"}</b><span>${t.thieu?t.thieu+" máy chưa tính vì thiếu giá nhập":"đã trừ giá nhập, linh kiện"}</span></div>
   <div class="o kinh c3"><small>Bán ${khoTenTh(khoUi.thang)}</small><b>${t.n} máy</b><span>Thu <span class="tien">${khoT(t.thu)}</span></span></div>
  </div>
  <div class="kinh kho-bd"><div class="tt"><b>Lời 6 tháng</b><small>Bấm vào tháng để xem</small></div><div class="cot">${TH.map((th,i)=>`<button class="cc${i===5?" nay":""}${T[i].loi<0?" lo":""}" data-th="${th}" aria-pressed="${th===khoUi.thang}" aria-label="Lời ${khoTenTh(th)}: ${khoT(T[i].loi)}"><em class="tien">${T[i].n?khoT(T[i].loi):"0"}</em><i style="height:${Math.max(3,Math.round(Math.abs(T[i].loi)/mx*78))}%"></i><small>T${+th.slice(5)}</small></button>`).join("")}</div></div>
  ${tno?`<div class="kho-bao" style="margin:0 0 10px">Khách còn nợ <b class="tien">${khoT(tno)}</b> (${no.length} máy). <button class="lk" data-no="1">Xem</button></div>`:""}
  ${chua.length?`<div class="kho-bao" style="margin:0 0 10px">${chua.length} máy đang đăng trên web chưa có trong kho. <button class="lk" data-web="1">${khoUi.web?"Thu gọn":"Nhập vào kho"}</button>${khoUi.web?`<div class="bh-chip">${chua.map(u=>`<button data-tw="${esc(u.id)}">＋ ${esc([u.n,u.t].filter(Boolean).join(" "))} · ${esc(fmt(u.p))}</button>`).join("")}</div>`:""}</div>`:""}
  <input class="kho-tim" id="khoTim" type="search" placeholder="Tìm tên máy, 4 số cuối IMEI, sê-ri, tên khách" value="${esc(khoUi.q)}" autocomplete="off">
  <div id="khoDs"></div><div id="khoGg"></div>
  <button class="btn sec" id="khoXl">⇩ Tải Excel</button></div>`;
  khoVeDs();khoVeGg();
  $("#khoTim").oninput=e=>{khoUi.q=e.target.value;khoUi.hien=60;khoVeDs();};
  $("#khoQF").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)khoQuetMoi(f);};
  m.onclick=async e=>{const b=e.target.closest("button");
    if(!b){const c=e.target.closest(".kho-the");if(c&&khoUi.loc!=="xoa")khoMo(+c.dataset.id);return;}
    const d=b.dataset;
    if(b.id==="khoMat"){khoUi.an=!khoUi.an;localStorage.setItem("khoAn",khoUi.an?"1":"0");return khoVe();}
    if(b.id==="khoQ")return $("#khoQF").click();
    if(b.id==="khoTay")return khoMoi({});
    if(b.id==="khoXl"){b.disabled=true;try{const X=await napXlsx();X.writeFile(khoWb(X),"kho-may-"+hnay()+".xlsx");}catch(er){toast(er.message,1);}b.disabled=false;return;}
    if(d.th){khoUi.thang=d.th;return khoVe();}
    if(d.l){khoUi.loc=d.l;khoUi.no=false;khoUi.hien=60;return khoVeDs();}
    if(d.no){khoUi.loc="ban";khoUi.no=true;khoVeDs();return $("#khoDs").scrollIntoView({block:"start"});}
    if(d.web){khoUi.web=!khoUi.web;const y=m.scrollTop;khoVe();m.scrollTop=y;return;}
    if(d.them){khoUi.hien+=60;return khoVeDs();}
    if(d.tw){const u=MM.may.find(x=>x.id===d.tw);if(u)khoMoi({l:u.l==="cu"?"cu":"99",b:u.b,n:u.n,t:u.t,mau:u.mau,a:u.a,ma:u.ma,pin:u.tt?.pin,ngoai:u.tt?.ngoai,im:u.im||"",gb:u.p});return;}
    if(d.gg){b.disabled=true;try{if(d.gg==="noi"){ui.sec="sl";return render();}if(d.gg==="ghi")await khoGgGhi(true);else{await api({act:"kho-gg",tat:d.gg==="tat"});khoUi.gg.tat=d.gg==="tat";khoVeGg();khoGgHen();}}catch(er){toast(er.message,1);}b.disabled=false;return;}
    const p=khoUi.ds.find(x=>x.id===+(d.sua||d.lkm||d.ban||d.tra||d.lay||d.chep));if(!p)return;
    if(d.sua)return khoMo(p.id);
    if(d.lkm)return khoThemLk(p);
    if(d.ban)return khoBan(p);
    b.disabled=true;
    try{
      if(d.lay){khoThay((await api({act:"kho-xoa",id:p.id,lai:1})).p);toast("Đã lấy lại máy");khoVe();}
      else if(d.chep){const u=MM.may.find(x=>x.im===p.im&&x.ban&&x.bn);await khoLuu({...p,tt:"ban",bn:{p:u.bn.p,ngay:u.bn.ngay||hnay(),ten:u.bn.ten||"",sdt:u.bn.sdt||"",ghi:u.bn.ghi||"",no:0}});toast("Đã ghi bán vào kho");khoVe();}
      else if(d.tra){const v=await hoi(`Khách trả bao nhiêu? Đang nợ ${khoT(p.bn.no)}.`,{nhap:""});if(v!=null){const t=khoP(v);if(!(t>0))toast("Số tiền chưa đúng, ví dụ 500k",1);else if(t>p.bn.no)toast("Nhiều hơn số đang nợ",1);else{const q=await khoLuu({...p,bn:{...p.bn,no:p.bn.no-t}});toast(q.bn.no?"Còn nợ "+khoT(q.bn.no):"Khách đã trả hết");khoVe();}}}
    }catch(er){toast(er.message,1);}b.disabled=false;};}
function khoVeDs(){const el=$("#khoDs");if(!el)return;
  const NH=[["con","Còn hàng",p=>!p.xoa&&p.tt==="con"],["sua","Đang sửa",p=>!p.xoa&&p.tt==="sua"],["ban","Đã bán",p=>!p.xoa&&p.tt==="ban"],["xoa","Đã xoá",p=>!!p.xoa]],q=khoUi.q.trim(),so=q.replace(/[\s.]/g,"");
  const khop=p=>!q||(/^\d{3,}$/.test(so)&&[p.im,p.sn,p.bn?.sdt,p.nsdt].some(x=>String(x||"").includes(so)))||gKhop([p.n,p.t,p.mau,p.sn,p.nguon,p.bn?.ten,p.ghi].join(" "),q);
  const i=NH.findIndex(x=>x[0]===khoUi.loc),CO=khoUi.ds.filter(khop);let L=CO.filter(NH[i][2]);if(khoUi.no&&khoUi.loc==="ban")L=L.filter(p=>p.bn.no>0);
  if(khoUi.loc==="ban")L.sort((a,b)=>(b.bn.ngay||"").localeCompare(a.bn.ngay||"")||b.id-a.id);
  el.innerHTML=`<div class="mm-loc" style="--i:${i}">${NH.map(([k,n,f])=>`<button data-l="${k}" aria-pressed="${k===khoUi.loc}">${n}<small>${CO.filter(f).length}</small></button>`).join("")}</div>
  ${L.length?L.slice(0,khoUi.hien).map(khoThe).join("")+(L.length>khoUi.hien?`<button class="btn sec" data-them="1" style="width:100%">Xem thêm ${L.length-khoUi.hien} máy</button>`:""):`<p class="mm-rong">${q?"Không có máy nào khớp.":({con:"Chưa có máy nào trong kho. Bấm Quét IMEI để nhập máy đầu tiên.",sua:"Không có máy nào đang sửa.",ban:"Chưa bán máy nào.",xoa:"Chưa xoá máy nào."})[khoUi.loc]}</p>`}`;}
function khoThe(p){const loi=khoLoi(p),von=khoVon(p),lk=khoLk(p),ng=khoNgay(p),ban=p.tt==="ban",w=khoWeb(p),wb=!ban&&w&&w.ban&&w.bn?.p>0;
  const tag=ban?`<span class="mm-tag">Bán ${esc(bhNgDep(p.bn.ngay))}</span>`:ng==null?"":`<span class="mm-tag ${ng>30?"rd":""}">${ng?`Tồn ${ng} ngày`:"Nhập hôm nay"}</span>`;
  return `<div class="mm-the kho-the" data-id="${p.id}"><div class="mm-dau">${mmImg(khoTh(p))}<div class="tt"><b>${esc(khoTen(p))}</b><small>${esc([p.mau,p.pin?"Pin "+p.pin+"%":"",(KHO_LOAI.find(x=>x[0]===p.l)||[])[1]].filter(Boolean).join(" · "))}</small>
    <small class="so">${p.im?"IMEI "+esc(p.im):p.sn?"Sê-ri "+esc(p.sn):"Chưa có IMEI"}</small>${p.lk?.length?`<small>Đã thay: ${esc(p.lk.map(x=>x.t||"món khác").join(", "))} (<span class="tien">${khoT(lk)}</span>)</small>`:""}<small>${tag}${!ban&&w&&!w.ban&&!w.an?`<span class="mm-tag gr">Đang trên web</span>`:""}${ban&&p.bn.no>0?`<span class="mm-tag rd">Nợ <span class="tien">${khoT(p.bn.no)}</span></span>`:""}</small></div></div>
   <div class="kho-tien"><div><small>Vốn</small><b class="${von==null?"thieu":"tien"}">${von==null?"Chưa ghi":khoT(von)}</b></div><div><small>${ban?"Bán được":"Giá bán"}</small><b class="${ban||p.gb?"tien":"thieu"}">${ban?khoT(p.bn.p):p.gb?khoT(p.gb):"Chưa ghi"}</b></div><div><small>${loi<0?"Lỗ":"Lời"}${ban?"":" dự kiến"}</small><b class="tien ${khoMau(loi)}">${khoDau(loi)}</b></div></div>
   ${wb?`<div class="kho-bao">Mục Bán máy ghi máy này đã bán <span class="tien">${esc(fmt(w.bn.p))}</span>. <button class="lk" data-chep="${p.id}">Ghi bán vào kho</button></div>`:""}
   <div class="mm-nut">${p.xoa?`<button data-lay="${p.id}" class="chinh">Lấy lại máy này</button>`:ban?`<button data-sua="${p.id}">Xem, sửa</button>${p.bn.no>0?`<button data-tra="${p.id}" class="chinh">Khách trả nợ</button>`:""}`:`<button data-sua="${p.id}">Xem, sửa</button><button data-lkm="${p.id}">＋ Linh kiện</button><button data-ban="${p.id}" class="chinh">Bán máy</button>`}</div></div>`;}

/* ---------- Quét IMEI ---------- */
async function khoDocAnh(f,bao){if(!window.bhQuet)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="/quan-tri/quet.js?v=6";s.onload=ok;s.onerror=()=>no(new Error("Không tải được bộ đọc"));document.head.appendChild(s);});
  const r=await window.bhQuet(f,bao);if(r.snDoan)r.sn=[];return r;}   // chỉ nhận số sê-ri có nhãn hoặc mã vạch, không nhận số đoán
/* điền kết quả quét vào máy p, trả về danh sách món đã điền. Không ghi đè tên máy, dung lượng đã có */
function khoDien(p,r){const da=[];
  if(r.imei[0]){p.im=r.imei[0];da.push("IMEI "+p.im);}
  if(r.sn[0]){p.sn=r.sn[0];da.push("SN "+p.sn);}
  if(!p.n){let co=null;
    if(r.may)for(const [b] of mmBRS()){const o=mmMods(b).find(x=>mmNorm(x.n)===mmNorm(r.may));if(o){co={b,n:o.n,a:o.a||""};break;}}
    /* 8 số đầu IMEI là mã đời máy: tiệm từng nhập máy cùng mã thì lấy tên đó */
    if(!co&&!r.may&&p.im){const c=khoUi.ds.find(x=>!x.xoa&&x.n&&x.im&&x.im.slice(0,8)===p.im.slice(0,8));if(c)co={b:c.b,n:c.n,a:c.a||""};}
    if(!co&&r.may)co={b:"iphone",n:r.may,a:""};
    if(co){Object.assign(p,co);da.push(co.n);}}
  if(r.dl&&!p.t){p.t=r.dl;da.push(r.dl);}
  return da;}
async function khoQuetMoi(f){const n=$("#khoQ"),tt=$("#khoTT"),bao=t=>{tt.className="kho-tt";tt.textContent=t;};n.disabled=true;bao("Đang mở ảnh…");
  try{const r=await khoDocAnh(f,bao);if(ui.sec!=="kho"||khoUi.sua)return;
    const im=r.imei[0],sn=r.sn[0];
    if(!im&&!sn){tt.className="kho-tt loi";tt.textContent="Chưa thấy IMEI hay số sê-ri. Chụp gần cho rõ dòng IMEI hoặc Số sê-ri (chỉ cần 1 trong 2), hoặc bấm Nhập tay.";return;}
    const c=khoCon().find(p=>im&&p.im?p.im===im:sn&&p.sn===sn);
    if(c){toast("Máy này đang có trong kho");return khoMo(c.id);}
    const cu=im&&khoUi.ds.find(p=>!p.xoa&&p.tt==="ban"&&p.im===im);
    const moi=khoTrong({});const da=khoDien(moi,r);if(cu&&!moi.n)Object.assign(moi,{b:cu.b,n:cu.n,t:cu.t,mau:cu.mau,a:cu.a,ma:cu.ma});
    bao("Đang lưu vào kho…");const p=await khoLuu(moi);let loiAnh="";
    try{await khoLenAnh(p,await bhNen(f),"imei");}catch(er){loiAnh=" Ảnh chưa lưu được: "+er.message+".";}
    khoMo(p.id,(cu?"Máy này tiệm từng bán ngày "+bhNgDep(cu.bn.ngay)+", nay nhập lại. ":"")+"Đã lưu vào kho: "+da.join(", ")+"."+loiAnh+(im?"":" Anh đối chiếu lại số sê-ri với máy nhé.")+" Ghi thêm giá nhập, giá bán.");
  }catch(er){if($("#khoTT")){tt.className="kho-tt loi";tt.textContent="Lỗi: "+er.message;}}
  finally{n.disabled=false;}}

/* ---------- Nhập, sửa một máy ---------- */
const khoTrong=o=>Object.assign({l:"99",b:"iphone",n:"",t:"",mau:"",ma:"",a:"",im:"",sn:"",pin:"",ngoai:"",ghi:"",ngn:hnay(),nguon:"",nsdt:"",gn:null,gb:null,lk:[],tt:"con",anh:[]},o);
/* bản đang sửa giữ ô tiền dạng chữ (gnT, gbT, lk[].pT) cho tới lúc lưu */
const khoMoBan=p=>{const f=clone(p);f.gnT=p.gn===0?"0":vndO(p.gn);f.gbT=vndO(p.gb);f.lk=(f.lk||[]).map(x=>({...x,pT:vndO(x.p)}));if(f.bn){f.bnT=vndO(f.bn.p);f.noT=vndO(f.bn.no);}return f;};
function khoMoi(o,tin,giuAnh){if(!giuAnh)khoUi.cho=[];khoUi.sua=khoMoBan(khoTrong(o));khoUi.tin=tin||"";khoForm();khoCuon();}
function khoMo(id,tin){const p=khoUi.ds.find(x=>x.id===id);if(!p)return;khoUi.cho=[];khoUi.sua=khoMoBan(p);khoUi.tin=tin||"";khoForm();khoCuon();}
const khoDoiF=f=>JSON.stringify([f.l,f.b,f.n,f.t,f.mau,f.im,f.sn,f.pin,f.ngoai,f.ghi,f.ngn,f.nguon,f.nsdt,f.gnT,f.gbT,f.lk,f.tt,f.bn,f.bnT,f.noT]);
function khoForm(){const f=khoUi.sua,moi=!f.id,m=$("#main"),ban=f.tt==="ban";if(khoUi.gocId!==(f.id||"m")||!khoUi.goc){khoUi.gocId=f.id||"m";khoUi.goc=khoDoiF(f);}
  const mods=mmMods(f.b),mo=mods.find(x=>x.n===f.n);if(f.n&&!mo)f.tay=true;if(mo){f.tay=false;f.a=mo.a||"";}else f.a="";
  const dls=mmDLs(f.b,f.n,mo?.c),mauL=mo?.mau||[];if(mo){const c=mauL.find(x=>x[1]===f.mau);f.ma=c?c[0]:"";}
  const op=(v,n,s)=>`<option value="${esc(v)}"${s?" selected":""}>${esc(n)}</option>`,o=(k,lb,x="")=>`<label><span>${lb}</span><input data-f="${k}" value="${esc(f[k]||"")}" autocomplete="off" ${x}></label>`;
  const y=m.scrollTop,w=khoWeb(f);
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><button class="mm-lui" data-lui="1">‹ Kho máy</button><div class="kho-dau"><h2>${moi?"Nhập máy vào kho":esc(khoTen(f))}</h2></div>
  ${khoUi.tin?`<small class="kho-tt ok">${esc(khoUi.tin)}</small>`:""}
  <div class="kho-tinh" id="khoTinh"></div>
  <div class="kho-o mm-f"><h3 style="margin:0">Máy</h3>
   <button type="button" class="bh-quet" id="khoFQ" style="margin:0">📷 Chụp IMEI hoặc sê-ri để tự điền</button><input type="file" accept="image/*" id="khoFF" hidden><small class="kho-tt" id="khoFT" style="margin:0"></small>
   ${o("im","IMEI",'inputmode="numeric" maxlength="20" placeholder="15 số"')}
   <div class="mm-2"><label><span>Hãng</span><select data-s="b">${mmBRS().map(([v,n])=>op(v,n,v===f.b)).join("")}</select></label><label><span>Loại</span><select data-s="l">${KHO_LOAI.map(([v,n])=>op(v,n,v===f.l)).join("")}</select></label></div>
   <label><span>Đời máy</span><select data-s="n">${f.n||f.tay?"":op("","Chọn đời máy",1)}${mods.map(x=>op(x.n,x.n,!f.tay&&x.n===f.n)).join("")}${op("__tay","Máy khác, gõ tên…",f.tay)}</select></label>
   ${f.tay?o("n","Tên máy",'placeholder="Ví dụ iPhone 14 Pro Max"'):""}
   <div class="mm-2"><label><span>Dung lượng</span><select data-s="t">${op("","Chưa ghi",!f.t)}${[...new Set([...dls,f.t])].filter(Boolean).map(x=>op(x,x,x===f.t)).join("")}${op("__khac","Khác…")}</select></label>
    <label><span>Màu</span><select data-s="mau">${op("","Chưa ghi",!f.mau)}${mauL.map(x=>op(x[1],x[1],x[1]===f.mau)).join("")}${f.mau&&!mauL.some(x=>x[1]===f.mau)?op(f.mau,f.mau,1):""}${op("__khac","Màu khác…")}</select></label></div>
   <div class="mm-2">${o("pin","Pin còn (%)",'inputmode="numeric" placeholder="92"')}${o("sn","Số SN",'placeholder="Không bắt buộc"')}</div>
   ${o("ngoai","Ngoại hình",'placeholder="Ví dụ xước nhẹ viền"')}</div>
  <div class="kho-o mm-f"><h3 style="margin:0">Nhập vào</h3>
   <div class="mm-2">${o("gnT","Giá nhập",'data-tien inputmode="text" placeholder="Ví dụ 8tr5"')}${o("ngn","Ngày nhập",'type="date"')}</div>
   <div class="mm-2">${o("nguon","Mua của ai",'placeholder="Tên khách, mối"')}${o("nsdt","Số điện thoại",'inputmode="tel" placeholder="Không bắt buộc"')}</div></div>
  <div class="kho-o mm-f"><div><h3>Linh kiện đã thay, chi phí</h3><div id="khoLk"></div><div class="bh-chip" id="khoLkC">${KHO_LK.map(x=>`<button type="button" data-lt="${x}">＋ ${x}</button>`).join("")}<button type="button" data-lt="">＋ Khác</button></div></div></div>
  <div class="kho-o mm-f"><h3 style="margin:0">Bán ra</h3>
   ${ban?`<div class="mm-2">${o("bnT","Giá bán thật",'data-tien placeholder="Ví dụ 9tr9"')}<label><span>Ngày bán</span><input data-bn="ngay" type="date" value="${esc(f.bn.ngay)}"></label></div>
   <div class="mm-2"><label><span>Tên khách</span><input data-bn="ten" value="${esc(f.bn.ten)}" autocomplete="off"></label><label><span>Số điện thoại</span><input data-bn="sdt" inputmode="tel" value="${esc(f.bn.sdt)}" autocomplete="off"></label></div>
   ${o("noT","Khách còn nợ",'data-tien placeholder="Trả đủ thì để trống"')}<label><span>Ghi chú lúc bán</span><input data-bn="ghi" value="${esc(f.bn.ghi)}" autocomplete="off"></label>`
   :`${o("gbT","Giá định bán",'data-tien placeholder="Ví dụ 9tr9"')}
   <div class="mm-seg"><button type="button" data-tt="con" aria-pressed="${f.tt!=="sua"}">Còn hàng</button><button type="button" data-tt="sua" aria-pressed="${f.tt==="sua"}">Đang sửa</button></div>`}</div>
  <div class="kho-o"><h3>Ảnh máy</h3><div class="kho-anh" id="khoAnh"></div></div>
  <div class="kho-o mm-f"><label><span>Ghi chú</span><textarea data-f="ghi" placeholder="Ví dụ máy thay màn, còn hộp">${esc(f.ghi)}</textarea></label></div>
  ${moi?"":`<div class="mm-nut" style="margin:0 0 14px">${ban?`<button data-v="bh">Phiếu bảo hành</button><button data-v="lai">Khách trả máy</button>`:`<button data-v="web">${w&&!w.ban?"Đang đăng trên web":"Đăng lên web"}</button><button data-v="ban" class="chinh">Bán máy</button>`}<button data-v="xoa" class="do">Xoá</button></div>`}
  <div class="mm-luu"><button class="btn sec" data-lui="1">Thôi</button><button class="btn" id="khoOk">${moi?"Lưu vào kho":"Lưu"}</button></div></div>`;
  m.scrollTop=y;const F=m.firstElementChild,tinh=()=>{const lk=f.lk.reduce((s,x)=>s+(khoP(x.pT)||0),0),gn=khoP(f.gnT),b=khoP(ban?f.bnT:f.gbT),von=(gn||0)+lk,loi=gn==null||Number.isNaN(gn)||!(b>0)?null:b-von,t=Math.max(von,b||0,1);
    $("#khoTinh").innerHTML=`<div class="d"><span>Vốn <b class="tien" style="font-size:15px;color:var(--tx)">${gn==null&&!lk?"–":khoT(von)}</b></span><b class="tien ${khoMau(loi)}">${loi==null?`<span>${gn==null?"Ghi giá nhập":"Ghi giá bán"} để tính lời</span>`:(loi<0?"Lỗ ":"Lời ")+khoT(Math.abs(loi))}</b></div>
     <div class="kho-th"><i style="width:${(gn||0)/t*100}%;background:var(--bl)"></i><i style="width:${lk/t*100}%;background:var(--vg)"></i>${loi>0?`<i style="width:${loi/t*100}%;background:var(--gr)"></i>`:""}</div>
     <div class="kho-cg"><span><i style="background:var(--bl)"></i>Nhập <span class="tien">${khoT(gn||0)}</span></span><span><i style="background:var(--vg)"></i>Linh kiện <span class="tien">${khoT(lk)}</span></span><span><i style="background:var(--gr)"></i>${ban?"Bán":"Định bán"} <span class="tien">${khoT(b||0)}</span></span></div>`;};
  const veLk=()=>{$("#khoLk").innerHTML=f.lk.map((x,i)=>`<div class="kho-lk"><input data-lt="${i}" value="${esc(x.t)}" placeholder="Tên món" autocomplete="off" aria-label="Tên món"><input data-lp="${i}" data-tien value="${esc(x.pT||"")}" placeholder="Giá, 350k" autocomplete="off" aria-label="Giá món"><button type="button" data-lx="${i}" aria-label="Bỏ món">×</button></div>`).join("");};
  const veAnh=()=>{$("#khoAnh").innerHTML=f.anh.map(x=>`<a href="${khoSrc(x.k)}" target="_blank" rel="noopener"><img src="${khoSrc(x.k)}" alt="" loading="lazy">${x.l==="imei"?"<em>Ảnh IMEI</em>":""}<button type="button" class="x" data-xa="${esc(x.k)}" aria-label="Xoá ảnh"></button></a>`).join("")
    +khoUi.cho.map((x,i)=>`<span><img src="${x.url}" alt=""><em>Chờ lưu</em><button type="button" class="x" data-xc="${i}" aria-label="Bỏ ảnh"></button></span>`).join("")+(f.anh.length+khoUi.cho.length<12?`<label><i>＋</i>Thêm ảnh<input type="file" accept="image/*" multiple id="khoAF"></label>`:"");};
  const themAnh=async(fs,l)=>{fs=fs.slice(0,12-f.anh.length-khoUi.cho.length);let n=0;for(const x of fs){try{const a={...await bhNen(x),l};if(moi)khoUi.cho.push(a);else await khoLenAnh(f,a,l);n++;}catch(er){toast("Ảnh lỗi: "+er.message,1);}}if(khoUi.sua===f)veAnh();return n;};
  /* gom ô chữ thành số rồi lưu; trả về máy đã lưu hoặc null nếu còn thiếu */
  const luu=async()=>{const im=String(f.im||"").replace(/\D/g,""),p={...f,im,gn:khoP(f.gnT),gb:khoP(f.gbT),lk:f.lk.map(x=>({t:x.t,p:khoP(x.pT)??0,ng:x.ng||hnay()}))};if(ban)p.bn={...f.bn,p:khoP(f.bnT),no:khoP(f.noT)||0};
    if([p.gn,p.gb,...p.lk.map(x=>x.p),ban?p.bn.p:0,ban?khoP(f.noT):0].some(Number.isNaN)){toast("Có ô tiền chưa đúng, ghi kiểu 8tr5, 350k",1);return null;}
    if(im&&im.length!==15){toast("IMEI phải đủ 15 số, đang có "+im.length,1);return null;}
    if(im&&!khoLuhn(im)&&!await hoi("IMEI này sai số kiểm tra, có thể gõ nhầm. Vẫn lưu?",{nut:"Vẫn lưu"}))return null;
    for(const k of ["gnT","gbT","bnT","noT","tay"])delete p[k];
    const q=await khoLuu(p);const loiA=[];for(const a of khoUi.cho.splice(0)){try{await khoLenAnh(q,a,a.l);}catch(er){loiA.push(er.message);}}
    if(loiA.length)toast("Đã lưu máy, "+loiA.length+" ảnh chưa lưu được: "+loiA[0],1);return q;};
  const ve=()=>{khoUi.sua=null;khoUi.cho=[];khoUi.goc="";khoVe();khoCuon();},doi=()=>khoDoiF(f)!==khoUi.goc||khoUi.cho.length;
  tinh();veLk();veAnh();
  $("#khoFQ").onclick=()=>$("#khoFF").click();
  $("#khoFF").onchange=async e=>{const fl=e.target.files[0];e.target.value="";if(!fl)return;const tt=$("#khoFT"),n=$("#khoFQ"),bao=t=>{tt.className="kho-tt";tt.textContent=t;};n.disabled=true;
    try{const r=await khoDocAnh(fl,bao);if(khoUi.sua!==f)return;const im=r.imei[0],tr=im&&khoCon().find(x=>x.im===im&&x.id!==f.id);
      if(tr){tt.className="kho-tt loi";tt.textContent="IMEI "+im+" đang có trong kho: "+khoTen(tr)+".";return;}
      if(im&&f.im&&f.im!==im&&!await hoi(`Đổi IMEI ${f.im} thành ${im}?`,{nut:"Đổi"}))return;
      const da=khoDien(f,r);if(da.length){await themAnh([fl],"imei");khoUi.tin="Đã điền "+da.join(", ")+". Kiểm tra lại rồi bấm Lưu.";khoForm();}
      else{tt.className="kho-tt loi";tt.textContent="Chưa thấy IMEI hay số sê-ri. Chụp gần cho rõ 1 trong 2 dòng đó, hoặc gõ tay.";}
    }catch(er){tt.className="kho-tt loi";tt.textContent="Lỗi: "+er.message;}finally{n.disabled=false;}};
  m.oninput=e=>{const t=e.target,d=t.dataset;if(d.f)f[d.f]=t.value;else if(d.bn)f.bn[d.bn]=t.value;else if(d.lp!=null)f.lk[+d.lp].pT=t.value;else if(d.lt!=null&&t.tagName==="INPUT")f.lk[+d.lt].t=t.value;else return;tinh();};
  m.onchange=async e=>{const t=e.target,k=t.dataset.s;if(t.id==="khoAF"){const fs=[...t.files],lb=t.closest("label");if(lb)lb.firstChild.textContent="…";const n=await themAnh(fs,"may");if(n&&!moi)toast("Đã lưu "+n+" ảnh");return;}
    if(!k)return;let v=t.value;
    if(v==="__khac"){v=await hoi(k==="t"?"Dung lượng, ví dụ 256GB":"Tên màu",{nhap:f[k]});if(v==null)v=f[k];v=v.trim();}
    if(k==="b")Object.assign(f,{b:v,n:"",t:"",mau:"",tay:false});else if(k==="n"){if(v==="__tay")Object.assign(f,{tay:true,n:""});else Object.assign(f,{tay:false,n:v,mau:""});}else f[k]=v;
    khoForm();};
  m.onclick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.lui){if(doi()&&!await hoi("Có thay đổi chưa lưu. Bỏ qua?"))return;return ve();}
    if(d.tt){f.tt=d.tt;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));return;}
    if(d.lt!=null){f.lk.push({t:d.lt,p:0,pT:"",ng:hnay()});veLk();const L=$("#khoLk").querySelectorAll(d.lt?"[data-lp]":"[data-lt]");L[L.length-1].focus();return;}
    if(d.lx!=null){f.lk.splice(+d.lx,1);veLk();return tinh();}
    if(d.xc!=null){khoUi.cho.splice(+d.xc,1);return veAnh();}
    if(d.xa){e.preventDefault();if(!await hoi("Xoá ảnh này?"))return;try{const j=await api({act:"kho-anh",id:f.id,k:d.xa,xoa:1});f.anh=j.anh;const z=khoUi.ds.find(x=>x.id===f.id);if(z)z.anh=j.anh;veAnh();}catch(er){toast(er.message,1);}return;}
    if(b.id!=="khoOk"&&!d.v)return;
    if(d.v==="xoa"){if(!await hoi("Xoá máy này khỏi kho? Lấy lại được ở mục Đã xoá."))return;try{khoThay((await api({act:"kho-xoa",id:f.id})).p);toast("Đã xoá");ve();}catch(er){toast(er.message,1);}return;}
    b.disabled=true;
    try{const q=b.id==="khoOk"||doi()?await luu():khoUi.ds.find(x=>x.id===f.id);if(!q){b.disabled=false;return;}
      if(b.id==="khoOk"){khoUi.loc=q.tt;if(!$(".toast.err.on"))toast("Đã lưu "+khoTen(q));return ve();}
      khoUi.goc="";khoUi.sua=khoMoBan(q);khoUi.tin="";
      if(d.v==="ban"){ve();return khoBan(q);}
      if(d.v==="lai"){if(!await hoi("Khách trả máy? Máy về lại Còn hàng, bỏ thông tin lần bán này.",{nut:"Nhận lại"})){khoForm();return;}const z={...q,tt:"con"};delete z.bn;await khoLuu(z);toast("Máy đã về kho");khoUi.loc="con";return ve();}
      if(d.v==="bh"){khoUi.sua=null;return khoBh(q);}
      if(d.v==="web")return khoLenWeb(q);
    }catch(er){toast(er.message,1);b.disabled=false;}};}
const khoLuhn=s=>{let t=0;for(let i=0;i<15;i++){let d=+s[14-i];if(i%2){d*=2;if(d>9)d-=9;}t+=d;}return t%10===0;};
async function khoThemLk(p){const v=await mmSheet("Thêm linh kiện",`<p class="note" style="margin:0">${esc(khoTen(p))}. Tiền linh kiện cộng vào vốn của máy.</p><label><span>Món</span><input data-k="t" list="khoLkL" placeholder="Ví dụ Pin" autocomplete="off"></label><datalist id="khoLkL">${KHO_LK.map(x=>`<option value="${x}">`).join("")}</datalist><label><span>Giá</span><input data-k="p" data-tien placeholder="Ví dụ 350k" autocomplete="off"></label>`,"Thêm");
  if(!v)return;const g=khoP(v.p);if(!v.t.trim()||!(g>=0))return toast("Ghi tên món và giá, ví dụ 350k",1);
  try{await khoLuu({...p,lk:[...(p.lk||[]),{t:v.t.trim(),p:g,ng:hnay()}]});toast("Đã cộng "+khoT(g)+" vào vốn");khoVe();}catch(er){toast(er.message,1);}}
async function khoBan(p){const w=khoWeb(p),tren=w&&!w.ban,coBh=duoc("bh"),g=tren?w.giu||{}:{},von=khoVon(p);
  const v=await mmSheet("Bán máy này",`<p class="note" style="margin:0">${esc(khoTen(p))}${von!=null&&!khoUi.an?" · vốn "+khoT(von):""}</p>
   <div class="mm-2"><label><span>Giá bán thật</span><input data-k="p" data-tien value="${esc(vndO(p.gb))}" placeholder="Ví dụ 9tr9" autocomplete="off"></label><label><span>Ngày bán</span><input data-k="ngay" type="date" value="${hnay()}"></label></div>
   <div class="mm-2"><label><span>Số điện thoại khách</span><input data-k="sdt" inputmode="tel" value="${esc(g.sdt||"")}" placeholder="Không bắt buộc" autocomplete="off"></label><label><span>Tên khách</span><input data-k="ten" value="${esc(g.ten||"")}" placeholder="Không bắt buộc" autocomplete="off"></label></div>
   <label><span>Khách còn nợ</span><input data-k="no" data-tien placeholder="Trả đủ thì để trống" autocomplete="off"></label><label><span>Ghi chú</span><input data-k="ghi" placeholder="Ví dụ tặng ốp" autocomplete="off"></label>
   ${tren?`<button type="button" class="mm-bat" data-bat="web" aria-pressed="true"><i></i>Gỡ máy này khỏi web, chuyển sang Đã bán</button>`:""}${coBh?`<button type="button" class="mm-bat" data-bat="bh" aria-pressed="true"><i></i>Làm phiếu bảo hành luôn</button>`:""}`,"Xác nhận đã bán");
  if(!v)return;const gia=khoP(v.p),no=khoP(v.no)??0;if(!(gia>0)||Number.isNaN(no))return toast("Số tiền chưa đúng, ví dụ 9tr9",1);
  let q;try{q=await khoLuu({...p,tt:"ban",bn:{p:gia,ngay:v.ngay||hnay(),ten:v.ten.trim(),sdt:soK(v.sdt),ghi:v.ghi.trim(),no}});}catch(er){return toast(er.message,1);}
  if(v.web){const bn={p:gia,ngay:q.bn.ngay,ts:Date.now(),sdt:q.bn.sdt,ten:q.bn.ten,imei:q.im,ghi:q.bn.ghi},cu=MM.may;if(g.coc)bn.coc=g.coc;
    MM.may=MM.may.map(x=>{if(x.id!==w.id)return x;const y={...x,ban:true,an:false,bn};delete y.giu;return y;});
    try{await mmLuu("đã bán "+w.n);}catch(er){MM.may=cu;khoUi.loc="ban";khoVe();return toast("Đã ghi bán trong kho, nhưng chưa gỡ được khỏi web: "+er.message,1);}}
  const loi=khoLoi(q);if(v.bh)return khoBh(q);khoUi.loc="ban";khoVe();toast("Đã bán "+khoTen(q)+(loi!=null&&!khoUi.an?(loi<0?", lỗ ":", lời ")+khoT(Math.abs(loi)):""));}
const khoBh=p=>mmBh({n:p.n,t:p.t,mau:p.mau,l:p.l==="cu"?"cu":"99",im:p.im,tt:p.l==="moi"?{bh:"12 tháng"}:{}},{...p.bn,imei:p.im});
function khoLenWeb(p){const w=khoWeb(p);khoUi.sua=null;ui.sec="mua";ui.mt="may";
  if(w&&!w.ban){ui.mmF=w.id;ui.mmN=null;}
  else{ui.mmF="moi";ui.mmN={l:p.l==="cu"||p.l==="xac"?"cu":"99",b:p.b,n:p.n,t:p.t,mau:p.mau,ma:p.ma,a:p.a,im:p.im,anh:[],ptxt:vndO(p.gb),tay:!mmMods(p.b).some(x=>x.n===p.n),tt:{pin:p.pin,ngoai:"Đẹp như mới 99%",pk:"Máy + cáp sạc",bh:"1 tháng",ghi:""}};toast("Chọn ảnh cho khách xem rồi bấm Đăng lên web");}
  render();}

/* ---------- Excel, Google Sheet ---------- */
function khoWb(X){const L=khoUi.ds.filter(p=>!p.xoa),D=v=>v==null?"":v*1000,N=s=>bhNgDep(s||""),lk=p=>(p.lk||[]).map(x=>x.t+(x.p?" "+khoT(x.p):"")).join(", "),wb=X.utils.book_new();
  const them=(ten,dau,dong,tien,rong)=>{const ws=X.utils.aoa_to_sheet([dau,...dong]);ws["!cols"]=rong.map(w=>({wch:w}));
    for(let r=1;r<=dong.length;r++)for(let c=0;c<dau.length;c++){const o=ws[X.utils.encode_cell({r,c})];if(o)o.z=tien.includes(c)?"#,##0":o.t==="s"?"@":o.z;}
    if(dong.length)ws["!autofilter"]={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:dong.length,c:dau.length-1}})};X.utils.book_append_sheet(wb,ws,ten);};
  const con=L.filter(p=>p.tt!=="ban"),ban=L.filter(p=>p.tt==="ban").sort((a,b)=>(b.bn.ngay||"").localeCompare(a.bn.ngay||""));
  them("Tồn kho",["IMEI","Tên máy","Dung lượng","Màu","Pin %","Giá nhập","Linh kiện","Tiền linh kiện","Vốn","Giá định bán","Lời dự kiến","Trạng thái","Ngày nhập","Tồn (ngày)","Mua của ai","SĐT người bán","SN","Ngoại hình","Ghi chú"],
    con.map(p=>[p.im,p.n,p.t,p.mau,p.pin,D(p.gn),lk(p),D(khoLk(p)),D(khoVon(p)),D(p.gb),D(khoLoi(p)),p.tt==="sua"?"Đang sửa":"Còn hàng",N(p.ngn),khoNgay(p)??"",p.nguon,p.nsdt,p.sn,p.ngoai,p.ghi]),[5,7,8,9,10],[18,22,11,14,7,13,30,13,13,13,13,11,12,10,18,14,15,20,30]);
  them("Đã bán",["Ngày bán","IMEI","Tên máy","Dung lượng","Màu","Giá bán","Giá nhập","Linh kiện","Tiền linh kiện","Vốn","Lời","Khách còn nợ","Tên khách","SĐT khách","Ngày nhập","Mua của ai","Ghi chú"],
    ban.map(p=>[N(p.bn.ngay),p.im,p.n,p.t,p.mau,D(p.bn.p),D(p.gn),lk(p),D(khoLk(p)),D(khoVon(p)),D(khoLoi(p)),D(p.bn.no),p.bn.ten,p.bn.sdt,N(p.ngn),p.nguon,[p.bn.ghi,p.ghi].filter(Boolean).join(" · ")]),[5,6,8,9,10,11],[12,18,22,11,14,13,13,30,13,13,13,13,18,14,12,18,30]);
  const th=[...new Set(ban.map(p=>p.bn.ngay.slice(0,7)))].sort().reverse();
  them("Theo tháng",["Tháng","Số máy bán","Doanh thu","Lời","Máy thiếu giá nhập (chưa tính lời)"],th.map(x=>{const t=khoTinhThang(x);return [x.slice(5)+"/"+x.slice(0,4),t.n,D(t.thu),D(t.loi),t.thieu];}),[2,3],[10,12,15,15,34]);
  return wb;}
const khoBan0=()=>khoUi.ds.reduce((a,p)=>Math.max(a,p.ts||0),0);
let khoHen=0,khoDangGg=false;
/* có thay đổi thì vài giây sau tự ghi sang Sheet; đóng trang trước đó thì lần mở kho sau ghi bù */
function khoGgHen(){const g=khoUi.gg;clearTimeout(khoHen);if(!g||!g.noi||g.tat||khoBan0()<=g.ts)return;khoHen=setTimeout(()=>khoGgGhi().catch(()=>{}),4000);}
async function khoGgGhi(tay){if(khoDangGg)return;khoDangGg=true;const ts=khoBan0();
  try{const X=await napXlsx(),j=await api({act:"kho-gg",ts,b64:X.write(khoWb(X),{type:"base64",bookType:"xlsx"})});khoUi.gg=j.gg;if(tay)toast("Đã ghi sang Google Sheet");}
  catch(e){khoUi.gg.err=e.message;if(tay)throw e;}finally{khoDangGg=false;khoVeGg();}
  if(khoBan0()>ts)khoGgHen();}
function khoVeGg(){const el=$("#khoGg"),g=khoUi.gg;if(!el||!g)return;
  el.innerHTML=`<div class="kinh kho-gg"><b>Google Sheet</b>${THU?`<p>Bản xem thử không nối Google. Trên trang thật, kho tự ghi sang một Google Sheet riêng của anh, chỉ để xem.</p>`
   :!g.noi?`<p>Nối Google một lần, từ đó mỗi lần lưu máy là Sheet tự cập nhật. Sheet chỉ để xem, sửa trên Sheet không đổi kho. Dùng chung quyền Google với mục Sao lưu Drive (Bước 2).</p><button class="btn sm" data-gg="noi">Nối Google</button>`
   :`<p>${g.tat?"Đang tắt tự ghi.":g.err?`<span class="lo">Lần ghi gần nhất lỗi: ${esc(g.err)}</span>`:g.luc?"Cập nhật lúc "+esc(slGio(g.luc))+". Sheet chỉ để xem, web sẽ ghi đè nếu anh sửa trong đó.":"Đã nối Google, Sheet sẽ được tạo ngay khi có máy trong kho."}</p>
    <div class="btns">${g.fid?`<a class="btn sm" href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(g.fid)}" target="_blank" rel="noopener">Mở Sheet</a>`:""}<button class="btn sec sm" data-gg="ghi">Ghi ngay</button><button class="btn sec sm" data-gg="${g.tat?"bat":"tat"}">${g.tat?"Bật tự ghi":"Tắt tự ghi"}</button></div>`}</div>`;}
