// Munten en tekens die beide lay-outs delen: de kleur van elke munt en het teken dat erop staat.
const TEKEN=(function(){
const T={},TAU=Math.PI*2;
// a: kleur, d: donker, l: licht, i: kleur van het teken
T.KLEUR={
  goud:{a:'#f2b632',d:'#a86a10',l:'#ffe79a',i:'#c98716'},rood:{a:'#e23b3b',d:'#8a1420',l:'#ff9a8c',i:'#ffe3c0'},ster:{a:'#8b52e0',d:'#472090',l:'#cfa8ff',i:'#ffe27a'},
  muur:{a:'#2f7fe6',d:'#124392',l:'#9fd0ff',i:'#f2f6ff'},regen:{a:'#1fb3a8',d:'#0a625f',l:'#9af2e4',i:'#ffe27a'},reus:{a:'#f07a1c',d:'#93410a',l:'#ffc58a',i:'#fff3d8'},
  cadeau:{a:'#e84f9c',d:'#8c1c58',l:'#ffb4d8',i:'#fff3d8'},grote:{a:'#f6bd38',d:'#a86a10',l:'#ffeaa6',i:'#c98716'},
};
function ster(c,r,n,diep){c.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*diep:r,h=i/(n*2)*TAU-TAU/4;c.lineTo(Math.cos(h)*q,Math.sin(h)*q);}c.closePath();c.fill();}
// teken in het midden, straal van de munt is 100
T.icoon=(c,k)=>{
  c.lineJoin=c.lineCap='round';
  if(k==='goud'){ster(c,50,5,.45);}
  else if(k==='grote'){   // kroon
    c.beginPath();c.moveTo(-46,-26);c.lineTo(-22,0);c.lineTo(0,-42);c.lineTo(22,0);c.lineTo(46,-26);c.lineTo(36,30);c.lineTo(-36,30);c.closePath();c.fill();c.fillRect(-36,36,72,10);
  }else if(k==='rood'){c.font='900 104px Arial Black,Arial,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillText('5',0,38);}
  else if(k==='ster')ster(c,62,5,.45);
  else if(k==='muur'){for(const[x,y,b]of[[-50,-40,46],[2,-40,48],[-50,-12,22],[-22,-12,46],[30,-12,20],[-50,16,46],[2,16,48]])c.fillRect(x,y,b,22);}
  else if(k==='regen'){for(const[x,y,r]of[[-28,-22,20],[26,-30,16],[0,10,20],[-34,38,13],[36,24,15]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}}
  else if(k==='reus'){c.beginPath();c.moveTo(0,52);c.lineTo(-44,4);c.lineTo(-18,4);c.lineTo(-18,-46);c.lineTo(18,-46);c.lineTo(18,4);c.lineTo(44,4);c.closePath();c.fill();}
  else if(k==='cadeau'){c.fillRect(-42,-8,36,50);c.fillRect(6,-8,36,50);c.fillRect(-50,-28,44,15);c.fillRect(6,-28,44,15);
    for(const s of[-1,1]){c.beginPath();c.ellipse(s*19,-42,19,10,s*.45,0,TAU);c.fill();}}
};
// een platte munt van boven
T.munt=(c,k,x,y,r)=>{
  const K=T.KLEUR[k];c.save();c.translate(x,y);c.scale(r/100,r/100);
  c.fillStyle=K.d;c.beginPath();c.arc(0,0,100,0,TAU);c.fill();c.fillStyle=K.l;c.beginPath();c.arc(0,-3,94,0,TAU);c.fill();
  c.fillStyle=K.a;c.beginPath();c.arc(0,0,80,0,TAU);c.fill();c.fillStyle=K.i;T.icoon(c,k);c.restore();
};
// het reliëf van een munt: licht is hoog
T.relief=(c,k,n)=>{
  c.fillStyle='#8c8c8c';c.fillRect(0,0,n,n);c.save();c.translate(n/2,n/2);c.scale(n/200,n/200);
  c.fillStyle='#fff';c.beginPath();c.arc(0,0,100,0,TAU);c.fill();c.fillStyle='#4a4a4a';c.beginPath();c.arc(0,0,85,0,TAU);c.fill();
  c.fillStyle='#b4b4b4';for(let i=0;i<40;i++){const h=i/40*TAU;c.beginPath();c.arc(Math.cos(h)*77,Math.sin(h)*77,3.2,0,TAU);c.fill();}
  c.fillStyle='#e0e0e0';T.icoon(c,k);c.restore();
};
return T;
})();
