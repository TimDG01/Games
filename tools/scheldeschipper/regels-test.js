// node regels-test.js : loopt de regels na, zonder beeld
global.window=global;const op={};global.localStorage={getItem:k=>k in op?op[k]:null,setItem:(k,v)=>{op[k]=String(v)}};
const M=require('path').join(__dirname,'../../games/scheldeschipper/');require(M+'data.js');require(M+'regels.js');['basis','vloot','kantoor','opdrachten','hangar','prestige','stappen'].forEach(f=>require(M+f+'.js'));const K=KM.regels,D=KM.data,ok=(v,t)=>{if(!v){console.error('FOUT',t);process.exitCode=1;}};
const gaaf=w=>{const S=KM.S,b=K.actief();ok(S.geld>=0&&S.lening>=0,w+' kas '+S.geld+' '+S.lening);ok(b.tank>=0&&b.tank<=K.type(b).tank+1e-6,w+' tank');ok(K.aanBoord()<=K.type(b).lading+1e-6,w+' ruim');ok(b.schade>=0&&b.schade<=95,w+' schade');ok(isFinite(K.vermogen()),w+' vermogen');};
// kopen en terug verkopen in dezelfde haven levert niets op
K.nieuw();let v0=K.saldo();K.koop('koffie',9,true);gaaf('koop');K.verkoop('koffie',9);ok(Math.abs(K.saldo()-v0)<.02,'rondje '+(K.saldo()-v0));
// bewaren en lezen
K.koop('koffie',.1);const a=JSON.stringify(KM.S);ok(K.lees()&&JSON.stringify(KM.S)===a,'lezen');
// zware schade maakt de sloep in Bergen te dorstig voor elke haven: dan helpt de werf
[82,79,65].forEach(s=>{K.nieuw();const S=KM.S,b=K.actief();Object.assign(b,{id:'sloep',schade:s,tank:.01,ruim:[]});S.haven='bergen';S.geld=0;S.lening=K.krediet()*1;for(let i=0;i<3&&K.nood();i++)K.helpUitNood();
 const weg=D.HAVENS.some(h=>{if(h.id==='bergen')return false;const p=K.reisplan(h.id);return p.past&&p.weg&&!p.ver&&!p.schade&&p.tekort*K.brandstofPrijs()<=K.budget();});ok(weg||K.herstel()>0,'bergen '+s);});
// basishaven: meer voor wat van elders komt, niets extra voor wat je er zelf kocht, ook niet na een rondje of langs de hangar
{K.nieuw();const S=KM.S,b=K.actief();Object.assign(b,{id:'kust',tank:K.type('kust').tank,ruim:[]});S.haven='antwerpen';S.geld=5e6;ok(KM.basis.koop(),'basis kopen');const p=()=>K.prijs('antwerpen','koffie'),keer=1+D.BASIS.thuis;
 const r0=S.geld;K.koop('koffie',2);K.verkoop('koffie',2);ok(Math.abs(S.geld-r0)<.02,'thuis rondje ter plaatse');
 K.koop('koffie',2);const ga=d=>{b.tank=K.type(b).tank;b.schade=0;ok(K.vertrek(d),'vertrek '+d);S.reis.gebeurtenis=null;K.voorHaven();K.kom_aan({schade:0});};ga('rotterdam');K.koop('koffie',1);ga('antwerpen');
 const r=K.inRuim('koffie');ok(r.eigen===2&&r.ton===3,'eigen '+JSON.stringify(r));r.prijs=1;
 ok(Math.abs(K.opbrengst('koffie',1)/p()-keer)<.001,'van elders');ok(Math.abs(K.opbrengst('koffie',3)/p()/3-(1+D.BASIS.thuis/3))<.001,'gemengd');
 K.verkoop('koffie',1);ok(r.eigen===2&&Math.abs(K.opbrengst('koffie',2)/p()/2-1)<.001,'eigen waar geeft niets extra');
 KM.hangar.koop(1);KM.hangar.opslaan('koffie',2);KM.hangar.inladen('koffie',2);ok(K.inRuim('koffie').eigen===2,'eigen door de hangar');
 ok(KM.vloot.loon(100)===D.BASIS.loon*100,'loon met basis');KM.basis.verkoop();ok(KM.vloot.loon(100)===D.VLOOT.loon*100&&K.thuisMeer('antwerpen')===1,'na verkoop');}
