/* Scheldeschipper: simpel beginnen. Onderdelen komen er een voor een bij (wens van de eigenaar).
   Wat wanneer: KM.data.STAPPEN. KM.S.open={id:1 = open en nog te melden, 2 = gemeld}. Spellen van voor 19.10 hebben alles al open (zie lees in regels.js). */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data;
const rang=id=>D().BOTEN.findIndex(b=>b.id===id);
const grootste=()=>KM.S.boten.reduce((m,b)=>Math.max(m,rang(b.id)),0);
// wat je al gebruikt, blijft altijd open
const gebruikt={bank:()=>KM.S.lening>=1,vloot:()=>KM.S.boten.length>1,opdrachten:()=>!!KM.S.opdracht,hangar:()=>Object.keys(KM.S.hangar||{}).length>0};
const klaar=s=>s.als==='tekort'?!!KM.S.tekort&&KM.S.tekort.tot>=KM.S.dag:(s.reizen?KM.S.reizen>=s.reizen:grootste()>=rang(s.boot))||!!(gebruikt[s.id]&&gebruikt[s.id]());
function bij(){const o=KM.S.open||(KM.S.open={});let n=0;D().STAPPEN.forEach(s=>{if(!o[s.id]&&klaar(s)){o[s.id]=1;n++;}});if(n)K.bewaar();}
const open=id=>{bij();return!!KM.S.open[id];};
const nieuws=()=>{bij();return D().STAPPEN.filter(s=>KM.S.open[s.id]===1)[0]||null;};
const gemeld=id=>{KM.S.open[id]=2;K.bewaar();};
// het eerstvolgende onderdeel, met wat je er nog voor moet doen
function straks(){bij();const s=D().STAPPEN.filter(x=>!x.als&&x.id!=='logboek'&&!KM.S.open[x.id])[0];if(!s)return null;
  const n=s.reizen?s.reizen-KM.S.reizen:0;return{id:s.id,naam:s.naam,wat:s.reizen?'Na nog '+n+(n===1?' reis':' reizen'):'Met een '+K.type(s.boot).naam.toLowerCase()};}
// de uitleg bij een onderdeel, voor het briefje en voor de handleiding
const uitleg=(id,tussen)=>{const s=D().STAPPEN.filter(x=>x.id===id)[0];return[['Wat is het?',s.wat],['Wat heb je eraan?',s.nut],['Zo begin je',s.begin]].map(r=>'<b>'+r[0]+'</b><br>'+r[1]).join(tussen);};
KM.stappen={uitleg,open,nieuws,gemeld,straks,bij};
})();
