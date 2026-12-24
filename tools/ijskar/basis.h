// Kleine 3D-tekenaar (raymarching) waarmee de beelden van IJskar gemaakt zijn. Zie maak.sh.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include <functional>
#include <algorithm>
typedef float F;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline V operator*(V a,F b){return V(a.x*b,a.y*b,a.z*b);}
static inline V operator/(V a,V b){return V(a.x/b.x,a.y/b.y,a.z/b.z);}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline F len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){return a*(1/(len(a)+1e-9f));}
static inline V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline F cl(F v,F a=0,F b=1){return v<a?a:v>b?b:v;}
static inline F mix(F a,F b,F t){return a+(b-a)*t;}
static inline V mix(V a,V b,F t){return a+(b-a)*t;}
static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline V hex(unsigned h){auto f=[](F c){return powf(c/255,2.2f);};return V(f(h>>16&255),f(h>>8&255),f(h&255));}
static inline F hash(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static inline F noise(V p){
  int x=(int)floorf(p.x),y=(int)floorf(p.y),z=(int)floorf(p.z);F u=p.x-x,v=p.y-y,w=p.z-z;
  u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  return mix(mix(mix(hash(x,y,z),hash(x+1,y,z),u),mix(hash(x,y+1,z),hash(x+1,y+1,z),u),v),
             mix(mix(hash(x,y,z+1),hash(x+1,y,z+1),u),mix(hash(x,y+1,z+1),hash(x+1,y+1,z+1),u),v),w)*2-1;
}
static inline F fbm(V p,int n=4){F a=.5f,s=0;for(int i=0;i<n;i++){s+=a*noise(p);p=p*2.03f+V(1.7f,9.2f,3.1f);a*=.5f;}return s;}
static inline V rx(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
static inline V ry(V p,F a){F c=cosf(a),s=sinf(a);return V(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
static inline V rz(V p,F a){F c=cosf(a),s=sinf(a);return V(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
// vormen
static inline F bol(V p,V c,F r){return len(p-c)-r;}
static inline F ell(V p,V c,V r){p=p-c;F k0=len(p/r),k1=len(p/(r*r));return k1<1e-6f?-std::min(r.x,std::min(r.y,r.z)):k0*(k0-1)/k1;}
static inline F cap(V p,V a,V b,F r1,F r2=-1){if(r2<0)r2=r1;V pa=p-a,ba=b-a;F h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mix(r1,r2,h);}
static inline F doos(V p,V c,V b,F r){p=p-c;V q(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);
  return len(V(std::max(q.x,0.f),std::max(q.y,0.f),std::max(q.z,0.f)))+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
static inline F cil(V p,V c,F r,F h,F e=0){p=p-c;F a=sqrtf(p.x*p.x+p.z*p.z)-r+e,b=fabsf(p.y)-h+e;return std::min(std::max(a,b),0.f)+sqrtf(powf(std::max(a,0.f),2)+powf(std::max(b,0.f),2))-e;}
static inline F ring(V p,V c,F R,F r){p=p-c;F q=sqrtf(p.x*p.x+p.z*p.z)-R;return sqrtf(q*q+p.y*p.y)-r;}          // liggend
static inline F ringz(V p,V c,F R,F r){p=p-c;F q=sqrtf(p.x*p.x+p.y*p.y)-R;return sqrtf(q*q+p.z*p.z)-r;}         // staand, naar voren
// afgeknotte kegel langs y: straal r1 onder (y=-h) en r2 boven (y=h)
static inline F kegel(V p,V c,F h,F r1,F r2,F e=0){p=p-c;r1-=e;r2-=e;h-=e;F qx=sqrtf(p.x*p.x+p.z*p.z),qy=p.y;F k2x=r2-r1,k2y=2*h;
  F cax=qx-std::min(qx,qy<0?r1:r2),cay=fabsf(qy)-h;F t=cl(((r2-qx)*k2x+(h-qy)*k2y)/(k2x*k2x+k2y*k2y));F cbx=qx-r2+k2x*t,cby=qy-h+k2y*t;
  F s=(cbx<0&&cay<0)?-1:1;return s*sqrtf(std::min(cax*cax+cay*cay,cbx*cbx+cby*cby))-e;}
static inline F smin(F a,F b,F k){F h=std::max(k-fabsf(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;}
// materiaal: 0 klei, 1 glanzend (oog, lak), 2 ijs, 3 metaal, 4 stof, 5 licht, 9 weglaten (houdt het beeld doorzichtig)
struct S{F d=1e9;V c;int m=0;
  void u(F e,V k,int q=0){if(e<d){d=e;c=k;m=q;}}
  void su(F e,V k,F r,int q=0){F h=cl(.5f+.5f*(d-e)/r);if(d>1e8){d=e;c=k;m=q;return;}F n=smin(d,e,r);c=mix(c,k,h);if(h>.5f)m=q;d=n;}
  void min_(F e){if(e<d)d=e;}   // hier is niets, maar kom niet te snel dichterbij
};
typedef std::function<void(V,S&)> Vorm;
typedef std::function<void(V,V,V&,int&)> Verf;
struct Beeld{Vorm f;Verf v;int w,h;F cx,cy,hh,pitch;F yaw=0;F persp=0;F tmax=12;F stap=.9f;V lucht1=V(0),lucht2=V(0);bool vol=false;V zon=V(-.45f,.8f,.55f);V zonk=V(1.45f,1.32f,1.12f);V hemel=V(.50f,.58f,.72f);F mist=0;std::function<V(V)> achter;int aa=2;};
static F D(const Beeld&b,V p){S s;b.f(p,s);return s.d;}
static V schijn(const Beeld&b,V ro,V rd,F t,F&alpha){
  V p=ro+rd*t;S s;b.f(p,s);if(s.m==9){alpha=0;return V(0);}alpha=1;
  F e=.0012f+t*.0002f;V n=nrm(V(1,-1,-1)*D(b,p+V(e,-e,-e))+V(-1,-1,1)*D(b,p+V(-e,-e,e))+V(-1,1,-1)*D(b,p+V(-e,e,-e))+V(1,1,1)*D(b,p+V(e,e,e)));
  V c=s.c;int m=s.m;if(b.v)b.v(p,n,c,m);if(m==5)return c;if(m==9){alpha=0;return V(0);}
  V l=nrm(b.zon);F sh=1,q=.03f;F smax=b.persp?9:3;V o=p+n*.012f;
  for(int i=0;i<26&&q<smax;i++){F h=D(b,o+l*q);sh=std::min(sh,.5f+.5f*h/(.09f*q));if(sh<0)break;q+=cl(h,.03f,.35f);}
  sh=cl(sh);sh=sh*sh*(3-2*sh);
  F ao=0,sc=1;F as=b.persp?.09f:.055f;for(int i=1;i<=5;i++){F h=as*i;ao+=(h-D(b,p+n*h))*sc;sc*=.72f;}ao=cl(1-ao*(b.persp?1.9f:2.6f),.12f,1);
  F nl=dot(n,l),wrap=(m==2||m==0||m==4)?.28f:.05f;F dif=cl((nl+wrap)/(1+wrap));dif*=mix(sh,1,wrap*.35f);
  V r=rd-n*(2*dot(rd,n));V hh=nrm(l-rd);F fr=powf(cl(1+dot(n,rd)),4);
  V sky=mix(V(.30f,.25f,.22f),b.hemel,cl(n.y*.5f+.5f));
  F vul=cl(dot(n,nrm(V(.75f,.15f,.6f))))*.30f;F rand=powf(cl(dot(n,nrm(V(.55f,.5f,-.7f)))),1.5f);
  V kleur=c*(b.zonk*dif+sky*ao*1.05f+V(1,.93f,.88f)*vul*ao);
  if(m==2||m==0)kleur=kleur+c*c*(1-dif)*.16f*ao;           // licht dat er een beetje doorheen schijnt
  F sp=0,gl=0,env=0;if(m==1){gl=90;sp=1.0f;env=.35f;}else if(m==2){gl=26;sp=.22f;env=.05f;}else if(m==3){gl=60;sp=1.3f;env=.9f;}else if(m==0){gl=18;sp=.10f;env=.03f;}else{gl=8;sp=.03f;env=.02f;}
  kleur=kleur+V(1,.96f,.9f)*(powf(cl(dot(n,hh)),gl)*sp*sh);
  V e2=mix(V(.35f,.3f,.28f),V(.95f,1,1.08f),ss(-.15f,.55f,r.y+.12f*sinf(r.x*5)));if(m==3)kleur=c*e2*(.55f+.45f*ao)*.95f+kleur*.45f;else kleur=kleur+e2*((fr*.6f+.06f)*env*ao*(m==1?1:1));
  kleur=kleur+mix(c,V(1),.35f)*(rand*.34f*ao)*(m==4?.6f:1);
  if(b.mist>0){F k=1-expf(-powf(t*b.mist,2));kleur=mix(kleur,b.achter?b.achter(V(rd.x,.02f,rd.z)):b.lucht2,k);}
  return kleur;
}
static V toon(V c){auto f=[](F x){x=std::max(0.f,x*.92f);x=x*(1+x*.12f)/(1+x*.42f);return powf(cl(x),1/2.2f);};return V(f(c.x),f(c.y),f(c.z));}
static void maak(const std::string&naam,const Beeld&b,const char*map){
  std::vector<unsigned char> uit(b.w*b.h*4);F asp=(F)b.w/b.h;int A=b.aa;
  #pragma omp parallel for schedule(dynamic,4)
  for(int y=0;y<b.h;y++)for(int x=0;x<b.w;x++){
    V som(0);F al=0;
    for(int k=0;k<A*A;k++){
      F u=((x+(k%A+.5f)/A)/b.w*2-1)*asp,v=1-(y+(k/A+.5f)/A)/b.h*2;V ro,rd;
      auto R=[&](V q){return ry(rx(q,b.pitch),b.yaw);};   // pitch>0: camera kijkt van boven
      if(b.persp>0){ro=V(b.cx,b.cy,0)+R(V(0,0,b.hh));rd=nrm(R(V(u*b.persp,v*b.persp,-1)));}
      else{ro=V(b.cx,b.cy,0)+R(V(u*b.hh,v*b.hh,6));rd=R(V(0,0,-1));}
      F t=b.persp>0?.1f:2.f;bool raak=false;for(int i=0;i<(b.persp>0?190:110);i++){F d=D(b,ro+rd*t);if(d<.0006f*(1+t*.25f)){raak=true;break;}t+=d*b.stap;if(t>b.tmax)break;}
      if(raak){F a;V c=schijn(b,ro,rd,t,a);som=som+toon(c)*a;al+=a;}
      else if(b.vol){som=som+toon(b.achter?b.achter(rd):mix(b.lucht2,b.lucht1,cl(rd.y*2)));al+=1;}
    }
    unsigned char*q=&uit[(y*b.w+x)*4];if(al>0){som=som*(1/al);}q[0]=cl(som.x)*255+.5f;q[1]=cl(som.y)*255+.5f;q[2]=cl(som.z)*255+.5f;q[3]=al/(A*A)*255+.5f;
  }
  std::string f=std::string(map)+"/"+naam+".raw";FILE*o=fopen(f.c_str(),"wb");int k[3]={b.w,b.h,(int)lroundf(b.h*.5f+b.cy*cosf(b.pitch)*b.h/(2*b.hh))};fwrite(k,4,3,o);   // breed, hoog en waar het nulpunt ligt
  fwrite(uit.data(),1,uit.size(),o);fclose(o);printf("%s\n",naam.c_str());fflush(stdout);
}
