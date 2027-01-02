/* Scheldeschipper: de regels, zonder beeld. Werkt ook in node (global.window=global; eerst data.js laden).
   KM.S is de staat (gewone JSON), bewaard in localStorage 'scheldeschipper-spel'. Bedragen in euro, hoeveelheden in ton.
   Een reis loopt zo: vertrek(haven) -> fase 'varen' -> gebeur() onderweg -> voorHaven() -> fase 'aanmeren' -> kom_aan({schade,sleepboot}).
   Elke stap bewaart zichzelf; wie herlaadt, gaat verder in dezelfde fase. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{};
const D=()=>KM.data,klem=(v,a,b)=>v<a?a:v>b?b:v,SLEUTEL='scheldeschipper-spel',RECORD='scheldeschipper-vermogen';
const zoek=(lijst,id)=>{for(let i=0;i<lijst.length;i++)if(lijst[i].id===id)return lijst[i];return null;};
// Alles wat bijgesteld kan worden, staat in KM.data.REGELS (onderzoeker); dit zijn de waarden als daar niets staat.
const BASIS={ruilDeel:.7,                     // inruilwaarde van een boot zonder schade
  terug:.12,ruis:.45,              // prijzen: elke dag zoveel terug naar normaal, en zoveel maal schommel erbij
  slijtage:.25,                    // schade per dag varen
  maxVertrek:80,                   // met meer schade mag je niet uitvaren
  noodTot:60,                      // de werf herstelt gratis tot hier als je niets meer hebt
  kansStorm:.16,kansWind:.14,kansKist:.12,kansRuw:.12,kansLading:.5,verliesMin:.02,verliesMax:.05,kansAnker:.25,
  kistMin:40,kistDeel:.0008,       // inhoud van een drijvende kist: vast bedrag plus een deel van de prijs van je boot
  klusLoon:90};
const G=naam=>{const r=D().REGELS;return r&&r[naam]!==undefined?r[naam]:BASIS[naam];};

/* ---------- toeval: in de staat, zodat herladen niets verandert ---------- */
function toeval(){const S=KM.S;S.zaad=(S.zaad*48271)%2147483647;return S.zaad/2147483647;}
const klok=()=>(toeval()+toeval()+toeval()+toeval()-2)*1.73;   // ongeveer normaal verdeeld, spreiding 1

/* ---------- opzoeken ---------- */
const type=b=>zoek(D().BOTEN,typeof b==='string'?b:b.id),ware=id=>zoek(D().WAREN,id),haven=id=>zoek(D().HAVENS,id);
// de havens die al vrij zijn: sommige komen er later bij (stap, zie D.STAPPEN)
const havens=()=>D().HAVENS.filter(h=>!h.stap||KM.stappen.open(h.stap));
const actief=()=>{const S=KM.S;for(let i=0;i<S.boten.length;i++)if(S.boten[i].nr===S.actief)return S.boten[i];return S.boten[0];};
// de weg van a naar b voor deze boot, over zee of over de rivier: {nm,route,rivier} of null als het niet kan
const weg=(a,b,boot)=>D().weg(a,b,type(boot||actief()));
const afstand=(a,b,boot)=>{const w=weg(a,b,boot);return w?w.nm:0;};
const route=(a,b,boot)=>{const w=weg(a,b,boot);return w?w.route:[];};
const gave=(id,anders)=>KM.prestige?KM.prestige.gave(id):anders;   // voordelen van prestige
const vaart=b=>type(b).knopen*(1+gave('snel',0))*(1-.3*(b.schade||0)/100);   // schade maakt je trager
const dagenExact=(a,b,boot)=>afstand(a,b,boot)/(vaart(boot||actief())*24);
const dagen=(a,b,boot)=>Math.max(1,Math.ceil(dagenExact(a,b,boot)-.15));
const brandstofNodig=(a,b,boot)=>{boot=boot||actief();return dagenExact(a,b,boot)*type(boot).verbruik*(1-gave('zuinig',0));};
const past=(h,boot)=>type(boot||actief()).diep<=haven(h).diep;

/* ---------- prijzen ---------- */
const verhandeld=(h,w)=>!!haven(h).factor[w];
const gewoon=(h,w)=>ware(w).prijs*(haven(h).factor[w]||0);          // wat deze haven er gewoonlijk voor rekent
function prijs(h,w){const S=KM.S,p=S.prijzen[h]&&S.prijzen[h][w];return gewoon(h,w)*(p||1)*tekort(h,w);}
/* Een tekort: S.tekort={haven,ware,deel,tot}. Tot en met dag tot betaal je er (deel) meer voor die waar. */
const tekort=(h,w,dag)=>{const t=KM.S.tekort;return t&&t.haven===h&&t.ware===w&&(dag||KM.S.dag)<=t.tot?1+t.deel:1;};
const verwacht=(h,w,dag)=>gewoon(h,w)*tekort(h,w,dag);   // de gewone prijs, met het tekort dat er dan nog is
function nieuwTekort(){
  const S=KM.S,T=D().TEKORT;if(S.tekort&&S.dag>S.tekort.tot){S.tekortUit=S.dag;S.tekort=null;}
  if(S.tekort||S.reizen<3||S.boten.length<2&&S.boten[0].id===D().START.boot||S.dag-(S.tekortUit||0)<T.rust||toeval()>=T.kans)return;
  // enkel een haven waar je boot naartoe kan, en een waar die je kan kopen waar je nu ligt of aankomt
  const b=actief(),hier=S.reis?S.reis.naar:S.haven,keus=[];
  havens().forEach(h=>{if(h.id===hier||!past(h.id)||!weg(hier,h.id)||brandstofNodig(hier,h.id)>type(b).tank)return;
    D().WAREN.forEach(w=>{if(!kanLaden(w.id)||!verhandeld(h.id,w.id)||!verhandeld(hier,w.id))return;const f=D().HAVENS.filter(x=>!x.ver).map(x=>x.factor[w.id]).filter(Boolean),deel=Math.max(T.minst,+((Math.max.apply(null,f)-Math.min.apply(null,f))*T.sterk).toFixed(2));
      if(gewoon(h.id,w.id)*(1+deel)>gewoon(hier,w.id)*1.03)keus.push({haven:h.id,ware:w.id,deel:deel});});});
  if(!keus.length)return;const k=keus[Math.floor(toeval()*keus.length)];k.sinds=S.dag;
  k.tot=S.dag+(S.reis?S.reis.dagen:0)+dagen(hier,k.haven)+T.extra[0]+Math.floor(toeval()*(T.extra[1]-T.extra[0]+1));S.tekort=k;
}
// een kleine boot verkoopt op de kade zelf aan de man en krijgt daar wat meer voor (meer); niet voor wat je hier net kocht
const meer=b=>type(b||actief()).meer||1;
// in je basishaven krijg je wat meer voor wat je van elders meebrengt (KM.data.BASIS.thuis), met elke boot; ook niet voor wat je hier net kocht
// Wat je in je basishaven zelf kocht, telt ook niet als je ermee rondvaart en terugkomt (r.eigen = zoveel ton), anders is een rondje gratis geld. deel = welk deel van de partij wel telt
const thuisMeer=(h,deel)=>KM.basis?1+(KM.basis.thuis(h)-1)*(deel===undefined?1:deel):1;
const vreemd=r=>Math.max(0,r.ton-(r.eigen||0));
const vaartUit=(r,h)=>{if(r.hier>0&&KM.basis&&KM.basis.thuis(h)>1)r.eigen=netjes((r.eigen||0)+r.hier);r.hier=0;delete r.kost;};   // de boot verlaat haven h met deze waar
const verkoopPrijs=(h,w,b,deel)=>prijs(h,w)*meer(b)*thuisMeer(h,deel);
// wat je hier per ton krijgt voor wat je van elders meebracht
const krijgHier=(r,ton)=>{const v=Math.max(0,vreemd(r)-(r.hier||0)),e=ton===undefined?r.ton-(r.hier||0):ton;return verkoopPrijs(KM.S.haven,r.ware,null,e>0?Math.min(1,v/e):1);};
/* Veel verkopen: boven vlot ton (zie de waren) daalt je winst per ton, tot het deel rest. Betaalt een haven meer dan jij betaalde, dan maak je dus altijd winst.
   De koopprijs blijft vast tijdens je bezoek. S.verkocht en S.opgekocht={haven:{ware:ton}} lopen elke dag terug. */
