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
.kho-quet button{border:0;border-radius:16px;padding:12px 10px;font-weight:800;font-size:16px;-webkit-tap-highlight-color:transparent}
.kho-quet .q{background:linear-gradient(180deg,#f97316,#c2410c);color:#fff;box-shadow:0 8px 18px -10px rgba(17,24,39,.8)}.kho-quet .q svg,.kho-quet .q .svi{stroke:#fff}
.kho-quet .t{background:var(--c2);border:1px solid var(--line);color:var(--tx);font-size:15px}.kho-quet button:disabled{opacity:.6}
.kho-tt{display:block;font-size:13px;color:var(--mu);line-height:1.45;margin:0 2px 10px}.kho-tt.ok{color:var(--grn)}.kho-tt.loi{color:var(--rdn)}
.kho .nha-so{margin-bottom:10px}.kho .nha-so b{font-size:25px}.kho .nha-so span{white-space:normal}
.kho-bd{padding:12px;margin-bottom:12px}.kho-bd .tt{display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:14px}.kho-bd .tt small{color:var(--mu)}
.kho-ds2.kho-v>button.d{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) 12px}.kho-ds2 .d span small,.kho-ds2 .d b small{display:block;font-weight:500;font-size:12.5px}.kho-ds2 .d span small{color:var(--mu)}.kho-ds2 .d span{text-align:left;color:var(--tx)}.kho-ct>summary small{color:var(--mu);font-weight:600}
.kho-hero{padding:16px 14px 14px;margin-bottom:12px;text-align:center}.kho-hero>small{display:block;color:var(--mu);font-size:13.5px}.kho-hero>b{display:block;font-size:36px;line-height:1.15;margin:2px 0 4px;font-variant-numeric:tabular-nums;letter-spacing:-.5px}
.kho-hero .ss{font-size:13px;color:var(--mu);margin-bottom:12px}.kho-chip{display:inline-block;padding:3px 9px;border-radius:999px;font-weight:700;font-size:12.5px;margin-right:4px}.kho-chip.up{background:rgba(15,157,99,.12);color:var(--grn)}.kho-chip.dn{background:rgba(217,45,58,.1);color:var(--rdn)}
.kho-hero .ba{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding-top:12px;border-top:1px solid rgba(17,24,39,.08)}.kho-hero .ba small{display:block;font-size:12px;color:var(--mu)}.kho-hero .ba b{display:block;font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kho-hero p{margin:10px 0 0;font-size:12.5px;color:var(--mu);line-height:1.45}
.kho-cot{display:flex;align-items:stretch;gap:2px;height:140px;margin:10px 0 2px}.kho-cot button{flex:1 1 0;min-width:0;border:0;background:none;padding:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;-webkit-tap-highlight-color:transparent}
.kho-cot .st{display:flex;flex-direction:column-reverse;height:calc(var(--h) * (100% - 16px));min-height:0;border-radius:5px 5px 2px 2px;overflow:hidden;background:rgba(17,24,39,.07);transform-origin:50% 100%;animation:khoMoc .55s cubic-bezier(.2,.8,.2,1) both}.kho-cot .st i{display:block;flex-basis:0;min-height:0}
.kho-cot em{display:block;height:16px;line-height:16px;font-style:normal;font-size:10.5px;color:var(--mu);text-align:center;white-space:nowrap;overflow:visible}.kho-cot.co-chon button:not(.chon) .st{opacity:.4;transition:opacity .25s}.kho-cot button.chon em{color:var(--ort);font-weight:700}
@keyframes khoMoc{from{transform:scaleY(0)}to{transform:scaleY(1)}}@media(prefers-reduced-motion:reduce){.kho-cot .st{animation:none}}
.kho-cg2{justify-content:center;margin-top:6px}.kho-th2 i{flex-basis:0}
.kho-mgr{display:grid;grid-template-columns:10px minmax(0,1fr) auto 12px;gap:10px;align-items:center;width:100%;padding:11px 0;border:0;border-bottom:1px solid rgba(17,24,39,.08);background:none;color:var(--tx);text-align:left;font-size:15px;font-weight:600;-webkit-tap-highlight-color:transparent}.kho-mgr:last-child{border-bottom:0}
.kho-mgr>i{width:10px;height:10px;border-radius:4px}.kho-mgr small{display:block;font-weight:500;font-size:12.5px;color:var(--mu)}.kho-mgr b{font-size:16px;font-variant-numeric:tabular-nums}.kho-mgr em{font-style:normal;color:var(--mu)}
.mls .svi{width:16px;height:16px;margin:0}.mls{display:flex;flex-direction:column;gap:0;margin:4px 0 2px}.mls-d{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;padding:10px 0;border:0;border-bottom:1px solid rgba(17,24,39,.08);background:none;color:var(--tx);text-align:left;font:inherit;-webkit-tap-highlight-color:transparent}.mls-d:last-child{border-bottom:0}.mls-d>i{font-style:normal;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:14px;background:rgba(125,138,165,.14)}.mls-d span{min-width:0}.mls-d b{display:block;font-size:14.5px;font-weight:700;overflow-wrap:anywhere}.mls-d small{display:block;color:var(--mu);font-size:12.5px;overflow-wrap:anywhere}.mls-d em{font-style:normal;font-weight:700;font-size:14px;text-align:right}.mls-d em small{font-weight:600}.mls-ban>i{background:rgba(15,157,99,.16)}.mls-nhap>i{background:rgba(92,196,151,.14)}.mls-sua>i,.mls-bh>i{background:rgba(245,154,35,.18)}.mls-tra>i{background:rgba(220,60,60,.13)}.mm-f .mls-d em{background:none;padding:0;font-size:14px;border-radius:0;color:var(--tx);border:0;box-shadow:none}.mm-sh:has(.mls) .mm-luu .sec{display:none}.mm-sh:has(.mls) .mm-luu{grid-template-columns:1fr}.mm-sh:has(.mls) .mm-luu .btn{flex:1;width:100%}
.kho-gg2{display:flex;justify-content:center;margin:0 0 12px}.kho-gg2 a,.kho-gg2 button{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(15,157,99,.3);background:rgba(255,255,255,.6);color:#c2410c;font-weight:700;font-size:14px;border-radius:999px;padding:9px 16px;text-decoration:none;-webkit-tap-highlight-color:transparent}
.kho-tt:empty{display:none}.kho-ban{border:1px solid rgba(17,24,39,.4);background:#f3f4f6;color:#c2410c;font-weight:800;border-radius:999px;padding:10px 14px;font-size:14px;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.7);-webkit-tap-highlight-color:transparent}
.kho-h .kho-gl{font-weight:500;font-size:14.5px;color:#3d4047}.kho-h .kho-gl .kho-gn{display:inline;font-size:16px;color:#17181b}.kho-gl .thieu{color:var(--orn)}.kho-kh2{margin:-2px 0 10px;justify-content:center}.kho-phu{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}.kho-phu button{border:0;background:none;color:var(--orn);font-weight:700;font-size:15px;padding:8px 0}.kho-phu b{font-size:15px}.kho-duoi{display:flex;justify-content:center;gap:18px;margin:14px 0 4px}.kho-duoi button{border:0;background:none;color:var(--mu);font-size:13.5px;font-weight:600;padding:6px 2px;text-decoration:underline;text-underline-offset:3px}
.kho-tom{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:11px 8px;margin-bottom:10px;text-align:center}.kho-tom small{display:block;font-size:12px;color:var(--mu)}.kho-tom b{display:block;font-size:15.5px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kho>.kho-tom div:nth-child(1) b{color:#2563eb}.kho>.kho-tom div:nth-child(2) b{color:#ea580c}.kho>.kho-tom div:nth-child(3) b{color:#15803d}
.kho-xoa{color:var(--rdn)!important;border-color:rgba(217,45,58,.3)!important;padding:11px!important}.kho-mg{margin-bottom:10px}.kho-mg button{font-size:12.5px;padding:10px 1px}
.kho-mang{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;margin:0 -12px 10px;padding:0 12px}.kho-mang::-webkit-scrollbar{display:none}.kho-mang button{flex:1 0 auto;border:1px solid var(--line);background:var(--c2);color:var(--tx);border-radius:999px;padding:12px 6px;font-weight:600;font-size:13.5px}.kho-mang button[aria-pressed=true]{background:#f3f4f6;border-color:#e5e7eb;color:#c2410c;font-weight:700}
.kho-tron{display:grid;grid-template-columns:136px minmax(0,1fr);gap:14px;align-items:center}.kho-tron .vg{position:relative}.kho-tron svg{display:block;width:100%}.kho-tron .vg>div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;line-height:1.2}.kho-tron .vg small{font-size:12.5px;color:var(--mu)}.kho-tron .vg b{font-size:15.5px;letter-spacing:-.2px}
.kho-bg tr.cham{cursor:pointer}.kho-bg tr.cham td:first-child{font-weight:600}.kho-bg tr[data-ngay] td:first-child::after{content:"›";display:inline-block;margin-left:6px;color:var(--ort)}.kho-bg tr.mo td:first-child::after{transform:rotate(90deg)}.kho-bg tr.mo td{background:rgba(17,24,39,.1)}.kho-bg tr.ct>td{padding:0 0 6px!important;text-align:left}.kho-bg .ct .kho-v{margin:0;padding:0 4px 0 10px}
@media(max-width:350px){.kho-tron{grid-template-columns:112px minmax(0,1fr);gap:10px}.kho-bg{font-size:13px}}
.kho-tron .cg>div{display:grid;grid-template-columns:11px minmax(0,1fr) auto;column-gap:8px;align-items:center;padding:6px 0;font-size:14px}.kho-tron .cg i{width:11px;height:11px;border-radius:4px}.kho-tron .cg em{grid-column:3;font-style:normal;font-size:12.5px;color:var(--mu);text-align:right}
.kho-tim{width:100%;background:var(--c2);border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--tx);font-size:16px;outline:none;margin-bottom:8px}.kho-tim:focus{border-color:var(--or)}
.kho-the{cursor:pointer}.kho-the .so{font-variant-numeric:tabular-nums}
.kho-the .mm-dau{align-items:flex-start}.kho-tien{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
.kho-tien div{background:var(--c2);border:1px solid var(--line);border-radius:12px;padding:7px 9px;min-width:0}.kho-tien small{display:block;font-size:12px;color:var(--mu)}.kho-tien b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kho .lai{color:var(--grn)}.kho .lo{color:var(--rdn)}.kho .thieu{color:var(--orn)}
.kho-bao{margin-top:9px;padding:9px 11px;border-radius:12px;background:rgba(17,24,39,.08);border:1px solid rgba(17,24,39,.22);font-size:13.5px;line-height:1.45}
.kho-bao .lk{border:0;background:none;color:var(--ort);font-weight:700;padding:0;font-size:13.5px}
.kho-o{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px;margin-bottom:11px}.kho-o h3{margin:0 0 11px;font-size:15.5px}
.kho-tinh{position:sticky;top:0;z-index:4;background:rgba(255,255,255,.95);border:1px solid var(--line);border-radius:18px;padding:11px 13px;margin-bottom:11px;box-shadow:0 12px 24px -18px rgba(25,70,48,.4)}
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
.mm-loc.nam{grid-template-columns:repeat(var(--n),1fr)}.mm-loc.nam::before{width:calc((100% - 8px)/var(--n))}
.kho-h{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:11px;align-items:center;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:16px;margin-bottom:7px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.kho-h img,.kho-h .ph{width:46px;height:54px;object-fit:contain;border-radius:9px}.kho-h b{display:block;font-size:15.5px;line-height:1.3;overflow-wrap:anywhere}.kho-h small{display:block;color:var(--mu);font-size:13px;line-height:1.45}
.kho-h .g{text-align:right}.kho-h .g b{white-space:nowrap}.kho-h .g small{font-weight:600}.kho-h .g small.lai{color:var(--grn)}.kho-h .g small.lo{color:var(--rdn)}
.kho-h .gg{border:1px solid rgba(17,24,39,.4);background:rgba(17,24,39,.1);color:var(--ort);font-weight:700;border-radius:999px;padding:9px 12px;font-size:13px}
.kho-h .mm-tag{margin:3px 4px 0 0;display:inline-block}.kho-h+.kho-bao{margin:-2px 0 9px}
.kho-v{padding:2px 14px;margin-bottom:11px}.kho-v>button.d,.kho-v>a.d{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr) 12px;gap:10px;width:100%;padding:12px 0;border:0;border-bottom:1px solid rgba(17,24,39,.1);background:none;color:var(--tx);font-size:15px;text-align:left;align-items:center;text-decoration:none}.kho-v>:last-child{border-bottom:0!important}
.kho-v .d span{color:var(--mu);font-size:14px}.kho-v .d b{font-weight:600;text-align:right;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;white-space:pre-wrap}.kho-v .d em{font-style:normal;color:var(--mu)}
.kho-dau2{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:center;margin:4px 0 12px}.kho-dau2 img,.kho-dau2 .ph{width:64px;height:76px;object-fit:contain}.kho-dau2 h2{font-size:20px;line-height:1.25}.kho-dau2 small{color:var(--mu);font-size:13.5px;line-height:1.45;display:block;margin-top:3px}
.kho details.kho-ct{margin-bottom:11px}.kho-ct>summary{list-style:none;cursor:pointer;background:var(--c2);border:1px solid var(--line);border-radius:14px;padding:13px;font-weight:700;font-size:15px;display:flex;justify-content:space-between;margin-bottom:11px}.kho-ct>summary::-webkit-details-marker{display:none}.kho-ct>summary::after{content:"＋";color:var(--ort)}.kho-ct[open]>summary::after{content:"−"}
.kho-ky{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;text-align:center;margin:10px 0}.kho-ky button{height:44px;border-radius:14px;border:1px solid var(--line);background:var(--c2);font-size:20px;color:var(--tx)}.kho-ky button:disabled{opacity:.35}.kho-ky b{font-size:17px}.kho-ky small{display:block;color:var(--mu);font-size:13px}
.kho-bg th,.kho-bg td{border-left:0!important;border-right:0!important;background:none}.kho-bg{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.kho-bg th{font-size:12.5px;color:var(--mu);font-weight:600;text-align:right;padding:8px 3px}.kho-bg td{text-align:right;padding:10px 3px;border-top:1px solid rgba(17,24,39,.1);white-space:nowrap}.kho-bg th:first-child,.kho-bg td:first-child{text-align:left}.kho-bg tr[data-den]{cursor:pointer}.kho-bg tr[data-den] td:first-child{color:var(--ort);font-weight:700}.kho-bg .tg td{font-weight:800}.kho-bg .kg td{color:var(--mu)}
.kho-can{margin:0 0 10px;padding:10px 12px}.kho-can>b{display:block;font-size:13.5px;margin-bottom:2px}.kho-can>div{display:flex;align-items:center;gap:10px}.kho-can>div>span{flex:1;min-width:0}.kho-can .lk{padding:7px 4px 7px 12px}
.kho-doi{display:flex;gap:4px;background:var(--c2);border:1px solid var(--line);border-radius:999px;padding:3px;width:100%}.kho-doi button{flex:1;border:0;background:none;color:var(--mu);border-radius:999px;padding:8px 6px;font-size:13.5px;font-weight:600}.kho-doi button[aria-pressed=true]{background:rgba(17,24,39,.22);color:#c2410c;font-weight:700}
.kho-v .d2{display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid rgba(17,24,39,.1);font-size:14px}.kho-v .d2 span{color:var(--mu)}.kho-v .d2 b{font-weight:600;text-align:right}.kho-v .d2 i{font-style:normal}
.kho input.quet{border-color:var(--gr)!important;box-shadow:0 0 0 2px #3ecf8e33}
</style>`;
const KHO_LOAI=[["99","Máy 99%"],["cu","Thanh lý"],["moi","Máy mới"],["xac","Xác máy"]];
const KHO_LK=["Pin","Màn hình","Ép kính","Kính lưng","Vỏ","Camera","Face ID","Chân sạc","Loa","Công thợ","Phí ship"];
const khoUi={loc:"con",ct:false,vao:"con",q:"",ds:null,gg:null,sua:null,xem:0,tab:"may",ky:"thang",moc:"",cho:[],web:false,hien:60,an:localStorage.getItem("khoAn")==="1",mg:localStorage.getItem("khoMg2")??"",kt:localStorage.getItem("khoKt")==="lk"?"lk":"may",lk:[]};
const khoLk=p=>(p.lk||[]).reduce((s,x)=>s+(+x.p||0),0);
const khoVon=p=>p.gn==null?null:p.gn+khoLk(p);
const khoLoi=p=>{if(p.tt==="tk"||p.tt==="ra")return null;const v=khoVon(p),b=p.tt==="ban"?p.bn?.p:p.gb;return v==null||!(b>0)?null:b-v;};
const khoT=v=>v==null?"–":(v<0?"−":"")+(v===0?"0đ":fmt(Math.abs(v)).replace(/\d$/,"$&đ"));
const khoDau=v=>v==null?"–":(v>0?"+":"")+khoT(v);
const khoMau=v=>v==null?"":v<0?"lo":"lai";
const khoNgay=p=>p.ngn?Math.max(0,Math.round((Date.parse(hnay())-Date.parse(p.ngn))/864e5)):null;
const khoSrc=k=>"/api/gia?kha="+encodeURIComponent(k)+tmQs();
const khoWebAnh=p=>{const w=khoWeb(p);return (w?.anh||[]).filter(Boolean);};
const khoTh=p=>{const wa=khoWebAnh(p)[0];if(wa)return "/"+wa;const a=(p.anh||[]).find(x=>x.l==="may");if(a)return khoSrc(a.k);const o=p.n&&mmMods(p.b).find(x=>x.n===p.n),c=p.ma||o?.mau?.[0]?.[0];return o?.a&&c?mmLung(o.a,c):(p.anh||[])[0]?khoSrc(p.anh[0].k):"";};
const khoWeb=p=>MM?MM.may.find(u=>(p.mm&&u.id===p.mm||p.im&&u.im===p.im)&&(!u.ban||p.tt!=="ban")):null;
/* mọi lần bán của một máy: các lần khách đã trả lại (ls) và lần đang bán */
const khoLanBan=p=>[...(p.ls||[]),...(p.tt==="ban"&&p.bn?[p.bn]:[])];
const khoGopT=b=>(b?.gop||[]).reduce((s,x)=>s+x.p,0);
const khoHopTen=(may,n)=>{const c=x=>String(x||"").toLowerCase().replace(/\s+/g," ").trim(),a=c(may),b=c(n);return !!b&&a.startsWith(b)&&!/^(\w|\+| ?(pro|max|plus|mini|air|ultra|fe|edge|lite|prime|\+))/.test(a.slice(b.length));};
const khoImR=r=>(String(r.imei||"").replace(/\s/g,"").match(/\d{15}/)||[""])[0];
/* phiếu này là của máy này: cùng IMEI hoặc SN; một bên thiếu IMEI thì so tên máy, ngày bán, số điện thoại */
const khoCung=(r,p)=>{const i=khoImR(r);if(p.im&&String(r.imei||"").replace(/\s/g,"").includes(p.im)||p.sn&&r.sn===p.sn)return true;
  return r.loai==="ban"&&!(i&&p.im)&&khoMgBh(r)==="may"&&khoLanBan(p).some(b=>b.ngay===r.ngay&&khoHopTen(r.may,p.n)&&(!b.sdt||!r.sdt||b.sdt===r.sdt));};
const khoTen=p=>[p.n||"Máy chưa ghi tên",p.t].filter(Boolean).join(" ");
const khoCon=()=>khoUi.ds.filter(p=>!p.xoa&&p.tt!=="ban"&&p.tt!=="ra");   // tt "ra" = máy xác đã rã ra linh kiện
/* máy nhân viên đăng ký bán (anh Hiếu 2/1/2027): không tính vào tồn kho, không nhắc giá nhập. Chủ tiệm ghi giá nhập thì thành hàng của tiệm */
const khoNv=p=>p.gn==null&&p.mm&&Object.hasOwn(khoUi.nv||{},p.mm)?khoUi.nv[p.mm]:"";
/* 2/1/2027 anh Hiếu: nhắc máy nằm lâu, cả máy trong kho lẫn máy đang đăng web (máy web tự vào kho với ngày đăng). Máy nhân viên đăng bán không tính */
const khoLau=()=>khoHang().filter(p=>khoNgay(p)>LK_DONG);
const khoLauChu=()=>{const L=khoLau(),v=L.reduce((s,p)=>s+(khoVon(p)||0),0),w=L.filter(p=>{const u=khoWeb(p);return u&&!u.ban&&!u.an;}).length;return L.length?{n:L.length,h:`<span><b>${L.length} máy nằm quá ${LK_DONG} ngày</b><small>${[v&&`vốn kẹt <span class="tien">${khoT(v)}</span>`,w?w+" máy trên web":"chưa đăng web"].filter(Boolean).join(", ")}</small></span>`}:null;};
const KHO_DH='<i><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></i>';
const khoHang=()=>khoCon().filter(p=>p.tt!=="tk"&&!khoNv(p));   // máy để bán; tt "tk" = chỉ ghi để thống kê, không tính vào tồn, lời
const khoCuon=()=>{const m=$("#main");if(m)m.scrollTop=0;document.body.classList.remove("gon");};
/* ô tiền: trống = null, gõ sai = NaN */
const khoP=v=>{const s=String(v??"").trim();if(!s)return null;const r=parse(s);return r==null||r<0?NaN:r;};
function khoThay(p){const i=khoUi.ds.findIndex(x=>x.id===p.id);if(i<0)khoUi.ds.unshift(p);else khoUi.ds[i]=p;return p;}
/* phiếu bảo hành của đúng máy này (theo IMEI, không có thì theo sê-ri) */
const khoBhDs=p=>(khoUi.bh||[]).filter(r=>khoCung(r,p));
async function khoNap(){const j=await api({act:"kho-ds"});khoUi.ds=j.ds;khoUi.bh=j.bh||[];khoUi.tc=j.tc||[];khoUi.lk=j.lk||[];khoUi.no=j.no||[];khoUi.dc=j.dc||{};khoUi.cd=j.cd||[];khoUi.nv=j.nv||{};lkXc=null;khoUi.gg=j.gg;try{ttKho();}catch(e){}
  const w=j.web||{};if(w.an)setTimeout(()=>toast(w.an+" tin đang ẩn trên web đã chuyển sang Đã bán, giá bán lấy theo giá web. Sửa lại ở Đã bán nếu bán giá khác."),7000);if(w.tk){const g=w.tk;setTimeout(()=>toast([g.may?g.may+" máy thống kê đã về Còn hàng":"",g.lk?g.lk+" món linh kiện đã sang Linh kiện":"",g.trung?g.trung+" dòng trùng IMEI đã chuyển vào Đã xoá":""].filter(Boolean).join(". ")),w.moi||w.ban?3500:400);}if(w.moi||w.ban){const k=w.moi?j.ds.filter(p=>!p.xoa&&p.tt==="con"&&p.mm&&p.gn==null).length:0;setTimeout(()=>toast([w.moi?`Đã đưa ${w.moi} máy đăng web vào kho`+(k?`, ${k} máy chưa ghi giá nhập`:""):"",w.ban?`${w.ban} máy đã bán trên web được chuyển sang Đã bán`:""].filter(Boolean).join(". ")),400);}}
async function khoLuu(p,cu){try{return khoThay((await api({act:"kho-luu",p,cu})).p);}
  catch(e){if(e.trung&&await khoHoiCu(e.trung))e.message="Đã mở máy cũ, sửa ở đây";throw e;}}
/* máy trùng: hỏi một câu rồi mở thẳng máy cũ để sửa */
async function khoHoiCu(id){let c=khoUi.ds?.find(x=>x.id===id);if(!c){khoUi.ds=null;try{await khoNap();}catch(e){}c=khoUi.ds?.find(x=>x.id===id);}if(!c)return false;
  if(!await hoi(`Máy này đang có trong kho rồi: ${khoTen(c)}${c.ngn?", nhập ngày "+bhNgDep(c.ngn):""}. Mở máy cũ để sửa?`,{nut:"Mở máy cũ",thoi:"Ở lại"}))return false;khoMoCu(c);return true;}
function khoMoCu(c){document.querySelector(".mm-sh")?.remove();ui.sec="kho";khoXemMo(c.id);const d=document.createElement("small");d.className="kho-tt loi";d.id="khoTrung";d.textContent="Máy này đã có trong kho"+(c.ngn?" từ ngày "+bhNgDep(c.ngn):"")+", không nhập thêm. Chạm dòng nào để sửa dòng đó.";$("#main").firstElementChild?.prepend(d);}
/* bán máy, sửa máy phải có IMEI hoặc SN (anh dặn 31/12) */
const coMa=(im,sn)=>/\d{15}/.test(String(im??"").replace(/[\s-]/g,""))||/^[A-Z0-9]{6,20}$/i.test(String(sn??"").trim());
const THIEU_MA="Bán máy, sửa máy phải có IMEI đủ 15 số hoặc số SN";
const maHaiO=(im,sn,bb=true)=>`<div class="mm-2"><label><span>IMEI (cần IMEI hoặc SN)</span><input data-k="imei"${bb?" data-bb":""} inputmode="numeric" value="${esc(im||"")}" placeholder="15 số, bấm *#06#" autocomplete="off"></label><label><span>Số SN</span><input data-k="sn" value="${esc(sn||"")}" placeholder="Nếu không có IMEI" autocapitalize="characters" autocomplete="off"></label></div>`;
const KHO_NGO="Ảnh hơi mờ, anh so lại từng số IMEI với máy giúp em.";
const khoTrungMay=(im,sn,id)=>khoCon().find(p=>p.id!==id&&(im&&p.im&&p.im===im||sn&&p.sn===sn));
async function khoLenAnh(p,x,l){const j=await api({act:"kho-anh",id:p.id,b64:x.b64,mime:x.mime,l});p.anh=j.anh;const d=khoUi.ds.find(z=>z.id===p.id);if(d)d.anh=j.anh;}

/* ---------- Trang chính ----------
   Hai mục riêng dùng chung dữ liệu: ui.sec "kho" (máy) và "dt" (doanh thu) */
async function secKho(){const sec=ui.sec;if((khoUi.tab==="dt")!==(sec==="dt")){khoUi.tab=sec==="dt"?"dt":"may";khoUi.xem=0;}if(!document.getElementById("khoCss"))document.head.insertAdjacentHTML("beforeend",KHO_CSS);
  if(!document.getElementById("mmCss"))document.head.insertAdjacentHTML("beforeend",MM_CSS);if(!document.getElementById("bhCss"))document.head.insertAdjacentHTML("beforeend",BH_CSS);if(!document.getElementById("lkCss"))document.head.insertAdjacentHTML("beforeend",LK_CSS);
  $("#sub").innerHTML="";const m=$("#main");m.onclick=m.onchange=m.oninput=null;
  m.innerHTML=`<div class="loading"><i></i>Đang mở ${sec==="dt"?"doanh thu":"kho"}…</div>`;
  try{await Promise.all([khoNap(),mmNap()]);try{const g=(await api({act:"mm-doc"})).mm||{};if(!ui.mmDoi)MM.may=Array.isArray(g.may)?g.may:[];}catch(e){}}catch(e){if(ui.sec===sec)m.innerHTML=`<div class="pg"><p class="note">${esc(e.message)}</p></div>`;return;}
  if(ui.sec!==sec)return;const mo=khoUi.moXem;khoUi.moXem=0;khoUi.sua&&sec==="kho"?khoForm():mo&&sec==="kho"?khoXemMo(mo):khoVe();khoSoNhap();}
/* ---------- Sổ tiền theo kỳ ----------
   Thu vào = giá bán thật của máy bán trong kỳ (gồm phần khách còn nợ) + tiền khách trả ở phiếu sửa + khoản thu khác.
   Bỏ ra = giá nhập máy nhập trong kỳ + linh kiện mua trong kỳ (cho máy trong kho và ở phiếu sửa) + khoản chi khác.
   Lời = lời của máy bán trong kỳ (trừ vốn của chính máy đó dù nhập từ kỳ trước) + lời sửa chữa + thu khác, trừ chi khác.
   Dòng sổ cũ (tc.k = "loi") chỉ có tiền lời: cộng vào Lời, không cộng vào Thu vào hay Bỏ ra.
   Máy "Chỉ thống kê" và máy đã xoá không tính. Phiếu bán của máy đã bán trong kho không tính lại. */
const khoCong=(ng,n)=>new Date(Date.parse(ng)+n*864e5).toISOString().slice(0,10);
const khoDM=ng=>+ng.slice(8)+"/"+(+ng.slice(5,7));
/* mảng: may = bán máy (kèm nhập máy, linh kiện lên máy trong kho), sua = sửa chữa, lk = bán linh kiện và phụ kiện, khac = thu chi chung; "" = cả tiệm */
const KHO_MG=[["","Cả tiệm"],["sua","Sửa chữa"],["may","Bán máy"],["lk","Linh kiện"],["khac","Khác"]];
const khoMgTc=x=>x.k==="chi"?"khac":{"Bán máy":"may","Sửa chữa":"sua","Sửa lẻ không phiếu":"sua","Bán linh kiện":"lk","Bán phụ kiện":"lk","Cọc khách bỏ":"may"}[x.t]||"khac";
const khoMgBh=r=>r.loai==="pk"?"lk":r.loai!=="ban"?"sua":/phụ kiện|cáp|sạc|tai nghe|ốp|cường lực/i.test(r.sua||"")&&!/máy/i.test(r.sua||"")?"lk":"may";
function khoTong(tu,den,{ds=khoUi.ds,bh=khoUi.bh||[],tc=khoUi.tc||[],mg=""}={}){const tr=ng=>!!ng&&ng>=tu&&ng<=den,S=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0),tat=ds.filter(p=>!p.xoa&&p.tt!=="tk"),L=mg&&mg!=="may"?[]:tat,B=L.filter(p=>p.tt==="ban"&&tr(p.bn?.ngay)),N=L.filter(p=>tr(p.ngn));
  const nhap=S(N,p=>p.gn),lkM=S(L,p=>S((p.lk||[]).filter(x=>tr(x.ng||p.ngn)),x=>x.p)),co=B.filter(p=>p.gn!=null);
  const F=bh.filter(r=>tr(r.ngay)&&(!mg||khoMgBh(r)===mg)&&!khoTrung(r,tat)),R=F.filter(r=>r.tien!=null),C=tc.filter(x=>tr(x.ngay)&&(!mg||khoMgTc(x)===mg)),U=C.filter(x=>x.k==="thu"),X=C.filter(x=>x.k==="chi"),O=C.filter(x=>x.k==="loi"),lO=S(O,x=>x.p);
  /* kho linh kiện: XB bán, XS dùng sửa (vốn trừ vào lời sửa, không tính tiền ra), LP nhập lô (tiền ra ở ngày nhập) */
  const XA=lkX().filter(z=>tr(z.y.ngay)),XB=!mg||mg==="lk"?XA.filter(z=>z.y.k==="ban"):[],XS=!mg||mg==="sua"?XA.filter(z=>z.y.k==="sua"):[],LP=!mg||mg==="lk"?(khoUi.lk||[]).filter(x=>x.ng!=="ra"&&x.tv!=null&&tr(x.ngay)):[];
  const tL=S(XB,z=>z.y.p),cL=S(XB,z=>z.v),cS=S(XS,z=>z.v),nhapLk=S(LP,x=>x.tv);
  /* H = lần bán đã bị trả lại (vẫn tính ở ngày bán), Q = lần khách trả máy (trừ ở ngày trả), G = tiền nợ khách góp */
  const LS=L.flatMap(p=>(p.ls||[]).map(h=>({p,h,v:h.v??p.gn??null}))),H=LS.filter(x=>tr(x.h.ngay)),Q=LS.filter(x=>tr(x.h.tra)),lui=x=>x.h.hoan+x.h.no;
  const BN=[...L.filter(p=>p.tt==="ban").map(p=>({p,b:p.bn})),...LS.map(x=>({p:x.p,b:x.h}))],G=BN.flatMap(({p,b})=>(b.gop||[]).filter(g=>tr(g.ngay)).map(g=>({p,g}))),chuaTra=BN.filter(x=>tr(x.b.ngay)).reduce((n,{b})=>n+(b.no||0)+khoGopT(b),0);
  const tB=S(B,p=>p.bn.p)+S(H,x=>x.h.p)-S(Q,lui),tS=S(R,r=>r.tien),tU=S(U,x=>x.p),lkS=S(R,r=>r.von)+S(U,x=>x.von),cdR=!mg||mg==="khac"?khoCd(tu,den):{v:0,L:[]},cd=cdR.v,khac=S(X,x=>x.p)+cd,lk=lkM+lkS+nhapLk,lB=S(B,khoLoi)+S(H,x=>x.v==null?0:x.h.p-x.v)-S(Q,x=>x.v==null?0:lui(x)-x.v),lS=tS-S(R,r=>r.von)-cS,lU=tU-S(U,x=>x.von);
  const nhom=a=>S(a,x=>x.v),chi=nhap+lk+khac,gop=S(G,x=>x.g.p),thu=tB+tS+tU+tL;
  /* nợ ghi ở bảng nợ (phiếu sửa, bán linh kiện, khoản khác): trừ khỏi tiền về ở ngày ghi nợ, cộng lại ở ngày trả */
  const NO=(khoUi.no||[]).filter(x=>!mg||(x.k==="bh"?"sua":x.k==="lk"?"lk":"khac")===mg);
  return {B,N,R,C,X,O,H,Q,G,lO,cd,cdL:cdR.L,n:B.length+H.length,nS:R.length,nQ:Q.length,co:B.length+R.length+C.length+H.length+Q.length+G.length+XB.length+XS.length+LP.length>0,XB,XS,LP,tL,lL:tL-cL,cS,nhapLk,lkM,lkS,tB,tS,tU,lB,lS,lU,thu,no:S(B,p=>p.bn.no),gop,loi:lB+lS+lU+lO+tL-cL-khac,
    /* tiền mặt thật trong kỳ: bán chịu chưa tính, khách góp ngày nào tính ngày đó; máy trả lại trừ số tiền đưa lại khách */
    mat:thu-chuaTra+gop+S(Q,x=>x.h.no)-chi-S(NO.filter(x=>tr(x.ngay)),x=>x.p)+S(NO.flatMap(x=>x.tra||[]).filter(t=>tr(t.ngay)),t=>t.p),noK:S(NO.filter(x=>tr(x.ngay)),x=>x.p),hoan:S(Q,x=>x.h.hoan),
    thieu:B.length-co.length+H.filter(x=>x.v==null).length,nN:N.length,nThieu:N.filter(p=>p.gn==null&&!khoNv(p)).length,chua:F.filter(r=>r.loai!=="ban"&&r.loai!=="pk"&&r.tien==null),chuaV:R.filter(r=>r.tien>0&&r.von==null&&!lkVBh(r)).length,
    nhap,lk,khac,chi,vMay:S(co,p=>p.gn)+nhom(H)-nhom(Q),vLk:S(co,khoLk)+lkS+cL+cS,ho:S(B.filter(p=>p.gn==null),p=>p.bn.p)+S(H.filter(x=>x.v==null),x=>x.h.p)-S(Q.filter(x=>x.v==null),lui)};}
/* phiếu "bán" của máy đã bán trong kho: tiền đã tính ở kho */
const khoTrung=(r,L)=>r.loai==="ban"&&L.some(p=>khoLanBan(p).length&&khoCung(r,p));
const khoThu=d=>["CN","T2","T3","T4","T5","T6","T7"][new Date(d).getUTCDay()];
/* một kỳ và các chặng nhỏ bên trong; moc = một ngày bất kỳ trong kỳ */
function khoKy(kieu,moc){const [y,mo]=moc.split("-").map(Number),dau=(a,b)=>new Date(Date.UTC(a,b,1)).toISOString().slice(0,10),nay=hnay();
  if(kieu==="tuan"){const tu=khoCong(moc,-((new Date(moc).getUTCDay()+6)%7)),den=khoCong(tu,6);
    return {tu,den,ten:tu<=nay&&nay<=den?"Tuần này":"Tuần "+khoDM(tu),phu:khoDM(tu)+" đến "+khoDM(den),con:[0,1,2,3,4,5,6].map(i=>{const d=khoCong(tu,i);return {ten:["T2","T3","T4","T5","T6","T7","CN"][i],dai:khoDM(d)+" "+khoThu(d),tu:d,den:d};})};}
  if(kieu==="nam"){return {tu:dau(y,0),den:khoCong(dau(y+1,0),-1),ten:"Năm "+y,phu:"",con:Array.from({length:12},(_,i)=>({ten:"T"+(i+1),dai:"Tháng "+(i+1),tu:dau(y,i),den:khoCong(dau(y,i+1),-1),vao:"thang"}))};}
  const tu=dau(y,mo-1),den=khoCong(dau(y,mo),-1),con=[];for(let a=1;a<=+den.slice(8);a++){const d=tu.slice(0,8)+String(a).padStart(2,"0");con.push({ten:""+a,dai:khoDM(d)+" "+khoThu(d),tu:d,den:d});}
  return {tu,den,ten:"Tháng "+mo+(y!==+nay.slice(0,4)?"/"+y:""),phu:tu.slice(0,7)===nay.slice(0,7)?"tháng này":"",con};}
const khoMatNut=()=>`<button class="kho-mat" id="khoMat" aria-pressed="${khoUi.an}">${khoUi.an?SV.mat+"Hiện":SV.an+"Che"}</button>`;
const khoMatBam=()=>{khoUi.an=!khoUi.an;localStorage.setItem("khoAn",khoUi.an?"1":"0");const m=$("#main"),y=m.scrollTop;khoUi.xem?khoXem():khoVe();m.scrollTop=y;};
function khoVe(){khoUi.xem=0;if(khoUi.tab==="dt")return khoDt();if(khoUi.lkXem)return khoLkXem();if(khoUi.kt==="lk")return khoVeLk();const m=$("#main");
  const con=khoHang(),coGia=con.filter(p=>p.gn!=null),von=coGia.reduce((s,p)=>s+khoVon(p),0),dk=con.filter(p=>khoLoi(p)!=null),dkL=dk.reduce((s,p)=>s+khoLoi(p),0);
  const no=khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&p.bn.no>0),tno=no.reduce((s,p)=>s+p.bn.no,0);
  const chua=MM.may.filter(u=>!u.ban&&!khoCon().some(p=>p.mm===u.id||p.im&&p.im===u.im));
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><div class="kho-dau"><h2>Kho</h2>${khoMatNut()}</div>${khoSw()}
  ${khoTom([["Đang có",con.length+" máy",""],["Vốn",khoT(von),"tien"],["Lời tháng này",(()=>{const n=hnay(),t=khoTong(n.slice(0,8)+"01",n,{mg:"may"});return t.co?khoDau(t.loi):"0đ";})(),"tien"]])}
  <div class="kho-quet"><button class="q" id="khoQ">${SV.cam}Chụp để nhập máy</button><button class="t" id="khoTay">＋ Nhập tay</button></div><input type="file" accept="image/*" multiple id="khoQF" hidden>
  <small class="kho-tt" id="khoTT"></small>${khoGgNut()}
  ${noTong()?`<div class="kho-bao" style="margin:0 0 10px">Khách, thợ còn nợ <b class="tien">${khoT(noTong())}</b> (${noDs().length} người). <button class="lk" data-tno2="1">Xem</button></div>`:""}
  ${(()=>{const x=khoLauChu();if(!x)khoUi.lau=false;return x?`<button type="button" class="kho-lau" data-lau="1" aria-pressed="${!!khoUi.lau}">${KHO_DH}${x.h}<em>${khoUi.lau?"Xem hết":"Xem"}</em></button>`:"";})()}
  ${khoHang().some(p=>p.gn==null)||khoUi.thieu?`<div class="bh-chip" style="justify-content:center;margin:0 0 10px"><button data-thieu="1" aria-pressed="${!!khoUi.thieu}">Chưa ghi giá nhập · ${khoUi.ds.filter(p=>!p.xoa&&p.tt!=="ra"&&p.gn==null&&(p.tt==="ban"||!khoNv(p))).length}${khoUi.thieu?" ✕":""}</button></div>`:""}
  ${chua.length?`<div class="kho-bao" style="margin:0 0 10px">${chua.length} máy đăng web chưa có trong kho. <button class="lk" data-web="1">${khoUi.web?"Thu gọn":"Nhập vào"}</button>${khoUi.web?`<div class="bh-chip">${chua.map(u=>`<button data-tw="${esc(u.id)}">＋ ${esc([u.n,u.t].filter(Boolean).join(" "))} · ${esc(fmt(u.p))}</button>`).join("")}</div>`:""}</div>`:""}
  <input class="kho-tim" id="khoTim" type="search" placeholder="Tìm tên máy, số cuối IMEI, tên khách" value="${esc(khoUi.q)}" autocomplete="off">
  <div id="khoDs"></div></div>`;
  khoTruot();khoVeDs();
  $("#khoTim").oninput=e=>{khoUi.q=e.target.value;khoUi.hien=60;khoVeDs();};
  $("#khoQF").onchange=e=>{const f=[...e.target.files].slice(0,6);e.target.value="";if(f.length)khoQuetMoi(f);};
  m.oninput=m.onchange=null;
  m.onclick=async e=>{const b=e.target.closest("button");
    if(!b){const c=e.target.closest(".kho-h");if(c&&khoUi.loc!=="xoa")khoXemMo(+c.dataset.id);return;}
    const d=b.dataset;
    if(b.id==="khoMat")return khoMatBam();
    if(d.kt)return khoKt(d.kt);
    if(b.id==="khoQ"){khoNapTruoc();return $("#khoQF").click();}
    if(b.id==="khoTay")return khoMoi({});
    if(d.l){khoUi.loc=d.l;khoUi.hien=60;return khoVeDs();}
    if(d.lau){khoUi.lau=!khoUi.lau;if(khoUi.lau){khoUi.loc="con";khoUi.thieu=false;khoUi.q="";}const y=m.scrollTop;khoVe();m.scrollTop=y;return;}
    if(d.thieu){khoUi.lau=false;khoUi.thieu=!khoUi.thieu;const y=m.scrollTop;khoVe();m.scrollTop=y;return;}
    if(d.ggk){if(!khoUi.gg.noi){ui.sec="sl";return render();}b.disabled=true;try{await khoGgGhi(true);khoVe();}catch(er){toast(er.message,1);b.disabled=false;}return;}
    if(d.web){khoUi.web=!khoUi.web;const y=m.scrollTop;khoVe();m.scrollTop=y;return;}
    if(d.them){khoUi.hien+=60;return khoVeDs();}
    if(d.tw){const u=MM.may.find(x=>x.id===d.tw);if(u)khoMoi({mm:u.id,l:u.l==="cu"?"cu":"99",b:u.b,n:u.n,t:u.t,mau:u.mau,a:u.a,ma:u.ma,pin:u.tt?.pin,ngoai:u.tt?.ngoai,im:u.im||"",sn:u.sn||"",gb:u.p,tt:"con"});return;}
    const p=khoUi.ds.find(x=>x.id===+(d.gia||d.ban||d.lay||d.chep));if(!p)return;
    if(d.gia)return khoSuaO(p,"gia");
    if(d.ban)return khoBan(p);
    b.disabled=true;
    try{
      if(d.lay){khoThay((await api({act:"kho-xoa",id:p.id,lai:1})).p);toast("Đã lấy lại máy");khoVe();}
      else if(d.chep){const u=khoWeb(p);await khoLuu({...p,tt:"ban",bn:{p:u.bn.p,ngay:u.bn.ngay||hnay(),ten:u.bn.ten||"",sdt:u.bn.sdt||"",ghi:u.bn.ghi||"",no:0}});toast("Đã ghi bán vào kho");khoVe();}
    }catch(er){toast(er.message,1);}b.disabled=false;};}
function khoVeDs(){const el=$("#khoDs");if(!el)return;if(!el._bo){el._bo=1;el.addEventListener("click",e=>{if(!e.target.closest("[data-botl]"))return;e.stopPropagation();khoUi.thieu=khoUi.lau=false;khoVeDs();},true);}
  const q=khoUi.q.trim(),so=q.replace(/[\s.]/g,"");
  const khop=p=>!q||(/^\d{3,}$/.test(so)&&[p.im,p.sn,p.bn?.sdt,p.nsdt].some(x=>String(x||"").includes(so)))||gKhop([p.n,p.t,p.mau,p.sn,p.nguon,p.bn?.ten,p.ghi].join(" "),q);
  /* 2/1/2027: Còn hàng chỉ đếm máy của tiệm (khớp ô Đang có và thẻ Máy); máy người khác đăng bán trên web, chưa có giá nhập, nằm ở dòng nhỏ cuối danh sách */
  const NVT=[...new Set(khoUi.ds.filter(p=>!p.xoa&&khoNv(p)).map(khoNv))].join(", ");
  const CO=khoUi.ds.filter(khop),TAT=[["con","Còn hàng",p=>!p.xoa&&(p.tt==="con"||p.tt==="sua"||p.tt==="tk")&&!khoNv(p)],["ban","Đã bán",p=>!p.xoa&&p.tt==="ban"],["ra","Đã rã",p=>!p.xoa&&p.tt==="ra"],["xoa","Đã xoá",p=>!!p.xoa],["nv",esc(NVT||"Người khác")+" đăng bán",p=>!p.xoa&&(p.tt==="con"||p.tt==="sua")&&!!khoNv(p)]];
  /* mua đi bán lại: chỉ hai thẻ Còn hàng, Đã bán. Máy đã rã, đã xoá nằm ở dòng nhỏ cuối danh sách, bấm vào mới xem */
  if(khoUi.loc==="sua"||khoUi.loc==="tk")khoUi.loc="con";const NH=TAT.slice(0,2),phu=khoUi.loc==="ra"||khoUi.loc==="xoa"||khoUi.loc==="nv",i=Math.max(0,NH.findIndex(x=>x[0]===khoUi.loc)),cur=TAT.find(x=>x[0]===khoUi.loc)||TAT[0];
  let L=CO.filter(cur[2]);const L0=L;if(khoUi.lau&&cur[0]==="con"){const S=new Set(khoLau().map(p=>p.id));L=L.filter(p=>S.has(p.id));}if(khoUi.thieu)L=L.filter(p=>p.gn==null&&(p.tt==="ban"||!khoNv(p)));
  /* 2/1/2027 anh Hiếu: "Trong kho thì còn, sao lại không thấy?": ghi đủ giá nhập rồi mà bộ lọc còn bật, ô bỏ lọc lại biến mất. Lọc hết máy thì tự bỏ lọc; đang lọc thì luôn có nút hiện tất cả */
  if(!L.length&&L0.length&&(khoUi.thieu||khoUi.lau)){khoUi.thieu=khoUi.lau=false;L=L0;}
  if(khoUi.loc==="ban")L.sort((a,b)=>(b.bn.ngay||"").localeCompare(a.bn.ngay||"")||b.id-a.id);
  /* 2/1/2027 anh Hiếu: "cái nào trước đi trước, cái nào sau đi sau, theo ngày", cùng ngày thì theo lúc nhập */
  if(khoUi.loc==="con")L.sort((a,b)=>(b.gn==null)-(a.gn==null)||(khoNgay(b)??0)-(khoNgay(a)??0)||a.id-b.id);
  const duoi=TAT.slice(2).map(([k,n,f])=>[k,n,khoUi.ds.filter(f).length]).filter(x=>x[2]);
  el.innerHTML=(phu?`<div class="kho-phu"><button data-l="con">‹ Còn hàng</button><b>${cur[1]} · ${L.length}</b></div>`:`<div class="mm-loc nam" id="khoLocSw" style="--n:2;--i:${khoUi.locI??i}">${NH.map(([k,n,f],j)=>`<button data-l="${k}" aria-pressed="${j===i}">${n}<small>${CO.filter(f).length}</small></button>`).join("")}</div>`)
  +(khoUi.thieu||khoUi.lau?`<div class="kho-duoi" style="margin:0 0 10px"><button type="button" data-botl="1">Đang lọc ${khoUi.thieu?"máy chưa ghi giá nhập":"máy nằm lâu"}, bấm để hiện tất cả</button></div>`:"")
  +(L.length?L.slice(0,khoUi.hien).map(khoThe).join("")+(L.length>khoUi.hien?`<button class="btn sec" data-them="1" style="width:100%">Xem thêm ${L.length-khoUi.hien} máy</button>`:""):`<p class="mm-rong">${q?"Không có máy nào khớp.":({con:"Chưa có máy nào. Bấm Chụp để nhập máy.",ban:"Chưa bán máy nào.",ra:"Chưa rã máy nào.",xoa:"Chưa xoá máy nào.",nv:"Không có máy nào."})[khoUi.loc]}</p>`)
  +(!phu&&duoi.length?`<div class="kho-duoi">${duoi.map(([k,n,c])=>`<button data-l="${k}">${n} (${c})</button>`).join("")}</div>`:"");
  const sw=$("#khoLocSw");if(sw&&khoUi.locI!==i)requestAnimationFrame(()=>requestAnimationFrame(()=>sw.style.setProperty("--i",i)));if(!phu)khoUi.locI=i;}
/* một dòng gọn: tên, tình trạng, giá và lời. Chi tiết xem ở trang máy */
function khoThe(p){const loi=khoLoi(p),von=khoVon(p),ng=khoNgay(p),ban=p.tt==="ban",tk=p.tt==="tk"||p.tt==="ra",w=khoWeb(p),wb=!ban&&w&&w.ban&&w.bn?.p>0,pb=!ban&&!tk&&!wb&&khoBhDs(p).find(r=>r.loai==="ban"&&!r.huy&&r.ngay&&(!p.ngn||r.ngay>=p.ngn));
  const kho=!ban&&!tk&&!p.xoa,tw=kho&&w&&!w.ban&&!w.an&&(w.p||p.gb)>0,phu=[{xac:"Xác",cu:"Thanh lý",moi:"Mới"}[p.l],p.tt==="sua"?"Đang sửa":"",p.mau,p.pin?"pin "+p.pin+"%":"",p.im?"…"+p.im.slice(-4):p.sn?"SN …"+p.sn.slice(-4):"",ban?"Bán "+khoDM(p.bn.ngay):p.tt==="ra"?"Đã rã "+(p.ra?khoDM(p.ra.ngay):""):tk?(p.ngn?khoDM(p.ngn):""):""].filter(Boolean).join(" · ");
  const gl=kho?`<small class="kho-gl">${khoNv(p)?`${esc(khoNv(p))} đăng bán, không tính tồn kho`:von==null?`<span class="thieu">chưa ghi giá nhập</span>`:`nhập <b class="tien kho-gn">${khoT(p.gn)}</b>${p.ngn?` ngày <b class="kho-gn">${bhNgDep(p.ngn)}</b>`:""}${von!==p.gn?` · vốn cả linh kiện <span class="tien">${khoT(von)}</span>`:""}`}${tw?` · giá web <span class="tien">${khoT(w.p||p.gb)}</span>`:""}</small>`:"";
  const tags=[!ban&&!tk&&!p.xoa&&ng!=null?khoNgChip(ng):"",!ban&&w&&!w.ban&&!w.an?`<span class="mm-tag gr">Trên web</span>`:"",ban&&p.bn.no>0?`<span class="mm-tag rd">Nợ <span class="tien">${khoT(p.bn.no)}</span></span>`:""].join("");
  const gia=p.xoa?`<button class="gg" data-lay="${p.id}">Lấy lại</button>`:kho?`<button class="kho-ban${tw?" web":""}" data-ban="${p.id}">Bán</button>`:p.gn==null?`<button class="gg" data-gia="${p.id}">${p.gn==null?"Ghi giá nhập":"Ghi giá bán"}</button>`:tk?`<b class="tien">${khoT(von)}</b>`:`<b class="tien">${khoT(ban?p.bn.p:p.gb)}</b><small class="tien ${khoMau(loi)}">${loi<0?"lỗ ":"lời "}${khoT(Math.abs(loi))}</small>`;
  return `<div class="kho-h" data-id="${p.id}">${mmImg(khoTh(p))}<div><b>${esc(khoTen(p))}</b>${phu?`<small>${esc(phu)}</small>`:""}${gl}${tags}</div><div class="g">${gia}</div></div>
   ${wb?`<div class="kho-bao">Mục Bán máy ghi máy này đã bán <span class="tien">${esc(fmt(w.bn.p))}đ</span>. <button class="lk" data-chep="${p.id}">Ghi bán vào kho</button></div>`:""}${pb?`<div class="kho-bao">Đã làm phiếu bảo hành bán máy này ngày ${esc(bhNgDep(pb.ngay))}. <button class="lk" data-ban="${p.id}">Ghi giá bán</button></div>`:""}`;}

/* ---------- Doanh thu ---------- */
/* hình tròn: phan = [[tên, số tiền, màu]], giữa vòng ghi chữ nhỏ và số; hien = vẫn ghi dòng 0đ ở chú thích */
const KHO_MAU=["#3b82f6","#f08c1a","#7c4dff","#c2410c","#d1d5db"];
function khoVong(ten,phu,phan,giua,so,dau){const S=a=>a.reduce((s,x)=>s+x,0),P=phan.filter(x=>x[1]>0),T=S(P.map(x=>x[1]));if(!T)return "";
  /* làm tròn sao cho cộng lại đúng 100% */
  const pt=P.map(x=>Math.floor(x[1]/T*100));P.map((x,i)=>[x[1]/T*100-pt[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,100-S(pt)).forEach(([,i])=>pt[i]++);
  const R=42,C=2*Math.PI*R,ho=P.length>1?2.2:0;let q=0;
  const v=P.map(([n,x,c])=>{const d=x/T*C,r=`<circle cx="60" cy="60" r="${R}" fill="none" stroke="${c}" stroke-width="19" stroke-dasharray="${Math.max(1,d-ho).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-q).toFixed(2)}"/>`;q+=d;return r;}).join("");
  return `<div class="kinh kho-bd"><div class="tt">${dau||`<b>${ten}</b>`}<small>${phu}</small></div><div class="kho-tron"><div class="vg"><svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-90 60 60)">${v}</g></svg><div><small>${giua}</small><b class="tien">${so}</b></div></div><div class="cg">${P.map(x=>{const i=P.indexOf(x);return `<div><i style="background:${x[2]}"></i><span>${esc(x[0])}</span><b class="tien">${khoT(x[1])}</b><em class="tien">${i<0?0:pt[i]}%</em></div>`;}).join("")}</div></div></div>`;}
/* gộp tên món trong một mảng cho hình tròn: sửa chữa theo loại việc, linh kiện theo loại món, bán máy theo tên máy */
const khoNhom=(mg,s)=>{s=String(s||"").split(" · ")[0].replace(/\(.*?\)/g,"").trim();
  if(mg==="sua")return [[/face/i,"Sửa Face ID"],[/pin/i,"Thay pin"],[/ép/i,"Ép kính"],[/màn/i,"Thay màn"],[/lưng/i,"Thay lưng"],[/main|nguồn|sóng/i,"Sửa main"],[/cam/i,"Thay camera"],[/sạc/i,"Thay chân sạc"]].find(x=>x[0].test(s))?.[1]||"Việc khác";
  if(mg==="lk")return (x=>x?x[0].toUpperCase()+x.slice(1).toLowerCase():"Khác")(s.split(/[\s,]+/)[0]);
  return s||"Khác";};
function khoTron(t,K,mg){const [a,b,c,d,e]=KHO_MAU,loi=t.loi-t.lO,lo=loi<0,ra=t.vMay+t.vLk+t.khac,ten=(KHO_MG.find(x=>x[0]===mg)||["",""])[1].toLowerCase();
  if(!t.co)return `<div class="kinh kho-bd"><div class="tt" style="margin:0"><b>${mg?"Mảng "+ten:"Cả tiệm"}</b><small>${K.ten} chưa có khoản nào</small></div></div>`;
  const M=new Map(),cong=(n,x)=>x&&M.set(n,(M.get(n)||0)+x);
  if(mg){for(const p of t.B)cong(khoNhom(mg,p.n),khoLoi(p));for(const x of t.H)if(x.v!=null)cong(khoNhom(mg,x.p.n),x.h.p-x.v);for(const x of t.Q)if(x.v!=null)cong(khoNhom(mg,x.p.n),x.v-x.h.hoan-x.h.no);for(const r of t.R)cong(khoNhom(mg,mg==="may"?r.may:r.sua),r.tien-(r.von||0)-lkVBh(r));for(const z of t.XB)cong(khoNhom("lk",z.it.t),z.y.p-z.v);for(const x of t.C)if(x.k!=="chi")cong(x.k==="loi"?(mg==="khac"?x.t:khoNhom(mg,x.ghi)):x.t,x.p-(x.von||0));}
  else for(const [k,n] of KHO_MG)if(k)cong(n,khoTong(K.tu,K.den,{mg:k}).loi+(k==="khac"?t.khac:0));
  const V=[...M].filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]),top=V.length>5?V.slice(0,4):V,con=V.slice(top.length).reduce((s,x)=>s+x[1],0),g=V.reduce((s,x)=>s+x[1],0);
  const co1=V.length>0,co2=t.thu>0,xem=co1&&(khoUi.vg!=="von"||!co2)?"dau":"von",t1={may:"Lời từ máy nào",sua:"Lời từ việc gì",lk:"Lời từ món gì",khac:"Khoản thu khác"}[mg]||"Lời từ mảng nào",t2=lo?"Tiền ra gồm":"Vốn và lời";
  const dau=co1&&co2?`<span class="kho-doi">${[["dau",t1],["von",t2]].map(([k,n])=>`<button type="button" data-vg="${k}" aria-pressed="${k===xem}">${n}</button>`).join("")}</span>`:"";
  return xem==="dau"?khoVong(t1,dau?"":K.ten,[...top.map(([n,x],i)=>[n,x,KHO_MAU[i]]),["Còn lại",con,e]],g===t.loi?"Lời":"Chưa trừ chi",khoT(g),dau)
   :co2?khoVong(t2,dau?"":K.ten,lo?[["Thu lại được",ra+loi,a],["Lỗ",-loi,"#d92d3a"]]:[["Vốn máy",t.vMay,a],["Linh kiện",t.vLk,b],["Chi khác, cố định",t.khac,c],["Lời",loi,d],["Chưa ghi giá nhập",t.ho,e]],lo?"Lỗ":"Lời",khoT(Math.abs(loi)),dau):"";}
/* một dòng phiếu sửa, một dòng thu chi: chạm vào là sửa */
const khoDongBh=r=>{const k=lkVBh(r),v=(r.von||0)+k,chua=r.von==null&&!k;return `<button type="button" class="d" data-bht="${r.id}"><span>${esc(r.may||"Máy chưa ghi tên")}<small>${esc([khoDM(r.ngay),r.sua].filter(Boolean).join(" · "))}</small></span><b class="${r.tien==null?"":"tien"}">${r.tien==null?"Ghi tiền":khoT(r.tien)}${r.tien==null?"":`<small class="${khoMau(r.tien-v)}">${chua&&r.tien?"chưa ghi linh kiện":r.tien-v<0?"lỗ "+khoT(v-r.tien):"lời "+khoT(r.tien-v)}</small>`}</b><em>›</em></button>`;};
const khoDongTc=x=>x.k==="loi"?`<button type="button" class="d" data-tc="${x.id}"><span>${esc(x.ghi||x.t)}<small>${esc(khoDM(x.ngay)+" · "+x.t)}</small></span><b class="tien lai">+${khoT(x.p)}</b><em>›</em></button>`:`<button type="button" class="d" data-tc="${x.id}"><span>${esc(x.t)}<small>${esc([khoDM(x.ngay),x.ghi].filter(Boolean).join(" · "))}</small></span><b class="tien ${x.k==="thu"?"lai":"lo"}">${x.k==="thu"?"+":"−"}${khoT(x.p)}</b><em>›</em></button>`;
/* mọi việc của một ngày, để hiện ngay dưới dòng ngày đó: máy bán, phiếu sửa, sổ cũ, thu chi, máy nhập, linh kiện cho máy */
function khoViecNgay(c){const x=(id,ten,phu,so,mau)=>`<button type="button" class="d ca" data-xem="${id}"><span class="ha">${mmImg(khoTh(khoUi.ds.find(p=>p.id===id)||{}))}</span><span>${esc(ten)}<small>${esc(phu)}</small></span><b class="tien">${so}${mau||""}</b><em>›</em></button>`;
  return c.B.map(p=>{const l=khoLoi(p);return x(p.id,khoTen(p),"Bán máy",khoT(p.bn.p),`<small class="${khoMau(l)}">${l==null?"chưa ghi giá nhập":l<0?"lỗ "+khoT(-l):"lời "+khoT(l)}</small>`);}).join("")
   +c.H.map(({p,h,v})=>x(p.id,khoTen(p),"Bán máy, khách trả lại "+khoDM(h.tra),khoT(h.p),v==null?"":`<small class="${khoMau(h.p-v)}">${h.p<v?"lỗ ":"lời "}${khoT(Math.abs(h.p-v))}</small>`)).join("")
   +c.Q.map(({p,h})=>x(p.id,khoTen(p),"Khách trả máy, đưa lại tiền","−"+khoT(h.hoan))).join("")
   +c.G.map(({p,g})=>x(p.id,khoTen(p),"Khách trả nợ","+"+khoT(g.p))).join("")
   +c.R.map(khoDongBh).join("")+c.C.map(khoDongTc).join("")
   +c.XB.map(z=>`<button type="button" class="d" data-lki="${z.it.id}"><span>${esc(z.it.t)}<small>Bán ${z.y.sl} cái${z.y.ghi?" · "+esc(z.y.ghi):""}</small></span><b class="tien">${khoT(z.y.p)}<small class="${khoMau(z.y.p-z.v)}">${z.y.p<z.v?"lỗ ":"lời "}${khoT(Math.abs(z.y.p-z.v))}</small></b><em>›</em></button>`).join("")
   +c.XS.filter(z=>!z.y.bh).map(z=>`<button type="button" class="d" data-lki="${z.it.id}"><span>${esc(z.it.t)}<small>Dùng sửa ${z.y.sl} cái</small></span><b class="tien">vốn ${khoT(z.v)}</b><em>›</em></button>`).join("")
   +c.LP.map(x=>`<button type="button" class="d" data-lki="${x.id}"><span>${esc(x.t)}<small>Nhập ${x.sl} cái${x.nguon?" · "+esc(x.nguon):""}</small></span><b class="tien">−${khoT(x.tv)}</b><em>›</em></button>`).join("")
   +c.N.map(p=>x(p.id,khoTen(p),"Nhập máy",p.gn==null?"chưa ghi giá":"−"+khoT(p.gn))).join("")
   +(khoUi.mg&&khoUi.mg!=="may"?[]:khoUi.ds).filter(p=>!p.xoa&&p.tt!=="tk").flatMap(p=>(p.lk||[]).filter(k=>(k.ng||p.ngn)===c.tu&&k.p>0).map(k=>x(p.id,k.t||"Linh kiện","Linh kiện cho "+khoTen(p),"−"+khoT(k.p)))).join("");}
const khoLoiTien=v=>v.some(Number.isNaN)&&(toast("Có ô tiền chưa đúng, ghi kiểu 350.000, 1.200.000",1),true);
async function khoTienBh(r){const v=await mmSheet("Tiền phiếu sửa",`<p class="note" style="margin:0">${esc([r.may,r.sua,r.ten].filter(Boolean).join(" · "))}</p><div class="mm-2"><label><span>Khách trả</span><input data-k="a" data-tien inputmode="numeric" value="${esc(bhTienChu(r.tien))}" placeholder="Ví dụ 350.000" autocomplete="off"></label><label><span>Linh kiện mua ngoài</span><input data-k="b" data-tien inputmode="numeric" value="${esc(bhTienChu(r.von))}" placeholder="Không có thì ghi 0" autocomplete="off"></label></div><label><span>Khách nợ lại (chưa chuyển)</span><input data-k="c" data-tien inputmode="numeric" value="${esc(vndO(noBh(r.id)?.p||0))}" placeholder="Trả đủ thì để trống" autocomplete="off"></label><input type="hidden" data-k="go" value=""><button type="button" class="btn sec sm" onclick="const h=this.closest('.mm-sh');h.querySelector('[data-k=go]').value='lk';h.querySelector('[data-ok]').click()">＋ Lấy linh kiện trong kho</button>${lkVBh(r)?`<p class="note" style="margin:0">Linh kiện lấy trong kho cho phiếu này: ${esc(khoT(lkVBh(r)))} (đã tính).</p>`:`<p class="note" style="margin:0">Linh kiện lấy trong kho thì vào Kho, Linh kiện, chọn món rồi bấm Dùng sửa. Đừng ghi lại ở đây kẻo trừ hai lần.</p>`}`,"Lưu");if(!v)return;
  const tien=khoP(v.a),von=khoP(v.b),no=khoP(v.c)||0;if(khoLoiTien([tien,von])||Number.isNaN(no))return;if(no>(tien||0))return toast("Tiền nợ lớn hơn tiền khách trả",1);
  try{const p=(await api({act:"kho-bh-tien",id:r.id,tien,von})).p;khoUi.bh=khoUi.bh.map(x=>x.id===p.id?p:x);await noGhi("bh",String(r.id),{p:no,ten:r.ten||"",sdt:r.sdt||"",ghi:"Sửa "+[r.may,r.sua].filter(Boolean).join(", ").slice(0,120),ngay:r.ngay});if(v.go==="lk")await lkChoBh(p);khoVeLai();toast("Đã lưu");}catch(e){toast(e.message,1);}}
const KHO_TC={thu:["Bán phụ kiện","Bán linh kiện","Sửa lẻ không phiếu","Cọc khách bỏ","Môi giới","Khác"],chi:["Mặt bằng","Điện, nước, mạng","Lương","Dụng cụ","Quảng cáo","Ăn uống, đi lại","Khác"],loi:["Bán máy","Bán linh kiện","Sửa chữa","Chạy cò","Khác"]};
async function khoTcMo(x){const thu=x.k==="thu",so=x.k==="loi",L=[...new Set([...KHO_TC[x.k],x.t])].filter(Boolean);
  const v=await mmSheet(so?"Sửa dòng sổ cũ":(x.id?"Sửa khoản ":"Thêm khoản ")+x.k,`<label><span>${so?"Việc":thu?"Thu tiền gì":"Chi vào việc gì"}</span><select data-k="t">${L.map(t=>`<option${t===x.t?" selected":""}>${esc(t)}</option>`).join("")}</select></label>
   <div class="mm-2"><label><span>${so?"Tiền lời":"Số tiền"}</span><input data-k="p" data-tien inputmode="numeric" value="${esc(vndO(x.p))}" placeholder="Ví dụ 350.000" autocomplete="off"></label>${thu?`<label><span>Tiền gốc</span><input data-k="von" data-tien inputmode="numeric" value="${esc(bhTienChu(x.von))}" placeholder="Không có thì trống" autocomplete="off"></label>`:`<label><span>Ngày</span><input data-k="ngay" type="date" value="${esc(x.ngay)}"></label>`}</div>
   ${thu?`<label><span>Ngày</span><input data-k="ngay" type="date" value="${esc(x.ngay)}"></label>`:""}<label><span>Ghi chú</span><input data-k="ghi" value="${esc(x.ghi||"")}" placeholder="Không bắt buộc" autocomplete="off"></label>
   ${thu||so?"":`<p class="note" style="margin:0">Tiền linh kiện ghi ở phiếu sửa hoặc ở từng máy, đừng ghi lại ở đây kẻo trừ hai lần.</p>`}
   ${x.id?`<input type="hidden" data-k="xoa" value=""><button type="button" class="btn sec sm kho-xoa" onclick="const h=this.closest('.mm-sh');h.querySelector('[data-k=xoa]').value='1';h.querySelector('[data-ok]').click()">Xoá dòng này</button>`:""}`,"Lưu");if(!v)return;
  if(v.xoa==="1"&&!await hoi(`Xoá dòng ${so?"lời":thu?"thu":"chi"} ${khoT(x.p)} ngày ${khoDM(x.ngay)} khỏi Doanh thu?`))return;
  try{if(v.xoa==="1"){await api({act:"kho-tc",id:x.id,xoa:1});khoUi.tc=khoUi.tc.filter(y=>y.id!==x.id);khoVeLai();return toast("Đã xoá");}
    const p=khoP(v.p),von=khoP(v.von);if(khoLoiTien([p,von]))return;
    const r=(await api({act:"kho-tc",id:x.id,k:x.k,t:v.t,p,von,ngay:v.ngay,ghi:v.ghi})).p;khoUi.tc=[r,...khoUi.tc.filter(y=>y.id!==r.id)];khoVeLai();toast("Đã lưu");}catch(e){toast(e.message,1);}}
/* ---------- Chi phí cố định (anh Hiếu 2/1/2027: "tiền mạng, tiền qc, tiền thuê, tiền ăn") ----------
   khoUi.cd = [{id,t,p (nghìn),chu:"thang"|"ngay",tu,den}]. Tính dần theo ngày tới hôm nay: khoản mỗi tháng chia đều cho số ngày của tháng đó.
   Cộng vào khac nên Lợi nhuận, Giá vốn chi phí và Tiền về tài khoản đều trừ. Khoản đã đặt ở đây thì không ghi lại ở Khoản chi */
const CD_GOI=["Tiền mạng","Quảng cáo","Tiền thuê","Tiền ăn","Điện, nước","Lương"];
const khoNgT=d=>new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),0)).getUTCDate();
function khoCd(tu,den){const nay=hnay(),L=[];let s=0;
  for(const x of khoUi.cd||[]){const a=x.tu>tu?x.tu:tu;let b=den>nay?nay:den;if(x.den&&x.den<b)b=x.den;if(a>b)continue;
    let v=0;for(let d=a;d<=b;){const cuoi=d.slice(0,8)+String(khoNgT(d)).padStart(2,"0"),e=cuoi<b?cuoi:b,n=Math.round((Date.parse(e)-Date.parse(d))/864e5)+1;v+=x.chu==="ngay"?x.p*n:x.p*n/khoNgT(d);d=khoCong(e,1);}
    v=Math.round(v);if(v>0){L.push({x,v});s+=v;}}
  return {v:s,L};}
const khoCdChu=x=>(x.chu==="ngay"?"Mỗi ngày ":"Mỗi tháng ")+khoT(x.p)+" · từ "+khoDM(x.tu)+(x.den?" đến "+khoDM(x.den):"");
function khoCdDs(K){const t=khoCd(K.tu,K.den),D=khoUi.cd||[],co=new Map(t.L.map(z=>[z.x.id,z.v]));
  let h=dbDau("Chi phí cố định "+K.ten.toLowerCase(),t.v?"−"+dbT(t.v):"0đ","Tính dần theo ngày, tới hôm nay, rồi trừ vào lợi nhuận. Khoản đã đặt ở đây thì đừng ghi lại ở Khoản chi.");
  h+=D.length?D.map(x=>dbDong(x.t,khoCdChu(x),co.get(x.id)?"−"+dbT(co.get(x.id)):"0đ",["bcd",x.id],"tru")).join(""):`<p class="note">Chưa có khoản nào. Ví dụ: ${CD_GOI.slice(0,4).join(", ").toLowerCase()}.</p>`;
  h+=`<button type="button" class="btn sec" data-bcd="moi" style="margin-top:12px">+ Thêm khoản cố định</button>`;
  return dbSheet("Chi phí cố định",h);}
async function khoCdMo(x){const moi=!x,nay=hnay();x=x||{chu:"thang",tu:nay.slice(0,8)+"01"};
  const v=await mmSheet(moi?"Thêm chi phí cố định":"Sửa chi phí cố định",`<label><span>Tên khoản</span><input data-k="t" list="cdGoi" value="${esc(x.t||"")}" placeholder="Ví dụ Tiền mạng" autocomplete="off"><datalist id="cdGoi">${CD_GOI.map(g=>`<option value="${esc(g)}">`).join("")}</datalist></label>
   <div class="mm-2"><label><span>Số tiền</span><input data-k="p" data-tien inputmode="numeric" value="${esc(vndO(x.p))}" placeholder="Ví dụ 300.000" autocomplete="off"></label><label><span>Tính theo</span><select data-k="chu"><option value="thang"${x.chu!=="ngay"?" selected":""}>Mỗi tháng</option><option value="ngay"${x.chu==="ngay"?" selected":""}>Mỗi ngày</option></select></label></div>
   <div class="mm-2"><label><span>Bắt đầu tính từ</span><input data-k="tu" type="date" value="${esc(x.tu||"")}"></label><label><span>Ngừng sau ngày</span><input data-k="den" type="date" value="${esc(x.den||"")}"></label></div>
   <p class="note" style="margin:0">Ngừng sau ngày: để trống nếu vẫn đang trả. Mỗi tháng thì chia đều cho từng ngày của tháng đó.</p>
   ${moi?"":`<input type="hidden" data-k="xoa" value=""><button type="button" class="btn sec sm kho-xoa" onclick="const h=this.closest('.mm-sh');h.querySelector('[data-k=xoa]').value='1';h.querySelector('[data-ok]').click()">Xoá khoản này</button>`}`,"Lưu");if(!v)return;
  let ds=(khoUi.cd||[]).filter(y=>y.id!==x.id);
  if(v.xoa==="1"){if(!await hoi(`Xoá khoản cố định "${x.t}"? Các kỳ trước cũng không trừ khoản này nữa.`))return;}
  else{const p=khoP(v.p);if(khoLoiTien([p]))return;if(!(p>0))return toast("Nhập số tiền, ghi kiểu 300.000 hoặc 1.200.000",1);
    const y={id:x.id||"",t:String(v.t||"").trim(),p,chu:v.chu==="ngay"?"ngay":"thang",tu:v.tu,den:v.den||""};const i=(khoUi.cd||[]).findIndex(z=>z.id===x.id);i<0?ds.push(y):ds.splice(i,0,y);}
  try{khoUi.cd=(await api({act:"kho-cd",ds})).ds;khoVeLai();toast(v.xoa==="1"?"Đã xoá":"Đã lưu");}catch(e){toast(e.message,1);}}
/* ---------- Nhập sổ lợi nhuận cũ ----------
   Link /quan-tri#so=<sổ nén>: phần sau dấu # không gửi lên máy chủ. Sổ = {ma, r:[[ngày, việc, lời (nghìn), ghi chú]]}. Hỏi rồi mới nhập. */
let khoSoCho=null;
function khoSoMo(){if(!location.hash.startsWith("#so=")||!laChu())return false;khoSoCho=location.hash.slice(4);history.replaceState(null,"",location.pathname);ui.sec="dt";khoUi.mg="";khoUi.sua=null;return true;}
async function khoSoNhap(){const h=khoSoCho;khoSoCho=null;if(!h)return;let S;
  try{const u=Uint8Array.from(atob(h.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));S=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text());if(!S.ma||!S.r.length||S.r.some(x=>!bhNgDep(x[0])||!(x[2]>0)))throw 0;}
  catch(e){return toast("Link sổ bị thiếu hoặc hỏng, mở lại link gốc",1);}
  try{if((khoUi.tc||[]).some(x=>String(x.ma||"").startsWith(S.ma+"-"))){if(!await hoi("Sổ này đã nhập rồi. Gỡ hết các dòng của sổ khỏi Doanh thu?",{nut:"Gỡ sổ"}))return;await api({act:"kho-so",ma:S.ma,xoa:1});await khoNap();khoDt();return toast("Đã gỡ sổ");}
    /* ngày đã có máy bán, phiếu sửa ghi tiền trong web: có thể là cùng một lần bán, hỏi để khỏi cộng hai lần */
    let R=S.r.map((x,i)=>[...x.slice(0,4),i+1]);const tr=R.filter(x=>{const t=khoTong(x[0],x[0]);return t.n+t.nS>0;}),T=a=>a.reduce((s,x)=>s+x[2],0);
    const G=new Map();for(const x of R){const k=x[0].slice(0,7);G.set(k,(G.get(k)||0)+x[2]);}
    const v=await mmSheet("Nhập sổ lợi nhuận cũ",`<div class="kho-v">${[...G].map(([k,x])=>`<div class="d" style="display:flex;justify-content:space-between;padding:8px 0"><span>Tháng ${+k.slice(5)}/${k.slice(0,4)}</span><b>${khoT(x)}</b></div>`).join("")}<div class="d" style="display:flex;justify-content:space-between;padding:8px 0"><span>Cộng ${R.length} dòng</span><b>${khoT(T(R))}</b></div></div>
      ${tr.length?`<p class="note" style="margin:0">Web đã có việc cùng ngày với các dòng dưới. Dòng nào trùng thì bấm để bỏ ra.</p><div class="bh-chip">${tr.map(x=>`<button type="button" data-bat="b${x[4]}" aria-pressed="true">${esc(khoDM(x[0])+" "+x[3]+" "+khoT(x[2]))}</button>`).join("")}</div>`:""}`,"Nhập vào Doanh thu");if(!v)return;
    R=R.filter(x=>v["b"+x[4]]!==false);if(!R.length)return;
    const j=await api({act:"kho-so",ma:S.ma,r:R});await khoNap();khoUi.mg="";khoUi.ky="nam";khoUi.moc=hnay();khoDt();khoCuon();toast("Đã nhập "+j.n+" dòng, lời "+khoT(T(R)));}
  catch(e){toast(e.message,1);}}
const khoMgDoi=k=>{if(k!==khoUi.mg)khoUi.mgCu=khoUi.mg;khoUi.mg=k;localStorage.setItem("khoMg2",k);khoDt();khoCuon();};
const khoVeLai=()=>{const m=$("#main"),y=m.scrollTop;khoDt();m.scrollTop=y;};
const khoLeBan=(tu,den)=>MM.may.filter(u=>u.ban&&u.bn?.p>0&&u.bn.ngay>=tu&&u.bn.ngay<=den&&!khoUi.ds.some(p=>!p.xoa&&khoLanBan(p).length&&(p.mm===u.id||p.im&&(p.im===u.im||p.im===u.bn.imei))));
/* Cả tiệm: tiền ra đi đâu trong kỳ */
function khoRaDau(t,K){if(!t.chi)return "";const G=new Map();for(const x of t.X)G.set(x.t,(G.get(x.t)||0)+x.p);
  const R=[["Nhập máy",t.nhap,t.nN?t.nN+" máy":""],["Linh kiện lắp vào máy trong kho",t.lkM,""],["Linh kiện mua cho phiếu sửa",t.lkS,""],["Nhập lô linh kiện",t.nhapLk,t.LP.length?t.LP.length+" món":""],...[...G].sort((a,b)=>b[1]-a[1]).map(([n,v])=>[n,v,"chi khác"])].filter(x=>x[1]>0);
  return `<div class="kinh kho-vk"><div class="tt"><b>Tiền chi ra khỏi tài khoản</b><small>${K.ten}</small></div>${R.map(([n,v,p],i)=>`<div class="h"><span>${esc(n)}</span><b class="tien">${khoT(v)}</b><div class="vach"><i style="width:100%;transform:scaleX(${(v/t.chi).toFixed(3)});background:#f87171"></i></div>${p?`<small>${esc(p)}</small>`:""}</div>`).join("")}</div>`;}
/* vốn đang nằm trong kho lúc này (không theo kỳ) và tiền khách còn nợ */
function khoVonKho(){const M=khoHang(),vM=M.reduce((s,p)=>s+(khoVon(p)||0),0),dM=M.filter(p=>khoNgay(p)>LK_DONG),L=lkTong(),no=khoUi.ds.filter(p=>!p.xoa&&p.tt==="ban"&&p.bn.no>0).reduce((s,p)=>s+p.bn.no,0);
  if(!M.length&&!L.n&&!no)return "";const vD=dM.reduce((s,p)=>s+(khoVon(p)||0),0)+L.vD;
  return `<div class="kinh kho-vk"><div class="tt"><b>Vốn đang nằm trong kho</b><small>bây giờ</small></div>
   <div class="h"><span>Máy để bán · ${M.length} máy</span><b class="tien">${khoT(vM)}</b>${M.some(p=>p.gn==null)?`<small>${M.filter(p=>p.gn==null).length} máy chưa ghi giá nhập</small>`:""}</div>
   <div class="h"><span>Linh kiện · ${L.cai} cái</span><b class="tien">${khoT(L.v)}</b></div>
   ${no?`<div class="h"><span>Khách còn nợ</span><b class="tien">${khoT(no)}</b></div>`:""}
   <div class="h"><span><b>Cộng tiền chưa về</b></span><b class="tien">${khoT(vM+L.v+no)}</b>${dM.length||L.D.length?`<small class="lo">Nằm quá ${LK_DONG} ngày: ${[dM.length&&dM.length+" máy",L.D.length&&L.D.length+" món linh kiện"].filter(Boolean).join(", ")}, vốn kẹt ${khoT(vD)}. Nên xả giá sớm.</small>`:""}</div>
   <div style="display:flex;gap:16px"><button type="button" class="lk" data-vk="may">Xem kho máy ›</button><button type="button" class="lk" data-vk="lk">Xem linh kiện ›</button></div></div>`;}
/* ---------- Doanh thu trực quan: khung tổng, cột theo ngày, tiền vào từ đâu ---------- */
const KHO_MGM={sua:"#3b82f6",may:"#f08c1a",lk:"#7c4dff",khac:"#d1d5db"};
function khoHero(t,tr,K,kt,mg,con){const hon=t.loi-tr.loi,T=v=>`<span class="tien">${khoT(v)}</span>`;
  const phu=[t.nS&&t.nS+" phiếu sửa",t.n&&"bán "+t.n+" máy",t.XB.length&&t.XB.length+" lần bán linh kiện",t.no&&"khách còn nợ "+T(t.no),t.lO&&!t.thu&&"sổ cũ chỉ ghi tiền lời",con<0&&!t.gop&&(!mg||mg==="may")&&"tiền về âm vì đang nằm trong hàng tồn",t.gop&&"có "+T(t.gop)+" khách trả nợ"].filter(Boolean).join(" · ");
  return `<div class="kinh kho-hero"><small>Lời ${K.ten.toLowerCase()}${mg?" · "+(KHO_MG.find(x=>x[0]===mg)||["",""])[1].toLowerCase():""}</small><b class="tien ${khoMau(t.co?t.loi:null)}">${t.co?khoDau(t.loi):"0đ"}</b>
   ${tr.co||t.co?`<div class="ss"><span class="kho-chip ${hon<0?"dn":"up"}">${hon<0?"▼":"▲"} <span class="tien">${khoT(Math.abs(hon))}</span></span> so với ${kt}</div>`:""}
   <div class="ba"><div><small>Thu vào</small><b class="tien">${khoT(t.thu)}</b></div><div><small>Bỏ ra</small><b class="tien">${khoT(t.chi)}</b></div><div><small>Tiền về tài khoản</small><b class="tien ${con<0?"lo":con>0?"lai":""}">${con?khoDau(con):"0đ"}</b></div></div>
   ${phu?`<p>${phu}</p>`:""}</div>`;}
function khoMgVe(K){const M=KHO_MG.filter(x=>x[0]).map(([k,n])=>({k,n,c:khoTong(K.tu,K.den,{mg:k})})),T=M.reduce((s,x)=>s+Math.max(0,x.c.thu),0);if(!M.some(x=>x.c.co||x.c.chi))return "";
  return `<div class="kinh kho-vk"><div class="tt"><b>Tiền vào từ đâu</b><small>${K.ten}</small></div>
   ${T?`<div class="kho-th kho-th2" style="margin:6px 0 4px">${M.map(x=>x.c.thu>0?`<i style="flex-grow:${x.c.thu};background:${KHO_MGM[x.k]}"></i>`:"").join("")}</div>`:""}
   ${M.map(x=>`<button type="button" class="kho-mgr" data-mgd="${x.k}"><i style="background:${KHO_MGM[x.k]}"></i><span>${x.n}<small>${x.c.co?`<span class="${khoMau(x.c.loi)}">${x.c.loi<0?"lỗ ":"lời "}<span class="tien">${khoT(Math.abs(x.c.loi))}</span></span>`:x.c.chi?`chi <span class="tien">${khoT(x.c.chi)}</span>`:"chưa có"}${T&&x.c.thu>0?` · ${Math.round(x.c.thu/T*100)}% tiền vào`:""}</small></span><b class="tien">${x.c.thu?khoT(x.c.thu):"–"}</b><em>›</em></button>`).join("")}</div>`;}
function khoDt(){const m=$("#main"),nay=hnay();if(!khoUi.moc||khoUi.moc>nay)khoUi.moc=nay;const K=khoKy(khoUi.ky,khoUi.moc),mg=khoUi.mg,o1={mg},t=khoTong(K.tu,K.den,o1),tr=khoTong(khoKy(khoUi.ky,khoCong(K.tu,-1)).tu,khoCong(K.tu,-1),o1),C=K.con.map(c=>({...c,...khoTong(c.tu,c.den,o1)})),con=t.mat;
  const le=mg&&mg!=="may"?[]:khoLeBan(K.tu,K.den),kNgay=(khoUi.bh||[]).filter(r=>!r.ngay&&r.tien!=null&&(!mg||khoMgBh(r)===mg));
  const hon=t.loi-tr.loi,kt={tuan:"tuần trước",thang:"tháng trước",nam:"năm trước"}[khoUi.ky],T=v=>`<span class="tien">${khoT(v)}</span>`;
  const o=(c,lb,v,phu,mau="")=>`<div class="o kinh ${c}"><small>${lb}</small><b class="tien ${mau}">${v}</b><span>${phu}</span></div>`;
  /* những chỗ còn thiếu làm số chưa đúng: gom một khung, mỗi dòng một nút */
  const can=[[t.thieu,`${t.thieu} máy đã bán chưa ghi giá nhập`,'data-mo="ban"',"Ghi"],[le.length,`${le.length} máy bán trên web chưa vào sổ, ${T(le.reduce((s,u)=>s+u.bn.p,0))}`,'data-le="1"',"Tính vào"],[t.chua.length,`${t.chua.length} phiếu sửa chưa ghi tiền`,'data-mo="sua"',"Ghi"],[t.chuaV,`${t.chuaV} phiếu chưa ghi tiền linh kiện`,'data-mo="sua"',"Ghi"],[kNgay.length,`${kNgay.length} phiếu có tiền nhưng thiếu ngày`,`data-bhn="${kNgay[0]?.id}"`,"Sửa"],[khoHang().filter(p=>p.gn==null).length,`${khoHang().filter(p=>p.gn==null).length} máy trong kho chưa ghi giá nhập`,'data-thg="1"',"Ghi"]].filter(x=>x[0]);
  const MG=KHO_MG.map(([k,n])=>`<option value="${k}"${mg===k?" selected":""}>${n}</option>`).join("");
  /* 2/1/2027 anh Hiếu chọn mẫu 1 ghép lịch mẫu 4: số lời, đường xu hướng, hai số, nút làm nhanh, lịch từng ngày, máy lời nhiều, còn lại gom vào một khung dòng bấm */
  m.innerHTML=`<div class="pg kho dt2${khoUi.an?" kho-an":""}"><div class="dt-dau"><h2>Doanh thu</h2><label class="dt-mg"><select id="dtMg" aria-label="Xem mảng nào">${MG}</select></label><button type="button" class="dt-mat" id="khoMat" aria-pressed="${khoUi.an}" aria-label="${khoUi.an?"Hiện số tiền":"Che số tiền"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>${khoUi.an?'<path d="M4 4l16 16"/>':""}</svg></button></div>
  <div class="dt-ky"><button data-di="-1" aria-label="Kỳ trước">‹</button><b>${K.ten}</b><button data-di="1" aria-label="Kỳ sau"${K.den>=nay?" disabled":""}>›</button><div class="dt-seg">${[["tuan","Tuần"],["thang","Tháng"],["nam","Năm"]].map(([k,n])=>`<button data-ky="${k}" aria-pressed="${khoUi.ky===k}">${n}</button>`).join("")}</div></div>
  ${dbKpi(t,tr,K,mg,C)}
  ${dbNhanh()}${dbCdHang(K)}
  ${dbLich(C,K)}
  ${dbTop(t)}
  <div class="kinh dt-ds">${can.length?`<details class="kho-ct" data-ct="can"${khoUi.mo?.can?" open":""}><summary><span><i class="dt-cham"></i>Cần ghi thêm <small>${can.length}</small></span></summary><div class="kho-can">${can.map(([,c,d,n])=>`<div><span>${c}</span><button type="button" class="lk" ${d}>${n}</button></div>`).join("")}</div></details>`:""}
  ${[["ban","Máy đã bán",t.B.length,t.B.reduce((s,p)=>s+(khoLoi(p)||0),0),t.B.sort((a,b)=>b.bn.ngay.localeCompare(a.bn.ngay)).slice(0,100).map(khoThe).join("")],
    ["sua","Sửa chữa",t.nS+t.chua.length,t.lS,`<div class="kinh kho-v kho-ds2">${[...t.chua,...t.R.slice().sort((a,b)=>b.ngay.localeCompare(a.ngay))].slice(0,150).map(khoDongBh).join("")}</div>`],
    ["so","Sổ lợi nhuận cũ",t.O.length,t.lO,`<div class="kinh kho-v kho-ds2">${t.O.slice().sort((a,b)=>b.ngay.localeCompare(a.ngay)).slice(0,300).map(khoDongTc).join("")}</div>`],
    ["lk","Linh kiện trong kho",t.XB.length+t.XS.length+t.LP.length,t.lL-t.cS,`<div class="kinh kho-v kho-ds2">${khoViecNgay({B:[],H:[],Q:[],G:[],R:[],C:[],N:[],tu:"-",XB:t.XB,XS:t.XS.map(z=>({...z,y:{...z.y,bh:null}})),LP:t.LP})}</div>`],
    ["tc","Thu chi khác",t.C.length-t.O.length,t.lU-t.khac,`<div class="kinh kho-v kho-ds2">${t.C.filter(x=>x.k!=="loi").sort((a,b)=>b.ngay.localeCompare(a.ngay)).slice(0,150).map(khoDongTc).join("")}</div>`]]
   .filter(x=>x[2]).map(([k,ten,n,l,ds])=>`<details class="kho-ct" data-ct="${k}"${khoUi.mo?.[k]?" open":""}><summary><span>${ten} <small>${n}</small></span><span class="tien ${khoMau(l)}" style="margin:0 10px 0 auto">${khoDau(l)}</span></summary>${ds}</details>`).join("")}
  ${mg?"":tienDong()}
  <details class="kho-ct" data-ct="them"${khoUi.mo?.them?" open":""}><summary><span>Biểu đồ, số liệu khác</span></summary>${dbPhu(t,tr)}${mg?"":dbMang(K)}${!mg||mg==="sua"?dbSua(t,K):""}${dbThac(t,K)}${mg?"":dbDoi(K,kt)}${mg?khoTron(t,K,mg):khoRaDau(t,K)+khoVonKho()}<div id="khoGg"></div></details></div></div>`;
  khoVeGg();dbXuNoi(m);m.oninput=m.onchange=null;$("#dtMg").onchange=e=>{e.stopPropagation();khoMgDoi(e.target.value);};m.querySelectorAll("details[data-ct]").forEach(x=>x.ontoggle=()=>{(khoUi.mo=khoUi.mo||{})[x.dataset.ct]=x.open;});
  m.onclick=async e=>{const b=e.target.closest("button");
    if(!b){const c=e.target.closest(".kho-h");const mz=e.target.closest("tr[data-mgd]");if(mz)return khoMgDoi(mz.dataset.mgd);if(c)khoXemMo(+c.dataset.id);return;}
    const d=b.dataset;
    if(b.id==="khoMat")return khoMatBam();
    if(d.vg){khoUi.vg=d.vg;return khoVeLai();}
    if(d.bhn)return khoMoBh(+d.bhn);
    if(d.thg){ui.sec="kho";khoUi.kt="may";khoUi.lkXem=0;khoUi.loc="con";khoUi.thieu=true;return render();}
    if(d.kho){ui.sec="kho";khoUi.loc="con";return render();}
    if(d.le){b.disabled=true;let n=0;try{for(const u of le){await khoLuu({...khoTrong({}),l:u.l==="cu"?"cu":"99",b:u.b,n:u.n,t:u.t,mau:u.mau,a:u.a,ma:u.ma,mm:u.id,im:/^\d{15}$/.test(u.im||u.bn.imei||"")?u.im||u.bn.imei:"",sn:u.sn||"",ngn:"",tt:"ban",bn:{p:u.bn.p,ngay:u.bn.ngay,ten:u.bn.ten||"",sdt:u.bn.sdt||"",ghi:u.bn.ghi||"",no:u.bn.no||0}},1);n++;}}catch(er){toast(er.message,1);}if(n&&!$(".toast.err.on"))toast("Đã tính "+n+" máy vào sổ. Ghi giá nhập để ra lời.");(khoUi.mo=khoUi.mo||{}).ban=true;return khoVeLai();}
    if(d.ky){khoUi.ky=d.ky;khoUi.moc=K.den<nay?K.den:nay;return khoDt();}
    if(d.di){khoUi.moc=d.di==="1"?khoCong(K.den,1):khoCong(K.tu,-1);return khoDt();}
    if(d.gia){const p=khoUi.ds.find(x=>x.id===+d.gia);return p&&khoSuaO(p,"gia");}
    if("mg" in d)return khoMgDoi(d.mg);
    if(d.xem)return khoXemMo(+d.xem);
    if(d.lki)return khoLkXemMo(+d.lki);
    if(d.mgd)return khoMgDoi(d.mgd);
    if(d.bora)return dbBoraMo(K,khoUi.mg||"");
    if(d.bloi)return dbLoiMo(K,khoUi.mg||"");if(d.bthu)return dbThuMo(K,khoUi.mg||"");if(d.bton)return dbTonMo(K);if(d.bmat)return dbMatMo(K,khoUi.mg||"");
    if(d.ngay){khoUi.ngay=d.ngay;khoVeLai();m.querySelector(`[data-ngay="${d.ngay}"]`)?.focus({preventScroll:true});$("#dtCt")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});return;}
    if(d.nhapm){ui.sec="kho";khoUi.tab="may";khoUi.kt="may";khoUi.lkXem=0;khoUi.loc="con";return render();}
    if(d.den){khoUi.ky="thang";khoUi.moc=d.den;khoDt();return khoCuon();}
    if(d.vk){ui.sec="kho";khoUi.kt=d.vk;khoUi.lkXem=0;khoUi.loc="con";return render();}
    if(d.bht){const r=khoUi.bh.find(x=>x.id===+d.bht);return r&&khoTienBh(r);}
    if(d.tc){const x=khoUi.tc.find(x=>x.id===+d.tc);return x&&khoTcMo(x);}
    if(d.tcm)return khoTcMo({k:d.tcm,ngay:K.den<nay?K.den:nay});
    if(d.cdm)return khoCdDs(K);
    if(d.mo){(khoUi.mo=khoUi.mo||{})[d.mo]=true;khoDt();return m.querySelector(`[data-ct=${d.mo}]`)?.scrollIntoView({behavior:"smooth",block:"start"});}
    if(b.id==="khoXl"){b.disabled=true;try{const X=await napXlsx();X.writeFile(khoWb(X),"kho-may-"+hnay()+".xlsx");}catch(er){toast(er.message,1);}b.disabled=false;return;}
    if(d.gg){b.disabled=true;try{if(d.gg==="noi"){ui.sec="sl";return render();}if(d.gg==="ghi")await khoGgGhi(true);else{await api({act:"kho-gg",tat:d.gg==="tat"});khoUi.gg.tat=d.gg==="tat";khoVeGg();khoGgHen();}}catch(er){toast(er.message,1);}b.disabled=false;}};}

/* ---------- Xem một máy: chạm dòng nào sửa đúng dòng đó ---------- */
function khoXemMo(id){khoUi.sua=null;khoUi.cho=[];khoUi.xem=id;khoXem();khoCuon();}
function khoXem(){const p=khoUi.ds.find(x=>x.id===khoUi.xem&&!x.xoa);if(!p)return khoVe();
  const m=$("#main"),ban=p.tt==="ban",ra=p.tt==="ra",tk=p.tt==="tk"||ra,loi=khoLoi(p),von=khoVon(p),lk=khoLk(p),w=khoWeb(p),bh=khoBhDs(p),loai=(KHO_LOAI.find(x=>x[0]===p.l)||[,""])[1],ng=khoNgay(p);
  const d=(k,lb,v,tien)=>v?`<button type="button" class="d" data-o="${k}"><span>${lb}</span><b${tien?' class="tien"':""}>${esc(v)}</b><em>›</em></button>`:"",
   thieu=[["ma",!p.im&&"IMEI"],["ma",p.im&&!p.sn&&"SN"],["may",!p.mau&&"Màu"],["tinh",!p.pin&&"Pin"],["tinh",!p.ngoai&&"Ngoại hình"],["nhap",!p.nguon&&"Mua của ai"],["ban",ban&&!p.bn.ten&&!p.bn.sdt&&"Khách mua"],["ghi",!p.ghi&&"Ghi chú"]].filter(x=>x[1]);
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><div class="kho-dau"><button class="mm-lui" data-lui="1" style="flex:1;text-align:left">‹ ${khoUi.tab==="dt"?"Doanh thu":"Kho máy"}</button><button class="kho-mat" data-v="sua">${SV.but}Sửa hết</button></div>
  <div class="kho-dau2">${mmImg(khoTh(p))}<div><h2>${esc(khoTen(p))}</h2><small>${esc([p.mau,loai,ban?"Đã bán "+bhNgDep(p.bn.ngay):ra?"Đã rã ra linh kiện"+(p.ra?" ngày "+bhNgDep(p.ra.ngay):""):tk?"Chỉ thống kê":p.tt==="sua"?"Đang sửa":ng==null?"Còn hàng":ng?"Trong kho "+ng+" ngày":"Nhập hôm nay"].filter(Boolean).join(" · "))}</small></div></div>
  <div class="kho-tien" style="margin:0 0 11px">${[["Vốn",p.gn==null?"":khoT(von),""],tk?["Linh kiện",khoT(lk),""]:[ban?"Bán được":"Giá bán",ban?khoT(p.bn.p):p.gb?khoT(p.gb):"",""],tk?null:[loi<0?"Lỗ":ban?"Lời":"Lời dự kiến",loi==null?"–":khoT(Math.abs(loi)),khoMau(loi)]].filter(Boolean).map(([a,v,c])=>`<div data-o="gia" style="cursor:pointer"><small>${a}</small><b class="${v?"tien "+c:"thieu"}">${v||"Ghi giá"}</b></div>`).join("")}</div>
  <div class="mm-nut" style="margin:0 0 12px">${ban?`<button data-v="bh" class="chinh">Phiếu bảo hành</button>${p.bn.no>0?`<button data-v="tra">Khách trả nợ</button>`:""}<button data-v="lai">Khách trả máy</button>`:ra?`<button data-v="dsra" class="chinh">Xem các món đã rã</button><button data-v="rap">Ráp lại máy</button>`:`<button data-v="lk">＋ Linh kiện</button>${tk?`<button data-v="deban" class="chinh">Chuyển sang bán</button>`:p.l==="xac"?`<button data-v="ban">Bán xác</button><button data-v="ra" class="chinh">Rã lấy linh kiện</button>`:`<button data-v="web">${w&&!w.ban?"Sửa tin web":"Đăng web"}</button><button data-v="ban" class="chinh">Bán máy</button>`}`}</div>
  <div class="kinh kho-v" style="border-radius:18px">${d("ma","IMEI",p.im)}${d("ma","SN",p.sn)}${p.im||p.sn?`<button type="button" class="d" data-mls="1"><span>Lịch sử máy</span><b>Nhập, web, sửa, bán</b><em>›</em></button>`:""}${d("tinh","Pin",p.pin&&p.pin+"%")}${d("tinh","Ngoại hình",p.ngoai)}${w&&!w.ban&&w.tt?.bh?`<button type="button" class="d" data-v="web"><span>Bảo hành (trên web)</span><b>${esc(w.tt.bh)}</b><em>›</em></button>`:""}${d("gia","Giá nhập",p.gn==null?"":khoT(p.gn),1)}${d("nhap","Nhập ngày",[bhNgDep(p.ngn),p.nguon,bhSoDep(p.nsdt)].filter(Boolean).join("\n"))}${(p.lk||[]).map(x=>d("lk","Linh kiện "+(x.t||""),khoT(x.p),1)).join("")}${ban?d("gia","Khách còn nợ",p.bn.no>0?khoT(p.bn.no):"",1)+d("ban","Khách mua",[p.bn.ten,bhSoDep(p.bn.sdt)].filter(Boolean).join("\n"))+d("ban","Lúc bán",p.bn.ghi)+(p.bn.gop||[]).map((g,i)=>`<button type="button" class="d" data-gop="${i}"><span>Trả nợ ${khoDM(g.ngay)}</span><b class="tien lai">+${khoT(g.p)}</b><em>›</em></button>`).join(""):""}${(p.ls||[]).map(h=>`<div class="d2"><span>Bán ${khoDM(h.ngay)}, trả lại ${khoDM(h.tra)}</span><b>bán <i class="tien">${khoT(h.p)}</i>, đưa lại <i class="tien">${khoT(h.hoan)}</i></b></div>`).join("")}${d("ghi","Ghi chú",p.ghi)}${bh.map(r=>`<button type="button" class="d" data-pbh="${r.id}"><span>${r.loai==="ban"?"Bảo hành":"Sửa máy"}</span><b>${esc([r.loai==="ban"?"":r.sua,r.huy?"đã ngừng":r.het?"đến "+bhNgDep(r.het):bhNgDep(r.ngay)].filter(Boolean).join("\n"))}</b><em>›</em></button>`).join("")}</div>
  ${thieu.length?`<div class="bh-chip" style="margin:0 0 12px">${thieu.map(([k,t])=>`<button type="button" data-o="${k}">＋ ${t}</button>`).join("")}</div>`:""}
  <div class="kho-anh" style="margin-bottom:14px">${khoWebAnh(p).map(k=>`<a href="/${esc(k)}" target="_blank" rel="noopener"><img src="/${esc(k)}" alt="" loading="lazy"><em>Ảnh trên web</em></a>`).join("")}${p.anh.map(x=>`<a href="${khoSrc(x.k)}" target="_blank" rel="noopener"><img src="${khoSrc(x.k)}" alt="" loading="lazy">${x.l==="imei"?"<em>Ảnh IMEI</em>":""}</a>`).join("")}${p.anh.length<12?`<label><i>＋</i>Thêm ảnh<input type="file" accept="image/*" multiple id="khoXA"></label>`:""}</div>
  <div class="mm-nut"><button data-v="xoa" class="do">Xoá máy này</button></div></div>`;
  m.oninput=null;m.onchange=async e=>{if(e.target.id!=="khoXA")return;const fs=[...e.target.files].slice(0,12-p.anh.length);let n=0;e.target.disabled=true;for(const x of fs)try{await khoLenAnh(p,await bhNen(x),"may");n++;}catch(er){toast("Ảnh lỗi: "+er.message,1);}if(n)toast("Đã lưu "+n+" ảnh");if(khoUi.xem===p.id&&!khoUi.sua)khoXem();};
  m.onclick=async e=>{const b=e.target.closest("button,[data-o]");if(!b)return;const d=b.dataset;
    if(d.lui){khoVe();return khoCuon();}
    if(d.o){if(d.o==="may"||d.o==="lk")return khoMo(p.id);return khoSuaO(p,d.o);}
    if(d.pbh)return khoMoBh(+d.pbh);
    if(d.mls)return mayLsMo(p.im,p.sn);
    if(d.gop){const g=p.bn.gop[+d.gop];if(!g||!await hoi(`Bỏ lần trả ${khoT(g.p)} ngày ${khoDM(g.ngay)}? Số này cộng lại vào tiền nợ.`,{nut:"Bỏ"}))return;try{await khoLuu({...p,bn:{...p.bn,no:p.bn.no+g.p,gop:p.bn.gop.filter(x=>x!==g)}});toast("Đã bỏ");khoXem();}catch(er){toast(er.message,1);}return;}
    if(!d.v)return;b.disabled=true;try{await khoViec(p,d.v);}catch(er){toast(er.message,1);}b.disabled=false;};}
/* các việc trên một máy đã lưu */
async function khoViec(p,v){
  if(v==="sua")return khoMo(p.id);if(v==="ban")return khoBan(p);if(v==="lk")return khoThemLk(p);if(v==="bh"){khoUi.xem=0;return khoBh(p);}if(v==="web"){khoUi.xem=0;return khoLenWeb(p);}
  if(v==="ra")return khoRaMay(p);if(v==="rap")return khoRaHuy(p);if(v==="dsra"){khoUi.xem=0;khoUi.kt="lk";khoUi.lkLoc="con";khoUi.lkQ=String(p.n||"").replace(/\s+\d+\s?(GB|TB)$/i,"").trim();khoUi.tab="may";ui.sec="kho";khoVe();return khoCuon();}
  if(v==="deban"){await khoLuu({...p,tt:"con"});toast("Đã chuyển sang hàng để bán");return khoXem();}
  if(v==="xoa"){if(!await hoi("Xoá máy này khỏi kho? Lấy lại được ở mục Đã xoá."))return;khoThay((await api({act:"kho-xoa",id:p.id})).p);toast("Đã xoá");return khoVe();}
  if(v==="tra"){const x=await mmSheet("Khách trả nợ",`<p class="note" style="margin:0">${esc(khoTen(p))}. Đang nợ ${khoT(p.bn.no)}.</p><div class="mm-2"><label><span>Khách trả</span><input data-k="t" data-tien inputmode="numeric" value="${esc(vndO(p.bn.no))}" autocomplete="off"></label><label><span>Ngày trả</span><input data-k="ngay" type="date" value="${hnay()}" max="${hnay()}"></label></div>`,"Lưu");if(!x)return;const t=khoP(x.t);if(!(t>0))return toast("Số tiền chưa đúng, ví dụ 500.000",1);if(t>p.bn.no)return toast("Nhiều hơn số đang nợ",1);if(!x.ngay||x.ngay>hnay()||x.ngay<p.bn.ngay)return toast("Ngày trả phải từ ngày bán tới hôm nay",1);
    const q=await khoLuu({...p,bn:{...p.bn,no:p.bn.no-t,gop:[...(p.bn.gop||[]),{ngay:x.ngay,p:t}]}});toast(q.bn.no?"Còn nợ "+khoT(q.bn.no):"Khách đã trả hết");return khoXem();}
  if(v==="lai"){const x=await mmTraMay(khoTen(p),p.bn);if(!x)return;const j=await api({act:"kho-tra",id:p.id,ts:p.ts,...x});khoThay(j.p);
    /* tin đăng cũ của máy này: bỏ trạng thái đã bán nhưng để ẩn, anh xem lại rồi mới hiện */
    const w=MM.may.find(u=>(p.mm&&u.id===p.mm||p.im&&u.im===p.im)&&u.ban&&u.bn?.ngay===p.bn.ngay);if(w){MM.may=MM.may.map(y=>{if(y!==w)return y;const z={...y,ban:false,an:true,cho:1};delete z.bn;return z;});try{await mmLuu("khách trả "+w.n);}catch(er){toast("Máy đã về kho, tin đăng chưa đổi: "+er.message,1);}}
    await khoNap();if(!$(".toast.err.on"))toast("Máy đã về kho"+(j.huy?", đã ngừng phiếu bảo hành":"")+(w?", tin đăng đang ẩn":""));khoUi.loc="con";return khoXem();}}
/* sửa nhanh một nhóm ô bằng bảng kéo lên, lưu ngay */
async function khoSuaO(p,k){const ban=p.tt==="ban",bn=p.bn||{},i=(a,lb,v,x="")=>`<label><span>${lb}</span><input data-k="${a}" value="${esc(v??"")}" autocomplete="off" ${x}></label>`,ch=(a,lb,ds,v)=>`<label><span>${lb}</span><select data-k="${a}">${ds.map(([x,n])=>`<option value="${esc(x)}"${x===(v||"")?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`,T='data-tien inputmode="numeric" placeholder="Ví dụ 8.500.000"';
  const F={gia:["Giá",i("gn","Giá nhập",p.gn===0?"0":vndO(p.gn),T)+(ban?i("p","Giá bán thật",vndO(bn.p),T)+i("no","Khách còn nợ",vndO(bn.no),'data-tien inputmode="numeric" placeholder="Trả đủ thì để trống"'):p.tt==="tk"?"":i("gb","Giá định bán",vndO(p.gb),T))],
   ma:["IMEI, SN",i("im","IMEI",p.im,'inputmode="numeric" placeholder="15 số"')+i("sn","Số SN",p.sn)],
   tinh:["Tình trạng",i("pin","Pin còn (%)",p.pin,'inputmode="numeric"')+ch("ngoai","Ngoại hình",[["","Không ghi"],...[...new Set([...MM_NGOAI,p.ngoai])].filter(Boolean).map(x=>[x,x])],p.ngoai)+ch("l","Loại máy",KHO_LOAI,p.l)],
   nhap:["Nhập vào",i("ngn","Ngày nhập",p.ngn,'type="date"')+i("nguon","Mua của ai",p.nguon)+i("nsdt","Số điện thoại",p.nsdt,'inputmode="tel"')],
   ban:["Bán cho ai",i("ngay","Ngày bán",bn.ngay,'type="date"')+i("ten","Tên khách",bn.ten)+i("sdt","Số điện thoại",bn.sdt,'inputmode="tel"')+i("ghi","Ghi chú lúc bán",bn.ghi)],
   ghi:["Ghi chú",`<label><span>Ghi chú</span><textarea data-k="ghi" rows="4">${esc(p.ghi)}</textarea></label>`]}[k];
  const v=await mmSheet(F[0],`<p class="note" style="margin:0">${esc(khoTen(p))}</p>`+F[1],"Lưu");if(!v)return;const q={...p};
  try{
    if(k==="gia"){q.gn=khoP(v.gn);if(ban)q.bn={...bn,p:khoP(v.p),no:khoP(v.no)??0};else if("gb" in v)q.gb=khoP(v.gb);if([q.gn,q.gb,q.bn?.p,q.bn?.no].some(Number.isNaN))return toast("Có ô tiền chưa đúng, ghi kiểu 8.500.000, 350.000",1);}
    else if(k==="ban")q.bn={...bn,...v};
    else Object.assign(q,v);
    if(k==="ma"){q.im=q.im.replace(/\D/g,"");if(q.im&&q.im.length!==15)return toast("IMEI phải đủ 15 số, đang có "+q.im.length,1);if(q.im&&q.im!==p.im&&!khoLuhn(q.im)&&!await hoi("IMEI này sai số kiểm tra, có thể gõ nhầm. Vẫn lưu?",{nut:"Vẫn lưu"}))return;}
    const r=await khoLuu(q);await khoGiaWeb(r);
    if(!$(".toast.err.on"))toast("Đã lưu");const m=$("#main"),y=m.scrollTop;khoUi.xem?khoXem():khoVe();m.scrollTop=y;
  }catch(er){toast(er.message,1);}}
/* đổi giá định bán mà máy đang đăng: hỏi rồi mới đổi giá khách thấy */
/* Kho và tin đăng web là một máy: sửa ở kho thì tin web đổi theo (giá, màu, pin, ngoại hình, IMEI, SN) */
async function khoGiaWeb(q){const w=khoWeb(q);if(q.tt==="ban"||!w||w.ban)return;
  const tt={...(w.tt||{})},y={...w};let doi=[];
  if(q.gb>0&&q.gb!==w.p){y.p=q.gb;doi.push("giá");}
  if(q.mau&&q.mau!==w.mau){y.mau=q.mau;doi.push("màu");}
  if(q.pin&&q.pin!==String(tt.pin||"")){tt.pin=q.pin;doi.push("pin");}
  if(q.ngoai&&q.ngoai!==(tt.ngoai||"")){tt.ngoai=q.ngoai;doi.push("ngoại hình");}
  if(q.im&&q.im!==(w.im||"")){y.im=q.im;doi.push("IMEI");}
  if(q.sn&&q.sn!==(w.sn||"")){y.sn=q.sn;doi.push("SN");}
  if(!doi.length)return;y.tt=tt;y.sts=Date.now();
  MM.may=MM.may.map(x=>x.id===w.id?y:x);try{await mmLuu("kho đổi "+doi.join(", ")+" "+w.n);toast("Đã đổi luôn trên web: "+doi.join(", "));}catch(er){toast("Kho đã lưu, tin web chưa đổi: "+er.message,1);}}

/* ---------- Quét IMEI ---------- */
/* dùng chung cho Kho máy, Đăng máy, Bảo hành: đọc một hoặc nhiều ảnh của cùng một máy, trả {imei,sn,co:{b,n,a},t,tra}
   tra = thông tin máy này tiệm từng ghi (kho, bán máy, bảo hành). Chỉ nhận số sê-ri có nhãn hoặc mã vạch. ngo = IMEI đọc chưa chắc; co2 = những chỗ đã ghi máy này */
/* nạp bộ đọc IMEI một lần; gọi ngay lúc bấm nút chụp để bộ đọc chữ sẵn sàng trong lúc chọn ảnh */
let khoQuetP=null;
const khoNapQuet=()=>khoQuetP||(khoQuetP=new Promise((ok,no)=>{if(window.bhMau)return ok();const s=document.createElement("script");s.src="/quan-tri/quet.js?v=10";s.onload=ok;s.onerror=()=>{khoQuetP=null;no(new Error("Không tải được bộ đọc"));};document.head.appendChild(s);}));
const khoNapTruoc=()=>{khoNapQuet().then(()=>window.bhNapTruoc&&window.bhNapTruoc()).catch(()=>{});};
async function khoDocAnh(fs,bao,o={}){await khoNapQuet();
  const r=await window.bhQuetNhieu(Array.isArray(fs)?fs:[fs],bao);
  if(r.lech)throw new Error("các ảnh có IMEI khác nhau ("+r.imei.slice(0,2).join(", ")+"). Mỗi lần chọn ảnh của một máy thôi");
  await mmNap();let L=khoTimTen(r);
  if(L.length>1){const v=await mmSheet("Ảnh có "+L.length+" máy",`<p class="note" style="margin:0">Chọn máy muốn nhập. Muốn chắc thì chụp riêng từng máy.</p><label><span>Máy</span><select data-k="n">${L.map((x,i)=>`<option value="${i}">${esc(x.n)}</option>`).join("")}</select></label>`,"Lấy máy này");
    if(!v)throw new Error("chưa chọn máy nào");L=[L[+v.n]];r.ram="";if(r.dlNhieu)r.dl="";}
  r.co=L[0]||null;
  if(r.dl){const g=r.co&&!/^(iphone|ipad)$/.test(r.co.b);r.t=g&&r.ram?r.ram+"/"+r.dl:r.dl;}
  /* ảnh mặt lưng: đoán màu theo bảng màu của đời máy vừa đọc được, hoặc đời đang chọn sẵn trong phiếu (o.may) */
  const dm=r.co||o.may;if(r.lung.length&&dm?.n){const mo=mmMods(dm.b).find(x=>x.n===dm.n);if(mo?.mau?.length)for(const f of r.lung){const c=await window.bhMau(f,mo.mau.map(x=>[x[0],x[1],x[3]||x[2]]));if(c?.ten){r.mau=c;break;}if(c?.ngo&&!r.mauNgo)r.mauNgo=c.ngo;}}
  if(r.imei[0]||r.sn[0])try{const j=await api({act:"may-tra",im:r.imei[0]||"",sn:r.sn[0]||""});r.tra=j.may;r.co2=j.co;}catch(e){}
  return r;}
/* tìm tên máy có trong danh sách của web: so chữ liền nhau, chịu được lỗi đọc O/0, S/5, I/1. Trả nhiều tên khi ảnh có nhiều máy */
function khoTimTen(r){const R=mmBRS().flatMap(([b])=>mmMods(b).map(x=>({b,n:x.n,a:x.a||""})));
  if(r.may){const o=R.find(x=>mmNorm(x.n)===mmNorm(r.may));return [o||{b:"iphone",n:r.may,a:""}];}
  const lien=s=>mmNorm(s).replace(/ /g,""),nham=s=>s.replace(/o/g,"0").replace(/s/g,"5").replace(/[il]/g,"1"),ds=R.filter(x=>x.b!=="iphone"&&/\d/.test(x.n)&&lien(x.n).length>5&&/^(galaxy|oppo|vivo|redmi|xiaomi|realme|poco|ipad|honor|huawei|nokia|pixel|oneplus|sony|xperia|tecno|infinix|asus|rog|nubia|motorola|moto)/.test(lien(x.n)));
  const ra=[],xet=[s=>s,nham].map(doi=>[doi,ds.map(x=>[doi(lien(x.n)),x]).sort((a,b)=>b[0].length-a[0].length)]);
  for(const d of String(r.chu||"").split("\n"))for(const [doi,M] of xet){let s=doi(lien(d)),co=0;if(s.length<5)break;
      for(let k=0;k<4;k++){const h=M.find(([t])=>s.includes(t));if(!h)break;const cung=M.filter(([t])=>t===h[0]);s=s.replace(h[0],"|");co=1;if(cung.length===1&&!ra.some(x=>x.n===h[1].n))ra.push(h[1]);}
      if(co)break;}
  return ra;}
const khoTimThay=r=>!!(r.imei[0]||r.sn[0]||r.co||r.mau);
const khoMauTin=r=>r.mau?" Màu đoán theo ảnh lưng, anh xem lại.":r.mauNgo?` Màu chưa chắc: ${r.mauNgo.join(" hay ")}, anh chọn giúp.`:"";
/* điền kết quả quét vào máy p, trả về danh sách món đã điền. Không ghi đè tên máy, dung lượng đã có */
function khoDien(p,r){const da=[];
  if(r.imei[0]){p.im=r.imei[0];da.push("IMEI "+p.im);}
  if(r.sn[0]){p.sn=r.sn[0];da.push("SN "+p.sn);}
  const tra=r.tra;if(tra){if(tra.im&&!p.im){p.im=tra.im;da.push("IMEI "+p.im);}if(tra.sn&&!p.sn)p.sn=tra.sn;}
  if(!p.n){let co=r.co;if(!co&&tra?.n)co={b:tra.b||"iphone",n:tra.n,a:tra.a||""};
    /* 8 số đầu IMEI là mã đời máy: tiệm từng nhập máy cùng mã thì lấy tên đó */
    if(!co&&p.im){const c=khoUi.ds.find(x=>!x.xoa&&x.n&&x.im&&x.im.slice(0,8)===p.im.slice(0,8));if(c)co={b:c.b,n:c.n,a:c.a||""};}
    if(co){Object.assign(p,co);da.push(co.n);}}
  if(r.t&&!p.t){p.t=r.t;da.push(r.t);}
  if(tra&&mmNorm(tra.n)===mmNorm(p.n))for(const k of ["t","mau","ma"])if(!p[k]&&tra[k])p[k]=tra[k];
  if(r.mau&&!p.mau){p.mau=r.mau.ten;p.ma=r.mau.ma;da.push("màu "+p.mau);}
  return da;}
async function khoQuetMoi(f){const n=$("#khoQ"),tt=$("#khoTT"),bao=t=>{tt.className="kho-tt";tt.textContent=t;};n.disabled=true;bao("Đang mở ảnh…");
  try{const r=await khoDocAnh(f,bao);if(ui.sec!=="kho"||khoUi.sua||khoUi.xem||!$("#khoQ"))return;
    const im=r.imei[0],sn=r.sn[0];
    if(!khoTimThay(r)){tt.className="kho-tt loi";tt.textContent="Chưa thấy IMEI, số sê-ri hay tên máy. Chụp gần cho rõ, hoặc bấm Nhập tay.";return;}
    if(!im&&!sn){const moi=khoTrong({}),da=khoDien(moi,r);khoUi.cho=[];for(const x of f)try{khoUi.cho.push({...await bhNen(x),l:"may"});}catch(e){}
      return khoMoi(moi,"Đọc được "+da.join(", ")+". "+khoMauTin(r)+" Ảnh không có IMEI: bấm *#06# trên máy rồi chụp thêm ở nút bên dưới, hoặc bấm Lưu vào kho luôn.",1);}
    const c=khoTrungMay(im,sn,0)||(r.tra?.im?khoCon().find(p=>p.im===r.tra.im):null);
    if(c)return khoMoCu(c);
    const cu=im&&khoUi.ds.find(p=>!p.xoa&&p.tt==="ban"&&p.im===im);
    if(cu&&!await hoi(`Máy này tiệm bán ngày ${bhNgDep(cu.bn.ngay)}${cu.bn.ten?" cho "+cu.bn.ten:""}. Nhập lại vào kho hay mở lần bán cũ?`,{nut:"Nhập lại",thoi:"Mở lần bán cũ"}))return khoXemMo(cu.id);
    const moi=khoTrong({});const da=khoDien(moi,r);if(cu&&!moi.n)Object.assign(moi,{b:cu.b,n:cu.n,t:cu.t,mau:cu.mau,a:cu.a,ma:cu.ma});
    if(r.ngo){khoUi.cho=[];for(const x of f)try{khoUi.cho.push({...await bhNen(x),l:r.lung.includes(x)?"may":"imei"});}catch(e){}return khoMoi(moi,"Đọc được "+da.join(", ")+". "+KHO_NGO+" Đúng thì bấm Lưu vào kho.",1);}
    bao("Đang lưu vào kho…");const p=await khoLuu(moi);let loiAnh="";
    try{for(const x of f)await khoLenAnh(p,await bhNen(x),r.lung.includes(x)?"may":"imei");}catch(er){loiAnh=" Ảnh chưa lưu được: "+er.message+".";}
    khoMo(p.id,(cu?"Máy này tiệm từng bán ngày "+bhNgDep(cu.bn.ngay)+", nay nhập lại. ":"")+"Đã lưu vào kho: "+da.join(", ")+"."+loiAnh+khoMauTin(r)+(im?"":p.im?"":" Anh đối chiếu lại số sê-ri, có ảnh IMEI thì chụp thêm ở nút bên dưới.")+(p.tt==="tk"?" Đang ghi vào mục Thống kê.":" Chỉ cần ghi thêm giá."));
  }catch(er){if($("#khoTT")){tt.className="kho-tt loi";tt.textContent="Lỗi: "+er.message;}}
  finally{n.disabled=false;}}

/* ---------- Nhập, sửa một máy ---------- */
const khoTrong=o=>Object.assign({l:"99",b:"iphone",n:"",t:"",mau:"",ma:"",a:"",im:"",sn:"",pin:"",ngoai:"",ghi:"",ngn:hnay(),nguon:"",nsdt:"",gn:null,gb:null,lk:[],tt:khoUi.vao,anh:[]},o);
/* bản đang sửa giữ ô tiền dạng chữ (gnT, gbT, lk[].pT) cho tới lúc lưu */
const khoMoBan=p=>{const f=clone(p);f.gnT=p.gn===0?"0":vndO(p.gn);f.gbT=vndO(p.gb);f.lk=(f.lk||[]).map(x=>({...x,pT:vndO(x.p)}));if(f.bn){f.bnT=vndO(f.bn.p);f.noT=vndO(f.bn.no);}return f;};
function khoMoi(o,tin,giuAnh){if(!giuAnh)khoUi.cho=[];khoUi.sua=khoMoBan(khoTrong(o));khoUi.xem=0;khoUi.ct=false;khoUi.tin=tin||"";khoForm();khoCuon();}
function khoMo(id,tin){const p=khoUi.ds.find(x=>x.id===id);if(!p)return;khoUi.cho=[];khoUi.sua=khoMoBan(p);khoUi.tin=tin||"";khoUi.ct=!!khoUi.xem;khoForm();khoCuon();}
const khoDoiF=f=>JSON.stringify([f.l,f.b,f.n,f.t,f.mau,f.im,f.sn,f.pin,f.ngoai,f.ghi,f.ngn,f.nguon,f.nsdt,f.gnT,f.gbT,f.lk,f.tt,f.bn,f.bnT,f.noT]);
function khoForm(){const f=khoUi.sua,moi=!f.id,gbCu=khoP(f.gb),m=$("#main"),ban=f.tt==="ban";if(khoUi.gocId!==(f.id||"m")||!khoUi.goc){khoUi.gocId=f.id||"m";khoUi.goc=khoDoiF(f);}
  const mods=mmMods(f.b),mo=mods.find(x=>x.n===f.n);if(f.n&&!mo)f.tay=true;if(mo){f.tay=false;f.a=mo.a||"";}else f.a="";
  const dls=mmDLs(f.b,f.n,mo?.c),mauL=mo?.mau||[];if(mo){const c=mauL.find(x=>x[1]===f.mau);f.ma=c?c[0]:"";}
  const op=(v,n,s)=>`<option value="${esc(v)}"${s?" selected":""}>${esc(n)}</option>`,o=(k,lb,x="")=>`<label><span>${lb}</span><input data-f="${k}" value="${esc(f[k]||"")}" autocomplete="off" ${x}></label>`;
  const y=m.scrollTop;
  m.innerHTML=`<div class="pg kho${khoUi.an?" kho-an":""}"><button class="mm-lui" data-lui="1">‹ ${khoUi.xem?"Xem máy":"Kho máy"}</button><div class="kho-dau"><h2>${moi?"Nhập máy vào kho":esc(khoTen(f))}</h2></div>
  ${khoUi.tin?`<small class="kho-tt ok">${esc(khoUi.tin)}</small>`:""}
  <div class="kho-tinh" id="khoTinh"></div>
  <div class="kho-o mm-f">
   <div><button type="button" class="bh-quet" id="khoFQ" style="margin:0">${SV.cam}Chụp để tự điền${f.im?" thêm":""}</button><input type="file" accept="image/*" multiple id="khoFF" hidden><small class="kho-tt" id="khoFT" style="margin:0"></small></div>
   <div class="mm-2">${ban?o("gnT","Giá nhập",'data-tien inputmode="numeric" placeholder="Ví dụ 8.500.000"')+o("bnT","Giá bán thật",'data-tien inputmode="numeric" placeholder="Ví dụ 9.900.000"'):o("gnT","Giá nhập",'data-tien inputmode="numeric" placeholder="Ví dụ 8.500.000"')+(f.tt==="tk"?"<span></span>":o("gbT","Giá định bán",'data-tien inputmode="numeric" placeholder="Ví dụ 9.900.000"'))}</div>
   ${ban?`<div class="mm-2">${o("noT","Khách còn nợ",'data-tien inputmode="numeric" placeholder="Trả đủ thì trống"')}<label><span>Ngày bán</span><input data-bn="ngay" type="date" value="${esc(f.bn.ngay)}"></label></div>
   <div class="mm-2"><label><span>Tên khách</span><input data-bn="ten" value="${esc(f.bn.ten)}" autocomplete="off"></label><label><span>Số điện thoại</span><input data-bn="sdt" inputmode="tel" value="${esc(f.bn.sdt)}" autocomplete="off"></label></div>
   <label><span>Ghi chú lúc bán</span><input data-bn="ghi" value="${esc(f.bn.ghi)}" autocomplete="off"></label>`
   :`<div><div class="mm-seg">${[["con","Để bán"],["sua","Đang sửa"]].map(([k,n])=>`<button type="button" data-tt="${k}" aria-pressed="${f.tt===k}" style="padding:10px 4px">${n}</button>`).join("")}</div></div>`}
   <div class="mm-2"><label><span>Hãng</span><select data-s="b">${mmBRS().map(([v,n])=>op(v,n,v===f.b)).join("")}</select></label><label><span>Đời máy</span><select data-s="n">${f.n||f.tay?"":op("","Chọn đời máy",1)}${mods.map(x=>op(x.n,x.n,!f.tay&&x.n===f.n)).join("")}${op("__tay","Máy khác, gõ tên…",f.tay)}</select></label></div>
   ${f.tay?o("n","Tên máy",'placeholder="Ví dụ iPhone 14 Pro Max"'):""}
   <div class="mm-2"><label><span>Dung lượng</span><select data-s="t">${op("","Chưa ghi",!f.t)}${[...new Set([...dls,f.t])].filter(Boolean).map(x=>op(x,x,x===f.t)).join("")}${op("__khac","Khác…")}</select></label>
    <label><span>Màu</span><select data-s="mau">${op("","Chưa ghi",!f.mau)}${mauL.map(x=>op(x[1],x[1],x[1]===f.mau)).join("")}${f.mau&&!mauL.some(x=>x[1]===f.mau)?op(f.mau,f.mau,1):""}${op("__khac","Màu khác…")}</select></label></div></div>
  <details class="kho-ct"${khoUi.ct?" open":""}><summary>Linh kiện, IMEI, tình trạng, ảnh</summary>
  <div class="kho-o mm-f"><div><h3>Linh kiện đã thay, chi phí</h3><div id="khoLk"></div><div class="bh-chip" id="khoLkC">${KHO_LK.map(x=>`<button type="button" data-lt="${x}">＋ ${x}</button>`).join("")}<button type="button" data-lt="">＋ Khác</button></div></div></div>
  <div class="kho-o mm-f">
   <div class="mm-2">${o("im","IMEI",'inputmode="numeric" maxlength="20" placeholder="15 số"')}${o("sn","Số SN",'placeholder="Không bắt buộc"')}</div>
   <div class="mm-2">${o("pin","Pin còn (%)",'inputmode="numeric" placeholder="92"')}<label><span>Loại</span><select data-s="l">${KHO_LOAI.map(([v,n])=>op(v,n,v===f.l)).join("")}</select></label></div>
   <div><span class="lb">Ngoại hình (không bắt buộc)</span>${mmNgoaiNut(f.ngoai)}</div></div>
  <div class="kho-o mm-f"><div class="mm-2">${o("ngn","Ngày nhập",'type="date"')}${o("nguon","Mua của ai",'placeholder="Tên khách, mối"')}</div>
   ${o("nsdt","Số điện thoại người bán",'inputmode="tel" placeholder="Không bắt buộc"')}
   <label><span>Ghi chú</span><textarea data-f="ghi" placeholder="Ví dụ máy thay màn, còn hộp">${esc(f.ghi)}</textarea></label></div>
  <div class="kho-o"><h3>Ảnh máy</h3><div class="kho-anh" id="khoAnh"></div></div></details>
  <div class="mm-luu"><button class="btn sec" data-lui="1">Thôi</button><button class="btn" id="khoOk">${moi?"Lưu vào kho":"Lưu"}</button></div></div>`;
  $(".kho-ct").ontoggle=e=>{khoUi.ct=e.target.open;};
  m.scrollTop=y;const F=m.firstElementChild,tinh=()=>{const lk=f.lk.reduce((s,x)=>s+(khoP(x.pT)||0),0),gn=khoP(f.gnT),b=f.tt==="tk"?null:khoP(ban?f.bnT:f.gbT),von=(gn||0)+lk,loi=gn==null||Number.isNaN(gn)||!(b>0)?null:b-von,t=Math.max(von,b||0,1);
    $("#khoTinh").innerHTML=`<div class="d"><span>Vốn <b class="tien" style="font-size:15px;color:var(--tx)">${gn==null&&!lk?"–":khoT(von)}</b></span><b class="tien ${khoMau(loi)}">${f.tt==="tk"?"<span>Chỉ thống kê</span>":loi==null?`<span>${gn==null?"Ghi giá nhập":"Ghi giá bán"} để tính lời</span>`:(loi<0?"Lỗ ":"Lời ")+khoT(Math.abs(loi))}</b></div>
     <div class="kho-th"><i style="width:${(gn||0)/t*100}%;background:var(--bl)"></i><i style="width:${lk/t*100}%;background:var(--vg)"></i>${loi>0?`<i style="width:${loi/t*100}%;background:var(--gr)"></i>`:""}</div>
     <div class="kho-cg"><span><i style="background:var(--bl)"></i>Nhập <span class="tien">${khoT(gn||0)}</span></span><span><i style="background:var(--vg)"></i>Linh kiện <span class="tien">${khoT(lk)}</span></span>${f.tt==="tk"?"":`<span><i style="background:var(--gr)"></i>${ban?"Bán":"Định bán"} <span class="tien">${khoT(b||0)}</span></span>`}</div>`;};
  const veLk=()=>{$("#khoLk").innerHTML=f.lk.map((x,i)=>`<div class="kho-lk"><input data-lt="${i}" value="${esc(x.t)}" placeholder="Tên món" autocomplete="off" aria-label="Tên món"><input data-lp="${i}" data-tien inputmode="numeric" value="${esc(x.pT||"")}" placeholder="Giá, 350.000" autocomplete="off" aria-label="Giá món"><button type="button" data-lx="${i}" aria-label="Bỏ món">×</button></div>`).join("");};
  const veAnh=()=>{$("#khoAnh").innerHTML=f.anh.map(x=>`<a href="${khoSrc(x.k)}" target="_blank" rel="noopener"><img src="${khoSrc(x.k)}" alt="" loading="lazy">${x.l==="imei"?"<em>Ảnh IMEI</em>":""}<button type="button" class="x" data-xa="${esc(x.k)}" aria-label="Xoá ảnh"></button></a>`).join("")
    +khoUi.cho.map((x,i)=>`<span><img src="${x.url}" alt=""><em>Chờ lưu</em><button type="button" class="x" data-xc="${i}" aria-label="Bỏ ảnh"></button></span>`).join("")+(f.anh.length+khoUi.cho.length<12?`<label><i>＋</i>Thêm ảnh<input type="file" accept="image/*" multiple id="khoAF"></label>`:"");};
  const themAnh=async(fs,l)=>{fs=fs.slice(0,12-f.anh.length-khoUi.cho.length);let n=0;for(const x of fs){try{const a={...await bhNen(x),l};if(moi)khoUi.cho.push(a);else await khoLenAnh(f,a,l);n++;}catch(er){toast("Ảnh lỗi: "+er.message,1);}}if(khoUi.sua===f)veAnh();return n;};
  /* gom ô chữ thành số rồi lưu; trả về máy đã lưu hoặc null nếu còn thiếu */
  const luu=async()=>{const im=String(f.im||"").replace(/\D/g,""),p={...f,im,gn:khoP(f.gnT),gb:khoP(f.gbT),lk:f.lk.map(x=>({t:x.t,p:khoP(x.pT)??0,ng:x.ng||hnay()}))};if(ban)p.bn={...f.bn,p:khoP(f.bnT),no:khoP(f.noT)||0};
    if([p.gn,p.gb,...p.lk.map(x=>x.p),ban?p.bn.p:0,ban?khoP(f.noT):0].some(Number.isNaN)){toast("Có ô tiền chưa đúng, ghi kiểu 8.500.000, 350.000",1);return null;}
    if(im&&im.length!==15){toast("IMEI phải đủ 15 số, đang có "+im.length,1);return null;}
    if(im&&!khoLuhn(im)&&!await hoi("IMEI này sai số kiểm tra, có thể gõ nhầm. Vẫn lưu?",{nut:"Vẫn lưu"}))return null;
    for(const k of ["gnT","gbT","bnT","noT","tay"])delete p[k];
    /* món linh kiện không IMEI (màn, cam, pin...) thì vào kho linh kiện, không nằm ở Máy */
    if(!p.id&&!ban&&!im&&!String(p.sn||"").trim()&&KHO_LK_TEN.test(p.n||"")){const tv=p.gn==null?null:p.gn+p.lk.reduce((s,x)=>s+(x.p||0),0);
      await api({act:"kho-lk-luu",r:[{t:[p.n,p.t,p.mau].filter(Boolean).join(" "),sl:1,tv,ngay:p.ngn||hnay(),ng:"tay",nguon:p.nguon||"",ghi:p.ghi||"",x:[]}]});
      await khoNap();khoUi.sua=null;khoUi.cho=[];khoUi.goc="";khoUi.kt="lk";localStorage.setItem("khoKt","lk");khoVe();khoCuon();toast("Món này không có IMEI nên đã vào Linh kiện");return null;}
    const q=await khoLuu(p);const loiA=[];for(const a of khoUi.cho.splice(0)){try{await khoLenAnh(q,a,a.l);}catch(er){loiA.push(er.message);}}
    if(loiA.length)toast("Đã lưu máy, "+loiA.length+" ảnh chưa lưu được: "+loiA[0],1);return q;};
  const ve=()=>{khoUi.sua=null;khoUi.cho=[];khoUi.goc="";khoUi.xem?khoXem():khoVe();khoCuon();},doi=()=>khoDoiF(f)!==khoUi.goc||khoUi.cho.length;
  tinh();veLk();veAnh();
  $("#khoFQ").onclick=()=>$("#khoFF").click();
  $("#khoFF").onchange=async e=>{const fl=[...e.target.files].slice(0,6);e.target.value="";if(!fl.length)return;const tt=$("#khoFT"),n=$("#khoFQ"),bao=t=>{tt.className="kho-tt";tt.textContent=t;};n.disabled=true;
    try{const r=await khoDocAnh(fl,bao,{may:f});if(khoUi.sua!==f)return;const im=r.imei[0],tr=khoTrungMay(im,r.sn[0],f.id);
      if(tr){if(!await khoHoiCu(tr.id)){tt.className="kho-tt loi";tt.textContent="Chưa điền: máy này đang có trong kho, "+khoTen(tr)+".";}return;}
      if(im&&f.im&&f.im!==im&&!await hoi(`Đổi IMEI ${f.im} thành ${im}?`,{nut:"Đổi"}))return;
      const da=khoDien(f,r);if(da.length){const lg=fl.filter(x=>r.lung.includes(x)),kh=fl.filter(x=>!r.lung.includes(x));if(kh.length)await themAnh(kh,"imei");if(lg.length)await themAnh(lg,"may");khoUi.tin="Đã điền "+da.join(", ")+"."+(r.ngo?" "+KHO_NGO:"")+khoMauTin(r)+" Kiểm tra lại rồi bấm Lưu.";khoForm();}
      else{tt.className="kho-tt loi";tt.textContent="Chưa thấy IMEI, số sê-ri hay tên máy mới. Chụp gần cho rõ, hoặc gõ tay.";}
    }catch(er){tt.className="kho-tt loi";tt.textContent="Lỗi: "+er.message;}finally{n.disabled=false;}};
  m.oninput=e=>{const t=e.target,d=t.dataset;if(d.f)f[d.f]=t.value;else if(d.bn)f.bn[d.bn]=t.value;else if(d.lp!=null)f.lk[+d.lp].pT=t.value;else if(d.lt!=null&&t.tagName==="INPUT")f.lk[+d.lt].t=t.value;else return;tinh();};
  m.onchange=async e=>{const t=e.target,k=t.dataset.s;if(t.id==="khoAF"){const fs=[...t.files],lb=t.closest("label");if(lb)lb.firstChild.textContent="…";const n=await themAnh(fs,"may");if(n&&!moi)toast("Đã lưu "+n+" ảnh");return;}
    if((t.dataset.f==="im"||t.dataset.f==="sn")&&!ban){const im=String(f.im||"").replace(/\D/g,""),c=khoTrungMay(im.length===15?im:"",String(f.sn||"").trim().toUpperCase(),f.id);if(c)await khoHoiCu(c.id);return;}
    if(!k)return;let v=t.value;
    if(v==="__khac"){v=await hoi(k==="t"?"Dung lượng, ví dụ 256GB":"Tên màu",{nhap:f[k]});if(v==null)v=f[k];v=v.trim();}
    if(k==="b")Object.assign(f,{b:v,n:"",t:"",mau:"",tay:false});else if(k==="n"){if(v==="__tay")Object.assign(f,{tay:true,n:""});else Object.assign(f,{tay:false,n:v,mau:""});}else f[k]=v;
    khoForm();};
  m.onclick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.lui){if(doi()&&!await hoi("Có thay đổi chưa lưu. Bỏ qua?"))return;return ve();}
    if(d.ng){f.ngoai=await mmNgoaiBam(d.ng,f.ngoai);return khoForm();}
    if(d.tt){f.tt=d.tt;return khoForm();}
    if(d.lt!=null){f.lk.push({t:d.lt,p:0,pT:"",ng:hnay()});veLk();const L=$("#khoLk").querySelectorAll(d.lt?"[data-lp]":"[data-lt]");L[L.length-1].focus();return;}
    if(d.lx!=null){f.lk.splice(+d.lx,1);veLk();return tinh();}
    if(d.xc!=null){khoUi.cho.splice(+d.xc,1);return veAnh();}
    if(d.xa){e.preventDefault();if(!await hoi("Xoá ảnh này?"))return;try{const j=await api({act:"kho-anh",id:f.id,k:d.xa,xoa:1});f.anh=j.anh;const z=khoUi.ds.find(x=>x.id===f.id);if(z)z.anh=j.anh;veAnh();}catch(er){toast(er.message,1);}return;}
    if(b.id!=="khoOk")return;
    b.disabled=true;
    try{const q=await luu();if(!q){b.disabled=false;return;}await khoGiaWeb(q);
      khoUi.loc=q.tt;if(!$(".toast.err.on"))toast("Đã lưu "+khoTen(q));ve();
    }catch(er){toast(er.message,1);b.disabled=false;}};}
const KHO_LK_TEN=/^\s*(màn|man hinh|cảm ứng|cam|camera|pin|main|bo mạch|vỏ|sườn|kính|mặt kính|mặt lưng|lưng|nắp lưng|face ?id|loa|sạc|chân sạc|cụm sạc|cáp|ic\b|flex|khay sim|nút|phím|rung|mic|ổ cứng|ram|chip|anten|ron|jack)/i;
const khoLuhn=s=>{let t=0;for(let i=0;i<15;i++){let d=+s[14-i];if(i%2){d*=2;if(d>9)d-=9;}t+=d;}return t%10===0;};
async function khoThemLk(p){const v=await mmSheet("Thêm linh kiện",`<p class="note" style="margin:0">${esc(khoTen(p))}. Tiền linh kiện cộng vào vốn của máy.</p><label><span>Món</span><input data-k="t" list="khoLkL" placeholder="Ví dụ Pin" autocomplete="off"></label><datalist id="khoLkL">${KHO_LK.map(x=>`<option value="${x}">`).join("")}</datalist><label><span>Giá</span><input data-k="p" data-tien inputmode="numeric" placeholder="Ví dụ 350.000" autocomplete="off"></label>`,"Thêm");
  if(!v)return;const g=khoP(v.p);if(!v.t.trim()||!(g>=0))return toast("Ghi tên món và giá, ví dụ 350.000",1);
  try{await khoLuu({...p,lk:[...(p.lk||[]),{t:v.t.trim(),p:g,ng:hnay()}]});toast("Đã cộng "+khoT(g)+" vào vốn");khoUi.xem?khoXem():khoVe();}catch(er){toast(er.message,1);}}
async function khoBan(p){const w=khoWeb(p),tren=w&&!w.ban,coBh=duoc("bh"),g=tren?w.giu||{}:{},von=khoVon(p);
  const v=await mmSheet("Bán máy này",`<p class="note" style="margin:0">${esc(khoTen(p))}${von!=null&&!khoUi.an?" · vốn "+khoT(von):""}</p>
   ${p.gn==null?`<label><span>Giá nhập (vốn) máy này</span><input data-k="gn" data-tien inputmode="numeric" placeholder="Bắt buộc, ví dụ 7.500.000" autocomplete="off"></label>`:""}${coMa(p.im,p.sn)?"":maHaiO(p.im,p.sn)}<div class="mm-2"><label><span>Giá bán thật</span><input data-k="p" data-tien inputmode="numeric" value="${esc(vndO(p.gb))}" placeholder="Ví dụ 9.900.000" autocomplete="off"></label><label><span>Ngày bán</span><input data-k="ngay" type="date" value="${hnay()}"></label></div>
   <div class="mm-2"><label><span>Số điện thoại khách</span><input data-k="sdt" inputmode="tel" value="${esc(g.sdt||"")}" placeholder="Không bắt buộc" autocomplete="off"></label><label><span>Tên khách</span><input data-k="ten" value="${esc(g.ten||"")}" placeholder="Không bắt buộc" autocomplete="off"></label></div>
   <label><span>Khách còn nợ</span><input data-k="no" data-tien inputmode="numeric" placeholder="Trả đủ thì để trống" autocomplete="off"></label><label><span>Ghi chú</span><input data-k="ghi" placeholder="Ví dụ tặng ốp" autocomplete="off"></label>
   ${tren?`<button type="button" class="mm-bat" data-bat="web" aria-pressed="true"><i></i>Gỡ máy này khỏi web, chuyển sang Đã bán</button>`:""}${coBh?`<button type="button" class="mm-bat" data-bat="bh" aria-pressed="true"><i></i>Làm phiếu bảo hành luôn</button>`:""}`,"Xác nhận đã bán");
  if(!v)return;const gia=khoP(v.p),no=khoP(v.no)??0;if(!(gia>0)||Number.isNaN(no))return toast("Số tiền chưa đúng, ví dụ 9.900.000",1);
  if("gn" in v){const gn=khoP(v.gn);if(gn==null||Number.isNaN(gn))return toast("Ghi giá nhập máy này để biết lời, ví dụ 7.500.000",1);p={...p,gn};}
  if("imei" in v){const im=String(v.imei).replace(/\D/g,""),sn=String(v.sn).trim().toUpperCase();if(im&&im.length!==15||!coMa(im,sn))return toast(THIEU_MA,1);p={...p,im,sn};}
  let q;try{q=await khoLuu({...p,tt:"ban",bn:{p:gia,ngay:v.ngay||hnay(),ten:v.ten.trim(),sdt:soK(v.sdt),ghi:v.ghi.trim(),no}});}catch(er){return toast(er.message,1);}
  if(v.web){const bn={p:gia,ngay:q.bn.ngay,ts:Date.now(),sdt:q.bn.sdt,ten:q.bn.ten,imei:q.im,ghi:q.bn.ghi};if(g.coc)bn.coc=g.coc;if(no)bn.no=no;
    MM.may=MM.may.map(x=>{if(x.id!==w.id)return x;const y={...x,ban:true,an:false,bn};if(!y.sn&&q.sn)y.sn=q.sn;delete y.giu;return y;});
    try{await mmLuu("đã bán "+w.n);}catch(er){khoUi.loc="ban";khoVe();return toast("Đã ghi bán trong kho, nhưng chưa gỡ được khỏi web: "+er.message,1);}}
  const loi=khoLoi(q);if(v.bh)return khoBh(q);khoUi.loc="ban";khoVe();toast("Đã bán "+khoTen(q)+(loi!=null&&!khoUi.an?(loi<0?", lỗ ":", lời ")+khoT(Math.abs(loi)):""));}
const khoMoBh=async id=>{try{const L=(await api({act:"bh-xuat"})).ds,r=L.find(x=>x.id===id);if(!r)throw new Error("Không thấy phiếu");const j=await api({act:"bh-ds",q:r.imei||r.sn||r.sdt});khoUi.sua=null;khoUi.cho=[];bhUi.sua=null;bhUi.xem=j.ds.find(x=>x.id===id)||r;ui.sec="bh";render();}catch(e){toast(e.message,1);}};
/* đã có phiếu của lần bán này thì mở phiếu đó, không làm trùng */
const khoBh=p=>{const co=p.bn&&khoBhDs(p).find(r=>r.loai==="ban"&&!r.huy&&r.ngay===p.bn.ngay);return co?khoMoBh(co.id):khoBhMoi(p);};
const khoBhMoi=p=>mmBh({n:p.n,t:p.t,mau:p.mau,l:p.l==="cu"?"cu":"99",im:p.im,tt:p.l==="moi"?{bh:"12 tháng"}:{}},{...p.bn,imei:p.im,sn:p.sn});
function khoLenWeb(p){const w=khoWeb(p);khoUi.sua=null;ui.sec="mua";ui.mt="may";
  if(w&&!w.ban){ui.mmF=w.id;ui.mmN=null;}
  else{ui.mmF="moi";ui.mmN={kho:p.id,l:p.l==="cu"||p.l==="xac"?"cu":"99",b:p.b,n:p.n,t:p.t,mau:p.mau,ma:p.ma,a:p.a,im:p.im,anh:[],ptxt:vndO(p.gb),tay:!mmMods(p.b).some(x=>x.n===p.n),tt:{pin:p.pin,ngoai:p.ngoai||"",pk:"Máy + cáp sạc",bh:"1 tháng",ghi:""}};toast("Chọn ảnh cho khách xem rồi bấm Đăng lên web");}
  render();}

/* ---------- Lịch sử một máy theo IMEI, SN: kho, web, sửa, bảo hành ---------- */
const MLS_IC=k=>({nhap:SV.xuong,web:SV.web,ban:"✓",tra:"↩",sua:SV.sua,bh:SV.khien,ra:SV.chinh})[k];
async function mayLsMo(im,sn){let j;try{j=await api({act:"may-ls",im:String(im||"").replace(/\D/g,"").slice(0,15),sn:String(sn||"").replace(/\s/g,"").toUpperCase()});}catch(e){return toast(e.message,1);}
  if(!j.ls.length&&!j.canh.length)return toast("Chưa thấy máy này ở kho, web hay phiếu nào");
  const an=typeof khoUi!=="undefined"&&khoUi.an,T=v=>v==null?"":an?"•••":khoT(v),chu=laChu();
  const v=await mmSheet("Lịch sử máy",`<input type="hidden" data-k="go" value=""><p class="note" style="margin:0 0 6px">${esc(j.ten||"Máy")}${j.im.length?" · IMEI "+j.im.map(esc).join(", "):""}${j.sn.length?" · SN "+j.sn.map(esc).join(", "):""}</p>
   ${j.canh.map(c=>`<div class="kho-bao" style="margin:0 0 8px">${esc(c)}</div>`).join("")}
   <div class="mls">${j.ls.map(e=>{const go=chu&&(e.kho?"k"+e.kho:e.bh?"b"+e.bh:"");return `<${go?`button type="button" data-go="${go}"`:"div"} class="mls-d mls-${e.k}"><i>${MLS_IC(e.k)||"•"}</i><span><b>${esc(e.t)}</b><small>${esc([e.ngay?bhNgDep(e.ngay):"",e.ct].filter(Boolean).join(" · "))}</small></span><em>${T(e.p)}${e.loi!=null&&!an?`<small class="${khoMau(e.loi)}">${e.loi<0?"lỗ ":"lời "}${khoT(Math.abs(e.loi))}</small>`:""}</em></${go?"button":"div"}>`;}).join("")}</div>`,"Đóng");
  if(!v||!v.go)return;const id=+v.go.slice(1);
  if(v.go[0]==="k"){if(khoUi.ds?.some(x=>x.id===id))return khoXemMo(id);khoUi.sua=null;khoUi.moXem=id;khoUi.kt="may";ui.sec="kho";render();}else khoMoBh(id);}
document.addEventListener("click",e=>{const b=e.target.closest(".mls [data-go]");if(!b)return;const h=b.closest(".mm-sh");h.querySelector("[data-k=go]").value=b.dataset.go;h.querySelector("[data-ok]").click();},true);
/* ---------- Excel, Google Sheet ---------- */
function khoWb(X,{ds=khoUi.ds,bh=null,may=null,tc=khoUi.tc||[],lk:LKD=khoUi.lk||[]}={}){const phieu=bh||khoUi.bh||[];const L=ds.filter(p=>!p.xoa),D=v=>v==null?"":v*1000,N=s=>bhNgDep(s||""),lk=p=>(p.lk||[]).map(x=>x.t+(x.p?" "+khoT(x.p):"")).join(", "),wb=X.utils.book_new();
  const them=(ten,dau,dong,tien,rong)=>{const ws=X.utils.aoa_to_sheet([dau,...dong]);ws["!cols"]=rong.map(w=>({wch:w}));
    for(let r=1;r<=dong.length;r++)for(let c=0;c<dau.length;c++){const o=ws[X.utils.encode_cell({r,c})];if(o)o.z=tien.includes(c)?"#,##0":o.t==="s"?"@":o.z;}
    if(dong.length)ws["!autofilter"]={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:dong.length,c:dau.length-1}})};X.utils.book_append_sheet(wb,ws,ten);};
  const con=L.filter(p=>p.tt!=="ban"&&p.tt!=="tk"&&p.tt!=="ra"),tk=L.filter(p=>p.tt==="tk"),ban=L.filter(p=>p.tt==="ban").sort((a,b)=>(b.bn.ngay||"").localeCompare(a.bn.ngay||""));
  const tren=p=>{const u=(may||[]).find(u=>!u.ban&&(p.mm&&u.id===p.mm||p.im&&u.im===p.im));return u?(u.giu?"Khách giữ":u.an?"Đang ẩn":"Đang bán"):"";};
  them("Tồn kho",["IMEI","Tên máy","Dung lượng","Màu","Pin %","Giá nhập","Linh kiện","Tiền linh kiện","Vốn","Giá định bán","Lời dự kiến","Trạng thái","Trên web","Ngày nhập","Tồn (ngày)","Mua của ai","SĐT người bán","SN","Ngoại hình","Ghi chú"],
    con.sort((a,b)=>(a.ngn||"").localeCompare(b.ngn||"")).map(p=>[p.im,p.n,p.t,p.mau,p.pin,D(p.gn),lk(p),D(khoLk(p)),D(khoVon(p)),D(p.gb),D(khoLoi(p)),p.tt==="sua"?"Đang sửa":p.gn==null?"Còn hàng, chưa ghi giá nhập":"Còn hàng",tren(p),N(p.ngn),khoNgay(p)??"",p.nguon,p.nsdt,p.sn,p.ngoai,p.ghi]),[5,7,8,9,10],[18,22,11,14,7,13,30,13,13,13,13,16,11,12,10,18,14,15,20,30]);
  {const LK=LKD.map(x=>{const c=lkCon(x);return [x.t,x.sl,c.sl,D(x.tv),D(c.v),N(x.ngay),x.ng==="ra"?"Rã máy":x.ng==="tay"?"Nhập lẻ":"Nhập lô",x.nguon||"",x.x.filter(y=>y.k==="ban").reduce((s,y)=>s+y.sl,0),D(x.x.filter(y=>y.k==="ban").reduce((s,y)=>s+(y.p||0),0)),x.x.filter(y=>y.k==="sua").reduce((s,y)=>s+y.sl,0),x.ghi||""];});
   if(LK.length)them("Linh kiện",["Món","Nhập","Còn","Vốn cả món","Vốn còn trong kho","Ngày nhập","Từ đâu","Mua của ai","Đã bán (cái)","Tiền bán","Dùng sửa (cái)","Ghi chú"],LK.sort((a,b)=>b[2]-a[2]),[3,4,9],[28,8,8,14,16,12,10,18,12,13,13,30]);}
  them("Đã bán",["Ngày bán","IMEI","SN","Tên máy","Dung lượng","Màu","Giá bán","Giá nhập","Linh kiện","Tiền linh kiện","Vốn","Lời","Khách còn nợ","Tên khách","SĐT khách","Ngày nhập","Mua của ai","Ghi chú"],
    ban.map(p=>[N(p.bn.ngay),p.im,p.sn,p.n,p.t,p.mau,D(p.bn.p),D(p.gn),lk(p),D(khoLk(p)),D(khoVon(p)),D(khoLoi(p)),D(p.bn.no),p.bn.ten,p.bn.sdt,N(p.ngn),p.nguon,[p.bn.ghi,p.ghi].filter(Boolean).join(" · ")]),[6,7,9,10,11,12],[12,18,15,22,11,14,13,13,30,13,13,13,13,18,14,12,18,30]);
  {const G=L.flatMap(p=>khoLanBan(p).flatMap(b=>(b.gop||[]).map(g=>[N(g.ngay),khoTen(p),b.ten||"",b.sdt||"",D(g.p),D(b.no),p.im,g.ngay]))).sort((a,b)=>b[7].localeCompare(a[7])).map(x=>x.slice(0,7));if(G.length)them("Khách trả nợ",["Ngày trả","Máy","Tên khách","SĐT khách","Đã trả","Còn nợ","IMEI"],G,[4,5],[12,24,18,14,14,14,18]);
   const Q=L.flatMap(p=>(p.ls||[]).map(h=>[N(h.tra),N(h.ngay),khoTen(p),h.ten||"",h.sdt||"",D(h.p),D(h.hoan),p.im]));if(Q.length)them("Khách trả máy",["Ngày trả","Ngày bán","Máy","Tên khách","SĐT khách","Giá bán","Đưa lại khách","IMEI"],Q,[5,6],[12,12,24,18,14,14,14,18]);}
  /* cộng theo tuần, tháng, năm: cùng cách tính với trang Doanh thu */
  const mocs=L.filter(p=>p.tt!=="tk").flatMap(p=>[p.ngn,...khoLanBan(p).flatMap(b=>[b.ngay,b.tra,...(b.gop||[]).map(g=>g.ngay)]),...(p.lk||[]).map(x=>x.ng)]).concat(phieu.filter(r=>r.tien!=null).map(r=>r.ngay),tc.map(x=>x.ngay)).filter(Boolean);
  for(const [k,ten] of [["tuan","Theo tuần"],["thang","Theo tháng"],["nam","Theo năm"]]){const K=new Map();for(const x of mocs){const y=khoKy(k,x);K.set(y.tu,y);}
    them(ten,["Từ ngày","Đến ngày","Máy bán","Phiếu sửa","Thu vào","Thu bán máy","Thu sửa chữa","Thu khác","Khách còn nợ","Khách trả nợ","Lời","Trong đó lời sổ cũ","Vốn bỏ ra","Tiền nhập máy","Tiền linh kiện","Chi khác","Máy nhập","Máy bán thiếu giá nhập","Phiếu chưa ghi tiền"],[...K.values()].sort((a,b)=>b.tu.localeCompare(a.tu)).map(y=>{const t=khoTong(y.tu,y.den,{ds,bh:phieu,tc});return [N(y.tu),N(y.den),t.n,t.nS,D(t.thu),D(t.tB),D(t.tS),D(t.tU),D(t.no),D(t.gop),D(t.loi),D(t.lO),D(t.chi),D(t.nhap),D(t.lk),D(t.khac),t.nN,t.thieu,t.chua.length];}),[4,5,6,7,8,9,10,11,12,13,14,15],[12,12,9,9,15,15,15,13,14,14,15,18,15,15,15,13,9,22,19]);}
  {const D1=[],K=new Map();for(const x of mocs){const y=khoKy("thang",x);K.set(y.tu,y);}
    for(const y of [...K.values()].sort((a,b)=>b.tu.localeCompare(a.tu)))for(const [k,n] of KHO_MG){const t=khoTong(y.tu,y.den,{ds,bh:phieu,tc,mg:k});if(t.co||t.chi)D1.push([y.tu.slice(5,7)+"/"+y.tu.slice(0,4),n,D(t.thu),D(t.chi),D(t.loi)]);}
    them("Theo mảng",["Tháng","Mảng","Thu vào","Bỏ ra","Lời"],D1,[2,3,4],[10,14,15,15,15]);}
  them("Sửa chữa",["Ngày","Máy","Sửa gì","Tên khách","Khách trả","Tiền linh kiện","Lời","IMEI"],phieu.filter(r=>r.tien!=null&&!khoTrung(r,L)).sort((a,b)=>(b.ngay||"").localeCompare(a.ngay||"")).map(r=>[N(r.ngay),r.may||"",r.sua||"",r.ten||"",D(r.tien),D(r.von),D(r.tien-(r.von||0)),r.imei||""]),[4,5,6],[12,24,34,18,13,14,13,18]);
  if(tc.some(x=>x.k==="loi"))them("Sổ lợi nhuận cũ",["Ngày","Việc","Món, ghi chú","Lời"],tc.filter(x=>x.k==="loi").sort((a,b)=>b.ngay.localeCompare(a.ngay)).map(x=>[N(x.ngay),x.t,x.ghi||"",D(x.p)]),[3],[12,18,44,14]);
  them("Thu chi khác",["Ngày","Loại","Việc","Số tiền","Tiền gốc","Ghi chú"],tc.filter(x=>x.k!=="loi").sort((a,b)=>b.ngay.localeCompare(a.ngay)).map(x=>[N(x.ngay),x.k==="thu"?"Thu":"Chi",x.t,D(x.p),D(x.von),x.ghi||""]),[3,4],[12,8,24,14,14,34]);
  them("Thống kê",["Ngày","IMEI","SN","Tên máy","Dung lượng","Màu","Giá nhập","Linh kiện","Tiền linh kiện","Tổng tiền","Người đưa máy","SĐT","Ghi chú"],tk.map(p=>[N(p.ngn),p.im,p.sn,p.n,p.t,p.mau,D(p.gn),lk(p),D(khoLk(p)),D(khoVon(p)),p.nguon,p.nsdt,p.ghi]),[6,8,9],[12,18,15,22,11,14,13,30,13,13,18,14,30]);
  them("Nhập máy",["Ngày nhập","IMEI","SN","Tên máy","Dung lượng","Màu","Giá nhập","Mua của ai","SĐT người bán","Hiện giờ"],L.slice().sort((a,b)=>(b.ngn||"").localeCompare(a.ngn||"")).map(p=>[N(p.ngn),p.im,p.sn,p.n,p.t,p.mau,D(p.gn),p.nguon,p.nsdt,p.tt==="ban"?"Đã bán":p.tt==="sua"?"Đang sửa":p.tt==="tk"?"Thống kê":"Còn hàng"]),[6],[12,18,15,22,11,14,13,18,14,12]);
  if(bh)them("Bảo hành",["Ngày","Loại","Máy","IMEI","SN","Sửa gì / Bán gì","Bảo hành","Hết hạn","Tên khách","SĐT","Ghi chú","Người nhập"],bh.slice().reverse().map(r=>[N(r.ngay),r.loai==="ban"?"Bán":r.loai==="pk"?"Linh kiện, phụ kiện":"Sửa",r.may||"",r.imei||"",r.sn||"",r.sua||"",r.han||"",N(r.het),r.ten||"",r.sdt||"",r.ghi||"",r.ai_tao||""]),[],[12,7,24,18,15,32,12,12,18,14,28,14]);
  if(may)them("Đăng bán web",["Tên máy","Dung lượng","Màu","Loại","Giá đăng","Tình trạng","IMEI","Giá bán thật","Ngày bán","Tên khách","SĐT khách","Người bán","Khách giữ, cọc"],may.map(u=>[u.n||"",u.t||"",u.mau||"",u.l==="cu"?"Thanh lý":"99%",D(u.p),u.ban?"Đã bán":u.giu?"Khách giữ":u.an?"Đang ẩn":"Đang bán",u.im||u.bn?.imei||"",u.ban?D(u.bn?.p):"",u.ban?N(u.bn?.ngay):"",u.bn?.ten||"",u.bn?.sdt||"",u.bn?.ai||"",u.giu?[u.giu.ten,u.giu.sdt,u.giu.coc?"cọc "+khoT(u.giu.coc):""].filter(Boolean).join(" · "):""]),[4,7],[22,11,14,10,13,12,18,13,12,18,14,14,26]);
  return wb;}
