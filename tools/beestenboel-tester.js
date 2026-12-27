/* DE tester van Beestenboel: elke meting van een level gebruikt deze speler, maak geen eigen versie. Afspraken: games/beestenboel/STANDAARDEN.md
   Gebruik: node tools/beestenboel-tester.js <keer> <level[:verdeling]> ...   bv. 1000 358 356:15   (Playwright nodig; +1 achter het level = met een keer Vegen)

   Ze speelt het echte spel en weet enkel wat een mens op het scherm ziet:
   - ze tikt alleen op dieren die in beeld zijn;
   - een dier achter een vraagteken is onbekend, en dat blijft het tot het wegvliegt;
   - een dier dat nog achter de rij hangt is ook onbekend: ze ziet aan de bel dat er nog iets zit, niet wat. Ze rekent erop dat het niet past;
   - zit een dier samen met een ander in een netje en is dat andere niet te zien, dan rekent ze op 2 plekken in de rij;
   - een sleutel telt pas mee als hij te zien is.
   Hoe ze speelt (afgesteld op 11 echte potjes van de eigenaar, en VASTGEZET op 27-12-2026: niet meer aanpassen, draai liever aan de grenzen):
   - 3 op de 10 tikken zijn willekeurig;
   - de helft van de potjes opent ze een vraagteken soms al vroeg, anders pas als er niets past. Met 1 vrije plek opent ze er enkel een als ze ook geen bel leeg krijgt;
   - 1 op de 10 keer ziet ze niet dat er iets past;
   - zit de rij vol en past er enkel nog iets achter een vraagteken, dan moet ze gokken (het spel toont dan geen vastzit-venster), of een hulpje nemen (H keer Vegen). */
const http=require('http'),fs=require('fs'),path=require('path'),MAP=path.join(__dirname,'..');
const speel=([N,P,K,H])=>{window.__stop=1;window.toon=()=>{};window.glinster=()=>{};window.bewaar=()=>{};const V=verdeel(N,P);let win=0,tik=0,druk=0;const fase=Array(10).fill(0),ftik=Array(10).fill(0);for(let q=0;q<K;q++){
 const T0=start(V);delete T0.sim;T0.extra=3;T0.streng=1;ruimOp(T0,[]);begin(N,{T:T0});const T=S.T;$('lastig').hidden=true;
 let sl=0;const stap=()=>{vluchten=[];natuur();waak();if(!(sl++%6))sleutelsAan(nu());__o+=16.7;},rust=k=>{for(let i=0;i<k;i++)stap();},raad=([b,j])=>!!(b.q&&b.q.includes(j)),half=([b,j])=>!!(b.paar&&b.paar.includes(j)&&b.paar.some(i=>!ziet([b,i]))),kost=x=>raad(x)?1:half(x)?2:nodig(T,...x),
  zicht=()=>kanTikken(T).filter(x=>ziet(x)&&kost(x)<=T.plek-T.rij.length);
 rust(240);const vroeg=Math.random()<.5;let z=0,hulp=H;while(T.over>0&&z++<400){if(T.dood)break;let c=zicht(),best=null;
  // nog 1 plek vrij en niets past: de helft van de keren kijkt ze eerst even rond, en soms komt er dan een dier tevoorschijn
  if(T.rij.length===T.plek-1&&!c.some(x=>kost(x)===0)&&Math.random()<.5)for(let i=0;i<700;i++){stap();c=zicht();if(c.some(x=>kost(x)===0)&&!rol||!rol&&(vroegZet===zet&&i>40||i>330))break;}
  if(!c.length){$('vast').hidden=true;gezien=0;let gok=[];for(let i=0;i<1500&&$('vast').hidden;i++){stap();c=zicht();if(c.length&&!rol)break;
    if(i>330&&!rol&&!vast(T,ziet)){gok=kanTikken(T).filter(x=>raad(x)&&ziet(x));if(gok.length)break;}}
   if(!c.length){if(hulp&&!T.dood&&T.rij.length){hulp--;stapelOp(T);for(const a of rij)if(!a.weg)stapel.push(a);rij=rij.filter(a=>a.weg);rijMaat();$('vast').hidden=true;gezien=0;rust(30);continue;}
    if(!gok.length)break;best=gok[Math.floor(Math.random()*gok.length)];}}
  // de helft van de potjes opent ze een vraagteken soms al vroeg, met nog minstens 3 plekken vrij, ook al past er iets anders
  if(!best&&vroeg&&T.rij.length<=T.plek-3&&Math.random()<.15){const v=c.filter(raad);if(v.length)best=v[Math.floor(Math.random()*v.length)];}
  // 1 op de 10 keer ziet ze niet dat er iets past. Zit de rij vol, dan gokt ze op een vraagteken als er een is
  const mist=Math.random()<.1,leeg=([b,j])=>!raad([b,j])&&!b.v.length&&b.d.filter(isDier).length===1;
  if(!best&&mist&&T.rij.length>=T.plek){const v=kanTikken(T).filter(x=>raad(x)&&ziet(x));if(v.length)best=v[Math.floor(Math.random()*v.length)];}
  if(!best){const o=c.filter(x=>kost(x)>0),p=mist&&o.length?[]:c.filter(x=>kost(x)===0),g=p.length?p:o.length?o:c,open=T.rij.length<=T.plek-3||T.rij.length===T.plek-1&&!o.some(leeg);let w=1e9;
   if(Math.random()<.3)best=g[Math.floor(Math.random()*g.length)];else for(const x of g){const[b,j]=x,q=kost(x),d=b.d.map((s,i)=>[s,i]).filter(a=>isDier(a[0])),
     s=(p.length?0:d.filter(a=>raad([b,a[1]])||!ziet([b,a[1]])||!T.kom.some(m=>m&&m.s===a[0])).length)+q*100+(raad(x)?open?-50:50:0)+d.length*.3-(b.sleutel&&bellen.get(b.id).sleutelT?.8:0)-(q&&!raad(x)&&T.rij.includes(b.d[j])?.35:0)+Math.random()*.3;if(s<w){w=s;best=x;}}}
  na(tikDier(T,...best));tik++;{const vol=T.rij.length>=T.plek-1?1:0,f=Math.min(9,Math.floor(10*(1-(T.over+T.rij.length)/T.totaal)));druk+=vol;ftik[f]++;fase[f]+=vol;}$('vast').hidden=true;rust(Math.random()<.5?30:4);}
 S.state='x';for(const id of['over','vast','lastig'])$(id).hidden=true;win+=T.over?0:1;}return[win,tik,druk,fase,ftik];};
