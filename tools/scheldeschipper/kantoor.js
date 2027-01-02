// Het havenkantoor: stempels, extra geld, postkaarten, oud spel en hoogstens een nieuw onderdeel per reis. node kantoor.js [licht]; beelden in /tmp/w/hk-*.png
const {start}=require('./t.js'),licht=process.argv[2]==='licht',L=licht?'licht-':'mooi-';let mis=0;const ok=(v,t)=>{if(!v){mis++;console.log('MIS:',t);}};
require('fs').mkdirSync('/tmp/w',{recursive:true});
const oud=()=>{const S=KM.S;KM.data.STAPPEN.forEach(q=>{if(q.id!=='prestige')S.open[q.id]=2;});S.reizen=60;S.dag=210;S.haven='antwerpen';S.boten=[{id:'kust',nr:1,naam:'',schade:0,tank:60,ruim:[]}];S.actief=1;S.geld=284000;S.rang=3;S.aanbod=null;S.opdracht=null;S.reis=null;S.aankomst=false;S.tekort=null;
  S.stempels={hamburg:4,rotterdam:7,bergen:2,antwerpen:12};S.kaarten={wetteren:1,antwerpen:3,rotterdam:9,hamburg:16,bergen:41,londen:52};KM.regels.bewaar();};
(async()=>{
  await Promise.all([[390,780],[320,568],[780,390]].map(async([w,h])=>{
    const s=await start({w,h,licht}),p=s.p,foto=n=>p.screenshot({path:`/tmp/w/hk-${L}${w}-${n}.png`});await p.click('#go');await p.waitForTimeout(250);
    await p.evaluate(oud);await p.evaluate(()=>{document.querySelector('#briefvak').hidden=true;KM.schermen.toon('havenkantoor');});await p.waitForTimeout(250);await foto('klant');
    ok(await p.evaluate(()=>[].every.call(document.querySelectorAll('#s-havenkantoor .tabs button,#s-havenkantoor .keuze button,.stempelrij'),b=>b.scrollWidth<=b.clientWidth+1)),w+': tekst past niet op een knop');
    await p.evaluate(()=>{KM.S.open.prestige=2;KM.schermen.toon('havenkantoor');});await foto('vier');ok(await p.evaluate(()=>[].every.call(document.querySelectorAll('#s-havenkantoor .tabs button'),b=>b.scrollWidth<=b.clientWidth+1)),w+': vier tabbladen passen niet');await p.evaluate(()=>{delete KM.S.open.prestige;KM.schermen.toon('havenkantoor');});
    await p.evaluate(()=>document.querySelector('[data-haven=hamburg]').click());ok((await p.textContent('#s-havenkantoor .briefje h2')).indexOf('Hamburg')===0,'andere haven kiezen');
    await p.click('[data-blad=kaarten]');await p.waitForTimeout(350);await foto('muur');ok(await p.locator('.pk:not(.leeg)').count()===6&&await p.locator('.pk').count()===22,'22 plaatsen, 6 kaarten');
    await p.evaluate(()=>document.querySelector('[data-kaart=hamburg]').click());await p.waitForTimeout(350);await foto('groot');
    ok(await p.evaluate(()=>{const b=document.querySelector('#briefvak .briefje').getBoundingClientRect(),i=document.querySelector('.pkgroot');return b.top>=0&&b.bottom<=innerHeight&&i.naturalWidth>0;}),w+': grote kaart past niet');
    await p.click('#briefvak .knop');
    await p.evaluate(()=>{const S=KM.S;S.zaad=3;KM.schermen.toon('opdrachten');});await p.waitForTimeout(150);
    const r=await p.evaluate(()=>{const S=KM.S,l=KM.opdrachten.bord();l[0].naar='hamburg';l[0].tot=S.dag+30;delete l[0].uit;const o=KM.opdrachten.bord()[0];KM.schermen.toon('opdrachten');return[o.basis,o.extra,o.geld];});
    ok(r[1]===Math.round(r[0]*.1)&&r[2]===r[0]+r[1],'10 procent extra bij 4 stempels '+r);await foto('bord');
    // aannemen, varen, aankomen: stempel en nieuwe postkaart
    const a=await p.evaluate(()=>{const S=KM.S;S.stempels.hamburg=5;delete S.kaarten.hamburg;const g=KM.opdrachten.bord()[0].geld;KM.opdrachten.neem(0);const v=KM.regels.vertrek('hamburg');if(!v)return null;S.reis.dagen=3;KM.regels.kom_aan({});KM.schermen.toon('haven');KM.schermen.aankomst();return[S.stempels.hamburg,S.kaarten.hamburg===S.dag,S.logboek[0].opdracht.geld===g,KM.kantoor.extra('hamburg')];});
    ok(a&&a[0]===6&&a[1]&&a[2]&&a[3]===.2,'aankomst '+a);await p.waitForTimeout(350);await foto('aankomst');
    ok(await p.evaluate(()=>{const b=document.querySelector('#briefvak .briefje').getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight;}),w+': aankomstbrief past niet');
    if(w===390){
      // te laat: helft en geen stempel
      const t=await p.evaluate(()=>{const S=KM.S;document.querySelector('#briefvak').hidden=true;S.opdracht={van:'hamburg',naar:'bergen',ware:'hout',ton:1,geld:1000,tot:S.dag-1,boot:S.actief};const q=KM.opdrachten.lever(KM.regels.actief(),'bergen');return[q.geld,q.stempel,S.stempels.bergen];});ok(t.join()==='500,0,2','te laat '+t);
      // oud spel zonder stempels
      await p.evaluate(()=>{const S=KM.S;delete S.stempels;delete S.kaarten;delete S.open.havenkantoor;S.bezocht={hamburg:2,wetteren:1};KM.regels.bewaar();});
      const o=await p.evaluate(()=>{KM.regels.lees();return[JSON.stringify(KM.S.stempels),Object.keys(KM.S.kaarten).sort().join(),KM.kantoor.open()];});ok(o.join('|')==='{"hamburg":1}|hamburg,wetteren|true','oud spel '+o.join('|'));
      await p.evaluate(()=>{KM.S.stapReis=undefined;KM.S.aankomst=false;KM.S.opdracht=null;KM.S.post=[];KM.schermen.toon('haven');});await p.waitForTimeout(300);await foto('briefje');ok((await p.textContent('#briefvak h2')).indexOf('havenkantoor')>0,'briefje bij het vrijkomen');
      await p.evaluate(()=>{document.querySelector('#briefvak').hidden=true;KM.S.open.havenkantoor=2;KM.S.open.prestige=2;const h=KM.S.stempels.hamburg;KM.prestige.verkoopAlles(1);window.__h=KM.S.stempels.hamburg===h&&KM.S.kaarten.hamburg===0;});ok(await p.evaluate(()=>__h),'blijft na prestige');
      // nieuw spel: hoogstens een nieuw onderdeel per reis
      const n=await p.evaluate(()=>{KM.S.prestige={keer:0};KM.regels.nieuw();const S=KM.S,uit=[],los={};for(let r=0;r<60;r++){S.reizen=r;if(r===16)S.boten.push({id:'sloep',nr:2,naam:'',schade:0,tank:1,ruim:[],haven:S.haven});if(r===26)S.boten[0].id='visser';if(r===45){S.boten[0].id='kust';S.boten.push({id:'spits',nr:3,naam:'',schade:0,tank:1,ruim:[],haven:S.haven});}
        const v=Object.keys(S.open);KM.stappen.bij();KM.stappen.bij();Object.keys(S.open).filter(k=>v.indexOf(k)<0).forEach(k=>uit.push(r+' '+k));}return uit;});console.log(n.join(', '));
      const per={};n.forEach(x=>{const r=x.split(' ')[0];per[r]=(per[r]||0)+1;});ok(Object.keys(per).every(r=>per[r]<2||r==='16'),'meer dan een onderdeel tegelijk');ok(n.indexOf('10 havenkantoor')>=0,'havenkantoor na 10 reizen');
    }
    const f=s.fout.filter(x=>!/ReadPixels|willRead|fonts\.g/.test(x));ok(!f.length,w+' console: '+f.slice(0,3).join(' | '));await s.dicht();
  }));console.log(mis?mis+' fouten':'alles goed',licht?'(klassiek)':'(mooi)');process.exit(mis?1:0);
})().catch(e=>{console.error(e.message.slice(0,600));process.exit(1);});
