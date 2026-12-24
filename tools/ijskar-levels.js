// Laat een nagebootste speler de levels van IJskar spelen, zonder hulpjes.
//   node tools/ijskar-levels.js          alle proeflevels
//   node tools/ijskar-levels.js 1 20 50  alleen deze levels
// Per level: klanten, smaken en gemiddeld geduld, en voor een trage, een gewone en een vlotte speler: gemiddeld aantal sterren, hoe vaak gelukt,
// weggelopen klanten, munten en speeltijd. De speler doet om de zoveel seconden één tik en vergist zich soms. Heeft Playwright nodig.
const {chromium}=require('playwright'),path=require('path');
(async()=>{
  const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:390,height:780}});p.on('pageerror',e=>console.log('FOUT',e.message));
  await p.goto('file://'+path.join(__dirname,'../games/ijskar/index.html'));
  const lv=process.argv.slice(2).map(Number);
  const uit=await p.evaluate(lv=>{
    window.requestAnimationFrame=()=>0;stil=true;SITE_UITLEG.uit=true;const res=[],dt=1/20;
    // wat een speler op dat level ongeveer gekocht heeft
    const zakken=n=>{hoogste=n;B.heeft=SMAKEN.filter(s=>s.prijs).slice(0,Math.floor(n/7)).map(s=>'smaak:'+s.id);B.beter={houder:n>25?1:0,geduld:n>40?1:0,fooi:n>30?1:0};B.gasten=[];};
    function potje(n,sk){
      zakken(n);begin(n);state='play';let wacht=1;
      while(state==='play'&&klok<900){
        stap(dt);wacht-=dt;
        if(giet){if(houders[giet.i].vul>=giet.stop)DOE.gietUit();continue;}
        if(wacht>0)continue;
        if(bij&&!bij.weg&&bij.t>1){DOE.bij();wacht=sk.d;continue;}
        let k=null;for(const q of plaats)if(q&&q.fase==='wacht'&&(!k||(houders[actief].b?volgende(q.o,houders[actief]).a!=='bak'&&volgende(k.o,houders[actief]).a==='bak':false)||q.t<k.t&&(!houders[actief].b||volgende(q.o,houders[actief]).a!=='bak'||volgende(k.o,houders[actief]).a==='bak')))k=q;
        if(!k){wacht=.2;continue;}
        const s=volgende(k.o,houders[actief]);let v=s.v;
        if(s.a==='smaak'&&Math.random()<sk.f)v=L.smaken[Math.floor(Math.random()*L.smaken.length)];
        if(s.a==='giet'){DOE.gietAan();if(giet)giet.stop=.84+Math.random()*.14+(Math.random()<sk.f?.15:0);}
        else if(s.a==='geef')DOE.geef(plaats.indexOf(k));else DOE[s.a](v);
        wacht=sk.d*(.7+Math.random()*.6)+(s.a==='basis'?sk.k:0);
      }
      return{s:sterrenNu(),v:verdiend,w:weg_,t:klok,m:verdiend/L.max};
    }
    for(const n of lv.length?lv:[1,2,3,5,8,10,14,17,20,24,30,40,50,70,100,200,500]){
      zakken(n);const l=maakLevel(n),r=[];
      for(const sk of[{d:1.6,k:1.3,f:.05},{d:1.0,k:.8,f:.03},{d:.62,k:.45,f:.015}]){const N=12;let s=0,g=0,v=0,w=0,t=0,m=0;for(let i=0;i<N;i++){const q=potje(n,sk);s+=q.s;g+=q.s>0;v+=q.v;w+=q.w;t+=q.t;m+=q.m;}
        r.push((s/N).toFixed(1)+'* '+Math.round(g/N*100)+'% weg '+(w/N).toFixed(1)+' '+Math.round(v/N)+'mt ('+Math.round(m/N*100)+'%) '+Math.round(t/N)+'s');}
      res.push(n+': '+l.wensen.length+' kl, '+l.smaken.length+' sm, '+l.geduld.toFixed(0)+'s | '+r.join(' | '));
    }
    return res;
  },lv);
  console.log(uit.join('\n'));await browser.close();
})();
