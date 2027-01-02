/* Scheldeschipper: het havenkantoor (goedgekeurd door de eigenaar). Twee dingen om te sparen:
   - Stempels: een per opdracht die op tijd aankomt, per haven. Wie er genoeg heeft, is daar vaste klant: opdrachten naar die haven betalen dan meer. KM.S.stempels={haven:aantal}.
   - Postkaarten: een per haven waar je zelf aankomt, enkel om te bekijken. KM.S.kaarten={haven:dag} (0 = gekregen voor het kantoor bestond).
   Ze tellen vanaf de eerste reis mee, ook als het kantoor nog op slot is; het extra geld komt er pas met het kantoor. Je raakt ze nooit kwijt, ook niet bij prestige.
   Bijstellen: KM.data.KANTOOR. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},D=()=>KM.data.KANTOOR;
const stempels=h=>(KM.S.stempels||{})[h]||0;
const deel=n=>D().trap.reduce((d,t)=>n>=t[0]?t[1]:d,0);            // zoveel extra bij n stempels
const volgende=n=>D().trap.filter(t=>t[0]>n)[0]||null;                // [stempels, deel] van de volgende stap
const open=()=>!!KM.stappen&&KM.stappen.open('havenkantoor');
const extra=h=>open()?deel(stempels(h)):0;
// zet een stempel: {n, deel als er net een stap bij kwam}
function stempel(h){const s=KM.S.stempels||(KM.S.stempels={}),n=s[h]=(s[h]||0)+1;return{n:n,deel:deel(n)>deel(n-1)?deel(n):0};}
// je komt in een haven aan: true als je er een nieuwe postkaart krijgt
function kaart(h){const s=KM.S.kaarten||(KM.S.kaarten={});if(s[h]!==undefined)return false;s[h]=KM.S.dag;return true;}
// een spel van voor het havenkantoor: wat in het logboek en bij de bezochte havens staat, telt mee
function vulAan(S){
  if(!S.stempels){S.stempels={};S.logboek.forEach(l=>{if(l.opdracht&&!l.opdracht.laat)S.stempels[l.naar]=(S.stempels[l.naar]||0)+1;});}
  if(!S.kaarten){S.kaarten={};for(const h in S.bezocht)S.kaarten[h]=0;S.kaarten[S.haven]=0;}
}
KM.kantoor={stempels,deel,volgende,open,extra,stempel,kaart,vulAan};
})();
