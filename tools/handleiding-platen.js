// Maakt de plaatjes van de handleidingen: speelt per game een voorbeeld na en knipt daar stukjes uit.
//   node tools/handleiding-platen.js              alle games
//   node tools/handleiding-platen.js snake 2048   alleen deze
//   node tools/handleiding-platen.js --klassiek snake   hetzelfde voor de klassieke modus, in handleiding/klassiek/
// Heeft Playwright nodig. Verandert het uiterlijk van een game, draai dit dan opnieuw en kijk de plaatjes na.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),RECEPTEN=require('./handleiding-recepten.js'),KLASSIEK=require('./handleiding-klassiek.js');

(async()=>{
  const server=http.createServer((q,r)=>{
    let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';
    fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(d||'');});
  }).listen(0,'127.0.0.1');
  await new Promise(k=>server.once('listening',k));
  const basis=`http://127.0.0.1:${server.address().port}/games/`,browser=await chromium.launch(),klassiek=process.argv.includes('--klassiek'),namen=process.argv.slice(2).filter(a=>a!=='--klassiek');
  for(const naam of namen.length?namen:Object.keys(RECEPTEN)){
    // één spel met twee lay-outs leest 'games-modus' zelf, de andere hebben een klassiek.html
    const zelf=fs.readFileSync(path.join(ROOT,'games',naam,'index.html'),'utf8').includes('games-modus');
    if(klassiek&&!fs.existsSync(path.join(ROOT,'games',naam,'handleiding/klassiek')))continue;
    const c=await browser.newContext({viewport:{width:390,height:780},deviceScaleFactor:3,hasTouch:true}),p=await c.newPage();
    if(klassiek)await p.addInitScript(()=>localStorage.setItem('games-modus','klassiek'));
    p.on('pageerror',e=>console.log(naam,'FOUT',e.message));
    await p.clock.setFixedTime(new Date('2026-09-15T12:00:00'));   // geen feestdag
    // toeval ligt vast, zodat je telkens dezelfde plaatjes krijgt
    await p.addInitScript(()=>{let s=20260915;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};});
    const map=path.join(ROOT,'games',naam,'handleiding',klassiek?'klassiek':'');fs.mkdirSync(map,{recursive:true});
    const bewaar=async(plaat,data)=>fs.writeFileSync(path.join(map,plaat+'.webp'),Buffer.from(data.split(',')[1],'base64'));
    const h={
      p,open:async(ms=700)=>{await p.goto(basis+naam+(klassiek&&!zelf?'/klassiek.html':'/'));if(klassiek&&KLASSIEK[naam])await p.addScriptTag({content:KLASSIEK[naam]});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(ms);},
      // knip een rechthoek uit het scherm; breedte = breedte van het plaatje in pixels
      knip:async(plaat,x,y,b,hg,breedte=b/hg>1.2?840:216)=>{
        const s=(await p.screenshot({clip:{x,y,width:b,height:hg}})).toString('base64');
        await bewaar(plaat,await p.evaluate(async([s,w])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();
          const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/webp',.82);},[s,breedte]));
      },
      // een vierkant (of rechthoek) rond het midden van een element
      rond:async(plaat,sel,b,hg=b,dx=0,dy=0)=>{if(klassiek&&!await p.$(sel))return;   // bestaat niet in de klassieke versie
        const r=await p.evaluate(s=>{const e=typeof s==='string'?document.querySelector(s):null,q=e.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2];},sel);
        await h.knip(plaat,Math.max(0,Math.min(390-b,r[0]-b/2+dx)),Math.max(0,r[1]-hg/2+dy),b,hg);},
      // een stuk van het speelveld van een actiegame, in de eenheden van de game (fx, fy en S)
      veld:async(plaat,x,y,b,hg,breedte)=>{const[a,c,s]=await p.evaluate(()=>[fx,fy,S]);await h.knip(plaat,a+x*s,c+y*s,b*s,hg*s,breedte);},
      // startscherm weg zonder te starten
      weg:()=>p.evaluate(()=>{for(const e of document.querySelectorAll('.overlay'))e.hidden=true;}),
      wacht:ms=>p.waitForTimeout(ms),
      // een plaatje dat de game zelf op een canvas tekent
      teken:async(plaat,f,arg)=>bewaar(plaat,await p.evaluate(f,arg)),
    };
    await RECEPTEN[naam](h);
    const platen=fs.readdirSync(map).filter(f=>f.endsWith('.webp')),kb=platen.reduce((a,f)=>a+fs.statSync(path.join(map,f)).size,0)/1024;
    console.log(naam,platen.length,'plaatjes',Math.round(kb)+' KB');await c.close();
  }
  await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1);});
