// Maakt of controleert de levels van Snoetjes (alles tussen LOGICA en EINDE LOGICA in games/snoetjes/index.html).
//   node tools/snoetjes-levels.js           controleren: één oplossing, elke stap zeker te weten, en hoe moeilijk
//   node tools/snoetjes-levels.js --maak    nieuwe levels maken en in het spel zetten; spelers krijgen dan andere levels
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'../games/snoetjes/index.html'),html=fs.readFileSync(F,'utf8');
const logica=html.match(/\/\*LOGICA\*\/([\s\S]*?)\/\*EINDE LOGICA\*\//)[1];
const {ziet,volgendeStap,puzzelUit}=new Function(logica+';return{ziet,volgendeStap,puzzelUit}')();

// hoogstens `max` oplossingen
function losOp(n,k,max){
  const uit=[],kol=[],opl=[],kl=[];
  (function rij(r){
    if(r===n){uit.push(opl.slice());return;}
    for(let c=0;c<n&&uit.length<max;c++){
      const q=k[r*n+c];if(kol[c]||kl[q]||(r&&Math.abs(opl[r-1]-c)<2))continue;
      kol[c]=kl[q]=1;opl[r]=c;rij(r+1);kol[c]=kl[q]=0;
    }
  })(0);
  return uit;
}
// punten voor de moeilijkheid, of -1 als het zonder gokken niet lukt
function moeilijk(P){
  const n=P.n,mag=new Array(n*n).fill(1),dier=new Array(n*n).fill(0);let punten=0,zwaarst=0;
  for(let klaar=0;klaar<n;){
    const s=volgendeStap(P,mag,dier);if(!s)return{punten:-1};
    punten+=s.gewicht;zwaarst=Math.max(zwaarst,s.gewicht);
    if(s.zet!==undefined){dier[s.zet]=1;klaar++;for(let i=0;i<n*n;i++)if(ziet(P,i,s.zet))mag[i]=0;}else for(const i of s.weg)mag[i]=0;
  }
  return{punten,zwaarst,opl:dier};
}
module.exports={losOp,moeilijk};

let z=20261224;const rnd=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const buren=(n,i)=>{const u=[];if(i>=n)u.push(i-n);if(i<n*n-n)u.push(i+n);if(i%n)u.push(i-1);if(i%n<n-1)u.push(i+1);return u;};
function heel(n,k,q,zonder){   // hangt kleur q nog aan elkaar zonder dit vakje?
  const v=[];for(let i=0;i<n*n;i++)if(k[i]===q&&i!==zonder)v.push(i);if(!v.length)return false;
  const gez={[v[0]]:1},st=[v[0]];let t=1;while(st.length)for(const j of buren(n,st.pop()))if(k[j]===q&&j!==zonder&&!gez[j]){gez[j]=1;t++;st.push(j);}
  return t===v.length;
}
function maak(n){
  let opl;do{const over=[...Array(n).keys()];opl=[];for(let r=0;r<n;r++)opl.push(over.splice(Math.floor(rnd()*over.length),1)[0]);}while(opl.some((c,r)=>r&&Math.abs(c-opl[r-1])<2));
  const k=new Array(n*n).fill(-1),zin=[];opl.forEach((c,r)=>{k[r*n+c]=r;zin.push(.15+rnd()*rnd()*2);});
  for(let vrij=n*n-n;vrij;){   // elke kleur groeit in haar eigen tempo
    let q=0,t=rnd()*zin.reduce((a,b)=>a+b);while((t-=zin[q])>0&&q<n-1)q++;
    const kan=[];for(let i=0;i<n*n;i++)if(k[i]<0&&buren(n,i).some(j=>k[j]===q))kan.push(i);
    if(!kan.length){zin[q]=0;continue;}
    k[kan[Math.floor(rnd()*kan.length)]]=q;vrij--;
  }
  for(let p=0;p<150;p++){   // zolang er nog een andere oplossing is: verkleur een vakje daarvan
    const u=losOp(n,k,3).filter(o=>o.some((c,r)=>c!==opl[r]));if(!u.length)return{n,k,opl};
    const a=u[Math.floor(rnd()*u.length)],kan=[];
    a.forEach((c,r)=>{const i=r*n+c;if(c===opl[r]||!heel(n,k,k[i],i))return;for(const j of buren(n,i))if(k[j]!==k[i])kan.push([i,k[j]]);});
    if(!kan.length)return null;const w=kan[Math.floor(rnd()*kan.length)];k[w[0]]=w[1];
  }
  return null;
}
const AANTAL=500,pittig=l=>l>=20&&l%10===0;
const maat=l=>l<4?5:l<11?6:l<24?7:l<50?8:pittig(l)?(l<100?8:l<250?9:10):l<120?[8,9,8,8,9][l%5]:[9,8,9,10,9][l%5];

if(require.main===module){
  if(process.argv.includes('--maak')){
    const nodig={};for(let l=1;l<=AANTAL;l++)nodig[maat(l)]=(nodig[maat(l)]||0)+1;
    const bak={};
    for(const n in nodig){
      const gez={};bak[n]=[];const doel=Math.max(nodig[n]*3,150);let t=0;
      while(bak[n].length<doel){t++;const P=maak(+n);if(!P)continue;const m=moeilijk(P);if(m.punten<0)continue;
        const maten=new Array(+n).fill(0);P.k.forEach(q=>maten[q]++);if(maten.filter(x=>x===1).length>1+(n<7))continue;   // te veel weggevers
        const s=P.k.map(q=>q.toString(36)).join('')+','+P.opl.join('');if(gez[s])continue;gez[s]=1;bak[n].push({s,m:m.punten});}
      bak[n].sort((a,b)=>a.m-b.m);console.log(n+'×'+n,t,'pogingen; punten van',bak[n][0].m,'tot',bak[n][bak[n].length-1].m,'midden',bak[n][bak[n].length>>1].m);
    }
    // binnen elke maat stijgt de moeilijkheid langzaam; de pittige levels nemen van achteraan
    const uit=[],teller={},gewoon={};for(let l=1;l<=AANTAL;l++)if(!pittig(l))gewoon[maat(l)]=(gewoon[maat(l)]||0)+1;
    for(let l=1;l<=AANTAL;l++){
      const n=maat(l),b=bak[n];let i;
      if(pittig(l))i=b.length-1-Math.floor(rnd()*b.length*.06);
      else{const f=(teller[n]=(teller[n]||0)+1)/gewoon[n],top=n<7?.6:.85;i=Math.floor((f*top*.75+rnd()*top*.25)*(b.length-1));}
      uit.push(b.splice(i,1)[0].s);
    }
    fs.writeFileSync(F,html.replace(/\/\*LEVELS\*\/[\s\S]*?\/\*EINDE LEVELS\*\//,()=>"/*LEVELS*/'"+uit.join(' ')+"'/*EINDE LEVELS*/"));
  }
  const L=fs.readFileSync(F,'utf8').match(/\/\*LEVELS\*\/'([^']*)'/)[1].split(' ');let fout=0;const reeks=[];
  L.forEach((s,i)=>{
    const sym=i%8,P=puzzelUit(s,sym),u=losOp(P.n,P.k,2),m=moeilijk(P);
    if(u.length!==1||u[0].join()!==P.opl.join()||m.punten<0||P.opl.some((c,r)=>!m.opl[r*P.n+c])){fout++;console.log('FOUT in level',i+1);}
    if(new Set(P.k).size!==P.n||P.k.some((q,j)=>j%7===0&&!heel(P.n,P.k,q,-1))){fout++;console.log('FOUTE KLEUREN in level',i+1);}
    reeks.push(P.n+':'+m.punten);
  });
  console.log(L.length+' levels nagekeken, '+fout+' fout. Maat en moeilijkheid:');for(let i=0;i<L.length;i+=50)console.log(String(i+1).padStart(4),reeks.slice(i,i+20).join(' '));
  process.exit(fout?1:0);
}
