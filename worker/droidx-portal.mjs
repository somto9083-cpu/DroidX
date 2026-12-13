// DroidX browser-hosted Android runtime bridge.
// The static Wasmdroid page package is unpacked into Cache Storage by the visitor's browser.
// Large immutable runtime files are streamed from the public upstream GitHub release; no R2 bucket is used.

const RELEASE = "v0.0.1";
const RELEASE_BASE = `https://github.com/Aditya1404Sal/wasmdroid/releases/download/${RELEASE}/`;
const IMAGE = "android-25b3694716302df8.erofs";
const STATIC_BRANCH = "runtime-assets";
const STATIC_BASE = `https://raw.githubusercontent.com/somto9083-cpu/DroidX/${STATIC_BRANCH}/`;
const ISOLATION = {
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-embedder-policy": "require-corp",
  "cross-origin-resource-policy": "same-origin",
  "x-content-type-options": "nosniff"
};

const FILES = new Map([
  ["/files/distros/android-25b3694716302df8.erofs", IMAGE],
  ["/lineage/v6/1080/light/home.kwsnap.gz", "set-1080-4cpus-home.kwsnap.gz"],
  ["/lineage/v6/1080/light/data.kwsparse.gz", "set-1080-4cpus-data.kwsparse.gz"],
  ["/lineage/v6/1080/light-8/home.kwsnap.gz", "set-1080-8cpus-home.kwsnap.gz"],
  ["/lineage/v6/1080/light-8/data.kwsparse.gz", "set-1080-8cpus-data.kwsparse.gz"],
  ["/lineage/v6/1440/light/home.kwsnap.gz", "set-1440-4cpus-home.kwsnap.gz"],
  ["/lineage/v6/1440/light/data.kwsparse.gz", "set-1440-4cpus-data.kwsparse.gz"],
  ["/lineage/v6/1440/light-8/home.kwsnap.gz", "set-1440-8cpus-home.kwsnap.gz"],
  ["/lineage/v6/1440/light-8/data.kwsparse.gz", "set-1440-8cpus-data.kwsparse.gz"]
]);

const MIME = {
  ".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",".json":"application/json",".wasm":"application/wasm",".svg":"image/svg+xml",
  ".png":"image/png",".ico":"image/x-icon",".txt":"text/plain; charset=utf-8",".webmanifest":"application/manifest+json",
  ".map":"application/json",".woff2":"font/woff2",".md":"text/markdown; charset=utf-8"
};
const extType = (path) => MIME[path.slice(path.lastIndexOf("."))] || "application/octet-stream";

function withIsolation(headers = {}) {
  const out = new Headers(headers);
  for (const [k,v] of Object.entries(ISOLATION)) out.set(k,v);
  return out;
}

