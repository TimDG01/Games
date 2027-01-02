// kan je uit elke houding tegen de kade weg? en doet het roer dan iets? node wegkomen.js
global.window=global;global.KM={};const D=require('path').join(__dirname,'../../games/scheldeschipper/');require(D+'data.js');require(D+'varen.js');const rond=a=>Math.atan2(Math.sin(a),Math.cos(a));
let tot=0,vast=0,lam=0,rnd=KM.varen.toeval?0:0,z=1;const R=()=>{z=(z*16807)%2147483647;return z/2147483647;},uit={};
for(const h of KM.data.HAVENS)for(const t of KM.data.BOTEN){if(t.diep>h.diep)continue;for(let n=0;n<12;n++){
 const maak=()=>{const H=KM.varen.maak({haven:h,boot:t,schade:60,zaad:n*7919+1});return H;},A=maak();A.gas=0;
 // zoek een houding met de boot net tegen een obstakel
 let pose=null;for(let i=0;i<400&&!pose;i++){const o=A.obst[Math.floor(R()*A.obst.length)],hp=KM.varen.hoekpunten,x=A.veld.x0+R()*(A.veld.x1-A.veld.x0),q=A.veld.z0+R()*(A.veld.z1-A.veld.z0),b={...A.boot,x,z:q,hoek:R()*6.283},raak=b2=>{let m=0;for(const o of A.obst){const P=hp(b2,[])||[];const r=o.r?KM.varen.botsBol(P,o):KM.varen.botsing(P,o.p);if(r&&r.d>m)m=r.d;}return m;};
  const m=raak(b);if(m>0&&m<t.L*.03)pose=b;}
 if(!pose)continue;tot++;let best=0,hs=[];
 for(const g of[1,.3,-.4])for(const s of[-1,0,1]){const H=maak();H.gas=0;for(let i=0;i<150;i++)H.stap(.1);H.boot.x=pose.x;H.boot.z=pose.z;H.boot.hoek=pose.hoek;H.stuur=0;for(let i=0;i<10;i++)H.stap(.1);const x0=H.boot.x,z0=H.boot.z,h0=H.boot.hoek;H.gas=g;H.stuur=s;let m=0;for(let i=0;i<200;i++){H.stap(.1);m=Math.max(m,Math.hypot(H.boot.x-x0,H.boot.z-z0)/t.L);if(H.klaar)m=9;}best=Math.max(best,m);if(g!==.3&&s)hs.push(rond(H.boot.hoek-h0));}
 if(best<1){vast++;uit[h.id+' '+t.id]=(uit[h.id+' '+t.id]||0)+1;}if(Math.max(...hs)-Math.min(...hs)<.15)lam++;}}
console.log('houdingen',tot,'niet weg geraakt',vast,'roer doet niets',lam,JSON.stringify(uit));
