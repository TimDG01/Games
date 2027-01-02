/* Scheldeschipper: simpel beginnen. Onderdelen komen er een voor een bij (wens van de eigenaar).
   Wat wanneer: KM.data.STAPPEN. KM.S.open={id:1 = open en nog te melden, 2 = gemeld}. Spellen van voor 19.10 hebben alles al open (zie lees in regels.js). */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data;
const rang=id=>D().BOTEN.findIndex(b=>b.id===id);
const grootste=()=>KM.S.boten.reduce((m,b)=>Math.max(m,rang(b.id)),0);
// een haven waar je al ligt of waar een boot van je is
const daar=id=>KM.S.haven===id||KM.S.boten.some(b=>b.haven===id);
// wat je al gebruikt, blijft altijd open
const gebruikt={gent:()=>daar('gent'),londen:()=>daar('londen'),gdansk:()=>daar('gdansk'),hammerfest:()=>daar('hammerfest'),basis:()=>!!KM.S.basis,bank:()=>KM.S.lening>=1,vloot:()=>KM.S.boten.length>1,opdrachten:()=>!!KM.S.opdracht,hangar:()=>Object.keys(KM.S.hangar||{}).length>0};
const klaar=s=>s.als==='tekort'?!!KM.S.tekort&&KM.S.tekort.tot>=KM.S.dag:(KM.S.reizen>=(s.reizen||0)&&(!s.boot||grootste()>=rang(s.boot)&&KM.S.boten.length>=(s.boten||0)))||!!(gebruikt[s.id]&&gebruikt[s.id]());
const moet=s=>s.direct||!!(gebruikt[s.id]&&gebruikt[s.id]());
// hoogstens een nieuw onderdeel per reis (KM.S.stapReis), zodat er nooit drie briefjes na elkaar komen; wat je meteen nodig hebt, wacht niet
function bij(){
  const S=KM.S,o=S.open||(S.open={}),l=D().STAPPEN.filter(s=>!o[s.id]&&klaar(s));if(!l.length)return;let n=0;
  const doe=s=>{o[s.id]=1;S.stapReis=S.reizen;n++;};l.filter(moet).forEach(doe);
  if(S.stapReis!==S.reizen){const s=l.filter(x=>!o[x.id])[0];if(s)doe(s);}
  if(n)K.bewaar();
}
const open=id=>{bij();return!!KM.S.open[id];};
const nieuws=()=>{bij();return D().STAPPEN.filter(s=>KM.S.open[s.id]===1)[0]||null;};
const gemeld=id=>{KM.S.open[id]=2;K.bewaar();};
// staat iets nog op slot? Dan de tekst die zegt wanneer het vrijkomt: 'na 2 reizen' of 'met de vrachtboot'; anders ''
function slot(id){bij();const s=D().STAPPEN.filter(x=>x.id===id)[0];if(!s||KM.S.open[id]||id==='prestige'&&KM.prestige.is())return'';
  if(klaar(s))return'na je volgende reis';const n=s.reizen?s.reizen-KM.S.reizen:0;return s.reizen?'na '+(KM.S.reizen?'nog ':'')+n+(n===1?' reis':' reizen'):'met '+(s.boot==='binnen'?'het ':'de ')+K.type(s.boot).naam.toLowerCase();}
const naam=id=>D().STAPPEN.filter(x=>x.id===id)[0].naam;
// de uitleg bij een onderdeel, voor het briefje en voor de handleiding
const uitleg=(id,tussen)=>{const s=D().STAPPEN.filter(x=>x.id===id)[0];return[['Wat is het?',s.wat],['Wat heb je eraan?',s.nut],['Zo begin je',s.begin]].map(r=>'<b>'+r[0]+'</b><br>'+r[1]).join(tussen);};
// stil: zo lang het op slot is, staat het nergens, zodat het begin van het spel niet voller wordt
const zicht=id=>{const s=D().STAPPEN.filter(x=>x.id===id)[0];return!s||!s.stil||open(id)||id==='prestige'&&KM.prestige.is();};
KM.stappen={zicht,uitleg,open,nieuws,gemeld,slot,naam,bij};
})();