const telOp=(veld,h,w,ton)=>{const v=KM.S[veld]||(KM.S[veld]={}),x=v[h]||(v[h]={});x[w]=(x[w]||0)+ton;};
// hoe groter je schip, hoe grotere partijen de kooplui van je gewoon zijn (D.PARTIJ): minstens vlot, en anders een vast deel van je ruim
const vlot=(w,t)=>{const W=ware(w),L=(t||type(actief())).lading;return W.vlot?Math.max(W.vlot,W.rest*D().PARTIJ.mee*L)*gave('handel',1):Infinity;};
const deelTot=(w,n,t)=>{const W=ware(w),v=vlot(w,t),r=(W.rest||0)*(v>W.vlot*gave('handel',1)?D().PARTIJ.rest:1);return n<=v?n:v+r*(n-v)+(1-r)*(v-v*v/n);};   // zoveel ton telt mee voor de winst
const alVerkocht=(h,w,n)=>{const v=KM.S.verkocht&&KM.S.verkocht[h];return(v&&v[w]||0)*Math.pow(D().VOORRAAD.terug,n||0);};
// wat een partij opbrengt: p = prijs daar, kost = wat jij per ton betaalde, na = zoveel dagen later
const partij=(h,w,ton,p,kost,na)=>{if(!(p>kost))return p*ton;const n=alVerkocht(h,w,na);return kost*ton+(p-kost)*(deelTot(w,n+ton)-deelTot(w,n));};
const eldersKost=r=>r.hier>0&&r.kost!==undefined?r.kost:r.prijs;           // wat je betaalde voor het deel dat je meebracht
// {geld, elders, hier}: eerst gaat wat je meebracht, daarna wat je hier net kocht (dat krijg je terug aan wat het kostte)
function verkoopt(w,ton){
  const S=KM.S,r=inRuim(w),p=prijs(S.haven,w),e=Math.min(ton,Math.max(0,r.ton-(r.hier||0))),h=ton-e;
  // bleef het een dag liggen en werd het duurder, dan krijg je toch enkel terug wat je betaalde: wachten in de haven is geen handel
  const ek=eldersKost(r),hp=r.hier>0?(r.prijs*r.ton-ek*(r.ton-r.hier))/r.hier:p;
  return{geld:partij(S.haven,w,e,krijgHier(r,e),ek)+Math.min(p,hp)*h,elders:e,hier:h};
}
const opbrengst=(w,ton)=>inRuim(w)?verkoopt(w,ton).geld:0;
/* De hoeveelheid bepaalt de prijs: elke dag komen en gaan er schepen, en daarmee schommelt wat er ligt. In de code is dat een getal per dag (S.prijzen):
   schaarste = 0 in een haven met overvloed, 1 waar er bijna niets is (kan er een beetje buiten). Prijs en voorraad volgen er allebei uit. */