// willekeurige spelers, ook heel domme: nooit vast
let stil=0,hulp=0,reizen=0;const boten={};
for(let i=0;i<400;i++){K.nieuw();KM.S.zaad=i*977+5;const R=()=>K.toeval();if(i%2){const bt=K.actief(),t=D.BOTEN[i%11];bt.id=t.id;bt.tank=0;KM.S.geld=0;KM.S.haven=t.enkelRivier?'rotterdam':'rotterdam';}
 for(let t=0;t<60;t++){const S=KM.S,b=K.actief();
  const n=K.nood();if(n){hulp++;K.helpUitNood();gaaf('nood');if(K.nood()){K.helpUitNood();ok(!K.nood()||K.nood().soort==='klus','drie keer nood');}}
  b.ruim.slice().forEach(r=>{if(R()<.8)K.verkoop(r.ware,1e9);});gaaf('verkoop');
  if(R()<.5)K.herstel();gaaf('herstel');
  D.BOTEN.forEach(x=>{if(R()<.3&&K.magBoot(x.id).ok&&x.prijs>K.type(b).prijs){K.koopBoot(x.id);gaaf('boot');}});
  const ws=Object.keys(K.haven(S.haven).factor);for(let q=0;q<2;q++)if(R()<.7)K.koop(ws[Math.floor(R()*ws.length)],K.type(K.actief()).lading*R(),R()<.6);gaaf('koop');
  let d=D.HAVENS.filter(h=>h.id!==S.haven).map(h=>K.reisplan(h.id)).filter(p=>p.past&&p.weg&&!p.ver&&!p.schade);
  if(K.actief().schade>K.G('maxVertrek')){K.herstel();d=D.HAVENS.filter(h=>h.id!==S.haven).map(h=>K.reisplan(h.id)).filter(p=>p.past&&p.weg&&!p.ver&&!p.schade);}
  if(!d.length){if(!K.nood()){K.actief().ruim.slice().forEach(r=>K.verkoop(r.ware,1e9));if(!K.nood()&&K.actief().schade>80&&!K.herstel()){stil++;console.log('vast',S.haven,K.actief().id,K.actief().schade,S.geld);}}continue;}
  const p=d[Math.floor(R()*d.length)];K.tank(p.tekort);let r=K.vertrek(p.naar);
  if(!r){K.actief().ruim.slice().forEach(q=>K.verkoop(q.ware,1e9));const g=d.slice().sort((x,y)=>x.nodig-y.nodig)[0];K.tank(Math.max(0,K.brandstofNodig(S.haven,g.naar)-K.actief().tank));r=K.vertrek(g.naar);}
  if(!r){if(!K.nood()){stil++;if(stil<5)console.log('kan niet weg',S.haven,K.actief().id,S.geld,S.lening,JSON.stringify(K.actief()));}continue;}
  reizen++;gaaf('vertrek');if(R()<.3){const v=K.vermogen();K.betaalTerug(R()<.5?1e15:KM.S.geld*R());gaaf('terug');ok(Math.abs(K.vermogen()-v)<=1,'terugbetalen verandert vermogen');}K.gebeur();K.voorHaven();K.kom_aan({schade:R()*25,sleepboot:R()<.3});gaaf('aankomst');ok(!KM.S.reis&&KM.S.haven===r.naar,'aangekomen');boten[K.actief().id]=(boten[K.actief().id]||0)+1;}
}
console.log('reizen',reizen,'hulp',hulp,'vastgelopen',stil,JSON.stringify(boten));ok(!stil,'vastgelopen');
