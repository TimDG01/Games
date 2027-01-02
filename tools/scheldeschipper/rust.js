global.window=global;global.localStorage={getItem:()=>null,setItem(){}};const m=require('path').join(__dirname,'../../games/scheldeschipper/');['data','regels','basis','vloot','opdrachten','hangar','prestige','stappen'].forEach(f=>require(m+f+'.js'));
const K=KM.regels,V=KM.vloot,hulp=require('./stuurhulp.js');if(process.env.ZELF)KM.data.VLOOT.zelf=+process.env.ZELF;
const gr={binnen:'rotterdam',koel:'rotterdam',bulk:'rotterdam',tanker:'rotterdam',reus:'rotterdam'};
for(const id in gr)for(const lijn of [0,1]){K.nieuw();const S=KM.S;S.zaad=4242;KM.data.STAPPEN.forEach(s=>S.open[s.id]=2);S.haven=gr[id];S.boten=[];for(let i=1;i<=10;i++)S.boten.push({id,nr:i,naam:'',schade:0,tank:0,ruim:[],haven:'rotterdam',kas:0});S.volgnr=11;S.boten[0].haven=undefined;const T=K.type(id);S.geld=T.prijs*2;
 if(lijn)V.vloot().slice(1).forEach(b=>{const l=V.lijnen(b)[0];V.werfAan(b.nr,l.naar);});else V.vloot().forEach(b=>{b.stuur=true});
 const v0=K.vermogen();let tik=0,n=0;const L=V.vloot()[0];if(lijn)L.stuur=true;
 while(tik<100){n+=hulp(KM,.3);if(!V.volgendeDag())break;tik++;}
 console.log(id,lijn?'9 vaste lijnen waarvan 1 zelf':'9 zelf','dagen',tik,'ladingen',n,'winst in aantal boten',((K.vermogen()-v0)/T.prijs).toFixed(2),'per lading % van bootprijs',((K.vermogen()-v0)/T.prijs/n*100).toFixed(1),'stuk',S.geld<0);}
