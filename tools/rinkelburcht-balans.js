// Speelt Rinkelburcht na zonder beeld en meet hoeveel munten je terugkrijgt, hoe snel de levels gaan en hoe zwaar het rekent.
//   node tools/rinkelburcht-balans.js [munten om te gooien] [aantal spelers] [zijkant|midden|overal]
// De nagebootste speler mikt willekeurig (overal), in het midden of aan de kanten, en kijkt niet naar de tafel.
const fs=require('fs'),path=require('path'),map=path.join(__dirname,'../games/rinkelburcht/');
const keer=+process.argv[2]||1500,spelers=+process.argv[3]||3,mik=process.argv[4]||'overal';
global.localStorage={getItem:()=>null,setItem(){}};
// PROEF='VOOR:4=>VOOR:3.4;;setFriction(.32)=>setFriction(.2)' probeert andere getallen zonder het spel te veranderen
let bron=fs.readFileSync(map+'schuif.js','utf8');
for(const r of (process.env.PROEF||'').split(';;'))if(r){const[a,b]=r.split('=>');if(bron.indexOf(a)<0)throw new Error('niet gevonden: '+a);bron=bron.split(a).join(b);}
(async()=>{
  for(let s=0;s<spelers;s++){
    let z=1000+s*77;const rnd=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const S=new Function(fs.readFileSync(map+'lib/rapier3d-0.11.2.min.js','utf8')+';'+bron.replace('if(typeof module','if(0&&typeof module')+';return SCHUIF;')();
    const tel={},T=[];let duur=0,meest=0,log=[];
    await S.start((n,g)=>{const k=n==='mis'||n==='munt'?n+(g.k==='prijs'?'-prijs':g.k==='goud'?'':'-bijz'):n;tel[k]=(tel[k]||0)+1;if(n==='level')log.push(g.level+':'+Math.round(duur)+'s');},rnd);
    const begin=S.B.munten=10000;let n=0,terug=0;
    while(n<keer){
      const x=mik==='midden'?(rnd()-.5)*2:mik==='zijkant'?(rnd()<.5?-1:1)*(1.4+rnd()):(rnd()-.5)*5;
      if(Math.floor(duur/.9)>=n&&S.gooi(x)===true)n++;
      if(S.B.meter>=S.meterVol())S.schud();
      const t=process.hrtime.bigint();S.stap();T.push(Number(process.hrtime.bigint()-t)/1e6);duur+=S.DT;meest=Math.max(meest,S.dingen.length);
    }
    T.sort((a,b)=>a-b);
    console.log('speler',s+1,'terug',((S.B.munten-begin+keer)/keer*100).toFixed(0)+'%','level',S.B.level,'op tafel',S.dingen.length,'hoogstens',meest,'prijzen',S.B.prijzen.reduce((a,b)=>a+b),'stap med',T[T.length>>1].toFixed(2),'p95',T[Math.floor(T.length*.95)].toFixed(2)+'ms');
    console.log('  ',JSON.stringify(tel));if(!s)console.log('   levels',log.join(' '));
  }
})();
