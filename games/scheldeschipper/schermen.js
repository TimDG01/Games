/* Scheldeschipper: de schermen aan wal (haven, markt, tanken, werf, winkel, logboek, zeekaart) en het varen over de kaart.
   KM.schermen.bouw() zet de vaste stukken klaar (voor DOMContentLoaded, anders kent version.js de geluidsknoppen niet).
   KM.schermen.toon(naam,arg) opent een scherm. Elk scherm in S heeft open(el,arg) en eventueel weg(). Aanmeren staat in spel.js. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,U=KM.ui,D=KM.data,V=KM.vloot,OP=KM.opdrachten,HA=KM.hangar,BA=KM.basis,PR=KM.prestige,ST=KM.stappen,$=id=>document.getElementById(id);
const SC=KM.schermen={nu:'',S:{}},S=SC.S;
const esc=U.esc,euro=K.euro,klank=(n,v)=>KM.klank&&KM.klank(n,v);
const TITEL={haven:'Haven',markt:'Markt',prijzen:'Prijzen',tank:'Tanken',werf:'Werf',bank:'Bank',winkel:'Botenwinkel',vloot:'Je vloot',basis:'Basishaven',prestige:'Prestige',havenkantoor:'Havenkantoor',opdrachten:'Opdrachten',hangar:'Hangar',logboek:'Logboek',kaart:'Zeekaart',varen:'Onderweg',aanmeren:'Haven'};
const procent=v=>v>0&&v<1?'minder dan 1 procent':Math.round(v)+' procent';
const som=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
const klein=t=>t.indexOf('IJ')===0?'ij'+t.slice(2):t.charAt(0).toLowerCase()+t.slice(1);

SC.bouw=()=>{
  for(const n in TITEL){
    const el=$('s-'+n),thuis=n==='haven'||n==='varen'||n==='aanmeren';
    el.innerHTML=U.balk(TITEL[n],{terug:thuis?'':'terug-'+n,menu:'menu-'+n})+'<div class="inhoud"></div>';
    if(!thuis)$('terug-'+n).onclick=()=>SC.terug();
    $('menu-'+n).onclick=()=>KM.spel.menu();
  }
};
const titel=(n,t)=>{const e=$('s-'+n).querySelector('.balk .plaat span');if(e.textContent!==t)e.textContent=t;};
SC.toon=(n,arg)=>{
  const oud=SC.nu;if(oud&&S[oud]&&S[oud].weg)S[oud].weg();
  if((n==='kaart'||n==='prijzen')&&oud!=='kaart'&&oud!=='prijzen'&&oud!=='werf')SC.kaartVan=oud==='markt'||oud==='opdrachten'?oud:'';   // de pijl gaat altijd naar het vorige scherm
  for(const k in TITEL)$('s-'+k).hidden=k!==n;
  SC.nu=n;const el=$('s-'+n).querySelector('.inhoud');el.innerHTML='';zetTabs(n);S[n].open(el,arg);
  const r=el.querySelector('.rol');if(r)U.rol(r);
  if(KM.sfeer)KM.sfeer(n);
};
SC.terug=()=>{if(S[SC.nu].terug&&S[SC.nu].terug())return;SC.toon('haven');};
// op een scherm dat dieper ligt: altijd helemaal onderaan, met de naam van waar je naartoe gaat (wens van de eigenaar)
const terugKnop=t=>U.knop(t,{klas:'terugknop',data:{doe:'terug'}});
const bord=()=>'<div class="geldhoek">'+U.geld(KM.S.geld)+'</div>';
// een knop in een scherm: data-doe="naam", met de functies in f
function knoppen(el,f){el.onclick=e=>{const b=e.target.closest('[data-doe]');if(b&&!b.disabled&&f[b.getAttribute('data-doe')])f[b.getAttribute('data-doe')](b);};}
const leen=()=>KM.S.lening>=1?'Je leent '+euro(KM.S.lening)+' van de bank.':'';

/* ---------- een blad papier over het scherm ---------- */
// {titel,rechts,html,knoppen:[{tekst,soort,sub,doe}]}; de laatste knop is de gewone uitweg (Escape)
SC.brief=o=>{
  const v=$('briefvak');let dicht=false;const sinds=performance.now();
  v.innerHTML=U.briefje('<div class="lijf">'+o.html+'</div><div class="knoprij2">'+o.knoppen.map((k,i)=>U.knop(k.tekst,{soort:k.soort||'gewoon',klas:k.klas,sub:k.sub,data:{nr:i}})).join('')+'</div>',{titel:o.titel,rechts:o.rechts});
  if(o.lees){const l=v.querySelector('.lijf'),lb=SITE_VOORLEES.knop(()=>[v.querySelector('h2')].concat([].slice.call(l.querySelectorAll('p'))));l.insertBefore(lb,l.firstChild);}
  v.hidden=false;U.rol(v.querySelector('.lijf'));
  const doe=i=>{if(dicht||performance.now()-sinds<300)return;dicht=true;v.hidden=true;v.innerHTML='';SC.briefWeg=null;if(o.knoppen[i].doe)o.knoppen[i].doe();if(o.na)o.na();};
  v.onclick=e=>{const b=e.target.closest('[data-nr]');if(b)doe(+b.getAttribute('data-nr'));};
  SC.briefWeg=()=>doe(o.knoppen.length-1);
  const b=v.querySelectorAll('.knop');SITE_FOCUS(b[b.length-1],v);
};

// je eigen geld is niet genoeg: eerst vragen, dan pas lenen. o = {titel, wat, kost, leen(), eigen:{tekst,doe}}
const renteDag=k=>{const r=k*K.bank().rente;return r<.01?'minder dan 1 cent':euro(r,r<100?2:0);};
SC.leen=o=>{
  const s=KM.S,tekort=o.kost-s.geld;if(tekort<=.005){o.leen();return;}
  const bedrag=euro(Math.ceil(tekort));
  SC.brief({titel:'Niet genoeg geld',lees:true,html:'<p>'+esc(o.wat)+' kost <b>'+euro(Math.ceil(o.kost))+'</b>. Je hebt zelf <b>'+euro(Math.floor(s.geld))+'</b>.</p><p>De bank kan je <b>'+bedrag+'</b> lenen. Dat kost '+renteDag(tekort)+' rente per dag.</p>'+(s.lening>=1?'<p>Je leende al '+euro(s.lening)+'.</p>':''),
    knoppen:[{tekst:'Leen '+bedrag,soort:'hoofd',doe:o.leen},o.eigen||{tekst:'Niet lenen'}]});
};

/* ---------- haven ---------- */
// Vier groepen: op de kade een bord per groep, binnen een groep tabbladen. Wat nog op slot is, staat er grijs bij met wanneer het vrijkomt.
const GROEPEN=[{id:'handel',naam:'Handel',icoon:'markt',in:['markt','opdrachten','hangar']},{id:'onderhoud',naam:'Onderhoud',icoon:'werf',in:['tank','werf']},{id:'rederij',naam:'Rederij',icoon:'boot',in:['winkel','vloot','basis']},{id:'kantoor',naam:'Kantoor',icoon:'zaken',in:['bank','logboek','havenkantoor','prestige']}];
const KORT={markt:'Markt',opdrachten:'Opdrachten',hangar:'Hangar',tank:'Tanken',werf:'Werf',winkel:'Botenwinkel',vloot:'Vloot',basis:'Basishaven',bank:'Bank',logboek:'Logboek',havenkantoor:'Havenkantoor',prestige:'Prestige'};
// uitleg bij iets dat nog op slot is
const opSlot=l=>SC.brief({titel:l.length>1?'Nog op slot':ST.naam(l[0])+': nog op slot',lees:true,html:l.map(id=>{const q=D.STAPPEN.filter(x=>x.id===id)[0];return'<p>'+(l.length>1?'<b>'+esc(q.naam)+'</b><br>':'')+q.wat+'</p><p>Dit komt vrij '+esc(ST.slot(id))+'.</p>';}).join(''),knoppen:[{tekst:'Goed',soort:'hoofd'}]});
function zetTabs(n){
  const sec=$('s-'+n),oud=sec.querySelector('.tabs'),g=GROEPEN.filter(q=>q.in.indexOf(n)>=0)[0];if(oud)sec.removeChild(oud);if(!g)return;
  const d=document.createElement('div');d.innerHTML=U.tabs(g.in.filter(ST.zicht).map(id=>({id,naam:KORT[id],slot:ST.slot(id)})),n);const t=d.firstChild;sec.insertBefore(t,sec.querySelector('.inhoud'));
  t.onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;const id=b.getAttribute('data-tab');klank('tik');if(ST.slot(id))opSlot([id]);else SC.toon(id);};
}
const rangDoel=()=>{const r=KM.rang.hierna(),o=KM.rang.ooit(),s=r&&KM.rang.stand(r);
  return(r?'<p><b>Volgende rang: '+esc(r.naam)+'</b></p><p>'+esc(r.doel)+(r.tel?' Je hebt er nu '+K.nl(s[0])+'.':'')+'</p>':'<p>Hoger kan niet. Je hebt alle rangen gehaald.</p>')+(o?'<p>In een vorige rederij haalde je al <b>'+esc(o.naam)+'</b>.</p>':'');};
// een nieuwe rang: feestelijk, met een kleine premie
SC.rangbericht=()=>{
  const q=KM.rang.bevorder();if(!q)return false;klank('hoorn',.6);klank('munten',.6);
  SC.brief({titel:'Je bent nu '+klein(q.rang.naam)+'!',lees:true,html:'<div class="vlootgroot">'+U.boot(K.actief().id)+'</div>'+(q.meer?'<p>Er zijn nu rangen, van matroos tot grote reder. Dit is de rang die bij je rederij past.</p>':'')+'<p>Je krijgt een premie van <b>'+euro(q.premie)+'</b>.</p>'+rangDoel(),knoppen:[{tekst:'Hoera!',soort:'hoofd'}],na:()=>SC.toon('haven')});return true;
};
S.haven={open(el){
  const s=KM.S,b=K.actief(),t=K.type(b),h=K.haven(s.haven),best=KM.bestemming.id();titel('haven',h.naam);
  const vol=K.vulling(b),opd=s.opdracht,g=HA.van(s.haven);
  // op elk bord: de naam, klein eronder wat erin zit, en hoogstens één regel nieuws. Het dringendste eerst, anders wat er het eerst vrijkomt
  const nieuws1={
    handel:()=>opd?['Naar '+havenNaam(opd.naar)+': '+termijn(opd),OP.nog(opd)<=1]:g&&HA.vol(g)?[K.hoeveel(HA.vol(g))+' in je hangar']:null,
    onderhoud:()=>{const tk=Math.round(b.tank/t.tank*100);return b.schade>=10?['Schade: '+procent(b.schade),true]:tk<=25?['Tank '+tk+' procent vol',true]:null;},
    rederij:()=>BA.bijnaLeeg()?['Pot bijna leeg',true]:V.inKas()>=1?[K.kort(V.inKas())+' in de kas']:null,
    kantoor:()=>PR.tekoop()?[ankerTekst(s.prestige.ankers)]:null};
  const eerst=id=>D.STAPPEN.findIndex(x=>x.id===id);
  const groepen=()=>GROEPEN.map(q=>{const dicht=q.in.filter(x=>ST.zicht(x)&&ST.slot(x)).sort((x,y)=>eerst(x)-eerst(y)),uit=dicht.length===q.in.length,r=uit?null:nieuws1[q.id]();
    return{id:q.id,naam:q.naam,icoon:q.icoon,uit,inhoud:q.in.filter(ST.zicht).map(id=>({naam:KORT[id],slot:dicht.indexOf(id)>=0})),sub:r?r[0]:'',let:r&&r[1],slot:!r&&dicht.length?KORT[dicht[0]]+' '+ST.slot(dicht[0]):''};});
  const rij=botenRij(),wacht=V.onderweg()+V.klaar().length;$('s-haven').classList[rij?'add':'remove']('metrij');
  el.innerHTML=rij+'<div class="geldhoek">'+U.geld(s.geld)+(KM.rang.zicht()?U.knop(KM.rang.nu().naam,{klas:'rangknop',label:'Je rang: '+KM.rang.nu().naam,data:{doe:'rang'}}):'')+'</div><div class="geldhoek dagbord">'+U.plaat('Dag '+K.nl(s.dag))+'</div>'+'<div class="rol">'+U.kade('vol-'+b.id+'-'+vol.niveau+(vol.soort?'-'+vol.soort:''))+U.groepen(groepen())+'</div><div class="voet">'+(wacht?U.knop('Volgende dag',{sub:V.klaar().length?V.klaar().length===1?'1 boot vertrekt':V.klaar().length+' boten vertrekken':'Wacht in de haven',data:{doe:'dag'}}):'')+U.knop(wacht?'Zeekaart':'Naar de zeekaart',{soort:'hoofd',sub:best?'Bestemming: '+havenNaam(best):'',data:{doe:'kaart'}})+wachtKnop()+'</div>';
  const r=el.querySelector('.botenrij');if(r)r.onclick=e=>{const q=e.target.closest('button');if(!q)return;if(q.hasAttribute('data-lijst')){klank('tik');botenLijst();}else naarBoot(+q.getAttribute('data-boot'));};
  knoppen(el,{wacht:()=>{if(V.wachtOpBoot()){klank('tik');SC.toon('haven');}},dag:()=>{if(V.volgendeDag()){klank('tik');SC.toon('haven');}},kaart:()=>SC.toon('kaart'),rang:()=>{klank('tik');SC.brief({titel:KM.rang.nu().naam,rechts:'je rang',lees:true,html:rangDoel(),knoppen:[{tekst:'Goed',soort:'hoofd'}]});}});
  el.querySelector('.groepen').onclick=e=>{const q=e.target.closest('[data-groep]');if(!q)return;klank('tik');const id=q.getAttribute('data-groep'),l=GROEPEN.filter(x=>x.id===id)[0].in,vrij=l.filter(x=>!ST.slot(x));
    if(!vrij.length)return opSlot(l);
    SC.toon(id==='onderhoud'&&b.schade>=10&&b.tank>t.tank*.25?'werf':id==='rederij'&&BA.bijnaLeeg()?'basis':id==='rederij'&&V.inKas()>=1?'vloot':vrij[0]);};
}};

/* ---------- je boten, boven in de haven ---------- */
// enkel boten zonder kapitein. Met twee staan ze naast elkaar; vanaf drie staat naast je eigen boot een knop die ze allemaal in een lijst toont (keuze van de eigenaar)
const bootKnop=(b,klas,tekst,soort)=>'<button type="button" class="rijboot'+klas+'" data-boot="'+b.nr+'">'+U.boot(b.id)+'<span><b>'+esc(V.naam(b))+(soort?' <em>'+esc(klein(K.type(b).naam))+'</em>':'')+'</b><small>'+esc(tekst)+'</small></span></button>';
const ladingVan=b=>{const l=b.ruim.concat(K.vracht(b)||[]);return l.length?som(l.map(q=>K.hoeveel(q.ton,b)+' '+klein(K.ware(q.ware).naam))):'leeg ruim';};
const nogVaren=b=>'nog '+dagenTekst(Math.max(1,b.vaart.aan-KM.S.dag));
// meer dagen ineens wachten; zegt erbij als je opdracht daardoor te laat komt
function wachtKnop(){
  const n=V.eerste(),s=KM.S,o=s.opdracht,b=o&&V.vind(o.boot);if(n<2)return'';
  return U.knop('Wacht tot er een boot aankomt',{klas:'terugknop',sub:'Nog '+dagenTekst(n)+(o&&b&&!b.vaart&&!b.klaar&&s.dag<=o.tot&&s.dag+n>o.tot?', je opdracht is dan te laat':''),data:{doe:'wacht'}});
}
// van boot wisselen. Stond je vorige boot klaar en kan dat nu niet meer, dan zegt het spel dat
function wissel(nr){
  const o=K.actief(),was=o.was;if(!V.stapOver(nr))return;klank('hoorn',.5);SC.toon('haven');
  if(was&&!o.klaar&&$('briefvak').hidden)SC.brief({titel:'De '+V.naam(o)+' staat niet meer klaar',html:'<p>Je veranderde iets aan boord. Ze wacht nu in '+esc(havenNaam(o.haven))+' tot je haar opnieuw klaarzet.</p>',knoppen:[{tekst:'Goed',soort:'hoofd'}]});
}
const mijnWeg=()=>V.vloot().filter(b=>!b.kapitein&&b.vaart).sort((x,y)=>x.vaart.aan-y.vaart.aan);
function botenRij(){
  const a=K.actief(),w=V.wachtend(),kl=V.klaar(),weg=mijnWeg(),l=w.concat(kl,weg);if(!l.length)return'';
  const ik=bootKnop(a,' aan',havenNaam(KM.S.haven)),b=l[0];
  const twee=l.length<2?bootKnop(b,b.klaar?' klaar':b.vaart?' weg':'',b.vaart?'N'+nogVaren(b).slice(1):b.klaar?'Staat klaar':havenNaam(b.haven)):'';   // twee boten houden hun vaste plaats
  return'<div class="botenrij">'+(twee?a.nr<b.nr?ik+twee:twee+ik:ik+
    '<button type="button" class="rijboot meer" data-lijst="1"><span><b>Andere boten</b><small>'+(w.length?w.length+(w.length>1?' wachten':' wacht')+' op jou':kl.length?kl.length+(kl.length>1?' staan':' staat')+' klaar':weg.length+' onderweg')+'</small></span></button>')+'</div>';
}
function botenLijst(){
  const w=V.wachtend(),kl=V.klaar(),weg=mijnWeg(),kap=V.vloot().filter(b=>b.kapitein).length,deel=(t,l,k,f)=>l.length?'<h3>'+t+'</h3>'+l.map(b=>bootKnop(b,k,f(b),true)).join(''):'';
  SC.brief({titel:'Kies een boot',html:'<div class="botenlijst">'+deel(w.length>1?'Wachten op jou':'Wacht op jou',w,'',b=>havenNaam(b.haven)+', '+ladingVan(b))+deel('Klaar om te vertrekken',kl,' klaar',b=>'Van '+havenNaam(b.haven)+' naar '+havenNaam(b.klaar.naar))+deel('Onderweg',weg,' weg',b=>'Naar '+havenNaam(b.vaart.naar)+', '+nogVaren(b))+'</div>'+
    (kap?'<p style="margin-top:10px">'+kap+(kap>1?' boten varen':' boot vaart')+' met een kapitein. Die vind je bij <b>Vloot</b>.</p>':''),knoppen:[{tekst:'Sluiten'}]});
  $('briefvak').querySelector('.botenlijst').onclick=e=>{const q=e.target.closest('[data-boot]');if(!q)return;SC.briefWeg();naarBoot(+q.getAttribute('data-boot'));};
}
function naarBoot(nr){
  const b=V.vind(nr),stap=()=>wissel(nr);if(!b||nr===KM.S.actief)return;klank('tik');
  const lad=K.aanBoord(b)?'<p>Aan boord: '+esc(ladingVan(b))+'.</p>':'';
  if(b.vaart)SC.brief({titel:'De '+V.naam(b),rechts:'onderweg',html:'<p>Ze vaart van '+esc(havenNaam(b.vaart.van))+' naar <b>'+esc(havenNaam(b.vaart.naar))+'</b>, nog '+dagenTekst(Math.max(1,b.vaart.aan-KM.S.dag))+'.</p>'+lad+'<p>Is ze er, dan wordt haar lading verkocht en wacht ze op jou.</p>',knoppen:[{tekst:'Goed',soort:'hoofd'}]});
  else if(b.klaar)SC.brief({titel:'De '+V.naam(b),rechts:'klaar',html:'<p>Ze staat klaar in '+esc(havenNaam(b.haven))+' om naar <b>'+esc(havenNaam(b.klaar.naar))+'</b> te varen. Ze vertrekt als jij uitvaart.</p>'+lad+'<p>Ga je toch aan boord en kies je daarna een andere boot, dan staat ze vanzelf weer klaar.</p>',knoppen:[{tekst:'Laat ze klaarstaan',soort:'hoofd'},{tekst:'Toch aan boord',sub:'Om iets te veranderen',doe:stap}]});
  else stap();
}

