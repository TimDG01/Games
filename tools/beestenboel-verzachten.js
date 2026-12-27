// Gebruik: node tools/beestenboel-verzachten.js <van> <tot> <uitvoer.json> [gewoon,vlam1,vlam3,rust]   (Playwright nodig)
// Speelt levels in het echte spel (390x780) met een nagebootste speler, en zoekt voor uitschieters een andere verdeling (LEVELKEUS).
// Zonder hulpje: gewoon 70-90% vanaf level 101 en de rij geregeld bijna vol (ervoor minstens 60%), 1 vlam 45-75%, 3 vlammen hoogstens 35% en met een keer Vegen minstens 70%.
// Een rustlevel (net na 3 vlammen of na elk 100e level) hoort zo'n 95% te lukken. Alle afspraken: games/beestenboel/STANDAARDEN.md
// Schrijft enkel het uitvoerbestand (`nieuw`); tools/beestenboel-keus.js zet dat in de game. Stopt het, dan gaat het de volgende keer verder.
const{speel,openen,KEUS}=require('./beestenboel-tester.js'),fs=require('fs');const[,,VAN,TOT,UIT,SOORTEN='gewoon,vlam1,vlam3,rust']=process.argv;
(async()=>{const paginas=await openen();
 const R=fs.existsSync(UIT)?JSON.parse(fs.readFileSync(UIT)):{},t0=Date.now(),bewaar=()=>fs.writeFileSync(UIT,JSON.stringify(R));let klaar=0;
 const soort=n=>n%30===0&&n>=120?'vlam3':n>100&&(n%100===1||n%30===1&&n>120)?'rust':n%10?'gewoon':n>=20?'vlam1':'',lijst=[];for(let n=+VAN;n<=+TOT;n++)if(SOORTEN.split(',').includes(soort(n))&&!R[n])lijst.push(n);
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
