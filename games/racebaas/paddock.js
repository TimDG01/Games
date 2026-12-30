// Racebaas: de paddock tussen de races: race voorbereiden, garage, rijders, winkel, kampioenschap, koffers.
const TABS=[['race','Race'],['garage','Garage'],['rijders','Rijders'],['winkel','Winkel'],['stand','Kampioen']];
let tab='race',keusBand=['M','M'],keusBoost=[null,null],prep=null,tikRem=0,vrijY=0;
const PREP={};   // de kwalificatie per race, zodat een vrije race die van je seizoen niet opnieuw laat rijden
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild;};
const knop=(t,f,k)=>{const b=document.createElement('button');b.className=k||'groot';b.innerHTML=t;b.onclick=f;return b;};
const munt='<span class="munt"></span>';
function tabIcoon(g,id){g.scale(52/24,52/24);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=2;g.lineCap='round';g.lineJoin='round';g.beginPath();
  if(id==='race'){g.moveTo(5,21);g.lineTo(5,3);g.stroke();for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)g.fillRect(6+i*3.6,4+j*3.4,3.6,3.4);g.strokeRect(6,4,14.4,10.2);}
  if(id==='garage'){g.arc(12,12,5.5,0,TAU);g.lineWidth=3.4;g.stroke();for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(12+Math.cos(a)*7,12+Math.sin(a)*7);g.lineTo(12+Math.cos(a)*9.6,12+Math.sin(a)*9.6);g.stroke();}}
  if(id==='rijders'){g.moveTo(4,14);g.bezierCurveTo(3,2,20,1,21,12);g.lineTo(21,17);g.lineTo(17,20);g.lineTo(6,20);g.closePath();g.stroke();g.fillRect(12,9,9,4.5);}
  if(id==='winkel'){g.moveTo(3,8);g.lineTo(21,8);g.lineTo(19.5,20);g.lineTo(4.5,20);g.closePath();g.stroke();g.beginPath();g.moveTo(8,8);g.bezierCurveTo(8,1,16,1,16,8);g.stroke();}
  if(id==='stand'){g.moveTo(7,4);g.lineTo(17,4);g.lineTo(17,9);g.bezierCurveTo(17,15,7,15,7,9);g.closePath();g.fill();g.beginPath();g.moveTo(12,14);g.lineTo(12,19);g.moveTo(8,20);g.lineTo(16,20);g.moveTo(7,6);g.bezierCurveTo(2,6,3,11,8,11);g.moveTo(17,6);g.bezierCurveTo(22,6,21,11,16,11);g.stroke();}}
for(const[id,naam]of TABS){const b=el('<button><canvas width="52" height="52"></canvas>'+naam+'<span class="stip" hidden></span></button>');tabIcoon(b.firstChild.getContext('2d'),id);b.dataset.id=id;b.onclick=()=>{KLANK.tik();toonHub(id);};$('tabs').appendChild(b);}
function stippen(){const n={garage:DELEN.filter(magUp).filter(x=>B.munten>=kostUp(x)).length,rijders:RIJDERS.filter(x=>magUp(x)&&B.munten>=kostUp(x)||B.stoel.indexOf(x.id)>=0&&kanTrain(x)).length,winkel:B.koffers.length};
  for(const b of $('tabs').children){const s=b.lastChild,k=n[b.dataset.id]||0;s.hidden=!k;s.textContent=k;b.classList.toggle('aan',b.dataset.id===tab);}}
function toonHub(id,houd){
  const vers=id&&id!==tab;tab=id||tab;state='hub';R=null;vrij=null;$('start').hidden=true;$('klaar').hidden=true;$('hub').hidden=false;$('vel').hidden=true;
  if(!B.seizoen)nieuwSeizoen();if(!B.aanbod)maakAanbod();vulDoelen();bewaar();toonGeld();
  if(tab!=='race'&&tab!=='garage')kijkWeg();$('hubteam').textContent=teamNaam();
  const r=$('hubrol'),y=r.scrollTop;r.innerHTML='';$('hubkop').textContent={race:'Klasse '+B.klasse,garage:'Garage',rijders:'Rijders',winkel:'Winkel',stand:'Kampioenschap'}[tab];
  ({race:tabRace,garage:tabGarage,rijders:tabRijders,winkel:tabWinkel,stand:tabStand})[tab](r);r.scrollTop=vers?0:houd||!id?y:0;stippen();
}
const ststaaf=(s,v,max,oud)=>'<div class="stat"><span>'+STATS[s][0]+'</span><div><i style="width:'+Math.min(100,v/max*100)+'%"></i></div><b>'+Math.round(v)+(oud!==undefined&&Math.round(v)!==Math.round(oud)?' <span class="'+(v>oud?'op':'neer')+'" style="width:auto">'+(v>oud?'+':'−')+Math.abs(Math.round(v)-Math.round(oud))+'</span>':'')+'</b></div>';
const MAXS={snel:60,bocht:95,kracht:55,pit:60,modus:38};