/* ---------- uitvaren en bestemming ---------- */
// tankt bij wat er te kort is (en vraagt het eerst als je eigen geld op is), betaalt het tankschip en vaart uit; lukt het niet, dan anders()
// wachten er nog andere boten op je, dan kies je eerst: klaarzetten of nu uitvaren
function uitvaren(d,anders){
  const q=K.reisplan(d),w=V.wachtend();if(!w.length||!q.past||!q.weg||q.ver||q.schade)return gaVaren(d,anders);
  const b=K.actief(),p=V.alleenPlan(d),o=K.vracht(),kl=V.klaar(),vol=b.ruim.length>0,te=o&&o.naar===d?Math.round(o.geld*(KM.S.dag+q.dagen>o.tot?D.OPDRACHT.laat:1)):0,
    jou=x=>(x+te<0?'Verlies ':'Winst ')+'\u00b1\u00a0'+K.kort(Math.round(Math.abs(x+te))),bed=x=>'\u00b1\u00a0'+euro(Math.round(Math.abs(x)));
  SC.brief({titel:'De '+V.naam(b)+' naar '+havenNaam(d),rechts:dagenTekst(q.dagen),html:U.bon((vol?[[(p.handel-p.thuis<0?'Verlies':'Winst')+' op je lading',bed(p.handel-p.thuis)]].concat(p.thuis>=.5?[['Extra in je basishaven',bed(p.thuis).replace('\u00b1','+')]]:[]):[['Lading','leeg ruim']]).concat([['Brandstof','\u2212 '+euro(Math.round(p.brandstof))]],p.loon>=.5?[['Loon bemanning bij Klaarzetten',bed(p.loon).replace('\u00b1','\u2212')]]:[],te?[['Je opdracht',euro(te)]]:[]),null)+
      '<p style="margin-top:10px"><b>Klaarzetten:</b> ze vertrekt samen met je volgende boot en vaart alleen. '+(p.kost>=1?'Bij aankomst krijg je de '+euro(Math.round(p.kost))+' van je lading terug'+(p.jij>0?', plus de winst':'')+'.':'')+(BA.is()&&p.loon>=.5?' Het loon is '+proc(D.BASIS.loon)+' van de winst in plaats van '+proc(D.VLOOT.loon)+', omdat je een basishaven hebt.':'')+'</p><p><b>Nu uitvaren:</b> je vaart er zelf mee en betaalt geen loon. '+(w.length===1?'De '+esc(V.naam(w[0]))+' blijft':w.length+' andere boten blijven')+' liggen.'+(kl.length?' De '+esc(som(kl.map(V.naam)))+(kl.length>1?' vertrekken':' vertrekt')+' mee.':'')+'</p>',
    knoppen:[{tekst:'Klaarzetten',soort:'hoofd',sub:jou(p.jij),doe:()=>gaVaren(d,anders,true)},{tekst:'Nu uitvaren',sub:jou(p.samen),doe:()=>gaVaren(d,anders)},{tekst:'Toch niet',klas:'heel'}]});
}
function gaVaren(d,anders,klaar){
  const weg=()=>{if(klaar){if(!V.klaarzet(d))return anders();klank('krat',.7);SC.toon('haven');return;}if(!K.vertrek(d))return anders();klank(K.type(K.actief()).L>60?'hoorn-groot':'hoorn',.8);SC.toon('varen');},q=K.reisplan(d),n=q.tekort>1e-9?q.tekort*1.0001+1e-9:0;
  if(!n&&!q.bunker)return weg();
  const kost=n*K.brandstofPrijs()+q.bunkerKost,doe=()=>{if(n)K.tank(n);if(K.reisplan(d).ok)weg();else anders();};
  if(kost>K.budget())return anders();
  SC.leen({wat:q.bunker?'De brandstof voor deze reis, met bijvullen onderweg,':'Bijtanken voor deze reis',kost,leen:doe});
}
// te ver voor een volle tank: zeg wat bijvullen onderweg kost en hoeveel winst er dan overblijft (wens van de eigenaar)
const bijvulNaam=()=>K.type(K.actief()).oceaan?'tankschip':'tankstop';
const minstens=q=>Math.ceil(q.tekort*K.brandstofPrijs())+q.bunkerKost;
function bijvulTekst(q){
  const s=KM.S,v=K.vracht(),o=v&&v.naar===q.naar?v:null,lading=K.actief().ruim.length>0,zee=K.type(K.actief()).oceaan;
  let z='<p class="tankschip"><b>Je tank is te klein.</b> '+(zee?'Een tankschip':'Een tankstop')+' onderweg kost <b>'+euro(q.bunkerKost)+'</b>.</p>';
  if(!lading&&!o)return z;
  const voor=Math.round((lading?q.opbrengst-K.ladingWaarde():0)+(o?o.geld*(s.dag+q.dagen>o.tot?D.OPDRACHT.laat:1):0)),na=voor-q.bunkerKost;
  return z+'<p class="tankschip zakt"><b>'+(voor<0?'Je verlies wordt groter':na<0?'Let op, zo maak je verlies':'Je winst zakt')+(lading&&o?' (met je opdracht erbij)':'')+':</b> van '+euro(voor)+' naar <b class="'+(na<0?'slecht':'goed')+'">'+euro(na)+'</b>.</p>';
}
// een lijst met de havens waar je boot heen kan; een tik is genoeg
function kiesDoel(na){
  const s=KM.S,nu=KM.bestemming.id();
  SC.brief({titel:'Waar wil je heen?',html:'<div class="doelen">'+KM.bestemming.keuze().map(q=>U.knop(q.h.naam,{soort:q.h.id===nu?'hoofd':'gewoon',sub:dagenTekst(q.p.dagen)+(q.p.bunker?', met '+bijvulNaam():'')+(K.vracht()&&K.vracht().naar===q.h.id?', je opdracht':''),data:{haven:q.h.id}})).join('')+'</div>',
    knoppen:(nu?[{tekst:'Geen',doe:()=>{s.doel='';K.bewaar();na();}},{tekst:'Prijzen',doe:()=>SC.toon('prijzen')}]:[]).concat([{tekst:'Sluiten'}])});
  $('briefvak').querySelector('.doelen').onclick=e=>{const b=e.target.closest('[data-haven]');if(!b)return;klank('tik');s.doel=b.getAttribute('data-haven');K.bewaar();SC.briefWeg();na();};
}

/* ---------- markt ---------- */
const goedkoop=(p,g)=>p<g*.97?'goedkoop':p>g*1.03?'duur':'gewoon';
const perStuk=p=>K.klein()?euro(p/1000,2):euro(p);
let keus='1';
S.markt={open(el){
  const s=KM.S,meer=s.boten.some(b=>b.nr!==s.actief&&!b.kapitein),t=K.type(K.actief()),h=K.haven(s.haven),kan=[],niet=[],hier=D.WAREN.filter(w=>K.verhandeld(s.haven,w.id)||K.inRuim(w.id));
  titel('markt',h.naam);hier.forEach(w=>(K.kanLaden(w.id)?kan:niet).push(w));
  // wat je boot kan laden, met wat al aan boord is bovenaan
  const best=KM.bestemming.id(),magB=ST.open('bestemming'),wint={},daar={};if(best)KM.bestemming.waren(best).forEach(r=>{daar[r.w.id]=r;if(r.v>0&&r.open)wint[r.w.id]=r;});   // wat winst geeft in je bestemming, staat bovenaan
  const plaats=w=>K.inRuim(w.id)?1e9:wint[w.id]?wint[w.id].v:-1;
  kan.sort((a,b)=>plaats(b)-plaats(a));
  const st=K.stap();if(keus!=='max'&&keus!=='10')keus='1';
  // de opdrachten naar je bestemming, en de opdracht die je al hebt
  const o=s.opdracht,opd=!best||!ST.open('opdrachten')?'':o?'<p class="bestop"><b>Je opdracht</b> '+(K.vracht()?'':'op de '+esc(V.naam(V.vind(o.boot)))+' ')+'gaat '+(o.naar===best?'hierheen: ':'naar '+esc(havenNaam(o.naar))+': ')+euro(o.geld)+'.</p>':
    OP.bord().map((q,i)=>({q,i,m:OP.mag(q)})).filter(x=>x.q.naar===best&&x.m.ok).map(x=>'<div class="marktrij oprij">'+U.krat(x.q.ware)+'<div class="mrtekst"><b>Opdracht: '+euro(x.q.geld)+'</b><span>'+K.hoeveel(x.q.ton)+' '+esc(klein(K.ware(x.q.ware).naam))+', '+termijn(x.q)+'</span></div>'+U.knop('Neem',{data:{neem:x.i}})+'</div>').join('');
  el.innerHTML='<div class="krijtkop">'+(magB?U.knop(best?'Naar '+havenNaam(best):'Waar wil je heen?',{klas:'naarknop',sub:best?dagenTekst(K.reisplan(best).dagen):'',data:{doe:'naar'}}):'')+'<div class="krijtregel"><span class="krijt" id="mkrediet"></span>'+U.geld(s.geld)+'</div><div id="mruim"></div>'+
    U.keuze([{id:'1',tekst:K.hoeveel(st),aan:keus==='1'},{id:'10',tekst:K.hoeveel(st*10),aan:keus==='10'},{id:'max',tekst:'Alles',aan:keus==='max'}],{data:'stap'})+'</div><div class="rol">'+(meer?'<div class="krijt krijttitel">Je laadt de '+esc(V.naam(K.actief()))+'</div>':'')+(BA.hier()?'<div class="krijt krijttitel">Dit is je basishaven: voor wat je van elders meebrengt, krijg je '+proc(D.BASIS.thuis)+' meer</div>':'')+'<div class="bijvul"></div>'+opd+
    kan.map((w,i)=>(best&&!K.inRuim(w.id)&&(!i||K.inRuim(kan[i-1].id)||!!wint[w.id]!==!!wint[kan[i-1].id])?'<div class="krijt krijttitel">'+(wint[w.id]?'Met winst naar '+esc(havenNaam(best)):'Andere waren')+'</div>':'')+U.marktrij({id:w.id,naam:w.naam,prijs:'',per:K.klein()?'per kg':'per ton'})).join('')+
    (niet.length?'<div class="krijt krijttitel">Kan niet in je '+esc(klein(t.naam))+':</div><div class="krijt kanniet">'+niet.map(w=>'<span>'+U.ware(w.id)+esc(w.naam)+(K.koud(w.id)?U.vlok():'')+'</span>').join('')+'</div>'+(niet.some(w=>K.koud(w.id))?'<p class="krijt vloknoot">'+U.vlok()+' moet gekoeld blijven. '+(K.koelruim(t.id)?'Je boot koelt enkel fruit, geen vis.':'Je boot heeft geen koelruim.')+'</p>':''):'')+
    '</div><div class="voet">'+(best?U.knop('Zeekaart',{data:{doe:'kaart'}})+U.knop(K.reisplan(best).bunker?'Uitvaren met '+bijvulNaam():'Uitvaren',{soort:'hoofd',sub:' ',data:{doe:'uit'}}):U.knop(magB?'Wereldmarkt':'Prijzen elders',ST.slot('prijzen')?{uit:true,sub:'Vrij '+ST.slot('prijzen')}:{data:{doe:'prijzen'}})+U.knop('Zeekaart',{soort:'hoofd',data:{doe:'kaart'}}))+'</div>';
  const rij={};kan.forEach(w=>{rij[w.id]=el.querySelector('.marktrij[data-ware="'+w.id+'"]');const e=document.createElement('span');e.className='mrbetaald';rij[w.id].querySelector('.mrtekst').appendChild(e);const v=document.createElement('span');v.className='mrwaarom';rij[w.id].querySelector('.mrtekst').appendChild(v);});
  const zet=(e,t2)=>{if(e.innerHTML!==t2)e.innerHTML=t2;};
  const leent=ST.open('bank'),metLening=id=>leent?K.hoogstensKoop(id,true):K.hoogstensKoop(id);   // in het begin leent de bank nog niet op de markt
  const bij=()=>{
    U.zetGeld(el.querySelector('.geld'),s.geld);const aan=K.aanBoord(),markt=kan.filter(w=>K.verhandeld(s.haven,w.id)),zelf=markt.some(w=>K.hoogstensKoop(w.id)>0),bank=markt.some(w=>metLening(w.id)>0),vol=t.lading-aan<1e-6,
      op=!zelf&&!vol,duurder=!op&&!vol&&markt.some(w=>!(metLening(w.id)>0)&&K.voorraad(w.id)>1e-6),bijna=!op&&markt.some(w=>!(K.hoogstensKoop(w.id)>0)&&metLening(w.id)>0),schuld=s.lening>=1?'Lening: '+K.kort(s.lening):'',q=vol?'Je ruim is vol':op?(s.geld<1?'Je eigen geld is op. ':'Je hebt te weinig eigen geld. ')+(bank?'Tik op Leen om verder te kopen.':leent?'De bank leent nu niets meer.':aan>0?'Vaar uit en verkoop je waren in een andere haven.':''):bijna?'Je geld is bijna op':duurder?'Voor de grijze + heb je te weinig geld':schuld||'Je geld';
    $('mkrediet').className='krijt'+(op||bijna?' geldop':'');
    zet($('mkrediet'),esc(q));zet($('mruim'),U.peil(aan/t.lading,{naam:'In je ruim',tekst:K.hoeveel(aan)+' van '+K.hoeveel(t.lading)}));
    if(best){const q=K.reisplan(best),w=Math.round(q.opbrengst-K.ladingWaarde()),k=el.querySelector('[data-doe=uit] small');zet(el.querySelector('.bijvul'),q.bunker?bijvulTekst(q):'');if(q.bunker)zet(k,'Minstens\u00a0'+euro(minstens(q)));else zet(k,aan>0&&K.actief().ruim.length?(w<0?'Verlies':'Winst')+'\u00a0'+K.kort(Math.abs(w)):aan>0?'Met je opdracht':'Leeg ruim');}
    kan.forEach(w=>{
      const r=rij[w.id],er=K.inRuim(w.id),p=K.prijs(s.haven,w.id),open=K.verhandeld(s.haven,w.id),hoog=open?K.hoogstensKoop(w.id):0,leen=open&&!(hoog>0)&&metLening(w.id)>0,tr=r.querySelector('.mrtrend');
      if(open){const g0=goedkoop(p,w.prijs),g=g0==='duur'&&er&&K.opbrengst(w.id,er.ton)>er.prijs*er.ton?'verkoop':g0;zet(r.querySelector('.mrprijs'),esc(perStuk(p))+' <small>'+(K.klein()?'per kg':'per ton')+'</small>');tr.className='mrtrend '+g;zet(tr,g==='gewoon'?g:(g==='verkoop'?'goed om te verkopen':g)+'<br>normaal '+perStuk(w.prijs));}
      else{zet(r.querySelector('.mrprijs'),'<small>Niet te koop hier</small>');tr.className='mrtrend gewoon';zet(tr,'en ook niet te verkopen');}
      const e=r.querySelector('.mrbetaald');
      if(er){const w2=open?K.opbrengst(w.id,er.ton)-er.prijs*er.ton:0;zet(e,'betaald '+perStuk(er.prijs)+(open&&er.ton-(er.hier||0)>1e-6&&K.krijgHier(er)>p*1.001?', je krijgt '+perStuk(K.krijgHier(er)):'')+(open&&Math.abs(w2)>=1?', <span class="'+(w2>0?'goed':'slecht')+'">'+(w2>0?'winst ':'verlies ')+K.kort(Math.abs(w2))+'</span>':''));}
      else if(wint[w.id])zet(e,'<span class="goed">+ '+perStuk(wint[w.id].v)+' in '+esc(havenNaam(best))+'</span>');
      else if(nieuws()&&nieuws().t.ware===w.id&&nieuws().t.haven!==s.haven)zet(e,'<span class="goed">tekort in '+esc(nieuws().h.naam)+': +'+nieuws().pct+'%</span>');
      else zet(e,'');
      if(best){   // met een bestemming telt enkel: prijs hier, prijs daar, en wat het verschil is
        const q=daar[w.id],mee=er?er.ton-(er.hier||0):0;
        if(open)zet(r.querySelector('.mrprijs'),'Hier '+esc(perStuk(p))+' <small>'+(K.klein()?'per kg':'per ton')+'</small>');
        tr.className='mrtrend gewoon';zet(tr,q?'Daar '+perStuk(q.daar):'Daar niet te verkopen');
        const tot=er&&q?Math.round(KM.bestemming.brengt(best,w.id)-er.prijs*er.ton):0,v=q?q.daar-(er?er.prijs:p):0,gem=tot&&w.vlot?KM.bestemming.brengt(best,w.id)/er.ton:0;   // heb je ze al aan boord, dan telt wat je betaalde
        zet(e,(er&&open&&!KM.bestemming.nul(er.prijs-p)?'Betaald '+perStuk(er.prijs)+'<br>':'')+(q?KM.bestemming.nul(v)?'<b>Evenveel</b>':'<b class="'+(v>0?'goed':'slecht')+'">'+(v>0?'Winst ':'Verlies ')+perStuk(Math.abs(v))+'</b>':'')+(tot?'<br>Samen: <span class="'+(tot>0?'goed':'slecht')+'">'+(tot>0?'+ ':'\u2212 ')+K.kort(Math.abs(tot))+'</span>':'')+(gem&&gem<q.daar*.995?'<br>Grote partij: gemiddeld '+perStuk(gem):''));
        if(mee>0&&open){const w3=Math.round(K.opbrengst(w.id,mee)-K.eldersKost(er)*mee);if(w3>0)e.innerHTML+='<br>Hier verkopen: <span class="goed">+ '+K.kort(w3)+'</span>';}
      }
      // waarom je niet (meer) kan kopen, of hoeveel er nog ligt
      const ligt=K.voorraad(w.id),z=r.querySelector('.mrwaarom');let waarom='';
      let is='';
      if(open){if(ligt<1e-6){waarom=vol?'Uitverkocht':'<b>Uitverkocht.</b> Vul je ruim aan met iets anders.';is=vol?'':' let';}else{const g=K.genoeg(s.haven,w.id);waarom='<b>'+{veel:'Veel',genoeg:'Genoeg',schaars:'Schaars','bijna op':'Bijna op'}[g]+':</b> '+K.nl(+ligt.toFixed(ligt<100?1:0))+' ton';is=' '+g.replace(' ','');}}
      // een grote partij brengt per ton minder op; zeg het voor je verkoopt
      if(er&&open&&w.vlot&&!best){const mee=er.ton-(er.hier||0),vol2=K.krijgHier(er);if(mee>0&&vol2>K.eldersKost(er)){const krijg=K.partij(s.haven,w.id,mee,vol2,K.eldersKost(er))/mee;if(krijg<vol2*.995)waarom+='<br>Grote partij: je krijgt gemiddeld '+perStuk(krijg);}}
      z.className='mrwaarom'+is;zet(z,waarom);
      const uit=r.querySelector('output');uit.textContent=K.aantal(er?er.ton:0);uit.className=uit.textContent.length>6?'lang':'';
      const plus=r.querySelector('[data-koop]');plus.disabled=!(hoog>0||leen);
      if(leen!==!!plus.leen){if(plus.leen===undefined)plus.plus=plus.innerHTML;plus.leen=leen;plus.sinds=performance.now();plus.classList[leen?'add':'remove']('leen');plus.innerHTML=leen?'<span>Leen</span>':plus.plus;plus.setAttribute('aria-label',w.naam+(leen?' kopen met een lening':' kopen'));}
r.querySelector('[data-verkoop]').disabled=!(er&&open);
    });
  };
  // eigen geld op: kies hoeveel je nog koopt, leen het en koop het in één tik
  const leenKoop=id=>{
    const w=K.ware(id),p=K.prijs(s.haven,id),max=K.hoogstensKoop(id,true),vrij=Math.min(t.lading-K.aanBoord(),K.voorraad(id));if(!(max>0))return;
    let n=Math.min(max,keus==='max'?max:st*(keus==='10'?10:1));
    const leen=()=>Math.max(0,n*p-s.geld),bedrag=()=>euro(Math.ceil(leen())),knop=()=>({soort:'hoofd',sub:bedrag(),data:{nr:0}});
    SC.brief({titel:w.naam+' kopen',rechts:perStuk(p)+(K.klein()?' per kg':' per ton'),html:'<p class="leenkop"><b>Je eigen geld is niet genoeg.</b> De bank leent je de rest.</p><div class="leental">'+U.knop('−',{soort:'klein',label:'Minder',data:{min:1}})+'<output></output>'+U.knop('+',{soort:'klein',label:'Meer',data:{meer:1}})+'</div>'+
      U.keuze([{id:'1',tekst:K.hoeveel(Math.min(max,st))},{id:'10',tekst:K.hoeveel(st*10),uit:st*10>max+1e-9},{id:'max',tekst:'Alles'}],{data:'hoeveel'})+'<div class="leenbon"></div>',
      knoppen:[{tekst:'Leen en koop',sub:' ',soort:'hoofd',doe:()=>{if(K.koop(id,n,true)){klank('krat',.5);klank('munten',.5);bij();}}},{tekst:'Niet lenen'}]});
    const v=$('briefvak'),ver=()=>{
      v.querySelector('output').textContent=K.hoeveel(n);v.querySelector('[data-min]').disabled=n<=Math.min(max,st)+1e-9;v.querySelector('[data-meer]').disabled=n>=max-1e-9;
      [].forEach.call(v.querySelectorAll('[data-hoeveel]'),x=>{const h=x.getAttribute('data-hoeveel');x.setAttribute('aria-pressed',Math.abs(n-(h==='max'?max:st*h))<1e-9);});
      const na=K.ruimte()+s.geld-n*p*(K.starter()?1-K.bank().opVracht:1),vol=(t.tank-K.actief().tank)*K.brandstofPrijs();
      v.querySelector('.leenbon').innerHTML=U.bon([['Dit kost',euro(Math.ceil(n*p))],['Van je eigen geld',euro(Math.floor(Math.min(s.geld,n*p)))],['Rente per dag',renteDag(leen())]],['Van de bank',bedrag()])+
        '<p class="leennoot">'+(na<vol?'<b>Let op:</b> daarna leent de bank niet genoeg meer om vol te tanken.':n>=max-1e-9?(max>=vrij-1e-6?(K.voorraad(id)<t.lading-K.aanBoord()-1e-6?'Meer is er hier niet te koop.':'Meer past er niet in je boot.'):'Meer leent de bank je niet.'):s.lening>=1?'Je leende al '+euro(s.lening)+'.':'Terugbetalen doe je bij de bank, wanneer je zelf wil.')+'</p>';
      v.querySelector('.knop[data-nr="0"]').outerHTML=U.knop('Leen en koop',knop());
    };
    const naar=x=>{n=+Math.max(Math.min(max,st),Math.min(max,x)).toFixed(4);klank('tik');ver();};
    v.querySelector('[data-min]').onclick=()=>naar(n>=max-1e-9?Math.ceil(n/st-1e-6)*st-st:n-st);v.querySelector('[data-meer]').onclick=()=>naar(n+st);
    [].forEach.call(v.querySelectorAll('[data-hoeveel]'),x=>{x.onclick=()=>{const h=x.getAttribute('data-hoeveel');naar(h==='max'?max:st*h);};});
    ver();
  };
  const een=(id,koop)=>{
    const n=keus==='max'?1e9:st*(keus==='10'?10:1),er=K.inRuim(id),d=koop?K.koop(id,n):K.verkoop(id,keus==='max'||er&&er.ton<n?1e9:n);if(!d)return false;
    if(koop)klank('krat',.5);else klank('munten',.6);
    bij();
    return true;
  };
  // een tik is één keer; vasthouden herhaalt, steeds sneller
  let houd=null,laatst=0;const stop=()=>{if(houd){clearTimeout(houd.klok);if(houd.n)laatst=performance.now();}houd=null;};
  const lijst=el.querySelector('.rol');
  lijst.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-koop],[data-verkoop]');stop();if(!b||b.disabled||e.button||b.leen||keus==='max')return;
    const q=houd={n:0,x:e.clientX,y:e.clientY,id:e.pointerId};const nog=()=>{if(houd!==q)return;q.n++;if(!een(b.getAttribute('data-koop')||b.getAttribute('data-verkoop'),b.hasAttribute('data-koop')))return stop();q.klok=setTimeout(nog,Math.max(45,170-q.n*9));};q.klok=setTimeout(nog,380);});
  S.markt.los=[['pointermove',e=>{if(houd&&!houd.n&&e.pointerId===houd.id&&Math.abs(e.clientY-houd.y)>8)stop();}],['pointerup',stop],['pointercancel',stop],['blur',stop]];
  S.markt.los.forEach(a=>addEventListener(a[0],a[1]));
  el.addEventListener('click',S.markt.klik=e=>{const k=e.target.closest('[data-stap]');if(k){keus=k.getAttribute('data-stap');[].forEach.call(el.querySelectorAll('[data-stap]'),x=>x.setAttribute('aria-pressed',x===k));klank('tik');return;}
    const b=e.target.closest('[data-koop],[data-verkoop]');if(!b||b.disabled||performance.now()-laatst<500)return;if(b.leen){if(performance.now()-b.sinds>450)leenKoop(b.getAttribute('data-koop'));return;}een(b.getAttribute('data-koop')||b.getAttribute('data-verkoop'),b.hasAttribute('data-koop'));});
  S.markt.stop=stop;S.markt.el=el;
  knoppen(el,{prijzen:()=>SC.toon('prijzen'),kaart:()=>SC.toon('kaart'),naar:()=>kiesDoel(()=>SC.toon('markt')),
    // rechtstreeks uitvaren als dat gewoon kan; is er iets te regelen, dan legt de zeekaart het uit
    uit:()=>{const q=K.reisplan(best);if(q.schade||!q.past||!q.weg||q.ver)SC.toon('kaart',{haven:best});else uitvaren(best,()=>SC.toon('kaart',{haven:best}));}});bij();
  el.querySelector('.rol').onclick=e=>{const n=e.target.closest('[data-neem]');if(n&&OP.neem(+n.getAttribute('data-neem'))){klank('krat',.8);SC.toon('markt');}};
  SITE_UITLEG(t.meer>1&&s.reizen>0?['markt','direct']:['markt']);
},weg(){S.markt.stop();S.markt.los.forEach(a=>removeEventListener(a[0],a[1]));S.markt.el.removeEventListener('click',S.markt.klik);}};