const grens={};
const schaarste=(h,w)=>{const g=grens[w]||(grens[w]=(()=>{const f=D().HAVENS.filter(x=>!x.ver).map(x=>x.factor[w]).filter(Boolean);return[Math.min.apply(null,f),Math.max.apply(null,f)];})());return klem((prijs(h,w)/ware(w).prijs-g[0])/(g[1]-g[0]),-.1,1.5);};
const grootst=h=>D().BOTEN.reduce((m,b)=>b.diep<=haven(h).diep&&!(b.enkelRivier&&!haven(h).rivier)?Math.max(m,b.lading):m,D().VOORRAAD.klein);
const ligtEr=(h,w)=>{const V=D().VOORRAAD,q=grootst(h)*V.vol*Math.pow(V.leeg,Math.max(0,schaarste(h,w))),m=Math.pow(10,Math.floor(Math.log(q)/Math.LN10)-1);return Math.round(q/m)*m;};
const genoeg=(h,w)=>{const r=prijs(h,w)/ware(w).prijs;return tekort(h,w)>1?'bijna op':r<.97?'veel':r>1.03?'schaars':'genoeg';};   // zelfde grenzen als goedkoop en duur op de markt
// wat gekoeld moet blijven, en wat voor koelruim een boot heeft: 'vis en fruit', 'enkel fruit' of '' (containers koelen fruit, maar nemen hier geen losse vis mee)
const koud=w=>{const s=ware(w).soort;return s==='koel'||s==='vis';},koelruim=id=>{const k=type(id).kan;return k.indexOf('vis')>=0?'vis en fruit':k.indexOf('koel')>=0?'enkel fruit':'';};
const kanLaden=(w,boot)=>{const t=type(boot||actief()),W=ware(w);return(t.kan.indexOf(W.soort)>=0||t.kan.indexOf(w)>=0)&&t.lading>=(W.vanaf||0);};   // kan = soorten, of het id van een ware
function nieuwePrijzen(){
  const S=KM.S;
  D().HAVENS.forEach(h=>{const p=S.prijzen[h.id]=S.prijzen[h.id]||{};for(const w in h.factor){const W=ware(w);if(!W)continue;if(!p[w])p[w]=+klem(1+klok()*W.schommel*.7,.5,2).toFixed(4);}});
}
// rust = een dag wachten met de knop Volgende dag: in de haven waar je ligt, blijven prijs en voorraad dan gelijk, anders kan je zonder varen goedkoop kopen en duur verkopen
function nieuweDag(rust){
  const S=KM.S;S.dag++;
  D().HAVENS.forEach(h=>{if(rust===true&&h.id===S.haven)return;const p=S.prijzen[h.id];for(const w in h.factor){const W=ware(w);if(!W)continue;
    p[w]=+klem(p[w]+(1-p[w])*G('terug')+klok()*W.schommel*G('ruis'),1-W.schommel*2.2,1+W.schommel*2.6).toFixed(4);}});
  if(S.lening>0){const r=S.lening*bank().rente;S.lening+=r;boek('rente',r);}
  [S.verkocht,S.opgekocht].forEach(v=>{for(const h in v||{})if(rust!==true||h!==S.haven)for(const w in v[h])if((v[h][w]*=D().VOORRAAD.terug)<.1)delete v[h][w];});
  nieuwTekort();
  if(KM.vloot)KM.vloot.dag(rust===true);
  S.olie=+klem((S.olie||1)+(1-(S.olie||1))*.08+klok()*.02,.8,1.25).toFixed(4);
}

/* ---------- kas en bank ----------
   Kom je geld te kort, dan leent de bank vanzelf de rest: hoogstens een deel van je lading en van je boot (KM.data.BANK).
   Terugbetalen doet de speler zelf, bij de bank (betaalTerug). Je kan dus geld en een lening tegelijk hebben. */
const bank=()=>D().BANK||{opVracht:0,opBoot:0,rente:0};
function betaal(k){const S=KM.S;if(k<=S.geld)S.geld-=k;else{boek('geleend',k-S.geld);S.lening+=k-S.geld;S.geld=0;}if(S.geld<.005)S.geld=0;}
function ontvang(k){KM.S.geld+=k;}
function betaalTerug(k){const S=KM.S,a=Math.min(k,S.geld,S.lening);if(!(a>0))return 0;boek('terug',a);S.lening-=a;S.geld-=a;if(S.lening<.005)S.lening=0;if(S.geld<.005)S.geld=0;bewaar();return a;}
/* Is je schuld groter dan je boten waard zijn (rente, schade), dan krijg je D.BANK.respijt reizen. Daarna haalt de bank het verschil uit je geld, of neemt ze een boot uit je vloot,
   nooit de boot waar je mee vaart. S.maning={tot:reis}; S.bankbericht={soort,...} toont spel.js een keer. */
const teveel=()=>starter()?0:Math.max(0,KM.S.lening-pand());
function bankKijkt(){
  const S=KM.S,x=teveel();if(x<1){S.maning=null;return;}
  if(!S.maning){S.maning={tot:S.reizen+bank().respijt};S.bankbericht={soort:'maning'};return;}
  if(S.reizen<S.maning.tot)return;
  if(S.geld>=x){betaalTerug(x);S.maning=null;S.bankbericht={soort:'geld',geld:x};return;}
  const l=S.boten.filter(b=>b.nr!==S.actief);if(!l.length){S.maning={tot:S.reizen+bank().respijt};S.bankbericht={soort:'laatste'};return;}
  // de goedkoopste boot waarmee het verschil weg is, anders de duurste. De bank geeft er de nieuwprijs voor, min de schade
  const waard=b=>ruilwaarde(b)+type(b).prijs*(1-G('ruilDeel')),s=l.slice().sort((a,b)=>type(a).prijs-type(b).prijs),b=s.filter(q=>waard(q)-ruilwaarde(q)>=x)[0]||s[s.length-1];
  const k=waard(b),naam=KM.vloot.naam(b);S.geld+=Math.max(0,b.kas||0)+ladingWaarde(b);S.boten.splice(S.boten.indexOf(b),1);if(vracht(b))S.opdracht=null;
  const af=Math.min(S.lening,k);S.lening-=af;S.geld+=k-af;boek('boot',af);S.maning=null;S.bankbericht={soort:'boot',naam:naam,geld:k};
}
// het bankboekje: per dag wat je leende, terugbetaalde en aan rente betaalde (de laatste 30 regels)
function boek(soort,k){const S=KM.S,l=S.bankboek=S.bankboek||[];S.uit[soort]=(S.uit[soort]||0)+k;
  for(let i=0;i<l.length&&l[i].dag===S.dag;i++)if(l[i].soort===soort){l[i].bedrag+=k;return;}
  l.unshift({dag:S.dag,soort:soort,bedrag:k});if(l.length>30)l.length=30;}
const saldo=()=>KM.S.geld-KM.S.lening;
// met enkel de eerste boot telt je lading mee, zodat het begin makkelijk blijft; daarna leent de bank hoogstens wat al je boten samen waard zijn
const starter=()=>KM.S.boten.length===1&&KM.S.boten[0].id===D().START.boot;
const pand=()=>KM.S.boten.reduce((s,b)=>s+ruilwaarde(b),0);
const krediet=()=>starter()?bank().opVracht*ladingWaarde()+bank().opBoot*ruilwaarde():pand();
const ruimte=()=>krediet()-KM.S.lening;                // wat de bank nog wil lenen; onder 0 = boven de grens, dan leent ze niets bij
const budget=()=>KM.S.geld+Math.max(0,ruimte());        // wat je nog kan uitgeven, met de bank erbij
const laadBudget=()=>starter()?Math.max(KM.S.geld,(KM.S.geld+ruimte())/(1-bank().opVracht)):budget();   // voor waren leent de bank mee op wat je koopt

