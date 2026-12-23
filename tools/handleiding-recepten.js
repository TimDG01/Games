// Per game: hoe je het voorbeeld klaarzet en welke stukjes eruit komen. Zie handleiding-platen.js.
module.exports={
  beestenboel:async({p,open,knip,rond,teken})=>{
    await open();
    const zet=(n,f)=>p.evaluate(([n,f])=>{for(const e of document.querySelectorAll('.overlay'))e.hidden=true;begin(n);$('lastig').hidden=true;meld('');
      if(f)(0,eval)(f)(S.T);begin(n,{T:S.T});for(let i=0;i<900;i++)natuur();meld('');},[n,f&&'('+f+')']);
    const Z=()=>p.evaluate(()=>({...window.eval('Z')}));
    await zet(25,"T=>{T.kom[0].n=2;T.kom[1].n=1;const s=[0,1,2,3,4,5,6,7,8,9,10,11].filter(s=>!T.kom.some(k=>k&&k.s===s));T.rij=[s[0],s[3],s[5]];T.stapel=[];}");
    await p.waitForTimeout(500);let z=await Z();
    await knip('spel',0,z.k[0].y-8,390,300);
    await knip('kom',z.k[0].x-z.bw*.72,z.k[0].y-4,z.bw*1.44,z.bw*1.44);
    await knip('erbij',z.k[2].x-z.bw*.72,z.k[2].y-14,z.bw*1.44,z.bw*1.44);
    await knip('rij',z.rx-6,z.ry-6,390-z.rx,z.rh+12,840);
    await zet(25,"T=>{const s=[0,1,2,3,4,5,6,7,8,9,10,11].filter(s=>!T.kom.some(k=>k&&k.s===s));T.rij=[s[0],s[3],s[5],s[1],s[4]];T.stapel=[];}");
    await p.waitForTimeout(500);await knip('vol',0,z.ry-46,390,170);
    // losse bellen, getekend door het spel zelf
    const bel=(plaat,m,o={})=>teken(plaat,([m,o])=>{
      const c=document.createElement('canvas');c.width=c.height=216;const g=c.getContext('2d');g.scale(2.16,2.16);
      const q=g.createLinearGradient(0,0,0,100);q.addColorStop(0,'#2f86b4');q.addColorStop(1,'#0e3f74');g.fillStyle=q;g.fillRect(0,0,100,100);
      const n=m.d.length;F=45/STRAAL(n);spullen={sl:'x'};dpr=3;
      const b={id:999,n,x:50,y:50,r:45,vx:0,vy:0,fase:2,deuk:0,v:m.d.map((s,j)=>({s:m.q&&m.q.includes(j)?VRAAG:s,fase:j*3.1,nw:0})),plaats:PLAATS(n),draai:o.draai||.1,slotTot:0};
      tekenBel(g,b,{v:[],...m},1500);spullen={};return c.toDataURL('image/webp',.85);},[m,o]);
    await bel('schelp',{d:[4,50,1]});
    await bel('vraag',{d:[4,60,1],q:[1]});
    await bel('slot',{d:[4,2,1],slot:1});
    await bel('sleutel',{d:[4,2,1],sleutel:1});
    await bel('tape',{d:[4,2,1],tape:3});
    await bel('glitter',{d:[4,2,1],glans:1});
    await bel('netje',{d:[4,1,5],paar:[0,1]});
    await bel('kooi',{d:[4,1,5],kooi:{j:1,n:2}});
    await bel('houtsleutel',{d:[4,1,5],hs:[0]});
    await bel('bal',{d:[4,2,1],wil:4});
    await p.evaluate(()=>meet());
    for(const k of['net','veeg','hussel'])await rond(k,'#h-'+k,92,92,0,-2);
    await zet(130);await p.evaluate(()=>{B.munten=350;toonMunten();});await p.waitForTimeout(900);
    await rond('lastig','#levelknop',74);
    await rond('munten','.top [data-winkel]',68);
    await rond('winkel','#bar [data-winkel]',92,92,0,-2);
  },
};