// welke boten zijn aangekomen sinds je laatst keek
SC.vlootpost=()=>{
  const l=(KM.S.post||[]).filter(q=>V.vind(q.nr));KM.S.post=[];if(!l.length)return false;K.bewaar();klank('munten',.6);
  SC.brief({titel:l.length>1?l.length+' boten zijn aangekomen':'De '+V.naam(V.vind(l[0].nr))+' is aangekomen',html:U.bon((l.length===1?(l[0].terug?[['Lading en brandstof terug','+ '+euro(l[0].terug)]]:[]).concat([[l[0].winst<0?'Verlies':'Winst',(l[0].winst<0?'\u2212 ':'+ ')+euro(Math.abs(l[0].winst))]]):l.map(q=>['De '+V.naam(V.vind(q.nr))+' in '+havenNaam(q.naar),(q.winst<0?'\u2212 ':'+ ')+euro(Math.abs(q.winst))])).concat(l.filter(q=>q.opdracht).map(q=>['Opdracht afgeleverd in '+havenNaam(q.naar),'+ '+euro(q.opdracht)])),null)+'<p style="margin-top:10px">'+(l[0].loon&&l.length===1?'De bemanning kreeg '+euro(l[0].loon)+' loon. ':'')+(l.some(q=>q.thuis>0)?'In je basishaven bracht de lading '+euro(l.reduce((s,q)=>s+(q.thuis||0),0))+' meer op. ':'')+(l.length>1?'Dit is je winst. Wat je ladingen en brandstof kostten, '+euro(l.reduce((s,q)=>s+(q.terug||0),0))+', kreeg je ook terug. ':'')+(l.length>1?'Ze wachten':'Ze wacht')+' op een nieuwe lading. Je vindt '+(l.length>1?'ze':'haar')+' boven in de haven.</p>'+(l.some(q=>q.rest)?'<p>Niet alles was er te verkopen. De rest ligt nog aan boord.</p>':'')+l.map(q=>kantoorNieuws(q,q.naar)).join(''),
    knoppen:l.length>1?[{tekst:'Goed',soort:'hoofd'}]:[{tekst:'Aan boord',soort:'hoofd',doe:()=>wissel(l[0].nr)},{tekst:'Later'}],na:()=>KM.spel.nakijken()});return true;
};

