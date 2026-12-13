// Cache only versioned app assets, never invitation URLs or journal data.
const fs = require("node:fs"),
  crypto = require("node:crypto");
const html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    "</body>",
    "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});</script></body>",
  );
fs.writeFileSync("dist/index.html", html);
const files = [
  "/",
  "/favicon.ico",
  ...fs
    .readdirSync("dist", { recursive: true })
    .filter((x) => /\.(js|wav|png|css)$/.test(x) && x !== "sw.js")
    .map((x) => "/" + x.split("\\").join("/")),
];
const hash = crypto
  .createHash("sha256")
  .update(html)
  .digest("hex")
  .slice(0, 16);
fs.writeFileSync(
  "dist/sw.js",
  `
const key='detour-${hash}', assets=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(assets))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith('detour-')&&k!==key)await caches.delete(k)
await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
const url=new URL(event.request.url)
if(event.request.method!=='GET'||url.origin!==location.origin||!assets.includes(url.pathname))return
event.respondWith(caches.open(key).then(async cache=>(await cache.match(url.pathname))||fetch(event.request)))
})`,
);
