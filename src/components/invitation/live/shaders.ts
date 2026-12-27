import type { LiveKey } from '@/lib/types';

/*
  مشاهد القوالب الحيّة: كل مشهد دالة GLSL بترسم بكسل بكسل، بدون أي صورة.
  p الإحداثيات (0,0 بنص الشاشة، والعرض 1 على الجوال)، H نص الارتفاع.
  R المقاس، T الوقت، M المؤشر، O تقدّم الفتح (0 مسكّر، 1 مفتوح)، A–D ألوان الدرجة (أول أربع tones).
*/
export const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export const PRELUDE = `precision highp float;uniform vec2 R,M;uniform float T,O;uniform vec3 A,B,C,D;
/* K: عرض الشاشة بالنسبة لعرض الجوال (1 على الجوال، أكبر على الكمبيوتر) */
float K;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float vig(vec2 p){return min(dot(p,p),1.3);}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float arch(vec2 p,float w,float c,float sp){float r=w+c;float d=abs(p.x)-w;if(p.y>sp)d=max(length(p-vec2(-c,sp)),length(p-vec2(c,sp)))-r;return d;}
/* قماش بطيّات: s عرضي، y طولي */
vec4 folds(float s,float y,float n,float sd){float ph=s*n+.32*sin(y*2.1+sd+T*.45)+.55*ns(vec2(s*n*.45+sd,y*1.1));float a=ph*6.2832;float hg=.5+.5*sin(a+.5*sin(a));float sl=cos(a);return vec4(hg,sl,ph,0.);}
vec3 velvet(float s,float y,float n,float sd,vec3 c){vec4 f=folds(s,y,n,sd);float l=.05+.62*pow(f.x,1.7)*(.62+.38*f.y);float rim=pow(sat(1.-abs(f.x-.62)*2.3),5.)*.5;float nap=.9+.2*ns(vec2(s*n*26.,y*150.));return c*l*nap*2.1+mix(c,vec3(1.),.28)*rim*.5*(.6+.4*f.y);}
float bokeh(vec2 p,float sc,float sd){vec2 g=p*sc,i=floor(g);float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=i+o;float k=h1(q+sd);vec2 c=o+vec2(h1(q+sd+3.),h1(q+sd+7.))-fract(g);float r=.12+.24*h1(q+sd+1.);s+=step(.55,k)*smoothstep(r,r*.72,length(c))*(.3+.7*k)*(.65+.35*sin(T*(.4+k)+k*40.));}return s;}
float motes(vec2 p){vec2 g=vec2(p.x*9.+.5*sin(T*.2+p.y*2.),p.y*9.-T*.16),i=floor(g);float k=h1(i);vec2 c=fract(g)-.2-.6*vec2(h1(i+2.),h1(i+5.));return step(.72,k)*smoothstep(.07,0.,length(c))*(.4+.6*sin(T*1.3+k*50.));}
vec3 scene(vec2 p,float H);
void main(){float U=min(R.x,R.y*.56);vec2 p=(gl_FragCoord.xy-.5*R)/U;float H=.5*R.y/U;K=R.x/U;vec3 c=scene(p,H);c+=(h1(gl_FragCoord.xy+fract(T))-.5)*.018;gl_FragColor=vec4(c,1.);}
`;