/* ---------- ruim ---------- */
// de vracht van een opdracht blijft in de boot waarmee je ze aannam (o.boot), ook als je overstapt
const vracht=b=>{const o=KM.S.opdracht;return o&&(b||actief()).nr===o.boot?o:null;};
const aanBoord=b=>(b||actief()).ruim.reduce((s,r)=>s+r.ton,vracht(b)?vracht(b).ton:0);
const vrij=b=>Math.max(0,type(b||actief()).lading-aanBoord(b));
// kleinste hoeveelheid die je koopt: een mooi getal, ongeveer een dertigste van het ruim
function stap(b){const q=type(b||actief()).lading/30,m=Math.pow(10,Math.floor(Math.log(q)/Math.LN10+1e-9));return +(q/m>=5?5*m:q/m>=2?2*m:m).toFixed(6);}
const netjes=t=>+t.toFixed(4);
const inRuim=(w,b)=>{const r=zoek((b||actief()).ruim.map(x=>({id:x.ware,r:x})),w);return r&&r.r;};
const voorraad=w=>Math.max(0,ligtEr(KM.S.haven,w)-(KM.S.gekocht[w]||0)-((KM.S.opgekocht&&KM.S.opgekocht[KM.S.haven]||{})[w]||0));   // wat er bij dit bezoek nog te koop ligt
function hoogstensKoop(w,leen){   // wat je hoogstens kan kopen, in ton: met eigen geld, of (leen) met de bank erbij
  const S=KM.S;if(!verhandeld(S.haven,w)||!kanLaden(w))return 0;const st=stap(),v=Math.min(vrij(),voorraad(w)),g=(leen?laadBudget():S.geld)/prijs(S.haven,w);
  return v<=g+1e-9?netjes(v):netjes(Math.floor(g/st+1e-9)*st);
}
function koop(w,ton,leen){   // zonder leen koopt dit nooit met geld van de bank
  const S=KM.S,b=actief();ton=netjes(Math.min(ton,hoogstensKoop(w,leen)));if(!(ton>0))return 0;const k=prijs(S.haven,w)*ton;
  let r=inRuim(w);if(!r){r={ware:w,ton:0,prijs:0,hier:0};b.ruim.push(r);}
  if(!(r.hier>0))r.kost=r.ton>0?r.prijs:0;r.prijs=(r.prijs*r.ton+k)/(r.ton+ton);r.ton=netjes(r.ton+ton);r.hier=netjes((r.hier||0)+ton);S.gekocht[w]=netjes((S.gekocht[w]||0)+ton);betaal(k);S.uit.waren+=k;bewaar();return ton;
}
function verkoop(w,ton){
  const S=KM.S,b=actief(),r=inRuim(w);if(!r||!verhandeld(S.haven,w))return 0;
  ton=netjes(Math.min(ton,r.ton));if(!(ton>0))return 0;
  const q=verkoopt(w,ton),k=q.geld,vr=Math.max(0,vreemd(r)-(r.hier||0)),terug=q.hier,ek=eldersKost(r),oud=r.prijs*r.ton;
  // wat overblijft, houdt zijn eigen inkoopprijs
  const weg=r.hier>0?ek*q.elders+(q.hier?(oud-ek*(r.ton-r.hier))/r.hier*q.hier:0):r.prijs*ton,winst=k-weg;
  if(r.ton-ton>1e-6)r.prijs=Math.max(0,(oud-weg)/(r.ton-ton));
  if(q.elders>0&&ware(w).vlot)telOp('verkocht',S.haven,w,q.elders);
  if(r.eigen)r.eigen=Math.max(0,netjes(r.eigen-Math.max(0,q.elders-vr)));
  r.hier=netjes((r.hier||0)-terug);S.gekocht[w]=Math.max(0,netjes((S.gekocht[w]||0)-terug));r.ton=netjes(r.ton-ton);if(r.ton<1e-6)b.ruim.splice(b.ruim.indexOf(r),1);
  ontvang(k);S.winst+=winst;const l=S.logboek[0];if(l&&l.naar===S.haven)l.winst=(l.winst||0)+winst;
  onthoud();bewaar();return ton;
}

// hoe vol ligt de boot? {deel: 0 tot 1, niveau: 0 tot 4 (voor de plaatjes), soort: wat je erop ziet liggen}
const ZICHT={spits:['graan','erts','kolen','suiker'],aframax:['olie','diesel'],kust:['graan','erts','kolen','suiker'],binnen:['graan','erts','kolen','suiker'],bulk:['graan','erts','kolen','suiker'],tanker:['olie','diesel']},ALS={kunstmest:'suiker',zonolie:'diesel'};   // kunstmest ziet er van ver uit als suiker
function vulling(b){
  b=b||actief();const deel=Math.min(1,aanBoord(b)/type(b).lading),meeste=b.ruim.concat(vracht(b)||[]).sort((x,y)=>y.ton-x.ton)[0],z=ZICHT[b.id];
  return{deel:deel,niveau:deel>0?klem(Math.round(deel*4),1,4):0,soort:z&&meeste&&z.indexOf(ALS[meeste.ware]||meeste.ware)>=0?ALS[meeste.ware]||meeste.ware:''};
}

/* ---------- tanken ---------- */
// zonder b: de prijs voor je eigen boot, met de korting van je basishaven als je daar ligt
const thuis=id=>KM.basis&&KM.basis.is()&&KM.basis.hier()?KM.basis.deel(id):0;
const brandstofPrijs=(b,h)=>(b||h?1:1-thuis('tank'))*D().BRANDSTOF[type(b||actief()).brandstof]*(haven(h||KM.S.haven).brandstof||1)*(KM.S.olie||1);
function hoogstensTank(){const b=actief(),p=brandstofPrijs();return Math.max(0,Math.min(type(b).tank-b.tank,budget()/p));}
function tank(ton){const S=KM.S,b=actief();ton=Math.min(ton,hoogstensTank());if(!(ton>0))return 0;const k=ton*brandstofPrijs();b.tank+=ton;if(type(b).tank-b.tank<1e-6)b.tank=type(b).tank;betaal(k);S.uit.brandstof+=k;bewaar();return k;}

