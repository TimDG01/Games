// een boot, 60 dagen: hoeveel procent van haar prijs per dag, op een vaste lijn en zelf gestuurd (bruto = zonder het deel van de ploeg), met veel en met weinig geld
global.window=global;global.localStorage={getItem:()=>null,setItem(){}};const m=require('path').join(__dirname,'../../games/scheldeschipper/');['data','regels','basis','vloot','kantoor','opdrachten','hangar','prestige','stappen'].forEach(f=>require(m+f+'.js'));
const K=KM.regels,V=KM.vloot,hulp=require('./stuurhulp.js');
KM.data.BOTEN.forEach(T=>{const r=[];let lad=0,val=0;for(const G of [50,1,.3]){K.nieuw();const S=KM.S;S.zaad=4242;KM.data.STAPPEN.forEach(s=>S.open[s.id]=2);S.haven='wetteren';const start=K.past('rotterdam',T.id)&&!T.enkelRivier?'rotterdam':'antwerpen';S.boten.push({id:T.id,nr:2,naam:'',schade:0,tank:0,ruim:[],haven:start,kas:0});S.volgnr=3;S.geld=Math.max(2000,T.prijs*G);const b=V.vind(2);let n=0;
 if(G===50)r.push('lijn '+(V.lijnen(b)[0].perDag/T.prijs*100).toFixed(2));
 for(let i=0;i<60;i++){n+=hulp(KM,1);if(G===50&&b.ruim.length&&!val)val=K.ladingWaarde(b)/T.prijs;if(!V.volgendeDag())break;}
 r.push((G+'x geld: ')+((b.verdiend||0)/60/T.prijs*100).toFixed(2)+(G===50?' bruto '+((b.verdiend||0)/(1-KM.data.VLOOT.loon)/60/T.prijs*100).toFixed(1)+' n '+n+' dag/tocht '+(60/n).toFixed(1):''));}
 console.log(T.id.padEnd(9),'deel',V.deel({id:T.id}).toFixed(3),r.join(' | '),'lading/prijs',val.toFixed(2));});
