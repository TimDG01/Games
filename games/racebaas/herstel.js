// Racebaas: schade na een ongeluk en het herstellen ervan. De ongelukken zelf zitten in regels.js (ONGELUK, SCHADETRAAG), het beeld in drie.js en race.js.
/* B.stuk (spullen.js) zegt per auto wat er kapot is: 'voor', 'achter', 'veer' of niets. Een kapotte auto mag altijd starten, maar rijdt trager tot je een nieuw onderdeel koopt.
   Je koopt telkens het ontwerp dat op je auto zit, op hetzelfde niveau: je raakt dus nooit een onderdeel, een niveau of kaarten kwijt. De prijs is ongeveer een vijfde van wat een gewone race opbrengt. */
const STUKNAAM={voor:'voorvleugel',achter:'achtervleugel',veer:'ophanging'},STUKPRIJS={voor:22,achter:22,veer:30};
const stukPrijs=d=>Math.round(STUKPRIJS[d]*maalK()*geldK()),stukDeel=d=>ALLES[B.zit[d]],stukken=()=>[0,1].filter(j=>B.stuk&&SCHADE[B.stuk[j]]);
const voornaam=j=>ALLES[B.stoel[j]].naam.split(' ')[0],trager=()=>komma(SCHADETRAAG*(B.seizoen?raceNu().baan:baanVan(0)).T*5.4,1);   // in seconden per ronde, op het circuit dat eraan komt
function herstel(j){   // betaalt en herstelt auto j
  const d=B.stuk[j];if(!SCHADE[d])return false;const p=stukPrijs(d);
  if(B.munten<p){const n=performance.now();if(n-tikRem<400)return false;KLANK.tik();vel('Nog even sparen','<p>Je hebt nog '+euro(p-B.munten)+' nodig voor een nieuwe '+STUKNAAM[d]+'.</p><p><b>Je mag gewoon starten.</b> De auto van '+voornaam(j)+' rijdt dan wat trager, en met het prijzengeld van de race kun je hem daarna herstellen.</p>',[knop('Oké',dicht_)]);return false;}
  if(!koopt(p))return false;B.stuk[j]=null;bewaar();stippen();return true;
}
function stukVel(j,na){   // het nieuwe onderdeel van dichtbij
  const d=B.stuk[j],x=stukDeel(d);KLANK.tik();const b=knop('Herstellen '+euro(stukPrijs(d)),()=>{if(herstel(j)){dicht_();na();}});
  const v=vel('Nieuwe '+STUKNAAM[d],'<div class="helmdoos"></div><p style="margin:0 0 8px;text-align:center"><b>'+x.naam+'</b> · '+nivNaam(x)+'</p><p>De '+STUKNAAM[d]+' van '+voornaam(j)+' brak af bij een ongeluk. Dit is hetzelfde onderdeel, op hetzelfde niveau.</p><p>Zolang de auto niet hersteld is, rijdt hij ongeveer <b>'+trager()+' s per ronde trager</b>.</p>',[knop('Later',dicht_,'zacht'),b]);
  groteHelm(v.querySelector('.helmdoos'),x);
}
/* Een kaart per kapotte auto. na: wat er moet gebeuren na het herstellen; zonder na wordt de kaart zelf een vinkje, zodat gekozen banden blijven staan. */
function schadeKaarten(r,na){
  stukken().forEach(j=>{const d=B.stuk[j],x=stukDeel(d),v=el('<div class="vak rij schade"><button class="stukfoto" aria-label="Bekijk het onderdeel"></button><div class="g"><b>'+voornaam(j)+'</b><div>'+STUKNAAM[d].charAt(0).toUpperCase()+STUKNAAM[d].slice(1)+' kapot</div><small>±\u00a0'+trager()+'\u00a0s per ronde trager</small></div></div>'),af=na||(()=>{v.className='vak rij schade heel';v.innerHTML='<div class="g"><b>✓ Auto van '+voornaam(j)+' is hersteld</b></div>';});
    v.firstChild.appendChild(zetPlaat(licht?doek(200,125):doek(320,200),x));v.firstChild.onclick=()=>stukVel(j,af);
    const b=knop('Herstellen<small>'+euro(stukPrijs(d))+'</small>',()=>{if(herstel(j))af();});v.appendChild(b);r.appendChild(v);});
}
function herstelWinkel(r){   // bovenaan in de winkel
  r.appendChild(el('<h3>Herstellen</h3>'));if(stukken().length){r.appendChild(el('<p>Koop een nieuw onderdeel, dan rijdt je auto weer op volle snelheid. Starten zonder herstelling mag ook.</p>'));schadeKaarten(r,()=>toonHub('winkel',1));}
  else r.appendChild(el('<p>Je auto’s zijn allebei heel. Breekt er in een race iets af, dan koop je hier een nieuw onderdeel.</p>'));
}
function schadeNa(mij){   // na de race: wat is er stuk? Geeft de regels voor onder het prijzengeld
  return mij.map((a,j)=>{if(!SCHADE[a.schade])return'';if(vrij)return'<span>De schade aan de auto van '+voornaam(j)+' is gratis hersteld</span>';if(!SCHADE[B.stuk[j]])B.stuk[j]=a.schade;return'<span class="stuk">Auto van '+voornaam(j)+': '+STUKNAAM[a.schade]+' kapot</span>';}).join('');
}