/* ---------- race ---------- */
function weerVan(){const S=B.seizoen,v=vrij;return()=>zaad(v?v.zaad:S.zaad+S.race*977);}
function kans(c){return Math.round(c.regen*100);}
function tabRace(r){
  const S=B.seizoen,c=CIRCUITS[S.k[S.race]],T0=baanVan(S.k[S.race]),sprint=S.race===S.sprint;
  if(B.koffers.length)r.appendChild(kofferKaart());
  const v=el('<div class="vak"><div class="rij"><div class="g"><h3 style="margin:0 0 2px">Race '+(S.race+1)+' van 4'+(sprint?' · Sprint':'')+'</h3><div class="baannaam'+(c.naam.split(/[ -]/).some(w=>w.length>9)?' lang':'')+'">'+c.naam+'</div><p style="margin:0 0 8px">'+c.land+'</p>'+
    '<span class="chip">'+rondenVan(c,sprint)+' ronden</span><span class="chip">Regen '+kans(c)+'%</span><span class="chip">C'+(c.banden[0]+1)+' C'+(c.banden[1]+1)+' C'+(c.banden[2]+1)+'</span></div><canvas width="260" height="240" style="width:130px;height:120px;flex:none"></canvas></div>'+
    '<p style="margin:4px 0 0">Hier telt extra: <b>'+{snel:'Snelheid',bocht:'Bochten',kracht:'Krachtbron',pit:'Pitstop'}[c.deel]+'</b> van je auto en <b>'+STATS[c.rijder][0]+'</b> van je rijders.'+(sprint?' Een sprint is kort: geen verplichte pitstop en minder punten.':'')+'</p></div>');
  plattegrond(v.querySelector('canvas'),T0);r.appendChild(v);
  kijkplek(r,{klein:1});
  const b=knop('Naar de race',()=>voorbereiden());b.style.width='100%';b.style.marginBottom='13px';r.appendChild(b);
  const vb=knop('Vrije race',()=>{KLANK.tik();vrijLijst();},'zacht');vb.style.cssText='width:100%;margin-bottom:14px';r.appendChild(vb);
  const d=el('<div class="vak"><h3 style="margin:0 0 6px">Doelen</h3></div>');
  B.doelen.forEach((q,i)=>{const s=DOELEN.find(x=>x.id===q.id),af=q.nu>=q.n,e=el('<div class="rij" style="margin-top:9px"><div class="g"><div style="font-size:15px;font-weight:600">'+s.t(q.n)+'</div><div class="kbalk'+(af?' vol':'')+'"><i style="width:'+q.nu/q.n*100+'%"></i><span>'+q.nu+'/'+q.n+'</span></div></div></div>');
    const k=knop(munt+q.loon,()=>{if(!af)return;geld(q.loon);B.laatsteDoel=q.id;B.doelen.splice(i,1);KLANK.koop();toonHub('race',1);},af?'groot':'zacht');k.style.cssText='font-size:15px;padding:10px 12px;'+(af?'':'opacity:.7');e.appendChild(k);d.appendChild(e);});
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
  g.save();g.translate(w/2,h/2);g.scale(z,z);tekenAuto(g,k,{helm:ALLES[id].h,fijn:true,band:SOORT.Z.kleur,nr:nummer(id),cam:j?'#ffe14a':'#14161c',a:0});g.restore();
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
  r.appendChild(el('<p>Kies een circuit en rijd er meteen. Je verdient een beetje munten, maar geen punten en geen koffer. Je seizoen blijft staan waar het staat.</p>'));
  const g=el('<div class="rooster"></div>');r.appendChild(g);
  CIRCUITS.forEach((c,i)=>{const b=el('<button class="ding"><canvas width="240" height="150"></canvas>'+c.naam+'<small>'+c.land+' · '+c.ronden+' ronden</small></button>');lijntje(b.firstChild,i);
    b.onclick=()=>{KLANK.tik();vrijY=r.scrollTop;vrij={i,zaad:Math.floor(rnd()*1e9)};voorbereiden();};g.appendChild(b);});
  r.scrollTop=vrijY;
}
function voorbereiden(){
  kijkWeg();
  const S=B.seizoen,i=vrij?vrij.i:S.k[S.race],c=CIRCUITS[i],sprint=!vrij&&S.race===S.sprint,baan=baanVan(i),sl=(vrij?'vrij'+vrij.i+'|'+vrij.zaad:S.zaad+'|'+S.race)+'|'+B.stoel;
  if(!prep||prep.sl!==sl){   // de kwalificatie wordt één keer gereden en blijft dan staan
    prep=PREP[sl];
    if(!prep){const q=maakRace({baan,klasse:B.klasse,sprint,mijn:mijn(['M','M'],[null,null]),weer:weerVan()()});prep=PREP[sl]={sl,grid:q.volg.map(a=>a.code),tijd:{},nat:q.nat,bui:q.soortBui};q.cars.forEach(a=>prep.tijd[a.code]=a.kwali);}
    {const b=prep.nat>.65?'W':prep.nat>.18?'I':'M';keusBand=[b,b];}keusBoost=[null,null];
  }
  const r=$('hubrol');r.innerHTML='';r.scrollTop=0;$('hubkop').textContent=c.naam;
  const beste=Math.min.apply(null,Object.keys(prep.tijd).map(k=>prep.tijd[k]));
  r.appendChild(el('<div class="vak"><h3 style="margin:0 0 4px">'+'De baan is '+natWoord(prep.nat)+'</h3><p style="margin:0">'+(prep.nat>.65?'Het giet. Start op <b>wets</b> (W). Droogt de baan op, dan moet je wisselen.':prep.nat>.18?'Het regent zacht. Start op <b>intermediairs</b> (I). Let op of het harder gaat regenen of opdroogt.':c.regen?'Kans op regen: '+kans(c)+'%. Als het regent, wordt het '+{licht:'een lichte bui',stort:'een stortbui',wissel:'wisselvallig: nu eens zacht, dan weer hard'}[prep.bui]+'.':'Hier regent het nooit.')+(sprint?' Sprint van '+rondenVan(c,1)+' ronden, een pitstop hoeft niet.':prep.nat>.18?'':' In een droge race moet elke rijder minstens één keer een andere soort band nemen.')+'</p><p style="margin:8px 0 0">Je batterij: <b>'+eigenF().naam+'</b>. '+eigenF().kort+'.</p></div>'));
  B.stoel.forEach((id,j)=>{
    const x=ALLES[id],p=prep.grid.indexOf(id)+1,v=el('<div class="vak"><div class="rij"><canvas width="96" height="96" style="width:48px;height:48px;flex:none"></canvas><div class="g"><div style="font-size:18px;font-weight:700">'+x.naam+'</div><div style="font-size:14px;color:#cfd6ee">Kwalificatie: '+rondetijd(prep.tijd[id])+(prep.tijd[id]===beste?', de snelste!':'')+'</div></div><b style="font:400 26px var(--display)">P'+p+'</b></div></div>');
    tekenHelm(v.querySelector('canvas').getContext('2d'),96,x.h);
    const k=el('<div class="keuze"></div>');for(const b of BANDEN){const q=el('<button>'+bandHtml(b)+(SOORT[b].kort||SOORT[b].naam)+'<br><span>'+(b==='I'?'vochtig':b==='W'?'nat':'±'+Math.round(DUUR[bandNr(c,b)]/c.slijt*.85)+' ronden')+'</span></button>');q.setAttribute('aria-label',SOORT[b].naam);q.onclick=()=>{keusBand[j]=b;KLANK.tik();for(const z of k.children)z.classList.toggle('aan',z===q);};q.classList.toggle('aan',keusBand[j]===b);k.appendChild(q);}
    v.appendChild(k);
    const bs=Object.keys(BOOSTS).filter(b=>B.boost[b]>0),t=()=>keusBoost[j]?'Boost: '+BOOSTS[keusBoost[j]]+' (+'+STATS[keusBoost[j]][0].toLowerCase()+')':bs.length?'Boost kiezen ('+bs.reduce((a,b)=>a+B.boost[b],0)+')':'Geen boosts, je vindt ze in koffers';
    const q=knop(t(),()=>{if(!bs.length)return;kiesBoost(j,()=>{q.textContent=t();});},'zacht');q.style.cssText='width:100%;margin-top:9px;font:600 15px var(--body)';if(!bs.length)q.style.opacity=.6;if(!vrij)v.appendChild(q);r.appendChild(v);
  });
  const g=el('<div class="vak"><h3 style="margin:0 0 6px">Startopstelling</h3><div class="lijst"></div></div>');prep.grid.forEach((k,n)=>g.lastChild.appendChild(naamRij(k,n+1)));r.insertBefore(g,null);
  const bv=el('<div class="vak"><h3 style="margin:0 0 6px">Batterijen van de anderen</h3><div class="tabel accus"></div></div>');TEAMS.forEach((t,n)=>{if(n)bv.lastChild.appendChild(el('<div><i style="background:'+t.a+'"></i><em>'+t.naam+'</em><span>'+BATTERIJFUNCTIES[functieVan(n,B.klasse)].kort+'</span></div>'));});r.appendChild(bv);
  const rij=el('<div class="rij"></div>');rij.appendChild(knop('Terug',()=>vrij?vrijLijst():toonHub('race'),'zacht'));const go=knop('Start de race',()=>{
    for(let j=0;j<2;j++){const b=keusBoost[j];if(b)B.boost[b]--;}bewaar();
    beginRace({baan,klasse:B.klasse,sprint,mijn:mijn(keusBand,keusBoost),weer:weerVan()(),grid:prep.grid});delete PREP[sl];prep=null;});go.classList.add('g');rij.appendChild(go);r.insertBefore(rij,g);rij.style.marginBottom='12px';
}
function naamRij(code,p,extra){const t=TEAMS.findIndex(t=>t.r&&t.r.some(r=>r[0]===code)),mij=t<0,d=el('<div class="'+(mij?'mij':'')+'"><i></i><em>'+p+'</em>'+(mij?ALLES[code].naam.split(' ')[1]:TEAMS[t].r.find(r=>r[0]===code)[1])+'<span></span></div>');d.children[0].style.background=mij?lak().a:TEAMS[t].a;d.lastChild.textContent=extra||'';return d;}
const mijn=(band,boost)=>B.stoel.map((id,j)=>({code:id,naam:ALLES[id].naam,band:band[j],boost:boost[j],bat:eigenF().id,k:Object.assign({},autoStats(),punten(ALLES[id]))}));
const eigenF=()=>BATTERIJFUNCTIES[ALLES[B.zit.batterij].f];   // de functie van de gemonteerde batterij
const rondetijd=t=>{const s=t*5.4,m=Math.floor(s/60),q=(s-m*60).toFixed(3);return m+':'+(q.length<6?'0':'')+q.replace('.',',');};
function vel(kop,html,knoppen){const v=$('vel').firstElementChild;v.innerHTML='<h2>'+kop+'</h2><div class="inhoud">'+html+'</div>';const k=el('<div class="knoppen"></div>');knoppen.forEach(b=>k.appendChild(b));v.appendChild(k);$('vel').hidden=false;schuif(v.children[1]);return v;}
const dicht_=()=>{$('vel').hidden=true;};
function kiesBoost(j,klaar){
  const v=vel('Boost voor '+ALLES[B.stoel[j]].naam.split(' ')[0],'<p>Een boost werkt de hele race voor één rijder en is daarna op.</p><div class="rooster" style="margin-top:10px;grid-template-columns:1fr 1fr"></div>',[knop('Geen boost',()=>{keusBoost[j]=null;dicht_();klaar();},'zacht')]);
  for(const b in BOOSTS){const vrij=(B.boost[b]||0)-(keusBoost[1-j]===b?1:0);if(vrij<=0)continue;const q=el('<button class="ding'+(keusBoost[j]===b?' aan':'')+'">'+BOOSTS[b]+' ×'+vrij+'<small>+'+STATS[b][0]+'</small></button>');q.onclick=()=>{keusBoost[j]=b;KLANK.tik();dicht_();klaar();};v.querySelector('.rooster').appendChild(q);}
}

