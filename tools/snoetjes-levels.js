// Maakt of controleert de levels van Snoetjes (alles tussen LOGICA en EINDE LOGICA in games/snoetjes/index.html).
//   node tools/snoetjes-levels.js                  controleren: één oplossing, elke stap zeker te weten, en hoe moeilijk
//   node tools/snoetjes-levels.js --bij            levels bijmaken achter de bestaande, tot `aantal` in SOORT bereikt is; de bestaande blijven gelijk
//   node tools/snoetjes-levels.js --maak           alle gewone levels nieuw maken; spelers krijgen dan andere levels
//   node tools/snoetjes-levels.js --maak-tweelingen   hetzelfde voor Tweelingen, met twee dieren per kleur, rij en kolom
const fs=require('fs'),path=require('path'),os=require('os'),W=require('worker_threads');
const F=path.join(__dirname,'../games/snoetjes/index.html'),html=fs.readFileSync(F,'utf8');
const logica=html.match(/\/\*LOGICA\*\/([\s\S]*?)\/\*EINDE LOGICA\*\//)[1];
const {ziet,vol_,volgendeStap,puzzelUit}=new Function(logica+';return{ziet,vol_,volgendeStap,puzzelUit}')();

// hoogstens `max` oplossingen, elk als lijst van vakjes
function losOp(n,k,d,max){
  const uit=[],kol=new Array(n).fill(0),kl=new Array(n).fill(0),opl=[],laatst=new Array(n).fill(-1);k.forEach((q,i)=>{laatst[q]=Math.floor(i/n);});
  (function rij(r,van,nog){
    if(uit.length>=max)return;
    if(!nog){
      for(let q=0;q<n;q++)if(kl[q]<d&&laatst[q]<=r||kol[q]+n-1-r<d)return;   // een kleur of kolom die nooit meer vol raakt
      if(r===n-1){uit.push(opl.slice());return;}
      return rij(r+1,0,d);
    }
    for(let c=van;c<n;c++){
      const i=r*n+c,q=k[i];if(kol[c]>=d||kl[q]>=d)continue;
      let vrij=true;for(let j=opl.length-1;j>=0&&opl[j]>=(r-1)*n;j--){const e=opl[j];if(Math.abs(Math.floor(e/n)-r)<2&&Math.abs(e%n-c)<2){vrij=false;break;}}
      if(!vrij)continue;
      kol[c]++;kl[q]++;opl.push(i);rij(r,c+1,nog-1);opl.pop();kol[c]--;kl[q]--;
    }
  })(0,0,d);
  return uit.map(o=>o.sort((a,b)=>a-b));
}
// punten voor de moeilijkheid, of -1 als het zonder gokken niet lukt
function moeilijk(P){
  const n=P.n,mag=new Array(n*n).fill(1),dier=new Array(n*n).fill(0);let punten=0;
  for(let klaar=0;klaar<n*P.d;){
    const s=volgendeStap(P,mag,dier);if(!s)return{punten:-1};
    punten+=s.gewicht;
    if(s.zet!==undefined){dier[s.zet]=1;klaar++;if(P.d===1){for(let i=0;i<n*n;i++)if(ziet(P,i,s.zet))mag[i]=0;}else vol_(P,dier).forEach((x,i)=>{if(x)mag[i]=0;});}
    else for(const i of s.weg)mag[i]=0;
  }
  return{punten,opl:dier};
}

let z=20261224;const rnd=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hussel=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
const buren=(n,i)=>{const u=[];if(i>=n)u.push(i-n);if(i<n*n-n)u.push(i+n);if(i%n)u.push(i-1);if(i%n<n-1)u.push(i+1);return u;};
function heel(n,k,q,zonder){   // hangt kleur q nog aan elkaar zonder dit vakje?
  const v=[];for(let i=0;i<n*n;i++)if(k[i]===q&&i!==zonder)v.push(i);if(!v.length)return false;
  const gez={[v[0]]:1},st=[v[0]];let t=1;while(st.length)for(const j of buren(n,st.pop()))if(k[j]===q&&j!==zonder&&!gez[j]){gez[j]=1;t++;st.push(j);}
  return t===v.length;
}
function groei(n,k,herstel,opl){   // vul de rest: elke kleur groeit in haar eigen tempo; maak daarna andere oplossingen onmogelijk
  const zin=[],d=opl.length/n;for(let q=0;q<n;q++)zin.push(.15+rnd()*rnd()*2);
  for(let vrij=k.filter(x=>x<0).length;vrij;){
    let q=0,t=rnd()*zin.reduce((a,b)=>a+b);while((t-=zin[q])>0&&q<n-1)q++;
    const kan=[];for(let i=0;i<n*n;i++)if(k[i]<0&&buren(n,i).some(j=>k[j]===q))kan.push(i);
    if(!kan.length){zin[q]=0;if(!zin.some(x=>x))return null;continue;}
    k[kan[Math.floor(rnd()*kan.length)]]=q;vrij--;
  }
  const is={};opl.forEach(i=>{is[i]=1;});
  for(let p=0;p<herstel;p++){
    const u=losOp(n,k,d,3).filter(o=>o.some(i=>!is[i]));if(!u.length)return{n,k,d,opl};
    const a=u[Math.floor(rnd()*u.length)],kan=[];
    for(const i of a){if(is[i]||!heel(n,k,k[i],i))continue;for(const j of buren(n,i))if(k[j]!==k[i])kan.push([i,k[j]]);}
    if(!kan.length)return null;const w=kan[Math.floor(rnd()*kan.length)];k[w[0]]=w[1];
  }
  return null;
}
function maak(n){
  let o;do{const over=[...Array(n).keys()];o=[];for(let r=0;r<n;r++)o.push(over.splice(Math.floor(rnd()*over.length),1)[0]);}while(o.some((c,r)=>r&&Math.abs(c-o[r-1])<2));
  const k=new Array(n*n).fill(-1);o.forEach((c,r)=>{k[r*n+c]=r;});
  return groei(n,k,150,o.map((c,r)=>r*n+c));
}
function maakTweelingen(n){
  // een willekeurige plaatsing zonder kleuren (elk vakje een kleur die nooit vol raakt), en daarna telkens twee dieren die dicht bij elkaar zitten in één kleur
  const opl=plaatsing(n),k=new Array(n*n).fill(-1),over=hussel(opl.slice());let q=0;
  while(over.length){
    const a=over.pop(),van={[a]:-1},rij=[a];let b=-1;
    while(rij.length&&b<0){const x=rij.shift();for(const y of hussel(buren(n,x)))if(van[y]===undefined&&k[y]<0){if(over.indexOf(y)>=0){van[y]=x;b=y;break;}if(opl.indexOf(y)<0){van[y]=x;rij.push(y);}}}
    if(b<0)return null;over.splice(over.indexOf(b),1);for(let x=b;x>=0;x=van[x])k[x]=q;q++;
  }
  return groei(n,k,120,opl);
}
function plaatsing(n){
  for(;;){
    const kol=new Array(n).fill(0),opl=[];let goed=true;
    for(let r=0;r<n&&goed;r++){
      const kan=[];for(let a=0;a<n;a++)for(let b=a+2;b<n;b++)if(kol[a]<2&&kol[b]<2&&!opl.some(e=>e>=(r-1)*n&&(Math.abs(e%n-a)<2||Math.abs(e%n-b)<2)))kan.push([a,b]);
      if(!kan.length){goed=false;break;}const[a,b]=kan[Math.floor(rnd()*kan.length)];kol[a]++;kol[b]++;opl.push(r*n+a,r*n+b);
    }
    if(goed)return opl;
  }
}
const tekst=P=>{const o=[];for(let r=0;r<P.n;r++)o.push(P.opl.filter(i=>Math.floor(i/P.n)===r).map(i=>i%P.n).join(''));return P.k.map(q=>q.toString(36)).join('')+','+o.join('');};
const pittig=l=>l>=20&&l%10===0;
const SOORT={
  gewoon:{aantal:1500,maak,merk:'LEVELS',maat:l=>l<4?5:l<11?6:l<24?7:l<50?8:pittig(l)?(l<100?8:l<250?9:10):l<120?[8,9,8,8,9][l%5]:[9,8,9,10,9][l%5]},
  tweelingen:{aantal:800,maak:maakTweelingen,merk:'LEVELS2',maat:l=>l<16?9:pittig(l)?(l<60?9:10):l<60?[9,9,10][l%3]:[10,9,10][l%3]},
};
function voorraad(S,n,doel,gez){   // zoveel verschillende borden van deze maat, met hun moeilijkheid
  const uit=[];
  while(uit.length<doel){
    const P=S.maak(n);if(!P)continue;const m=moeilijk(P);if(m.punten<0)continue;
    if(P.d===1){const maten=new Array(n).fill(0);P.k.forEach(q=>maten[q]++);if(maten.filter(x=>x===1).length>1+(n<7))continue;}   // te veel weggevers
    const s=tekst(P);if(gez[s])continue;gez[s]=1;uit.push({s,m:m.punten});
  }
  return uit;
}
const lees=S=>fs.readFileSync(F,'utf8').match(new RegExp('/\\*'+S.merk+"\\*/'([^']*)'"))[1].split(' ');
const doelen=(S,van)=>{const u={};for(let l=van+1;l<=S.aantal;l++)u[S.maat(l)]=(u[S.maat(l)]||0)+1;return u;};
// verdeelt de borden: binnen elke maat stijgt de moeilijkheid langzaam, de pittige levels nemen van achteraan
function schrijf(S,bak,al){
  const uit=al.slice(),teller={},gewoon={},begin=al.length?.45:0;   // bijgemaakte levels beginnen niet opnieuw bij de gemakkelijkste
  for(const n in bak){bak[n].sort((a,b)=>a.m-b.m);console.log(n+'×'+n,bak[n].length,'borden; punten van',bak[n][0].m,'tot',bak[n][bak[n].length-1].m,'midden',bak[n][bak[n].length>>1].m);}
  for(let l=al.length+1;l<=S.aantal;l++)if(!pittig(l))gewoon[S.maat(l)]=(gewoon[S.maat(l)]||0)+1;
  for(let l=al.length+1;l<=S.aantal;l++){
    const n=S.maat(l),b=bak[n];let i;
    if(pittig(l))i=b.length-1-Math.floor(rnd()*b.length*.06);
    else{const f=begin+(1-begin)*(teller[n]=(teller[n]||0)+1)/gewoon[n],top=n<7?.6:.85;i=Math.floor((f*top*.75+rnd()*top*.25)*(b.length-1));}
    uit.push(b.splice(i,1)[0].s);
  }
  fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(new RegExp('/\\*'+S.merk+'\\*/[\\s\\S]*?/\\*EINDE '+S.merk+'\\*/'),()=>'/*'+S.merk+"*/'"+uit.join(' ')+"'/*EINDE "+S.merk+'*/'));
}
async function maakReeks(naam,al){   // op alle processoren samen
  const S=SOORT[naam],d=doelen(S,al.length),N=os.cpus().length,doel={},bak={},gez={};if(!Object.keys(d).length)return;
  al.forEach(s=>{gez[s]=1;});for(const n in d){doel[n]=Math.ceil(Math.max(d[n]*2.5,150)/N);bak[n]=[];}
  const r=await Promise.all([...Array(N).keys()].map(i=>new Promise((k,x)=>{const w=new W.Worker(__filename,{workerData:{snoetjes:naam,zaad:9000+al.length*31+i*7919,doel}});w.on('message',k);w.on('error',x);})));
  for(const u of r)for(const n in u)for(const p of u[n])if(!gez[p.s]){gez[p.s]=1;bak[n].push(p);}
  schrijf(S,bak,al);
}
function kijkNa(naam){
  const S=SOORT[naam],L=lees(S);let fout=0;const reeks=[];
  L.forEach((s,i)=>{
    const P=puzzelUit(s,i%8),u=losOp(P.n,P.k,P.d,2),m=moeilijk(P);
    if(u.length!==1||u[0].join()!==P.opl.join()||m.punten<0||P.opl.some(i=>!m.opl[i])){fout++;console.log('FOUT in level',i+1);}
    if(new Set(P.k).size!==P.n||[...Array(P.n).keys()].some(q=>!heel(P.n,P.k,q,-1))){fout++;console.log('FOUTE KLEUREN in level',i+1);}
    reeks.push(P.n+':'+m.punten);
  });
  if(new Set(L).size!==L.length){fout++;console.log('DUBBELE LEVELS');}
  console.log(naam+': '+L.length+' levels nagekeken, '+fout+' fout. Maat en moeilijkheid:');for(let i=0;i<L.length;i+=50)console.log(String(i+1).padStart(4),reeks.slice(i,i+20).join(' '));
  return fout;
}
module.exports={losOp,moeilijk,maakTweelingen,puzzelUit};

if(!W.isMainThread&&W.workerData&&W.workerData.snoetjes){
  const w=W.workerData;z=w.zaad;const uit={};for(const n in w.doel)uit[n]=voorraad(SOORT[w.snoetjes],+n,w.doel[n],{});W.parentPort.postMessage(uit);
}else if(require.main===module)(async()=>{
  const wil=x=>process.argv.includes(x);
  if(wil('--maak'))await maakReeks('gewoon',[]);
  if(wil('--maak-tweelingen'))await maakReeks('tweelingen',[]);
  if(wil('--bij'))for(const naam in SOORT)await maakReeks(naam,lees(SOORT[naam]));
  process.exit(kijkNa('gewoon')+kijkNa('tweelingen')?1:0);
})();
