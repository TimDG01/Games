const {start}=require('./t.js');const [m,w,h]=process.argv.slice(2);
(async()=>{const s=await start({w:+w,h:+h,s:1,licht:m==='licht'}),p=s.p;await p.click('#go');const F=async n=>{await p.waitForTimeout(450);await p.screenshot({path:`/tmp/g-${m}-${w}-${n}.png`});};
const zet=(id,geld,ruim,sc,arg,op)=>p.evaluate(([id,geld,ruim,sc,arg,op])=>{document.querySelector('#briefvak').hidden=true;SITE_UITLEG.uit=true;const S=KM.S;S.haven='antwerpen';S.reizen=40;S.geld=geld;S.lening=0;S.zaad=5;S.reis=null;S.opdracht=null;S.tekort=null;S.doel='';const t=KM.regels.type(id);S.boten=[{id,nr:1,naam:'',schade:0,tank:t.tank*.3,ruim}];S.actief=1;S.open={};KM.data.STAPPEN.forEach(q=>{if(!(op||[]).includes(q.id)&&q.id!=='prestige')S.open[q.id]=2});KM.schermen.toon(sc,arg)},[id,geld,ruim,sc,arg,op]);
const T=()=>p.evaluate(()=>document.querySelector('.kaartbrief').innerText.replace(/\s+/g,' '));
await zet('roei',1500,[],'kaart',{haven:'rotterdam'},['kansen','vloot','hangar','wereld','bestemming','basis','oceaan']);await F('begin');console.log('begin:',await T());
await zet('sloep',9000,[],'kaart',{haven:'hamburg'},['hangar','wereld','bestemming','basis','oceaan']);await F('sloep');console.log('sloep:',await T());
await zet('sloep',9000,[],'prijzen',{haven:'hamburg'},['hangar','wereld','bestemming','basis','oceaan']);await F('elders');
await zet('kust',3e6,[],'kaart',{haven:'bilbao'},['oceaan']);await F('kust');console.log('kust:',await T());
console.log(await p.evaluate(()=>{const K=KM.regels,B=KM.bestemming,S=KM.S,r=[];KM.data.HAVENS.forEach(h=>{const q=K.reisplan(h.id);if(!q.past||!q.weg||q.ver)return;const v=0;
 // elke losse waar met de echte koopfunctie: nooit meer dan de schatting
 let best=-1e18;B.waren(h.id).forEach(w=>{const oud=JSON.stringify(S);K.tank(q.tekort);if(K.koop(w.w.id,1e9)){const t=K.reisplan(h.id);best=Math.max(best,t.opbrengst-K.ladingWaarde()-q.kosten);}const o=JSON.parse(oud);Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);});r.push(h.id+' '+Math.round(v)+' >= '+Math.round(best)+(v<best-1?' FOUT':''));});return r.join(', ')}));
await p.click('[data-doe=bestem]');await F('gekozen');await p.click('.naarknop');await F('kies');await p.waitForTimeout(300);await p.evaluate(()=>[...document.querySelectorAll('#briefvak button')].find(b=>/^Prijzen/.test(b.innerText)).click());await F('wereld');
await p.click('.phaven [data-stap="1"]');await F('wereld2');console.log('haven',await p.innerText('.phaven'));await p.click('[data-doe=kies]');await p.waitForTimeout(200);console.log('doel',await p.evaluate(()=>KM.S.doel));
await zet('kust',3e6,[{ware:'staal',ton:900,prijs:790}],'kaart',{haven:'bilbao'},['oceaan']);await F('lading');console.log('lading:',await T());
console.log(m,w,'fouten:',s.fout.filter(x=>!/Canvas2D|ReadPixels|GL Driver/.test(x)).join('|'));await s.dicht()})().catch(e=>{console.error('STUK',m,w,e.message.slice(0,500));process.exit(1)});
