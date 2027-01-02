// speelt het klaarzetten na: elke boot die wacht krijgt de lading en haven die samen met de tocht erna het meeste per dag opbrengen. deelGeld = hoogstens dit deel van je geld per boot
const mem={};
module.exports=(KM,deelGeld)=>{const K=KM.regels,V=KM.vloot,D=KM.data,S=KM.S;let n=0;
 const na=(T,a)=>{const k=T.id+a+K.havens().length+(S.basis?S.basis.haven:'');if(mem[k])return mem[k];const q={id:T.id,schade:0},uit=[];K.havens().forEach(h=>{if(!V.kanHeen(q,a,h.id))return;let vr=T.lading,w=-K.brandstofNodig(a,h.id,q)*K.brandstofPrijs(q,a);
   D.WAREN.filter(x=>K.kanLaden(x.id,q)&&K.verhandeld(a,x.id)&&K.verhandeld(h.id,x.id)).map(x=>({x,m:K.gewoon(h.id,x.id)*K.thuisMeer(h.id)-K.gewoon(a,x.id)})).filter(c=>c.m>0).sort((e,f)=>f.m-e.m).forEach(c=>{const t=Math.min(vr,K.vlot(c.x.id,T)*2);vr-=t;w+=K.deelTot(c.x.id,t,T)*c.m;});uit.push([w,K.dagen(a,h.id,q)]);});return mem[k]=uit;};
 const eigen=S.actief;V.wachtend().forEach(b=>{if(!V.stapOver(b.nr))return;const T=K.type(b),bud=S.geld*deelGeld;let best=null;
  K.havens().forEach(h=>{if(h.id===S.haven)return;const q=K.reisplan(h.id);if(!q.past||!q.weg||q.ver)return;let vr=K.vrij(b),g=bud,w=-q.kosten;const l=[];
   D.WAREN.filter(x=>K.kanLaden(x.id)&&K.verhandeld(S.haven,x.id)&&K.verhandeld(h.id,x.id)).map(x=>({x,p:K.prijs(S.haven,x.id),d:K.verkoopPrijs(h.id,x.id)})).filter(c=>c.d>c.p).sort((a,c)=>(c.d-c.p)-(a.d-a.p)).forEach(c=>{const t=Math.min(vr,K.voorraad(c.x.id),g/c.p,K.vlot(c.x.id)*3);if(!(t>0))return;vr-=t;g-=t*c.p;w+=K.partij(h.id,c.x.id,t,c.d,c.p,q.dagen)-t*c.p;l.push([c.x.id,t]);});
   const C=+(process.env.CYCLUS||1),e=x=>Math.max(C,x);let s=w/e(q.dagen);na(T,h.id).forEach(([x,d])=>{s=Math.max(s,(w+x)/(e(q.dagen)+e(d)));});if(!best||s>best.s)best={s,h:h.id,l};});
  if(best&&best.s>0){best.l.forEach(([w,t])=>K.koop(w,t));K.tank(K.reisplan(best.h).tekort*1.0001);if(V.klaarzet(best.h)){n++;return;}b.ruim.slice().forEach(r=>K.verkoop(r.ware,r.ton));}
  });if(S.actief!==eigen)V.stapOver(eigen);return n;};
