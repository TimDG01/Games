// Gebruik: node tools/beestenboel-verzachten.js <van> <tot> <uitvoer.json> [gewoon,vlam1,vlam3,rust]   (Playwright nodig)
// Speelt levels in het echte spel (390x780) met een nagebootste speler, en zoekt voor uitschieters een andere verdeling (LEVELKEUS).
// Zonder hulpje: gewoon 70-90% vanaf level 101 en de rij geregeld bijna vol (ervoor minstens 60%), 1 vlam 45-75%, 3 vlammen hoogstens 35% en met een keer Vegen minstens 70%.
// Een rustlevel (net na 3 vlammen of na elk 100e level) hoort zo'n 95% te lukken. Alle afspraken: games/beestenboel/STANDAARDEN.md
// Schrijft enkel het uitvoerbestand (`nieuw`); tools/beestenboel-keus.js zet dat in de game. Stopt het, dan gaat het de volgende keer verder.
const{chromium}=require('playwright');const http=require('http'),fs=require('fs');const[,,VAN,TOT,UIT,SOORTEN='gewoon,vlam1,vlam3,rust']=process.argv,MAP=require('path').join(__dirname,'..'),POORT=8400+process.pid%500;
const srv=http.createServer((q,r)=>{const f=MAP+q.url.split('?')[0].replace(/\/$/,'/index.html');fs.readFile(f,(e,x)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('webp')?'image/webp':f.endsWith('js')?'text/javascript':'text/html'});r.end(x)})}).listen(POORT);
const KEUS=fs.readFileSync(MAP+'/games/beestenboel/index.html','utf8').match(/LEVELKEUS='([^']*)'/)[1];
/* De speler weet niet wat er achter een vraagteken zit. Ze opent er een zodra er niets rechtstreeks past en er nog minstens 3 plekken vrij zijn;
   zit de rij vol en past er enkel nog iets achter een vraagteken, dan moet ze gokken (het spel toont dan geen vastzit-venster), of een hulpje nemen (H keer Vegen). */
const speel=([N,P,K,H])=>{window.__stop=1;window.toon=()=>{};window.glinster=()=>{};window.bewaar=()=>{};const V=verdeel(N,P);let win=0,tik=0,druk=0;for(let q=0;q<K;q++){
 const T0=start(V);delete T0.sim;T0.extra=3;T0.streng=1;ruimOp(T0,[]);begin(N,{T:T0});const T=S.T;$('lastig').hidden=true;
 const stap=()=>{vluchten=[];natuur();waak();__o+=16.7;},rust=k=>{for(let i=0;i<k;i++)stap();},raad=([b,j])=>!!(b.q&&b.q.includes(j)),kost=x=>raad(x)?1:nodig(T,...x),
  zicht=()=>kanTikken(T).filter(x=>ziet(x)&&(raad(x)?T.rij.length<T.plek:past(T,...x)));
 rust(240);let z=0,hulp=H;while(T.over>0&&z++<400){if(T.dood)break;let c=zicht(),best=null;
  // nog 1 plek vrij en niets past: de helft van de keren kijkt ze eerst even rond, en soms komt er dan een dier tevoorschijn
  if(T.rij.length===T.plek-1&&!c.some(x=>kost(x)===0)&&Math.random()<.5)for(let i=0;i<700;i++){stap();c=zicht();if(c.some(x=>kost(x)===0)&&!rol||!rol&&(vroegZet===zet&&i>40||i>330))break;}
  if(!c.length){$('vast').hidden=true;gezien=0;let gok=[];for(let i=0;i<1500&&$('vast').hidden;i++){stap();c=zicht();if(c.length&&!rol)break;
    if(i>330&&!rol&&!vast(T,ziet)){gok=kanTikken(T).filter(x=>raad(x)&&ziet(x));if(gok.length)break;}}
   if(!c.length){if(hulp&&!T.dood&&T.rij.length){hulp--;stapelOp(T);for(const a of rij)if(!a.weg)stapel.push(a);rij=rij.filter(a=>a.weg);rijMaat();$('vast').hidden=true;gezien=0;rust(30);continue;}
    if(!gok.length)break;best=gok[Math.floor(Math.random()*gok.length)];}}
  if(!best){const p=c.filter(x=>kost(x)===0),g=p.length?p:c;let w=1e9;
   if(Math.random()<.2)best=g[Math.floor(Math.random()*g.length)];else for(const x of g){const[b,j]=x,q=kost(x),d=b.d.map((s,i)=>[s,i]).filter(a=>isDier(a[0])),
     s=(p.length?0:d.filter(a=>raad([b,a[1]])||!T.kom.some(m=>m&&m.s===a[0])).length)+q*100+(raad(x)?T.rij.length<=T.plek-3?-50:50:0)+d.length*.3-(b.sleutel?.8:0)-(q&&!raad(x)&&T.rij.includes(b.d[j])?.35:0)+Math.random()*.3;if(s<w){w=s;best=x;}}}
  na(tikDier(T,...best));tik++;if(T.rij.length>=T.plek-1)druk++;$('vast').hidden=true;rust(Math.random()<.5?30:4);}
 S.state='x';for(const id of['over','vast','lastig'])$(id).hidden=true;win+=T.over?0:1;}return[win,tik,druk];};
