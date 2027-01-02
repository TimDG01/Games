// twee boten in verschillende havens: overstappen met een opdracht aan boord, terug, en ze allebei uitsturen: node overstap.js mooi|licht w h
const {start}=require('./t.js');(async()=>{const [,,l,w,h]=process.argv,T=`${l}-${w}`,ok=(v,t)=>{if(!v){console.error(T,'FOUT',t);process.exitCode=1;}};
// een spel van 19.41: de opdracht weet nog niet in welke boot ze ligt
const open={};['prijzen','opdrachten','logboek','bank','tekort','gent','londen','vloot','hangar'].forEach(k=>{open[k]=2;});
const oud={v:1,zaad:7,dag:40,geld:30000,lening:0,haven:'antwerpen',actief:2,volgnr:3,olie:1,reizen:20,hangarMaten:6,open,rang:2,bezocht:{wetteren:1,antwerpen:1,rotterdam:1},gekocht:{koffie:.1},
 opdracht:{van:'antwerpen',naar:'rotterdam',ware:'koffie',ton:.4,geld:900,spoed:false,tot:60},
 boten:[{id:'sloep',nr:1,naam:'',schade:4,tank:.1,ruim:[],haven:'rotterdam',kas:0},{id:'visser',nr:2,naam:'',schade:0,tank:1,ruim:[{ware:'koffie',ton:.1,prijs:4000,hier:.1}]}]};
const s=await start({licht:l==='licht',w:+w,h:+h,s:process.env.MOOI?2:1,staat:JSON.stringify(oud)}),p=s.p,E=(f,a)=>p.evaluate(f,a);
const f=async n=>{await p.waitForTimeout(450);await p.screenshot({path:`/tmp/ov-${T}-${n}.png`});const o=await E(()=>[...document.querySelectorAll('.knop')].filter(k=>k.offsetParent&&(k.getBoundingClientRect().right>innerWidth+1||k.scrollWidth>k.clientWidth+2)).map(k=>k.textContent));ok(!o.length,n+' te breed: '+o);};
const t=async x=>{await p.waitForTimeout(380);await p.locator('button:visible',{hasText:x}).first().click({timeout:4000});},ja=async()=>{await p.waitForTimeout(400);await p.locator('#briefvak .knop[data-nr="0"]').click();await p.waitForTimeout(300);};
await p.click('#go');await f('1uitleg');ok(await E(()=>document.querySelector('#briefvak').innerText.toLowerCase().includes('zelf je vloot')),'uitleg bij twee boten');await t('Naar je vloot');await f('2vloot');
ok(await E(()=>KM.S.opdracht.boot)===2,'oude opdracht krijgt een boot');
await p.locator('[data-boot="1"]').click();await f('3boot');await t('Overstappen');await f('4vraag');await ja();await f('5haven');
ok(await E(()=>KM.S.haven==='rotterdam'&&KM.S.actief===1&&KM.vloot.vind(2).haven==='antwerpen'&&KM.regels.aanBoord()===0&&KM.regels.aanBoord(KM.vloot.vind(2))===.5&&KM.S.opgekocht.antwerpen.koffie===.1),'overgestapt');
await E(()=>KM.schermen.toon('opdrachten'));await f('6opdrachten');const een=await E(()=>JSON.stringify(KM.opdrachten.bord()));await E(()=>KM.schermen.toon('kaart'));await f('7kaart');
await E(()=>{KM.vloot.stapOver(2);KM.opdrachten.bord();KM.vloot.stapOver(1);});ok(await E(()=>JSON.stringify(KM.opdrachten.bord()))===een,'zelfde prikbord na heen en weer');
await p.reload();await p.waitForTimeout(500);ok(await E(()=>KM.S.haven==='rotterdam'&&KM.S.actief===1&&KM.S.opdracht.boot===2),'na herladen');await p.click('#go');await p.waitForTimeout(400);await E(()=>{const n=document.getElementById('nieuw');if(n)n.remove();});
// de andere boot uitsturen met de opdracht, en dan zelf uitvaren: allebei onderweg
await E(()=>KM.schermen.toon('vloot',{nr:2}));await f('8opdrachtboot');
// de markt moet er bij Zelf sturen net zo uitzien als bij je eigen boot, met dezelfde knoppen en schermen
const lees=()=>E(()=>({voet:[...document.querySelectorAll('#s-markt .voet .knop')].map(x=>x.innerText),tabs:[...document.querySelectorAll('#s-markt .tabs button')].map(x=>x.innerText),rijen:[...document.querySelectorAll('#s-markt .marktrij')].map(x=>x.innerText)})),laadt=()=>E(()=>!!KM.S.op&&KM.S.actief===2);
await t('Zelf sturen');await f('9markt');const bij=await lees();await E(()=>{KM.schermen.toon('haven');KM.vloot.stapOver(2);KM.schermen.toon('markt');});const eigen=await lees();await f('9eigen');ok(JSON.stringify(bij)===JSON.stringify(eigen),'markt verschilt '+JSON.stringify(bij).slice(0,300)+' / '+JSON.stringify(eigen).slice(0,300));ok(bij.rijen.length>5,'rijen');
await E(()=>{KM.vloot.stapOver(1);KM.schermen.toon('vloot',{nr:2});});await t('Zelf sturen');
await t('Prijzen elders');await f('9prijzen');ok(await laadt(),'prijzen');await t('Markt');await t('Opdrachten');await f('9opdrachten');ok(await laadt(),'opdrachten');await t('Hangar');await f('9hangar');ok(await laadt(),'hangar');await p.waitForTimeout(300);await p.click('#terug-hangar');ok(await E(()=>KM.schermen.nu==='markt'&&!!KM.S.op),'terug naar de markt');
await t('Zeekaart');await E(()=>KM.schermen.toon('kaart',{haven:'rotterdam'}));await f('9kaart');await t('Kies deze haven');ok(await laadt()&&await E(()=>KM.bestemming.id()==='rotterdam'),'haven gekozen');await f('9markt2');await t('Vertrek');await f('10vertrek');await ja();
ok(await E(()=>!!KM.vloot.vind(2).vaart&&KM.S.haven==='rotterdam'),'boot 2 vertrokken');
await E(()=>{const K=KM.regels;K.tank(9);K.koop('koffie',.1);KM.S.__g=KM.S.geld;if(!K.vertrek('antwerpen'))throw new Error('vertrekt niet');KM.schermen.toon('varen');});
ok(await E(()=>!!KM.S.reis&&!!KM.vloot.vind(2).vaart&&!KM.vloot.kanOverstappen(KM.vloot.vind(2))),'allebei onderweg');await f('11onderweg');
await E(()=>{const K=KM.regels;K.voorHaven();K.kom_aan({schade:0});KM.S.aankomst=false;for(let i=0;i<6&&KM.vloot.vind(2).vaart;i++)KM.vloot.volgendeDag();KM.S.aanbod=null;KM.schermen.toon('haven');});
ok(await E(()=>KM.vloot.vind(2).haven==='rotterdam'&&!KM.S.opdracht&&KM.S.opdrachtenKlaar===1),'opdracht afgeleverd door boot 2');await E(()=>KM.schermen.vlootpost());await f('12post');
console.log(T,'klaar; fouten',s.fout.filter(x=>!/ReadPixels|willRead/.test(x)).join('\n')||'geen');await s.dicht()})().catch(e=>{console.error(process.argv.slice(2).join(),e.stack.slice(0,700));process.exit(1)});
