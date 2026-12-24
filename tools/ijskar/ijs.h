// IJs, hoorntjes, sauzen, strooisel, bakken en potjes. 1 eenheid = straal van een bolletje = 96 beeldpunten.
#pragma once
#include "basis.h"
struct Smaak{const char*id;unsigned a,b;int soort;unsigned c;};   // soort: 0 effen, 1 stukjes, 2 slierten, 3 slierten en stukjes
static const Smaak SMAKEN[]={
 {"vanille",0xfff0c2,0xf7dc94,0,0},{"aardbei",0xff8fa6,0xe9476b,1,0xd22f50},{"chocolade",0x7a4526,0x5a2f18,0,0},{"munt",0x9fe8c4,0x7ad6ab,1,0x4a2716},
 {"citroen",0xffe94e,0xfff6a0,0,0},{"blauwebes",0x7a62c9,0x4d3a9e,3,0x3a2a80},{"kauwgom",0x62c7f2,0xff8fd0,1,0xff5fb0},{"stracciatella",0xfbf6ea,0xffffff,1,0x3a2015},
 {"pistache",0xb5cf6e,0x93b04c,1,0x6e8a30},{"mango",0xffa62e,0xffc85a,2,0},{"framboos",0xd92a5c,0xb0173f,2,0},{"karamel",0xe9b06a,0xa85f1e,2,0},
 {"kokos",0xffffff,0xf0f3f6,1,0xd9dfe6},{"watermeloen",0xff5a5f,0xff8a80,1,0x2a1a1a},{"regenboog",0xff7fb0,0x6fd3ff,4,0},{"sterren",0x3b2f8f,0x7b4fd0,5,0xffe36a},
};
static V smaakKleur(const Smaak&k,V p,int&m){
  V a=hex(k.a),b=hex(k.b);F f=fbm(p*1.6f+V(3,1,7),3);V c=mix(a,b,cl(f*.5f+.25f)*.45f);
  if(k.soort==2||k.soort==3){F w=sinf(p.x*2.6f+p.y*5.2f+f*5);c=mix(a,b,ss(.35f,.75f,w));}
  if(k.soort==4){const unsigned R[]={0xff6f9c,0xffb057,0xffe45e,0x7fdc8a,0x62c4f5,0xa98bf0};F w=(p.y*1.35f+p.x*.55f+f*.55f+3)*1.6f;int i=(int)floorf(w);F t=w-i;c=mix(hex(R[(i%6+6)%6]),hex(R[((i+1)%6+6)%6]),ss(.6f,1,t));}
  if(k.soort==5){c=mix(a,b,ss(-.2f,.5f,f));}
  if(k.soort==1||k.soort==3||k.soort==5){V q=p*(k.soort==5?4.6f:3.3f);int x=floorf(q.x),y=floorf(q.y),z=floorf(q.z);F d=9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int l=-1;l<2;l++){int X=x+i,Y=y+j,Z=z+l;if(hash(X*3,Y*5,Z*7)>.5f)continue;V o(X+hash(X,Y,Z),Y+hash(X+7,Y,Z),Z+hash(X,Y+7,Z));V e=q-o;e.x*=1+hash(X,Y,Z+5);e.y*=1+hash(X,Y+3,Z+5);d=std::min(d,len(e));}
    F h=k.soort==5?.20f:.40f;c=mix(hex(k.c)*(k.soort==5?1.5f:1),c,ss(h-.05f,h+.03f,d));if(k.soort==5&&d<h)m=1;}
  return c;
}
static F bolletje(V p){ // geschept ijs: ruw, met ribbels van de lepel en een gerafeld randje
  F r=len(p);if(r>1.7f)return r-1.35f;
  F an=atan2f(p.x,p.z);F ru=fbm(p*3.2f,4);F d=r-1-.055f*ru-.018f*sinf(p.y*17+3*ru+p.x*3)*ss(-.5f,.3f,p.y);
  F R=.93f+.10f*noise(V(sinf(an)*2.2f,cosf(an)*2.2f,4));F y=-.60f+.07f*noise(V(sinf(an)*3,cosf(an)*3,9));F q=sqrtf(p.x*p.x+p.z*p.z)-R;
  F k=sqrtf(q*q+powf((p.y-y)*1.25f,2))-.17f-.07f*fbm(p*4.5f+V(5),3);
  return smin(d,k,.10f)*.72f;
}
static F softijs(V p){ // drie slagen, steeds kleiner, met een krul bovenaan
  F an=atan2f(p.x,p.z)/6.2832f;F d=1e9;
  for(int i=-1;i<5;i++){F t=i+an;if(t<-.3f||t>3.9f)continue;F R=.80f*(1-t/4.1f),y=-.62f+t*.62f-.03f*t*t;F q=sqrtf(p.x*p.x+p.z*p.z)-R*.72f;F w=.40f*(1-t/5.2f);d=smin(d,sqrtf(q*q+powf(p.y-y,2)*1.05f)-w,.06f);}
  d=smin(d,kegel(p,V(0,.35f,0),1.0f,.62f,.10f,.05f),.05f);d=smin(d,cap(p,V(0,1.35f,0),V(.10f,1.72f,.03f),.15f,.025f),.12f);
  return d*.7f;
}
struct Set{const char*id;unsigned a,b;int soort;unsigned beker,beker2;};
static const Set SETS[]={{"gewoon",0xe0a052,0xb87530,0,0xffffff,0xff7f9e},{"choco",0xe0a052,0x5a2f18,1,0x6a3a20,0xf3d9a8},{"aardbei",0xf59ab0,0xd9607e,0,0xffc2d2,0xe8375f},{"zee",0x63c3dc,0x2f8fb5,0,0x2f7fc4,0xffffff},{"regenboog",0xffffff,0xffffff,2,0xffffff,0x9b6bf0},{"goud",0xf6c23f,0xb97a14,3,0xf6c23f,0xffffff}};
static void hoorn(const Set&k,V p,S&s){
  V a=hex(k.a),b=hex(k.b);F r=sqrtf(p.x*p.x+p.z*p.z),an=atan2f(p.x,p.z);
  F u=an*4.4f+p.y*4.6f,v=an*4.4f-p.y*4.6f;F g=std::min(fabsf(sinf(u*.5f+.8f)),fabsf(sinf(v*.5f+.8f)));F gr=ss(.0f,.28f,g);
  F d=kegel(p,V(0,-1.30f,0),1.30f,.10f,.93f,.05f)-.028f*(1-gr);V c=mix(b,a,.25f+.75f*(1-gr*.55f));
  if(k.soort==2){const unsigned R[]={0xff7f9c,0xffb870,0xffe778,0x8fe09a,0x7accf7,0xb79cf2};F w=(p.y+2.8f)*2.1f;c=hex(R[((int)floorf(w)%6+6)%6])*(1-.22f*gr);}
  s.u(d*.8f,c,k.soort==3?3:0);
  F rd=cil(p,V(0,-.06f,0),.985f,.15f,.05f);rd=std::max(rd,-(cil(p,V(0,.12f,0),.84f,.14f,.02f)));
  s.u(cil(p,V(0,-.13f,0),.86f,.03f),k.soort==2?hex(0xffd9ea):mix(a,b,.6f)*.8f,0);
  if(k.soort==1){F e=kegel(p,V(0,-.30f,0),.36f,.80f,1.02f,.04f);e=std::max(e,-(p.y+.52f+.09f*sinf(an*5)+.05f*sinf(an*9+1)));s.u(std::min(rd,e)*.8f,b,1);
    F bn=an*3.2f,by=p.y*5;int i=floorf(bn),j=floorf(by);V o((i+.5f)/3.2f,(j+.5f)/5,0);V q(sinf(o.x)*(.99f+.20f*o.y*.6f),o.y,cosf(o.x)*(.99f+.2f*o.y*.6f));const unsigned R[]={0xff5f8f,0xffd23f,0x5fd0ff,0x8be06a,0xffffff};if(o.y>-.42f&&o.y<.05f){V h=nrm(V(hash(i,j,1)-.5f,hash(i,j,2)-.5f,0))*.05f;s.u(cap(p,q-h,q+h,.026f)*.7f,hex(R[(int)(hash(i,j,3)*4.99f)]),0);}}
  else s.u(rd,k.soort==2?hex(0xff8fb8):a*.95f,k.soort==3?3:0);
  (void)r;
}
static void beker(const Set&k,V p,S&s){
  F an=atan2f(p.x,p.z);V a=hex(k.beker),b=hex(k.beker2);F st=sinf(an*9);V c=mix(b,a,ss(-.08f,.08f,st));
  F d=kegel(p,V(0,-.72f,0),.74f,.74f,1.06f,.04f);d=std::max(d,-kegel(p,V(0,-.55f,0),.74f,.70f,1.02f,.02f));s.u(d*.9f,c,k.soort==3?3:0);
  s.u(ring(p,V(0,.02f,0),1.07f,.055f),k.soort==3?b:a,k.soort==3?3:0);
}
static const unsigned SPIK[]={0xff4f8a,0xffd23f,0x4fc3ff,0x7fe05a,0xffffff,0xb07cff,0xff8a3a};
static V fib(int i,int n,F&a){F y=1-(i+.5f)/n*.92f;F r=sqrtf(std::max(0.f,1-y*y));a=i*2.39996f;return V(cosf(a)*r,y,sinf(a)*r);}
static void saus(unsigned k,V p,S&s){
  s.u(bolletje(p),V(1),9);F an=atan2f(p.x,p.z);F r=len(p);
  F rand=.28f-.42f*powf(fabsf(sinf(an*2.5f+.6f)),3)-.20f*powf(fabsf(sinf(an*3.5f+2)),5)-.10f*sinf(an*2);
  F d=std::max(r-1.105f-.02f*noise(p*2.5f),rand-p.y);F e=std::max(d,0.f);(void)e;d=smin(d,1e3f,.1f);
  F q=r-1.06f;F w=std::max(rand-p.y,0.f);d=sqrtf(q*q+w*w)-.075f;if(p.y>rand)d=fabsf(q)-.075f;   // ronde druppelrand
  s.u(d*.6f,hex(k),1);
}
static void slag(V p,S&s,V c){F an=atan2f(p.x,p.z);V q=p-V(0,1.28f,0);F y=q.y+.36f;F R=mix(.62f,.03f,cl(y/1.05f));F r=sqrtf(q.x*q.x+q.z*q.z);F d=std::max(r-R*(1+.16f*cosf(an*7+y*5.5f))-.03f*sinf(y*17),std::max(-y,y-1.1f));s.u(smin(d,ell(p,V(0,.95f,0),V(.70f,.18f,.70f))+.03f*cosf(an*7),.12f)*.55f,c,2);}
static void kersje(V p,V o,F r,S&s,bool steel=true){V q=p-o;F d=len(V(q.x,q.y,q.z))-r;d+=.05f*expf(-(q.x*q.x+q.z*q.z)*40)*(q.y>0);s.u(d,hex(0xd01030),1);if(steel){V w=q;w.x-=.30f*(w.y-r)*(w.y-r)*(w.y>r);s.u(cap(w,V(0,r*.8f,0),V(0,r+.62f,0),.028f)*.8f,hex(0x5a8a2a),0);}}
static void wafeltje(V p,S&s,V o,F hoek){V q=rz(p-o,hoek);q=ry(q,.35f);F g=std::min(fabsf(sinf(q.x*13+.8f)),fabsf(sinf(q.y*13)));F r=len(V(q.x,q.y,0));F d=std::max(std::max(r-1.15f,fabsf(atan2f(q.x,q.y))*r*.8f-.36f*r),fabsf(q.z)-.055f+.018f*ss(.4f,.1f,g));s.u(d*.7f,mix(hex(0xb87530),hex(0xeab566),ss(.1f,.35f,g)),0);}
static void vlok(V p,S&s,V o,F hoek){V q=rz(p-o,hoek);F an=atan2f(q.x,q.z);F r=sqrtf(q.x*q.x+q.z*q.z);F d=std::max(r-.15f-.022f*sinf(an*7+1)-.012f*noise(q*12),fabsf(q.y)-.72f);s.u(d*.7f,hex(0x6a3a1e),0);}
static void parasol(V p,S&s,V o,F hoek,unsigned a,unsigned b){V q=rz(p-o,hoek);s.u(cap(q,V(0,-.9f,0),V(0,.55f,0),.03f),hex(0xe9cf9a),0);F an=atan2f(q.x,q.z);F r=sqrtf(q.x*q.x+q.z*q.z);F d=std::max(fabsf(q.y-.50f+.55f*r*r/.62f*.62f+.02f*fabsf(sinf(an*4)))-.022f,r-.66f);int i=(int)floorf(an/6.2832f*8+8);s.u(d*.55f,hex(i&1?a:b),0);s.u(bol(q,V(0,.57f,0),.05f),hex(0xffd23f),0);}
static void strooi(int w,V p,S&s,bool los=false){ // los: zonder het ijs eronder weg te snijden
  if(!los)s.u(bolletje(p),V(1),9);
  switch(w){
    case 0:{int N=70;for(int i=0;i<N;i++){F a;V n=fib(i,N*2,a);n=nrm(n+V(hash(i,1,1)-.5f,0,hash(i,2,1)-.5f)*.15f);V o=n*1.07f;if(len(p-o)>.4f){s.min_(std::max(len(p-o)-.13f,.05f));continue;}V t=nrm(cross(n,V(hash(i,3,1)-.5f,hash(i,4,1)-.5f,hash(i,5,1)-.5f)))*.075f;s.u(cap(p,o-t,o+t,.042f),hex(SPIK[i%7]),0);}break;}
    case 1:kersje(p,V(0,1.22f,.1f),.31f,s);break;
    case 2:slag(p,s,hex(0xfffaf0));break;
    case 3:wafeltje(p,s,V(.12f,.62f,-.15f),-.30f);break;
    case 4:vlok(p,s,V(.38f,1.10f,.1f),.42f);break;
    case 5:parasol(p,s,V(-.25f,1.35f,.1f),-.22f,0xff5f8f,0xffe45e);break;
  }
}
static void schaaltje(V p,S&s,unsigned k){F d=kegel(p,V(0,-.45f,0),.45f,.62f,1.02f,.08f);d=std::max(d,-kegel(p,V(0,-.25f,0),.45f,.60f,.94f,.05f));s.u(d*.9f,hex(k),1);}
static void potje(int w,V p,S&s){ // schaaltje met strooisel
  const unsigned K[]={0x3f8fe0,0xffffff,0x2aa7a0,0xe8663c,0xffcf4a,0x7a5cc7};schaaltje(p,s,K[w]);
  switch(w){
    case 0:{s.u(ell(p,V(0,-.05f,0),V(.90f,.30f,.90f)),hex(0xff7fae),0);for(int i=0;i<90;i++){F a;V n=fib(i,96,a);V o(n.x*.86f,-.03f+n.y*.32f,n.z*.86f);if(len(p-o)>.35f){s.min_(std::max(len(p-o)-.15f,.05f));continue;}V t=nrm(V(hash(i,3,1)-.5f,(hash(i,4,1)-.5f)*.6f,hash(i,5,1)-.5f))*.10f;s.u(cap(p,o-t,o+t,.055f),hex(SPIK[i%7]),0);}break;}
    case 1:for(int i=0;i<7;i++){F t=i*1.047f;V o=i==6?V(0,.30f,.05f):V(sinf(t)*.52f,.02f,cosf(t)*.52f);kersje(p,o,.32f,s,i==6||i==1||i==4);}break;
    case 2:{V q=p+V(0,.98f,0);F an=atan2f(p.x,p.z);s.u((ell(p,V(0,-.05f,0),V(.92f,.28f,.92f))+.04f*cosf(an*7))*.8f,hex(0xfffaf0),2);slag(q*1.0f,s,hex(0xfffaf0));break;}
    case 3:wafeltje(p,s,V(-.25f,-.35f,.1f),.35f);wafeltje(p,s,V(.28f,-.40f,.22f),-.30f);wafeltje(p,s,V(0,-.25f,-.1f),0);break;
    case 4:for(int i=0;i<6;i++)vlok(p,s,V(-.50f+i*.20f,.18f+.10f*(i%2),(i%3-1)*.25f),(2.5f-i)*.16f);break;
    case 5:parasol(p,s,V(-.32f,.42f,.0f),.38f,0xff5f8f,0xffe45e);parasol(p,s,V(.36f,.46f,.1f),-.32f,0x4fc3ff,0xffffff);break;
  }
}
static void fles(unsigned k,V p,S&s){F an=atan2f(p.x,p.z);(void)an;s.u(cil(p,V(0,-.35f,0),.62f,.80f,.16f),hex(k),1);s.u(cil(p,V(0,.50f,0),.50f,.09f,.04f),hex(0xfaf6ee),0);s.u(kegel(p,V(0,.92f,0),.40f,.34f,.10f,.04f),hex(0xfaf6ee),0);
  V q=p-V(0,-.38f,.60f);s.u(ell(q,V(0),V(.36f,.40f,.09f)),hex(0xfff6e4),0);}
