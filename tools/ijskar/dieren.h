// De klanten. Een dier is een regel in DIEREN; de drie gezichten zijn w (wacht), b (blij) en s (sip).
#pragma once
#include "basis.h"
enum{O_ROND=1,O_PUNT,O_LANG,O_FLAP,O_GROOT,O_OPZIJ,O_GEEN,O_PLUIM,O_REUS};
enum{S_BEER=1,S_KAT,S_VARKEN,S_SLURF,S_EEND,S_SNAVEL,S_KIKKER,S_KOE,S_VOS,S_AAP,S_KOALA,S_KROMSNAVEL,S_GEEN,S_PEEN,S_ROBOT,S_DRAAK};
enum{X_MANEN=1,X_PANDA=2,X_TIJGER=4,X_STEKELS=8,X_WOL=16,X_HOORNS=32,X_GIRAF=64,X_KIKOOG=128,X_KOEVLEK=256,X_HOORN=512,X_WANG=1024,X_UIL=2048,X_PINGUIN=4096,X_KAM=8192,X_SNEEUW=16384,X_ANTENNE=32768,X_MANENPAARD=65536,X_SPOOK=131072,X_ALIEN=262144,X_ZEBRA=524288};
enum{H_GEEN,H_KROON,H_PIRAAT,H_HEKS,H_KERST,H_KOK,H_FEEST,H_STRO,H_STRIK,H_HELM,H_PET,H_HOGE,H_TIARA,H_MUTS,H_OORWARM,H_BLOEM,H_VIKING,H_COWBOY};
enum{K_GEEN,K_SJAAL,K_DAS,K_BRIL,K_ZONNEBRIL,K_CAPE,K_KETTING,K_MASKER,K_LAPJE};
struct Dier{const char*id;unsigned vacht,buik;int oor;unsigned oorin;int snuit;int x;unsigned shirt,shirt2;int streep;int hoed;unsigned hk;int kl;unsigned kk;};
static const Dier DIEREN[]={
 {"beer",0xb0713a,0xf0d2a0,O_ROND,0xe0a878,S_BEER,0,0xd8453b,0xffffff,1,0,0,K_DAS,0x2b4a8f},
 {"konijn",0xe9dfd6,0xffffff,O_LANG,0xf4a9b4,S_KAT,X_WANG,0x5fb4e8,0xffffff,2,H_BLOEM,0xff6f91,0,0},
 {"vos",0xe8762c,0xfff3e2,O_PUNT,0x4a2a1c,S_VOS,0,0x2f8f6b,0,0,0,0,K_SJAAL,0xffc53d},
 {"panda",0xf6f4ef,0xffffff,O_ROND,0x2a2a30,S_BEER,X_PANDA,0x7a5cc7,0xffd54a,2,0,0,0,0},
 {"kat",0x9aa0ab,0xf4f1ec,O_PUNT,0xf0a5ad,S_KAT,X_TIJGER,0xf2b632,0xffffff,1,H_STRIK,0xe8447a,0,0},
 {"hond",0xd9a566,0xfff1da,O_FLAP,0x8a5a32,S_BEER,0,0x3a7bd5,0,0,H_PET,0xe23d3d,0,0},
 {"varken",0xf6a8b2,0xfac3ca,O_FLAP,0xe98795,S_VARKEN,X_WANG,0x63b35c,0xffffff,2,0,0,K_KETTING,0xfff2f2},
 {"kikker",0x6cbf3f,0xdff0a8,O_GEEN,0,S_KIKKER,X_KIKOOG|X_WANG,0xf28a2e,0xffffff,1,0,0,K_DAS,0xd8333f},
 {"koala",0x9ba7b5,0xeef1f4,O_GROOT,0xf3c4cc,S_KOALA,0,0xef7f9d,0,0,0,0,K_BRIL,0x2b2b38},
 {"leeuw",0xf0b04a,0xffe9c0,O_ROND,0xd98a3a,S_KAT,X_MANEN,0x4568c9,0xffffff,1,0,0,0,0},
 {"tijger",0xf39a34,0xfff5e6,O_ROND,0xffd9c0,S_KAT,X_TIJGER,0x2aa7a0,0,0,H_MUTS,0x3a4fb0,0,0},
 {"olifant",0x9db0c6,0xb9c8d8,O_REUS,0xe9b6c2,S_SLURF,X_WANG,0xffcf4a,0xff8a3a,2,0,0,0,0},
 {"pinguin",0x2e3a55,0xffffff,O_GEEN,0,S_SNAVEL,X_PINGUIN,0x2e3a55,0,0,0,0,K_SJAAL,0xe2413c},
 {"uil",0x8c6444,0xf0d9b0,O_PLUIM,0,S_KROMSNAVEL,X_UIL,0x6a4a90,0,0,0,0,K_BRIL,0xd9a93a},
 {"egel",0xe9c49a,0xf8e2c4,O_ROND,0xd99a78,S_VOS,X_STEKELS|X_WANG,0x4aa3df,0xffffff,1,0,0,0,0},
 {"muis",0xb9b3b6,0xf1ecec,O_GROOT,0xf5b3bd,S_KAT,X_WANG,0xd64f8c,0xffffff,2,0,0,0,0},
 {"eend",0xffd23f,0xffe588,O_GEEN,0,S_EEND,X_WANG,0x3f8fe0,0xffffff,1,H_STRO,0xe84d4d,0,0},
 {"aap",0x8a5a3a,0xf2cda0,O_OPZIJ,0xf2cda0,S_AAP,0,0xf4d13d,0,0,0,0,K_ZONNEBRIL,0xe2413c},
 {"schaap",0xf7e7d3,0xfbf0e2,O_OPZIJ,0xf3b6b6,S_KAT,X_WOL|X_WANG,0x8ccf6a,0xffffff,2,0,0,0,0},
 {"koe",0xfbf8f2,0xf7b9b6,O_OPZIJ,0xf3a9ad,S_KOE,X_HOORNS|X_KOEVLEK,0xd94a4a,0xffffff,1,0,0,K_KETTING,0xffc83a},
 {"giraf",0xf6c453,0xfff0c4,O_OPZIJ,0xf3b69a,S_KOE,X_GIRAF,0x35a27a,0,0,0,0,K_SJAAL,0xe86bb0},
 {"zebra",0xf7f5f2,0x4a4550,O_LANG,0xe9b0b5,S_KOE,X_ZEBRA,0xe8663c,0,0,0,0,K_DAS,0x2aa7a0},
 // bijzondere gasten voor het gastenboek
 {"koning",0xf0b04a,0xffe9c0,O_ROND,0xd98a3a,S_KAT,X_MANEN,0x9b1f3a,0xffd65a,1,H_KROON,0xffc93a,K_CAPE,0xc8213f},
 {"piraat",0x4bb35a,0xe8f6c0,O_GEEN,0,S_KROMSNAVEL,X_WANG,0xffffff,0xd23a3a,1,H_PIRAAT,0x23232c,K_LAPJE,0x1b1b22},
 {"heks",0x8ccc4a,0xe4f4b0,O_GEEN,0,S_KIKKER,X_KIKOOG|X_WANG,0x5a2e8a,0,0,H_HEKS,0x4a2a78,0,0},
 {"kerstman",0xf4f1ea,0xffffff,O_ROND,0xe9c9c0,S_BEER,X_WANG,0xd62f35,0xffffff,0,H_KERST,0xd62f35,K_SJAAL,0x2f9a55},
 {"kok",0xb9b3b6,0xf1ecec,O_GROOT,0xf5b3bd,S_KAT,X_WANG,0xffffff,0,0,H_KOK,0xffffff,K_SJAAL,0xe2413c},
 {"astronaut",0xd9a566,0xfff1da,O_FLAP,0x8a5a32,S_BEER,0,0xf2f4f8,0xff7a2e,1,H_HELM,0xf4f6fa,0,0},
 {"clown",0xf6a8b2,0xfac3ca,O_FLAP,0xe98795,S_VARKEN,X_WANG,0xffd23f,0x3f8fe0,2,H_FEEST,0x8a4be0,K_DAS,0xe2413c},
 {"superheld",0xe9dfd6,0xffffff,O_LANG,0xf4a9b4,S_KAT,0,0x2f62d9,0xffd23f,0,0,0,K_MASKER,0xe2342f},
 {"eenhoorn",0xfdf6fb,0xffd9e8,O_PUNT,0xffb3d1,S_KOE,X_HOORN|X_MANENPAARD|X_WANG,0xb9a0f0,0xffffff,2,0,0,K_KETTING,0xffd65a},
 {"draak",0x3fae7d,0xf6e39a,O_OPZIJ,0xf2994a,S_DRAAK,X_KAM|X_HOORNS|X_WANG,0x3fae7d,0,0,0,0,0,0},
 {"robot",0xb8c6d6,0xdfe8f0,O_GEEN,0,S_ROBOT,X_ANTENNE,0xe86a3a,0xffffff,0,0,0,0,0},
 {"sneeuwpop",0xfbfdff,0xffffff,O_GEEN,0,S_PEEN,X_SNEEUW,0xfbfdff,0,0,H_HOGE,0x2a2a36,K_SJAAL,0xd8333f},
 {"spook",0xf3f0ff,0xffffff,O_GEEN,0,S_GEEN,X_SPOOK|X_WANG,0xf3f0ff,0,0,0,0,K_DAS,0x7a3fd0},
 {"alien",0x9be15d,0xd6f7a8,O_GEEN,0,S_GEEN,X_ALIEN|X_WANG,0x5b4bd0,0xffe45a,2,0,0,0,0},
 {"prinses",0xfff0ea,0xffffff,O_PUNT,0xf7b2be,S_KAT,X_WANG,0xff8fc0,0xffffff,0,H_TIARA,0xffcf4a,K_KETTING,0xfff4f4},
 {"viking",0xc27a45,0xf0cf9a,O_ROND,0xe0a878,S_BEER,0,0x6b4a2f,0xd9b36a,1,H_VIKING,0x9aa6b4,0,0},
 {"cowboy",0xfbf8f2,0xf7b9b6,O_OPZIJ,0xf3a9ad,S_KOE,X_KOEVLEK,0x3a6ea8,0,0,H_COWBOY,0x9a5a2c,K_SJAAL,0xd8333f},
 {"ijsbeer",0xf2f6fb,0xffffff,O_ROND,0xc9d6e6,S_BEER,0,0x3f8fe0,0xffffff,1,H_OORWARM,0xe2413c,0,0},
 // hulpjes naast de kar
 {"pim",0x2e3a55,0xffffff,O_GEEN,0,S_SNAVEL,X_PINGUIN,0x2e3a55,0,0,H_KOK,0xffffff,K_DAS,0xffb347},
};
static F hoedBand(V p,V c,F R){return ring(p,c,R,.05f);}
static void hoed(const Dier&a,V p,S&s,F top){
  V q=p-V(0,top,0);V k=hex(a.hk);
  switch(a.hoed){
    case H_KROON:{q=rz(q-V(0,-.04f,.04f),.06f);F an=atan2f(q.x,q.z),h=.13f+.10f*fabsf(cosf(an*3));F r=sqrtf(q.x*q.x+q.z*q.z);F d=std::max(fabsf(r-.34f-.12f*q.y)-.028f,std::max(-q.y-.03f,q.y-h));s.u(d*.7f,k,3);
      for(int i=0;i<6;i++){F t=i*1.0472f;V c(sinf(t)*.375f,.25f,cosf(t)*.375f);s.u(bol(q,c,.045f),k,3);V e(sinf(t+.52f)*.372f,.05f,cosf(t+.52f)*.372f);s.u(bol(q,e,.04f),hex(i%2?0xe2343f:0x2f7de0),1);}break;}
    case H_TIARA:{q=q-V(0,-.05f,.12f);F an=atan2f(q.x,q.z);if(true){F r=sqrtf(q.x*q.x+q.z*q.z);F h=.06f+.17f*std::max(0.f,cosf(an*1.2f))*(.7f+.3f*fabsf(cosf(an*5)));F d=std::max(fabsf(r-.36f)-.022f,std::max(-q.y,q.y-h));s.u(std::max(d*.7f,-q.z-.1f),k,3);s.u(bol(q,V(0,.13f,.38f),.05f),hex(0xff5fa8),1);}break;}
    case H_PIRAAT:{q=q-V(0,-.04f,0);F r=sqrtf(q.x*q.x+q.z*q.z);s.u(ell(q,V(0,.05f,0),V(.42f,.27f,.36f)),k,4);V w=q-V(0,.02f,.42f);w.z+=.55f*w.x*w.x;F top_=.36f-.62f*w.x*w.x+.05f*cosf(w.x*9);F d=std::max(std::max(fabsf(w.z)-.04f,w.y-top_),std::max(-w.y-.10f+.25f*w.x*w.x*-1.f,fabsf(w.x)-.72f));s.u(d*.6f,k,4);s.u(std::max(fabsf(w.z)-.05f,fabsf(w.y-top_)-.03f+(fabsf(w.x)>.72f?9:0))*.6f,hex(0xffd65a),4);
      s.u(ell(w,V(0,.08f,.05f),V(.085f,.075f,.05f)),V(.9f),0);s.u(cap(w,V(-.11f,-.05f,.05f),V(.11f,.0f,.05f),.02f),V(.9f),0);s.u(cap(w,V(.11f,-.05f,.05f),V(-.11f,.0f,.05f),.02f),V(.9f),0);(void)r;break;}
    case H_HEKS:{s.u(cil(q,V(0,-.02f,0),.66f,.025f,.02f),k,4);V w=q;w.x-=.18f*std::max(0.f,w.y-.25f)*1.6f;s.u(kegel(w,V(0,.36f,0),.38f,.38f,.03f,.02f)*.85f,k,4);s.u(cil(q,V(0,.06f,0),.375f,.05f,.02f),hex(0xf08a2a),4);s.u(doos(q,V(0,.06f,.375f),V(.07f,.06f,.02f),.01f),hex(0xffd65a),3);break;}
    case H_KERST:{V w=q-V(0,-.02f,0);s.u(ring(w,V(0,0,0),.40f,.09f)+.012f*noise(p*22),V(.93f),4);F b=std::max(0.f,w.y-.2f);w.x-=b*b*1.5f;s.u(kegel(w,V(0,.28f,0),.30f,.40f,.07f,.05f)*.8f,k,4);s.u(bol(q,V(.40f,.52f,0),.11f)+.012f*noise(p*22),V(.93f),4);break;}
    case H_KOK:{s.u(cil(q,V(0,.10f,0),.33f,.14f,.03f),k,4);F d=ell(q,V(0,.34f,0),V(.40f,.17f,.36f));for(int i=0;i<6;i++){F t=i*1.0472f+.3f;d=smin(d,bol(q,V(sinf(t)*.27f,.35f,cosf(t)*.25f),.17f),.05f);}s.u(d,k,4);break;}
    case H_FEEST:{V w=rz(q-V(0,-.03f,0),-.12f);s.u(kegel(w,V(0,.28f,0),.30f,.27f,.02f,.015f),k,0);s.u(bol(w,V(0,.60f,0),.08f)+.015f*noise(p*25),hex(0xffd23f),4);break;}
    case H_STRO:{V w=rx(q,-.12f);s.u(cil(w,V(0,-.03f,0),.62f,.025f,.02f)+.004f*sinf(len(V(w.x,0,w.z))*90),hex(0xf0cf7e),4);s.u(cil(w,V(0,.10f,0),.34f,.14f,.07f)+.004f*sinf(w.y*90),hex(0xf0cf7e),4);s.u(cil(w,V(0,.04f,0),.352f,.04f,.01f),k,4);break;}
    case H_STRIK:{V w=rz(q-V(.33f,-.10f,.18f),-.45f);s.u(ell(V(fabsf(w.x),w.y,w.z),V(.15f,0,0),V(.15f,.105f,.07f)),k,0);s.u(bol(w,V(0,0,.02f),.065f),k*.8f,0);break;}
    case H_BLOEM:{V w=q-V(.30f,-.13f,.30f);w=ry(w,-.4f);for(int i=0;i<5;i++){F t=i*1.2566f;s.u(ell(rz(w,t),V(0,.085f,0),V(.055f,.07f,.03f)),k,0);}s.u(bol(w,V(0,0,.02f),.045f),hex(0xffd23f),0);break;}
    case H_HELM:break;
    case H_PET:{s.u(std::max(ell(q,V(0,-.12f,0),V(.56f,.36f,.50f)),-(q.y+.06f)),k,4);V w=rx(q-V(0,-.05f,.44f),.18f);s.u(ell(w,V(0,0,.12f),V(.36f,.035f,.30f)),k*.8f,4);s.u(bol(q,V(0,.23f,0),.045f),V(.9f),4);break;}
    case H_HOGE:{s.u(cil(q,V(0,-.02f,0),.52f,.03f,.02f),k,0);s.u(cil(q,V(0,.26f,0),.34f,.27f,.03f),k,0);s.u(cil(q,V(0,.08f,0),.35f,.055f,.01f),hex(0xd8333f),4);break;}
    case H_MUTS:{F an=atan2f(q.x,q.z);s.u(std::max(ell(q,V(0,-.14f,0),V(.60f,.42f,.55f))+.012f*cosf(an*26),-(q.y+.04f))*.8f,k,4);s.u(ring(q,V(0,-.04f,0),.52f,.07f)+.010f*cosf(an*26),V(.9f),4);s.u(bol(q,V(0,.30f,0),.11f)+.02f*noise(p*20),V(.9f),4);break;}
    case H_OORWARM:{V w=q-V(0,-.62f,0);F r=sqrtf(w.x*w.x+w.y*w.y);s.u(std::max(sqrtf(powf(r-.70f,2)+w.z*w.z)-.035f,-w.y),hex(0x4a4a58),0);s.u(ell(V(fabsf(w.x),w.y,w.z),V(.70f,.0f,.05f),V(.12f,.21f,.21f))+.015f*noise(p*22),k,4);break;}
    case H_VIKING:{s.u(std::max(ell(q,V(0,-.14f,0),V(.60f,.44f,.55f)),-(q.y+.08f)),k,3);s.u(ring(q,V(0,-.07f,0),.555f,.05f),hex(0xd9b36a),3);V w(fabsf(q.x),q.y,q.z);F d=cap(w,V(.5f,.08f,0),V(.74f,.16f,0),.11f,.085f);d=smin(d,cap(w,V(.74f,.16f,0),V(.80f,.42f,0),.085f,.02f),.05f);s.u(d,hex(0xf6ecd4),0);break;}
    case H_COWBOY:{V w=q;w.y-=.55f*w.x*w.x*.8f;s.u(ell(w,V(0,-.04f,0),V(.74f,.04f,.52f))*.7f,k,4);F d=cil(q,V(0,.16f,0),.33f,.20f,.10f);d=std::max(d,-cap(q,V(0,.42f,-.3f),V(0,.42f,.4f),.11f));s.u(d,k,4);s.u(cil(q,V(0,.03f,0),.345f,.035f,.01f),hex(0x3a2418),4);s.u(bol(q,V(0,.03f,.35f),.045f),hex(0xffd65a),3);break;}
  }
}
static void dierVorm(const Dier&a,V p,S&s,int g){
  V v=hex(a.vacht),bu=hex(a.buik),oi=hex(a.oorin),sh=hex(a.shirt);V m(fabsf(p.x),p.y,p.z);int X=a.x;
  if(X&X_SPOOK){
    F an=atan2f(p.x,p.z);F d=smin(ell(p,V(0,1.22f,0),V(.62f,.62f,.52f)),kegel(p,V(0,.35f,0),.75f,.78f,.45f,.1f),.35f)+.035f*sinf(an*7)*ss(1.f,0.f,p.y);s.u(d*.8f,v,0);
    s.su(cap(m,V(.55f,.62f,.15f),V(.62f,.35f,.62f),.16f,.13f),v,.12f);
  }else if(X&X_SNEEUW){
    s.u(ell(p,V(0,1.25f,0),V(.60f,.56f,.55f))+.010f*noise(p*14),v,0);s.u(ell(p,V(0,.15f,0),V(.82f,.75f,.7f))+.012f*noise(p*12),v,0);
    s.u(cap(m,V(.68f,.45f,.1f),V(.95f,.75f,.35f),.035f,.025f),hex(0x6a452c),0);s.u(cap(m,V(.88f,.67f,.28f),V(1.0f,.68f,.36f),.025f,.018f),hex(0x6a452c),0);
    for(int i=0;i<2;i++)s.u(bol(p,V(0,.52f-.30f*i,.66f+.05f*i),.06f),hex(0x2a2a36),1);
  }else if(a.snuit==S_ROBOT){
    s.u(doos(p,V(0,1.25f,0),V(.62f,.50f,.48f),.14f),v,3);s.u(doos(p,V(0,1.27f,.40f),V(.50f,.36f,.12f),.09f),hex(0x1d2a44),1);
    s.u(doos(p,V(0,.10f,0),V(.60f,.55f,.42f),.12f),sh,0);s.u(cil(p,V(0,.70f,0),.2f,.1f,.02f),v*.6f,3);
    for(int i=0;i<3;i++)s.u(bol(p,V(-.18f+.18f*i,.40f,.42f),.055f),hex(i==0?0xffd23f:i==1?0x4fd07a:0x4fb7ff),1);
    s.u(cap(p,V(0,1.7f,0),V(0,2.0f,0),.03f),v*.7f,3);s.u(bol(p,V(0,2.05f,0),.09f),hex(0xff5a4a),1);
    s.u(cil(rz(V(m.x-.66f,m.y-1.25f,m.z),1.5708f),V(0),.16f,.07f,.03f),hex(0xe86a3a),0);
  }else{
    F by=(X&X_ALIEN)?.10f:0;V kr=(X&X_ALIEN)?V(.74f,.66f,.58f):a.oor==O_REUS?V(.66f,.62f,.58f):V(.70f,.61f,.58f);
    s.u(ell(p,V(0,1.25f+by*.5f,0),kr),v,0);
    if(X&X_GIRAF)s.su(ell(p,V(0,1.02f,.18f),V(.46f,.40f,.44f)),v,.2f);
    // lijf
    F lijf=smin(ell(p,V(0,.25f,0),V(.60f,.66f,.48f)),ell(p,V(0,-.15f,0),V(.68f,.6f,.52f)),.3f);
    if(X&X_PINGUIN){s.su(lijf-.04f,v,.12f);}
    else if(a.snuit==S_DRAAK){s.su(lijf,v,.12f);}
    else s.u(lijf,sh,4);
    // armen: mouw en poot, met de handen op de toonbank
    V sc(.50f,.55f,.05f),el(.70f,.20f,.32f),ha(.40f,.10f,.66f);V ak=(X&X_PINGUIN||a.snuit==S_DRAAK)?v:sh;
    F mw=smin(cap(m,sc,el,.17f,.15f),cap(m,el,mix(el,ha,.45f),.15f,.145f),.06f);s.su(mw,ak,.05f,(X&X_PINGUIN||a.snuit==S_DRAAK)?0:4);
    s.u(smin(cap(m,mix(el,ha,.3f),ha,.115f,.12f),bol(m,ha,.15f),.05f),(X&X_PANDA)?hex(0x2a2a30):v,0);
  }
  // oren
  switch(a.oor){
    case O_ROND:{s.su(ell(m,V(.50f,1.73f,-.02f),V(.21f,.21f,.13f)),(X&X_PANDA)?hex(0x2a2a30):v,.06f);if(!(X&X_PANDA))s.u(ell(m,V(.50f,1.72f,.075f),V(.13f,.13f,.06f)),oi,0);break;}
    case O_PUNT:{V q=rz(m-V(.40f,1.78f,0),.32f);F d=kegel(V(q.x,q.y,q.z*1.6f),V(0,0,0),.24f,.23f,.03f,.03f)*.65f;s.su(d,v,.07f);V w=q-V(0,-.04f,.085f);s.u(kegel(V(w.x,w.y,w.z*1.6f),V(0),.16f,.14f,.015f,.012f)*.65f,oi,0);break;}
    case O_LANG:{V q=rz(m-V(.27f,2.03f,-.02f),.14f);s.su(ell(q,V(0),V(.15f,.44f,.10f)),v,.08f);s.u(ell(q,V(0,0,.065f),V(.085f,.33f,.055f)),oi,0);break;}
    case O_FLAP:{V q=rz(m-V(.60f,1.50f,.05f),-.35f);s.su(ell(q,V(.02f,-.15f,0),V(.13f,.34f,.19f)),oi,.03f);break;}
    case O_GROOT:{F r=.33f;s.su(ell(m,V(.62f,1.62f,-.04f),V(r,r,.11f)),v,.06f);s.u(ell(m,V(.63f,1.61f,.05f),V(r*.70f,r*.70f,.055f)),oi,0);break;}
    case O_REUS:{V q=ry(m-V(.80f,1.25f,-.08f),.35f);s.su(ell(q,V(0),V(.35f,.48f,.075f)),v,.07f);s.u(ell(q,V(.0f,-.02f,.05f),V(.24f,.35f,.05f)),oi,0);break;}
    case O_OPZIJ:{V q=rz(m-V(.80f,1.42f,-.02f),.22f);s.su(ell(q,V(0),V(.24f,.13f,.09f)),v,.05f);s.u(ell(q,V(.01f,0,.055f),V(.16f,.075f,.05f)),oi,0);break;}
    case O_PLUIM:{V q=rz(m-V(.42f,1.80f,.05f),-.5f);s.su(kegel(q,V(0),.2f,.15f,.02f,.02f),v*.8f,.1f);break;}
  }
  // bijzonderheden
  if(X&X_MANEN){V q=p-V(0,1.25f,-.14f);F an=atan2f(q.x,q.y);F R=.70f+.05f*cosf(an*13);F r=sqrtf(q.x*q.x+q.y*q.y);F d=sqrtf(powf(r-R,2)+q.z*q.z*1.4f)-.26f+.03f*sinf(an*13+r*6);s.su(d*.7f,hex(0xa3541e),.05f);}
  if(X&X_STEKELS){V q=p-V(0,1.30f,-.16f);F d=ell(q,V(0),V(.84f,.80f,.56f));if(d<.3f){V n=nrm(q);F a1=atan2f(n.x,n.y)*9,b1=n.z*9;F st=fabsf(sinf(a1+(int)floorf(b1)*1.57f))*fabsf(cosf(b1*1.57f));d-=.13f*st;}d=std::max(d*.55f,(p.z-.02f-.25f*(p.y-1.3f)));s.su(d,mix(hex(0x5c3b26),hex(0xb58a5c),cl((ell(q,V(0),V(.84f,.80f,.56f)))*8)),.03f);}
  if(X&X_WOL){V q=p-V(0,1.70f,-.02f);F d=1e9;const V W[]={V(0,.12f,.12f),V(.26f,.06f,.12f),V(-.26f,.06f,.12f),V(.13f,.02f,.32f),V(-.13f,.02f,.32f),V(.42f,-.10f,-.02f),V(-.42f,-.10f,-.02f),V(0,.10f,-.2f),V(.3f,0,-.22f),V(-.3f,0,-.22f)};for(auto&w:W)d=smin(d,bol(q,w,.21f),.05f);s.su(d+.012f*noise(p*20),V(.93f,.90f,.86f),.03f,4);}
  if(X&X_HOORNS){F d=cap(m,V(.27f,1.78f,0),V(.42f,1.98f,.02f),.075f,.05f);d=smin(d,cap(m,V(.42f,1.98f,.02f),V(.38f,2.14f,.04f),.05f,.02f),.05f);s.u(d,hex(0xf3e2bd),0);}
  if(X&X_GIRAF){s.su(cap(m,V(.18f,1.78f,0),V(.22f,2.05f,0),.05f),v,.06f);s.u(bol(m,V(.22f,2.10f,0),.085f),hex(0x7a4a24),0);}
  if(X&X_HOORN){V q=rx(p-V(0,2.02f,.20f),.25f);F an=atan2f(q.x,q.z);s.u((kegel(q,V(0),.30f,.10f,.012f,.01f)+.012f*sinf(q.y*42+an))*.8f,hex(0xffcf5a),3);}
  if(X&X_MANENPAARD){const unsigned K[]={0xff8fc0,0xb48cff,0x7fd0ff,0xffd36a};for(int i=0;i<7;i++){F t=-1.0f+i*.36f;V c(sinf(t)*.58f*(i%2?1:.95f)-.05f,1.35f+cosf(t)*.52f,-.12f+.1f*(i%2));s.u(ell(rz(p-c,t),V(0),V(.17f,.22f,.18f)),hex(K[i%4]),0);}s.u(ell(p,V(.02f,1.78f,.32f),V(.20f,.14f,.16f)),hex(0xff8fc0),0);}
  if(X&X_KAM){for(int i=0;i<4;i++){F t=-.35f+i*.38f;V c(0,1.25f+cosf(t)*.66f,-sinf(t)*.62f);s.u(kegel(rx(p-c,-t),V(0,.06f,0),.13f,.11f,.01f,.01f),hex(0xf2994a),0);}}
  if(X&X_ALIEN){s.u(cap(m,V(.2f,1.85f,0),V(.34f,2.12f,0),.03f),v*.8f,0);s.u(bol(m,V(.35f,2.17f,0),.085f),hex(0xffe45a),1);}
  if(X&X_KIKOOG){s.su(bol(m,V(.33f,1.76f,.16f),.235f),v,.08f);}
  // snuit en neus
  V zw=hex(0x2a1e1e);
  switch(a.snuit){
    case S_BEER:case S_KOALA:s.su(ell(p,V(0,1.07f,.46f),V(.29f,.215f,.22f)),bu,.05f);if(a.snuit==S_BEER)s.u(ell(p,V(0,1.19f,.65f),V(.105f,.075f,.06f)),zw,1);else s.u(ell(p,V(0,1.22f,.60f),V(.125f,.19f,.10f)),hex(0x33333c),1);break;
    case S_KAT:s.su(ell(m,V(.10f,1.08f,.50f),V(.15f,.115f,.12f)),bu,.05f);s.u(ell(p,V(0,1.17f,.61f),V(.060f,.042f,.04f)),hex(0xe8738a),1);break;
    case S_VOS:s.su(kegel(rx(p-V(0,1.10f,.58f),1.5708f),V(0),.22f,.26f,.07f,.05f),bu,.08f);s.u(bol(p,V(0,1.13f,.84f),.075f),zw,1);break;
    case S_VARKEN:{V q=rx(p-V(0,1.11f,.58f),1.5708f);F d=cil(q,V(0),.20f,.10f,.05f);d=std::max(d,-ell(m,V(.075f,1.11f,.70f),V(.038f,.06f,.06f)));s.su(d,hex(0xf58a9b),.03f);break;}
    case S_SLURF:{F d=cap(p,V(0,1.16f,.45f),V(0,.92f,.72f),.17f,.135f);d=smin(d,cap(p,V(0,.92f,.72f),V(.10f,.66f,.78f),.135f,.105f),.08f);d=smin(d,cap(p,V(.10f,.66f,.78f),V(.27f,.60f,.86f),.105f,.09f),.06f);s.su(d+.008f*sinf(p.y*46),v,.08f);break;}
    case S_EEND:s.su(ell(p,V(0,1.13f,.62f),V(.27f,.065f,.24f)),hex(0xf58a1f),.02f);if(g==1)s.u(ell(p,V(0,1.02f,.54f),V(.20f,.05f,.18f)),hex(0xe06a14),0);break;
    case S_SNAVEL:s.u(kegel(rx(p-V(0,1.14f,.66f),1.5708f),V(0),.15f,.13f,.02f,.02f),hex(0xffa02e),0);if(g==1)s.u(kegel(rx(p-V(0,1.05f,.60f),1.35f),V(0),.10f,.09f,.02f,.02f),hex(0xe8801c),0);break;
    case S_KROMSNAVEL:{F d=ell(rx(p-V(0,1.13f,.60f),.35f),V(0),V(.11f,.18f,.15f));s.u(d,hex((X&X_UIL)?0xffb02e:0xffc23a),0);break;}
    case S_KOE:s.su(ell(p,V(0,1.02f,.42f),V(.38f,.25f,.28f)),bu,.06f);s.u(ell(m,V(.14f,1.08f,.67f),V(.045f,.055f,.03f)),(X&X_ZEBRA)?V(.02f):bu*.35f,0);break;
    case S_DRAAK:s.su(ell(p,V(0,1.06f,.44f),V(.34f,.23f,.28f)),bu,.08f);s.u(ell(m,V(.12f,1.16f,.66f),V(.04f,.035f,.04f)),v*.4f,0);break;
    case S_AAP:s.su(ell(p,V(0,1.05f,.42f),V(.36f,.25f,.24f)),bu,.04f);s.su(ell(m,V(.21f,1.36f,.40f),V(.23f,.23f,.17f)),bu,.03f);s.u(ell(m,V(.045f,1.17f,.645f),V(.025f,.018f,.03f)),v*.4f,0);break;
    case S_PEEN:s.u(cap(p,V(0,1.18f,.5f),V(.05f,1.14f,.95f),.085f,.015f)+.006f*sinf(p.z*50),hex(0xf5822a),0);break;
  }
  // ogen (open): glimmende knopen met een lichtje
  bool dicht=g==1;
  if(!dicht&&a.snuit!=S_ROBOT){
    V c(.265f,1.33f,.505f);F r=.095f;V rr(r,r*1.12f,r*.7f);
    if(X&X_KIKOOG){c=V(.33f,1.79f,.36f);rr=V(.115f,.13f,.08f);}
    if(X&X_UIL){c=V(.27f,1.36f,.56f);rr=V(.115f,.125f,.07f);}
    if(X&X_ALIEN){c=V(.30f,1.38f,.46f);rr=V(.17f,.22f,.12f);}
    if(X&X_SPOOK){c=V(.23f,1.32f,.48f);rr=V(.095f,.135f,.07f);}
    if(X&X_GIRAF||a.snuit==S_KOE||a.snuit==S_DRAAK)c=V(.33f,1.38f,.46f);
    if(a.snuit==S_AAP)c=V(.21f,1.37f,.56f);
    if(X&X_KIKOOG)s.u(ell(m,c-V(0,0,.05f),V(.175f,.185f,.10f)),V(.95f),1);
    if(!(a.kl==K_LAPJE&&p.x>0)&&a.kl!=K_ZONNEBRIL)s.u(ell(m,c,rr),hex(0x1c1518),1);
    if(!(a.kl==K_LAPJE&&p.x>0)&&a.kl!=K_ZONNEBRIL)s.u(bol(p,V((p.x>0?c.x:-c.x)-.032f,c.y+.045f,c.z+rr.z*.86f),rr.x*.29f),V(1.6f),5);
  }
  // kleren en spullen
  V kk=hex(a.kk);
  switch(a.kl){
    case K_SJAAL:{V q=rx(p-V(0,.72f,.03f),.12f);s.u(ring(q,V(0),.45f,.125f)+.010f*sinf(atan2f(q.x,q.z)*40),kk,4);s.u(doos(rz(p-V(.24f,.45f,.50f),.12f),V(0),V(.10f,.25f,.045f),.04f)+.006f*sinf(p.y*60),kk*.92f,4);break;}
    case K_DAS:{V q=p-V(0,.66f,.50f);s.u(ell(V(fabsf(q.x),q.y,q.z),V(.15f,0,0),V(.15f,.105f,.065f)),kk,0);s.u(bol(q,V(0,0,.02f),.06f),kk*.75f,0);break;}
    case K_BRIL:{V c(.27f,1.34f,(X&X_UIL)?.64f:.60f);V q=m-c;s.u(sqrtf(powf(sqrtf(q.x*q.x+q.y*q.y)-.175f,2)+q.z*q.z)-.024f,kk,1);s.u(cap(p,V(-.10f,1.36f,c.z),V(.10f,1.36f,c.z),.022f),kk,1);s.u(cap(m,V(.44f,1.36f,c.z),V(.68f,1.40f,.1f),.02f),kk,1);break;}
    case K_ZONNEBRIL:{V c(.225f,1.38f,.62f);s.u(ell(m,c,V(.185f,.15f,.05f)),hex(0x15151c),1);s.u(sqrtf(powf(len(V((m.x-c.x)/1.2f,m.y-c.y,0))-.15f,2)+powf(m.z-c.z,2))-.022f,kk,1);s.u(cap(p,V(-.07f,1.42f,.62f),V(.07f,1.42f,.62f),.025f),kk,1);s.u(cap(m,V(.38f,1.42f,.6f),V(.68f,1.42f,.1f),.022f),kk,1);break;}
    case K_CAPE:{s.u(ring(p,V(0,.73f,0),.46f,.11f)+.012f*noise(p*18),V(.92f),4);V q=p-V(0,.2f,-.30f);s.u(ell(q,V(0),V(.86f,.75f,.20f)),kk,4);break;}
    case K_KETTING:for(int i=0;i<7;i++){F t=-.9f+i*.3f;s.u(bol(p,V(sinf(t)*.46f,.66f-.10f*cosf(t*1.6f),cosf(t)*.50f),.055f),kk,(a.kk==0xffc83a||a.kk==0xffd65a)?3:1);}break;
    case K_MASKER:{F d=ell(p,V(0,1.25f,0),V(.715f,.625f,.595f));V q(m.x-.24f,m.y-1.35f,0);d=std::max(d,std::max(fabsf(p.y-1.36f)-.15f-.03f*m.x,-p.z));d=std::max(d,-(len(V(q.x,q.y,0))-.105f));s.u(d*.8f,kk,4);V w=p-V(0,.2f,-.30f);s.u(ell(w,V(0),V(.86f,.75f,.20f)),kk,4);break;}
    case K_LAPJE:{s.u(ell(p,V(.265f,1.34f,.53f),V(.15f,.15f,.06f)),kk,0);F d=ell(p,V(0,1.25f,0),V(.712f,.622f,.592f));V n=nrm(V(-.55f,.83f,0));d=std::max(d,fabsf(dot(p-V(.26f,1.34f,0),n))-.022f);s.u(d,kk,0);break;}
  }
  if(a.hoed==H_HELM){V q=p-V(0,1.30f,-.02f);F r=len(q);F d=fabsf(r-.90f)-.04f;d=std::max(d,-(len(V(q.x/.72f,(q.y-.0f)/.64f,0))-1)*.6f*(q.z>0?1:-1));if(q.z<0)d=fabsf(r-.90f)-.04f;s.u(d,hex(a.hk),0);F e=sqrtf(powf(len(V(q.x/.72f,q.y/.64f,0))*.68f-.68f,2)+powf(q.z-.60f,2))-.045f;s.u(e*.8f,hex(0xff7a2e),0);}
  F top=1.80f;if(X&X_KIKOOG)top=1.86f;if(X&X_MANEN)top=1.95f;
  if(a.hoed==H_HEKS){hoed(a,V(0,1.98f,0)+(p-V(0,1.98f,0))*1.28f,s,1.98f);s.d=std::min(s.d,s.d*.8f);}else hoed(a,p,s,top);
}
static F boog(F x,F y,F r,F a0,F w){ // lijntje op een cirkelboog, naar beneden open tot hoek a0
  F an=atan2f(x,-y);if(fabsf(an)>a0){F s=x>0?1:-1;return len(V(x-sinf(a0)*r*s,y+cosf(a0)*r,0))-w;}return fabsf(sqrtf(x*x+y*y)-r)-w;}
