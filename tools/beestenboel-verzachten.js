// Gebruik: node tools/beestenboel-verzachten.js <van> <tot> <uitvoer.json>  (Playwright nodig)
// zoekt gewone levels die in het echte spel minder dan 60% lukken zonder hulpje
// en kiest er een zachtere verdeling voor (75-90%). Meet in de browser, 390x780. Schrijft enkel het resultaat, niet de game.
const{chromium}=require('playwright');const http=require('http'),fs=require('fs');const[,,VAN,TOT,UIT]=process.argv,MAP=require('path').join(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=MAP+q.url.split('?')[0].replace(/\/$/,'/index.html');fs.readFile(f,(e,x)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('webp')?'image/webp':f.endsWith('js')?'text/javascript':'text/html'});r.end(x)})}).listen(8400);
const KEUS=fs.readFileSync(MAP+'/games/beestenboel/index.html','utf8').match(/LEVELKEUS='([^']*)'/)[1];
const speel=([N,P,K])=>{window.__stop=1;window.toon=()=>{};window.glinster=()=>{};const V=verdeel(N,P);let win=0;for(let q=0;q<K;q++){
 const T0=start(V);delete T0.sim;T0.extra=3;T0.streng=1;ruimOp(T0,[]);begin(N,{T:T0});const T=S.T;$('lastig').hidden=true;
 const stap=()=>{vluchten=[];natuur();waak();__o+=16.7;},rust=k=>{for(let i=0;i<k;i++)stap();},zicht=()=>kanTikken(T).filter(x=>past(T,...x)&&ziet(x));
 rust(240);let z=0;while(T.over>0&&z++<400){if(T.dood)break;let c=zicht();
  if(!c.length){$('vast').hidden=true;gezien=0;for(let i=0;i<1500&&$('vast').hidden;i++){stap();c=zicht();if(c.length&&!rol)break;}if(!c.length)break;}
  const p=c.filter(x=>nodig(T,...x)===0),g=p.length?p:c;let best,w=1e9;
  if(Math.random()<.2)best=g[Math.floor(Math.random()*g.length)];else for(const x of g){const[b,j]=x,q=nodig(T,b,j),d=b.d.filter(isDier),s=(p.length?0:d.filter(s=>!T.kom.some(m=>m&&m.s===s)).length)+q*100+d.length*.3-(b.sleutel?.8:0)-(q&&T.rij.includes(b.d[j])?.35:0)+Math.random()*.3;if(s<w){w=s;best=x;}}
  na(tikDier(T,...best));$('vast').hidden=true;rust(Math.random()<.5?30:4);}
 S.state='x';for(const id of['over','vast','lastig'])$(id).hidden=true;win+=T.over?0:1;}return win;};
(async()=>{const paginas=[];for(let i=0;i<4;i++){const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript(()=>setInterval(()=>{const n=document.getElementById('nieuw');if(n&&!n.hidden){const k=n.querySelector('button');k&&k.click();}},15));   // uitlegkaartjes wegklikken
 await p.addInitScript(()=>{localStorage.setItem('beestenboel-spel',JSON.stringify({v:2,mijl:1,level:4990,munten:2000,parels:100,veeg:99,net:99,hussel:99,dier:'vis',plek:'rif',gekocht:['dier:vis'],stand:null}));window.__o=0;const e=performance.now.bind(performance);performance.now=()=>e()+__o;const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__stop?0:ra(t=>f(performance.now()));});
 await p.goto('http://localhost:8400/games/beestenboel/');await p.waitForTimeout(300);paginas.push(p);}
 const R=fs.existsSync(UIT)?JSON.parse(fs.readFileSync(UIT)):{};const t0=Date.now();let klaar=0;const lijst=[];for(let n=+VAN;n<=+TOT;n++)if(n%10&&!(R[n]&&R[n].af))lijst.push(n);
 const bewaar=()=>fs.writeFileSync(UIT,JSON.stringify(R));
 const pool=async(l,f)=>{const q=l.slice();await Promise.all(paginas.map(async p=>{while(q.length)await f(p,q.shift());}));bewaar();};
 await pool(lijst,async(p,n)=>{const P=parseInt(KEUS[n-1],36),r=R[n]={P,k:8,w:await p.evaluate(speel,[n,P,8])};
  if(r.w<=6){r.w+=await p.evaluate(speel,[n,P,24]);r.k=32;}if(r.k===32&&r.w/32<.72){r.w+=await p.evaluate(speel,[n,P,68]);r.k=100;}
  r.zwaar=r.k===100&&r.w<60;if(!r.zwaar)r.af=1;if(++klaar%100===0){bewaar();console.log('gemeten',klaar,Math.round((Date.now()-t0)/1000)+'s','zwaar',Object.values(R).filter(r=>r.zwaar).length);}});
 const zwaar=Object.keys(R).map(Number).filter(n=>R[n].zwaar&&!R[n].af);console.log('ZWAAR',zwaar.length,zwaar.map(n=>n+':'+R[n].w).join(' '));
 await pool(zwaar,async(p,n)=>{const r=R[n];let best=null;for(let i=1;i<24;i++){const P=(r.P+i*7)%24;let w=await p.evaluate(speel,[n,P,10]);if(w<7)continue;
   w=await p.evaluate(speel,[n,P,40]);const x=w/40;if(!best||Math.abs(x-.82)<Math.abs(best[1]-.82))best=[P,x];if(x>=.75&&x<=.9)break;}
  if(best){r.nieuw=best[0];r.na=await p.evaluate(speel,[n,best[0],100]);}r.af=1;console.log('nieuw',n,r.w,'->',r.na,best);});
 console.log('KLAAR',Math.round((Date.now()-t0)/1000)+'s');process.exit();})().catch(e=>{console.log(e);process.exit(1)});
