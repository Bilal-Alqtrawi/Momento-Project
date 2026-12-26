/** ورد مرسوم على canvas: ورد جوري، زهر صغير، أغصان، ونَفَس العروس. نفس seed بيعطي نفس الإكليل */
type Rgb = [number, number, number];
type Ctx = CanvasRenderingContext2D;
type Rand = () => number;

export interface Petals {
  tip: Rgb;
  base: Rgb;
  deep: Rgb;
  /** لون الظل "r g b" */
  sh: string;
  eye: Rgb;
}

export interface GarlandOptions {
  p: Petals;
  /** لون تاني للورد الصغير */
  p2?: Petals;
  green: Rgb;
  /** ارتفاع الرسمة (العرض دايماً 780) */
  h: number;
  /** ارتفاع الورد بالنص */
  low: number;
  /** الفراغ فوق الورد على الأطراف */
  head: number;
  seed?: number;
  n?: number;
  sprigs?: number;
  breath?: number;
  size?: number;
  small?: number;
  gather?: number;
  reach?: number;
  /** متدلّي من فوق */
  flip?: boolean;
}

const rng = (s: number): Rand => () =>  {
  s=(s*16807)%2147483647;
  return s/2147483647
};
const mixc = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as Rgb;
const css = (c: Rgb, a = 1) => `rgb(${c.join(' ')} / ${a})`;
function petal(c: Ctx, x: number, y: number, ang: number, len: number, wid: number, base: Rgb, tip: Rgb, sh: string) {
  c.save();
  c.translate(x,y);
  c.rotate(ang);
  const g=c.createLinearGradient(0,0,len,0);
  g.addColorStop(0,css(base));
  g.addColorStop(.55,css(mixc(base,tip,.72)));
  g.addColorStop(.9,css(tip));
  g.addColorStop(1,css(mixc(tip,base,.22)));
  c.shadowColor=`rgb(${sh} / .42)`;
  c.shadowBlur=len*.22;
  c.shadowOffsetY=len*.05;
  c.fillStyle=g;
  c.beginPath();
  c.moveTo(0,0);
  c.bezierCurveTo(len*.12,-wid*.75,len*.72,-wid*1.02,len*.98,-wid*.34);
  c.quadraticCurveTo(len*1.05,0,len*.97,wid*.36);
  c.bezierCurveTo(len*.7,wid*1.02,len*.1,wid*.72,0,0);
  c.fill();
  c.shadowColor='transparent';
  c.strokeStyle=css(mixc(tip,[255,255,255],.6),.5);
  c.lineWidth=Math.max(.6,len*.022);
  c.beginPath();
  c.moveTo(len*.86,-wid*.52);
  c.quadraticCurveTo(len*1.03,0,len*.86,wid*.5);
  c.stroke();
  c.restore()
}
function rose(c: Ctx, x: number, y: number, r: number, p: Petals, R: Rand) {
  const rot=R()*6.28,tilt=.80+R()*.16;
  c.save();
  c.translate(x,y);
  c.rotate((R()-.5)*.7);
  c.scale(1,tilt);
   [[1,7],[.84,6],[.68,6],[.53,5],[.39,4],[.27,3]].forEach(([k,n],ring)=>{for(let i=0;i<n;i++){const a=rot+ring*.6+i*6.283/n+(R()-.5)*.22,L=r*k*(.94+R()*.12);petal(c,Math.cos(a)*r*.05*(1-k),Math.sin(a)*r*.05*(1-k),a,L,L*(.62+ring*.03),mixc(p.base,p.deep,ring/7),mixc(p.tip,p.base,ring*.085),p.sh)}});
   c.strokeStyle=css(p.deep,.55);
  c.lineWidth=r*.022;
  c.beginPath();
  for(let a=0;a<9;a+=.25) {
    const q=r*.012*a*1.7;
    c.lineTo(Math.cos(a+rot)*q,Math.sin(a+rot)*q)
  }
  c.stroke();
  c.restore()
}
function bloom(c: Ctx, x: number, y: number, r: number, p: Petals, R: Rand) {
  const rot=R()*6.28;
  for(let i=0;i<5;i++)petal(c,x,y,rot+i*1.2566,r,r*.52,p.base,p.tip,p.sh);
  c.fillStyle=css(p.eye);
  for(let i=0;i<6;i++) {
    c.beginPath();
    c.arc(x+Math.cos(i*1.05)*r*.11,y+Math.sin(i*1.05)*r*.11,r*.055,0,7);
    c.fill()
  }
}
function sprig(c: Ctx, x: number, y: number, ang: number, len: number, g: Rgb, R: Rand, round: boolean) {
  c.save();
  c.translate(x,y);
  c.rotate(ang);
  const bend=(R()-.5)*len*.5;
  c.strokeStyle=css(mixc(g,[30,25,10],.35));
  c.lineWidth=len*.014;
  c.beginPath();
  c.moveTo(0,0);
  c.quadraticCurveTo(len*.5,bend,len,bend*.4);
  c.stroke();
  const n=round?9:12;
  for(let i=1;i<=n;i++) {
    const t=i/n,u=1-t,px=2*u*t*len*.5+t*t*len,py=2*u*t*bend+t*t*bend*.4,s=len*(round?.15:.17)*(1.15-t*.62),side=i%2?1:-1,sh=mixc(g,R()>.5?[235,240,215]:[20,35,20],R()*.36);
    c.save();
    c.translate(px,py);
    c.rotate(side*(round?1.05:.72)+(R()-.5)*.3);
    const gr=c.createLinearGradient(0,-s*.4,0,s*.4);
    gr.addColorStop(0,css(mixc(sh,[255,255,235],.24)));
    gr.addColorStop(.5,css(sh));
    gr.addColorStop(1,css(mixc(sh,[10,20,10],.3)));
    c.fillStyle=gr;
    c.beginPath();
    const w=s*(round?.46:.24);
    c.moveTo(0,0);
    c.bezierCurveTo(s*.3,-w*1.3,s*.8,-w,s,0);
    c.bezierCurveTo(s*.8,w,s*.3,w*1.3,0,0);
    c.fill();
    c.strokeStyle='rgb(255 255 240 / .18)';
    c.lineWidth=.8;
    c.beginPath();
    c.moveTo(0,0);
    c.lineTo(s*.9,0);
    c.stroke();
    c.restore()
  }
  c.restore()
}
function breath(c: Ctx, x: number, y: number, ang: number, len: number, R: Rand, col: Rgb) {
  c.save();
  c.translate(x,y);
  c.rotate(ang);
  for(let i=0;i<9;i++) {
    const a=(R()-.5)*.95,l=len*(.55+R()*.5);
    c.strokeStyle='rgb(120 135 100 / .55)';
    c.lineWidth=.9;
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(l*.5,0,Math.cos(a)*l,Math.sin(a)*l);
    c.stroke();
    for(let k=0;k<4;k++) {
      c.fillStyle=css(col,.92);
      c.beginPath();
      c.arc(Math.cos(a)*l+(R()-.5)*len*.17,Math.sin(a)*l+(R()-.5)*len*.17,len*.021*(.7+R()*.7),0,7);
      c.fill()
    }
  }
  c.restore()
}
/** إكليل: كثيف على الأطراف وخفيف بالنص */
export function garland(cv: HTMLCanvasElement, o: GarlandOptions) {
  const W=780,H=o.h||520;
  cv.width=W;
  cv.height=H;
  const c=cv.getContext('2d')!,R=rng(o.seed||7);
  if(o.flip) {
    c.translate(0,H);
    c.scale(1,-1)
  }
   const top=(x: number)=> {
    const u=Math.abs(x/W-.5)*2;
    return H-(o.low??70)-Math.pow(u,2.1)*(H-(o.low??70)-(o.head??190))
  };
   const xs=(n: number)=>Array.from({length:n},(_,i)=>{const u=(i+.5+(R()-.5)*.8)/n;const s=u<.5?-1:1;const v=Math.pow(Math.abs(u-.5)*2,o.gather??.62);return W*(.5+s*v*.5)});
   for(const x of xs(o.sprigs??30)) {
    const y=top(x);
    sprig(c,x,y+60*R()+20,-Math.PI/2+(x/W-.5)*-.5+(R()-.5)*1.1,(o.reach??170)*(.6+.6*Math.abs(x/W-.5)*2+R()*.3),o.green,R,R()>.5)
  }
   for(const x of xs(o.breath??14))breath(c,x,top(x)+40,-Math.PI/2+(R()-.5)*1.1,120+R()*50,R,o.p.tip);
   const pts: [number, number, number][]=[];
  for(const x of xs(o.n??34)) {
    const t=top(x);
    for(let y=t+30;y<H+30;y+=62+R()*30)pts.push([x+(R()-.5)*50,y+(R()-.5)*30,R()])
  }
   pts.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,k] of pts) {
    if(k<(o.small??.42))bloom(c,x,y,18+R()*14,o.p2||o.p,R);
    else rose(c,x,y,(o.size??40)*(.72+R()*.6),k>.86&&o.p2?o.p2:o.p,R);
    if(R()>.72)sprig(c,x+(R()-.5)*60,y+20,R()*6.28,70,o.green,R,true)
  }
}