/* ---------- schade ---------- */
// de bon van de werf voor zoveel punten schade: uren maal uurloon (met een minimum), materiaal en het dok
function werfbon(b,punten){
  b=b||actief();const w=D().WERF.boten[b.id],p=punten===undefined?b.schade:Math.min(punten,b.schade);if(!(p>0))return{uren:0,loon:0,mat:0,dok:0,samen:0,zelf:w.zelf};
  const uren=Math.max(w.minst,Math.ceil(w.uren*p-1e-9)),loon=w.zelf?0:uren*D().WERF.uurloon,mat=Math.ceil(w.mat*p-1e-9);
  const som=loon+mat+w.dok,korting=b===actief()?Math.floor(som*thuis('werf')):0;
  return{uren:uren,loon:loon,mat:mat,dok:w.dok,korting:korting,samen:som-korting,zelf:w.zelf};
}
const herstelKost=(b,punten)=>werfbon(b,punten).samen;
// hoeveel punten schade je met zoveel geld kan laten herstellen
function herstelVoor(geld,b){
  b=b||actief();if(herstelKost(b)<=geld)return b.schade;let a=0,z=Math.floor(b.schade*10);
  while(a<z){const m=Math.ceil((a+z)/2);if(herstelKost(b,m/10)<=geld)a=m;else z=m-1;}return a/10;
}
function herstel(punten){   // zonder getal: alles, of zoveel je kan betalen
  const S=KM.S,b=actief();if(b.schade<=0)return 0;
  let p=Math.min(punten===undefined?b.schade:punten,b.schade);if(herstelKost(b,p)>budget())p=Math.min(p,herstelVoor(budget(),b));
  if(!(p>0))return 0;const k=herstelKost(b,p);b.schade=b.schade-p<.05?0:+(b.schade-p).toFixed(2);betaal(k);S.uit.herstel+=k;bewaar();return p;
}
const ruilwaarde=b=>{b=b||actief();return Math.max(0,Math.round(type(b).prijs*G('ruilDeel')-herstelKost(b)));};
const ladingWaarde=b=>(b||actief()).ruim.reduce((s,r)=>s+r.ton*r.prijs,0);
const vermogen=()=>{const S=KM.S;return Math.round(S.geld-S.lening+S.boten.reduce((s,b)=>s+ruilwaarde(b)+ladingWaarde(b)+(b.kas||0),0)+(KM.hangar?KM.hangar.waarde():0)+(KM.basis?KM.basis.waarde():0));};

/* ---------- boten ---------- */
// mag je deze boot hier kopen? {ok, reden, betaal}
const bereik=(a,b,t)=>{const w=D().weg(a,b,t);return !!w&&w.nm/(t.knopen*(1+gave('snel',0))*24)*t.verbruik*(1-gave('zuinig',0))<=t.tank;};
function magBoot(id,houden){   // houden: je oude boot niet inruilen, ze blijft in je vloot, met haar lading en haar opdracht
  const S=KM.S,t=type(id),oud=actief(),betaal=t.prijs-(houden?0:ruilwaarde(oud)),r={ok:false,reden:'',betaal:betaal,ruil:ruilwaarde(oud)};
  if(oud.id===id&&!houden)r.reden='Dit is je eigen boot.';
  else if(houden&&KM.vloot.vol())r.reden='Je hebt al '+S.boten.length+' boten. Verkoop er eerst een.';
  else if(!past(S.haven,id))r.reden='Deze boot steekt '+nl(t.diep)+' m diep. Ze kan niet in '+haven(S.haven).naam+' liggen ('+nl(haven(S.haven).diep)+' m). Koop ze in een diepere haven.';
  else if(!houden&&aanBoord()>t.lading)r.reden=vracht()?'Je lading past niet in deze boot. Lever eerst je opdracht af.':'Je lading past niet in deze boot. Verkoop eerst wat.';
  else if(!houden&&vracht()&&!kanLaden(vracht().ware,id))r.reden='Deze boot kan de vracht van je opdracht niet meenemen. Lever ze eerst af.';
  else if(!houden&&oud.ruim.some(q=>!kanLaden(q.ware,id)))r.reden='Deze boot kan je lading niet meenemen. Verkoop ze eerst.';
  else if(!havens().some(h=>bereik(S.haven,h.id,t)))r.reden='Van hier kan deze boot nergens heen. Koop ze in een haven '+(haven(S.haven).ver?'in Europa':'aan de rivier')+'.';
  else if(betaal>saldo()&&betaal<=S.geld)r.reden='Betaal eerst je lening terug. Daarna heb je nog '+euro(Math.ceil(betaal-saldo()))+' te kort.';
  else if(betaal>saldo())r.reden='Je hebt nog '+euro(Math.ceil(betaal-saldo()))+' te kort.';
  else r.ok=true;
  return r;
}
function koopBoot(id,houden){
  const S=KM.S,m=magBoot(id,houden);if(!m.ok)return false;const oud=actief(),t=type(id);
  const b={id:id,nr:S.volgnr++,naam:'',schade:0,tank:0,ruim:houden?[]:oud.ruim};
  // de nieuwe boot wordt geleverd met genoeg in de tank voor de dichtste haven
  b.tank=Math.min(t.tank,t.tank*.25);if(m.betaal>=0)betaal(m.betaal);else ontvang(-m.betaal);if(houden){KM.vloot.weerKlaar();oud.haven=S.haven;oud.kas=0;oud.doel=S.doel||'';S.doel='';S.boten.push(b);}else S.boten[S.boten.indexOf(oud)]=b;if(!houden&&S.opdracht&&S.opdracht.boot===oud.nr)S.opdracht.boot=b.nr;S.actief=b.nr;S.gehad=S.gehad||{};S.gehad[id]=S.dag;onthoud();bewaar();return true;
}