/* ---------- garage en rijders ---------- */
function kaartje(x,klein){
  const n=niv(x),vol=n>=GRAAD[x.graad].max,op=open(x);
  const d=el('<button class="ding'+(gebruikt(x)?' aan':'')+(n||op?'':' dicht')+'">'+x.naam+(x.f?'<small class="functie">'+BATTERIJFUNCTIES[x.f].naam+'</small>':'')+(klein?'':(x.f?'<small>'+BATTERIJFUNCTIES[x.f].kort+'</small>':'')+'<small class="r'+x.graad+'">'+GRAAD[x.graad].naam+(n?' · niveau '+n:'')+'</small>'+
    (n?'<div class="kbalk'+(magUp(x)||vol?' vol':'')+'"><i style="width:'+(vol?100:Math.min(100,kaarten(x)/nodigK[n-1]*100))+'%"></i><span>'+(vol?'Hoogste niveau':kaarten(x)+'/'+nodigK[n-1]+(magUp(x)?' ▲':''))+'</span></div>':'<span class="prijs">'+(op?munt+koopPrijs(x):'Vanaf klasse '+x.van)+'</span>'))+'</button>');
  d.insertBefore(plaat(x,licht?200:320).cloneNode(),d.firstChild);d.firstChild.getContext('2d').drawImage(plaat(x,licht?200:320),0,0);d.onclick=()=>{KLANK.tik();detail(x);};return d;
}
let slot='motor';
function tabGarage(r){
  const info=el('<div class="vak"></div>'),toonInfo=()=>{const x=ALLES[B.stoel[kijkAuto]];info.innerHTML='<div class="rij"><h3 class="g" style="margin:0">Rijder</h3><b>'+som(punten(x))+' punten</b></div>'+mini(punten(x),rijderMax());
    const k=el('<div class="rij knopjes"></div>');k.appendChild(knop('Andere rijder',()=>{KLANK.tik();wisselRijder(kijkAuto);},'zacht g'));k.appendChild(knop('Kleur',()=>{KLANK.tik();const h=r.querySelector('#kleuren');r.scrollTop+=h.getBoundingClientRect().top-r.getBoundingClientRect().top;},'zacht g'));info.appendChild(k);};
  kijkplek(r,{wissel:toonInfo});toonInfo();r.appendChild(info);
  const a=autoStats(),v=el('<div class="vak"><div class="rij"><h3 class="g" style="margin:0">Auto</h3><b>'+som(a)+' punten</b></div>'+AUTOSTATS.map(s=>ststaaf(s,a[s],MAXS[s])).join('')+'<p class="klein">Je twee auto’s rijden met dezelfde onderdelen.</p></div>');r.appendChild(v);
  const s=el('<div class="slots"></div>');for(const q of SLOTS){const x=ALLES[B.zit[q.id]],b=kaartje(x,1);b.className='ding'+(slot===q.id?' aan':'');while(b.children.length>1)b.removeChild(b.lastChild);b.lastChild.textContent=q.kort||q.naam;if(DELEN.some(d=>d.slot===q.id&&magUp(d)&&B.munten>=kostUp(d)))b.appendChild(el('<span class="stip" style="right:4px">▲</span>'));b.onclick=()=>{slot=q.id;KLANK.tik();toonHub('garage',1);if(slot==='batterij')SITE_UITLEG(['batterij']);};s.appendChild(b);}r.appendChild(s);
  r.appendChild(el('<h3>'+SLOTS.find(q=>q.id===slot).naam+'</h3>'));const g=el('<div class="rooster"></div>');DELEN.filter(d=>d.slot===slot).sort((a,b)=>a.van-b.van||a.graad-b.graad).forEach(d=>g.appendChild(kaartje(d)));if(slot==='batterij')r.appendChild(el('<p>Elke batterij werkt anders in de race. Tik erop om te lezen wat ze doet.</p>'));r.appendChild(g);
  r.appendChild(el('<h3 id="kleuren">Kleuren</h3>'));const k=el('<div class="rooster"></div>');
  for(const q of KLEUREN){const heb=B.kleuren.indexOf(q.id)>=0,b=el('<button class="ding'+(B.kleur===q.id?' aan':'')+'"><canvas width="320" height="150"></canvas>'+q.naam+(heb?'<small>'+(B.kleur===q.id?'In gebruik':'Van jou')+'</small>':'<span class="prijs">'+munt+q.prijs+'</span>')+'</button>'),c=b.firstChild.getContext('2d');c.translate(160,75);c.scale(2.8,2.8);tekenAuto(c,q,{band:'#f2f2f2',helm:['#fff','#222','#c00',0]});
    b.onclick=()=>{if(heb){B.kleur=q.id;KLANK.tik();toonHub('garage',1);return;}if(B.munten<q.prijs)return tekort(q.prijs);vel(q.naam,'<p>Wil je deze kleuren kopen voor '+munt+q.prijs+'?</p>',[knop('Nee',dicht_,'zacht'),knop('Kopen',()=>{if(!koopt(q.prijs))return;B.kleuren.push(q.id);B.kleur=q.id;dicht_();toonHub('garage',1);})]);};k.appendChild(b);}
  r.appendChild(k);
}
function tabRijders(r){
  const g=el('<div class="rijders2"></div>');B.stoel.forEach((id,j)=>g.appendChild(rijderKaart(ALLES[id],j)));r.appendChild(g);
  r.appendChild(el('<p>Je rijders krijgen na elke race trainingspunten: hoe beter de uitslag, hoe meer. Tik op Trainen om ze te verdelen.</p>'));
  const eigen=RIJDERS.filter(x=>niv(x)&&B.stoel.indexOf(x.id)<0);if(eigen.length){r.appendChild(el('<h3>Reserverijders</h3>'));const e=el('<div class="rooster"></div>');eigen.forEach(x=>e.appendChild(kaartje(x)));r.appendChild(e);}
  r.appendChild(el('<h3>Rijdersmarkt</h3>'));const m=el('<div class="rooster"></div>');RIJDERS.filter(x=>!niv(x)).sort((a,b)=>a.van-b.van||a.graad-b.graad).forEach(x=>m.appendChild(kaartje(x)));r.appendChild(m);
}
function tekort(p){vel('Te weinig munten','<p>Je hebt nog '+munt+(p-B.munten)+' nodig. Munten verdien je met races, doelen en koffers.</p>',[knop('Oké',dicht_)]);}
function koopt(p){const n=performance.now();if(n-tikRem<400)return false;if(B.munten<p){tekort(p);return false;}tikRem=n;geld(-p);KLANK.koop();bewaar();return true;}
function detail(x){
  const n=niv(x),k=punten(x,n||1),r=x.soort==='rijder',nu=r?null:punten(ALLES[B.zit[x.slot]]),st=r?RIJDSTATS:AUTOSTATS.filter(s=>x.k[s]||nu[s]),vol=n>=GRAAD[x.graad].max,kn=[],ku=kostUp(x);
  const na=n&&!vol?punten(x,n+1):null,zit=gebruikt(x);
  let h='<canvas width="640" height="400" style="width:170px;height:106px;display:block;margin:8px auto;border-radius:10px"></canvas><div style="text-align:center;font-weight:600;font-size:15px" class="r'+x.graad+'">'+GRAAD[x.graad].naam+(n?' · niveau '+n+' van '+GRAAD[x.graad].max:'')+'</div>';
  if(x.f)h+='<p class="functievak"><b>'+BATTERIJFUNCTIES[x.f].naam+'</b><br>'+BATTERIJFUNCTIES[x.f].tekst+(zit?'':'<br><small>Nu op je auto: '+eigenF().naam.toLowerCase()+'.</small>')+'</p>';
  h+=st.map(s=>ststaaf(s,k[s]||0,r?Math.max(rijderMax(),som(k)/6*1.6):MAXS[s]/(s==='modus'?1:2.6),zit||r?undefined:nu[s]||0)).join('');
  if(!zit&&!r)h+='<p style="font-size:13px;margin-top:4px">Groen en rood: vergeleken met wat er nu op je auto zit.</p>';
  if(na)h+='<p>Kaarten: <b>'+kaarten(x)+'/'+nodigK[n-1]+'</b>. Op niveau '+(n+1)+': '+Object.keys(na).map(s=>STATS[s][0].toLowerCase()+' '+Math.round(na[s])).join(', ')+'.</p>';
  if(!n)h+='<p>'+(open(x)?'Koop '+(r?'deze rijder':'dit onderdeel')+' nu, of vind hem in een koffer.':'Komt vrij vanaf klasse '+x.van+'.')+'</p>';
  kn.push(knop('Sluiten',dicht_,'zacht'));
  if(!n&&open(x))kn.push(knop(munt+koopPrijs(x),()=>{if(!koopt(koopPrijs(x)))return;geefKaart(x,1);if(!r)B.zit[x.slot]=vraagBeter(x);toonHub(null,1);detail(x);}));
  if(n&&!zit)kn.push(knop(r?'In de auto':'Monteren',()=>{if(!r){B.zit[x.slot]=x.id;KLANK.pit();toonHub(null,1);return;}
    vel('Wie maakt plaats?','<p>Kies wie '+x.naam+' vervangt.</p>',B.stoel.map((id,j)=>knop(ALLES[id].naam.split(' ')[0],()=>{B.stoel[j]=x.id;KLANK.koop();toonHub(null,1);},'zacht')));},'zacht'));
  if(n&&r)kn.push(knop('Trainen',()=>{dicht_();trainScherm(x);}));
  if(magUp(x)&&!r)kn.push(knop('▲ '+munt+ku,()=>{if(!koopt(ku))return;B.kaart[x.id]-=nodigK[n-1];B.heeft[x.id]++;doel('up',1);toonHub(null,1);detail(x);}));
  const v=vel(x.naam,h,kn);v.querySelector('canvas').getContext('2d').drawImage(plaat(x,640),0,0);
}
const vraagBeter=x=>som(punten(x))>som(punten(ALLES[B.zit[x.slot]]))?x.id:B.zit[x.slot];

