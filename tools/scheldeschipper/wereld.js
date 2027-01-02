// de wereldkaart en de verre havens: node wereld.js mooi|licht w h
const {start}=require('./t.js');const [m,w,h]=process.argv.slice(2);
(async()=>{const s=await start({w:+w,h:+h,s:1,licht:m==='licht'}),p=s.p;await p.click('#go');const F=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`/tmp/w-${m}-${w}-${n}.png`});};
const zet=(boot,haven,nieuw)=>p.evaluate(([b,h,nieuw])=>{SITE_UITLEG.uit=true;const S=KM.S,t=KM.regels.type(b);S.haven=h;S.reizen=40;S.geld=9e6;S.reis=null;S.opdracht=null;S.boten=[{id:b,nr:1,naam:'',schade:0,tank:t.tank,ruim:[]}];S.actief=1;KM.data.STAPPEN.forEach(q=>{S.open[q.id]=2});if(nieuw)delete S.open.oceaan;KM.schermen.toon('haven');},[boot,haven,!!nieuw]);
const tekst=()=>p.evaluate(()=>document.querySelector('#s-kaart .kaartbrief').innerText.replace(/\s+/g,' ').slice(0,260));
await zet('kust','napels');await p.evaluate(()=>KM.schermen.toon('kaart'));await F('europa');await p.click('.wereldknop');await F('op-slot');console.log(1,await tekst());
await p.evaluate(()=>document.querySelector('[data-haven=singapore]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})));
const tik=async id=>{const b=await p.evaluate(i=>{const r=document.querySelector('#s-kaart [data-haven='+i+'] .zkstip').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},id);await p.mouse.click(b[0],b[1]);await p.waitForTimeout(250);};
await p.click('.zoomknop:not(.wereldknop)');await tik('singapore');console.log(2,await tekst());
await zet('koel','napels',1);await p.waitForTimeout(600);await F('nieuw');await p.evaluate(()=>{const k=[...document.querySelectorAll('button')].find(b=>/Bekijk de wereldkaart/.test(b.innerText)&&b.offsetParent);k.click()});await F('open');console.log(3,await tekst());
await p.click('.zoomknop:not(.wereldknop)');await F('alles');await tik('singapore');await F('gekozen');console.log(4,await tekst());
await p.evaluate(()=>[...document.querySelectorAll('#s-kaart button')].find(b=>/uitvaren/i.test(b.innerText)).click());await p.waitForTimeout(2500);await F('varen');
await zet('koel','singapore');await p.evaluate(()=>{KM.S.reis=null;KM.schermen.toon('kaart')});await F('ver');console.log(5,await tekst());await p.evaluate(()=>0);await tik('europa');await F('ver-europa');console.log(6,await tekst());await p.waitForTimeout(500);await tik('napels');await F('terug');console.log(7,await tekst());
await p.evaluate(()=>KM.schermen.toon('prijzen',{haven:'newyork',van:'kaart'}));await F('prijzen');await p.evaluate(()=>KM.schermen.toon('hangar'));await F('hangar');await p.evaluate(()=>KM.schermen.toon('winkel'));await F('winkel');
console.log(m,w,'fouten:',s.fout.join('|'));await s.dicht()})().catch(e=>{console.error('STUK',e.message);process.exit(1)});