let khoHen=0,khoDangGg=false,khoCanGg=false;
/* Lưu kho, bán máy hay phiếu bảo hành xong vài giây thì ghi lại Sheet; mở trang quản trị cũng kiểm tra để ghi bù (vd nhân viên vừa làm). Chỉ chạy với chủ tiệm. */
function khoGgHen(cho=5000){if(THU||!laChu()||AI.tiem)return;clearTimeout(khoHen);khoHen=setTimeout(()=>khoGgGhi().catch(()=>{}),cho);}
async function khoGgGhi(tay){if(khoDangGg){khoCanGg=true;return;}khoDangGg=true;khoCanGg=false;
  try{const x=await api({act:"kho-gg-xem"});if(!tay&&(!x.noi||x.tat||x.moi<=x.ts))return;
    /* mốc giờ lấy trước khi đọc dữ liệu: có ai lưu chen vào giữa thì lần sau vẫn ghi lại */
    const [k,b,m,X]=await Promise.all([api({act:"kho-ds"}),api({act:"bh-xuat"}),api({act:"mm-doc"}),napXlsx()]);
    const j=await api({act:"kho-gg",ts:x.moi,b64:X.write(khoWb(X,{ds:k.ds,bh:b.ds,tc:k.tc,lk:k.lk||[],may:m.mm?.may||[]}),{type:"base64",bookType:"xlsx",compression:true})});khoUi.gg=j.gg;if(tay)toast("Đã ghi sang Google Sheet");}
  catch(e){if(khoUi.gg)khoUi.gg.err=e.message;if(tay)throw e;}finally{khoDangGg=false;khoVeGg();}
  if(khoCanGg)khoGgHen();}