/* ---------- reizen ---------- */
// te ver voor een volle tank? ton = wat er onderweg bij moet, kost = wat dat kost, kan = of het voor deze boot bestaat
function bijvullen(t,nodig){
  const T=t.oceaan?D().TANKSCHIP:D().TANKSTOP,te=nodig>t.tank*1.0001,kan=!te||!!t.oceaan||!!t.stop&&nodig<=t.tank*T.ver,ton=te&&kan?nodig-t.tank:0;
  return{kan:kan,ton:ton,kost:ton?Math.ceil(T.vast+ton*T.keer*brandstofPrijs()):0};
}
// alles wat de zeekaart over een haven moet weten
function reisplan(naar){
  const S=KM.S,b=actief(),nodig=brandstofNodig(S.haven,naar),t=type(b),w=weg(S.haven,naar);
  const v=bijvullen(t,nodig),bunker=v.ton;   // bunker = ton die een tankschip of een tankstop onderweg bijvult
  const r={naar:naar,mijl:w?w.nm:0,rivier:!!(w&&w.rivier),weg:!!w,dagen:dagen(S.haven,naar),nodig:nodig,tank:b.tank,past:past(naar),ver:!v.kan,bunker:bunker,bunkerKost:v.kost,verDoorSchade:!v.kan&&bijvullen(t,brandstofNodig(S.haven,naar,{id:b.id,schade:0})).kan,schade:b.schade>G('maxVertrek')};
  r.kosten=(nodig-bunker)*brandstofPrijs()+r.bunkerKost;r.tekort=Math.max(0,nodig-bunker-b.tank);r.ok=r.past&&r.weg&&!r.ver&&!r.schade&&r.tekort<=1e-9&&naar!==S.haven;
  // wat je lading er gewoonlijk opbrengt, en hoeveel daarvan komt omdat het je basishaven is
  const krijg=m=>b.ruim.reduce((s,q)=>s+(verhandeld(naar,q.ware)?partij(naar,q.ware,q.ton,verwacht(naar,q.ware,S.dag+r.dagen)*meer()*(m?thuisMeer(naar,vreemd(q)/q.ton):1),q.prijs,r.dagen):0),0);
  r.opbrengst=krijg(1);r.thuis=thuisMeer(naar)>1?r.opbrengst-krijg(0):0;
  return r;
}
function vertrek(naar){
  const S=KM.S,b=actief(),p=reisplan(naar);if(S.reis||!p.ok||p.bunkerKost>budget()+.005)return null;
  const R={van:S.haven,naar:naar,dagen:p.dagen,mijl:p.mijl,brandstof:p.nodig,kosten:p.kosten,fase:'varen',rivier:p.rivier,weg:0,gebeurtenis:null,dagVertrek:S.dag,zaad:1+Math.floor(toeval()*1e6)};
  if(p.bunker){betaal(p.bunkerKost);S.uit.brandstof+=p.bunkerKost;}
  b.tank=Math.max(0,b.tank+p.bunker-p.nodig);
  // hoe langer onderweg, hoe meer kans dat er iets gebeurt; de eerste reis is altijd rustig
  const lang=klem(.55+p.dagen*.12,0,1.5),k=toeval(),s=G('kansStorm')*lang,w=s+G('kansWind')*lang,q=w+G('kansKist')*lang,op=+(.3+toeval()*.4).toFixed(3);
  // het tankschip komt voor je tank leeg is, en niet op de plek waar al iets anders gebeurt
  if(p.bunker){let o=Math.min(.85,type(b).tank/p.nodig*.9);if(Math.abs(o-op)<.14)o=op>.5?op-.16:op+.16;R.tankschip={op:+Math.min(o,.9).toFixed(3),ton:p.bunker,geld:p.bunkerKost};}
  if(S.reizen>0){
    if(k<s)R.gebeurtenis={soort:'storm',op:op,schade:+((3+toeval()*9)*(1-gave('romp',0))).toFixed(1)};
    else if(k<w&&p.dagen>1){R.gebeurtenis={soort:'wind',op:op,dagen:Math.max(1,Math.round(p.dagen*.15)),brandstof:p.nodig*.15};}
    else if(k<q)R.gebeurtenis={soort:'kist',op:op,geld:Math.round((G('kistMin')+type(b).prijs*G('kistDeel'))*(.6+toeval()*1.2))};
    else if(k<q+G('kansRuw')*lang&&!p.rivier&&S.reizen-(S.laatsteRuw===undefined?-9:S.laatsteRuw)>3){   // ruwe zee, zichtbaar op de kaart: enkel daar kan een klein stukje van een van je waren overboord gaan, en nooit twee reizen na elkaar
      S.laatsteRuw=S.reizen;R.gebeurtenis={soort:'ruw',op:op};
      if(b.ruim.length&&ware(b.ruim[0].ware).soort!=='gas'&&toeval()<G('kansLading')){const r=b.ruim[Math.floor(toeval()*b.ruim.length)],wil=r.ton*(G('verliesMin')+toeval()*(G('verliesMax')-G('verliesMin'))),rond=Math.max(.001,Math.pow(10,Math.floor(Math.log(wil)/Math.LN10)-1)),ton=netjes(Math.round(wil/rond)*rond);
      if(ton>0&&ton<r.ton)R.gebeurtenis={soort:'lading',op:op,ware:r.ware,ton:ton,deel:ton/r.ton,geld:Math.round(ton*r.prijs)};}
    }
  }
  R.uitdaging=S.reizen>=3&&S.reizen-(S.laatsteAnker||0)>1&&toeval()<G('kansAnker');if(R.uitdaging)S.laatsteAnker=S.reizen;   // soms ligt er een schip voor anker in de haven, nooit twee reizen na elkaar
  b.was=null;b.ruim.forEach(q=>vaartUit(q,S.haven));for(const w in S.gekocht)if(S.gekocht[w]>0)telOp('opgekocht',S.haven,w,S.gekocht[w]);S.gekocht={};S.reis=R;S.reizen++;if(KM.vloot)KM.vloot.vertrekKlaar();bewaar();return R;
}
// het schip komt bij de plek op de route: nu pas telt het gevolg
function gebeur(){
  const S=KM.S,R=S.reis,g=R&&R.gebeurtenis,b=actief();if(!g||g.klaar)return null;g.klaar=true;
  if(g.soort==='storm')b.schade=Math.min(95,+(b.schade+g.schade).toFixed(2));
  else if(g.soort==='wind'){b.tank=Math.min(type(b).tank,b.tank+g.brandstof);R.brandstof-=g.brandstof;R.dagen=Math.max(1,R.dagen-g.dagen);}
  else if(g.soort==='kist'){ontvang(g.geld);S.winst+=g.geld;}
  else if(g.soort==='lading'){const r=inRuim(g.ware);if(r){r.ton=netjes(Math.max(0,r.ton-g.ton));S.winst-=g.geld;if(r.ton<1e-6)b.ruim.splice(b.ruim.indexOf(r),1);}}
  bewaar();return g;
}
function voorHaven(){
  const S=KM.S,R=S.reis;if(!R||R.fase!=='varen')return;gebeur();
  for(let i=0;i<R.dagen;i++)nieuweDag();
  actief().schade=Math.min(95,+(actief().schade+G('slijtage')*R.dagen*(1-gave('romp',0))).toFixed(2));R.fase='aanmeren';bewaar();
}
function sleepPrijs(boot){const t=type(boot||actief()),s=D().SLEEPBOOT;let k;
  if(typeof s==='function')k=s(t.L,t);else if(Array.isArray(s)){k=s[s.length-1].prijs;for(let i=0;i<s.length;i++)if(t.L<=(s[i].tot||1e9)){k=s[i].prijs;break;}}else k=s;
  return Math.round(k);}
