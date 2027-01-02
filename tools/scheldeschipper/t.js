// hulp om het spel in de browser te bekijken: const {start}=require('./t.js')
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const W=path.join(__dirname,'../..'),T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp3:'audio/mpeg'};
exports.start=async(o)=>{o=o||{};
  const srv=http.createServer((q,r)=>{const f=path.join(W,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(d);}});});await new Promise(k=>srv.listen(0,k));
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}:undefined});
  const c=await b.newContext({viewport:{width:o.w||390,height:o.h||780},hasTouch:true,deviceScaleFactor:o.s||1,ignoreHTTPSErrors:true});const p=await c.newPage();const fout=[];
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')fout.push(m.type()+': '+m.text()+' '+(m.location().url||''));});p.on('pageerror',e=>fout.push('fout: '+e.message+' '+(e.stack||'').split('\n')[1]));
  await p.addInitScript(x=>{if(x.licht)localStorage.setItem('games-modus','klassiek');if(x.uit)window.__uit=1;if(x.staat&&!localStorage.getItem('scheldeschipper-spel'))localStorage.setItem('scheldeschipper-spel',x.staat);},{licht:!!o.licht,uit:o.uit!==false,staat:o.staat||''});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/games/scheldeschipper/index.html');if(o.uit!==false)await p.evaluate(()=>{SITE_UITLEG.uit=true;});
  if(!o.rang)await p.evaluate(()=>{KM.rang.bevorder=()=>null;}); // geen rangbriefjes die de test in de weg zitten; rang.js zet dit aan
  return{p,fout,dicht:async()=>{await b.close();srv.close();}};};
