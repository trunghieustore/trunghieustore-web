/* 28/12 Sao lưu Drive: mỗi đêm web tự gói phiếu và ảnh bảo hành, khoá bằng mật mã sao lưu của chủ tiệm, ghi đè một tệp trên Google Drive.
   Mật mã chỉ dùng trong trình duyệt này: trình duyệt tạo cặp khoá, khoá riêng được khoá bằng mật mã rồi gửi lên cùng khoá công khai.
   Máy chủ chỉ khoá được tệp, không mở được. Mở tệp (khôi phục) cần đúng mật mã. */
const slU8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const slB=u=>{let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
async function slAesTuMk(pw,salt,it){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:it},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
async function slDatMk(pw){const kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey"]);
  const p8=new Uint8Array(await crypto.subtle.exportKey("pkcs8",kp.privateKey)),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=310000;
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await slAesTuMk(pw,salt,it),p8));
  const j=await crypto.subtle.exportKey("jwk",kp.publicKey);
  return {pub:{kty:j.kty,crv:j.crv,x:j.x,y:j.y},khoa:{it,salt:slB(salt),iv:slB(iv),ct:slB(ct)}};}
async function slMoTep(buf,pw){const u=new Uint8Array(buf);if(new TextDecoder().decode(u.subarray(0,5))!=="THSL1")throw new Error("Đây không phải tệp sao lưu của web");
  const n=new DataView(u.buffer,u.byteOffset).getUint32(5),vo=JSON.parse(new TextDecoder().decode(u.subarray(9,9+n))),ct=u.subarray(9+n);
  let p8;try{const k=vo.khoa;p8=await crypto.subtle.decrypt({name:"AES-GCM",iv:slU8(k.iv)},await slAesTuMk(pw,slU8(k.salt),k.it),slU8(k.ct));}catch(e){throw new Error("Sai mật mã sao lưu");}
  const pr=await crypto.subtle.importKey("pkcs8",p8,{name:"ECDH",namedCurve:"P-256"},false,["deriveKey"]);
  const ep=await crypto.subtle.importKey("jwk",vo.epub,{name:"ECDH",namedCurve:"P-256"},false,[]);
  const ak=await crypto.subtle.deriveKey({name:"ECDH",public:ep},pr,{name:"AES-GCM",length:256},false,["decrypt"]);
  const pl=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:slU8(vo.iv)},ak,ct));
  const dl=new DataView(pl.buffer).getUint32(0),dau=JSON.parse(new TextDecoder().decode(pl.subarray(4,4+dl)));
  let o=4+dl;const anh=dau.anh.map(a=>{const d=pl.subarray(o,o+a.n);o+=a.n;return Object.assign({},a,{d});});
  return {tao:dau.tao,phieu:dau.phieu,anh,kho:dau.kho||[]};}
