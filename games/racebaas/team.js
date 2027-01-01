// Racebaas: je team. Een nieuw team maken (naam, auto, rijders), je twee auto's bekijken en je rijders trainen.

/* ---------- kleine stukken die op meer schermen staan ---------- */
const rijderMax=()=>Math.max.apply(null,[Math.min(60,13+B.klasse*3.4)].concat(inTop()?B.stoel.map(id=>Math.max.apply(null,Object.values(punten(ALLES[id])))*1.05):[]));   // de staven groeien mee met je klasse, anders zie je in het begin geen verschil
const KORT={tempo:'Tempo',inhalen:'Inhalen',verdedigen:'Verdedigen',banden:'Banden',start:'Start',regen:'Regen'};
const mini=(k,max)=>'<div class="mini">'+RIJDSTATS.map(s=>'<div><span>'+KORT[s]+'</span><i><b style="width:'+Math.min(100,k[s]/max*100)+'%"></b></i><em>'+Math.round(k[s])+'</em></div>').join('')+'</div>';
const sterk=x=>RIJDSTATS.slice().sort((a,b)=>x.k[b]-x.k[a]).slice(0,2).map(s=>STATS[s][0].toLowerCase()).join(' en ');
const helmDoek=(x,m)=>{const c=doek(m*2,m*2);c.className='helm';c.style.width=c.style.height=m+'px';tekenHelm(c.getContext('2d'),m*2,x.h);return c;};
function groteRijder(d,x){   // de hele rijder in zijn racepak, met zijn helm op (feest.js)
  if(!window.Feest)return groteHelm(d,x);const kleur=GRAAD[x.graad].c,c=doek(300,560);d.classList.add('mens');Feest.teken(c,x);d.style.background=licht?'#1a2240':'radial-gradient(circle at 50% 43%,'+tint(kleur,-.45)+',#0a0e1a 75%)';d.appendChild(c);
  if(!licht&&window.Helm3&&Helm3.toon(d,{soort:'rijder',mens:x,id:'mens-'+x.id+(niv(x)?1:0),graad:x.graad}))d.appendChild(el('<span>Draai de rijder met je vinger</span>'));
}
function groteHelm(d,x){   // de helm van een rijder, of een onderdeel, groot: in 3D en met je vinger te draaien, of anders als tekening. De foto staat er meteen, tot het 3D-beeld klaar is.
  const deel=x.soort!=='rijder',b=isBoost(x),kleur=x.c||GRAAD[x.graad].c,c=deel?doek(544,340):doek(340,340);if(deel){c.className='deel';metFoto(x,()=>{const g=c.getContext('2d');g.clearRect(0,0,544,340);g.save();g.scale(3.4,3.4);if(b)tekenBoost(g,x.b);else tekenDeel(g,x.slot,+x.id.slice(-1),kleur);g.restore();});}else tekenHelm(c.getContext('2d'),340,x.h);d.style.background=licht?'#1a2240':'radial-gradient(circle at 50% 43%,'+tint(kleur,-.45)+',#0a0e1a 75%)';d.appendChild(c);
  if(!licht&&window.Helm3&&Helm3.toon(d,x)){const p=el('<span>Draai '+(b?'hem':deel?'het onderdeel':'de helm')+' met je vinger</span>');d.appendChild(p);}
}
const stipHtml=n=>n?'<span class="stip los">'+n+'</span>':'';

