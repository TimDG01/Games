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
function ploegLak(t){   // het pitteam draagt de kleuren van zijn auto: [pak, tweede kleur]. Heel donkere pakken iets lichter, anders zie je de monteurs niet op het asfalt
  const l=teamLak(t),n=parseInt(l.a.slice(1),16),c=[n>>16,n>>8&255,n&255],h=c[0]*.3+c[1]*.59+c[2]*.11,m=h<66?(66-h)/(255-h):0,a='#'+c.map(v=>('0'+Math.round(v+(255-v)*m).toString(16)).slice(-2)).join('');
  return[a,kleurVer(l.b,a)>170?l.b:kleurVer(l.c,a)>kleurVer(l.b,a)?l.c:l.b];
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
  for(const[x,y,w,h]of WIELEN)for(const z of[-1,1])if(!(o.mist==='veer'&&x>0&&z===(o.kant||1)))wiel(x,y*z,w,h,x>0&&o.stuur||0);   // mist: wat er afgebroken is
  if(o.mist!=='voor'){
  // voorvleugel: hoofdblad, twee kleppen en eindplaten
  g.fillStyle='#0d0e12';g.save();g.translate(-.9,0);vleugelPad(g);g.fill();g.restore();vleugelPad(g);g.fillStyle=v0;g.fill();
  if(!licht){const v=g.createLinearGradient(37,0,50,0);v.addColorStop(0,'rgba(0,0,0,.42)');v.addColorStop(.55,'rgba(0,0,0,.04)');v.addColorStop(1,'rgba(255,255,255,.3)');g.fillStyle=v;g.fill();}
  g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=.75;g.beginPath();for(const z of[-1,1]){g.moveTo(46.4,z*3.6);g.quadraticCurveTo(45.6,z*11,41.6,z*16.6);if(fijn){g.moveTo(43.8,z*3.4);g.quadraticCurveTo(43.2,z*10,39.4,z*16.8);}}g.stroke();
  g.fillStyle=l.c;for(const z of[-1,1]){blok(g,36.6,z*17-.9,9.4,1.8,.8);g.fill();}}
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
  if(o.mist!=='achter'){
  if(!licht){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-42,-12.6,3.4,25.2);}
  g.fillStyle='#0d0e12';blok(g,-50.4,-14.6,10,29.2,1.2);g.fill();
  g.fillStyle=licht?v0:verloop(g,-50,0,-41,0,[tint(v0,-.3),v0,tint(v0,.3)]);g.fillRect(-49.8,-13.4,5,26.8);g.fillStyle=licht?v0:verloop(g,-44,0,-41,0,[tint(v0,-.25),v0]);g.fillRect(-44.2,-13.4,3.2,26.8);
  g.fillStyle=l.c;for(const z of[-1,1]){blok(g,-50.8,z*14-1,10.8,2,.8);g.fill();}
  if(fijn){g.fillStyle=l.b;g.fillRect(-48.4,-7,2.2,14);g.fillStyle='#0d0e12';g.fillRect(-46,-.7,4,1.4);}}
  g.fillStyle='#7a0d0d';blok(g,-51.4,-1.7,1.8,3.4,.6);g.fill();
  if(o.a!==undefined&&!licht&&l.g!=='mat')lichtAuto(g,o.a);
}
/* Een afgebroken stuk van boven gezien, in dezelfde maat als tekenAuto (100 = een auto lang). plat: hoe ver een wiel op zijn kant ligt, k: de lak, m: hoe groot een scherf is */
function tekenBrok(g,b,k,band,plat){
  if(b.soort==='wiel'){const h=3.4+4*plat,o=(r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,0,7.4*r,h*r,0,0,TAU);g.fill();};
    if(plat<.05){g.fillStyle='#14161c';blok(g,-7.2,-3.4,14.4,6.8,2.4);g.fill();g.fillStyle=band;g.fillRect(-5,-3.2,10,1.3);g.fillRect(-5,1.9,10,1.3);}else{o(1,'#14161c');o(.86,band);o(.66,'#14161c');o(.5,'#c9cdd6');o(.16,'#4a4e59');}}
  else if(b.soort==='scherf'){g.fillStyle=b.k?k.a:'#15171c';const m=b.m*3.2;g.beginPath();g.moveTo(-m,-m*.5);g.lineTo(m*.9,-m*.6);g.lineTo(m*.5,m*.6);g.lineTo(-m*.7,m*.4);g.fill();}
  else if(b.soort==='voor'){g.save();g.translate(-44,0);vleugelPad(g);g.fillStyle=k.a;g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=.9;g.stroke();g.fillStyle=k.c;for(const z of[-1,1])g.fillRect(36.6,z*17-.9,9.4,1.8);g.restore();}
  else{g.fillStyle='#0d0e12';g.fillRect(-5,-14.6,10,29.2);g.fillStyle=k.a;g.fillRect(-4.4,-13.4,5,26.8);g.fillRect(1.2,-13.4,3.2,26.8);g.fillStyle=k.c;for(const z of[-1,1])g.fillRect(-5.4,z*14-1,10.8,2);}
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
const HELMPATRONEN=['Golven','Strepen','Scherven','Ster','Helften','Effen','Kroon','Vleugels','Banden'];
/* Van een zelfgekleurde helm bestaat geen foto in helmen.webp. Die maakt Helm3.kiekje hier, zodra het 3D-beeld geladen is; tot dan staat de tekening er. */
const EIGENFOTO={};let kiekWacht=[],kiekt=0;
const helmMist=h=>!!h.eigen&&!licht&&!EIGENFOTO[h.eigen]&&!!window.Helm3&&DRIE.kan();
function naKiekje(h,fn){
  kiekWacht.push([h,fn]);if(kiekt)return;kiekt=1;
  DRIE.laad(()=>setTimeout(()=>{kiekt=0;if(DRIE.r.eigenaar==='race'&&state!=='hub')return;const w=kiekWacht;kiekWacht=[];for(const[q]of w)if(!EIGENFOTO[q.eigen])EIGENFOTO[q.eigen]=Helm3.kiekje(q,HELMMAAT*2);w.forEach(q=>q[1]());},0));
}
function tekenHelm(g,m,h){   // een helm die naar rechts kijkt; m = maat van het vak, h = de kleuren van een rijder
  if(h.eigen&&!licht){
    if(EIGENFOTO[h.eigen]){g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(EIGENFOTO[h.eigen],0,0,m,m);g.restore();return;}
    helmTekening(g,m,h);if(helmMist(h)){const t=g.getTransform();naKiekje(h,()=>{if(!EIGENFOTO[h.eigen])return;g.save();g.setTransform(t);g.clearRect(0,0,m,m);tekenHelm(g,m,h);g.restore();});}return;}
  const i=licht||helmBlad===0?-1:RIJDERS.findIndex(x=>x.h0===h);if(i<0){helmTekening(g,m,h);return;}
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
  const r4=h[4]||c;
  if(p===4){const lijn=d=>()=>{g.moveTo(100,66+d);g.bezierCurveTo(66,70+d,50,46+d,34,43+d);g.quadraticCurveTo(16,37+d,0,40+d);g.lineTo(0,100);g.lineTo(100,100);};vlak(c,lijn(0));vlak(b,lijn(3.4));}
  if(p===5){const kin=d=>()=>{g.moveTo(100,78+d);g.quadraticCurveTo(44,80+d,0,56+d);g.lineTo(0,100);g.lineTo(100,100);};vlak(c,kin(0));vlak(b,kin(3.2));hoeken(r4,36,37,0,29,0,33,36,41);hoeken(c,36,43,0,35.5,0,39.5,36,47);}
  if(p===6){const kap=d=>()=>{g.moveTo(100,26+d);g.quadraticCurveTo(50,16+d,0,32+d);g.lineTo(0,0);g.lineTo(100,0);};vlak(c,kap(5.5));vlak(a,kap(2));vlak(b,kap(0));hoeken(r4,36,46,18,45,0,48,0,62,18,60,34,72,42,100,56,100,48,66);hoeken(b,30,52,18,51,0,54,0,58,18,56,32,60);}
  if(p===7){[[10,18,b],[24,32,c],[38,47,b],[53,62,c]].forEach((q,i)=>hoeken(q[2],36,38+i*3,18,(q[0]+30)/2-3+i*3,0,q[0],0,q[1],18,(q[1]+34)/2+i*3,36,41+i*3));hoeken(c,40,54,54,66,100,72,100,100,42,100);hoeken(b,44,60,55,69,100,75,100,100,48,100);}
  if(p===8){for(const[d,k]of[[0,r4],[6,b],[12,c],[18,a]])vlak(k,()=>{g.moveTo(100,24+d*.9);g.bezierCurveTo(60,16+d*.9,40,22+d,0,32+d);g.lineTo(0,100);g.lineTo(100,100);});for(const[d,k]of[[0,c],[3,b]])vlak(k,()=>{g.moveTo(100,78+d);g.quadraticCurveTo(44,82+d,0,68+d);g.lineTo(0,100);g.lineTo(100,100);});}
  if(p===3){hoeken(b,100,20,70,16,46,18,34,32,30,56,48,66,72,72,100,74,100,100,0,100,0,66,24,68,24,34,38,13,70,10,100,14);for(const[r,k]of[[14,c],[12.4,a],[11.2,b]])vlak(k,()=>g.arc(17,45,r,0,TAU));vlak(c,()=>{for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,r=i%2?3.8:9;g.lineTo(17+Math.cos(t)*r,45+Math.sin(t)*r);}});}
  if(!licht){let v=g.createRadialGradient(42,24,4,50,50,54);v.addColorStop(0,'rgba(255,255,255,.65)');v.addColorStop(.35,'rgba(255,255,255,.08)');v.addColorStop(.7,'rgba(0,0,0,.06)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,100,100);}
  g.strokeStyle='#0a0c12';g.lineWidth=5;g.beginPath();g.moveTo(8,75);g.quadraticCurveTo(48,87,92,91);g.stroke();
  // vizier van het draaipunt tot vooraan, met een strook bovenaan
  const glas=()=>{g.beginPath();g.moveTo(34,38);g.lineTo(90,39.5);g.lineTo(93.5,61);g.quadraticCurveTo(66,65,54,56);g.quadraticCurveTo(46,49,34,47);g.closePath();};
  glas();g.fillStyle=verloop(g,55,38,80,64,['#5f7fa3','#1b2434','#0a0e18']);g.fill();g.save();g.clip();hoeken(r4,30,36,100,36,100,45.5,30,44);g.restore();glas();g.strokeStyle='#0a0c12';g.lineWidth=2.4;g.stroke();
  if(!licht){g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(62,48);g.lineTo(76,48.5);g.lineTo(74,53);g.lineTo(61,52);g.fill();}
  g.restore();
  vlak('#0a0c12',()=>g.arc(36,42.5,6,0,TAU));vlak('#b9c0cc',()=>g.arc(36,42.5,2.6,0,TAU));   // draaipunt
  hoeken('#0a0c12',74,69,87,70,87,73,75,72);hoeken('#0a0c12',60,14,67,17.5,66,19.5,59,16);   // luchtgaten
  g.restore();
}

/* In de mooie modus zijn onderdelen, koffers en banden foto's van de 3D-modellen in deel.js, gemaakt met tools/racebaas-delen.js.
   delen.webp: eerst DELEN op volgorde, dan elke koffer dicht en open. banden.webp: de banden op volgorde van BANDBLAD. boosts.webp: de boosts op volgorde van BOOSTS. Klassiek houdt de lichte tekeningen. */
const DEELB=320,DEELH=200,DEELRIJ=8,BANDBLAD=['Z','M','H','I','W'],KOFFERBLAD=['brons','zilver','goud','kampioen'];let deelBlad=licht?0:null,deelWacht=[],boostBlad=licht?0:null,boostWacht=[];   // null: nog aan het laden, 0: tekenen
const fotoAdres=f=>f+'?v='+(typeof SITE_VERSION==='undefined'?'':SITE_VERSION);
if(!licht){const f=new Image(),af=q=>{deelBlad=q;const w=deelWacht;deelWacht=[];w.forEach(z=>z());};f.onload=()=>af(f);f.onerror=()=>af(0);f.src=fotoAdres('delen.webp');
  const q=new Image(),ok=z=>{boostBlad=z;const w=boostWacht;boostWacht=[];w.forEach(z=>z());};q.onload=()=>ok(q);q.onerror=()=>ok(0);q.src=fotoAdres('boosts.webp');new Image().src=fotoAdres('banden.webp');}
const isBoost=x=>!!x&&x.soort==='boost';
function metFoto(x,fn){fn();if(isBoost(x)){if(boostBlad===null)boostWacht.push(fn);return;}if(x&&x.soort==='rijder'&&x.h.eigen){if(helmMist(x.h))naKiekje(x.h,fn);return;}if(x&&x.soort==='rijder'?!licht&&helmBlad===null:deelBlad===null)(x&&x.soort==='rijder'?helmWacht:deelWacht).push(fn);}   // tekent nu, en nog eens als de foto's er zijn
function deelFoto(g,i,x,y,w,h,sx,sb){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(deelBlad,i%DEELRIJ*DEELB+(sx||0),Math.floor(i/DEELRIJ)*DEELH,sb||DEELB,DEELH,x,y,w,h);}
/* Onderdelen in een vak van 160 bij 100. v: welke uitvoering, k: kleur van de graad. Mooi: de foto. Klassiek: een lichte tekening van hetzelfde ontwerp (kleuren en vorm uit deel.js). */
function tekenDeel(g,slot,v,k){
  if(deelBlad!==0){if(deelBlad)deelFoto(g,DELEN.findIndex(d=>d.id===slot+v),0,0,160,100);return;}
  const o=window.Deel3?Deel3.ontwerp(slot,v):{k,b:'#fff',n:3,vorm:'recht'},K=o.k,met='#9aa3b5',lm='#c9d0dd',zw='#3b404e',dk='#14161c',or='#e8762b',gd='#f0b02c';
  const vak=(kl2,x,y,w,h,r)=>{g.fillStyle=kl2;blok(g,x,y,w,h,r);g.fill();},rond=(kl2,x,y,r)=>{g.fillStyle=kl2;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();},vorm=(kl2,...p)=>{g.fillStyle=kl2;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
  const lijn=(kl2,d,...p)=>{g.strokeStyle=kl2;g.lineWidth=d;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);if(p.length===8)g.bezierCurveTo(...p.slice(2));else if(p.length===6)g.quadraticCurveTo(...p.slice(2));else for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();};
  const bliksem=(x,y,z,kl2)=>vorm(kl2||'#ffe14a',x+2*z,y-9*z,x-6*z,y+2*z,x-1*z,y+2*z,x-3*z,y+9*z,x+6*z,y-2*z,x+1*z,y-2*z);
  if(slot==='motor'){
    const uit={staal:lm,titaan:'#c79a55',koper:'#d87a45',gloei:'#ff5a14'}[o.uit]||lm;
    if(o.top==='kelken')for(let i=0;i<4;i++){vak(lm,44+i*19,14,9,24,2);vak(lm,40+i*19,10,17,6,3);}
    if(o.top==='dom'){g.fillStyle=zw;g.beginPath();g.ellipse(80,28,46,17,0,0,TAU);g.fill();vak(lm,120,16,8,24,3);vak(K,58,24,40,4,2);}
    if(o.top==='dubbel'){vak(zw,36,12,72,24,11);rond(K,96,24,13);rond(dk,96,24,9);rond(K,118,24,13);rond(dk,118,24,9);}
    if(o.top==='hap'){vorm(zw,40,34,92,28,134,6,146,20,104,40,40,40);vorm(gd,132,5,137,5,149,20,144,22);}
    vak(met,30,36,98,48,7);vak(o.dop==='zwart'?dk:K,32,34,94,15,4);if(o.gloed)vak('#ff5a14',40,40,78,3,1);for(let i=0;i<3;i++)vak(dk,45+i*28,30,10,8,2);
    for(let i=0;i<3;i++)lijn(uit,8,48+i*25,54,58+i*25,82,30+i*22,80);if(o.water)lijn('#2f6fe0',7,130,62,156,34,122,14);
    rond(zw,133,64,15);rond(o.rijk?gd:met,133,64,8);lijn(or,4,140,78,152,84,146,92);
  }
  if(slot==='batterij'){
    vak(zw,22,46,112,38,6);vak(dk,18,52,120,5,2);vak(K,32,62,72,15,3);bliksem(118,69,.8);for(let i=0;i<3;i++)lijn(or,4,134,62+i*7,150,62+i*7,146,88);
    if(v===0){vak('#c8703c',90,20,34,26,4);for(let i=0;i<4;i++)vak('#8a4826',94+i*8,20,3,26);vak(met,86,17,5,32,2);vak(met,123,17,5,32,2);}
    if(v===1){vak(K,24,28,108,20,6);for(let i=0;i<8;i++)vak(dk,34+i*8,20,4,18,1);}
    if(v===2)for(const x of[34,84]){vak(K,x,14,36,34,9);vak(lm,x,22,36,3);vak(lm,x,40,36,3);bliksem(x+18,32,.7);vak(dk,x+13,8,10,7,2);}
    if(v===3){vak(K,34,20,88,22,5);for(let i=0;i<6;i++)vak(lm,42+i*13.5,18,4,26,1);vak(dk,24,18,14,26,7);vak(dk,118,18,14,26,7);}
    if(v===4){vak(met,42,36,12,12,2);vak(met,82,36,12,12,2);vorm('#e0312b',40,30,84,12,88,20,46,40);vorm(dk,80,30,124,12,128,20,86,40);lijn('#e0312b',5,86,16,120,6,140,40);}
    if(v===5){rond(dk,56,30,20);for(let i=0;i<6;i++){const a=i/6*TAU;vorm(K,56+Math.cos(a)*4,30+Math.sin(a)*4,56+Math.cos(a)*17,30+Math.sin(a)*17,56+Math.cos(a+.6)*16,30+Math.sin(a+.6)*16);}rond(lm,56,30,4);vorm(zw,88,36,132,16,132,46,88,46);vak(K,130,14,5,34,2);}
    if(v===6){vorm(lm,78,4,108,12,104,34,78,48,52,34,48,12);vorm(K,78,9,103,15,100,32,78,43,56,32,53,15);bliksem(78,26,1.2);for(const x of[18,126])vak(K,x,42,12,44,3);}
    if(v===7){for(const x of[24,82]){vak(gd,x,30,50,18,4);vak('#a87510',x+6,36,38,5,2);}lijn(or,6,50,30,80,4,108,30);}
  }
  if(slot==='voor'){
    const y=o.meeuw?-22:0,bl=(kl2,q,h)=>{for(const s of[-1,1]){g.fillStyle=kl2;g.beginPath();g.moveTo(80+s*8,q+2);g.quadraticCurveTo(80+s*36,q+2+y,80+s*68,q-6);g.lineTo(80+s*68,q-6+h);g.quadraticCurveTo(80+s*36,q+h+6+y,80+s*8,q+h+4);g.fill();}};
    for(let i=o.n-1;i>=0;i--)bl(i===o.n-1&&(o.bek||o.rijk)?gd:i?K:o.n>2?zw:K,58-i*(o.n>3?8:o.n>2?10:12),o.n>3?6:8);
    g.fillStyle=zw;g.beginPath();g.moveTo(12,66);g.quadraticCurveTo(80,82+y*.5,148,66);g.lineTo(148,73);g.quadraticCurveTo(80,93+y*.5,12,73);g.fill();
    for(const x of[7,146])vak(o.rijk?dk:K,x,o.bek||o.rijk?30:42,7,o.bek||o.rijk?48:36,3);
    const b=13*(o.neus||1);g.fillStyle=o.rijk?dk:K;g.beginPath();g.moveTo(80-b-3,8);g.lineTo(80+b+3,8);g.lineTo(80+b*.8,68);g.quadraticCurveTo(80,82,80-b*.8,68);g.fill();vorm(o.b,75,8,85,8,83,60,77,60);rond(dk,80,66,3);
  }
  if(slot==='achter'){
    const lep=o.vorm==='lepel',bl=(kl2,q,h)=>{g.fillStyle=kl2;g.beginPath();g.moveTo(18,q);g.quadraticCurveTo(80,q+(lep?14:0),142,q);g.lineTo(142,q+h);g.quadraticCurveTo(80,q+h+(lep?14:0),18,q+h);g.fill();},q0=o.hoog?8:14;
    for(const x of o.n>2||o.balk?[70,86]:[78])vak(met,x,34,5,52,1);bl(zw,q0+(o.n>1?o.n*9+3:15),6);for(let i=1;i<o.n;i++)bl(o.rijk?gd:zw,q0+i*10+3,7);bl(o.rijk?dk:K,q0,o.smal?8:11);vak(o.rijk?gd:o.b,48,q0+(lep?10:3),64,3,1);
    bl(zw,60,4);if(o.balk)bl(zw,67,4);for(const x of[10,142]){vak(o.rijk?dk:K,x,q0-4,8,lep?56:54,3);vak(o.rijk?dk:K,x+1,56,6,28,2);vak(o.rijk?gd:'#fff',x===10?10:148,30,2,26);}vak(zw,64,82,32,7,2);vak('#ff3b1c',77,72,6,10,1);
  }
  if(slot==='bak'){
    const bont=['#e23b3b','#ff8a1f','#ffd21e','#35b558','#2d8cff','#6a4be0','#e85ad0'],h=66/o.n;if(o.huis)vak(o.klok?'#5a430f':zw,34,10,96,70,8);vak(met,24,80,112,11,5);vak(K,56,82,48,7,2);vak(lm,63,6,7,76,2);vak(lm,103,4,7,78,2);vak(dk,38,10,6,72,2);
    for(let i=0;i<o.n;i++){const t=i/(o.n-1),r=28-12*t,q=42-r,y=78-h*(i+.9),d=h*.62,kl2=o.bont?bont[i]:o.klok&&i%2?gd:i===1||i===o.n-2?K:lm;for(const[x,s,f]of[[66,r,kl2],[107,q,o.klok&&!(i%2)?gd:met]]){vak(f,x-s,y,s*2,d,2);g.fillStyle='rgba(0,0,0,.35)';for(let z=x-s+3;z<x+s-2;z+=5)g.fillRect(z,y,1.6,d);}}
  }
  if(slot==='rem'){
    const c=o.heet?'#ff7a1a':'#6b7180';if(o.koker){g.strokeStyle=o.rijk?gd:K;g.lineWidth=4;g.beginPath();g.arc(74,50,45,1.9,4.4);g.stroke();vak(zw,14,14,20,16,3);}
    rond(c,74,50,39);rond(o.heet?'#d8480c':'#565c6a',74,50,33);g.fillStyle=dk;for(let i=0;i<24;i++){const a=i/24*TAU;g.beginPath();g.arc(74+Math.cos(a)*36,50+Math.sin(a)*36,1.5,0,TAU);g.fill();}
    if(o.klauw||o.rijk)for(let i=0;i<10;i++){const a=i/10*TAU;lijn(dk,1.6,74+Math.cos(a)*22,50+Math.sin(a)*22,74+Math.cos(a+.25)*31,50+Math.sin(a+.25)*31);}
    rond(o.rijk?gd:lm,74,50,18);rond(zw,74,50,9);rond('#e0312b',74,50,4);
    g.fillStyle=o.rijk?gd:K;g.beginPath();g.arc(74,50,47,-.62,.62);g.arc(74,50,25,.58,-.58,true);g.closePath();g.fill();for(let i=0;i<o.z/2;i++){const a=(i/(o.z/2-1)-.5)*.8;rond(lm,74+Math.cos(a)*36,50+Math.sin(a)*36,3.6);}
  }
  if(slot==='veer'){
    vak(zw,14,12,16,74,4);vak(K,17,46,10,22,2);vak(o.rijk?gd:met,126,28,11,54,4);vak(lm,137,46,10,18,2);rond('#e0312b',149,55,4);
    lijn(met,4.5,28,32,128,38);lijn(met,4.5,28,44,128,40);lijn(met,4.5,28,66,128,74);lijn(met,4.5,28,80,128,76);lijn(K,5,126,72,72,30);if(o.zweef)vak(K,44,30,70,4,2);
    const schok=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);vak(lm,-l/2-6,-3,l+12,6,2);rond(lm,-l/2-6,0,5);rond(lm,l/2+6,0,5);vak(dk,-l/2,-11,4,22,1);vak(dk,l/2-4,-11,4,22,1);for(let i=0;i<o.n;i++)lijn(o.rijk?gd:K,l/o.n*.5,-l/2+7+i*(l-14)/(o.n-1)-1,-9,-l/2+7+i*(l-14)/(o.n-1)+1,9);g.restore();};
    if(o.lang)schok(60,48,-1.2,66);else{if(o.twee)schok(80,14,.06,46);schok(68,20,.06,46);}
  }
}
/* De bekers in de prijzenkast (teampagina), in een vak van 100 bij 125. Mooi: prijzen.webp, foto's van beker() in deel.js. Klassiek: een lichte tekening van dezelfde beker. */
const PRIJSB=240,PRIJSH=300,PRIJZEN=[
  {id:'beker-r1',soort:'beker',k:'rijder',top:1,c:'#e2a21c',naam:'Wereldkampioen',waar:'Beste rijder in de topklasse',n:()=>B.topRtitels},{id:'beker-t1',soort:'beker',k:'team',top:1,c:'#e2a21c',naam:'Constructeurstitel',waar:'Beste team in de topklasse',n:()=>B.topTitels},
  {id:'beker-r0',soort:'beker',k:'rijder',top:0,c:'#8fa3c8',naam:'Rijderstitel',waar:'Beste rijder in een lagere klasse',n:()=>B.rtitels-B.topRtitels},{id:'beker-t0',soort:'beker',k:'team',top:0,c:'#8fa3c8',naam:'Constructeurstitel',waar:'Beste team in een lagere klasse',n:()=>B.titels-B.topTitels}];
