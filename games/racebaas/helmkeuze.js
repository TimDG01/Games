// Racebaas: de helm van een van je rijders kiezen, zelf kleuren en kopen. De ontwerpen staan in B.helmen (zie spullen.js), het kleurenscherm is dat van verf.js.
// Je bladert zoals bij de kleuren van de auto: de gewone helm van de rijder, je eigen ontwerpen en een ontwerp dat je nog niet kocht.
let helmNu=0;   // welke helm je bekijkt
function helmScherm(x,houd){
  kijkWeg();if(window.Helm3)Helm3.weg();state='hub';const r=$('hubrol'),y=houd?r.scrollTop:0;r.innerHTML='';$('hubkop').textContent='Helm';$('hubteam').textContent=x.naam;toonGeld();
  const t=knop('Terug',()=>{KLANK.tik();if(window.Helm3)Helm3.weg();toonHub('rijders');},'zacht');t.style.cssText='width:100%;margin-bottom:12px';r.appendChild(t);
  // van: het ontwerp uit B.helmen, niets bij de gewone helm
  const L=[{naam:'Gewone helm',h:x.h0}].concat(helmLijst().filter(goedeHelm).map(l=>({naam:schoneNaam(l.naam)||'Eigen helm',h:helmVan(l,x),van:l})));if(goedeHelm(B.helmSchets))L.push({naam:'Nieuwe helm',h:helmVan(B.helmSchets,x),schets:1});
  const op=()=>L.findIndex(q=>q.van&&q.van.van===x.id),draagt_=()=>Math.max(0,op());
  let n=houd==='schets'?L.length-1:houd?Math.min(helmNu,L.length-1):draagt_();
  const pijl=z=>'<button class="pijl p'+z+'" aria-label="'+(z?'Volgende':'Vorige')+' helm"><svg viewBox="0 0 24 24"><path d="'+(z?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg></button>';
  const v=el('<div class="kijk kleurkijk helmkijk"><div class="helmdoos"></div>'+(L.length>1?pijl(0)+pijl(1):'')+'<div class="kijknaam"><div><b></b><small></small></div></div></div>'),st=el('<div class="kleurstippen"></div>'),doos=v.firstChild;
  const kn=knop('',()=>kies()),kl2=knop('Kleur een eigen helm',()=>{KLANK.tik();const h=L[n].h;if(window.Helm3)Helm3.weg();openVerf((ja,l)=>{if(ja){B.helmSchets=l;bewaar();}helmScherm(x,ja?'schets':1);if(ja)koopHelm(x);},{a:h[0],b:h[1],c:h[2],p:h[3],v:h[4]||h[2]},x);},'zacht'),nm=knop('Naam wijzigen',()=>{KLANK.tik();noemHelm(x,L[n].van);},'zacht');
  for(const b of[kn,kl2,nm])b.style.cssText='width:100%;margin-bottom:12px';
  const toon=eerst=>{
    const q=L[n];if(!eerst&&doos.dataset.drie&&!DRIE.kapot){Helm3.verf(q.h);return;}
    doos.innerHTML='';const c=doek(420,420);c.style.background='none';const g=c.getContext('2d'),teken=()=>{g.clearRect(0,0,420,420);tekenHelm(g,420,q.h);};if(helmBlad===null&&!licht)helmWacht.push(teken);tekenHelm(g,420,q.h);doos.appendChild(c);
    doos.dataset.drie=!licht&&window.Helm3&&Helm3.toon(doos,{soort:'rijder',id:x.id,code:x.code,graad:x.graad,h:q.h})?1:'';
  };
  const bij=()=>{
    const q=L[n],aan=draagt_()===n&&!q.schets,ander=q.van&&draagt(q.van);helmNu=n;v.querySelector('b').textContent=q.naam;
    v.querySelector('small').textContent='Helm '+(n+1)+' van '+L.length+(aan?' · draagt hij nu':q.schets?' · nog niet gekocht':ander?' · nu bij '+ander.naam:q.van?' · van jou, ligt klaar':'');
    kn.innerHTML=aan?'Draagt hij nu':q.schets?'Kopen '+euro(HELMPRIJS):!q.van?'Zijn gewone helm opzetten':ander?'Geef aan '+x.naam.split(' ')[0]:'Opzetten';kn.className=aan?'zacht':'groot';kn.disabled=aan;kn.style.opacity=aan?.6:1;kn.hidden=L.length===1;nm.hidden=!q.van;
    for(let i=0;i<L.length;i++){st.children[i].className=(i===n?'aan ':'')+(L[i].schets?'schets':'');st.children[i].setAttribute('aria-pressed',i===n);}
  };
  const naar=i=>{n=(i+L.length)%L.length;KLANK.tik();toon();bij();};
  const kies=()=>{const q=L[n];if(q.schets)return koopHelm(x);zetHelm(x,q.van);KLANK.koop();bij();};
  L.forEach((q,i)=>{const b=el('<button aria-label="'+esc(q.naam)+'"><i style="background:linear-gradient(135deg,'+q.h[0]+' 50%,'+q.h[1]+' 50%)"></i></button>');b.onclick=()=>naar(i);st.appendChild(b);});
  if(L.length>1)[0,1].forEach(z=>{v.children[1+z].onclick=()=>naar(n+(z?1:-1));});else st.hidden=true;
  r.appendChild(v);r.appendChild(st);r.appendChild(kn);r.appendChild(kl2);r.appendChild(nm);
  r.appendChild(el('<p>Een eigen helm kost '+euro(HELMPRIJS)+'. Proberen is gratis. Eén rijder draagt hem, maar het ontwerp blijft altijd van jou: je mag het later gratis aan een andere rijder geven.</p>'));
  toon(1);bij();r.scrollTop=y;SITE_UITLEG(['helm']);
}
/* Een helm kopen: naam kiezen en betalen. Wie te weinig geld heeft, houdt het ontwerp als schets bij de helmen. */
function helmVel(kop,h,naam,onder,knoppen){
  const v=vel(kop,'<canvas width="320" height="320" style="width:130px;height:130px;display:block;margin:0 auto 10px"></canvas>'+(naam?'<input class="naamveld" type="text" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Naam van je helm">':'')+'<p>'+onder+'</p>',knoppen);
  tekenHelm(v.querySelector('canvas').getContext('2d'),320,h);if(naam)naamVeld(v.querySelector('input'),naam.t,t=>{naam.t=t;});
}
function koopHelm(x){
  const s=B.helmSchets;if(!goedeHelm(s))return;const kort=HELMPRIJS-B.munten,h=helmVan(s,x),std='Helm '+(helmLijst().length+1),naam={t:std};
  if(kort>0)return helmVel('Je nieuwe helm',h,null,'Je hebt nog '+euro(kort)+' nodig om deze helm te kopen. Het ontwerp blijft hier staan tot je genoeg hebt, of tot je een andere helm maakt.',[knop('Oké',dicht_)]);
  helmVel('Geef de helm een naam',h,naam,'Hoogstens 14 tekens. '+esc(x.naam)+' zet hem meteen op.',[knop('Later',dicht_,'zacht'),knop('Kopen '+euro(HELMPRIJS),()=>{
    if(!B.helmSchets||!koopt(HELMPRIJS))return;const l=Object.assign({},s,{naam:schoneNaam(naam.t)||std,van:null});B.helmen=helmLijst().concat(l);B.helmSchets=null;zetHelm(x,l);helmNu=B.helmen.length;dicht_();helmScherm(x,1);})]);
}
function noemHelm(x,l){
  const naam={t:l.naam};helmVel('Naam wijzigen',helmVan(l,x),naam,'Hoogstens 14 tekens.',[knop('Toch niet',dicht_,'zacht'),knop('Bewaren',()=>{l.naam=schoneNaam(naam.t)||l.naam;bewaar();KLANK.tik();dicht_();helmScherm(x,1);})]);
}
