// Racebaas: de hoogtepunten na de race. Tijdens de race bewaart Film wat er gebeurt, erna speelt hij de mooiste stukjes af met hetzelfde beeld (3D, of 2D in klassiek).
/* Hoe het werkt:
   - Film.begin(R) hangt een opname aan de race. stap (regels.js) roept R.film.neem(R) op, en die bewaart 15 keer per racetel van elke auto de velden in FILMVELD.
   - Wat de moeite is, meldt regels.js met moment(R,soort,a,{...}). Zo komt het in R.momenten.
   - Film.kies(R) maakt daar stukjes van, Film.speel(klaar) zet de auto's telkens terug zoals ze toen waren en tekent ze. Achteraf staat alles weer zoals het was.
   - Film.herhaal({a,t,...},klaar) toont één ongeluk midden in de race: de race staat stil en gaat na klaar() verder waar ze was. a is de auto, t de racetel van de klap; laat na de klap nog een tel of twee rijden voor je dit oproept, want verder dan nu gaat het beeld niet.
   Iets nieuws tonen? Zie MONTAGE hieronder. Heeft een auto er een nieuw veld voor nodig (een getal), zet de naam dan ook in FILMVELD. */
const FILMVELD=['zk','gang','s','v','lat','spin','stop','modusAan','uit','inpit','gestopt','wacht','doel','vak','stopt','goed','haper','stops','pos','mf','blauw','rx','ry','bandnr','pitnr2'];   // de laatste vier staan bij de auto onder een andere naam (rest, band, pit)
const FILMAF={spin:1,stop:1,modusAan:1};   // tellers die aflopen
const FILMSTAP=1/15,FILMBLOK=128;
/* Per soort moment: hoe het een stukje wordt. van en tot in racetellen, mid is waar het vertraagt (of niets), a en b zijn nummers in R.cars.
   beeld: de camera's, telkens [vanaf welke tel, soort]; zonder beeld rijdt de gewone camera mee. Hoe hoger de score, hoe eerder gekozen; max is hoeveel er hoogstens van een soort in komen. */