export const SHADERS: Record<LiveKey, string> = {
/* A المخمل، B الذهب، C الخلفية، D الضو */
velvet:`vec3 scene(vec2 p,float H){float ax=abs(p.x),y=p.y;
 vec3 c=velvet(p.x+.5,y,15.,4.,C);float cone=exp(-pow(p.x/(.20+.20*(H-y)),2.))*(.35+.65*sat((y+H)/(2.*H)));c*=.42+1.25*cone;c+=mix(D,A,.45)*.13*cone*cone+D*.35*exp(-length((p-vec2(0.,H-.36))*vec2(1.,1.2))*5.)*O;c+=D*motes(p)*.5*cone;
 float tie=-.36;float e=O*(.375+.075*exp(-pow((y-tie)/.22,2.))-.02*smoothstep(tie,-H,y))*K;float wv=.006*sin(y*7.+T*.8);float d=ax-e-wv;
 if(d>0.){float s=K*d/(.56*K-e*.93);float side=p.x>0.?1.7:0.;vec3 v=velvet(s*(.62+.38*(1.-O)),y+.25*O*s*(y-tie),7.,side,A);v*=.72+.5*exp(-ax*1.5)*sat((y+H)/H*.7+.25);
  float tr=.052;if(d<tr){vec2 g=vec2(d/tr*7.,y/tr*7.);vec2 q=floor(g),f=fract(g)-.5;float dx=abs(q.x-3.),dy=abs(mod(q.y,8.)-4.);float on=step(abs(dx+dy-3.),.1)+step(dx+dy,.5)+step(2.9,dx)*step(mod(q.y,2.),.5);float st=smoothstep(.16,.02,min(abs(f.x-f.y),abs(f.x+f.y)))*step(max(abs(f.x),abs(f.y)),.46);v=v*.55+B*st*sat(on)*(.75+.35*folds(s*.6,y,7.,side).x);}
  v+=B*smoothstep(.0035,0.,abs(d-.0015))*.55;
  float r=abs(y-tie+(ax-.45*K)*.5);float k=smoothstep(.72,.98,O);v=mix(v,B*(.35+.65*pow(sat(1.-r/.013),.6))*(.75+.25*sin((ax+y)*260.)),k*smoothstep(.013,.010,r));c=v;}
 else c*=1.-.55*exp(d*26.)*O;
 float sw=abs(fract(p.x*2.+.5)-.5)*2.;float b=H-.13-.075*sqrt(sat(1.-sw*sw));if(y>b){float u=(H-y)/(H-b);float a=sat(1.-sw*sw);float f=.5+.5*sin(u*20.+a*2.2);vec3 v=A*(.10+.85*pow(f,1.6)*(.45+.55*a))+mix(A,vec3(1.),.3)*pow(f,7.)*.13;float z=(y-b);v=mix(B*(.45+.55*step(.45,fract(p.x*110.))),v,smoothstep(.012,.016,z));c=v;}else c*=1.-.6*exp(-(b-y)*24.);
 return c*(1.-.32*vig(p*vec2(1.,.55)));}`,
/* A الليل، B اللهب، C الشمع، D القوس */
candles:`vec3 scene(vec2 p,float H){float hz=-.30;vec2 q=p;float w=step(p.y,hz);float dep=max(hz-p.y,.0001);
 if(w>.5){float r=ns(vec2(p.x*7./(dep+.12),2.4/(dep+.05)-T*.9))-.5;float r2=ns(vec2(p.x*19./(dep+.12),6./(dep+.05)-T*1.4))-.5;q.x+=(r*.030+r2*.012)*(.25+dep*1.5);q.y=2.*hz-p.y+(r*.028+r2*.016);}
 vec3 c=mix(A*.55,A*1.5,sat(1.-abs(q.y-hz)*1.25));c+=A*.8*fbm(q*vec2(3.,1.8)+T*.02)*.5;
 float d=arch(q-vec2(0.,hz),.125,.07,.15);if(q.y<hz)d=10.;float g=O;c+=D*g*(.0026/(abs(d)+.0022)+.018/(abs(d)+.05));c+=D*g*.22*smoothstep(0.,-.10,d)*smoothstep(-.4,.2,d);
 float th=fract(q.x*13.)-.5;float id=floor(q.x*13.);float L=H-.18-.52*h1(vec2(id,3.))*(.35+abs(q.x)*1.6);if(q.y>L){float b=fract(q.y*17.+h1(vec2(id,1.))*7.)-.5;float tw=.45+.55*sin(T*(1.+h1(vec2(id,floor(q.y*17.))))+id*3.+floor(q.y*17.)*2.);float pt=exp(-(th*th*2.2+b*b*1.6)*60.);c+=B*pt*tw*(.25+.75*O)*.85;}
 if(w>.5)c*=.62;
 for(int i=0;i<14;i++){float sd=mod(float(i),2.)*2.-1.;float k=floor(float(i)/2.);float z=1.+k*.62;vec2 b=vec2(sd*(.40/z+.030),hz-.60/z+.10/z);float ht=(.135+.05*h1(vec2(float(i),2.)))/z;float wd=.023/z;float on=smoothstep(.08+k*.11,.2+k*.11,O);float fl=.86+.14*ns(vec2(T*5.,float(i)*9.));vec2 f=b+vec2(0.,ht+.022/z);
  vec2 u=p-f;float dd=length(u*vec2(1.,.8));c+=B*on*fl*(.0016/z/(dd*dd+.0012/z/z)*.032*z+.05/z*exp(-dd*7.*sqrt(z)));
  float ry=2.*b.y-f.y;float rip=(ns(vec2(p.y*55.,T*1.6+float(i)))-.5)*.032*(1.+(b.y-p.y)*3.);if(p.y<b.y)c+=B*on*fl*.62*exp(-abs(p.x-b.x+rip)*52.*z*.55)*exp(-abs(p.y-ry)*4.6*z)*.9;
  float cx=abs(p.x-b.x);if(cx<wd&&p.y>b.y&&p.y<b.y+ht){float v=(p.y-b.y)/ht;float ro=sqrt(1.-cx*cx/wd/wd);vec3 wx=C*(.10+.16*ro)+on*fl*mix(C,B,.35)*(pow(v,2.2)*.95+.16)*(.5+.5*ro);c=wx;}
  vec2 e=(p-b)/vec2(wd*1.7,wd*.5);if(dot(e,e)<1.&&p.y<=b.y+.002)c=mix(c,B*.32*on+vec3(.02),.75);
  vec2 fv=u*z;float fx=fv.x/(.0095*(1.-sat((fv.y+.012)/.055)*.92)+.0004);float fm=smoothstep(1.,.3,abs(fx+sin(T*4.+float(i))*.25*sat(fv.y*30.)))*step(-.014,fv.y)*step(fv.y,.042);c+=on*fm*vec3(1.,.86,.55)*1.25;}
 c+=B*motes(p)*.35*O;return c*(1.-.35*vig(p*vec2(1.,.5)));}`,
/* A حجر فاتح، B حجر غامق، C الخشب، D الزرع */
court:`vec3 stone(vec2 p,vec3 c){float n=fbm(p*22.);float g=ns(p*140.);return c*(.89+.13*n+.06*g);}
vec3 scene(vec2 p,float H){float w=.335,sp=.24;float d=arch(p,w,.17,sp);float ax=abs(p.x);vec3 c;
 float row=.118;float yy=p.y+.02;float ri=floor(yy/row);float alt=mod(ri,2.);vec3 st=mix(A,B,alt);float bx=(p.x+alt*.09)/.19;float jt=min(abs(fract(yy/row+.5)-.5)*row,abs(fract(bx+.5)-.5)*.19);c=stone(p+ri*3.,st*(.93+.12*h1(vec2(floor(bx),ri))));c*=.72+.28*smoothstep(0.,.0035,jt);
 float bw=.088;if(d<bw&&p.y>-.62){float an=p.y>sp?atan(p.y-sp,ax)*1.0:(p.y-sp)*2.1;float k=floor(an/.2);vec3 v=mix(A*1.04,B*.92,mod(k,2.));float j2=abs(fract(an/.2+.5)-.5)*.2;c=stone(p*1.2+k,v)*(.74+.26*smoothstep(0.,.006,j2*.5));c*=.72+.28*smoothstep(bw,bw-.006,d);c*=1.+.22*smoothstep(.012,0.,abs(d-.008));}
 else c*=1.-.32*exp(-(d-bw)*28.)*step(-.62,p.y);
 float fr=H-.115;if(p.y>fr){vec2 g=vec2(p.x*9.,(p.y-fr)*9.);vec2 f=fract(g+vec2(.5,0.))-vec2(.5,.5);vec2 a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);vec3 v=mix(B*.8,C*1.3,smoothstep(.31,.29,s8));v=mix(v,A*1.05,smoothstep(.03,.01,abs(s8-.3)));v=mix(v,A,smoothstep(.13,.11,s8));c=stone(p,v);c*=.6+.4*smoothstep(0.,.008,p.y-fr);}
 float sh=fbm(p*vec2(5.,4.)+vec2(T*.05,sin(T*.3)*.12));float dp=smoothstep(.34,.66,sh);c*=mix(.76,1.10,dp);c*=vec3(1.05,1.,.92);
 if(d<0.&&p.y>-.62){vec2 g=p;float n=fbm(g*5.+vec2(T*.04,0.));float n2=fbm(g*11.+3.);vec3 gd=mix(D*.55,D*1.7,n)+vec3(.35,.34,.12)*smoothstep(.45,.8,n2)*.5;float sun=exp(-length((p-vec2(.10,.52))*vec2(1.,.8))*2.6);gd=mix(gd,vec3(1.,.965,.86),.84+.16*sun);gd-=.05*bokeh(p,9.,2.)*vec3(.5,.1,.6);
  gd*=1.-.35*exp(d*30.);float ed=w*O*.965;float dl=ax-ed;if(dl>0.&&O<.995){float u=dl/(w-ed+.001);float per=1.-.35*O;vec2 q=vec2(u*3.,(p.y+.62)*8.*per);vec2 f=fract(q)-.5;vec2 a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);float gr=fbm(vec2(u*16.,p.y*2.5));vec3 wd=C*(.55+.75*gr);wd*=.7+.5*smoothstep(.40,.43,max(a.x,a.y))+.35*smoothstep(.02,.0,abs(s8-.27));wd=mix(wd,vec3(.80,.62,.30),smoothstep(.075,.055,length(f)));wd*=.55+.45*smoothstep(0.,.02,dl);gd=wd*(1.-.5*O);}c=gd;}
 if(p.y<-.62){float z=1./(-.62-p.y+.16);vec2 q=vec2(p.x*z*1.5,z*1.7);vec2 f=fract(q)-.5;vec2 a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);vec3 fl=mix(A*.98,B*.95,step(s8,.36));fl=mix(fl,A,step(s8,.2));fl=stone(q*.3,fl);float lg=exp(-abs(p.x)*2.4)*O;c=fl*(.62+.62*lg)*mix(.72,1.06,dp);c*=.55+.45*smoothstep(0.,.05,-.62-p.y);}
 return c*(1.-.16*vig(p*vec2(1.,.55)));}`,
/* A الرخام، B الذهب، C العروق، D الظل */
marble:`vec3 scene(vec2 p,float H){vec2 q=p*1.35+vec2(3.7,1.2);vec2 w=vec2(fbm(q*1.3),fbm(q*1.3+7.3));float calm=smoothstep(.10,.62,length(p*vec2(1.2,.64)-vec2(0.,.28)));
 float a=fbm(q*1.5+2.4*w);float v=abs(a-.5);float b=fbm(q*2.7+3.1*w.yx+4.);vec3 c=A*(.95+.07*fbm(q*3.+w));c=mix(c,C,(.34*smoothstep(.10,0.,v)+.16*smoothstep(.05,0.,abs(b-.47)))*mix(.28,1.,calm));c=mix(c,D,.13*smoothstep(.52,.75,w.x));
 float gv=fbm(q*1.05+1.9*w+11.);float dd=abs(gv-.49);float th=.0035+.013*ns(q*4.);float g=smoothstep(th,th*.45,dd)*smoothstep(.02,.35,calm);float gv2=abs(fbm(q*2.2+2.*w+21.)-.52);g=max(g,.9*smoothstep(.0055,.002,gv2)*calm*step(.45,ns(q*2.+5.)));
 float fr=O*1.75-length(vec2(p.x/K,p.y+H))*.85;float on=smoothstep(0.,.05,fr);float ed=smoothstep(0.,.03,fr)*smoothstep(.13,.03,fr);
 float sh=.5+.5*sin(dd/th*2.4+(p.x*1.6+p.y+M.x*1.5+T*.12)*9.+ns(q*22.)*2.5);vec3 au=B*(.52+.55*sh)+vec3(1.,.93,.72)*pow(sh,9.)*.55;c*=1.-.28*smoothstep(th*3.6,th,dd)*on*smoothstep(.02,.35,calm);c=mix(c,au+ed*vec3(.6,.45,.15),g*on);
 float gl=exp(-pow((p.x+p.y*.45-.9+mod(T*.09,2.6))*4.,2.));c+=.055*gl;return c*(1.-.10*vig(p*vec2(1.,.6)));}`,
/* A أعلى السما، B الأفق، C البحر، D الشمس */
sea:`vec3 sky(vec2 p,float hz){float u=sat((p.y-hz)/1.02);vec3 c=mix(B,A,pow(u,.62));vec2 s=vec2(0.,hz+.085-.03*O);float d=length(p-s);c+=D*(.34*exp(-d*4.2)+.24*exp(-d*13.));float f=fbm(vec2(p.x*2.2+T*.012,(p.y-hz)*9.+1.5));float f2=fbm(vec2(p.x*4.+T*.02,(p.y-hz)*22.));float cl=smoothstep(.46,.78,f*.75+f2*.32)*smoothstep(.0,.10,p.y-hz)*smoothstep(.95,.28,p.y-hz);c=mix(c,mix(D*1.02,A*1.15,sat((p.y-hz)*1.9)),cl*.62);c=mix(c,vec3(1.,.95,.80),smoothstep(.066,.060,d));return c;}
vec3 scene(vec2 p,float H){float hz=-.20;vec3 c;if(p.y>hz)c=sky(p,hz);else{float dp=hz-p.y;float z=1./(dp+.018);float a=0.;vec2 q=vec2(p.x*z*1.1,z*1.5);a+=ns(q*vec2(1.2,3.)+vec2(T*.25,T*.7))-.5;a+=.6*(ns(q*vec2(2.6,6.5)-vec2(T*.3,-T*1.1))-.5);a+=.35*(ns(q*vec2(6.,14.)+T*.9)-.5);vec2 r=vec2(p.x+a*.13,2.*hz-p.y+abs(a)*.30+.03);vec3 rf=sky(r,hz);float fz=mix(.86,.34,sat(dp*1.5));c=mix(C*(.75+.5*a),rf,fz);float gx=p.x/(.035+dp*.30);float gl=exp(-gx*gx)*smoothstep(.12,.55,a+.22);c+=D*gl*1.15;
  float sx=-.80+.035*sin(p.x*5.+1.)+.030*sin(T*.45);float fo=p.y-sx;if(fo<.09){float n=fbm(vec2(p.x*9.,p.y*26.+T*.2));float ln=smoothstep(.022,0.,abs(fo-.022*n*2.));c=mix(c,vec3(1.,.94,.88),ln*.75);vec3 sd=mix(B,vec3(.80,.62,.50),.6)*(.62+.25*n);c=mix(c,sd+D*.10*exp(-abs(p.x)*4.),smoothstep(.004,-.006,fo));}}
 float e=mix(-.02,.36,O)*K+.022*sin(p.y*2.6+T*.7)+.05*O*sin(p.y*1.4+1.);float d=abs(p.x)-e;if(d>0.){float s=d*2.2;vec4 f=folds(s,p.y*.8,5.,p.x>0.?2.:0.);float al=sat(.30+.55*f.x)*smoothstep(0.,.012,d);vec3 cu=mix(vec3(1.,.93,.88),B,.28)*(.68+.42*f.x);cu+=D*.16*f.y;al=max(al,smoothstep(.008,.002,abs(d-.006))*.9);c=mix(c,cu,al*mix(.97,.80,O));}
 c+=D*motes(p)*.25*O;return c*(1.-.20*vig(p*vec2(1.,.5)));}`,
/* A الخلفية، B الذهب، C الكريستال، D الضو */
crystal:`vec4 strand(vec2 p,float n,float e,float H,float sd){
 float ax=abs(p.x),sg=p.x>0.?1.:-1.;float w=.5*K+.02-e;float s=(ax-e)/w;if(s<0.)return vec4(0.);
 n*=K;float g=s*n,id=floor(g);float sw=sin(T*.8+id*.5+p.y*2.+sd)*.10*(1.-.5*O);
 float fx=(fract(g)-.5+sw)*w/n;float r=.0135*(.8+.35*h1(vec2(id,sd)));float ch=r*2.25;
 float yy=(p.y+T*0.)/ch+h1(vec2(id,sd+2.))*5.;float k=h1(vec2(id*sg,floor(yy)+sd));
 vec2 f=vec2(fx,(fract(yy)-.5)*ch)/r;float l=length(f);vec3 c=vec3(0.);float al=0.;
 al=smoothstep(.12,.04,abs(f.x))*.35;c=B*.8;
 if(l<1.){float a=atan(f.y,f.x);float q=floor(a/1.0472+.5)*1.0472;float d=dot(f,vec2(cos(q),sin(q)));
  float tb=smoothstep(.50,.46,d);float br=.5+.5*sin(q*3.+k*30.+T*(.6+k));vec3 b=C*(.22+.55*br);b=mix(b,C*(.45+.5*(f.y*.5+.5)),tb);
  b+=vec3(1.)*pow(sat(1.-length(f-vec2(-.32,.38))*2.2),2.)*.9;b+=D*pow(.5+.5*sin(T*1.7+k*60.),24.)*1.3;b+=B*.18*step(.8,k);c=b;al=mix(.92,.72,tb)*smoothstep(1.,.86,l);}
 return vec4(c,al);}
vec3 scene(vec2 p,float H){
 vec3 c=A*(.55+.5*fbm(p*2.));float g=length((p-vec2(0.,H-.42))*vec2(1.,.8));c+=D*(.55*exp(-g*3.6)+.14*exp(-g*1.3))*(.55+.45*O);
 c+=D*bokeh(p*1.1+vec2(.0,T*.004),5.,3.)*.16+B*bokeh(p,8.,9.)*.12;c+=D*motes(p)*.35;
 float e1=O*.21*K,e2=O*.265*K+.012;
 vec4 s=strand(p*1.04,8.,e1,H,3.);c=mix(c,s.rgb*.55,s.a*.75);
 s=strand(p,7.,e2,H,11.);c=mix(c,s.rgb,s.a);
 float n=17.;float id=floor(p.x*n);float cx=(id+.5)/n;float L=H-.12-.20*pow(abs(cx)*2./K,1.6)-.045*abs(sin(cx*9.42));float bl=L;
 if(p.y>bl-.05){float r=.0165;float yy=(p.y-bl)/(r*2.2);vec2 f=vec2(p.x-cx+.004*sin(T+id),(fract(yy)-.5)*r*2.2)/r;float l=length(f);float k=h1(vec2(id,floor(yy)+40.));
  if(yy>0.&&l<1.){float q=floor(atan(f.y,f.x)/1.0472+.5)*1.0472;vec3 b=C*(.35+.6*(.5+.5*sin(q*3.+k*20.+T*(.5+k))));b+=pow(sat(1.-length(f-vec2(-.3,.35))*2.),2.);b+=D*pow(.5+.5*sin(T*1.3+k*50.),20.);c=mix(c,b,.93);}
  vec2 t=vec2(p.x-cx,p.y-bl+.018);float dr=abs(t.x)*1.7+abs(t.y)*.8;if(dr<.018){c=C*(.5+.5*step(0.,t.x*t.y))+D*.35;}}
 if(p.y>H-.045){float v=(p.y-H+.045)/.045;c=B*(.35+.75*pow(sin(v*3.1416),1.5))*(.85+.15*sin(p.x*220.));}
 return c*(1.-.45*vig(p*vec2(1.,.55)));}`,
/* A الحرير، B اللمعة، C الظل، D اللؤلؤ */
silk:`float hh(vec2 p,float sd){p+=.10*vec2(sin(p.y*3.1+T*.23+sd),sin(p.x*2.7-T*.19+sd));float a=sin(p.x*7.+p.y*3.2+1.7*sin(p.y*2.3+T*.21+sd));float b=sin(p.x*3.4-p.y*5.1+1.9*sin(p.x*2.1+sd*2.)+T*.17);return a*.055+b*.05+.028*sin(p.x*15.+p.y*8.+3.*b)+.012*fbm(p*4.);}
vec3 satin(vec2 p,float sd,vec3 c,float m){float e=.004;float h=hh(p,sd);vec3 n=normalize(vec3(h-hh(p+vec2(e,0.),sd),h-hh(p+vec2(0.,e),sd),e*m));vec3 l=normalize(vec3(-.45,.6,.75));float d=sat(dot(n,l));float s=pow(sat(dot(reflect(-l,n),vec3(0.,0.,1.))),9.);float s2=pow(sat(dot(n,normalize(vec3(.6,-.2,.6)))),6.);
 return mix(C,c,smoothstep(.05,.8,d))*(.62+.5*d)+B*s*.42+B*s2*.10+.012*sin((p.x+p.y)*900.);}
vec3 pearl(vec2 f,float k){float l=length(f);vec3 n=vec3(f,sqrt(sat(1.-l*l)));float d=sat(dot(n,normalize(vec3(-.4,.6,.8))));vec3 c=D*(.66+.42*d);c+=vec3(.16,.02,.10)*pow(1.-n.z,1.5)+vec3(.0,.06,.09)*sat(n.x)*.6;c+=pow(sat(dot(n,normalize(vec3(-.3,.45,.85)))),50.)*.9;return c*(.80+.24*n.z);}
vec3 scene(vec2 p,float H){float ax=abs(p.x),sg=p.x>0.?1.:-1.;
 vec3 c=satin(p*.62+3.,7.,mix(A,B,.62),1.7)*1.02;
 float w=O*.44*smoothstep(-.98,.30,p.y)+.006*sin(p.y*9.+T*.5);w*=1.-.10*smoothstep(.5,1.,p.y);float d=ax-w;
 if(d>0.){vec2 q=vec2(d*.95+.2+sg*.9,p.y+.35*d*O);c=satin(q,sg*2.,A,1.25);c*=.70+.30*smoothstep(0.,.05,d);c+=B*.30*exp(-abs(d-.012)*120.);}
 else c*=1.-.55*exp(d*20.);
 float r=.0125;float yy=p.y/(r*1.94);vec2 f=vec2(d-.004,(fract(yy)-.5)*r*1.94)/r;if(length(f)<1.)c=pearl(f*vec2(sg,1.),floor(yy));
 for(int i=0;i<2;i++){float y0=.05-.34*float(i);float u=ax/.5;float yc=-.52-y0*.35-.10*float(i)+ .24*u*u;float rr=.0155-.003*float(i);float dy=p.y-yc;float sl=1.92*ax;float ln=dy/sqrt(1.+sl*sl);float t=1.92*ax;float s=.5*ax*sqrt(1.+t*t)+log(t+sqrt(1.+t*t))/3.84;float cc=s/(rr*1.96);vec2 g=vec2((fract(cc)-.5)*1.96,ln/rr);
  float sh=smoothstep(rr*2.4,0.,abs(ln+rr*.8));if(length(g)<1.)c=pearl(vec2(g.x*sg,g.y),cc);else c*=1.-.28*sh;}
 return c*(1.-.18*vig(p*vec2(1.,.55)));}`,
/* A الخشب، B الضو، C الحيط، D الزرع */
mashrabiya:`float lat(vec2 g,out float knob){vec2 f=fract(g)-.5,a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);float s4=max(a.x,a.y);float d=abs(s8-.33);d=min(d,abs(s8-.17));
 float ray=min(min(a.x,a.y),abs(a.x-a.y)*.7071);if(s8>.33)d=min(d,ray);if(s4>.47)d=min(d,.5-s4);vec2 c=.5-a;knob=min(length(c),length(f));knob=min(knob,length(a-vec2(.33,.137)));knob=min(knob,length(a-vec2(.137,.33)));return d;}
vec3 scene(vec2 p,float H){float ax=abs(p.x);
 vec2 s=p-vec2(.16,.62);float sun=exp(-dot(s,s)*2.6);vec3 c=mix(C*.92,B,sat(.46+.75*sun));
 float n=fbm(p*vec2(3.2,2.4)+vec2(T*.03,0.));float lf=smoothstep(.50,.72,n)*smoothstep(-.1,-.75,p.y-.25*ax*2.);c=mix(c,mix(D,B,.42),lf*.55);
 c+=B*.10*bokeh(p*1.2,6.,4.);float a=atan(s.x,s.y+.35);float ry=fbm(vec2(a*7.,T*.06))*.6+.4*ns(vec2(a*21.,T*.1));c+=B*.16*(ry-.35)*exp(-length(s)*.9);c+=.10*motes(p);
 float kn;vec2 pr=(p+vec2(-.12*(p.y),.06))*mat2(.97,.24,-.24,.97)*4.2;float l0=lat(pr,kn);float shd=smoothstep(.02,.11,l0);c*=mix(.86,1.,mix(1.,shd,smoothstep(.25,-.7,p.y)));
 float e=O*.385*K;float d=ax-e;c*=1.-.35*exp(min(d,0.)*16.)*O;
 if(d>0.){float sq=mix(1.,.46,O);float u=d/sq;float fr=min(d,.0)+0.;float bd=.030*mix(1.,.7,O);vec3 wd;float gr=fbm(vec2(u*30.,p.y*3.));vec3 W=A*(.70+.62*gr);
  float yt=p.y;float md=min(abs(yt-.40),abs(yt+.46));float fy=H-abs(p.y);float edge=min(min(d,md-.0),fy);
  if(d<bd||md<.022||fy<.03){wd=W*(.75+.5*smoothstep(0.,.006,edge)*smoothstep(bd,bd*.6,min(d,md+.008)));wd+=B*.22*smoothstep(.0035,0.,abs(d-.003))+B*.10*smoothstep(.003,0.,abs(md-.018));c=wd;}
  else{float big=step(.40,yt)+step(yt,-.46);vec2 g=vec2(u-.03,yt)*(big>.5?5.2:8.4);float k;float l=lat(g,k);float th=.040;float rd=sat(1.-l/th);float kb=sat(1.-k/.085);float hit=max(step(l,th),step(k,.085));
   vec3 bar=W*(.40+.95*pow(max(rd,kb),.7))+B*.30*pow(max(rd,kb),5.)*(.5+.8*sun);vec3 gl=c*(.92);gl=mix(gl,C*.8,.10);c=mix(gl*(1.-.45*smoothstep(th+.05,th,l)),bar,hit);}
 }
 return c*(1.-.16*vig(p*vec2(1.,.55)));}`,
/* A ورق الظرف، B البطانة، C الذهب، D ورق البطاقة */
envelope:`vec3 paper(vec2 p,vec3 c){float f=fbm(p*vec2(60.,46.));float g=ns(p*vec2(340.,300.));float fi=smoothstep(.72,.8,ns(p*vec2(30.,190.)+7.))*.5;return c*(.955+.05*f+.035*g-.02*fi);}
vec3 gold(vec2 p){float s=.5+.5*sin((p.x*1.3+p.y)*14.+T*.35+M.x*3.+ns(p*60.)*2.);return C*(.55+.55*s)+vec3(1.,.93,.75)*pow(s,8.)*.4;}
vec3 lin(vec2 p){vec2 g=p*8.5;g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float a=atan(f.y,f.x),r=length(f);float fl=r-.27-.10*cos(a*8.);float m=smoothstep(.03,.0,abs(fl))+smoothstep(.02,.0,abs(r-.13-.03*cos(a*8.)))+smoothstep(.05,.03,r);vec2 q=abs(f);m+=smoothstep(.025,.0,abs(q.x+q.y-.5));return mix(paper(p,B),gold(p),sat(m)*.85);}
vec3 scene(vec2 p,float H){float ax=abs(p.x);vec3 c=lin(p);c*=.72+.28*smoothstep(H,.0,p.y);
 float op=sat(O*1.9),up=sat((O-.30)/.70);
 float ct=mix(.02,H-.07,up);float cw=.445;float cd=max(ax-cw,p.y-ct);
 if(cd<0.){c=paper(p+vec2(0.,-ct),D);float b=-cd;c=mix(c,gold(p),smoothstep(.0022,.0008,abs(b-.022)));c=mix(c,gold(p),.8*smoothstep(.0014,.0004,abs(b-.030)));vec2 k=vec2(cw-ax,ct-p.y)-.055;float r=length(k);float a=atan(k.y,k.x);c=mix(c,gold(p),.9*smoothstep(.003,.001,abs(r-.020-.007*cos(a*8.)))*step(r,.04));c*=.90+.10*smoothstep(0.,.012,b);}
 else c*=1.-.45*exp(-cd*26.)*step(.02,up+.02);
 float v=-.43+ax/K*.62;float pk=v-p.y;
 if(pk>0.){c=paper(p*1.3+4.,A*(.985-.05*smoothstep(0.,.5,pk)));if(p.y<-.43){float d2=p.y+.43+ax/K*1.118;if(d2<0.)c*=1.03;c*=1.-.22*exp(-abs(d2)*60.)*step(0.,d2);c=mix(c,gold(p),.75*smoothstep(.0022,.0007,abs(d2+.010)));}
  c=mix(c,gold(p),smoothstep(.0028,.001,abs(pk-.012)));c*=.93+.07*smoothstep(0.,.01,pk);}
 else c*=1.-.38*exp(pk*20.);
 float tip=mix(-.10,H+.35,op);float k=(H+.02-tip)/(.5*K+.02);float rr=.06;float fd=p.y-(tip+k*(sqrt(ax*ax+rr*rr)-rr));
 if(fd>0.&&op<1.){float dd=fd/sqrt(1.+k*k);c=paper(p*vec2(1.3,1.3+op)+9.,A*(1.03-.20*op));c*=.96+.06*smoothstep(H,tip,p.y);c=mix(c,gold(p),smoothstep(.0028,.001,abs(dd-.013)));c=mix(c,gold(p),.7*smoothstep(.0016,.0005,abs(dd-.021)));c*=.93+.07*smoothstep(0.,.008,dd);}
 else if(op<1.)c*=1.-.42*exp(fd*17.)*(1.-op*.5);
 float sh=fbm(p*vec2(3.,2.2)+vec2(T*.04,sin(T*.25)*.1));c*=mix(.99,1.07,smoothstep(.35,.65,sh));
 return c*(1.-.12*vig(p*vec2(1.,.55)));}`,
/* A أعلى السما، B الفانوس، C الأفق، D اللهب */
lanterns:`float dep(float d){return d+.14;}

vec3 lay(vec2 p,float s,float sp,float sd,float dim){vec2 g=vec2(p.x*s+sd*3.7,p.y*s*.72-T*sp);vec2 i=floor(g);float k=h1(i+sd*17.),k2=h1(i+sd*5.+3.);if(k<.42)return vec3(0.);
 vec2 f=fract(g)-.5;f.y/=.72;f-=vec2((k2-.5)*.42+.03*sin(T*.5+k*20.),(h1(i+sd+9.)-.5)*.45);float an=.07*sin(T*.7+k*30.);f=mat2(cos(an),sin(an),-sin(an),cos(an))*f;
 float on=smoothstep(k2*.75,k2*.75+.2,O+.12);float y=(f.y+.17)/.34;float w=.105+.040*sin(sat(y)*2.6)+.012*y;float d=max(abs(f.x)-w,abs(f.y)-.17);vec3 c=vec3(0.);float gl=length(f*vec2(1.,.8));c+=D*on*(.10*exp(-gl*8.)+.05*exp(-gl*3.5));
 float aa=.012;float m=smoothstep(aa,0.,d);float x=f.x/w;float fold=.88+.12*cos(asin(clamp(x,-1.,1.))*9.);float fl=.9+.1*ns(vec2(T*4.,k*90.));vec3 b=mix(B*.75,D*1.18,exp(-sq((y-.18)*2.1))*(1.-.45*x*x))*fold*fl;b*=.55+.45*sqrt(sat(1.-x*x));b=mix(b,B*.28,smoothstep(.03,.0,y)+smoothstep(.97,1.,y));c=mix(c,mix(B*.10,b,on),m);return c*dim;}
vec3 sky(vec2 p,float H,float hz){float u=sat((p.y-hz)/1.25);vec3 c=mix(C,A,pow(u,.55));c+=C*.35*smoothstep(.45,.8,fbm(vec2(p.x*2.+T*.01,p.y*5.)))*(1.-u);vec2 g=p*46.;float k=h1(floor(g));c+=step(.955,k)*smoothstep(.35,0.,length(fract(g)-.5))*(.4+.6*sin(T*(1.+k)+k*90.))*u*.7;
 float calm=1.-.55*exp(-dot((p-vec2(0.,.47))*vec2(1.6,2.2),(p-vec2(0.,.47))*vec2(1.6,2.6)));
 c+=lay(p,8.5,.035,1.,.55)*calm;c+=lay(p,5.4,.045,2.,.8)*calm;vec3 l=lay(p,3.1,.05,3.,1.)*calm;c=mix(c,l,sat(dot(l,vec3(.5))*1.4))+l*.25;return c;}
vec3 scene(vec2 p,float H){float hz=-.56;vec3 c;
 if(p.y>hz){c=sky(p,H,hz);float m=hz+.035+.055*fbm(vec2(p.x*4.+2.,1.))+.02*fbm(vec2(p.x*13.,4.));c=mix(c,A*.42+C*.10,smoothstep(.004,-.002,p.y-m));}
 else{float dp=hz-p.y;float r=ns(vec2(p.x*6./(dep(dp)),2.6/(dp+.05)-T*.8))-.5;float r2=ns(vec2(p.x*17./(dep(dp)),7./(dp+.05)-T*1.3))-.5;vec2 q=vec2(p.x+(r*.05+r2*.02)*(.3+dp*2.),2.*hz-p.y+.05+(r*.07+r2*.03));c=sky(q,H,hz)*.62;c+=D*.10*exp(-abs(p.x)*3.)*O*(.5+r);}
 c+=D*motes(p)*.4*O;return c*(1.-.35*vig(p*vec2(1.,.5)));}`,
/* A المي، B الضو، C البتلات، D البلاط */
rosewater:`float caus(vec2 p){float t=T*.42;p=mod(p,6.28318)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=4.;c=1.17-pow(c,1.4);return min(pow(abs(c),8.),1.3);}
vec3 tile(vec2 p){vec2 g=p*4.6;vec2 f=fract(g)-.5,a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);vec3 c=mix(D,A*1.25,smoothstep(.375,.36,s8));c=mix(c,D*1.05,smoothstep(.018,.006,abs(s8-.27)));c=mix(c,mix(D,B,.5),smoothstep(.165,.15,s8));c=mix(c,A*.9,smoothstep(.07,.055,s8));c*=.90+.12*ns(p*60.);float j=min(.5-a.x,.5-a.y);return c*(.8+.2*smoothstep(0.,.02,j));}
vec3 scene(vec2 p,float H){
 vec2 o=vec2(0.,.05);float r=length(p-o);float w=0.;for(int i=0;i<3;i++){float k=fract(T*.10+float(i)/3.);float R0=k*1.15;w+=sin((r-R0)*70.)*exp(-sq((r-R0)*11.))*(1.-k)*(.5+.5*O);}
 float R1=(O-.5)*2.6;w+=sin((r-R1)*46.)*exp(-sq((r-R1)*8.))*(1.-O)*3.;
 vec2 n=(p-o)/max(r,.02)*w;vec2 q=p+n*.022+.012*vec2(ns(p*7.+T*.35)-.5,ns(p*7.-T*.3+5.)-.5);
 vec3 c=mix(tile(q),A,.50+.18*fbm(p*2.+T*.05));float cs=caus(q*6.5+3.);c+=B*cs*.42;c+=B*.10*sat(n.y*1.5+n.x)*1.6;c=mix(c,A*.55,(.30+.38*O)*exp(-dot((p-vec2(0.,.2))*vec2(1.,.8),(p-vec2(0.,.2))*vec2(1.,.8))*7.));c*=.86+.2*smoothstep(-H,H,p.y);
 for(int i=0;i<34;i++){float fi=float(i);float a=fi*2.39996+.10*sin(T*.13+fi);float u=sqrt((fi+.6)/34.);float R0=u*.62;float R2=.40+u*.62;float rd=mix(R0*.75+.05,R2,O);vec2 b=vec2(cos(a)*rd*.86*K,sin(a)*rd*1.45)+.012*vec2(sin(T*.4+fi*3.),cos(T*.33+fi*5.));
  float sz=.052+.026*h1(vec2(fi,2.));vec2 d=p-b;if(dot(d,d)>sz*sz*3.4)continue;float ro=fi*1.9+T*.05*(h1(vec2(fi,5.))-.5)+O*1.5*(h1(vec2(fi,8.))-.5);mat2 m=mat2(cos(ro),sin(ro),-sin(ro),cos(ro));
  vec2 s=m*(d+vec2(-.012,.018))/sz;float sd=length(vec2(s.x*(1.22-.28*s.y),s.y*.92))-.86;c*=1.-.34*smoothstep(.22,-.3,sd);
  vec2 e=m*d/sz;float nt=.10*exp(-sq(e.x*5.))*step(0.,e.y);float pd=length(vec2(e.x*(1.22-.28*e.y),e.y*.92))-.86+nt;float al=smoothstep(.035,-.02,pd);
  float v=e.y*.5+.5;float cup=1.-.45*exp(-sq(e.x*1.9+.12*sin(e.y*3.)))*(1.-v*.6);vec3 pc=mix(C*.62,mix(C,vec3(1.),.42),sat(v*.95+.12*e.x))*(.78+.32*cup);pc*=1.-.07*sin(atan(e.x,e.y+1.6)*70.)*v*.35;pc+=.20*smoothstep(-.14,-.02,pd);c=mix(c,pc,al);}
 return c*(1.-.24*vig(p*vec2(1.,.55)));}`,
/* A الخلفية، B الذهب، C الريش، D قلب العين */
peacock:`vec3 scene(vec2 p,float H){vec2 o=vec2(0.,-1.17);vec2 q=p-o;float r=length(q),a=atan(q.x,q.y);
 vec3 c=A*(.62+.55*fbm(p*2.4))+C*.10*exp(-abs(p.y-.05)*3.);c+=B*.10*exp(-dot(p-vec2(0.,.45),p-vec2(0.,.45))*3.);c+=B*motes(p)*.5;
 float fan=mix(.12,1.,O);float hw=1.75*fan;bool hit=false;
 for(int i=0;i<9;i++){float fi=float(i);float R=.26+fi*.108;R*=mix(.86,1.,O);float cnt=5.+fi*1.5;float ca=hw*2./cnt;float off=mod(fi,2.)*.5;float g=a/ca+off;float id=floor(g+.5);float da=(g-id)*ca;if(abs(id-off)*ca>hw+.02)continue;
  float wob=.012*sin(T*.7+id*1.3+fi);float x=(da+wob*(r-.2))*R,y=r-R-.010*sin(T*.5+id*2.+fi);float s=.060+.0062*fi;s*=mix(.8,1.,O);vec2 e=vec2(x,y)/s;
  float len=length(vec2(e.x*1.10,e.y>0.?e.y*.92:e.y*.62));float edge=1.28+.05*sin(atan(e.x,e.y)*44.);
  if(len<edge&&!hit){hit=true;float br=.5+.5*sin((abs(e.x)*2.2+e.y*1.4)*17.+T*.3);float ir=.5+.5*sin(e.y*3.+e.x*2.+M.x*4.+T*.5+id);
   vec3 v=mix(C*.42,mix(C,B,.40+.25*ir),br*.8)*(.55+.55*smoothstep(1.28,.6,len));
   vec2 k=e-vec2(0.,.06);float l1=length(k*vec2(1.05,.94));v=mix(v,B*(.62+.55*ir)*(.85+.15*br),smoothstep(.86,.80,l1));v=mix(v,mix(B*.42,vec3(.45,.20,.08),.45)*(.8+.4*ir),smoothstep(.70,.65,l1));
   float l2=length((e-vec2(0.,-.02))*vec2(1.1,1.));v=mix(v,min(C*1.55+.04,vec3(1.))*(.75+.4*ir),smoothstep(.50,.45,l2));vec2 h=e-vec2(0.,-.10);float l3=length(h*vec2(1.1,1.))+.13*smoothstep(.16,0.,abs(h.x))*step(0.,h.y);v=mix(v,D*(.7+.5*ir),smoothstep(.31,.27,l3));v+=.35*pow(sat(1.-length(e-vec2(-.13,.10))*3.6),2.);
   v*=.55+.45*smoothstep(1.28,1.05,len)+.0;v*=.80+.32*sat(e.y*.5+.5);c=v*(.84+.02*fi);}
 }
 if(!hit){float d=r-1.20*mix(.86,1.,O);if(d<.16&&abs(a)<hw+.05){float st=pow(.5+.5*sin(a*120.+sin(r*30.)*.4),6.);c+=mix(C,B,.5)*st*.38*smoothstep(.16,-.05,d);}}
 float bd=length((p-vec2(0.,-1.15))*vec2(1.,.9));c=mix(c,B*(.5+.4*sin(atan(p.x,p.y+1.15)*40.)),smoothstep(.20,.19,bd)*.9);
 return c*(1.-.35*vig(p*vec2(1.,.5)));}`,
/* A الذهب، B القاشاني، C السما، D الظل */
dome:`vec3 scene(vec2 p,float H){vec2 q=p-vec2(0.,.24);q.x*=1.-.02*sin(T*.2);float r=length(q);float an=atan(q.x,q.y)+(1.-O)*.55;float r0=mix(.085,.372,O);vec3 c;
 float lob=r0*(1.+.045*cos(an*16.));
 if(r<lob){float cl=smoothstep(.42,.78,fbm(p*vec2(2.6,3.4)+vec2(T*.03,1.)));c=mix(C,vec3(1.,.99,.96),.30+.55*cl);c+=.10*exp(-r*r*20.);c=mix(c,A,.28*smoothstep(lob*.80,lob,r));}
 else{float t=log(r/r0)*3.35;float i=floor(t),fy=t-i;float N=16.;float g=an/6.28318*N+.5*mod(i,2.);float id=floor(g);float fx=(fract(g)-.5)*2.;float ax=abs(fx);
  float top=1.-.80*pow(ax,1.7);float d=top-fy;float typ=mod(i,3.);float li=.55+.45*cos(an-.6);vec3 G=A*(.55+.55*li);float sp=pow(.5+.5*sin(an*3.+t*2.+T*.35+M.x*4.),6.);
  if(d>0.){float dep=sat(d*1.15);vec3 in1=mix(G*1.12,D,smoothstep(.0,.95,dep*(.55+.45*(1.-ax))));if(typ<.5){vec2 f=vec2(fx,fy*1.6-.55);vec2 b=abs(f);float s8=min(max(b.x,b.y),(b.x+b.y)*.7071);vec3 tl=B*(.7+.5*li);tl=mix(tl,G*1.25,smoothstep(.05,.02,abs(s8-.36)));tl=mix(tl,G*1.1,smoothstep(.16,.13,s8));in1=mix(tl,D,.45*smoothstep(.45,1.,dep));}
   else if(typ<1.5){float fl=abs(fract(fx*2.5)-.5);in1*=.72+.55*fl;}else{in1=mix(in1,B*.9,.35);float v=abs(fx)-.33*(1.-fy);in1=mix(in1,G*1.2,smoothstep(.05,.02,abs(v)));}
   in1+=A*.35*exp(-d*22.);c=in1;c*=.70+.30*smoothstep(0.,.07,d);c+=A*smoothstep(.07,.045,abs(d-.055))*.35*(1.+sp);}
  else{c=G*(.95+.25*fy)+vec3(1.,.95,.8)*sp*.30;c*=.80+.35*smoothstep(0.,-.35,d);float dt=length(vec2((1.-ax)*.9,fy-.62));c=mix(c,B*1.1,smoothstep(.19,.16,dt));c+=vec3(.5)*smoothstep(.06,.02,length(vec2((1.-ax)*.9-.04,fy-.70)));}
  c*=.55+.45*smoothstep(0.,.09,fy);c+=A*.45*smoothstep(.035,.0,abs(fy-.02));
  float lt=exp(-(r-r0)*1.9);c*=.50+.72*lt*(.55+.45*O);c+=C*.16*exp(-(r-lob)*16.);}
 float ry=ns(vec2(an*5.,T*.15));c+=mix(C,A,.4)*.13*ry*exp(-abs(r-r0)*1.7)*step(lob,r)*O;
 return c*(1.-.20*vig(p*vec2(1.,.5)));}`,
/* A الحجر، B الحجر الغامق، C الذهب، D الضو */
arches:`vec3 st(vec2 p,vec3 c){return c*(.86+.16*fbm(p*14.)+.06*ns(p*120.));}
vec3 scene(vec2 p,float H){vec2 vp=vec2(0.,-.10);vec2 q0=p-vp;float cam=O*2.6;vec3 c=D*1.0;bool hit=false;float zf=1e3;float fy=-.62;
 c=mix(D,vec3(1.,.985,.95),.72);
 if(q0.y<-.001)zf=fy/q0.y;
 float zh=0.;
 for(int i=0;i<9;i++){float z=.80+float(i)*.92-cam;if(z<.34)continue;if(hit)break;float ii=float(i);
  if(zf<z){hit=true;zh=zf;break;}
  vec2 q=q0*z;float d=arch(q,.36,.16,.26);
  if(d>0.){hit=true;zh=z;float bw=.10;vec3 b;if(d<bw&&q.y>-.62){float a=q.y>.26?atan(q.y-.26,abs(q.x)):(q.y-.26)*2.1;float k=floor(a/.21);b=mix(A*1.05,B,mod(k,2.));float j=abs(fract(a/.21+.5)-.5)*.21;b=st(q+k,b)*(.76+.24*smoothstep(0.,.006,j*.5));b=mix(b,C*(.7+.5*sin(q.y*30.+T*.4+M.x*6.)*.5+.25),smoothstep(.010,.006,abs(d-.009)));b*=.72+.28*smoothstep(bw,bw-.008,d);}
   else{float rw=.125;float ri=floor(q.y/rw);float bx=(q.x+mod(ri,2.)*.11)/.22;float jt=min(abs(fract(q.y/rw+.5)-.5)*rw,abs(fract(bx+.5)-.5)*.22);b=st(q+ri,mix(A,B,.10+.10*h1(vec2(floor(bx),ri+ii))))*(.76+.24*smoothstep(0.,.004,jt));b*=1.-.30*exp(-(d-bw)*20.);}
   float lg=exp(-length(q-vec2(0.,.40))*1.8);b*=.66+1.15*lg;b+=D*.24*exp(-d*14.);c=mix(b,mix(D,vec3(1.,.985,.95),.62),1.-exp(-max(z-.8,0.)*.62));}
 }
 if(hit&&zf<=zh+.0001){float z=zf;vec2 w=vec2(q0.x*z,z+cam);vec2 f=fract(w*vec2(2.6,2.2))-.5,a=abs(f);float s8=min(max(a.x,a.y),(a.x+a.y)*.7071);vec3 b=mix(A*.92,B*.9,smoothstep(.385,.37,s8));b=mix(b,A*1.02,smoothstep(.30,.285,s8));b=mix(b,C*.85,smoothstep(.13,.115,s8));b*=.88+.14*fbm(w*4.);
  float rx=exp(-abs(q0.x)*(7.+z))*.8;b*=.52+.35*exp(-abs(w.x)*1.2);b+=D*rx*(.30+.16*ns(vec2(w.x*8.,z*12.)));float cr=smoothstep(.36,.40,abs(w.x));b*=1.-.35*cr;c=mix(b,mix(D,vec3(1.,.985,.95),.62),1.-exp(-max(z-.8,0.)*.34));}
 for(int i=0;i<6;i++){float z=1.26+float(i)*.92-cam;if(z<.42)continue;vec2 q=vec2(abs(q0.x)*z-.475,q0.y*z-.20);q.x+=.008*sin(T*.8+float(i));float f=exp(-max(z-.8,0.)*.16);float ed=smoothstep(.42,.7,z);
  float rd=length(q*vec2(1.,.78));c+=D*(.050/(rd*rd*90.+.25))*f*ed*.62;float w=.052*(1.-.55*sat(abs(q.y)/.095));float b=max(abs(q.x)-w,abs(q.y)-.085);if(b<0.){float pt=step(.5,fract((q.x+q.y)*46.))+step(.5,fract((q.x-q.y)*46.));vec3 v=mix(C*.55,D*1.35,.35+.45*step(.5,pt));v*=.8+.3*sqrt(sat(1.-sq(q.x/w)));c=mix(c,v,f*ed);}if(abs(q.x)<.0028&&q.y>.085&&q.y<.22)c=mix(c,C*.5,f*ed);}
 c+=D*motes(p)*.25;return c*(1.-.26*vig(p*vec2(1.,.55)));}`,
/* A البتلة، B الطرف، C العمق، D الخلفية */
jouri:`vec3 scene(vec2 p,float H){vec2 o=vec2(0.,mix(-.30,-.41,O));vec2 q=p-o;vec3 c=D*(.72+.45*fbm(p*1.7+vec2(T*.02,0.)));c+=mix(A,B,.5)*.16*exp(-dot(q,q)*3.);c+=B*.09*bokeh(p,4.6,6.)*smoothstep(-.2,.6,p.y);
 float S=mix(.29,.47,O);bool hit=false;float occ=0.;
 float far=length(q)/S;if(far<1.75)for(int i=0;i<5;i++){float fi=float(i);float a=fi*1.2566+.35;vec2 d=vec2(sin(a),cos(a));vec2 g=q-d*S*1.02;vec2 e=vec2(g.x*d.y-g.y*d.x,dot(g,d));e/=S*.40;float w=1.-e.y*e.y*.9;float l=abs(e.x)-.42*sat(w)*(1.-.35*e.y);if(l<0.&&abs(e.y)<1.05){vec3 v=vec3(.20,.32,.17)*(.55+.5*sat(.5-e.x*.6));v*=.8+.25*smoothstep(.0,.04,abs(e.x));v*=.9+.12*sin((e.y*3.-abs(e.x)*4.)*9.);c=v*(.65+.35*smoothstep(-1.,.4,e.y));}}
 if(far<1.32)for(int i=0;i<30;i++){float fi=float(i);float t=(fi+.5)/30.;float gr=pow(t,.72);float a=fi*2.39996+.6*(1.-O)*(1.-t);float ope=mix(.42+.25*t,1.,O);float rr=S*gr*.60*ope;vec2 d=vec2(sin(a),cos(a));vec2 g=q-d*rr;float sz=S*(.13+.40*gr)*mix(.86,1.,O);vec2 e=vec2(g.x*d.y-g.y*d.x,dot(g,d))/sz;if(dot(e,e)>3.4)continue;
  float wv=.030*sin(e.x*4.+fi*2.)+.012*sin(e.x*9.+fi);float l=length(vec2(e.x*.80,(e.y+wv)*(e.y>0.?1.12:.8)));if(l<1.){float ed=1.-l;float up=e.y*.5+.5;
   float lt=.5+.5*dot(d,normalize(vec2(-.5,.8)));vec3 v=mix(C,A,smoothstep(-.35,.75,e.y))*(.62+.42*lt);v=mix(v,B,.62*smoothstep(.24,.03,ed)*smoothstep(-.1,.5,e.y));v*=1.-.38*smoothstep(.30,.20,ed)*smoothstep(.10,.22,ed)*smoothstep(0.,.5,e.y);v*=.93+.09*ns(vec2(atan(e.x,e.y+2.2)*70.,l*3.));v+=B*.10*pow(sat(1.-abs(ed-.38)*3.),3.)*lt;v*=mix(.60,1.,smoothstep(0.,.42,t));
   v*=1.-.60*occ;c=v*1.22;hit=true;break;}
  occ=max(occ,exp(-(l-1.)*sz*42.)*.95);}
 if(!hit)c*=1.-.5*occ;
 vec2 g=p*15.;vec2 id=floor(g);float k=h1(id);if(hit&&k>.83){vec2 f=fract(g)-.5-.4*(vec2(h1(id+1.),h1(id+2.))-.5);float rd=.10+.13*h1(id+4.);float l=length(f)/rd;if(l<1.){c*=.82+.45*sat(-f.y/rd*.6+.4);c+=vec3(1.)*smoothstep(.32,.12,length(f/rd-vec2(-.35,.4)))*.85;}else c*=1.-.22*smoothstep(1.5,1.,length(f+vec2(-.02,.03))/rd);}
 c+=B*motes(p)*.3;return c*(1.-.28*vig(p*vec2(1.,.5)));}`,
};