/* nút mở Sheet ngay trong Kho: đã nối thì mở thẳng, chưa nối thì đưa tới chỗ nối Google */
const KHO_GG_IC=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/></svg>`;
function khoGgNut(){const g=khoUi.gg;if(THU||!g)return "";return `<div class="kho-gg2">${g.fid?`<a href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(g.fid)}" target="_blank" rel="noopener" id="khoGgMo">${KHO_GG_IC}Mở Google Sheet</a>`:`<button type="button" data-ggk="1">${KHO_GG_IC}${g.noi?"Tạo Google Sheet":"Nối Google Sheet"}</button>`}</div>`;}
function khoVeGg(){const el=$("#khoGg"),g=khoUi.gg;if(!el||!g)return;
  el.innerHTML=`<div class="kinh kho-gg"><b>Google Sheet</b>${THU?`<p>Bản xem thử không nối Google. Trên trang thật, dữ liệu tự ghi sang một Google Sheet riêng của anh, chỉ để xem.</p>`
   :!g.noi?`<p>Nối Google một lần, từ đó tồn kho, nhập máy, đã bán, lời lãi, bảo hành, máy đăng web tự ghi vào Sheet. Sheet chỉ để xem, sửa trên Sheet không đổi web. Dùng chung quyền Google với mục Sao lưu Drive (Bước 2).</p><button class="btn sm" data-gg="noi">Nối Google</button>`
   :`<p>${g.tat?"Đang tắt tự ghi.":g.err?`<span class="lo">Lần ghi gần nhất lỗi: ${esc(g.err)}</span>`:g.luc?"Cập nhật lúc "+esc(slGio(g.luc))+". Sheet chỉ để xem, web sẽ ghi đè nếu anh sửa trong đó.":"Đã nối Google, bấm Ghi ngay để tạo Sheet."}</p>
    <div class="btns">${g.fid?`<a class="btn sm" href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(g.fid)}" target="_blank" rel="noopener">Mở Sheet</a>`:""}<button class="btn sec sm" data-gg="ghi">Ghi ngay</button><button class="btn sec sm" data-gg="${g.tat?"bat":"tat"}">${g.tat?"Bật tự ghi":"Tắt tự ghi"}</button></div>`}</div>`;}