/* vier telefoons (390x780) met het echte spel, waarin de klok met de hand vooruit gaat */
async function openen(aantal=4){const{chromium}=require('playwright');
 const srv=http.createServer((q,r)=>{const f=MAP+q.url.split('?')[0].replace(/\/$/,'/index.html');fs.readFile(f,(e,x)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('webp')?'image/webp':f.endsWith('js')?'text/javascript':'text/html'});r.end(x)})});
 await new Promise(k=>srv.listen(0,k));const paginas=[];
 for(let i=0;i<aantal;i++){const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(()=>setInterval(()=>{const n=document.getElementById('nieuw');if(n&&!n.hidden){const k=n.querySelector('button');k&&k.click();}},15));   // uitlegkaartjes wegklikken
  await p.addInitScript(()=>{localStorage.setItem('beestenboel-spel',JSON.stringify({v:2,mijl:1,level:4990,munten:2000,parels:100,veeg:99,net:99,hussel:99,dier:'vis',plek:'rif',gekocht:['dier:vis'],stand:null}));window.__o=0;const e=performance.now.bind(performance);performance.now=()=>e()+__o;const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__stop?0:ra(t=>f(performance.now()));});
  await p.goto('http://localhost:'+srv.address().port+'/games/beestenboel/');await p.waitForTimeout(300);paginas.push(p);}
 return paginas;}
const KEUS=fs.readFileSync(MAP+'/games/beestenboel/index.html','utf8').match(/LEVELKEUS='([^']*)'/)[1];
module.exports={speel,openen,KEUS};
if(require.main===module)(async()=>{const[,,keer,...wat]=process.argv,paginas=await openen(),werk=[],R=wat.map(()=>[0,0,0,Array(10).fill(0),Array(10).fill(0)]);
 const T=wat.map(w=>{const[a,h]=w.split('+'),[n,P]=a.split(':');return{n:+n,P:P===undefined?parseInt(KEUS[n-1],36):+P,h:+h||0};});
 T.forEach((t,i)=>{for(let k=0;k<+keer;k+=20)werk.push([i,Math.min(20,keer-k)]);});
 await Promise.all(paginas.map(async p=>{while(werk.length){const[i,k]=werk.shift(),x=await p.evaluate(speel,[T[i].n,T[i].P,k,T[i].h]),r=R[i];for(let j=0;j<3;j++)r[j]+=x[j];for(let j=0;j<10;j++){r[3][j]+=x[3][j];r[4][j]+=x[4][j];}}}));
 T.forEach((t,i)=>{const r=R[i],w=r[0]/keer,f=r[3].map((x,j)=>Math.round(100*x/(r[4][j]||1)));
  console.log(`level ${t.n} verdeling ${t.P}${t.h?' met hulpje':''}: lukt ${(100*w).toFixed(0)}% (+/-${(196*Math.sqrt(w*(1-w)/keer)).toFixed(0)}), rij bijna vol ${(100*r[2]/r[1]).toFixed(0)}%, per tiende van het level ${f.join(' ')}`);});
 process.exit();})().catch(e=>{console.log(e);process.exit(1)});