/* ---------- tanken ---------- */
const BRANDNAAM={benzine:'Benzine',mgo:'Scheepsdiesel',vlsfo:'Stookolie'};
const literPrijs=()=>{const d=K.type(K.actief()).brandstof==='benzine'?.745:.84,p=K.brandstofPrijs();return K.type(K.actief()).tank<=10?euro(p*d/1000,2)+' per liter':euro(p)+' per ton';};
function bereikbaar(tank){const s=KM.S,b=K.actief();return K.havens().filter(h=>h.id!==s.haven&&K.weg(s.haven,h.id)&&K.brandstofNodig(s.haven,h.id)<=(tank===undefined?b.tank:tank)+1e-9);}
// de tank zelf is de schuif: schuif tot waar je wil tanken. Een streepje toont wat je nodig hebt voor je bestemming (wens van de eigenaar)
S.tank={open(el){
  const s=KM.S,b=K.actief(),t=K.type(b),vol=t.tank-b.tank,pr=K.brandstofPrijs(),kan=K.hoogstensTank(),isVol=vol<=t.tank*1e-4,best=KM.bestemming.id(),nodig=best?Math.min(t.tank,K.reisplan(best).nodig*1.001):0,deel=b.tank/t.tank;
  const snap=n=>Math.max(0,Math.min(kan,n)),proc=v=>(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%';
  // begin bij wat de reis nodig heeft (niets als dat er al in zit); zonder bestemming bij vol, maar nooit voor meer dan een kwart van je geld
  let n=snap(nodig?Math.max(0,nodig-b.tank):Math.min(vol,s.geld/pr*.25));
  el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje('<div class="peiltekst tankkop"><span>In je tank</span><b></b></div><div class="tankschuif"><div class="stok"><i class="heb"></i><i class="bij"></i></div>'+(nodig?'<span class="nodig" style="left:'+proc(nodig/t.tank)+'"></span>':'')+(isVol?'':'<input type="range" min="0" max="1000" step="1" aria-label="Hoeveel wil je tanken?">')+'</div>'+
    (nodig?'<p class="nodigtekst">'+(K.reisplan(best).bunker?'Ook met een volle tank is '+esc(havenNaam(best))+' te ver. Onderweg komt er een '+bijvulNaam()+' bij.':'<i></i>Nodig tot '+esc(havenNaam(best))+': '+K.liter(nodig))+'</p>':'')+
    (isVol?'':'<div class="hknoppen">'+(nodig>b.tank+1e-9&&!K.reisplan(best).bunker?U.knop('Tot '+havenNaam(best),{data:{tot:'best'}}):U.knop('De helft',{uit:t.tank/2<=b.tank,data:{tot:'helft'}}))+U.knop('Vol',{data:{tot:'vol'}})+'</div><div class="tankbon"></div>')+
    '<p class="ver" style="margin-top:12px"></p>'+(s.lening>=1?'<p>'+leen()+'</p>':''),{titel:'Pomp',rechts:K.haven(s.haven).naam})+
    U.briefje(U.bon([[BRANDNAAM[t.brandstof]+' vandaag',literPrijs()]],['Verbruik per dag varen',K.liter(t.verbruik)]))+
    '</div><div class="voet">'+(isVol?U.knop('Je tank is vol',{soort:'hoofd',uit:true}):U.knop('Tanken',{soort:'hoofd',sub:' ',data:{doe:'tank'}}))+'</div>';
  const q=x=>el.querySelector(x),r=q('input'),ver=()=>{
    const na=b.tank+n,kost=Math.ceil(n*pr),h=bereikbaar(na);
    q('.heb').style.width=proc(deel);q('.bij').style.left=proc(deel);q('.bij').style.width=proc(n/t.tank);q('.tankkop b').textContent=K.liter(na)+' van '+K.liter(t.tank);
    q('.ver').textContent=h.length?'Hiermee geraak je tot '+som(h.map(x=>x.naam))+'.':'Hiermee geraak je nog nergens.';
    if(!r)return;
    q('.tankbon').innerHTML=U.bon([['Je tankt',K.liter(n)],[s.geld>=kost?'Je houdt over':'Van de bank',euro(Math.abs(Math.floor(s.geld-kost)))]],['Dit kost',euro(kost)]);
    const k=q('[data-doe=tank]');k.disabled=!(n>t.tank*1e-5);k.querySelector('small').textContent=euro(kost);r.setAttribute('aria-valuetext',K.liter(na)+', '+euro(kost));
  },zet=x=>{n=snap(x);r.value=Math.round((b.tank+n)/t.tank*1000);ver();};
  if(r){zet(n);r.oninput=()=>{const v=+r.value;n=snap(v>=999?vol:v/1000*t.tank-b.tank);ver();};r.onchange=()=>zet(n);}else ver();
  const giet=x=>{if(K.tank(x)){klank('tanken',.8);SC.toon('tank');}};
  knoppen(el,{tank:()=>{const zelf=s.geld/pr;SC.leen({wat:n>=vol-1e-6?'Vol tanken':K.liter(n)+' tanken',kost:n*pr,leen:()=>giet(n),eigen:s.geld>=1&&zelf>t.tank*.01?{tekst:'Tank voor '+euro(Math.floor(s.geld)),doe:()=>giet(Math.min(n,zelf))}:0});}});
  const hk=q('.hknoppen');if(hk)hk.onclick=e=>{const k=e.target.closest('[data-tot]');if(!k||k.disabled)return;klank('tik');const w=k.getAttribute('data-tot');zet(w==='vol'?vol:w==='best'?nodig-b.tank:t.tank/2-b.tank);};
  if(s.reizen<3)SITE_UITLEG(['tanken']);
}};
// het telwerk in een vaste strook boven een lijst
const bordRuimte=()=>'<div class="geldstrook">'+U.geld(KM.S.geld)+'</div>';

/* ---------- werf ---------- */
S.werf={open(el,arg){
  this.arg=arg;const naar=arg&&arg.kaart;
  const s=KM.S,b=K.actief(),t=K.type(b),alles=K.herstelKost(b),kan=K.budget(),half=b.schade/2,bn=K.werfbon(b),p0=K.herstelVoor(kan),deels=alles>kan;
  el.innerHTML=bord()+'<div class="rol">'+U.werkbank(b.id)+U.briefje(U.peil(b.schade/100,{soort:'schade',naam:'Schade',tekst:b.schade>0?procent(b.schade):'geen'})+
    (b.schade>0?'<div style="height:10px"></div>'+U.bon([bn.zelf?['Werkuren: je doet het zelf','gratis']:['Werkuren: '+K.nl(bn.uren)+' uur aan '+euro(D.WERF.uurloon),euro(bn.loon)],[t.L>60?'Staal, verf en onderdelen':'Verf en onderdelen',euro(bn.mat)]].concat(bn.dok?[[t.L>60?'Droogdok':'Uit het water halen',euro(bn.dok)]]:[]).concat(bn.korting?[['Korting in je basishaven','- '+euro(bn.korting)]]:[]),['Samen',euro(alles)])+
      '<p style="margin-top:10px">Met schade vaart en stuurt je boot trager.'+(b.schade>K.G('maxVertrek')?' <b>Zo mag je niet uitvaren.</b>':' Boven '+K.G('maxVertrek')+' procent mag je niet uitvaren.')+'</p>':
      '<p style="margin-top:12px">Je '+esc(klein(t.naam))+' is helemaal in orde.</p>')+(s.lening>=1?'<p>'+leen()+'</p>':''),{titel:t.naam,rechts:K.haven(s.haven).naam})+'</div>'+
    '<div class="voet">'+(b.schade>0?(alles>1&&half>1?U.knop('De helft',{sub:euro(K.herstelKost(b,half)),uit:K.herstelKost(b,half)>kan,data:{doe:'half'}}):'')+U.knop(!deels?'Herstellen':p0>0?'Zoveel je kan':'Te weinig geld',{soort:'hoofd',sub:euro(deels&&p0>0?K.herstelKost(b,p0):alles),uit:!(p0>0),data:{doe:'alles'}}):U.knop('Niets te herstellen',{soort:'hoofd',uit:true}))+(naar?terugKnop('Terug naar de zeekaart'):'')+'</div>';
  const slaan=n=>{if(K.herstel(n)){klank('hamer',.8);SC.toon('werf',arg);}},maak=n=>{
    const p=n===undefined?(deels?p0:b.schade):n,eigen=K.herstelVoor(s.geld);if(n===undefined&&deels)n=p0;
    SC.leen({wat:p>=b.schade?'Alles herstellen':p===half?'De helft herstellen':'Herstellen zoveel je kan',kost:K.herstelKost(b,p),leen:()=>slaan(n),eigen:eigen>=1&&K.herstelKost(b,eigen)<=s.geld?{tekst:'Herstel voor '+euro(K.herstelKost(b,eigen)),doe:()=>slaan(eigen)}:0});};
  knoppen(el,{alles:()=>maak(),half:()=>maak(half),terug:()=>SC.terug()});
},terug(){const a=this.arg;if(!a||!a.kaart)return false;SC.toon('kaart',{haven:a.kaart});return true;}};

/* ---------- bank ---------- */
const BOEK={geleend:'Geleend',terug:'Terugbetaald',rente:'Rente',boot:'Boot naar de bank'};
let aflos=1;   // welk deel je wil terugbetalen
const respijt=()=>{const n=Math.max(1,KM.S.maning.tot-KM.S.reizen);return n===1?'1 reis':n+' reizen';};
// een bericht van de bank, een keer te tonen in de haven; true als er een was
SC.bankbericht=()=>{
  const s=KM.S,q=s.bankbericht;if(!q)return false;s.bankbericht=null;K.bewaar();
  const x=euro(Math.ceil(K.teveel())),T={maning:['Je schuld is te groot','<p>Je leende meer dan je boten nu waard zijn. Het verschil is <b>'+x+'</b>.</p><p>Betaal dat terug binnen <b>'+(s.maning?respijt():'')+'</b>. Anders haalt de bank het uit je geld, of neemt ze een boot uit je vloot.</p>'],
    geld:['De bank haalt geld op','<p>Je schuld was te lang groter dan je boten waard zijn. De bank nam <b>'+euro(Math.round(q.geld))+'</b> van je geld om dat af te lossen.</p>'],
    laatste:['Je schuld is te groot','<p>Je schuld is nog <b>'+x+'</b> groter dan je boot waard is. Je houdt je boot, maar de bank leent je nu niets meer.</p>'],
    boot:['De bank neemt een boot','<p>Je schuld was te lang groter dan je boten waard zijn. De bank nam de <b>'+esc(q.naam||'')+'</b> en trok daar <b>'+euro(Math.round(q.geld))+'</b> voor van je lening af.</p>']}[q.soort];
  SC.brief({titel:T[0],html:T[1],lees:true,knoppen:[{tekst:'Naar de bank',soort:'hoofd',doe:()=>SC.toon('bank')},{tekst:'Goed'}],na:()=>KM.spel.nakijken()});return true;
};
S.bank={open(el){
  const s=KM.S,b=K.bank(),schuld=s.lening>=.5,jaar=K.nl((Math.pow(1+b.rente,365)-1)*100,1),proc=v=>Math.round(v*100)+' procent',boek=(s.bankboek||[]).filter(r=>r.bedrag>=.5),rente=s.lening*b.rente;
  const ruimte=Math.max(0,K.ruimte()),kan=Math.min(s.geld,s.lening),deel=()=>aflos===1?kan:Math.min(kan,Math.round(kan*aflos)),knop=()=>deel()>=s.lening-.005?'Alles terugbetalen':'Terugbetalen';
  const betalen=schuld&&kan>=.5;aflos=1;
  el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje(
      '<p class="nogleen">Je kan nog lenen<b>'+K.kort(Math.floor(ruimte))+'</b></p>'+(K.teveel()>=1?'<p class="min"><b>Je schuld is '+euro(Math.ceil(K.teveel()))+' groter dan je boten waard zijn.</b>'+(s.maning?' Betaal dat terug binnen '+respijt()+'.':'')+'</p>':'')+
      U.bon([['Je eigen geld',euro(Math.round(s.geld))]].concat(schuld?[['Rente per dag',euro(rente,rente<100?2:0)]]:[]),['Je lening',euro(schuld?Math.round(s.lening):0)])+
      (schuld?'<div style="height:10px"></div>'+U.peil(Math.min(1,s.lening/(s.lening+ruimte)),{soort:'schade',naam:'Geleend',tekst:K.kort(Math.round(s.lening))+' van '+K.kort(Math.round(s.lening+ruimte))})+
        (betalen?'<p style="margin:12px 0 8px"><b>Hoeveel betaal je terug?</b></p>'+U.keuze([{id:'.25',tekst:'Een kwart'},{id:'.5',tekst:'De helft'},{id:'1',tekst:'Alles',aan:true}],{data:'deel'}):
          '<p style="margin-top:12px"><b>Je hebt nu geen geld om terug te betalen.</b> Verkoop eerst wat.</p>')+
        '<p style="margin-top:12px">Je kiest zelf wanneer je terugbetaalt. Zolang je wacht, komt er elke dag rente bij.</p>':
        '<p style="margin-top:12px"><b>Je bent de bank niets schuldig.</b></p>'),{titel:'Je rekening',rechts:'dag '+s.dag})+
    U.briefje('<p>Heb je te weinig geld om waren te kopen, te tanken of je boot te herstellen? Dan vraagt het spel of je de rest bij de bank wil lenen.</p><p>'+(K.starter()?'Met je eerste boot leen je tot '+proc(b.opVracht)+' van wat je lading kostte, plus '+proc(b.opBoot)+' van wat je boot waard is. Later leen je hoogstens wat al je boten samen waard zijn.':'Je leent hoogstens wat al je boten samen waard zijn: nu '+K.kort(K.pand())+'. Dat is de inruilwaarde.')+'</p>'+(K.starter()?'':'<p>Wordt je schuld groter dan dat, door rente of schade, dan krijg je '+b.respijt+' reizen om het verschil terug te betalen. Daarna haalt de bank het uit je geld, of neemt ze een boot uit je vloot. De boot waar je zelf mee vaart, blijft altijd van jou.</p>')+'<p>De rente is '+K.nl(b.rente*100,2)+' procent per dag. Dat is ongeveer '+jaar+' procent per jaar.</p><p>Een nieuwe boot koop je met eigen geld. Wat je nog moet terugbetalen, telt daarbij niet mee als eigen geld.</p>',{titel:'Zo werkt het'})+
    (boek.length?U.briefje('<table class="bon"><tbody>'+boek.slice(0,12).map(r=>'<tr><td>Dag '+r.dag+': '+BOEK[r.soort]+'</td><td>'+(r.soort==='terug'||r.soort==='boot'?'- ':'+ ')+euro(Math.round(r.bedrag))+'</td></tr>').join('')+'</tbody></table>',{titel:'Bankboekje'}):'')+
    '</div><div class="voet">'+(betalen?U.knop(knop(),{soort:'hoofd',sub:euro(deel(),deel()<100?2:0),data:{doe:'terug'}}):schuld&&K.actief().ruim.length?U.knop('Naar de markt',{soort:'hoofd',data:{doe:'markt'}}):U.knop('Terug naar de haven',{soort:'hoofd',data:{doe:'haven'}}))+'</div>';
  knoppen(el,{markt:()=>SC.toon('markt'),haven:()=>SC.toon('haven'),terug:()=>{if(K.betaalTerug(deel())){klank('munten',.7);SC.toon('bank');}}});
  const keuze=[].slice.call(el.querySelectorAll('[data-deel]'));
  keuze.forEach(q=>{q.addEventListener('click',()=>{aflos=+q.getAttribute('data-deel');klank('tik');keuze.forEach(x=>x.setAttribute('aria-pressed',x===q));
    el.querySelector('.voet').innerHTML=U.knop(knop(),{soort:'hoofd',sub:euro(deel(),deel()<100?2:0),data:{doe:'terug'}});});});
}};

/* ---------- winkel ---------- */
const laadt=t=>D.WAREN.filter(w=>K.kanLaden(w.id,t.id)).map(w=>klein(w.naam));
const ladingTekst=t=>t.id==='auto'?'7.000 auto\u2019s':K.hoeveel(t.lading,{id:t.id});
const schaal=(v,a,b)=>Math.max(1,Math.min(10,1+9*(Math.log(v/a)/Math.log(b/a))));
let winkelBoot='',winkelPlek=0;
S.winkel={open(el,id){
  winkelBoot=id||'';const s=KM.S,mijn=K.actief(),heb=x=>s.boten.filter(b=>b.id===x).length;
    if(!winkelBoot){
    el.innerHTML=bord()+'<div class="rol">'+U.rek(D.BOTEN.map(b=>({id:b.id,naam:b.naam,prijs:K.kort(b.prijs),mijn:b.id===mijn.id,sub:ladingTekst(b)+', '+b.knopen+' knopen',koel:!!K.koelruim(b.id),heb:heb(b.id)})))+'</div>';
    const rol=el.querySelector('.rol');rol.scrollTop=winkelPlek;
    knoppen(el,{});el.querySelector('.rek').addEventListener('click',e=>{const b=e.target.closest('[data-boot]');if(b){winkelPlek=rol.scrollTop;klank('tik');SC.toon('winkel',b.getAttribute('data-boot'));}});
    return;
  }
  const t=K.type(winkelBoot),m=K.magBoot(t.id),h2=K.magBoot(t.id,true),kort2=/te kort/.test(h2.reden),tekort=q=>'Nog '+K.kort(Math.ceil(q.betaal-K.saldo()))+' te kort',van=mijn.id===t.id,enkelHoud=!van&&ST.open('vloot')&&(h2.ok||kort2)&&!m.ok&&!/te kort/.test(m.reden),kort=/te kort/.test(m.reden),ver=Math.round(t.tank/t.verbruik*t.knopen*24);
  // bij een kleinere boot is inruilen zelden wat je wil: dan is houden de grote knop
  const kleiner=enkelHoud||!van&&t.prijs<K.type(mijn).prijs&&ST.open('vloot')&&h2.ok,houdKnop=ST.open('vloot')?U.knop('Oude houden',{soort:kleiner?'hoofd':'gewoon',sub:h2.ok?K.kort(h2.betaal):kort2?tekort(h2):'Je vloot is vol',uit:!h2.ok,data:{doe:'houd'}}):'';
  let bron='';try{bron=t.bron?t.bron.split('/')[2].replace('www.',''):'';}catch(e){}
  el.innerHTML=bord()+'<div class="rol">'+U.bootblad({id:t.id,naam:t.naam,prijs:K.kort(t.prijs),mijn:van,zin:t.zin+' Laadt '+som(laadt(t))+'.',rijen:(heb(t.id)?[['Je hebt er al',heb(t.id)]]:[]).concat([
      ['Laadruimte',ladingTekst(t),schaal(t.lading,.3,200000)],['Koelruim',K.koelruim(t.id)||'geen',null,!!K.koelruim(t.id)],['Snelheid',t.knopen+' knopen',t.knopen/2],['Wendbaar',t.draai+' op 10',t.draai],['Optrekken',t.gas+' op 10',t.gas],
      ['Lengte',K.nl(t.L)+' meter'],['Diepgang',K.nl(t.diep)+' meter'],['Volle tank',K.nl(Math.round(ver/10)*10)+'\u00a0zeemijl\u00a0ver']]).concat(bron&&!t.schatting?[['Prijs volgens',bron.replace('goliath','\u200bgoliath')]]:[['Prijs','geschat']]).concat(van?[]:[['Inruil van je '+klein(K.type(mijn).naam),euro(m.ruil)]])})+'</div>'+
    '<div class="voet'+(van?h2.ok||kort2?'':' stapel':m.ok||kort?'':' stapel')+'">'+(van?h2.ok||kort2?'':'<div class="waarom">'+esc(h2.reden)+'</div>':m.ok||kort?'':'<div class="waarom">'+(enkelHoud?'Inruilen kan nu niet. ':'')+esc(m.reden)+'</div>')+
      (van?U.knop('Nog een kopen',{soort:'hoofd',sub:h2.ok?euro(h2.betaal):kort2?tekort(h2):'',uit:!h2.ok,data:{doe:'houd'}}):enkelHoud?houdKnop:!m.ok&&!kort?'':(kleiner?houdKnop:'')+
      U.knop(m.betaal>=0?'Inruilen':'Ruil en krijg',{soort:kleiner?'gewoon':'hoofd',sub:m.ok?K.kort(Math.abs(m.betaal)):tekort(m),uit:!m.ok,data:{doe:'koop'}})+
      (kleiner?'':houdKnop))+terugKnop('Terug naar alle boten')+'</div>';
  const houd=()=>{const o=K.actief(),nr=o.nr;if(!K.koopBoot(t.id,true))return;klank('hoorn-groot',.7);klank('kassa',.6);SC.toon('haven');
    SC.brief({titel:'Je hebt nu '+KM.S.boten.length+' boten!',html:U.boot(t.id)+'<p>Je vaart verder met je '+(van?'nieuwe ':'')+'<b>'+esc(klein(t.naam))+'</b>. Er zit een kwart brandstof in de tank.</p><p>De <b>'+esc(V.naam(o))+'</b>, je '+esc(klein(K.type(o).naam))+', '+(o.klaar?'staat klaar om te vertrekken. Boven in de haven kies je op welke boot je zit.':K.aanBoord(o)?'ligt aan de kade met haar lading nog aan boord. Boven in de haven kies je op welke boot je zit.':'ligt aan de kade. Zet er een kapitein op en ze verdient geld voor je. Of laad ze zelf: boven in de haven kies je op welke boot je zit.')+'</p>',knoppen:o.klaar||K.aanBoord(o)?[{tekst:'Goed',soort:'hoofd'}]:[{tekst:'Kies een lijn',soort:'hoofd',doe:()=>SC.toon('vloot',{nr:nr,lijn:1})},{tekst:'Later'}],na:()=>KM.spel.nakijken()});};
  knoppen(el,{terug:()=>SC.terug(),houd:()=>SC.brief({titel:van?'Nog een '+klein(t.naam)+' kopen?':t.naam+' kopen?',html:U.bon([['Je eigen geld',euro(Math.floor(s.geld))]],['Je betaalt',euro(h2.betaal)])+'<p style="margin-top:10px">Je '+esc(klein(K.type(mijn).naam))+' blijft van jou en komt in je vloot.'+(K.aanBoord()?' '+(K.vracht()?'De vracht van je opdracht':'Je lading')+' blijft daar aan boord.':'')+'</p>',knoppen:[{tekst:'Kopen',soort:'hoofd',doe:houd},{tekst:'Toch niet'}]}),koop:()=>SC.brief({titel:t.naam+' kopen?',html:U.bon([['Prijs',euro(t.prijs)],['Inruil '+klein(K.type(mijn).naam),'- '+euro(m.ruil)]],m.betaal>=0?['Je betaalt',euro(m.betaal)]:['Je krijgt',euro(-m.betaal)])+(K.aanBoord()?'<p style="margin-top:10px">Je lading verhuist mee.</p>':''),
    knoppen:[{tekst:'Kopen',soort:'hoofd',doe:koop},{tekst:'Toch niet'}]})});
  const koop=()=>{if(!K.koopBoot(t.id))return;klank('hoorn-groot',.7);klank('kassa',.6);SC.toon('haven');
    SC.brief({titel:'Je nieuwe boot!',html:U.boot(t.id)+'<p>'+esc(t.zin)+'</p><p>Er zit een kwart brandstof in de tank.</p>',knoppen:[{tekst:'Aan boord',soort:'hoofd'}],na:()=>KM.spel.nakijken()});};
},terug(){if(winkelBoot){SC.toon('winkel');return true;}winkelPlek=0;return false;}};

/* ---------- vloot ---------- */
const havenNaam=id=>K.haven(id).naam;
const proc=x=>Math.round(x*100)+' procent';
const dagenTekst=n=>n===1?'1\u00a0dag':n+'\u00a0dagen';
const stand=b=>b.nr===KM.S.actief?'Hier vaar je zelf mee':b.stil&&!b.vaart?'Wacht in '+havenNaam(b.haven)+': de pot is leeg':b.vaart?'Vaart naar '+havenNaam(b.vaart.naar)+', nog\u00a0'+dagenTekst(Math.max(1,b.vaart.aan-KM.S.dag)):b.klaar?'Klaar om van '+havenNaam(b.haven)+' naar '+havenNaam(b.klaar.naar)+' te varen':b.kapitein?'Wacht in '+havenNaam(b.haven)+' op betere prijzen':'Ligt stil in '+havenNaam(b.haven);
const perDag=v=>(v>0?'+ ':'')+euro(v)+' per dag';
S.vloot={open(el,arg){
  const s=KM.S;this.arg=arg=arg||null;const b=arg&&V.vind(arg.nr);
  if(!b){   // alle boten
    titel('vloot','Je vloot');const weg=V.onderweg()+V.klaar().length,zelf=weg>0;const kas=V.inKas(),l=s.boten.slice().sort((a,c)=>(c.nr===s.actief)-(a.nr===s.actief)||K.type(c).prijs-K.type(a).prijs);
    el.innerHTML=bordRuimte()+'<div class="rol">'+l.map(q=>'<button type="button" class="briefje vlootboot" data-boot="'+q.nr+'"'+(q.nr===s.actief?' disabled':'')+'><span class="vlootbeeld">'+U.boot(q.id)+'</span><span class="vloottekst"><b>'+esc(V.naam(q))+'</b><small>'+esc(K.type(q).naam)+(K.koelruim(q.id)?U.vlok():'')+'</small><span>'+esc(stand(q))+'</span>'+(q.nr===s.actief?'':'<span class="vlootkas">'+(q.kapitein||q.kas>=1?'In kas: '+euro(Math.max(0,q.kas||0)):q.vaart?'Vaart alleen':q.klaar?'Vertrekt als jij uitvaart':'Wacht op jou of een kapitein')+'</span>')+'</span></button>').join('')+
      U.briefje(l.length<2?'<p>Koop in de botenwinkel een tweede boot en <b>houd je oude</b>. Een kapitein vaart er dan mee heen en weer tussen twee havens.</p><p>Zo verdien je geld terwijl je zelf vaart.</p>':
        '<p>Een boot zonder kapitein laad je zelf. Je kiest ze boven in de haven, waar ze ook ligt. Dan vaar je ermee uit of je zet ze klaar.</p><p>Elke dag dat jij vaart, varen je kapiteins ook. Hun winst komt in de kas van de boot. Haal ze op wanneer je wil.</p><p>Een kapitein verdient minder dan jij zelf: de ploeg en de vaste klanten krijgen ook hun deel.</p>'+(zelf?'<p>Met <b>Volgende dag</b> wacht je op een boot die alleen vaart. Kapiteins rusten dan: ze varen enkel als jij ook vaart.</p>':'')+(BA.is()?'<p>Brandstof en herstellingen betaalt de pot van je <b>basishaven</b>.</p>':''),{titel:'Zo werkt het'})+'</div><div class="voet">'+
      (l.length<2?U.knop('Naar de botenwinkel',{soort:'hoofd',data:{doe:'winkel'}}):(zelf?U.knop('Volgende dag',{soort:weg?'hoofd':'gewoon',sub:!weg?'Geen boot onderweg':s.opdracht?'Opdracht: '+termijn(s.opdracht):'Het is dag '+s.dag,uit:!weg,data:{doe:'dag'}}):'')+U.knop('Haal alles op',{soort:zelf&&weg?'gewoon':'hoofd',sub:kas>=1?euro(kas):'De kassen zijn leeg',uit:kas<1,data:{doe:'kas'}}))+'</div>';
    el.querySelector('.rol').addEventListener('click',e=>{const q=e.target.closest('[data-boot]');if(q&&!q.disabled){klank('tik');SC.toon('vloot',{nr:+q.getAttribute('data-boot')});}});
    knoppen(el,{dag:()=>{const y=el.querySelector('.rol').scrollTop;if(!V.volgendeDag())return;klank('tik');SC.toon('vloot');el.querySelector('.rol').scrollTop=y;SC.bankbericht()||SC.vlootpost();},winkel:()=>SC.toon('winkel'),kas:()=>{if(V.haalOp()){klank('munten',.8);SC.toon('vloot');}}});return;
  }
  const t=K.type(b);titel('vloot',V.naam(b));
  if(arg.lijn){   // een lijn kiezen
    const van=V.plek(b),l=V.lijnen(b),goed=l.filter(q=>q.perDag>=1);
    el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje('<p>Kies een haven. De kapitein vaart heen en weer vanaf <b>'+esc(havenNaam(van))+'</b>. De bedragen zijn een schatting met gewone prijzen.</p>'+(K.aanBoord(b)?'<p class="min"><b>Er ligt nog lading in deze boot.</b> '+'Vaar er eerst zelf mee en breng ze weg.'+'</p>':''),{titel:'Kies een lijn'})+
      (goed.length?goed.map((q,i)=>'<button type="button" class="briefje lijnkeuze" data-naar="'+q.naar+'"'+(K.aanBoord(b)?' disabled':'')+'><span><b>'+esc(havenNaam(van)+' en '+havenNaam(q.naar))+'</b><small>'+esc((q.heen.length?'heen '+som(q.heen.map(w=>klein(K.ware(w).naam))):'heen leeg')+', '+(q.terug.length?'terug '+som(q.terug.map(w=>klein(K.ware(w).naam))):'terug leeg'))+'</small><small>'+dagenTekst(q.dagen)+' heen en terug</small></span><b class="lijngeld">'+perDag(q.perDag)+(i?'':'<small>beste lijn</small>')+'</b></button>').join(''):
        U.briefje('<p><b>Van hier is er geen lijn die iets opbrengt.</b> Vaar deze boot zelf naar een andere haven en zet er daar een kapitein op.</p>'))+'</div><div class="voet">'+terugKnop('Terug naar de '+V.naam(b))+'</div>';
    el.querySelector('.rol').addEventListener('click',e=>{const q=e.target.closest('[data-naar]');if(!q||q.disabled)return;const nieuw=!b.kapitein;if(!V.werfAan(b.nr,q.getAttribute('data-naar')))return;klank(t.L>60?'hoorn-groot':'hoorn',.7);SC.toon('vloot',{nr:b.nr});
      if(nieuw)SC.brief({titel:'Kapitein '+b.kapitein,html:U.boot(b.id)+'<p>Kapitein '+esc(b.kapitein)+' vaart met de <b>'+esc(V.naam(b))+'</b> tussen '+esc(havenNaam(b.lijn[0])+' en '+havenNaam(b.lijn[1]))+'.</p><p>Elke dag dat jij vaart, varen zij ook.</p>',knoppen:[{tekst:'Goede vaart!',soort:'hoofd'}]});});
    knoppen(el,{terug:()=>SC.terug()});return;
  }
  const kas=b.kas||0,over=V.kanOverstappen(b),lad=b.vaart&&b.vaart.lading.length?b.vaart.lading:b.ruim,vr=lad.length?som(lad.map(q=>K.hoeveel(q.ton,b)+' '+klein(K.ware(q.ware).naam))):'';
  el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje('<div class="vlootgroot">'+U.boot(b.id)+'</div>'+U.bon([['Koelruim',K.koelruim(b.id)||'geen'],].concat(b.vaart&&b.vaart.zelf?[]:[['Kapitein',b.kapitein||'nog niemand'],['Lijn',b.lijn?havenNaam(b.lijn[0])+' en '+havenNaam(b.lijn[1]):'geen']],vr?[['Aan boord',vr]]:[],K.vracht(b)?[['Je opdracht',vrachtZin(K.vracht(b))]]:[],[['Schade',b.schade>0?procent(b.schade):'geen']],b.laatste?[['Laatste tocht',(b.laatste.winst>0?'+ ':'')+euro(b.laatste.winst)]]:[],b.tochten?[['Samen in '+(b.tochten===1?'1 tocht':b.tochten+' tochten'),euro(b.verdiend)]]:[]),['In de kas',euro(kas)])+
      '<p style="margin-top:10px"><b>'+esc(stand(b))+'.</b>'+(b.kapitein&&b.schade>=D.VLOOT.herstelVanaf?' In de volgende haven gaat ze naar de werf.':'')+(kas<0?' De volgende winst vult de kas eerst weer aan.':'')+'</p>',{titel:t.naam,rechts:'de '+V.naam(b)})+
    '<div class="vlootknoppen">'+(b.kapitein?'':U.knop(b.klaar?'Toch aan boord':'Aan boord',{soort:'hoofd',sub:b.vaart?'Ze is onderweg':'In '+havenNaam(b.haven),uit:!over,data:{doe:'over'}}))+U.knop(b.kapitein?'Andere lijn':'Kapitein zoeken',{data:{doe:'lijn'}})+(b.kapitein?U.knop('Kapitein stopt',{data:{doe:'stop'}}):'')+
      U.knop('Verkopen',{sub:b.vaart?'Ze is onderweg':K.aanBoord(b)?'Er ligt nog lading in':K.kort(V.waarde(b)),uit:!!b.vaart||K.aanBoord(b)>0,data:{doe:'weg'}})+'</div></div>'+
    '<div class="voet">'+(kas>=1?U.knop('Haal het geld op',{soort:'hoofd',sub:euro(kas),data:{doe:'kas'}}):'')+terugKnop('Terug naar je vloot')+'</div>';
  knoppen(el,{terug:()=>SC.terug(),kas:()=>{if(V.haalOp(b.nr)){klank('munten',.8);SC.toon('vloot',{nr:b.nr});}},lijn:()=>SC.toon('vloot',{nr:b.nr,lijn:1}),
    stop:()=>SC.brief({titel:'Stopt kapitein '+b.kapitein+'?',html:'<p>'+(b.vaart?'De boot vaart nog door naar '+esc(havenNaam(b.vaart.naar))+' en blijft daar liggen.':'De boot blijft in '+esc(havenNaam(b.haven))+' liggen.')+' Het geld in de kas blijft van jou.</p>',knoppen:[{tekst:'Ja, stoppen',soort:'hoofd',doe:()=>{V.stuurWeg(b.nr);SC.toon('vloot',{nr:b.nr});}},{tekst:'Toch niet'}]}),
    over:()=>wissel(b.nr),
    weg:()=>SC.brief({titel:'De '+V.naam(b)+' verkopen?',html:U.bon([['De boot',euro(V.waarde(b))],['De kas',euro(kas)]].concat(V.naarBank(b)>=1?[['Naar de bank','- '+euro(Math.round(V.naarBank(b)))]]:[]),['Je krijgt',euro(Math.max(0,V.waarde(b)+kas-Math.max(0,V.naarBank(b))))])+(V.naarBank(b)>=1?'<p style="margin-top:10px">Je andere boten zijn minder waard dan je lening. Het verschil gaat meteen naar de bank.</p>':''),knoppen:[{tekst:'Verkopen',soort:'hoofd',doe:()=>{if(V.verkoop(b.nr)){klank('kassa',.7);SC.toon('vloot');}}},{tekst:'Toch niet'}]})});
},terug(){const a=this.arg;if(!a)return false;SC.toon('vloot',a.lijn?{nr:a.nr}:null);return true;}};
/* ---------- prestige ---------- */
const ankerTekst=n=>n+(n===1?' gouden anker':' gouden ankers'),pct=x=>Math.round(x*100)+' procent';
const GDOET={start:x=>'Je begint met '+euro(x),snel:x=>x?'Je boten varen '+pct(x)+' sneller':'Gewone snelheid',zuinig:x=>x?'Je verbruikt '+pct(x)+' minder brandstof':'Gewoon verbruik',romp:x=>x?pct(x)+' minder schade':'Gewone schade',
  klanten:x=>x?'Opdrachten betalen '+pct(x)+' meer':'Gewone beloning',handel:x=>x>1?'Partijen met volle winst '+pct(x-1)+' groter':'Gewone partijen'};
S.prestige={open(el){
  const s=KM.S,P=D.PRESTIGE,q=s.prestige,mag=PR.mag(),n=mag?PR.ankers():0,vrij=q.ankers||0;
  const gaven=P.gaven.map(g=>{const t=PR.trap(g.id),k=PR.kost(g.id);return'<div class="briefje hangarmaat"><span class="hmteken">'+U.icoon(g.icoon)+'</span><span class="hmtekst"><b>'+esc(g.naam)+' <small class="btrap">'+t+' van 3</small></b><small>'+esc(GDOET[g.id](g.deel[t]))+'</small>'+(k===undefined?'':'<small class="bnieuw">Hierna: '+esc(klein(GDOET[g.id](g.deel[t+1])))+'</small>')+'</span>'+
    (k===undefined?'<b class="bklaar">Klaar</b>':PR.is()?U.knop('Kies',{soort:'hoofd',sub:k+(k===1?' anker':' ankers'),uit:k>vrij,data:{gave:g.id}}):'')+'</div>';}).join('');
  const lijst=(t,l)=>'<p><b>'+t+'</b></p><ul class="plijst">'+l.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  el.innerHTML=bordRuimte()+'<div class="rol">'+(PR.is()?U.briefje('<p class="nogleen">Nog te kiezen<b class="goud">'+ankerTekst(vrij)+'</b></p>'+(mag?'':'<p>Met een megacontainerschip kan je je rederij opnieuw verkopen voor meer ankers.</p>'),{titel:'Je gouden ankers'}):'')+
    (mag?U.briefje('<p>Je rederij is <b>'+K.kort(K.vermogen())+'</b> waard. Verkoop je ze nu, dan krijg je <b class="goud">'+ankerTekst(n)+'</b>. Hoe meer ze waard is, hoe meer ankers. Je mag wachten zolang je wil.</p>'+
      lijst('Dit krijg en houd je',['Gouden ankers en alle voordelen die je ermee koopt','Een schip naar keuze aan je erekade, om naar te kijken','Alle onderdelen van het spel die al vrij zijn','Je record'].concat(KA.open()?['Je stempels en je postkaarten']:[]))+lijst('Dit raak je kwijt',['Je geld en je lening','Al je boten en hun lading','Je hangars en je basishaven','Je opdracht en je logboek']),{titel:'Je rederij verkopen'}):'')+
    (PR.is()?gaven:'<h2 class="opdeel">Dit kan je met ankers kopen</h2>'+gaven)+
    ((q.schepen||[]).length?'<h2 class="opdeel">Je erekade</h2>'+q.schepen.map(x=>'<div class="briefje ereschip">'+U.boot(x.id)+'<b>'+esc(x.naam)+'</b><small>'+esc(K.type(x).naam)+', rederij '+x.keer+'</small></div>').join(''):'')+
    '</div><div class="voet">'+(mag?U.knop('Terug naar de haven',{data:{doe:'haven'}})+U.knop('Rederij verkopen',{soort:'gevaar',sub:ankerTekst(n),data:{doe:'weg'}}):U.knop('Terug naar de haven',{soort:'hoofd',data:{doe:'haven'}}))+'</div>';
  const zeker=b=>SC.brief({titel:'Zeker weten?',html:U.bon([['Je rederij',K.kort(K.vermogen())],['Aan je erekade','de '+V.naam(b)]],['Je krijgt',ankerTekst(n)])+'<p style="margin-top:10px">Je geld, je boten, je hangars en je basishaven zijn dan weg. Je begint opnieuw in '+esc(havenNaam(D.START.haven))+' met de roeiboot. <b>Dit kan je niet terugdraaien.</b></p>',
    knoppen:[{tekst:'Toch niet',soort:'hoofd'},{tekst:'Ja, verkopen',soort:'gevaar',doe:()=>{const k=PR.verkoopAlles(b.nr);if(!k)return;klank('hoorn-groot',.8);klank('kassa',.7);SC.toon('prestige');SC.brief({titel:'Een nieuw begin!',html:U.boot(b.id)+'<p>De <b>'+esc(V.naam(b))+'</b> ligt nu aan je erekade. Je kreeg <b>'+ankerTekst(k)+'</b>.</p><p>Kies nu je voordelen. Daarna wacht je roeiboot in '+esc(havenNaam(D.START.haven))+'.</p>',lees:true,knoppen:[{tekst:'Kies voordelen',soort:'hoofd'}]});}}]});
  knoppen(el,{haven:()=>SC.toon('haven'),weg:()=>{const l=s.boten.slice().sort((a,b)=>K.type(b).prijs-K.type(a).prijs);
    SC.brief({titel:'Welk schip houd je?',html:'<p>Dit schip ligt voor altijd aan je erekade. Je kan er niet meer mee varen.</p><div class="doelen">'+l.map(b=>U.knop(V.naam(b),{sub:K.type(b).naam,data:{schip:b.nr}})).join('')+'</div>',knoppen:[{tekst:'Toch niet'}]});
    $('briefvak').querySelector('.doelen').onclick=e=>{const k=e.target.closest('[data-schip]');if(!k)return;klank('tik');SC.briefWeg();zeker(V.vind(+k.getAttribute('data-schip')));};}});
  el.querySelector('.rol').onclick=e=>{const k=e.target.closest('[data-gave]');if(!k||k.disabled)return;const id=k.getAttribute('data-gave'),g=P.gaven.filter(x=>x.id===id)[0],t=PR.trap(id);
    SC.brief({titel:g.naam,html:U.bon([['Nu',GDOET[id](g.deel[t])],['Hierna',GDOET[id](g.deel[t+1])]],['Je betaalt',PR.kost(id)+(PR.kost(id)===1?' anker':' ankers')]),knoppen:[{tekst:'Kiezen',soort:'hoofd',doe:()=>{const y=el.querySelector('.rol').scrollTop;if(PR.neem(id)){klank('munten',.8);if(id==='start'&&s.reizen===0){s.geld+=g.deel[t+1]-g.deel[t];K.bewaar();}SC.toon('prestige');el.querySelector('.rol').scrollTop=y;}}},{tekst:'Toch niet'}]});};
}};

/* ---------- havenkantoor: stempels en postkaarten ---------- */
const KA=KM.kantoor,meerDeel=d=>Math.round(d*100)+' procent',stempelTekst=n=>n+(n===1?' stempel':' stempels');
const kaartBeeld=(h,klas)=>'<img class="'+klas+'" alt="" width="600" height="400" src="'+(KM.licht?'beeld/licht/kaart-'+h+'.png':'beeld/kaart-'+h+'.webp')+'?v='+(window.SITE_VERSION||'')+'">';
const KTOP=D.KANTOOR.trap[D.KANTOOR.trap.length-1][0];
// hoe je er in een haven voor staat
function klantZin(h){
  const n=KA.stempels(h),d=KA.deel(n),v=KA.volgende(n),nog=v?v[0]-n:0,naam=esc(havenNaam(h));
  return(d?'<p><b>Je bent vaste klant.</b> Opdrachten naar '+naam+' betalen '+meerDeel(d)+' meer.</p>':'')+(v?'<p>Nog '+stempelTekst(nog)+(d?' en het wordt '+meerDeel(v[1])+'.</p>':', dan ben je vaste klant en betalen opdrachten naar '+naam+' '+meerDeel(v[1])+' meer.</p>'):'<p>Meer kan niet: dit is het hoogste.</p>');
}
// wat er bij een aankomst bij kwam: q = {stempel, deel, kaart}
const kantoorNieuws=(q,h)=>!KA.open()?'':(q.stempel?'<p class="nieuws"><b>Nieuwe stempel van '+esc(havenNaam(h))+'.</b> '+(q.deel?'Opdrachten naar deze haven betalen voortaan '+meerDeel(q.deel)+' meer!':'Je hebt er nu '+q.stempel+'.')+'</p>':'')+
  (q.kaart?'<div class="nieuws nieuwekaart">'+kaartBeeld(h,'pkklein')+'<p><b>Nieuwe postkaart</b><br>Ze hangt in het havenkantoor.</p></div>':'');
let kblad='stempels';
S.havenkantoor={open(el,arg){
  const s=KM.S;if(arg&&arg.blad)kblad=arg.blad;const kkies=arg&&arg.haven;
  const alle=D.HAVENS.map(h=>h.id),heb=alle.filter(h=>KA.stempels(h)>0).sort((a,b)=>KA.stempels(b)-KA.stempels(a)),kaarten=alle.filter(h=>s.kaarten[h]!==undefined).sort((a,b)=>s.kaarten[a]-s.kaarten[b]);
  const top='<div class="kiesblad">'+U.keuze([{id:'stempels',tekst:'Vaste klant',aan:kblad==='stempels'},{id:'kaarten',tekst:'Postkaarten',aan:kblad==='kaarten'}],{data:'blad'})+'</div>';
  let in_;
  if(kblad==='stempels'){
    const h=kkies||(s.opdracht?s.opdracht.naar:heb[0]),n=h?KA.stempels(h):0,grens={};D.KANTOOR.trap.forEach(t=>{grens[t[0]]=meerDeel(t[1]).replace(' procent','%');});
    let groot='';for(let i=1;i<=KTOP;i++)groot+='<span class="stempel'+(i<=n?' gezet s'+i%4:'')+'">'+(i<=n?U.icoon('anker')+'<i>op tijd</i>':grens[i]?'+'+grens[i]:'')+'</span>';
    in_=(h?U.briefje('<div class="stempels" role="img" aria-label="'+stempelTekst(n)+'">'+groot+'</div>'+klantZin(h),{titel:havenNaam(h),rechts:stempelTekst(n)}):U.briefje('<p>Je hebt nog geen stempels. Neem een opdracht aan en lever ze op tijd af.</p>',{titel:'Je eerste stempel'}))+
      (heb.filter(x=>x!==h).length?U.briefje(heb.filter(x=>x!==h).map(x=>{const m=KA.stempels(x);let b='';for(let i=1;i<=KTOP;i++)b+='<i'+(i<=m?' class="aan"':'')+'></i>';return'<button type="button" class="stempelrij" data-haven="'+x+'" aria-label="'+esc(havenNaam(x))+', '+stempelTekst(m)+'"><b>'+esc(havenNaam(x))+'</b><span class="stipjes">'+b+'</span><small>'+(KA.deel(m)?'+'+meerDeel(KA.deel(m)).replace(' procent','%'):m+' van '+KA.volgende(m)[0])+'</small></button>';}).join(''),{titel:'Andere havens'}):'')+
      U.briefje('<p>Lever een opdracht op tijd af en je krijgt een stempel van die haven. Hoe meer stempels, hoe meer de volgende opdrachten naar die haven betalen.</p>'+U.bon(D.KANTOOR.trap.map(t=>['Vanaf '+t[0]+' stempels',meerDeel(t[1])+' meer']))+'<p class="pkonder">Een stempel raak je nooit kwijt. Kom je te laat, dan krijg je er geen.</p>',{titel:'Zo werkt het'});
  }else{
    const lijst=kaarten.map((h,i)=>'<button type="button" class="pk p'+i%4+'" data-kaart="'+h+'">'+kaartBeeld(h,'pkbeeld')+'<b>'+esc(havenNaam(h))+'</b>'+(s.kaarten[h]?'<small>dag '+K.nl(s.kaarten[h])+'</small>':'')+'</button>').concat(alle.slice(kaarten.length).map(()=>'<div class="pk leeg"><span>?</span><small>Nog niet bezocht</small></div>'));
    in_=U.briefje('<p>'+(kaarten.length===alle.length?'Je hebt ze allemaal!':'Kom je voor het eerst in een haven aan, dan krijg je er een bij. Tik op een kaart om ze groot te zien.')+'</p>',{titel:'Je postkaarten',rechts:kaarten.length+' van '+alle.length})+'<div class="muur">'+lijst.join('')+'</div>';
  }
  el.innerHTML=top+'<div class="rol">'+in_+'</div><div class="voet">'+(kblad==='stempels'?U.knop('Naar de opdrachten',{soort:'hoofd',data:{doe:'opdrachten'}}):U.knop('Naar de zeekaart',{soort:'hoofd',data:{doe:'kaart'}}))+'</div>';
  knoppen(el,{opdrachten:()=>ST.slot('opdrachten')?opSlot(['opdrachten']):SC.toon('opdrachten'),kaart:()=>SC.toon('kaart')});
  el.querySelector('.kiesblad').onclick=e=>{const b=e.target.closest('[data-blad]');if(!b)return;klank('tik');SC.toon('havenkantoor',{blad:b.getAttribute('data-blad')});};
  el.querySelector('.rol').onclick=e=>{const r=e.target.closest('[data-haven]'),q=e.target.closest('[data-kaart]');
    if(r){klank('tik');SC.toon('havenkantoor',{haven:r.getAttribute('data-haven')});}
    else if(q){const h=q.getAttribute('data-kaart');klank('tik');SC.brief({titel:havenNaam(h),rechts:K.haven(h).land,lees:true,html:kaartBeeld(h,'pkgroot')+'<p>'+esc(D.KAARTEN[h])+'</p>',knoppen:[{tekst:'Goed',soort:'hoofd'}]});}};
}};

/* ---------- basishaven ---------- */
// de twee voordelen die je meteen hebt, zonder iets te bouwen
const bmeteen=h=>[['markt',proc(D.BASIS.thuis)+' meer bij verkoop','Voor wat je van elders naar '+havenNaam(h)+' brengt, ook met je kapiteins'],['boot','Minder loon','De bemanning van een boot die je klaarzet, krijgt '+proc(D.BASIS.loon)+' van de winst in plaats van '+proc(D.VLOOT.loon)]].map(q=>'<div class="bdeel"><span class="hmteken">'+U.icoon(q[0])+'</span><span class="hmtekst"><b>'+esc(q[1])+'</b><small>'+esc(q[2])+'</small></span></div>').join('');
const BDOET={tank:n=>n?Math.round(n*100)+' procent goedkoper tanken':'Nog niets gebouwd',werf:n=>n?Math.round(n*100)+' procent goedkoper herstellen':'Nog niets gebouwd',pakhuis:n=>'Kapiteins laden hun boot voor '+Math.round(n*100)+' procent vol',plaats:n=>'Plaats voor '+n+' boten in je rederij',kantoor:n=>n?'Vult de pot vanzelf aan uit de kassen':'Je vult de pot zelf'};
S.basis={open(el){
  const s=KM.S,B=D.BASIS,q=s.basis,mag=s.geld;
  if(!q){
    el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje('<p>Maak van <b>'+esc(havenNaam(s.haven))+'</b> de thuis van je rederij. Je kan er maar één hebben.</p><p>De basishaven heeft een <b>pot</b> die de brandstof en de herstellingen van je vloot betaalt. Is de pot leeg, dan wachten je boten tot je bijvult. Je verliest niets.</p>',{titel:'Een eigen haven'})+
      U.briefje(bmeteen(s.haven),{titel:'Dit krijg je meteen'})+U.briefje(B.delen.map(id=>'<div class="bdeel"><span class="hmteken">'+U.icoon(B[id].icoon)+'</span><span class="hmtekst"><b>'+esc(B[id].naam)+'</b><small>'+esc(BDOET[id](B[id].deel[1]))+'</small></span></div>').join(''),{titel:'Dit kan je er later bij bouwen'})+'</div><div class="voet">'+
      U.knop('Koop in '+havenNaam(s.haven),{soort:'hoofd',sub:mag>=B.prijs?euro(B.prijs):'Nog '+euro(Math.ceil(B.prijs-mag))+' te kort',uit:mag<B.prijs,data:{doe:'koop'}})+'</div>';
    knoppen(el,{koop:()=>SC.brief({titel:'Basishaven kopen?',html:U.bon([['Je eigen geld',euro(Math.floor(mag))],['Haven',havenNaam(s.haven)],['Verkopen in '+havenNaam(s.haven),'+ '+proc(B.thuis)],['Loon bij Klaarzetten',proc(B.loon)]],['Je betaalt',euro(B.prijs)])+'<p style="margin-top:10px">Vul daarna meteen de pot, want je vloot tankt en herstelt er voortaan mee.</p>',knoppen:[{tekst:'Kopen',soort:'hoofd',doe:()=>{if(BA.koop()){klank('hamer',.7);klank('kassa',.6);SC.toon('basis');}}},{tekst:'Toch niet'}]})});return;
  }
  const per=BA.perDag(),dg=BA.dagen(),wacht=s.boten.filter(x=>x.stil&&!x.vaart).length,pk=n=>{const k=Math.ceil(per*n);return U.knop('+ '+n+' dagen',{soort:n===30?'hoofd':'gewoon',sub:K.kort(k),uit:k>mag,data:{vul:n}});};
  el.innerHTML=bordRuimte()+'<div class="rol">'+U.briefje((per>0?U.cijfers([['In de pot',K.kort(Math.floor(q.pot))],['Kost per dag','\u00b1 '+K.kort(Math.round(per))],['Genoeg voor',dg>999?'heel lang':dagenTekst(dg),BA.bijnaLeeg()?'slecht':'goed']]):
      '<p>In de pot zit <b>'+euro(Math.floor(q.pot))+'</b>. Er vaart nu geen kapitein voor je, dus er gaat niets af.</p>')+
      (wacht?'<p class="min"><b>'+(wacht===1?'Er wacht 1 boot':'Er wachten '+wacht+' boten')+' op geld uit de pot.</b></p>':'')+(per>0?'<div class="hknoppen">'+pk(30)+pk(100)+'</div>':'')+
      '<p class="klein" style="margin-top:8px">De pot betaalt brandstof en herstellingen van je vloot.</p>',{titel:'De pot',rechts:havenNaam(q.haven)})+
    B.delen.map(id=>{const x=B[id],n=BA.stand(id),k=BA.kost(id);return'<div class="briefje hangarmaat"><span class="hmteken">'+U.icoon(x.icoon)+'</span><span class="hmtekst"><b>'+esc(x.naam)+(x.prijs.length>1?' <small class="btrap">'+n+' van '+x.prijs.length+'</small>':'')+'</b><small>'+esc(BDOET[id](x.deel[n]))+'</small>'+(k===undefined?'':'<small class="bnieuw">Hierna: '+esc(klein(BDOET[id](x.deel[n+1])))+'</small>')+'</span>'+
      (k===undefined?'<b class="bklaar">Klaar</b>':U.knop(n?'Uitbreiden':'Bouwen',{soort:'hoofd',sub:K.kort(k),uit:k>mag,data:{bouw:id}}))+'</div>';}).join('')+
    U.briefje(bmeteen(q.haven),{titel:'Dit heb je altijd'})+U.briefje('<p>De korting op tanken en herstellen geldt voor je hele vloot, en voor je eigen boot als je in '+esc(havenNaam(q.haven))+' ligt.</p>')+
    '<div class="hverkoop">'+U.knop('Basishaven verkopen',{sub:K.kort(Math.round(BA.waarde())),data:{weg:1}})+'</div></div><div class="voet">'+U.knop('Naar je vloot',{soort:'gewoon',data:{doe:'vloot'}})+'</div>';
  knoppen(el,{vloot:()=>SC.toon('vloot')});const rol=el.querySelector('.rol'),her=()=>{const y=rol.scrollTop;SC.toon('basis');el.querySelector('.rol').scrollTop=y;};
  rol.onclick=e=>{const k=e.target.closest('button');if(!k||k.disabled)return;const v=k.getAttribute('data-vul'),id=k.getAttribute('data-bouw');
    if(v){if(BA.vul(+v)){klank('munten',.8);her();}}
    else if(id){const x=B[id],n=BA.stand(id);SC.brief({titel:x.naam+(n?' uitbreiden?':' bouwen?'),html:U.bon([['Nu',BDOET[id](x.deel[n])],['Hierna',BDOET[id](x.deel[n+1])]],['Je betaalt',euro(BA.kost(id))]),knoppen:[{tekst:n?'Uitbreiden':'Bouwen',soort:'hoofd',doe:()=>{if(BA.bouw(id)){klank('hamer',.7);klank('kassa',.6);her();}}},{tekst:'Toch niet'}]});}
    else if(k.getAttribute('data-weg'))SC.brief({titel:'Basishaven verkopen?',html:U.bon([['Haven en gebouwen',euro(BA.terug())],['De pot',euro(Math.floor(q.pot))]],['Je krijgt',euro(Math.floor(BA.waarde()))])+'<p style="margin-top:10px">Je vloot vaart gewoon verder en betaalt dan weer alles uit de kas van elke boot. Je verliest ook de extra opbrengst in '+esc(havenNaam(q.haven))+' en het lagere loon.</p>',knoppen:[{tekst:'Toch houden',soort:'hoofd'},{tekst:'Verkopen',doe:()=>{if(BA.verkoop()){klank('kassa',.7);SC.toon('basis');}}}]});};
}};
// waar de boten van je vloot nu op de kaart zijn, als [lengte, breedte]
const vlootPunten=()=>V.vloot().map(b=>{if(!b.vaart){const h=K.haven(b.haven);return b.haven===KM.S.haven?null:[h.lon,h.lat];}
  const P=K.route(b.vaart.van,b.vaart.naar,b),f=Math.max(.04,Math.min(.96,(KM.S.dag-b.vaart.vertrek+.5)/(b.vaart.aan-b.vaart.vertrek)));let som2=0;const L=P.map((p,i)=>i?(som2+=Math.hypot((p[0]-P[i-1][0])*.65,p[1]-P[i-1][1])):0),d=f*som2;
  for(let i=1;i<P.length;i++)if(L[i]>=d){const u=(d-L[i-1])/((L[i]-L[i-1])||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u];}return P[P.length-1];}).filter(Boolean);

/* ---------- opdrachten ---------- */
const vrachtZin=o=>K.hoeveel(o.ton)+' '+klein(K.ware(o.ware).naam)+' naar '+havenNaam(o.naar);
const termijn=o=>{const n=OP.nog(o);return n<0?'te laat':n===0?'vandaag nog':'binnen '+dagenTekst(n);};
S.opdrachten={open(el){
  const s=KM.S,o=s.opdracht,l=OP.bord(),vr=K.dagen;
  const kaart=(q,i)=>{const m=i<0?null:OP.mag(q),d=vr(s.haven,q.naar);return'<div class="briefje opdrachtje'+(i<0?' mijn':'')+'"><div class="opkop">'+U.krat(q.ware)+'<div><b>'+esc(OP.klant(q.ware))+'</b><span>'+esc(vrachtZin(q))+'</span></div></div>'+
    U.bon([['Afleveren',termijn(q)],i<0&&!K.vracht()?['Aan boord van','de '+V.naam(V.vind(q.boot))]:['Varen',q.naar===s.haven?'je bent er':dagenTekst(d)]].concat(q.spoed?[['Haast','meteen vertrekken']]:[]).concat(q.extra?[['Gewone beloning',euro(q.basis)],['Vaste klant','+ '+euro(q.extra)]]:[]),['Beloning',euro(q.geld)])+
    (i<0?U.knop('Opdracht teruggeven',{data:{stop:1}}):(m.ok?'':'<p class="opnee">'+esc(m.reden)+'</p>')+U.knop('Aannemen',{soort:'hoofd',uit:!m.ok,data:{neem:i}}))+'</div>';};
  const best=KM.bestemming.id(),past=l.map((q,i)=>i).filter(i=>best&&l[i].naar===best),rest=l.map((q,i)=>i).filter(i=>past.indexOf(i)<0),rij=w=>w.map(i=>kaart(l[i],i)).join('');
  el.innerHTML=bordRuimte()+'<div class="rol">'+(o?'<h2 class="opdeel">Jouw opdracht</h2>'+kaart(o,-1):'')+(l.length?(past.length?'<h2 class="opdeel">Naar je bestemming</h2>'+rij(past):'')+(rest.length?(o||past.length?'<h2 class="opdeel">'+(past.length?'Naar andere havens':'Aan het bord')+'</h2>':'')+rij(rest):''):o?'':U.briefje('<p>Hier hangt nu niets dat je boot kan vervoeren. Kijk in de volgende haven.</p>'))+
    U.briefje('<p>De vracht is van de klant. Ze kost je niets, maar neemt plaats in je ruim.</p><p>Je beloning krijg je vanzelf als je aankomt. Ben je te laat, dan krijg je de helft.</p>',{titel:'Zo werkt het'})+'</div><div class="voet">'+(o?U.knop('Zeekaart',{data:{doe:'kaart'}})+U.knop('Verder laden',{soort:'hoofd',data:{doe:'markt'}}):U.knop('Naar de zeekaart',{soort:'hoofd',data:{doe:'kaart'}}))+'</div>';
  knoppen(el,{kaart:()=>SC.toon('kaart'),markt:()=>SC.toon('markt')});
  el.querySelector('.rol').onclick=e=>{const n=e.target.closest('[data-neem]'),x=e.target.closest('[data-stop]');
    if(n&&!n.disabled){if(OP.neem(+n.getAttribute('data-neem'))){klank('krat',.8);if(ST.open('bestemming')){s.doel=s.opdracht.naar;K.bewaar();}SC.toon('opdrachten');el.querySelector('.rol').scrollTop=0;}}
    else if(x)SC.brief({titel:'Opdracht teruggeven?',html:'<p>De klant haalt de vracht terug op. Je krijgt er niets voor, maar je ruim is weer vrij.</p>',knoppen:[{tekst:'Toch houden',soort:'hoofd'},{tekst:'Teruggeven',doe:()=>{OP.geefTerug();SC.toon('opdrachten');}}]});};
}};

/* ---------- hangar ---------- */
let hkeus='max';
S.hangar={open(el){
  const s=KM.S,h=s.haven,g=HA.van(h),st=HA.streek(h),elders=HA.inStreek(h),b=K.actief(),bed=x=>K.hoeveel(x);
  const grootte=i=>'<div class="briefje hangarmaat"><span class="hmteken">'+U.icoon('hangar')+'</span><span class="hmtekst"><b>'+esc(D.HANGARS[i].naam)+'</b><small>Plaats voor '+K.nl(D.HANGARS[i].ton)+' ton</small></span>'+U.knop(g?'Uitbreiden':'Kopen',{soort:'hoofd',sub:K.kort(HA.kost(i)),uit:HA.kost(i)>s.geld,data:{maat:i}})+'</div>';
  const keuzes=D.HANGARS.map((x,i)=>i).filter(i=>!g||i>g.maat).slice(0,g?1:9);
  const ander=Object.keys(HA.alle()).filter(x=>x!==h).map(x=>{const q=HA.van(x);return[havenNaam(x),q.ruim.length?som(q.ruim.map(r=>bed(r.ton)+' '+klein(K.ware(r.ware).naam))):'leeg'];});
  const ws=g?D.WAREN.filter(w=>HA.rij(g.ruim,w.id)||K.inRuim(w.id)):[];
  el.innerHTML=bordRuimte()+'<div class="rol">'+(g?
      U.briefje(U.peil(HA.vol(g)/HA.maat(g).ton,{naam:'In je hangar',tekst:bed(HA.vol(g))+' van '+K.nl(HA.maat(g).ton)+' ton'})+U.peil(K.aanBoord()/K.type(b).lading,{naam:'In je ruim',tekst:bed(K.aanBoord())+' van '+bed(K.type(b).lading)})+
        (ws.length?U.keuze([{id:'1',tekst:bed(K.stap()),aan:hkeus==='1'},{id:'10',tekst:bed(K.stap()*10),aan:hkeus==='10'},{id:'max',tekst:'Alles',aan:hkeus==='max'}],{data:'hkeus'}):'<p style="margin-top:10px">Koop waren op de markt en leg ze hier tot je er meer voor krijgt.</p>')+(ws.some(w=>!HA.mag(w.id))?'<p style="margin-top:10px">Olie, diesel, zonnebloemolie en vloeibaar gas horen in een tank. Ze kunnen <b>niet meer</b> in je hangar'+(g.ruim.some(r=>!HA.mag(r.ware))?'; wat er nog ligt, haal je er met Inladen uit':'')+'.</p>':''),{titel:HA.maat(g).naam+' in '+havenNaam(h)})+
      ws.map(w=>{const r=HA.rij(g.ruim,w.id),q=K.inRuim(w.id),open=K.verhandeld(h,w.id),p=open?K.prijs(h,w.id):0,bet=r||q,w2=r&&open?(p-r.prijs)*r.ton:0;
        return'<div class="briefje hangarware"><div class="opkop">'+U.krat(w.id)+'<div><b>'+esc(w.naam)+'</b><span>'+(open?'Nu '+perStuk(p)+(K.klein()?' per kg':' per ton')+', betaald '+perStuk(bet.prijs):'Niet te verkopen in deze haven')+'</span>'+(Math.abs(w2)>=1?'<span class="'+(w2>0?'goed':'slecht')+'">In je hangar: '+(w2>0?'winst ':'verlies ')+K.kort(Math.abs(w2))+'</span>':'')+'</div></div>'+
          '<div class="hknoppen">'+U.knop('Opslaan',{sub:!HA.mag(w.id)?'hoort in een tank':q?bed(q.ton)+' in je ruim':'niets in je ruim',uit:!q||!HA.mag(w.id)||HA.vrij(g)<1e-6,data:{in:w.id}})+U.knop('Inladen',{sub:r?bed(r.ton)+' in je hangar':'niets in je hangar',uit:!r||K.vrij()<1e-6||!K.kanLaden(w.id),data:{uit:w.id}})+'</div></div>';}).join('')
    :elders?U.briefje('<p>In de streek '+esc(st.naam)+' staat je hangar in <b>'+esc(havenNaam(elders))+'</b>. Je kan er één per streek hebben.</p><p>Wil je ze liever hier? Verkoop ze dan eerst daar.</p>')
    :U.briefje('<p>Is iets hier goedkoop, of is de prijs net laag? Bewaar het in een hangar en verkoop het als je er meer voor krijgt, bijvoorbeeld bij een tekort.</p><p>Je kan <b>één hangar per streek</b> hebben. Deze is voor '+esc(st.naam)+'.</p><p>Olie, diesel en vloeibaar gas horen in een tank. Die kan je niet in een hangar leggen.</p>',{titel:'Een hangar in '+havenNaam(h)}))+
    (elders&&!g?'':keuzes.map(grootte).join(''))+(ander.length?U.briefje(U.bon(ander),{titel:'Je andere hangars'}):'')+
    (g?'<div class="hverkoop">'+U.knop('Hangar verkopen',{sub:HA.vol(g)>1e-6?'Maak ze eerst leeg':K.kort(HA.terug(g)),uit:HA.vol(g)>1e-6,data:{weg:1}})+'</div>':'')+'</div><div class="voet">'+U.knop('Naar de markt',{soort:'hoofd',data:{doe:'markt'}})+'</div>';
  knoppen(el,{markt:()=>SC.toon('markt')});const rol=el.querySelector('.rol'),her=()=>{const y=rol.scrollTop;SC.toon('hangar');el.querySelector('.rol').scrollTop=y;};
  rol.onclick=e=>{const k=e.target.closest('button');if(!k||k.disabled)return;const a=n=>k.getAttribute('data-'+n),n=hkeus==='max'?1e12:K.stap()*(hkeus==='10'?10:1);
    if(a('hkeus')){hkeus=a('hkeus');klank('tik');her();}
    else if(a('in')){if(HA.opslaan(a('in'),n)){klank('krat',.7);her();}}
    else if(a('uit')){if(HA.inladen(a('uit'),n)){klank('krat',.7);her();}}
    else if(a('maat')){const i=+a('maat'),m=D.HANGARS[i];SC.brief({titel:m.naam+(g?'':' kopen')+'?',html:U.bon([['Je eigen geld',euro(Math.floor(s.geld))],['Plaats voor',K.nl(m.ton)+' ton']],['Je betaalt',euro(HA.kost(i))]),knoppen:[{tekst:g?'Uitbreiden':'Kopen',soort:'hoofd',doe:()=>{if(HA.koop(i)){klank('hamer',.7);klank('kassa',.6);SC.toon('hangar');}}},{tekst:'Toch niet'}]});}
    else if(a('weg'))SC.brief({titel:'Hangar verkopen?',html:'<p>Je krijgt er <b>'+euro(HA.terug(g))+'</b> voor.</p>',knoppen:[{tekst:'Verkopen',soort:'hoofd',doe:()=>{if(HA.verkoop()){klank('kassa',.7);SC.toon('hangar');}}},{tekst:'Toch niet'}]});};
}};

/* ---------- logboek ---------- */
const GEB={storm:'storm',wind:'gunstige wind',kist:'kist opgevist',lading:'ruwe zee, een stukje lading verloren',ruw:'ruwe zee'};
S.logboek={open(el){
  const s=KM.S,l=s.logboek;
  el.innerHTML='<div class="rol">'+U.logregel(s.dag,'Geld, boot en lading samen: '+euro(K.vermogen())+(s.beste>K.vermogen()?' (ooit '+euro(s.beste)+')':''))+
    (l.length?l.map(r=>{
      const w=[r.dagen+(r.dagen===1?' dag':' dagen')+' varen'];if(r.lading.length)w.push(som(r.lading.map(q=>klein(K.ware(q.ware)?K.ware(q.ware).naam:q.ware))));if(r.gebeurtenis)w.push(GEB[r.gebeurtenis.soort]);if(r.opdracht)w.push(r.opdracht.laat?'opdracht te laat afgeleverd':'opdracht afgeleverd');if(r.metSleepboot)w.push('met de sleepboot');if(r.schade>=1)w.push(procent(r.schade)+' schade');
      return U.logregel(r.dag,K.haven(r.van).naam+' \u2192 '+K.haven(r.naar).naam+': '+w.join(', '),Math.abs(r.winst)>=1?r.winst:null);}).join(''):U.logregel(s.dag,'Nog geen reis gemaakt.'))+'</div>';
}};

/* ---------- zeekaart ---------- */
const EUROPA=()=>ST.open('hammerfest')?[-13,32,30,73.6]:[-13,32,20.5,62];   // Hammerfest ligt veel noordelijker
const mercator=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360))*180/Math.PI;
/* De kaart is groter dan het vlak (zoom: 1 = net alles bedekt) en schuift mee met de vinger of met de boot. */
function kaartvlak(vlak,o,zoomOp,volg,bedekt){
  // op een breed scherm ligt het briefje over de kaart: enkel het deel links ervan telt
  const breed=()=>{const b=vlak.clientWidth;if(!bedekt||!bedekt.firstChild)return b;const l=bedekt.firstChild.getBoundingClientRect().left-vlak.getBoundingClientRect().left;return l>b*.35?l:b;};
  const houder=document.createElement('div');houder.className='kaartschuif';houder.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0';vlak.appendChild(houder);
  const W=!!o.wereld,noord=ST.open('hammerfest'),GEBIED=W?noord?KM.wereld.GEBIED.slice(0,3).concat(75):KM.wereld.GEBIED:EUROPA(),B=GEBIED[2]-GEBIED[0],H=mercator(GEBIED[3])-mercator(GEBIED[1]);let w=0,h=0,x=0,y=0;
  const deel=p=>[(p[0]-GEBIED[0])/B,(mercator(GEBIED[3])-mercator(p[1]))/H],grens=(P,i)=>{const a=P.map(z=>z[i]);return[Math.min.apply(null,a),Math.max.apply(null,a)];};
  // zoomOp: punten die samen in beeld moeten passen
  // eigen: de zoom die de speler koos (0 = vanzelf). heel: zo klein dat alle havens samen passen
  let eigen=0,nu=0;const ALLE=(volg?K.havens().filter(h=>W||!h.ver):o.havens).map(h=>deel([h.lon,h.lat]));
  const heel=()=>{const gx=grens(ALLE,0),gy=grens(ALLE,1),b=breed(),c=vlak.clientHeight;return Math.min((b-70)/((gx[1]-gx[0])*B),(c-64)/((gy[1]-gy[0])*H));};
  const meest=()=>Math.max(heel(),Math.min(2400/B,heel()*6));
  const passen=()=>{
    const b=breed(),c=vlak.clientHeight,basis=Math.max(vlak.clientWidth/B,c/H);let q=basis;
    if(eigen)q=eigen=Math.max(heel(),Math.min(meest(),eigen));
    else if(zoomOp&&zoomOp.length>1){const P=zoomOp.map(deel),gx=grens(P,0),gy=grens(P,1),dx=(gx[1]-gx[0])*B,dy=(gy[1]-gy[0])*H;
      q=Math.min(basis*3.2,1900/B,Math.max(b*.4,b-(W?110:210))/Math.max(.1,dx),(c-130)/Math.max(.1,dy));q=Math.max(W||noord&&zoomOp.some(r=>r[1]>63)?Math.min(basis,heel()):basis,q);}   // wereld: liever heel de route dan een gevuld vlak
    nu=q;w=B*q;h=H*q;houder.style.width=w.toFixed(1)+'px';houder.style.height=h.toFixed(1)+'px';
  };
  const zet=(a,c)=>{const b=breed(),d=vlak.clientHeight;x=w<b?(b-w)/2:Math.max(b-w,Math.min(0,a));y=h<d?(d-h)/2:Math.max(d-h,Math.min(0,c));houder.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';};
  const midden=(a,c)=>zet(breed()/2-a*w,vlak.clientHeight/2-c*h);
  const naar=P=>{const q=P.map(deel),gx=grens(q,0),gy=grens(q,1);midden((gx[0]+gx[1])/2,(gy[0]+gy[1])/2);};
  passen();const z=U.zeekaart(houder,Object.assign({land:W?KM.wereld.LAND:KM.kaart.LAND,gebied:GEBIED,rivieren:W?[]:['antwerpen-wetteren','antwerpen-rotterdam','duisburg-rotterdam'].concat(ST.open('gent')?['gent-wetteren','antwerpen-gent']:[]).map(k=>D.RIVIER_ROUTE[k]),vloot:vlootPunten()},o));
  const op=()=>{passen();zet(x,y);};addEventListener('resize',op);
  // zoom tot q, met het punt (px,py) van het vlak op zijn plaats
  const zoom=(q,px,py)=>{const fx=(px-x)/w,fy=(py-y)/h;eigen=q;passen();zet(px-fx*w,py-fy*h);if(k.opZoom)k.opZoom();};
  let los=()=>{};const k={z,houder,naar,midden,knepen:0,weg(){removeEventListener('resize',op);los();z.weg();},
    alles:()=>nu<=heel()*1.02,heel(){eigen=heel();passen();const gx=grens(ALLE,0),gy=grens(ALLE,1);midden((gx[0]+gx[1])/2,(gy[0]+gy[1])/2);},dicht(P,nieuw){eigen=0;if(nieuw)zoomOp=nieuw;passen();naar(P);}};
  if(!volg){const vingers={};let kneep=null;vlak.style.touchAction='none';
    const plek=e=>{const r=vlak.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,x0:e.clientX,y0:e.clientY};},lijst=()=>Object.keys(vingers).map(i=>vingers[i]);
    const begin=()=>{const a=lijst();kneep=a.length===2?{d:Math.max(20,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)),mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2,f:1,nx:0,ny:0}:null;if(kneep){kneep.nx=kneep.mx;kneep.ny=kneep.my;k.knepen=performance.now();}};
    // tijdens het knijpen enkel het beeld rekken; pas bij het loslaten de kaart opnieuw tekenen
    const klaar=()=>{if(!kneep)return;const q=kneep;kneep=null;k.knepen=performance.now();const fx=(q.mx-x)/w,fy=(q.my-y)/h;eigen=nu*q.f;passen();zet(q.nx-fx*w,q.ny-fy*h);if(k.opZoom)k.opZoom();};
    vlak.addEventListener('pointerdown',e=>{if(lijst().length>1||e.target.closest('.zoomknop'))return;const p=plek(e);p.sx=e.clientX;p.sy=e.clientY;vingers[e.pointerId]=p;begin();});
    const schuif=e=>{const v=vingers[e.pointerId];if(!v)return;const p=plek(e),dx=p.x-v.x,dy=p.y-v.y;
      if(kneep){v.x=p.x;v.y=p.y;const a=lijst();kneep.f=Math.max(heel()/nu,Math.min(meest()/nu,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/kneep.d));kneep.nx=(a[0].x+a[1].x)/2;kneep.ny=(a[0].y+a[1].y)/2;
        houder.style.transform='translate('+(kneep.nx-(kneep.mx-x)*kneep.f).toFixed(1)+'px,'+(kneep.ny-(kneep.my-y)*kneep.f).toFixed(1)+'px) scale('+kneep.f.toFixed(4)+')';return;}
      if(!v.weg&&Math.hypot(e.clientX-v.sx,e.clientY-v.sy)<8)return;v.weg=true;v.x=p.x;v.y=p.y;zet(x+dx,y+dy);};
    const op2=e=>{if(!vingers[e.pointerId])return;klaar();delete vingers[e.pointerId];lijst().forEach(v=>{v.weg=true;});};
    addEventListener('pointermove',schuif);addEventListener('pointerup',op2);addEventListener('pointercancel',op2);
    los=()=>{removeEventListener('pointermove',schuif);removeEventListener('pointerup',op2);removeEventListener('pointercancel',op2);};
    vlak.addEventListener('wheel',e=>{e.preventDefault();const p=plek(e);zoom(nu*Math.pow(1.0016,-e.deltaY*(e.deltaMode?30:1)),p.x,p.y);},{passive:false});}
  return k;
}
let doel='';
// een tekort dat nu loopt: {t, pct, w, h, nog}
const nieuws=()=>{const t=KM.S.tekort;return t&&t.tot>=KM.S.dag?{t,w:K.ware(t.ware),h:K.haven(t.haven),pct:Math.round(t.deel*100),nog:t.tot-KM.S.dag}:null;};
const nieuwsZin=n=>'<b>Bijna geen '+esc(klein(n.w.naam))+' meer in '+esc(n.h.naam)+'.</b> Ze betalen er '+n.pct+' procent meer, '+(n.nog?'nog '+(n.nog===1?'1 dag':n.nog+' dagen'):'enkel vandaag')+'.';
S.kaart={open(el,arg){
  if(!arg&&KM.bestemming.id())arg={haven:KM.bestemming.id()};   // je bestemming staat al klaar
  const s=KM.S,b=K.actief(),t=K.type(b),ver=!!K.haven(s.haven).ver;doel='';
  // twee kaarten: Europa, en de wereld met de verre havens (en waar je ligt)
  const W=!!(arg&&arg.haven?K.haven(arg.haven).ver:arg&&arg.wereld!==undefined?arg.wereld:ver),hoort=h=>!!h.ver===W||W&&h.id===s.haven,OPK=K.havens().filter(hoort);
  const anders=w=>{klank('tik');SC.toon('kaart',{wereld:w,om:!(arg&&arg.om)});};
  S.kaart.terug=()=>{if(arg&&arg.om)anders(!W);else if(SC.kaartVan)SC.toon(SC.kaartVan);else return false;return true;};
  const plan={};D.HAVENS.forEach(h=>{if(h.id!==s.haven)plan[h.id]=K.reisplan(h.id);});
  const kan=p=>p.past&&p.weg&&!p.ver;
  el.innerHTML='<div class="kaartbalk"></div><div class="kaartvlak"></div><div class="kaartbrief"></div>';
  const brief=el.querySelector('.kaartbrief');
  S.kaart.k=null;
  const plekVan=h=>[h.lon,h.lat],NOORD='hammerfest',dicht=OPK.filter(h=>h.id===s.haven||kan(plan[h.id])&&(W||h.id!==NOORD)).map(plekVan);let ver2=false;const naarDoel=()=>{const P=doel&&plan[doel].weg?K.route(s.haven,doel):doel?[plekVan(K.haven(doel))]:dicht,v=!W&&doel===NOORD;if(v||ver2)k.dicht(P,v?P:dicht);else k.naar(P);ver2=v;};   // Hammerfest ligt zo ver noordelijk dat de kaart er even voor uitzoomtif(W&&ver)dicht.push([5,50]);if(!dicht.length)OPK.forEach(h=>dicht.push(plekVan(h)));
  vulLeeg();
  const k=S.kaart.k=kaartvlak(el.querySelector('.kaartvlak'),{wereld:W,havens:OPK.map(h=>({id:h.id,naam:h.naam,lon:h.lon,lat:h.lat,extra:(s.opdracht&&s.opdracht.naar===h.id?'\u2691 ':'')+(nieuws()&&nieuws().t.haven===h.id?'+'+nieuws().pct+'%':''),uit:h.id!==s.haven&&!kan(plan[h.id])})).concat(W&&ver?[{id:'europa',naam:'Europa',lon:5,lat:50}]:[]),hier:s.haven,doel:'',route:[],
    kies:id=>{if(performance.now()-(k.knepen||-1e9)<400)return;if(id==='europa'){anders(false);return;}klank('tik');if(id===s.haven){doel='';k.z.zet({doel:'',route:[]});}else{doel=id;k.z.zet({doel:id,route:K.route(s.haven,id)});}vul();naarDoel();}},dicht,false,brief);
  if(W)k.heel();else k.naar(dicht);
  // alle havens tonen, of terug naar waar je nu kan komen
  const zk=document.createElement('button');zk.type='button';zk.className='zoomknop';el.querySelector('.kaartbalk').appendChild(zk);
  k.opZoom=()=>{zk.textContent=k.alles()?'Dichterbij':'Alle havens';};k.opZoom();
  zk.onclick=()=>{klank('tik');if(k.alles())k.dicht(doel&&plan[doel].weg?K.route(s.haven,doel):dicht);else k.heel();k.opZoom();};
  // naar de andere kaart; een vlagje als je opdracht of het tekort daar ligt
  if(ST.open('oceaan')){const wk=document.createElement('button'),daar=id=>!hoort(K.haven(id));wk.type='button';wk.className='zoomknop wereldknop';wk.textContent=(W?'Europa':'Wereldkaart')+(s.opdracht&&daar(s.opdracht.naar)||nieuws()&&daar(nieuws().t.haven)?' \u2691':'');wk.onclick=()=>anders(!W);el.querySelector('.kaartbalk').insertBefore(wk,zk);}
  const waar=(id,f)=>D.WAREN.filter(w=>K.verhandeld(id,w.id)&&K.kanLaden(w.id)&&f(K.haven(id).factor[w.id])).sort((a,c)=>{const q=K.haven(id).factor;return Math.abs(q[c.id]-1)-Math.abs(q[a.id]-1);}).slice(0,4).map(w=>klein(w.naam));
  const hoofdletter=x=>x.charAt(0).toUpperCase()+x.slice(1);
  function vul(){
    if(doel)vulHaven();else vulLeeg();
  }
  function vulLeeg(){
      const L=OPK.filter(h=>h.id!==s.haven),n=L.filter(h=>kan(plan[h.id])).length;
      const q=nieuws();brief.innerHTML=U.briefje((s.opdracht?'<p class="nieuws"><b>Opdracht:</b> '+esc(vrachtZin(s.opdracht))+', '+termijn(s.opdracht)+(K.vracht()?'':', aan boord van de '+esc(V.naam(V.vind(s.opdracht.boot))))+'.</p>':'')+(q?'<p class="nieuws">'+nieuwsZin(q)+'</p>':'')+'<p>Je ligt in '+esc(K.haven(s.haven).naam)+'.'+(W&&!t.oceaan?' Dit zijn de verre havens. Daar geraak je met een koelschip of een groter zeeschip.':' Tik op een haven om te zien hoe ver het is en wat ze er betalen.')+'</p>'+(n<L.length&&(!W||t.oceaan)?'<p>Naar de havens met een <b>grijze bol</b> kan je '+esc(klein(t.naam))+' niet.'+(q||s.opdracht?'':' Tik erop om te zien waarom.')+'</p>':''),{titel:'Waarheen?'});
  }
  function vulHaven(){
    const aan=b.ruim.length>0,p=plan[doel]=K.reisplan(doel),h=K.haven(doel),duur=waar(doel,f=>f>1.03),goed=waar(doel,f=>f<.97).filter(x=>!(nieuws()&&nieuws().t.haven===doel&&klein(nieuws().w.naam)===x));
    let r='',knop='';
    if(!p.past&&!(h.ver&&!t.oceaan))r='<p class="min"><b>Te ondiep voor je '+esc(klein(t.naam))+'.</b> Ze steekt '+K.nl(t.diep)+' m diep en in deze haven staat '+K.nl(h.diep)+' m water.</p>';
    else if(h.ver&&!t.oceaan)r='<p class="min"><b>Te ver voor je '+esc(klein(t.naam))+'.</b> Deze haven ligt aan de overkant van de oceaan. Daar geraak je met een koelschip of een groter zeeschip.</p>';
    else if(!p.weg)r='<p class="min"><b>Daar kan je '+esc(klein(t.naam))+' niet komen.</b> '+(t.enkelRivier?'Ze vaart enkel over de rivieren, niet op zee.':h.rivier?'Deze haven ligt aan een rivier, en die is niets voor zeeschepen.':'')+'</p>';
    else if(p.verDoorSchade){r='<p class="min"><b>Te ver met zoveel schade.</b> Je boot is trager en verbruikt daardoor meer. Na herstel geraak je er wel.</p>';knop=U.knop('Naar de werf',{soort:'hoofd',data:{doe:'werf'}});}
    else if(p.ver)r='<p class="min"><b>Te ver voor je '+esc(klein(t.naam))+'.</b> Je hebt '+K.liter(p.nodig)+' nodig en in je tank past '+K.liter(t.tank)+'.'+(t.stop?' Ook met een tankstop onderweg geraak je er niet.':'')+'</p>';
    if(r){brief.innerHTML=U.briefje(r+knop,{titel:h.naam,rechts:h.land});return;}
    const o=K.vracht(),laden=ST.open('bestemming')&&!aan&&!o,hs=laden?'gewoon':'hoofd';   // met een leeg ruim is laden de eerste stap
    const kosten=Math.ceil(p.tekort*K.brandstofPrijs())+p.bunkerKost,ok=kosten<=K.budget();
    const q=nieuws(),laat=q&&s.dag+p.dagen>q.t.tot,winst=Math.round(p.opbrengst-K.ladingWaarde());
    r=(o&&o.naar===doel?'<p class="nieuws">'+(s.dag+p.dagen>o.tot?'<b>Te laat voor je opdracht:</b> je krijgt de helft, '+K.kort(Math.round(o.geld*D.OPDRACHT.laat))+'.':'<b>Je opdracht:</b> '+K.kort(o.geld)+' bij aankomst.')+'</p>':'')+(q&&q.t.haven===doel?'<p class="nieuws">'+(laat?'<b>Te laat voor het tekort</b> aan '+esc(klein(q.w.naam))+'.':'<b>Tekort aan '+esc(klein(q.w.naam))+'</b>: +'+q.pct+'%, '+(q.nog?'nog '+(q.nog===1?'1 dag':q.nog+' dagen'):'enkel vandaag')+'.')+'</p>':'')+(duur.length||goed.length||HA.nuWaard(doel)>=1?'<p class="waarin">'+(duur.length?'Betaalt veel voor '+som(duur)+'. ':'')+(goed.length?hoofdletter(som(goed))+(goed.length>1?' zijn er':' is er')+' goedkoop.':'')+(HA.nuWaard(doel)>=1?' <b>Je hangar daar is nu '+K.kort(HA.nuWaard(doel))+' waard.</b>':'')+'</p>':'')+
      (aan?(p.opbrengst>0?U.cijfers([['Betaald',K.kort(Math.round(K.ladingWaarde()))],['Brengt op','\u00b1 '+K.kort(p.opbrengst)],[winst<0?'Verlies':'Winst','\u00b1 '+K.kort(Math.abs(winst)),winst<0?'slecht':'goed']]):'<p><b class="min">Je lading kan je er niet verkopen.</b></p>'):(o?'':'<p>Je vaart met een leeg ruim.</p>'))+
      U.cijfers([['Brandstof',K.liter(b.tank)],['Reis kost',K.liter(p.nodig),'kost'],b.tank>=p.nodig?['Over',K.liter(b.tank-p.nodig),'over goed']:['Te kort',K.liter(p.nodig-b.tank),'kort slecht']])+U.tankbalk(b.tank/t.tank,p.nodig/t.tank);
    if(p.bunker)r+=bijvulTekst(p);brief.className='kaartbrief'+(p.bunker&&aan?' metstop':'');
    if(p.schade){r+='<p class="min" style="margin-top:6px"><b>Te veel schade om uit te varen.</b> Ga eerst naar de werf.</p>';knop=U.knop('Naar de werf',{soort:'hoofd',data:{doe:'werf'}});}
    else if(p.bunker)knop=ok?U.knop('Uitvaren met '+bijvulNaam(),{soort:hs,sub:'Minstens '+euro(kosten),data:{doe:'tankvaar'}}):U.knop('Te weinig geld voor '+(t.oceaan?'het tankschip':'de tankstop'),{soort:'hoofd',uit:true});
    else if(p.tekort>1e-9){knop=ok?U.knop(laden?'Leeg uitvaren':'Bijtanken en uitvaren',{soort:hs,sub:'Tanken kost '+euro(kosten),data:{doe:'tankvaar'}}):U.knop('Te weinig geld om te tanken',{soort:'hoofd',uit:true});}
    else knop=U.knop(laden?'Leeg uitvaren':'Uitvaren',{soort:hs,data:{doe:'vaar'}});
    if(ST.open('prijzen'))knop='<div class="kaartknoppen'+(ST.open('bestemming')?' metbest':'')+'">'+(ST.open('bestemming')?U.knop('Kies als bestemming',{soort:laden?'hoofd':'gewoon',data:{doe:'bestem'}}):U.knop('Prijzen',{data:{doe:'prijzen'}}))+knop+'</div>';
    brief.innerHTML=U.briefje(r+knop,{titel:h.naam,rechts:p.dagen+(p.dagen===1?' dag varen':' dagen varen')});
  }
  const vaar=()=>uitvaren(doel,vul);
  if(arg&&arg.haven&&plan[arg.haven]){doel=arg.haven;k.z.zet({doel,route:K.route(s.haven,doel)});vul();naarDoel();k.opZoom();}   // terug van de prijzen
  const naarPrijzen=()=>SC.toon('prijzen',{haven:doel,van:'kaart'});
  knoppen(el,{prijzen:naarPrijzen,bestem:()=>{s.doel=doel;K.bewaar();klank('tik');SC.toon('markt');},werf:()=>SC.toon('werf',{kaart:doel}),vaar,tankvaar:vaar});
  SITE_UITLEG(['kaart']);
},weg(){if(S.kaart.k)S.kaart.k.weg();S.kaart.k=null;}};

