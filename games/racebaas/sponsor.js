// Racebaas: sponsors met een doel (tabblad Race). De regels staan in spullen.js (SPONSORS, B.sponsor, telSponsor); hier staan de schermen en de tekeningen.
// De sponsors zijn verzonnen, met eigen ontwerpen. Zet hier geen echte merken in.
const SPONSORBEELD={   // elk teken in een vak van 100 bij 100. k: hoofdkleur, l: tweede kleur
  zwaluw(g,k,l){g.fillStyle=l;g.beginPath();g.moveTo(10,30);g.bezierCurveTo(34,26,48,36,56,46);g.bezierCurveTo(62,28,76,16,94,14);g.bezierCurveTo(82,28,78,42,74,54);g.bezierCurveTo(70,68,56,74,44,72);g.lineTo(16,88);g.lineTo(28,70);g.lineTo(8,70);g.bezierCurveTo(26,64,38,58,40,50);g.bezierCurveTo(34,40,24,34,10,30);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(74,54);g.bezierCurveTo(70,68,56,74,44,72);g.bezierCurveTo(54,66,60,60,64,52);g.fill();g.fillStyle=k;g.beginPath();g.arc(68,50,2.6,0,TAU);g.fill();},
  krakkel(g,k,l){g.fillStyle=l;g.beginPath();g.moveTo(24,14);for(let i=0;i<8;i++)g.lineTo(24+i*6.5+3.2,i%2?14:19);g.lineTo(76,14);g.lineTo(80,88);for(let i=0;i<8;i++)g.lineTo(80-i*7.5-3.7,i%2?88:83);g.lineTo(20,88);g.closePath();g.fill();
    g.fillStyle='#f0a51e';for(const[x,y,a]of[[42,44,.3],[59,55,-.5],[43,66,.9]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,15,10,0,0,TAU);g.fill();g.strokeStyle='#c97b0c';g.lineWidth=1.8;for(const d of[-7,0,7]){g.beginPath();g.moveTo(d,-7);g.quadraticCurveTo(d+3,0,d,7);g.stroke();}g.restore();}},
  schild(g,k,l){g.fillStyle=l;for(const[x,y,r]of[[50,13,9],[20,32,8],[80,32,8],[24,72,8],[76,72,8]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}g.fillStyle='#fff';g.beginPath();g.moveTo(50,18);g.bezierCurveTo(62,24,72,25,80,25);g.bezierCurveTo(82,58,70,78,50,90);g.bezierCurveTo(30,78,18,58,20,25);g.bezierCurveTo(28,25,38,24,50,18);g.fill();
    g.fillStyle=k;g.beginPath();g.moveTo(50,36);g.lineTo(62,43);g.lineTo(62,57);g.lineTo(50,64);g.lineTo(38,57);g.lineTo(38,43);g.closePath();g.fill();g.strokeStyle=k;g.lineWidth=4;g.beginPath();for(const[a,b,c,d]of[[50,36,50,20],[62,43,78,34],[62,57,72,65],[50,64,50,86],[38,57,28,65],[38,43,22,34]]){g.moveTo(a,b);g.lineTo(c,d);}g.stroke();},
  nachtuil(g,k,l){g.fillStyle=l;g.beginPath();g.moveTo(18,14);g.quadraticCurveTo(34,24,50,22);g.quadraticCurveTo(66,24,82,14);g.quadraticCurveTo(90,50,80,72);g.quadraticCurveTo(66,90,50,90);g.quadraticCurveTo(34,90,20,72);g.quadraticCurveTo(10,50,18,14);g.fill();
    for(const x of[34,66]){g.fillStyle='#fff';g.beginPath();g.arc(x,43,15,0,TAU);g.fill();g.fillStyle=k;g.beginPath();g.arc(x,43,8,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+3,40,2.6,0,TAU);g.fill();}g.fillStyle='#e06a12';g.beginPath();g.moveTo(44,54);g.lineTo(56,54);g.lineTo(50,64);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(36,68);g.lineTo(64,68);g.quadraticCurveTo(64,86,50,86);g.quadraticCurveTo(36,86,36,68);g.fill();g.strokeStyle='#fff';g.lineWidth=3.5;g.beginPath();g.arc(66,75,5,-1.4,1.6);g.stroke();},
  bliksem(g,k,l){g.fillStyle='#fff';blok(g,41,8,18,10,3);g.fill();g.beginPath();g.moveTo(43,20);g.lineTo(57,20);g.lineTo(57,30);g.bezierCurveTo(72,38,74,46,74,56);g.lineTo(74,82);g.quadraticCurveTo(74,92,64,92);g.lineTo(36,92);g.quadraticCurveTo(26,92,26,82);g.lineTo(26,56);g.bezierCurveTo(26,46,28,38,43,30);g.fill();
    g.fillStyle=k;g.beginPath();g.moveTo(31,52);g.lineTo(69,52);g.lineTo(69,82);g.quadraticCurveTo(69,87,64,87);g.lineTo(36,87);g.quadraticCurveTo(31,87,31,82);g.fill();g.fillStyle=l;g.beginPath();g.moveTo(56,34);g.lineTo(36,66);g.lineTo(48,66);g.lineTo(43,86);g.lineTo(65,57);g.lineTo(52,57);g.closePath();g.fill();},
  kwaak(g,k,l){g.fillStyle=l;for(const x of[32,68]){g.beginPath();g.arc(x,28,15,0,TAU);g.fill();}g.beginPath();g.ellipse(50,54,39,31,0,0,TAU);g.fill();for(const x of[32,68]){g.fillStyle='#fff';g.beginPath();g.arc(x,27,10,0,TAU);g.fill();g.fillStyle='#17202a';g.beginPath();g.arc(x+(x<50?2:-2),28,5,0,TAU);g.fill();}
    g.strokeStyle='#17202a';g.lineWidth=4;g.beginPath();g.arc(50,46,26,.35,2.79);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(24,92);g.lineTo(24,78);g.lineTo(42,78);g.quadraticCurveTo(48,86,72,86);g.quadraticCurveTo(80,87,79,92);g.closePath();g.fill();},
  eekhoorn(g,k,l){g.fillStyle=l;g.beginPath();g.moveTo(24,44);g.bezierCurveTo(24,74,40,86,50,92);g.bezierCurveTo(60,86,76,74,76,44);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(17,46);g.bezierCurveTo(17,18,83,18,83,46);g.closePath();g.fill();
    g.strokeStyle=k;g.lineWidth=2.6;g.beginPath();for(let i=0;i<4;i++){g.moveTo(26+i*12,45);g.lineTo(38+i*12,28);g.moveTo(38+i*12,45);g.lineTo(26+i*12,28);}g.stroke();g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(50,26);g.quadraticCurveTo(50,14,59,10);g.stroke();
    g.strokeStyle=k;g.lineWidth=5;g.beginPath();g.arc(53,64,11,.75,5.5);g.moveTo(35,61);g.lineTo(52,61);g.moveTo(35,68);g.lineTo(52,68);g.stroke();},
  tiktoren(g,k,l){g.fillStyle=l;blok(g,37,4,26,24,4);g.fill();blok(g,37,72,26,24,4);g.fill();blok(g,82,45,9,10,2);g.fill();g.beginPath();g.arc(50,50,34,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(50,50,27,0,TAU);g.fill();
    g.strokeStyle='#1b1e2a';g.lineWidth=3;g.beginPath();for(let i=0;i<12;i++){const a=i/12*TAU;g.moveTo(50+Math.cos(a)*24,50+Math.sin(a)*24);g.lineTo(50+Math.cos(a)*(i%3?21.5:18),50+Math.sin(a)*(i%3?21.5:18));}g.stroke();g.lineWidth=4.5;g.beginPath();g.moveTo(37,42);g.lineTo(50,50);g.lineTo(50,32);g.stroke();g.strokeStyle='#d8262b';g.lineWidth=2.4;g.beginPath();g.moveTo(44,58);g.lineTo(66,36);g.stroke();g.fillStyle='#d8262b';g.beginPath();g.arc(50,51,3.4,0,TAU);g.fill();},
};
function sponsorLogo(g,id){   // het platte logo, 120 bij 120: op de auto, op de 3D-dingen en in klassiek
  const s=sponsorVan(id);g.save();g.lineJoin=g.lineCap='round';blok(g,0,0,120,120,22);g.fillStyle=s.a;g.fill();g.translate(15,15);g.scale(.9,.9);SPONSORBEELD[id](g,s.a,s.b);g.restore();
}
/* Wat elke sponsor maakt, in 3D (SPON in deel.js). sponsors.webp zijn foto's daarvan voor de lijsten: node tools/racebaas-delen.js sponsors. */
const sponsor3=id=>({soort:'sponsor',s:id,id:'sponsor-'+id,slot:'s_'+id,c:sponsorVan(id).a}),SPONB=240;
let sponBlad=licht?0:null,sponWacht=[];
if(!licht){const f=new Image(),ok=z=>{sponBlad=z;const w=sponWacht;sponWacht=[];w.forEach(q=>q());};f.onload=()=>ok(f);f.onerror=()=>ok(0);f.src=fotoAdres('sponsors.webp');}
function sponsorDoek(id,maat){   // een plaatje in de kleur van de sponsor: mooi met de foto, klassiek met het platte logo
  const s=sponsorVan(id),c=doek(maat*3,maat*3),g=c.getContext('2d');c.className='sponsorlogo';c.style.width=c.style.height=maat+'px';
  const t=()=>{g.setTransform(maat*3/120,0,0,maat*3/120,0,0);g.clearRect(0,0,120,120);if(!sponBlad){sponsorLogo(g,id);return;}const i=SPONSORS.indexOf(s);
    blok(g,0,0,120,120,20);g.fillStyle=verloopG(g,0,0,30,120,[tint(s.a,.42),s.a,tint(s.a,-.4)]);g.fill();g.imageSmoothingQuality='high';g.drawImage(sponBlad,i%4*SPONB,Math.floor(i/4)*SPONB,SPONB,SPONB,4,4,112,112);blok(g,1.5,1.5,117,117,19);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2.5;g.stroke();};
  t();if(sponBlad===null)sponWacht.push(t);return c;
}
const nogRaces=n=>n===1?'nog 1 race':'nog '+n+' races';
const sponsorBalk=q=>'<div class="kbalk'+(q.nu>=q.n?' vol':'')+'"><i style="width:'+q.nu/q.n*100+'%"></i><span>'+q.nu+'/'+q.n+'</span></div>';
function sponsorKaart(){   // op het tabblad Race: je sponsor, of de vraag om er een te kiezen
  const S=B.sponsor,q=S.nu,o=S.vorig;
  if(q){const v=el('<div class="vak sponsorvak"><h3>Sponsor</h3><div class="rij"><div class="g"><b class="naam">'+sponsorVan(q.id).naam+'</b><div class="sdoel">'+sponsorDoel(q)+'</div>'+sponsorBalk(q)+'<small class="svoet"><span>Bonus <b>'+euro(q.loon)+'</b></span><span>'+nogRaces(q.nog).replace('nog','Nog')+'</span></small></div></div></div>'),r=v.lastChild;r.insertBefore(sponsorDoek(q.id,68),r.firstChild);return v;}
  const v=el('<div class="vak rij sponsorvraag"><div class="g"><b class="naam">Kies een sponsor</b><small>'+(o?(o.ok?'Het doel van '+sponsorVan(o.id).naam+' is gehaald: '+euro(o.loon)+' verdiend!':'Het doel van '+sponsorVan(o.id).naam+' is niet gehaald. Dat kost je niets.'):'Haal zijn doel en krijg een bonus.')+'</small></div></div>');
  if(o)v.insertBefore(sponsorDoek(o.id,46),v.firstChild);const b=knop('Kiezen',()=>{KLANK.tik();sponsorScherm();});b.style.fontSize='16px';v.appendChild(b);return v;
}
function sponsorScherm(){
  kijkWeg();vulSponsors();bewaar();state='hub';const r=$('hubrol');r.innerHTML='';r.scrollTop=0;$('hubkop').textContent='Sponsors';
  const t=knop('Terug',()=>{KLANK.tik();toonHub('race');},'zacht');t.style.cssText='width:100%;margin-bottom:12px';r.appendChild(t);
  r.appendChild(el('<p>Kies één sponsor. Haal je zijn doel op tijd, dan krijg je de bonus. Lukt het niet, dan kost dat niets.</p>'));
  const l=el('<div class="sponsors"></div>');r.appendChild(l);
  (B.sponsor.bod||[]).forEach((q,i)=>{const s=sponsorVan(q.id),b=el('<button class="sponsor z'+q.zwaar+'"><div class="rij"><div class="g"><b class="naam">'+s.naam+'</b><small>'+s.kort+'</small></div><em>'+SPONSORZWAAR[q.zwaar]+'</em></div><div class="sdoel">'+sponsorDoel(q)+'</div><div class="svoet"><span>Binnen '+q.races+' races</span><span>Bonus <b>'+euro(q.loon)+'</b></span></div></button>');
    b.firstChild.insertBefore(sponsorDoek(q.id,58),b.firstChild.firstChild);b.onclick=()=>{KLANK.tik();sponsorVel(q,i);};l.appendChild(b);});
  SITE_UITLEG(['sponsor']);
}
const SPONSORUITLEG={top:'Elke auto telt apart: doen ze het allebei in dezelfde race, dan is dat 2 keer.',beide:'Je twee auto’s moeten het in dezelfde race doen.',start:'Het gaat om je startplaats na de kwalificatie. Elke auto telt apart.',inhaal:'Wat je twee rijders samen inhalen, telt.',punten:'De punten van je twee rijders tellen samen. In een sprint zijn er minder te verdienen.',ronde:'Het maakt niet uit welke van je twee rijders het doet.'};
function sponsorVel(q,i){   // nog eens nakijken voor je tekent
  const s=sponsorVan(q.id),v=vel('Kies je deze sponsor?',(licht?'':'<div class="helmdoos sponsor3"></div>')+'<div class="sbord"><b></b><small>'+s.kort+'</small></div><p><b class="sdoel">'+sponsorDoel(q)+'</b></p><p>'+SPONSORUITLEG[q.soort]+'</p><p>Je hebt <b>'+q.races+' races</b> de tijd. Lukt het, dan krijg je <b>'+euro(q.loon)+'</b>. Lukt het niet, dan kost dat niets. Zolang het contract loopt, kun je niet van sponsor wisselen.'+(licht?'':' Het logo komt op je auto.')+'</p>',
    [knop('Toch niet',()=>{KLANK.tik();$('vel').hidden=true;if(!licht&&window.Helm3)Helm3.weg();},'zacht'),knop('Tekenen',()=>{if(!tekenContract(i))return;KLANK.koop();$('vel').hidden=true;if(!licht&&window.Helm3)Helm3.weg();bewaar();toonHub('race');const h=document.querySelector('.sponsorvak'),r=$('hubrol');if(h)r.scrollTop+=h.getBoundingClientRect().top-r.getBoundingClientRect().top-12;})]),d=v.querySelector('.sbord');
  d.firstChild.textContent=s.naam;d.style.background=licht?s.a:'linear-gradient(160deg,'+tint(s.a,.22)+','+s.a+' 45%,'+tint(s.a,-.45)+')';const h=v.querySelector('.sponsor3');
  if(!h){d.insertBefore(sponsorDoek(q.id,76),d.firstChild);return;}const f=sponsorDoek(q.id,150);h.style.background='radial-gradient(circle at 50% 43%,'+tint(s.a,-.45)+',#0a0e1a 75%)';h.appendChild(f);if(window.Helm3&&Helm3.toon(h,sponsor3(q.id)))h.appendChild(el('<span>Draai het met je vinger</span>'));
}
function sponsorHerinner(r){   // voor de kwalificatie en de race: waar was het ook weer om te doen?
  const q=B.sponsor.nu;if(!q||vrij)return;const v=el('<div class="vak rij sherinner"><div class="g"><small>'+sponsorVan(q.id).naam+' · '+(q.nog===1?'laatste race':nogRaces(q.nog))+'</small><b>'+sponsorDoel(q)+'</b></div><em>'+q.nu+'/'+q.n+'</em></div>');v.insertBefore(sponsorDoek(q.id,40),v.firstChild);r.appendChild(v);
}
function sponsorLoon(u){   // de regel bij de uitslag
  if(!u)return'';const n=sponsorVan(u.q.id).naam;return u.ok?'<span class="sgehaald">Sponsordoel gehaald! '+n+' <b>+'+euro(u.q.loon)+'</b></span>':u.af?'<span>'+n+': doel niet gehaald</span>':'<span>'+n+' <b>'+u.q.nu+'/'+u.q.n+'</b>, '+nogRaces(u.q.nog)+'</span>';
}
