// boten kiezen boven in de haven, klaarzetten en samen uitvaren, met twee en met zes boten: node samen.js mooi|licht w h
const {start}=require('./t.js');(async()=>{const [,,l,w,h]=process.argv,T=`${l}-${w}`;let N=0;const ok=(v,t)=>{if(!v){console.error(T,'FOUT',t);process.exitCode=1;}};
const open={};['prijzen','opdrachten','logboek','bank','tekort','gent','londen','vloot','hangar','havenkantoor'].forEach(k=>{open[k]=2;});
// een spel van 19.42: er wacht een boot, er loopt een opdracht, en de speler was een boot uit de vloot aan het laden
const oud={v:1,zaad:7,dag:40,geld:30000,lening:0,haven:'rotterdam',actief:1,op:{nr:2,haven:'antwerpen',doel:'',gekocht:{}},volgnr:3,olie:1,reizen:20,hangarMaten:6,open,rang:2,bezocht:{wetteren:1},gekocht:{},
 opdracht:{van:'antwerpen',naar:'hamburg',ware:'koffie',ton:.4,geld:900,spoed:false,tot:60,boot:2},
 boten:[{id:'sloep',nr:1,naam:'',schade:0,tank:.1,ruim:[],haven:'rotterdam',kas:0,stuur:true},{id:'visser',nr:2,naam:'',schade:0,tank:1,ruim:[{ware:'koffie',ton:4,prijs:5000,hier:4}]}]};
const s=await start({licht:l==='licht',w:+w,h:+h,s:process.env.MOOI?2:1,staat:JSON.stringify(oud)}),p=s.p,E=(f,a)=>p.evaluate(f,a);
const f=async n=>{await p.waitForTimeout(420);await p.screenshot({path:`/tmp/sa-${T}-${String(++N).padStart(2,0)}${n}.png`});const o=await E(()=>[...document.querySelectorAll('.knop,.rijboot')].filter(k=>k.offsetParent&&(k.getBoundingClientRect().right>innerWidth+1||k.scrollWidth>k.clientWidth+2)).map(k=>k.textContent));ok(!o.length,n+' te breed: '+o);};
const t=async x=>{await p.waitForTimeout(380);await p.locator('button:visible',{hasText:x}).first().click({timeout:4000});};
ok(await E(()=>!KM.S.op&&KM.S.actief===2&&KM.S.haven==='antwerpen'&&KM.vloot.vind(1).haven==='rotterdam'),'oud spel');
await p.click('#go');await f('uitleg');await t('Naar de haven');await f('haven');
await p.locator('.botenrij [data-boot="1"]').click();await f('boot2');ok(await E(()=>KM.S.haven==='rotterdam'&&KM.S.actief===1),'gewisseld');
await t('Handel');await f('markt');await t('Prijzen elders');await f('prijzen');await t('Markt');await E(()=>{KM.regels.koop('koffie',.5);KM.schermen.toon('kaart',{haven:'antwerpen'});});await f('kaart');
await t('uitvaren');await f('kies');ok(await E(()=>document.activeElement.id==='briefvak'),'geen knop met een rand');const plan=await E(()=>{const p=KM.vloot.alleenPlan('antwerpen');return[p.samen,p.loon,p.jij];});ok(plan[1]===(plan[0]>0?plan[0]*.25:0),'loon '+plan);await t('Klaarzetten');await f('klaar');
ok(await E(()=>KM.S.actief===2&&KM.vloot.klaar().length===1&&KM.vloot.vind(1).klaar.naar==='antwerpen'),'klaargezet');
await p.locator('.botenrij [data-boot="1"]').click();await f('klaarbrief');await t('Laat ze klaarstaan');
await p.reload();await p.waitForTimeout(500);await p.click('#go');await p.waitForTimeout(400);await E(()=>{const n=document.getElementById('nieuw');if(n)n.remove();});ok(await E(()=>KM.vloot.klaar().length===1),'klaar na herladen');
await E(()=>{KM.S.geld+=5000;KM.schermen.toon('kaart',{haven:'hamburg'});});await f('kaart2');await p.locator('#s-kaart [data-doe=vaar],#s-kaart [data-doe=tankvaar]').first().click();await p.waitForTimeout(400);
ok(await E(()=>!!KM.S.reis&&!!KM.vloot.vind(1).vaart&&!KM.vloot.klaar().length&&KM.regels.inRuim('koffie',KM.vloot.vind(1)).hier===0),'allebei onderweg');await f('onderweg');
await E(()=>{const K=KM.regels;K.voorHaven();K.kom_aan({schade:0});KM.S.aankomst=false;KM.schermen.toon('haven');});ok(await E(()=>KM.vloot.vind(1).haven==='antwerpen'&&!KM.S.opdracht&&!KM.vloot.vind(1).ruim.length),'allebei aangekomen');ok(/Lading en brandstof terug/.test(await p.locator('#briefvak').innerText()),'geld terug op het briefje');await f('post');
await t('Aan boord');ok(await E(()=>KM.S.actief===1&&KM.S.haven==='antwerpen'),'aan boord na bericht');
// zes boten, waarvan een met een kapitein
await E(()=>{const S=KM.S,K=KM.regels;S.geld=3e6;S.opdracht=null;S.post=[];const B=(id,nr,haven,o)=>Object.assign({id,nr,naam:'',schade:0,tank:K.type(id).tank,ruim:[],haven,kas:0},o);S.haven='antwerpen';S.actief=2;S.volgnr=8;
 S.boten=[B('visser',2,undefined),B('sloep',1,'rotterdam',{ruim:[{ware:'koffie',ton:1,prijs:5000,hier:1}]}),B('kust',3,'hamburg'),B('binnen',4,'rotterdam'),B('spits',5,'antwerpen'),B('visser',6,'antwerpen')];
 KM.vloot.werfAan(6,'rotterdam');KM.vloot.stapOver(4);KM.vloot.klaarzet('duisburg');KM.vloot.stapOver(5);KM.vloot.klaarzet('rotterdam');KM.vloot.stapOver(2);KM.data.STAPPEN.forEach(q=>{S.open[q.id]=2;});KM.schermen.toon('haven');});
await f('zes');await t('Andere boten');await f('lijst');await p.locator('.botenlijst [data-boot="3"]').click();await p.waitForTimeout(400);ok(await E(()=>KM.S.actief===3&&KM.S.haven==='hamburg'),'uit de lijst');
const dag=await E(()=>KM.S.dag);await t('Volgende dag');await p.waitForTimeout(400);ok(await E(()=>KM.S.dag)===dag+1&&await E(()=>!KM.vloot.klaar().length),'dag gewacht');await f('dag');
await E(()=>{document.querySelector('#briefvak').hidden=true;KM.schermen.briefWeg=null;KM.schermen.toon('vloot');});await f('vloot');await E(()=>KM.schermen.toon('vloot',{nr:2}));await f('vlootboot');await E(()=>KM.schermen.toon('winkel'));await f('winkel');await E(()=>KM.schermen.toon('winkel','visser'));await f('winkelboot');
ok(await E(()=>document.querySelector('#s-winkel').innerText.includes('Je hebt er al')),'aantal in de winkel');
console.log(T,'klaar; fouten',s.fout.filter(x=>!/ReadPixels|willRead/.test(x)).join('\n')||'geen');await s.dicht()})().catch(e=>{console.error(process.argv.slice(2).join(),e.stack.slice(0,700));process.exit(1)});
