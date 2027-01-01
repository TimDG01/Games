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
    await p.evaluate(()=>{B.parels=300;openWinkel('dieren');});await p.waitForTimeout(900);
    await rond('parels','#hebparel',72);
    await teken('pakket',()=>{const c=document.createElement('canvas');c.width=c.height=216;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,216);q.addColorStop(0,'#2f86b4');q.addColorStop(1,'#0e3f74');g.fillStyle=q;g.fillRect(0,0,216,216);
      g.drawImage(DIEREN.vissen.shiny(124,10).rust[0],4,-2);g.drawImage(DIEREN.vissen.extra(126,'Octopus').rust[0],84,84);return c.toDataURL('image/webp',.85);});
    for(const[naam,k,maat]of[['kist',{soort:'verrassing',geeft:{parels:8}},178],['goud',{soort:'goud',geeft:{net:2,hussel:1,parels:50}},214],['diamant',{soort:'diamant',geeft:{net:2,veeg:2,hussel:2,parels:300},pot:'diamant'},264]]){
      await p.evaluate(k=>{$('winkel').hidden=true;$('over').hidden=false;$('overkop').style.visibility='hidden';kistDicht=k;toonKist();},k);await p.waitForTimeout(700);
      await p.evaluate(()=>openKist());await p.waitForTimeout(3000);await rond(naam,'#kist',maat,maat,0,-6);
    }
  },

  '2048':async({p,open,weg,wacht,rond,knip})=>{
    await open();await p.evaluate(()=>{newGame();restore({tiles:[[0,0,2],[0,1,2],[1,0,4],[1,1,8],[1,2,16],[1,3,32],[2,0,512],[2,1,256],[2,2,128],[2,3,64],[3,0,2048],[3,1,1024]],score:9000,won:true});$('undo').disabled=false;});
    await wacht(700);const b=await p.evaluate(()=>{const r=board.getBoundingClientRect();return[r.left,r.top,r.width,pos(0),cell]});
    await knip('gelijk',b[0]+b[3]-4,b[1]+b[3]-4,b[4]*2+18,b[4]+8,840);
    await p.evaluate(()=>restore({tiles:[[0,0,4]],score:0}));await wacht(500);
    await knip('samen',b[0]+2,b[1]+2,b[4]+16,b[4]+16);
    await p.evaluate(()=>restore({tiles:[[3,0,2048],[3,1,512],[3,2,128],[3,3,32],[2,3,16],[2,2,8],[2,1,4],[1,3,2]],score:0}));await wacht(500);
    await knip('hoek',b[0],b[1]+b[2]/2,b[2],b[2]/2);await knip('goud',b[0]+2,b[1]+b[2]-b[4]-18,b[4]+16,b[4]+16);
    await rond('terug','#undo',150,60);
  },

  'alien-invasie':async({p,open,weg,wacht,veld,teken})=>{
    await open();await p.evaluate(()=>{start();banner=0;player.x=170;});await wacht(700);
    await p.evaluate(()=>{state='paused';banner=0;aliens.forEach(a=>{if(a.r===4&&a.c>1&&a.c<4)a.alive=false;a.y+=90;});shots=[{x:170,y:420,vx:0},{x:170,y:330,vx:0}];bombs=[{x:250,y:400,t:.2}];});
    await wacht(200);await veld('spel',0,270,400,310,840);
    await veld('schuilen',40,440,140,140);
    const los=(naam,k,col)=>teken(naam,([k,col])=>{const c=document.createElement('canvas');c.width=c.height=216;const g=c.getContext('2d');const q=g.createLinearGradient(0,0,0,216);q.addColorStop(0,'#1b2650');q.addColorStop(1,'#0a0f22');g.fillStyle=q;g.fillRect(0,0,216,216);
      const f=col===undefined?(window.capSheet||beeld.capSheet)(k,6):(window.figure||beeld.figure)(k,col,0,6),z=Math.min(190/f.width,190/f.height);g.drawImage(f,108-f.width*z/2,108-f.height*z/2,f.width*z,f.height*z);return c.toDataURL('image/webp',.88);},[k,col]);
    await los('rood','inktvis','#ff6b68');await los('paars','krab','#a97bff');await los('blauw','octopus','#4f9dff');await los('ufo','ufo',0);
    for(const k of['drie','snel','door','schild','ijs','bom','herstel','leven'])await los('c-'+k,k);
  },

  blokken:async({p,open,wacht,knip})=>{
    await open();await p.evaluate(()=>{newGame();const c=COLORS;grid.fill(0);
      for(let x=0;x<8;x++)if(x<3||x>4){grid[6*8+x]=c[(x*3)%8];}for(let x=0;x<8;x++)if(x!==3)grid[7*8+x]=c[(x*5+1)%8];
      const s=q=>SHAPES.find(s=>JSON.stringify(s.cells)===JSON.stringify(q));
      tray=[{sh:s([[0,0],[1,0],[0,1]]),col:c[5]},{sh:s([[0,0],[1,0],[2,0]]),col:c[3]},{sh:s([[0,0],[1,0],[0,1],[1,1]]),col:c[1]}];beeld.pak();
      const sh=tray[0].sh;drag={k:0,lift:0,x:bx+(3+sh.W/2)*cs,y:by+(6+sh.H/2)*cs,id:99,t:1};wake();});
    await wacht(400);const g=await p.evaluate(()=>[bx,by,cs,trayY,slotW]);
    await knip('lijn',g[0]-8,g[1]+g[2]*4.6,g[2]*8+16,g[2]*3.6);
    await p.evaluate(()=>{drag=null;wake();});await wacht(200);await knip('lade',12,g[3]-g[2]*1.5,366,g[2]*3);
    await p.evaluate(()=>{grid=grid.map((v,i)=>(i%8+(i>>3))%2?COLORS[i%7]:0);tray=[tray[2],null,null];wake();});await wacht(200);await knip('vol',g[0]+g[2]*2,g[1]+g[2]*2,g[2]*4,g[2]*4);
  },

  'boter-kaas-eieren':async({p,open,wacht,rond})=>{
    await open();await p.evaluate(()=>{setMode('duo');setSize(3);$('go').click();});await wacht(500);
    for(const i of[0,1,4,2,8]){await p.evaluate(i=>place(i),i);await wacht(500);}await wacht(1200);await rond('drie','#board',372,372);
    await p.evaluate(()=>{state='start';$('start').hidden=false;});await wacht(200);await rond('grootte','#sizes',300,90);
  },

  breakout:async({p,open,wacht,veld})=>{
    await open();await p.evaluate(()=>{start(1);launch();banner=0;});await wacht(300);
    await p.evaluate(()=>{state='paused';banner=0;bricks.forEach((b,i)=>{if(b.y>120&&i%3===0)b.alive=false;});paddle.x=200;balls=[{x:230,y:250,vx:200,vy:-200,r:6,trail:[]}];});await wacht(900);
    await veld('spel',0,60,400,220);await p.evaluate(()=>{balls=[{x:212,y:540,vx:200,vy:-200,r:6,trail:[]}];paddle.x=200;});await wacht(100);await veld('plankje',100,500,200,100);
    await p.evaluate(()=>{balls=[];drops=['breed','multi','snel','laser','leven'].map((type,i)=>({x:40+i*80,y:400,type}));});await wacht(150);
    for(const[i,k]of['breed','multi','snel','laser','leven'].entries())await veld('c-'+k,18+i*80,378,44,44);
    await p.evaluate(()=>{drops=[];const b=bricks[0];bricks=[1,2,3,4].map((hp,i)=>({...b,x:20+i*44,y:300,hp,max:hp,steel:false,alive:true,hue:i*70})).concat([{...b,x:300,y:300,steel:true,hp:1,max:1,alive:true}]);beeld.maat();});await wacht(900);
    await veld('sterk',108,275,90,66);await veld('staal',285,275,66,66);
  },

  bubbels:async({p,open,wacht,veld})=>{
    await open();await p.evaluate(()=>{$('go').click();});await wacht(2300);
    await p.evaluate(()=>{banner=0;cur=makeBall('gewoon');const c=[...grid.values()].find(b=>b.r===5&&b.c===7);cur.col=c?c.col:cur.col;aim.x=330;aim.y=330;});await wacht(300);
    await veld('spel',0,165,400,425,840);
    await veld('volgende',400/2+70-45,await p.evaluate(()=>SHOOT_Y+10-40),90,90);await veld('plafond',400/2-74-55,await p.evaluate(()=>SHOOT_Y+14-52),110,90,264);
    const bal=async(n,t)=>{await p.evaluate(t=>{cur={type:t,col:cur.col};},t);await wacht(150);await veld(n,200-27,await p.evaluate(()=>SHOOT_Y-27),54,54);};await bal('regenboog','regenboog');await bal('bom','bom');
  },

  bloemperk:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{begin(3);moved=true;});await wacht(300);
    const klem=v=>Math.max(0,v);
    const sleep=goed=>p.evaluate(goed=>{const free=freeCells(L,tiles);for(const c of tiles.slice().sort((a,b)=>b.n-a.n)){if(c.q)continue;const m=moves(L,free,c,goed?c.n:c.n-1,false).filter(r=>r.w*r.h>1);const z=goed?moves(L,free,c,c.n,true):(()=>{const k=c.n;c.n=0;const u=moves(L,free,c,k-1,false).filter(r=>r.w*r.h>1);c.n=k;return u})();if(z.length){drag={id:99,c,r:z[0]};const r=$('board').getBoundingClientRect();return{x:r.left+ox+z[0].x*cell,y:r.top+oy+z[0].y*cell,w:z[0].w*cell,h:z[0].h*cell,n:c.n,m:z[0].w*z[0].h}}}},goed);
    const kader=async(naam,r)=>{const w=300,h=180;await knip(naam,klem(Math.min(390-w,r.x+r.w/2-w/2)),r.y+r.h/2-h/2-14,w,h);};
    let r=await sleep(true);await wacht(150);await kader('sleep',r);
    await p.evaluate(()=>{begin(7);moved=true;});await wacht(200);r=await sleep(false);await wacht(150);await kader('fout',r);
    await rond('hartjes','#hearts',110,60);await rond('gieter','#hint',116,64);
    const vind=async(naam,n,f)=>{for(let k=n;k<n+20;k++){const r=await p.evaluate(([k,f])=>{begin(k);moved=true;const i=(0,eval)(f)();if(!i)return null;const b=$('board').getBoundingClientRect();return[b.left+ox+(i[0]+.5)*cell,b.top+oy+(i[1]+.5)*cell,cell]},[k,'('+f+')']);
      if(r){await wacht(200);const s=r[2]*1.25;return knip(naam,klem(r[0]-s/2),r[1]-s/2,s,s);}}console.log('niet gevonden',naam);};
    await vind('kei',9,"()=>{const i=L.rock.findIndex(Boolean);return i<0?null:[i%L.W,i/L.W|0]}");
    await vind('pijl',12,"()=>{const c=tiles.find(c=>c.dirs&&!c.q);return c&&[c.x,c.y]}");
    await vind('vraag',18,"()=>{const c=tiles.find(c=>c.q);return c&&[c.x,c.y]}");
    await vind('band',26,"()=>{const i=L.belt.findIndex(Boolean);return i<0?null:[i%L.W,i/L.W|0]}");
  },

  'flower-power':async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{$('play').click();begin(6);moved=true;});await wacht(300);
    const klem=v=>Math.max(0,v);
    // goed: een perk van minstens 2 breed en 2 hoog; fout: een perk waar te veel vakjes of getallen in zitten
    const sleep=goed=>p.evaluate(goed=>{let r=L.sol.find(s=>s.w>1&&s.h>1)||L.sol[0];
      if(!goed)for(let i=0;i<L.sol.length;i++){const s=L.sol[i],b=s.x+s.w<L.W?{...s,w:s.w+1}:{...s,h:s.h+1};if(b.y+b.h<=L.H&&!blocked(b,-1)){r=b;break}}
      drag={id:99,a:{x:r.x,y:r.y},r,on:-1,go:true};wek();const b=$('board').getBoundingClientRect();return{x:b.left+ox+r.x*cell,y:b.top+oy+r.y*cell,w:r.w*cell,h:r.h*cell}},goed);
    const kader=async(naam,r)=>{const w=300,h=200;await knip(naam,klem(Math.min(390-w,r.x+r.w/2-w/2)),r.y+r.h/2-h/2-14,w,h);};
    let r=await sleep(true);await wacht(150);await kader('sleep',r);
    await p.evaluate(()=>{begin(5);moved=true;});await wacht(200);r=await sleep(false);await wacht(150);await kader('fout',r);
    await rond('hartjes','#hearts',110,60);await rond('tip','#hint',116,64);
    const vind=async(naam,n,f)=>{for(let k=n;k<n+20;k++){const r=await p.evaluate(([k,f])=>{begin(k);moved=true;const i=(0,eval)(f)();if(!i)return null;const b=$('board').getBoundingClientRect();return[b.left+ox+(i[0]+.5)*cell,b.top+oy+(i[1]+.5)*cell,cell]},[k,'('+f+')']);
      if(r){await wacht(200);const s=r[2]*1.25;return knip(naam,klem(r[0]-s/2),r[1]-s/2,s,s);}}console.log('niet gevonden',naam);};
    await vind('kei',10,"()=>{const i=L.rock.findIndex(Boolean);return i<0?null:[i%L.W,i/L.W|0]}");
    await vind('pijl',20,"()=>{const c=L.clues.find(c=>c.dirs&&!c.q);return c&&[c.x,c.y]}");
    await vind('vraag',35,"()=>{const c=L.clues.find(c=>c.q);return c&&[c.x,c.y]}");
    await vind('band',28,"()=>{const i=L.belt.findIndex(Boolean);return i<0?null:[i%L.W,i/L.W|0]}");
  },

  codekraker:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{setLevel('normaal');$('go').click();});await wacht(500);
    await p.evaluate(()=>{code=[0,1,2,3];for(const k of[0,2,5,6])place(k);check();});await wacht(1200);
    await p.evaluate(()=>{for(const k of[0,1,3,4])place(k);check();});await wacht(1300);await p.evaluate(()=>{for(const k of[0,1])place(k);});await wacht(400);
    const b=await p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[r.left,r.top,r.width,r.height/rows.length]});
    const rij=await p.evaluate(()=>{const e=$('board').children,a=e[0].getBoundingClientRect(),b=e[2].getBoundingClientRect();return[a.left,a.top,a.width,b.bottom-a.top]});
    await knip('rijen',rij[0]-4,rij[1]-4,rij[2]+8,rij[3]+8);await rond('kleuren','#palette',380,60);await rond('controleer','#check',240,70);
  },

  kevervanger:async({p,open,wacht,knip,teken,rond})=>{
    await open();await p.evaluate(()=>{startLevel(1);setOrient('v');});await wacht(300);
    const deel=async(naam,x,y,b,h,w)=>{const[a,c,s]=await p.evaluate(()=>[fx,fy,cell]);await knip(naam,a+x*s,c+y*s,b*s,h*s,w);};
    await p.evaluate(()=>{ship={...ship,x:cols*.4,y:rows*.4};bugs.forEach((b,i)=>{b.x=cols*(i?.75:.62);b.y=rows*(i?.2:.45);b.vx=b.vy=.0001;b.sp=.0001;});shoot('v');});await wacht(350);
    await p.evaluate(()=>{state='pause'});await wacht(100);const v=await p.evaluate(()=>[cols,rows]);await deel('muur',0,v[1]*.15,v[0],v[1]*.5);
    await p.evaluate(()=>{state='play'});await wacht(2600);await p.evaluate(()=>{state='pause'});await wacht(900);await deel('gevuld',0,v[1]*.15,v[0],v[1]*.5);
    await rond('draai','#shoot',330,76);await rond('doel','#pct',130,66);
    for(const k of['kever','wesp','jager','reus']){await p.evaluate(k=>{startLevel(1);bugs=[makeBug(k,{x:0,y:0})];bugs[0].x=cols/2;bugs[0].y=rows/2;ship.x=2;ship.y=2;floats=[];state='pause';},k);await wacht(150);const m=await p.evaluate(()=>bugs[0].r*4.6+1.5);await deel(k,v[0]/2-m/2,v[1]/2-m/2,m,m);}
    await p.evaluate(()=>{startLevel(8);state='pause';});await wacht(200);const s=await p.evaluate(()=>[guards[0].x+.5,guards[0].y+.5]);await deel('wachter',Math.max(0,s[0]-3.5),Math.max(-1,s[1]-3.5),7,7);
    for(const k of['raket','bom','snel','sterk','hart','traag','wild'])await teken('p-'+k,k=>{const c=document.createElement('canvas');document.body.append(c);const o=document.createElement('canvas');o.width=o.height=216;const g=o.getContext('2d');g.fillStyle='#141b3a';g.fillRect(0,0,216,216);g.save();g.translate(108,108);g.scale(5.4,5.4);(window.paintItem||beeld.item)(g,k,0,0,14);g.restore();c.remove();return o.toDataURL('image/webp',.88);},k);
  },

  'maak-de-som':async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{setMode('easy');newGame();document.querySelectorAll('.overlay').forEach(e=>e.hidden=true);state='play';grid.fill(null);const z=(r,c,v)=>grid[r*9+c]=v;
      z(2,3,3);z(2,4,7);z(2,5,3);for(const[r,c,v]of[[1,2,5],[1,3,8],[1,4,1],[1,5,6],[1,6,4],[2,2,9],[2,6,2],[5,3,4],[5,4,2],[5,2,7],[6,3,8],[6,4,5],[6,2,1],[7,3,6]])if(r!==2||c<2||c>6)z(r,c,v);
      cur=3;left=41;buildBoard();render();});await wacht(700);
    await p.evaluate(()=>choose(3*9+4));await wacht(400);const r=await p.evaluate(()=>{const a=cells[0].getBoundingClientRect(),b=cells[1].getBoundingClientRect();return[a.left,a.top,b.left-a.left]});
    await knip('som',r[0]+r[2]*1.5,r[1]+r[2]*.9,r[2]*6,r[2]*3.3);await rond('cijfer','#cur',84);
    for(const k of['mix','bomb','weg','undo','hint','mark']){await p.evaluate(k=>{$(k).disabled=false;},k);await rond('j-'+k,'#'+k,66);}
  },

  memory:async({p,open,wacht,knip})=>{
    await open();await p.evaluate(()=>{setLevel('makkelijk');$('go').click();});await wacht(500);
    const kaart=i=>p.evaluate(i=>{const r=cards[i].getBoundingClientRect();return[r.left,r.top,r.width,r.height]},i);
    // de tweede van het paar komt naast de eerste te liggen
    await p.evaluate(()=>{const k=deck.indexOf(deck[0],1);pick(0);pick(k);if(k!==1){const a=document.createElement('i'),b=document.createElement('i');cards[1].before(a);cards[k].before(b);a.replaceWith(cards[k]);b.replaceWith(cards[1]);}const g=[...cards[0].parentNode.children].indexOf(cards[0]);window._k=[...cards].indexOf(cards[0].parentNode.children[g+2]);});
    await wacht(1500);const a=await kaart(0),c=await kaart(await p.evaluate(()=>_k));await knip('paar',a[0]-8,a[1]-8,c[0]+c[2]-a[0]+16,a[3]+16);
  },

  mijnenveger:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{setLevel('makkelijk');$('go').click();});await wacht(400);
    await p.evaluate(()=>{const M=[2+9*3,5+9*4,4+9*1,7+9*2,1+9*6,6+9*7];state='play';t0=performance.now();mines=M.length;for(const m of M)grid[m].mine=true;grid.forEach((g,i)=>g.n=nb(i).filter(j=>grid[j].mine).length);open(0);toggleFlag(M[0]);});await wacht(1600);
    const r=await p.evaluate(()=>{const a=cells[0].getBoundingClientRect();return[a.left,a.top,cells[1].getBoundingClientRect().left-a.left]});
    await knip('veld',r[0],r[1]+r[2],r[2]*8,r[2]*4);
    await p.evaluate(()=>{const f=[];grid.forEach((g,i)=>{if(g.flag)f.push(i)});});await knip('vlag',r[0]+r[2]*1.5,r[1]+r[2]*2.5,r[2]*2,r[2]*2);
    await rond('knoppen','.mode',330,64);
  },

  netwerk:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{picked='makkelijk';start();});await wacht(600);
    const h=await p.evaluate(()=>{let n=0;sol.forEach((v,i)=>{for(let k=0;k<4&&mask(i)!==v&&n<9;k++)rot[i]++;if(mask(i)===v)n++;});draw(true);const r=$('board').getBoundingClientRect();return[r.left,r.top,r.width,r.height]});await wacht(900);
    await knip('aan',h[0],h[1],h[2],h[3]*.62);const c=h[2]/5;
    await p.evaluate(()=>toggleLock(6));await wacht(400);await knip('vast',h[0]+c*.85,h[1]+c*.85,c*1.3,c*1.3);
    await rond('hint','#hint',88);await rond('terug','#undo',88);
    await p.evaluate(()=>{picked='expert';start();});await wacht(900);const e=await p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[r.left,r.top,r.width,r.height]});await knip('randen',e[0]-8,e[1]+e[3]*.3,e[2]*.55,e[2]*.42);
  },

  patience:async({p,open,wacht,knip,rond})=>{
    await open(1200);await p.evaluate(()=>{newGame();const k=(s,w)=>s*13+w;   // schoppen, harten, klaveren, ruiten; aas = 0
      const gebruikt=new Set(),pak=(...a)=>{a.forEach(c=>gebruikt.add(c));return a;};up.fill(0);
      found=[pak(k(0,0),k(0,1)),pak(k(1,0)),[],pak(k(3,0),k(3,1),k(3,2))];
      tab=[pak(k(0,12),k(1,11)),pak(k(2,9),k(1,8),k(0,7)),pak(k(1,6)),[],pak(k(3,5),k(2,4)),pak(k(0,9),k(3,8)),pak(k(1,3))];tab.flat().concat(found.flat()).forEach(c=>up[c]=1);
      const rest=[...Array(52).keys()].filter(c=>!gebruikt.has(c));waste=rest.splice(0,3);waste.forEach(c=>up[c]=1);tab[1].unshift(rest.pop(),rest.pop());tab[5].unshift(rest.pop());tab[6].unshift(rest.pop(),rest.pop());stock=rest;layout();});
    await wacht(1500);const b=await p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[r.left,r.top,cw,ch,cw+gx,ch+gy]});
    await knip('eind',b[0]-5,b[1]-6,b[4]*4+4,b[3]+12);await knip('pot',b[0]+b[4]*4.6,b[1]-6,b[4]*2.4+4,b[3]+12,420);
    await knip('veld',b[0]-5,b[1]+b[5]-6,b[4]*7+6,b[3]*2.1);await rond('terug','#undo',160,60);await rond('winkel','#winkel',160,60);
  },

  raketschild:async({p,open,wacht,veld,teken})=>{
    await open();await p.evaluate(()=>{setLevel('normaal');$('go').click();banner=0;});await wacht(400);
    await p.evaluate(()=>{banner=0;enemies=[];launchEnemy(90,0);launchEnemy(300,0);launchEnemy(210,0);enemies.forEach((e,i)=>{const q=[.62,.5,.72][i];e.x=e.sx+(e.tx-e.sx)*q;e.y=e.sy+(e.ty-e.sy)*q;});const e=enemies[0];fire(e.x+4,e.y+16);});await wacht(620);await p.evaluate(()=>{state='paused'});await wacht(200);
    const G=await p.evaluate(()=>GROUND);await veld('spel',0,G-300,400,306);
    await p.evaluate(()=>{enemies=[];blasts=[];missiles=[];parts=[];inv={schild:1,bom:2,ijs:1,vul:1};});await wacht(200);await veld('vakjes',60,G-40,280,96);
    await p.evaluate(()=>{caps=[{x:200,y:300,type:'ijs',vx:0,vy:0,t:0}];});await wacht(200);await veld('capsule',200-34,300-46,68,68);await veld('basis',200-45,G-62,90,90);
    await p.evaluate(()=>{caps=[];planes=[{x:200,y:300,v:60,dropT:9,drops:0}];});await wacht(200);await veld('vliegtuig',200-30,300-30,60,60);
    await p.evaluate(()=>{planes=[];enemies=[];launchEnemy(200,200,true);const e=enemies[0];e.x=200;e.y=300;});await wacht(200);await veld('slim',200-26,300-26,52,52);
    await p.evaluate(()=>{enemies=[];for(const x of[150,200,250]){launchEnemy(200,300);const e=enemies[enemies.length-1];e.tx=x;e.ty=420;aim(e);e.x=x;e.y=x===200?372:366;}launchEnemy(200,190);const a=enemies[3];a.tx=200;a.ty=300;aim(a);a.x=200;a.y=300;});await wacht(200);await veld('splits',200-72,300-72,144,144);
    await p.evaluate(()=>{enemies=[];});
    await p.evaluate(()=>{caps=[];dome=10;});await wacht(200);await veld('koepel',0,G-170,400,200);
    for(const k of['schild','bom','mega','snel','ijs','vul','stad','flits'])await teken('b-'+k,k=>{const o=document.createElement('canvas');o.width=o.height=216;const g=o.getContext('2d');g.fillStyle='#0f1730';g.fillRect(0,0,216,216);const c=(window.slotKey||beeld.vakje)(k),z=180/c.width;g.drawImage(c,18,108-c.height*z/2,180,c.height*z);return o.toDataURL('image/webp',.88);},k);
  },

  snake:async({p,open,wacht,knip})=>{
    await open();await p.evaluate(()=>{$('go').click();state='pause';snake=[];for(let x=9;x>=3;x--)snake.push({x,y:8});for(let y=9;y<=11;y++)snake.push({x:3,y});tailWas={x:3,y:12};food={x:13,y:8,type:'sinaasappel'};});await wacht(300);
    const r=await p.evaluate(()=>{const s=Math.min(innerWidth,innerHeight);return[innerWidth,innerHeight]});await p.screenshot({path:'/tmp/w/snake-test.png'});
    await knip('eten',30,r[1]/2-20,330,170);
  },

  stenenregen:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{start(1);board=Array.from({length:ROWS},()=>Array(COLS).fill(null));});await wacht(100);
    await p.evaluate(()=>{const vorm=Object.keys(SHAPES);for(let r=ROWS-4;r<ROWS;r++)for(let c=0;c<COLS;c++)if(c!==6&&!(r===ROWS-4&&c<4))board[r][c]={k:vorm[((r>>1)*3+(c>>1)*2)%vorm.length],r:0,c:0,n:0,s:c%3};
      spawn('I');turn(1);while(cur.x+cur.m[0].findIndex((_,i)=>cur.m.some(q=>q[i]))<6&&move(1));cur.y=ROWS-7;banner=0;hold_=0;held='T';vuil=true;state='paused';});await wacht(400);
    const g=await p.evaluate(()=>{const r=cv.getBoundingClientRect(),h=holdBox();return[r.left+bx,r.top+by,cell,r.left+h.x,r.top+h.y,h.w,h.h]});
    await knip('rijen',g[0],g[1]+g[2]*(await p.evaluate(()=>ROWS-8)),g[2]*10,g[2]*8,840);await knip('opzij',g[3]-4,g[4]-g[2]*.7,g[5]+8,g[5]+8);await rond('knoppen','#pad',388,64);
  },

  sudoku:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{setLevel('makkelijk');$('go').click();});await wacht(700);
    const r=await p.evaluate(()=>{const q=$('board').getBoundingClientRect();return[q.left,q.top,q.width]});
    await p.evaluate(()=>{const i=[...Array(27).keys()].find(i=>!G.vals[i]);sel=i;G.notes[i]=0;const v=[...Array(27).keys()].filter(j=>!G.vals[j]&&j!==i);const w=v[2],mag=d=>!G.vals.some((x,j)=>x===d&&((j/9|0)===(w/9|0)||j%9===w%9||((j/27|0)===(w/27|0)&&(j%9/3|0)===(w%9/3|0))));G.notes[w]=[1,2,3,4,5,6,7,8,9].filter(mag).reduce((a,d)=>a|1<<d,0);render();});await wacht(900);
    await knip('veld',r[0]-3,r[1]-3,r[2]+6,r[2]/3+8);
    const n=await p.evaluate(()=>{const i=G.notes.findIndex(Boolean),q=cells[i].getBoundingClientRect();return[q.left,q.top,q.width]});await knip('notitie',n[0]-6,n[1]-6,n[2]+12,n[2]+12);
    for(const k of['notes','check','hint','erase'])await rond('k-'+k,'#'+k,66);
  },

  'toren-stapelaar':async({p,open,wacht,knip})=>{
    await open();await p.evaluate(()=>{$('go').click();});await wacht(300);
    for(const d of[0,12,0]){await p.evaluate(d=>{cur.x=stack[stack.length-1].x+d;drop();},d);await wacht(500);}
    await wacht(1300);await p.evaluate(()=>{state='pause';cur.x=stack[stack.length-1].x+46;});await wacht(250);await p.screenshot({path:'/tmp/w/toren-test.png'});
    const y=await p.evaluate(()=>yOf(stack.length)-cam);await knip('rand',40,y-60,310,210);
    await p.evaluate(()=>{state='play';cur.x=stack[stack.length-1].x;drop();});await wacht(160);const t=await p.evaluate(()=>yOf(stack.length-1)-cam);await knip('perfect',40,t-50,310,170);
    await wacht(200);await knip('combo',95,80,200,100);
  },

  'vier-op-een-rij':async({p,open,wacht,knip})=>{
    await open();await p.evaluate(()=>{setMode('duo');$('go').click();});await wacht(500);
    for(const c of[3,3,2,3,4,2,1,5,5]){await p.evaluate(c=>state==='play'&&play(c),c);await wacht(750);}await wacht(900);
    const r=await p.evaluate(()=>{const q=$('board').getBoundingClientRect();return[q.left,q.top,q.width,q.height]});await knip('vier',Math.max(0,r[0]-4),r[1]+r[3]*.42,Math.min(390,r[2]+8),r[3]*.6);
  },

  racebaas:async({p,open,wacht,knip,rond,teken})=>{
    const laadtijd=3500;   // het 3D-beeld in de garage moet eerst laden
    await open();
    await p.evaluate(()=>zetTeam('Turbotijgers'));
    // een race op een vast moment, stilgezet
    const race=async(k,t,f)=>{await p.evaluate(([k,t,f])=>{state='stil';beginRace({baan:baanVan(k),klasse:1,mijn:mijn(['M','Z'],[null,null]),kans:0});state='stil';R.buien=k===11?[[14,400,.5]]:[];$('lampen').hidden=true;for(let i=0;i<t*60;i++)stap(R,1/60);R.nieuws=[];(0,eval)('('+f+')')();teken(.016);kaartBij();torenBij();tekenMini();$('radio').innerHTML='';},[k,t,f.toString()]);await wacht(200);};
    const kaart=()=>p.evaluate(()=>{const q=document.querySelector('.kaart').getBoundingClientRect();return[q.left,q.top,q.width,q.height]});
    // de kwalificatie, stilgezet als beide rijders een sectortijd hebben
    await p.evaluate(()=>{state='stil';beginKwali({baan:baanVan(13),klasse:1,mijn:mijn(['Z','Z'],[null,null]),kans:0,duw:[2,1]},()=>{});state='stil';for(let i=0;i<4000&&R.cars[0].fase<3;i++)stapKwali(R,1/60);R.nieuws=[];$('radio').innerHTML='';teken(.016);kaartBij();torenBij();tekenMini();});await wacht(200);
    const kw=await p.evaluate(()=>{const b=$('kaarten').getBoundingClientRect();return[b.top,b.height]});await knip('kwalificatie',0,kw[0]-2,390,kw[1]);await p.evaluate(()=>{$('tijden').hidden=true;});
    await p.evaluate(()=>{for(let i=0;i<9000&&!R.kwali.tussen;i++)stapKwali(R,1/60);R.nieuws=[];$('radio').innerHTML='';kaartBij();torenBij();});await wacht(200);const tk=await p.evaluate(()=>{const b=$('tussen').getBoundingClientRect();return[b.left,b.top,b.width,b.height]});await knip('afvallen',Math.max(0,tk[0]-6),tk[1]-6,Math.min(390,tk[2]+12),tk[3]+12);await p.evaluate(()=>{$('tussen').hidden=true;$('spel').classList.remove('kwali');});
    await race(13,24,()=>{zetSnel(4);});const bk=await p.evaluate(()=>{const b=$('balk').getBoundingClientRect();return[b.top,b.height]});await knip('versnellen',0,bk[0]-90,390,bk[1]+150);
    await race(13,24,()=>{R.cars[0].mode=2;R.cars[1].mode=0;});let q=await kaart();const y=await p.evaluate(()=>document.querySelector('.meters').getBoundingClientRect().top);await knip('tempo',0,y-4,390,106);
    await race(13,30,()=>{kaarten_[0].pit.onclick();});await knip('pitstop',0,q[1]-4,390,q[3]+10);
    await race(13,24,()=>{for(const a of R.cars.slice(0,2)){a.pos=5;a.gat=.4;a.modus=1;}R.cars[0].modusAan=2;R.cars[0].md=3;});await knip('inhaalmodus',0,y-4,390,q[1]+q[3]-y+10);
    const v=await p.evaluate(()=>{const r=veld.getBoundingClientRect();return[r.left,r.top,r.width,r.height]});
    await race(13,62,()=>{});await knip('rondetijden',0,v[1],200,166,600);
    await race(11,34,()=>{R.regen=.5;R.nat=.45;R.cars[0].band='I';R.cars[1].band='W';kaarten_[0].pit.onclick();});q=await kaart();await knip('regenbanden',0,q[1]-4,390,q[3]+10);
    await p.evaluate(()=>{kaarten_[0].kies.hidden=true;});await race(9,30,()=>{kijk='ver';kijkBij();});await knip('helebaan',0,v[1],390,v[3]-4,700);
    await race(13,26,()=>{const l=R.volg.find(a=>!a.uit);R.sc={s:l.s+60,v:150,tot:1e9};volg=l.mij?l.j:0;if(!l.mij){const m=R.cars[0];m.s=l.s-40;R.volg=R.cars.slice().sort((a,b)=>b.s-a.s);}ver_=null;klok=.3;});await knip('safetycar',0,v[1]+v[3]*.3,390,220);
    // een ongeluk vlak na de klap, met de camera van de herhaling
    await p.evaluate(()=>{state='stil';const k=CIRCUITS.findIndex(c=>c.id==='spa');for(let n=0;n<40;n++){beginRace({baan:baanVan(k),klasse:1,mijn:mijn(['M','Z'],[null,null]),kans:0,zelf:1,deel:'veer',oz:'muur'});state='stil';R.pech=null;for(let i=0;i<20000&&!R.ongelukken.length;i++)stap(R,1/60);const o=R.ongelukken[0];if(o&&o.w===GRINDMUUR&&!R.cars.some(b=>b!==o.a&&!b.uit&&Math.abs(b.s-o.s)<70))break;}$('lampen').hidden=true;for(let i=0;i<140;i++)stap(R,1/60);});await wacht(laadtijd);
    await p.evaluate(()=>{const o=R.ongelukken[0];R.nieuws=[];window.requestAnimationFrame=(f=>g=>g===beeld?0:f(g))(window.requestAnimationFrame);Film.herhaal({a:o.a,t:o.t,van:o.t-.15,tot:o.t+2.2,deel:o.deel,uit:1},()=>{});for(let i=0;i<60&&Film.P&&Film.P.t<o.t+.62;i++)Film.beeld(1/15);$('film').style.visibility='hidden';});await wacht(150);await knip('ongeluk',0,250,390,230);await p.evaluate(()=>{$('film').style.visibility='';Film.dicht();state='stil';});
    await p.evaluate(()=>{B.stuk=['voor','veer'];toonHub('race');});await wacht(600);const hs=await p.evaluate(()=>{const l=document.querySelectorAll('.schade'),a=l[0].getBoundingClientRect(),b=l[1].getBoundingClientRect();return[a.top,b.bottom];});await knip('herstellen',4,hs[0]-6,382,hs[1]-hs[0]+12);await p.evaluate(()=>{B.stuk=[null,null];});
    await p.evaluate(()=>{maakTeam();toonStap(1);$('hubrol').scrollTop=64;});await wacht(300);const st=await p.evaluate(()=>{const e=document.querySelector('.startautos').getBoundingClientRect(),z=document.querySelector('.startautos .ding').getBoundingClientRect();return[z.top,z.height]});await knip('team',6,st[0]-4,378,st[1]+8,700);
    await p.evaluate(()=>{maakSpel({naam:'Turbotijgers',kleur:'oranje',auto:'kompas',rijders:['ALB','PER']});stopTeam();geefTraining('ALB',9);B.kaart.ALB=2;B.heeft.ALB=2;for(const s of['tempo','tempo','start'])train(ALLES.ALB,s);geefTraining('ALB',5);trainScherm(ALLES.ALB);});await wacht(200);
    const tr=await p.evaluate(()=>{const a=document.querySelector('.trainlijst').getBoundingClientRect(),b=document.querySelector('.trainlijst').previousSibling.getBoundingClientRect();return[b.top,a.top+165]});await knip('trainen',6,tr[0]-4,378,tr[1]-tr[0],700);
    await p.evaluate(()=>{B.pit={n:2,p:5,t:{wissel:2,zeker:1,weg:1},dag:-1};pitScherm();});await wacht(200);const pt=await p.evaluate(()=>{const a=document.querySelector('.trainlijst'),b=a.previousSibling.getBoundingClientRect(),e=a.getBoundingClientRect();return[b.top,e.bottom];});await knip('pitteam',6,pt[0]-4,378,pt[1]-pt[0]+8,700);await p.evaluate(()=>{B.pit={n:1,p:0,t:{},dag:-1};});
    // sponsors kiezen, met een vast voorstel
    await p.evaluate(()=>{window.races_=B.races;B.races=3;B.sponsor={nu:null,vorig:null,vorm:[],bod:[{id:'zwaluw',soort:'top',p:10,n:2,nu:0,races:3,nog:3,zwaar:0,loon:50},{id:'eekhoorn',soort:'punten',p:0,n:18,nu:0,races:3,nog:3,zwaar:1,loon:100},{id:'bliksem',soort:'inhaal',p:0,n:24,nu:0,races:3,nog:3,zwaar:2,loon:180}]};sponsorScherm();});await wacht(500);
    const sp=await p.evaluate(()=>{const e=document.querySelectorAll('.sponsor');return[e[0].getBoundingClientRect().top,e[1].getBoundingClientRect().bottom];});await knip('sponsor',6,sp[0]-6,378,sp[1]-sp[0]+12,700);await p.evaluate(()=>{B.races=races_;B.sponsor={nu:null,vorig:null,vorm:[],bod:null};});
    await p.evaluate(()=>{for(const x of alleX())if(x.van<3&&!x.oud&&x.soort==='deel'){B.heeft[x.id]=2;B.kaart[x.id]=2;}toonHub('garage');if(window.Showroom)Showroom.zicht.hoek=.7;});await wacht(laadtijd);
    const kd=await p.evaluate(()=>{const s=document.querySelector('.kijk').getBoundingClientRect();return[s.top,s.height]});await knip('kijken',6,kd[0]-4,378,kd[1]+8);
    const g=await p.evaluate(()=>{$('hubrol').scrollTop=document.querySelector('.slots').offsetTop-20;const s=document.querySelector('.slots').getBoundingClientRect();return[s.top,s.height]});await knip('garage',6,g[0]-4,378,g[1]+8);
    await p.evaluate(()=>{const v=B.klasse;B.klasse=10;for(const x of DELEN)if(x.f)B.heeft[x.id]=2;slot='batterij';toonHub('garage');$('hubrol').scrollTop=$('hubrol').querySelector('.rooster').offsetTop-60;B.klasse=v;for(const d of $('hubrol').querySelector('.rooster').children)d.querySelectorAll('.kbalk').forEach(k=>k.remove());slot='motor';});await wacht(200);
    const ac=await p.evaluate(()=>{const s=document.querySelector('.rooster').getBoundingClientRect(),d=document.querySelectorAll('.rooster .ding')[3].getBoundingClientRect();return[s.top,d.bottom]});await knip('batterij',6,ac[0]-4,378,ac[1]-ac[0]+8,840);
    // een zelfgekleurde helm
    await p.evaluate(()=>{B.helmen=[{a:'#1b8cf1',b:'#f4f5f7',c:'#ffd21e',v:'#ffd21e',p:7,naam:'Bliksem',van:'ALB'}];helmScherm(ALLES.ALB);});await wacht(2500);const hm=await p.evaluate(()=>{const a=document.querySelector('.helmkijk').getBoundingClientRect(),b=document.querySelector('.kleurstippen').getBoundingClientRect();return[a.top,b.bottom];});await knip('helm',6,hm[0]-4,378,hm[1]-hm[0]+4,700);await p.evaluate(()=>{B.helmen=[];});
    await p.evaluate(()=>toonHub('rijders'));await wacht(200);const r=await p.evaluate(()=>{const s=document.querySelector('.rijders2').getBoundingClientRect();return[s.top,s.height]});await knip('rijders',6,r[0]-4,378,r[1]+8,700);
    await p.evaluate(()=>{B.heeft.ALB=11;B.kaart.ALB=22;B.munten=2400;const m=RIJDSTATS;for(let i=0;i<30;i++){geefTraining('ALB',12);train(ALLES.ALB,m[i%6]);}B.tr.ALB.p=5;trainScherm(ALLES.ALB);});await wacht(200);
    const ms=await p.evaluate(()=>{const q=$('hubrol'),e=q.lastChild.lastChild;q.scrollTop=9999;const s=e.getBoundingClientRect();return[s.top,s.height]});await knip('meester',6,ms[0]-4,378,ms[1]+8,700);
    await p.evaluate(()=>{const oud=JSON.stringify(B);dicht_();B.heeft.ALO=3;B.tr.ALO={p:0,t:{tempo:2}};B.stoel=['ALB','BOT'];toonHub('rijders');vraagVerkoop(ALLES.ALO);window.terug_=()=>{B=JSON.parse(oud);dicht_();};});await wacht(200);const vk=await p.evaluate(()=>{const s=$('vel').firstElementChild.getBoundingClientRect();return[s.left,s.top,s.width,s.height]});await knip('verkopen',vk[0],vk[1],vk[2],vk[3],700);await p.evaluate(()=>terug_());
    await p.evaluate(()=>{B.klasse=TOPKLASSE;B.seizoen=null;nieuwSeizoen();B.seizoen.race=3;const u=['#0','1-0','3-0','4-0','#1','2-0','2-1','1-1'];telPunten(u.map(sl=>({sl})),PUNTEN);telPunten(['1-0','#0','2-1','4-0','#1','3-0','4-1'].map(sl=>({sl})),PUNTEN);toonHub('stand');});await wacht(200);
    const tp=await p.evaluate(()=>{const s=$('hubrol').children[1].getBoundingClientRect(),d=$('hubrol').querySelectorAll('.tabel>div')[4].getBoundingClientRect();return[s.top,d.bottom]});await knip('topklasse',6,tp[0]-2,378,tp[1]-tp[0]+4,700);
    await p.evaluate(()=>{B.topRtitels=1;B.rtitels=3;B.topTitels=2;B.titels=6;standBlad=1;toonHub('stand');$('hubrol').scrollTop=document.querySelector('.prijzen').offsetTop-60;});await wacht(400);
    const pk=await p.evaluate(()=>{const s=document.querySelector('.prijzen').getBoundingClientRect(),d=document.querySelector('.prijs_').getBoundingClientRect();return[s.top,d.height]});await knip('teampagina',10,pk[0]-8,370,pk[1]+16,700);await p.evaluate(()=>{standBlad=0;});
    await p.evaluate(()=>{B.klasse=1;B.seizoen=null;B.boost={snel:1,tempo:1,verdedigen:2};toonHub('race');keusBoost=[null,null];const i=CIRCUITS.findIndex(c=>c.id==='monza');kiesBoost(0,{i,c:CIRCUITS[i],sprint:false,baan:baanVan(i)},()=>{});});await wacht(400);
    const bo=await p.evaluate(()=>{const l=document.querySelectorAll('#vel .boostkeus'),a=l[0].getBoundingClientRect(),b=l[3].getBoundingClientRect();return[a.left,a.top,a.width,b.bottom-a.top]});await knip('boosts',bo[0]-6,bo[1]-6,bo[2]+12,bo[3]+12,684);await p.evaluate(()=>dicht_());
    await teken('koffer',()=>{const c=doek(216,216),h=doek(208,160);const g=c.getContext('2d');g.fillStyle='#27325c';g.fillRect(0,0,216,216);tekenKoffer(h.getContext('2d'),208,160,'goud',0);g.drawImage(h,4,24);return c.toDataURL('image/webp',.85);});
  },

  rinkelburcht:async({p,open,wacht,knip,rond,teken})=>{
    await open(300);await p.waitForFunction(()=>klaar,null,{timeout:90000});
    // vooruitspoelen zonder beeld, met alleen wat op het plaatje hoort
    await p.evaluate(()=>{SCHUIF.haalDag();document.getElementById('go').click();state='pauze';for(let i=0;i<1400;i++){if(i%34===0)SCHUIF.gooi((Math.random()-.5)*5);SCHUIF.stap();}bits=[];rij.length=0;document.getElementById('meld').innerHTML='';});
    const beeldt=async f=>{await p.evaluate(f||(()=>{}));await p.evaluate(()=>{document.getElementById('meld').innerHTML='';bits=[];tellers();tekenFx(0);beeld.teken(1,0,0);});await p.evaluate(()=>new Promise(k=>{wek();requestAnimationFrame(()=>requestAnimationFrame(k));}));await wacht(150);};
    const y=await p.evaluate(()=>[beeld.scherm(0,4.6,M.ACHTER).y,beeld.scherm(0,M.DUWH,M.ACHTER).y,beeld.scherm(0,0,M.GOOT).y,beeld.scherm(0,-.9,M.VOOR).y]);
    await beeldt();await p.evaluate(()=>{for(const e of['boosts','bak','schud'])document.getElementById(e).style.visibility='hidden';document.querySelector('.top').style.visibility='hidden';});
    await knip('schuif',20,y[1]-60,350,215);await knip('rand',0,y[3]-175,390,205);
    await p.evaluate(()=>{for(const e of['boosts','bak','schud'])document.getElementById(e).style.visibility='';SCHUIF.B.boost={muur:2,regen:1,reus:1};SCHUIF.B.meter=45;});await beeldt();
    await rond('bakje','#bak',200,92);await rond('schudden','#schud',200,92);await rond('boosts','#boosts',270,86);
    // het startscherm en de tegel: de hele kast met enkele beestjes erop
    await p.setViewportSize({width:800,height:450});await wacht(1200);
    await p.evaluate(()=>{for(const e of['boosts','bak','schud','fx'])document.getElementById(e).style.visibility='hidden';document.querySelector('.top').style.visibility='hidden';document.getElementById('meld').style.display='none';
      const g=SCHUIF.dingen.filter(d=>d.k!=='goud'||d.y<-.2).forEach(d=>d.y=d.py=-9);
      for(const[p,x,y,z,h]of[[1,-1.9,.62,1.9,.5],[17,1.75,.62,2.1,-.5],[9,-.1,.66,1.2,0],[4,-.95,1.35,-1.55,.25],[23,1.1,1.35,-1.6,-.2]])SCHUIF.dingen.push({k:'prijs',p,x,y,z,px:x,py:y,pz:z,q:{x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)},q0:{x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)}});
      for(const[x,y,z,a]of[[-.9,3.1,-1.2,.9],[.9,2.5,-.6,-.7],[.1,4,-1.6,.5]])SCHUIF.dingen.push({k:'goud',p:-1,x,y,z,px:x,py:y,pz:z,q:{x:Math.sin(a/2),y:0,z:0,w:Math.cos(a/2)},q0:{x:Math.sin(a/2),y:0,z:0,w:Math.cos(a/2)}});
      beeld.maat(W,H,{boven:20,onder:-20,zij:0,ruim:.5});wek();});
    await wacht(600);await knip('voorplaat',0,30,800,371,840);if(process.env.TEGEL)await p.screenshot({path:process.env.TEGEL,clip:{x:0,y:0,width:800,height:450}});
    if(await p.evaluate(()=>licht))return;   // de munten en de prijs zijn voor beide lay-outs dezelfde
    for(const k of['rood','ster','muur','regen','reus','cadeau'])await teken(k,k=>{const c=document.createElement('canvas');c.width=c.height=216;const g=c.getContext('2d');g.fillStyle='#3659b4';g.fillRect(0,0,216,216);TEKEN.munt(g,k,108,108,88);return c.toDataURL('image/webp',.9);},k);
    await teken('prijs',async()=>{const i=new Image();i.src='prijzen.webp';await i.decode();const c=document.createElement('canvas');c.width=c.height=216;const g=c.getContext('2d');g.fillStyle='#3659b4';g.fillRect(0,0,216,216);g.drawImage(i,0,800,200,200,8,8,200,200);return c.toDataURL('image/webp',.9);});
  },
  vuurvliegjes:async({p,open,wacht,veld,knip})=>{
    // zet het spel stil met alleen wat op het plaatje hoort, en tekent één beeld
    const beeld=async(n,f)=>{await p.evaluate(([n,f])=>{state='pauze';document.querySelectorAll('.overlay').forEach(e=>e.hidden=true);begin(n);dieren=[];wespen=[];knoppen=[];misten=[];teksten=[];vonken=[];koningin=null;leer=false;
      window.dier=(k,x,y,r,z)=>{const d=nieuwDier(k,x,y);d.leeft=2;d.r=r||0;d.fase=x;d.slaapt=!!z;return d;};
      window.kring=(x,y,a,b,deel)=>{for(let i=0;i<=60;i++){const h=i/60*6.283*deel-1.9;draad.push({x:x+Math.cos(h)*a,y:y+Math.sin(h)*b});}};
      (0,eval)('('+f+')')();teken(1.2,0);document.getElementById('dag').style.opacity=0;},[n,f.toString()]);await wacht(60);await p.evaluate(()=>teken(1.2,0));};
    await open();
    await beeld(3,()=>{kring(195,330,118,74,.93);for(const[x,y,r]of[[140,310,.6],[190,290,-.5],[240,325,1],[175,365,2.4],[225,372,-2]])dier(0,x,y,r);dier(1,345,280,.8);dier(1,60,400,-.6);});await veld('lus',15,235,360,190);
    await beeld(18,()=>{L.potten=[{k:0,nodig:4,totaal:9},{k:1,nodig:7,totaal:7},{k:2,nodig:0,totaal:8}];});await knip('potjes',10,58,370,62);
    await beeld(18,()=>{L.potten=[];tijd=L.vol*.45;});await knip('nacht',5,108,380,48);
    await beeld(3,()=>{kring(195,330,98,66,1);for(const[x,y,r]of[[150,320,.6],[195,300,-.5],[238,325,1],[172,360,2.4],[220,362,-2]])dier(0,x,y,r);effecten=[{lus:draad.slice(),mx:195,my:330,t:.08}];tekst('5 in één lus!',195,330,1.5,30);tekst('+3 munten, +3 seconden',195,358,1.5,15,'#ffe9b8');teksten.forEach(q=>q.l=.3);draad=[];});await veld('veel',15,240,360,180);
    await beeld(4,()=>{kring(255,330,70,58,.85);for(const[x,y,r]of[[230,315,.6],[272,310,-.5],[250,352,1]])dier(0,x,y,r);effecten=[{lus:Array.from({length:40},(_,i)=>({x:105+Math.cos(i/40*6.283)*62,y:335+Math.sin(i/40*6.283)*56})),mx:105,my:335,t:.05}];tekst('Ketting ×3  +1',120,275,1.4,20,'#9fe8ff');teksten.forEach(q=>q.l=.3);});await veld('ketting',15,240,360,180);
    await beeld(4,()=>{kring(195,330,92,66,.9);for(const[x,y,r]of[[155,320,.6],[200,300,-.5],[240,332,1],[185,362,2.4],[60,290,1],[330,300,-1],[320,380,2],[75,385,.3]])dier(4,x,y,r);});await veld('goud',15,240,360,180);
    const een=async(naam,f,m=64)=>{await beeld(3,f);await veld(naam,200-m/2,300-m/2,m,m);};
    await een('geel',()=>dier(0,200,300,.5));await een('blauw',()=>dier(1,200,300,.5));await een('roze',()=>dier(2,200,300,.4));await een('groen',()=>dier(3,200,300,.5));
    await een('slaper',()=>dier(0,198,306,.2,true));await een('koningin',()=>{koningin={x:200,y:302,r:.2};},96);
    await een('gast',()=>{gast={m:19,x:200,y:294,r:.15};},112);await een('hoornaar',()=>wespen.push({x:200,y:298,r:.5,fase:1.4}),72);
    await een('vleermuis',()=>{vleer={x:200,y:300,y0:300,v:1,t:2};},112);await een('mist',()=>{dier(0,172,330,.5);dier(3,226,276,.5);misten.push({x:205,y:303,r:70});},150);
    await een('knop',()=>knoppen.push({x:200,y:296,open:0,dicht:0,fase:0}),92);await een('ster',()=>{ster={x:188,y:316,vx:-40,vy:60};},92);
  },

  snoetjes:async({open,teken})=>{
    await open();
    // bordjes naast elkaar: kleur per vakje, en per vakje x (kruisje), r (rood kruisje), D (dier), o (aangewezen) of .
    const breed=(naam,h,lijst)=>teken(naam,([h,lijst])=>{
      const c=doek(840,h),g=c.getContext('2d');grond(g,840,h,'kussen');
      for(const{x,y,s,kol,k,m,dier}of lijst){
        const n=m.length/kol,p=s*.16;g.save();if(!licht){g.shadowColor='rgba(24,10,4,.5)';g.shadowBlur=14;g.shadowOffsetY=6;}g.fillStyle='#6d4726';g.beginPath();g.roundRect(x-p,y-p,kol*s+2*p,n*s+2*p,p*1.6);g.fill();g.restore();g.lineWidth=p*.6;g.strokeStyle='#c99a63';g.stroke();
        for(let i=0;i<m.length;i++){const a=x+i%kol*s,b=y+Math.floor(i/kol)*s;tegel(g,'kussen',a,b,s,KLEUR[+k[i]],zaad(i+3),true);
          if(m[i]==='D')g.drawImage(beeldje(dier||'pinguin','geen',Math.round(s)),a,b);
          if(m[i]==='x'||m[i]==='r'){g.save();g.translate(a+s/2,b+s/2);kruis(g,s,'kussen');if(m[i]==='r'){g.strokeStyle='#e0263e';g.lineWidth=s*.08;const l=s*.19;g.beginPath();g.moveTo(-l,-l);g.lineTo(l,l);g.moveTo(l,-l);g.lineTo(-l,l);g.stroke();}g.restore();}
          if(m[i]==='o'||m[i]==='D'&&dier==='vos'){g.strokeStyle='#fff';g.lineWidth=s*.08;g.beginPath();g.roundRect(a+s*.05,b+s*.05,s*.9,s*.9,s*.19);g.stroke();g.strokeStyle='#ffb347';g.lineWidth=s*.035;g.stroke();}}
      }
      return c.toDataURL('image/webp',.85);
    },[h,lijst]);
    await breed('regels',270,[
      {x:36,y:27,s:72,kol:3,k:'003033333',m:'Dx.x.....'},
      {x:312,y:27,s:72,kol:3,k:'152437608',m:'.x.xDx.x.',dier:'poes'},
      {x:588,y:27,s:72,kol:3,k:'777767777',m:'xxxxDxxxx',dier:'kuiken'}]);
    await teken('levels',()=>{   // de knop bovenaan en een stukje van de lijst
      const c=doek(840,250),g=c.getContext('2d'),vak=(x,y,b,h,r,k)=>{g.fillStyle=k;g.beginPath();g.roundRect(x,y,b,h,r);g.fill();};grond(g,840,250,'kussen');g.textAlign='center';g.textBaseline='middle';
      vak(40,89,280,72,36,'#1d264a');g.fillStyle='#f4f0e6';g.font='400 34px Bungee, Impact, sans-serif';g.fillText('LEVEL 24',168,127);g.beginPath();g.moveTo(278,121);g.lineTo(298,121);g.lineTo(288,133);g.fill();
      g.strokeStyle='#3a2414';g.lineWidth=9;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(342,125);g.lineTo(386,125);g.moveTo(370,109);g.lineTo(386,125);g.lineTo(370,141);g.stroke();
      vak(410,20,400,210,18,'#1f2a55');for(let i=0;i<8;i++){const x=426+i%4*94,y=36+Math.floor(i/4)*92;vak(x,y,86,86,14,i===7?'#ffb347':'#3a456e');g.fillStyle=i===7?'#0b0f1d':i===3?'#ffb347':'#f4f0e6';g.font='400 32px Bungee, Impact, sans-serif';g.fillText(17+i,x+43,y+46);}
      return c.toDataURL('image/webp',.85);});
    await teken('tweelingen',()=>{   // een echt bord, opgelost
      const Q=puzzelUit(LEVELS2.split(' ')[0],0),n=Q.n,s=46,c=doek(840,n*s+44),g=c.getContext('2d'),x0=(840-n*s)/2;grond(g,840,c.height,'kussen');lade(g,'kussen',x0-13,9,n*s+26,13);
      for(let i=0;i<n*n;i++){const x=x0+i%n*s,y=22+Math.floor(i/n)*s;tegel(g,'kussen',x,y,s,KLEUR[Q.k[i]],zaad(i+3),true);if(Q.opl.indexOf(i)>=0)g.drawImage(beeldje('pinguin','geen',s),x,y);}
      return c.toDataURL('image/webp',.85);});
    await teken('tikken',()=>{
      const c=doek(840,250),g=c.getContext('2d');grond(g,840,250,'kussen');
      [['1 tik',KLEUR[3],'x'],['2 tikken',KLEUR[1],'d'],['slepen',KLEUR[2],'s']].forEach(([t,k,w],i)=>{const x=[60,300,540][i],n=w==='s'?2:1,s=w==='s'?120:150;
        for(let j=0;j<n;j++){const a=x+j*s,y=30+(150-s)/2;tegel(g,'kussen',a,y,s,k,zaad(i+j),true);if(w==='d')g.drawImage(beeldje('pinguin','geen',s),a,y);else{g.save();g.translate(a+s/2,y+s/2);kruis(g,s,'kussen');g.restore();}}
        g.font='600 34px Outfit, sans-serif';g.textAlign='center';g.fillStyle='#3a2414';g.fillText(t,x+n*s/2,222);});
      return c.toDataURL('image/webp',.85);});
    await breed('zelf',420,[{x:225,y:20,s:76,kol:5,k:'0011100311223112234422444',m:'..x...xxx.xxDxx.xxx...x..'}]);
    await breed('vanzelf',300,[{x:60,y:30,s:48,kol:5,k:'0011100311223112234422444',m:'............D............'},{x:540,y:30,s:48,kol:5,k:'0011100311223112234422444',m:'..x...xxx.xxDxx.xxx...x..'}]);
    await teken('stap',()=>{
      const c=doek(840,230),g=c.getContext('2d');grond(g,840,230,'kussen');g.textAlign='center';g.lineCap='round';g.lineJoin='round';
      [[270,'M19 13l-6 6 6 6M13 19h12a6 6 0 0 1 0 12h-6','Terug'],[570,'M30.500 17A10 10 0 1 0 32 22M31 11v6.500h-6.500','Opnieuw']].forEach(([x,d,naam])=>{
        g.fillStyle='#1d264a';g.beginPath();g.arc(x,92,66,0,7);g.fill();g.save();g.translate(x-66,26);g.scale(3,3);g.strokeStyle='#f4f0e6';g.lineWidth=2.4;g.stroke(new Path2D(d));g.restore();
        g.fillStyle='#3a2414';g.font='600 34px Outfit, sans-serif';g.fillText(naam,x,204);});
      return c.toDataURL('image/webp',.85);});
    await teken('hartjes',()=>{const c=doek(840,170),g=c.getContext('2d');grond(g,840,170,'kussen');for(let i=0;i<3;i++)hartje(g,270+i*150,88,52,i<2);return c.toDataURL('image/webp',.85);});
    await breed('kleintje',290,[{x:260,y:21,s:80,kol:4,k:'332233221322',m:'........o...'}]);
    await breed('lijn',290,[{x:180,y:21,s:80,kol:6,k:'333222444222333777',m:'......oooxxx......'}]);
    for(const id of['lamp','gom','loep'])await teken(id,id=>{const c=doek(216,216),g=c.getContext('2d');g.fillStyle='#f0e2c8';g.fillRect(0,0,216,216);g.translate(108,108);g.scale(1.75,1.75);HULPBEELD[id](g);return c.toDataURL('image/webp',.85);},id);
    await teken('pittig',()=>{const c=doek(216,216),g=c.getContext('2d');g.fillStyle='#f0e2c8';g.fillRect(0,0,216,216);tegel(g,'kussen',2,2,212,KLEUR[0],zaad(2),true);g.translate(108,116);snoet(g,'tijger','goud',196);return c.toDataURL('image/webp',.85);});
    await teken('winkel',()=>{const c=doek(840,230),g=c.getContext('2d');grond(g,840,230,'juweel');['konijn','leeuw','panda','eenhoorn','poes'].forEach((d,i)=>{const x=20+i*160;tegel(g,['kussen','snoep','hout','juweel','zee'][i],x,35,160,KLEUR[[3,2,7,4,1][i]],zaad(i),true);g.drawImage(beeldje(d,['strik','goud','bloem','geen','zilver'][i],160),x,35);});return c.toDataURL('image/webp',.85);});
  },

  zeeslag:async({p,open,wacht,knip,rond})=>{
    await open();await p.evaluate(()=>{setLevel('normaal');$('go').click();});await wacht(1500);
    const own=await p.evaluate(()=>{const q=$('own').getBoundingClientRect();return[q.left,q.top,q.width]});await knip('vloot',own[0]-8,own[1]+own[2]*.42,own[2]+16,own[2]*.58);await rond('schud','.setupbar',380,64);
    await p.evaluate(()=>{$('ready').click();const s=foe.ships[2],w=[...Array(100).keys()].filter(i=>foe.grid[i]<0);for(const i of s.cells)fire(foe,i);const g=foe.ships[1];fire(foe,g.cells[1]);fire(foe,g.cells[2]);for(const i of[3,27,55,71,88])if(foe.grid[i]<0)fire(foe,i);turn='me';draw();window._z=[s.cells,g.cells,w.filter(i=>foe.shot[i]===1&&i>19&&i<80&&i%10>0&&i%10<9)];});await wacht(1200);
    const vak=async(n,cel,b)=>{const q=await p.evaluate(c=>c.map(i=>{const r=eCells[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]}),cel);const x=q.reduce((a,v)=>a+v[0],0)/q.length,y=q.reduce((a,v)=>a+v[1],0)/q.length,s=q[0][2]*b;await knip(n,Math.max(0,Math.min(390-s,x-s/2)),y-s/2,s,s);};
    const z=await p.evaluate(()=>_z);await vak('gezonken',z[0],5);await vak('raak',[z[1][1],z[1][2]],4);await vak('mis',[z[2][0]],3);
    const e=await p.evaluate(()=>{const q=$('enemy').getBoundingClientRect();return[q.left,q.top,q.width]});await knip('schieten',e[0]-6,e[1],e[2]+12,e[2]*.6);
  },
};
