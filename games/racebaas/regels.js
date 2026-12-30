// Racebaas: de regels van de race, zonder tekenwerk. Verander je hier iets, draai dan tools/racebaas-balans.js.
/* ---------- banden ---------- */
// zes droge soorten zoals in de regels van 2027, van C1 (hard) tot C6 (zachtst), en twee regenbanden: intermediair (I) en wet (W)
const GRIP=[0,.008,.016,.024,.033,.042],DUUR=[13.5,11.4,9.4,7.6,6,4.7];
const SOORT={H:{naam:'Hard',kleur:'#17181d'},M:{naam:'Medium',kleur:'#ffd21e'},Z:{naam:'Zacht',kleur:'#ff3b30'},I:{naam:'Intermediair',kort:'Inter',kleur:'#2fc561'},W:{naam:'Wet',kleur:'#2d8cff'}};
const NATBAND={I:1,W:1},DROOGBANDEN=['Z','M','H'],BANDEN=['Z','M','H','I','W'];
/* Hoeveel trager een regenband is dan een gewone band op een droge baan, volgens hoe nat de baan is (0 droog, 1 kletsnat): [nat, verlies] met rechte lijnen ertussen.
   Op vochtig asfalt (0,25 tot 0,65) wint de intermediair, daarboven de wet, eronder een gewone band. */
const NATVERLIES={I:[[0,.042],[.3,.02],[.55,.032],[1,.13]],W:[[0,.08],[.5,.048],[.75,.041],[1,.044]]};
const uitTabel=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]||i===t.length-1){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*kl((x-a[0])/(b[0]-a[0]),0,1);}};
const natWoord=n=>n>.65?'nat':n>.18?'vochtig':'droog';   // zo heet de baan op het scherm
const buiWoord=k=>k>.65?'stortbui':'lichte bui';
const bandNr=(c,b)=>c.banden['HMZ'.indexOf(b)];

/* ---------- de race ---------- */
// Tegenstanders: verzonnen teams en rijders. kracht: hoeveel sneller of trager dan het gemiddelde van de klasse.
// bat: welke batterijfunctie het team heeft (zie BATTERIJFUNCTIES in spullen.js) en vanaf welke klasse; ervoor is het een gewone.
const TEAMS=[
  {naam:'Jouw team',a:'#ff7a1a',b:'#14213d'},
  {naam:'Falco',a:'#c8141e',b:'#ffe14a',bat:['schild',5],kracht:.013,r:[['CON','Conti'],['BAU','Bauer']]},
  {naam:'Noordster',a:'#12b5a6',b:'#0d1b2a',bat:['slipstream',4],kracht:.007,r:[['NIL','Nilsen'],['KSK','Koski']]},
  {naam:'Orka',a:'#2456d6',b:'#ffffff',bat:['remkracht',2],kracht:0,r:[['TAN','Tanabe'],['REY','Reyes']]},
  {naam:'Bliksem',a:'#f2c511',b:'#1a1a1a',bat:['dubbel',2],kracht:-.007,r:[['MRO','Moro'],['CLY','Clay']]},
  {naam:'Smaragd',a:'#1b8f4d',b:'#d9f7c8',bat:['snelstart',3],kracht:-.013,r:[['NVK','Novik'],['FAR','Faraz']]},
];
const PUNTEN=[25,18,15,12,10,8,6,4,2,1,0,0],SPRINT=[8,7,6,5,4,3,2,1,0,0,0,0];
const NIVEAU=[0,.0015,.0135,.019,.0275,.0365,.0412,.048,.0565,.0655,.074];
const niveau=k=>k<=10?NIVEAU[k]:k<=15?.074+(k-10)*.0098:.123+(k-15)*.0025;   // hoeveel sneller de tegenstand per klasse wordt
const functieVan=(t,klasse)=>TEAMS[t].bat&&klasse>=TEAMS[t].bat[1]?TEAMS[t].bat[0]:'gewoon';
const rondenVan=(c,sprint)=>sprint?Math.round(c.ronden*.55):c.ronden;   // een sprint is iets meer dan de helft
/* mijn: twee keer {code,naam,k:{snel,bocht,kracht,pit,modus,tempo,inhalen,verdedigen,banden,start,regen},band,boost,bat}   bat: de functie van de batterij
   k.* zijn punten zoals in de garage; 8 is een beginner */