static void dierVerf(const Dier&a,V p,V n,V&c,int&m,int g){
  int X=a.x;V m1(fabsf(p.x),p.y,p.z);V v=hex(a.vacht),bu=hex(a.buik);auto is=[&](V k){return fabsf(c.x-k.x)+fabsf(c.y-k.y)+fabsf(c.z-k.z)<.12f;};
  bool front=n.z>.0f&&p.z>.1f;bool kop=p.y>.78f;
  // shirt
  if(m==4&&!kop&&is(hex(a.shirt))&&a.shirt2){V w=hex(a.shirt2);
    if(a.streep==1){F q=p.y*5.2f+.2f;q-=floorf(q);c=mix(c,w,ss(.60f,.63f,q)*(1-ss(.94f,.97f,q)));}
    if(a.streep==2){F u=p.x*5,t=p.y*5;int r=(int)floorf(t);u+=(r&1)*.5f;F fx=u-floorf(u)-.5f,fy=t-r-.5f;c=mix(w,c,ss(.20f,.24f,sqrtf(fx*fx+fy*fy)));}
    if(a.streep==0){if(fabsf(p.x)<.06f&&front)c=w;if(a.kl==K_MASKER&&front){F d=len(V(p.x,p.y-.42f,0));if(d<.19f)c=w;if(d<.19f&&fabsf(p.x)<.045f&&p.y>.33f&&p.y<.52f)c=hex(0xe2342f);}}
  }
  if(m==4)c=c*(1+.05f*sinf(p.x*120)*sinf(p.y*120));
  if(X&X_PINGUIN&&is(v)){ // wit gezicht en buik
    F b=len(V(p.x/.40f,(p.y-.10f)/.58f,0));if(front&&!kop)c=mix(bu,c,ss(.95f,1.0f,b));
    if(front&&kop){F f=std::min(len(V((m1.x-.24f)/.27f,(p.y-1.32f)/.27f,0)),len(V(p.x/.42f,(p.y-1.04f)/.27f,0)));c=mix(bu,c,ss(.95f,1.0f,f));}}
  if(a.snuit==S_DRAAK&&!kop&&is(v)&&front&&m1.x<.36f){c=bu*(1-.14f*(sinf(p.y*26)>.7f));}
  if(kop&&m==0&&is(v)){
    if(X&X_PANDA&&front){F f=len(V((m1.x-.285f+.35f*(p.y-1.31f)*.4f)/.165f,(p.y-1.31f)/.20f,0));c=mix(hex(0x2a2a30),c,ss(.95f,1.0f,f));}
    if(X&X_TIJGER){F t=p.y+m1.x*.35f;F st=sinf(t*17+1.2f*sinf(m1.x*7));F k=ss(.45f,.6f,st);F w=ss(.38f,.50f,m1.x)+(m1.x<.16f&&p.y>1.52f?1:0);if(m1.x<.16f&&p.y>1.52f)k=ss(.1f,.3f,cosf(p.x*36));c=mix(c,v*.28f,k*cl(w));}
    if(X&X_ZEBRA){F st=sinf((p.y*1.1f+m1.x*.55f)*15);c=mix(c,hex(0x35303c),ss(.1f,.25f,st)*ss(.10f,.16f,m1.x+(p.y>1.55f?.2f:0)));}
    if(X&X_KOEVLEK){F f=fbm(p*1.7f+V(3.1f,1.2f,.4f),2);if(p.x>.05f)f+=.1f;c=mix(c,hex(0x3a2d2a),ss(.12f,.15f,f));}
    if(X&X_GIRAF){V q=p*3.6f;F d=9;int xx=floorf(q.x),yy=floorf(q.y),zz=floorf(q.z);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){V o(xx+i+hash(xx+i,yy+j,zz+k),yy+j+hash(xx+i+9,yy+j,zz+k),zz+k+hash(xx+i,yy+j+9,zz+k));d=std::min(d,len(q-o));}F w=(front&&p.y<1.5f&&m1.x<.46f)?0:1;c=mix(hex(0xb8702c),c,1-(1-ss(.36f,.42f,d))*w);}
    if(X&X_UIL&&front){F f=len(V((m1.x-.26f)/.27f,(p.y-1.36f)/.29f,0));c=mix(bu,c,ss(.95f,1.0f,f));}
    if(a.snuit==S_VOS&&!(X&X_STEKELS)&&front){F f=p.y-1.17f-.35f*(m1.x-.2f)*(m1.x>.2f)-.05f;c=mix(bu,c,ss(-.01f,.01f,f));}
  }
  if(a.snuit==S_ROBOT){
    if(m==1&&p.z>.45f&&kop){F d;V lc=hex(0x6ff2ff)*1.5f;F ex=m1.x-.22f,ey=p.y-1.34f;
      d=g==1?boog(ex,-(ey-.0f),.08f,1.4f,.022f):g==2?std::max(fabsf(ey+.10f-(m1.x-.2f)*-.5f-.08f)-.03f,fabsf(ex)-.09f):len(V(ex,ey,0))-.075f;
      F mo=g==2?boog(p.x,-(p.y-1.06f),.12f,1.1f,.018f):boog(p.x,p.y-1.22f,.13f,1.2f,g==1?.03f:.018f);d=std::min(d,mo);if(d<0){c=lc;m=5;}}
    return;}
  if(!front||!kop)return;
  if(m==5||m==1||m==3)return;
  // wangen
  if(X&X_WANG){V w=hex(0xff7f8f);F f=len(V((m1.x-.45f)/.13f,(p.y-1.12f)/.09f,0));c=mix(c,w,.55f*(1-ss(.4f,1.1f,f)));}
  V in=hex(0x3a1a1c),tong=hex(0xf0707f);F oy=1.34f,ox=.265f;
  if(X&X_KIKOOG){oy=1.79f;ox=.33f;}if(X&X_UIL)oy=1.37f;if(a.snuit==S_KOE||a.snuit==S_DRAAK){oy=1.38f;ox=.33f;}if(a.snuit==S_AAP){oy=1.37f;ox=.21f;}if(X&X_SPOOK){ox=.23f;oy=1.32f;}if(X&X_ALIEN){ox=.30f;oy=1.36f;}
  F ew=(X&X_ALIEN)?.03f:.022f;F er=(X&X_ALIEN||X&X_KIKOOG)?.12f:.088f;
  if(g==1&&a.kl!=K_ZONNEBRIL&&!(a.kl==K_LAPJE&&p.x>0)){F d=boog(m1.x-ox,-(p.y-oy+er*.45f),er,1.35f,ew);c=mix(in,c,ss(-.004f,.006f,d));}
  if(g==2){F yy=oy+((X&X_KIKOOG)?.20f:.185f);F d=std::max(fabsf(p.y-yy-(m1.x-ox)*-.42f)-.020f,fabsf(m1.x-ox)-.095f);if(a.kl!=K_ZONNEBRIL)c=mix(v*.25f,c,ss(-.004f,.006f,d));}
  // mond
  F my=1.02f,mw=.085f;bool w3=true;
  switch(a.snuit){case S_BEER:case S_KOALA:my=1.03f;break;case S_KAT:my=1.06f;break;case S_VOS:my=1.0f;mw=.07f;break;case S_VARKEN:my=.86f;w3=false;mw=.10f;break;case S_KIKKER:my=1.10f;mw=.30f;w3=false;break;case S_KOE:case S_DRAAK:my=.93f;w3=false;mw=.15f;break;
    case S_AAP:my=1.0f;w3=false;mw=.16f;break;case S_GEEN:my=1.06f;w3=false;mw=.12f;break;case S_PEEN:my=.98f;w3=false;mw=.19f;break;case S_SLURF:w3=false;my=.98f;mw=.0f;break;default:mw=0;}
  if(mw<=0)return;
  if(g==1){ // open mond
    F yy=my+(w3?-.0f:.03f),R=w3?.125f:mw*1.05f+.02f;F q=len(V(p.x/R,(p.y-yy)/(R*.95f),0));if(p.y<yy&&q<1){c=mix(in*.7f,tong,1-ss(.0f,.02f,p.y-(yy-R*.50f)));}
    else if(p.y>=yy&&p.y<yy+.022f&&fabsf(p.x)<R)c=in;
  }else if(g==2){F d=boog(p.x,-(p.y-(my-.10f-.02f)),std::max(.10f,mw*.8f),1.0f,.016f);c=mix(in,c,ss(-.004f,.006f,d));}
  else{F d=w3?boog(m1.x-mw,p.y-(my+.035f),mw,1.35f,.014f):boog(p.x,p.y-(my+mw*1.1f),mw*1.45f,.85f,.015f);c=mix(in,c,ss(-.004f,.006f,d));}
  if(w3&&g!=2){if(m1.x<.013f&&p.y>my-.01f&&p.y<my+.15f)c=in;}
}
static Beeld dierBeeld(const Dier&a,int g){Beeld b;b.f=[&a,g](V p,S&s){dierVorm(a,p,s,g);};b.v=[&a,g](V p,V n,V&c,int&m){dierVerf(a,p,n,c,m,g);};b.w=360;b.h=460;b.cx=0;b.cy=1.15f;b.hh=1.45f;b.pitch=-.06f;b.stap=.8f;return b;}