const slepers=()=>D().SLEPERS(type(actief()).L);
function kom_aan(o){
  const S=KM.S,R=S.reis,b=actief();if(!R)return null;if(R.fase==='varen')voorHaven();o=o||{};
  const sch=+((o.schade||0)*(1-gave('romp',0))).toFixed(1),sleep=o.sleepboot?Math.min(sleepPrijs(),Math.floor(budget())):0;   // wie te weinig heeft, betaalt wat hij heeft
  b.schade=Math.min(95,+(b.schade+sch).toFixed(2));betaal(sleep);S.uit.sleepboot+=sleep;S.haven=R.naar;const pk=KM.kantoor?KM.kantoor.kaart(R.naar):false,op=KM.opdrachten?KM.opdrachten.lever(b,R.naar):null;
  const l={dag:S.dag,van:R.van,naar:R.naar,boot:b.id,dagen:R.dagen,mijl:R.mijl,brandstof:R.brandstof,kosten:Math.round(R.kosten),schade:sch,sleepboot:o.sleepboot?sleep:0,metSleepboot:!!o.sleepboot,
    gebeurtenis:R.gebeurtenis?{soort:R.gebeurtenis.soort,schade:R.gebeurtenis.schade,geld:R.gebeurtenis.geld,dagen:R.gebeurtenis.dagen,ware:R.gebeurtenis.ware,ton:R.gebeurtenis.ton,deel:R.gebeurtenis.deel}:null,lading:b.ruim.map(q=>({ware:q.ware,ton:q.ton})),winst:op?op.geld:0,vloot:Math.round(S.vlootWinst||0),opdracht:op,kaart:pk,tankschip:R.tankschip?R.tankschip.geld:0};S.vlootWinst=0;
  S.logboek.unshift(l);if(S.logboek.length>40)S.logboek.length=40;if(S.doel===R.naar)S.doel='';S.bezocht[R.naar]=(S.bezocht[R.naar]||0)+1;S.reis=null;S.aankomst=true;bankKijkt();onthoud();bewaar();return l;
}

/* ---------- nooit vastlopen ---------- */
// Kan je hier met je geld, je lading en je tank nog ergens geraken? Zo niet, dan is er de noodregeling.
function nood(){
  const S=KM.S,b=actief();if(S.reis)return null;
  const open=r=>verhandeld(S.haven,r.ware),los=S.geld+b.ruim.reduce((s,r)=>s+(open(r)?r.ton*prijs(S.haven,r.ware):0),0)+
    Math.max(0,(starter()?bank().opBoot*ruilwaarde(b)+b.ruim.reduce((s,r)=>s+(open(r)?0:r.ton*r.prijs*bank().opVracht),0):pand())-S.lening);
  // schade maakt je trager en dus dorstiger: soms is pas na herstel weer een haven te halen. Zoek het minste herstel waarmee het lukt.
  let min=Infinity,dicht='',tot=b.schade;
  const keuzes=(b.schade>G('maxVertrek')?[]:[b.schade]).concat([G('noodTot'),40,20,0].filter(v=>v<b.schade));
  for(let i=0;i<keuzes.length&&min===Infinity;i++){tot=keuzes[i];const q={id:b.id,schade:tot};
    havens().forEach(h=>{if(h.id===S.haven||!weg(S.haven,h.id))return;const n=brandstofNodig(S.haven,h.id,q);const v=bijvullen(type(b),n);if(!v.kan)return;const k=Math.max(0,n-v.ton-b.tank)*brandstofPrijs()+v.kost;if(k<min){min=k;dicht=h.id;}});}
  if(min===Infinity)return null;
  const herst=tot<b.schade?herstelKost(b,b.schade-tot):0;
  if(herst&&herst>los)return{soort:'werf',tot:tot};
  // genoeg voor de brandstof, en ook iets om te laden
  const lading=b.ruim.length?0:Math.min(type(b).lading*.25*goedkoopste(),type(b).prijs*.02);
  if(los>=min+herst+lading)return null;
  return{soort:'klus',loon:Math.ceil(Math.max(G('klusLoon'),min+herst+lading-los)),haven:dicht};
}
function goedkoopste(){let m=Infinity;const S=KM.S;for(const w in haven(S.haven).factor)if(ware(w)&&kanLaden(w))m=Math.min(m,prijs(S.haven,w));return m===Infinity?0:m;}
function helpUitNood(){
  const S=KM.S,n=nood();if(!n)return null;
  if(n.soort==='werf'){actief().schade=n.tot;}else ontvang(n.loon);
  nieuweDag();S.klussen=(S.klussen||0)+1;bewaar();return n;
}