/* ---------- winkel en koffers ---------- */
function kofferKaart(){const v=el('<div class="vak rij"><canvas width="180" height="138" style="width:90px;height:69px;flex:none"></canvas><div class="g"><b style="font-size:17px">'+KOFFERS[B.koffers[0]].naam+'</b><div style="font-size:14px;color:#cfd6ee">'+(B.koffers.length>1?'Er staan '+B.koffers.length+' koffers klaar':'Staat voor je klaar')+'</div></div></div>');tekenKoffer(v.firstChild.getContext('2d'),180,138,B.koffers[0],0);const b=knop('Openen',()=>openKoffer(B.koffers.shift()));b.style.fontSize='15px';v.appendChild(b);return v;}
function tabWinkel(r){
  if(B.koffers.length)r.appendChild(kofferKaart());
  r.appendChild(el('<h3>Aanbod</h3>'));r.appendChild(el('<p>Kaarten om te verbeteren. Na elke race ligt er iets anders.</p>'));
  const g=el('<div class="rooster" style="grid-template-columns:repeat(3,1fr)"></div>');
  B.aanbod.forEach(a=>{const x=ALLES[a.id],b=kaartje(x,1);b.appendChild(el('<small>'+a.n+(a.n>1?' kaarten':' kaart')+'</small>'));b.appendChild(el('<span class="prijs">'+(a.op?'Gekocht':munt+a.prijs)+'</span>'));b.className='ding'+(a.op?' dicht':'');b.onclick=()=>{if(a.op||!koopt(a.prijs))return;geefKaart(x,a.n);a.op=1;toonHub('winkel',1);};g.appendChild(b);});r.appendChild(g);
  r.appendChild(el('<h3>Koffers</h3>'));const m=1+.12*(B.klasse-1);
  for(const s of['brons','zilver','goud']){const K=KOFFERS[s],p=Math.round(K.prijs*m/10)*10,v=el('<div class="vak rij"><canvas width="180" height="138" style="width:90px;height:69px;flex:none"></canvas><div class="g"><b style="font-size:17px">'+K.naam+'</b><div style="font-size:14px;color:#cfd6ee">'+K.s+' soorten kaarten'+(K.hoog?', minstens 1 zeldzaam':'')+(K.boost>=1?', met een boost':', soms een boost')+'</div></div></div>');tekenKoffer(v.firstChild.getContext('2d'),180,138,s,0);const b=knop(munt+p,()=>{if(koopt(p))openKoffer(s);});b.style.fontSize='16px';v.appendChild(b);r.appendChild(v);}
  r.appendChild(el('<h3>Jouw boosts</h3>'));const bs=Object.keys(BOOSTS).filter(b=>B.boost[b]>0);r.appendChild(el('<div>'+(bs.map(b=>'<span class="chip">'+BOOSTS[b]+' ×'+B.boost[b]+'</span>').join('')||'<p>Je hebt er nu geen. Ze zitten in koffers.</p>')+'</div>'));
}
function openKoffer(soort,klaar){
  const k=$('koffer'),c=k.querySelector('canvas'),g=c.getContext('2d'),b=k.querySelector('.groot'),buit=$('buit');const inhoud=vulKoffer(soort);bewaar();   // de inhoud staat meteen op de rekening
  k.querySelector('h2').textContent=KOFFERS[soort].naam;buit.innerHTML='';c.hidden=false;tekenKoffer(g,520,400,soort,0);b.textContent='Openen';k.className='';k.hidden=false;let fase=0;
  b.onclick=()=>{
    if(fase===1)return;if(fase===2){k.hidden=true;toonGeld();if(klaar)klaar();else toonHub(null,1);return;}
    fase=1;KLANK.open();const t0=performance.now();(function f(){const t=licht?1:Math.min(1,(performance.now()-t0)/450);tekenKoffer(g,520,400,soort,1-Math.pow(1-t,3));if(t<1)return requestAnimationFrame(f);
      inhoud.forEach((i,n)=>{let d;if(i.x){d=kaartje(i.x,1);d.appendChild(el('<small class="r'+i.x.graad+'">'+(i.nieuw?'Nieuw!':'+'+i.n+(i.n>1?' kaarten':' kaart'))+'</small>'));}
        else d=el('<div class="ding"><div style="height:55px;display:grid;place-items:center;font-size:34px">'+(i.boost?'⚡':munt)+'</div>'+(i.boost?BOOSTS[i.boost]:i.munt)+'<small>'+(i.boost?'boost':'munten')+'</small></div>');
        d.className='ding';d.onclick=null;d.style.animationDelay=n*.13+'s';buit.appendChild(d);});k.className='af';b.textContent='Mooi!';setTimeout(()=>{fase=2;},350);})();
  };
}

