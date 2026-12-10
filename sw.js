/* Cambia VERSION al publicar una actualización de archivos o contenido. */
const VERSION='ddd-trainer-v1.3.1';
const BASE=new URL('./',self.location.href);
const absolute=path=>new URL(path,BASE).href;
const SHELL=['./','index.html','styles.css','i18n.json','manifest.webmanifest','js/app.js','js/core.js','js/storage.js','js/audio.js','images/icon.svg','images/icon-180.png','images/icon-192.png','images/icon-512.png','data/catalog.json','data/sources.json'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 const response=await fetch(absolute('data/catalog.json'),{cache:'no-store'});if(!response.ok)throw Error('catalog');
 const catalog=await response.json();
 const words=await Promise.all(catalog.nounFiles.map(async path=>{const response=await fetch(absolute(path),{cache:'no-store'});if(!response.ok)throw Error(path);return response.json();}));
 const paths=[...new Set([...SHELL,...catalog.nounFiles,...catalog.verbFiles,...catalog.lessonFiles,...words.flat().flatMap(w=>[w.image,w.fallbackImage]).filter(Boolean)])];
 await cache.addAll(paths.map(path=>new Request(absolute(path),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('ddd-trainer-')&&k!==VERSION).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==BASE.origin)return;
 event.respondWith((async()=>{const cache=await caches.open(VERSION);const cached=await cache.match(event.request,{ignoreSearch:true});if(cached)return cached;try{return await fetch(event.request);}catch{if(event.request.mode==='navigate')return await cache.match(absolute('index.html'));return Response.error();}})());
});
