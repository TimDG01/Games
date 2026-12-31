// Racebaas: je teampagina (tabblad Kampioen): prijzenkast, verdiend geld, cijfers, je rijders en je vorige seizoenen.
// De cijfers zelf worden bijgehouden in spullen.js (telRace, sluitSeizoen, verdien) en gaan mee naar een nieuw team na een prestige (BLIJFT).
const getal=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.');
const klasseKort=(k,pr)=>klasseNaam(k)+(pr?' · prestige '+pr:'');
function toonBeker(x){   // de beker groot; in de mooie modus draai je hem met je vinger
  const n=x.n(),v=vel(x.naam,'<div class="helmdoos bekerdoos"></div><p style="text-align:center"><b>'+(n?n+' keer gewonnen':'Nog niet gewonnen')+'</b><br>'+x.waar+'</p><p>'+(x.k==='rijder'?'Deze beker is voor de rijder met de meeste punten na 4 races.':'Deze beker is voor het team met de meeste punten na 4 races. De punten van je twee rijders tellen samen.')+(x.top?'':' Je kunt hem winnen in klasse 1 tot '+(TOPKLASSE-1)+'.')+'</p>',[knop('Sluiten',dicht_,'zacht')]),d=v.querySelector('.helmdoos');
  d.style.background=licht?'#1a2240':'radial-gradient(circle at 50% 43%,'+tint(x.c,-.45)+',#0a0e1a 75%)';d.appendChild(bekerDoek(x,150));
  if(!licht&&window.Helm3&&Helm3.toon(d,x))d.appendChild(el('<span>Draai de beker met je vinger</span>'));
}
function teamPagina(r){
  const vak=(kop,h)=>{const v=el('<div class="vak"><h3>'+kop+'</h3>'+(h||'')+'</div>');r.appendChild(v);return v;},rij=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';
  const k=kijkplek(r,{zonder:1}),bord=el('<div class="teambord"><b></b></div>');bord.firstChild.textContent=teamNaam();k.appendChild(bord);
  k.appendChild(el('<div class="kijknaam teamfeit"><div><b>'+klasseNaam(B.klasse)+'</b><small>'+(B.prestige?'Prestige '+B.prestige+' · ':'')+getal(B.races)+(B.races===1?' race':' races')+'</small></div></div>'));
  // prijzenkast
  const p=vak('Prijzenkast','<div class="prijzen"></div>');
  PRIJZEN.forEach(x=>{const n=x.n(),b=el('<button class="prijs_'+(n?'':' leeg')+'"><b>'+x.naam+'</b><small>'+x.waar+'</small><em>'+(n?n+'×':'Nog te winnen')+'</em></button>');b.insertBefore(bekerDoek(x,92),b.firstChild);b.onclick=()=>{KLANK.tik();toonBeker(x);};p.lastChild.appendChild(b);});
  if(B.besteReeks>1)p.appendChild(el('<p class="onder">Je beste reeks: <b>'+B.besteReeks+' constructeurstitels op rij</b> in de topklasse.</p>'));
  // geld
  vak('Verdiend geld','<div class="grootgeld">'+(B.verdiend>=1e5?'€\u00a0'+String(Math.round(B.verdiend/1e3)/100).replace('.',',')+' miljard':euro(B.verdiend))+'</div><div class="tabel">'+rij('Nu in kas',euro(B.munten))+'</div>'+(B.telt?'<p class="onder">Van je eerste '+getal(B.telt)+(B.telt===1?' race':' races')+' is het geld geschat. In het echt verdiende je toen minstens zoveel.</p>':''));
  // cijfers
  vak('Cijfers','<div class="tabel">'+rij('Races gereden',getal(B.races))+rij('Gewonnen',getal(B.winst)+(B.races?' ('+Math.round(B.winst/B.races*100)+'%)':''))+rij('Podiumplaatsen',getal(B.podia))+rij('Hoogste klasse',klasseNaam(B.hoogste))+rij('Punten',getal(B.punten))+rij('Snelste ronden',getal(B.snelste))+rij('Auto’s ingehaald',getal(B.ingehaald))+rij('Sponsordoelen gehaald',getal(B.sponsorOk))+'</div>'+(B.telt?'<p class="onder">Punten, snelste ronden en ingehaalde auto’s tellen sinds race '+getal(B.telt+1)+'.</p>':''));
  // rijders
  const l=Object.keys(B.rij).filter(c=>ALLES[c]).sort((a,b)=>{const p=B.rij[a],q=B.rij[b];return q.t-p.t||q.w-p.w||q.p-p.p;}),rv=vak('Rijders van je team',l.length?'':'<p class="onder">Na je volgende race zie je hier wat elke rijder voor je team deed.</p>');
  l.forEach(c=>{const q=B.rij[c],n=(a,e,m)=>a+' '+(a===1?e:m),d=el('<div class="rij palmrij"><div class="g"><b class="naam">'+ALLES[c].naam+'</b><small>'+[n(q.r,'race','races'),n(q.w,'zege','zeges'),n(q.d,'podium','podiums'),getal(q.p)+(q.p===1?' punt':' punten')].join(' · ')+'</small></div>'+(q.t?'<span class="titels">'+n(q.t,'titel','titels')+'</span>':'')+'</div>');d.insertBefore(helmDoek(ALLES[c],42),d.firstChild);rv.appendChild(d);});
  // seizoenen
  const s=B.palmares.slice(-12).reverse(),plek=(n)=>'<b class="plekje p'+(n<4?n:4)+'">'+n+'e</b>';vak('Vorige seizoenen',s.length?'<div class="seizoenen"><div class="kopr"><span></span><u>Team</u><u>Rijder</u></div>'+s.map(q=>'<div><span><b>'+klasseKort(q.k,q.pr)+'</b><small>'+esc(q.n)+(ALLES[q.c]?' · '+achternaam(ALLES[q.c].naam):'')+'</small></span><u>'+plek(q.p)+'</u><u>'+plek(q.r)+'</u></div>').join('')+'</div>':'<p class="onder">Je volgende afgewerkte seizoen komt hier te staan, met de plaats van je team en van je beste rijder.</p>');
  // je team aanpassen
  const tm=vak('Je team aanpassen','<div class="rij knopjes" style="margin-top:0"></div>').lastChild;tm.appendChild(knop('Naam wijzigen',()=>{KLANK.tik();hernoem();},'zacht g'));tm.appendChild(knop('Kleur wijzigen',()=>{KLANK.tik();toonHub('garage');const h=$('kleuren'),q=$('hubrol');q.scrollTop+=h.getBoundingClientRect().top-q.getBoundingClientRect().top;},'zacht g'));
  r.appendChild(prestigeVak());
  const nw=el('<div class="vak"><b>Nieuw team beginnen</b><p style="margin:4px 0 10px">Helemaal opnieuw, met een andere naam, auto en rijders.</p></div>'),nk=knop('Nieuw team beginnen',()=>{KLANK.tik();vraagNieuw();},'zacht');nk.style.width='100%';nw.appendChild(nk);r.appendChild(nw);
}
// een tik op je teamnaam bovenaan opent de teampagina
$('hubteam').onclick=()=>{if(N||$('tabs').hidden)return;KLANK.tik();standBlad=1;toonHub('stand');$('hubrol').scrollTop=0;};