/* ---------- kampioenschap ---------- */
function tabStand(r){
  const S=B.seizoen,t=el('<div class="vak"><h3 style="margin:0 0 6px">Teams, na '+S.race+' van 4 races</h3><div class="tabel"></div><p style="margin:8px 0 0">De beste twee teams gaan naar klasse '+(B.klasse+1)+'.</p></div>');
  teamStand().forEach((q,n)=>{const d=el('<div class="'+(q.i?'':'mij')+'"><i style="background:'+(q.i?TEAMS[q.i].a:lak().a)+'"></i><em>'+(n+1)+'</em><span>'+esc(q.naam)+'</span><b>'+q.p+'</b></div>');t.children[1].appendChild(d);});r.appendChild(t);
  const p=S.punt,l=[];TEAMS.forEach((q,i)=>i?q.r.forEach(x=>l.push([x[1],q.a,p[x[0]]||0])):[0,1].forEach(j=>l.push([ALLES[B.stoel[j]].naam,lak().a,p['#'+j]||0,1])));l.sort((a,b)=>b[2]-a[2]);
  const v=el('<div class="vak"><h3 style="margin:0 0 6px">Rijders</h3><div class="tabel"></div></div>');l.forEach((q,n)=>v.lastChild.appendChild(el('<div class="'+(q[3]?'mij':'')+'"><i style="background:'+q[1]+'"></i><em>'+(n+1)+'</em><span>'+q[0]+'</span><b>'+q[2]+'</b></div>')));r.appendChild(v);
  const k=el('<div class="vak"><h3 style="margin:0 0 6px">Kalender</h3><div class="tabel"></div></div>');S.k.forEach((i,n)=>k.lastChild.appendChild(el('<div class="'+(n===S.race?'mij':'')+'"><i style="background:'+(n<S.race?'#35a853':'#44517f')+'"></i><em>'+(n+1)+'</em><span>'+CIRCUITS[i].naam+', '+CIRCUITS[i].land+(n===S.sprint?' (sprint)':'')+'</span><b>'+(n<S.race?'✓':'')+'</b></div>')));r.appendChild(k);
  const tm=el('<div class="vak"><h3 style="margin:0 0 6px"></h3><div class="tabel"><div><span>Races gereden</span><b>'+B.races+'</b></div><div><span>Gewonnen</span><b>'+B.winst+'</b></div><div><span>Podiumplaatsen</span><b>'+B.podia+'</b></div><div><span>Titels</span><b>'+B.titels+'</b></div></div><div class="rij knopjes"></div></div>');tm.firstChild.textContent=teamNaam();tm.lastChild.appendChild(knop('Naam wijzigen',()=>{KLANK.tik();hernoem();},'zacht g'));tm.lastChild.appendChild(knop('Kleur wijzigen',()=>{KLANK.tik();toonHub('garage');const h=$('kleuren'),q=$('hubrol');q.scrollTop+=h.getBoundingClientRect().top-q.getBoundingClientRect().top;},'zacht g'));r.appendChild(tm);
  const nw=el('<div class="vak"><b>Nieuw team beginnen</b><p style="margin:4px 0 10px">Helemaal opnieuw, met een andere naam, auto en rijders.</p></div>'),nk=knop('Nieuw team beginnen',()=>{KLANK.tik();vraagNieuw();},'zacht');nk.style.width='100%';nw.appendChild(nk);r.appendChild(nw);
}