/* ---------- bewaren ---------- */
function nieuw(){   // de voordelen van prestige blijven altijd
  const s=D().START,t=type(s.boot),eer=KM.S&&KM.S.prestige&&KM.S.prestige.keer?KM.S.prestige:{keer:0};
  KM.S={v:1,dag:1,geld:s.geld,lening:0,gekocht:{},haven:s.haven,boten:[{id:s.boot,nr:1,naam:'',schade:0,tank:s.tank===undefined?t.tank:s.tank,ruim:[]}],actief:1,volgnr:2,prijzen:{},olie:1,
    zaad:1+Math.floor(Math.random()*2147480000),logboek:[],gezien:{},bezocht:{},gehad:{},winst:0,reizen:0,beste:0,bankboek:[],uit:{waren:0,brandstof:0,herstel:0,sleepboot:0},reis:null,aankomst:false,
    // plaats voor later: eigen vloot met kapiteins, hangar, opdrachten, rangen, prestige
    vloot:[],hangar:{},hangarMaten:6,opdrachten:[],open:{},rang:0,prestige:eer,stempels:{},kaarten:{}};KM.S.kaarten[s.haven]=1;
  if(eer.keer)KM.S.geld=gave('start',s.geld);
  KM.S.gehad[s.boot]=1;KM.S.bezocht[s.haven]=1;nieuwePrijzen();onthoud();return KM.S;
}
function klopt(S){return S&&S.v===1&&Array.isArray(S.boten)&&S.boten.length&&haven(S.haven)&&S.boten.every(b=>type(b))&&(!S.reis||haven(S.reis.naar)&&haven(S.reis.van));}
function lees(){
  let S=null;try{S=JSON.parse(localStorage.getItem(SLEUTEL));}catch(e){}
  if(!klopt(S)){nieuw();return false;}
  KM.S=S;
  if(S.op)KM.vloot.legNeer();   // gestopt tijdens het laden van een boot uit je vloot
  if(S.opdracht&&!S.boten.some(b=>b.nr===S.opdracht.boot))S.opdracht.boot=S.actief;   // tot 19.41 lag de vracht altijd in je eigen boot
  // velden die er later bij kwamen, en waren of havens die niet meer bestaan
  if(!(S.lening>=0))S.lening=0;
  if(!S.open){S.open={};['logboek','opdrachten','bank','tekort','vloot','hangar'].forEach(q=>{S.open[q]=2;});}   // een spel van voor 19.10: niets afnemen wat de speler al had
  if(!S.open.tekort&&S.open.hangar===2)S.open.tekort=2;   // kwam er in 19.12 bij; wie al zo ver is, kent het
  const leeg={gekocht:{},uit:{},bezocht:{},gehad:{},gezien:{},logboek:[],bankboek:[],vloot:[],hangar:{},opdrachten:[],prestige:{keer:0},prijzen:{}};for(const k in leeg)if(!S[k])S[k]=leeg[k];
  ['waren','brandstof','herstel','sleepboot'].forEach(k=>{S.uit[k]=S.uit[k]||0;});
  S.boten.forEach(b=>{b.ruim=b.ruim.filter(r=>ware(r.ware));if(b.nr!==S.actief&&!b.vaart&&!haven(b.haven))b.haven=S.haven;if(b.klaar&&!haven(b.klaar.naar))b.klaar=null;});S.logboek=S.logboek.filter(l=>haven(l.van)&&haven(l.naar)&&type(l.boot));
  if(!S.hangarMaten){for(const h in S.hangar)if(S.hangar[h].maat>=2)S.hangar[h].maat++;S.hangarMaten=6;}   // in 19.39 kwam er een maat bij op plaats 2
  if(KM.kantoor)KM.kantoor.vulAan(S);
  if(!(S.geld>=0))S.geld=0;nieuwePrijzen();return true;
}
function onthoud(){const S=KM.S,v=vermogen();if(v>S.beste)S.beste=v;try{if(v>(+localStorage.getItem(RECORD)||0))localStorage.setItem(RECORD,v);}catch(e){}}
function bewaar(){try{localStorage.setItem(SLEUTEL,JSON.stringify(KM.S));}catch(e){}}

/* ---------- getallen in het Nederlands ---------- */
const punten=s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function nl(v,d){const s=Math.abs(v).toFixed(d===undefined?(v%1?1:0):d).split('.');return(v<0?'-':'')+punten(s[0])+(s[1]?','+s[1]:'');}
const euro=(v,d)=>{const a=Math.abs(v);return(v<0?'-':'')+'€\u00a0'+nl(a,d===undefined?0:d);};
// grote bedragen kort: € 47 mln
const kort=v=>Math.abs(v)>=1e7?(v<0?'-':'')+'€\u00a0'+nl(Math.abs(v)/1e6,Math.abs(v)>=1e8?0:1)+'\u00a0mln':euro(v);
const inTon=()=>!!KM.S&&KM.S.boten.some(b=>type(b).lading>=3);   // wie een grotere boot heeft, ziet overal ton, ook aan boord van een kleine
const klein=b=>type(b||actief()).lading<3&&!inTon();   // enkel kleine boten: reken in kilo
const fijn=t=>{const v=t>=100?Math.round(t):+t.toFixed(t<.01?3:2);return nl(v,(String(v).split('.')[1]||'').length);};   // 0,05 ton, 2,5 ton, 340 ton
const aantal=(t,b)=>klein(b)?nl(Math.round(t*1000)):fijn(t);
const hoeveel=(t,b)=>aantal(t,b)+(klein(b)?' kg':' ton');
function perMaat(p,b){return klein(b)?euro(p/1000,2)+' per kg':euro(p)+' per ton';}
const liter=(t,b)=>{const B=type(b||actief());return B.tank<=10?nl(Math.round(t*1000/(B.brandstof==='benzine'?.745:.84)))+' liter':nl(t,t<100&&t%1?1:0)+' ton';};   // kleine tank in liter, grote in ton

KM.regels={telOp,bankKijkt,slepers,starter,pand,teveel,genoeg,schaarste,deelTot,vlot,alVerkocht,partij,eldersKost,ligtEr,G,vracht,tekort,verwacht,vulling,bank,betaalTerug,ruimte,type,ware,haven,havens,actief,weg,afstand,route,vaart,dagen,brandstofNodig,past,verhandeld,gewoon,prijs,kanLaden,nieuweDag,aanBoord,vrij,voorraad,betaal,meer,thuisMeer,vreemd,vaartUit,krijgHier,verkoopPrijs,opbrengst,saldo,krediet,budget,laadBudget,stap,inRuim,hoogstensKoop,koop,verkoop,
  koud,koelruim,brandstofPrijs,hoogstensTank,tank,werfbon,herstelKost,herstelVoor,herstel,ruilwaarde,ladingWaarde,vermogen,magBoot,koopBoot,reisplan,vertrek,gebeur,voorHaven,sleepPrijs,kom_aan,nood,helpUitNood,
  nieuw,lees,bewaar,onthoud,toeval,nl,euro,kort,aantal,hoeveel,perMaat,klein,liter,SLEUTEL,RECORD};
})();
