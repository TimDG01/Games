/* Scheldeschipper: prijzen vergelijken voor je koopt (wens van de eigenaar). Eerst vergelijk je een haven met waar je ligt; vanaf de kustvaarder blader je op de wereldmarkt door alle havens, met per waar de prijs daar en je winst per ton.
   SC.toon('prijzen',{haven,van}): van = scherm waar de terugknop heen gaat. Het zijn de prijzen van vandaag: onderweg verschuiven ze nog. */
(function(){ 'use strict';
const KM=window.KM,K=KM.regels,U=KM.ui,D=KM.data,SC=KM.schermen,ST=KM.stappen,S=SC.S,esc=U.esc,euro=K.euro;
const per=()=>K.klein()?'per kg':'per ton',stuk=p=>K.klein()?euro(p/1000,2):euro(p),dagen=n=>n+(n===1?' dag':' dagen')+' varen';
// waar je boot heen kan, dichtste eerst
const mag=h=>!h.ver||K.type(K.actief()).oceaan;   // verre havens pas tonen als je boot er mag komen
const bereik=()=>K.havens().filter(h=>h.id!==KM.S.haven).map(h=>({h,p:K.reisplan(h.id)})).filter(q=>q.p.past&&q.p.weg&&!q.p.ver).sort((a,b)=>a.p.mijl-b.p.mijl);
// thuis = welk deel van je lading in je basishaven meer opbrengt. Wat ze je in haven h vandaag geven voor die waar; een tekort telt enkel mee als het er bij aankomst nog is
const krijg=(h,w,n,thuis)=>K.prijs(h,w)/K.tekort(h,w)*K.tekort(h,w,KM.S.dag+n)*K.meer()*K.thuisMeer(h,thuis);
const rond=p=>K.klein()?Math.round(p/10)*10:Math.round(p);   // zoals het op het scherm staat, zodat hier, daar en het verschil samen kloppen
const nul=v=>Math.abs(v)<(K.klein()?5:.5);   // zo klein dat er 0 zou staan
// met welke boot je kijkt, en vanwaar
const vanwaar=()=>'<p class="krijt pvan">'+(KM.S.boten.length>1?'Met de '+esc(KM.vloot.naam(K.actief()))+' vanuit ':'Je ligt in ')+esc(K.haven(KM.S.haven).naam)+'</p>';
const verschil=(v,klas)=>nul(v)?'<span class="pverschil">gelijk</span>':'<span class="pverschil '+(v>0?'goed':v<0?'slecht':'')+'">'+(v>0?'+ ':v<0?'\u2212 ':'')+stuk(Math.abs(v))+(klas||'')+'</span>';
const knop=(t,soort,data)=>U.knop(t,{soort,data});
// de bestemming van de speler, '' als er geen is of als deze boot er niet kan komen. Wie een boot uit de vloot laadt (s.op), kiest altijd een haven
const bestId=()=>{const s=KM.S;if(!s.doel||s.doel===s.haven||!ST.open('bestemming')&&!s.op||!K.haven(s.doel))return'';const p=K.reisplan(s.doel);return p.past&&p.weg&&!p.ver?s.doel:'';};
// per waar: wat ze hier kost en daar opbrengt (v = verschil per ton). Wat het meest opbrengt per ton eerst.
const rijenNaar=(id,n)=>{const hier=KM.S.haven,d=n||K.reisplan(id).dagen||1;return D.WAREN.filter(w=>K.kanLaden(w.id)&&K.verhandeld(id,w.id)&&(K.verhandeld(hier,w.id)||K.inRuim(w.id))).map(w=>{const er=K.inRuim(w.id),open=K.verhandeld(hier,w.id),koop=open?K.prijs(hier,w.id):er.prijs,daar=krijg(id,w.id,d,open?1:K.vreemd(er)/er.ton),v=daar-koop;return{w,er,open,koop,daar,v};}).sort((a,b)=>b.v-a.v);};
// wat de lading die je nu hebt, ginder ongeveer opbrengt
const brengt=(id,w)=>{const r=K.inRuim(w),d=K.reisplan(id).dagen||1;return r&&K.verhandeld(id,w)?K.partij(id,w,r.ton,krijg(id,w,d,K.vreemd(r)/r.ton),r.prijs,d):0;};
KM.bestemming={nul,id:bestId,waren:rijenNaar,keuze:bereik,brengt};
/* De wereldmarkt: bladeren per haven, met per waar de prijs daar en de winst per ton als je ze koopt waar je nu ligt. Geen totaal, geen volgorde naar winst en geen "beste" haven: dat zoekt de speler zelf uit (wens van de eigenaar). */
function wereldmarkt(el,arg){
  document.querySelector('#s-prijzen .balk .plaat span').textContent='Wereldmarkt';const s=KM.S,l=bereik(),kan={};l.forEach(q=>{kan[q.h.id]=q;});
  const lijst=l.map(q=>q.h).concat(K.havens().filter(h=>h.id!==s.haven&&mag(h)&&!kan[h.id])),i=Math.max(0,lijst.findIndex(h=>h.id===(arg.haven||bestId()))),h=lijst[i],q=kan[h.id],ga=id=>{KM.klank('tik');SC.toon('prijzen',Object.assign({},arg,{haven:id}));};
  const waren=D.WAREN.filter(w=>K.kanLaden(w.id)&&K.verhandeld(h.id,w.id)),n=q?q.p.dagen||1:0;
  const winst=(w,daar)=>{if(!q)return'';if(!K.verhandeld(s.haven,w.id))return'<small class="wwinst">Hier niet te koop</small>';const v=daar-K.prijs(s.haven,w.id);if(nul(v))return'<small class="wwinst">Gelijk</small>';return'<small class="wwinst '+(v>0?'goed':'slecht')+'">'+(v>0?'Winst ':'Verlies ')+stuk(Math.abs(v))+'</small>';};
  el.innerHTML='<div class="krijtkop"><div class="phaven">'+U.knop('\u2039',{soort:'klein',label:'Vorige haven',uit:lijst.length<2,data:{stap:-1}})+'<div class="krijt"><b>'+esc(h.naam)+'</b><small>'+(q?dagen(q.p.dagen):'Je boot kan er niet heen')+'</small></div>'+U.knop('\u203a',{soort:'klein',label:'Volgende haven',uit:lijst.length<2,data:{stap:1}})+'</div>'+vanwaar()+'</div><div class="rol">'+
    waren.map(w=>{const ligt=K.ligtEr(h.id,w.id),g=K.genoeg(h.id,w.id),daar=krijg(h.id,w.id,n);return'<div class="marktrij prijsrij wereldrij">'+U.krat(w.id)+'<div class="mrtekst"><b>'+esc(w.naam)+'</b><span>'+{veel:'Veel',genoeg:'Genoeg',schaars:'Schaars','bijna op':'Bijna op'}[g]+': '+K.nl(+ligt.toFixed(ligt<100?1:0))+' ton</span></div><span class="pverschil">'+stuk(daar)+'<small>'+per()+'</small>'+winst(w,daar)+'</span></div>';}).join('')+
    (waren.length?'':'<p class="krijt pnoot">Ze kopen en verkopen hier niets dat je boot kan laden.</p>')+'<p class="krijt pnoot">'+(q?'Winst of verlies '+per()+' als je koopt in '+esc(K.haven(s.haven).naam)+', waar je nu ligt. De brandstof is er niet af. ':'')+(K.thuisMeer(h.id)>1?'In je basishaven krijg je '+Math.round(D.BASIS.thuis*100)+' procent meer. Dat is al meegeteld. ':'')+'Dit zijn de prijzen van vandaag. Terwijl je vaart, gaan ze nog wat omhoog of omlaag.</p></div><div class="voet">'+knop('Markt','gewoon',{doe:'markt'})+U.knop('Kies als bestemming',{soort:'hoofd',uit:!q,data:{doe:'kies'}})+'</div>';
  el.onclick=e=>{const b=e.target.closest('[data-stap]'),d=e.target.closest('[data-doe]');
    if(b&&!b.disabled)ga(lijst[(i+ +b.getAttribute('data-stap')+lijst.length)%lijst.length].id);
    else if(d&&!d.disabled){if(d.getAttribute('data-doe')==='kies'){s.doel=h.id;K.bewaar();KM.klank('tik');}SC.toon('markt');}};
}
// voor de wereldmarkt vrijkomt: een haven vergelijken met waar je nu ligt
S.prijzen={open(el,arg){
  arg=Object.assign({},arg);const van=arg.van||'markt',terug=()=>SC.toon(van,van==='kaart'?{haven:arg.haven}:undefined);
  S.prijzen.terug=()=>{terug();return true;};
  if(ST.open('wereld'))return wereldmarkt(el,arg);
  const s=KM.S,l=bereik(),t=K.type(K.actief()),ga=x=>{KM.klank('tik');SC.toon('prijzen',Object.assign({},arg,x));};
  const voet='<div class="voet">'+knop('Markt','gewoon',{doe:'markt'})+knop('Zeekaart','hoofd',{doe:'kaart'})+'</div>',noot='<p class="krijt pnoot">Dit zijn de prijzen van vandaag. Terwijl je vaart, gaan ze nog wat omhoog of omlaag.'+(K.meer()>1?' Met je '+esc(t.naam.toLowerCase())+' verkoop je recht aan de klant. Dat is al meegeteld.':'')+' De wereldmarkt komt vrij '+esc(ST.slot('wereld'))+'.</p>';
  const lijst=l.length?l:K.havens().filter(h=>h.id!==s.haven&&mag(h)).map(h=>({h,p:K.reisplan(h.id)})),i=Math.max(0,lijst.findIndex(q=>q.h.id===arg.haven)),q=lijst[i],h=q.h;arg.haven=h.id;
  const rijen=rijenNaar(h.id,q.p.dagen);
    el.innerHTML='<div class="krijtkop"><div class="phaven">'+U.knop('\u2039',{soort:'klein',label:'Vorige haven',uit:lijst.length<2,data:{stap:-1}})+'<div class="krijt"><b>'+esc(h.naam)+'</b><small>'+(q.p.dagen?dagen(q.p.dagen):'')+'</small></div>'+U.knop('\u203a',{soort:'klein',label:'Volgende haven',uit:lijst.length<2,data:{stap:1}})+'</div>'+vanwaar()+'</div><div class="rol">'+
      rijen.map(r=>'<div class="marktrij prijsrij">'+U.krat(r.w.id)+'<div class="mrtekst"><b>'+esc(r.w.naam)+'</b><span>'+(r.open?'Hier ':'Betaald ')+stuk(r.koop)+'</span><span>Daar '+stuk(r.daar)+(K.tekort(h.id,r.w.id,s.dag+q.p.dagen)>1?' <span class="goed">tekort</span>':'')+'</span>'+(r.er?'<span class="paan">Je hebt '+K.hoeveel(r.er.ton)+' aan boord</span>':'')+'</div>'+verschil(rond(r.daar)-rond(r.koop),'<small>'+per()+'</small>')+'</div>').join('')+
      (rijen.length?'':'<p class="krijt pnoot">Er is hier niets te koop dat je boot kan laden en dat ze daar kopen.</p>')+noot+'</div>'+voet;
    el.querySelector('.phaven').onclick=e=>{const b=e.target.closest('[data-stap]');if(b&&!b.disabled)ga({haven:lijst[(i+ +b.getAttribute('data-stap')+lijst.length)%lijst.length].h.id});};
  el.onclick=e=>{const b=e.target.closest('[data-doe]');if(!b)return;if(b.getAttribute('data-doe')==='markt')SC.toon('markt');else SC.toon('kaart',{haven:arg.haven});};
}};
})();
