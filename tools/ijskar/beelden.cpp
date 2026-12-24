#include "dieren.h"
#include "kar.h"
#include "plekken.h"
int main(int n,char**v){
  const char*map=v[1];std::string wat=n>2?v[2]:"";auto wil=[&](const std::string&s){return wat.empty()||s.find(wat)==0;};int klein=n>3?atoi(v[3]):1;
  const char*G[]={"w","b","s"};
  auto doe=[&](const std::string&s,Beeld b){if(!wil(s))return;b.w/=klein;b.h/=klein;maak(s,b,map);};
  for(auto&d:DIEREN)for(int g=0;g<3;g++)doe(std::string("dier-")+d.id+"-"+G[g],dierBeeld(d,g));
  for(auto&d:ijsdingen())doe(d.id,d.b);
  for(auto&d:karren())doe(d.id,d.b);
  for(auto&d:plekken())doe(d.id,d.b);
}
