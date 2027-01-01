// Het lichte beeld van Rinkelburcht: vlakke kleuren, zonder WebGL. Zelfde functies als mooi.js.
// Wat stilstaat, staat op een eigen laag. Munten zijn ellipsen; prijzen zijn de plaatjes uit prijzen.webp.
const BEELDLICHT=(function(){
const V={},M=SCHUIF.M,TAU=Math.PI*2;
V.maak=cv=>{
  const ctx=cv.getContext('2d'),laag=document.createElement('canvas'),lc=laag.getContext('2d'),B={soort:'licht'};let th=THEMA.LIJST[0],W=1,H=1,D=1,Q=null,F=1,cx=0,cy=0,ax=null,lijst=[];
  const platen=new Image();platen.onload=()=>{B.klaar=true;if(window.wek)wek();};platen.src='prijzen.webp?v='+SITE_VERSION;
  const P=(x,y,z)=>{   // van de wereld naar het scherm: [x, y, schaal, diepte]
    const a=x-Q.p[0],b=y-Q.p[1],c=z-Q.p[2],d=a*ax.v[0]+b*ax.v[1]+c*ax.v[2],s=F/d;return[cx+a*s,cy-(b*ax.o[1]+c*ax.o[2])*s,s,d];
  };
  const vlak=(c,k,pts)=>{c.fillStyle=k;c.beginPath();for(const p of pts){const q=P(p[0],p[1],p[2]);c.lineTo(q[0],q[1]);}c.closePath();c.fill();};
  const X=M.B,G=M.GOOT,Z=M.VOOR,A=M.ACHTER;
  function grond(){
    const c=lc;c.setTransform(D,0,0,D,0,0);THEMA.landschap(c,W,H,th);
    vlak(c,th.bord[1],[[-X,M.DUWH,A],[X,M.DUWH,A],[X,2.7,A],[-X,2.7,A]]);
    const s=P(0,M.DUWH+1.1,A);c.fillStyle='#ffe3a0';c.textAlign='center';c.textBaseline='middle';c.font='400 '+Math.round(s[2]*.62)+'px Bungee,Impact,sans-serif';c.fillText(NAAM.join(''),s[0],s[1],s[2]*5.4);
    vlak(c,th.tafel[0],[[-X,0,A],[X,0,A],[X,0,Z],[-X,0,Z]]);
    vlak(c,th.tafel[1],[[-X+.35,0,A],[X-.35,0,A],[X-.35,0,Z-.3],[-X+.35,0,Z-.3]]);
    for(const k of[-1,1]){
      vlak(c,th.kast,[[k*(X+1.7),.35,G],[k*(X+9),.35,G],[k*(X+9),.35,Z],[k*(X+1.7),.35,Z]]);
      vlak(c,'#120a18',[[k*X,0,G],[k*(X+1.4),0,G],[k*(X+1.4),0,Z],[k*X,0,Z]]);
      vlak(c,th.kast2,[[k*(X+1.4),.35,G],[k*(X+1.75),.35,G],[k*(X+1.75),.35,Z],[k*(X+1.4),.35,Z]]);vlak(c,th.kast2,[[k*(X+1.4),.35,Z],[k*(X+1.75),.35,Z],[k*(X+1.75),-1.5,Z],[k*(X+1.4),-1.5,Z]]);
      vlak(c,th.kast2,[[k*X,0,A],[k*X,1.55,A],[k*X,1.55,G],[k*X,0,G]]);
      vlak(c,th.kast,[[k*X,1.55,A],[k*(X+1.7),1.55,A],[k*(X+1.7),1.55,G],[k*X,1.55,G]]);vlak(c,th.kast2,[[k*X,1.55,G],[k*(X+1.7),1.55,G],[k*(X+1.7),0,G],[k*X,0,G]]);
      vlak(c,th.rand,[[k*X,1.55,A],[k*(X+.12),1.55,A],[k*(X+.12),1.55,G],[k*X,1.55,G]]);vlak(c,th.rand,[[k*X,1.55,G],[k*(X+.1),1.55,G],[k*(X+.1),0,G],[k*X,0,G]]);
    }
  }
  function voorkant(c){
    const q=P(0,-1.1,Z);c.fillStyle=th.kast2;c.fillRect(-9,q[1],W+18,H-q[1]+9);
    vlak(c,th.kast2,[[-X,-.06,Z],[X,-.06,Z],[X,-1.2,Z],[-X,-1.2,Z]]);vlak(c,'#dfe4ee',[[-X,0,Z],[X,0,Z],[X,-.08,Z],[-X,-.08,Z]]);
    for(let i=0;i<7;i++){const x=-X+(i+.5)*X*2/7;vlak(c,th.rand,[[x-.2,-.4,Z],[x+.2,-.4,Z],[x,-.8,Z]]);}
  }
  B.maat=(w,h,rand)=>{
    W=w;H=h;D=Math.min(1.5,window.devicePixelRatio||1);cv.width=laag.width=Math.round(w*D);cv.height=laag.height=Math.round(h*D);
    Q=STAND(w,h,rand);F=h/2/Math.tan(Q.fov*Math.PI/360);cx=w/2;cy=h/2-Q.dy;
    const v=[Q.k[0]-Q.p[0],Q.k[1]-Q.p[1],Q.k[2]-Q.p[2]],l=Math.hypot(v[0],v[1],v[2]);ax={v:v.map(q=>q/l)};ax.o=[0,-ax.v[2],ax.v[1]];grond();
  };
  B.thema=t=>{th=t;if(Q)grond();};
  B.trager=()=>false;
  // de as van een munt (waar haar bovenkant naartoe wijst) uit de draaiing
  function munt(d,x,y,z){
    const q=d.q,K=TEKEN.KLEUR[d.k],R=d.k==='grote'?M.REUS:M.R,T=(d.k==='grote'?M.REUSD:M.D)/2;
    let nx=2*(q.x*q.y-q.w*q.z),ny=1-2*(q.x*q.x+q.z*q.z),nz=2*(q.y*q.z+q.w*q.x);
    // de kant die naar ons kijkt
    let kijk=-(nx*ax.v[0]+ny*ax.v[1]+nz*ax.v[2]);if(kijk<0){nx=-nx;ny=-ny;nz=-nz;kijk=-kijk;}
    const a=P(x-nx*T,y-ny*T,z-nz*T),b=P(x+nx*T,y+ny*T,z+nz*T),s=b[2],sy=ny*ax.o[1]+nz*ax.o[2],hoek=Math.atan2(nx,sy),lang=R*s,kort=Math.max(.06,kijk)*lang;
    ctx.fillStyle=K.d;ctx.beginPath();ctx.ellipse(a[0],a[1],lang,kort,hoek,0,TAU);ctx.fill();
    ctx.fillStyle=K.l;ctx.beginPath();ctx.ellipse(b[0],b[1],lang,kort,hoek,0,TAU);ctx.fill();
    ctx.fillStyle=K.a;ctx.beginPath();ctx.ellipse(b[0],b[1],lang*.84,kort*.84,hoek,0,TAU);ctx.fill();
    ctx.save();ctx.translate(b[0],b[1]);ctx.rotate(hoek);ctx.scale(lang/100,kort/100);ctx.rotate(-hoek);ctx.fillStyle=K.i;TEKEN.icoon(ctx,d.k);ctx.restore();
  }
  function prijs(d,x,y,z){const p=P(x,y,z),s=p[2]*1.16;if(platen.naturalWidth)ctx.drawImage(platen,(d.p%SCHUIF.PER)*200,Math.floor(d.p/SCHUIF.PER)*200,200,200,Math.round(p[0]-s/2),Math.round(p[1]-s/2),s,s);}
  function schuif(z){
    vlak(ctx,th.schuif[0],[[-X,M.DUWH,A],[X,M.DUWH,A],[X,M.DUWH,z],[-X,M.DUWH,z]]);vlak(ctx,th.rand,[[-X,M.DUWH,z],[X,M.DUWH,z],[X,0,z],[-X,0,z]]);
    vlak(ctx,th.kast2,[[-X+.15,M.DUWH-.14,z],[X-.15,M.DUWH-.14,z],[X-.15,.14,z],[-X+.15,.14,z]]);
  }
  const muur=k=>{const t=SCHUIF.muur.y+1.25;if(t<=.02)return;ctx.globalAlpha=.7;vlak(ctx,'#3a93ee',[[k*(X+.1),0,G],[k*(X+.1),t,G],[k*(X+.1),t,Z],[k*(X+.1),0,Z]]);ctx.globalAlpha=1;vlak(ctx,'#d8ecff',[[k*X,t,G],[k*(X+.2),t,G],[k*(X+.2),t,Z],[k*X,t,Z]]);};
  B.teken=(f,t,schud)=>{
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(laag,0,0);ctx.setTransform(D,0,0,D,schud?Math.sin(t*61)*schud*4*D:0,schud?Math.sin(t*47)*schud*3*D:0);
    const dz=SCHUIF.duw.z-SCHUIF.duw.v*SCHUIF.DT*(1-f);
    lijst.length=0;
    for(const d of SCHUIF.dingen){
      const x=d.px+(d.x-d.px)*f,y=d.py+(d.y-d.py)*f,z=d.pz+(d.z-d.pz)*f;if(y<-3.5)continue;
      // eerst wat in de goot of over de rand valt, dan de tafel, dan wat op de schuif ligt
      const L=y<-.1?(z>Z-.2?3:0):z<dz-.1&&y>M.DUWH-.05?2:1;
      lijst.push({d,x,y,z,o:L*1e4+(y*-ax.v[1]-z*ax.v[2])*100});
    }
    lijst.sort((a,b)=>a.o-b.o);
    schuif(dz);   // de schuif staat achter de munten op de tafel
    const reeks=(van,tot)=>{for(const q of lijst)if(q.o>=van&&q.o<tot)(q.d.k==='prijs'?prijs:munt)(q.d,q.x,q.y,q.z);};
    reeks(-1e4,5e3);reeks(5e3,2.5e4);muur(-1);muur(1);voorkant(ctx);reeks(2.5e4,1e9);
  };
  B.scherm=(x,y,z)=>{const q=P(x,y,z);return{x:q[0],y:q[1]};};
  return B;
};
return V;
})();
