/* Scheldeschipper: je vloot. De boot waar je zelf mee vaart is K.actief(); alle andere boten in KM.S.boten horen bij de vloot.
   Zo'n boot ligt in b.haven, of is onderweg (b.vaart={van,naar,vertrek,aan,lading,brandstof}). Met een kapitein (b.kapitein, een naam)
   en een lijn (b.lijn=[haven,haven]) vaart ze heen en weer. De dagen lopen enkel als de speler vaart: regels.js roept dag() op.
   De winst komt in de kas van de boot (b.kas); de speler haalt ze zelf op. Een kas kan even onder nul, maar kost de speler nooit geld.
   Bijstellen: KM.data.VLOOT. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data;
const G=n=>D().VLOOT[n];
const KAPITEINS=['Jef','Mieke','Warre','Fatima','Staf','Noor','Achiel','Ingrid','Youssef','Godelieve','Bram','Lucia','Torben','Aïcha','Gaston','Elke'];
const NAMEN=['Zwaluw','Meerkoet','Wilde Gans','Aalscholver','Stormvogel','Kluut','Grutto','Blauwe Reiger','Tureluur','Visdief','Scholekster','Plevier'];
const vloot=()=>{const S=KM.S;return S.boten.filter(b=>b.nr!==S.actief);};
const vind=nr=>KM.S.boten.filter(b=>b.nr===nr)[0]||null;
const naam=b=>b.naam||NAMEN[(b.nr-1)%NAMEN.length]+(b.nr>NAMEN.length?' '+(1+Math.floor((b.nr-1)/NAMEN.length)):'');
const plek=b=>b.vaart?b.vaart.naar:b.haven;          // waar ze ligt, of waar ze aankomt
const kanHeen=(b,a,d)=>a!==d&&K.past(a,b)&&K.past(d,b)&&!!K.weg(a,d,b)&&K.brandstofNodig(a,d,{id:b.id,schade:0})<=K.type(b).tank;

// een tocht: wat neemt de kapitein mee, en wat blijft er over? prijs = prijs in de vertrekhaven, in de andere haven rekent de kapitein met het gewone
function tocht(b,a,d,prijs,vul){
  const T=K.type(b),q={id:b.id,schade:b.schade||0},brand=K.brandstofNodig(a,d,q)*K.brandstofPrijs(b,a);let ruimte=T.lading*(vul||KM.basis.deel('pakhuis')),som=0;const lading=[];
  D().WAREN.filter(w=>K.verhandeld(a,w.id)&&K.verhandeld(d,w.id)&&K.kanLaden(w.id,b)).map(w=>({w:w,p:prijs(a,w.id),m:K.gewoon(d,w.id)-prijs(a,w.id)})).filter(c=>c.m>0).sort((x,y)=>y.m-x.m).forEach(c=>{
    const ton=Math.min(ruimte,K.vlot(c.w.id,K.type(b)));if(ton<=1e-6)return;ruimte-=ton;som+=ton*c.m;lading.push({ware:c.w.id,ton:+ton.toFixed(4),prijs:c.p});});
  if(som<=0)lading.length=0;
  return{dagen:K.dagen(a,d,q),handel:som,brandstof:brand,lading:lading,winst:som-brand};
}
/* Een kapitein vaart voor vaste klanten en handelt niet zo scherp als de speler: enkel een deel van de handelswinst komt in de kas.
   Dat deel volgt uit de beste lijn van dat type boot, anders verdient een kleine boot haar prijs in een week terug en is zelf varen zinloos. */
const DEEL={};
function deel(b){if(DEEL[b.id])return DEEL[b.id];let best=0;const q={id:b.id,schade:0},H=D().HAVENS;
  H.forEach(a=>H.forEach(d=>{if(a.id<d.id&&kanHeen(q,a.id,d.id)){const x=tocht(q,a.id,d.id,K.gewoon,G('vul')),y=tocht(q,d.id,a.id,K.gewoon,G('vul'));best=Math.max(best,(x.winst+y.winst)/(x.dagen+y.dagen));}}));
  return DEEL[b.id]=best>0?Math.min(G('hoogsteDeel'),K.type(b).prijs/G('terug')/best):G('hoogsteDeel');}
// wat een lijn gewoonlijk opbrengt: heen en terug, per dag, voor jou
function lijnPlan(b,a,d){
  const x=tocht(b,a,d,K.gewoon),y=tocht(b,d,a,K.gewoon),dagen=x.dagen+y.dagen,
    kost=(x.brandstof+y.brandstof)*deel(b)*(1-KM.basis.deel('tank'))+K.herstelKost({id:b.id,schade:G('herstelVanaf')})/G('herstelVanaf')*(G('slijt')*2+2*G('kansStorm')*6.5)*(1-KM.basis.deel('werf')),w=(x.handel+y.handel)*deel(b)-kost;
  return{dagen:dagen,kost:kost/dagen,winst:w,perDag:w/dagen,heen:x.lading.map(l=>l.ware),terug:y.lading.map(l=>l.ware)};
}
function lijnen(b){const a=plek(b);return K.havens().filter(h=>kanHeen(b,a,h.id)).map(h=>Object.assign({naar:h.id},lijnPlan(b,a,h.id))).sort((x,y)=>y.perDag-x.perDag);}

