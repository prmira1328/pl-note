/* 한 번 열면 인터넷 없이도 열리게 전부 저장해 둠 */
var C='pl-copy-1';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
function put(req,res){return caches.open(C).then(function(c){return c.put(req,res)})}
function fresh(req,key){return new Promise(function(ok,no){
  var done=false,t=setTimeout(function(){old()},5000);
  function old(){caches.open(C).then(function(c){return c.match(key)}).then(function(r){if(r&&!done){done=true;ok(r)}})}
  fetch(req,{cache:'no-store'}).then(function(r){clearTimeout(t);if(!r.ok)throw 0;var c=r.clone();put(key,c).then(function(){if(!done){done=true;ok(r)}})}).catch(function(){clearTimeout(t);caches.open(C).then(function(c){return c.match(key)}).then(function(r){if(done)return;done=true;r?ok(r):no(Error('off'))})})
})}
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fresh(new Request('./'),'./'));return}
  if(/\/v\.json$/.test(u.pathname)){e.respondWith(fresh(new Request('v.json'),'v.json'));return}
  if(/\/(b\/[0-9a-f]+\.bin|icon\.png)$/.test(u.pathname)){
    e.respondWith(caches.open(C).then(function(c){return c.match(u.pathname).then(function(r){return r||fetch(e.request).then(function(n){if(n.ok)c.put(u.pathname,n.clone());return n})})}))}
});
