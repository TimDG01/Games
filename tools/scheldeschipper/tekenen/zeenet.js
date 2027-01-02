// Het net van vaarwegen waarmee kaart.js de zeeroutes berekent. Punten: [lengte, breedte] in graden, met de hand op zee gezet.
// Nieuwe haven: zet ze bij HAVENS, en bij LIJNEN een lijn van de haven naar het dichtste punt op zee (zo nodig met nieuwe PUNTEN ertussen).
exports.HAVENS={wetteren:[3.885,51.005],
 antwerpen:[4.35,51.27],
 rotterdam:[4.05,51.95],
 duisburg:[6.73,51.44],
 hamburg:[9.93,53.53],
 bergen:[5.3,60.4],
 bilbao:[-3.05,43.35],
 lissabon:[-9.15,38.7],
 casablanca:[-7.6,33.61],
 barcelona:[2.17,41.35],
 napels:[14.27,40.83],
 newyork:[-74.04,40.67],
 santos:[-46.31,-23.98],
 abidjan:[-4.02,5.28],
 singapore:[103.75,1.25],
 gent:[3.74,51.09],
 londen:[0.36,51.46],
 gdansk:[18.68,54.39],
 hammerfest:[23.68,70.68],
 kaapstad:[18.43,-33.91],
 dubai:[55.03,25.02],
 shanghai:[121.95,31]};
exports.PUNTEN={schelde2:[4.1,51.405], schelde1:[3.95,51.413], schelde0:[3.7,51.407], scheldemond:[3.42,51.46], noord:[3.35,51.75], maas:[3.85,52.02], texel:[4.2,53.2], wadden:[6,53.85], elbe:[8.3,54.03], elbe1:[8.9,53.89],
 elbe2:[9.2,53.88], elbe3:[9.35,53.825], elbe4:[9.47,53.73], elbe45:[9.6,53.68], elbe5:[9.66,53.63], ortegal:[-7.9,44.05], asturie:[-5.8,43.95], palos:[-0.45,37.4], sard2:[8.5,38.45], sard3:[9.8,38.75], noordzee:[3.6,54.5],
 bergenw:[4.7,60.42], hordaland:[4.5,59.2], dover:[1.5,51.08], kanaal:[-0.5,50.25], kanaal2:[-3,49.85], ushant:[-5.9,48.8], biskaje:[-3.15,43.6], finisterre:[-9.7,43.4], berlenga:[-9.9,39.4], roca:[-9.65,38.68],
 taag:[-9.35,38.63], vincent:[-9.3,36.85], casaw:[-7.7,33.8], gibw:[-6.2,35.9], gib:[-5.45,35.97], gata:[-2.1,36.5], nao:[0.5,38.75], barc:[2.3,41.25], sardw:[7.6,38.6], napw:[13.9,40.6], nyb:[-73.9,40.45],
 ny2:[-69.5,40.2], ny3:[-50,42], can:[-19.5,28.5], dak:[-19.5,15], dak2:[-18,9.5], palmas:[-8,3.9], recife:[-34,-8], branco:[-34.2,-5], frio:[-41,-23.7], santb:[-46.2,-24.2], berm:[-62,31.5], kvz:[-26,13],
 alg:[5,37.5], tun:[10.2,37.75], pan:[11.4,37.3], malta:[14.6,36.4], kreta:[24,34.2], said:[32.4,31.7], suez1:[32.33,30.9], suez2:[32.55,29.85], gs:[33.1,28.6], rood1:[34.3,27.3], rood2:[38.3,20.5], rood3:[41.2,15.8],
 mandeb:[43.3,12.6], aden:[45,12], soc:[51.5,13], soc2:[55,13.2], ceylon:[80.5,5.6], aceh:[95,6.2], mal1:[98.3,5.2], mal2:[100.5,3.2], mal3:[101.9,2.1], mal4:[103.4,1.15], mess0:[15.3,38.5], mess1:[15.62,38.22],
 mess2:[15.75,37.6], rk:[-15,-24], tern:[3.82,51.335], tern1:[3.79,51.4], th1:[1.55,51.56], th2:[0.95,51.51], th3:[0.6,51.49], jut:[6.6,55.5], jut2:[7.4,57.1], skag:[10.7,57.95], kat:[11.5,57], kat2:[11.2,56.2],
 belt1:[10.87,55.85], belt2:[10.95,55.35], belt2b:[11,55.12], belt3:[10.9,54.86], belt4:[11.25,54.6], rug:[13.4,54.9], ska1:[5.1,58.7], ska2:[6.8,57.6], kadet:[12.2,54.45], bor:[14.2,54.8], hel:[18.6,54.95],
 hel2:[19,54.65], stad:[4.3,62.1], half:[8.2,64.7], lof:[10.9,67.4], ves:[13.9,69.2], sen:[17.8,70.4], sor:[21.3,70.95], mel:[23.45,70.87], kap:[18.27,-33.84], agu0:[18.15,-34.5], agu2:[26.5,-34.7], agu:[20,-35.4],
 mad:[47,-27.6], nat:[33,-30.5], moz:[41.3,-16.5], com:[41.9,-10.8], som:[48.2,2], soc3:[55.3,12], oman:[58.9,18.5], hadd:[60.2,22.5], horm0:[57.2,25.2], horm:[56.55,26.5], horm1:[55.4,25.9], goa:[73.2,12.5],
 ceyw:[78.5,5.9], sing:[104.5,1.35], scs1:[105.6,3.5], scs2:[109.7,8], scs3:[112.2,12.5], scs4:[115.5,19], tai1:[118.6,23], tai2:[120,25], tai3:[121.9,27.2], yang:[122.9,30.2]};
