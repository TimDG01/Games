// roer dat vastzit: node roer.js mooi|licht
const {start}=require('./t.js');(async()=>{const l=process.argv[2],s=await start({licht:l==='licht'}),p=s.p;await p.click('#go');
await p.evaluate(()=>{const S=KM.S,o=KM.varen.maak;KM.varen.maak=x=>window.H=o(x);S.reizen=5;S.boten[0].id='sloep';S.boten[0].tank=1;S.haven='wetteren';KM.regels.vertrek?KM.regels.vertrek('antwerpen'):0;S.reis=S.reis||{naar:'antwerpen',zaad:7};KM.schermen.toon('aanmeren')});await p.waitForSelector('.shwiel');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{const w=document.querySelector('.shwiel'),t=document.querySelector('.shtele'),W=()=>+w.getAttribute('aria-valuenow'),G=()=>t.getAttribute('aria-valuetext'),z=m=>new Promise(k=>setTimeout(k,m)),
 ev=(x,n,id,a,f)=>{const q=x.getBoundingClientRect(),h=a*Math.PI/180;x.dispatchEvent(new PointerEvent(n,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:q.left+q.width/2+Math.sin(h)*q.width*(f||.4),clientY:q.top+q.height/2-Math.cos(h)*q.width*(f||.4)}))},
 draai=(id,los)=>{ev(w,'pointerdown',id,0);for(let i=1;i<=6;i++)ev(w,'pointermove',id,i*20);if(los)ev(w,'pointerup',id,120)},uit={};
 draai(11,0);await z(1500);uit.vingerVerdwenen=W();
 ev(w,'pointerdown',12,0);for(let i=1;i<=6;i++)ev(w,'pointermove',12,-i*20);uit.nieuweVingerStuurt=W();ev(w,'pointerup',12,-120);await z(2500);uit.naLoslaten=W();
 ev(t,'pointerdown',21,-60);uit.gas1=G();ev(t,'pointerdown',22,40);uit.gasNieuweVinger=G();ev(t,'pointerup',22,40);
 for(const [n,f] of [['touchend',()=>{const e=new Event('touchend',{bubbles:true});e.touches=[];document.dispatchEvent(e)}],['blur',()=>dispatchEvent(new Event('blur'))],['pop-up',()=>KM.schermen.brief({titel:'x',html:'',knoppen:[{tekst:'ok'}]})]]){draai(31,0);await z(300);const a=W();f();await z(3000);uit[n]=a+'→'+W();if(n==='pop-up')KM.schermen.briefWeg();}
 draai(41,0);await z(800);uit.vasthoudenBlijft=W();ev(w,'pointerup',41,120);return uit});
console.log(l,JSON.stringify(r),s.fout.filter(f=>!/ReadPixels|willRead/.test(f)).join());await s.dicht()})().catch(e=>{console.error(e.message);process.exit(1)});
