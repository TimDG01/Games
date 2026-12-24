// De kar (tegels die naast elkaar passen), versiering, tekentjes en toestellen.
#pragma once
#include "ijs.h"
struct Kar{const char*id;unsigned a,b,rand,bar,bar2,blad;int m;};
static const Kar KARREN[]={
 {"roze",0xff7fa3,0xfff8f0,0xffd65a,0xffb3c7,0xfff4ee,0xf3e2cf,0},{"blauw",0x3f8fd8,0xffffff,0xffd65a,0x7fc0ee,0xffffff,0xf0e6d6,0},{"hout",0x3f8a55,0xfff3dc,0xd9a441,0xb9793f,0x9a5f2c,0xe0b57a,0},
 {"citroen",0xffd23f,0xffffff,0x5fae4a,0xffe27a,0xffffff,0xfff3cf,0},{"zeeman",0x24407a,0xffffff,0xe2413c,0x2f4f92,0xffffff,0xc9935a,0},{"snoep",0x9b6bf0,0xff9fd0,0xffffff,0x8fe0d0,0xffc2e2,0xffffff,0},
 {"circus",0xd8263c,0xffcf4a,0xffffff,0xd8263c,0xffcf4a,0xf7ead2,0},{"nacht",0x2b2470,0x5b45c0,0xffe36a,0x352c86,0x6a53d6,0xb9b2f0,0},{"goud",0xf6c23f,0xfff6d8,0xffffff,0xf0b429,0xfff1c4,0xffffff,3}};
static F mod_(F x,F m){return x-m*floorf(x/m);}
static Beeld luifel(const Kar&k){ // tegel van 2 banen breed
  Beeld b;b.w=192;b.h=264;b.cx=0;b.cy=0;b.hh=264.f/192;b.pitch=-.10f;b.stap=.6f;b.f=[&k](V p,S&s){
    F u=mod_(p.x+1,2)-1;F x=fabsf(fabsf(u)-.5f)-.0f;(void)x;F f=mod_(p.x,1)-.5f;
    F z=cl(p.z,-1.4f,.9f);F yb=.52f-.55f*z-.10f*cosf(f*3.1416f)*0+.07f*(f*f*4-.6f);   // doek dat schuin naar voren loopt, bol per baan
    F d=std::max(fabsf(p.y-yb)*.8f-.045f,std::max(p.z-.9f,-1.4f-p.z));
    F on=-.42f-.50f*sqrtf(std::max(0.f,1-f*f*4))*.62f;F v=std::max(fabsf(p.z-.90f-.05f*(1-f*f*4))-.045f,std::max(on-p.y,p.y-.07f));
    V c=u<0?hex(k.a):hex(k.b);s.u(std::min(d,v*.7f),c,k.m==3?0:4);
    F e=sqrtf(powf(p.z-.95f,2)+powf(p.y-on,2))-.045f;s.u(e*.6f,hex(k.rand),k.m?3:0);
  };return b;}
static Beeld bar(const Kar&k){ // werkblad met panelen eronder, tegel van 2 breed
  Beeld b;b.w=192;b.h=300;b.cx=0;b.cy=0;b.hh=300.f/192;b.pitch=-.28f;b.stap=.8f;b.f=[&k](V p,S&s){
    F f=mod_(p.x,1)-.5f;F u=mod_(p.x,2);
    V q=p-V(0,.86f,0);V w(std::max(fabsf(q.z+.55f)-1.35f,0.f),std::max(fabsf(q.y)-.09f,0.f),0);s.u(sqrtf(w.x*w.x+w.y*w.y)-.07f,hex(k.blad),1);
    F pn=std::max(fabsf(p.z-.1f)-.35f+.06f*ss(.40f,.47f,fabsf(f)),p.y-.8f);s.u(pn*.8f,u<1?hex(k.bar):hex(k.bar2),k.m);
    s.u(sqrtf(powf(p.z-.52f,2)+powf(p.y-.62f,2))-.07f,hex(k.rand),k.m?3:1);
  };b.v=[&k](V p,V,V&c,int&m){if(p.y>.7f&&(!strcmp(k.id,"hout")||!strcmp(k.id,"zeeman"))){F a=3.14159f;c=c*(.86f+.14f*sinf(p.z*16+1.2f*sinf(p.x*a)));m=0;}};
  return b;}
