// Racebaas: het scherm van je pitteam (in de garage). De regels staan in spullen.js (B.pit, PITSPEC) en regels.js (PLOEGK), het beeld komt uit feest.js.
function pitBeeld(d){   // drie monteurs in jouw kleuren, met een band en een slagmoersleutel
  if(!window.Feest)return;const c=doek(640,420);d.classList.add('mens');d.classList.add('pit3');d.style.background=licht?'#1a2240':'radial-gradient(circle at 50% 43%,'+tint(lak().a,-.45)+',#0a0e1a 75%)';Feest.tekenPloeg(c);d.appendChild(c);
  if(!licht&&window.Helm3&&Helm3.toon(d,{soort:'rijder',ploeg:1,mens:1,id:'pitteam-'+B.kleur,c:lak().a}))d.appendChild(el('<span>Draai je team met je vinger</span>'));
}
const secT=x=>x.toFixed(1).replace('.',',')+' s';
const pitStopTijd=()=>pitTijd(autoStats().pit)*ploegTijd(pitPloeg())*(1+.015*(1-PLOEGK.vast*pitNu('zeker')));   // een gewone stop, zonder pech
const pitKans=()=>{const k=pechKans(pitPloeg());return'1 op '+Math.round(1/k)+' loopt mis';};
const pitWoord={wissel:n=>n?'Elke stop '+String(Math.round(n*PLOEGK.wissel*1000)/10).replace('.',',')+'% korter':PITSPEC.wissel[1],zeker:n=>{const k=pitKans();return n?'Vaster tempo, '+k:PITSPEC.zeker[1];},weg:n=>n?'Trekt '+Math.round(n*PLOEGK.weg*100)+'% sneller op uit de box':PITSPEC.weg[1]};
const pitVakjes=(n,m)=>{let h='';for(let i=0;i<m;i++)h+='<i class="'+(i<n?'aan':'')+'"></i>';return h;};
function pitKaart(){   // het kaartje in de garage
  const kan=kanPitTrain()||wijsPitUp(),af=pitSom()>=3*PITTOP,p=af?0:B.pit.p,v=el('<div class="vak rijder pitkaart"><div class="rij"><div class="g"><b class="naam">Pitteam</b><small>Niveau '+B.pit.n+' van '+PITTOP+'</small><small>Een gewone stop: '+secT(pitStopTijd())+', '+pitKans()+'</small></div><div class="totaal"><b>'+pitSom()+'</b><small>getraind</small></div></div>'+
    '<div class="mini een">'+PITSPECS.map(s=>'<div><span>'+PITSPEC[s][0]+'</span><i><b style="width:'+pitNu(s)/PITTOP*100+'%"></b></i><em>'+pitNu(s)+'</em></div>').join('')+'</div></div>');
  const b=knop((p?'Pitteam trainen ('+p+')':af?'Pitteam bekijken':'Pitteam trainen')+(kan?'<span class="stip hoek">▲</span>':''),()=>{KLANK.tik();pitScherm();},kan?'groot g':'zacht g'),k=el('<div class="rij knopjes"></div>');k.appendChild(b);v.appendChild(k);return v;
}
function pitScherm(){
  kijkWeg();state='hub';const r=$('hubrol');r.innerHTML='';r.scrollTop=0;$('hubkop').textContent='Pitteam';$('hubteam').textContent=teamNaam();toonGeld();
  const t=knop('Terug',()=>{KLANK.tik();toonHub('garage');const h=r.querySelector('.pitkaart');r.scrollTop+=h.getBoundingClientRect().top-r.getBoundingClientRect().top-12;},'zacht');t.style.cssText='width:100%;margin-bottom:12px';r.appendChild(t);const hd=el('<div class="helmdoos"></div>');r.appendChild(hd);pitBeeld(hd);const d=el('<div></div>');r.appendChild(d);
  const teken=()=>{
    stippen();d.innerHTML='';const som_=pitSom(),max=pitMax(),vol=som_>=max,af=som_>=3*PITTOP,p=af?0:B.pit.p;
    d.appendChild(el('<div class="vak"><div class="rij"><div class="g"><b class="naam">Een gewone stop: '+secT(pitStopTijd())+'</b><small>Niveau '+B.pit.n+' van '+PITTOP+', '+pitKans()+'</small></div><div class="totaal punten"><b>'+p+'</b><small>'+(p===1?'punt':'punten')+' te<br>verdelen</small></div></div><div class="vakjes">'+pitVakjes(som_,max)+'</div><p class="klein">'+
      (af?'Je pitteam is helemaal getraind. Beter bestaat niet!':vol?'Alle trainingen van niveau '+B.pit.n+' zijn gebruikt. Breng je pitteam een niveau hoger voor 3 nieuwe.':som_+' van '+max+' trainingen gebruikt op niveau '+B.pit.n+'. Na elke race krijg je 1 tot 3 punten: 1 extra per pitstop.')+'</p></div>'));
    const w=el('<div class="vak trainlijst"></div>');
    for(const s of PITSPECS){const n=pitNu(s),kost=pitKost(s),mag=magPit(s),top=n>=PITTOP,dicht=n>=pitSpecMax(),e=el('<div class="trainrij"><div class="g"><div class="kopje"><b>'+PITSPEC[s][0]+'</b><em>'+n+'/'+PITTOP+'</em></div><div class="vakjes">'+pitVakjes(n,PITTOP)+'</div><small>'+pitWoord[s](n)+'</small></div></div>');
      const b=knop(top?'Af':dicht?'Vol':'<b>+1</b><small>'+kost+' punten</small>',()=>{const q=performance.now();if(!magPit(s)||q-trainTik<250)return;trainTik=q;trainPit(s);KLANK.koop();bewaar();teken();},'trainknop'+(mag?' kan':''));b.disabled=!mag;b.setAttribute('aria-label',PITSPEC[s][0]+' trainen');e.appendChild(b);w.appendChild(e);}
    d.appendChild(w);if(af)return;
    const rij=(kop,tekst,prijs,kan,doe)=>{const z=el('<div class="vak rij"><div class="g"><b>'+kop+'</b><small>'+tekst+'</small></div></div>'),b=knop(prijs,()=>{if(kan)doe();},kan?'groot':'zacht');if(!kan)b.style.opacity=.55;b.style.fontSize='16px';z.appendChild(b);d.appendChild(z);};
    const md=magPitDag(),tp=testPrijs();rij('Oefendag',vol?'Eerst een niveau hoger.':md?'2 trainingspunten extra. Eén keer tussen twee races.':'Al geweest. Na de volgende race mag het weer.',euro(tp),md,()=>{if(!koopt(tp))return;pitDag();bewaar();teken();});
    if(magPitUp()){const u=pitUpKost();rij('Naar niveau '+(B.pit.n+1),'3 trainingen erbij, en elke training kan verder.','▲ '+euro(u),true,()=>{if(!koopt(u))return;B.pit.n++;doel('up',1);bewaar();teken();});}
  };
  teken();
}
