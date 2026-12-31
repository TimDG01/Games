// Racebaas: de paddock tussen de races: race voorbereiden, garage, rijders, winkel, kampioenschap, koffers.
const TABS=[['race','Race'],['garage','Garage'],['rijders','Rijders'],['winkel','Winkel'],['stand','Kampioen']];
let tab='race',keusBand=['M','M'],keusBoost=[null,null],prep=null,tikRem=0,vrijY=0;
const PREP={};   // de berekende kwalificatie van een vrije race; die van je seizoen staat in B.seizoen.kw
let kwBand=['Z','Z'],kwDuw=[1,1];
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild;};
const knop=(t,f,k)=>{const b=document.createElement('button');b.className=k||'groot';b.innerHTML=t;b.onclick=f;return b;};
function tabIcoon(g,id){g.scale(52/24,52/24);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=2;g.lineCap='round';g.lineJoin='round';g.beginPath();
  if(id==='race'){g.moveTo(5,21);g.lineTo(5,3);g.stroke();for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)g.fillRect(6+i*3.6,4+j*3.4,3.6,3.4);g.strokeRect(6,4,14.4,10.2);}
  if(id==='garage'){g.arc(12,12,5.5,0,TAU);g.lineWidth=3.4;g.stroke();for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(12+Math.cos(a)*7,12+Math.sin(a)*7);g.lineTo(12+Math.cos(a)*9.6,12+Math.sin(a)*9.6);g.stroke();}}
  if(id==='rijders'){g.moveTo(4,14);g.bezierCurveTo(3,2,20,1,21,12);g.lineTo(21,17);g.lineTo(17,20);g.lineTo(6,20);g.closePath();g.stroke();g.fillRect(12,9,9,4.5);}
  if(id==='winkel'){g.moveTo(3,8);g.lineTo(21,8);g.lineTo(19.5,20);g.lineTo(4.5,20);g.closePath();g.stroke();g.beginPath();g.moveTo(8,8);g.bezierCurveTo(8,1,16,1,16,8);g.stroke();}
  if(id==='stand'){g.moveTo(7,4);g.lineTo(17,4);g.lineTo(17,9);g.bezierCurveTo(17,15,7,15,7,9);g.closePath();g.fill();g.beginPath();g.moveTo(12,14);g.lineTo(12,19);g.moveTo(8,20);g.lineTo(16,20);g.moveTo(7,6);g.bezierCurveTo(2,6,3,11,8,11);g.moveTo(17,6);g.bezierCurveTo(22,6,21,11,16,11);g.stroke();}}
for(const[id,naam]of TABS){const b=el('<button><canvas width="52" height="52"></canvas>'+naam+'<span class="stip" hidden></span></button>');tabIcoon(b.firstChild.getContext('2d'),id);b.dataset.id=id;b.onclick=()=>{KLANK.tik();toonHub(id);};$('tabs').appendChild(b);}
function stippen(){const n={garage:DELEN.filter(wijsUp).length+(kanPitTrain()||wijsPitUp()?1:0),rijders:RIJDERS.filter(x=>wijsUp(x)||B.stoel.indexOf(x.id)>=0&&kanTrain(x)).length,winkel:B.koffers.length+stukken().length,race:sponsorOpen()?1:0};
  for(const b of $('tabs').children){const s=b.lastChild,k=n[b.dataset.id]||0;s.hidden=!k;s.textContent=k;b.classList.toggle('aan',b.dataset.id===tab);}}
function toonHub(id,houd){
  const vers=id&&id!==tab;if(vers)kleurNu=null;tab=id||tab;state='hub';R=null;vrij=null;$('start').hidden=true;$('klaar').hidden=true;$('hub').hidden=false;$('vel').hidden=true;
  if(!B.seizoen)nieuwSeizoen();if(!B.aanbod)maakAanbod();vulDoelen();vulSponsors();bewaar();toonGeld();
  if(tab!=='race'&&tab!=='garage')kijkWeg();$('hubteam').textContent=teamNaam();
  const r=$('hubrol'),y=r.scrollTop;r.innerHTML='';$('hubkop').textContent={race:klasseNaam(B.klasse),garage:'Garage',rijders:'Rijders',winkel:'Winkel',stand:standBlad?'Teampagina':'Kampioenschap'}[tab];
  ({race:tabRace,garage:tabGarage,rijders:tabRijders,winkel:tabWinkel,stand:tabStand})[tab](r);r.scrollTop=vers?0:houd||!id?y:0;kijkPlaats();stippen();
  if(inTop()&&tab==='race'&&$('koffer').hidden&&$('vel').hidden)SITE_UITLEG(['topklasse']);
  if(tab==='garage'&&$('vel').hidden)SITE_UITLEG(['pitteam']);
  if(tab==='stand'&&$('vel').hidden)SITE_UITLEG(['teampagina']);
  if(tab==='race'&&stukken().length&&$('koffer').hidden&&$('vel').hidden)SITE_UITLEG(['herstellen']);
}
const ststaaf=(s,v,max,oud)=>'<div class="stat"><span>'+STATS[s][0]+'</span><div><i style="width:'+Math.min(100,v/max*100)+'%"></i></div><b>'+Math.round(v)+(oud!==undefined&&Math.round(v)!==Math.round(oud)?' <span class="'+(v>oud?'op':'neer')+'" style="width:auto">'+(v>oud?'+':'−')+Math.abs(Math.round(v)-Math.round(oud))+'</span>':'')+'</b></div>';
const MAXS={snel:60,bocht:95,kracht:55,pit:60,modus:38};

