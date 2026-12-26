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
 c+=D*motes(p)*.25*O;return c*(1.-.20*vig(p*vec2(1.,.5)));}`
};
