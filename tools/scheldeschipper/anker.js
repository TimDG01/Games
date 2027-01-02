// zoals bot.js, maar met een schip voor anker: node anker.js [zaden]
global.window=global;global.KM={};const D=require('path').join(__dirname,'../../games/scheldeschipper/');require(D+'data.js');require(D+'varen.js');const N=+process.argv[2]||8;
const rond=a=>Math.atan2(Math.sin(a),Math.cos(a));let tot=0,mis=0,geen=0,max=0,raak=0;
for(const h of KM.data.HAVENS){const uit=[];for(const t of KM.data.BOTEN){if(t.diep>h.diep)continue;let ok=0,sch=0,tijd=0,n=0,rk=0;for(let z=1;z<=N;z++){const t0=Date.now(),H=KM.varen.maak({haven:h,boot:t,schade:10,zaad:z*7919,uitdaging:1}),b=H.boot;max=Math.max(max,Date.now()-t0);if(!H.anker){geen++;continue;}n++;
 while(!H.klaar&&H.tijd<400){const L=H.hulplijn,d=Math.hypot(H.kade.x-b.x,H.kade.z-b.z)/H.U,doel=L[Math.min(L.length-1,4)]||H.kade;let w=Math.atan2(-(doel.z-b.z),doel.x-b.x);if(d<.35){let v=rond(H.kade.hoek-b.hoek);w=Math.abs(v)>1.57?H.kade.hoek+Math.PI:H.kade.hoek;}const v=rond(w-b.hoek);H.stuur=Math.abs(v)<.05?0:Math.max(-1,Math.min(1,-v*2.5));H.gas=d>.9?.6:d>.33?.3:H.knopen>1.2?-.4:0;
  if(d<.33&&H.knopen<.25&&!H.tros){H.gas=.3;if(Math.abs(rond(H.kade.hoek-b.hoek))>.6&&Math.abs(rond(H.kade.hoek-b.hoek))<2.5)H.gas=-.4;}H.stap(.1);}
 tot++;if(H.klaar)ok++;else mis++;if(H.anker.geraakt!==undefined){rk++;raak++;}sch+=H.schade;tijd+=H.tijd;}uit.push(t.id+' '+ok+'/'+n+' r'+rk+' s'+(sch/(n||1)).toFixed(1)+' t'+(tijd/(n||1)|0));}console.log(h.id.padEnd(11),uit.join(' | '));}
console.log('mislukt',mis,'van',tot,'geen plek',geen,'schip geraakt',raak,'langste zoektijd ms',max);
