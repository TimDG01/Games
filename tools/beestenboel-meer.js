// Gebruik: node tools/beestenboel-meer.js <uitvoer.json> <level> <level> ...   (Playwright nodig)
// Voor levels waarvoor geen van de 24 verdelingen binnen de grenzen van STANDAARDEN.md valt: probeert ze met 1 tot 4 keer 3 dieren meer (of wat er in de omgevingsvariabele MEER staat, bv. MEER=-1,-2,5).
// Dat geeft telkens 24 heel andere verdelingen. Zet het resultaat in de game met tools/beestenboel-keus.js.
const{speel,openen,KEUS}=require('./beestenboel-tester.js'),fs=require('fs'),[,,UIT,...L]=process.argv;
const MEREN=(process.env.MEER||"1,2,3,4").split(",").map(Number);   // zoveel keer 3 dieren meer; onder nul is minder
const GRENS={gewoon:[.65,.85],rust:[.9,1],vlam1:[.3,.55],vlam3:[.1,.25]},soort=n=>n%30===0?'vlam3':n%100===1||n%30===1?'rust':n%10?'gewoon':'vlam1';
(async()=>{const paginas=await openen(),R=fs.existsSync(UIT)?JSON.parse(fs.readFileSync(UIT)):{},lijst=L.filter(n=>!R[n]);
 await Promise.all(paginas.map(async p=>{await p.evaluate(()=>{const oud=recept;window.__m=0;recept=n=>{const r=oud(n);r.trio+=__m-(MEER[n]||0);return r;};});
  const zoek=async(n,s)=>{const[lo,hi]=GRENS[s],drie=s==='vlam3',meet=async(q,k,h)=>{const y=await p.evaluate(speel,[n,q,k,h]);return[y[0]/k,y[2]/y[1]];};
   for(const meer of MEREN){await p.evaluate(m=>{__m=m;},meer);
    for(let q=0;q<24;q++){const[x]=await meet(q,20,0);if(x<lo-.09||x>hi+.1||drie&&(await meet(q,20,1))[0]<.5)continue;   // eerst vlug, dan pas grondig
     const[na,druk]=await meet(q,150,0);if(na<lo+.02||na>(s==='rust'?1:hi-.02)||s==='gewoon'&&(druk<.08||druk>.28))continue;
     const naHulp=drie?(await meet(q,150,1))[0]:null;if(!drie||naHulp>=.55)return{nieuw:q,meer,na,naHulp,druk};}}
   return{};};
  while(lijst.length){const n=+lijst.shift(),s=soort(n);R[n]={s,P:parseInt(KEUS[n-1],36),...await zoek(n,s)};fs.writeFileSync(UIT,JSON.stringify(R));console.log(n,s,JSON.stringify(R[n]));}}));
 process.exit();})().catch(e=>{console.log(e);process.exit(1);});
