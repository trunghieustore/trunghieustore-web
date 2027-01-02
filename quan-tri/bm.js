/* 31/12/2026: mục Bảo mật (Thêm > Bảo mật, chỉ chủ tiệm): đăng nhập 2 bước, đổi mật khẩu, đăng xuất mọi máy khác, các lần đăng nhập gần đây */
/* hỏi mật khẩu đang dùng (và mã 2 bước nếu cần) trong khung kính, trả {cu,ma} hoặc null */
function bmHoi(tieu,canMa){return new Promise(ok=>{const m=document.createElement("div");m.className="hoi-nen";
  m.innerHTML=`<form class="hoi mk-f" role="dialog" aria-modal="true"><p>${esc(tieu)}</p><input type="text" name="username" value="chu-tiem" autocomplete="username" hidden><input class="hoi-o" id="bm0" type="password" placeholder="Mật khẩu đang dùng" autocomplete="current-password">${canMa?`<input class="hoi-o" id="bm1" inputmode="numeric" autocomplete="one-time-code" placeholder="Mã 6 số"><button type="button" class="ma-du" data-madu="bm1">Gõ mã dự phòng (có chữ)</button>`:""}<small class="mk-l" id="bml"></small><div class="hoi-nut"><button type="button" class="btn sec" data-k="0">Thôi</button><button type="submit" class="btn">Tiếp</button></div></form>`;
  const xong=v=>{m.remove();ok(v);};
  m.onclick=e=>{if(e.target===m||e.target.closest('[data-k="0"]'))xong(null);};
  m.querySelector("form").onsubmit=e=>{e.preventDefault();const cu=m.querySelector("#bm0").value,ma=canMa?m.querySelector("#bm1").value.trim():"";
    if(!cu)return m.querySelector("#bml").textContent="Gõ mật khẩu đang dùng";if(canMa&&!ma)return m.querySelector("#bml").textContent="Gõ mã 6 số trong ứng dụng";xong({cu,ma});};
  document.body.append(m);m.querySelector("#bm0").focus();});}
