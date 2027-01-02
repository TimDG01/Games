/* Scheldeschipper: opdrachten. Aan het prikbord van elke haven hangen vrachten van klanten: breng ze op tijd naar een andere haven en je krijgt een beloning.
   De vracht is van de klant: ze kost niets, maar neemt plaats in je ruim (regels.js telt ze mee in aanBoord). Een opdracht tegelijk: KM.S.opdracht,
   met in boot het nummer van de boot waar de vracht in ligt. Die boot moet ze afleveren, ook als jij intussen met een andere vaart.
   Te laat is niet erg: dan krijg je nog een deel. Bijstellen: KM.data.OPDRACHT. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data,O=n=>D().OPDRACHT[n];
const KLANT={koffie:'Een koffiebrander',koper:'Een elektricien',olijfolie:'Een delicatessenzaak',zalm:'Een viswinkel',sinaas:'Een fruithandelaar',staal:'Een bruggenbouwer',hout:'Een schrijnwerkerij',graan:'Een bakkerij',erts:'Een hoogoven',olie:'Een raffinaderij',diesel:'Een busbedrijf',auto:'Een autohandel',wijn:'Een wijnhandel',cacao:'Een chocolatier',aluminium:'Een fietsenfabriek',bananen:'Een fruitveiling',suiker:'Een wafelbakkerij',kolen:'Een cementfabriek',kunstmest:'Een landbouwbedrijf',zonolie:'Een frietkraam',tractor:'Een boerenbond',gas:'Een energiebedrijf'};
// wat deze boot hier op een goede dag verdient met zelf handelen, als ze vol is
function dagwinst(a){
  let best=0;const b=K.actief(),T=K.type(b),q={id:b.id,schade:0};
  K.havens().forEach(h=>{if(!bereikbaar(a,h.id))return;let vrij=T.lading,w=-K.brandstofNodig(a,h.id,q)*K.brandstofPrijs(b,a);
    D().WAREN.filter(x=>K.verhandeld(a,x.id)&&K.verhandeld(h.id,x.id)&&K.kanLaden(x.id)).map(x=>({x:x,m:K.gewoon(h.id,x.id)*K.meer()-K.gewoon(a,x.id)})).filter(c=>c.m>0).sort((e,f)=>f.m-e.m).forEach(c=>{const t=Math.min(vrij,K.vlot(c.x.id));vrij-=t;w+=t*c.m;});
    best=Math.max(best,w/K.dagen(a,h.id,q));});
  return best;
}
function bereikbaar(a,d){const b=K.actief(),q={id:b.id,schade:0};return a!==d&&K.past(d)&&!!K.weg(a,d)&&K.brandstofNodig(a,d,q)<=K.type(b).tank;}
function mooi(x){const m=Math.pow(10,Math.max(0,Math.floor(Math.log(x)/Math.LN10)-1));return Math.round(x/m)*m;}
// vaste klant in de haven van bestemming (kantoor.js): basis = de gewone beloning, extra = wat erbij komt
function vast(l){l.forEach(o=>{if(o.basis===undefined)o.basis=o.geld;o.extra=Math.round(o.basis*KM.kantoor.extra(o.naar));o.geld=o.basis+o.extra;});return l;}
// het prikbord van deze haven, een keer per reis en per soort boot opgemaakt: overstappen en terugkomen geeft dus geen nieuwe briefjes
function bord(){
  const S=KM.S,b=K.actief();const A=S.aanbod&&S.aanbod.borden&&S.aanbod.reis===S.reizen?S.aanbod:S.aanbod={reis:S.reizen,borden:{}},bij=S.haven+' '+b.id;if(A.borden[bij])return vast(A.borden[bij]);
  const T=K.type(b),st=K.stap(),per=dagwinst(S.haven),lijst=[],hs=K.havens().filter(h=>bereikbaar(S.haven,h.id)&&(!K.kanLaden('gas')||K.verhandeld(h.id,'gas'))).map(h=>h.id),ws=D().WAREN.filter(w=>K.kanLaden(w.id)).map(w=>w.id),trek=l=>l.splice(Math.floor(K.toeval()*l.length),1)[0];
  for(let i=0;i<O('aantal')&&hs.length&&ws.length;i++){
    const naar=trek(hs),ware=trek(ws),deel=O('deelMin')+K.toeval()*(O('deelMax')-O('deelMin')),ton=+(Math.max(1,Math.round(T.lading*deel/st))*st).toFixed(4),d=K.dagen(S.haven,naar,{id:b.id,schade:0}),spoed=K.toeval()<O('kansSpoed');
    const geld=mooi(Math.max(20,ton/T.lading*per*(d>8?8+(d-8)*.25:d)*   /* op een verre reis telt elke dag na de achtste minder */
      O('sterk')*(1+(KM.prestige?KM.prestige.gave('klanten'):0))*(spoed?O('spoed'):1)));
    lijst.push({van:S.haven,naar:naar,ware:ware,ton:ton,geld:geld,spoed:spoed,tot:S.dag+d+(spoed?0:1+Math.round(d*.4)+Math.floor(K.toeval()*2))});
  }
  lijst.sort((x,y)=>x.geld-y.geld);A.borden[bij]=lijst;K.bewaar();return vast(lijst);
}
// {ok,reden}
function mag(o){
  const S=KM.S;if(S.opdracht)return{ok:false,reden:'Lever eerst je andere opdracht af.'};
  if(S.dag+K.dagen(S.haven,o.naar)>o.tot)return{ok:false,reden:K.actief().schade>0?'Met deze schade ben je te traag. Ga eerst naar de werf.':'Dat haal je niet meer op tijd.'};
  if(K.vrij()<o.ton-1e-6)return{ok:false,reden:'Maak eerst plaats: je hebt nog '+K.hoeveel(K.vrij())+' vrij.'};
  return{ok:true,reden:''};
}
function neem(i){const S=KM.S,o=bord()[i];if(!o||!mag(o).ok)return false;bord().splice(i,1);o.boot=S.actief;S.opdracht=o;K.bewaar();return true;}
function geefTerug(){KM.S.opdracht=null;K.bewaar();}
// als boot b in een haven aankomt (regels.js, of vloot.js voor een boot die je stuurt): {ware,ton,geld,laat} of null
function lever(b,haven){
  const S=KM.S,o=S.opdracht;if(!o||o.boot!==b.nr||o.naar!==haven)return null;const laat=S.dag>o.tot,geld=Math.round(o.geld*(laat?O('laat'):1));
  S.opdracht=null;S.geld+=geld;S.winst+=geld;S.opdrachtenKlaar=(S.opdrachtenKlaar||0)+1;const st=laat?null:KM.kantoor.stempel(haven);return{ware:o.ware,ton:o.ton,geld:geld,laat:laat,stempel:st?st.n:0,deel:st?st.deel:0};
}
KM.opdrachten={bord:bord,mag:mag,neem:neem,geefTerug:geefTerug,lever:lever,klant:w=>KLANT[w]||'Een klant',nog:o=>o.tot-KM.S.dag};
})();
