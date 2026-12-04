var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-WrxTdU/bundledWorker-0.5870414627019169.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var MAIN = "apple49.id.vn";
var KEY_HASH = "300a8fc09adb2d1cac610bf590e12e9eac61ac66aa231673348145e1c92f2c17";
var TYPES = /* @__PURE__ */ new Set(["view", "goi", "zalo", "map", "fb", "tiktok", "gia", "thu", "tim", "chep"]);
var BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|zalo.*link|python|curl|wget/i;
var H = 7 * 36e5;
var ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS ev(id INTEGER PRIMARY KEY, ts INTEGER, d TEXT, s TEXT, t TEXT, l TEXT, r TEXT, m INTEGER)"),
    db.prepare("CREATE INDEX IF NOT EXISTS ev_dt ON ev(d, t)")
  ]);
  ready = true;
}
__name(init, "init");
__name2(init, "init");
var day = /* @__PURE__ */ __name2((ts) => new Date(ts + H).toISOString().slice(0, 10), "day");
var clean = /* @__PURE__ */ __name2((v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n), "clean");
async function logEvent(text, ua, env) {
  if (!env.DB || BOT.test(ua || "")) return;
  let b;
  try {
    b = JSON.parse(text);
  } catch {
    return;
  }
  if (!b || !TYPES.has(b.t)) return;
  const s = /^[a-z0-9]{4,16}$/.test(b.s) ? b.s : "x";
  const now = Date.now();
  await init(env.DB);
  await env.DB.prepare("INSERT INTO ev(ts,d,s,t,l,r,m) VALUES(?,?,?,?,?,?,?)").bind(now, day(now), s, b.t, clean(b.l, 140), clean(b.r, 60), b.m ? 1 : 0).run();
}
__name(logEvent, "logEvent");
__name2(logEvent, "logEvent");
async function sha(s) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha, "sha");
__name2(sha, "sha");
var esc = /* @__PURE__ */ __name2((s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), "esc");
var html = /* @__PURE__ */ __name2((body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } }), "html");
async function stats(url, env) {
  const k = url.searchParams.get("k") || "";
  if (await sha(k) !== KEY_HASH) return html(page("Th\u1ED1ng k\xEA", '<p class="note">Link kh\xF4ng \u0111\xFAng. D\xF9ng \u0111\xFAng link th\u1ED1ng k\xEA ti\u1EC7m \u0111\xE3 \u0111\u01B0\u1EE3c g\u1EEDi.</p>'), 403);
  if (!env.DB) return html(page("Th\u1ED1ng k\xEA", '<p class="note">Ch\u01B0a n\u1ED1i kho d\u1EEF li\u1EC7u (bi\u1EBFn DB) trong Cloudflare Pages.</p>'));
  await init(env.DB);
  const n = [1, 7, 30, 90].includes(+url.searchParams.get("n")) ? +url.searchParams.get("n") : 7;
  const now = Date.now(), from = day(now - (n - 1) * 864e5);
  const db = env.DB;
  const q = /* @__PURE__ */ __name2((sql, ...a) => db.prepare(sql).bind(...a), "q");
  const sums = `SUM(t='view') v, COUNT(DISTINCT CASE WHEN t='view' THEN s END) k, SUM(t='goi') goi, SUM(t='zalo') zalo, SUM(t='map') map, SUM(t IN('fb','tiktok')) mxh, SUM(t='gia') gia, SUM(t='thu') thu`;
  const top = /* @__PURE__ */ __name2((t) => q(`SELECT l, COUNT(*) c, COUNT(DISTINCT s) u FROM ev WHERE d>=? AND t=? AND l<>'' GROUP BY l ORDER BY c DESC LIMIT 25`, from, t), "top");
  const [tot, byDay, gia, thu, tim, ref, dev, hours, recent] = (await db.batch([
    q(`SELECT ${sums} FROM ev WHERE d>=?`, from),
    q(`SELECT d, ${sums} FROM ev WHERE d>=? GROUP BY d ORDER BY d DESC`, from),
    top("gia"),
    top("thu"),
    top("tim"),
    q(`SELECT CASE WHEN r='' THEN 'G\xF5 th\u1EB3ng / l\u01B0u s\u1EB5n' ELSE r END l, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY l ORDER BY c DESC LIMIT 12`, from),
    q(`SELECT m, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY m`, from),
    q(`SELECT CAST(((ts+${H})/3600000)%24 AS INT) h, COUNT(*) c FROM ev WHERE d>=? AND t='view' GROUP BY h`, from),
    q(`SELECT ts, s, t, l, r, m FROM ev WHERE d>=? ORDER BY id DESC LIMIT 80`, from)
  ])).map((r) => r.results);
  try {
    await q("DELETE FROM ev WHERE d<?", day(now - 400 * 864e5)).run();
  } catch {
  }
  const T = tot[0] || {};
  const nm = /* @__PURE__ */ __name2((x) => Number(x || 0).toLocaleString("vi-VN"), "nm");
  const card = /* @__PURE__ */ __name2((lab, v, cls = "") => `<div class="card ${cls}"><b>${nm(v)}</b><span>${lab}</span></div>`, "card");
  const tabs = [[1, "H\xF4m nay"], [7, "7 ng\xE0y"], [30, "30 ng\xE0y"], [90, "90 ng\xE0y"]].map(([v, l]) => `<a href="?k=${esc(k)}&n=${v}" class="${v === n ? "on" : ""}">${l}</a>`).join("");
  const maxV = Math.max(1, ...byDay.map((r) => r.v || 0));
  const dd = /* @__PURE__ */ __name2((d) => d.slice(8, 10) + "/" + d.slice(5, 7), "dd");
  const dayRows = byDay.map((r) => `<tr><td>${dd(r.d)}</td><td class="bar"><i style="width:${Math.round((r.v || 0) / maxV * 100)}%"></i><em>${nm(r.v)}</em></td><td>${nm(r.k)}</td><td>${nm(r.goi)}</td><td>${nm(r.zalo)}</td><td>${nm(r.map)}</td><td>${nm(r.gia)}</td></tr>`).join("") || '<tr><td colspan="7" class="note">Ch\u01B0a c\xF3 d\u1EEF li\u1EC7u</td></tr>';
  const list = /* @__PURE__ */ __name2((rows, empty) => rows.length ? `<ol>${rows.map((r) => `<li><span>${esc(r.l)}</span><b>${nm(r.c)}</b>${r.u != null ? `<small>${nm(r.u)} kh\xE1ch</small>` : ""}</li>`).join("")}</ol>` : `<p class="note">${empty}</p>`, "list");
  const mob = dev.find((r) => r.m === 1)?.c || 0, pc = dev.find((r) => r.m === 0)?.c || 0;
  const hc = Array.from({ length: 24 }, (_, h) => hours.find((r) => r.h === h)?.c || 0), hm = Math.max(1, ...hc);
  const hourBars = hc.map((c, h) => `<div title="${h}h: ${c} l\u01B0\u1EE3t"><i style="height:${Math.round(c / hm * 100)}%"></i><span>${h % 3 ? "" : h}</span></div>`).join("");
  const LBL = { view: "V\xE0o web", goi: "\u{1F4DE} B\u1EA5m g\u1ECDi", zalo: "\u{1F4AC} B\u1EA5m Zalo", map: "\u{1F4CD} Ch\u1EC9 \u0111\u01B0\u1EDDng", fb: "Facebook", tiktok: "TikTok", gia: "Xem gi\xE1 s\u1EEDa", thu: "Xem gi\xE1 thu", tim: "\u{1F50E} T\xECm", chep: "Ch\xE9p c\xE2u h\u1ECFi gi\xE1" };
  const tm = /* @__PURE__ */ __name2((ts) => {
    const x = new Date(ts + H);
    return `${String(x.getUTCHours()).padStart(2, "0")}:${String(x.getUTCMinutes()).padStart(2, "0")} ${String(x.getUTCDate()).padStart(2, "0")}/${String(x.getUTCMonth() + 1).padStart(2, "0")}`;
  }, "tm");
  const recentRows = recent.map((r) => `<tr class="t-${r.t}"><td>${tm(r.ts)}</td><td>${LBL[r.t] || r.t}</td><td>${esc(r.t === "view" ? r.r || "G\xF5 th\u1EB3ng" : r.l)}</td><td>${r.m ? "\u{1F4F1}" : "\u{1F4BB}"}</td><td class="sid">${esc(r.s.slice(0, 4))}</td></tr>`).join("") || '<tr><td colspan="5" class="note">Ch\u01B0a c\xF3 l\u01B0\u1EE3t n\xE0o</td></tr>';
  const body = `
<nav class="tabs">${tabs}</nav>
<section class="cards">
${card("L\u01B0\u1EE3t v\xE0o web", T.v)}${card("Kh\xE1ch (m\xE1y kh\xE1c nhau)", T.k)}
${card("B\u1EA5m g\u1ECDi", T.goi, "hot")}${card("B\u1EA5m Zalo", T.zalo, "hot")}${card("B\u1EA5m ch\u1EC9 \u0111\u01B0\u1EDDng", T.map, "hot")}${card("B\u1EA5m Facebook/TikTok", T.mxh)}
${card("L\u01B0\u1EE3t xem gi\xE1 s\u1EEDa", T.gia)}${card("L\u01B0\u1EE3t xem gi\xE1 thu", T.thu)}
</section>
<p class="note">\u{1F4F1} \u0110i\u1EC7n tho\u1EA1i ${nm(mob)} \xB7 \u{1F4BB} M\xE1y t\xEDnh ${nm(pc)} l\u01B0\u1EE3t v\xE0o.</p>
<h2>Theo ng\xE0y</h2>
<div class="scroll"><table class="days"><tr><th>Ng\xE0y</th><th>L\u01B0\u1EE3t v\xE0o</th><th>Kh\xE1ch</th><th>G\u1ECDi</th><th>Zalo</th><th>\u0110\u01B0\u1EDDng</th><th>Xem gi\xE1</th></tr>${dayRows}</table></div>
<h2>Gi\u1EDD kh\xE1ch hay v\xE0o</h2><div class="hours">${hourBars}</div>
<div class="grid">
<div><h2>Gi\xE1 s\u1EEDa \u0111\u01B0\u1EE3c xem nhi\u1EC1u</h2>${list(gia, "Ch\u01B0a c\xF3 ai xem gi\xE1 s\u1EEDa.")}</div>
<div><h2>M\xE1y kh\xE1ch mu\u1ED1n b\xE1n</h2>${list(thu, "Ch\u01B0a c\xF3 ai xem gi\xE1 thu.")}</div>
<div><h2>Kh\xE1ch g\xF5 t\xECm</h2>${list(tim, "Ch\u01B0a c\xF3 ai t\xECm ki\u1EBFm.")}</div>
<div><h2>Kh\xE1ch v\xE0o t\u1EEB \u0111\xE2u</h2>${list(ref, "Ch\u01B0a c\xF3 d\u1EEF li\u1EC7u.")}</div>
</div>
<h2>Ho\u1EA1t \u0111\u1ED9ng g\u1EA7n \u0111\xE2y</h2>
<p class="note">C\u1ED9t cu\u1ED1i l\xE0 m\xE3 ng\u1EABu nhi\xEAn c\u1EE7a t\u1EEBng m\xE1y kh\xE1ch (kh\xF4ng ph\u1EA3i th\xF4ng tin c\xE1 nh\xE2n), gi\xFAp nh\u1EADn ra c\xF9ng m\u1ED9t ng\u01B0\u1EDDi b\u1EA5m nhi\u1EC1u l\u1EA7n.</p>
<div class="scroll"><table class="recent">${recentRows}</table></div>
<p class="note">M\xE1y \u0111ang m\u1EDF trang n\xE0y s\u1EBD kh\xF4ng b\u1ECB t\xEDnh v\xE0o th\u1ED1ng k\xEA. Gi\u1EDD theo gi\u1EDD Vi\u1EC7t Nam.</p>
<script>try{localStorage.setItem("thno","1")}catch(e){}<\/script>`;
  return html(page("Th\u1ED1ng k\xEA kh\xE1ch \u2013 TrungHieuStore", body));
}
__name(stats, "stats");
__name2(stats, "stats");
function page(title, body) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>
:root{--bg:#0b0b0c;--card:#17171a;--line:#2a2a2f;--tx:#f2f2f3;--mu:#9a9aa3;--or:#ff7a1a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:16px;max-width:1000px;margin:auto}
h1{font-size:20px;margin:4px 0 12px}h1 span{color:var(--or)}h2{font-size:16px;margin:22px 0 8px;color:var(--or)}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tabs a{color:var(--tx);text-decoration:none;padding:7px 14px;border:1px solid var(--line);border-radius:99px}.tabs a.on{background:var(--or);border-color:var(--or);color:#000;font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.card b{display:block;font-size:26px}.card span{color:var(--mu);font-size:13px}.card.hot b{color:var(--or)}
.note{color:var(--mu);font-size:13px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}th{color:var(--mu);font-weight:500}
.bar{position:relative;min-width:120px}.bar i{position:absolute;left:0;top:6px;bottom:6px;background:#ff7a1a33;border-radius:4px}.bar em{position:relative;font-style:normal}
.hours{display:flex;gap:2px;height:110px;align-items:flex-end;background:var(--card);border-radius:12px;padding:8px 8px 20px}.hours div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;position:relative}.hours i{background:var(--or);border-radius:3px 3px 0 0;min-height:1px}.hours span{position:absolute;bottom:-17px;font-size:11px;color:var(--mu)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:0 20px}ol{margin:0;padding-left:22px}li{padding:4px 0;border-bottom:1px solid var(--line);display:flex;gap:8px;align-items:baseline}li span{flex:1}li small{color:var(--mu)}
.recent td:nth-child(3){white-space:normal}.sid{color:var(--mu);font-family:monospace}.t-goi td:nth-child(2),.t-zalo td:nth-child(2),.t-map td:nth-child(2){color:var(--or);font-weight:600}
</style></head><body><h1><span>TrungHieuStore</span> \xB7 Th\u1ED1ng k\xEA kh\xE1ch v\xE0o web</h1>${body}</body></html>`;
}
__name(page, "page");
__name2(page, "page");
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname !== MAIN && url.hostname !== "localhost") {
      url.hostname = MAIN;
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/api/e") {
      if (request.method === "POST") {
        const text = (await request.text()).slice(0, 2e3);
        ctx.waitUntil(logEvent(text, request.headers.get("user-agent"), env).catch(() => {
        }));
      }
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/thong-ke" || url.pathname === "/thong-ke/") {
      try {
        return await stats(url, env);
      } catch (e) {
        return html(page("Th\u1ED1ng k\xEA", `<p class="note">L\u1ED7i \u0111\u1ECDc d\u1EEF li\u1EC7u: ${esc(e.message)}</p>`), 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init2) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init2.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init2) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init2.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../../tmp/claude-0/-home-user/8788297a-7a1c-59a0-bf17-764abc0813b5/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../../tmp/claude-0/-home-user/8788297a-7a1c-59a0-bf17-764abc0813b5/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-QvJL3V/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../../tmp/claude-0/-home-user/8788297a-7a1c-59a0-bf17-764abc0813b5/scratchpad/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-QvJL3V/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init2) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init2.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init2) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init2.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=bundledWorker-0.5870414627019169.js.map