static void bak(const Smaak&k,V p,S&s){ // metalen bak met ijs, van schuin boven
  F d=doos(p,V(0,-.45f,0),V(1.50f,.55f,1.12f),.16f);d=std::max(d,-doos(p,V(0,.0f,0),V(1.36f,.60f,.98f),.12f));s.u(d,hex(0xcfd6de),3);
  F h=.10f+.20f*(1-powf(fabsf(p.x)/1.4f,4))*(1-powf(fabsf(p.z)/1.0f,4))+.13f*sinf(p.x*3.4f+sinf(p.z*2.2f)*1.3f+hash(k.a&255,1,1)*6)*(1-powf(fabsf(p.x)/1.4f,2))+.05f*fbm(p*3,3);
  F e=std::max(doos(p,V(0,-.1f,0),V(1.345f,.75f,.965f),.12f),p.y-h);int m=2;s.u(e*.6f,V(1),7);(void)m;
}
// saus en spikkels op softijs volgen de slagen
static void softsaus(unsigned k,V p,S&s){F o=softijs(p);s.u(o,V(1),9);F an=atan2f(p.x,p.z);F rand=.38f-.40f*powf(fabsf(sinf(an*2.5f+.6f)),3)-.14f*sinf(an*2);s.u(std::max(o-.045f,(rand-p.y)*.7f)*.8f,hex(k),1);}
static void softspikkels(V p,S&s){s.u(softijs(p),V(1),9);for(int i=0;i<64;i++){F a=i*2.39996f,y=-.45f+1.55f*(i+.5f)/64,t=(y+.62f)/.62f;F R=.80f*(1-t/4.1f)*.72f+.36f*(1-t/5.2f);V o(cosf(a)*R,y,sinf(a)*R);if(len(p-o)>.4f){s.min_(std::max(len(p-o)-.13f,.05f));continue;}V t2=nrm(V(hash(i,3,1)-.5f,hash(i,4,1)-.5f,hash(i,5,1)-.5f))*.07f;s.u(cap(p,o-t2,o+t2,.042f),hex(SPIK[i%7]),0);}}
struct Ijsding{std::string id;Beeld b;};
static Beeld kader(F w,F h,F cy,F pitch,F schaal=96){Beeld b;b.w=(int)(w*schaal);b.h=(int)(h*schaal);b.cx=0;b.cy=cy;b.hh=h/2;b.pitch=pitch;b.stap=.75f;return b;}
static std::vector<Ijsding> ijsdingen(){
  std::vector<Ijsding> L;F P=-.16f;
  for(auto&k:SMAKEN){Beeld b=kader(2.8f,2.6f,-.05f,P);b.f=[](V p,S&s){s.u(bolletje(p),V(1),2);};b.v=[&k](V p,V,V&c,int&m){c=smaakKleur(k,p,m);};L.push_back({std::string("bol-")+k.id,b});
    Beeld t=kader(3.3f,2.9f,-.15f,-.80f,72);t.f=[&k](V p,S&s){bak(k,p,s);};t.v=[&k](V p,V,V&c,int&m){if(m==7){m=2;c=smaakKleur(k,p*1.1f+V(0,0,3),m);}};L.push_back({std::string("bak-")+k.id,t});}
  static const Smaak Z[]={{"vanille",0xfff4d6,0xfbe6b4,0,0},{"choco",0x8a5230,0x6b3b20,0,0},{"aardbei",0xffa3b8,0xff86a2,0,0}};
  for(auto&k:Z){Beeld b=kader(2.8f,3.5f,.30f,P);b.f=[](V p,S&s){s.u(softijs(p),V(1),2);};b.v=[&k](V p,V,V&c,int&m){c=smaakKleur(k,p,m);};L.push_back({std::string("soft-")+k.id,b});}
  for(auto&k:SETS){Beeld b=kader(2.4f,3.0f,-1.22f,P);b.f=[&k](V p,S&s){hoorn(k,p,s);};L.push_back({std::string("hoorn-")+k.id,b});
    Beeld c=kader(2.6f,2.0f,-.70f,P);c.f=[&k](V p,S&s){beker(k,p,s);};L.push_back({std::string("beker-")+k.id,c});}
  const struct{const char*n;unsigned k;}SA[]={{"choco",0x5a2a12},{"aardbei",0xe0213f},{"karamel",0xd98a1e}};
  for(auto&q:SA){unsigned k=q.k;Beeld b=kader(2.8f,2.6f,-.05f,P);b.f=[k](V p,S&s){saus(k,p,s);};b.stap=.6f;L.push_back({std::string("saus-")+q.n,b});
    Beeld w=kader(2.8f,3.5f,.30f,P);w.f=[k](V p,S&s){softsaus(k,p,s);};w.stap=.6f;L.push_back({std::string("softsaus-")+q.n,w});
    Beeld f=kader(1.7f,2.9f,.10f,-.2f,72);f.f=[k](V p,S&s){fles(k,p,s);};L.push_back({std::string("fles-")+q.n,f});}
  {Beeld w=kader(2.8f,3.5f,.30f,P);w.f=[](V p,S&s){softspikkels(p,s);};L.push_back({"softtop-spikkels",w});}
  const char*ST[]={"spikkels","kers","slagroom","wafel","vlok","parasol"};
  for(int i=0;i<6;i++){Beeld b=kader(2.8f,3.5f,.45f,P);b.f=[i](V p,S&s){strooi(i,p,s);};L.push_back({std::string("top-")+ST[i],b});
    Beeld c=kader(2.6f,2.6f,.10f,-.45f,72);c.f=[i](V p,S&s){potje(i,p,s);};L.push_back({std::string("pot-")+ST[i],c});}
  return L;
}
