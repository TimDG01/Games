/* Scheldeschipper: prijzen vergelijken voor je koopt (wens van de eigenaar). Eerst een haven tegelijk; vanaf de kustvaarder ook de wereldmarkt: per waar alle havens.
   SC.toon('prijzen',{haven,van,alles,ware}): van = scherm waar de terugknop heen gaat. Het zijn de prijzen van vandaag: onderweg verschuiven ze nog. */
(function(){ 'use strict';
const KM=window.KM,K=KM.regels,U=KM.ui,D=KM.data,SC=KM.schermen,ST=KM.stappen,S=SC.S,esc=U.esc,euro=K.euro;
const per=()=>K.klein()?'per kg':'per ton',stuk=p=>K.klein()?euro(p/1000,2):euro(p),dagen=n=>n+(n===1?' dag':' dagen')+' varen';
// waar je boot heen kan, dichtste eerst
const mag=h=>!h.ver||K.type(K.actief()).oceaan;   // verre havens pas tonen als je boot er mag komen
const bereik=()=>D.HAVENS.filter(h=>h.id!==KM.S.haven).map(h=>({h,p:K.reisplan(h.id)})).filter(q=>q.p.past&&q.p.weg&&!q.p.ver).sort((a,b)=>a.p.mijl-b.p.mijl);
// wat ze je in haven h vandaag geven voor die waar; een tekort telt enkel mee als het er bij aankomst nog is
const krijg=(h,w,n)=>K.prijs(h,w)/K.tekort(h,w)*K.tekort(h,w,KM.S.dag+n)*K.meer();
const verschil=(v,klas)=>'<span class="pverschil '+(v>0?'goed':v<0?'slecht':'')+'">'+(v>0?'+ ':v<0?'\u2212 ':'')+stuk(Math.abs(v))+(klas||'')+'</span>';
const knop=(t,soort,data)=>U.knop(t,{soort,data});
// de bestemming van de speler, '' als er geen is of als deze boot er niet kan komen
const bestId=()=>{const s=KM.S;if(!s.doel||s.doel===s.haven||!ST.open('bestemming')||!K.haven(s.doel))return'';const p=K.reisplan(s.doel);return p.past&&p.weg&&!p.ver?s.doel:'';};
// per waar: wat ze hier kost en daar opbrengt (v = verschil per ton). Wat het meest opbrengt per ton eerst.
const rijenNaar=(id,n)=>{const hier=KM.S.haven,d=n||K.reisplan(id).dagen||1;return D.WAREN.filter(w=>K.kanLaden(w.id)&&K.verhandeld(id,w.id)&&(K.verhandeld(hier,w.id)||K.inRuim(w.id))).map(w=>{const er=K.inRuim(w.id),open=K.verhandeld(hier,w.id),koop=open?K.prijs(hier,w.id):er.prijs,daar=krijg(id,w.id,d),v=daar-koop;return{w,er,open,koop,daar,v};}).sort((a,b)=>b.v-a.v);};
// wat de lading die je nu hebt, ginder ongeveer opbrengt
const brengt=(id,w)=>{const r=K.inRuim(w),d=K.reisplan(id).dagen||1;return r&&K.verhandeld(id,w)?K.partij(id,w,r.ton,krijg(id,w,d),r.prijs,d):0;};
KM.bestemming={id:bestId,waren:rijenNaar,keuze:bereik,brengt};
S.prijzen={open(el,arg){
  // is een bestemming kiezen vrij, dan staat de prijs per haven op de markt zelf en is dit enkel nog de wereldmarkt
  const doelen=ST.open('bestemming');arg=Object.assign({},arg);if(doelen)arg.alles=true;const s=KM.S,hier=K.haven(s.haven),l=bereik(),wereld=ST.open('wereld'),t=K.type(K.actief()),van=arg.van||'markt';
  const terug=()=>SC.toon(van,van==='kaart'?{haven:arg.haven}:undefined),alles=wereld&&arg.alles;
  const ga=x=>{KM.klank('tik');SC.toon('prijzen',Object.assign({},arg,x));};
  S.prijzen.terug=()=>{if(alles&&arg.ware)ga({ware:''});else terug();return true;};
  const kiezer=doelen?'':U.keuze([{id:'een',tekst:'Per haven',aan:!alles},{id:'alles',tekst:'Wereldmarkt',aan:!!alles,uit:!wereld}],{data:'soort'});
  const voet='<div class="voet">'+knop('Markt','gewoon',{doe:'markt'})+knop('Zeekaart','hoofd',{doe:'kaart'})+'</div>',noot='<p class="krijt pnoot">'+(doelen&&arg.ware?'Tik op een haven om er lading voor te kiezen. ':'')+'Dit zijn de prijzen van vandaag. Terwijl je vaart, gaan ze nog wat omhoog of omlaag.'+(K.meer()>1?' Met je '+esc(t.naam.toLowerCase())+' verkoop je recht aan de klant. Dat is al meegeteld.':'')+(wereld?'':' De wereldmarkt komt vrij '+esc(ST.slot('wereld'))+'.')+'</p>';
  const waren=D.WAREN.filter(w=>K.kanLaden(w.id));
  if(!alles){
    const lijst=l.length?l:D.HAVENS.filter(h=>h.id!==s.haven&&mag(h)).map(h=>({h,p:K.reisplan(h.id)})),i=Math.max(0,lijst.findIndex(q=>q.h.id===arg.haven)),q=lijst[i],h=q.h;arg.haven=h.id;
    const rijen=rijenNaar(h.id,q.p.dagen);
    el.innerHTML='<div class="krijtkop">'+kiezer+'<div class="phaven">'+U.knop('\u2039',{soort:'klein',label:'Vorige haven',uit:lijst.length<2,data:{stap:-1}})+'<div class="krijt"><b>'+esc(h.naam)+'</b><small>'+(q.p.dagen?dagen(q.p.dagen):'')+'</small></div>'+U.knop('\u203a',{soort:'klein',label:'Volgende haven',uit:lijst.length<2,data:{stap:1}})+'</div>'+'</div><div class="rol">'+
      rijen.map(r=>'<div class="marktrij prijsrij">'+U.krat(r.w.id)+'<div class="mrtekst"><b>'+esc(r.w.naam)+'</b><span>'+(r.open?'Hier ':'Betaald ')+stuk(r.koop)+'</span><span>Daar '+stuk(r.daar)+(K.tekort(h.id,r.w.id,s.dag+q.p.dagen)>1?' <span class="goed">tekort</span>':'')+'</span>'+(r.er?'<span class="paan">Je hebt '+K.hoeveel(r.er.ton)+' aan boord</span>':'')+'</div>'+verschil(r.v,'<small>'+per()+'</small>')+'</div>').join('')+
      (rijen.length?'':'<p class="krijt pnoot">Er is hier niets te koop dat je boot kan laden en dat ze daar kopen.</p>')+noot+'</div>'+voet;
    el.querySelector('.phaven').onclick=e=>{const b=e.target.closest('[data-stap]');if(b&&!b.disabled)ga({haven:lijst[(i+ +b.getAttribute('data-stap')+lijst.length)%lijst.length].h.id});};
  }else if(!arg.ware){
    const keus=[{h:hier,p:{dagen:0}}].concat(l);
    el.innerHTML='<div class="krijtkop">'+kiezer+'<p class="krijt pnoot">Waar koop en verkoop je best met deze boot? Tik op een waar voor alle havens.</p></div><div class="rol">'+
      waren.map(w=>{const r=keus.filter(q=>K.verhandeld(q.h.id,w.id)).map(q=>({h:q.h,p:K.prijs(q.h.id,w.id)})).sort((a,b)=>a.p-b.p);return r.length<2?null:{w,a:r[0],b:r[r.length-1],v:r[r.length-1].p*K.meer()-r[0].p};}).filter(Boolean).sort((a,b)=>b.v/b.a.p-a.v/a.a.p)
      .map(r=>'<button type="button" class="marktrij prijsrij" data-ware="'+r.w.id+'">'+U.krat(r.w.id)+'<span class="mrtekst"><b>'+esc(r.w.naam)+'</b><span>Koop in '+esc(r.a.h.naam)+', '+stuk(r.a.p)+'</span><span>Verkoop in '+esc(r.b.h.naam)+', '+stuk(r.b.p*K.meer())+'</span></span>'+verschil(r.v,'<small>'+per()+'</small>')+'</button>').join('')+noot+'</div>'+voet;
  }else{
    const w=K.ware(arg.ware),kan={};kan[hier.id]=1;l.forEach(q=>{kan[q.h.id]=1;});
    const r=D.HAVENS.filter(h=>mag(h)&&K.verhandeld(h.id,w.id)).map(h=>({h,p:K.prijs(h.id,w.id)})).sort((a,b)=>a.p-b.p),top=r[r.length-1].p,laag=r[0].p*.9;
    el.innerHTML='<div class="krijtkop">'+kiezer+'<div class="phaven"><div class="krijt"><b>'+esc(w.naam)+'</b><small>goedkoopste haven eerst, '+per()+'</small></div>'+U.krat(w.id)+'</div></div><div class="rol">'+
      r.map(q=>'<div class="wrij'+(kan[q.h.id]?'':' uit')+(q.h.id===hier.id?' hier':'')+'"'+(kan[q.h.id]&&q.h.id!==hier.id?' role="button" tabindex="0" data-haven="'+q.h.id+'"':'')+'><div><b>'+esc(q.h.naam)+(K.tekort(q.h.id,w.id)>1?' <small class="goed">tekort</small>':'')+'</b><span>'+stuk(q.p)+'</span></div><i style="width:'+Math.max(4,Math.round((q.p-laag)/(top-laag)*100))+'%"></i>'+(q.h.id===hier.id?'<small>Je ligt hier</small>':kan[q.h.id]?'':'<small>Je boot kan er niet naartoe</small>')+'</div>').join('')+noot+'</div><div class="voet">'+U.knop('Terug naar de wereldmarkt',{klas:'terugknop',data:{doe:'lijst'}})+'</div>';
  }
  el.onclick=e=>{const hv=e.target.closest('[data-haven]');if(hv&&doelen){KM.klank('tik');s.doel=hv.getAttribute('data-haven');K.bewaar();SC.toon('markt');return;}if(hv){ga({alles:false,ware:'',haven:hv.getAttribute('data-haven')});return;}
    const b=e.target.closest('[data-doe]'),k=e.target.closest('[data-soort]'),w=e.target.closest('button[data-ware]');
    if(b){const wat=b.getAttribute('data-doe');if(wat==='lijst')ga({ware:''});else if(b.getAttribute('data-doe')==='markt')SC.toon('markt');else SC.toon('kaart',alles?undefined:{haven:arg.haven});}
    else if(k)ga({alles:k.getAttribute('data-soort')==='alles',ware:''});else if(w)ga({ware:w.getAttribute('data-ware')});};
}};
})();
