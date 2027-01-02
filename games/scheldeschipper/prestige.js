/* Scheldeschipper: prestige (wens van de eigenaar). Heel laat in het spel kan je je rederij verkopen en opnieuw beginnen met de roeiboot. Altijd vrijwillig.
   Je krijgt gouden ankers voor wat je rederij waard is, en ruilt die voor voordelen die altijd blijven. Een van je schepen komt aan de erekade te liggen.
   KM.S.prestige={keer,ankers (nog te besteden),gaven:{id:trap},schepen:[{id,naam,keer}]}. Bijstellen: KM.data.PRESTIGE. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data.PRESTIGE;
const p=()=>KM.S.prestige,trap=id=>p().gaven&&p().gaven[id]||0;
const vind=id=>D().gaven.filter(g=>g.id===id)[0];
const gave=id=>KM.S&&KM.S.prestige?vind(id).deel[trap(id)]:vind(id).deel[0];      // wat het voordeel nu doet
const kost=id=>D().kost[trap(id)];                                                  // undefined = helemaal uitgebouwd
const ankers=()=>Math.max(1,Math.floor(D().factor*Math.sqrt(Math.max(0,K.vermogen())/D().per)));
const mag=()=>KM.stappen.open('prestige')&&!KM.S.reis;
function neem(id){const k=kost(id);if(k===undefined||!(p().ankers>=k))return false;p().ankers-=k;p().gaven=p().gaven||{};p().gaven[id]=trap(id)+1;K.bewaar();return true;}
const tekoop=()=>!!p().keer&&D().gaven.some(g=>kost(g.id)<=p().ankers);
function verkoopAlles(nr){   // nr = het schip voor de erekade
  if(!mag())return 0;K.onthoud();const S=KM.S,n=ankers(),b=S.boten.filter(x=>x.nr===nr)[0]||K.actief(),open=Object.assign({},S.open),q=S.prestige,beste=S.beste,spaar=[S.stempels,S.kaarten];
  q.schepen=(q.schepen||[]).concat([{id:b.id,naam:KM.vloot.naam(b),keer:(q.keer||0)+1}]);q.keer=(q.keer||0)+1;q.ankers=(q.ankers||0)+n;q.rang=Math.max(q.rang||0,S.rang||0);delete open.prestige;
  K.nieuw();KM.S.open=open;KM.S.beste=beste;KM.S.stempels=spaar[0];KM.S.kaarten=spaar[1];K.bewaar();return n;
}
KM.prestige={gave,trap,kost,ankers,mag,neem,tekoop,verkoopAlles,is:()=>!!p().keer};
})();