static F ster(V p,F R,F dik){F a=atan2f(p.x,p.y);F r=sqrtf(p.x*p.x+p.y*p.y);a=fabsf(mod_(a+.62832f,1.25664f)-.62832f);V q(sinf(a)*r,cosf(a)*r,p.z);
  V n=nrm(V(.50f,.80f,0));V t0(0,R,0);V in(sinf(.62832f)*R*.52f,cosf(.62832f)*R*.52f,0);V e=in-t0;n=nrm(V(-e.y,e.x,0));if(n.y<0)n=n*-1;F d2=dot(q-t0,n);F bol_=dik*(1-cl(r/R));return std::max(d2,fabsf(p.z)-dik*.35f-bol_*.8f)*.7f-.03f;}
static std::vector<Ijsding> karren(){
  std::vector<Ijsding> L;
  for(auto&k:KARREN){L.push_back({std::string("luifel-")+k.id,luifel(k)});L.push_back({std::string("bar-")+k.id,bar(k)});}
  auto D_=[&](const char*n,F w,F h,F cy,F pitch,F sc,Vorm f,Verf v=nullptr){Beeld b=kader(w,h,cy,pitch,sc);b.f=f;b.v=v;L.push_back({n,b});};
  // tekentjes
  D_("i-munt",2.3f,2.3f,0,0,40,[](V p,S&s){V q=rx(ry(p,.35f),1.5708f);s.u(cil(q,V(0),1,.13f,.05f),hex(0xf5b52e),3);s.u(ring(q,V(0,.12f,0),.86f,.06f),hex(0xffd25a),3);V w=ry(p,.35f)-V(0,-.02f,.14f);s.u(ster(w,.58f,.10f),hex(0xffe9a8),3);});
  D_("i-ster",2.3f,2.3f,0,0,72,[](V p,S&s){s.u(ster(p,.98f,.26f),hex(0xffc42e),1);});
  D_("i-sterleeg",2.3f,2.3f,0,0,72,[](V p,S&s){s.u(ster(p,.98f,.26f),hex(0x3c4878),0);});
  D_("i-hart",2.3f,2.2f,0,0,40,[](V p,S&s){V m(fabsf(p.x),p.y+.05f,p.z);F d=smin(ell(rz(m-V(.40f,.18f,0),.72f),V(0,0,0),V(.46f,.72f,.34f)),ell(p,V(0,-.05f,0),V(.45f,.5f,.34f)),.15f);s.u(d*.9f,hex(0xf0304f),1);});
  D_("i-bel",2.4f,2.4f,.0f,-.15f,60,[](V p,S&s){s.u(cil(p,V(0,-.78f,0),.95f,.10f,.05f),hex(0x5a3a28),1);F d=std::max(ell(p,V(0,-.62f,0),V(.82f,1.0f,.82f)),-(p.y+.60f));s.u(d,hex(0xf7c23c),3);s.u(cil(p,V(0,.45f,0),.09f,.12f,.03f),hex(0xd8d8e0),3);s.u(ell(p,V(0,.62f,0),V(.2f,.13f,.2f)),hex(0xe2413c),1);});
  D_("i-schep",2.4f,2.6f,.05f,-.1f,60,[](V p,S&s){V q=rz(p,-.55f);F b=std::max(fabsf(bol(q,V(0,.42f,0),.58f))-.05f,-(q.y-.40f)*-1.f);s.u(b*.8f,hex(0xcdd5de),3);s.u(bol(q,V(0,.52f,0),.55f)+.03f*noise(p*4),hex(0xb48cff),2);s.u(cap(q,V(0,-.15f,0),V(0,-1.0f,0),.13f,.17f),hex(0x8a4be0),1);V w=p-V(.75f,.85f,.3f);s.u(ster(w,.28f,.08f),hex(0xffe36a),1);V w2=p-V(-.85f,.45f,.3f);s.u(ster(w2,.2f,.06f),hex(0xffe36a),1);});
  D_("i-bak",2.2f,2.4f,-.05f,-.35f,60,[](V p,S&s){F an=atan2f(p.x,p.z);F d=kegel(p,V(0,-.25f,0),.72f,.62f,.80f,.05f)-.02f*cosf(an*14);d=std::max(d,-kegel(p,V(0,.0f,0),.72f,.6f,.72f,.03f));s.u(d*.8f,hex(0x8a94a8),3);s.u(ring(p,V(0,.47f,0),.80f,.06f),hex(0xaab4c6),3);});
  D_("i-slot",2.0f,2.4f,0,0,40,[](V p,S&s){s.u(doos(p,V(0,-.35f,0),V(.72f,.60f,.25f),.14f),hex(0xf0b429),3);V q=p-V(0,.25f,0);F d=sqrtf(powf(sqrtf(q.x*q.x+std::max(q.y,0.f)*std::max(q.y,0.f))-.45f,2)+q.z*q.z)-.11f;s.u(std::max(d,-q.y-.2f),hex(0xc9d0da),3);s.u(bol(p,V(0,-.28f,.25f),.13f),hex(0x4a3210),0);s.u(cap(p,V(0,-.3f,.26f),V(0,-.58f,.26f),.06f),hex(0x4a3210),0);});
  // stapels en toestel
  for(auto&k:SETS){D_((std::string("stapel-hoorn-")+k.id).c_str(),2.6f,3.9f,-.85f,-.2f,60,[&k](V p,S&s){for(int i=2;i>=0;i--){V q=p-V(0,i*.38f,0);if(i<2&&q.y>.30f)continue;hoorn(k,q,s);}});
    D_((std::string("stapel-beker-")+k.id).c_str(),2.6f,2.7f,-.45f,-.2f,60,[&k](V p,S&s){for(int i=2;i>=0;i--)beker(k,p-V(0,i*.30f,0),s);});}
  D_("machine",3.4f,4.6f,0,-.12f,72,[](V p,S&s){s.u(doos(p,V(0,.55f,-.5f),V(1.45f,1.45f,1.0f),.22f),hex(0xff8fb0),1);s.u(doos(p,V(0,-1.75f,-.1f),V(1.5f,.22f,1.4f),.12f),hex(0xc9d1da),3);s.u(doos(p,V(0,-.9f,-1.1f),V(1.35f,1.0f,.45f),.12f),hex(0xe87a9c),1);s.u(doos(p,V(0,.95f,.48f),V(1.05f,.62f,.08f),.10f),hex(0xfff3e6),0);s.u(cil(p,V(0,-.92f,.15f),.30f,.28f,.06f),hex(0xc9d1da),3);s.u(kegel(p,V(0,-1.18f,.15f),.12f,.16f,.24f,.02f),hex(0x8a94a4),3);
     s.u(cap(p,V(0,-.70f,.45f),V(0,-.25f,.95f),.07f),hex(0xc9d1da),3);s.u(bol(p,V(0,-.20f,1.0f),.19f),hex(0xe2342f),1);V q=(p-V(0,.90f,.60f))*1.9f;s.u(softijs(q-V(0,-.05f,0))/1.9f,hex(0xfff0cc),2);s.u(cil(p,V(0,2.05f,-.5f),.5f,.12f,.05f),hex(0xc9d1da),3);});
  D_("i-bij",2.6f,2.2f,.1f,-.1f,48,[](V p,S&s){V q=ry(p,-.5f);F b=q.x*4.6f;V k=(b-floorf(b/2)*2)<1?hex(0xffc62e):hex(0x2e2320);s.u(ell(q,V(0,0,0),V(.72f,.50f,.48f)),q.x>.42f?hex(0xffc62e):k,0);s.u(kegel(rz(q-V(-.74f,0,0),1.5708f),V(0),.12f,.07f,.01f,.01f),hex(0x2e2320),0);V m(q.x,q.y,fabsf(q.z));s.u(ell(m,V(-.05f,.62f,.24f),V(.27f,.38f,.07f)),hex(0xdff4ff),1);s.u(ell(m,V(.55f,.12f,.27f),V(.075f,.10f,.06f)),hex(0x1c1518),1);s.u(cap(m,V(.55f,.40f,.1f),V(.80f,.72f,.2f),.03f),hex(0x2e2320),0);s.u(bol(m,V(.80f,.72f,.2f),.06f),hex(0x2e2320),0);});
  D_("i-hand",1.8f,2.4f,-.1f,0,60,[](V p,S&s){V w=hex(0xffffff);F d=cap(p,V(-.12f,.95f,0),V(-.12f,.0f,0),.17f);d=smin(d,cap(p,V(.18f,.12f,.05f),V(.18f,-.2f,0),.17f),.06f);d=smin(d,cap(p,V(.44f,.04f,.03f),V(.42f,-.3f,0),.155f),.06f);d=smin(d,ell(p,V(.10f,-.42f,0),V(.50f,.48f,.26f)),.10f);d=smin(d,cap(p,V(-.58f,.02f,.05f),V(-.25f,-.45f,0),.145f),.08f);s.u(d,w,0);s.u(cil(p,V(.10f,-1.0f,0),.40f,.16f,.06f),hex(0xff7fa3),0);});
  // versiering
  D_("d-bloemen",3.2f,2.6f,.15f,-.15f,84,[](V p,S&s){F d=doos(p,V(0,-.62f,0),V(1.35f,.42f,.40f),.08f);s.u(d,hex(0xf4efe6),0);s.u(ell(p,V(0,-.12f,0),V(1.3f,.32f,.42f))+.05f*noise(p*8),hex(0x4f9a3a),0);const unsigned K[]={0xff5f8f,0xffd23f,0xff8a3a,0xb07cff,0xffffff,0xff5f8f,0xffd23f};for(int i=0;i<7;i++){V o(-1.08f+i*.36f,.18f+.24f*hash(i,1,1)+(i%2)*.12f,.25f-.16f*(i%2));V q=p-o;if(len(q)>.6f){s.min_(std::max(len(q)-.32f,.05f));}else{for(int j=0;j<5;j++)s.u(ell(rz(q,j*1.2566f+i),V(0,.15f,0),V(.09f,.12f,.05f)),hex(K[i]),0);s.u(bol(q,V(0,0,.05f),.075f),hex(K[i]==0xffd23f?0xa0521e:0xffc52e),0);}}});
  D_("d-ijsbeeld",2.6f,5.2f,.55f,-.08f,72,[](V p,S&s){s.u(cil(p,V(0,-1.92f,0),.85f,.12f,.05f),hex(0x8a94a8),0);V q=p;hoorn(SETS[0],q,s);s.u(bolletje(p-V(0,.62f,0)),hex(0xff8fa6),2);s.u(bolletje((p-V(0,1.72f,0))*1.08f)/1.08f,hex(0xfff0c2),2);kersje(p,V(0,2.75f,.1f),.28f,s,false);});
  D_("d-molen",2.4f,3.8f,.1f,0,72,[](V p,S&s){s.u(cap(p,V(0,.75f,-.1f),V(0,-1.8f,-.1f),.06f),hex(0xfaf6ee),0);const unsigned K[]={0xff5f8f,0xffd23f,0x4fc3ff,0x7fe05a};for(int i=0;i<4;i++){V q=rz(p-V(0,.75f,0),i*1.5708f+.3f);F d=std::max(ell(q,V(.28f,.52f,.05f),V(.34f,.52f,.14f)),-(q.x+.02f));s.u(d*.8f,hex(K[i]),1);}s.u(bol(p,V(0,.75f,.16f),.14f),hex(0xffffff),1);});
  D_("d-ballonnen",3.0f,4.4f,.3f,0,72,[](V p,S&s){const unsigned K[]={0xe2413c,0x3f8fe0,0xffd23f,0x8ccf6a,0xff8fc0};V O[]={V(-.62f,1.2f,0),V(.60f,1.35f,-.1f),V(0,1.65f,.1f),V(-.35f,.55f,.35f),V(.42f,.60f,.3f)};for(int i=0;i<5;i++){s.u(ell(p,O[i],V(.48f,.58f,.48f)),hex(K[i]),1);s.u(kegel(p,O[i]-V(0,.60f,0),.06f,.09f,.03f,.01f),hex(K[i]),0);s.u(cap(p,O[i]-V(0,.62f,0),V(0,-1.75f,0),.014f),V(.85f),0);}});
  D_("d-palm",2.8f,4.4f,.3f,-.08f,72,[](V p,S&s){s.u(kegel(p,V(0,-1.45f,0),.38f,.42f,.58f,.06f),hex(0xe8663c),0);V q=p;q.x-=.12f*sinf(p.y*1.2f+1);s.u(cap(q,V(0,-1.1f,0),V(0,.95f,0),.16f,.11f)+.02f*sinf(p.y*22),hex(0xb58152),0);for(int i=0;i<8;i++){V w=ry(p-V(.10f,1.0f,0),i*.7854f+.2f);F y=.42f*w.x-.55f*w.x*w.x;F d=std::max(fabsf(w.y-y)-.035f,std::max(fabsf(w.z)-.22f*sinf(cl(w.x/1.25f)*3.1416f)-.01f,std::max(-w.x,w.x-1.25f)));s.u(d*.5f,hex(i%2?0x3f9a46:0x57b356),0);}});
  D_("d-kast",2.8f,2.6f,0,-.1f,84,[](V p,S&s){F d=doos(p,V(0,0,0),V(1.15f,.95f,.55f),.18f);s.u(d,hex(0x2fa39a),0);V q=p-V(-.25f,0,.55f);F r=len(V(q.x,q.y,0));s.u(std::max(r-.62f,fabsf(q.z)-.05f)+.006f*sinf(r*70),hex(0x2a2a30),0);s.u(std::max(r-.14f,fabsf(q.z)-.10f),hex(0xc9d1da),3);for(int i=0;i<3;i++)s.u(cil(rx(p-V(.72f,.45f-i*.42f,.6f),1.5708f),V(0),.13f,.10f,.03f),hex(i?0xfaf6ee:0xffd23f),1);s.u(cap(p,V(.8f,.9f,-.1f),V(1.1f,1.28f,-.1f),.03f),hex(0xc9d1da),3);});
  D_("d-lampion",1.7f,1.9f,0,0,60,[](V p,S&s){s.u(ell(p,V(0,-.05f,0),V(.68f,.62f,.68f))+.02f*cosf(p.y*22),hex(0xffb347)*1.15f,2);s.u(cil(p,V(0,.55f,0),.26f,.06f,.02f),hex(0x5a3a28),0);s.u(cil(p,V(0,-.65f,0),.26f,.06f,.02f),hex(0x5a3a28),0);});
  D_("d-lamp",.9f,1.3f,0,0,60,[](V p,S&s){s.u(ell(p,V(0,-.12f,0),V(.27f,.35f,.27f)),V(1.25f,1.0f,.55f),5);s.u(cil(p,V(0,.30f,0),.15f,.13f,.03f),hex(0x3a4668),0);});
  return L;
}