/* ---------- varen over de kaart ---------- */
const RUW='<g stroke="#1d5068" stroke-width="1.500" stroke-linejoin="round">'+[[-34,-16,1],[6,-24,.85],[30,-8,1.05],[-12,2,1.15],[-38,16,.9],[14,18,1.1]].map(g=>'<path transform="translate('+g[0]+' '+g[1]+') scale('+g[2]+')" d="M-15 7Q-9 5-7-2Q-3-12 6-10Q12-8 10-3Q6-6 3-3Q1 3 15 7Z" fill="#3f8fb0"/><path transform="translate('+g[0]+' '+g[1]+') scale('+g[2]+')" d="M-5-4Q-2-12 6-10Q12-8 10-3Q6-7 2-5Z" fill="#fff" stroke-width="1"/>').join('')+'</g>';   // hoge golven: hier kan je lading verliezen
const TEKENING={   // wat er op de route ligt, zichtbaar voor je er bent; vak van ongeveer 40 bij 40 rond 0
  storm:'<g><path d="M-19 4a9 9 0 0 1 3-17 12 12 0 0 1 22-3 9 9 0 0 1 12 9 6.500 6.500 0 0 1-2 12z" fill="#3d4650" stroke="#1b1207" stroke-width="1.500"/><path d="M0 4l-6 10h5l-3 9 10-12H1l4-7z" fill="#ffd24a" stroke="#1b1207" stroke-width="1"/></g>',
  tankschip:'<g stroke="#1b1207" stroke-width="1.500" stroke-linejoin="round"><path d="M-20 2H20L15 11H-16z" fill="#b3291d"/><path d="M-18-8h9v10h-9z" fill="#f4f2ea"/><path d="M-5-4H14V2H-5z" fill="#e8a030"/></g>',
  wind:'<g fill="none" stroke="#2c6f86" stroke-width="3" stroke-linecap="round"><path d="M-20-6H8a5 5 0 1 0-5-6M-16 2H16a5 5 0 1 1-5 6M-20 10H0"/></g>',
  kist:'<g stroke="#2b1d10" stroke-width="1.500"><path d="M-12-9H12V8H-12z" fill="#c98f4e"/><path d="M-12-3H12M-12 3H12M-5-9V8M5-9V8" fill="none"/><path d="M-19 9q5-5 9.500 0t9.500 0 9.500 0 9.500 0" fill="none" stroke="#2c6f86" stroke-width="3"/></g>',
  lading:'<g stroke="#2b1d10" stroke-width="1.500"><g transform="rotate(-24 -6 -4)"><path d="M-14-11H2V4H-14z" fill="#c98f4e"/><path d="M-14-4H2" fill="none"/></g><g transform="rotate(18 10 2)"><path d="M4-4H16V7H4z" fill="#dca868"/><path d="M10-4V7" fill="none"/></g><path d="M-21 9q5.500-6 10.500 0t10.500 0 10.500 0 10.500 0" fill="none" stroke="#2c6f86" stroke-width="3.500"/></g>'};