const slGio=t=>new Date(t).toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit",year:"numeric"});
async function secSl(){$("#sub").innerHTML="";const w=$("#main");w.onclick=w.onchange=w.oninput=null;
  let tb="";if(location.hash.startsWith("#sl=")){const m=decodeURIComponent(location.hash.slice(4));history.replaceState(null,"",location.pathname);tb=m==="ok"?"Đã nối Google Drive. Bấm Sao lưu ngay để thử.":m;}
  w.innerHTML=`<div class="pg"><p class="note">Đang tải…</p></div>`;
  let S;try{S=(await api({act:"sl-xem"})).sl;}catch(e){w.innerHTML=`<div class="pg"><p class="note">${esc(e.message)}</p></div>`;return;}
  const kq=S.kq;
  w.innerHTML=`<div class="pg sl" style="max-width:640px;margin:0 auto">
  <p class="note" style="margin:0 0 12px">Mỗi đêm sau 2 giờ sáng, web tự gói toàn bộ phiếu và ảnh bảo hành (cả ảnh đã xoá), cùng số liệu kho máy (chưa gồm ảnh máy), khoá bằng mật mã sao lưu của anh, rồi ghi đè lên một tệp trong Google Drive của anh. Người khác lấy được tệp cũng không mở được.</p>
  ${tb?`<div class="thu" style="margin-bottom:10px">${esc(tb)}</div>`:""}
  ${S.mat?`<div class="thu" style="margin-bottom:10px;background:#ffeaea;border-color:#f3b9b9;color:var(--rdn)"><b>Sao lưu đã dừng từ ${slGio(S.mat)}:</b> Google không cho ghi Drive nữa (quyền hết hạn hoặc đã bị thu hồi). Làm lại Bước 2 bên dưới để nối Google Drive lại.</div>`:""}
  <div class="card" style="padding:12px;display:grid;gap:6px;margin-bottom:12px">
   <div>Mật mã sao lưu: <b style="color:${S.mk?"var(--gr)":"var(--vg)"}">${S.mk?"Đã đặt":"Chưa đặt"}</b></div>
   <div>Google Drive: <b style="color:${S.gg?"var(--gr)":"var(--vg)"}">${S.gg?"Đã nối":"Chưa nối"}</b></div>
   <div>Lần sao lưu gần nhất: ${kq?(kq.ok?`<b style="color:var(--gr)">${slGio(kq.ts)}</b>, ${kq.so_phieu} phiếu, ${kq.so_anh} ảnh, ${kq.kb>1024?(kq.kb/1024).toFixed(1)+" MB":kq.kb+" KB"}`:`<b style="color:var(--rd)">Lỗi lúc ${slGio(kq.ts)}</b>: ${esc(kq.err)}`):"chưa có"}</div>
   ${S.mk&&S.gg?`<div class="btns" style="margin-top:4px"><button class="btn sm" id="slChay">Sao lưu ngay</button></div>`:""}
  </div>
  <h3 style="margin:14px 0 6px">Bước 1. Mật mã sao lưu${S.mk?" (đặt lại)":""}</h3>
  <p class="note" style="margin:0 0 8px">Anh tự đặt và ghi nhớ, nên khác mật khẩu vào trang quản trị. Mất mật mã này thì không ai mở được tệp sao lưu, web cũng không lấy lại được.${S.mk?" Đặt lại thì tệp trên Drive dùng mật mã mới từ lần sao lưu sau.":""}</p>
  <div style="display:grid;gap:8px;margin-bottom:6px"><input id="slMk1" type="password" autocomplete="new-password" placeholder="Mật mã sao lưu (ít nhất 8 ký tự)" class="slo"><input id="slMk2" type="password" autocomplete="new-password" placeholder="Nhập lại mật mã" class="slo"></div>
  <div class="btns"><button class="btn ${S.mk?"sec ":""}sm" id="slDat">${S.mk?"Đặt mật mã mới":"Đặt mật mã"}</button></div>
  <h3 style="margin:18px 0 6px">Bước 2. Nối Google Drive${S.gg?" (đã nối)":""}</h3>
  ${S.gg?`<p class="note" style="margin:0 0 8px">Web chỉ ghi được tệp do chính nó tạo, không đọc được các tệp khác trong Drive của anh.</p><div class="btns"><button class="btn sec sm" id="slTat">Ngắt Google Drive</button></div>`:`
  <p class="note" style="margin:0 0 6px">Làm một lần trên máy tính hoặc điện thoại, đăng nhập đúng tài khoản Google muốn lưu:</p>
  <ol class="note" style="margin:0 0 8px;padding-left:20px;line-height:1.6">
   <li>Vào console.cloud.google.com, tạo dự án mới tên Trung Hieu Store.</li>
   <li>Tìm "Google Drive API" và bấm Bật (Enable).</li>
   <li>Vào Google Auth Platform: chọn loại External, điền tên app và email của anh. Ở mục Audience bấm Publish app, để quyền không hết hạn sau 7 ngày.</li>
   <li>Vào Clients, bấm Create client, chọn Web application. Ở Authorized redirect URIs thêm đúng dòng: <code>https://apple49.id.vn/api/sl-gg</code></li>
   <li>Chép Client ID và Client secret dán vào 2 ô dưới, bấm Nối Google Drive, chọn tài khoản và bấm Cho phép. Nếu Google báo app chưa xác minh, bấm Nâng cao rồi Đi tới app, vì đây là app của chính anh.</li>
  </ol>
  <div style="display:grid;gap:8px;margin-bottom:6px"><input id="slGid" type="text" autocomplete="off" autocapitalize="none" placeholder="Client ID (…apps.googleusercontent.com)" class="slo"><input id="slGsec" type="password" autocomplete="off" placeholder="Client secret" class="slo"></div>
  <div class="btns"><button class="btn sm" id="slNoi">Nối Google Drive</button></div>`}
  <h3 style="margin:18px 0 6px">Khôi phục từ tệp sao lưu</h3>
  <p class="note" style="margin:0 0 8px">Tải tệp ${"TrungHieuStore-sao-luu-bao-hanh.thsl"} từ Drive về máy, chọn tệp, nhập mật mã sao lưu. Web chỉ thêm lại phiếu và ảnh đang thiếu, không ghi đè phiếu đang có.</p>
  <div style="display:grid;gap:8px;margin-bottom:6px"><input id="slTep" type="file" class="slo"><input id="slMk3" type="password" autocomplete="off" placeholder="Mật mã sao lưu" class="slo"></div>
  <div class="btns"><button class="btn sec sm" id="slMo">Mở tệp</button></div><div id="slKq" class="note" style="margin-top:8px"></div>
  </div><style>.sl .slo{width:100%;background:rgba(255,255,255,.65);border:1px solid rgba(20,55,38,.1);border-radius:14px;padding:11px 12px;font-size:16px;color:var(--tx);outline:none;box-sizing:border-box}.sl code{word-break:break-all}</style>`;
  const bam=(id,fn)=>{const b=$("#"+id);if(b)b.onclick=async()=>{b.disabled=true;try{await fn(b);}catch(e){toast(e.message,1);}b.disabled=false;};};
  bam("slDat",async()=>{const a=$("#slMk1").value,c=$("#slMk2").value;if(a.length<8)throw new Error("Mật mã cần ít nhất 8 ký tự");if(a!==c)throw new Error("Hai lần nhập chưa giống nhau");
    if(S.mk&&!await hoi("Đặt mật mã mới? Từ lần sao lưu sau, tệp trên Drive mở bằng mật mã mới."))return;
    await api(Object.assign({act:"sl-dat"},await slDatMk(a)));toast("Đã đặt mật mã sao lưu. Anh nhớ ghi lại ở chỗ an toàn.");secSl();});
  bam("slNoi",async()=>{const j=await api({act:"sl-gg",gid:$("#slGid").value,gsec:$("#slGsec").value});location.href=j.url;});
  bam("slTat",async()=>{if(!await hoi("Ngắt Google Drive? Web sẽ ngừng sao lưu mỗi đêm."))return;await api({act:"sl-tat"});toast("Đã ngắt Google Drive.");secSl();});
  bam("slChay",async b=>{b.textContent="Đang sao lưu…";const j=await api({act:"sl-chay"});toast(j.kq.ok?"Đã sao lưu lên Drive.":"Chưa sao lưu được: "+j.kq.err,!j.kq.ok);secSl();});
  bam("slMo",async b=>{const f=$("#slTep").files[0],pw=$("#slMk3").value,o=$("#slKq");if(!f)throw new Error("Chọn tệp sao lưu trước");if(!pw)throw new Error("Nhập mật mã sao lưu");
    b.textContent="Đang mở…";const d=await slMoTep(await f.arrayBuffer(),pw);b.textContent="Mở tệp";
    o.innerHTML=`Tệp sao lưu lúc <b>${slGio(d.tao)}</b>: ${d.phieu.length} phiếu, ${d.anh.length} ảnh${d.kho.length?`, ${d.kho.length} máy trong kho`:""}. <button class="btn sm" id="slKhoi" style="margin-left:6px">Khôi phục phần đang thiếu</button>`;
    bam("slKhoi",async k=>{if(!await hoi(`Thêm lại phiếu và ảnh đang thiếu từ tệp ${slGio(d.tao)}?`))return;let np=0,na=0,nk=0;
      for(let i=0;i<d.phieu.length;i+=200){k.textContent=`Phiếu ${i}/${d.phieu.length}…`;np+=(await api({act:"sl-khoi-phieu",ds:d.phieu.slice(i,i+200)})).them;}
      for(let i=0;i<d.anh.length;i++){k.textContent=`Ảnh ${i+1}/${d.anh.length}…`;const a=d.anh[i];na+=(await api({act:"sl-khoi-anh",a:{k:a.k,bh:a.bh,mime:a.mime,ts:a.ts,xoa:a.xoa,ai_xoa:a.ai_xoa},b64:slB(a.d)})).them;}
      for(let i=0;i<d.kho.length;i+=200){k.textContent=`Kho máy ${i}/${d.kho.length}…`;nk+=(await api({act:"sl-khoi-kho",ds:d.kho.slice(i,i+200)})).them;}
      k.remove();o.insertAdjacentHTML("beforeend",`<div style="margin-top:6px;color:var(--gr)">Đã thêm lại ${np} phiếu, ${na} ảnh${nk?` và ${nk} máy trong kho`:""}.</div>`);toast("Khôi phục xong.");});});}
