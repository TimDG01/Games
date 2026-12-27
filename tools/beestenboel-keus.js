// Gebruik: node tools/beestenboel-keus.js <uitvoer.json van beestenboel-verzachten.js>   zet de nieuwe verdelingen in LEVELKEUS
const fs=require('fs'),f=require('path').join(__dirname,'../games/beestenboel/index.html'),s=fs.readFileSync(f,'utf8'),k=s.match(/LEVELKEUS='([^']*)'/)[1].split('');let u=0;
for(const[n,r]of Object.entries(JSON.parse(fs.readFileSync(process.argv[2]))))if(r.nieuw!==undefined){if(parseInt(k[n-1],36)!==r.P)throw Error('level '+n+' is intussen al veranderd');k[n-1]=r.nieuw.toString(36);u++;}
fs.writeFileSync(f,s.replace(/LEVELKEUS='[^']*'/,`LEVELKEUS='${k.join('')}'`));console.log(u,'levels veranderd');