const MONTAGE={
  inhaal:{max:4,maak:inhaalStuk},
  pit:{max:3,maak(R,m){const a=R.cars[m.a],d=m.duur*TRAAG;if(!a.mij)return null;
    return{a:m.a,van:m.t-d-.95,tot:m.t+.85,score:m.haper>=0?3:5-m.duur,titel:'Pitstop van '+a.naam,onder:m.duur.toFixed(1).replace('.',',')+' seconden'+(m.haper>=0?', een wiel '+WIELNAAM[m.haper]+' klemde':'')};}},
  // komt uit R.ongelukken: {a: de auto, deel, t: het moment van de klap, ronde, uit}, en eventueel b (de andere auto), titel en onder
  ongeluk:{max:3,maak(R,m){const a=R.cars[m.a];return{a:m.a,b:m.b,van:m.van||m.t-1.9,tot:m.tot||m.t+2.2,mid:m.t,score:(a.mij?20:10)+(m.uit?3:0),beeld:m.raakt?m.uit?[[-9,'raak'],[.3,'klap']]:[[-9,'raak'],[1.1,'achter']]:m.uit?[[-9,'achter'],[-.5,'klap']]:[[-9,'achter'],[-.5,'klap'],[1.35,'achter']],titel:m.titel||(a.naam+(m.uit?' crasht!':' botst!')),
    onder:m.onder!==undefined?m.onder:({voor:'De voorvleugel breekt af',achter:'De achtervleugel breekt af',veer:'Een wiel breekt af'}[m.deel]||'')};}},
};
function inhaalStuk(R,m,F){
  const a=R.cars[m.a],b=R.cars[m.b];if(!a.mij)return null;
  let i=F.nr(m.t);const eind=i;while(i>0&&F.lees(i,m.a,'s')>F.lees(i,m.b,'s')&&m.t-F.t[i]<4)i--;const mid=F.t[i];   // hier lagen ze precies naast elkaar
  let naast=0;for(let k=eind;k>0&&F.t[k]>mid-2;k--)if(Math.abs(F.lees(k,m.a,'s')-F.lees(k,m.b,'s'))<AUTO)naast+=FILMSTAP;
  const p=m.pos,laat=m.ronde>=R.ronden-1;
  return{a:m.a,b:m.b,wie:[m.b],van:mid-1.9,tot:Math.max(mid+1.25,m.t+.15),mid,pos:p,score:(p===1?7:p<=3?5:p<=10?2.5:0)+(laat?2.5:m.ronde<2?-1.5:0)+Math.min(2,naast*1.6)+(b.mij?-4:0)-(F.lees(F.nr(mid),m.b,'spin')>0?1.5:0)};
}
const Film=(()=>{
const NV=FILMVELD.length,VI={};FILMVELD.forEach((k,i)=>VI[k]=i);
function begin(R){
  const N=R.cars.length,F={n:0,N,bl:[],t:[],g:[],laatst:-9,
    neem(R){
      let q=0;for(const a of R.cars)q=q*2+(a.inpit?1:0);if(R.t-F.laatst<FILMSTAP&&q===F.pits||R.klaar)return;F.pits=q;   // ook net na het in- en uitrijden van de pits, want dan verandert de lijn
      F.laatst=R.t;const j=F.n%FILMBLOK;if(!j)F.bl.push(new Float32Array(FILMBLOK*N*FILMVELD.length));const d=F.bl[F.bl.length-1];let o=j*N*FILMVELD.length;
      for(const a of R.cars)for(const k of FILMVELD){const v=k==='rx'?a.rest?a.rest[0]:NaN:k==='ry'?a.rest?a.rest[1]:NaN:k==='bandnr'?BANDEN.indexOf(a.band):k==='pitnr2'?BANDEN.indexOf(a.pit):a[k];d[o++]=v===undefined||v===null?NaN:+v;}
      F.t.push(R.t);F.g.push([R.nat,R.regen,R.sc?R.sc.s:null,R.sc?R.sc.v:0]);F.n++;},
    lees:(i,a,k)=>F.bl[Math.floor(i/FILMBLOK)][((i%FILMBLOK)*N+a)*FILMVELD.length+FILMVELD.indexOf(k)],
    nr(t){let a=0,b=F.n-1;while(a<b){const m=(a+b+1)>>1;if(F.t[m]<=t)a=m;else b=m-1;}return a;}};   // het laatste beeld voor t
  R.film=F;return F;
}
/* ---------- kiezen ---------- */
const nrVan=a=>a&&a.id!==undefined?a.id:a,ongelukken=R=>(R.ongelukken||[]).map(o=>Object.assign({},o,{soort:'ongeluk',a:nrVan(o.a),b:nrVan(o.b)}));
function kies(R){
  const F=R&&R.film;if(!F||F.n<20)return[];if(F.keus)return F.keus;const alle=R.momenten.concat(ongelukken(R));const uit=[],einde=F.t[F.n-1];
  for(const soort in MONTAGE){
    const M=MONTAGE[soort];let l=[];
    for(const m of alle)if(m.soort===soort){const s=M.maak(R,m,F);if(s){s.soort=soort;s.ronde=m.ronde;l.push(s);}}
    if(soort==='inhaal'){   // kort na elkaar meer auto's voorbij: dat wordt één stukje
      l.sort((x,y)=>x.a-y.a||x.mid-y.mid);const q=[];for(const s of l){const v=q[q.length-1];if(v&&v.a===s.a&&s.mid-v.laatst<1.6&&s.tot-v.van<6.5){if(v.wie.indexOf(s.b)<0){v.wie.push(s.b);v.score=Math.max(v.score,s.score)+2.5;v.pos=s.pos;}v.tot=s.tot;v.laatst=s.mid;v.b=s.b;v.mid=s.mid;}else{s.laatst=s.mid;q.push(s);}}l=q;
      l.forEach(s=>{const n=s.wie.length;s.titel=R.cars[s.a].naam+(n>1?' haalt '+['','','twee','drie','vier','vijf','zes'][Math.min(6,n)]+' auto’s in':' haalt '+R.cars[s.wie[0]].naam+' in');s.onder=s.pos===1?'En pakt de leiding!':'Naar plaats '+s.pos;});}
    l.sort((x,y)=>y.score-x.score);uit.push(...l.slice(0,M.max));
  }
  uit.sort((x,y)=>x.van-y.van);let n=0;
  uit.forEach(s=>{s.van=Math.max(F.t[1],s.van);s.tot=Math.min(einde,s.tot);if(s.soort==='inhaal')s.beeld=[[[-9,'achter'],[-.75,'voor']],[[-9,'achter'],[-1,'vast']],[[-9,'boven'],[-.8,'achter']],[[-9,'voor']]][n++%4];});
  const l=uit.filter(s=>s.tot-s.van>.8);if(R.klaar)F.keus=l;return l;
}
/* ---------- terugzetten ---------- */
function toepas(F,t){   // zet alle auto's zoals ze op tel t waren
  const i=Math.min(F.nr(t),F.n-2),t0=F.t[i],h=F.t[i+1]-t0,u=kl((t-t0)/h,0,1),dt=t-t0,L=F.lees,N=F.N;
  R.t=t;const g=F.g[i],g1=F.g[i+1];R.nat=g[0]+(g1[0]-g[0])*u;R.regen=g[1]+(g1[1]-g[1])*u;R.sc=g[2]===null?null:{s:g[2]+(g1[2]===null?g[3]*dt:(g1[2]-g[2])*u),v:g[3]};
  for(let c=0;c<N;c++){
    const a=R.cars[c],s0=L(i,c,'s'),s1=L(i+1,c,'s'),v0=L(i,c,'gang')*h,v1=L(i+1,c,'gang')*h,u2=u*u,u3=u2*u,klaar=L(i,c,'stop')>0&&L(i,c,'stop')-dt<=0,j=klaar?i+1:i;   // klaar: net weg uit de box
    for(const k of FILMVELD){const x=L(j,c,k);if(k==='rx'||k==='ry'||k==='bandnr'||k==='pitnr2')continue;a[k]=x!==x?undefined:FILMAF[k]&&!klaar?Math.max(0,x-dt):x;}
    a.band=BANDEN[L(j,c,'bandnr')]||'M';a.pit=BANDEN[L(j,c,'pitnr2')]||null;
    a.s=a.stop>0?s0:s1-s0>h*900||s1<s0?s0:(2*u3-3*u2+1)*s0+(u3-2*u2+u)*v0+(3*u2-2*u3)*s1+(u3-u2)*v1;a.v=L(i,c,'v')+(L(i+1,c,'v')-L(i,c,'v'))*u;
    const lijn=L(i,c,'inpit')===L(i+1,c,'inpit'),x0=L(i,c,'rx'),y0=L(i,c,'ry'),x1=L(i+1,c,'rx'),y1=L(i+1,c,'ry');
    if(lijn){const p0=i>0&&L(i-1,c,'inpit')===a.inpit?L(i-1,c,'lat'):L(i,c,'lat'),p1=L(i,c,'lat'),p2=L(i+1,c,'lat'),p3=i+2<F.n&&L(i+2,c,'inpit')===a.inpit?L(i+2,c,'lat'):p2;a.lat=p1+.5*u*(p2-p0+u*(2*p0-5*p1+4*p2-p3+u*(3*(p1-p2)+p3-p0)));}
    a.rest=x0!==x0?null:lijn?[x0+((x1!==x1?0:x1)-x0)*u,y0+((y1!==y1?0:y1)-y0)*u]:[x0,y0];
  }
  R.volg=R.cars.slice().sort((a,b)=>a.pos-b.pos);
}
/* ---------- afspelen ---------- */
let P=null;const balk=()=>$('film');
function herhaal(o,klaar){   // één ongeluk, ook midden in de race
  const F=R.film,m=Object.assign({},o,{a:nrVan(o.a),b:nrVan(o.b)}),s=F&&F.n>20?MONTAGE.ongeluk.maak(R,m,F):null;if(!s){if(klaar)klaar();return;}
  s.soort='ongeluk';s.ronde=o.ronde||R.cars[m.a].ronde;s.van=Math.max(F.t[1],s.van);s.tot=Math.min(F.t[F.n-1],s.tot);speel(klaar,[s],'Verder racen');
}
function speel(klaar,lijst,knopTekst){
  const l=lijst||kies(R);if(!l.length||P){if(klaar)klaar();return;}
  P={l,knop:knopTekst||'Klaar',i:-1,klaar,F:R.film,auto:R.cars.map(a=>Object.assign({},a)),R:{t:R.t,nat:R.nat,regen:R.regen,sc:R.sc,volg:R.volg},volg,kijk,vaart,state,rest,vlag:$('vlag').hidden};
  state='film';$('spel').classList.add('film');balk().hidden=false;$('filmstaven').innerHTML='<i><b></b></i>'.repeat(l.length);$('vlag').hidden=true;maten();stuk(0);klankBij();
}
function stuk(i){
  if(!P)return;if(i>=P.l.length){dicht();return;}P.i=i=Math.max(0,i);const s=P.s=P.l[i];P.t=s.van;P.klonk=false;volg=s.a;kijk='dicht';pitKijk=pitNa=null;ver_=null;effect=[];
  for(const a of R.cars){a.hoek=a.vlat=a.vv=a.zicht=undefined;a.kip=a.rood=a.remt=0;}
  toepas(P.F,P.t);if(typeof DRIE!=='undefined')DRIE.sprong();
  $('filmronde').textContent='Ronde '+Math.max(1,s.ronde)+' van '+R.ronden;$('filmtitel').textContent=s.titel;$('filmonder').textContent=s.onder;$('filmvorig').disabled=!i;$('filmvolgend').textContent=i===P.l.length-1?P.knop:'Volgende';
  [].forEach.call($('filmstaven').children,(e,n)=>e.firstChild.style.transform='scaleX('+(n<i?1:0)+')');
  const w=$('filmwaas');w.style.animation='none';void w.offsetWidth;w.style.animation='';   // een korte overgang uit het donker
}
function beeld(dt){   // elk beeld, vanuit beeld() in race.js
  if(!P)return;if(in3d()&&!DRIE.actief()){teken(0);return;}   // het circuit wordt nog klaargezet
  const s=P.s;let k=1;if(s.mid!==undefined){const d=Math.abs(P.t-s.mid);k=.42+.58*kl((d-.25)/.45,0,1);}
  vaart=TRAAG*k;P.t+=dt*vaart;klok+=dt;if(P.t>=s.tot){stuk(P.i+1);if(!P)return;}
  toepas(P.F,P.t);if(s.mid!==undefined&&!P.klonk&&P.t>s.mid-(s.soort==='ongeluk'?.03:.45)){P.klonk=true;KLANK[s.soort==='ongeluk'?'klap':'inhaal']();}
  for(const e of effect){e.t+=dt*vaart;e.x+=e.vx*dt;e.y+=e.vy*dt;}effect=effect.filter(e=>e.t<e.d);
  pitBij(dt);teken(dt);$('filmstaven').children[P.i].firstChild.style.transform='scaleX('+kl((P.t-s.van)/(s.tot-s.van),0,1).toFixed(3)+')';
}
function dicht(){
  if(!P)return;const p=P;P=null;R.cars.forEach((a,i)=>{const o=p.auto[i];for(const k in a)if(!(k in o))delete a[k];Object.assign(a,o);});Object.assign(R,p.R);volg=p.volg;kijk=p.kijk;vaart=p.vaart;state=p.state;rest=p.rest;$('vlag').hidden=p.vlag;pitKijk=pitNa=null;$('pitklok').hidden=true;effect=[];ver_=null;
  $('spel').classList.remove('film');balk().hidden=true;if(typeof DRIE!=='undefined')DRIE.sprong();maten();teken(0);klankBij();if(p.klaar)p.klaar();
}
$('filmvorig').onclick=()=>{KLANK.tik();if(P)stuk(P.i-1);};
$('filmvolgend').onclick=()=>{KLANK.tik();if(P)stuk(P.i+1);};
$('filmdicht').onclick=()=>{KLANK.tik();dicht();};
/* ---------- de camera in 3D ---------- */
const m0=(a,b)=>(a.lat+b.lat)/2;
function camera(K,f,staand,hoogte){   // past K aan: [oog x,y,z, kijkpunt x,y,z, beeldhoek], zie camDicht in drie.js
  const s=P&&P.s;if(!s||!s.beeld)return;const nul=s.mid===undefined?s.van:s.mid;let soort=s.beeld[0][1];for(const b of s.beeld)if(P.t-nul>=b[0])soort=b[1];
  const b=s.b!==undefined&&!R.cars[s.b].inpit?R.cars[s.b]:f,ver=Math.abs(b.s-f.s),g=ver<95?b:f,m=(f.s+g.s)/2,pf=plekVan(T,f),pg=plekVan(T,g),mx=(pf.x+pg.x)/2,mz=(pf.y+pg.y)/2,hm=hoogte(T,m),kant=f.lat>=g.lat?1:-1,ruim=Math.min(ver,95);
  const zet=(p,y,x2,y2,z2,fov)=>{K[0]=p.x;K[1]=y;K[2]=p.y;K[3]=x2;K[4]=y2;K[5]=z2;K[6]=fov;};
  if(soort==='achter'){const e=Math.min(f.s,g.s)-(staand?46:38),q=T.plek(m+22,0);zet(T.plek(e,kant*5),hoogte(T,e)+12,(mx+q.x)/2,hm+2.5,(mz+q.y)/2,staand?50:38);}
  else if(soort==='voor'){const e=Math.max(f.s,g.s)+(staand?58:42),q=T.plek(e,-kant*4);zet(q,hoogte(T,e)+9,mx,hm+2,mz,(staand?48:36)+ruim*.05);}
  else if(soort==='boven'){const q=T.plek(m-14,0),n=T.zij;zet({x:q.x-Math.sin(q.a)*-n*30,y:q.y+Math.cos(q.a)*-n*30},hm+44,mx,hm,mz,(staand?48:36)+ruim*.12);}
  else if(soort==='raak'){   // twee auto's die elkaar raken: het beeld rijdt mee, schuin boven de plek waar ze elkaar raken
    const o=(R.ongelukken||[]).find(q=>Math.abs(q.t-nul)<.02)||{},wiel=o.oz==='wielen',zij=o.deel==='achter'?-o.kant:o.kant,n=staand?1:.78,na=.8*kl((P.t-nul)*2,0,1),stad=inStad(T),l=wiel?-zij*11*n:zij*(stad?Math.min(32*n,T.breed/2+4):34*n),e=m+(f.s-m)*na+(wiel?44:stad?34:24)*n;   // na de klap schuift het beeld op naar de kapotte auto
    zet(T.plek(e,(stad&&!wiel?0:m0(f,g))+l),hoogte(T,e)+(wiel?27:21)*n,mx+(pf.x-mx)*na,hm+1,mz+(pf.y-mz)*na,(staand?62:42)+ruim*.2);}
  else if(soort==='klap'){   // een ongeluk: een vaste camera op een toren aan de binnenkant, tegenover de plek waar de auto heen glijdt
    if(P.vast!==s){P.vast=s;const o=(R.ongelukken||[]).find(q=>Math.abs(q.t-nul)<.02),F=P.F,e=F.lees(F.nr(nul),s.a,'s'),kn=o?-o.kant:1,n=staand?1:.85;let l=T.breed/2+26,v=78;
      for(const w of inStad(T)?[T.breed/2+5]:[T.breed/2+26,T.breed/2+16,T.breed/2+6]){l=w;const q=T.plek(e+v,kn*w);if(typeof afstand==='undefined'||afstand(T,q.x,q.y)>w-6)break;}   // niet boven een ander stuk baan
      P.oog=T.plek(e+v*n,kn*l);P.oogh=hoogte(T,e+v)+24;P.ong=o;}
    // het beeld blijft tussen de auto en het stuk dat eraf vloog, zolang die niet te ver uit elkaar zijn
    let X=pf.x,Y=pf.y,ruimte=34;const o=P.ong;if(o&&R.t>=o.t){const q=brokStand(brokken(T,o)[0],R.t-o.t),d=Math.hypot(q.x-X,q.y-Y),g=.36*(1-kl((d-30)/40,0,1))*kl((R.t-o.t)*5,0,1);X+=(q.x-X)*g;Y+=(q.y-Y)*g;ruimte+=d*g*.9;}
    const af=Math.hypot(X-P.oog.x,Y-P.oog.y);zet(P.oog,P.oogh,X,hm+1,Y,kl(Math.atan(ruimte/Math.max(30,af))*2*57.3*(staand?1.15:.8),16,staand?66:50));}
  else{   // een vaste camera naast de baan, die meedraait en inzoomt
    if(P.vast!==s){P.vast=s;const F=P.F,e=F.lees(F.nr(nul),s.a,'s')+44,i=T.i(e);P.oog=T.plek(e,(T.K[i]>0?-1:1)*(T.breed/2+2));P.oogh=hoogte(T,e)+8.5;}
    const d=Math.hypot(mx-P.oog.x,mz-P.oog.y);zet(P.oog,P.oogh,mx,hm+2,mz,kl(Math.atan((20+ruim*.35)/Math.max(18,d))*2*57.3*(staand?1.25:.9),14,staand?72:58));}
}
return{begin,kies,speel,herhaal,toepas,beeld,dicht,camera,get P(){return P;},
  knop(){$('hoogteknop').hidden=!kies(R).length;}};   // in het paneel met de uitslag
})();
$('hoogteknop').onclick=()=>{KLANK.tik();$('klaar').hidden=true;Film.speel(()=>{$('klaar').hidden=false;});};