let prijsBlad=licht?0:null,prijsWacht=[];
if(!licht){const f=new Image(),ok=z=>{prijsBlad=z;const w=prijsWacht;prijsWacht=[];w.forEach(q=>q());};f.onload=()=>ok(f);f.onerror=()=>ok(0);f.src=fotoAdres('prijzen.webp');}
function bekerDoek(x,b){   // een los plaatje van b breed
  const c=doek(b*2,b*2.5),g=c.getContext('2d');c.className='beker';c.style.width=b+'px';c.style.height=b*1.25+'px';const t=()=>{g.setTransform(b/50,0,0,b/50,0,0);tekenBeker(g,x);};t();if(prijsBlad===null)prijsWacht.push(t);return c;
}
function tekenBeker(g,x){
  if(prijsBlad!==0){if(prijsBlad){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(prijsBlad,PRIJZEN.indexOf(x)*PRIJSB,0,PRIJSB,PRIJSH,0,0,100,125);}return;}
  const m=x.top?'#f0b02c':'#c3ccd9',d=x.top?'#b97d10':'#8791a5',e=x.top?'#fff0bd':'#f0b02c',dk='#14161c',vak=(k,a,b,w,h,r)=>{g.fillStyle=k;blok(g,a,b,w,h,r||0);g.fill();},vorm=(k,p)=>{g.fillStyle=k;g.beginPath();p();g.closePath();g.fill();};
  vak(dk,24,108,52,14,3);vak('#2b2f3b',29,99,42,10,2);vak(m,24,112,52,2);vak(m,41,115,18,4,1);
  if(x.k==='rijder'){
    g.strokeStyle=d;g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.moveTo(50+s*24,20);g.bezierCurveTo(50+s*46,8,50+s*46,46,50+s*18,53);g.stroke();}
    vorm(m,()=>{g.moveTo(32,99);g.quadraticCurveTo(46,94,46,80);g.lineTo(54,80);g.quadraticCurveTo(54,94,68,99);});vak(e,43,77,14,5,2);
    vorm(m,()=>{g.moveTo(22,8);g.lineTo(78,8);g.bezierCurveTo(76,50,68,72,54,78);g.lineTo(46,78);g.bezierCurveTo(32,72,24,50,22,8);});vorm(d,()=>{g.moveTo(64,8);g.lineTo(78,8);g.bezierCurveTo(76,50,68,72,54,78);g.bezierCurveTo(62,64,65,40,64,8);});vak(e,20,5,60,5,2);
    vorm(e,()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?5:12;g.lineTo(48+Math.cos(a)*r,34+Math.sin(a)*r);}});
  }else{
    for(const s of[-1,1])for(let i=0;i<3;i++)vorm(i%2?e:i?d:m,()=>{g.moveTo(50+s*4,86);g.quadraticCurveTo(50+s*(30-i*4),80-i*3,50+s*(47-i*4),14+i*13);g.quadraticCurveTo(50+s*(26-i*3),56,50+s*4,72);});
    vorm(m,()=>{g.moveTo(32,99);g.quadraticCurveTo(45,94,45,80);g.lineTo(55,80);g.quadraticCurveTo(55,94,68,99);});
    g.strokeStyle=d;g.lineWidth=11;g.beginPath();g.arc(50,46,27,0,TAU);g.stroke();g.strokeStyle=m;g.lineWidth=7;g.beginPath();g.arc(50,46,27,0,TAU);g.stroke();g.strokeStyle=e;g.lineWidth=3.5;for(let i=0;i<7;i++){const a=i/7*TAU-Math.PI/2;g.beginPath();g.moveTo(50,46);g.lineTo(50+Math.cos(a)*22,46+Math.sin(a)*22);g.stroke();}
    g.fillStyle=m;g.beginPath();g.arc(50,46,8,0,TAU);g.fill();g.fillStyle=e;g.beginPath();g.arc(50,46,4,0,TAU);g.fill();
  }
}
/* Een boost in een vak van 160 bij 100. Mooi: de foto van het 3D-model. Klassiek: een lichte tekening van hetzelfde ding. */
function tekenBoost(g,b){
  if(boostBlad!==0){if(boostBlad){const i=Object.keys(BOOSTS).indexOf(b);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(boostBlad,i%4*DEELB,(i>>2)*DEELH,DEELB,DEELH,0,0,160,100);}return;}
  const K=BOOSTS[b].c,wit='#f4f6fa',dk='#14161c',gr='#9aa3b5',lm='#c9d0dd',gd='#f0b02c',rood='#d8382c',blauw='#2f7bff';
  const vak=(k,x,y,w,h,r)=>{g.fillStyle=k;blok(g,x,y,w,h,r||0);g.fill();},rond=(k,x,y,r)=>{g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();},vorm=(k,...p)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();},ei=(k,x,y,a,c)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,a,c,0,0,TAU);g.fill();};
  const lijn=(k,d,...p)=>{g.strokeStyle=k;g.lineWidth=d;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);if(p.length===8)g.bezierCurveTo(...p.slice(2));else for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();},bliksem=(k,x,y,z)=>vorm(k,x+2*z,y-9*z,x-6*z,y+2*z,x-1*z,y+2*z,x-3*z,y+9*z,x+6*z,y-2*z,x+1*z,y-2*z);
  g.save();
  if(b==='snel'){g.translate(80,50);g.rotate(1.02);g.scale(1.05,1.05);vorm('#ff8a1f',-8,30,8,30,0,56);vorm('#ffe14a',-4,30,4,30,0,44);vorm(K,-11,2,-28,24,-28,36,-10,28);vorm(K,11,2,28,24,28,36,10,28);vak(gr,-8,26,16,6,1);g.fillStyle=wit;g.beginPath();g.moveTo(-11,28);g.quadraticCurveTo(-19,-8,0,-46);g.quadraticCurveTo(19,-8,11,28);g.fill();g.fillStyle=K;g.beginPath();g.moveTo(-9.4,-24);g.quadraticCurveTo(-5,-38,0,-46);g.quadraticCurveTo(5,-38,9.4,-24);g.fill();vak(K,-13,14,26,7);rond(gr,0,-6,7.5);rond(blauw,0,-6,5);}
  if(b==='bocht'){for(let i=0;i<8;i++){const p=a=>[80-Math.cos(a)*72,64+Math.sin(a)*20],q=a=>[80-Math.cos(a)*58,60+Math.sin(a)*14];const a=.1+i*.368,c=a+.368;vorm(i%2?wit:rood,...p(a),...p(c),...q(c),...q(a));}
    ei('#9c1030',80,36,31,13);vorm(gd,46,72,40,24,56,46,66,16,80,44,94,16,104,46,120,24,114,72);vak('#c98a14',45,62,70,12,3);for(const[x,y]of[[40,22],[66,13],[94,13],[120,22]])rond(lm,x,y,4.6);for(let i=0;i<5;i++)rond(i%2?blauw:rood,54+i*13,68,3.6);ei(rood,80,55,4,6);}
  if(b==='tempo'){ei(gr,76,84,50,11);ei(dk,76,82,33,6);g.strokeStyle=K;g.lineWidth=8;g.beginPath();g.arc(108,54,14,-1.4,1.5);g.stroke();g.fillStyle=K;g.beginPath();g.moveTo(44,32);g.lineTo(108,32);g.lineTo(103,80);g.quadraticCurveTo(76,90,49,80);g.closePath();g.fill();ei('#c95d0c',76,32,32,7);ei('#3a1a0c',76,33,27,5);bliksem(wit,76,60,1.7);for(const x of[62,78,94])lijn('#dfe5f0',3.5,x,22,x-8,15,x+8,10,x,3);}
  if(b==='inhalen'){lijn('#7a4a2c',4,80,16,50,-2,22,4,18,46);lijn('#7a4a2c',4,80,16,110,-2,138,4,142,46);rond(K,54,8,5);rond(K,106,8,5);vorm(wit,46,40,114,40,107,52,104,53,98,66,95,67,84,96,80,97,65,72,62,71,55,56,52,55);vorm('#d5cdb8',84,40,114,40,107,52,104,53,98,66,95,67,84,96);g.fillStyle='#b08a60';g.beginPath();g.moveTo(42,38);g.quadraticCurveTo(44,18,62,20);g.quadraticCurveTo(80,30,98,20);g.quadraticCurveTo(116,18,118,38);g.quadraticCurveTo(98,46,80,42);g.quadraticCurveTo(62,46,42,38);g.fill();rond(gd,80,27,6);rond(dk,80,27,3);}
  if(b==='verdedigen'){vak(gr,14,84,132,9,2);vak('#b9b3a6',18,20,124,65);for(let y=0;y<4;y++)for(let i=0;i<6;i++){const x=20+i*25-(y%2?12.5:0),a=Math.max(20,x),c=Math.min(140,x+23);if(c-a>3)vak(['#a5402a','#8e3422','#b65238'][(i*2+y)%3],a,22+y*15.5,c-a,13.5,1.5);}for(let i=0;i<8;i++)vak(i%2?wit:rood,14+i*16.5,10,16.5,10);
    for(const[z,k]of[[1,wit],[.82,K]]){g.save();g.translate(80,53);g.scale(z,z);g.fillStyle=k;g.beginPath();g.moveTo(0,-27);g.quadraticCurveTo(12,-20,23,-20);g.quadraticCurveTo(24,12,0,28);g.quadraticCurveTo(-24,12,-23,-20);g.quadraticCurveTo(-12,-20,0,-27);g.fill();g.restore();}vak(wit,77,37,6,30);vak(wit,68,46,24,6);}
  if(b==='banden'){rond('#6a7182',100,44,41);rond('#17181b',100,44,39.5);g.strokeStyle='#ffd21e';g.lineWidth=6;for(const a of[-2.5,.64]){g.beginPath();g.arc(100,44,31,a,a+2.1);g.stroke();}rond('#3b404e',100,44,23);rond('#ffd21e',100,44,15);g.fillStyle='#1a1503';g.font='800 21px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('M',100,45.5);
    g.fillStyle='#d9ffe8';g.beginPath();g.moveTo(26,52);g.quadraticCurveTo(34,40,44,40);g.quadraticCurveTo(50,38,51,30);g.quadraticCurveTo(58,40,64,42);g.quadraticCurveTo(74,44,78,52);g.fill();vak(lm,22,50,60,8,2);vak(dk,18,56,68,38,7);vak(K,18,62,68,25);vak(wit,18,64,68,2);vak(wit,18,83,68,2);g.fillStyle=wit;g.font='800 13px Outfit,Arial,sans-serif';g.fillText('BALSEM',52,75.5);}
  if(b==='pit'){vak(dk,30,12,14,34,6);vak(K,40,10,58,38,8);vorm(lm,98,12,112,20,112,38,98,46);vak(gr,110,22,12,14);vak('#5b6476',120,14,24,30,4);for(let i=0;i<3;i++)vak(dk,123,18+i*9,18,2.5);vak(wit,50,26,36,5,2);lijn('#ffc814',6,72,90,66,102,40,98,20,88);vak(dk,62,46,22,44,5);vak(K,60,84,26,7,3);vorm('#2b2e38',18,52,58,46,64,80,18,78);vak(K,10,50,10,30,2);for(let i=0;i<4;i++)vak('#3a3e4b',56,49+i*8.6,34,8,4);vak('#3a3e4b',50,44,30,8,4);}
  if(b==='modus'){vak(lm,68,3,24,10,3);vak(gd,52,10,56,22,6);vak(K,52,28,56,56);vak(dk,52,80,56,14,5);vak(dk,76,14,8,14);vak(dk,73,17,14,8);vak(dk,52,28,56,3);bliksem('#ffe14a',80,56,2.5);lijn('#8fe4ff',3.5,44,18,30,30,38,42,22,54,32,68,24,80);lijn('#8fe4ff',3.5,116,22,130,32,122,46,138,56,126,70,134,82);}
  g.restore();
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
const bandStijl=b=>licht?'background-image:'+bandPlaat(b):'background-image:url('+fotoAdres('banden.webp')+');background-size:500% 100%;background-position:'+BANDBLAD.indexOf(b)*25+'% 0';
const bandHtml=b=>'<div class="band" style="'+bandStijl(b)+'" role="img" aria-label="'+SOORT[b].naam+'"></div>';
const PLAAT={};
function kaartGrond(g,k){   // achtergrond van een kaartplaatje van 160 bij 100
  if(licht){g.fillStyle='#1a2240';g.fillRect(0,0,160,100);g.fillStyle=k;g.fillRect(0,96,160,4);return;}
  const v=g.createRadialGradient(80,42,8,80,50,105);v.addColorStop(0,tint(k,-.35));v.addColorStop(1,'#0d1224');g.fillStyle=v;g.fillRect(0,0,160,100);g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=7;for(let i=-3;i<8;i++){g.beginPath();g.moveTo(i*26,100);g.lineTo(i*26+50,0);g.stroke();}
}
function boostPlaat(x,w){const s=x.id+'|'+w;if(PLAAT[s])return PLAAT[s];const c=doek(w,w*.625),g=c.getContext('2d');g.scale(w/160,w/160);kaartGrond(g,x.c);g.translate(6.4,4);g.scale(.92,.9);tekenBoost(g,x.b);if(boostBlad!==null)PLAAT[s]=c;return c;}
function plaat(x,w){
  if(isBoost(x))return boostPlaat(x,w);   // kaartplaatje van een onderdeel of rijder, bewaard per maat
  const s=x.id+'|'+w+(x.h&&x.h.eigen||'');if(PLAAT[s])return PLAAT[s];const wacht=x.soort==='rijder'?!licht&&(x.h.eigen?helmMist(x.h):helmBlad===null):deelBlad===null;const c=doek(w,w*.625),g=c.getContext('2d');g.scale(w/160,w/160);const k=GRAAD[x.graad].c;
  kaartGrond(g,k);
  if(x.soort==='rijder'){g.translate(32,4);tekenHelm(g,96,x.h);}else tekenDeel(g,x.slot,+x.id.slice(-1),k);
  if(!wacht)PLAAT[s]=c;return c;
}
const zetPlaat=(c,x)=>{metFoto(x,()=>c.getContext('2d').drawImage(plaat(x,c.width),0,0));return c;};
function tekenKoffer(g,w,h,soort,o){   // o: 0 dicht, 1 open
  if(deelBlad!==0){g.clearRect(0,0,w,h);if(!deelBlad)return;const i=DELEN.length+KOFFERBLAD.indexOf(soort)*2;g.save();
    if(o<1){g.globalAlpha=1-o;deelFoto(g,i,0,0,w,h,30,260);}if(o>0){g.globalAlpha=o;deelFoto(g,i+1,0,0,w,h,30,260);}g.restore();return;}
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