function maakRace(o){
  const T=o.baan,c=T.c,sprint=!!o.sprint,R={T,sprint,ronden:rondenVan(c,sprint),t:0,cars:[],sc:null,scGeweest:0,nat:0,regen:0,buien:[],nieuws:[],klaar:false,eersteFin:0,klasse:o.klasse,mist:0,verwacht:null,snelste:null};
  const n=niveau(o.klasse),ref=8+(o.klasse-1)*1.35;
  // het weer
  const w=o.weer||zaad(Math.floor(rnd()*1e9)),Tr=T.T*R.ronden;
  // een bui: [begin, einde, hoe hard het regent]. Soort: een lichte bui, een stortbui, of een bui die onderweg harder of zachter wordt
  const u=w(),zacht=.42+w()*.14,hard=.86+w()*.14;R.soortBui=u<.42?'licht':u<.74?'stort':'wissel';
  if(w()<(o.kans===undefined?c.regen:o.kans)){const a=w()<.22?-20:Tr*(.18+w()*.5),d=Tr*(.3+w()*.4),h=a+d*.5;
    if(u<.74)R.buien.push([a,a+d,u<.42?zacht:hard]);else R.buien.push([a,h,u<.87?zacht:hard],[h,a+d,u<.87?hard:zacht]);}
  R.natStart=!!R.buien[0]&&R.buien[0][0]<0;if(R.natStart)R.nat=R.regen=R.buien[0][2];
  if(!sprint&&w()<.42||o.sc){const wie=1+Math.floor(w()*5);R.pech={t:Tr*(.25+w()*.45),team:wie,wie:Math.floor(w()*2)};}
  const maak=(team,j,code,naam,bat)=>{const bf=BATTERIJFUNCTIES[bat]||BATTERIJFUNCTIES.gewoon;return{bat:bf.id,bf,id:R.cars.length,team,j,code,naam,s:0,v:0,lat:0,dlat:(rnd()-.5)*3,band:'M',slijt:0,mode:1,kracht:1,modus:bf.begin,modusAan:0,mf:1,remt:0,pit:null,inpit:0,stop:0,stops:0,soorten:{},ronde:0,rt:0,best:0,fin:0,uit:0,spin:0,pas:null,pasT:0,rem:0,ingehaald:0,pakt:0,blok:0};};
  o.mijn.forEach((m,j)=>{
    const a=maak(0,j,m.code,m.naam,m.bat),k=m.k;a.mij=true;a.k=k;a.boost=m.boost||null;
    const b=a.boost,x={snel:k.snel,bocht:k.bocht,kracht:k.kracht,pit:k.pit,modus:k.modus,tempo:k.tempo,inhalen:k.inhalen,verdedigen:k.verdedigen,banden:k.banden,start:k.start,regen:k.regen};
    if(b&&x[b]!==undefined)x[b]+=6+x[b]*.25;
    a.x=x;
    a.ps=.00102*(x.snel-17)+.00085*(x.tempo-8);a.pb=.00078*(x.bocht-23)+.00085*(x.tempo-8);
    const f=.0005*(k[c.rijder]-ref);a.ps+=f;a.pb+=f;   // de rijdersstat die op dit circuit telt
    if(c.deel==='snel')a.ps+=.0005*(k.snel-ref*2);if(c.deel==='bocht')a.pb+=.0004*(k.bocht-ref*2.7);if(c.deel==='kracht')x.kracht*=1.2;if(c.deel==='pit')x.pit*=1.2;
    a.inh=x.inhalen;a.ver=x.verdedigen;a.regenk=x.regen;a.startk=x.start+a.bf.start;
    a.slijtf=1.04-.0085*(x.banden-8);a.laad=.75+.02*x.kracht;a.pitt=kl(3.5-.055*x.pit,1.8,3.6);
    a.mk=(.022+.0008*x.modus)*a.bf.kracht;a.md=(2.6+.07*x.modus)*a.bf.duur;a.ml=(.75+.02*x.modus)*a.bf.laad;
    a.band=m.band||'M';
    R.cars.push(a);
  });
  for(let t=1;t<TEAMS.length;t++)TEAMS[t].r.forEach((r,j)=>{
    const a=maak(t,j,r[0],r[1],functieVan(t,o.klasse)),z=zaad(t*31+j*7+o.klasse*3),p=n+TEAMS[t].kracht+(j?-.0025:.0025)+(z()-.5)*.005-.0035;
    a.ps=p+(z()-.5)*.008;a.pb=2*p-a.ps;a.inh=a.ver=a.regenk=a.startk=ref+(z()-.5)*5;a.slijtf=1.03-.0085*(ref-8);a.laad=1;a.pitt=kl(3.0-.05*o.klasse,2.1,3)+z()*.3;a.mk=.03*a.bf.kracht;a.md=3*a.bf.duur;a.ml=a.bf.laad;a.wachtRegen=.3+rnd()*1.1;
    a.band=sprint?(rnd()<.6?'M':'Z'):['M','Z','M','H'][Math.floor(rnd()*4)];
    R.cars.push(a);
  });
  if(R.nat>.3)for(const a of R.cars)if(!a.mij)a.band=besteBand(R,a,R.ronden);
  for(const a of R.cars){a.soorten[a.band]=1;a.ruis=0;}
  for(const a of R.cars)if(!a.mij&&!sprint)planAI(R,a);
  // kwalificatie: iedereen een rondje op zachte banden
  for(const a of R.cars)a.kwali=T.T/(1+(a.ps+a.pb)/2+(rnd()-.5)*.022+(a.mij?.0006*(a.x.tempo-8):0));
  zetGrid(R,o.grid);
  return R;
}
function zetGrid(R,grid){
  const r=grid?grid.map(k=>R.cars.find(a=>a.code===k)).filter(Boolean):R.cars.slice().sort((a,b)=>a.kwali-b.kwali);
  r.forEach((a,i)=>{a.s=-(14+i*STARTGAT);a.lat=i%2?-8.5:8.5;a.gridlat=a.lat;a.grid=i+1;a.reactie=kl(.42-.009*a.startk+(rnd()-.3)*.3,.04,.7);});
  R.volg=r;
}
const leven=(R,a,b)=>(NATBAND[b]?(b==='I'?10.5:12)/slijtNat(R,b):DUUR[bandNr(R.T.c,b)]/R.T.c.slijt)*R.T.c.ronden/9;
const slijtNat=(R,b)=>b==='I'?1+2.2*Math.max(0,.3-R.nat)/.3:1+2.2*Math.max(0,.6-R.nat)/.6;   // een regenband op een te droge baan slijt tot drie keer zo snel
function planAI(R,a){   // na hoeveel ronden de volgende stop komt
  const l=leven(R,a,a.band)/a.slijtf;a.stopNa=a.ronde+Math.max(2,Math.round(l*(.72+rnd()*.16)));
}
const inBaan=a=>!a.uit&&!a.inpit;
function tempo(R,a){   // hoeveel sneller of trager dan de gewone snelheid op dit punt
  const T=R.T,r=T.R[T.i(a.s)];
  let p=1+a.ps*r+a.pb*(1-r)+a.ruis;
  if(NATBAND[a.band])p-=uitTabel(NATVERLIES[a.band],R.nat)-.0005*(a.regenk-8)*R.nat;
  else{p+=GRIP[bandNr(T.c,a.band)];p-=Math.max(0,R.nat-.06)*(.44-.003*a.regenk);}
  p-=.022*a.slijt+.075*Math.max(0,a.slijt-.75)/.25;if(a.slijt>=1)p-=.06;
  if(a.mode===2)p+=.014;else if(a.mode===0)p-=.014;
  if(a.modusAan>0)p+=a.mk*a.mf*(.35+.65*r);
  return p;
}
// De inhaalmodus: wat hij doet, hangt af van de functie van de batterij (a.bf).
const heeftStoot=a=>a.modus>=1/a.bf.stoten-1e-6;   // genoeg lading voor een stoot
const belaagd=(R,a)=>{const b=R.volg.find(q=>q.voor===a&&inBaan(q)&&!q.fin);return!!b&&b.gat<1;};   // er zit iemand vlak achter mij
const mikt=(R,a)=>a.pos>1&&a.gat<1||a.bf.muur&&belaagd(R,a);
const magModus=(R,a)=>heeftStoot(a)&&!a.modusAan&&a.ronde>=a.bf.vanaf&&!R.sc&&!a.inpit&&!a.uit&&!a.fin&&a.slijt<1&&mikt(R,a);
function gebruikModus(R,a){
  if(!magModus(R,a))return false;
  a.modusAan=a.md;a.mf=1;a.modus=Math.max(0,a.modus-1/a.bf.stoten);a.stootNr=(a.stootNr||0)+1;
  if(a.bf.maat){const b=R.cars.find(q=>q.team===a.team&&q!==a);if(!b.uit&&!b.fin&&!b.inpit&&!b.modusAan){b.modusAan=b.md;b.mf=a.bf.maat;if(b.mij)meld(R,b,'Ik krijg een stoot mee van '+a.naam.split(' ')[0]+'!','maat');}}
  return true;
}
function waaromNiet(R,a){   // wat de rijder zegt als de inhaalmodus nu niet mag
  const f=a.bf;
  if(R.sc)return'Achter de safety car mag dat niet.';
  if(a.ronde<f.vanaf)return'De inhaalmodus mag pas vanaf ronde 2.';
  if(!heeftStoot(a))return f.volg>1?'Nog aan het laden. Vlak achter een ander gaat het veel sneller.':f.stoten>1?'Beide stoten zijn op, de batterij laadt nog.':'De batterij is nog aan het laden.';
  if(f.muur)return'Er zit niemand dichtbij, ik bewaar mijn schild.';
  return a.pos===1?'Ik rij op kop, ik hoef niemand in te halen!':'Dat mag pas binnen 1 seconde van mijn voorganger.';
}
// kan de auto nog binnenkomen? In de voorlaatste ronde voorbij de ingang van de pits is het te laat
const kanPit=(R,a)=>a.ronde<R.ronden-1||a.ronde===R.ronden-1&&((a.s%R.T.LEN)+R.T.LEN)%R.T.LEN<R.T.LEN-PITIN;
function meld(R,a,t,soort){R.nieuws.push({a,t,soort});}
function besteBand(R,a,over){   // wat een verstandige tegenstander kiest
  // verwacht: waar de baan naartoe gaat. Regent het nog, dan wordt ze zo nat als de bui hard is; anders droogt ze op.
  const nat=R.regen>.2?(R.nat+Math.max(R.nat*.7,R.regen))/2:R.nat-.12;
  if(nat>.62)return'W';if(nat>.24)return'I';
  const k=['Z','M','H'];for(const b of k)if(leven(R,a,b)*.93>=over&&(!R.droog||Object.keys(a.soorten).length>1||!a.soorten[b]))return b;
  return a.soorten.H&&Object.keys(a.soorten).length<2?'M':'H';
}
function denkAI(R,a){
  const over=R.ronden-a.ronde+1-.1;a.mode=1;
  const nodigSoort=!R.sprint&&R.droog&&Object.keys(a.soorten).length<2;
  if(a.slijt<.45&&a.kracht>.6)a.mode=2;if(a.kracht<.25&&a.mode===2)a.mode=1;if(a.slijt>.82)a.mode=0;
  if(R.sc)a.mode=0;else if(over<2.2&&a.slijt<.8&&a.kracht>.08)a.mode=2;
  if(magModus(R,a)&&rnd()<.03)gebruikModus(R,a);
  if(a.pit||a.inpit||over<1||!kanPit(R,a))return;
  const natfout=a.band==='W'?R.regen<.2?R.nat<.36:R.nat<.55&&R.regen<.6:a.band==='I'?R.nat<.17||R.nat>.76&&R.regen>.6:R.nat>.32;
  if(natfout){a.fout=(a.fout||0)+1/3;if(a.fout>a.wachtRegen*4&&over>1){const b=besteBand(R,a,over);if(b!==a.band)a.pit=b;}return;}
  a.fout=0;if(NATBAND[a.band]){if(a.slijt>.86&&over>1.5)a.pit=besteBand(R,a,over);return;}if(R.sprint)return;
  if(a.ronde>=a.stopNa&&(over>1.6||nodigSoort)&&(a.slijt+over/leven(R,a,a.band)>.98||nodigSoort)||R.sc&&a.slijt>.38&&over>2&&nodigSoort||nodigSoort&&over<2.2)a.pit=besteBand(R,a,over);
}
function stap(R,dt){
  const T=R.T,LEN=T.LEN;R.t+=dt;
  // weer
  let doel=0,bui=null;for(const b of R.buien)if(R.t>b[0]&&R.t<=b[1]){bui=b;doel=b[2]||1;}
  const komt=R.buien.find(b=>b[0]>R.t&&b[0]-R.t<T.T*2.2);
  if(komt&&!komt.gemeld){komt.gemeld=1;const n=Math.max(1,Math.round((komt[0]-R.t)/T.T));meld(R,null,'Over ongeveer '+n+(n>1?' ronden':' ronde')+(bui?(komt[2]>bui[2]?' gaat het harder regenen.':' gaat het zachter regenen.'):' verwachten we een '+buiWoord(komt[2]||1)+'.'),'weer');}
  if(bui&&bui!==R.bui){const v=R.bui;R.bui=bui;R.isRegen=1;const h=(bui[2]||1)>.65;if(R.t>1)meld(R,null,v?(h?'Het regent nu veel harder. Denk aan wets!':'De regen wordt zachter. Intermediairs worden sneller.'):h?'Het giet! Denk aan wets.':'Het begint zacht te regenen. Denk aan intermediairs!',v?'weer':'regen');}
  if(!bui&&R.bui&&!R.stopGemeld){R.stopGemeld=1;R.bui=null;meld(R,null,'De regen stopt, de baan droogt op.','weer');}
  // de baan wordt zo nat als de bui hard is, en droogt trager op dan ze nat wordt
  const plas=R.regen>.1?doel:0;R.regen+=kl(doel-R.regen,-dt/5,dt/5);R.nat+=kl(plas-R.nat,-dt/(T.T*2.4),dt/(T.T*.8));
  R.droog=R.nat<.18&&!R.isRegen&&!R.natStart;
  // volgorde
  const volg=R.cars.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:a.uit!==b.uit?a.uit-b.uit:b.s-a.s);
  volg.forEach((a,i)=>{a.pos=i+1;});R.volg=volg;
  // pech bij een tegenstander, en dan de safety car
  if(R.pech&&R.t>R.pech.t){const a=R.cars.find(q=>q.team===R.pech.team&&q.j===R.pech.wie);if(a.inpit||a.fin||T.R[T.i(a.s)]>.6||pitDeel(T,a.s)>0)R.pech.t+=.4;else{R.pech=null;a.uit=1;a.v=0;a.lat=(T.K[T.i(a.s)]>0?1:-1)*(BREED/2+9);meld(R,a,a.naam+' staat stil langs de baan!','pech');
    const l=volg.find(inBaan)||volg[0];R.sc={s:l.s+110,v:200,tot:R.t+T.T*2.1,fase:1};R.scGeweest=1;meld(R,null,'Safety car op de baan. Een pitstop kost nu minder tijd.','sc');}}
  if(R.sc){
    const max=Math.max.apply(null,volg.filter(a=>inBaan(a)&&!a.fin).map(a=>a.s).concat([-1e9]));
    R.sc.v+=kl(T.V[T.i(R.sc.s)]*.52-R.sc.v,-300*dt,200*dt);R.sc.s=Math.max(R.sc.s+R.sc.v*dt,max+46);
    if(R.t>R.sc.tot||R.eersteFin||(volg[0]&&R.ronden*LEN-volg[0].s<LEN*.7)){R.sc=null;meld(R,null,'De safety car gaat eraf. We racen weer!','groen');}
  }
  let vorige=null;
  for(let q=0;q<volg.length;q++){
    const a=volg[q];if(a.uit)continue;
    const i=T.i(a.s),base=T.V[i];
    if(!a.fin)a.rt+=dt;
    if((a.denk=(a.denk||0)-dt)<=0){a.denk=.33;a.ruis+=((rnd()-.5)*.02-a.ruis)*.25;if(!a.mij&&!a.fin)denkAI(R,a);}
    // batterij, motorstand en banden
    if(R.t>.5&&!a.fin&&!a.stop){
      if(a.mode===2){a.kracht-=dt/24;if(a.kracht<=0){a.kracht=0;a.mode=1;if(a.mij)meld(R,a,'Mijn krachtbron is leeg, ik ga terug naar gewoon.','leeg');}}
      else a.kracht=Math.min(1,a.kracht+dt*a.laad/(a.mode?62:27));
      if(a.bf.rem&&(a.remt||R.sc))a.kracht=Math.min(1,a.kracht+dt*a.bf.rem);
      if(a.modusAan>0){a.modusAan-=dt;if(a.modusAan<0||a.inpit||R.sc)a.modusAan=0;}else a.modus=Math.min(1,a.modus+dt*a.ml*(a.gat<1&&!R.sc?a.bf.volg:1)/26);
      a.slijt=Math.min(1,a.slijt+dt/(T.T*leven(R,a,a.band))*a.slijtf*(R.sc?.35:a.mode===2?1.5:a.mode===0?.62:1)*(a.inpit?0:1));
      if(a.mij){if(a.slijt>.75&&!a.w1){a.w1=1;meld(R,a,'Mijn banden raken op!','band');}if(a.slijt>=1&&!a.w2){a.w2=1;meld(R,a,'Mijn banden zijn helemaal op, haal me binnen!','band');}}
    }
    let p=tempo(R,a),doelv=base*p;
    if(a.fin)doelv=base*.6;
    // de auto vlak voor mij
    let voor=null;for(let j=q-1;j>=0;j--)if(inBaan(volg[j])){voor=volg[j];break;}
    a.gat=voor&&!a.fin?(voor.s-a.s)/Math.max(120,(a.v+voor.v)/2):99;a.voor=voor;
    if(!a.inpit&&voor&&!voor.fin&&!a.fin&&R.t>3){
      const d=voor.s-a.s;
      if(d<150&&d>40&&T.R[i]>.5&&!R.sc)doelv*=1.012;   // in de slipstream
      if(R.sc){}
      else if(a.pas===voor.id){doelv*=1.085;a.pasT-=dt;if(a.pasT<0)a.pas=null;}
      else if(d<62){
        const pv=tempo(R,voor),kans=(.52+(p-pv)*36+(a.inh-voor.ver)*.016+(voor.spin>0?3:0))*(T.R[i]>.5?1.6:.75)*(voor.modusAan>0&&voor.bf.muur||1);
        if(a.mij&&voor.bf.muur&&voor.modusAan>0&&voor.schildGemeld!==voor.stootNr){voor.schildGemeld=voor.stootNr;meld(R,a,voor.naam+' heeft zijn schild aan, ik kom er moeilijk voorbij.','schild');}
        a.vast=(a.vast||0)+dt;
        if(p>pv-.009&&rnd()<kans*dt){a.pas=voor.id;a.pasT=3.6;a.kant=(T.L[T.i(a.s+60)]>0?-1:1);}
        else if(d<40)doelv=Math.min(doelv,voor.v*(d<30?.88:.95));else doelv=Math.min(doelv,Math.max(voor.v*1.01,120));
      }
    }
    if(a.pas!==null){const b=R.cars[a.pas];if(a.s>b.s+42){a.pas=null;if(!b.inpit&&!b.uit)a.ingehaald++;}else if(b.inpit||b.uit)a.pas=null;}
    if(a.spin>0){a.spin-=dt;doelv=Math.min(doelv,95);}
    else if(!a.fin&&!a.inpit&&!R.sc&&R.t>4){
      const f=(a.mij?.0011:.0016)*(a.mode===2?2.2:a.mode===0?.4:1)*(1+5*Math.max(0,a.slijt-.7)/.3)*(1+(a.band==='W'?.4*R.nat:a.band==='I'?.5*R.nat+7*Math.max(0,R.nat-.65):7*R.nat)*(1-kl(a.regenk/45,0,.6)));
      if(rnd()<f*dt){a.spin=.75;if(a.mij)meld(R,a,'Foutje, ik gleed even van de baan!','fout');}
    }
    if(R.sc&&!a.inpit&&!a.fin){
      const v=voor&&!voor.fin?voor.s:R.sc.s,vv=voor&&!voor.fin?voor.v:R.sc.v,d=v-a.s;
      doelv=Math.min(doelv*.8,d<46?vv*.9:d<90?vv*1.03:9e9);
    }
    // pitstraat
    const m=((a.s%LEN)+LEN)%LEN;
    if(!a.inpit&&a.pit&&!a.fin&&m>=LEN-PITIN&&m<LEN-PITIN+30&&a.ronde<R.ronden&&a.ronde>0){a.inpit=1;a.gestopt=0;a.pas=null;}
    if(a.inpit){
      doelv=Math.min(doelv,180);const box=LEN+boxPlek(a.team),bs=Math.floor(a.s/LEN)*LEN+box;
      const doels=a.gestopt?1e12:(a.s%LEN>LEN/2||box<LEN?bs:bs-LEN);
      if(!a.gestopt){
        const bezet=R.cars.some(b=>b!==a&&b.team===a.team&&b.stop>0),d=(bezet?doels-34:doels)-a.s;
        if(!a.stop){doelv=Math.min(doelv,Math.sqrt(Math.max(0,2*420*d))+6);
          if(d<1.5){if(bezet){doelv=0;a.v=0;}else{a.v=0;a.stop=a.pitt*(.92+rnd()*.2);a.stopt=a.stop;if(rnd()<.05)a.stop+=1.2;}}}
        if(a.stop>0){doelv=0;a.v=0;a.stop-=dt;if(a.stop<=0){a.stop=0;a.gestopt=1;a.stops++;a.band=a.pit;a.soorten[a.band]=1;a.pit=null;a.slijt=0;a.w1=a.w2=0;a.fout=0;if(!a.mij&&!R.sprint)planAI(R,a);if(a.mij)meld(R,a,'Pitstop klaar in '+a.stopt.toFixed(1).replace('.',',')+' seconden.','pit');}}
      }
      const m2=((a.s%LEN)+LEN)%LEN;if(a.gestopt&&m2>PITUIT&&m2<LEN/2)a.inpit=0;
    }
    // rijden
    if(R.t<a.reactie)doelv=0;
    const trek=260+(R.t<4?a.startk*1.8:0);
    const vv0=a.v;a.v+=kl(doelv-a.v,-700*dt,trek*dt);if(a.v<0)a.v=0;a.remt=a.v<vv0-60*dt;
    const oud=a.s;a.s+=a.v*dt;
    // opzij: startplek, ideale lijn, inhalen, pit
    let l;const pl=a.inpit?pitLat(T,a.s):0;
    if(a.inpit){l=pl;if(!a.gestopt&&a.stop>=0){const box=LEN+boxPlek(a.team),mm=((a.s%LEN)+LEN)%LEN,mb=box%LEN;let d=mm-mb;if(d>LEN/2)d-=LEN;if(d<-LEN/2)d+=LEN;l+=(BOX-LANE)*T.zij*kl(1-Math.abs(d)/30,0,1);}a.lat=l;}
    else{
      const i2=T.i(a.s);l=T.L[i2]+a.dlat;if(R.t<4.5&&a.ronde<2){const f=kl((R.t-1.5)/3,0,1);l=a.gridlat*(1-f)+l*f;}
      if(a.pas!==null&&a.voor&&a.voor.s-a.s<70)l=kl(a.voor.lat+a.kant*13.5,-12.5,12.5);
      else if(voor&&voor.s-a.s<40&&R.t>4.5&&!R.sc&&a.pas===null){const k=voor.lat>0?-1:1;l=kl(voor.lat+k*13,-12,12);}   // naast elkaar in plaats van op elkaar
      if(a.fin)l=T.L[i2]*.3;
      if(a.spin>0)l+=Math.sin(a.spin*9)*7;
      a.lat+=kl(l-a.lat,-38*dt,38*dt);
    }
    // over de streep
    if(Math.floor(a.s/LEN)>Math.floor(oud/LEN)&&a.s>=0){
      if(a.ronde>0&&!a.fin){if(a.ronde>1&&(!a.best||a.rt<a.best))a.best=a.rt;if(a.ronde>1&&(!R.snelste||a.rt<R.snelste.t))R.snelste={a,t:a.rt};}
      a.rt=0;if(!a.fin){a.ronde++;if(a.ronde>R.ronden||R.eersteFin&&a.ronde>1){a.fin=R.t+(a.ronde>R.ronden?0:1000*(R.ronden-a.ronde+1));a.finPos=a.pos;if(!R.eersteFin)R.eersteFin=R.t;if(a.mij)meld(R,a,'Finish!','fin');}}
    }
  }
  if(R.eersteFin&&(R.cars.every(a=>a.uit||a.fin)||R.t>R.eersteFin+T.T*1.6)&&!R.klaar)sluitAf(R);
}
function sluitAf(R){
  // wie nog rijdt, houdt zijn plaats. In een droge race zijn twee soorten banden verplicht, anders 10 straftellen.
  let eind=Math.max.apply(null,R.cars.map(a=>a.fin||0));
  for(const a of R.volg)if(!a.uit&&!a.fin)a.fin=eind+=1;
  for(const a of R.cars){a.straf=!R.sprint&&!R.isRegen&&!R.natStart&&!a.uit&&Object.keys(a.soorten).length<2?10:0;a.totaal=a.uit?1e9-a.s:a.fin+a.straf;}
  R.uitslag=R.cars.slice().sort((a,b)=>a.totaal-b.totaal);R.uitslag.forEach((a,i)=>a.eind=i+1);R.klaar=true;
}