S.varen={open(el){
  const s=KM.S,R=s.reis,b=K.actief();if(!R){SC.toon('haven');return;}
  titel('varen','Naar '+K.haven(R.naar).naam);
  el.innerHTML='<div class="kaartvlak"></div><div class="dagteller"><span class="plaat"><span></span></span></div><div class="onderweg"></div>';
  const vlak=el.querySelector('.kaartvlak'),dag=el.querySelector('.dagteller span span'),bericht=el.querySelector('.onderweg');
  const weg=K.route(R.van,R.naar,b);
  const k=kaartvlak(vlak,{wereld:!!(K.haven(R.van).ver||K.haven(R.naar).ver),havens:D.HAVENS.filter(h=>h.id===R.van||h.id===R.naar).map(h=>({id:h.id,naam:h.naam,lon:h.lon,lat:h.lat})),hier:R.van,doel:R.naar,route:weg},weg,true);
  const svg=k.houder.querySelector('svg'),pad=svg.querySelector('.zkroute'),g=R.gebeurtenis,lengte=pad.getTotalLength();
  let teken=null;const bootje=svg.querySelector('.zkboot');
  const zetTeken=()=>{if(!g||g.klaar&&g.soort==='kist')return;if(!teken){teken=document.createElementNS('http://www.w3.org/2000/svg','g');teken.innerHTML=g.soort==='ruw'||g.soort==='lading'?RUW+(g.klaar&&g.soort==='lading'?TEKENING.lading:''):TEKENING[g.soort];if(g.soort==='ruw'||g.soort==='lading')svg.insertBefore(teken,bootje);else svg.appendChild(teken);}const p=pad.getPointAtLength(g.op*lengte);teken.setAttribute('transform','translate('+p.x+' '+(p.y-(g.soort==='storm'?16:0)*(+bootje.getAttribute('data-u')))+') scale('+(1.15*bootje.getAttribute('data-u')).toFixed(3)+')');};
  zetTeken();
  // het tankschip ligt al op je te wachten
  const ts=R.tankschip;let halte=0,tsbeeld=null;
  if(ts&&!ts.klaar){tsbeeld=document.createElementNS('http://www.w3.org/2000/svg','g');tsbeeld.innerHTML=TEKENING.tankschip;svg.insertBefore(tsbeeld,bootje);const u=+bootje.getAttribute('data-u'),p=pad.getPointAtLength(ts.op*lengte);tsbeeld.setAttribute('transform','translate('+p.x+' '+(p.y-16*u)+') scale('+(1.1*u).toFixed(3)+')');}
  const T=Math.max(3.6,Math.min(7.5,3+R.dagen*.35));
  let w=Math.min(.999,R.weg||0),vorig=performance.now(),rust=g&&!g.klaar?0:-1,snel=1,op=false,raf=0;
  const tekst={storm:()=>['Storm!','De golven slaan hard tegen je boot: '+procent(g.schade)+' schade erbij.'],wind:()=>['Wind mee!','Je bent '+(g.dagen===1?'een dag':g.dagen+' dagen')+' vroeger in de haven en spaart brandstof uit.'],kist:()=>['Een kist in het water!','Je vist ze op en verkoopt de inhoud: '+euro(g.geld)+'.'],
    ruw:()=>['Ruwe zee!','Hoge golven slaan over de boeg. '+(b.ruim.length?'Je lading stond goed vast: je bent niets kwijt.':'Gelukkig is je ruim leeg.')],
    lading:()=>{const w=K.ware(g.ware),nat={graan:1,erts:1,olie:1,diesel:1,kolen:1,suiker:1,kunstmest:1,zonolie:1}[g.ware];return['Ruwe zee!',(nat?'Er kwam water bij je '+klein(w.naam)+': ':g.deel?'Hoge golven slaan over je dek. Van je '+klein(w.naam)+' ging ':'Een golf sloeg over het dek: ')+(g.deel?procent(Math.max(1,g.deel*100))+', '+K.hoeveel(g.ton)+',':K.hoeveel(g.ton)+(nat?'':' '+klein(w.naam)))+(nat?' is bedorven.':g.deel?' overboord.':' ging overboord.')+' Dat had je '+euro(g.geld)+' gekost.'];}};
  const beeld=()=>{
    k.z.zet({boot:w});dag.textContent='Dag '+Math.min(R.dagen,Math.floor(w*R.dagen)+1)+' van '+R.dagen;
    const m=pad.getPointAtLength(w*lengte),v=svg.viewBox.baseVal;k.midden(m.x/v.width,m.y/v.height);
  };
  const lus=n=>{
    if(op)return;if(KM.spel.stil()){vorig=n;setTimeout(()=>{if(!op)raf=requestAnimationFrame(lus);},100);return;}   // stil: de gsm mag rusten
    raf=requestAnimationFrame(lus);if(n-vorig<10.5)return;const dt=Math.min(.1,(n-vorig)/1000);vorig=n;
    if(rust>0){rust-=dt*(snel>1?2.5:1);if(rust<=0){rust=-1;bericht.innerHTML='';vlak.classList.remove('schudt');if(teken&&g.soort==='kist'){svg.removeChild(teken);teken=null;}}beeld();return;}
    if(halte>0){halte-=dt*(snel>1?2.5:1);if(halte<=0)bericht.innerHTML='';beeld();return;}
    w=Math.min(1,w+dt/T*snel);R.weg=w;
    if(ts&&!ts.klaar&&w>=ts.op){ts.klaar=true;halte=2.8;snel=1;K.bewaar();klank('hoorn',.6);bericht.innerHTML=U.briefje('<p>Je krijgt '+K.liter(ts.ton)+' bij. Dat had je voor je vertrek betaald.</p>',{titel:K.type(K.actief()).oceaan?'Het tankschip':'Tankstop'});beeld();return;}
    if(rust===0&&w>=g.op){K.gebeur();if(g.soort==='lading'&&teken){svg.removeChild(teken);teken=null;zetTeken();}rust=3.4;snel=1;const t=tekst[g.soort]();bericht.innerHTML=U.briefje('<p>'+esc(t[1])+'</p>',{titel:t[0]});
      if(g.soort==='storm'||g.soort==='lading'||g.soort==='ruw'){vlak.classList.add('schudt');klank('klap',.8);klank('golf',.8);}else if(g.soort==='kist')klank('munten',.8);else klank('zeil',.6);}
    beeld();
    if(w>=1){op=true;K.voorHaven();KM.spel.naarHaven();}
  };
  vlak.addEventListener('pointerdown',()=>{snel=4;});
  raf=requestAnimationFrame(lus);beeld();
  S.varen.weg=()=>{op=true;cancelAnimationFrame(raf);K.bewaar();k.weg();S.varen.weg=null;};
}};