/* ---------- je twee auto's bekijken ---------- */
let kijkAuto=0;
const kijkdoos=document.createElement('div');kijkdoos.className='kijkdoos';   // blijft bestaan, zodat het 3D-beeld niet telkens opnieuw begint
kijkdoos.addEventListener('pointerdown',e=>{if(kijkdoos.dataset.drie)e.stopPropagation();});   // draaien aan de auto schuift de lijst niet
function kijkplek(r,o){   // o: {klein, wissel: wat er na een andere auto moet gebeuren, zonder: geen knoppen}
  o=o||{};if(o.zonder)kijkAuto=0;
  const k=el('<div class="kijk'+(o.klein?' laag':'')+'"></div>');k.appendChild(kijkdoos);r.appendChild(k);let b=null;
  const naam=()=>{if(b)k.removeChild(b);const x=ALLES[B.stoel[kijkAuto]];b=el('<div class="kijknaam"><div><b></b><small>Auto '+(kijkAuto+1)+' · nummer '+nummer(x.id)+'</small></div></div>');b.insertBefore(helmDoek(x,40),b.firstChild);b.querySelector('b').textContent=x.naam;k.appendChild(b);};
  const toon=()=>{
    if(!licht&&window.Showroom)Showroom.eigen();const d=!licht&&window.Showroom&&Showroom.toon(kijkdoos,{auto:kijkAuto});kijkdoos.dataset.drie=d?1:'';
    if(!d){kijkdoos.innerHTML='';const q=kijkdoos.getBoundingClientRect(),c=doek(1200,1200*(q.height||200)/(q.width||360));held(c,kijkAuto,Math.min(9.4,(q.width-(o.zonder?40:128))/q.width*1200/103,(q.height-(o.zonder?70:104))/q.width*1200/38));kijkdoos.appendChild(c);}
    if(!o.zonder)naam();
  };
  if(!o.zonder){
    const naar=j=>{if(kijkAuto===j)return;kijkAuto=j;KLANK.tik();t.children[0].className=j?'':'aan';t.children[1].className=j?'aan':'';toon();if(o.wissel)o.wissel();};
    const t=el('<div class="kijkkeus"><button>Auto 1</button><button>Auto 2</button></div>');[0,1].forEach(j=>{t.children[j].onclick=()=>naar(j);t.children[j].className=kijkAuto===j?'aan':'';});k.appendChild(t);
    for(const z of[0,1]){const p=el('<button class="pijl p'+z+'" aria-label="'+(z?'Volgende':'Vorige')+' auto"><svg viewBox="0 0 24 24"><path d="'+(z?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg></button>');p.onclick=()=>naar(1-kijkAuto);k.appendChild(p);}
  }
  toon();k.toon=toon;return k;
}
// Er is maar één 3D-beeld. In de garage hoort het bij de auto bovenaan of bij de kleuren onderaan: bij wat het meest in beeld staat.
function kijkPlaats(){
  if(licht||!window.Showroom||!DRIE.klaar||state!=='hub'||!kijkdoos.dataset.drie||!kijkdoos.isConnected||$('hub').hidden||!$('vel').hidden||!$('koffer').hidden||!$('verf').hidden)return;
  const h=$('hubrol').getBoundingClientRect(),zicht=e=>{const q=e.getBoundingClientRect();return Math.min(q.bottom,h.bottom)-Math.max(q.top,h.top);},K=kleurKijk&&kleurKijk.doos.isConnected?kleurKijk:null,a=zicht(kijkdoos),b=K?zicht(K.doos):-1,nu=DRIE.cv.parentNode;
  const doel=K&&b>0&&b>a?K.doos:a>0||!nu?kijkdoos:null;if(!doel||doel===nu)return;
  if(doel===kijkdoos){Showroom.eigen();Showroom.toon(kijkdoos,{auto:kijkAuto});}else{Showroom.toon(doel,{auto:kijkAuto});Showroom.verf(K.lak());}
}
const kijkTerug=()=>kijkPlaats();   // na het bekijken van een onderdeel
const kijkWeg=()=>{if(window.Showroom)Showroom.weg();};
function wisselRijder(j){   // een andere rijder in auto j zetten
  const v=vel('Wie rijdt in auto '+(j+1)+'?','<div class="wielijst"></div>',[knop('Sluiten',dicht_,'zacht')]),l=v.querySelector('.wielijst');
  RIJDERS.filter(x=>niv(x)>0).sort((a,b)=>som(punten(b))-som(punten(a))).forEach(x=>{const i=B.stoel.indexOf(x.id),q=el('<button class="'+(i===j?'aan':'')+'"><div class="rij"><div class="g"><b></b><small>'+(i===j?'Rijdt in deze auto':i>=0?'Rijdt nu in auto '+(i+1)+': dan wisselen ze':'Sterk in '+sterk(x))+'</small></div><em>'+som(punten(x))+'</em></div></button>');
    q.querySelector('b').textContent=x.naam;q.firstChild.insertBefore(helmDoek(x,38),q.firstChild.firstChild);
    q.onclick=()=>{if(i>=0)B.stoel[i]=B.stoel[j];B.stoel[j]=x.id;KLANK.koop();dicht_();toonHub(null,1);};l.appendChild(q);});
  if(RIJDERS.filter(niv).length<3)l.appendChild(el('<p>Meer rijders vind je op het tabblad Rijders en in koffers.</p>'));
}

/* ---------- een nieuw team maken ---------- */
const NAMEN=['Turbotijgers','Racevossen','Vollegas','De Snelkoppen','Team Vonk','Zoefhazen'],STARTKLEUR=['oranje','nacht','munt','rood','camo','paars'];
let N=null;   // wat je al gekozen hebt. Je oude spel wordt pas gewist als je nieuwe team klaar is.
const kostN=()=>(N.auto?STARTAUTOS.find(a=>a.id===N.auto).prijs:0)+N.r.reduce((a,c)=>a+STARTRIJDERS.find(q=>q[0]===c)[1],0),restN=()=>STARTBUDGET-kostN();
const veiligN=prijs=>{const l=STARTRIJDERS.map(q=>q[1]).sort((a,b)=>a-b);return prijs+l[0]+l[1]<=STARTBUDGET;};   // zo kun je nooit vastlopen
function maakTeam(prest){N={stap:0,naam:prest?teamNaam():'',kleur:'oranje',auto:null,r:[],oud:B.team?B:null,prest:!!prest};B=meeNemen(B,prest);tab='race';toonStap(0);}
function welkom(){   // wie nog geen team heeft, leest eerst kort wat het doel is. Daarachter staat stap 1 al klaar.
  maakTeam();
  vel('Welkom, teambaas!','<p>Jij wordt de <b>manager</b> van een raceteam. Je traint je rijders, verbetert je auto en beslist tijdens de race over banden en pitstops.</p><p>Het doel: klim naar de topklasse en word <b>wereldkampioen</b>.</p><p>Je hebt nog geen team, dus dat maak je eerst: kies een naam, een auto en twee rijders.</p>',[knop('Maak mijn team',()=>{KLANK.tik();dicht_();})]);
}
function stopTeam(){if(N&&N.oud){B=N.oud;N=null;zetTeam();}$('voet').hidden=true;$('voet').innerHTML='';$('tabs').hidden=false;}
function toonStap(n){
  N.stap=n;state='hub';R=null;vrij=null;$('start').hidden=true;$('hub').hidden=false;$('tabs').hidden=true;$('voet').hidden=false;$('vel').hidden=true;
  const r=$('hubrol');r.innerHTML='';r.scrollTop=0;kijkWeg();B.kleur=N.kleur;kijkAuto=0;
  $('hubkop').textContent=['Jouw team','Kies je auto','Kies twee rijders','Klaar om te racen'][n];$('hubteam').textContent='Stap '+(n+1)+' van 4';
  r.appendChild(el('<div class="stappen">'+[0,1,2,3].map(i=>'<i class="'+(i<n?'af':i===n?'nu':'')+'"></i>').join('')+'</div>'));
  const v=$('voet');v.innerHTML='';
  if(n||N.oud)v.appendChild(knop(n?'Terug':'Toch niet',()=>{KLANK.tik();if(n)toonStap(n-1);else{stopTeam();toonHub('stand');}},'zacht'));
  const ga=knop(n===3?'Naar de eerste race':'Verder',()=>{if(ga.disabled)return;if(n<3){KLANK.tik();toonStap(n+1);return;}
    {const m={};if(N.prest)for(const k of BLIJFT)m[k]=B[k];maakSpel({naam:N.naam,kleur:N.kleur,auto:N.auto,rijders:N.r,mee:N.prest?m:null});}N=null;stopTeam();prep=null;for(const k in PREP)delete PREP[k];slot='motor';KLANK.fin();toonHub('race');});ga.classList.add('g');v.appendChild(ga);
  [stapNaam,stapAuto,stapRijders,stapKlaar][n](r);bijStap();
}
function bijStap(){   // budget en de knop Verder
  document.querySelectorAll('.geld').forEach(e=>e.textContent=euro(restN()));
  const ga=$('voet').lastChild;ga.disabled=N.stap===1&&!N.auto||N.stap===2&&N.r.length<2;
}
function stapNaam(r){
  const v=el('<div class="vak"><h3>Hoe heet je team?</h3><input class="naamveld" type="text" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Typ een naam" aria-label="Naam van je team"><div class="namen"></div></div>'),i=v.querySelector('input'),l=v.querySelector('.namen');
  naamVeld(i,N.naam,t=>{N.naam=t;bord();});
  NAMEN.forEach(q=>{const b=document.createElement('button');b.textContent=q;b.onclick=()=>{N.naam=i.value=q;KLANK.tik();i.blur();bord();};l.appendChild(b);});r.appendChild(v);
  const k=kijkplek(r,{zonder:1}),b=el('<div class="teambord"><b></b></div>');k.appendChild(b);
  const bord=()=>{b.firstChild.textContent=schoneNaam(N.naam)||'Jouw team';for(const q of l.children)q.className=q.textContent===schoneNaam(N.naam)?'aan':'';};bord();
  const w=el('<div class="vak"><h3>Je kleuren</h3><div class="verven"></div></div>');
  STARTKLEUR.forEach(id=>{const q=KLEUREN.find(z=>z.id===id),b=el('<button aria-label="'+q.naam+'"><i style="background:'+q.a+'"></i><i style="background:'+q.b+'"></i></button>');b.className=N.kleur===id?'aan':'';
    b.onclick=()=>{if(N.kleur===id)return;N.kleur=B.kleur=id;KLANK.tik();for(const z of w.children[1].children)z.className=z===b?'aan':'';k.toon();};w.children[1].appendChild(b);});
  const vb=knop('Kleur je auto zelf',()=>{KLANK.tik();openVerf(()=>{state='hub';if(B.kleur==='eigen')N.kleur='eigen';toonStap(0);});});vb.style.cssText='width:100%;margin-top:12px';w.appendChild(vb);r.appendChild(w);
}
function naamVeld(i,waarde,bij){   // een tekstveld dat het spel met rust laat: toetsen blijven in het veld, en Enter of een tik ernaast sluit het toetsenbord
  i.value=waarde;i.oninput=()=>bij(i.value);
  for(const n of['keydown','keyup','keypress'])i.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();i.blur();}});
  i.addEventListener('pointerdown',e=>e.stopPropagation());i.addEventListener('blur',()=>{window.scrollTo(0,0);});
}
document.addEventListener('pointerdown',e=>{const a=document.activeElement;if(a&&a.className==='naamveld'&&e.target!==a)a.blur();},true);
function autoPrent(a){   // de startauto's van bovenaf, elk op een plek die bij hun karakter past
  const c=doek(480,196),g=c.getContext('2d'),r=zaad(a.prijs+a.id.length);g.scale(2,2);g.translate(0,-13);
  const baan=(p,b,k)=>{g.strokeStyle=k;g.lineWidth=b;g.beginPath();p();g.stroke();};
  g.fillStyle=licht?'#3f6f35':verloopG(g,0,0,240,125,['#4c8540','#2f5c2b']);g.fillRect(0,0,240,125);if(!licht){g.fillStyle=korrel(g,ruisTegel(256,1.4,.4,.1),.6);g.fillRect(0,0,240,125);}
  let h=0;
  if(a.id==='schicht'){const p=()=>{g.moveTo(-10,62);g.lineTo(250,62);};baan(p,82,'#f3f0ea');baan(p,78,'#4d5058');if(!licht){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;g.beginPath();for(let i=0;i<16;i++){const x=r()*130-20,y=26+r()*74;g.moveTo(x,y);g.lineTo(x+20+r()*46,y);}g.stroke();}}
  else if(a.id==='slinger'){const p=()=>{g.arc(120,232,170,-2.4,-.7);};baan(p,86,'#f3f0ea');g.setLineDash([9,9]);baan(p,86,'#d3222a');g.setLineDash([]);baan(p,76,'#4d5058');h=0;}
  else if(a.id==='kompas'){g.fillStyle='#565a63';g.fillRect(0,0,240,125);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;for(const q of[34,50]){g.beginPath();g.arc(120,62,q,0,TAU);g.stroke();}g.fillStyle='rgba(255,210,30,.5)';for(let i=0;i<4;i++){g.save();g.translate(120,62);g.rotate(i*TAU/4+TAU/8);g.beginPath();g.moveTo(58,0);g.lineTo(44,-6);g.lineTo(44,6);g.fill();g.restore();}}
  else{g.fillStyle='#8d7758';g.fillRect(0,0,240,125);if(!licht){g.fillStyle=korrel(g,ruisTegel(256,1.4,.4,.1),1);g.fillRect(0,0,240,125);}for(let i=0;i<9;i++){const x=16+r()*208,y=i%2?14+r()*12:100+r()*14;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+2,y+3,7,0,TAU);g.fill();g.fillStyle='#f0bb3c';g.beginPath();g.arc(x,y,7,0,TAU);g.fill();g.strokeStyle='#ffe9a8';g.lineWidth=1.4;g.beginPath();g.arc(x,y,4.6,0,TAU);g.stroke();}}
  g.translate(120,62);g.rotate(h);g.scale(1.75,1.75);g.save();g.translate(3,4);g.fillStyle='rgba(0,0,0,.4)';schaduwAuto(g);g.restore();
  tekenAuto(g,lak(),{helm:['#fff','#222','#c00',0],fijn:true,band:SOORT[a.id==='spaarvarken'?'H':a.id==='kompas'?'M':'Z'].kleur,a:h});return c;
}
function stapAuto(r){
  r.appendChild(el('<p>Je hebt <b>'+euro(STARTBUDGET)+'</b> voor een auto en twee rijders. Later maak je elk onderdeel beter.'+(B.prestige?' Je basispakket is gratis: alle onderdelen beginnen op <b>niveau '+pakket()+'</b>.':'')+'</p>'));
  const g=el('<div class="startautos"></div>');r.appendChild(g);
  STARTAUTOS.forEach(a=>{const k=startStats(a),b=el('<button class="ding"><div class="kopje"><b>'+a.naam+'</b><span class="prijs">'+euro(a.prijs)+'</span></div><small>'+a.tekst+'</small><div class="stats">'+['snel','bocht','kracht','pit'].map(s=>'<div class="stat"><span>'+STATS[s][0]+'</span><div><i style="width:'+kl((k[s]/(1+.13*(pakket()-1))-{snel:9,bocht:12,kracht:4,pit:6}[s])/{snel:16,bocht:18,kracht:9,pit:15}[s]*100,8,100)+'%"></i></div><b>'+Math.round(k[s])+'</b></div>').join('')+'</div></button>');
    b.insertBefore(autoPrent(a),b.firstChild);b.dataset.id=a.id;b.classList.toggle('aan',N.auto===a.id);
    b.onclick=()=>{N.auto=a.id;while(restN()<0)N.r.pop();KLANK.tik();for(const q of g.children)q.classList.toggle('aan',q===b);bijStap();};g.appendChild(b);});
}
function stapRijders(r){
  r.appendChild(el('<p>Elke rijder is ergens goed in. Na elke race kun je hem trainen in wat jij belangrijk vindt.</p>'));
  const g=el('<div class="startrijders"></div>');r.appendChild(g);
  const bij=()=>{for(const q of g.children){const id=q.dataset.id,i=N.r.indexOf(id),p=STARTRIJDERS.find(z=>z[0]===id)[1];q.classList.toggle('aan',i>=0);q.classList.toggle('dicht',i<0&&p>restN()+(N.r.length>1?STARTRIJDERS.find(z=>z[0]===N.r[0])[1]:0));q.querySelector('.plek').textContent=i<0?'':'Auto '+(i+1);}bijStap();};
  STARTRIJDERS.forEach(([id,p])=>{const x=ALLES[id],b=el('<button class="ding"><div class="rij"><div class="g"><b class="naam">'+x.naam+'</b><small>Sterk in '+sterk(x)+'</small></div><div class="rechts"><span class="prijs">'+euro(p)+'</span><span class="plek"></span></div></div><div class="minsom">Totaal<b>'+som(punten(x,1))+' punten</b></div>'+mini(punten(x,1),16)+'</button>');b.dataset.id=id;b.firstChild.insertBefore(helmDoek(x,48),b.firstChild.firstChild);
    b.onclick=()=>{const i=N.r.indexOf(id);if(i>=0)N.r.splice(i,1);else{const oud=N.r.slice();if(N.r.length>1)N.r.shift();N.r.push(id);
        if(restN()<0){N.r=oud;KLANK.fout();vel('Te duur','<p>'+x.naam+' kost '+euro(p)+', maar zoveel heb je niet meer. Kies een andere rijder, of ga terug en neem een goedkopere auto.</p>',[knop('Oké',dicht_)]);return;}}
      KLANK.tik();bij();};g.appendChild(b);});bij();
}
function stapKlaar(r){
  const a=STARTAUTOS.find(q=>q.id===N.auto);B.stoel=N.r.slice();
  const b=el('<div class="teamkop"><b></b></div>');b.firstChild.textContent=schoneNaam(N.naam)||'Jouw team';r.appendChild(b);kijkplek(r);
  r.appendChild(el('<div class="vak"><div class="tabel"><div><span>Auto: '+a.naam+'</span><b>'+euro(a.prijs)+'</b></div>'+N.r.map(c=>'<div><span>'+ALLES[c].naam+'</span><b>'+euro(STARTRIJDERS.find(q=>q[0]===c)[1])+'</b></div>').join('')+(B.prestige?'<div><span>Basispakket: onderdelen op niveau '+pakket()+'</span><b>gratis</b></div>':'')+'<div class="mij"><span>Hou je over</span><b>'+euro(restN())+'</b></div></div></div>'));
  r.appendChild(el('<p>Met wat overblijft, verbeter je straks je auto en je rijders.</p>'));
}
function hernoem(){
  let t=teamNaam();const v=vel('Naam van je team','<input class="naamveld" type="text" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Naam van je team"><p>Hoogstens 14 tekens.</p>',[knop('Toch niet',dicht_,'zacht'),knop('Bewaren',()=>{zetTeam(t);KLANK.tik();toonHub(null,1);})]);naamVeld(v.querySelector('input'),t,q=>{t=q;});
}
// prestige: twee keer bevestigen. De gevaarlijke knop staat de tweede keer aan de andere kant, zodat een dubbele tik niets doet.
const maalTekst=p=>String(Math.round((1+.2*p)*10)/10).replace('.',',')+' keer';
function prestigeVak(){
  const p=B.prestige+1,v=el('<div class="vak"><b>Prestige</b><p style="margin:4px 0 10px">Begin opnieuw met een nieuw team. Je verdient dan voor altijd <b>'+maalTekst(p)+'</b> zoveel geld en je auto krijgt een basispakket: alle onderdelen op niveau '+pakket(p)+'.'+(B.prestige?' Nu heb je prestige '+B.prestige+' ('+maalTekst(B.prestige)+').':'')+(magPrestige()?'':' Dat kan vanaf <b>klasse '+PRESTIGEVAN+'</b>.')+'</p></div>');
  if(magPrestige()){const b=knop('Naar prestige '+p,()=>{KLANK.tik();vraagPrestige();});b.style.width='100%';v.appendChild(b);}return v;
}
function vraagPrestige(){
  const p=B.prestige+1;
  vel('Naar prestige '+p+'?','<p><b>Je raakt kwijt:</b> je klasse, je geld, je rijders, je pitteam, je onderdelen, je boosts en je koffers. Je begint weer in klasse 1.</p><p><b>Je houdt:</b> je kleuren en ontwerpen, en alles op je teampagina: je titels, je zeges en je verdiende geld.</p><p><b>Je krijgt:</b> voor altijd '+maalTekst(p)+' zoveel geld, en alle onderdelen op niveau '+pakket(p)+'.</p>',[knop('Toch niet',dicht_,'zacht'),knop('Verder',()=>{KLANK.tik();
    vel('Ben je heel zeker?','<p>Je team <b>'+esc(teamNaam())+'</b> in '+(inTop()?'de topklasse':'klasse '+B.klasse)+' stopt dan. <b>Dat kun je niet terugdraaien.</b></p><p>Je maakt nu eerst je nieuwe team. Pas als dat klaar is, verdwijnt het oude.</p>',[knop('Ja, begin opnieuw',()=>{dicht_();maakTeam(1);},'groot gevaar'),knop('Toch niet',dicht_,'zacht')]);})]);
}
function vraagNieuw(){
  const v=vel('Nieuw team beginnen?','<p>Je begint helemaal opnieuw, in klasse 1. <b>Je huidige team, je auto, je rijders, je pitteam, je titels en al je geld worden gewist.</b> Dat kun je niet terugdraaien.</p><p>Je record op de startpagina blijft staan'+(B.prestige?', en je houdt prestige '+B.prestige:'')+'.</p>',[knop('Toch niet',dicht_,'zacht'),knop('Opnieuw beginnen',()=>{dicht_();maakTeam();},'groot gevaar')]);return v;
}