/* ---------- na de race ---------- */
function naVrij(){   // een vrije race: enkel een klein loon
  const mij=R.cars.slice(0,2),best=Math.min(mij[0].eind,mij[1].eind),mu=mij.reduce((s,a)=>s+Math.round(LOON[a.eind-1]*maalK()*VRIJLOON),0);geld(mu);bewaar();
  toonUitslag(best);$('loon').innerHTML='<span>Vrije race <b>+'+mu+'</b></span><span>Telt niet voor je seizoen</span>';
  $('klaar').hidden=false;(best<=3?KLANK.win:KLANK.fin)();$('volgende').onclick=()=>{$('klaar').hidden=true;vrijLijst();};
}
function toonUitslag(best){
  const U=R.uitslag,l=$('uitslag'),t0=U[0].totaal;$('klaarteam').textContent=teamNaam();$('klaarkop').textContent=best===1?'Gewonnen!':best<=3?'Podium!':'Finish: P'+best;l.innerHTML='';
  U.forEach((a,i)=>l.appendChild(naamRij(a.code,i+1,a.uit?'Uit':a.straf?'+10 straf':i&&a.totaal-t0<200?'+'+(a.totaal-t0).toFixed(1).replace('.',','):'')));
}
function naRace(){
  if(vrij)return naVrij();
  const S=B.seizoen,U=R.uitslag,ptn=R.sprint?SPRINT:PUNTEN,m=maalK()*(R.sprint?.65:1);let mu=0,pt=0;const mij=R.cars.slice(0,2),best=Math.min(mij[0].eind,mij[1].eind);
  U.forEach((a,i)=>{const s=a.mij?'#'+a.j:a.code;S.punt[s]=(S.punt[s]||0)+(a.uit?0:ptn[i]);if(a.mij){pt+=ptn[i];mu+=Math.round(LOON[i]*m);}});
  const inh=mij[0].ingehaald+mij[1].ingehaald,inhM=inh*4,sr=R.snelste&&R.snelste.a.mij?25:0,pod=mij.filter(a=>a.eind<4).length;geld(mu+inhM+sr);
  B.races++;if(best===1)B.winst++;B.podia+=pod;doel('race',1);doel('inhaal',inh);doel('podium',pod);doel('punten',pt);if(sr)doel('ronde',1);if((R.isRegen||R.natStart)&&pt>0)doel('nat',1);
  const tr=mij.map(a=>{const n=raceTraining(a);geefTraining(a.code,n);return ALLES[a.code].naam.split(' ')[0]+' <b>+'+n+'</b>';});
  const kof=best===1?'goud':best<=3?'zilver':'brons';S.race++;maakAanbod();
  let eind=null;
  if(S.race>=4){const st=teamStand(),p=st.findIndex(q=>q.i===0)+1;eind={st,p};const pr=[400,220,120,80,60,50][p-1]*maalK();eind.m=Math.round(pr/10)*10;B.munten+=eind.m;B.koffers.push(p===1?'kampioen':p===2?'goud':'zilver');if(p===1)B.titels++;if(p<=2){B.klasse++;eind.op=1;}B.seizoen=null;nieuwSeizoen();}
  B.koffers.push(kof);bewaar();toonGeld();   // blijft liggen als je nu stopt
  toonUitslag(best);
  $('loon').innerHTML='<span>Prijzengeld <b>+'+mu+'</b></span>'+(inhM?'<span>'+inh+' ingehaald <b>+'+inhM+'</b></span>':'')+(sr?'<span>Snelste ronde <b>+25</b></span>':'')+'<span>Punten <b>'+pt+'</b></span><span>Training: '+tr.join(', ')+'</span>'+(mij.some(a=>a.straf)?'<span>10 seconden straf: maar één soort band gebruikt</span>':'');
  $('klaar').hidden=false;(best<=3?KLANK.win:KLANK.fin)();
  $('volgende').onclick=()=>{$('klaar').hidden=true;tab='race';B.koffers.splice(B.koffers.lastIndexOf(kof),1);toonHub('race');openKoffer(kof,eind?()=>seizoenEinde(eind):()=>toonHub('race'));bewaar();};
}
const reeks=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
function nieuwIn(k){   // wat er in een klasse bijkomt
  const c=nieuweCircuits(k).map(i=>CIRCUITS[i].naam+' ('+CIRCUITS[i].land+')'),d=DELEN.filter(x=>x.van===k&&!niv(x)),b=d.filter(x=>x.f),r=RIJDERS.filter(x=>x.van===k&&!niv(x));
  return(c.length?'<p>Nieuw op de kalender: <b>'+reeks(c)+'</b>.</p>':'')+b.map(x=>'<p>Nieuwe batterij: <b>'+x.naam+'</b>. '+BATTERIJFUNCTIES[x.f].kort+'.</p>').join('')+
    (d.length>b.length||r.length?'<p>Ook te koop: '+reeks(d.filter(x=>!x.f).concat(r).map(x=>x.naam))+'.</p>':'');
}
function seizoenEinde(e){
  toonHub('race');const op=e.op;KLANK.win();
  vel(e.p===1?'Kampioen!':'Seizoen voorbij','<p>'+esc(teamNaam())+' eindigde als <b>'+e.p+'e van 6</b>.'+(op?' Je gaat naar <b>klasse '+B.klasse+'</b>: snellere tegenstanders en betere prijzen.':' Word eerste of tweede om naar de volgende klasse te gaan. Verbeter je auto en probeer het opnieuw.')+'</p>'+
    (op?nieuwIn(B.klasse):'')+'<div class="tabel" style="margin-top:10px">'+e.st.map((q,n)=>'<div class="'+(q.i?'':'mij')+'"><i style="background:'+(q.i?TEAMS[q.i].a:lak().a)+'"></i><em>'+(n+1)+'</em><span>'+esc(q.naam)+'</span><b>'+q.p+'</b></div>').join('')+'</div><p>Prijs: '+munt+e.m+' en een koffer.</p>',[knop('Verder',()=>{dicht_();if(B.koffers.length)openKoffer(B.koffers.pop());else toonHub('race');bewaar();})]);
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
schuif($('hubrol'));

/* ---------- begin ---------- */
$('go').onclick=()=>{KLANK.tik();if(B.team)toonHub('race');else maakTeam();};
$('stoppen').onclick=()=>{   // opgeven: de race telt niet, je mag ze opnieuw rijden
  $('paused').hidden=true;$('lampen').hidden=true;if(vrij)vrijLijst();else toonHub('race');};
function voorplaat(){   // tekening op het startscherm: drie auto's op het circuit van Monaco, langs de zee
  const c=$('pic'),g=c.getContext('2d'),t=baanVan(CIRCUITS.findIndex(q=>q.id==='monaco')),z=2.7,b=c.width/z,h=c.height/z;let s=0,d=1e9;for(let i=0;i<t.N;i++){const e=Math.hypot(t.x[i]-590,t.y[i]-588);if(e<d){d=e;s=i*t.ds;}}
  const m=t.plek(s,0),vx=m.x-b*.5,vy=m.y-h*.42;g.drawImage(laag(t,[vx,vy,b,h],z),0,0);
  const auto=(ds,lat,l,o)=>{const p=t.plek(s+ds,lat),e=z*.36*1.45,x=(p.x-vx)*z,y=(p.y-vy)*z;g.save();g.translate(x+7,y+10);g.rotate(p.a);g.scale(e,e);g.fillStyle='rgba(0,0,0,.45)';schaduwAuto(g);g.restore();g.save();g.translate(x,y);g.rotate(p.a);g.scale(e,e);tekenAuto(g,l,Object.assign({fijn:true,a:p.a},o));g.restore();};
  auto(-60,7,teamLak(3),{helm:HELMEN[6],band:SOORT.H.kleur,nr:25});auto(-2,-9,teamLak(1),{helm:HELMEN[2],band:SOORT.M.kleur,nr:11});auto(50,8,lak(),{helm:ALLES[B.stoel[0]].h,band:SOORT.Z.kleur,nr:nummer(B.stoel[0]),stuur:.12});
}
voorplaat();requestAnimationFrame(beeld);
