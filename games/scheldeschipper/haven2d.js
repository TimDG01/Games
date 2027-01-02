/* Scheldeschipper: de haven van bovenaf in pixelstijl (klassieke lay-out, ook voor Chrome 70).
   Zelfde vorm als haven3d.js: KM.haven.open(houder,H,{rand}) -> {teken(dt), maat(rand), weg(), plek(x,z)}
   Wat stilstaat wordt een keer getekend; daarna enkel de boot, het schuim en de stippen, hoogstens 30 keer per seconde.
   KM.haven2d.boven(d,x,y,hoek,L,B,id,kleur,lading) tekent een boot van bovenaf op een pixeldoek (KM.haven2d.doek). */
(function(){ 'use strict';
var KM=window.KM=window.KM||{};
var K={zee:'#2466b8',zee2:'#2f78cc',zee3:'#5aa0e6',diep:'#1d57a2',wit:'#f8f8f0',zwart:'#14182c',grijs:'#a8a8b0',grijs2:'#96969f',grijs3:'#62626e',geel:'#f8c830',rood:'#d83828',rood2:'#a02418',groen:'#2f9048',groen2:'#206838',bruin:'#a86838',bruin2:'#784420',tan:'#dca868',or:'#f08828',blauw:'#2848a0',cy:'#60c8d8',paars:'#8848a8',zand:'#e8cc80',gras:'#58a848',gras2:'#3f8c3c',staal:'#98a8b8',dekrood:'#b45a44',teal:'#1f7f86',navy:'#20345c',mint:'#7fc0a8'};
var CK=['rood','geel','groen','or','cy','paars','wit','blauw'];
var cos=Math.cos,sin=Math.sin,PI=Math.PI,abs=Math.abs,min=Math.min,max=Math.max,round=Math.round,floor=Math.floor;
var hyp=function(a,b){return Math.sqrt(a*a+b*b);};
function doek(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');
  var d={c:c,g:g,w:w,h:h,
    px:function(x,y,k){g.fillStyle=K[k]||k;g.fillRect(round(x),round(y),1,1);},
    vak:function(x,y,a,b,k){g.fillStyle=K[k]||k;g.fillRect(round(x),round(y),round(a),round(b));},
    veel:function(p,k){g.fillStyle=K[k]||k;var a=1e9,b=-1e9,i,y;for(i=0;i<p.length;i++){a=min(a,p[i][1]);b=max(b,p[i][1]);}
      for(y=max(0,floor(a));y<=min(h-1,b);y++){var m=y+.5,xs=[];for(i=0;i<p.length;i++){var A=p[i],B=p[(i+1)%p.length];if((A[1]>m)!==(B[1]>m))xs.push(A[0]+(m-A[1])/(B[1]-A[1])*(B[0]-A[0]));}
        xs.sort(function(q,r){return q-r;});for(i=0;i+1<xs.length;i+=2){var s=round(xs[i]),e=round(xs[i+1]);if(e>s)g.fillRect(s,y,e-s,1);}}},
    lijn:function(x,y,a,b,k){var n=Math.ceil(max(abs(a-x),abs(b-y)))||1;g.fillStyle=K[k]||k;for(var i=0;i<=n;i++)g.fillRect(round(x+(a-x)*i/n),round(y+(b-y)*i/n),1,1);},
    bol:function(x,y,r,k){g.fillStyle=K[k]||k;x=round(x);y=round(y);for(var j=-Math.ceil(r);j<=r;j++){var q=r*r+r*.6-j*j;if(q<0)continue;var b=floor(Math.sqrt(q));g.fillRect(x-b,y+j,2*b+1,1);}}};
  return d;}
// cijfers en letters van 3 bij 5
var LT={K:'101110110110101',A:'010101111101101',D:'110101101101110',E:'111100110100111',1:'010110010010111',2:'110001010100111',3:'111001011001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001111'};
function schrijf(d,t,x,y,s,k){t=String(t);for(var i=0;i<t.length;i++){var q=LT[t.charAt(i)];if(q)for(var j=0;j<15;j++)if(q.charAt(j)==='1')d.vak(x+i*4*s+(j%3)*s,y+floor(j/3)*s,s,s,k);}}

/* De boten van boven. Elk stuk: [x0,x1,y0,y1,kleur] in delen van lengte en breedte (boeg = +.5). */
var ST={};(function(){
  var i,j,a;
  ST.roei={romp:'teal',dek:'tan',punt:.3,st:[[-.3,-.22,-.36,.36,'bruin'],[0,.08,-.38,.38,'bruin'],[.24,.3,-.28,.28,'bruin'],[-.2,-.04,-.18,.2,'bruin2'],[-.17,-.07,-.1,.12,'or'],[-.58,-.47,-.16,.16,'zwart'],[-.5,-.38,-.05,.05,'grijs3']]};
  ST.sloep={romp:'navy',dek:'grijs',punt:.25,st:[[-.02,.27,-.36,.36,'wit'],[.16,.22,-.32,.32,'blauw'],[-.02,.15,-.32,.32,'or'],[-.34,-.2,-.34,-.02,'bruin'],[-.3,-.16,.04,.34,'tan'],[-.57,-.47,-.32,-.08,'zwart'],[-.57,-.47,.08,.32,'zwart']]};
  ST.visser={romp:'groen',dek:'tan',punt:.22,st:[[-.45,-.22,-.37,.37,'wit'],[-.27,-.23,-.32,.32,'blauw'],[-.42,-.28,-.3,.3,'or'],[-.18,.22,-.36,.36,'staal'],[-.15,-.03,-.3,.02,'bruin'],[0,.1,-.05,.3,'or'],[.25,.31,-.2,.2,'ijs'],[.34,.37,-.1,.1,'geel'],[.04,.35,-.03,.03,'geel']]};
  ST.kotter={romp:'blauw',dek:'mint',punt:.22,st:[[.04,.3,-.36,.36,'wit'],[.21,.26,-.32,.32,'blauw'],[-.42,-.28,-.2,.2,'groen'],[-.42,-.4,-.3,.3,'geel'],[-.3,-.28,-.3,.3,'geel'],[-.1,-.07,-.9,.9,'geel'],[-.13,-.05,-.98,-.74,'groen2'],[-.13,-.05,.74,.98,'groen2'],[-.22,-.14,-.34,.34,'or']]};
  a=[[-.3,.34,-.37,.37,'staal']];for(i=0;i<8;i++)a.push([-.28+i*.077,-.22+i*.077,-.3,-.02,i%3?'or':'bruin'],[-.28+i*.077,-.22+i*.077,.04,.32,i%2?'bruin':'tan']);a.push([.03,.05,-.44,.44,'geel'],[-.47,-.33,-.42,.42,'wit'],[-.365,-.34,-.42,.42,'blauw'],[-.46,-.42,-.16,.16,'rood']);ST.kust={romp:'rood',dek:'grijs',punt:.14,st:a};
  a=[];for(i=0;i<11;i++)a.push([-.33+i*.067,-.265+i*.067,-.38,.38,i%2?'wit':'staal']);a.push([-.46,-.36,-.4,.4,'wit'],[-.4,-.37,-.24,.24,'blauw'],[-.455,-.42,-.3,-.02,'rood']);ST.binnen={romp:'zwart',dek:'dekrood',punt:.06,st:a};
  a=[];for(i=0;i<7;i++)a.push([-.25+i*.09,-.165+i*.09,-.36,.36,i%2?'tan':'zand']);a.push([-.45,-.29,-.38,.38,'wit'],[-.34,-.3,-.28,.28,'blauw'],[-.44,-.4,-.1,.1,'rood']);ST.spits={romp:'groen2',dek:'grijs2',punt:.1,st:a};
  a=[];for(i=0;i<4;i++)a.push([-.22+i*.135,-.12+i*.135,-.33,.33,'wit'],[-.22+i*.135,-.2+i*.135,-.33,.33,'teal'],[-.2+i*.135,-.13+i*.135,-.06,.06,'grijs3']);a.push([-.37,-.26,-.44,.44,'wit'],[-.28,-.26,-.44,.44,'blauw'],[-.42,-.375,-.16,.16,'teal']);ST.koel={romp:'wit',dek:'mint',punt:.27,st:a};
  a=[];for(i=0;i<5;i++)a.push([-.33+i*.15,-.22+i*.15,-.33,.33,'rood2'],[-.33+i*.15,-.22+i*.15,-.03,.03,'dekrood']);for(i=0;i<4;i++)a.push([-.215+i*.15,-.185+i*.15,-.1,.1,'geel'],[i%2?-.28+i*.15:-.185+i*.15,i%2?-.215+i*.15:-.1+i*.15,-.03,.05,'geel']);a.push([-.46,-.38,-.44,.44,'wit'],[-.4,-.38,-.44,.44,'blauw'],[-.495,-.465,-.15,.15,'or']);ST.bulk={romp:'navy',dek:'dekrood',punt:.11,st:a};
  a=[[-.35,.4,-.08,.08,'staal'],[-.35,.4,-.02,.02,'grijs3'],[-.03,0,-.44,.44,'rood'],[.01,.03,-.44,.44,'geel']];for(i=0;i<6;i++)a.push([-.28+i*.12,-.25+i*.12,-.32,-.2,'wit'],[-.28+i*.12,-.25+i*.12,.2,.32,'wit']);a.push([-.45,-.37,-.44,.44,'wit'],[-.39,-.37,-.44,.44,'blauw'],[-.49,-.455,-.15,.15,'groen']);ST.tanker={romp:'zwart',dek:'dekrood',punt:.11,st:a};
  a=[[-.35,.41,-.06,.06,'staal'],[-.35,.41,-.015,.015,'grijs3'],[-.02,0,-.44,.44,'geel'],[.01,.03,-.44,.44,'rood']];for(i=0;i<8;i++)a.push([-.3+i*.09,-.278+i*.09,-.34,-.2,'wit'],[-.3+i*.09,-.278+i*.09,.2,.34,'wit']);a.push([-.45,-.385,-.44,.44,'wit'],[-.4,-.385,-.44,.44,'blauw'],[-.49,-.46,-.13,.13,'navy']);ST.aframax={romp:'rood',dek:'gras2',punt:.11,st:a};
  a=[];for(i=0;i<4;i++)a.push.apply(a,bol(-.258+i*.163,'grijs','wit'));a.push([-.34,.33,-.03,.03,'mint'],[-.45,-.375,-.42,.42,'wit'],[-.39,-.375,-.42,.42,'blauw'],[-.49,-.46,-.13,.13,'or']);ST.gas={romp:'groen2',dek:'dekrood',punt:.13,st:a};
  function bak(x0,x1,stap,rij,uit){var u=[],n=0;for(var x=x0;x<x1;x+=stap){if(uit&&uit(x))continue;for(var j=0;j<rij;j++){n++;u.push([x,x+stap*.84,-.38+j*.76/rij,-.38+(j+1)*.76/rij,CK[(n*7+(n*n>>2)+j*3)%8]]);}}return u;}
  a=bak(-.49,-.36,.064,4).concat(bak(-.22,.33,.064,4));a.push([-.335,-.25,-.48,.48,'wit'],[-.27,-.25,-.48,.48,'blauw'],[-.36,-.338,-.2,.2,'zwart']);ST.container={romp:'blauw',dek:'dekrood',punt:.19,st:a};
  a=[];for(i=0;i<8;i++)for(j=0;j<3;j++)a.push([-.28+i*.077,-.225+i*.077,-.38+j*.24,-.16+j*.24,CK[(i*5+j*3+(i*j>>1))%8]]);a.push([-.44,-.33,-.46,.46,'wit'],[-.355,-.33,-.46,.46,'blauw'],[-.48,-.45,-.16,.16,'or'],[-.14,.06,.4,.46,'geel'],[.14,.34,.4,.46,'geel'],[-.15,-.08,.36,.5,'wit'],[.13,.2,.36,.5,'wit']);ST.feeder={romp:'or',dek:'dekrood',punt:.2,st:a};
  a=[[-.49,.4,-.5,.5,'wit']];for(i=0;i<12;i++)for(j=0;j<4;j++)if(j<2||i>3)a.push([-.3+i*.045,-.275+i*.045,-.34+j*.18,-.22+j*.18,CK[(i*5+j*3)%8]]);a.push([.3,.37,-.46,.46,'staal'],[.35,.37,-.46,.46,'blauw'],[-.42,-.36,.1,.34,'navy'],[-.47,-.46,-.4,.4,'staal']);ST.auto={romp:'navy',dek:'wit',punt:.14,st:a};
  a=bak(-.49,.42,.037,5,function(x){return abs(x+.25)<.035||abs(x-.17)<.035;});a.push([.15,.2,-.48,.48,'wit'],[.185,.2,-.48,.48,'blauw'],[-.265,-.225,-.36,.36,'wit'],[-.26,-.23,-.22,-.06,'teal'],[-.26,-.23,.06,.22,'teal']);ST.reus={romp:'teal',dek:'dekrood',punt:.14,st:a};
  ST.sleep={romp:'zwart',dek:'dekrood',punt:.3,st:[[-.1,.26,-.32,.32,'wit'],[.02,.2,-.24,.24,'or'],[-.3,-.2,-.24,-.04,'or'],[-.3,-.2,.04,.24,'or']]};
  ST.jacht={romp:'wit',dek:'wit',punt:.45,st:[[-.3,.1,-.22,.22,'blauw']]};
})();
/* Lading van boven: plaatsen van het midden naar buiten, zoveel als er aan boord is ({vol: 0 tot 1, lading: graan, erts, kolen, suiker, olie, diesel of leeg}).
   los = stukken van de gewone tekening die lading zijn en dan vervangen worden; vak = [x0,x1,y0,y1,aantal langs,aantal dwars,kleur als het leeg is] */
var BERG={graan:['geel','or'],erts:['bruin','bruin2'],olie:['zwart','zwart'],diesel:['geel','or'],kolen:['zwart','grijs3'],suiker:['wit','grijs']};
var LAAD={roei:{los:[3,4],vak:[-.19,.2,-.28,.28,2,2]},sloep:{los:[3,4],vak:[-.42,-.05,-.36,.36,2,2]},visser:{los:[4,5],vak:[-.18,.22,-.34,.34,4,2]},
  kust:{los:[1,16],vak:[-.28,.32,-.32,.32,8,2,'staal'],berg:1},binnen:{los:[0,0],vak:[-.33,.4,-.36,.36,11,2,'staal'],berg:1},koel:{los:[0,0],vak:[-.22,.3,-.33,.33,4,1,'grijs'],wit:1},
  bulk:{los:[0,0],vak:[-.34,.4,-.33,.33,5,1,'rood2'],berg:1,gat:.04},tanker:{los:[0,0],vak:[-.3,.38,-.4,.4,6,2,'grijs'],berg:1,gat:.05,smal:1},
  container:{bak:1},feeder:{bak:1},spits:{los:[0,0],vak:[-.25,.385,-.34,.34,7,2,'staal'],berg:1},gas:{los:[0,0],vak:[-.3395,.3125,-.42,.42,4,1],bol:1},aframax:{los:[0,0],vak:[-.33,.4,-.4,.4,8,2,'grijs'],berg:1,gat:.03,smal:1},auto:{los:[1,43]},reus:{bak:1}};
// een bol van een gastanker van boven: drie vakjes en een glans
function bol(x,k,l){return[[x-.042,x+.042,-.42,.42,k],[x-.062,x+.062,-.33,.33,k],[x-.072,x+.072,-.18,.18,k],[x-.045,x-.015,-.28,-.08,l]];}
function laadST(id,o){var S=ST[id],Q=LAAD[id],uit=[],i,j,n;if(!o||o.vol===undefined||!Q)return S;var R={romp:S.romp,dek:S.dek,punt:S.punt,st:uit};
  if(o._id===id&&o._st)return o._st;
  function kies(l){var m=o.vol>0?max(1,round(l.length*min(1,o.vol))):0;return l.slice().sort(function(a,b){return abs(a[0]+a[1])-abs(b[0]+b[1])||a[2]-b[2];}).slice(0,m);}
  if(Q.bak||id==='auto'){var los=[];for(i=0;i<S.st.length;i++){var q=S.st[i],is=Q.bak?q[1]-q[0]<.06&&q[3]-q[2]<.25&&CK.indexOf(q[4])>=0&&!(id==='reus'&&abs(q[0]+.26)<.002):i>0&&q[1]-q[0]<.03&&q[3]-q[2]<.13;if(is){los.push(q);if(Q.bak)uit.push([q[0],q[1],q[2],q[3],'grijs3']);}}
    var vast=S.st.filter(function(q){return los.indexOf(q)<0;});
    if(id==='auto')uit=R.st=vast.concat(kies(los));else uit=R.st=uit.concat(kies(los),vast);}
  else{var v=Q.vak,P=[],g=Q.gat||.008,l=(v[1]-v[0])/v[4],b=(v[3]-v[2])/v[5],k=BERG[o.lading];
    for(i=0;i<v[4];i++)for(j=0;j<v[5];j++)P.push([v[0]+i*l+g/2,v[0]+(i+1)*l-g/2,v[2]+j*b+(Q.smal&&j?b*.35:.015),v[2]+(j+1)*b-(Q.smal&&!j?b*.35:.015),['bruin','or','tan'][(i+j*2)%3]]);
    for(i=0;i<S.st.length;i++)if(!Q.los[1]||i<Q.los[0]||i>Q.los[1]||Q.los.length<2)if(Q.los.indexOf(i)<0||Q.los[1]===0)uit.push(S.st[i]);
    if(v[6])P.forEach(function(q){uit.push([q[0],q[1],q[2],q[3],v[6]]);});
    kies(P).forEach(function(q){if(Q.bol){bol((q[0]+q[1])/2,'or','geel').forEach(function(e){uit.push(e);});uit.push([q[0],q[1],-.03,.03,'mint']);}else if(Q.wit){uit.push([q[0],q[1],q[2],q[3],'cy']);uit.push([q[0]+.01,q[1]-.01,q[2]+.06,q[3]-.06,'wit']);}
      else if(Q.berg&&k){uit.push([q[0],q[1],q[2],q[3],k[1]]);uit.push([q[0]+l*.15,q[1]-l*.15,q[2]+b*.2,q[3]-b*.2,k[0]]);}else uit.push(q);});
    // kranen en gieken blijven boven de lading
    if(id==='bulk'||id==='koel'||id==='visser')S.st.forEach(function(q){if(q[4]==='geel'||q[4]==='grijs3')uit.push(q);});}
  o._id=id;o._st=R;return R;}
function boven(d,x,y,hoek,L,B,id,kleur,lading){var c=cos(hoek),s=sin(hoek),S=laadST(ST[id]?id:'kust',lading),t=function(a,b){return[x+a*c+b*s,y-a*s+b*c];},i;
  function vorm(m){var l=L/2+m,b=B/2+m,p=S.punt*L;return[[-l,-b*.78],[-l+B*.15,-b],[l-p,-b],[l-p*.4,-b*.62],[l,-b*.08],[l,b*.08],[l-p*.4,b*.62],[l-p,b],[-l+B*.15,b],[-l,b*.78]].map(function(q){return t(q[0],q[1]);});}
  d.veel(vorm(.9),'zwart');d.veel(vorm(0),kleur||S.romp);d.veel(vorm(-max(.9,B*.09)),S.dek);
  for(i=0;i<S.st.length;i++){var q=S.st[i];d.veel([t(q[0]*L,q[2]*B),t(q[1]*L,q[2]*B),t(q[1]*L,q[3]*B),t(q[0]*L,q[3]*B)],q[4]);}}
function soortBij(L,B,n){return L<5.5?'roei':L<11?'sloep':L<26?(n%2?'kotter':'visser'):L/B>8?'binnen':L<120?(n%2?'kust':'koel'):L<260?['bulk','container','tanker'][n%3]:'reus';}
/* Het bekende bouwwerk van elke haven, schuin van boven. v(x,y,b,h,kleur) tekent een vakje rond het midden, in achtendertigsten van het speelveld. */
var BAKEN={
  kerk:function(v){v(-4,-9,16,7,'bruin2');v(-4,-9,16,3,'grijs3');v(0,-12,6,14,'rood2');v(0,-12,3,14,'grijs3');v(3,-12,3,14,'zwart');v(-9,-7,6,11,'rood2');v(-9,-9,6,3,'wit');v(-7,0,2,3,'zwart');v(-9,-12,6,3,'zwart');v(-8,-15,4,3,'grijs3');v(-7,-18,2,3,'grijs3');v(-7,-20,2,2,'geel');},
  havenhuis:function(v){v(-11,-4,22,13,'rood2');v(-11,-4,22,2,'wit');for(var i=-9;i<10;i+=4){v(i,1,2,2,'zwart');v(i,5,2,2,'zwart');}v(-2,-8,5,5,'grijs3');v(-15,-13,30,3,'cy');v(-12,-15,24,7,'cy');v(-8,-17,16,2,'wit');v(-9,-15,14,2,'wit');v(-5,-10,12,2,'staal');},
  euromast:function(v){v(-5,6,10,4,'grijs3');v(-1,-12,3,20,'wit');v(1,-12,1,20,'grijs');v(-6,-9,13,3,'wit');v(-6,-6,13,2,'blauw');v(-4,-4,9,1,'grijs');v(-2,-12,5,3,'rood');v(0,-20,1,8,'rood');},
  hoogoven:function(v){var i;for(i=0;i<2;i++){v(-12+i*6,-16-i*2,3,22+i*2,'bruin2');v(-12+i*6,-16-i*2,3,2,'rood');v(-12+i*6,-14-i*2,3,2,'wit');v(-12+i*6,-12-i*2,3,2,'rood');}v(2,-10,7,16,'bruin');v(3,-13,5,3,'bruin2');v(7,-10,2,16,'bruin2');v(1,-3,9,1,'zwart');for(i=0;i<3;i++){v(-13+i*9,8,8,3,i===2?'rood2':'zwart');v(-11+i*9,6,4,2,i===2?'rood2':'grijs3');}},
  concertzaal:function(v){v(-10,0,20,10,'rood2');for(var i=-8;i<9;i+=3){v(i,2,1,2,'zwart');v(i,6,1,2,'zwart');}v(-10,-9,20,9,'cy');for(i=-8;i<10;i+=3)v(i,-9,1,9,'staal');v(-10,-14,3,5,'wit');v(-7,-12,2,3,'wit');v(-5,-11,4,2,'wit');v(-1,-13,3,4,'wit');v(2,-11,4,2,'wit');v(6,-13,2,4,'wit');v(8,-15,2,6,'wit');},
  bryggen:function(v){var k=['rood','or','wit','rood2','geel','rood','wit'];for(var i=0;i<7;i++){var y=-21+i*6;v(-6,y,12,5,k[i]);v(-6,y,9,2,'bruin2');v(-6,y+2,9,1,'zwart');v(3,y+1,3,3,k[i]);v(4,y+2,1,1,'zwart');}},
  belem:function(v){v(-9,1,18,9,'zand');v(-9,1,18,2,'wit');v(-11,0,3,4,'wit');v(8,0,3,4,'wit');v(-5,-14,10,16,'zand');v(-5,-14,10,3,'wit');v(2,-11,3,13,'tan');v(-6,-16,2,4,'wit');v(4,-16,2,4,'wit');v(-2,-8,1,3,'bruin2');v(1,-8,1,3,'bruin2');v(-6,-4,12,1,'tan');},
  minaret:function(v){v(-5,-4,18,13,'zand');v(-5,-7,18,6,'groen');v(-3,-8,14,2,'mint');for(var i=-3;i<12;i+=3)v(i,5,1,4,'bruin');v(-11,-13,6,24,'zand');v(-7,-13,2,24,'tan');v(-11,-11,6,3,'groen');v(-10,-18,4,5,'zand');v(-10,-18,4,1,'groen');v(-9,-21,2,2,'geel');},
  kabelbaan:function(v){for(var i=0;i<20;i++){var b=3+Math.floor(i/5);v(-b-1,-9+i,2,1,'navy');v(b,-9+i,2,1,'navy');if(i%5===0)v(-b,-9+i,2*b+1,1,'navy');v(-b+(i*2)%(2*b),-9+i,1,1,'navy');}v(-5,-15,11,6,'wit');v(-5,-13,11,2,'blauw');v(-6,-17,13,2,'rood');for(i=0;i<44;i++)v(-3-i,-15-Math.floor(i*1.5),1,2,'zwart');v(-16,-26,6,5,'rood');v(-16,-25,6,2,'wit');v(-34,-54,6,5,'rood');v(-34,-53,6,2,'wit');},
  vrijheid:function(v){v(-10,6,20,5,'grijs3');v(-6,0,12,6,'zand');v(-4,-4,9,5,'tan');v(-3,-16,7,12,'mint');v(-3,-16,2,12,'groen');v(-1,-20,4,4,'mint');v(-4,-22,1,2,'mint');v(-2,-23,1,3,'mint');v(0,-24,1,4,'mint');v(2,-23,1,3,'mint');v(4,-26,2,11,'mint');v(4,-29,3,3,'geel');v(-5,-13,3,4,'groen');},
  koffiebeurs:function(v){v(-8,-3,22,12,'zand');v(-8,-3,22,2,'wit');v(-8,2,22,1,'tan');for(var i=-6;i<13;i+=4){v(i,0,2,2,'zwart');v(i,4,2,3,'zwart');}v(1,-7,8,4,'groen');v(-13,-14,8,23,'zand');v(-7,-14,2,23,'tan');v(-14,-15,10,2,'wit');v(-11,-11,4,4,'wit');v(-10,-10,1,2,'zwart');v(-12,-19,6,4,'groen');v(-10,-23,2,4,'groen');},
  piramide:function(v){for(var i=0;i<8;i++){var b=5+i*2;v(-b,-14+i*3,2*b,2,'wit');v(-b+1,-12+i*3,2*b-2,1,'navy');}v(-3,-16,2,26,'grijs');v(2,-16,2,26,'grijs');v(-4,-18,9,3,'wit');v(0,-23,1,5,'grijs3');},
  torens:function(v){for(var i=0;i<3;i++){v(-14+i*11,-12,7,22,'wit');v(-13+i*11,-10,5,20,'cy');for(var j=0;j<6;j++)v(-14+i*11,-8+j*3,7,1,'staal');}v(-17,-16,36,4,'wit');v(-15,-17,30,2,'groen');v(19,-15,3,2,'wit');v(-12,-17,9,1,'cy');},
  belfort:function(v){v(-3,3,17,9,'tan');v(-3,0,17,4,'grijs3');v(-3,0,17,1,'staal');for(var i=-1;i<13;i+=3)v(i,5,1,4,'zwart');v(-9,-15,8,27,'zand');v(-3,-15,2,27,'tan');v(-9,-15,8,1,'wit');v(-9,-6,8,1,'tan');v(-7,-12,4,4,'wit');v(-6,-11,1,2,'zwart');v(-7,-3,1,5,'bruin2');v(-4,-3,1,5,'bruin2');v(-10,-18,2,4,'grijs3');v(-2,-18,2,4,'grijs3');v(-8,-19,6,4,'grijs3');v(-7,-23,4,4,'grijs3');v(-6,-27,2,4,'zwart');v(-7,-29,4,2,'geel');},
  torenbrug:function(v){v(-20,4,41,3,'staal');v(-20,6,41,1,'blauw');v(-20,4,41,1,'wit');v(-9,-10,19,2,'staal');v(-9,-9,19,1,'blauw');for(var i=0;i<2;i++){var x=-15+i*21;v(x,-12,9,20,'tan');v(x+6,-12,3,20,'bruin');v(x,-12,9,1,'wit');v(x,-4,9,1,'wit');v(x+2,-9,2,3,'navy');v(x+2,-1,2,3,'navy');v(x+1,-15,7,3,'grijs3');v(x+2,-18,5,3,'grijs3');v(x+4,-22,1,4,'geel');v(x-1,-15,2,4,'wit');v(x+8,-15,2,4,'wit');}for(i=0;i<5;i++){v(-20+i,2-i*2,1,3,'blauw');v(19-i,2-i*2,1,3,'blauw');}},
  houtkraan:function(v){v(-12,-10,6,20,'rood2');v(-12,-10,2,20,'rood');v(7,-10,6,20,'rood2');v(7,-10,2,20,'rood');v(-12,-12,6,3,'bruin2');v(7,-12,6,3,'bruin2');v(-6,-16,13,24,'bruin2');v(-6,-16,3,24,'bruin');v(-4,-21,9,5,'zwart');v(-2,-24,5,3,'zwart');v(-6,-9,13,1,'bruin');v(-6,-2,13,1,'bruin');v(-3,1,7,8,'zwart');v(-1,-8,3,17,'tan');v(-3,-12,7,5,'bruin');v(0,-7,1,11,'zwart');v(-1,4,3,3,'or');},
  tafelberg:function(v){var i,j;v(-14,-13,28,2,'gras2');for(i=0;i<9;i++)v(-14-(i>>2),-11+i,28+2*(i>>2),1,'grijs2');for(i=-13;i<14;i+=3){j=(i*i)%4;v(i,-11+j,1,8-j,'grijs3');v(i+1,-10,1,4+j,'staal');}for(i=0;i<5;i++)v(-18-i,-2+i,36+2*i,1,i<2?'groen':'gras2');v(-22,3,44,3,'groen');for(i=0;i<6;i++){v(-19+i*7,3,4,2,'rood2');v(-19+i*7,5,4,3,i%2?'wit':'geel');}v(9,-15,4,2,'wit');for(i=0;i<7;i++)v(12+i,-12+i*2,1,1,'zwart');v(14,-7,3,2,'rood');},
  hogetoren:function(v){v(-12,5,25,5,'zand');v(-9,1,6,6,'staal');v(4,1,6,6,'staal');v(-6,-6,13,14,'staal');v(-6,-6,4,14,'cy');v(-4,-15,9,12,'staal');v(-4,-15,3,12,'cy');v(-3,-23,6,9,'grijs2');v(-3,-23,2,9,'cy');v(-1,-31,3,9,'staal');v(0,-37,1,7,'wit');for(var i=0;i<5;i++)v(-5,-3+i*2,11,1,'navy');v(-3,-11,7,1,'navy');v(-3,-8,7,1,'navy');v(-2,-19,5,1,'navy');},
  parels:function(v){v(-6,6,3,4,'grijs');v(4,6,3,4,'grijs');v(-1,-22,3,32,'grijs2');v(-3,-10,1,16,'grijs');v(3,-10,1,16,'grijs');var b=function(y,r,k,l){for(var j=-r;j<=r;j++){var w=round(Math.sqrt(r*r+r*.8-j*j));v(-w,y+j,2*w+1,1,k);if(j<0)v(-w+1,y+j,max(1,w-1),1,l);}};b(3,5,'paars','rood');b(-10,4,'paars','rood');b(-19,2,'paars','rood');v(0,-31,1,10,'rood');},
  gasfabriek:function(v){var i;v(-15,5,30,4,'grijs3');for(i=0;i<2;i++){var x=-14+i*11;v(x,-5,9,12,'wit');v(x+1,-7,7,2,'wit');v(x+2,-8,5,1,'grijs');v(x+7,-5,2,12,'staal');v(x,0,9,1,'blauw');}v(8,-2,7,9,'staal');v(8,-2,7,2,'rood');v(9,2,2,2,'zwart');v(12,2,2,2,'zwart');v(9,-19,2,18,'grijs3');v(9,-15,2,2,'rood');v(9,-9,2,2,'rood');v(8,-23,4,4,'or');v(9,-26,2,5,'geel');v(-15,3,24,1,'geel');},
  kasteel:function(v){v(-9,-9,18,18,'bruin2');v(-6,-6,12,12,'zand');v(-9,-9,18,3,'bruin');var t=function(x,y){v(x-3,y-3,7,9,'bruin2');v(x-3,y-5,7,5,'bruin');v(x-2,y-4,5,3,'tan');v(x-3,y-6,1,1,'bruin');v(x-1,y-6,1,1,'bruin');v(x+1,y-6,1,1,'bruin');v(x+3,y-6,1,1,'bruin');};t(-10,-8);t(10,-8);t(-10,8);t(10,8);t(-4,10);t(4,10);v(-1,3,3,12,'wit');v(-1,11,3,4,'zwart');}
};
var DAK={'Verenigde Staten':[['grijs3','zwart'],['bruin','bruin2'],['grijs','grijs3']],Singapore:[['wit','staal'],['or','rood'],['grijs','grijs3']],Nederland:[['rood','rood2'],['bruin','bruin2'],['grijs3','zwart']],'België':[['rood','rood2'],['bruin','bruin2'],['grijs3','zwart']],Duitsland:[['rood2','bruin2'],['grijs3','zwart'],['rood','rood2']],Noorwegen:[['rood','rood2'],['or','bruin'],['grijs3','zwart'],['wit','staal']],Marokko:[['wit','zand'],['zand','tan'],['wit','zand']],Emiraten:[['wit','zand'],['zand','tan'],['wit','staal']],China:[['grijs','grijs3'],['wit','staal'],['rood2','bruin2']],'Verenigd Koninkrijk':[['grijs3','zwart'],['bruin','bruin2'],['rood2','bruin2']],Polen:[['rood','rood2'],['or','rood'],['bruin','bruin2']],'Zuid-Afrika':[['wit','zand'],['rood','rood2'],['groen','groen2']]},DAKZ=[['or','rood'],['rood','rood2'],['tan','bruin'],['or','bruin']];

var ZEE={zee:K.zee,zee2:K.zee2,zee3:K.zee3,diep:K.diep},WATER={rivier:{zee:'#33806f',zee2:'#42937f',zee3:'#7cc0a4',diep:'#25685a'},noord:{zee:'#1d4c88',zee2:'#285d9c',zee3:'#5a93cc',diep:'#163c70'}};
function open(houder,H,o){
  var w0=(H.haven||{}).rivier||(H.haven||{}).kanaal?WATER.rivier:(H.haven||{}).land==='Noorwegen'?WATER.noord:ZEE;for(var kn in w0)K[kn]=w0[kn];
  o=o||{};var rand={boven:70,onder:0,links:0,rechts:0},k;for(k in o.rand||{})rand[k]=o.rand[k];
  var U=H.U,bt=H.boot,V=H.kade,W,Hh,p,cw,ch,s,ox,oz,stil,beeld,dood=false,tijd=0,wacht=0,kiel=[],kt=0,vuil=true,schud=0,klapNr=H.klappen.length,sleepKant=0;
  var c=document.createElement('canvas');c.style.cssText='display:block;position:absolute;left:0;top:0;image-rendering:-moz-crisp-edges;image-rendering:pixelated';
  if(getComputedStyle(houder).position==='static')houder.style.position='relative';houder.insertBefore(c,houder.firstChild);
  var X=function(x){return(x-ox)*s;},Z=function(z){return(z-oz)*s;};   // wereld naar pixelvakjes
  function maat(nr){if(nr)for(k in nr)rand[k]=nr[k];W=max(1,houder.clientWidth||innerWidth);Hh=max(1,houder.clientHeight||innerHeight);var vb=max(80,W-rand.links-rand.rechts),vh=max(80,Hh-rand.boven-rand.onder);
    p=max(2,round(min(vb,vh)/140));cw=Math.ceil(W/p);ch=Math.ceil(Hh/p);c.width=cw;c.height=ch;c.style.width=cw*p+'px';c.style.height=ch*p+'px';beeld=doek(cw,ch);kijk();}   // tekenen op een los doek, daarna in een keer tonen
  function kijk(){   // vast beeld met het ligvak en de boot erin
    var L=bt.L*.6,bx=abs(cos(bt.hoek))*L+.06*U,bz=abs(sin(bt.hoek))*L+.06*U,kx=abs(V.nz)*V.L*.5+.1*U+(V.nx?.2*U:0),kz=abs(V.nx)*V.L*.5+.1*U+(V.nz?.2*U:0),st=H.start,sL=bt.L*.55;
    var x0=min(bt.x-bx,V.x-kx,st.x-.3*U),x1=max(bt.x+bx,V.x+kx,st.x+.3*U),z0=min(bt.z-bz,V.z-kz),z1=max(bt.z+bz,V.z+kz,st.z+sL);
    if(V.nx<0)x0=min(x0,V.x-.55*U);if(V.nx>0)x1=max(x1,V.x+.55*U);if(V.nz)z0=min(z0,V.z-.5*U);
    var vb=(W-rand.links-rand.rechts)/p,vh=(Hh-rand.boven-rand.onder)/p;s=min(vb/(x1-x0),vh/(z1-z0),vb/(1.9*U));
    ox=(x0+x1)/2-(rand.links/p+vb/2)/s;oz=(z0+z1)/2-(rand.boven/p+vh/2)/s;ox=round(ox*s)/s;oz=round(oz*s)/s;leg();vuil=true;}
  function leg(){   // alles wat stilstaat
    var d=stil=doek(cw,ch),R=KM.varen.toeval(H.kade.nr*97+H.indeling*13+5),x,y,i,j,e,n=1,M=40,mw=cw+2*M,mh=ch+2*M,land=new Uint8Array(mw*mh),oev=new Uint8Array(mw*mh),opGras=false,ver=new Uint8Array(mw*mh),f=max(.7,s*U/56);
    d.vak(0,0,cw,ch,'zee');for(y=2;y<ch;y+=5)for(x=(y*7)%13-13;x<cw;x+=13){var a=x+floor(R(6)),l=2+floor(R(4));if(R()<.72){d.vak(a,y,l,1,'zee2');if(R()<.16)d.vak(a+1,y-1,2,1,'zee3');}}
    for(i=0;i<H.obst.length;i++){e=H.obst[i];if(e.soort!=='kade')continue;var ax=e.x-e.L/2,bx=e.x+e.L/2,az=e.z-e.B/2,bz=e.z+e.B/2;if(!e.pier){if(ax<-3*U)ax-=20*U;if(bx>3*U)bx+=20*U;if(az<-3.15*U)az-=20*U;if(bz>4*U)bz+=20*U;}
      ax=max(0,round(X(ax))+M);bx=min(mw,round(X(bx))+M);az=max(0,round(Z(az))+M);bz=min(mh,round(Z(bz))+M);for(y=az;y<bz;y++)for(x=ax;x<bx;x++){land[y*mw+x]=1;oev[y*mw+x]=e.oever?1:0;}}
    // afstand tot het water (in vakjes)
    for(i=0;i<land.length;i++)ver[i]=land[i]?255:0;
    for(y=1;y<mh;y++)for(x=1;x<mw-1;x++){i=y*mw+x;if(ver[i])ver[i]=min(ver[i],ver[i-1]+1,ver[i-mw]+1,255);}for(y=mh-2;y>=0;y--)for(x=mw-2;x>0;x--){i=y*mw+x;if(ver[i])ver[i]=min(ver[i],ver[i+1]+1,ver[i+mw]+1,255);}
    var af=function(x,y){x=round(x)+M;y=round(y)+M;return x<0||y<0||x>=mw||y>=mh?0:ver[y*mw+x];},gr=DAK[(H.haven||{}).land]||DAKZ,zand=/^(Marokko|Emiraten)$/.test((H.haven||{}).land);
    var groen=function(x,y){x=round(x)+M;y=round(y)+M;return x>=0&&y>=0&&x<mw&&y<mh&&oev[y*mw+x]===1;};
    var D1=round(40*f),schepen=H.obst.filter(function(q){return q.soort==='schip';});
    for(y=0;y<ch;y++)for(x=0;x<cw;x++){var v=af(x,y);if(!v)continue;var kl='grijs';if(groen(x,y))kl=v===1?(R()<.5?'groen2':'bruin'):v<4?(R()<.35?'zand':'gras2'):((x*7+y*13)%11===0?'gras2':'gras');else if(v===1)kl='geel';else if(v>D1+round(20*f))kl=zand?'zand':((x*7+y*13)%11===0?'gras2':'gras');else if((y%6===0&&(x+(y%12?5:0))%10<2))kl='grijs2';else if(v>=round(21*f)&&v<=round(26*f))kl=(v===round(23*f)&&((x+y)%8<4))?'wit':'grijs3';else if(!(H.U<24)&&(v===round(6*f)||v===round(12*f)))kl='grijs3';d.px(x,y,kl);}
    // muur onder de rand en bolders
    for(y=0;y<ch;y++)for(x=0;x<cw;x++)if(!af(x,y)){if(af(x,y-1)||af(x,y-2))d.px(x,y,'grijs3');else if(af(x-1,y)||af(x+1,y))d.px(x,y,'grijs3');
      if((af(x-1,y)&&!groen(x-1,y)||af(x+1,y)&&!groen(x+1,y))&&y%12<3)d.vak(x+(af(x-1,y)?0:-1),y,2,1,'zwart');if(af(x,y-1)&&x%12<3&&!af(x-1,y)&&!af(x+1,y))d.vak(x,y-0,1,2,'zwart');}
    // dingen op de kade, netjes naast elkaar
    var bezet=[];var past=function(x,y,w,h,a,b){if(x+w<0||y+h<0||x>cw||y>ch)return false;var m=1e9,g=0,q=[[x,y],[x+w,y],[x,y+h],[x+w,y+h],[x+w/2,y+h/2]];for(var i=0;i<5;i++){var v=af(q[i][0],q[i][1]);m=min(m,v);g=max(g,v);}if(m<a||g>b)return false;if(!opGras&&(groen(x+w/2,y+h/2)||groen(x,y)||groen(x+w,y+h)))return false;for(i=0;i<bezet.length;i++){var e=bezet[i];if(x<e[0]+e[2]+1&&x+w+1>e[0]&&y<e[1]+e[3]+1&&y+h+1>e[1])return false;}return true;};
    var zet=function(w,h,a,b,dx,dy,kans,fn){w=round(w*f);h=round(h*f);dx=max(1,round(dx*f));dy=max(1,round(dy*f));for(var y=-10;y<ch;y+=1)for(var x=-10;x<cw;x+=1){if(!past(x,y,w,h,a*f,b*f))continue;bezet.push([x,y,w+dx,h+dy]);if(R()<kans)fn(x,y,w,h);}};
    // bord met het nummer van de kade
    var bo=max(.15*U,9/s),nx=round(X(V.x+V.nx*(V.B*.5+bo))),ny=round(Z(V.z+V.nz*(V.B*.5+bo)));bezet.push([nx-7,ny-8,15,17]);
    var klein=U<24,kr=[],bk=H.baken,bq=max(1,round(s*U/60)),bx0=bk?X(bk.x):0,by0=bk?Z(bk.z):0;
    // een eindje van het nummerbord af, weg van het water
    if(bk){var bw0={kerk:[0,5],havenhuis:[7,0],concertzaal:[4,-1],bryggen:[7,3],minaret:[6,8],kabelbaan:[3,9],kasteel:[2,8],belem:[2,2],hoogoven:[4,0],belfort:[3,3],torenbrug:[13,14],houtkraan:[-7,0],tafelberg:[12,12],hogetoren:[3,16],parels:[9,15],gasfabriek:[9,17]}[bk.soort]||[0,0];if(V.nx){bx0+=V.nx*bw0[0]*bq;by0+=bw0[1]*bq;}else bx0-=bw0[0]*bq;}
    if(bk&&BAKEN[bk.soort]){var bb=bk.soort==='bryggen'?[7,22]:[14,13];bezet.push([bx0-bb[0]*bq,by0-(bb[1]+4)*bq,2*bb[0]*bq,(2*bb[1]+4)*bq]);}
    if(!klein)schepen.forEach(function(q){var x=X(q.x),y=Z(q.z),r;for(r=0;r<4;r++){var nX=[1,-1,0,0][r],nY=[0,0,1,-1][r],t=q.B*s/2+6*f;if(af(x+nX*t,y+nY*t)>1){kr.push([x,y,nX,nY]);break;}}});
    kr.forEach(function(q){bezet.push([q[0]+q[2]*18*f-(q[2]?13:8)*f,q[1]+q[3]*18*f-(q[3]?13:8)*f,(q[2]?26:16)*f,(q[3]?26:16)*f]);});
    var bak=function(x,y,w,h){var g=max(1,round(h/2));d.vak(x+1,y+1,w,h,'grijs3');d.vak(x,y,w,g,CK[floor(R(8))]);d.vak(x,y+g,w,h-g,CK[floor(R(8))]);d.vak(x,y+g,w,1,'zwart');};
    var spul=function(x,y,w,h){var q=floor(R(3)),r=max(1,round(w/5));if(q===0){d.vak(x+1,y+1,w,h,'grijs3');d.vak(x,y,w,h,'bruin');d.vak(x,y,w,1,'tan');d.vak(x,y+round(h/2),w,1,'bruin2');}else if(q===1){for(var i=0;i<4;i++)d.bol(x+r+(i%2)*(w-2*r),y+r+(i>>1)*(h-2*r),r,i%3?'blauw':'rood');}else{d.vak(x+1,y+1,w,h,'grijs3');d.vak(x,y,w,h,['or','cy','geel'][floor(R(3))]);d.vak(x+1,y+1,w-2,h-2,'wit');}};
    if(klein){zet(5,5,2,8.5,1,5,.8,spul);zet(11,10,9,21.5,4,4,.9,function(x,y,w,h){var q=gr[floor(R(gr.length))];d.vak(x+1,y+2,w,h,'grijs3');d.vak(x,y,w,h,q[0]);d.vak(x,y+h/2,w,h/2,q[1]);d.vak(x,y+h/2,w,1,'wit');});}
    else{zet(9,4,1.5,12.5,7,5,.4,bak);zet(8,6,12.5,21.5,1,1,.8,bak);}
    zet(7,4,21,27,13,9,.6,function(x,y,w,h){var v=CK[floor(R(7))];if(abs(af(x-3,y)-af(x+w+3,y))>4){d.vak(x+2,y-1,h-1,w,v);d.vak(x+2,y-2,h-1,2,'wit');}else{d.vak(x,y,w,h-1,v);d.vak(x+w-2,y,2,h-1,'wit');}});
    zet(4,4,27,33,5,5,1,function(x,y,w){var r=max(1,round(w/2)-0);d.bol(x+r+1,y+r+1,r,'grijs3');d.bol(x+r,y+r,r,zand?'gras':'gras2');d.px(x+r-1,y+r-1,zand?'zand':'gras');});
    opGras=true;zet(5,5,3,400,3,3,.55,function(x,y,w){if(!groen(x,y))return;var r=max(1,round(w/2));d.bol(x+r+1,y+r+1,r,'groen2');d.bol(x+r,y+r,r,'gras2');d.px(x+r-1,y+r-1,'gras');});opGras=false;
    var loods=function(x,y,w,h){var q=[['rood','rood2'],['staal','grijs2'],['blauw','navy']][floor(R(3))];d.vak(x+2,y+2,w,h,'grijs3');d.vak(x,y,w,h/2,q[0]);d.vak(x,y+h/2,w,h/2,q[1]);d.vak(x,y+h/2,w,1,'wit');for(var i=4;i<w;i+=5)d.vak(x+i,y,1,h,q[1]);};zet(27,18,32,61,4,5,.95,loods);zet(18,24,32,61,4,5,.95,loods);
    zet(12,13,58,240,3,4,.86,function(x,y,w,h){var q=gr[floor(R(gr.length))];d.vak(x+2,y+2,w,h,'grijs3');d.vak(x,y,w,h,q[0]);d.vak(x,y+h/2,w,h/2,q[1]);d.vak(x,y+h/2,w,1,'wit');d.vak(x+w-4,y+2,2,2,'zwart');});
    // in het water
    H.obst.forEach(function(q){var x=X(q.x),y=Z(q.z);
      if(q.soort==='schip'){var id=soortBij(q.L,q.B,n+++(H.zaadje||0));boven(d,x,y,q.hoek,q.L*s,q.B*s,id,['groen','rood2','navy','or'][(n+H.kade.nr)%4]);if(q.anker){var aC=cos(q.hoek),aS=sin(q.hoek);for(j=0;j<5;j++)d.px(x+aC*(q.L*s*.5+2+j*2),y-aS*(q.L*s*.5+2+j*2),'zwart');}}
      if(q.soort==='bootje')boven(d,x,y,q.hoek,q.L*s,q.B*s,'jacht');
      if(q.soort==='steiger'){var w=q.L*s,h=q.B*s,a=x-w/2,b=y-h/2;d.vak(a+1,b+2,w,h,'diep');d.vak(a,b,w,h,'bruin');if(h>w)for(j=2;j<h;j+=4)d.vak(a,b+j,w,1,'bruin2');else for(j=2;j<w;j+=4)d.vak(a+j,b,1,h,'bruin2');}
      if(q.soort==='brug'){var bw=q.L*s*1.1,bh=max(5,q.B*s*.8),l0=x-bw/2,t0=y-bh/2;d.vak(l0,t0+bh,bw,2,'diep');[-.3,.3].forEach(function(r){d.vak(x+r*q.L*s-2,t0-1,5,bh+3,'grijs3');});d.vak(l0,t0,bw,bh,'tan');for(j=2;j<bw;j+=4)d.vak(l0+j,t0,1,bh,'bruin');d.vak(l0,t0,bw,1,'wit');d.vak(l0,t0+bh-1,bw,1,'wit');for(j=0;j<bw;j+=5)d.vak(l0+j,t0+bh-2,1,2,'wit');}
      if(q.soort==='golfbreker'){var C=cos(q.hoek),S=sin(q.hoek),m=round(q.L*q.B*s*s/9);for(j=0;j<m*2;j++){var u=R(-.5,.5)*q.L*s,v2=R(-.46,.46)*q.B*s,X1=x+u*C+v2*S,Y1=y-u*S+v2*C,r=R(1,2.6);if(j<m)d.bol(X1,Y1+1,r+1,'grijs3');else{d.bol(X1,Y1,r,['grijs','grijs2','staal'][j%3]);d.px(X1-1,Y1-1,'wit');}}
        var ft=q.toren||q.licht;if(ft){var tx=x+ft*q.L*s*C,ty=y-ft*q.L*s*S;if(q.toren){d.bol(tx,ty,7,'grijs3');d.bol(tx,ty,5,'grijs');d.bol(tx,ty,4,'rood');d.bol(tx,ty,3,'wit');d.bol(tx,ty,1,'geel');}else{d.bol(tx,ty,3,'grijs');d.bol(tx,ty,2,'groen');d.px(tx,ty,'wit');}}}
      if(q.soort==='boei'){var r2=max(2,round(q.r*s));d.bol(x+1,y+1,r2,'diep');d.bol(x,y,r2,q.kleur);d.vak(x,y-1,1,1,'wit');}});
    if(bk){var bv=function(a,b2,w2,h2,k2){var xa=round(bx0+a*bq),ya=round(by0+b2*bq);d.vak(xa,ya,max(1,round(bx0+(a+w2)*bq)-xa),max(1,round(by0+(b2+h2)*bq)-ya),k2);};
      if(bk.soort==='zweefbrug'){var hl=bk.tot*s/2;[-1,1].forEach(function(r){var yy=by0+r*(hl+5);d.vak(bx0-6,yy-4,3,8,'rood2');d.vak(bx0+4,yy-4,3,8,'rood2');d.vak(bx0-6,yy-1,13,2,'rood2');});for(j=-hl-6;j<hl+6;j+=1)if(((j+600)|0)%4<2)d.vak(bx0+3,by0+j,2,1,'diep');d.vak(bx0-4,by0-hl-8,2,2*hl+16,'rood');d.vak(bx0+2,by0-hl-8,2,2*hl+16,'rood');for(j=-hl-6;j<hl+8;j+=4)d.vak(bx0-3,by0+j,6,1,'rood');d.vak(bx0-5,by0-hl*.5,11,7,'wit');d.vak(bx0-4,by0-hl*.5+2,9,2,'blauw');}
      else if(BAKEN[bk.soort])BAKEN[bk.soort](bk.soort==='bryggen'&&V.nx>0?function(a,b2,w2,h2,k2){bv(-a-w2,b2,w2,h2,k2);}:bv);}
    // nummerbord
    d.vak(nx-6,ny-7,13,15,'geel');d.vak(nx-5,ny-6,11,13,'zwart');schrijf(d,V.nr,nx-2,ny-4,2,'wit');
    // kranen over de schepen die er al liggen: de giek ligt dwars over het schip
    kr.forEach(function(q){var t=function(a,b){return[q[0]+q[2]*a*f-q[3]*b*f,q[1]+q[3]*a*f+q[2]*b*f];},V4=function(a0,a1,b0,b1,k){var A=t(a0,b0),B=t(a1,b1),x=min(A[0],B[0]),y=min(A[1],B[1]);d.vak(x,y,max(1,abs(A[0]-B[0])),max(1,abs(A[1]-B[1])),k);};
      V4(11,13,-6,7,'geel');V4(19,21,-6,7,'geel');V4(-7,30,-2.4,-1.4,'geel');V4(-7,30,1.6,2.6,'geel');for(var i=-7;i<30;i+=4)V4(i,i+1,-2,2.4,'geel');V4(22,28,-3.5,3.5,'wit');V4(24,26,-2,2,'blauw');V4(-3,3,-1.5,1.7,'rood');});
  }
  function ligvak(d,goed){var x0=round(X(V.x)-(abs(V.nz)*V.L+abs(V.nx)*V.B)*s/2),x1=round(X(V.x)+(abs(V.nz)*V.L+abs(V.nx)*V.B)*s/2),y0=round(Z(V.z)-(abs(V.nx)*V.L+abs(V.nz)*V.B)*s/2),y1=round(Z(V.z)+(abs(V.nx)*V.L+abs(V.nz)*V.B)*s/2),k=goed?'#68f0a0':'geel',x,y;
    d.g.fillStyle=goed?'#3fae86':K.zee3;for(y=y0+2;y<y1-1;y++)for(x=x0+2+(((-y-x0)%4)+8)%4;x<x1-1;x+=4)d.g.fillRect(x,y,1,1);
    d.g.fillStyle=K[k]||k;for(x=x0;x<=x1;x++)if((x-x0)%6<4){d.g.fillRect(x,y0,1,1);d.g.fillRect(x,y1,1,1);}for(y=y0;y<=y1;y++)if((y-y0)%6<4){d.g.fillRect(x0,y,1,1);d.g.fillRect(x1,y,1,1);}
    var mx=round((x0+x1)/2),my=round((y0+y1)/2);if(x1-x0>34)schrijf(d,'KADE '+V.nr,mx-11,my-2,1,'wit');else{var g=x1-x0>10?2:1;schrijf(d,V.nr,mx-g*1.5+.5,my-g*2.5+.5,g,'wit');}}
  function teken(dt){if(dood)return;dt=min(.1,dt||.016);tijd+=dt;wacht+=dt;
    var f=bt.v/H.top,C=cos(bt.hoek),S=sin(bt.hoek),L=bt.L*s,B=bt.B*s,i;
    for(i=klapNr;i<H.klappen.length;i++)schud=1;klapNr=H.klappen.length;
    if(wacht<1/31)return;var st=wacht;wacht=0;
    // loopt de boot het beeld uit, dan schuift het beeld een keer mee
    var bx=X(bt.x),by=Z(bt.z),m=6;if(bx<rand.links/p+m||bx>cw-rand.rechts/p-m||by<rand.boven/p+m||by>ch-rand.onder/p-m){kijk();bx=X(bt.x);by=Z(bt.z);}
    // schuim
    kt+=st*(abs(f)*50+abs(H.gas||0)*16);while(kt>1){kt--;var e=Math.random()<.5?-1:1,ach=Math.random()<.55,a=ach?-L*.5:L*(.3-Math.random()*.7),b=ach?(Math.random()-.5)*B*.8:e*B*.55;if(!ach&&abs(f)<.15)continue;kiel.push({x:bt.x+(a*C+b*S)/s,z:bt.z+(-a*S+b*C)/s,dx:ach?0:e*S*.03*U,dz:ach?0:e*C*.03*U,t:0,d:1+Math.random()*2.4,k:Math.random()<.6?'wit':'zee3'});}
    var d=beeld;d.g.drawImage(stil.c,0,0);
    for(i=kiel.length-1;i>=0;i--){var q=kiel[i];q.t+=st;if(q.t>q.d){kiel.splice(i,1);continue;}d.px(X(q.x+q.dx*q.t),Z(q.z+q.dz*q.t),q.t>q.d*.65?'zee3':q.k);}
    var goed=H.tros>.1||H.klaar;ligvak(d,goed);
    if(!goed&&!H.sleept){var W2=H.hulplijn,u=(tijd*1.1)%1;for(i=1;i<W2.length-1;i++){var x=W2[i].x+(W2[i+1].x-W2[i].x)*u,z=W2[i].z+(W2[i+1].z-W2[i].z)*u;if(hyp(x-V.x,z-V.z)>V.B*.6)d.vak(X(x)-1,Z(z)-1,2,2,'wit');}}
    if(H.tros>.3){var kant=V.nx*S+V.nz*C>0?1:-1,om=C*cos(V.hoek)+S*sin(V.hoek)>0?1:-1;[-.42,.42].forEach(function(r){var a=r*L,b=kant*B*.45,g=r*V.L*1.06*om;d.lijn(bx+a*C+b*S,by-a*S+b*C,X(V.x+g*cos(V.hoek)+V.nx*(V.B*.5+.045*U)),Z(V.z-g*sin(V.hoek)+V.nz*(V.B*.5+.045*U)),'tan');});}
    var sx=schud>.1?(Math.random()*2-1):0;schud*=.8;
    boven(d,bx+sx,by,bt.hoek,L,B,bt.id,undefined,o.lading);
    if(H.sleept){sleepKant=V.nx*S+V.nz*C>0?-1:1;var sb=.085*U*s,sl=.24*U*s,n2=H.slepers||1,b3=sleepKant*(B*.5+sb*.62);for(i=0;i<n2;i++){var a2=i===2?-L*.5-sl*.55:i===1?L*.27:-L*(n2>1?.27:.18),b2=i===2?0:b3;boven(d,bx+a2*C+b2*S,by-a2*S+b2*C,bt.hoek+(i===2?0:sleepKant*.12),sl,sb,'sleep');}}
    c.getContext('2d').drawImage(d.c,0,0);}
  maat();
  return{teken:teken,maat:maat,plek:function(x,z){return{x:X(x)*p,y:Z(z)*p};},weg:function(){dood=true;if(c.parentNode)c.parentNode.removeChild(c);stil=beeld=null;}};
}
KM.haven2d={open:open,boven:boven,doek:doek,K:K};if(KM.licht||!KM.haven)KM.haven=KM.haven2d;
})();
