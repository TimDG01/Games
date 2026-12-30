// Racebaas: de auto, helmen, onderdelen en koffers. In de klassieke modus (licht) zonder verlopen en schaduwen.
const tint=(h,f)=>{const n=parseInt(h.slice(1),16),q=[n>>16,n>>8&255,n&255].map(v=>Math.round(f<0?v*(1+f):v+(255-v)*f));return'rgb('+q.join()+')';};
const doek=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
const verloop=(g,x1,y1,x2,y2,k)=>{if(licht)return k[Math.floor(k.length/2)];const v=g.createLinearGradient(x1,y1,x2,y2);k.forEach((c,i)=>v.addColorStop(i/(k.length-1),c));return v;};
const blok=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r||0);};

/* De auto van bovenaf, neus naar rechts, 100 lang en 38 breed rond het midden. Het licht zit apart (lichtAuto), want de auto draait. */
// lak: a hoofdkleur, b tweede kleur, c accent (streep, eindplaten, spiegels), p patroon (nummer in PATRONEN), g afwerking. Een lak zonder c of g krijgt ze van vulLak.
const PATRONEN=['Streep','Halve neus','Lijnen','Vlekken','Verloop','Zebra','Strepen','Blokjes','Zigzag','Halve wagen'],AFWERKING={glans:'Glanzend',metaal:'Metallic',mat:'Mat',chroom:'Parelmoer'};
const TEAMLAK=[null,{p:4,c:'#e8edf0',g:'metaal'},{p:0,c:'#ffffff'},{p:6,c:'#ffd23a',g:'mat'},{p:1,c:'#14161c'},{p:2,c:'#ff4a3a'},{p:4,c:'#ffffff',g:'chroom'},{p:6,c:'#ffffff'},{p:9,c:'#e0322c',g:'metaal'},{p:8,c:'#0b1c4a'},{p:2,c:'#d6f74a',g:'metaal'},{p:7,c:'#ffffff'}];   // de beschildering van de andere teams, zelf bedacht
const teamLak=i=>i?Object.assign({a:TEAMS[i].a,b:TEAMS[i].b},TEAMLAK[i]||{p:i%10}):vulLak(lak());
const kleurVer=(x,y)=>{const n=parseInt(x.slice(1),16),m=parseInt(y.slice(1),16);return Math.abs((n>>16)-(m>>16))+Math.abs((n>>8&255)-(m>>8&255))+Math.abs((n&255)-(m&255));};
function vulLak(l){   // geeft een lak met een accent en een afwerking terug
  if(l.c&&l.g)return l;const wit=kleurVer(l.a,'#f4f5f7')>170&&kleurVer(l.b,'#f4f5f7')>170;
  return Object.assign({},l,{c:l.c||(wit?'#f4f5f7':'#ff7a1a'),g:l.g||(l.id==='zilver'||l.id==='goud'?'metaal':l.id==='paars'||l.id==='nacht'?'chroom':l.id==='camo'?'mat':'glans')});
}
const NUMMER={};function nummer(code){if(!NUMMER[code]){let n=0;for(let i=0;i<code.length;i++)n=n*7+code.charCodeAt(i);NUMMER[code]=n%97+2;}return NUMMER[code];}
function patroon(g,l){   // beschildering binnen de omtrek van de auto
  const vlak=p=>{for(const z of[-1,1]){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]*z);g.closePath();g.fill();}};
  g.fillStyle=l.b;
  if(l.p===0){vlak([-46,0,50,0,50,1.2,16,1.6,-2,3,-46,2]);vlak([-4,15,-11,15,-26,3,-19,3]);}
  if(l.p===1){g.beginPath();g.moveTo(-50,-20);g.lineTo(-6,-20);g.lineTo(-24,20);g.lineTo(-50,20);g.fill();g.fillRect(36,-6,14,12);}
  if(l.p===2){vlak([-46,1.2,50,1,50,2.4,20,2.8,8,5,-46,3]);vlak([3,8.4,-24,8,-26,10,3,11]);}
  if(l.p===3){const r=zaad(5);for(let i=0;i<30;i++){g.beginPath();g.ellipse(-44+r()*92,-14+r()*28,2.4+r()*4.6,1.6+r()*2.6,r()*3,0,TAU);g.fill();}}
  if(l.p===4){g.fillStyle=licht?l.b:(()=>{const v=g.createLinearGradient(-40,0,30,0);v.addColorStop(0,l.b);v.addColorStop(1,l.a);return v;})();g.fillRect(-46,-16,licht?34:90,32);}
  if(l.p===5)for(let i=0;i<10;i++){g.beginPath();g.moveTo(-46+i*9.8,-16);g.lineTo(-41.6+i*9.8,-16);g.quadraticCurveTo(-35+i*9.8,0,-42+i*9.8,16);g.lineTo(-47+i*9.8,16);g.quadraticCurveTo(-39+i*9.8,0,-46+i*9.8,-16);g.fill();}
  if(l.p===6){vlak([-46,1,50,1,50,2.6,-46,3.4]);vlak([-46,4.3,24,3.4,24,4,-46,5.4]);vlak([5,10.4,-20,10,-22,11.6,4,12.2]);}
  if(l.p===7)for(let i=0;i<13;i++)for(let j=-7;j<7;j++)if((i+j)%2===0){g.globalAlpha=i<6?1:Math.max(.12,1-(i-5)*.14);g.fillRect(-46+i*4,j*2.3,4,2.3);}g.globalAlpha=1;
  if(l.p===8)vlak([-46,0,-34,0,-30,6,-22,2.4,-16,9,-8,4.6,0,13,6,15,-46,15]);
  if(l.p===9){g.fillRect(-46,0,98,18);}
  if(l.c){g.fillStyle=l.c;vlak([8,8.2,-6,7.2,-24,4.6,-46,3.3,-46,4.2,-25,5.9,-7,8.6,8,9.2]);vlak([50,3,30,3.6,30,4.2,50,3.9]);g.fillStyle=l.b;}   // het accent: een dunne streep over de flank en de neus
}
const rompPad=g=>{g.beginPath();g.moveTo(48.6,0);g.quadraticCurveTo(48.6,-2.9,45,-3.1);g.lineTo(25,-4.4);g.bezierCurveTo(18,-5,14,-5.4,10.5,-6.6);g.lineTo(8.4,-7.2);g.lineTo(8.2,-12);g.quadraticCurveTo(8,-13.8,5,-13.9);g.lineTo(-7,-13.5);g.bezierCurveTo(-18,-12.6,-24,-8,-31,-4.8);g.lineTo(-45,-3);
  g.lineTo(-45,3);g.lineTo(-31,4.8);g.bezierCurveTo(-24,8,-18,12.6,-7,13.5);g.lineTo(5,13.9);g.quadraticCurveTo(8,13.8,8.2,12);g.lineTo(8.4,7.2);g.lineTo(10.5,6.6);g.bezierCurveTo(14,5.4,18,5,25,4.4);g.lineTo(45,3.1);g.quadraticCurveTo(48.6,2.9,48.6,0);g.closePath();};