function landing() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080d18"><title>DroidX — Android in your browser</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#173d64,#0a1220 48%,#070a10);color:#f4f7fb;font-family:Inter,system-ui,Arial,sans-serif;display:grid;place-items:center;padding:22px}main{width:min(100%,680px);text-align:center}.logo{width:66px;height:66px;border-radius:20px;margin:0 auto 22px;background:linear-gradient(145deg,#36d6c5,#2477df);display:grid;place-items:center;font-size:27px;font-weight:900;color:#07111c}.badge{display:inline-flex;gap:8px;align-items:center;border:1px solid #ffffff20;background:#ffffff0b;padding:8px 13px;border-radius:99px;color:#b7c7dc;font-size:12px;letter-spacing:.08em;text-transform:uppercase}.dot{width:7px;height:7px;border-radius:50%;background:#38d6a4}h1{font-size:clamp(42px,9vw,70px);line-height:1.02;letter-spacing:-.06em;margin:24px 0 16px}h1 span{background:linear-gradient(90deg,#5ce1d0,#7eb8ff);background-clip:text;color:transparent}p{font-size:16px;line-height:1.7;color:#aebbd0;max-width:550px;margin:0 auto}.button{margin:30px auto 12px;border:0;border-radius:14px;padding:16px 26px;background:linear-gradient(100deg,#38d8c5,#68aaff);color:#07121c;font-size:16px;font-weight:800;cursor:pointer;display:block;width:min(100%,320px)}.button:disabled{opacity:.55;cursor:wait}.note{font-size:12px;color:#8190a8;margin:14px auto;max-width:510px}.bar{height:7px;border-radius:99px;background:#ffffff14;overflow:hidden;margin:20px auto;max-width:460px;display:none}.fill{height:100%;width:0;background:linear-gradient(90deg,#38d8c5,#68aaff);transition:width .2s}#status{font-size:13px;color:#c3d3e8;min-height:22px}.features{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:42px;text-align:left}.card{border:1px solid #ffffff16;background:#ffffff08;border-radius:16px;padding:16px}.card b{display:block;font-size:13px;margin:6px 0}.card small{color:#8fa0b8;line-height:1.5}footer{margin-top:34px;color:#687890;font-size:11px;line-height:1.7}@media(max-width:520px){.features{grid-template-columns:1fr}.card{display:flex;gap:12px;align-items:center}.card b{margin:0 0 4px}}
</style></head><body><main><div class="logo">DX</div><div class="badge"><span class="dot"></span> Browser-based Android</div><h1>Meet <span>DroidX.</span></h1><p>A real Android environment running on your device through WebAssembly. Prepare the runtime once, then launch Android from your browser.</p><button class="button" id="launch">Prepare &amp; launch Android</button><div class="bar" id="bar"><div class="fill" id="fill"></div></div><div id="status">First setup downloads about 1 GB of Android system files, plus the browser runtime.</div><div class="note">Android runs locally in this browser tab. The virtual phone is offline in this first release. Use Chrome on Android or Chrome/Edge on desktop; around 3 GB of free browser memory is recommended.</div><section class="features"><div class="card"><div>⚡</div><div><b>Real Android</b><small>Linux kernel compiled to WebAssembly.</small></div></div><div class="card"><div>📦</div><div><b>APK support</b><small>Install compatible ARM64 APK files.</small></div></div><div class="card"><div>🔒</div><div><b>Runs on your device</b><small>Not a streamed cloud phone.</small></div></div></section><footer>DroidX is an independent project. Android runtime components are based on the open-source Wasmdroid project. This first build does not include Google Play services or phone-network connectivity.</footer></main>
<script>window.addEventListener("error",function(e){var s=document.getElementById("status");if(s)s.textContent="Launch script error: "+(e.message||"JavaScript failed")+" (line "+(e.lineno||"?")+")";});window.addEventListener("unhandledrejection",function(e){var s=document.getElementById("status");if(s)s.textContent="Launch error: "+(e.reason&&e.reason.message||e.reason||"unknown error");});</script>
<script>
const button=document.getElementById("launch"),statusEl=document.getElementById("status"),bar=document.getElementById("bar"),fill=document.getElementById("fill");
const say=(s,p)=>{statusEl.textContent=s;if(typeof p==="number"){bar.style.display="block";fill.style.width=p+"%";}};
async function prepare(){
 button.disabled=true;button.textContent="Preparing…";say("Checking browser support…",2);
 if(!("serviceWorker" in navigator)||!("caches" in window)){say("This browser does not support the required offline file cache.");button.disabled=false;button.textContent="Try again";return;}
 if(!("DecompressionStream" in window)){say("Your browser is missing a required compression feature.");button.disabled=false;button.textContent="Try again";return;}
 try{
  const reg=await navigator.serviceWorker.register("/sw.js",{scope:"/"});
  await navigator.serviceWorker.ready;
  const existing=await caches.open("droidx-runtime-v0.0.1");
  if(await existing.match(new Request(new URL("/index.html",location.origin)))){location.replace("/index.html");return;}
  if(!reg.active){await new Promise((resolve,reject)=>{const w=reg.installing||reg.waiting;if(!w)return resolve();w.addEventListener("statechange",()=>{if(w.state==="activated")resolve();if(w.state==="redundant")reject(new Error("Service worker could not activate"));});});}
  say("Downloading the verified emulator website package…",8);
  const response=await fetch("/runtime/page.zip",{cache:"no-store"});
  if(!response.ok)throw new Error("Runtime package download failed (HTTP "+response.status+").");
  const zipBytes=new Uint8Array(await response.arrayBuffer());
  const digest=await crypto.subtle.digest("SHA-256",zipBytes);
  const digestHex=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
  if(digestHex!=="6daa8e78ab22555c44db313e0c12d55e1583e4ff0b9abcc0e6a0c3dc9d743460")throw new Error("The runtime package checksum did not match; the file was not installed.");
  say("Unpacking browser runtime…",28);
  const {unzipSync}=await import("https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js");
  const files=unzipSync(zipBytes);
  const cache=await caches.open("droidx-runtime-v0.0.1");
  const names=Object.keys(files).filter(n=>!n.endsWith("/"));
  let done=0;
  for(const name of names){
    if(name.split("/").some(p=>p===".."||p==="."))continue;
    let data=files[name];
    if(name.endsWith(".js")||name.endsWith(".mjs")){
      let source=new TextDecoder().decode(data);
      source=source.split("ws://127.0.0.1:8497/wisp/").join("wss://"+location.host+"/wisp/");
      data=new TextEncoder().encode(source);
    }
    if(name.endsWith(".html")){
      let source=new TextDecoder().decode(data);
      const lower=source.toLowerCase();const titleStart=lower.indexOf("<title>");const titleEnd=lower.indexOf("</title>",titleStart);if(titleStart>=0&&titleEnd>titleStart)source=source.slice(0,titleStart)+"<title>DroidX — Android in your browser</title>"+source.slice(titleEnd+8);
      data=new TextEncoder().encode(source);
    }
    const headers=new Headers({"content-type":(name==="_headers"?"text/plain; charset=utf-8":({".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".wasm":"application/wasm",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon",".woff2":"font/woff2",".md":"text/markdown; charset=utf-8"}[name.slice(name.lastIndexOf("."))]||"application/octet-stream")),"cache-control":"no-cache","cross-origin-opener-policy":"same-origin","cross-origin-embedder-policy":"require-corp","cross-origin-resource-policy":"same-origin"});
    await cache.put(new Request(new URL("/"+name,location.origin)),new Response(data,{headers}));
    done++;if(done%10===0||done===names.length)say("Preparing runtime files… "+done+" / "+names.length,28+Math.round(60*done/names.length));
  }
  if(!files["index.html"])throw new Error("The runtime package is missing index.html.");
  if(navigator.storage&&navigator.storage.persist){try{await navigator.storage.persist();}catch(_){}}
  say("Runtime ready. Opening Android…",100);
  location.replace("/index.html");
 }catch(e){console.error(e);say(e.message||"Could not prepare the Android runtime.");button.disabled=false;button.textContent="Try again";}
}
button.addEventListener("click",prepare);
</script></body></html>`;
}

function serviceWorker() {
  return `const CACHE = "droidx-runtime-v0.0.1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname === "/sw.js" || url.pathname.startsWith("/runtime/")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(event.request);
    if (hit) return hit;
    return fetch(event.request);
  })());
});`;
}

async function runtimeFile(request, pathname) {
  const filename = FILES.get(pathname);
  if (!filename) return new Response("Runtime file not found.\n", {status:404,headers:withIsolation({"content-type":"text/plain; charset=utf-8"})});
  const headers = new Headers();
  const range = request.headers.get("range");
  if (range) headers.set("range", range);
  const conditional = request.headers.get("if-range");
  if (conditional) headers.set("if-range", conditional);
  let upstream;
  try {
    upstream = await fetch(RELEASE_BASE + encodeURIComponent(filename), {method:request.method,headers,redirect:"follow"});
  } catch {
    return new Response("Could not reach the public Android runtime files.\n",{status:502,headers:withIsolation({"content-type":"text/plain; charset=utf-8"})});
  }
  const out = new Headers();
  for (const name of ["content-type","content-length","content-range","accept-ranges","etag","last-modified","cache-control"]) {
    const value=upstream.headers.get(name);if(value)out.set(name,value);
  }
  out.set("content-type",out.get("content-type")||"application/octet-stream");
  out.set("accept-ranges",out.get("accept-ranges")||"bytes");
  out.set("cache-control","public, max-age=3600");
  out.set("x-wasmdroid","1");
  return new Response(request.method==="HEAD"?null:upstream.body,{status:upstream.status,headers:withIsolation(out)});
}

export default {
  async fetch(request) {
    const url=new URL(request.url), path=url.pathname, method=request.method;
    if(path==="/health")return Response.json({status:"ok",service:"droidx",engine:"Wasmdroid WebAssembly Android",runtime:"v0.0.1",storage:"public GitHub release"});
    if(path==="/sw.js")return new Response(serviceWorker(),{headers:withIsolation({"content-type":"text/javascript; charset=utf-8","cache-control":"no-cache"})});
    if(path==="/runtime/page.zip"&&(method==="GET"||method==="HEAD")){
      const upstream=await fetch(RELEASE_BASE+"wasmdroid-page.zip",{method,redirect:"follow"});
      const h=new Headers();for(const n of ["content-type","content-length","etag","last-modified"])if(upstream.headers.get(n))h.set(n,upstream.headers.get(n));
      h.set("content-type","application/zip");h.set("cache-control","public, max-age=3600");
      return new Response(method==="HEAD"?null:upstream.body,{status:upstream.status,headers:withIsolation(h)});
    }
    if(path==="/session"&&method==="POST"){
      let token="";try{token=(await request.json())?.token||"";}catch{}
      if(token!=="XXXX.DUMMY.TOKEN.XXXX")return Response.json({ok:false},{status:403,headers:withIsolation({"cache-control":"no-store","x-wasmdroid":"1"})});
      const cookie="wd=local; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict";
      return Response.json({ok:true},{headers:withIsolation({"cache-control":"no-store","set-cookie":cookie,"x-wasmdroid":"1"})});
    }
    if(path==="/wisp/")return new Response("DroidX is running in offline mode; in-phone internet is not enabled yet.\n",{status:503,headers:withIsolation({"content-type":"text/plain; charset=utf-8","cache-control":"no-store"})});
    if(FILES.has(path)&&(method==="GET"||method==="HEAD"))return runtimeFile(request,path);
    if(method!=="GET"&&method!=="HEAD")return new Response("Method not allowed\n",{status:405,headers:withIsolation({"allow":"GET, HEAD","content-type":"text/plain; charset=utf-8"})});
    if(path==="/"||path==="/index.html")return new Response(landing(),{headers:withIsolation({"content-type":"text/html; charset=utf-8","cache-control":"no-store","referrer-policy":"strict-origin-when-cross-origin"})});
    // Runtime files in the generated branch are served on this origin so COOP/COEP remains intact.
    if(!/^\/[A-Za-z0-9_./-]+$/.test(path)||path.split("/").some(s=>s===".."||s==="."))return new Response("Not found\n",{status:404,headers:withIsolation({"content-type":"text/plain; charset=utf-8"})});
    const upstreamUrl=STATIC_BASE+path.replace(/^\//,"").split("/").map(encodeURIComponent).join("/");
    let upstream;
    try{upstream=await fetch(upstreamUrl,{method,redirect:"follow"});}catch{return new Response("Runtime website files are not prepared yet.\n",{status:503,headers:withIsolation({"content-type":"text/plain; charset=utf-8","retry-after":"30"})});}
    const h=new Headers();for(const n of ["content-type","content-length","etag","last-modified"])if(upstream.headers.get(n))h.set(n,upstream.headers.get(n));
    h.set("content-type",extType(path));
    h.set("cache-control","no-cache");
    return new Response(method==="HEAD"?null:upstream.body,{status:upstream.status,headers:withIsolation(h)});
  }
};
