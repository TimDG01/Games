/* Scheldeschipper: je vloot. De boot waar je zelf mee vaart is K.actief(); alle andere boten in KM.S.boten horen bij de vloot.
   Zo'n boot ligt in b.haven, of is onderweg (b.vaart={van,naar,vertrek,aan,lading,brandstof}). Met een kapitein (b.kapitein, een naam)
   en een lijn (b.lijn=[haven,haven]) vaart ze heen en weer. De dagen lopen enkel als de speler vaart: regels.js roept dag() op.
   Een boot zonder kapitein wacht op de speler (wachtend()). De speler stapt aan boord, laadt haar zoals altijd, en vaart er zelf mee uit of zet ze klaar: klaarzet() onthoudt de reis in
   b.klaar={naar,dagen,nodig,bunker,kost,brandstof}. Zodra de speler uitvaart of een dag wacht, vertrekken alle boten die klaarstaan (vertrekKlaar). Zo'n tocht heeft b.vaart.zelf: de lading blijft
   in b.ruim en wordt bij aankomst verkocht; het geld gaat meteen naar de speler, en S.post meldt het. De boot waar de speler op zit, staat nooit klaar: er is er altijd een om mee te varen.
   stapOver() wisselt van boot, in welke haven ze ook ligt: de speler verhuist mee. Een boot die onderweg is, moet eerst aankomen.
   Stapt de speler op een boot die klaarstaat en daarna weer op een andere, dan zet weerKlaar() ze opnieuw klaar.
   volgendeDag() laat een dag voorbijgaan zonder te varen. Enkel boten zonder kapitein varen dan: vaste lijnen zouden anders geld geven voor niets doen.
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
  D().WAREN.filter(w=>K.verhandeld(a,w.id)&&K.verhandeld(d,w.id)&&K.kanLaden(w.id,b)).map(w=>({w:w,p:prijs(a,w.id),m:K.gewoon(d,w.id)*(vul?1:K.thuisMeer(d))-prijs(a,w.id)})).filter(c=>c.m>0).sort((x,y)=>y.m-x.m).forEach(c=>{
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
const boek=(b,k,zelf)=>{const S=KM.S;b.verdiend=(b.verdiend||0)+k;if(!zelf)S.vlootWinst=(S.vlootWinst||0)+k;};   // zelf = een boot die de speler klaarzette: die meldt zich met een eigen briefje (S.post)
function komAan(b){
  const S=KM.S,v=b.vaart,bruto=v.lading.reduce((s,l)=>s+l.ton*(K.prijs(v.naar,l.ware)*K.thuisMeer(v.naar)-l.prijs),0)-v.brandstof,netto=bruto*deel(b);
  b.kas=(b.kas||0)+netto;b.haven=v.naar;b.vaart=null;b.tochten=(b.tochten||0)+1;boek(b,netto);b.laatste={van:v.van,naar:v.naar,dag:S.dag,winst:Math.round(netto-(v.pot||0))};slijt(b);
}
const slijt=b=>{b.schade=Math.min(90,+((b.schade||0)+G('slijt')+(K.toeval()<G('kansStorm')?3+K.toeval()*7:0)).toFixed(2));};
function dag(rust){
  vloot().forEach(b=>{const v=b.vaart;if(rust&&!(v&&v.zelf)){if(v){v.vertrek++;v.aan++;}return;}if(v&&KM.S.dag>=v.aan)(v.zelf?zelfAan:komAan)(b);if(!rust)vertrek(b);});
  if(!rust)KM.basis.dag();
}
/* ---------- boten die je laadt en dan alleen laat varen ---------- */
// de speler laadde zelf en koos de haven: enkel het loon van de bemanning gaat van de winst af, en bij verlies werkt ze gratis
const loon=w=>w>0?w*KM.basis.loon():0;
// de boten die op de speler wachten, zonder de boot waar die nu op zit: duurste eerst
const wachtend=()=>vloot().filter(b=>!b.kapitein&&!b.vaart&&!b.klaar).sort((a,c)=>K.type(c).prijs-K.type(a).prijs),klaar=()=>vloot().filter(b=>b.klaar);
// wat de reis van je boot opbrengt: als je zelf meevaart (samen), en als ze alleen vaart (jij)
function alleenPlan(d){
  const b=K.actief(),q=K.reisplan(d),kost=b.ruim.reduce((s,r)=>s+(K.verhandeld(d,r.ware)?r.ton*r.prijs:0),0),handel=q.opbrengst-kost,w=handel-q.kosten;
  return{dagen:q.dagen,thuis:q.thuis,kost:kost,handel:handel,brandstof:q.kosten,samen:w,loon:loon(w),jij:w-loon(w)};
}
// zet je boot klaar om naar d te varen en stap over op de volgende die wacht; die geeft de functie terug
function klaarzet(d){
  const S=KM.S,b=K.actief(),p=K.reisplan(d),n=wachtend()[0];if(S.reis||!n||!p.ok||p.bunkerKost>K.budget()+.005)return null;
  b.was=null;maakKlaar(b,d,p);S.doel=d;stapOver(n.nr);return n;
}
function maakKlaar(b,d,p){const S=KM.S;if(p.bunker){K.betaal(p.bunkerKost);S.uit.brandstof+=p.bunkerKost;}b.klaar={naar:d,dagen:p.dagen,nodig:p.nodig,bunker:p.bunker,kost:p.bunkerKost,brandstof:p.kosten};}
// de speler gaat van boord. Stond de boot klaar voor hij erop stapte (b.was), dan staat ze weer klaar voor dezelfde haven, tenzij hij een andere bestemming koos, haar leegmaakte of ze er niet meer geraakt
function weerKlaar(){
  const S=KM.S,b=K.actief(),w=b.was;b.was=null;if(!w||S.doel!==w.naar||!(K.aanBoord(b)>0)&&!w.leeg)return;
  const p=K.reisplan(w.naar);if(p.ok&&p.bunkerKost<=S.geld)maakKlaar(b,w.naar,p);
}
function nietKlaar(b){const S=KM.S,k=b.klaar;if(!k)return;S.geld+=k.kost;S.uit.brandstof-=k.kost;b.klaar=null;}   // bijvullen onderweg was al betaald
function vertrekKlaar(){
  const S=KM.S;klaar().forEach(b=>{const k=b.klaar;b.tank=Math.max(0,Math.min(K.type(b).tank,b.tank+k.bunker-k.nodig));b.ruim.forEach(r=>K.vaartUit(r,b.haven));
    b.vaart={van:b.haven,naar:k.naar,vertrek:S.dag,aan:S.dag+k.dagen,lading:[],brandstof:k.brandstof,zelf:true};b.haven='';b.doel='';b.klaar=null;});
}
// een spel van 19.38 tot 19.42 dat stopte tijdens het laden van een boot uit de vloot: terug naar je eigen boot
function legNeer(){
  const S=KM.S,o=S.op,b=vind(S.actief);if(!o)return;for(const w in S.gekocht)if(S.gekocht[w]>0)K.telOp('opgekocht',S.haven,w,S.gekocht[w]);
  b.doel=S.doel;b.haven=S.haven;S.actief=o.nr;S.haven=o.haven;S.doel=o.doel;S.gekocht=o.gekocht;S.op=null;K.bewaar();
}
function zelfAan(b){
  const S=KM.S,v=b.vaart,d=v.naar,eigen=S.actief;let geld=0,kost=0,meer=0;S.actief=b.nr;   // hoeveel ton telt als een grote partij, hangt af van de boot
  b.ruim=b.ruim.filter(r=>{if(!K.verhandeld(d,r.ware))return true;const krijg=n=>K.partij(d,r.ware,r.ton,K.verkoopPrijs(d,r.ware,b,n),r.prijs),k=krijg(K.vreemd(r)/r.ton);geld+=k;meer+=k-krijg(0);kost+=r.ton*r.prijs;if(K.ware(r.ware).vlot)K.telOp('verkocht',d,r.ware,r.ton);return false;});
  S.actief=eigen;const op=KM.opdrachten?KM.opdrachten.lever(b,d):null,pk=KM.kantoor?KM.kantoor.kaart(d):false,w=geld-kost-v.brandstof,jij=w-loon(w);
  S.geld+=kost+v.brandstof+jij;if(S.geld<0)S.geld=0;S.winst+=jij;boek(b,jij,true);b.haven=d;b.vaart=null;b.tochten=(b.tochten||0)+1;b.laatste={van:v.van,naar:d,dag:S.dag,winst:Math.round(jij)};slijt(b);
  (S.post=S.post||[]).push({nr:b.nr,naar:d,winst:Math.round(jij),terug:Math.round(kost+v.brandstof),loon:Math.round(loon(w)),thuis:Math.round(meer),rest:b.ruim.length>0,opdracht:op?op.geld:0,stempel:op?op.stempel:0,deel:op?op.deel:0,kaart:pk});if(S.post.length>20)S.post.shift();K.onthoud();
}
const onderweg=()=>vloot().filter(b=>b.vaart&&b.vaart.zelf).length;
function volgendeDag(){
  const S=KM.S;if(S.reis||!onderweg()&&!klaar().length)return false;vertrekKlaar();K.nieuweDag(true);
  S.rust=(S.rust||0)+1;if(S.maning&&S.rust%G('bankdagen')===0){S.maning.tot--;K.bankKijkt();}   // wie enkel wacht, ontloopt de bank niet
  K.onthoud();K.bewaar();return true;
}
// over hoeveel dagen de eerste boot aankomt die alleen vaart of klaarstaat; 0 als er geen is
const eerste=()=>{const l=vloot().filter(b=>b.vaart&&b.vaart.zelf).map(b=>Math.max(1,b.vaart.aan-KM.S.dag)).concat(klaar().map(b=>b.klaar.dagen));return l.length?Math.min.apply(null,l):0;};
// dag na dag wachten tot er een boot aankomt; een bericht van de bank houdt het wachten ook tegen
function wachtOpBoot(){const S=KM.S;let n=0;while(n<500&&volgendeDag()){n++;if(S.post&&S.post.length||S.bankbericht)break;}return n;}
const verder=()=>vloot().forEach(b=>{if(b.stil)vertrek(b);});   // de pot is bijgevuld
const potPerDag=b=>b.lijn?lijnPlan(b,b.lijn[0],b.lijn[1]).kost:0;

