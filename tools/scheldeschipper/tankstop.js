// tankschip onderweg: node tankstop.js mooi|licht w h
const {start}=require('./t.js');const [m,w,h]=process.argv.slice(2);
(async()=>{const s=await start({w:+w,h:+h,s:1,licht:m==='licht'}),p=s.p;await p.click('#go');const F=async n=>{await p.waitForTimeout(300);await p.screenshot({path:`/tmp/u-${m}-${w}-${n}.png`});};
const zet=(geld,tank,naar,boot)=>p.evaluate(([g,k,n,bt])=>{SITE_UITLEG.uit=true;const S=KM.S;S.haven='antwerpen';S.reizen=40;S.geld=g;S.lening=0;S.zaad=5;S.reis=null;S.opdracht=null;S.boten=[{id:bt||'sloep',nr:1,naam:'',schade:0,tank:k,ruim:[]}];S.actief=1;KM.data.STAPPEN.forEach(q=>{if(bt!=='kust'||q.id!=='oceaan')S.open[q.id]=2;else delete S.open[q.id]});KM.schermen.toon('kaart',n?{haven:n}:undefined)},[geld,tank,naar,boot]);
const T=()=>p.evaluate(()=>document.querySelector('#s-kaart .kaartbrief').innerText.replace(/\s+/g,' ')+' | wereldknop '+!!document.querySelector('.wereldknop'));
await zet(1e5,60,'napels','kust');console.log('kust:',await T());
await zet(9e4,.4,'lissabon');await F('vol');console.log('vol:',await T());
await zet(300,.1,'lissabon');await F('leeg');console.log('leeg:',await T());
const r=await p.evaluate(()=>{const S=KM.S,g=S.geld-S.lening,v=KM.regels.reisplan('lissabon');return{g,v}});
await p.evaluate(()=>[...document.querySelectorAll('#s-kaart button')].find(b=>/uitvaren/i.test(b.innerText)).click());await F('lenen');
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Leen /.test(b.innerText)&&b.offsetParent);if(b)b.click()});await p.waitForTimeout(200);
console.log('reis:',JSON.stringify(await p.evaluate(g=>({tank:KM.S.boten[0].tank,betaald:g-KM.S.geld+KM.S.lening,t:KM.S.reis&&KM.S.reis.tankschip,g:KM.S.reis&&KM.S.reis.gebeurtenis}),r.g)),'verwacht',Math.round(r.v.tekort*(await p.evaluate(()=>KM.data.BRANDSTOF.mgo))+r.v.bunkerKost));
await p.waitForFunction(()=>KM.S.reis&&KM.S.reis.tankschip&&KM.S.reis.tankschip.klaar,null,{timeout:30000});await F('onderweg');
await p.waitForFunction(()=>KM.S.reis&&KM.S.reis.fase==='aanmeren',null,{timeout:30000});await p.evaluate(()=>{KM.regels.kom_aan({schade:0});KM.schermen.toon('haven')});await F('aankomst');
await zet(0,0,'lissabon');console.log('arm:',await T());
console.log(m,w,'fouten:',s.fout.filter(x=>!/Canvas2D|ReadPixels/.test(x)).join('|'));await s.dicht()})().catch(e=>{console.error('STUK',e.message);process.exit(1)});