function vertrek(b){
  const S=KM.S;if(b.vaart||!b.kapitein||!b.lijn)return;const a=b.haven,d=b.lijn[0]===a?b.lijn[1]:b.lijn[0];if(!kanHeen(b,a,d)){b.lijn=null;return;}
  const pot=KM.basis.is();b.stil=false;
  if((b.schade||0)>=G('herstelVanaf')){const k=K.herstelKost(b)*(1-KM.basis.deel('werf'));if(!pot)b.kas-=k;else if(!KM.basis.betaal(k)){b.stil=true;return;}else boek(b,-k);b.schade=0;b.hersteld=(b.hersteld||0)+1;}
  const t=tocht(b,a,d,K.prijs);
  // is het vandaag in de eigen haven te duur om te laden, dan wacht de kapitein hoogstens drie dagen
  if(t.winst<=0&&a===b.lijn[0]&&(b.wacht||0)<3){b.wacht=(b.wacht||0)+1;return;}
  // met een basishaven betaalt de pot de brandstof meteen; anders gaat ze bij aankomst van de winst af
  let uitPot=0;if(pot){uitPot=t.brandstof*deel(b)*(1-KM.basis.deel('tank'));if(!KM.basis.betaal(uitPot)){b.stil=true;return;}boek(b,-uitPot);}
  b.wacht=0;b.vaart={van:a,naar:d,vertrek:S.dag,aan:S.dag+t.dagen,lading:t.lading,brandstof:pot?0:t.brandstof,pot:uitPot};b.haven='';
}
const boek=(b,k)=>{const S=KM.S;b.verdiend=(b.verdiend||0)+k;S.vlootWinst=(S.vlootWinst||0)+k;};
function komAan(b){
  const S=KM.S,v=b.vaart,bruto=v.lading.reduce((s,l)=>s+l.ton*(K.prijs(v.naar,l.ware)-l.prijs),0)-v.brandstof,netto=bruto*deel(b);
  b.kas=(b.kas||0)+netto;b.haven=v.naar;b.vaart=null;b.tochten=(b.tochten||0)+1;boek(b,netto);b.laatste={van:v.van,naar:v.naar,dag:S.dag,winst:Math.round(netto-(v.pot||0))};
  b.schade=Math.min(90,+((b.schade||0)+G('slijt')+(K.toeval()<G('kansStorm')?3+K.toeval()*7:0)).toFixed(2));
}
function dag(){vloot().forEach(b=>{if(b.vaart&&KM.S.dag>=b.vaart.aan)komAan(b);vertrek(b);});KM.basis.dag();}
const verder=()=>vloot().forEach(b=>{if(b.stil)vertrek(b);});   // de pot is bijgevuld
const potPerDag=b=>b.lijn?lijnPlan(b,b.lijn[0],b.lijn[1]).kost:0;

/* ---------- wat de speler kan doen ---------- */
function werfAan(nr,naar){   // een kapitein aan boord, of een andere lijn
  const b=vind(nr),a=b&&plek(b);if(!b||b.nr===KM.S.actief||b.ruim.length||!kanHeen(b,a,naar))return false;
  if(!b.kapitein){const bezet=KM.S.boten.map(x=>x.kapitein),vrij=KAPITEINS.filter(n=>bezet.indexOf(n)<0);b.kapitein=(vrij.length?vrij:KAPITEINS)[Math.floor(K.toeval()*(vrij.length||KAPITEINS.length))];}
  b.lijn=[a,naar];b.wacht=0;vertrek(b);K.bewaar();return true;
}
function stuurWeg(nr){const b=vind(nr);if(!b)return;b.kapitein='';b.lijn=null;K.bewaar();}   // de boot maakt haar tocht nog af
const inKas=()=>vloot().reduce((s,b)=>s+Math.max(0,b.kas||0),0);
function haalOp(nr){let k=0;vloot().forEach(b=>{if((nr===undefined||b.nr===nr)&&b.kas>0){k+=b.kas;b.kas=0;}});if(k>0){KM.S.geld+=k;KM.S.winst+=k;K.onthoud();K.bewaar();}return k;}
const waarde=b=>K.ruilwaarde(b);
// wat je bij een verkoop meteen aan de bank moet geven, omdat je overige boten je lening niet dekken
const naarBank=b=>Math.max(0,Math.min(Math.max(0,waarde(b)+(b.kas||0)),KM.S.lening-(K.pand()-K.ruilwaarde(b))));
function verkoop(nr){const S=KM.S,b=vind(nr);if(!b||b.nr===S.actief||b.vaart||b.ruim.length)return 0;const k=Math.max(0,waarde(b)+(b.kas||0)),x=naarBank(b);S.boten.splice(S.boten.indexOf(b),1);S.geld+=k;if(x>0)K.betaalTerug(x);K.onthoud();K.bewaar();return k;}
const kanOverstappen=b=>{const S=KM.S;return !S.reis&&!S.opdracht&&b.nr!==S.actief&&!b.vaart&&b.haven===S.haven;};
function stapOver(nr){   // zelf verder met een andere boot die hier ligt; je vorige blijft hier liggen
  const S=KM.S,b=vind(nr);if(!b||!kanOverstappen(b))return false;const oud=K.actief();if(b.kas>0)haalOp(nr);b.kas=0;
  oud.haven=S.haven;oud.kas=0;oud.vaart=null;oud.lijn=null;oud.kapitein='';b.kapitein='';b.lijn=null;b.haven='';S.actief=b.nr;K.onthoud();K.bewaar();return true;
}
KM.vloot={naarBank,verder,potPerDag,vloot,vind,naam,plek,kanHeen,tocht,deel,lijnPlan,lijnen,dag,werfAan,stuurWeg,inKas,haalOp,verkoop,waarde,kanOverstappen,stapOver,vol:()=>KM.S.boten.length>=KM.basis.deel('plaats')};
})();
