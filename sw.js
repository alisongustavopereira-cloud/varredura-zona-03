// Faz o aplicativo abrir sem internet. Guarda a página, a biblioteca de PDF e os pedaços de mapa já vistos.
const CASCA="casca-v1",MAPA="mapa-v1",MAX=1500;
self.addEventListener("install",e=>e.waitUntil(caches.open(CASCA).then(c=>c.addAll(["./","jspdf.umd.min.js"])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CASCA&&k!==MAPA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const prazo=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error("prazo")),ms);p.then(v=>{clearTimeout(t);ok(v)},x=>{clearTimeout(t);no(x)})});
async function pagina(req){
  const c=await caches.open(CASCA),rede=fetch(req).then(r=>{if(r.ok)c.put("./",r.clone());return r});
  try{return await prazo(rede,4000)}catch(e){rede.catch(()=>{});return(await c.match("./"))||rede}
}
async function guardado(req,nome,limite){
  const c=await caches.open(nome),g=await c.match(req);if(g)return g;
  const r=await fetch(req);if(r.ok){await c.put(req,r.clone());if(limite&&Math.random()<.05){const ks=await c.keys();for(const k of ks.slice(0,Math.max(0,ks.length-limite)))c.delete(k)}}
  return r;
}
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(r.mode==="navigate"&&u.origin===location.origin)e.respondWith(pagina(r));
  else if(u.origin===location.origin&&u.pathname.endsWith("jspdf.umd.min.js"))e.respondWith(guardado(r,CASCA));
  else if(u.hostname==="tile.openstreetmap.org"||u.hostname.endsWith(".basemaps.cartocdn.com"))e.respondWith(guardado(r,MAPA,MAX));
});
