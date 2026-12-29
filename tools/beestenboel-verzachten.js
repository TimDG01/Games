// Gebruik: node tools/beestenboel-verzachten.js <van> <tot> <uitvoer.json> [gewoon,vlam1,vlam3,rust]   (Playwright nodig)
// Speelt levels in het echte spel (390x780) met een nagebootste speler, en zoekt voor uitschieters een andere verdeling (LEVELKEUS).
// Zonder hulpje: gewoon 65-85% vanaf level 101 (ervoor minstens 50%), 1 vlam 30-55%, 3 vlammen 10-25% en met een keer Vegen minstens 50%.
// Een rustlevel (net na 3 vlammen of na elk 100e level) hoort zo'n 95% te lukken; vanaf 65% blijft het zoals het is. Alle afspraken: games/beestenboel/STANDAARDEN.md
// Schrijft enkel het uitvoerbestand (`nieuw`); tools/beestenboel-keus.js zet dat in de game. Stopt het, dan gaat het de volgende keer verder.
const{speel,openen,KEUS}=require('./beestenboel-tester.js'),fs=require('fs');const[,,VAN,TOT,UIT,SOORTEN='gewoon,vlam1,vlam3,rust']=process.argv;
(async()=>{const paginas=await openen();
 const R=fs.existsSync(UIT)?JSON.parse(fs.readFileSync(UIT)):{},t0=Date.now(),bewaar=()=>fs.writeFileSync(UIT,JSON.stringify(R));let klaar=0;
 const soort=n=>n%30===0&&n>=120?'vlam3':n>100&&(n%100===1||n%30===1&&n>120)?'rust':n%10?'gewoon':n>=20?'vlam1':'',lijst=[];for(let n=+VAN;n<=+TOT;n++)if(SOORTEN.split(',').includes(soort(n))&&!R[n])lijst.push(n);
 // stap voor stap: stop zodra het duidelijk is. grens(w,k): 1 = goed, 0 = fout, undefined = nog niet zeker
 const meet=async(p,n,P,h,stappen,grens)=>{let w=0,k=0,a=0,d=0;for(const t of stappen){const x=await p.evaluate(speel,[n,P,t-k,h]);w+=x[0];a+=x[1];d+=x[2];k=t;const g=grens(w/k,k,d/a);if(g!==undefined)return[g,w,k,+(100*d/a).toFixed(1)];}};
 const ruim=(lo,hi)=>(x,k)=>{const m=k>=100?0:1.15*Math.sqrt(.24/k);if(x<lo-m*1.4||x>hi+m*1.4)return 0;if((lo<=0||x>=lo+m)&&(hi>=1||x<=hi-m))return 1;if(k>=100)return x>=lo&&x<=hi?1:0;};
 // `streng` = voor een nieuwe verdeling: die moet ruim binnen de grenzen vallen. Geeft [goed?, winst zonder, potjes, druk, winst met hulpje, potjes]
 const S1=[8,16,28,50,100];
 const goed=async(p,n,P,s,streng)=>{
  if(s==='gewoon'){if(n<=100)return meet(p,n,P,0,S1,streng?ruim(.7,.95):ruim(.5,1));
   // druk: deel van de tikken waarna de rij bijna vol is. Dat bepaalt mee hoe zwaar een level voelt
   return meet(p,n,P,0,[16,32,70],(x,k,d)=>d<(streng?.12:.1)||d>(streng?.25:k<70?.3:.27)||x<(k<20?.45:k<40?.54:streng?.69:.63)?0:k<70?undefined:x<=(streng?.82:.87)?1:0);}
  if(s==='rust')return meet(p,n,P,0,[16,28,60],(x,k)=>x<(streng?.8:.5)?0:k>=60?(x>=(streng?.93:.65)?1:0):undefined);
  if(s==='vlam1')return meet(p,n,P,0,S1,streng?ruim(.34,.51):ruim(.3,n<100?1:.55));
  const b=await meet(p,n,P,0,S1,streng?ruim(.12,.23):ruim(.1,.26));if(!b[0])return b;
  const a=await meet(p,n,P,1,S1,streng?ruim(.55,1):ruim(.49,1));return[a[0],b[1],b[2],b[3],a[1],a[2]];};
 // nameting van een nieuwe verdeling, los van de keuze: wie de beste kiest, heeft soms gewoon geluk gehad
 const NA={gewoon:[.64,.86],rust:[.9,1],vlam1:[.29,.56],vlam3:[.08,.27]},midden={gewoon:.75,rust:.96,vlam1:.43,vlam3:.17};
 const na=async(p,n,P,s)=>{const x=(await p.evaluate(speel,[n,P,100,0]))[0]/100,h=s==='vlam3'?(await p.evaluate(speel,[n,P,100,1]))[0]/100:null;return{x,h,ok:n<=100?x>=.6:x>=NA[s][0]&&x<=NA[s][1]&&(h===null||h>=.48)};};
 await Promise.all(paginas.map(async p=>{while(lijst.length){const n=lijst.shift(),s=soort(n),P=parseInt(KEUS[n-1],36),m=await goed(p,n,P,s),r={s,P,m};
  if(!m[0]){const ver=x=>x[2]<28?9:Math.abs(x[1]/x[2]-midden[s])+(x[4]===undefined?0:Math.max(0,.5-x[4]/x[5]));let best=m;
   for(let i=1;i<24;i++){const Q=(P+i*7)%24,x=await goed(p,n,Q,s,1);
    if(x[0]){const y=await na(p,n,Q,s);if(y.ok){r.nieuw=Q;r.na=y.x;r.naHulp=y.h;break;}}
    if(ver(x)<ver(best)-.04){best=x;r.beste=Q;}}
   if(r.nieuw===undefined&&r.beste!==undefined){const y=await na(p,n,r.beste,s);r.nieuw=r.beste;r.na=y.x;r.naHulp=y.h;r.bijna=y.ok?0:1;}   // niets binnen de grenzen: dan de verdeling die er het dichtst bij komt
   console.log(n,s,JSON.stringify(m),'->',r.nieuw===undefined?'NIETS':r.nieuw+' '+r.na+(r.naHulp!==null?' / '+r.naHulp:'')+(r.bijna?' BIJNA':''));}
  R[n]=r;if(++klaar%50===0){bewaar();console.log('klaar',klaar,'nog',lijst.length,Math.round((Date.now()-t0)/1000)+'s');}}}));
 bewaar();console.log('KLAAR',Math.round((Date.now()-t0)/1000)+'s');process.exit();})().catch(e=>{console.log(e);process.exit(1)});
