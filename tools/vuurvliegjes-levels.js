// Laat een nagebootste speler zonder hulp uit de winkel de levels van Vuurvliegjes spelen, staand en gekanteld.
//   node tools/vuurvliegjes-levels.js
// Per level: de potjes, de tijd, en voor een trage en een vlotte speler: hoe vaak gewonnen, hoeveel van de nacht er overbleef, munten en speeltijd.
// Een mens ziet minder dan deze speler, dus reken voor een mens op minder tijd over. Heeft Playwright nodig.
const {chromium}=require('playwright'),path=require('path');
(async()=>{
 const browser=await chromium.launch();
 await Promise.all([[390,780,'staand'],[844,390,'gekanteld']].map(async([width,height,naam])=>{
 const p=await browser.newPage({viewport:{width,height}});p.on('pageerror',e=>console.log('FOUT',e.message));
 await p.goto('file://'+path.join(__dirname,'../games/vuurvliegjes/index.html'));
 const uit=await p.evaluate(()=>{
  window.requestAnimationFrame=()=>0;const res=[];SITE_UITLEG.uit=true;const lv=[1,2,3,4,5,7,8,10,12,15,18,20,22,25,30,35,40,50,60,75,100,150,200,300];
  function potje(n,sk){hoogste=2;B.hulp={};B.munten=0;begin(n);leer=false;state='play';let fout=0,lus=0,som=0;const dt=1/60;let wacht=.6;
   const st=()=>{if(state==='play')stap(dt);for(const v of vluchten)v.t+=dt;};
   while(state==='play'&&klok<400){
    if(wacht>0){wacht-=dt;st();continue;}
    const need=d=>d.k===4||L.potten.some(p=>p.k===d.k&&p.nodig>0);let best=null;
    const c=dieren.filter(need).concat(koningin?[koningin]:[],knoppen.filter(b=>b.dicht<=0));
    for(const d of c)for(const r of[40,55,70])for(const[ox,oy]of[[0,0],[25,0],[-25,0],[0,25],[0,-25]]){const x=d.x+ox,y=d.y+oy;let v=0;
      for(const e of dieren)if(need(e)&&Math.hypot(e.x-x,e.y-y)<r-10)v+=e.slaapt?.6:1;
      if(koningin&&Math.hypot(koningin.x-x,koningin.y-y)<r-15)v+=1.6;for(const b of knoppen)if(b.dicht<=0&&Math.hypot(b.x-x,b.y-y)<r-12)v+=1.8;
      for(const w of wespen){const q=Math.hypot(w.x-x,w.y-y);if(q<r+12)v-=9;}v-=r/300;if(!best||v>best.v)best={v,x,y,r};}
    if(!best||best.v<.5){st();continue;}
    const m=30,tt=2*Math.PI*best.r/(sk.v)+.12,a0=Math.random()*6;const voor=som;neer(best.x+Math.cos(a0)*best.r,best.y+Math.sin(a0)*best.r);lus++;
    for(let i=1;i<=m+2&&state==='play';i++){const a=a0+i/m*6.283,j=sk.j;trek(best.x+Math.cos(a)*best.r+(Math.random()-.5)*j,best.y+Math.sin(a)*best.r+(Math.random()-.5)*j);for(let q=0;q<tt/m/dt;q+=1)if(Math.random()<Math.min(1,tt/m/dt-q))st();}
    los();wacht=sk.d*(.7+Math.random()*.6);
   }
   return{win:state==='feest',rest:tijd/L.vol,munt:verdiend,klok,lus};}
  for(const n of lv){const r=[];for(const sk of[{v:420,d:.95,j:8},{v:620,d:.55,j:5}]){let w=0,re=0,mu=0,k2=0;const N=14;for(let i=0;i<N;i++){const q=potje(n,sk);w+=q.win;re+=q.win?q.rest:0;mu+=q.munt;k2+=q.klok;}r.push(Math.round(w/N*100)+'% rest '+(re/(w||1)).toFixed(2)+' munt '+Math.round(mu/N)+' '+Math.round(k2/N)+'s');}
   const l=maakLevel(n);res.push(n+' '+JSON.stringify(l.potten.map(p=>p.k+':'+p.nodig))+' t'+l.tijd+' w'+l.wesp+' | '+r.join(' | '));}
  return res;});
 console.log(naam+'\n'+uit.join('\n'));
 }));
 await browser.close();
})();