const vleugelPad=g=>{g.beginPath();g.moveTo(44.6,-17);g.quadraticCurveTo(49.6,-9,50,0);g.quadraticCurveTo(49.6,9,44.6,17);g.lineTo(37.6,17);g.quadraticCurveTo(41.4,8,41.4,3);g.lineTo(41.4,-3);g.quadraticCurveTo(41.4,-8,37.6,-17);g.closePath();};
const WIELEN=[[-33.5,14.4,16.6,8.4],[31,15,14.4,6.8]];
function tekenAuto(g,l,o){l=vulLak(l);   // o: band (kleur), helm, fijn, nr, cam (kleur van de cameradoos), stuur (hoek van de voorwielen), a (rijrichting, dan komt het licht erbij)
  o=o||{};const hard=o.band===SOORT.H.kleur,band=o.band||'#ffd21e',kool='#17191f',v0=l.a,fijn=!licht&&o.fijn;
  const wiel=(x,y,w,h,a)=>{   // loopvlak, en de gekleurde ring op de schouders van de band
    const m=h/2;g.save();g.translate(x,y);if(a)g.rotate(a);
    g.fillStyle='#050608';blok(g,-w/2-.6,-m-.6,w+1.2,h+1.2,3);g.fill();
    g.fillStyle=licht?'#24262c':verloop(g,-w/2,0,w/2,0,['#15161a','#34363d','#3f424a','#34363d','#15161a']);blok(g,-w/2,-m,w,h,2.6);g.fill();
    g.fillStyle=hard?'#0b0c0f':band;for(const z of[-1,1]){const t=z*y>0?2.1:1.2;blok(g,-w/2+2,z>0?m-t:-m,w-4,t,.7);g.fill();}
    if(hard){g.strokeStyle='#8d94a3';g.lineWidth=.55;blok(g,-w/2,-m,w,h,2.6);g.stroke();}   // hard is zwart: een dun lichtgrijs randje houdt hem leesbaar op het asfalt
    if(fijn){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.35;g.beginPath();for(const z of[-.45,0,.45]){g.moveTo(-w/2+.8,z*m);g.lineTo(w/2-.8,z*m);}g.stroke();}
    g.restore();
  };
  // ophanging: twee armen per wiel
  g.strokeStyle='#3a3e49';g.lineWidth=1.25;g.beginPath();for(const z of[-1,1]){g.moveTo(22,z*3.6);g.lineTo(30,z*13);g.moveTo(37,z*3);g.lineTo(32,z*13);g.moveTo(-26,z*6);g.lineTo(-32,z*12);g.moveTo(-41,z*2.6);g.lineTo(-35,z*12);}g.stroke();
  // vloer en diffusor
  g.fillStyle=kool;g.beginPath();g.moveTo(17,-5);g.lineTo(11,-14.6);g.lineTo(-19,-15.4);g.lineTo(-25,-9.6);g.lineTo(-46,-9.4);g.lineTo(-46,9.4);g.lineTo(-25,9.6);g.lineTo(-19,15.4);g.lineTo(11,14.6);g.lineTo(17,5);g.closePath();g.fill();
  g.strokeStyle='#5b606d';g.lineWidth=.6;g.beginPath();for(const z of[-1,1]){g.moveTo(11,z*14.4);g.lineTo(-19,z*15.1);g.lineTo(-24,z*10);}g.stroke();
  if(fijn){g.strokeStyle='#3b3f4a';g.lineWidth=.5;g.beginPath();for(const y of[-7,-4.6,4.6,7]){g.moveTo(-30,y);g.lineTo(-46,y);}g.stroke();}
  for(const[x,y,w,h]of WIELEN)for(const z of[-1,1])wiel(x,y*z,w,h,x>0&&o.stuur||0);
  // voorvleugel: hoofdblad, twee kleppen en eindplaten
  g.fillStyle='#0d0e12';g.save();g.translate(-.9,0);vleugelPad(g);g.fill();g.restore();vleugelPad(g);g.fillStyle=v0;g.fill();
  if(!licht){const v=g.createLinearGradient(37,0,50,0);v.addColorStop(0,'rgba(0,0,0,.42)');v.addColorStop(.55,'rgba(0,0,0,.04)');v.addColorStop(1,'rgba(255,255,255,.3)');g.fillStyle=v;g.fill();}
  g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=.75;g.beginPath();for(const z of[-1,1]){g.moveTo(46.4,z*3.6);g.quadraticCurveTo(45.6,z*11,41.6,z*16.6);if(fijn){g.moveTo(43.8,z*3.4);g.quadraticCurveTo(43.2,z*10,39.4,z*16.8);}}g.stroke();
  g.fillStyle=l.c;for(const z of[-1,1]){blok(g,36.6,z*17-.9,9.4,1.8,.8);g.fill();}
  // carrosserie
  g.save();rompPad(g);g.fillStyle=l.a;g.fill();g.clip();patroon(g,l);
  if(!licht){   // bolle vormen, links en rechts gelijk
    let v=g.createLinearGradient(0,-14,0,14);const f=fijn?1:.6;for(const[p,k]of[[0,'0,0,0,.26'],[.1,'255,255,255,.1'],[.2,'255,255,255,.26'],[.33,'0,0,0,.05'],[.4,'0,0,0,.2'],[.5,'255,255,255,.34'],[.6,'0,0,0,.2'],[.67,'0,0,0,.05'],[.8,'255,255,255,.26'],[.9,'255,255,255,.1'],[1,'0,0,0,.26']])v.addColorStop(p,'rgba('+k+')');g.globalAlpha=f;g.fillStyle=v;g.fillRect(-46,-15,58,30);
    v=g.createLinearGradient(0,-5,0,5);for(const[p,k]of[[0,'0,0,0,.32'],[.25,'0,0,0,.02'],[.5,'255,255,255,.42'],[.75,'0,0,0,.02'],[1,'0,0,0,.32']])v.addColorStop(p,'rgba('+k+')');g.fillStyle=v;g.fillRect(12,-7,38,14);g.globalAlpha=1;
  }
  if(!licht&&l.g!=='mat'&&l.g!=='glans'){   // metallic: fijne glinstering; parelmoer: een zweem van een andere kleur
    if(l.g==='chroom'){const v=g.createLinearGradient(-46,-14,46,14);[['120,220,255',.3],['255,150,230',.26],['255,235,160',.24],['140,255,220',.28]].forEach(([k,q],i)=>v.addColorStop(i/3,'rgba('+k+','+q+')'));g.fillStyle=v;g.fillRect(-46,-15,97,30);}
    const v=g.createLinearGradient(-46,0,50,0);for(let i=0;i<=12;i++)v.addColorStop(i/12,i%2?'rgba(255,255,255,.17)':'rgba(0,0,0,.12)');g.fillStyle=v;g.fillRect(-46,-15,97,30);}
  g.restore();rompPad(g);g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=.8;g.stroke();
  // luchtinlaten en, van dichtbij, naden, koelsleuven en reclame
  g.fillStyle='#07080b';for(const z of[-1,1]){blok(g,6.6,z*9.9-2.7,2.5,5.4,1.1);g.fill();}
  if(fijn){
    g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=.4;g.beginPath();for(const z of[-1,1]){for(let i=0;i<6;i++){g.moveTo(-12-i*2,z*(6.2-i*.1));g.lineTo(-13.6-i*2,z*(9.6-i*.75));}g.moveTo(24,z*4.4);g.lineTo(23,0);g.moveTo(1,z*13.6);g.lineTo(0,z*6.6);g.lineTo(-10,z*5.4);}g.stroke();
    g.fillStyle=licht3(l.a);g.globalAlpha=.85;for(const z of[-1,1]){g.fillRect(-7.5,z*11.4-.55,8,1.1);g.fillRect(-7.5,z*9.6-.35,5,.7);g.fillRect(29,z*2.4-.35,6,.7);}g.globalAlpha=1;
    g.fillStyle='rgba(255,255,255,.55)';for(const[x,y]of[[27,3],[14,4.6],[-2,12.4],[-14,11]])for(const z of[-1,1]){g.beginPath();g.arc(x,y*z,.35,0,TAU);g.fill();}
  }
  if(o.nr){   // startnummer op de neus, leesbaar van voor de auto
    g.save();g.translate(38.5,0);g.rotate(Math.PI/2);g.font='700 6.2px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.3;g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(o.nr,0,.3);g.fillStyle='#fff';g.fillText(o.nr,0,.3);g.restore();}
  // cockpit, helm en halo
  g.fillStyle='#08090c';g.beginPath();g.moveTo(14,0);g.bezierCurveTo(13,-5,6,-5.2,-3,-4.4);g.lineTo(-3,4.4);g.bezierCurveTo(6,5.2,13,5,14,0);g.fill();
  if(fijn){g.fillStyle='#2b2f3a';blok(g,8.4,-1.9,1.8,3.8,.6);g.fill();g.fillStyle='#e7eaf0';for(const z of[-1,1]){g.beginPath();g.arc(8.6,z*2.2,.8,0,TAU);g.fill();}}
  const h=o.helm||['#fff','#333','#c00',0];g.fillStyle='#000';g.beginPath();g.arc(2.8,0,3.9,0,TAU);g.fill();g.save();g.beginPath();g.arc(2.8,0,3.5,0,TAU);g.fillStyle=h[0];g.fill();g.clip();g.fillStyle=h[1];g.fillRect(-1,-1.05,8,2.1);if(fijn){g.fillStyle=h[2];g.fillRect(-1,-1.7,8,.6);g.fillRect(-1,1.1,8,.6);}
  g.fillStyle='#11141d';g.beginPath();g.arc(3.9,0,3.6,-.75,.75);g.lineTo(5.1,1.7);g.lineTo(5.1,-1.7);g.fill();g.restore();
  if(!licht){const v=g.createRadialGradient(2,0,.2,2.8,0,3.6);v.addColorStop(0,'rgba(255,255,255,.6)');v.addColorStop(.5,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.beginPath();g.arc(2.8,0,3.5,0,TAU);g.fill();}
  g.lineCap='round';g.strokeStyle='#050608';g.lineWidth=2.1;const halo=()=>{g.beginPath();g.moveTo(-3.4,-4.6);g.bezierCurveTo(6,-6.2,11.4,-4.4,12.6,0);g.bezierCurveTo(11.4,4.4,6,6.2,-3.4,4.6);g.moveTo(12.6,0);g.lineTo(17.4,0);g.stroke();};halo();g.strokeStyle=fijn?'#5e6472':'#4c515e';g.lineWidth=1;halo();g.lineCap='butt';
  // luchthapper en cameradoos
  g.fillStyle='#07080b';blok(g,-7,-2,2.6,4,1);g.fill();g.fillStyle=o.cam||'#ffe14a';blok(g,-9.6,-1,2.8,2,.6);g.fill();if(fijn){g.fillStyle='#07080b';g.fillRect(-9,-2.8,1.4,5.6);g.fillStyle=o.cam||'#ffe14a';blok(g,-9.6,-1,2.8,2,.6);g.fill();}
  // spiegels en achtervleugel
  g.fillStyle=l.c;for(const z of[-1,1]){blok(g,10.8,z*9-1.7,2,3.4,.8);g.fill();}
  if(!licht){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-42,-12.6,3.4,25.2);}
  g.fillStyle='#0d0e12';blok(g,-50.4,-14.6,10,29.2,1.2);g.fill();
  g.fillStyle=licht?v0:verloop(g,-50,0,-41,0,[tint(v0,-.3),v0,tint(v0,.3)]);g.fillRect(-49.8,-13.4,5,26.8);g.fillStyle=licht?v0:verloop(g,-44,0,-41,0,[tint(v0,-.25),v0]);g.fillRect(-44.2,-13.4,3.2,26.8);
  g.fillStyle=l.c;for(const z of[-1,1]){blok(g,-50.8,z*14-1,10.8,2,.8);g.fill();}
  if(fijn){g.fillStyle=l.b;g.fillRect(-48.4,-7,2.2,14);g.fillStyle='#0d0e12';g.fillRect(-46,-.7,4,1.4);}
  g.fillStyle='#7a0d0d';blok(g,-51.4,-1.7,1.8,3.4,.6);g.fill();
  if(o.a!==undefined&&!licht&&l.g!=='mat')lichtAuto(g,o.a);
}
const licht3=k=>{const n=parseInt(k.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>120?'#14161c':'#ffffff';};   // reclame die altijd leesbaar is
function lichtLaag(g){   // de kant van min y in het licht, de andere in de schaduw; op de auto gelegd met de sterkte die bij de rijrichting past
  const zij=(h,a,b)=>{const v=g.createLinearGradient(0,-h,0,h);v.addColorStop(0,'rgba(255,255,255,'+a+')');v.addColorStop(.45,'rgba(255,255,255,0)');v.addColorStop(.55,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+b+')');return v;};
  g.save();rompPad(g);g.clip();g.fillStyle=zij(13,.42,.34);g.fillRect(-46,-15,58,30);g.fillStyle=zij(4.6,.5,.38);g.fillRect(12,-7,39,14);g.restore();
  for(const[x,y,w,h]of WIELEN)for(const z of[-1,1]){g.save();g.translate(x,y*z);g.fillStyle=zij(h/2,.3,.5);blok(g,-w/2,-h/2,w,h,2.6);g.fill();g.restore();}
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.9;g.beginPath();g.moveTo(-50,-14.7);g.lineTo(-41,-14.7);g.moveTo(37,-17.6);g.lineTo(45,-17.6);g.moveTo(-3,-5.2);g.bezierCurveTo(6,-6.6,11.2,-4.8,12.6,-.8);g.stroke();
}
const lichtKracht=a=>Math.cos(a+Math.PI/4);   // het licht komt van linksboven in beeld
function lichtAuto(g,a){const k=lichtKracht(a);g.save();g.globalAlpha=Math.abs(k);if(k<0)g.scale(1,-1);lichtLaag(g);g.restore();}
function schaduwAuto(g){g.beginPath();blokBij(g,-50.5,-15,11,30,1);for(const z of[-1,1])for(const[x,y,w,h]of WIELEN)blokBij(g,x-w/2,y*z-h/2,w,h,3);blokBij(g,-46,-9,24,18,1);blokBij(g,-24,-15,36,30,4);blokBij(g,5,-5,44,10,4);blokBij(g,37,-17.5,12,35,4);g.fill();}
const blokBij=(g,x,y,w,h,r)=>{g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();};
/* De safety car: een lage zilveren coupé met een lichtbalk, op dezelfde maat als de auto's. */
function safetyPad(g){g.beginPath();g.moveTo(43,0);g.bezierCurveTo(43,-9,40,-14,33,-15.4);g.bezierCurveTo(20,-16.6,6,-15,-8,-15.4);g.bezierCurveTo(-24,-17,-36,-16.6,-41,-14);g.quadraticCurveTo(-44,-8,-44,0);g.quadraticCurveTo(-44,8,-41,14);g.bezierCurveTo(-36,16.6,-24,17,-8,15.4);g.bezierCurveTo(6,15,20,16.6,33,15.4);g.bezierCurveTo(40,14,43,9,43,0);g.closePath();}
function tekenSafety(g){
  g.fillStyle='#0a0b0f';for(const x of[-27,25])for(const z of[-1,1]){blok(g,x-7,z*14.6-2.6,14,5.2,2);g.fill();}
  safetyPad(g);g.fillStyle=licht?'#d5dbe6':verloop(g,0,-16,0,16,['#8e97a8','#dfe5ee','#f7f9fc','#dfe5ee','#8e97a8']);g.fill();g.save();g.clip();
  g.fillStyle='#ff8a00';g.fillRect(-46,-13.6,92,2);g.fillRect(-46,11.6,92,2);g.fillStyle='#1c2029';g.beginPath();g.moveTo(40,-5);g.lineTo(18,-3.4);g.lineTo(18,3.4);g.lineTo(40,5);g.lineTo(44,0);g.fill();   // zwarte motorkap
  g.fillStyle='rgba(0,0,0,.35)';for(const z of[-1,1])for(let i=0;i<3;i++)g.fillRect(28-i*3,z*8.4-1.6,1.4,3.2);g.restore();
  safetyPad(g);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=.9;g.stroke();
  g.fillStyle='#10131b';g.beginPath();g.moveTo(16,-11);g.quadraticCurveTo(19,0,16,11);g.lineTo(6,9.4);g.lineTo(6,-9.4);g.fill();g.beginPath();g.moveTo(-30,-10.6);g.lineTo(-19,-9);g.lineTo(-19,9);g.lineTo(-30,10.6);g.quadraticCurveTo(-32,0,-30,-10.6);g.fill();for(const z of[-1,1]){g.beginPath();g.moveTo(12,z*12.6);g.lineTo(5,z*10.6);g.lineTo(-18,z*10.4);g.lineTo(-24,z*12.8);g.fill();}
  g.fillStyle=licht?'#c3cad8':verloop(g,0,-10,0,10,['#9aa3b4','#e9eef5','#9aa3b4']);blok(g,-19.4,-9.6,25.6,19.2,3);g.fill();
  if(!licht){g.fillStyle='rgba(190,215,245,.5)';g.beginPath();g.moveTo(15.4,-9);g.lineTo(16.6,-3);g.lineTo(7,-3);g.lineTo(7,-8.4);g.fill();}
  g.fillStyle='#14171f';blok(g,-9.4,-10,6.4,20,1.6);g.fill();g.fillStyle='#ffb000';blok(g,-8.6,-9.2,4.8,8,1);g.fill();blok(g,-8.6,1.2,4.8,8,1);g.fill();
  g.fillStyle='#fff7d6';for(const z of[-1,1]){g.beginPath();g.ellipse(38,z*10.4,2.6,1.5,z*.5,0,TAU);g.fill();}g.fillStyle='#e0231c';for(const z of[-1,1])blok(g,-43.6,z*9-3,1.8,6,.7),g.fill();
  g.fillStyle='#14171f';blok(g,-43,-13,3,26,1);g.fill();for(const z of[-1,1]){blok(g,9,z*17-1,3,2,.7);g.fill();}
}

// In de mooie modus komen de helmen uit helmen.webp: foto's van het 3D-model in helm.js, in de volgorde van RIJDERS. Klassiek houdt de lichte tekening.
const HELMMAAT=168,HELMRIJ=8;let helmBlad=null,helmWacht=[];
if(!licht){const f=new Image();f.onload=()=>{helmBlad=f;helmWacht.forEach(q=>q());helmWacht=[];};f.onerror=()=>{helmBlad=0;helmWacht.forEach(q=>q());helmWacht=[];};f.src='helmen.webp?v='+(typeof SITE_VERSION==='undefined'?'':SITE_VERSION);}
function tekenHelm(g,m,h){   // een helm die naar rechts kijkt; m = maat van het vak, h = de kleuren van een rijder
  const i=licht||helmBlad===0?-1:RIJDERS.findIndex(x=>x.h===h);if(i<0){helmTekening(g,m,h);return;}
  if(!helmBlad){const t=g.getTransform();helmWacht.push(()=>{g.save();g.setTransform(t);tekenHelm(g,m,h);g.restore();});return;}
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(helmBlad,i%HELMRIJ*HELMMAAT,Math.floor(i/HELMRIJ)*HELMMAAT,HELMMAAT,HELMMAAT,0,0,m,m);g.restore();
}
function helmTekening(g,m,h){   // de tekening van opzij; m = maat van het vak
  g.save();g.scale(m/100,m/100);
  if(!licht){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(50,90,34,6,0,0,TAU);g.fill();}
  // dezelfde vorm en ontwerpen als de 3D-helm (helmPunt en helmVerf in drie.js), van opzij gezien
  const vlak=(k,f)=>{g.fillStyle=k;g.beginPath();f();g.closePath();g.fill();},hoeken=(k,...p)=>vlak(k,()=>{for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);});
  const vorm=()=>{g.beginPath();g.moveTo(43,8.5);g.bezierCurveTo(68,8,85,22,89,42);g.lineTo(92,62);g.quadraticCurveTo(95,72,94,80);g.quadraticCurveTo(93,90,84,89);g.quadraticCurveTo(48,86,15,76);g.bezierCurveTo(2,62,4,38,17,23);g.quadraticCurveTo(28,9,43,8.5);g.closePath();};
  const[a,b,c,p]=h;g.save();vorm();g.fillStyle=a;g.fill();g.clip();
  if(p===0){const golf=d=>()=>{g.moveTo(100,69+d);g.bezierCurveTo(60,72+d,40,46+d,0,22+d);g.lineTo(0,100);g.lineTo(100,100);};vlak(c,golf(-5));vlak(a,golf(-3));vlak(b,golf(-1.5));vlak(c,()=>{g.moveTo(100,86);g.quadraticCurveTo(40,80,0,54);g.lineTo(0,100);g.lineTo(100,100);});vlak(b,()=>{g.moveTo(14,24);g.quadraticCurveTo(50,-2,86,32);g.lineTo(90,0);g.lineTo(10,0);});}
  if(p===1){hoeken(b,24,30,36,30,38,48,56,66,100,74,100,100,24,100,14,56);hoeken(c,100,71,56,63,38,45,38,49,56,67,100,75);hoeken(c,18,28,22,29,12,56,21,100,14,100,6,56);vlak(b,()=>{g.moveTo(10,28);g.quadraticCurveTo(48,-4,88,34);g.lineTo(90,0);g.lineTo(0,0);});vlak(c,()=>{g.moveTo(10,28);g.quadraticCurveTo(48,-4,88,34);g.lineTo(88,38);g.quadraticCurveTo(48,1,10,32);});}
  if(p===2){hoeken(c,0,28,20,24,34,33,50,20,66,32,78,24,100,32,100,0,0,0);hoeken(b,0,25,20,21,34,30,50,17,66,29,78,21,100,29,100,0,0,0);hoeken(c,37,42,0,32,0,40);hoeken(b,37,42,0,47,0,57);hoeken(c,37,42,2,64,12,80);hoeken(b,37,42,20,82,32,86);hoeken(c,38,46,56,64,100,70,100,100,40,100);hoeken(b,41,54,56,68,100,74,100,100,46,100);}
  if(p===3){hoeken(b,100,20,70,16,46,18,34,32,30,56,48,66,72,72,100,74,100,100,0,100,0,66,24,68,24,34,38,13,70,10,100,14);for(const[r,k]of[[14,c],[12.4,a],[11.2,b]])vlak(k,()=>g.arc(17,45,r,0,TAU));vlak(c,()=>{for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,r=i%2?3.8:9;g.lineTo(17+Math.cos(t)*r,45+Math.sin(t)*r);}});}
  if(!licht){let v=g.createRadialGradient(42,24,4,50,50,54);v.addColorStop(0,'rgba(255,255,255,.65)');v.addColorStop(.35,'rgba(255,255,255,.08)');v.addColorStop(.7,'rgba(0,0,0,.06)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,100,100);}
  g.strokeStyle='#0a0c12';g.lineWidth=5;g.beginPath();g.moveTo(8,75);g.quadraticCurveTo(48,87,92,91);g.stroke();
  // vizier van het draaipunt tot vooraan, met een strook bovenaan
  const glas=()=>{g.beginPath();g.moveTo(34,38);g.lineTo(90,39.5);g.lineTo(93.5,61);g.quadraticCurveTo(66,65,54,56);g.quadraticCurveTo(46,49,34,47);g.closePath();};
  glas();g.fillStyle=verloop(g,55,38,80,64,['#5f7fa3','#1b2434','#0a0e18']);g.fill();g.save();g.clip();hoeken(c,30,36,100,36,100,45.5,30,44);g.restore();glas();g.strokeStyle='#0a0c12';g.lineWidth=2.4;g.stroke();
  if(!licht){g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(62,48);g.lineTo(76,48.5);g.lineTo(74,53);g.lineTo(61,52);g.fill();}
  g.restore();
  vlak('#0a0c12',()=>g.arc(36,42.5,6,0,TAU));vlak('#b9c0cc',()=>g.arc(36,42.5,2.6,0,TAU));   // draaipunt
  hoeken('#0a0c12',74,69,87,70,87,73,75,72);hoeken('#0a0c12',60,14,67,17.5,66,19.5,59,16);   // luchtgaten
  g.restore();
}

/* Onderdelen in een vak van 160 bij 100. v: welke uitvoering (0 tot 3), k: kleur van de graad */
function tekenDeel(g,slot,v,k){
  const m=licht?['#9aa3b5']:['#f5f8fc','#9aa5b8','#4e586b','#a9b4c6'],zw=licht?['#2a2d36']:['#5b6070','#22242c','#0d0e12'];
  const met=(x1,y1,x2,y2)=>verloop(g,x1,y1,x2,y2,m),kool=(x1,y1,x2,y2)=>verloop(g,x1,y1,x2,y2,zw);
  if(!licht){g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(80,88,56,7,0,0,TAU);g.fill();}
  const bout=(x,y)=>{g.fillStyle=met(x-3,y-3,x+3,y+3);g.beginPath();g.arc(x,y,2.6,0,TAU);g.fill();g.strokeStyle='#222';g.lineWidth=.7;g.stroke();};
  if(slot==='motor'){
    for(let i=0;i<4;i++){g.strokeStyle=met(36+i*22,8,50+i*22,30);g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(46+i*22,40);g.quadraticCurveTo(44+i*22,16,58+i*18,14);g.stroke();}
    g.lineCap='butt';g.fillStyle=met(0,36,0,84);blok(g,28,36,104,46,7);g.fill();g.fillStyle=k;blok(g,34,33,92,14,4);g.fill();
    if(!licht){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(36,34,88,4);}
    g.fillStyle='#1a1c23';for(let i=0;i<6;i++){blok(g,38+i*15,53,9,20,2);g.fill();}for(let i=0;i<4;i++)bout(41+i*26,78);
    g.fillStyle=kool(120,50,150,80);g.beginPath();g.arc(134,64,15,0,TAU);g.fill();g.fillStyle=met(124,54,144,74);g.beginPath();g.arc(134,64,8,0,TAU);g.fill();
    if(v>1){g.fillStyle=k;g.beginPath();g.arc(134,64,4,0,TAU);g.fill();}
  }
  if(slot==='batterij'){
    g.fillStyle=kool(0,24,0,86);blok(g,24,26,112,58,8);g.fill();
    for(let i=0;i<5;i++){g.fillStyle=verloop(g,32+i*20,0,48+i*20,0,[tint(k,-.5),tint(k,.35),tint(k,-.45)]);blok(g,32+i*20,36,16,40,3);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.fillRect(32+i*20,48,16,2);g.fillRect(32+i*20,62,16,2);}
    g.fillStyle='#e8762b';blok(g,34,15,14,13,3);g.fill();blok(g,112,15,14,13,3);g.fill();g.strokeStyle='#e8762b';g.lineWidth=5;g.beginPath();g.moveTo(41,16);g.quadraticCurveTo(80,-6,119,16);g.stroke();
    g.fillStyle='#ffe14a';g.beginPath();g.moveTo(84,36);g.lineTo(68,60);g.lineTo(79,60);g.lineTo(74,78);g.lineTo(94,52);g.lineTo(82,52);g.closePath();g.fill();g.strokeStyle='#1a1408';g.lineWidth=1.6;g.stroke();
  }
  if(slot==='voor'){
    for(let i=0;i<3;i++){g.fillStyle=i===1?k:kool(0,46+i*10,0,62+i*10);g.beginPath();g.moveTo(10,58+i*8);g.quadraticCurveTo(80,34+i*11,150,58+i*8);g.lineTo(150,64+i*8);g.quadraticCurveTo(80,43+i*11,10,64+i*8);g.fill();}
    g.fillStyle=verloop(g,64,0,96,0,[tint(k,-.4),tint(k,.4),tint(k,-.4)]);g.beginPath();g.moveTo(66,12);g.lineTo(94,12);g.lineTo(90,58);g.quadraticCurveTo(80,68,70,58);g.fill();
    g.fillStyle=met(0,40,0,86);blok(g,6,46,7,36,3);g.fill();blok(g,147,46,7,36,3);g.fill();
    if(v>0){g.strokeStyle='#e9eef7';g.lineWidth=1.4;g.beginPath();g.moveTo(24,63);g.quadraticCurveTo(80,45,136,63);g.stroke();}if(v>1){g.fillStyle='#fff';g.fillRect(77,16,6,34);}
  }
  if(slot==='achter'){
    g.fillStyle=met(74,40,86,90);blok(g,72,42,5,44,1);g.fill();blok(g,84,42,5,44,1);g.fill();
    g.fillStyle=verloop(g,0,20,0,42,[tint(k,.45),k,tint(k,-.5)]);blok(g,18,22,124,16,4);g.fill();g.fillStyle=kool(0,40,0,56);blok(g,18,42,124,10,3);g.fill();
    g.fillStyle=kool(0,10,0,80);blok(g,11,14,8,60,3);g.fill();blok(g,141,14,8,60,3);g.fill();g.fillStyle=kool(0,72,0,82);blok(g,34,72,92,8,3);g.fill();
    if(!licht){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(20,23,120,2.5);}if(v>0){g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<v+1;i++)g.fillRect(30+i*7,24,4,12);}
  }
  if(slot==='bak'){
    const tand=(x,y,r,n,kl2)=>{g.beginPath();for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=i%4<2?r:r*.82;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fillStyle=kl2;g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.stroke();g.fillStyle='#1a1c23';g.beginPath();g.arc(x,y,r*.3,0,TAU);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.arc(x,y,r*.6,0,TAU);g.stroke();};
    tand(58,50,34,16,met(30,20,88,80));tand(106,36,22,11,verloop(g,86,16,126,58,[tint(k,.5),k,tint(k,-.45)]));tand(112,74,15,9,met(98,60,126,88));if(v>1){g.fillStyle=k;g.beginPath();g.arc(58,50,7,0,TAU);g.fill();}
  }
  if(slot==='rem'){
    g.fillStyle=met(40,10,110,90);g.beginPath();g.arc(74,50,39,0,TAU);g.fill();g.fillStyle='#1a1c23';for(let i=0;i<18;i++){const a=i/18*TAU;for(const r of[33,26]){g.beginPath();g.arc(74+Math.cos(a+r)*r,50+Math.sin(a+r)*r,1.7,0,TAU);g.fill();}}
    g.fillStyle=kool(56,34,92,68);g.beginPath();g.arc(74,50,17,0,TAU);g.fill();for(let i=0;i<5;i++){const a=i/5*TAU;bout(74+Math.cos(a)*11,50+Math.sin(a)*11);}
    g.fillStyle=verloop(g,96,14,124,80,[tint(k,.5),k,tint(k,-.4)]);g.beginPath();g.arc(74,50,46,-.75,.75);g.arc(74,50,24,.7,-.7,true);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1.4;g.stroke();bout(108,36);bout(108,64);
  }
  if(slot==='veer'){
    g.save();g.translate(80,50);g.rotate(-.5);g.fillStyle=met(0,-6,0,6);blok(g,-62,-5,124,10,4);g.fill();g.fillStyle=kool(0,-13,0,13);blok(g,-52,-13,34,26,4);g.fill();
    for(let i=0;i<8;i++){g.strokeStyle=verloop(g,0,-18,0,18,[tint(k,.5),k,tint(k,-.5)]);g.lineWidth=5;g.beginPath();g.moveTo(-18+i*8.4,-16);g.lineTo(-12+i*8.4,16);g.stroke();}
    g.fillStyle=met(-70,-8,-54,8);g.beginPath();g.arc(-62,0,9,0,TAU);g.arc(62,0,9,0,TAU);g.fill();g.fillStyle='#14161c';g.beginPath();g.arc(-62,0,4,0,TAU);g.fill();g.beginPath();g.arc(62,0,4,0,TAU);g.fill();g.restore();
  }
}
/* Een band van opzij, in een vak van 64: rubber, gekleurde ring (hard is helemaal zwart), velg en de letter. */
const BAND={};
function bandPlaat(b){   // één keer getekend, daarna is het gewoon een plaatje
  if(BAND[b])return BAND[b];const c=doek(96,96),g=c.getContext('2d'),k=SOORT[b].kleur,hard=b==='H';g.scale(1.5,1.5);
  const cirkel=r=>{g.beginPath();g.arc(32,32,r,0,TAU);};
  cirkel(31);g.fillStyle=hard?'#8f97a8':'#3c4150';g.fill();   // lichte rand, zodat zwart ook op een donker scherm te zien is
  cirkel(29.4);if(licht)g.fillStyle='#121317';else{const v=g.createRadialGradient(24,20,4,32,32,31);v.addColorStop(0,'#4a4d57');v.addColorStop(.6,'#1d1f25');v.addColorStop(1,'#08090b');g.fillStyle=v;}g.fill();
  if(!licht){g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=.8;for(let i=0;i<36;i++){const a=i/36*TAU;g.beginPath();g.moveTo(32+Math.cos(a)*27.4,32+Math.sin(a)*27.4);g.lineTo(32+Math.cos(a+.05)*29.3,32+Math.sin(a+.05)*29.3);g.stroke();}}
  g.strokeStyle=hard?'#2c2f38':k;g.lineWidth=5;for(const a of[-2.62,.52]){g.beginPath();g.arc(32,32,23.6,a,a+2.1);g.stroke();}   // twee bogen, zoals op een echte band
  g.lineWidth=1.6;cirkel(19.6);g.stroke();
  if(NATBAND[b]&&!licht){g.strokeStyle='#050608';g.lineWidth=b==='W'?2.1:1.4;const n=b==='W'?22:16;for(let i=0;i<n;i++){const a=i/n*TAU;g.beginPath();g.moveTo(32+Math.cos(a)*26.4,32+Math.sin(a)*26.4);g.lineTo(32+Math.cos(a+.1)*30.4,32+Math.sin(a+.1)*30.4);g.stroke();}}   // groeven die het water wegduwen
  if(!licht){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1.6;g.beginPath();g.arc(32,32,26.8,-2.5,-1.1);g.stroke();}
  cirkel(17.4);if(licht)g.fillStyle='#c3cad8';else{const v=g.createLinearGradient(20,16,44,48);v.addColorStop(0,'#fbfcfe');v.addColorStop(.5,'#aab3c4');v.addColorStop(1,'#5d6679');g.fillStyle=v;}g.fill();
  g.strokeStyle='rgba(20,24,36,.4)';g.lineWidth=1.5;for(let i=0;i<10;i++){const a=i/10*TAU;g.beginPath();g.moveTo(32+Math.cos(a)*12.6,32+Math.sin(a)*12.6);g.lineTo(32+Math.cos(a)*17,32+Math.sin(a)*17);g.stroke();}
  cirkel(12.6);g.fillStyle=hard?'#121317':b==='M'?'#ffd21e':k;g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.stroke();
  g.fillStyle=b==='M'?'#1a1503':'#fff';g.font='700 18px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(b,32,33.2);
  return BAND[b]='url('+c.toDataURL()+')';
}
const bandHtml=b=>'<div class="band" style="background-image:'+bandPlaat(b)+'" role="img" aria-label="'+SOORT[b].naam+'"></div>';
const PLAAT={};
function plaat(x,w){   // kaartplaatje van een onderdeel of rijder, bewaard per maat
  const s=x.id+'|'+w;if(PLAAT[s])return PLAAT[s];const c=doek(w,w*.625),g=c.getContext('2d');g.scale(w/160,w/160);const k=GRAAD[x.graad].c;
  if(licht){g.fillStyle='#1a2240';g.fillRect(0,0,160,100);g.fillStyle=k;g.fillRect(0,96,160,4);}
  else{let v=g.createRadialGradient(80,42,8,80,50,105);v.addColorStop(0,tint(k,-.35));v.addColorStop(1,'#0d1224');g.fillStyle=v;g.fillRect(0,0,160,100);g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=7;for(let i=-3;i<8;i++){g.beginPath();g.moveTo(i*26,100);g.lineTo(i*26+50,0);g.stroke();}}
  if(x.soort==='rijder'){g.translate(32,4);tekenHelm(g,96,x.h);}else tekenDeel(g,x.slot,+x.id.slice(-1),k);
  return PLAAT[s]=c;
}
function tekenKoffer(g,w,h,soort,o){   // o: 0 dicht, 1 open
  const K=KOFFERS[soort],[a,b]=K.c;g.clearRect(0,0,w,h);g.save();g.scale(w/260,h/200);
  if(!licht){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(130,180,104,12,0,0,TAU);g.fill();}
  if(o>0){const v=g.createRadialGradient(130,100,5,130,90,120);v.addColorStop(0,'rgba(255,244,190,'+.95*o+')');v.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=v;g.fillRect(0,0,260,190);}
  g.save();g.translate(0,-58*o);g.translate(130,92);g.rotate(-.12*o);g.translate(-130,-92);
  g.strokeStyle='#22242c';g.lineWidth=9;g.beginPath();g.moveTo(100,46);g.lineTo(100,32);g.quadraticCurveTo(100,26,106,26);g.lineTo(154,26);g.quadraticCurveTo(160,26,160,32);g.lineTo(160,46);g.stroke();
  g.fillStyle=verloop(g,0,44,0,96,[tint(a,.4),a,b]);blok(g,30,44,200,50,[16,16,3,3]);g.fill();g.restore();
  g.fillStyle=verloop(g,0,94,0,180,[a,b,tint(b,-.3)]);blok(g,30,96,200,82,[3,3,14,14]);g.fill();
  if(!licht){g.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<9;i++)g.fillRect(44+i*20,98,3,78);}
  g.fillStyle=verloop(g,0,80,0,120,['#f4f7fb','#8b95a8','#4a5263']);for(const x of[66,172]){blok(g,x,84+10*o,22,34-10*o,4);g.fill();}
  for(const q of[[30,96],[210,96],[30,160],[210,160]]){blok(g,q[0],q[1],20,18,4);g.fill();}
  g.fillStyle='#14161c';g.beginPath();g.arc(130,140,20,0,TAU);g.fill();for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2){g.fillStyle='#fff';g.fillRect(118+i*6,128+j*6,6,6);}
  g.restore();
}

