// even aan boord van een boot die klaarstaat, wachten tot er een boot aankomt, een extra boot met een opdracht aan boord, en wat de markt en Prijzen zeggen: node wachten.js mooi|licht w h
const {start}=require('./t.js');(async()=>{const [,,l,w,h]=process.argv,T=`${l}-${w}`;let N=0;const ok=(v,t)=>{if(!v){console.error(T,'FOUT',t);process.exitCode=1;}};
const s=await start({licht:l==='licht',w:+w,h:+h,s:process.env.MOOI?2:1}),p=s.p,E=(f,a)=>p.evaluate(f,a);
const f=async n=>{await p.waitForTimeout(420);await p.screenshot({path:`/tmp/wa-${T}-${String(++N).padStart(2,0)}${n}.png`});const o=await E(()=>[...document.querySelectorAll('.knop,.rijboot,.plaat')].filter(k=>k.offsetParent&&(k.getBoundingClientRect().right>innerWidth+1||k.scrollWidth>k.clientWidth+2)).map(k=>k.textContent));ok(!o.length,n+' te breed: '+o);};
const t=async x=>{await p.waitForTimeout(380);await p.locator('button:visible',{hasText:x}).first().click({timeout:4000});await p.waitForTimeout(150);},lees=q=>E(q=>document.querySelector(q).innerText.replace(/\s+/g,' '),q),naar=(n,a)=>E(([n,a])=>KM.schermen.toon(n,a),[n,a]);
await p.click('#go');
await E(()=>{const K=KM.regels,S=KM.S,B=(id,nr,haven)=>({id,nr,naam:'',schade:0,tank:K.type(id).tank,ruim:[],haven,kas:0});KM.data.STAPPEN.forEach(q=>{S.open[q.id]=2;});delete S.open.wereld;delete S.open.bestemming;
 Object.assign(S,{dag:30,geld:60000,haven:'rotterdam',actief:1,volgnr:3,reizen:12,rang:2});S.boten=[B('sloep',1),B('sloep',2,'antwerpen')];KM.schermen.toon('haven');});
await f('haven');
// Prijzen zegt met welke boot en vanwaar, en nooit + of - 0,00
await naar('prijzen',{haven:'antwerpen'});await f('prijzen');ok((await lees('.pvan')).includes('Zwaluw vanuit Rotterdam'),'vanwaar');for(const x of['antwerpen','duisburg','hamburg','bergen']){await naar('prijzen',{haven:x});ok(!/[+−] € 0,00/.test(await lees('#s-prijzen')),'nul in '+x);}
// klaarzetten voor een lange reis, even aan boord en terug: ze staat nog klaar en het geld klopt
await E(()=>{KM.regels.koop('koffie',1);KM.schermen.toon('kaart',{haven:'bilbao'});});await t('Uitvaren');await t('Klaarzetten');const geld=await E(()=>KM.S.geld),dagen=await E(()=>KM.vloot.vind(1).klaar.dagen);ok(dagen>2,'lange reis');await f('klaar');
await p.locator('.botenrij [data-boot="1"]').click();await f('klaarbrief');await t('Toch aan boord');ok(await E(()=>KM.S.actief===1&&!KM.vloot.klaar().length),'aan boord');await p.locator('.botenrij [data-boot="2"]').click();await p.waitForTimeout(300);
ok(await E(g=>KM.S.actief===2&&KM.vloot.klaar().length===1&&Math.abs(KM.S.geld-g)<.01,geld),'weer klaar');
// leeggemaakt: niet meer klaar, en het spel zegt het
await p.locator('.botenrij [data-boot="1"]').click();await t('Toch aan boord');await E(()=>{KM.regels.verkoop('koffie',9);});await p.locator('.botenrij [data-boot="2"]').click();await p.waitForTimeout(300);ok((await lees('#briefvak')).includes('staat niet meer klaar'),'melding');await f('nietklaar');await t('Goed');
await p.locator('.botenrij [data-boot="1"]').click();await E(()=>{KM.regels.koop('koffie',1);KM.schermen.toon('kaart',{haven:'bilbao'});});await t('Uitvaren');await t('Klaarzetten');
// wachten in een keer
const dag=await E(()=>KM.S.dag);await t('Wacht tot er een boot');await f('aangekomen');ok(await E(d=>KM.S.dag-d,dag)===dagen,'gewacht '+dagen);ok((await lees('#briefvak')).includes('is aangekomen'),'bericht');await t('Later');ok(!await p.locator('[data-doe=wacht]').count(),'knop weg');
// extra boot met een opdracht die ze niet kan laden: de vracht blijft in de oude boot
await E(()=>{const S=KM.S;S.geld=3e7;S.haven='antwerpen';S.boten=[{id:'kust',nr:1,naam:'',schade:0,tank:20,ruim:[{ware:'koffie',ton:50,prijs:5000,hier:0}],kas:0}];S.actief=1;S.opdracht={van:'londen',naar:'bergen',ware:'erts',ton:650,geld:40000,tot:S.dag+9,boot:1};KM.schermen.toon('winkel','koel');});await f('winkel');
await t('Oude houden');await f('kopen');await t('Kopen');await f('gekocht');await t('Goed');ok(await E(()=>KM.S.boten.length===2&&KM.regels.actief().id==='koel'&&!KM.regels.actief().ruim.length&&KM.S.opdracht.boot===1&&KM.vloot.vind(1).ruim[0].ton===50),'vracht blijft');
await E(()=>{KM.S.open.wereld=KM.S.open.bestemming=2;document.getElementById('briefvak').hidden=true;KM.schermen.briefWeg=null;});await naar('winkel');await f('rek');ok(!(await lees('#s-winkel')).includes('Van jou'),'prijs te zien');
// markt: winst tegenover wat je betaalde, met uitleg bij een grote partij
await E(()=>{const S=KM.S;S.opdracht=null;S.actief=1;S.boten[1].haven='antwerpen';S.boten[0].haven='';S.haven='londen';S.open.wereld=S.open.bestemming=2;S.boten[0].ruim[0].ton=300;S.boten[0].ruim[0].prijs=KM.regels.prijs('bergen','koffie')*.8;S.doel='bergen';KM.schermen.toon('markt');});await f('markt');const m=await lees('.marktrij[data-ware=koffie]');console.log(m);ok(/Winst/.test(m)&&/Samen: \+/.test(m)&&/gemiddeld/.test(m),'markt');
await naar('prijzen',{haven:'bergen'});await f('wereldmarkt');
await E(()=>{const K=KM.regels,S=KM.S;S.boten=['kust','spits','visser','sloep','binnen','container','reus'].map((id,i)=>({id,nr:i+1,naam:'',schade:0,tank:1,ruim:[],haven:i?'rotterdam':'',kas:0}));S.actief=1;S.haven='rotterdam';KM.schermen.toon('haven');});await t('Andere boten');await f('lijst');
console.log(T,'klaar; fouten',s.fout.filter(x=>!/ReadPixels|willRead/.test(x)).join('\n')||'geen');await s.dicht()})().catch(e=>{console.error(process.argv.slice(2).join(),e.stack.slice(0,700));process.exit(1)});
