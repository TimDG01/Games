/* Scheldeschipper: hangars. In elke streek kan je in een haven naar keuze een hangar kopen om waren te bewaren tot de prijs stijgt.
   KM.S.hangar={haven:{maat:0..5,ruim:[{ware,ton,prijs,hier}]}}. hier = het deel dat in deze haven gekocht is (daarvoor geldt de toeslag van kleine boten niet).
   Bijstellen: KM.data.HANGARS en KM.data.STREKEN. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{},K=KM.regels,D=()=>KM.data,net=t=>+t.toFixed(4);
const alle=()=>KM.S.hangar||(KM.S.hangar={});
const van=h=>alle()[h]||null;
const streek=h=>D().STREKEN.filter(s=>s.havens.indexOf(h)>=0)[0];
const inStreek=h=>streek(h).havens.filter(x=>van(x))[0]||'';          // de haven met je hangar in deze streek
const maat=g=>D().HANGARS[g.maat];
const vol=g=>g.ruim.reduce((s,r)=>s+r.ton,0);
const vrij=g=>Math.max(0,maat(g).ton-vol(g));
const rij=(l,w)=>l.filter(r=>r.ware===w)[0]||null;
const terug=g=>Math.round(maat(g).prijs*D().HANGAR_TERUG);
const waarde=()=>{let s=0;const a=alle();for(const h in a)s+=terug(a[h])+a[h].ruim.reduce((t,r)=>t+r.ton*r.prijs,0);return s;};
const nuWaard=h=>{const g=van(h);return g?g.ruim.reduce((t,r)=>t+(K.verhandeld(h,r.ware)?K.partij(h,r.ware,r.ton,K.prijs(h,r.ware),r.prijs):0),0):0;};
const kost=i=>{const g=van(KM.S.haven);return D().HANGARS[i].prijs-(g?maat(g).prijs:0);};   // uitbreiden kost enkel het verschil
function koop(i){   // enkel met eigen geld
  const S=KM.S,h=S.haven,g=van(h),k=kost(i);if(k>S.geld||g&&i<=g.maat||!g&&inStreek(h))return false;
  S.geld-=k;if(g)g.maat=i;else alle()[h]={maat:i,ruim:[]};K.onthoud();K.bewaar();return true;
}
function verkoop(){const S=KM.S,g=van(S.haven);if(!g||vol(g)>1e-6)return 0;const k=terug(g);delete alle()[S.haven];S.geld+=k;K.onthoud();K.bewaar();return k;}
function verhuis(a,b,w,ton){   // van lijst a naar lijst b
  const r=rij(a,w);if(!r)return 0;ton=net(Math.min(ton,r.ton));if(!(ton>0))return 0;const deel=ton/r.ton,hier=net((r.hier||0)*deel);
  let q=rij(b,w);if(!q){q={ware:w,ton:0,prijs:0,hier:0};b.push(q);}
  const eigen=Math.min(r.eigen||0,net((r.eigen||0)*deel));if(eigen){r.eigen=net(r.eigen-eigen);q.eigen=net((q.eigen||0)+eigen);}
  const ea=ton-hier,eb=q.ton-(q.hier||0),ek=ea+eb>1e-9?(K.eldersKost(r)*ea+K.eldersKost(q)*eb)/(ea+eb):0;
  q.prijs=(q.prijs*q.ton+r.prijs*ton)/(q.ton+ton);q.kost=ek;q.ton=net(q.ton+ton);q.hier=net((q.hier||0)+hier);r.ton=net(r.ton-ton);r.hier=net((r.hier||0)-hier);if(r.ton<1e-6)a.splice(a.indexOf(r),1);
  K.bewaar();return ton;
}
// olie, diesel en gas horen in een tank; wat er van vroeger nog ligt, kan er wel uit
const mag=w=>['vloeibaar','gas'].indexOf(K.ware(w).soort)<0;
const opslaan=(w,ton)=>{const g=van(KM.S.haven);return g&&mag(w)?verhuis(K.actief().ruim,g.ruim,w,Math.min(ton,vrij(g))):0;};
const inladen=(w,ton)=>{const g=van(KM.S.haven);return g&&K.kanLaden(w)?verhuis(g.ruim,K.actief().ruim,w,Math.min(ton,K.vrij())):0;};
KM.hangar={mag,alle,van,streek,inStreek,maat,vol,vrij,rij,terug,waarde,nuWaard,kost,koop,verkoop,opslaan,inladen};
})();
