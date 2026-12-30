// Speelt Racebaas na: een hele loopbaan met een gewone en een goede speler, zonder scherm.
//   node tools/racebaas-balans.js [aantal spelers] [aantal seizoenen]
//   node tools/racebaas-balans.js batterijen [races per circuit] [klasse]   dezelfde auto met elke batterijfunctie, op alle circuits
//   node tools/racebaas-balans.js circuits [races per circuit]              rijdt alle circuits na en meldt wie vastzit of niet kan pitten
// Per klasse: hoeveel seizoenen ze duurt, de gemiddelde plaats en hoe vaak er een race gewonnen wordt.
// De nagebootste speler ziet alleen wat ook op het scherm staat.
const fs=require('fs'),path=require('path'),map=path.join(__dirname,'../games/racebaas/');
const code=['circuitlijnen','circuits','regels','spullen'].map(f=>fs.readFileSync(map+f+'.js','utf8')).join('\n').replace(/^function toonGeld.*$/m,'function toonGeld(){}');
const localStorage={getItem:()=>null,setItem(){}},WAT=isNaN(+process.argv[2])?process.argv[2]:'',N=+process.argv[2]||12,S=+process.argv[3]||24,P=+process.argv[3]||10,KL=+process.argv[4]||4;
eval(code+`
const banen=CIRCUITS.map(maakBaan),EIGEN=(n)=>{const p=1.06+.13*(n-1);return{snel:17*p,bocht:23*p,kracht:9*p,pit:13*p,modus:10*p,tempo:8*p,inhalen:8*p,verdedigen:8*p,banden:8*p,start:8*p,regen:8*p};};
function denk(R,a,goed){
  const over=R.ronden-a.ronde+1;if(a.fin||a.uit)return;
  if(!a.pit&&!a.inpit&&kanPit(R,a)&&a.ronde>0){
    const n=R.nat,fout=a.band==='I'?n<(goed?.17:.08)||n>(goed?.76:.88)&&R.regen>.6:a.band==='W'?n<(goed?.34:.2):n>(goed?.3:.45),soort=!R.sprint&&R.droog&&Object.keys(a.soorten).length<2;
    if(fout||a.slijt>(goed?.78:.9)&&(over>1.5||soort)||soort&&over<=2||goed&&R.sc&&soort&&a.slijt>.35){const b=besteBand(R,a,over);if(!fout||b!==a.band)a.pit=b;}
  }
  if(goed){a.mode=a.slijt>.9?0:R.sc?0:a.kracht>.55||a.mode===2&&a.kracht>.06||over<2&&a.kracht>.06?2:1;gebruikModus(R,a);}
  else{if(rnd()<.03)a.mode=a.kracht>.4&&a.slijt<.7?2:1;if(rnd()<.12)gebruikModus(R,a);}
}
// de speler maakt een team. De goede speler houdt niets achter voor later, de gewone kiest zomaar iets wat hij kan betalen.
const vastAuto=process.env.AUTO||'';
function begin(goed){const a=STARTAUTOS.find(q=>q.id===vastAuto)||STARTAUTOS[Math.floor(rnd()*STARTAUTOS.length)];let geld=STARTBUDGET-a.prijs;const r=[];
  for(let i=0;i<2;i++){const l=STARTRIJDERS.filter(q=>r.indexOf(q[0])<0&&geld-q[1]>=(i?0:150)),k=goed?l[l.length-1]:l[Math.floor(rnd()*l.length)];r.push(k[0]);geld-=k[1];}
  maakSpel({naam:'Test',kleur:'oranje',auto:a.id,rijders:r});}
function oefen(goed){   // trainingspunten verdelen: de goede speler zet alles op tempo en inhalen, de gewone zomaar wat; hij gaat nooit naar een testdag
  for(const id of B.stoel){const x=ALLES[id];if(goed&&B.munten>testPrijs()*4)if(magTest(x)&&trainSom(x)<trainMax(x)){B.munten-=testPrijs();testdag(x);}
    for(let i=0;i<9;i++){const k=RIJDSTATS.filter(s=>magTrain(x,s));if(!k.length)break;if(goed){const s=['tempo','inhalen','banden','start','verdedigen','regen'].find(s=>trainNu(x,s)<specMax(x));if(!magTrain(x,s))break;train(x,s);}else train(x,k[Math.floor(rnd()*k.length)]);}}}
function koop(){   // verbetert eerst wat gemonteerd is, koopt daarna iets beters
  for(let r=0;r<40;r++){
    const beter=(x)=>x.soort==='deel'?som(punten(x,niv(x)||1))-som(punten(ALLES[B.zit[x.slot]])):som(punten(x,niv(x)||1))-Math.min.apply(null,B.stoel.map(i=>som(punten(ALLES[i]))));
    for(const x of alleX())if(niv(x)&&!gebruikt(x)&&beter(x)>0){if(x.soort==='deel')B.zit[x.slot]=x.id;else{const j=som(punten(ALLES[B.stoel[0]]))<som(punten(ALLES[B.stoel[1]]))?0:1;B.stoel[j]=x.id;}}
    const k=[];for(const x of alleX()){if(magUp(x)&&gebruikt(x))k.push([kostUp(x),(som(punten(x,niv(x)+1))-som(punten(x)))/kostUp(x),()=>{B.kaart[x.id]-=nodigK[niv(x)-1];B.heeft[x.id]++;}]);if(!niv(x)&&open(x)&&beter(x)>1)k.push([koopPrijs(x),beter(x)/koopPrijs(x)*.9,()=>geefKaart(x,1)]);}
    for(const a of B.aanbod||[]){const x=ALLES[a.id];if(!a.op&&gebruikt(x)&&!magUp(x))k.push([a.prijs,.02,()=>{a.op=1;geefKaart(x,a.n);}]);}
    const m=k.filter(q=>q[0]<=B.munten).sort((a,b)=>b[1]-a[1])[0];if(!m)break;B.munten-=m[0];m[2]();
  }
}
const rijd=(T,k,bat,o,goed,elke)=>{const R=maakRace(Object.assign({baan:T,klasse:KL,mijn:[0,1].map(j=>({code:'A'+j,naam:'A'+j,band:'M',k,bat}))},o));
  if(R.nat>.3)R.cars.slice(0,2).forEach(a=>{a.band=besteBand(R,a,9);a.soorten={[a.band]:1};});
  for(let i=0;i<20000&&!R.klaar;i++){stap(R,1/30);if(elke)elke(R);if(i%10===0)for(const a of R.cars.slice(0,2))denk(R,a,goed);}return R;};
if(WAT==='batterijen'){const u={};
  for(const f in BATTERIJFUNCTIES)u[f]={pl:0,n:0,per:banen.map(()=>[0,0]),st:0,inh:0};
  for(let r=0;r<P;r++)banen.forEach((T,q)=>{for(const f in u){const R=rijd(T,EIGEN(KL),f,{sprint:r%4===3},true),e=(R.cars[0].eind+R.cars[1].eind)/2;u[f].pl+=e;u[f].n++;u[f].per[q][0]+=e;u[f].per[q][1]++;u[f].st+=(R.cars[0].stootNr||0)+(R.cars[1].stootNr||0);u[f].inh+=R.cars[0].ingehaald+R.cars[1].ingehaald;}});
  const beste={};banen.forEach((T,q)=>{const b=Object.keys(u).sort((x,y)=>u[x].per[q][0]-u[y].per[q][0])[0];beste[b]=(beste[b]||0)+1;});
  for(const f in u)console.log(f.padEnd(12)+' plaats '+(u[f].pl/u[f].n).toFixed(2)+'  stoten per rijder '+(u[f].st/u[f].n/2).toFixed(1)+'  inhalen '+(u[f].inh/u[f].n/2).toFixed(1)+'  beste op '+(beste[f]||0)+' circuits');
}
if(WAT==='circuits')for(const T of banen){let d=0,inh=0,ai=0,st=0,fout=0,vast=0,uitv=0,sc=0,pits=0;
  for(let n=0;n<P;n++){const R=rijd(T,EIGEN(KL),'gewoon',{sprint:n%4===3,sc:n%2},false,R=>{for(const a of R.cars){a.stil=R.t>5&&!a.uit&&!a.stop&&a.v<5?(a.stil||0)+1/30:0;if(a.stil>12&&!a.hing){a.hing=1;vast++;}}});
    if(!R.klaar)fout++;d+=R.t;sc+=R.scGeweest;for(const a of R.cars){uitv+=a.uit;if(a.pit&&!a.fin&&!a.uit)pits++;if(a.mij)inh+=a.ingehaald/2;else{ai+=a.ingehaald/10;st+=a.stops/10;}}}
  console.log(T.c.naam.padEnd(18)+' ronden '+T.c.ronden+'  duur '+Math.round(d/P)+'s  inhalen '+(inh/P).toFixed(1)+'  anderen '+(ai/P).toFixed(1)+'  stops '+(st/P).toFixed(1)+'  safety car '+sc+'  uitgevallen '+uitv+'  vast '+vast+'  pit mislukt '+pits+'  niet klaar '+fout);}
globalThis.uit={};
if(!WAT)for(const goed of[false,true]){const per={};
  for(let n=0;n<N;n++){begin(goed);
    for(let s=0;s<S;s++){nieuwSeizoen();const q=per[B.klasse]=per[B.klasse]||{sz:0,pl:0,win:0,r:0,munt:0,pod:0,sp:0,duur:0,inh:0};q.sz++;
      while(B.seizoen.race<4){koop();oefen(goed);const Z=B.seizoen,sprint=Z.race===Z.sprint,baan=banen[Z.k[Z.race]],m=['M','M'];
        const R=maakRace({baan,klasse:B.klasse,sprint,weer:zaad(Z.zaad+Z.race*977),mijn:B.stoel.map((id,j)=>({code:id,naam:id,band:'M',bat:ALLES[B.zit.batterij].f,k:Object.assign({},autoStats(),punten(ALLES[id]))}))});
        if(R.nat>.3)R.cars.slice(0,2).forEach(a=>{a.band=besteBand(R,a,9);a.soorten={[a.band]:1};});
        for(let i=0;i<20000&&!R.klaar;i++){stap(R,1/30);if(i%10===0)for(const a of R.cars.slice(0,2))denk(R,a,goed);}
        const me=R.cars.slice(0,2),best=Math.min(me[0].eind,me[1].eind),mk=maalK()*(sprint?.65:1);let mu=0;R.uitslag.forEach((a,i)=>{const c=a.mij?'#'+a.j:a.code;Z.punt[c]=(Z.punt[c]||0)+(a.uit?0:(sprint?SPRINT:PUNTEN)[i]);if(a.mij)mu+=Math.round(LOON[i]*mk);});
        mu+=(me[0].ingehaald+me[1].ingehaald)*4+25;B.munten+=mu;q.munt+=mu;q.r++;q.pl+=(me[0].eind+me[1].eind)/2;q.win+=best===1;q.pod+=best<4;q.duur+=R.t;q.inh+=(me[0].ingehaald+me[1].ingehaald)/2;q.sp+=teamScore();
        me.forEach(a=>geefTraining(a.code,raceTraining(a)));B.races++;vulKoffer(best===1?'goud':best<4?'zilver':'brons');Z.race++;maakAanbod();}
      const p=teamStand().findIndex(q=>q.i===0)+1;B.munten+=[400,220,120,80,60,50][p-1]*maalK();vulKoffer(p===1?'kampioen':p===2?'goud':'zilver');if(p<=2)B.klasse++;}
    (per.eind=per.eind||[]).push(B.klasse);}
  uit[goed?'goed':'gewoon']=per;}
`);
for(const k in globalThis.uit){console.log(k.toUpperCase()+' (eindigt na '+S+' seizoenen in klasse '+uit[k].eind.sort((a,b)=>a-b).join(' ')+')');
  for(const c in uit[k])if(c!=='eind'){const q=uit[k][c];console.log(' klasse '+c.padStart(2)+'  seizoenen/klasse '+(q.sz/uit[k].eind.filter(e=>e>=c).length).toFixed(1)+'  plaats '+(q.pl/q.r).toFixed(1)+'  zege '+Math.round(q.win/q.r*100)+'%  podium '+Math.round(q.pod/q.r*100)+'%  inhalen '+(q.inh/q.r).toFixed(1)+'  munten '+Math.round(q.munt/q.r)+'  duur '+Math.round(q.duur/q.r)+'s  team '+Math.round(q.sp/q.r));}}
