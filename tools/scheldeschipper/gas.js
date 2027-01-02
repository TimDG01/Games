// gastanker en Hammerfest: node gas.js mooi|licht w h
const {start}=require('./t.js');(async()=>{const l=process.argv[2],w=+process.argv[3]||390,h=+process.argv[4]||780,s=await start({licht:l==='licht',w,h,uit:true}),p=s.p,f=async n=>{await p.waitForTimeout(700);await p.screenshot({path:`/tmp/gs-${l}-${w}-${n}.png`});};await p.click('#go');
await p.evaluate(()=>{const S=KM.S,t=KM.regels.type('aframax');KM.data.STAPPEN.forEach(q=>{if(q.id!=='hammerfest'&&q.id!=='prestige')S.open[q.id]=2});S.haven='rotterdam';S.reizen=120;S.geld=2e8;S.boten[0]={id:'aframax',nr:S.actief,naam:'',schade:0,tank:t.tank,ruim:[]};KM.schermen.toon('haven');0});
console.log('voor',await p.evaluate(()=>KM.regels.havens().some(h=>h.id==='hammerfest')),await p.evaluate(()=>KM.regels.koopBoot('gas')));await p.evaluate(()=>KM.schermen.toon('haven'));await f('brief');
console.log((await p.evaluate(()=>document.getElementById('briefvak').innerText)).replace(/\n+/g,' | ').slice(0,700));await p.evaluate(()=>[...document.querySelectorAll('#briefvak button')].find(b=>/Toon op/.test(b.innerText)).click());await f('kaart');
await p.evaluate(()=>KM.schermen.toon('winkel'));await f('winkel');
console.log('opdrachten',await p.evaluate(()=>JSON.stringify(KM.opdrachten.bord().map(o=>[o.ware,o.ton,o.naar,o.geld]))));await p.evaluate(()=>KM.schermen.toon('opdrachten'));await f('opdracht');
console.log('zonder opdracht, markt hier:',await p.evaluate(()=>{KM.S.doel='hammerfest';KM.schermen.toon('markt');return document.querySelector('#s-markt').innerText.replace(/\n+/g,' | ').slice(0,400)}));await f('markt-rdam');
await p.evaluate(()=>{const S=KM.S;S.haven='hammerfest';S.boten[0].tank=5000;S.doel='shanghai';KM.schermen.toon('haven');KM.schermen.toon('markt')});await f('markt-hf');await p.evaluate(()=>KM.regels.koop('gas',72000,true));await p.evaluate(()=>KM.schermen.toon('markt'));await f('vol');
await p.evaluate(()=>KM.schermen.toon('kaart',{haven:'shanghai'}));await f('wereld');await p.evaluate(()=>KM.schermen.toon('prijzen',{haven:'barcelona'}));await f('prijzen');
await p.evaluate(()=>{KM.schermen.toon('haven')});await f('haven');for(const x of['werf','tank','hangar','vloot','boek'])await p.evaluate(x=>KM.schermen.S[x]&&KM.schermen.toon(x),x);
console.log('vertrek',await p.evaluate(()=>{const r=KM.regels.vertrek('shanghai');KM.schermen.toon('varen');return r}));await f('varen');
console.log(l,w,'fouten:',s.fout.filter(f=>!/ReadPixels|willRead/.test(f)).join('\n')||'geen');await s.dicht()})().catch(e=>{console.error(e.message);process.exit(1)});
