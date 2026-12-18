// Builds dist/index.html (Claude artifact page) and dist/pwa/ (offline-installable copy for later hosting).
const fs = require("fs"), path = require("path");
const src = p => fs.readFileSync(path.join(__dirname, "src", p), "utf8");
const guides = JSON.stringify(JSON.parse(src("guides.json"))).replace(/</g, "\\u003c");
const tpl = src("app.html").replace("/*CHECKLIST*/", () => src("checklist.js")).replace("/*GUIDES*/", () => guides);

fs.mkdirSync(path.join(__dirname, "dist/pwa"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "dist/index.html"), tpl.replace("<!--PWA-->", "").replace("<!--SW-->", ""));

const pwa = tpl
  .replace(/<link rel="preconnect"[^>]*>\n<link href="https:\/\/fonts[^>]*>/, "")
  .replace("<!--PWA-->", '<link rel="manifest" href="manifest.json">\n<link rel="apple-touch-icon" href="icon.png">')
  .replace("<!--SW-->", "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script>");
fs.writeFileSync(path.join(__dirname, "dist/pwa/index.html"), pwa);
fs.writeFileSync(path.join(__dirname, "dist/pwa/manifest.json"), JSON.stringify({
  name: "Survival guide", short_name: "Survival", start_url: "./", display: "standalone",
  background_color: "#15191c", theme_color: "#15191c", icons: [{ src: "icon.png", sizes: "512x512", type: "image/png" }]
}, null, 1));
fs.writeFileSync(path.join(__dirname, "dist/pwa/sw.js"),
`const C='survival-v1',F=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
`);
console.log("built", fs.statSync(path.join(__dirname, "dist/index.html")).size, "bytes");
