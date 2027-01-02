/* Scheldeschipper: bouwstenen van het uiterlijk ("de stuurhut").
   =====================================================================================================
   Dezelfde HTML voor mooi en klassiek; het uitzicht zit in stijl.css (mooi) en stijl-licht.css (klassiek).
   Zet `licht` als klasse op <html> voor klassiek en laad dan enkel stijl-licht.css. Voorbeelden van alles:
 zie GELD.md en README.md

   Alle functies hieronder geven een stuk HTML-tekst terug (gebruik innerHTML), behalve waar "element" staat.
   Teksten worden veilig gemaakt (esc). Extra kenmerken geef je met data:{boot:'kust'} -> data-boot="kust".

   KM.ui.esc(t)                        tekst veilig voor HTML
   KM.ui.euro(n)                       1234567 -> "€ 1.234.567"
   KM.ui.getal(n,d)                    1234.5,1 -> "1.234,5"
   KM.ui.icoon(naam)                   terug menu geluid anker kaart markt tank werf winkel boek boot sleutel
   KM.ui.plaat(tekst,{tag,klas})       messing naambord met schroefjes; tag bv. 'h1'
   KM.ui.knop(tekst,{soort,sub,uit,id,klas,data,label})
        soort: 'hoofd'   groen email, één per scherm: de belangrijkste stap
               'gewoon'  messing drukplaat (standaard)
               'gevaar'  rood email (bv. verkopen van je boot, opnieuw beginnen)
               'klein'   vierkante messing drukknop van 46 px voor + en − (geef label mee!)
        sub: tweede regel, uit:true = niet te gebruiken
   KM.ui.balk(titel,{terug,rechts})    knoppenbalk boven: terug en geluid links, naambord, menu helemaal rechts.
        Zonder terug staat er een huisje, een link naar ../../ ; met terug:'id' een knop met dat id.
        Het menu heeft id "menuknop" (of geef menu:'id'); het geluid is een gewone .sndbtn van version.js.
   KM.ui.geld(n)                       telwerk met klapcijfers; KM.ui.zetGeld(element,n) werkt het bij
   KM.ui.prijskaartje(tekst,{sub,soort}) kartonnen kaartje aan een touwtje; soort 'groot' of 'mijn'
   KM.ui.boot(id,{klas})               foto (mooi) of pixeltekening (klassiek) van een boot
   KM.ui.ware(id)                      plaatje van een ware
   KM.ui.krat(id)                      krat met papieren etiket waarop de ware staat
   KM.ui.rek([{id,naam,prijs,sub,mijn}])  winkelrek: een plank per boot; elke plank is een <button data-boot>
   KM.ui.bootblad({id,naam,prijs,zin,rijen:[['Laadruimte','40 ton',4],...],mijn})
                                       bootpagina: groot model, naambord, kaartje en gegevensblad (3e getal: 0..10)
   KM.ui.marktrij({id,naam,prijs,per,trend,aantal,koop,verkoop,wat})
        regel op het krijtbord. trend 'goedkoop'|'gewoon'|'duur'; koop/verkoop false = knop uit; wat = vrije krijtregel.
        Knoppen: [data-verkoop="id"] en [data-koop="id"]; het aantal staat in [data-aantal="id"].
   KM.ui.keuze([{id,tekst,aan}],{data}) rij messing tabjes waarvan er één ingedrukt is (bv. per 1, 10 of alles)
   KM.ui.peil(deel,{naam,tekst,soort}) houten peilstok, deel 0..1; soort 'ruim'|'tank'|'schade'
   KM.ui.briefje(html,{titel,rechts,klas}) papieren blad met een messing punaise
   KM.ui.bon([['Romp','€ 1.200'],...],['Samen','€ 1.200'])  werkbon of rekening
   KM.ui.groepen([{id,naam,icoon,inhoud:[{naam,slot}],sub,let,slot,uit}])  de pijlborden in de haven; inhoud = wat erin zit, sub = nieuws (let = dringend), slot = wat er het eerst vrijkomt, uit = heel de groep op slot
   KM.ui.tabs([{id,naam,slot}],nu)  tabbladen binnen een groep: <button data-tab="id">
   KM.ui.kade(bootid)                  uitzicht op de kade met die boot in het water, voor #s-haven
   KM.ui.werkbank(bootid)              de boot op de werkbank, voor #s-werf
   KM.ui.logregel(dag,tekst,bedrag)    regel in het logboek
   KM.ui.zeekaart(houder,{wereld:true = de wereldkaart,land,havens:[{id,naam,lon,lat,uit}],hier,doel,route:[[lon,lat]],kies:f(id),gebied:[w,z,o,n]})
        element: getekende papieren zeekaart (SVG). Zonder gebied passen alle havens vanzelf in beeld,
        ook naast een briefje dat erover ligt. Met gebied vult dat stuk kaart de houder helemaal (om zelf te schuiven en te zoomen).
        Roep het pas aan als het scherm zichtbaar is. -> {zet({doel,route,boot:0..1}), weg()}
   KM.ui.rol(element)                  laat een .rol-lijst schuiven met de vinger en het wiel (nodig door version.js).
                                       Een tik die de lijst stopt of sleept, klikt niet.
   KM.ui.tik(element,f)                tik die ook werkt als een andere vinger het stuurwiel vasthoudt

   KM.ui.stuurhut(houder,{stuur:f(-1..1), gas:f(stand,naam), sleepboot:f, prijs:'€ 1.565', max:12})
        -> {zet({stuur,gas,knopen,sleepboot:{uit,prijs}}), ruimte(), weg()}
        stuur +1 = wiel helemaal met de klok mee = stuurboord (rechts). Loslaten draait het wiel traag terug.
        gas: 1 vol, .6 half, .3 langzaam, 0 stop, -.4 achteruit. De hendel klikt in vijf vaste standen.
        zet() mag je elk beeld roepen: er verandert enkel iets als de waarde verandert, en een wiel of hendel
        die de speler vasthoudt, blijft van de speler.
        ruimte() -> {onder,links,rechts} in px: zoveel beeld is bedekt. Staand ligt alles onderaan; gekanteld
        (liggend, hoogstens 480 hoog, minstens 560 breed) staat het wiel links en de telegraaf rechts.
*/
(function(){'use strict';
const KM=window.KM=window.KM||{};
const ui=KM.ui=KM.ui||{};
if(!ui.map)ui.map='beeld/';
const isLicht=()=>!!KM.licht||document.documentElement.classList.contains('licht');
const versie=()=>window.SITE_VERSION?'?v='+window.SITE_VERSION:'';
const esc=ui.esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
ui.getal=(n,d)=>{d=d||0;const s=Math.abs(+n||0).toFixed(d).split('.');return(n<0&&+(+n).toFixed(d)!==0?'−':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(s[1]?','+s[1]:'')};
ui.euro=n=>(Math.round(n)<0?'−':'')+'€\u00a0'+ui.getal(Math.abs(Math.round(n)));
const data=o=>{let s='';for(const k in o||{})s+=' data-'+k+'="'+esc(o[k])+'"';return s};

/* ---------- tekens ---------- */
const TEKENS={
 terug:'<path d="M20 12H5M11 5l-7 7 7 7"/>',
 koel:'<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250L3.800 16.750M9.300 4.300L12 6.800l2.700-2.500M9.300 19.700L12 17.200l2.700 2.500M3.700 10.600l3.500-1-.8-3.500M20.300 13.400l-3.500 1 .8 3.500M20.300 10.600l-3.500-1 .8-3.500M3.700 13.400l3.500 1-.8 3.500"/>',
 huis:'<path d="M3 11.500L12 4l9 7.500M6 9.500V20h4.500v-6h3v6H18V9.500"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 geluid:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>',
 anker:'<path d="M12 8v13M8 11h8M4 14a8 7 0 0 0 16 0"/><circle cx="12" cy="5.500" r="2.500"/>',
 kaart:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
 markt:'<path d="M4 9h16v11H4zM4 14.500h16M8 9v11M16 9v11M8 9l2-5h4l2 5"/>',
 tank:'<path d="M5 21V4h9v17M3 21h13M5 10h9M14 8h3l3 3v7a1.800 1.800 0 0 1-3.600 0V14H14"/>',
 werf:'<path d="M14 7l3-3 4 4-3 3zM15.500 9.500L5 20l-2-2L13.500 7.500"/>',
 winkel:'<path d="M3 20h18M3 12h18M5 12c0 3 1 4 2 4h9c1 0 3-2 3-4M9 12V6h4v6M3 4v16M21 4v16"/>',
 bank:'<path d="M3 9l9-5 9 5zM5 9v8M9.500 9v8M14.500 9v8M19 9v8M3 20h18M4 17h16"/>',
 boek:'<path d="M5 4h13v16H5zM5 8H3M5 12H3M5 16H3M9 8h6M9 12h6"/>',
 brief:'<path d="M5 4h14v16H5zM9 9h6M9 13h6M12 2v4"/>',
 zaken:'<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
 slot:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2"/>',
 hangar:'<path d="M3 20V10l9-6 9 6v10M7 20v-7h10v7M7 16.500h10"/>',
 boot:'<path d="M3 14h18l-3 6H6zM8 14V7h6v7M11 7V3"/>',
 sleutel:'<path d="M14 7l3-3 4 4-3 3zM15.500 9.500L5 20"/>'};
ui.icoon=n=>'<svg class="teken" viewBox="0 0 24 24" aria-hidden="true">'+(TEKENS[n]||'')+'</svg>';

/* ---------- kleine stukken ---------- */
ui.plaat=(t,o)=>{o=o||{};const g=o.tag||'span';return'<'+g+' class="plaat '+(o.klas||'')+'"><span>'+esc(t)+'</span></'+g+'>'};
ui.knop=(t,o)=>{o=o||{};const s=o.soort||'gewoon';return'<button type="button" class="knop '+s+(o.klas?' '+o.klas:'')+'"'+(o.id?' id="'+esc(o.id)+'"':'')+(o.label?' aria-label="'+esc(o.label)+'"':'')+(o.uit?' disabled':'')+data(o.data)+'><span>'+esc(t)+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</span></button>'};
ui.balk=(titel,o)=>{o=o||{};
 return'<header class="balk">'+(o.terug?'<button type="button" class="rond terug" id="'+esc(o.terug)+'" aria-label="Terug">'+ui.icoon('terug')+'</button>':'<a class="rond home" href="../../" aria-label="Terug naar alle games">'+ui.icoon('huis')+'</a>')+
 '<button type="button" class="rond sndbtn" aria-label="Geluid aan of uit"></button>'+ui.plaat(titel,{tag:'h1'})+(o.rechts||'')+
 '<button type="button" class="rond menu" id="'+esc(o.menu||'menuknop')+'" aria-label="Menu">'+ui.icoon('menu')+'</button></header>'};
const klap=n=>ui.euro(n).replace(/\u00a0/,' ').split('').map(c=>/\d/.test(c)?'<i>'+c+'</i>':c===' '?'':'<u>'+c+'</u>').join('');
ui.geld=n=>'<div class="geld" role="img" aria-label="Je hebt '+ui.euro(n)+'" data-geld="'+Math.round(n)+'">'+klap(n)+'</div>';
ui.zetGeld=(el,n)=>{n=Math.round(n);if(!el||el.getAttribute('data-geld')===String(n))return;el.setAttribute('data-geld',n);el.setAttribute('aria-label','Je hebt '+ui.euro(n));el.innerHTML=klap(n)};
ui.prijskaartje=(t,o)=>{o=o||{};return'<span class="kaartje '+(o.soort||'')+'"><svg class="touwtje" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 2C6 12 9 22 14 31M15 2c8 8 6 20 1 29"/></svg><b>'+esc(t)+'</b>'+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</span>'};
ui.boot=(id,o)=>'<img class="boot '+((o||{}).klas||'')+'" alt="" draggable="false" src="'+ui.map+(isLicht()?'licht/boot-'+esc(id)+'.png':'boot-'+esc(id)+'.webp')+versie()+'">';
ui.ware=id=>'<img class="ware" alt="" draggable="false" src="'+ui.map+(isLicht()?'licht/ware-'+esc(id)+'.png':'ware-'+esc(id)+'.webp')+versie()+'">';
// een vlokje: moet gekoeld blijven, of heeft een koelruim
ui.vlok=()=>'<span class="vlok" role="img" aria-label="koeling">'+ui.icoon('koel')+'</span>';
ui.krat=id=>'<span class="krat">'+ui.ware(id)+(KM.regels&&KM.regels.koud(id)?ui.vlok():'')+'</span>';
ui.keuze=(l,o)=>'<div class="keuze" role="group">'+l.map(k=>'<button type="button" data-'+((o||{}).data||'keuze')+'="'+esc(k.id)+'" aria-pressed="'+!!k.aan+'"'+(k.uit?' disabled':'')+'>'+esc(k.tekst)+'</button>').join('')+'</div>';
ui.peil=(d,o)=>{o=o||{};d=Math.max(0,Math.min(1,+d||0));return'<div class="peil '+(o.soort||'ruim')+'"><div class="peiltekst"><span>'+esc(o.naam||'')+'</span><b>'+esc(o.tekst||'')+'</b></div><div class="stok"><i style="width:'+(d*100).toFixed(1)+'%"></i></div></div>'};
// een rij getallen naast elkaar: [[naam, waarde, soort]], soort kleurt het getal (goed, slecht) of zet een kleurblokje bij de naam (heb, kost)
ui.cijfers=r=>'<div class="cijfers">'+r.map(q=>'<div'+(q[2]?' class="'+q[2]+'"':'')+'><span>'+esc(q[0])+'</span><b>'+esc(q[1])+'</b></div>').join('')+'</div>';
// de tank als balk: wat overblijft, wat de reis kost en wat je te kort komt, elk als deel van een volle tank
ui.tankbalk=(heb,kost)=>{const p=v=>(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%',over=Math.max(0,heb-kost);return'<div class="brandbalk" role="img" aria-label="Je brandstoftank">'+ui.icoon('tank')+'<div class="stok reisstok"><i class="over" style="width:'+p(over)+'"></i><i class="kost" style="left:'+p(over)+';width:'+p(Math.min(heb,kost))+'"></i>'+(kost>heb?'<i class="kort" style="left:'+p(heb)+';width:'+p(Math.min(1,kost)-heb)+'"></i>':'')+'</div></div>'};
ui.briefje=(h,o)=>{o=o||{};return'<section class="briefje '+(o.klas||'')+'">'+(o.titel?'<h2>'+esc(o.titel)+(o.rechts?'<small>'+esc(o.rechts)+'</small>':'')+'</h2>':'')+h+'</section>'};
ui.bon=(r,s)=>'<table class="bon"><tbody>'+r.map(q=>'<tr><td>'+esc(q[0])+'</td><td>'+esc(q[1])+'</td></tr>').join('')+'</tbody>'+(s?'<tfoot><tr><td>'+esc(s[0])+'</td><td>'+esc(s[1])+'</td></tr></tfoot>':'')+'</table>';
ui.groepen=l=>'<nav class="groepen">'+l.map(k=>'<button type="button" class="groep'+(k.uit?' uit':'')+'" data-groep="'+esc(k.id)+'"><span class="gkop">'+ui.icoon(k.icoon)+'<b>'+esc(k.naam)+'</b></span><span class="gin">'+k.inhoud.map((q,i)=>{const n=i?q.naam.toLowerCase():q.naam;return q.slot?'<i>'+esc(n)+'</i>':esc(n);}).join(', ')+'</span>'+(k.sub?'<span class="gsub'+(k.let?' let':'')+'">'+esc(k.sub)+'</span>':k.slot?'<span class="gslot">'+ui.icoon('slot')+'<span>'+esc(k.slot)+'</span></span>':'')+'</button>').join('')+'</nav>';
ui.tabs=(l,nu)=>'<nav class="tabs">'+l.map(k=>'<button type="button" data-tab="'+esc(k.id)+'"'+(k.id===nu?' aria-current="page"':'')+(k.slot?' class="uit"':'')+'>'+(k.slot?ui.icoon('slot'):'')+'<span>'+esc(k.naam)+'</span></button>').join('')+'</nav>';
const plaatje=(n,kl)=>'<img class="'+kl+'" alt="" draggable="false" src="'+ui.map+(isLicht()?'licht/'+esc(n)+'.png':esc(n)+'.webp')+versie()+'">';
ui.kade=beeld=>'<div class="kadezicht"><div class="kadelucht"></div><div class="kadewater"></div><div class="kadeboot">'+plaatje(beeld,'boot')+'</div><div class="kaderand"></div></div>';
ui.werkbank=id=>'<div class="werkbank">'+ui.boot(id)+'</div>';
ui.logregel=(dag,t,b)=>'<div class="logregel"><span class="logdag">dag '+esc(dag)+'</span><span>'+esc(t)+'</span>'+(b==null?'':'<b class="'+(b<0?'min':'plus')+'">'+(b>0?'+ ':'')+ui.euro(b)+'</b>')+'</div>';

/* ---------- winkel ---------- */
const prijs=p=>typeof p==='number'?ui.euro(p):p;
ui.rek=l=>'<div class="rek">'+l.map(b=>'<button type="button" class="plank'+(b.mijn?' mijn':'')+'" data-boot="'+esc(b.id)+'">'+
 '<span class="plankboot">'+ui.boot(b.id)+'</span>'+ui.prijskaartje(b.mijn?'Van jou':prijs(b.prijs),{soort:b.mijn?'mijn':''})+
 '<span class="plankhout">'+ui.plaat(b.naam)+'<span class="planksub">'+esc(b.sub||'')+(b.koel?ui.vlok():'')+'</span></span>'+(b.heb?'<span class="plankheb">Je hebt er '+b.heb+'</span>':'')+'</button>').join('')+'</div>';
// de foto's in het rek tonen kleine boten kleiner; op de bootpagina vult elk model de breedte
const GROOT={roei:1.62,sloep:1.42,visser:1.22,spits:1.14,feeder:1.04,aframax:1,gas:1,kust:1.2,binnen:1.08,koel:1.12,bulk:1.06,container:1.04,tanker:1.04,auto:1.02};
ui.bootblad=b=>'<div class="bootblad"><div class="toonkast"><div class="toonboot"><div'+(isLicht()||!GROOT[b.id]?'':' style="transform:scale('+GROOT[b.id]+')"')+'>'+ui.boot(b.id)+'</div></div>'+ui.prijskaartje(b.mijn?'Van jou':prijs(b.prijs),{soort:'groot'})+'<div class="toonplank">'+ui.plaat(b.naam,{tag:'h2'})+'</div></div>'+
 ui.briefje((b.zin?'<p>'+esc(b.zin)+'</p>':'')+'<table class="gegevens"><tbody>'+(b.rijen||[]).map(r=>'<tr><td>'+esc(r[0])+(r[3]?ui.vlok():'')+'</td>'+(r[2]==null?'<td colspan="2">':'<td class="stippen"><span class="maatje" aria-hidden="true">'+[1,2,3,4,5].map(i=>'<i'+(r[2]>=i*2-1?' class="vol"':'')+'></i>').join('')+'</span></td><td>')+esc(r[1])+'</td></tr>').join('')+'</tbody></table>',{klas:'gegevensblad'})+'</div>';

/* ---------- markt ---------- */
ui.marktrij=w=>{const t=w.trend||'gewoon';return'<div class="marktrij" data-ware="'+esc(w.id)+'">'+ui.krat(w.id)+'<div class="mrtekst"><b>'+esc(w.naam)+'</b><span class="mrprijs">'+esc(prijs(w.prijs))+'<small> '+esc(w.per||'per ton')+'</small></span><span class="mrtrend '+t+'">'+esc(w.wat||t)+'</span></div>'+
 '<div class="mrtel">'+ui.knop('−',{soort:'klein',label:w.naam+' verkopen',uit:w.verkoop===false,data:{verkoop:w.id}})+'<output data-aantal="'+esc(w.id)+'">'+esc(w.aantal==null?0:w.aantal)+'</output>'+ui.knop('+',{soort:'klein',label:w.naam+' kopen',uit:w.koop===false,data:{koop:w.id}})+'</div></div>'};

/* ---------- schuiven en tikken ---------- */
ui.rol=el=>{if(!el||el._rol)return el;el._rol=1;let v=null,slaOver=0;
 el.addEventListener('pointerdown',e=>{const g=v&&v.los&&Math.abs(v.s)>.02;if(v)v.s=0;slaOver=g?1:0;v=e.pointerType==='mouse'?null:{id:e.pointerId,y:e.clientY,y0:e.clientY,t:e.timeStamp,s:0}});
 const beweeg=e=>{if(!v||v.los||e.pointerId!==v.id)return;const d=v.y-e.clientY;if(!v.weg&&Math.abs(e.clientY-v.y0)<6)return;if(!v.weg){v.weg=1;slaOver=1}el.scrollTop+=d;v.s=v.s*.6+d/Math.max(1,e.timeStamp-v.t)*.4;v.y=e.clientY;v.t=e.timeStamp};
 const los=e=>{if(!v||v.los||e.pointerId!==v.id)return;const q=v;q.los=1;let y=el.scrollTop,l=performance.now();if(e.timeStamp-q.t>80)q.s=0;
  (function glij(){if(v!==q||!el.isConnected){q.s=0;return}const n=performance.now(),d=Math.min(40,n-l);l=n;y+=q.s*d;q.s*=Math.pow(.997,d);el.scrollTop=y;if(Math.abs(q.s)>.02)requestAnimationFrame(glij);else q.s=0})()};
 // op het venster: de vinger mag buiten de lijst schuiven (vasthouden met setPointerCapture zou de klik naar de lijst sturen)
 addEventListener('pointermove',beweeg);addEventListener('pointerup',los);addEventListener('pointercancel',los);
 el.addEventListener('wheel',e=>{el.scrollTop+=e.deltaY;e.preventDefault()},{passive:false});
 el.addEventListener('click',e=>{if(slaOver&&e.detail!==0){slaOver=0;e.stopPropagation();e.preventDefault()}},true);
 return el};
ui.tik=(el,f)=>{let id=null,laatst=-1e9,px=0,py=0;
 el.addEventListener('pointerdown',e=>{if(el.disabled||e.button)return;id=e.pointerId;px=e.clientX;py=e.clientY;el.classList.add('in');try{el.setPointerCapture(id)}catch(_){}});
 const op=e=>{if(e.pointerId!==id)return;id=null;el.classList.remove('in');if(e.type==='pointercancel'||Math.hypot(e.clientX-px,e.clientY-py)>22)return;const r=el.getBoundingClientRect();
  if(e.clientX>r.left-12&&e.clientX<r.right+12&&e.clientY>r.top-12&&e.clientY<r.bottom+12){laatst=performance.now();f(e)}};
 el.addEventListener('pointerup',op);el.addEventListener('pointercancel',op);
 el.addEventListener('click',e=>{if(performance.now()-laatst>700&&!el.disabled)f(e)})}; // toetsenbord en voorleeshulp

/* ---------- de stuurhut ---------- */
const STANDEN=[{g:1,t:'VOL',n:'vol vooruit',a:-90,b:-105,e:-75},{g:.6,t:'HALF',n:'half vooruit',a:-57.5,b:-75,e:-40},{g:.3,t:'LANGZAAM',n:'langzaam vooruit',a:-10.5,b:-40,e:19},{g:0,t:'STOP',n:'stop',a:37,b:19,e:55},{g:-.4,t:'ACHTER',n:'achteruit',a:80,b:55,e:105}];
ui.STANDEN=STANDEN;
const WMAX=150;   // graden die het wiel naar elke kant draait
const rad=a=>a*Math.PI/180,pol=(a,r)=>[(100+Math.sin(rad(a))*r).toFixed(1),(100-Math.cos(rad(a))*r).toFixed(1)];
const boog=(a,b,r1,r2)=>'M'+pol(a,r2)+'A'+r2+' '+r2+' 0 0 1 '+pol(b,r2)+'L'+pol(b,r1)+'A'+r1+' '+r1+' 0 0 0 '+pol(a,r1)+'Z';
const wijzerplaat=()=>'<svg class="shplaat" viewBox="0 0 200 200" aria-hidden="true">'+STANDEN.map((s,i)=>'<path class="vak'+(s.g===0?' stop':'')+'" data-i="'+i+'" d="'+boog(s.b,s.e,57,87)+'"/>').join('')+
 STANDEN.map((s,i)=>{const p=pol(s.a,72);return'<text class="'+(s.g===0?'stop':'')+'" data-i="'+i+'" transform="translate('+p[0]+' '+p[1]+') rotate('+s.a+')" y="6.200">'+s.t+'</text>'}).join('')+'<path class="merk" d="M100 148v26M92 155h16M84 160c2 10 8 14 16 14s14-4 16-14"/><circle class="merk" cx="100" cy="143" r="4.5"/></svg>';
ui.gekanteld=()=>innerWidth>innerHeight&&innerHeight<=480&&innerWidth>=560;
ui.stuurhut=(houder,o)=>{o=o||{};const max=o.max||12;
 const el=document.createElement('div');el.className='stuurhut';
 el.innerHTML='<div class="shblad"></div><div class="shblad rechts"></div>'+
 '<div class="shwiel" role="slider" tabindex="0" aria-label="Stuurwiel" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><i class="shpaal"></i><i class="shwielschaduw"></i><i class="shwielrad"></i></div>'+
 '<div class="shmeter" role="img" aria-label="0 knopen"><svg viewBox="0 0 100 100" aria-hidden="true">'+(()=>{let s='';for(let i=0;i<=12;i++){const a=-130+i*260/12,c=Math.sin(rad(a)),d=-Math.cos(rad(a)),q=i%3?38:35.5;s+='<path d="M'+(50+c*42).toFixed(1)+' '+(50+d*42).toFixed(1)+'L'+(50+c*q).toFixed(1)+' '+(50+d*q).toFixed(1)+'"/>';if(i%3===0&&i%12)s+='<text x="'+(50+c*26).toFixed(1)+'" y="'+(50+d*27+6).toFixed(1)+'">'+Math.round(i*max/12)+'</text>'}return s})()+'</svg><i class="shnaald"></i><b class="shtel">0,0</b></div>'+
 '<div class="shtele" role="slider" tabindex="0" aria-label="Scheepstelegraaf" aria-valuemin="-40" aria-valuemax="100" aria-valuenow="0" aria-valuetext="stop">'+wijzerplaat()+'<i class="shhendelschaduw"></i><i class="shhendel"></i></div>'+
 '<button type="button" class="shsleep"><i></i><span>Sleepboot<small></small></span></button>';
 houder.appendChild(el);
 const $=q=>el.querySelector(q),wiel=$('.shwiel'),rad_=$('.shwielrad'),wsch=$('.shwielschaduw'),tele=$('.shtele'),hen=$('.shhendel'),hsch=$('.shhendelschaduw'),naald=$('.shnaald'),tel=$('.shtel'),meter=$('.shmeter'),sleep=$('.shsleep'),sprijs=$('.shsleep small');
 sprijs.textContent=o.prijs||'';
 let weg=false,wh=0,wv=null,terug=false,raf=0,last=0,stand=3,hh=STANDEN[3].a,hv=null,kn=null,gemeld=0;
 const toonWiel=()=>{const t='rotate('+wh.toFixed(2)+'deg)';rad_.style.transform=t;wsch.style.transform=t;wiel.setAttribute('aria-valuenow',Math.round(wh/WMAX*100))};
 const meldWiel=()=>{const s=Math.max(-1,Math.min(1,wh/WMAX));if(s===gemeld)return;gemeld=s;if(o.stuur)o.stuur(s)};
 const toonHendel=()=>{const t='rotate('+hh.toFixed(2)+'deg)';hen.style.transform=t;hsch.style.transform=t};
 const toonStand=()=>{const s=STANDEN[stand];tele.setAttribute('aria-valuenow',Math.round(s.g*100));tele.setAttribute('aria-valuetext',s.n);[].forEach.call(el.querySelectorAll('.shplaat [data-i]'),q=>q.classList.toggle('aan',+q.getAttribute('data-i')===stand))};
 const kies=(i,stil)=>{if(i===stand)return;stand=i;toonStand();if(!stil){if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}if(o.gas)o.gas(STANDEN[i].g,STANDEN[i].n)}};
 const lus=n=>{raf=0;if(weg)return;const d=Math.min(50,n-last)/1000;last=n;let door=false;
  if(terug){wh*=Math.pow(.11,d);wh-=Math.sign(wh)*Math.min(Math.abs(wh),26*d);if(Math.abs(wh)<.3){wh=0;terug=false}else door=true;toonWiel();meldWiel()}
  if(!hv){const doel=STANDEN[stand].a,v=doel-hh;if(Math.abs(v)>.2){hh+=v*Math.min(1,d*16);door=true}else hh=doel;toonHendel()}
  if(door)start()};
 const start=()=>{if(!raf&&!weg){if(!terug&&!hv)0;raf=requestAnimationFrame(lus)}};
 const wek=()=>{if(!raf)last=performance.now();start()};
 const hoek=(e,x)=>{const r=x.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2;return{h:Math.atan2(a,-b)*180/Math.PI,r:Math.hypot(a,b)/r.width}};
 const pak=(x,e)=>{e.preventDefault();try{x.setPointerCapture(e.pointerId)}catch(_){}};
 wiel.addEventListener('pointerdown',e=>{if(e.button)return;pak(wiel,e);terug=false;const p=hoek(e,wiel);wv={id:e.pointerId,h:p.h,r:p.r}});
 wiel.addEventListener('pointermove',e=>{if(!wv||e.pointerId!==wv.id)return;const p=hoek(e,wiel);let d=p.h-wv.h;d-=Math.round(d/360)*360;wv.h=p.h;if(p.r<.07||wv.r<.07){wv.r=p.r;return}wv.r=p.r;wh=Math.max(-WMAX,Math.min(WMAX,wh+d));toonWiel();meldWiel()});
 const wlos=e=>{if(!wv||e.pointerId!==wv.id)return;wv=null;if(wh){terug=true;wek()}};
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>wiel.addEventListener(n,wlos));
 const trek=e=>{const p=hoek(e,tele);if(p.r<.06)return;let h=p.h;if(h>STANDEN[4].a)h=h>175?STANDEN[0].a:STANDEN[4].a;if(h<STANDEN[0].a)h=h<-175?STANDEN[4].a:STANDEN[0].a;
  if(hv.v&&Math.abs(h-hv.v)>140)h=hv.v;hv.v=h;let i=STANDEN.findIndex(s=>h<s.e);if(i<0)i=4;kies(i);hh=STANDEN[i].a+(h-STANDEN[i].a)*.35;toonHendel()}; // de hendel kleeft aan de vaste stand
 tele.addEventListener('pointerdown',e=>{if(e.button)return;pak(tele,e);hv={id:e.pointerId,v:0};trek(e)});
 tele.addEventListener('pointermove',e=>{if(hv&&e.pointerId===hv.id)trek(e)});
 const hlos=e=>{if(!hv||e.pointerId!==hv.id)return;hv=null;wek()};
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>tele.addEventListener(n,hlos));
 // een iPhone meldt niet altijd dat een vinger weg is (melding, schermafbeelding, ander venster): een nieuwe vinger neemt dus altijd over, en alles gaat los zodra er geen vinger meer op het scherm is
 const los=()=>{if(wv){wv=null;if(wh)terug=true;wek()}if(hv){hv=null;wek()}};
 const geenVinger=e=>{if(e.touches&&!e.touches.length)los()},weggegaan=()=>{if(document.hidden)los()};
 const LUISTER=[[window,'touchend',geenVinger],[window,'touchcancel',geenVinger],[window,'pointerup',e=>{wlos(e);hlos(e)}],[window,'pointercancel',e=>{wlos(e);hlos(e)}],[window,'blur',los],[window,'pagehide',los],[document,'visibilitychange',weggegaan]];
 LUISTER.forEach(l=>l[0].addEventListener(l[1],l[2],true));
 ui.tik(sleep,()=>{if(o.sleepboot)o.sleepboot()});
 const zet=z=>{
  if(z.stuur!=null&&!wv&&Math.abs(z.stuur-gemeld)>.001){terug=false;gemeld=z.stuur;wh=z.stuur*WMAX;toonWiel()}
  if(z.gas!=null&&!hv){let b=0;STANDEN.forEach((s,i)=>{if(Math.abs(s.g-z.gas)<Math.abs(STANDEN[b].g-z.gas))b=i});if(b!==stand){kies(b,true);wek()}}
  if(z.knopen!=null){const k=Math.round(Math.abs(z.knopen)*10)/10;if(k!==kn){kn=k;naald.style.transform='rotate('+(-130+Math.min(1.03,k/max)*260).toFixed(1)+'deg)';const t=ui.getal(k,1);tel.textContent=t;meter.setAttribute('aria-label',t+' knopen')}}
  if(z.sleepboot){if(z.sleepboot.uit!=null)sleep.disabled=!!z.sleepboot.uit;if(z.sleepboot.prijs!=null)sprijs.textContent=z.sleepboot.prijs}};
 toonWiel();toonHendel();toonStand();zet({knopen:0});
 return{el,zet,los,ruimte(){const r=el.getBoundingClientRect();if(ui.gekanteld()){const a=$('.shblad').getBoundingClientRect(),b=$('.shblad.rechts').getBoundingClientRect();return{onder:0,links:a.width,rechts:b.width}}return{onder:r.height,links:0,rechts:0}},weg(){weg=true;cancelAnimationFrame(raf);LUISTER.forEach(l=>l[0].removeEventListener(l[1],l[2],true));if(el.parentNode)el.parentNode.removeChild(el)}}};

/* ---------- zeekaart ---------- */
const my=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360))*180/Math.PI;
ui.zeekaart=(houder,o)=>{const NS='http://www.w3.org/2000/svg',G=o.gebied||[-17,30.2,19.9,63.7],K=20,X=l=>(l-G[0])*K,Y=b=>(my(G[3])-my(b))*K,B=(G[2]-G[0])*K,H=Y(G[1]);
 const pad=a=>a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
 // het land is in kaart.js afgeknipt op de rand: trek die rand buiten het vel, anders loopt er een kustlijn
 const uit=p=>o.wereld?p[1]>73.9?[p[0],80]:p:[p[0]>32.98?38:p[0],p[1]>75.98?79:p[1]<30.02?24:p[1]];
 const vel=document.createElement('div');vel.className='zkvel';houder.appendChild(vel);
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','zeekaart');svg.setAttribute('viewBox','0 0 '+B.toFixed(0)+' '+H.toFixed(0));svg.setAttribute('preserveAspectRatio','xMidYMid slice');
 let s='<g class="zkgraden">';const st=o.wereld?15:5;for(let l=Math.ceil(G[0]/st)*st;l<=G[2];l+=st)s+='<path d="M'+X(l)+' 0V'+H.toFixed(0)+'"/>';for(let b=Math.ceil(G[1]/st)*st;b<=G[3];b+=st)s+='<path d="M0 '+Y(b).toFixed(1)+'H'+B+'"/>';s+='</g>';
 const land=(o.land||[]).map(r=>pad(r.map(uit))+'Z').join('');
 s+='<clipPath id="zkknip"><rect width="'+B+'" height="'+H.toFixed(1)+'"/></clipPath><g clip-path="url(#zkknip)"><path class="zkdiep" d="'+land+'"/><path class="zkkust" d="'+land+'"/><path class="zkland" d="'+land+'"/></g>';
 s+='<path class="zkrivier" d="'+(o.rivieren||[]).map(pad).join('')+'"/>';
 s+='<path class="zkroute" d=""/><g class="zkvloot"></g><g class="zkboot" hidden="hidden"><path d="M-9 -3.500H5L11 0 5 3.500H-9Z"/></g><g class="zkhavens"></g>';
 svg.innerHTML=s;houder.appendChild(svg);const $=q=>svg.querySelector(q),hg=$('.zkhavens'),route=$('.zkroute'),boot=$('.zkboot');let doel=o.doel;
 // klassiek: het land als echte beeldpunten van 3 px op een eigen laag
 let px=null;if(isLicht()){px=document.createElement('canvas');px.className='zkpixel';houder.insertBefore(px,svg)}
 const pixels=sch=>{const w=Math.ceil(svg.clientWidth/3),h=Math.ceil(svg.clientHeight/3);if(!w||!h||px._k===w+' '+h+' '+sch.toFixed(4))return;px.width=w;px.height=h;px._k=w+' '+h+' '+sch.toFixed(4);px.style.width=w*3+'px';px.style.height=h*3+'px';
  const g=px.getContext('2d'),k=sch/3,ox=-vx*k,oy=-vy*k;g.beginPath();g.rect(Math.round(ox),Math.round(oy),Math.round(B*k),Math.round(H*k));g.clip();g.fillStyle='#000';if(o.wereld)g.beginPath();(o.land||[]).forEach(r=>{if(!o.wereld)g.beginPath();r.forEach((q,i)=>{const p=uit(q);g[i?'lineTo':'moveTo'](X(p[0])*k+ox,Y(p[1])*k+oy)});if(o.wereld)g.closePath();else g.fill()});if(o.wereld)g.fill('evenodd');
  const im=g.getImageData(0,0,w,h),d=im.data,L=new Uint8Array(w*h);for(let i=0;i<w*h;i++)L[i]=d[i*4+3]>127?1:0;const is=(x,y)=>x<0||y<0||x>=w||y>=h||L[y*w+x],zuid=(Y(37.3)*k+oy),wx=X(22)*k+ox,wy=Y(24.5)*k+oy,wb=44*K*k,wh=(Y(13.5)-Y(35.5))/2*k,zand=(Y(43)*k+oy),oost=X(0)*k+ox;
  const verf=(i,r,a,b)=>{d[i*4]=r;d[i*4+1]=a;d[i*4+2]=b;d[i*4+3]=255};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(L[i]){const rand=!is(x-1,y)||!is(x+1,y)||!is(x,y-1)||!is(x,y+1),z=o.wereld?Math.pow((x-wx)/wb,2)+Math.pow((y-wy)/wh,2)<1:y>zuid;   // wereld: enkel de woestijn is zand
   if(z)rand?verf(i,220,168,104):verf(i,232,204,128);else if(rand)verf(i,63,140,60);else if(!o.wereld&&y>zand&&x<oost&&(x+y)%3===0)verf(i,232,204,128);else if((x*7+y*13)%61===0)verf(i,63,140,60);else verf(i,88,168,72)}else if(is(x-1,y-2)&&x>0&&y>1)verf(i,40,72,160);else d[i*4+3]=0}
  g.putImageData(im,0,0)};
 // uitsnede: alle havens passen altijd in beeld, naast een briefje dat over de kaart ligt (gekanteld)
 let vx=0,vy=0;const uitsnede=()=>{const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h||o.gebied||!(o.havens||[]).length){const q=Math.max(w/B,h/H)||1;vx=(B-w/q)/2;vy=(H-h/q)/2;svg._vrij=w;vel.style.left=-vx*q+'px';vel.style.top=-vy*q+'px';vel.style.width=B*q+'px';vel.style.height=H*q+'px';return q}
  let re=0;const br=houder.parentNode&&houder.parentNode.querySelector('.briefje');if(br&&getComputedStyle(br).position==='absolute')re=br.offsetWidth+12;
  const a=o.havens.map(q=>X(q.lon)),b=o.havens.map(q=>Y(q.lat)),x0=Math.min.apply(0,a),x1=Math.max.apply(0,a),y0=Math.min.apply(0,b),y1=Math.max.apply(0,b),L=26,R=40,T=h<320?20:34,O=h<320?16:26;
  const u=Math.max((x1-x0)/Math.max(60,w-re-L-R),(y1-y0)/Math.max(60,h-T-O));vx=(x0+x1)/2-u*(L+(w-re-L-R)/2);vy=(y0+y1)/2-u*(T+(h-T-O)/2);svg.setAttribute('viewBox',vx.toFixed(2)+' '+vy.toFixed(2)+' '+(w*u).toFixed(2)+' '+(h*u).toFixed(2));svg._vrij=w-re;vel.style.left=-vx/u+'px';vel.style.top=-vy/u+'px';vel.style.width=B/u+'px';vel.style.height=H/u+'px';return 1/u};
 // havens die dicht bij elkaar liggen (Wetteren en Antwerpen): de stip die het dichtst bij de vinger ligt, wint
 const dichtst=e=>{let best='',bs=26;if(e.type==='pointerup')[].forEach.call(hg.children,g=>{const r=g.querySelector('.zkstip').getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bs){bs=d;best=g.getAttribute('data-haven')}});return best};
 const teken=()=>{const sch=uitsnede(),u=1/sch;if(px)pixels(sch);  // tekst blijft even groot bij elke schaal
  const links=vx,rand=links+(svg._vrij||svg.clientWidth)*u,bezet=[],lt=svg.clientHeight<380?.88:1;  // lt: iets kleinere letters op een klein kaartje
 
  const lijst=(o.havens||[]).map(h=>({h,x:X(h.lon),y:Y(h.lat),w:((h.naam+(h.extra?' '+h.extra:'')).length*(h.id===doel||h.id===o.hier?8.5:7.6)*lt+6)*u,hoog:19*lt*u}));
  // elk label zoekt de plek met de minste botsingen: rechts, links, boven, onder
  lijst.forEach(q=>bezet.push([q.x-8*u,q.y-8*u,q.x+8*u,q.y+8*u]));
  (o.route||[]).forEach((p,i,r)=>{if(i)for(let t=.17;t<1;t+=.165){const x=X(r[i-1][0]+(p[0]-r[i-1][0])*t),y=Y(r[i-1][1]+(p[1]-r[i-1][1])*t);bezet.push([x-2*u,y-2*u,x+2*u,y+2*u,1.5])}});
  lijst.sort((a,b)=>(b.h.id===doel)-(a.h.id===doel));
  hg.innerHTML=lijst.map(q=>{const r=(q.h.id===doel?19:q.h.id===o.hier?15:12)*u,ops=[['start',q.x+r,q.y],['end',q.x-r,q.y],['middle',q.x,q.y-19*u],['middle',q.x,q.y+19*u],['start',q.x+r,q.y+14*u],['end',q.x-r,q.y+14*u],['start',q.x+r,q.y-14*u],['end',q.x-r,q.y-14*u],['start',q.x+r,q.y+27*u],['end',q.x-r,q.y+27*u],['start',q.x+r,q.y-27*u],['end',q.x-r,q.y-27*u]];let best=null,bs=1e9;
   ops.forEach((p,i)=>{const x0=p[0]==='start'?p[1]:p[0]==='end'?p[1]-q.w:p[1]-q.w/2,k=[x0,p[2]-q.hoog/2,x0+q.w,p[2]+q.hoog/2];let f=i*.1;bezet.forEach(z=>{if(k[0]<z[2]&&k[2]>z[0]&&k[1]<z[3]&&k[3]>z[1])f+=z[4]||5});if(k[0]<links+4*u||k[2]>rand-4*u)f+=200;if(f<bs){bs=f;best=[p,k]}});const naamloos=bs>=12&&bs<200&&q.h.id!==doel&&q.h.id!==o.hier;best[1][4]=12;if(!naamloos)bezet.push(best[1]);   // geen plek vrij: liever geen naam dan twee over elkaar
   const p=best[0],kl=q.h.id===o.hier?' hier':q.h.id===doel?' doel':q.h.uit?' uit':'';
   return'<g class="zkhaven'+kl+(q.h.uit&&kl===' doel'?' uit':'')+'" data-haven="'+esc(q.h.id)+'" role="button" tabindex="0" aria-label="'+esc(q.h.naam)+(q.h.uit?', daar kan je boot niet naartoe':'')+'"><circle class="zkraak" cx="'+q.x+'" cy="'+q.y+'" r="'+24*u+'"/>'+(kl===' doel'?'<path class="zkkring" stroke-width="'+2.4*u+'" d="M'+(q.x-13*u)+' '+(q.y+3*u)+'c'+-3*u+' '+-20*u+' '+26*u+' '+-23*u+' '+28*u+' '+-3*u+'c'+u+' '+19*u+' '+-28*u+' '+19*u+' '+-29*u+' '+-1*u+'c0 '+-9*u+' '+5*u+' '+-14*u+' '+12*u+' '+-15*u+'"/>':'')+
   '<circle class="zkstip" cx="'+q.x+'" cy="'+q.y+'" r="'+(kl===' hier'?6.5:5.5)*u+'" stroke-width="'+2*u+'"/><text x="'+p[1]+'" y="'+(p[2]+5.5*u)+'" text-anchor="'+p[0]+'" font-size="'+(kl===' doel'||kl===' hier'?19:17)*lt*u+'" stroke-width="'+4.5*u+'">'+(naamloos?'':esc(q.h.naam))+(q.h.extra?'<tspan class="zkextra"> '+esc(q.h.extra)+'</tspan>':'')+'</text></g>'}).join('');
  $('.zkvloot').innerHTML=(o.vloot||[]).map(p=>'<path transform="translate('+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)+') scale('+u+')" d="M-10 1H10L7 7H-7ZM-6 1V-4H0V1M2 1V-9L9 1Z"/>').join('');
  $('.zkrivier').setAttribute('stroke-width',4*u);route.setAttribute('stroke-width',3*u);route.setAttribute('stroke-dasharray',9*u+' '+6*u);boot.setAttribute('data-u',u);
  [].forEach.call(hg.children,g=>ui.tik(g,e=>{if(o.kies)o.kies(dichtst(e)||g.getAttribute('data-haven'))}))};
 const zet=z=>{if(z.doel!==undefined&&z.doel!==doel){doel=z.doel;teken()}if(z.hier!==undefined&&z.hier!==o.hier){o.hier=z.hier;teken()}if(z.route!==undefined){o.route=z.route;teken()}if(z.route!==undefined)route.setAttribute('d',z.route&&z.route.length?pad(z.route):'');
  if(z.boot!==undefined){if(z.boot==null||!route.getAttribute('d')){boot.setAttribute('hidden','hidden')}else{const L=route.getTotalLength(),t=Math.max(0,Math.min(1,z.boot))*L,a=route.getPointAtLength(Math.max(0,t-2)),b=route.getPointAtLength(Math.min(L,t+2)),h=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;boot.removeAttribute('hidden');boot.setAttribute('transform','translate('+b.x.toFixed(1)+' '+b.y.toFixed(1)+') rotate('+h.toFixed(1)+') scale('+(1.3*boot.getAttribute('data-u')).toFixed(3)+')')}}};
 teken();zet({route:o.route});const op=()=>teken();addEventListener('resize',op);let ro=null;if(window.ResizeObserver){ro=new ResizeObserver(op);ro.observe(houder)}
 return{el:svg,zet,weg(){if(ro)ro.disconnect();removeEventListener('resize',op);if(vel.parentNode)vel.parentNode.removeChild(vel);if(px&&px.parentNode)px.parentNode.removeChild(px);if(svg.parentNode)svg.parentNode.removeChild(svg)}}};
})();