/* ---------- aankomst ---------- */
// wat de reis opbrengt: de geldregels tellen precies op tot het totaal (alles afgerond). houd = waren die de speler aan boord houdt.
// Zelfde berekening als de markt (K.opbrengst), dus met de grote partij en het voordeel van de basishaven erin
SC.reisgeld=(l,houd)=>{
  const s=KM.S,g=l.gebeurtenis,kan=K.actief().ruim.filter(q=>K.verhandeld(s.haven,q.ware)),hier=kan.filter(q=>!houd||houd.indexOf(q.ware)<0),waarde=hier.reduce((a,q)=>a+K.opbrengst(q.ware,q.ton),0),winst=Math.round(waarde-hier.reduce((a,q)=>a+q.ton*q.prijs,0)),tank=l.tankschip||0,r=[];
  const bij=(t,v)=>{v=Math.round(v);if(v)r.push([t,v]);};
  bij('Brandstof, '+K.liter(l.brandstof),-(l.kosten-tank));bij('Bijgevuld onderweg',-tank);
  if(l.metSleepboot)bij(K.slepers()>1?K.slepers()+' sleepboten':'Sleepboot',-l.sleepboot);
  if(g&&g.soort==='kist')bij('Kist opgevist',g.geld);
  if(g&&g.soort==='lading')bij(K.ware(g.ware).naam+' verloren, '+(g.deel?procent(Math.max(1,g.deel*100)):K.hoeveel(g.ton)),-g.geld);
  if(l.opdracht)bij(l.opdracht.laat?'Opdracht, te laat':'Opdracht op tijd',l.opdracht.geld);
  if(hier.length)r.push([winst<0?'Verlies op je lading':'Winst op je lading',winst]);
  return{rijen:r,waarde:Math.round(waarde),lading:hier.length>0,totaal:r.reduce((a,q)=>a+q[1],0),blijft:K.actief().ruim.filter(q=>kan.indexOf(q)<0).map(q=>q.ware)};
};
const geldTeken=v=>((v<0?'\u2212 ':'+ ')+euro(Math.abs(v))).replace(/ /g,'\u00a0'),totaalRij=(q,t)=>[(q.totaal<0?'Verlies':'Winst')+t,euro(Math.abs(q.totaal))],nietHier=q=>q.blijft.length?'<p class="bononder">Hier niet te verkopen: '+esc(som(q.blijft.map(w=>klein(K.ware(w).naam))))+'.</p>':'';
/* Alles verkopen bij aankomst (wens van de eigenaar): vrijwillig, want het kan een tussenstop zijn. Eerst een rij per ware; een tik houdt die ware aan boord. Pas de knop onderaan verkoopt.
   De vracht van een opdracht zit niet in het ruim van de speler (b.ruim) en gaat dus nooit mee. */