exports.LIJNEN=`antwerpen-schelde2 schelde2-schelde1 schelde1-schelde0 schelde0-scheldemond scheldemond-noord noord-maas maas-rotterdam scheldemond-dover noord-dover maas-dover maas-texel noord-texel texel-wadden wadden-elbe elbe-elbe1 elbe1-elbe2
 elbe2-elbe3 elbe3-elbe4 elbe4-elbe45 elbe45-elbe5 elbe5-hamburg texel-noordzee wadden-noordzee noordzee-hordaland elbe-hordaland hordaland-bergenw bergenw-bergen dover-kanaal kanaal-kanaal2 kanaal2-ushant ushant-biskaje biskaje-bilbao
 ushant-finisterre biskaje-asturie asturie-ortegal ortegal-finisterre finisterre-berlenga berlenga-roca roca-taag taag-lissabon roca-vincent taag-vincent berlenga-vincent vincent-casaw vincent-gibw casaw-casablanca casaw-gibw gibw-gib
 gib-gata gata-palos palos-nao nao-barc barc-barcelona gata-sardw sardw-sard2 sard2-sard3 sard3-napw barc-sardw napw-napels newyork-nyb nyb-ny2 ny2-ny3 ny3-ushant ny3-finisterre ny3-roca ny3-vincent ny3-gibw vincent-can roca-can casaw-can
 gibw-can can-dak dak-dak2 dak2-palmas palmas-abidjan dak-recife recife-frio frio-santb santb-santos recife-palmas recife-branco branco-berm berm-nyb nyb-kvz kvz-dak2 gata-alg alg-tun sard2-tun sardw-alg tun-pan pan-malta malta-kreta
 kreta-said said-suez1 suez1-suez2 suez2-gs gs-rood1 rood1-rood2 rood2-rood3 rood3-mandeb mandeb-aden aden-soc soc-soc2 soc2-ceylon ceylon-aceh aceh-mal1 mal1-mal2 mal2-mal3 mal3-mal4 mal4-singapore napels-mess0 mess0-mess1 mess1-mess2
 mess2-kreta gent-tern tern-tern1 tern1-schelde0 londen-th3 th3-th2 th2-th1 th1-dover th1-scheldemond th1-noord th1-maas th1-texel texel-jut noordzee-jut jut-jut2 jut2-skag skag-kat kat-kat2 kat2-belt1 belt1-belt2 belt2-belt2b belt2b-belt3
 belt3-belt4 belt4-kadet kadet-rug rug-bor bor-hel hel-hel2 hel2-gdansk elbe-jut hordaland-ska1 ska1-ska2 ska2-skag bergenw-stad stad-half half-lof lof-ves ves-sen sen-sor sor-mel mel-hammerfest dak2-kap palmas-kap recife-rk rk-kap frio-kap
 kvz-kap kap-kaapstad kap-agu0 agu0-agu agu-mad mad-aceh agu-agu2 agu2-nat nat-moz moz-com com-som som-soc3 soc3-oman aden-oman soc3-aden som-soc2 oman-hadd hadd-horm0 horm0-horm horm-horm1 horm1-dubai hadd-goa goa-ceyw ceyw-ceylon mal4-sing
 sing-scs1 scs1-scs2 scs2-scs3 scs3-scs4 scs4-tai1 tai1-tai2 tai2-tai3 tai3-yang yang-shanghai`.split(/\s+/);