const bmGio=t=>new Date(t).toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"});
async function secBm(){$("#sub").innerHTML="";const w=$("#main");w.onclick=null;
  w.innerHTML=`<div class="pg"><p class="note">Đang tải…</p></div>`;
  let B;try{B=await api({act:"bm-xem"});}catch(e){w.innerHTML=`<div class="pg"><p class="note">${esc(e.message)}</p></div>`;return;}
  const ls=B.ls||[];
  w.innerHTML=`<div class="pg bm" style="max-width:640px;margin:0 auto">
  <div class="box"><h3>Đăng nhập 2 bước <small>${B.t2?"đang bật":"chưa bật"}</small></h3>
   ${B.t2?`<p class="note" style="margin:0 0 10px">Vào trang quản trị cần mật khẩu và mã 6 số trên điện thoại của anh. Còn ${B.du} mã dự phòng.</p><div class="btns"><button class="btn sec sm" id="bmTat">Tắt đăng nhập 2 bước</button></div>`
   :`<p class="note" style="margin:0 0 10px">Bật lên thì ai biết mật khẩu cũng không vào được, vì còn cần mã 6 số đổi mỗi 30 giây trên điện thoại của anh. Nhân viên vẫn đăng nhập như cũ.</p><div class="btns"><button class="btn sm" id="bmBat">Bật đăng nhập 2 bước</button></div>`}
   <div id="bmT2"></div></div>
  <div class="box" id="baoO"></div>
  <div class="box"><h3>Mật khẩu</h3><p class="note" style="margin:0 0 10px">Đổi xong, các máy khác kể cả máy nhân viên phải đăng nhập lại.</p><div class="btns"><button class="btn sec sm" id="bmMk">Đổi mật khẩu</button></div></div>
  <div class="box"><h3>Máy đang đăng nhập</h3><p class="note" style="margin:0 0 10px">Lỡ đăng nhập trên máy lạ hoặc mất điện thoại thì bấm nút này. Máy anh đang cầm vẫn vào được.</p><div class="btns"><button class="btn sec sm" id="bmDx">Đăng xuất mọi máy khác</button></div></div>
  <div class="box"><h3>Lần đăng nhập gần đây <small>${B.sai?`${B.sai} lần sai trong 24 giờ`:"không có lần sai trong 24 giờ"}</small></h3>
   <div class="bm-ls">${ls.length?ls.map(x=>`<div class="bm-d"><span class="dot ${x.ok?"xanh":"do"}"></span><span><b>${esc(x.ai)}</b> · ${esc(x.ly)}<small>${bmGio(x.ts)}${x.may?" · "+esc(x.may):""}${x.noi?" · "+esc(x.noi):""}</small></span></div>`).join(""):`<p class="mu">Chưa có lần nào được ghi.</p>`}</div></div></div>`;
  baoO($("#baoO"));$("#bmMk").onclick=doiMk;
  $("#bmDx").onclick=async()=>{if(!(await hoi("Đăng xuất mọi máy khác, kể cả máy nhân viên?",{nut:"Đăng xuất"})))return;try{await api({act:"dx-het"});toast("Đã đăng xuất mọi máy khác.");}catch(e){toast(e.message,1);}};
  if($("#bmTat"))$("#bmTat").onclick=async()=>{const r=await bmHoi("Tắt đăng nhập 2 bước",1);if(!r)return;try{await api({act:"t2-tat",cu:r.cu,ma:r.ma});toast("Đã tắt đăng nhập 2 bước.");secBm();}catch(e){toast(e.message,1);}};
  if($("#bmBat"))$("#bmBat").onclick=async()=>{const r=await bmHoi("Bật đăng nhập 2 bước",0);if(!r)return;let j;try{j=await api({act:"t2-tao",cu:r.cu});}catch(e){return toast(e.message,1);}
    const k=j.s.replace(/(.{4})/g,"$1 ").trim(),h=$("#bmT2");
    h.innerHTML=`<div class="bm-b"><p><b>Bước 1.</b> Bấm nút dưới để thêm vào ứng dụng Mật khẩu của iPhone (hoặc Google Authenticator).</p><a class="btn sm" href="${esc(j.uri)}">Thêm vào ứng dụng xác thực</a>
     <p style="margin-top:10px">Nút không mở được thì trong ứng dụng chọn Nhập khoá thiết lập, dán khoá này:</p><div class="bm-k"><code>${esc(k)}</code><button class="btn sec sm" id="bmChep">Chép</button></div>
     <p style="margin-top:10px"><b>Bước 2.</b> Gõ mã 6 số đang hiện trong ứng dụng.</p><input class="hoi-o" id="bmMa" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Mã 6 số"><div class="btns"><button class="btn sm" id="bmXn">Bật</button></div></div>`;
    $("#bmChep").onclick=async()=>{try{await navigator.clipboard.writeText(j.s);toast("Đã chép khoá");}catch(e){toast("Chưa chép được, anh giữ tay để chép",1);}};
    $("#bmXn").onclick=async()=>{const ma=$("#bmMa").value.trim();if(!/^\d{6}$/.test(ma))return toast("Gõ đủ 6 số",1);
      try{const x=await api({act:"t2-bat",ma});
        h.innerHTML=`<div class="bm-b"><p><b>Đã bật.</b> Đây là 8 mã dự phòng, mỗi mã dùng được một lần thay cho mã 6 số khi mất điện thoại. Chụp màn hình hoặc ghi ra giấy, cất kỹ. Mã chỉ hiện lần này.</p><div class="bm-du">${x.du.map(c=>`<code>${esc(c)}</code>`).join("")}</div><div class="btns"><button class="btn sm" id="bmXong">Đã cất mã</button></div></div>`;
        $("#bmXong").onclick=()=>secBm();}catch(e){toast(e.message,1);}};
    h.scrollIntoView({block:"nearest"});};}