/* ---------- race ---------- */
function weerVan(){const S=B.seizoen,v=vrij;return()=>zaad(v?v.zaad:S.zaad+S.race*977);}
const bericht=n=>weerbericht(maakRace(raceOpties(n,['M','M'],[null,null])),zaad((vrij?vrij.zaad:B.seizoen.zaad+B.seizoen.race*977)+31));   // drie tekens: begin, midden en einde van de race
const isNacht=c=>c.sfeer.indexOf('nacht')>=0;
const weerStrook=(c,l,kop)=>'<div class="weerstrook">'+l.map((q,i)=>'<div>'+weerTeken(q,isNacht(c))+'<b>'+weerNaam(q,isNacht(c))+'</b><span>'+(kop||['Begin','Midden','Einde'])[i]+'</span></div>').join('')+'</div>';
function tabRace(r){
  const S=B.seizoen,c=CIRCUITS[S.k[S.race]],T0=baanVan(S.k[S.race]),sprint=S.race===S.sprint;
  if(B.koffers.length)r.appendChild(kofferKaart());schadeKaarten(r,()=>toonHub('race',1));if(sponsorOpen())r.appendChild(sponsorKaart());
  const v=el('<div class="vak"><div class="rij"><div class="g"><h3 style="margin:0 0 2px">Race '+(S.race+1)+' van 4'+(sprint?' · Sprint':'')+'</h3><div class="baannaam'+(c.naam.split(/[ -]/).some(w=>w.length>9)?' langwoord':'')+'">'+c.naam+'</div><p style="margin:0 0 8px">'+c.land+'</p>'+
    '<span class="chip">'+rondenVan(c,sprint)+' ronden</span><span class="chip">C'+(c.banden[0]+1)+' C'+(c.banden[1]+1)+' C'+(c.banden[2]+1)+'</span></div><canvas width="260" height="240" style="width:130px;height:120px;flex:none"></canvas></div>'+
    '<p style="margin:4px 0 0">Hier telt extra: <b>'+{snel:'Snelheid',bocht:'Bochten',kracht:'Krachtbron',pit:'Pitstop'}[c.deel]+'</b> van je auto en <b>'+STATS[c.rijder][0]+'</b> van je rijders.'+(sprint?' Een sprint is kort: geen verplichte pitstop en minder punten. De kwalificatie wordt berekend.':'')+'</p>'+weerStrook(c,bericht(raceNu()))+'</div>');
  plattegrond(v.querySelector('canvas'),T0);r.appendChild(v);
  kijkplek(r,{klein:1});
  const b=knop(sprint||S.kw&&S.kw.race===S.race?'Naar de race':'Naar de kwalificatie',()=>voorbereiden());b.style.width='100%';b.style.marginBottom='13px';r.appendChild(b);
  const vb=knop('Vrije race',()=>{KLANK.tik();vrijLijst();},'zacht');vb.style.cssText='width:100%;margin-bottom:14px';r.appendChild(vb);
  if(B.sponsor.nu)r.appendChild(sponsorKaart());
  const d=el('<div class="vak"><h3 style="margin:0 0 6px">Doelen</h3></div>');
  B.doelen.forEach((q,i)=>{const s=DOELEN.find(x=>x.id===q.id),af=q.nu>=q.n,e=el('<div class="rij" style="margin-top:9px"><div class="g"><div style="font-size:15px;font-weight:600">'+s.t(q.n)+'</div><div class="kbalk'+(af?' vol':'')+'"><i style="width:'+q.nu/q.n*100+'%"></i><span>'+q.nu+'/'+q.n+'</span></div></div></div>');
    const k=knop(euro(q.loon),()=>{if(!af)return;geld(q.loon);B.laatsteDoel=q.id;B.doelen.splice(i,1);KLANK.koop();toonHub('race',1);},af?'groot':'zacht');k.style.cssText='font-size:15px;padding:10px 12px;'+(af?'':'opacity:.7');e.appendChild(k);d.appendChild(e);});
  r.appendChild(d);
}
function held(c,j,maat){   // de eigen auto in de garage, met banden en gereedschap ernaast
  const g=c.getContext('2d'),w=c.width,h=c.height,k=lak(),id=B.stoel[j||0],z=maat||Math.min(licht?6.4:9.4,h*.82/38);
  if(licht){g.fillStyle='#1a2240';g.fillRect(0,0,w,h);g.fillStyle=k.a;g.fillRect(0,0,w,10);}
  else{
    g.fillStyle=verloopG(g,0,0,0,h,['#5a6274','#6d7689','#464d5d']);g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(20,24,36,.35)';g.lineWidth=2.5;g.beginPath();for(let x=w/2%150;x<w;x+=150){g.moveTo(x,0);g.lineTo(x,h);}for(let y=h/2%150;y<h;y+=150){g.moveTo(0,y);g.lineTo(w,y);}g.stroke();   // vloertegels
    g.fillStyle=korrel(g,ruisTegel(256,1.4,.4,.1),1);g.fillRect(0,0,w,h);
    for(const[x,d,q]of[[w*.06,46,k.a],[w*.06+58,14,k.b],[w*.94-46,46,k.a],[w*.94-72,14,k.b]]){g.save();g.globalAlpha=.8;g.fillStyle=q;g.beginPath();g.moveTo(x+24,0);g.lineTo(x+24+d,0);g.lineTo(x-24+d,h);g.lineTo(x-24,h);g.fill();g.restore();}
    for(const x of[w*.27,w*.5,w*.73]){const v=g.createLinearGradient(x-80,0,x+80,0);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.5,'rgba(255,255,255,.2)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(x-80,0,160,h);}   // lampen die in de vloer spiegelen
    let v=g.createRadialGradient(w/2,h*.45,60,w/2,h/2,w*.58);v.addColorStop(0,'rgba(255,248,228,.34)');v.addColorStop(.5,'rgba(255,240,210,.04)');v.addColorStop(1,'rgba(4,6,14,.62)');g.fillStyle=v;g.fillRect(0,0,w,h);
    const m=h*.045;g.strokeStyle='#ffd21e';g.lineWidth=6;for(const[x,y,a,b]of[[96,m,1,1],[w-96,m,-1,1],[96,h-m,1,-1],[w-96,h-m,-1,-1]]){g.beginPath();g.moveTo(x+a*110,y);g.lineTo(x,y);g.lineTo(x,y+b*h*.2);g.stroke();}
    const band=(x,y,r,q)=>{g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x+7,y+9,r,0,TAU);g.fill();g.fillStyle='#17191f';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle=q;g.lineWidth=r*.1;for(const a of[-2.6,.54]){g.beginPath();g.arc(x,y,r*.78,a,a+2.1);g.stroke();}const n=g.createLinearGradient(x-r,y-r,x+r,y+r);n.addColorStop(.2,'#e9edf4');n.addColorStop(.8,'#5b6476');g.fillStyle=n;g.beginPath();g.arc(x,y,r*.56,0,TAU);g.fill();g.fillStyle='#1b1e27';for(let i=0;i<7;i++){const a=i/7*TAU;g.beginPath();g.arc(x+Math.cos(a)*r*.37,y+Math.sin(a)*r*.37,r*.105,0,TAU);g.fill();}g.beginPath();g.arc(x,y,r*.12,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.beginPath();g.arc(x,y,r*.95,-2.7,-1);g.stroke();};
    band(38,h*.2,46,SOORT.Z.kleur);band(34,h*.47,46,SOORT.M.kleur);band(38,h*.74,46,'#6a7182');
    const kx=w-74,ky=h*.24;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(kx+8,ky+10,66,h*.52);g.fillStyle=verloopG(g,kx,0,kx+66,0,['#e2463c','#b3211a']);blok(g,kx,ky,66,h*.52,6);g.fill();g.fillStyle='#22262f';blok(g,kx+8,ky+9,50,h*.52-18,4);g.fill();   // gereedschapskar
    for(let i=0;i<5;i++){g.fillStyle=i%2?'#c5ccd9':'#8f99ab';blok(g,kx+14,ky+20+i*(h*.52-34)/5,38-i%3*7,8,3);g.fill();}
  }
  const zet=(dx,dy,a,wz)=>{g.save();g.translate(w/2+dx,h/2+dy);g.scale(z,z);if(!licht){g.shadowColor='rgba(0,0,0,'+a+')';g.shadowBlur=wz;g.shadowOffsetX=4000;g.translate(-4000/z,0);}g.fillStyle='rgba(0,0,0,'+(licht?.5:1)+')';schaduwAuto(g);g.restore();};   // Safari kent geen filter op een canvas
  zet(16,20,.5,26);if(!licht)zet(4,5,.6,8);
  g.save();g.translate(w/2,h/2);g.scale(z,z);tekenAuto(g,k,{helm:ALLES[id].h,fijn:true,band:SOORT.Z.kleur,nr:nummer(id),cam:j?'#ffe14a':'#14161c',a:0,mist:B.stuk[j||0]});g.restore();
}
/* Een vrije race: zelf een circuit kiezen. Alleen een klein loon, verder telt hij nergens voor mee. */
function lijntje(c,i){   // het circuit als lijn, rechtstreeks uit de punten: een hele baan maken duurt te lang voor 24 kaartjes
  const g=c.getContext('2d'),l=LIJNEN[CIRCUITS[i].id],p=l.p,w=c.width,h=c.height,z=Math.min((w-20)/l.b,(h-20)/l.h),ox=(w-l.b*z)/2,oy=(h-l.h*z)/2;
  g.lineJoin=g.lineCap='round';g.beginPath();for(let q=0;q<p.length;q+=2)g.lineTo(ox+p[q]*z,oy+p[q+1]*z);g.closePath();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=8;g.stroke();g.strokeStyle='#e9edf6';g.lineWidth=4;g.stroke();
  g.fillStyle='#ff3b30';g.beginPath();g.arc(ox+p[0]*z,oy+p[1]*z,5,0,TAU);g.fill();
}
function vrijLijst(){
  kijkWeg();vrij=null;state='hub';R=null;$('hub').hidden=false;const r=$('hubrol');r.innerHTML='';$('hubkop').textContent='Vrije race';
  const t=knop('Terug',()=>toonHub('race'),'zacht');t.style.cssText='width:100%;margin-bottom:12px';r.appendChild(t);
  r.appendChild(el('<p>Kies een circuit en rijd er meteen. Je verdient een klein prijzengeld, maar geen punten en geen koffer. Je seizoen blijft staan waar het staat.</p>'));
  const g=el('<div class="rooster"></div>');r.appendChild(g);
  CIRCUITS.forEach((c,i)=>{const b=el('<button class="ding"><canvas width="240" height="150"></canvas>'+c.naam+'<small>'+c.land+' · '+c.ronden+' ronden</small></button>');lijntje(b.firstChild,i);
    b.onclick=()=>{KLANK.tik();vrijY=r.scrollTop;vrij={i,zaad:Math.floor(rnd()*1e9)};voorbereiden();};g.appendChild(b);});
  r.scrollTop=vrijY;
}
const raceNu=()=>{const S=B.seizoen,i=vrij?vrij.i:S.k[S.race];return{i,c:CIRCUITS[i],sprint:!vrij&&S.race===S.sprint,baan:baanVan(i)};};
const raceOpties=(n,band,boost,meer)=>Object.assign({baan:n.baan,klasse:B.klasse,hulp:vrij||inTop()?0:B.vast,top:inTop()?B.top:0,sprint:n.sprint,mijn:mijn(band,boost),weer:weerVan()(),zelf:B.races<3?0:undefined},meer);   // zelf 0: in je eerste races heb je nog geen ongeluk
const regenBand=nat=>nat>.65?'W':nat>.18?'I':null;
const kwUit=R=>{const u={grid:R.volg.map(a=>a.sl),tijd:{},nat:R.nat,bui:R.soortBui};R.cars.forEach(a=>{u.tijd[a.sl]=Math.round(a.kwali*1e4)/1e4;});return u;};
function voorbereiden(){   // eerst de kwalificatie, dan de banden en de start
  const S=B.seizoen,n=raceNu(),sl=vrij&&vrij.i+'|'+vrij.zaad;
  const reken=()=>{const b=regenBand(maakRace(raceOpties(n,['M','M'],[null,null])).nat)||'Z';return kwUit(rekenKwali(maakKwali(raceOpties(n,[b,b],[null,null],{duw:[1,1]}))));};
  if(vrij)prep=PREP[sl]||(PREP[sl]=reken());
  else if(S.kw&&S.kw.race===S.race)prep=S.kw;
  else if(n.sprint){prep=S.kw=reken();S.kw.race=S.race;bewaar();}   // voor een sprint wordt de kwalificatie berekend
  else return kwaliScherm(n);
  startScherm(n);
}
const DUW=[['Rustig','trager, maar bijna nooit een fout'],['Gewoon','snel, kleine kans op een fout'],['Alles geven','het snelst, maar vaak een fout']];
function kwaliScherm(n){   // hoe pakken je rijders de kwalificatie aan?
  kijkWeg();const r=$('hubrol'),c=n.c,nat=maakRace(raceOpties(n,['M','M'],[null,null])).nat,rb=regenBand(nat);r.innerHTML='';r.scrollTop=0;$('hubkop').textContent='Kwalificatie';kwBand=[rb||'Z',rb||'Z'];kwDuw=[1,1];
  r.appendChild(el('<div class="vak"><div class="baannaam">'+c.naam+'</div><p style="margin:0">De baan is <b>'+natWoord(nat)+'</b>. '+(rb?'Neem <b>'+(rb==='I'?'intermediairs':'wets')+'</b>.':'Zachte banden zijn het snelst.')+' In Q1 en in Q2 vallen telkens de 7 traagste af. In Q3 rijden de laatste 10 om de eerste plaats.</p>'+weerStrook(c,[nat>.65?'stort':nat>.18?'regen':'zon'].concat(bericht(n)),['Kwalificatie','Begin race','Midden','Einde'])+'</div>'));schadeKaarten(r);sponsorHerinner(r);
  B.stoel.forEach((id,j)=>{const x=ALLES[id],v=el('<div class="vak"><div class="rij"><div class="g"><div style="font-size:18px;font-weight:700">'+x.naam+'</div></div></div></div>');v.firstChild.insertBefore(helmDoek(x,44),v.firstChild.firstChild);v.appendChild(bandKeuze(c,()=>kwBand[j],b=>{kwBand[j]=b;},1));
    const d=el('<div class="duw">'+DUW.map(q=>'<button>'+q[0]+'</button>').join('')+'</div>'),u=el('<p class="klein"></p>'),bij=()=>{u.textContent=DUW[kwDuw[j]][0]+': '+DUW[kwDuw[j]][1]+'.';for(let i=0;i<3;i++)d.children[i].className='t'+i+(kwDuw[j]===i?' aan':'');};
    for(let i=0;i<3;i++)d.children[i].onclick=()=>{kwDuw[j]=i;KLANK.tik();bij();};bij();v.appendChild(d);v.appendChild(u);r.appendChild(v);});
  const o=()=>raceOpties(n,kwBand,[null,null],{duw:kwDuw}),klaar=R=>{const k=kwUit(R);k.race=B.seizoen.race;B.seizoen.kw=k;bewaar();kwaliUitslag(R);},ga=knop('Rijd de kwalificatie',()=>{KLANK.tik();beginKwali(o(),klaar);});ga.style.cssText='width:100%;margin-bottom:13px';r.appendChild(ga);
  const rij=el('<div class="rij"></div>');rij.appendChild(knop('Terug',()=>{KLANK.tik();toonHub('race');},'zacht'));const over=knop('Overslaan',()=>{KLANK.tik();T=n.baan;klaar(rekenKwali(maakKwali(o())));},'zacht g');rij.appendChild(over);r.appendChild(rij);r.appendChild(el('<p class="klein">Sla je over, dan wordt de uitslag berekend met jouw keuzes.</p>'));
}
function kwaliUitslag(U){
  const V=U.volg,mij=U.cars.slice(0,2),best=Math.min(mij[0].pos,mij[1].pos),l=$('kwlijst'),m=$('kwmij');R=null;state='over';document.querySelectorAll('.overlay').forEach(e=>e.hidden=true);
  $('kwkop').textContent=best===1?'Pole position!':best<=3?'Bijna vooraan!':'Kwalificatie';m.innerHTML='';l.innerHTML='';
  mij.forEach(a=>{const d=el('<div><b>P'+a.pos+'</b><div>'+ALLES[a.code].naam.split(' ')[0]+'<small>'+(a.kbest?rondetijd(a.kbest):'Geen tijd')+'</small></div></div>');d.insertBefore(helmDoek(ALLES[a.code],34),d.firstChild);m.appendChild(d);});
  V.forEach((a,i)=>l.appendChild(naamRij(a.sl,i+1,(!a.kbest?'Geen tijd':a.af?'Q'+a.af:i?'+'+((a.kbest-V[0].kbest)*5.4).toFixed(1).replace('.',','):'Pole')+bandRing(a.band))));
  $('kwaliuit').hidden=false;(best<=3?KLANK.win:KLANK.fin)();$('kwverder').onclick=()=>{KLANK.tik();$('kwaliuit').hidden=true;$('hub').hidden=false;state='hub';voorbereiden();};
}
function bandKeuze(c,nu,zet,kw){   // de vijf banden als knoppen
  const k=el('<div class="keuze"></div>');for(const b of BANDEN){const q=el('<button>'+bandHtml(b)+(SOORT[b].kort||SOORT[b].naam)+'<br><span>'+(b==='I'?'vochtig':b==='W'?'nat':kw?{Z:'snelst',M:'trager',H:'traagst'}[b]:'±'+Math.round(DUUR[bandNr(c,b)]/c.slijt*.85*c.ronden/9)+' ronden')+'</span></button>');q.setAttribute('aria-label',SOORT[b].naam);q.onclick=()=>{zet(b);KLANK.tik();for(const z of k.children)z.classList.toggle('aan',z===q);};q.classList.toggle('aan',nu()===b);k.appendChild(q);}
  return k;
}
function startScherm(n){
  kijkWeg();const c=n.c,sprint=n.sprint,wb=bericht(n),later=wb.slice(1),komt=later.some(q=>q==='regen'||q==='stort');{const b=regenBand(prep.nat)||'M';keusBand=[b,b];}keusBoost=[null,null];
  const r=$('hubrol');r.innerHTML='';r.scrollTop=0;$('hubkop').textContent=c.naam;
  const beste=prep.tijd[prep.grid[0]],duur=rondenVan(c,sprint)+' ronden';
  r.appendChild(el('<div class="vak"><div class="rij"><h3 class="g" style="margin:0 0 4px">De baan is '+natWoord(prep.nat)+'</h3><b>'+duur+'</b></div>'+weerStrook(c,wb)+'<p style="margin:0">'+(prep.nat>.65?'Het giet. Start op <b>wets</b> (W). Droogt de baan op, dan moet je wisselen.':prep.nat>.18?'Het regent zacht. Start op <b>intermediairs</b> (I). Let op of het harder gaat regenen of opdroogt.':komt?'Er komt regen. Hou een pitstop over voor regenbanden.':later.indexOf('druppel')>=0?'Eén druppel: misschien regent het, misschien ook niet.':'Het blijft de hele race droog.')+'</p><p style="margin:8px 0 0">Je batterij: <b>'+eigenF().naam+'</b>. '+eigenF().kort+'.</p></div>'));
  schadeKaarten(r);sponsorHerinner(r);
  // de regels van deze race, zie pitPlicht in regels.js
  const plicht=!sprint&&prep.nat<=.18,mogelijk=later.some(q=>q!=='zon'&&q!=='wolk');
  r.appendChild(el('<div class="vak regels"><h3 style="margin:0 0 6px">Regels van deze race</h3>'+(plicht?'<p class="plicht"><b>Eén pitstop is verplicht</b></p><p>Elke rijder moet minstens één keer wisselen naar een <b>andere soort</b> band. Anders krijgt hij <b>'+STRAF+' seconden straf</b>.'+(mogelijk?' Gaat het tijdens de race regenen, dan hoeft het niet meer.':'')+'</p>':'<p class="plicht vrij"><b>Een pitstop is niet verplicht</b></p><p>'+(sprint?'Dit is een sprint: je mag op dezelfde banden uitrijden.':'De race start op een natte baan. Wissel wanneer jij het nodig vindt.')+'</p>')+'<p>In de laatste ronde kun je niet meer naar de pits.</p></div>'));
  B.stoel.forEach((id,j)=>{
    const x=ALLES[id],p=prep.grid.indexOf('#'+j)+1,v=el('<div class="vak"><div class="rij"><canvas width="96" height="96" style="width:48px;height:48px;flex:none"></canvas><div class="g"><div style="font-size:18px;font-weight:700">'+x.naam+'</div><div style="font-size:14px;color:#cfd6ee">Kwalificatie: '+(prep.tijd['#'+j]>999?'geen tijd':rondetijd(prep.tijd['#'+j]))+(prep.tijd['#'+j]===beste?', de snelste!':'')+'</div></div><b style="font:400 26px var(--display)">P'+p+'</b></div></div>');
    tekenHelm(v.querySelector('canvas').getContext('2d'),96,x.h);
    v.appendChild(el('<p class="klein">Kies je banden. De '+(sprint?'sprint':'race')+' duurt <b>'+duur+'</b>.</p>'));v.appendChild(bandKeuze(c,()=>keusBand[j],b=>{keusBand[j]=b;}));
    if(!vrij){const q=el('<button class="boostkeus"></button>'),t=()=>{const b=keusBoost[j],n=Object.keys(BOOSTS).reduce((a,c)=>a+(B.boost[c]||0),0);q.innerHTML='<span class="g">'+(b?'<b>'+BOOSTS[b].naam+'</b><small>'+boostTekst(b,boostK(j),n_)+'</small>':'<b>Boost kiezen</b><small>'+(n?'Je hebt er '+n+'. Mag, moet niet.':'Je hebt er geen. Je kunt er een kopen.')+'</small>')+'</span><i>'+(b?'Wissel':'›')+'</i>';q.insertBefore(boostDoek(b||boostBest(n_,j),b?0:1),q.firstChild);},n_=n;q.onclick=()=>{KLANK.tik();kiesBoost(j,n_,t);};t();v.appendChild(q);}r.appendChild(v);
  });
  const g=el('<div class="vak"><h3 style="margin:0 0 6px">Startopstelling</h3><div class="lijst"></div></div>');prep.grid.forEach((k,n)=>g.lastChild.appendChild(naamRij(k,n+1)));r.insertBefore(g,null);
  const bv=el('<div class="vak"><h3 style="margin:0 0 6px">Batterijen van de anderen</h3><div class="tabel accus"></div></div>');TEAMS.forEach((t,n)=>{if(n)bv.lastChild.appendChild(el('<div><i style="background:'+t.a+'"></i><em>'+t.naam+'</em><span>'+BATTERIJFUNCTIES[functieVan(n,B.klasse)].kort+'</span></div>'));});r.appendChild(bv);
  const rij=el('<div class="rij"></div>');rij.appendChild(knop('Terug',()=>vrij?vrijLijst():toonHub('race'),'zacht'));const go=knop('Start de race',()=>{
    for(let j=0;j<2;j++){const b=keusBoost[j];if(b&&!vrij)B.boost[b]--;}bewaar();
    beginRace(raceOpties(n,keusBand,keusBoost,{grid:prep.grid}));for(const k in PREP)delete PREP[k];prep=null;});go.classList.add('g');rij.appendChild(go);r.insertBefore(rij,g);rij.style.marginBottom='12px';
}
function naamRij(sl,p,extra){const q=plekInfo(sl),d=el('<div class="'+(q.mij?'mij':'')+'"><i></i><em>'+p+'</em><u>'+achternaam(q.naam)+'</u><span></span></div>');d.children[0].style.background=q.kleur;d.lastChild.innerHTML=extra||'';return d;}   // extra: eigen html, nooit een zelfgekozen naam
const mijn=(band,boost)=>B.stoel.map((id,j)=>({code:id,stuk:B.stuk[j],naam:ALLES[id].naam,band:band[j],boost:boost[j],bat:eigenF().id,ploeg:pitPloeg(),k:Object.assign({},autoStats(),punten(ALLES[id]))}));
const eigenF=()=>BATTERIJFUNCTIES[ALLES[B.zit.batterij].f];   // de functie van de gemonteerde batterij
const rondetijd=t=>{const s=t*5.4,m=Math.floor(s/60),q=(s-m*60).toFixed(3);return m+':'+(q.length<6?'0':'')+q.replace('.',',');};
function vel(kop,html,knoppen){const v=$('vel').firstElementChild;v.innerHTML='<h2>'+kop+'</h2><div class="inhoud">'+html+'</div>';const k=el('<div class="knoppen"></div>');knoppen.forEach(b=>k.appendChild(b));v.appendChild(k);$('vel').hidden=false;schuif(v.children[1]);return v;}
const dicht_=()=>{$('vel').hidden=true;kijkTerug();};
/* Boosts. De raad komt van boostWinst (regels.js), dus uit dezelfde getallen als de race. n: raceNu() */
const boostK=j=>Object.assign({},autoStats(),punten(ALLES[B.stoel[j]])),komma=(x,d)=>x.toFixed(d).replace('.',',');
const boostBest=(n,j)=>['tempo','snel','bocht'].sort((a,b)=>boostWinst(n.baan,boostK(j),b)-boostWinst(n.baan,boostK(j),a))[0];
function boostTekst(b,k,n){   // wat hij deze rijder oplevert, in één regel
  if(n.sprint&&(b==='pit'||b==='banden'))return'Niet nodig in een sprint';const w=boostWinst(n.baan,k,b,pitPloeg()),d=BOOSTS[b].doet;
  if(b==='pit')return w<.05?'Je pitstops zijn al zo kort als het kan':d+': '+komma(w,1)+' seconden sneller';
  if(b==='banden')return d+', dus Vol gas kan veel langer';
  return d+(w?': ongeveer '+komma(w,1)+' s per ronde':'');
}
function boostDoek(b,vaag){const c=doek(224,140);c.className='boostplaat';if(vaag)c.style.opacity=.45;return zetPlaat(c,BOOSTS[b]);}
function kiesBoost(j,n,klaar){
  const k=boostK(j),best=boostBest(n,j),voor=ALLES[B.stoel[j]].naam.split(' ')[0],kies=b=>{keusBoost[j]=b;dicht_();klaar();};
  const v=vel('Boost voor '+voor,'<p style="margin-bottom:8px">Hij werkt de hele race en is daarna op. Bij elke boost staat wat hij '+voor+' op dit circuit oplevert.</p>',[knop(keusBoost[j]?'Geen boost':'Zonder boost',()=>{KLANK.tik();kies(null);},'zacht')]),h=v.querySelector('.inhoud');
  const teller=b=>(B.boost[b]||0)-(keusBoost[1-j]===b?1:0);
  [best].concat(Object.keys(BOOSTS).filter(b=>b!==best)).forEach(b=>{const heb=teller(b)>0,q=el('<button class="boostkeus'+(keusBoost[j]===b?' aan':'')+'"><span class="g">'+(b===best?'<em>Beste keuze hier</em>':'')+'<b>'+BOOSTS[b].naam+'</b><small>'+boostTekst(b,k,n)+'</small></span><i>'+(heb?'×'+teller(b):euro(boostPrijs(b)))+'</i></button>');
    q.insertBefore(boostDoek(b),q.firstChild);q.setAttribute('aria-label',BOOSTS[b].naam+(heb?', je hebt er '+teller(b):', kopen voor '+euro(boostPrijs(b))));
    q.onclick=()=>{if(heb)KLANK.tik();else{if(B.munten<boostPrijs(b)){q.querySelector('small').textContent='Je hebt hiervoor te weinig geld';KLANK.tik();return;}if(!koopt(boostPrijs(b)))return;B.boost[b]=(B.boost[b]||0)+1;bewaar();}kies(b);};h.appendChild(q);});
}
function boostVel(b){   // één boost van dichtbij, in de winkel
  const x=BOOSTS[b],n=B.boost[b]||0,v=vel(x.naam,'<div class="helmdoos"></div><p style="margin:0 0 8px"><b>'+x.doet+'</b>, één hele race lang, voor één rijder. '+(n?'Je hebt er <b>'+n+'</b>.':'Je hebt er nog geen.')+'</p><p class="wanneer ja"><b>Wanneer wel?</b>'+x.goed+'</p><p class="wanneer nee"><b>Wanneer niet?</b>'+x.niet+'</p><p>Je kiest hem vlak voor de start, bij je banden.</p>',[knop('Sluiten',dicht_,'zacht'),knop('Kopen '+euro(boostPrijs(b)),()=>{if(!koopt(boostPrijs(b)))return;B.boost[b]=(B.boost[b]||0)+1;bewaar();toonHub(null,1);boostVel(b);})]);
  groteHelm(v.querySelector('.helmdoos'),x);
}

/* ---------- garage en rijders ---------- */
const waarRijdt=x=>{const t=teamVan(x);return t>0?'Rijdt bij '+TEAMS[t].naam:'';};
const totaalRij=k=>'<div class="minsom">Totaal<b>'+som(k)+'</b></div>';
const miniKort=x=>{const k=punten(x,1);return'<div class="minik">'+RIJDSTATS.map(s=>'<span>'+KORT[s].slice(0,s==='inhalen'?5:s==='verdedigen'?5:9)+(s==='inhalen'||s==='verdedigen'?'.':'')+'<b>'+Math.round(k[s])+'</b></span>').join('')+'</div>'+totaalRij(k);};
function kaartje(x,klein){
  const n=niv(x),op=x.soort==='rijder'?!x.oud:open(x),rij_=x.soort==='rijder';
  const d=el('<button class="ding'+(gebruikt(x)?' aan':'')+(n||op?'':' dicht')+'">'+x.naam+(x.f?'<small class="functie">'+BATTERIJFUNCTIES[x.f].naam+'</small>':'')+(klein?'':(x.f?'<small>'+BATTERIJFUNCTIES[x.f].kort+'</small>':'')+'<small class="r'+x.graad+'">'+GRAAD[x.graad].naam+(n?' · '+nivNaam(x):'')+'</small>'+
    (n?'<div class="kbalk'+(magUp(x)?' vol':'')+'"><i style="width:'+Math.min(100,kaarten(x)/nodig(x)*100)+'%"></i><span>'+kaarten(x)+'/'+nodig(x)+(magUp(x)?' ▲':'')+'</span></div>'+(rij_?totaalRij(punten(x)):''):(rij_&&!n?'<small>'+waarRijdt(x)+'</small>'+miniKort(x):'')+'<span class="prijs">'+euro(koopPrijs(x))+(op?'':'<small>vanaf klasse '+x.van+'</small>')+'</span>'))+'</button>');
  d.insertBefore(zetPlaat(licht?doek(200,125):doek(320,200),x),d.firstChild);d.onclick=()=>{KLANK.tik();detail(x);};return d;
}
let slot='motor';
function tabGarage(r){
  const info=el('<div class="vak"></div>'),toonInfo=()=>{const x=ALLES[B.stoel[kijkAuto]];info.innerHTML='<div class="rij"><h3 class="g" style="margin:0">Rijder</h3><b>'+som(punten(x))+' punten</b></div>'+mini(punten(x),rijderMax());
    const k=el('<div class="rij knopjes"></div>');k.appendChild(knop('Andere rijder',()=>{KLANK.tik();wisselRijder(kijkAuto);},'zacht g'));k.appendChild(knop('Kleur',()=>{KLANK.tik();const h=r.querySelector('#kleuren');r.scrollTop+=h.getBoundingClientRect().top-r.getBoundingClientRect().top;},'zacht g'));info.appendChild(k);};
  kijkplek(r,{wissel:toonInfo});toonInfo();r.appendChild(info);r.appendChild(pitKaart());
  const a=autoStats(),v=el('<div class="vak"><div class="rij"><h3 class="g" style="margin:0">Auto</h3><b>'+som(a)+' punten</b></div>'+AUTOSTATS.map(s=>ststaaf(s,a[s],Math.max(MAXS[s],a[s]*1.05))).join('')+'<p class="klein">Je twee auto’s rijden met dezelfde onderdelen.</p></div>');r.appendChild(v);
  const s=el('<div class="slots"></div>');for(const q of SLOTS){const x=ALLES[B.zit[q.id]],b=kaartje(x,1);b.className='ding'+(slot===q.id?' aan':'');while(b.children.length>1)b.removeChild(b.lastChild);b.lastChild.textContent=q.kort||q.naam;if(DELEN.some(d=>d.slot===q.id&&wijsUp(d)))b.appendChild(el('<span class="stip" style="right:4px">▲</span>'));b.onclick=()=>{slot=q.id;KLANK.tik();toonHub('garage',1);if(slot==='batterij')SITE_UITLEG(['batterij']);};s.appendChild(b);}r.appendChild(s);
  r.appendChild(el('<h3>'+SLOTS.find(q=>q.id===slot).naam+'</h3>'));const g=el('<div class="rooster"></div>');DELEN.filter(d=>d.slot===slot).sort((a,b)=>a.van-b.van||a.graad-b.graad).forEach(d=>g.appendChild(kaartje(d)));if(slot==='batterij')r.appendChild(el('<p>Elke batterij werkt anders in de race. Tik erop om te lezen wat ze doet.</p>'));r.appendChild(g);
  r.appendChild(el('<h3 id="kleuren">Kleuren</h3>'));{const b=knop('Kleur je auto',()=>{KLANK.tik();openVerf((ja,l)=>{if(ja){B.schets=l;kleurNu='schets';bewaar();}toonHub('garage',1);if(ja)koopOntwerp();},kleurKijk.lak());});b.style.cssText='width:100%;margin-bottom:12px';r.appendChild(b);r.appendChild(el('<p>Maak je eigen ontwerp, vanaf de kleur die je hieronder ziet. Proberen is gratis, kopen kost '+euro(EIGENPRIJS)+'. Je geeft het een naam en het krijgt een eigen vakje.</p>'));}kleurKiezer(r);
}
/* Eén auto waarop je door de kleuren bladert. Je ziet elke kleur meteen op de auto, en betaalt pas als je op de koopknop tikt.
   Er is maar één 3D-beeld: kijkPlaats (team.js) zet het hier neer zodra je naar beneden schuift, en weer bovenaan als je teruggaat. Klassiek krijgt een lichte tekening. */
let kleurNu=null,kleurKijk=null;   // kleurNu: de kleur die je bekijkt
function kleurKiezer(r){
  const L=KLEUREN.concat(ontwerpen(),goedeLak(B.schets,'schets','Nieuw ontwerp')||[]),pijl=z=>'<button class="pijl p'+z+'" aria-label="'+(z?'Volgende':'Vorige')+' kleur"><svg viewBox="0 0 24 24"><path d="'+(z?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg></button>';
  let n=L.findIndex(q=>q.id===kleurNu);if(n<0)n=Math.max(0,L.findIndex(q=>q.id===B.kleur));
  const v=el('<div class="kijk kleurkijk"><div class="kijkdoos"></div>'+pijl(0)+pijl(1)+'<div class="kijknaam"><div><b></b><small></small></div></div></div>'),st=el('<div class="kleurstippen"></div>'),doos=v.firstChild,kn=knop('',()=>kies());kn.style.cssText='width:100%;margin-bottom:12px';
  const heb=q=>q.id!=='schets'&&(!KLEUREN.includes(q)||B.kleuren.indexOf(q.id)>=0),nm=knop('Naam wijzigen',()=>{KLANK.tik();noemOntwerp(L[n]);},'zacht');nm.style.cssText='width:100%;margin-bottom:12px';
  const plat=()=>{doos.innerHTML='';const c=doek(720,400),g=c.getContext('2d');g.fillStyle='#1a2240';g.fillRect(0,0,720,400);g.fillStyle=L[n].a;g.fillRect(0,0,720,8);g.translate(360,180);g.scale(5.4,5.4);tekenAuto(g,L[n],{fijn:true,band:SOORT.Z.kleur,helm:ALLES[B.stoel[kijkAuto]].h,nr:nummer(B.stoel[kijkAuto])});doos.appendChild(c);};
  const bij=()=>{const q=L[n],h=heb(q),aan=B.kleur===q.id;kleurNu=q.id;v.querySelector('b').textContent=q.naam;v.querySelector('small').textContent='Kleur '+(n+1)+' van '+L.length+(aan?' · op je auto':h?' · van jou':q.id==='schets'?' · nog niet gekocht':'');
    kn.innerHTML=aan?'Op je auto':h?'Zet op mijn auto':'Kopen '+euro(q.prijs||EIGENPRIJS);nm.hidden=!h||KLEUREN.includes(q);kn.className=aan||h?'zacht':'groot';kn.disabled=aan;kn.style.opacity=aan?.6:1;
    for(let i=0;i<L.length;i++){st.children[i].className=(i===n?'aan ':'')+(L[i].id==='schets'?'schets':'');st.children[i].setAttribute('aria-pressed',i===n);}};
  const naar=i=>{n=(i+L.length)%L.length;KLANK.tik();bij();if(kleurKijk.drie())Showroom.verf(L[n]);else if(licht||DRIE.kapot)plat();};
  const kies=()=>{const q=L[n];if(B.kleur===q.id)return;if(q.id==='schets')return koopOntwerp();if(!heb(q)){if(!koopt(q.prijs))return;B.kleuren.push(q.id);}else KLANK.tik();B.kleur=q.id;bewaar();stippen();bij();if(licht||DRIE.kapot){const t=r.querySelector('.kijk');if(t&&t.toon)t.toon();}else Showroom.eigen();};
  L.forEach((q,i)=>{const b=el('<button aria-label="'+q.naam+'"><i style="background:linear-gradient(135deg,'+q.a+' 50%,'+q.b+' 50%)"></i></button>');b.onclick=()=>naar(i);st.appendChild(b);});
  [0,1].forEach(z=>{v.children[1+z].onclick=()=>naar(n+(z?1:-1));});
  kleurKijk={doos,lak:()=>L[n],drie:()=>!licht&&!!DRIE.cv&&DRIE.cv.parentNode===doos};doos.plat_=plat;if(licht||DRIE.kapot)plat();bij();r.appendChild(v);r.appendChild(st);r.appendChild(kn);r.appendChild(nm);
}
/* Een eigen ontwerp kopen: naam kiezen en betalen. Wie te weinig geld heeft, houdt het ontwerp als schets bij de kleuren. */
function ontwerpVel(kop,q,naam,onder,knoppen){
  const v=vel(kop,'<canvas width="640" height="260" style="width:100%;max-width:320px;display:block;margin:0 auto 10px"></canvas>'+(knoppen.length>1?'<input class="naamveld" type="text" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Naam van je ontwerp">':'')+'<p>'+onder+'</p>',knoppen),g=v.querySelector('canvas').getContext('2d'),i=v.querySelector('input');
  g.translate(320,130);g.scale(5.4,5.4);tekenAuto(g,q,{fijn:true,band:SOORT.Z.kleur,helm:ALLES[B.stoel[0]].h,nr:nummer(B.stoel[0])});if(i)naamVeld(i,naam.t,t=>{naam.t=t;});
}
function koopOntwerp(){
  const q=goedeLak(B.schets,'schets','');if(!q)return;const kort=EIGENPRIJS-B.munten,naam={t:'Ontwerp '+(B.eigen.length+1)};
  if(kort>0)return ontwerpVel('Je nieuwe ontwerp',q,naam,'Je hebt nog '+euro(kort)+' nodig om dit te kopen. Het blijft bij je kleuren staan tot je genoeg hebt, of tot je een ander ontwerp maakt.',[knop('Oké',dicht_)]);
  ontwerpVel('Geef het een naam',q,naam,'Hoogstens 14 tekens. Het komt meteen op je auto.',[knop('Later',dicht_,'zacht'),knop('Kopen '+euro(EIGENPRIJS),()=>{if(!B.schets||!koopt(EIGENPRIJS))return;B.eigen.push(Object.assign({},B.schets,{naam:schoneNaam(naam.t)||'Ontwerp '+(B.eigen.length+1)}));B.schets=null;B.kleur=kleurNu='e'+B.eigen.length;bewaar();dicht_();toonHub('garage',1);})]);
}
function noemOntwerp(q){
  const naam={t:q.naam};ontwerpVel('Naam wijzigen',q,naam,'Hoogstens 14 tekens.',[knop('Toch niet',dicht_,'zacht'),knop('Bewaren',()=>{const l=q.id==='eigen'?B.lak:B.eigen[+q.id.slice(1)-1];l.naam=schoneNaam(naam.t)||q.naam;bewaar();KLANK.tik();dicht_();toonHub('garage',1);})]);
}
/* Het verfscherm van verf.js: vult het hele scherm. Bij een nieuw team komen je kleuren in B.lak; met begin erbij krijgt na() enkel het ontwerp. */
function openVerf(na,begin,rijder){
  const h=$('verf');if(!window.Verf||!Verf.open)return;kijkWeg();h.innerHTML='';h.hidden=false;
  Verf.open(h,(ja,l)=>{h.hidden=true;h.innerHTML='';na(ja,l);},begin,rijder);
}
function tabRijders(r){
  const g=el('<div class="rijders2"></div>');B.stoel.forEach((id,j)=>g.appendChild(rijderKaart(ALLES[id],j)));r.appendChild(g);
  r.appendChild(el('<p>Je rijders krijgen na elke race trainingspunten: hoe beter de uitslag, hoe meer. Tik op Trainen om ze te verdelen.</p>'));
  const eigen=RIJDERS.filter(x=>niv(x)&&B.stoel.indexOf(x.id)<0);if(eigen.length){r.appendChild(el('<h3>Reserverijders</h3>'));r.appendChild(el('<p>Een reserve kost niets en je mag er zoveel hebben als je wilt. Heb je iemand niet meer nodig, tik dan op de rijder om te verkopen.</p>'));const e=el('<div class="rooster"></div>');eigen.forEach(x=>e.appendChild(kaartje(x)));r.appendChild(e);SITE_UITLEG(['verkopen']);}
  r.appendChild(el('<h3>Rijdersmarkt</h3>'));const m=el('<div class="rooster"></div>');RIJDERS.filter(teKoop).sort((a,b)=>a.prijs-b.prijs).forEach(x=>m.appendChild(kaartje(x)));r.appendChild(el('<p>Je mag iedereen kopen, als je genoeg gespaard hebt. Bij zijn oude team rijdt dan een invaller.</p>'));r.appendChild(m);
}
function tekort(p){vel('Te weinig geld','<p>Je hebt nog '+euro(p-B.munten)+' nodig. Geld verdien je met races, doelen en koffers.</p>',[knop('Oké',dicht_)]);}
function koopt(p){const n=performance.now();if(n-tikRem<400)return false;if(B.munten<p){tekort(p);return false;}tikRem=n;geld(-p);KLANK.koop();bewaar();return true;}
const bandWoord=b=>{const n=Math.round(rondenExtra(b)*2)/2;return n>0?'Banden sparen: doet ongeveer <b>'+String(n).replace('.',',')+(n>1?' ronden':' ronde')+' langer</b> met een set dan een beginner.':'Banden sparen: nog een beginner. Train Banden om langer met een set te doen.';};
function detail(x){
  const n=niv(x),k=punten(x,n||1),r=x.soort==='rijder',nu=r?null:punten(ALLES[B.zit[x.slot]]),st=r?RIJDSTATS:AUTOSTATS.filter(s=>x.k[s]||nu[s]),kn=[],ku=kostUp(x);
  const na=n?punten(x,n+1):null,zit=gebruikt(x);
  let h=(r||!licht?'<div class="helmdoos"></div>':'<canvas width="640" height="400" style="width:170px;height:106px;display:block;margin:8px auto;border-radius:10px"></canvas>')+'<div style="text-align:center;font-weight:600;font-size:15px" class="r'+x.graad+'">'+GRAAD[x.graad].naam+(n?' · '+nivNaam(x)+(n<topNiv(x)?' van '+topNiv(x):''):'')+'</div>';
  if(x.f)h+='<p class="functievak"><b>'+BATTERIJFUNCTIES[x.f].naam+'</b><br>'+BATTERIJFUNCTIES[x.f].tekst+(zit?'':'<br><small>Nu op je auto: '+eigenF().naam.toLowerCase()+'.</small>')+'</p>';
  h+=st.map(s=>ststaaf(s,k[s]||0,r?Math.max(rijderMax(),som(k)/6*1.6):Math.max(MAXS[s]/(s==='modus'?1:2.6),(k[s]||0)*1.05),zit||r?undefined:nu[s]||0)).join('');
  if(!zit&&!r)h+='<p style="font-size:13px;margin-top:4px">Groen en rood: vergeleken met wat er nu op je auto zit.</p>';
  if(na)h+='<p>Kaarten: <b>'+kaarten(x)+'/'+nodig(x)+'</b>. '+(isTop(x)?'Als ':'Op ')+nivNaam(x,n+1)+': '+Object.keys(na).map(s=>STATS[s][0].toLowerCase()+' '+(isTop(x)?String(Math.round(na[s]*10)/10).replace('.',','):Math.round(na[s]))).join(', ')+'.</p>';
  if(r)h+='<div class="minsom groot_">Totaal<b>'+som(k)+' punten</b></div><p>'+bandWoord(k.banden)+'</p>';
  if(!n)h+='<p>'+(r?(teamVan(x)>0?waarRijdt(x)+'. Koop je hem, dan rijdt daar een invaller. ':'')+(B.munten<koopPrijs(x)?'Je spaart nog '+euro(koopPrijs(x)-B.munten)+'. ':'')+(r&&B.verkocht[x.id]?'Je verkocht deze rijder eerder. Terugkopen kan enkel hier, en dan begint hij weer op niveau 1.':open(x)?'Je kunt hem ook in een koffer vinden.':'Vanaf klasse '+x.van+' zit hij ook in koffers.'):open(x)?'Koop dit onderdeel nu, of vind het in een koffer.':'Komt vrij vanaf klasse '+x.van+'.')+'</p>';
  kn.push(knop('Sluiten',dicht_,'zacht'));
  if(teKoop(x))kn.push(knop(euro(koopPrijs(x)),()=>{if(!koopt(koopPrijs(x)))return;geefKaart(x,1);if(r&&window.Feest)Feest.gekocht(x);if(!r)B.zit[x.slot]=vraagBeter(x);toonHub(null,1);detail(x);}));
  if(n&&!zit)kn.push(knop(r?'In de auto':'Monteren',()=>{if(!r){B.zit[x.slot]=x.id;KLANK.pit();toonHub(null,1);return;}
    vel('Wie maakt plaats?','<p>Kies wie '+x.naam+' vervangt.</p>',B.stoel.map((id,j)=>knop(ALLES[id].naam.split(' ')[0],()=>{B.stoel[j]=x.id;KLANK.koop();toonHub(null,1);},'zacht')));},'zacht'));
  if(n&&r)kn.push(knop('Helm',()=>{KLANK.tik();dicht_();helmScherm(x);},'zacht'));
  if(n&&r)kn.push(knop('Trainen',()=>{dicht_();trainScherm(x);}));
  if(magUp(x)&&!r)kn.push(knop('▲ '+euro(ku),()=>{if(!koopt(ku))return;verbeter(x);doel('up',1);toonHub(null,1);detail(x);}));
  const v=vel(x.naam,h,kn);if(magVerkoop(x)){const b=knop('Verkopen voor '+euro(verkoopPrijs(x)),()=>{KLANK.tik();vraagVerkoop(x);},'zacht');b.style.cssText='width:100%;margin:8px 0';const q=v.querySelector('.helmdoos').nextElementSibling;q.parentNode.insertBefore(b,q.nextSibling);}
  if(r)groteRijder(v.querySelector('.helmdoos'),x);else if(!licht)groteHelm(v.querySelector('.helmdoos'),x);else zetPlaat(v.querySelector('canvas'),x);
  if(n&&isTop(x))SITE_UITLEG(['meester']);
}
function vraagVerkoop(x){   // eerst tonen wat je krijgt en wat je kwijt bent
  const p=verkoopPrijs(x),t=trainSom(x),los=training(x).p,k=kaarten(x),weg=[nivNaam(x)].concat(t?t+(t===1?' training':' trainingen'):[],los?los+(los===1?' trainingspunt':' trainingspunten'):[],k?k+(k===1?' kaart':' kaarten'):[]),helm=eigenHelm(x),tm=teamVan(x);
  vel(x.naam+' verkopen?','<p><b>Je krijgt:</b> '+euro(p)+', de helft van '+(niv(x)>1?'de prijs en van wat de niveaus kosten':'de prijs')+'.</p><p><b>Je raakt kwijt:</b> '+weg.join(', ')+'.</p>'+(helm?'<p><b>Je houdt:</b> de eigen helm. Die mag gratis naar een andere rijder.</p>':'')+
    '<p>'+(x.oud?'<b>Let op: deze rijder uit een ouder spel is daarna nergens meer te koop.</b>':(tm>0?'De rijder gaat terug naar '+TEAMS[tm].naam+'. ':'')+'Terugkopen kan, voor '+euro(koopPrijs(x))+' en weer vanaf niveau 1.')+'</p>',
    [knop('Toch niet',()=>{KLANK.tik();detail(x);},'zacht'),knop('Verkopen',()=>{if(!verkoop(x))return;KLANK.koop();dicht_();toonHub(null,1);},'groot gevaar')]);
}
const vraagBeter=x=>som(punten(x))>som(punten(ALLES[B.zit[x.slot]]))?x.id:B.zit[x.slot];

/* ---------- winkel en koffers ---------- */
function kofferKaart(){const v=el('<div class="vak rij"><canvas width="180" height="138" style="width:90px;height:69px;flex:none"></canvas><div class="g"><b style="font-size:17px">'+KOFFERS[B.koffers[0]].naam+'</b><div style="font-size:14px;color:#cfd6ee">'+(B.koffers.length>1?'Er staan '+B.koffers.length+' koffers klaar':'Staat voor je klaar')+'</div></div></div>');{const q=v.firstChild.getContext('2d'),s=B.koffers[0];metFoto(0,()=>tekenKoffer(q,180,138,s,0));}const b=knop('Openen',()=>openKoffer(B.koffers.shift()));b.style.fontSize='15px';v.appendChild(b);return v;}
function tabWinkel(r){
  if(B.koffers.length)r.appendChild(kofferKaart());
  herstelWinkel(r);
  r.appendChild(el('<h3>Aanbod</h3>'));r.appendChild(el('<p>Kaarten om te verbeteren. Na elke race ligt er iets anders.</p>'));
  const g=el('<div class="rooster" style="grid-template-columns:repeat(3,1fr)"></div>');
  B.aanbod.forEach(a=>{const x=ALLES[a.id],b=kaartje(x,1);b.appendChild(el('<small>'+a.n+(a.n>1?' kaarten':' kaart')+'</small>'));b.appendChild(el('<span class="prijs">'+(a.op?'Gekocht':euro(a.prijs))+'</span>'));b.className='ding'+(a.op?' dicht':'');b.onclick=()=>{if(a.op||!koopt(a.prijs))return;geefKaart(x,a.n);a.op=1;toonHub('winkel',1);};g.appendChild(b);});r.appendChild(g);
  r.appendChild(el('<h3>Koffers</h3>'));const m=1+.12*(B.klasse-1);
  for(const s of['brons','zilver','goud']){const K=KOFFERS[s],p=Math.round(K.prijs*m/10)*10,v=el('<div class="vak rij"><canvas width="180" height="138" style="width:90px;height:69px;flex:none"></canvas><div class="g"><b style="font-size:17px">'+K.naam+'</b><div style="font-size:14px;color:#cfd6ee">'+K.s+' soorten kaarten'+(K.hoog?', minstens 1 zeldzaam':'')+(K.boost>=1?', met een boost':', soms een boost')+'</div></div></div>');metFoto(0,()=>tekenKoffer(v.firstChild.getContext('2d'),180,138,s,0));const b=knop(euro(p),()=>{if(koopt(p))openKoffer(s);});b.style.fontSize='16px';v.appendChild(b);r.appendChild(v);}
  r.appendChild(el('<h3>Boosts</h3>'));r.appendChild(el('<p>Een boost maakt één rijder een hele race lang beter in één ding. Tik erop om te zien wanneer je hem gebruikt.</p>'));
  const bg=el('<div class="rooster"></div>');for(const b in BOOSTS){const n=B.boost[b]||0,q=el('<button class="ding">'+BOOSTS[b].naam+'<small>'+BOOSTS[b].doet+'</small><span class="prijs">'+euro(boostPrijs(b))+'</span>'+(n?'<span class="aantal">×'+n+'</span>':'')+'</button>');q.insertBefore(zetPlaat(licht?doek(200,125):doek(320,200),BOOSTS[b]),q.firstChild);q.onclick=()=>{KLANK.tik();boostVel(b);};bg.appendChild(q);}r.appendChild(bg);
}
function openKoffer(soort,klaar){
  const k=$('koffer'),c=k.querySelector('canvas'),g=c.getContext('2d'),b=k.querySelector('.groot'),buit=$('buit');const inhoud=vulKoffer(soort);bewaar();   // de inhoud staat meteen op de rekening
  k.querySelector('h2').textContent=KOFFERS[soort].naam;buit.innerHTML='';c.hidden=false;let open=0;metFoto(0,()=>tekenKoffer(g,520,400,soort,open));b.textContent='Openen';k.className='';k.hidden=false;let fase=0;
  const h=k.querySelector('.kofferbeeld'),drie=!licht&&window.Helm3&&Helm3.toon(h,{soort:'koffer',k:soort,id:'koffer-'+soort});h.classList.toggle('groot3',!!drie);   // de echte 3D-koffer; de foto staat er tot hij klaar is
  b.onclick=()=>{
    if(fase===1)return;if(fase===2){k.hidden=true;toonGeld();if(klaar)klaar();else toonHub(null,1);return;}
    fase=1;KLANK.open();const t0=performance.now();(function f(){const t=licht?1:Math.min(1,(performance.now()-t0)/(drie?800:450));open=1-Math.pow(1-t,3);if(drie)Helm3.open(open);tekenKoffer(g,520,400,soort,open);if(t<1)return requestAnimationFrame(f);
      inhoud.forEach((i,n)=>{let d;if(i.x){d=kaartje(i.x,1);d.appendChild(el('<small class="r'+i.x.graad+'">'+(i.nieuw?'Nieuw!':'+'+i.n+(i.n>1?' kaarten':' kaart'))+'</small>'));}
        else if(i.boost){d=el('<div class="ding">'+BOOSTS[i.boost].naam.replace(/(Rechtuit|Bochten|Banden|Turbo|Haaien)/,'$1\u00ad')+'<small>'+BOOSTS[i.boost].doet+'</small></div>');d.insertBefore(zetPlaat(licht?doek(200,125):doek(320,200),BOOSTS[i.boost]),d.firstChild);}
        else d=el('<div class="ding"><div style="height:55px;display:grid;place-items:center;font-size:34px"><span class="munt">€</span></div>'+euro(i.munt)+'<small>geld</small></div>');
        d.className='ding';d.onclick=null;d.style.animationDelay=n*.13+'s';buit.appendChild(d);});k.className='af';b.textContent='Mooi!';setTimeout(()=>{fase=2;},350);})();
  };
}

/* ---------- kampioenschap ---------- */
const topTekst=()=>'Dit is de hoogste klasse: hier rijd je voor de titel. Na een titel worden je tegenstanders iets sneller. Eindig je niet bij de beste '+TELWOORD[STIJGERS]+', dan worden ze iets trager.';
let standBlad=0;   // 0: de stand van dit seizoen, 1: je teampagina
function tabStand(r){
  const w=el('<div class="wissel"><button>Stand</button><button>Teampagina</button></div>');[0,1].forEach(i=>{const b=w.children[i];b.className=standBlad===i?'aan':'';b.onclick=()=>{if(standBlad===i)return;standBlad=i;KLANK.tik();toonHub('stand');$('hubrol').scrollTop=0;};});r.appendChild(w);
  if(standBlad)return teamPagina(r);
  const S=B.seizoen,t=el('<div class="vak"><h3 style="margin:0 0 6px">Teams, na '+S.race+' van 4 races</h3><div class="tabel"></div><p style="margin:8px 0 0">'+(inTop()?topTekst():'De beste '+TELWOORD[STIJGERS]+' teams gaan naar '+(B.klasse+1<TOPKLASSE?'klasse '+(B.klasse+1):'de topklasse')+'.')+(inTop()?'':B.vast>=WILDCARD?' Dit seizoen heb je een <b>wildcard</b>: je stijgt in elk geval.':B.vast?' Je kreeg extra geld en je tegenstanders rijden dit seizoen iets trager.':'')+'</p></div>');
  teamStand().forEach((q,n)=>{const d=el('<div class="'+(q.i?'':'mij')+(n===STIJGERS-1?' grens':'')+'"><i style="background:'+(q.i?TEAMS[q.i].a:lak().a)+'"></i><em>'+(n+1)+'</em><span>'+esc(q.naam)+'</span><b>'+q.p+'</b></div>');t.children[1].appendChild(d);});r.appendChild(t);
  const v=el('<div class="vak"><h3 style="margin:0 0 6px">Rijders</h3><div class="tabel"></div></div>');rijderStand().forEach((q,n)=>v.lastChild.appendChild(el('<div class="'+(q.mij?'mij':'')+'"><i style="background:'+q.kleur+'"></i><em>'+(n+1)+'</em><span>'+q.naam+'</span><b>'+q.p+'</b></div>')));r.appendChild(v);
  const k=el('<div class="vak"><h3 style="margin:0 0 6px">Kalender</h3><div class="tabel"></div></div>');S.k.forEach((i,n)=>k.lastChild.appendChild(el('<div class="'+(n===S.race?'mij':'')+'"><i style="background:'+(n<S.race?'#35a853':'#44517f')+'"></i><em>'+(n+1)+'</em><span>'+CIRCUITS[i].naam+', '+CIRCUITS[i].land+(n===S.sprint?' (sprint)':'')+'</span><b>'+(n<S.race?'✓':'')+'</b></div>')));r.appendChild(k);
}

/* ---------- na de race ---------- */
function naVrij(){   // een vrije race: enkel een klein loon
  const mij=R.cars.slice(0,2),best=Math.min(mij[0].eind,mij[1].eind),mu=mij.reduce((s,a)=>s+Math.round(LOON[a.eind-1]*maalK()*geldK()*VRIJLOON),0);const st=schadeNa(mij);geld(mu);bewaar();
  toonUitslag(best);$('loon').innerHTML='<span>Vrije race <b>+'+euro(mu)+'</b></span><span>Telt niet voor je seizoen</span>'+st;
  naPodium(best);$('volgende').onclick=()=>{$('klaar').hidden=true;vrijLijst();};
}
function naPodium(best){   // bij de eerste drie eerst het feest op het podium, dan de uitslag
  const uit=()=>{$('klaar').hidden=false;};if(best<=3&&window.Feest)Feest.podium(best,uit);else{uit();KLANK.fin();}
}
function toonUitslag(best){
  const U=R.uitslag,l=$('uitslag'),t0=U[0].totaal;$('klaarteam').textContent=teamNaam();Film.knop();$('klaarkop').textContent=best===1?'Gewonnen!':best<=3?'Podium!':'Finish: P'+best;l.innerHTML='';
  const s=R.snelste;$('klaartijden').innerHTML=(s?'<span class="snelst">Snelste ronde <b>'+s.a.code+' '+rondetijd(s.t)+'</b></span>':'')+R.cars.slice(0,2).filter(a=>a.best&&!(s&&s.a===a)).map(a=>'<span>'+a.code+' <b>'+rondetijd(a.best)+'</b></span>').join('');
  U.forEach((a,i)=>l.appendChild(naamRij(a.sl,i+1,a.uit?'Uit':a.straf?'+10 straf':i&&a.totaal-t0<200?'+'+(a.totaal-t0).toFixed(1).replace('.',','):'')));
}
function naRace(){
  if(vrij)return naVrij();
  const S=B.seizoen,U=R.uitslag,ptn=R.sprint?SPRINT:PUNTEN,m=maalK()*geldK()*(R.sprint?.65:1);let mu=0,pt=0;const mij=R.cars.slice(0,2),best=Math.min(mij[0].eind,mij[1].eind);
  telPunten(U,ptn);mij.forEach(a=>{pt+=a.uit?0:ptn[a.eind-1]||0;mu+=Math.round(LOON[a.eind-1]*m);});
  const inh=mij[0].ingehaald+mij[1].ingehaald,inhM=Math.round(inh*4*geldK()),sr=R.snelste&&R.snelste.a.mij?Math.round(25*geldK()):0,pod=mij.filter(a=>a.eind<4).length,top=mij.filter(a=>a.eind<11).length;geld(mu+inhM+sr);
  B.races++;if(best===1)B.winst++;B.podia+=pod;telRace(mij,ptn,inh,sr);doel('race',1);doel('inhaal',inh);doel('podium',pod);doel('top',top);doel('punten',pt);if(sr)doel('ronde',1);if((R.isRegen||R.natStart)&&pt>0)doel('nat',1);
  const tr=mij.map(a=>{const n=raceTraining(a);geefTraining(a.code,n);return ALLES[a.code].naam.split(' ')[0]+' <b>+'+n+'</b>';});
  const pp=pitSom()<3*PITTOP?pitPunten(mij):0;B.pit.p+=pp;
  const gr=S.kw&&S.kw.grid,sp=telSponsor({e:mij.map(a=>a.uit?99:a.eind),s:[0,1].map(j=>gr?gr.indexOf('#'+j)+1:24),i:inh,p:pt,r:sr>0});if(sp&&sp.ok)geld(sp.q.loon);
  const kof=kofferVoor(best);S.race++;S.kw=null;maakAanbod();
  const st=schadeNa(mij);let eind=null;
  if(S.race>=4)eind=sluitSeizoen();
  B.koffers.push(kof);bewaar();toonGeld();   // blijft liggen als je nu stopt
  toonUitslag(best);
  $('loon').innerHTML='<span>Prijzengeld <b>+'+euro(mu)+'</b></span>'+(inhM?'<span>'+inh+' ingehaald <b>+'+euro(inhM)+'</b></span>':'')+(sr?'<span>Snelste ronde <b>+'+euro(sr)+'</b></span>':'')+'<span>Punten <b>'+pt+'</b></span><span>Training: '+tr.join(', ')+'</span>'+(pp?'<span>Pitteam <b>+'+pp+'</b></span>':'')+sponsorLoon(sp)+(mij.some(a=>a.straf)?'<span>10 seconden straf: maar één soort band gebruikt</span>':'')+st;
  naPodium(best);
  $('volgende').onclick=()=>{$('klaar').hidden=true;tab='race';B.koffers.splice(B.koffers.lastIndexOf(kof),1);toonHub('race');openKoffer(kof,eind?()=>seizoenEinde(eind):()=>toonHub('race'));bewaar();};
}
const reeks=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
function nieuwIn(k){   // wat er in een klasse bijkomt
  const c=nieuweCircuits(k).map(i=>CIRCUITS[i].naam+' ('+CIRCUITS[i].land+')'),d=DELEN.filter(x=>x.van===k&&!niv(x)),b=d.filter(x=>x.f),r=RIJDERS.filter(x=>x.van===k&&!x.oud&&!niv(x));
  return(c.length?'<p>Nieuw op de kalender: <b>'+reeks(c)+'</b>.</p>':'')+b.map(x=>'<p>Nieuwe batterij: <b>'+x.naam+'</b>. '+BATTERIJFUNCTIES[x.f].kort+'.</p>').join('')+
    (d.length>b.length?'<p>Ook te koop: '+reeks(d.filter(x=>!x.f).map(x=>x.naam))+'.</p>':'')+(r.length?'<p>Vanaf nu ook in koffers: '+reeks(r.map(x=>x.naam))+'.</p>':'');
}
function seizoenEinde(e){   // een titel wordt eerst groot gevierd
  if((e.r===1||e.p===1)&&window.Feest)Feest.titel(e,()=>seizoenPaneel(e,true));else seizoenPaneel(e);
}
function seizoenPaneel(e,gevierd){
  toonHub('race');const op=e.op,rk=e.r===1,wat=(rk?[PRIJZEN[e.wk?0:2]]:[]).concat(e.p===1?[PRIJZEN[e.wk?1:3]]:[]);if(!gevierd)KLANK[op?'win':'fin']();
  const v=vel(rk&&e.p===1?'Dubbel kampioen!':rk&&e.wk?'Wereldkampioen!':rk||e.p===1?'Kampioen!':'Seizoen voorbij',(rk?'<p><b>'+ALLES[e.rc].naam+'</b> '+(e.wk?'is <b>wereldkampioen</b>!':'wint de <b>rijderstitel</b> van klasse '+(op?B.klasse-1:B.klasse)+'!')+'</p>':'')+(e.p===1?'<p>Je team wint de <b>constructeurstitel</b>'+(e.wk?' van de topklasse':'')+'!</p>':'')+'<p>'+esc(teamNaam())+' eindigde als <b>'+e.p+'e van '+TEAMS.length+'</b>.'+(op?(e.wild?' Je krijgt een <b>wildcard</b> omdat je zo lang volhield.':'')+' Je gaat naar '+(inTop()?'de <b>topklasse</b>, de hoogste van allemaal.':'<b>klasse '+B.klasse+'</b>: snellere tegenstanders en betere prijzen.'):e.top?(e.p===1?(B.reeks>1?' Dat is je <b>'+B.reeks+'e titel op rij</b> in de topklasse!':' Je wint de titel in de <b>topklasse</b>!'):''):' De beste '+TELWOORD[STIJGERS]+' teams gaan naar '+(B.klasse+1<TOPKLASSE?'de volgende klasse':'de topklasse')+'.')+'</p>'+
    (op?nieuwIn(B.klasse):e.top?'<p class="functievak">'+(e.dev?'Je krijgt <b>'+euro(e.dev)+' ontwikkelingsgeld</b>, en je tegenstanders rijden volgend seizoen iets trager.':e.p===1?'Je tegenstanders willen revanche: ze rijden volgend seizoen iets sneller.':'Volgend seizoen krijg je een nieuwe kans op de titel.')+'</p>':'<p class="functievak">Je krijgt <b>'+euro(e.dev)+' ontwikkelingsgeld</b> om je auto te verbeteren, en je tegenstanders rijden volgend seizoen iets trager.'+(B.vast>=WILDCARD?' Bovendien krijg je een <b>wildcard</b>: volgend seizoen stijg je in elk geval.':'')+'</p>')+'<div class="tabel" style="margin-top:10px">'+e.st.map((q,n)=>'<div class="'+(q.i?'':'mij')+(n===STIJGERS-1?' grens':'')+'"><i style="background:'+(q.i?TEAMS[q.i].a:lak().a)+'"></i><em>'+(n+1)+'</em><span>'+esc(q.naam)+'</span><b>'+q.p+'</b></div>').join('')+'</div><p>Prijs: '+euro(e.m)+' en een koffer.</p>',[knop('Verder',()=>{dicht_();if(B.koffers.length)openKoffer(B.koffers.pop());else toonHub('race');bewaar();})]);
  if(wat.length){const d=el('<div class="gewonnen"></div>');wat.forEach(x=>d.appendChild(bekerDoek(x,84)));const q=v.querySelector('.inhoud');q.insertBefore(d,q.firstChild);}
}

/* ---------- schuiven met de vinger: version.js houdt gewoon scrollen tegen ---------- */
const rollers=[];
addEventListener('pointermove',e=>{for(const r of rollers)r.beweeg(e);});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{for(const r of rollers)r.af(e);});
function schuif(rol){
  for(let i=rollers.length-1;i>=0;i--)if(!rollers[i].rol.isConnected)rollers.splice(i,1);
  let v=null,rem=false;   // rem: deze tik stopte een lijst die nog uitgleed, en kiest dus niets
  rol.addEventListener('click',e=>{if(rem){e.stopPropagation();e.preventDefault();}rem=false;},true);
  rol.addEventListener('pointerdown',e=>{rem=!!(v&&v.los&&Math.abs(v.s)>.05);if(e.pointerType!=='mouse')v={id:e.pointerId,y:e.clientY,t:e.timeStamp,s:0};});
  const beweeg=e=>{if(!v||v.los||e.pointerId!==v.id)return;const d=v.y-e.clientY,t=Math.max(1,e.timeStamp-v.t);rol.scrollTop+=d;v.s=v.s*.6+d/t*.4;v.y=e.clientY;v.t=e.timeStamp;};
  const af=e=>{if(!v||v.los||e.pointerId!==v.id)return;const q=v;q.los=true;if(e.timeStamp-q.t>80)q.s=0;let y=rol.scrollTop,l=performance.now();(function glij(){if(v!==q||!rol.isConnected)return;const n=performance.now(),d=Math.min(40,n-l);l=n;y+=q.s*d;q.s*=Math.pow(.997,d);rol.scrollTop=y;if(Math.abs(q.s)>.02)requestAnimationFrame(glij);else q.s=0;})();};
  rollers.push({rol,beweeg,af});
  rol.addEventListener('wheel',e=>{rol.scrollTop+=e.deltaY;});
}
schuif($('hubrol'));$('hubrol').addEventListener('scroll',()=>kijkPlaats());

/* ---------- de kop: een pijltje dat één scherm teruggaat, en een titel die altijd past ---------- */
const terugIn=()=>[].slice.call(document.querySelectorAll('#hub .groot,#hub .zacht')).filter(b=>b.textContent==='Terug'||b.textContent==='Toch niet')[0];   // op de vijf tabbladen is er geen
function kopBij(){
  const t=$('terugknop'),weg=!terugIn();if(t.hidden!==weg)t.hidden=weg;   // enkel bij een verandering, anders roept de waarnemer zichzelf eindeloos op
  const h=$('hubkop'),w=h.parentNode;w.style.fontSize='';for(let f=parseFloat(getComputedStyle(w).fontSize);f>11&&h.scrollWidth>h.clientWidth;f--)w.style.fontSize=f-1+'px';
}
$('terugknop').onclick=()=>{const b=terugIn();if(b)b.onclick();};
new MutationObserver(kopBij).observe($('hub'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});addEventListener('resize',kopBij);

/* ---------- begin ---------- */
$('go').onclick=()=>{KLANK.tik();if(B.team)toonHub('race');else maakTeam();};
$('stoppen').onclick=()=>{   // opgeven: de race telt niet, je mag ze opnieuw rijden
  $('paused').hidden=true;$('lampen').hidden=true;R=null;if(vrij)vrijLijst();else toonHub('race');};
function voorplaat(){   // het startscherm: in de mooie modus een beeld uit de 3D-race (voorplaat.webp), in de klassieke een tekening van drie auto's in Monaco (tot die klaar is, staat er een foto van: voorplaat-klassiek.webp)
  if(!licht)return;   // de foto staat al in index.html, zodat ze er meteen is
  const c=$('pic'),g=c.getContext('2d'),t=baanVan(CIRCUITS.findIndex(q=>q.id==='monaco')),z=2.7,b=c.width/z,h=c.height/z;let s=0,d=1e9;for(let i=0;i<t.N;i++){const e=Math.hypot(t.x[i]-590,t.y[i]-588);if(e<d){d=e;s=i*t.ds;}}
  const m=t.plek(s,0),vx=m.x-b*.5,vy=m.y-h*.42;g.drawImage(laag(t,[vx,vy,b,h],z),0,0);
  const auto=(ds,lat,l,o)=>{const p=t.plek(s+ds,lat),e=z*AUTO/100*1.7,x=(p.x-vx)*z,y=(p.y-vy)*z;g.save();g.translate(x+7,y+10);g.rotate(p.a);g.scale(e,e);g.fillStyle='rgba(0,0,0,.45)';schaduwAuto(g);g.restore();g.save();g.translate(x,y);g.rotate(p.a);g.scale(e,e);tekenAuto(g,l,Object.assign({fijn:true,a:p.a},o));g.restore();};
  auto(-60,7,teamLak(3),{helm:HELMEN[6],band:SOORT.H.kleur,nr:25});auto(-2,-9,teamLak(1),{helm:HELMEN[2],band:SOORT.M.kleur,nr:11});auto(50,8,lak(),{helm:ALLES[B.stoel[0]].h,band:SOORT.Z.kleur,nr:nummer(B.stoel[0]),stuur:.12});
}
voorplaat();requestAnimationFrame(beeld);
