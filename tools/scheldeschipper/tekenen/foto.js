// Tekent de beelden van de mooie versie opnieuw en zet ze als WebP in games/scheldeschipper/beeld. De boten komen uit boten3d.js van het spel zelf.
//   node foto.js            alles (duurt lang)     node foto.js gas      alles van een boot (id uit data.js): boot-, zee- en vol-
//   node foto.js boten|vol|waren                   node foto.js wiel plaat    losse stukken, naam uit M
// UIT=/tmp/x/ zet ze ergens anders. Nodig: playwright, python3 met Pillow, en internet voor het lettertype.
const{chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const UIT=process.env.UIT||require('path').join(__dirname,'../../../games/scheldeschipper/beeld/'),HIER=__dirname+'/',TMP='/tmp/scheldeschipper-foto/';fs.mkdirSync(TMP,{recursive:true});
// naam:[breedte,hoogte,kwaliteit]; getekend op dubbele maat
const M={wiel:[174,174,80],paal:[174,174,70],telegraaf:[176,176,80],hendel:[176,176,82],voet:[100,46,75],meter:[88,88,80],sleep:[58,58,84],'sleep-in':[58,58,84],blad:[1040,150,66],plank:[420,62,72],plaat:[60,40,86],rond:[46,46,86],'rond-in':[46,46,86],schroef:[12,12,90],krat:[74,74,78],punaise:[24,26,86],passer:[120,170,80],
'knop-messing':[60,50,86],'knop-messing-in':[60,50,86],'knop-groen':[60,50,88],'knop-groen-in':[60,50,88],'knop-rood':[60,50,88],'knop-rood-in':[60,50,88],'knop-uit':[60,50,84]};
for(const w of['koffie','koper','olijfolie','zalm','sinaas','staal','hout','graan','erts','olie','diesel','auto','wijn','cacao','aluminium','bananen','suiker','kolen','kunstmest','zonolie','tractor','gas'])M['ware-'+w]=[64,64,80];
const BOTEN=['roei','sloep','visser','kust','binnen','koel','bulk','container','tanker','auto','reus','spits','feeder','aframax','gas'];for(const b of BOTEN){M['boot-'+b]=[390,236,76];M['zee-'+b]=[390,170,74]}const SOORT={spits:['','graan','erts','kolen','suiker'],aframax:['olie','diesel'],kust:['','graan','erts','kolen','suiker'],binnen:['','graan','erts','kolen','suiker'],bulk:['','graan','erts','kolen','suiker'],tanker:['olie','diesel']};const VOL=[];for(const b of BOTEN){for(let n=0;n<5;n++)for(const l of n?SOORT[b]||['']:['']){const q='vol-'+b+'-'+n+(l?'-'+l:'');VOL.push(q);M[q]=[390,170,70]}}M.kade=[440,300,66];M.kaderand=[440,84,70];
(async()=>{let wie=process.argv.slice(2);if(!wie.length)wie=Object.keys(M);wie=[].concat(...wie.map(w=>w==='boten'?BOTEN.map(b=>'boot-'+b).concat(BOTEN.map(b=>'zee-'+b)):w==='waren'?Object.keys(M).filter(k=>k.startsWith('ware-')):w==='vol'?VOL:BOTEN.includes(w)?Object.keys(M).filter(q=>['boot','zee','vol','ware'].includes(q.split('-')[0])&&q.split('-')[1]===w):[w]));
const b=await chromium.launch({...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const rij=wie.slice();await Promise.all([1,2,3,4].map(async()=>{while(rij.length){const s=rij.shift(),[w,h]=M[s];const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});p.on('pageerror',e=>console.log(s,e.message));
await p.goto('file://'+HIER+'lagen.html?s='+s,{waitUntil:'load'});await p.waitForFunction('window.klaar',null,{timeout:90000}).catch(()=>console.log(s,'niet klaar'));await p.screenshot({path:TMP+s+'.png',omitBackground:true});await p.close()}}));await b.close();
execFileSync('python3',['-c',`
import sys,json
from PIL import Image,ImageFilter,ImageEnhance
M=json.loads(sys.argv[1]);T=sys.argv[2];U=sys.argv[3]
for n,q in M.items():
    i=Image.open(T+n+'.png').convert('RGBA')
    if n=='kade':
        a=i.getchannel('A');i=ImageEnhance.Contrast(ImageEnhance.Color(i.convert('RGB')).enhance(1.35)).enhance(1.12).convert('RGBA');i.putalpha(a)
    i.save(U+n+'.webp',quality=q,method=6,alpha_quality=85)
    if n in('wiel','hendel'):
        a=i.getchannel('A').resize((i.width//2,i.height//2)).filter(ImageFilter.GaussianBlur(2.2));s=Image.new('RGBA',a.size,(18,8,2,0));s.putalpha(a);s.save(U+n+'-schaduw.webp',quality=40,method=6,alpha_quality=50)
`,JSON.stringify(Object.fromEntries(wie.map(w=>[w,M[w][2]]))),TMP,UIT]);console.log('klaar',wie.length)})();
