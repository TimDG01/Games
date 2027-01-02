/* Scheldeschipper: rangen, van matroos tot grote reder (wens van de eigenaar). Een rang is een ereteken: ze houdt niets tegen en speelt niets vrij.
   KM.S.rang = plaats in KM.data.RANGEN, zakt nooit. De speler ziet enkel zijn rang en het volgende doel, niet de hele lijst. Na prestige begint hij opnieuw; de hoogste rang blijft in KM.S.prestige.rang. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,R=()=>KM.data.RANGEN;
const plek=id=>KM.data.BOTEN.findIndex(b=>b.id===id);
const TEL={reizen:()=>KM.S.reizen,havens:()=>Object.keys(KM.S.bezocht).length,boten:()=>KM.S.boten.length,boot:id=>KM.S.boten.some(b=>plek(b.id)>=plek(id))?1:0};
// hoe ver je bent met een doel: [nu, nodig]
const stand=r=>r.boot?[TEL.boot(r.boot),1]:[TEL[r.tel](),r.n];
const nu=()=>R()[KM.S.rang||0],hierna=()=>R()[(KM.S.rang||0)+1]||null;
// de rang die nu past; elke rang volgt op de vorige
function past(){let i=KM.S.rang||0;while(R()[i+1]){const s=stand(R()[i+1]);if(s[0]<s[1])break;i++;}return i;}
// bevorderd? Dan {rang,premie,meer}, een keer. Wie al ver is (een ouder spel), krijgt alles samen in een keer.
function bevorder(){
  const S=KM.S,oud=S.rang||0,i=past();if(i<=oud)return null;let k=0;for(let j=oud+1;j<=i;j++)k+=R()[j].premie;
  S.rang=i;S.geld+=k;S.winst+=k;K.onthoud();K.bewaar();return{rang:R()[i],premie:k,meer:i-oud>1};
}
const ooit=()=>{const p=KM.S.prestige;return p&&p.keer&&p.rang>(KM.S.rang||0)?R()[p.rang]:null;};
KM.rang={nu,hierna,stand,bevorder,ooit,zicht:()=>(KM.S.rang||0)>0||!!ooit()};
})();
