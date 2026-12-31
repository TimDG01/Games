// Speelt Racebaas na: een hele loopbaan met een zwakke, een gewone en een goede speler, zonder scherm.
//   node tools/racebaas-balans.js [aantal spelers] [aantal seizoenen]
//   met SPELER=zwak, gewoon, goed of team enkel die ene. team: het spel regelt alles zelf (versnellen of Automatisch)
//   met SPONSOR=0 zonder sponsors (anders kiest de speler telkens zomaar een van de drie)
//   met PRESTIGE=2 begint iedereen met prestige 2
//   node tools/racebaas-balans.js banden [races]                             hoeveel ronden een set langer meegaat met de spec Banden
//   node tools/racebaas-balans.js batterijen [races per circuit] [klasse]   dezelfde auto met elke batterijfunctie, op alle circuits
//   node tools/racebaas-balans.js boosts [races per circuit] [klasse]       wat elke boost oplevert, vooraan, midden en achteraan gestart. ENKEL=pit,modus voor enkele, EXTRA='{"pit":1}' om andere waarden te proberen
//   node tools/racebaas-balans.js pitteam [races per circuit] [klasse]      wat een half en een volledig getraind pitteam oplevert tegenover een beginnend
//   node tools/racebaas-balans.js circuits [races per circuit]              rijdt alle circuits na en meldt wie vastzit of niet kan pitten
//   node tools/racebaas-balans.js schade [races per circuit] [klasse]       wat schade kost: een vleugel verliezen in de race, en starten met een auto die niet hersteld is. KRACHT=1.5 maakt de auto sterker, TRAAGHEID=.012 probeert een andere SCHADETRAAG
//   node tools/racebaas-balans.js ongelukken [races per circuit]            hoe ongelukken gebeuren: per soort hoe vaak het lukt, wat er in de plaats kwam, en of niemand door een wand gaat
// Per klasse: hoeveel seizoenen ze duurt, de gemiddelde plaats en hoe vaak er een race gewonnen wordt.
// De nagebootste speler ziet alleen wat ook op het scherm staat.
const fs=require('fs'),path=require('path'),map=path.join(__dirname,'../games/racebaas/');
const code=['circuitlijnen','circuits','regels','spullen'].map(f=>fs.readFileSync(map+f+'.js','utf8')).join('\n').replace(/SCHADETRAAG=[.\d]+/,m=>process.env.TRAAGHEID?'SCHADETRAAG='+process.env.TRAAGHEID:m).replace(/^function toonGeld.*$/m,'function toonGeld(){}');
const localStorage={getItem:()=>null,setItem(){}},WAT=isNaN(+process.argv[2])?process.argv[2]:'',N=+process.argv[2]||12,S=+process.argv[3]||24,P=+process.argv[3]||10,KL=+process.argv[4]||4;
eval(code+`
const banen=CIRCUITS.map(maakBaan),EIGEN=(n)=>{const p=1.06+.13*(n-1);return{snel:17*p,bocht:23*p,kracht:9*p,pit:13*p,modus:10*p,tempo:8*p,inhalen:8*p,verdedigen:8*p,banden:8*p,start:8*p,regen:8*p};};
// de zwakke speler zit nooit aan het tempo of de inhaalmodus, wisselt te laat, kiest altijd zacht en vergeet de verplichte tweede soort
function denk(R,a,goed){
  const zwak=goed==='zwak';if(zwak){goed=false;const over=R.ronden-a.ronde+1;if(!a.fin&&!a.uit&&!a.pit&&!a.inpit&&a.ronde>0&&kanPit(R,a)&&(a.slijt>.97||R.nat>.5&&!NATBAND[a.band]||R.nat<.05&&NATBAND[a.band])&&over>1.5)a.pit=R.nat>.4?'I':'Z';a.mode=1;return;}
  const over=R.ronden-a.ronde+1;if(a.fin||a.uit)return;
  if(!a.pit&&!a.inpit&&kanPit(R,a)&&a.ronde>0){
    const n=R.nat,fout=a.band==='I'?n<(goed?.17:.08)||n>(goed?.76:.88)&&R.regen>.6:a.band==='W'?n<(goed?.34:.2):n>(goed?.3:.45),soort=!R.sprint&&R.droog&&Object.keys(a.soorten).length<2;
    if(fout||a.slijt>(goed?.78:.9)&&(over>1.5||soort)||soort&&over<=2||goed&&R.sc&&soort&&a.slijt>.35){const b=besteBand(R,a,over);if(!fout||b!==a.band)a.pit=b;}
  }
  if(goed){a.mode=a.slijt>.9?0:R.sc?0:a.kracht>.55||a.mode===2&&a.kracht>.06||over<2&&a.kracht>.06?2:1;gebruikModus(R,a);}
  else{if(rnd()<.03)a.mode=a.kracht>.4&&a.slijt<.7?2:1;if(rnd()<.12)gebruikModus(R,a);}
}
// de speler maakt een team. De goede speler houdt niets achter voor later, de gewone kiest zomaar iets wat hij kan betalen.
const zwakKoop=()=>{for(const x of alleX())if(magUp(x)&&gebruikt(x)&&kostUp(x)<=B.munten){B.munten-=kostUp(x);verbeter(x);return 1;}return 0;};   // verbetert zomaar het eerste wat kan, één ding per race, en koopt nooit iets
const vastAuto=process.env.AUTO||'';
function begin(goed){const a=STARTAUTOS.find(q=>q.id===vastAuto)||STARTAUTOS[Math.floor(rnd()*STARTAUTOS.length)];let geld=STARTBUDGET-a.prijs;const r=[];
  for(let i=0;i<2;i++){const l=STARTRIJDERS.filter(q=>r.indexOf(q[0])<0&&geld-q[1]>=(i?0:180)),k=goed?l[l.length-1]:l[Math.floor(rnd()*l.length)];r.push(k[0]);geld-=k[1];}
  maakSpel({naam:'Test',kleur:'oranje',auto:a.id,rijders:r});}
let beterN=0;
function oefen(goed){   // trainingspunten verdelen: de goede speler zet alles op tempo en inhalen, de gewone zomaar wat; hij gaat nooit naar een testdag
  for(const id of B.stoel){const x=ALLES[id];if(goed&&B.munten>testPrijs()*4)if(magTest(x)&&trainSom(x)<trainMax(x)){B.munten-=testPrijs();testdag(x);}
    for(let i=0;i<9;i++){const k=RIJDSTATS.filter(s=>magTrain(x,s));if(!k.length)break;if(goed){const s=['tempo','inhalen','banden','start','verdedigen','regen'].find(s=>trainNu(x,s)<specMax(x));if(!magTrain(x,s))break;train(x,s);}else{beterN++;train(x,k[Math.floor(rnd()*k.length)]);}}}}
function koop(){   // verbetert eerst wat gemonteerd is, koopt daarna iets beters
  for(let r=0;r<40;r++){
    const beter=(x)=>x.soort==='deel'?som(punten(x,niv(x)||1))-som(punten(ALLES[B.zit[x.slot]])):som(punten(x,niv(x)||1))-Math.min.apply(null,B.stoel.map(i=>som(punten(ALLES[i]))));
    for(const x of alleX())if(niv(x)&&!gebruikt(x)&&beter(x)>0){if(x.soort==='deel')B.zit[x.slot]=x.id;else{const j=som(punten(ALLES[B.stoel[0]]))<som(punten(ALLES[B.stoel[1]]))?0:1;B.stoel[j]=x.id;}}
    const k=[];for(const x of alleX()){if(magUp(x)&&gebruikt(x))k.push([kostUp(x),(som(punten(x,niv(x)+1))-som(punten(x)))/kostUp(x),()=>verbeter(x)]);if(teKoop(x)&&beter(x)>1)k.push([koopPrijs(x),beter(x)/koopPrijs(x)*.9,()=>geefKaart(x,1)]);}
    for(const a of B.aanbod||[]){const x=ALLES[a.id];if(!a.op&&gebruikt(x)&&!magUp(x))k.push([a.prijs,.02,()=>{a.op=1;geefKaart(x,a.n);}]);}
    const m=k.filter(q=>q[0]<=B.munten).sort((a,b)=>b[1]-a[1])[0];if(!m)break;B.munten-=m[0];m[2]();
  }
}
function oefenPit(goed){   // het pitteam: de goede speler betaalt een niveau zodra hij het makkelijk kan, de gewone ook maar traint zomaar wat, de zwakke doet er niets mee
  if(process.env.PIT==='0')return;for(let i=0;i<9;i++){const k=PITSPECS.filter(magPit);if(!k.length)break;trainPit(goed?k[0]:k[Math.floor(rnd()*k.length)]);}
  if(wijsPitUp()&&B.munten>=pitUpKost()*(goed?1:1.5)){B.munten-=pitUpKost();B.pit.n++;}}
const spT={};   // sponsors: per moeilijkheid hoeveel contracten en hoeveel gehaald
const pitN=[];   // na hoeveel races het pitteam zijn hoogste niveau heeft
const rijd=(T,k,bat,o,goed,elke)=>{const R=maakRace(Object.assign({baan:T,klasse:KL,mijn:[0,1].map(j=>({code:'A'+j,naam:'A'+j,band:'M',k,bat}))},o));
  if(R.nat>.3)R.cars.slice(0,2).forEach(a=>{a.band=besteBand(R,a,9);a.soorten={[a.band]:1};});
  for(let i=0;i<20000&&!R.klaar;i++){stap(R,1/30);if(elke)elke(R);if(i%10===0)for(const a of R.cars.slice(0,2))denk(R,a,goed);}return R;};
if(WAT==='batterijen'){const u={};
  for(const f in BATTERIJFUNCTIES)u[f]={pl:0,n:0,per:banen.map(()=>[0,0]),st:0,inh:0};
  for(let r=0;r<P;r++)banen.forEach((T,q)=>{for(const f in u){const R=rijd(T,EIGEN(KL),f,{sprint:r%4===3},true),e=(R.cars[0].eind+R.cars[1].eind)/2;u[f].pl+=e;u[f].n++;u[f].per[q][0]+=e;u[f].per[q][1]++;u[f].st+=(R.cars[0].stootNr||0)+(R.cars[1].stootNr||0);u[f].inh+=R.cars[0].ingehaald+R.cars[1].ingehaald;}});
  const beste={};banen.forEach((T,q)=>{const b=Object.keys(u).sort((x,y)=>u[x].per[q][0]-u[y].per[q][0])[0];beste[b]=(beste[b]||0)+1;});
  for(const f in u)console.log(f.padEnd(12)+' plaats '+(u[f].pl/u[f].n).toFixed(2)+'  stoten per rijder '+(u[f].st/u[f].n/2).toFixed(1)+'  inhalen '+(u[f].inh/u[f].n/2).toFixed(1)+'  beste op '+(beste[f]||0)+' circuits');
}
if(WAT==='boosts'){if(process.env.EXTRA)Object.assign(BOOSTEXTRA,JSON.parse(process.env.EXTRA));const L=[null].concat(process.env.ENKEL?process.env.ENKEL.split(','):Object.keys(BOOSTS)),VAK=[['P1-6',1,6],['P7-15',7,15],['P16-24',16,24]],u={},per={};L.forEach(b=>{u[b]={v:VAK.map(()=>[0,0]),s:[0,0],n:[0,0],d:[0,0]};per[b]=banen.map(()=>[0,0]);});
  for(let r=0;r<P;r++)banen.forEach((T,q)=>VAK.forEach(([,a,z],v)=>{const w=Math.floor(rnd()*1e9),plek=a+Math.floor(rnd()*(z-a+1)),sprint=r%4===3;
    for(const b of L){const g=maakRace({baan:T,klasse:KL,weer:zaad(w),mijn:[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',k:EIGEN(KL),bat:'gewoon'}))}).volg.map(a=>a.sl).filter(s=>s!=='#0');g.splice(plek-1,0,'#0');
      const m=[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',k:EIGEN(KL),bat:'gewoon',boost:j?null:b})),R=rijd(T,EIGEN(KL),'gewoon',{sprint,weer:zaad(w),grid:g,mijn:m},true),e=R.cars[0].eind,x=u[b];
      for(const t of[x.v[v],per[b][q],sprint?x.s:null,R.isRegen||R.natStart?x.n:x.d])if(t){t[0]+=e;t[1]++;}}}));
  const g=t=>t[0]/t[1],w=(b,f)=>(g(f(u[null]))-g(f(u[b]))).toFixed(1).padStart(5);console.log('plaatsen gewonnen tegenover geen boost, klasse '+KL);
  for(const b of L.slice(1))console.log(BOOSTS[b].naam.padEnd(15)+VAK.map((q,v)=>q[0]+w(b,x=>x.v[v])).join('  ')+'  sprint'+w(b,x=>x.s)+'  nat'+w(b,x=>x.n)+'  droog'+w(b,x=>x.d));
  if(process.env.PER)for(const b of L.slice(1))console.log(BOOSTS[b].naam.padEnd(15)+banen.map((T,q)=>[T.c.naam,g(per[null][q])-g(per[b][q])]).sort((x,y)=>y[1]-x[1]).map(q=>q[0].split(' ')[0]+' '+q[1].toFixed(1)).join(', '));}
if(WAT==='pitteam'){const P0={wissel:0,zeker:0,weg:0},L={begin:P0,half:{wissel:4,zeker:4,weg:4},wissel:{wissel:8,zeker:0,weg:0},zeker:{wissel:0,zeker:8,weg:0},weg:{wissel:0,zeker:0,weg:8},vol:{wissel:8,zeker:8,weg:8}},u={};if(process.env.ENKEL)for(const n in L)if(process.env.ENKEL.split(',').indexOf(n)<0)delete L[n];for(const n in L)u[n]=[0,0,0,0];
  for(let r=0;r<P;r++)for(const T of banen){const w=Math.floor(rnd()*1e9);for(const n in L){const R=rijd(T,EIGEN(KL),'gewoon',{weer:zaad(w),mijn:[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',k:EIGEN(KL),bat:'gewoon',ploeg:L[n]}))},true);for(const a of R.cars.slice(0,2)){u[n][0]+=a.eind;u[n][1]++;if(a.stops){u[n][2]+=a.stopt;u[n][3]++;}}}}
  for(const n in L)console.log(n.padEnd(8)+' plaats '+(u[n][0]/u[n][1]).toFixed(2)+'  laatste stop gemiddeld '+(u[n][2]/u[n][3]).toFixed(2)+' s');}
if(WAT==='circuits')for(const T of banen){let d=0,inh=0,ai=0,st=0,fout=0,vast=0,uitv=0,sc=0,pits=0;
  for(let n=0;n<P;n++){const R=rijd(T,EIGEN(KL),'gewoon',{sprint:n%4===3,sc:n%2},false,R=>{for(const a of R.cars){a.stil=R.t>5&&!a.uit&&!a.stop&&a.v<5?(a.stil||0)+1/30:0;if(a.stil>12&&!a.hing){a.hing=1;vast++;}}});
    if(!R.klaar)fout++;d+=R.t;sc+=R.scGeweest;for(const a of R.cars){uitv+=a.uit;if(a.pit&&!a.fin&&!a.uit)pits++;if(a.mij)inh+=a.ingehaald/2;else{ai+=a.ingehaald/22;st+=a.stops/22;}}}
  console.log(T.c.naam.padEnd(18)+' ronden '+T.c.ronden+'  duur '+Math.round(d/P/TRAAG)+'s  inhalen '+(inh/P).toFixed(1)+'  anderen '+(ai/P).toFixed(1)+'  stops '+(st/P).toFixed(1)+'  safety car '+sc+'  uitgevallen '+uitv+'  vast '+vast+'  pit mislukt '+pits+'  niet klaar '+fout);}
if(WAT==='schade'){const f=+process.env.KRACHT||1.3,k=EIGEN(KL),L={heel:{zelf:0},'vleugel kwijt':{zelf:1},'niet hersteld':{zelf:0,stuk:'veer'}},u={};for(const s in k)k[s]*=f;for(const n in L)u[n]=[0,0,0,0];
  for(let r=0;r<P;r++)for(const T of banen){const w=Math.floor(rnd()*1e9);for(const n in L){const o=()=>({baan:T,klasse:KL,weer:zaad(w),zelf:L[n].zelf,deel:r%2?'voor':'achter',mijn:[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',k,bat:'gewoon',stuk:j?null:L[n].stuk}))}),Q=rekenKwali(maakKwali(o())),R=rijd(T,k,'gewoon',Object.assign(o(),{grid:Q.volg.map(a=>a.sl)}),true),e=R.ongelukken.find(q=>q.a.mij),a=e?e.a:R.cars[0];
      if(n==='vleugel kwijt'&&!e)continue;u[n][0]+=a.eind;u[n][1]++;u[n][2]+=Q.cars[0].pos;u[n][3]+=Q.cars[0].pos>17;}}
  for(const n in L)console.log(n.padEnd(14)+' kwali '+(u[n][2]/u[n][1]).toFixed(1)+' (uit in Q1 '+Math.round(u[n][3]/u[n][1]*100)+'%)  race '+(u[n][0]/u[n][1]).toFixed(1));}
if(WAT==='ongelukken')for(const[deel,oz]of[['veer','wielen'],['veer','muur'],['veer','kus'],['voor','tik'],['voor','rand'],['achter','tik'],['achter','rand']]){const u={},lang=[];let n=0,door=0,wacht=0,vv=0,naast=0;
  for(let r=0;r<P;r++)for(const T of banen){if(oz==='kus'&&!inStad(T)||process.env.SOORT&&process.env.SOORT!==deel+oz)continue;n++;const R=maakRace({baan:T,klasse:KL,zelf:1,deel,oz,mijn:[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',bat:'gewoon',k:EIGEN(KL)}))});R.auto=[true,true];R.pech=null;const pl=R.plan[0],t0=pl.t;
    for(let i=0;i<20000&&!R.klaar;i++){stap(R,1/60);const o=R.ongelukken[0];if(o&&R.t<o.t+(o.uit?3:1.1)){const w=R.t<o.t+.02&&o.vk?o.w:o.na||o.w,k=o.uit?o.kant:o.vk;if(w&&k)door=Math.max(door,k*o.a.lat+reik(ongHoek(R,o.a))-w);
        if(o.uit)for(const c of R.cars)if(c!==o.a&&!c.inpit&&!c.uit){const p=plekVan(T,c),q=plekVan(T,o.a);if(Math.hypot(p.x-q.x,p.y-q.y)<8&&R.t>o.t+.3)naast++;}}
      if(o&&R.t>o.t+4)break;}
    const o=R.ongelukken[0];u[o?o.oz:'niets']=(u[o?o.oz:'niets']||0)+1;if(o){wacht+=(o.t-t0)/T.T;vv+=o.v;}}
  if(n)console.log((deel+' '+oz).padEnd(14)+n+' races: '+JSON.stringify(u)+'  gewacht '+(wacht/n).toFixed(2)+' ronden  snelheid '+Math.round(vv/n)+'  hoogstens '+door.toFixed(1)+' door de wand, '+naast+' stappen door een wrak gereden');}
if(WAT==='banden')for(const b of[8,15,25,35,50]){let n=0,som_=0;for(let r=0;r<P;r++)for(const T of banen){const R=maakRace({baan:T,klasse:1,kans:0,mijn:[0,1].map(j=>({code:'A'+j,naam:'A',band:'M',bat:'gewoon',k:Object.assign(EIGEN(1),{banden:b})}))});R.pech=null;R.ronden=40;
  for(let i=0;i<30000&&R.cars[0].slijt<.85;i++)stap(R,1/30);som_+=R.cars[0].s/T.LEN;n++;}console.log('banden '+b+': '+(som_/n).toFixed(1)+' ronden tot de mediums bijna op zijn, op het scherm: +'+rondenExtra(b).toFixed(1));}
globalThis.uit={};
if(!WAT)for(const soort of['zwak','gewoon','goed','team']){if(process.env.SPELER?process.env.SPELER!==soort:soort==='team')continue;const goed=soort==='zwak'?'zwak':soort!=='gewoon',per={};
  for(let n=0;n<N;n++){begin(goed===true);if(+process.env.PRESTIGE){B.prestige=+process.env.PRESTIGE;for(const s in B.zit)B.heeft[B.zit[s]]=pakket();}let inKlasse=0,sindsBeter=0;
    for(let s=0;s<S;s++){if(!B.seizoen)nieuwSeizoen();const kl0=B.klasse,q=per[kl0]=per[kl0]||{sz:0,pl:0,win:0,r:0,munt:0,pod:0,sp:0,duur:0,inh:0,kw:0,beter:0,wacht:0,langst:0};q.sz++;inKlasse++;q.langst=Math.max(q.langst,inKlasse);
      while(B.seizoen.race<4){beterN=0;const v=som(autoStats());if(goed==='zwak')beterN+=zwakKoop();else koop();oefen(goed==='zwak'?false:goed);if(goed!=='zwak')oefenPit(goed);if(som(autoStats())>v)beterN++;sindsBeter=beterN?0:sindsBeter+1;q.beter+=beterN>0;q.wacht=Math.max(q.wacht,sindsBeter);
        const Z=B.seizoen,sprint=Z.race===Z.sprint,baan=banen[Z.k[Z.race]],o=()=>({baan,klasse:B.klasse,hulp:inTop()?0:B.vast,top:inTop()?B.top:0,sprint,weer:zaad(Z.zaad+Z.race*977),mijn:B.stoel.map((id,j)=>({code:id,naam:id,band:goed==='zwak'?'Z':'M',bat:ALLES[B.zit.batterij].f,ploeg:pitPloeg(),k:Object.assign({},autoStats(),punten(ALLES[id]))}))});
        const oq=o();oq.duw=goed===true?[2,2]:[1,1];if(goed!=='zwak'&&maakRace(o()).nat>.24)oq.mijn.forEach(m=>{m.band=maakRace(o()).nat>.62?'W':'I';});else if(goed!=='zwak')oq.mijn.forEach(m=>{m.band='Z';});
        const Q=rekenKwali(maakKwali(oq)),R=maakRace(Object.assign(o(),{grid:Q.volg.map(a=>a.sl)}));q.kw+=(Q.cars[0].pos+Q.cars[1].pos)/2;
        if(R.nat>.3)R.cars.slice(0,2).forEach(a=>{a.band=besteBand(R,a,9);a.soorten={[a.band]:1};});
        if(soort==='team')R.auto=[true,true];
        for(let i=0;i<20000&&!R.klaar;i++){stap(R,1/30);if(i%10===0&&soort!=='team')for(const a of R.cars.slice(0,2))denk(R,a,goed);}
        const me=R.cars.slice(0,2),best=Math.min(me[0].eind,me[1].eind),mk=maalK()*geldK()*(sprint?.65:1);let mu=0;telPunten(R.uitslag,sprint?SPRINT:PUNTEN);me.forEach(a=>{mu+=Math.round(LOON[a.eind-1]*mk);});
        mu+=Math.round((me[0].ingehaald+me[1].ingehaald)*4*geldK());B.munten+=mu;q.munt+=mu;q.r++;q.pl+=(me[0].eind+me[1].eind)/2;q.win+=best===1;q.pod+=best<4;q.duur+=R.t/TRAAG;q.inh+=(me[0].ingehaald+me[1].ingehaald)/2;q.sp+=teamScore();
        if(process.env.SPONSOR!=='0'){const sr=R.snelste&&R.snelste.a.mij,pn=sprint?SPRINT:PUNTEN,g=Q.volg.map(a=>a.sl),u=telSponsor({e:me.map(a=>a.uit?99:a.eind),s:[g.indexOf('#0')+1,g.indexOf('#1')+1],i:me[0].ingehaald+me[1].ingehaald,p:me.reduce((s,a)=>s+(a.uit?0:pn[a.eind-1]||0),0),r:sr});if(u&&u.af){const t=spT[soort]=spT[soort]||[[0,0],[0,0],[0,0],{},0];t[u.q.zwaar][0]++;const w=t[3][u.q.soort+u.q.zwaar]=t[3][u.q.soort+u.q.zwaar]||[0,0];w[0]++;if(u.ok){t[u.q.zwaar][1]++;w[1]++;B.munten+=u.q.loon;t[4]+=u.q.loon;}}}
        me.forEach(a=>geefTraining(a.code,raceTraining(a)));B.pit.p+=pitPunten(me);if(pitSom()===24&&!B.pit.af){B.pit.af=1;pitN.push(B.races);}B.races++;if(process.env.SPONSOR!=='0'){vulSponsors();if(B.sponsor.bod)tekenContract(Math.floor(rnd()*B.sponsor.bod.length));}vulKoffer(kofferVoor(best));Z.race++;maakAanbod();}
      const e=sluitSeizoen();while(B.koffers.length)vulKoffer(B.koffers.pop());if(e.op)inKlasse=0;}
    if(goed!=='zwak')console.log(soort+': pitteam na '+B.races+' races op niveau '+B.pit.n+', '+pitSom()+' keer getraind, '+B.pit.p+' punten over');
    (per.eind=per.eind||[]).push(B.klasse);}
  if(pitN.length)console.log(soort+': pitteam helemaal getraind na '+pitN.sort((a,b)=>a-b).join(' ')+' races');pitN.length=0;
  if(spT[soort])console.log(soort+': sponsordoelen gehaald '+spT[soort].slice(0,3).map((t,i)=>SPONSORZWAAR[i]+' '+Math.round(t[1]/t[0]*100)+'% van '+t[0]).join(', ')+', bonus samen '+spT[soort][4]+' | '+Object.keys(spT[soort][3]).sort().map(k=>k+' '+Math.round(spT[soort][3][k][1]/spT[soort][3][k][0]*100)+'%/'+spT[soort][3][k][0]).join(' '));
  uit[soort]=per;}
`);
for(const k in globalThis.uit){console.log(k.toUpperCase()+' (eindigt na '+S+' seizoenen in klasse '+uit[k].eind.sort((a,b)=>a-b).join(' ')+')');
  for(const c in uit[k])if(c!=='eind'){const q=uit[k][c];console.log(' klasse '+c.padStart(2)+'  seizoenen/klasse '+(q.sz/uit[k].eind.filter(e=>e>=c).length).toFixed(1)+' (langst '+q.langst+')  kwali '+(q.kw/q.r).toFixed(1)+'  plaats '+(q.pl/q.r).toFixed(1)+'  zege '+Math.round(q.win/q.r*100)+'%  podium '+Math.round(q.pod/q.r*100)+'%  inhalen '+(q.inh/q.r).toFixed(1)+'  munten '+Math.round(q.munt/q.r)+'  beter '+Math.round(q.beter/q.r*100)+'% (langst zonder '+q.wacht+')  duur '+Math.round(q.duur/q.r)+'s  team '+Math.round(q.sp/q.r));}}