/* ---------- rijders ---------- */
function rijderKaart(x,j){   // een rijder die in de auto zit, met zijn specs
  const t=training(x),kan=kanTrain(x)||wijsUp(x),v=el('<div class="vak rijder"><div class="rij"><div class="g"><b class="naam">'+x.naam+'</b><small>Auto '+(j+1)+' · nummer '+nummer(x.id)+'</small><small class="r'+x.graad+'">'+GRAAD[x.graad].naam+' · '+nivNaam(x)+'</small></div><div class="totaal"><b>'+som(punten(x))+'</b><small>totaal</small></div></div>'+mini(punten(x),rijderMax())+'</div>');
  v.firstChild.insertBefore(helmDoek(x,56),v.firstChild.firstChild);const k=el('<div class="rij knopjes"></div>');
  k.appendChild(knop('Wisselen',()=>{KLANK.tik();wisselRijder(j);},'zacht g'));k.appendChild(knop('Helm',()=>{KLANK.tik();helmScherm(x);},'zacht'));k.appendChild(knop((t.p?'Trainen ('+t.p+')':'Trainen')+(kan?'<span class="stip hoek">▲</span>':''),()=>{KLANK.tik();trainScherm(x);},kan?'groot g':'zacht g'));v.appendChild(k);return v;
}
let trainTik=0;
function trainScherm(x){
  kijkWeg();state='hub';const r=$('hubrol');r.innerHTML='';r.scrollTop=0;$('hubkop').textContent='Training';$('hubteam').textContent=x.naam;toonGeld();
  const t=knop('Terug',()=>{KLANK.tik();toonHub('rijders');},'zacht');t.style.cssText='width:100%;margin-bottom:12px';r.appendChild(t);const hd=el('<div class="helmdoos"></div>');r.appendChild(hd);groteHelm(hd,x);const d=el('<div></div>');r.appendChild(d);
  const teken=()=>{
    stippen();d.innerHTML='';const p=training(x).p,k=punten(x),n=niv(x),vol=isTop(x),max=Math.max(rijderMax(),som(k)/6*1.6),op=trainSom(x)>=trainMax(x),g=GRAAD[x.graad].maal;
    const v=el('<div class="vak"><div class="rij"><div class="g"><b class="naam">'+x.naam+'</b><small class="r'+x.graad+'">'+GRAAD[x.graad].naam+' · '+nivNaam(x)+'</small><small>Totaal '+som(k)+'</small></div><div class="totaal punten"><b>'+p+'</b><small>'+(p===1?'punt':'punten')+' te<br>verdelen</small></div></div><div class="vakjes"></div><p class="klein">'+(op?'Alle trainingen van '+nivNaam(x)+' zijn gebruikt. '+(vol?'Een meesterniveau geeft er weer 1.':'Breng hem een niveau hoger voor 4 nieuwe.'):trainSom(x)+' van '+trainMax(x)+' trainingen gebruikt op '+nivNaam(x)+'. Kies dus goed.')+'</p></div>');
    v.firstChild.insertBefore(helmDoek(x,60),v.firstChild.firstChild);for(let i=0;i<trainMax(x);i++)v.querySelector('.vakjes').appendChild(el('<i class="'+(i<trainSom(x)?'aan':'')+'"></i>'));d.appendChild(v);
    const w=el('<div class="vak trainlijst"></div>');
    for(const s of RIJDSTATS){const kost=trainKost(x,s),mag=magTrain(x,s),dicht=trainNu(x,s)>=specMax(x),e=el('<div class="trainrij"><div class="g"><div class="kopje"><b>'+STATS[s][0]+'</b><em>'+Math.round(k[s])+'</em></div><div class="lang"><i style="width:'+Math.min(100,k[s]/max*100)+'%"></i><u style="left:'+Math.min(100,(k[s]-trainNu(x,s)*g)/max*100)+'%;width:'+Math.min(100,trainNu(x,s)*g/max*100)+'%"></u></div><small>'+(s==='banden'?bandWoord(k.banden).replace('Banden sparen: d','D').replace('Banden sparen: n','N'):STATS[s][1].charAt(0).toUpperCase()+STATS[s][1].slice(1))+'</small></div></div>');
      const b=knop(dicht?'Vol':'<b>+'+(g%1?g.toFixed(1).replace('.',','):g)+'</b><small>'+kost+' punten</small>',()=>{const q=performance.now();if(!mag||q-trainTik<250)return;trainTik=q;train(x,s);doel('train',1);KLANK.koop();bewaar();teken();},'trainknop'+(mag?' kan':''));b.disabled=!mag;b.setAttribute('aria-label',STATS[s][0]+' trainen');e.appendChild(b);w.appendChild(e);}
    d.appendChild(w);
    const mt=magTest(x)&&!op,tp=testPrijs(),z=el('<div class="vak rij"><div class="g"><b>Testdag</b><small>'+(op?'Eerst een niveau hoger.':mt?'2 trainingspunten extra. Eén keer tussen twee races.':'Al geweest. Na de volgende race mag het weer.')+'</small></div></div>'),zb=knop(euro(tp),()=>{if(!mt||!koopt(tp))return;testdag(x);bewaar();teken();},mt?'groot':'zacht');if(!mt)zb.style.opacity=.55;zb.style.fontSize='16px';z.appendChild(zb);d.appendChild(z);
    const ku=kostUp(x),mu=magUp(x),u=el('<div class="vak"><div class="rij"><div class="g"><b>'+'Naar '+nivNaam(x,n+1)+'</b><small>'+(vol?'Alle specs een klein beetje omhoog en 1 training erbij. Dit kan altijd verder. Kaarten vind je in koffers en in de winkel.':'Alle specs omhoog en 4 trainingen erbij. Kaarten vind je in koffers en in de winkel.')+'</small></div></div>'+'<div class="kbalk'+(mu?' vol':'')+'"><i style="width:'+Math.min(100,kaarten(x)/nodig(x)*100)+'%"></i><span>'+kaarten(x)+'/'+nodig(x)+' kaarten</span></div>'+'</div>');
    {const b=knop('▲ '+euro(ku),()=>{if(!mu||!koopt(ku))return;verbeter(x);doel('up',1);bewaar();teken();},mu?'groot':'zacht');if(!mu)b.style.opacity=.55;b.style.fontSize='16px';u.firstChild.appendChild(b);}d.appendChild(u);
  };
  teken();SITE_UITLEG(isTop(x)?['trainen','meester']:['trainen']);
}
