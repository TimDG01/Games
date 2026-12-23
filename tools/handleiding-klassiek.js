// De recepten voor de plaatjes roepen soms tekenfuncties aan die alleen de nieuwe versie van een game heeft.
// Hier staan vervangers voor klassiek.html; handleiding-platen.js --klassiek zet ze in de pagina.
const PIL=`function pil(kleur,teken,b=120,h=84){const c=document.createElement('canvas');c.width=b;c.height=h;const g=c.getContext('2d');
  g.fillStyle=kleur;g.beginPath();g.roundRect(0,0,b,h,h/2);g.fill();g.fillStyle='#0b0f1d';g.font='600 '+h*.62+'px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(teken,b/2,h*.54);return c;}`;
module.exports={
  'alien-invasie':PIL+`
    window.capSheet=k=>pil(DROP[k][0],DROP[k][1]);
    window.figure=(k,kleur)=>{const s=SP[k],z=10,c=document.createElement('canvas');c.width=s.w*z;c.height=s.h*z;const g=c.getContext('2d');g.scale(z,z);g.fillStyle=kleur||'#ff7a7a';g.fill(s.frames[0]);return c;};`,
  blokken:`window.wake=()=>{};`,
  kevervanger:`window.paintItem=(g,k,x,y,r)=>{const p=POWERS[k];g.fillStyle=p.color;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#0b0f1d';g.font='600 '+r*1.2+'px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.letter,x,y+r*.08);};`,
  raketschild:PIL+`window.slotKey=k=>pil(BONUS[k][0],BONUS[k][1]);`,
  snake:`window.FRUITS=[''];`,
};
