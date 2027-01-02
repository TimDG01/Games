/* Scheldeschipper: je basishaven (wens van de eigenaar). Een eigen haven voor je rederij, die je uitbreidt, met een pot die brandstof en herstellingen van je vloot betaalt.
   KM.S.basis={haven,pot,tank:0..3,werf:0..3,pakhuis:0..3,plaats:0..3,kantoor:0..1} of leeg. Zonder basishaven betaalt elke boot alles uit haar eigen kas, zoals vroeger (vloot.js).
   Is de pot leeg, dan blijven de boten in een haven liggen tot je bijvult. Ze verliezen niets. Bijstellen: KM.data.BASIS. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data.BASIS;
const b=()=>KM.S.basis||null,stand=id=>b()?b()[id]||0:0;
const deel=id=>D()[id].deel[stand(id)];                                   // wat dit onderdeel nu doet
const hier=()=>!!b()&&b().haven===KM.S.haven;
const gebouwd=()=>D().delen.reduce((s,id)=>s+D()[id].prijs.slice(0,stand(id)).reduce((t,p)=>t+p,0),0);
const terug=()=>b()?Math.round((D().prijs+gebouwd())*KM.data.HANGAR_TERUG):0;
const waarde=()=>b()?terug()+b().pot:0;
const klaar=()=>{K.onthoud();K.bewaar();return true;};
function koop(){const S=KM.S;if(b()||S.geld<D().prijs)return false;S.geld-=D().prijs;S.basis={haven:S.haven,pot:0};S.voordeelGezien=true;D().delen.forEach(id=>{S.basis[id]=0;});
  S.boten.map(x=>x.ruim).concat(Object.keys(S.hangar||{}).map(h=>S.hangar[h].ruim)).forEach(l=>l.forEach(r=>{delete r.eigen;}));return klaar();}   // wat je in een vroegere basishaven kocht, komt nu van elders
const kost=id=>D()[id].prijs[stand(id)];                                  // undefined = helemaal uitgebouwd
function bouw(id){const S=KM.S,k=kost(id);if(!b()||k===undefined||S.geld<k)return false;S.geld-=k;b()[id]=stand(id)+1;return klaar();}
function verkoop(){const S=KM.S,k=waarde();if(!b())return 0;S.geld+=k;S.basis=null;S.boten.forEach(x=>{x.stil=false;});klaar();return k;}
// wat de hele vloot ongeveer per dag uit de pot haalt
const perDag=()=>KM.vloot.vloot().filter(x=>x.kapitein&&x.lijn).reduce((s,x)=>s+KM.vloot.potPerDag(x),0);
const dagen=()=>{const p=perDag();return p>0?Math.floor(b().pot/p):Infinity;};
// bijvullen met eigen geld, voor zoveel dagen extra
function vul(n){const S=KM.S,k=Math.min(Math.ceil(perDag()*n),Math.floor(S.geld));if(!b()||!(k>0))return 0;S.geld-=k;b().pot+=k;KM.vloot.verder();klaar();return k;}
// een rekening van de vloot; false als er te weinig in de pot zit
function betaal(k){if(b().pot<k)return false;b().pot-=k;return true;}
// met een kantoor vult de pot zich aan uit de kassen van de boten, nooit uit het geld van de speler
function dag(){
  if(!b()||!stand('kantoor'))return;const p=perDag();if(!(p>0)||b().pot>=p*D().bijVanaf)return;const l=KM.vloot.vloot().filter(x=>x.kas>0),som=l.reduce((s,x)=>s+x.kas,0),n=Math.min(som,p*D().bijTot-b().pot);
  if(n>0){l.forEach(x=>{x.kas-=n*x.kas/som;});b().pot+=n;}
}
// twee voordelen die je meteen hebt, zonder iets te bouwen: meer voor wat je hier van elders verkoopt, en minder loon voor boten die alleen varen
const thuis=h=>b()&&b().haven===h?1+D().thuis:1,loon=()=>b()?D().loon:KM.data.VLOOT.loon;
KM.basis={thuis,loon,stand,deel,hier,terug,waarde,koop,kost,bouw,verkoop,perDag,dagen,vul,betaal,dag,is:()=>!!b(),
  // is er nog maar voor enkele dagen geld, terwijl er kapiteins varen?
  bijnaLeeg:()=>!!b()&&perDag()>0&&dagen()<D().waarschuw};
})();