/* ---------- weertekens ---------- */
// zon (of maan bij een nachtrace), wolk, druppel (misschien regen), regen, stort
function weerTeken(q,nacht){
  const wolk=(k,y)=>'<path fill="'+k+'" d="M9 '+(19+y)+'a5 5 0 0 1 .5-10 7 7 0 0 1 13.2-1.2A5.7 5.7 0 0 1 23.5 '+(19+y)+'z"/>',str=(x,y,l,b)=>'<path stroke="#4fb4ff" stroke-width="'+b+'" stroke-linecap="round" d="M'+x+' '+y+'l'+(-l*.35).toFixed(1)+' '+l+'"/>';let t;
  if(q==='zon')t=nacht?'<path fill="#ffe9a8" d="M20.5 20.5A10 10 0 0 1 13 5.5a11 11 0 1 0 13.5 13.5 10 10 0 0 1-6 1.5z"/>':'<g stroke="#ffc928" stroke-width="2.6" stroke-linecap="round">'+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return'<path d="M'+(16+c*10.5).toFixed(1)+' '+(16+s*10.5).toFixed(1)+'L'+(16+c*13.5).toFixed(1)+' '+(16+s*13.5).toFixed(1)+'"/>';}).join('')+'</g><circle cx="16" cy="16" r="7.2" fill="#ffc928"/>';
  else if(q==='wolk')t='<g transform="translate(0 4)">'+(nacht?'':'<circle cx="22" cy="6" r="5.5" fill="#ffc928"/>')+wolk('#e8edf8',0)+'</g>';
  else if(q==='druppel')t=wolk('#dfe5f3',0)+'<path fill="#4fb4ff" d="M16 21.5c2.2 2.9 3.4 4.4 3.4 6a3.4 3.4 0 0 1-6.8 0c0-1.6 1.2-3.1 3.4-6z"/>';
  else if(q==='regen')t=wolk('#c3ccdf',-1)+str(11,22,5,2.2)+str(17,22,5,2.2)+str(23,22,5,2.2);
  else t=wolk('#8794b3',-2)+str(9,20.5,9,2.6)+str(14,20.5,9,2.6)+str(19,20.5,9,2.6)+str(24,20.5,9,2.6);
  return'<svg class="weer" viewBox="0 0 32 32" fill="none" aria-hidden="true">'+t+'</svg>';
}
const weerNaam=(q,nacht)=>({zon:nacht?'Helder':'Zon',wolk:'Wolken',druppel:'Misschien',regen:'Regen',stort:'Stortregen'}[q]);
let weerNu='';
function zetWeer(tekst,q){const s=q+tekst,e=document.getElementById('weer');if(weerNu===s)return;weerNu=s;e.innerHTML=weerTeken(q,R&&R.T.c.sfeer.indexOf('nacht')>=0)+'<span>'+tekst+'</span>';}   // het vak bovenaan tijdens het rijden
const bandRing=b=>'<s class="ring" style="border-color:'+SOORT[b].kleur+'" title="'+SOORT[b].naam+'"></s>';   // een klein bandje in de kleur van de soort