(async()=>{const paginas=[];for(let i=0;i<4;i++){const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript(()=>setInterval(()=>{const n=document.getElementById('nieuw');if(n&&!n.hidden){const k=n.querySelector('button');k&&k.click();}},15));   // uitlegkaartjes wegklikken
 await p.addInitScript(()=>{localStorage.setItem('beestenboel-spel',JSON.stringify({v:2,mijl:1,level:4990,munten:2000,parels:100,veeg:99,net:99,hussel:99,dier:'vis',plek:'rif',gekocht:['dier:vis'],stand:null}));window.__o=0;const e=performance.now.bind(performance);performance.now=()=>e()+__o;const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__stop?0:ra(t=>f(performance.now()));});
 await p.goto('http://localhost:'+POORT+'/games/beestenboel/');await p.waitForTimeout(300);paginas.push(p);}
 const R=fs.existsSync(UIT)?JSON.parse(fs.readFileSync(UIT)):{},t0=Date.now(),bewaar=()=>fs.writeFileSync(UIT,JSON.stringify(R));let klaar=0;
 // 356 blijft zoals het is: de eigenaar speelde het en vond het goed
 const soort=n=>n%30===0&&n>=120?'vlam3':n>100&&(n%100===1||n%30===1&&n>120)?'rust':n%10?'gewoon':n>=20?'vlam1':'',lijst=[];for(let n=+VAN;n<=+TOT;n++)if(SOORTEN.split(',').includes(soort(n))&&!R[n]&&n!==356)lijst.push(n);
 // stap voor stap: stop zodra het duidelijk is. grens(w,k): 1 = goed, 0 = fout, undefined = nog niet zeker
 const meet=async(p,n,P,h,stappen,grens)=>{let w=0,k=0,a=0,d=0;for(const t of stappen){const x=await p.evaluate(speel,[n,P,t-k,h]);w+=x[0];a+=x[1];d+=x[2];k=t;const g=grens(w/k,k,d/a);if(g!==undefined)return[g,w,k,+(100*d/a).toFixed(1)];}};
 const ruim=(lo,hi)=>(x,k)=>{const m=k>=100?0:1.15*Math.sqrt(.24/k);if(x<lo-m*1.4||x>hi+m*1.4)return 0;if((lo<=0||x>=lo+m)&&(hi>=1||x<=hi-m))return 1;if(k>=100)return x>=lo&&x<=hi?1:0;};
 const S1=[8,16,28,50,100];
 const goed=async(p,n,P,s,streng)=>{   // geeft [goed?, winst zonder, potjes, winst met hulpje, potjes]
  if(s==='gewoon'){if(n<=100)return meet(p,n,P,0,S1,streng?ruim(.75,.95):ruim(.6,1));
   // 70-90%, met wat speling voor het toeval van de meting; druk: deel van de tikken waarna de rij bijna vol is. Dat bepaalt vooral hoe zwaar een level voelt (onder 5% saai, boven 20% te zwaar)
   return meet(p,n,P,0,[16,32,70],(x,k,d)=>d<(streng?.1:.08)||d>(streng?.18:k<70?.23:.205)||x<(k<20?.5:k<40?.6:streng?.73:.69)?0:k<70?undefined:x<=(streng?.89:.92)?1:0);}
  if(s==='rust')return meet(p,n,P,0,[16,28,50],(x,k)=>x<.8?0:k>=50?(x>=(streng?.94:.92)?1:0):undefined);
  if(s==='vlam1')return meet(p,n,P,0,[16,28,50,100],streng?ruim(.5,.7):ruim(.45,n<100?1:.75));
  const a=await meet(p,n,P,1,S1,streng?ruim(.75,1):ruim(.7,1));if(!a[0])return[0,null,0,a[1],a[2]];
  const b=await meet(p,n,P,0,S1,streng?ruim(0,.3):ruim(0,.35));return[b[0],b[1],b[2],a[1],a[2]];};
 await Promise.all(paginas.map(async p=>{while(lijst.length){const n=lijst.shift(),s=soort(n),P=parseInt(KEUS[n-1],36),m=await goed(p,n,P,s),r={s,P,m};
  if(!m[0]){const midden={gewoon:.8,rust:.96,vlam1:.6,vlam3:.85}[s],ver=x=>x[2]<28&&s!=='vlam3'?9:Math.abs(x[s==='vlam3'?3:1]/x[s==='vlam3'?4:2]-midden);let best=m;
   for(let i=1;i<24;i++){const Q=(P+i*7)%24,x=await goed(p,n,Q,s,1);if(x[0]){r.nieuw=Q;break;}if(ver(x)<ver(best)-.04&&s!=='vlam3'){best=x;r.beste=Q;}}
   if(r.nieuw===undefined&&r.beste!==undefined){r.nieuw=r.beste;r.bijna=1;}   // niets binnen de grenzen: dan de verdeling die er het dichtst bij komt
   if(r.nieuw!==undefined){r.na=(await p.evaluate(speel,[n,r.nieuw,60,0]))[0]/60;if(s==='vlam3')r.naHulp=(await p.evaluate(speel,[n,r.nieuw,60,1]))[0]/60;}
   console.log(n,s,JSON.stringify(m),'->',r.nieuw===undefined?'NIETS':r.nieuw+' '+r.na.toFixed(2)+(r.naHulp!==undefined?' / '+r.naHulp.toFixed(2):''));}
  R[n]=r;if(++klaar%50===0){bewaar();console.log('klaar',klaar,'nog',lijst.length,Math.round((Date.now()-t0)/1000)+'s');}}}));
 bewaar();console.log('KLAAR',Math.round((Date.now()-t0)/1000)+'s');process.exit();})().catch(e=>{console.log(e);process.exit(1)});