SC.allesVerkopen=()=>{
  const s=KM.S,l=s.logboek[0],kan=K.actief().ruim.filter(q=>K.verhandeld(s.haven,q.ware)),best=KM.bestemming.id(),houd=[];
  const rijen=kan.map(q=>{
    const krijg=K.opbrengst(q.ware,q.ton),win=Math.round(krijg-q.ton*q.prijs),meer=best?Math.round(KM.bestemming.brengt(best,q.ware)-krijg):0,vol=K.krijgHier(q);
    const let_=meer>=1&&meer>krijg*.01?havenNaam(best)+': \u00b1\u00a0'+K.kort(meer)+'\u00a0meer':win<0?'Hier maak je verlies':krijg/q.ton<vol*.995?'Grote partij: gemiddeld '+perStuk(krijg/q.ton)+(K.klein()?' per kg':' per ton'):'';
    return'<button type="button" class="vkrij" aria-pressed="true" data-ware="'+q.ware+'"><i class="vink"></i>'+U.krat(q.ware)+'<span class="vktekst"><b>'+esc(K.ware(q.ware).naam)+'</b><small>'+K.hoeveel(q.ton)+'</small>'+(let_?'<small class="vklet">'+esc(let_)+'</small>':'')+'</span><b class="vkgeld '+(win<0?'min':'plus')+'">'+geldTeken(win)+'</b></button>';}).join('');
  SC.brief({titel:'Lading verkopen',rechts:havenNaam(s.haven),html:'<p>Tik op een rij om die lading aan boord te houden.</p><div class="vkrijen">'+rijen+'</div><div class="vkbon"></div>'+(K.thuisMeer(s.haven)>1?'<p class="bononder">In je basishaven krijg je '+proc(D.BASIS.thuis)+' meer. Dat is al meegeteld.</p>':'')+nietHier(SC.reisgeld(l))+(K.vracht()?'<p class="bononder">De vracht van je opdracht blijft aan boord.</p>':''),
    knoppen:[{tekst:'Alles verkopen',soort:'hoofd',sub:' ',doe:()=>{kan.slice().filter(q=>houd.indexOf(q.ware)<0).forEach(q=>K.verkoop(q.ware,q.ton));gezien();klank('kassa',.7);klank('munten',.6);SC.toon('markt');}},{tekst:'Toch niet',doe:()=>SC.aankomst()}]});
  const v=$('briefvak'),knop=v.querySelector('[data-nr="0"]'),bij=()=>{
    const q=SC.reisgeld(l,houd),n=kan.length-houd.length;v.querySelector('.vkbon').innerHTML=U.bon(q.rijen.map(x=>[x[0],geldTeken(x[1])]),totaalRij(q,' van deze reis'));
    knop.disabled=!n;knop.firstChild.innerHTML=(n===kan.length?'Alles verkopen':n?'Verkoop '+n+'\u00a0van\u00a0'+kan.length:'Niets gekozen')+'<small>'+(n?'Je krijgt '+K.kort(q.waarde):'Alles blijft aan boord')+'</small>';};
  v.querySelector('.vkrijen').onclick=e=>{const b=e.target.closest('[data-ware]');if(!b)return;const w=b.getAttribute('data-ware'),i=houd.indexOf(w);if(i<0)houd.push(w);else houd.splice(i,1);b.setAttribute('aria-pressed',i>=0);klank('tik');bij();};
  bij();
};
// het briefje van de aankomst is gelezen
const gezien=()=>{const s=KM.S;s.aankomst=false;if(s.tekort)s.tekort.gemeld=1;K.bewaar();};
SC.aankomst=()=>{
  const s=KM.S,l=s.logboek[0];if(!l){s.aankomst=false;return;}
  const r=[['Onderweg',l.dagen+(l.dagen===1?' dag':' dagen')]],g=l.gebeurtenis,q=SC.reisgeld(l);let door=false;
  if(g&&g.soort==='storm')r.push(['Schade door storm',procent(g.schade)]);else if(g&&g.soort==='wind')r.push(['Wind mee',(g.dagen===1?'1 dag':g.dagen+' dagen')+' gewonnen']);else if(g&&g.soort==='ruw')r.push(['Ruwe zee','geen lading kwijt']);
  if(!l.metSleepboot)r.push(['Zelf aangemeerd',l.schade>=1?procent(l.schade)+' schade':l.schade>0?'bijna geen schade':'zonder een krasje']);
  q.rijen.forEach(x=>r.push([x[0],geldTeken(x[1])]));
  const onder=(q.lading?'<p class="bononder">Je lading is hier <b>'+euro(q.waarde)+'</b> waard.</p>':'')+nietHier(q)+(Math.abs(l.vloot||0)>=1?'<p class="bononder">Je kapiteins '+(l.vloot<0?'verloren':'verdienden')+' intussen '+euro(Math.abs(l.vloot))+'.</p>':'');
  SC.brief({titel:'Aangekomen in '+K.haven(s.haven).naam,rechts:'dag '+s.dag,html:U.bon(r,q.lading||l.opdracht?totaalRij(q,q.lading?' als je alles verkoopt':' van deze reis'):null)+onder+(nieuws()&&nieuws().t.haven===s.haven?'<p class="nieuws">'+nieuwsZin(nieuws())+'</p>':nieuws()&&!(nieuws().t.gemeld)?'<p class="nieuws">'+nieuwsZin(nieuws())+'</p>':'')+kantoorNieuws({stempel:l.opdracht&&l.opdracht.stempel,deel:l.opdracht&&l.opdracht.deel,kaart:l.kaart},s.haven),
    knoppen:(q.lading?[{tekst:'Alles verkopen',soort:'hoofd',doe:()=>{door=true;SC.allesVerkopen();}}]:[]).concat([{tekst:'Naar de markt',soort:q.lading?'':'hoofd',doe:()=>SC.toon('markt')},{tekst:'Naar de kade',klas:q.lading?'heel':''}]),na:()=>{if(door)return;gezien();KM.spel.nakijken();}});
};
})();
