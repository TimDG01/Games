// Racebaas: de snelheid op het scherm, in echte km/u. Dit is enkel om te tonen: de race zelf rekent in eigen eenheden en verandert hier niet van.
/* Per circuit drie metingen uit het echt, en het spel wordt daarop afgesteld:
     [hoogste snelheid, traagste bocht, gemiddelde van de snelste raceronde], alles in km/u.
   Hoogste: snelheidsmeting van de FIA in de race van 2025 (Istanbul en Portimão: 2021). Melbourne, Miami, Silverstone, Spielberg, Spa, Bakoe en Singapore: Motor Sport Magazine.
   Traagste bocht: Autosport, seizoen 2023. Shanghai (2024), Istanbul (2020) en Portimão (2021): remgegevens van Brembo.
   Gemiddelde: lengte gedeeld door de snelste raceronde, uit de open databank f1db (de vlugste van de drie laatste races op dat circuit).
   Madrid is nieuw: daar zijn de hoogste snelheid en de traagste bocht de verwachting van voor de eerste race, het gemiddelde is wel gemeten (2026). */
const ECHTKMU={
  sakhir:[340,65,210],jeddah:[344,80,243],melbourne:[336,80,238],suzuka:[312,60,230],shanghai:[351,72,206],miami:[355,60,217],
  montreal:[344,60,212],monaco:[292,45,164],portimao:[333,84,213],silverstone:[336,85,240],spielberg:[329,70,230],spa:[357,65,241],
  budapest:[319,85,199],monza:[364,65,258],madrid:[340,80,204],bakoe:[358,65,209],istanbul:[311,97,213],singapore:[318,55,189],
  austin:[340,75,204],mexico:[363,65,198],interlagos:[340,80,214],vegas:[358,80,239],lusail:[342,95,237],yas:[345,65,222]};
const PITKMU=T=>T.c.id==='monaco'?60:80;   // de limiet in de pits
const PITSPEL=180;                         // en zo hard mag het daar in het spel (zie stap in regels.js)
function meetBaan(T,klasse){   // één ronde alleen op de baan, zo snel als een gewone auto van die klasse: hoe traag en hoe snel gaat het in het spel?
  const v=[],p=1+niveau(klasse),dt=1/60;let s=0,a=T.V[0]*p;
  while(s<T.LEN*2){a+=kl(T.V[T.i(s)]*p-a,-700*dt,260*dt);s+=a*dt;if(s>T.LEN)v.push(a);}
  const laag=Math.min.apply(null,v),hoog=Math.max.apply(null,v)*1.075,[top,traag,gem]=ECHTKMU[T.c.id];   // de hoogste snelheid haal je enkel achter een ander of met extra kracht
  // de macht zo kiezen dat ook het gemiddelde over de ronde klopt
  let a0=.1,b0=5;for(let k=0;k<30;k++){const m=(a0+b0)/2,g=v.reduce((t,q)=>t+traag+(top-traag)*Math.pow((q-laag)/(hoog-laag),m),0)/v.length;if(g>gem)a0=m;else b0=m;}
  return{klasse,laag,hoog,top,traag,m:a0};
}
function kmu(R,a){   // de snelheid van auto a in race of kwalificatie R
  if(a.uit||a.stop>0||!(a.v>0))return 0;
  const T=R.T,kl_=R.klasse||1,k=T.kmu&&T.kmu.klasse===kl_?T.kmu:T.kmu=meetBaan(T,kl_),v=a.v,baan=v<k.laag?k.traag*v/k.laag:k.traag+(k.top-k.traag)*Math.pow(Math.min(1,(v-k.laag)/(k.hoog-k.laag)),k.m);
  if(!a.inpit)return Math.round(baan);
  const p=PITKMU(T);return Math.round(v<=PITSPEL?p*v/PITSPEL:Math.max(p,p+(baan-p)*Math.min(1,(v-PITSPEL)/80)));
}