/* ---------- wat de speler kan doen ---------- */
function werfAan(nr,naar){   // een kapitein aan boord, of een andere lijn
  const b=vind(nr),a=b&&plek(b);if(!b||b.nr===KM.S.actief||K.aanBoord(b)>0||!kanHeen(b,a,naar))return false;
  if(!b.kapitein){const bezet=KM.S.boten.map(x=>x.kapitein),vrij=KAPITEINS.filter(n=>bezet.indexOf(n)<0);b.kapitein=(vrij.length?vrij:KAPITEINS)[Math.floor(K.toeval()*(vrij.length||KAPITEINS.length))];}
  nietKlaar(b);b.lijn=[a,naar];b.wacht=0;vertrek(b);K.bewaar();return true;
}
function stuurWeg(nr){const b=vind(nr);if(!b)return;b.kapitein='';b.lijn=null;K.bewaar();}   // de boot maakt haar tocht nog af
const inKas=()=>vloot().reduce((s,b)=>s+Math.max(0,b.kas||0),0);
function haalOp(nr){let k=0;vloot().forEach(b=>{if((nr===undefined||b.nr===nr)&&b.kas>0){k+=b.kas;b.kas=0;}});if(k>0){KM.S.geld+=k;KM.S.winst+=k;K.onthoud();K.bewaar();}return k;}
const waarde=b=>K.ruilwaarde(b);
// wat je bij een verkoop meteen aan de bank moet geven, omdat je overige boten je lening niet dekken
const naarBank=b=>Math.max(0,Math.min(Math.max(0,waarde(b)+(b.kas||0)),KM.S.lening-(K.pand()-K.ruilwaarde(b))));
function verkoop(nr){const S=KM.S,b=vind(nr);if(!b||b.nr===S.actief||b.vaart||K.aanBoord(b)>0)return 0;nietKlaar(b);const k=Math.max(0,waarde(b)+(b.kas||0)),x=naarBank(b);S.boten.splice(S.boten.indexOf(b),1);S.geld+=k;if(x>0)K.betaalTerug(x);K.onthoud();K.bewaar();return k;}
const kanOverstappen=b=>{const S=KM.S;return !S.reis&&b.nr!==S.actief&&!b.vaart;};
function stapOver(nr){   // zelf verder met een andere boot, daar waar ze ligt; je vorige blijft liggen waar ze is, met haar lading en bestemming
  const S=KM.S,b=vind(nr);if(!b||!kanOverstappen(b))return false;const oud=K.actief();if(b.kas>0)haalOp(nr);b.kas=0;weerKlaar();b.was=b.klaar?{naar:b.klaar.naar,leeg:!(K.aanBoord(b)>0)}:null;nietKlaar(b);
  if(b.haven!==S.haven){for(const w in S.gekocht)if(S.gekocht[w]>0)K.telOp('opgekocht',S.haven,w,S.gekocht[w]);S.gekocht={};}
  oud.doel=S.doel||'';S.doel=b.doel||'';oud.haven=S.haven;oud.kas=0;oud.vaart=null;oud.lijn=null;oud.kapitein='';b.kapitein='';b.lijn=null;S.haven=b.haven;b.haven='';S.actief=b.nr;K.onthoud();K.bewaar();return true;
}
KM.vloot={eerste,wachtOpBoot,weerKlaar,loon,alleenPlan,klaar,klaarzet,nietKlaar,vertrekKlaar,legNeer,onderweg,wachtend,volgendeDag,naarBank,verder,potPerDag,vloot,vind,naam,plek,kanHeen,tocht,deel,lijnPlan,lijnen,dag,werfAan,stuurWeg,inKas,haalOp,verkoop,waarde,kanOverstappen,stapOver,vol:()=>KM.S.boten.length>=KM.basis.deel('plaats')};
})();
