// Gebruik: node tools/beestenboel-keus.js <uitvoer.json van beestenboel-verzachten.js of beestenboel-meer.js>
// Zet de nieuwe verdelingen in LEVELKEUS, en bij levels met extra dieren ook het aantal (keer 3) in MEER.
const fs=require('fs'),f=require('path').join(__dirname,'../games/beestenboel/index.html');let s=fs.readFileSync(f,'utf8'),u=0;
const k=s.match(/LEVELKEUS='([^']*)'/)[1].split(''),meer=Object.fromEntries([...s.match(/const MEER=\{([^}]*)\}/)[1].matchAll(/(\d+):(-?\d+)/g)].map(x=>[x[1],+x[2]]));
for(const[n,r]of Object.entries(JSON.parse(fs.readFileSync(process.argv[2]))))if(r.nieuw!==undefined){
  if(parseInt(k[n-1],36)!==r.P)throw Error('level '+n+' is intussen al veranderd');
  k[n-1]=r.nieuw.toString(36);if(r.meer)meer[n]=r.meer;u++;}
s=s.replace(/LEVELKEUS='[^']*'/,`LEVELKEUS='${k.join('')}'`).replace(/const MEER=\{[^}]*\}/,`const MEER={${Object.entries(meer).map(x=>x.join(':')).join()}}`);
fs.writeFileSync(f,s);console.log(u,'levels veranderd');
