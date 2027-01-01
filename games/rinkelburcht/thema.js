// De thema's van Rinkelburcht: kleuren van de kast, het patroon op de wanden en het landschap erachter. Beide lay-outs gebruiken dezelfde tekeningen.
// Een thema toevoegen = een regel in LIJST met een functie in PLEK. prijs: in kroontjes.
const THEMA=(function(){
const T={},TAU=Math.PI*2;
T.LIJST=[
  {id:'burcht',naam:'De burcht',prijs:0,kast:'#c8402c',kast2:'#7e1e18',tafel:['#1b2f6e','#3659b4'],schuif:['#e8541c','#ff9a2a'],rand:'#f6c24a',bord:['#3a1a5e','#8a2c5a'],lamp:[1,.72,.3],patroon:'baksteen',licht:'#fff0d8',mist:'#503040'},
  {id:'kermis',naam:'Kermis',prijs:20,kast:'#c5232c',kast2:'#8c1420',tafel:['#123a6b','#1f74b0'],schuif:['#f06a1e','#ffa12e'],rand:'#f0b440',bord:['#4a1450','#b02c48'],lamp:[1,.72,.3],patroon:'plank',licht:'#fff0d8',mist:'#402030'},
  {id:'piraten',naam:'Piraten',prijs:35,kast:'#8a5228',kast2:'#54300f',tafel:['#0e4a58','#1b8a92'],schuif:['#5d3212','#8d5422'],rand:'#e3b04a',bord:['#12263c','#2b5066'],lamp:[1,.62,.22],patroon:'plank',licht:'#ffe6c0',mist:'#23303c'},
  {id:'jungle',naam:'Jungle',prijs:50,kast:'#6f7f52',kast2:'#3f4f2e',tafel:['#5c3a1e','#94622e'],schuif:['#2f7a34','#57ab40'],rand:'#e8c65a',bord:['#123f24','#2c7a3a'],lamp:[1,.85,.35],patroon:'steen',licht:'#fff6d0',mist:'#24402a'},
  {id:'zee',naam:'Onder water',prijs:80,kast:'#1c8f9e',kast2:'#0c5068',tafel:['#c69a58','#edd093'],schuif:['#d8506c','#ff8a7a'],rand:'#ffe3b0',bord:['#0b3a72','#1b7fb4'],lamp:[.5,.95,1],patroon:'schub',licht:'#dff6ff',mist:'#103a58'},
  {id:'winter',naam:'Winter',prijs:120,kast:'#5f9fd2',kast2:'#2f6296',tafel:['#2a5a94','#7fbfe8'],schuif:['#b8202e','#e0484e'],rand:'#f4fbff',bord:['#173a6c','#4f93c8'],lamp:[1,.9,.65],patroon:'ijs',licht:'#f2f8ff',mist:'#34507a'},
];
T.van=id=>T.LIJST.filter(t=>t.id===id)[0]||T.LIJST[0];
const zaad=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rond=(g,x,y,r,k)=>{g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
const vorm=(g,k,p)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
const verloop=(g,w,h,k)=>{const a=g.createLinearGradient(0,0,0,h);k.forEach((c,i)=>a.addColorStop(i/(k.length-1),c));g.fillStyle=a;g.fillRect(0,0,w,h);};
/* ---------- patroon op de wanden van de kast, een tegel van n bij n ---------- */
T.patroon=(g,n,t)=>{
  const r=zaad(7);g.fillStyle=t.kast;g.fillRect(0,0,n,n);
  if(t.patroon==='plank'){for(let i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)';g.fillRect(0,i*n/4,n,n/4);g.fillStyle=t.kast2;g.fillRect(0,i*n/4,n,n/50);g.fillRect((i%2?.3:.75)*n,i*n/4,n/60,n/4);
    g.strokeStyle='rgba(0,0,0,.1)';g.lineWidth=n/130;for(let j=0;j<3;j++){const y=(i+.25+j*.25)*n/4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(n*.3,y+n*.02*(r()-.5),n*.6,y+n*.03*(r()-.5),n,y);g.stroke();}rond(g,(i%2?.27:.72)*n,(i+.5)*n/4,n/90,t.rand);}}
  else if(t.patroon==='baksteen'){for(let i=0;i<8;i++)for(let j=-1;j<5;j++){const x=(j*.25+(i%2)*.125)*n,y=i*n/8;g.fillStyle=t.kast2;g.fillRect(x,y,n/4,n/8);g.fillStyle=['#c8402c','#b93624','#d54c34','#c23c2a'][(i*3+j*5+8)%4];g.fillRect(x+n*.006,y+n*.006,n*.238,n*.113);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+n*.006,y+n*.006,n*.238,n*.012);}}
  else if(t.patroon==='steen'){for(let i=0;i<4;i++)for(let j=-1;j<3;j++){const x=(j*.5+(i%2)*.25)*n,y=i*n/4;g.fillStyle=t.kast2;g.fillRect(x,y,n/2,n/4);g.fillStyle=['#78885a','#6a7a4e','#82905f'][(i*2+j+3)%3];g.fillRect(x+n*.012,y+n*.012,n*.476,n*.226);}
    for(let i=0;i<9;i++)rond(g,r()*n,Math.floor(r()*4+1)*n/4,n*(.02+r()*.035),'#4f9a3c');}
  else if(t.patroon==='schub'){for(let i=5;i>=0;i--)for(let j=-1;j<5;j++){const x=(j+.5*(i%2)+.5)*n/4,y=i*n/5;rond(g,x,y,n*.145,t.kast2);rond(g,x,y-n*.012,n*.128,i%2?'#1c98a6':'#23a7b2');}}
  else{for(let i=0;i<4;i++)for(let j=-1;j<3;j++){const x=(j*.5+(i%2)*.25)*n,y=i*n/4;g.fillStyle='#e8f6ff';g.fillRect(x,y,n/2,n/4);g.fillStyle=['#6dacdc','#5f9fd2','#7ab8e4'][(i*2+j+3)%3];g.fillRect(x+n*.01,y+n*.01,n*.48,n*.23);vorm(g,'rgba(255,255,255,.25)',[x+n*.05,y+n*.2,x+n*.13,y+n*.03,x+n*.18,y+n*.03,x+n*.1,y+n*.2]);}}
};
/* ---------- landschappen: eenheid is de breedte van het scherm (100), y=0 bovenaan, v is de hoogte ---------- */
const spar=(g,x,y,s,k)=>{for(let i=0;i<4;i++)vorm(g,k,[x-s*(.14+i*.09),y-s*(.72-i*.22),x,y-s*(1.05-i*.22),x+s*(.14+i*.09),y-s*(.72-i*.22)]);g.fillStyle='#5a3a24';g.fillRect(x-s*.04,y-s*.08,s*.08,s*.1);};
const palm=(g,x,y,s,k)=>{g.strokeStyle='#4a2c18';g.lineWidth=s*.07;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.05,y-s*.5,x+s*.2,y-s*.9);g.stroke();g.strokeStyle=k;g.lineWidth=s*.08;for(const[a,b]of[[-.45,.05],[-.3,-.22],[.1,-.35],[.45,-.15],[.5,.15]]){g.beginPath();g.moveTo(x+s*.2,y-s*.9);g.quadraticCurveTo(x+s*(.2+a*.6),y-s*(1.02-b*.4),x+s*(.2+a),y-s*(.85-b));g.stroke();}};
// een toren met een spits dak: x is het midden, y de voet
const toren=(g,x,y,b,h,muur,dak)=>{
  g.fillStyle=muur;g.fillRect(x-b/2,y-h,b,h);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+b*.16,y-h,b*.34,h);g.fillStyle=muur;g.fillRect(x-b*.6,y-h,b*1.2,b*.2);for(let i=0;i<4;i++)g.fillRect(x-b*.6+i*b*.34,y-h-b*.14,b*.18,b*.16);
  vorm(g,dak,[x-b*.66,y-h-b*.1,x,y-h-b*1.5,x+b*.66,y-h-b*.1]);vorm(g,'rgba(0,0,0,.16)',[x+b*.12,y-h-b*.1,x,y-h-b*1.5,x+b*.66,y-h-b*.1]);
  g.fillStyle='#ffd873';g.beginPath();g.arc(x,y-h*.62,b*.13,Math.PI,0);g.lineTo(x+b*.13,y-h*.62+b*.3);g.lineTo(x-b*.13,y-h*.62+b*.3);g.fill();
  g.fillStyle='#6a4a30';g.fillRect(x-.2,y-h-b*1.5-4,.4,4.5);vorm(g,'#ffcf3a',[x,y-h-b*1.5-4,x+4.5,y-h-b*1.5-2.8,x,y-h-b*1.5-1.6]);
};
const PLEK={
  burcht:(g,v)=>{
    verloop(g,100,v,['#20206a','#5a3c9c','#e0708a','#ffbe7a']);const r=zaad(2);for(let i=0;i<45;i++)rond(g,r()*100,r()*34,.15+r()*.3,'rgba(255,255,255,.85)');
    rond(g,16,13,6,'#fff3cf');rond(g,18.5,11.5,5,'#2f2a78');
    for(const[x,y,s]of[[34,12,1],[86,9,.8]])for(const[a,b,q]of[[-5,0,2.5],[-1,-1.5,3.3],[3.5,0,2.7]])rond(g,x+a*s,y+b*s,q*s,'rgba(255,225,240,.35)');
    vorm(g,'#5a4a8a',[-2,62,14,40,30,62]);vorm(g,'#6a5494',[70,62,88,38,106,62]);
    toren(g,26,66,11,30,'#d08a4a','#d8402c');toren(g,74,66,11,30,'#d08a4a','#d8402c');toren(g,50,66,17,36,'#dc9a56','#e24a32');
    g.fillStyle='#c27c40';g.fillRect(22,46,56,24);for(let i=0;i<10;i++)g.fillRect(22+i*5.9,43.5,3,3);toren(g,9,70,14,34,'#c27c40','#c23626');toren(g,91,70,14,34,'#c27c40','#c23626');
    g.fillStyle='#5a2c1c';g.beginPath();g.arc(50,58,6.5,Math.PI,0);g.lineTo(56.5,72);g.lineTo(43.5,72);g.fill();g.fillStyle='#4a6a3c';g.beginPath();g.ellipse(50,76,80,10,0,0,TAU);g.fill();g.fillRect(0,76,100,v);
  },
  kermis:(g,v)=>{
    verloop(g,100,v,['#241a5c','#7a3a86','#f08a5a','#ffc070']);const r=zaad(3);for(let i=0;i<40;i++)rond(g,r()*100,r()*v*.3,.15+r()*.3,'rgba(255,255,255,.8)');
    // reuzenrad
    const x=22,y=27,R=18;g.strokeStyle='#ffd88a';g.lineWidth=.8;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke();g.beginPath();g.arc(x,y,R*.82,0,TAU);g.stroke();
    for(let i=0;i<12;i++){const a=i/12*TAU;g.lineWidth=.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);g.stroke();rond(g,x+Math.cos(a)*R,y+Math.sin(a)*R+1,1.9,['#ff5a5a','#ffd24a','#5ad0ff','#8ae06a'][i%4]);}
    vorm(g,'#6a2c6c',[x-9,62,x-1,y,x+1,y,x+9,62,x+6,62,x,y+5,x-6,62]);
    // tent
    const tx=68,ty=17;for(let i=0;i<8;i++)vorm(g,i%2?'#fff3e0':'#e2343c',[tx,ty,tx-31+i*7.75,42,tx-23.250+i*7.75,42]);
    for(let i=0;i<8;i++){vorm(g,i%2?'#f2dcc0':'#b8222c',[tx-28+i*7,42,tx-21+i*7,42,tx-21+i*7,75,tx-28+i*7,75]);rond(g,tx-27.1+i*7.75,42,3.9,i%2?'#fff3e0':'#e2343c');}
    vorm(g,'#3a1030',[tx-7,75,tx,48,tx+7,75]);g.fillStyle='#ffd24a';g.fillRect(tx-.4,ty-8,.8,8);vorm(g,'#ffd24a',[tx,ty-8,tx+8,ty-5.5,tx,ty-3]);
    for(let i=0;i<=24;i++){const a=i/24;rond(g,a*100,5+Math.sin(a*Math.PI*3)*Math.sin(a*Math.PI*3)*5,.8,['#fff0a0','#ffb0a0','#a0e8ff'][i%3]);}
    g.fillStyle='#4a2040';g.fillRect(0,70,100,v);
  },
  piraten:(g,v)=>{
    verloop(g,100,v,['#0d1c40','#24508a','#e88a5a','#ffc27a']);rond(g,76,16,8,'#fff3cf');rond(g,73.5,14.5,1.4,'#ead9a8');rond(g,78,19,1,'#ead9a8');
    const r=zaad(5);for(let i=0;i<40;i++)rond(g,r()*100,r()*30,.15+r()*.3,'rgba(255,255,255,.8)');
    g.fillStyle='#1a5f7c';g.fillRect(0,52,100,v);g.fillStyle='rgba(255,220,150,.35)';for(let i=0;i<9;i++)g.fillRect(70-i*.6+r()*4,53+i*1.7,10+r()*6,.6);
    // schip
    g.fillStyle='#2c1810';for(const[x,h]of[[22,34],[38,42],[53,32]]){g.fillRect(x-.5,54-h,1,h);}
    for(const[x,y,b]of[[22,24,11],[22,37,13],[38,16,12],[38,29,15],[53,26,10],[53,38,12]]){g.fillStyle='#e9dcc0';g.beginPath();g.moveTo(x-b/2,y);g.lineTo(x+b/2,y);g.quadraticCurveTo(x+b/2+2.5,y+5,x+b/2,y+10);g.quadraticCurveTo(x,y+7.5,x-b/2,y+10);g.quadraticCurveTo(x-b/2+2.5,y+5,x-b/2,y);g.fill();}
    vorm(g,'#16161c',[38,11,47,12.5,38,16]);rond(g,41,13.5,1,'#fff');
    g.fillStyle='#6b3b1c';g.beginPath();g.moveTo(8,48);g.lineTo(14,52);g.lineTo(58,52);g.lineTo(67,45);g.quadraticCurveTo(64,62,54,63);g.lineTo(20,63);g.quadraticCurveTo(11,61,8,48);g.fill();g.fillStyle='#e3b04a';g.fillRect(13,54,49,1);for(let i=0;i<6;i++)rond(g,20+i*7,58,1.3,'#1c0f08');
    g.fillStyle='#e6c98a';g.beginPath();g.ellipse(92,64,20,6,0,0,TAU);g.fill();palm(g,86,62,26,'#2f8a48');palm(g,95,63,20,'#3aa055');g.fillStyle='#14485e';g.fillRect(0,64,100,v);
  },
  jungle:(g,v)=>{
    verloop(g,100,v,['#bfe8a0','#6cc07a','#2c7a4a','#123c24']);rond(g,50,10,26,'rgba(255,255,210,.35)');
    for(const[x,y,w]of[[0,10,18],[82,6,18]]){g.fillStyle='#4f9a5c';g.beginPath();g.ellipse(x+w/2,y+14,w,20,0,0,TAU);g.fill();}
    vorm(g,'#5f7a5a',[30,24,70,24,78,70,22,70]);g.fillStyle='#dff6ff';g.fillRect(43,24,14,44);g.fillStyle='#a8dcf0';for(let i=0;i<5;i++)g.fillRect(44+i*2.7,26+i%2*3,.9,40);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(50,68,13,4,0,0,TAU);g.fill();
    for(const[x,s]of[[10,1],[26,.8],[76,.85],[92,1]]){g.fillStyle='#4a3018';g.fillRect(x-1.6*s,20,3.2*s,60);for(const[a,b,q]of[[-7,18,9],[6,14,10],[0,8,9]])rond(g,x+a*s,b,q*s,['#2f8a44','#3c9c4c','#277a3c'][Math.abs(a)%3]);}
    g.strokeStyle='#1f6a34';g.lineWidth=.9;for(const[a,b]of[[8,34],[62,96]]){g.beginPath();g.moveTo(a,0);g.quadraticCurveTo((a+b)/2,26,b,0);g.stroke();}
    const r=zaad(9);for(let i=0;i<14;i++){const x=r()*100,y=58+r()*10,s=6+r()*6;for(let j=-2;j<3;j++){g.save();g.translate(x,y+8);g.rotate(j*.42);g.fillStyle=['#1f7a3a','#2f9a48','#187034'][(i+j+2)%3];g.beginPath();g.ellipse(0,-s*.8,s*.18,s*.8,0,0,TAU);g.fill();g.restore();}}
    for(const[x,y,k]of[[16,54,'#ff6a8a'],[84,52,'#ffb13a'],[70,60,'#ff6a8a']]){for(let i=0;i<5;i++)rond(g,x+Math.cos(i*TAU/5)*1.6,y+Math.sin(i*TAU/5)*1.6,1.3,k);rond(g,x,y,1,'#fff0a0');}
    g.fillStyle='#123c24';g.fillRect(0,72,100,v);
  },
  zee:(g,v)=>{
    verloop(g,100,v,['#7fe3f0','#2aa6d0','#12609c','#0a2f5c']);for(let i=0;i<6;i++)vorm(g,'rgba(255,255,255,.10)',[10+i*16,0,18+i*16,0,i*22-4,75,i*22-20,75]);
    for(const[x,y,s,k,d]of[[24,20,5,'#ffb02e',1],[72,14,4,'#ff6a5a',-1],[80,34,6,'#ffe05a',-1],[16,40,4,'#ff8ac0',1],[50,30,3.5,'#ffb02e',1]]){g.fillStyle=k;g.beginPath();g.ellipse(x,y,s,s*.6,0,0,TAU);g.fill();vorm(g,k,[x-d*s*.8,y,x-d*s*1.6,y-s*.6,x-d*s*1.6,y+s*.6]);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x-s*.1,y-s*.55,s*.22,s*1.1);rond(g,x+d*s*.55,y-s*.12,s*.13,'#10203a');}
    const r=zaad(4);for(let i=0;i<26;i++){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.25;g.beginPath();g.arc(r()*100,r()*60,.5+r()*1.3,0,TAU);g.stroke();}
    for(const[x,s,k]of[[6,20,'#ff6a8a'],[92,24,'#ff8a4a'],[30,12,'#c86aff'],[74,13,'#ff6a8a']]){g.strokeStyle=k;g.lineCap='round';for(let i=-2;i<3;i++){g.lineWidth=s*.13;g.beginPath();g.moveTo(x,68);g.quadraticCurveTo(x+i*s*.1,68-s*.5,x+i*s*.26,68-s*(1.1-Math.abs(i)*.16));g.stroke();}}
    for(const x of[18,42,60,84]){g.strokeStyle='#1f8a5a';g.lineWidth=1.3;g.beginPath();g.moveTo(x,68);g.bezierCurveTo(x-5,58,x+5,50,x,40);g.stroke();}
    g.fillStyle='#d8b878';g.beginPath();g.ellipse(50,74,75,9,0,0,TAU);g.fill();g.fillRect(0,74,100,v);
  },
  winter:(g,v)=>{
    verloop(g,100,v,['#0f2450','#2f5f9c','#9cc8ec','#e4f2fb']);g.globalAlpha=.35;for(const[y,k]of[[10,'#7affc8'],[16,'#8ac0ff']]){g.strokeStyle=k;g.lineWidth=5;g.beginPath();g.moveTo(-5,y+6);g.bezierCurveTo(30,y-12,60,y+14,105,y-4);g.stroke();}g.globalAlpha=1;
    vorm(g,'#5a86b4',[-5,62,18,26,40,62]);vorm(g,'#fff',[18,26,11,37,16,35,19,39,23,34,25,37]);vorm(g,'#6a98c4',[30,62,60,18,95,62]);vorm(g,'#fff',[60,18,51,31,57,29,61,35,66,29,70,31]);vorm(g,'#5a86b4',[75,62,96,30,118,62]);vorm(g,'#fff',[96,30,90,39,95,38,99,42,103,38]);
    g.fillStyle='#f4faff';g.beginPath();g.ellipse(50,66,80,12,0,0,TAU);g.fill();g.fillRect(0,66,100,v);
    for(const[x,y,s]of[[8,64,24],[20,68,17],[90,65,26],[78,69,16]])spar(g,x,y,s,'#1f6a52');
    g.fillStyle='#8a4a28';g.fillRect(40,50,22,14);vorm(g,'#fff',[36,51,51,38,66,51]);vorm(g,'#a85a34',[41,50,51,41.5,61,50]);g.fillStyle='#ffd873';g.fillRect(43,54,5,5);g.fillRect(54,54,5,5);g.fillStyle='#5a2c14';g.fillRect(49.5,55,3.5,9);
    const r=zaad(8);for(let i=0;i<70;i++)rond(g,r()*100,r()*70,.25+r()*.55,'rgba(255,255,255,.9)');
  },
};
// vult een vlak van w bij h, met het midden in beeld
T.landschap=(g,w,h,t)=>{const s=Math.max(w,h*.5)/100;g.save();g.translate((w-s*100)/2,0);g.scale(s,s);PLEK[t.id](g,h/s);g.restore();};
return T;
})();
