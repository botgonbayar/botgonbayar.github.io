// Moon jellies. Bell profiles, pulse and glyphs adapted from a0s/ASCII Reef,
// common/Creatures/Jellyfish.swift @ a5eb5fb (MIT, see ASCII-Reef-LICENSE.txt).
(()=>{
'use strict';
const canvas=document.querySelector('#tide'),ctx=canvas.getContext('2d');
const art=document.body.hasAttribute('data-ocean'), root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), btn=document.querySelector('#flow');
const {sin,cos,PI,pow,min,max,floor,ceil,abs,exp,sqrt}=Math,TAU=PI*2;
const mod=(x,n)=>((x%n)+n)%n, smooth=(a,b,x)=>{let u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
const colors=[['#4b7cfc','#80e6ff','#e4ffff','#bc99ff','#739bff'],['#7d50ed','#c0a5ff','#f9e5ff','#ff8dd0','#a18df8'],['#9f447f','#ff92c0','#fff4e8','#ffbd88','#eb8fd8']];
let W,H,cw,ch,cols,rows,ratio,small,clock=0,last=0,paused=reduce.matches,raf=0,grid,active,mask=[],dirty=true;
let mouse=0,wind=0;
const beats=Array.from({length:13},(_,i)=>{
 const s=i/12;
 return [1.12*s*smooth(0,.3,s)-.22*smooth(.7,1,s),1.4*smooth(.4,.78,s)+.57*smooth(.68,.95,s),smooth(.8,1,s)]
});
function pulse(t){
 t=mod(t,1.28);
 if(t<.27)return .04+.96*smooth(0,1,pow(t/.27,1.4));
 if(t<.41)return 1;
 if(t<.71)return 1-.86*smooth(0,1,pow((t-.41)/.30,.75));
 return .14*exp(-(t-.71)/.45);
}
function profile(t){
 let r=0,y=0,prev=0;
 return beats.map(([flat,curl,brim],i)=>{
  const c=.69*pulse(t-.08*i/12-.1*brim),phi=flat+c*(1.25-.45*c)*curl-.4*brim*c;
  if(i){r+=cos((prev+phi)/2)/12;y+=sin((prev+phi)/2)/12}
  prev=phi;return [r,y,phi]
 });
}
function resize(){
 W=innerWidth;H=innerHeight;small=W<680;ratio=min(devicePixelRatio,2,Math.max(1,2200/W));
 cw=small?4.3:max(5.3,min(8,W/229));ch=cw*1.58;
 cols=ceil(W/cw);rows=ceil(H/ch);
 canvas.width=W*ratio;canvas.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 '+cw*1.72+'px Plex,monospace';
 banks();grid=new Array(rows*cols);active=[];dirty=true;
}
function cell(x,y,d,g,c,a){
 const i=floor(x/cw),j=floor(y/ch);
 if(i<0||i>=cols||j<0||j>=rows)return;
 const n=j*cols+i,old=grid[n];
 if(old&&old[0]>d)return;
 if(!old)active.push(n);
 grid[n]=[d,g,c,a];
}
function glow(x,y,r,color,alpha){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function jelly(u,v,scale,phase,tilt,scheme,alpha){
 const t=clock*(.29+.05*sin(phase*7))+phase, size=scale, prof=profile(t);
 const roll=tilt+.10*sin(t*1.8)+wind*.09,pitch=.24+.13*sin(t*1.14);
 const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch);
 const x=W*u+size*(.21*sin(t*.95)+wind*.18),y=H*v+size*(.18*sin(t*1.6)+.061*cos(t*TAU/1.28));
 const pal=(colors)[scheme],depth=scale*10,step=cw/size;
 function dot(a,b,z,g,k,l,adjust=0){
  const h=b*cp-z*sp;
  cell(x+size*(a*cr-h*sr),y+size*(h*cr+a*sr),depth+b*sp+z*cp+adjust,g,pal[k],l*alpha);
 }
 glow(x,y+size*.32,size*1.75,pal[0],alpha*(.155));
 {
  const beat=pulse(t);
  glow(x,y+size*.28,size*1.19,pal[1],alpha*(.14)*(.25+.75*beat));
 }
 const spin=t*.32, [radius,bottom]=prof[12];
 // Four central arms with folded frills, twelve long trailing threads.
 for(let j=0;j<16;j++){
  const arm=j>=12,az=j*TAU/(arm?4:12)+spin;
  let a=arm?.18*cos(az):radius*cos(az),z=arm?.18*sin(az):radius*sin(az),b=arm?bottom*.49:bottom;
  let len=arm?1.65+.2*sin(j*8):2.25+1.18*(.5+.5*sin(7.45*j));
  const N=ceil(len/step*1.5),dl=len/N;
  for(let n=0;n<=N;n++){
   const h=n/N,lag=t-1.45*h,swirl=sin(3.6*lag+az*.45);
   const bend=.29*sin(3*lag+phase)+.17*swirl+.20*sin(h*11+az*2-t*2)-.34*cos(az)*exp(-6*h)+.44*roll+wind*h*.4;
   const dz=.24*cos(2*lag+az*2)-.27*sin(az)*exp(-5*h);
   const norm=dl/sqrt(1+bend*bend+dz*dz);
   const light=(1-.84*h)*(.78+.2*sin(az)+.1*cos(24*h-t*5));
   if(arm){
    const wave=sin(30*h+az+lag*2),width=(.04+.083*(.5+.5*wave))*sqrt(1-h);
    for(let off=-width;off<=width;off+=step*.74){
     const edge=abs(off)>width-step*.73;
     dot(a+off+.05*wave,b,z+.055*cos(30*h+az),edge?(off<0?'{':'}'):'~',edge?3:1,light*(edge?1:.72));
    }
   }else dot(a,b,z,h>.9?'.':bend<-.22?'/':bend>.22?'\\':'|',4,light);
   a+=bend*norm;b+=norm;z+=dz*norm;
  }
 }
 const density='.:;~=oO0',bands=max(22,ceil(1.7/step));
 for(let n=0;n<=bands;n++){
  const s=n/bands,i=min(11,floor(s*12)),f=12*s-i;
  const [r,b,phi]=prof[i].map((value,k)=>value+(prof[i+1][k]-value)*f);
  const count=max(24,ceil(TAU*r*1.65/step));
  for(let m=0;m<count;m++){
   const a=m*TAU/count,ca=cos(a),sa=sin(a),az=a-spin;
   const flute=cos(16*az)*s**4, A=ca*r,B=b+.024*flute,Z=sa*r;
   const edge=abs(sin(phi)*sa*cp-cos(phi)*sp);
   const lum=min(1,.19+.59*(1-edge)**2+.145*s+.08*cos(az*8+s*4)+.085*sin(az*3+t*3+s*13));
   let g=density[floor(lum*7.99)],k=lum>.8?2:lum>.46?1:0,l=.37+.59*lum;
   const q=(.5+floor(az/(PI/2)))*PI/2,gx=s*cos(az)-.31*cos(q),gz=s*sin(az)-.31*sin(q),gd=Math.hypot(gx,gz);
   if(abs(gd-.115)<.049&&gx*cos(q)+gz*sin(q)>-.72*gd){g='@';k=3;l=1}
   else if(s>.92){g=s>.982?'o':'=';k=s>.982?2:3;l=.97}
   else if(s>.40&&abs(sin(az*8))<.155){g='+';k=1;l=1}
   else if(edge<.095){g='O';k=2;l=1}
   {
    const wave=exp(-110*(s-mod(t,1.28)*1.42)**2);
    if(wave>.68&&cos(az*12)>.06){g='*';k=2}
    l*=.96+.46*wave;
   }
   dot(A,B,Z,g,k,l);
  }
 }
}
let seed=4321;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const motes=Array.from({length:360},()=>[rand(),rand(),rand(),rand()]);
let depth=0,pointerX=-500,pointerY=-500;
function water(){
 const fade=1-depth*.78;
 const sky=ctx.createLinearGradient(0,0,0,H);
 sky.addColorStop(0,'#0d6280');
 sky.addColorStop(.46,'#092956');
 sky.addColorStop(1,'#171140');
 ctx.fillStyle=sky;ctx.globalAlpha=(art?.58:.32)*fade;ctx.fillRect(0,0,W,H);
 glow(.48*W,.81*H,.72*H,'#5636b8',.16*depth);
 // Soft shafts of light refracted at the surface.
 ctx.save();ctx.transform(1,0,-.29+.035*sin(clock*.14),1,0,0);
 for(let i=0;i<11;i++){
  const x=(i*.138+.034*sin(i*3+clock*.13))*W,r=W*(.012+.045*(1+cos(i*47)));
  const beam=ctx.createLinearGradient(x-r,0,x+r,0),hue='#67ebff';
  beam.addColorStop(0,hue+'00');beam.addColorStop(.43,hue);beam.addColorStop(1,hue+'00');
  ctx.fillStyle=beam;ctx.globalAlpha=fade*(.036)*(.76+.23*sin(i*4+clock*.46));
  ctx.fillRect(x-r,0,2*r,H);
 }
 ctx.restore();

}
// Stay in the free water outside the actual reading column on wide displays.
let bank=0,lookAt=-20,goalX=0,goalY=0,lastMotion=-1,face=1,previousX=0,previousSide=0;

const clamp=(x,a,b)=>max(a,min(b,x));
function banks(){
 const bounds=document.querySelector('main')?.getBoundingClientRect();
 bank=bounds?max(0,min(bounds.left,W-bounds.right)):0;
 lookAt=-20;pointerX=pointerY=-500;
}
function noticePointer(e){
 if(paused||e.pointerType==='touch'||e.target.closest('button,a,dialog'))return;
 const x=e.clientX,y=e.clientY;
 if(Math.hypot(x-pointerX,y-pointerY)<6)return;
 pointerX=x;pointerY=y;
 if(clock-lastMotion<.065)return;
 lastMotion=clock;
}
function swimPath(unit){
 const wide=bank>=unit*44, pad=unit*18;
 const cycle=clock+4,pass=floor(cycle/17),u=mod(cycle,17)/17;
 const side=pass%2?1:-1;
 let x,y;
 if(wide){
  // Swim out of frame and enter from the opposite side, never crossing the text.
  const gate=smooth(0,.18,u)*(1-smooth(.82,1,u));
  const lane=pad+(bank-2*pad)*(.49-.36*cos(TAU*u)+.14*sin(4*PI*u+pass));
  const inset=-pad+(lane+pad)*gate;
  x=side<0?inset:W-inset;
  y=H*(.47+.25*sin(TAU*u+pass*2.1)+.08*sin(4*PI*u+.6));
 }else{
  x=W*(.5+(art?.32:small?.315:.46)*cos(clock*.23+(art?.75:small?0:PI)));
  y=H*((small&&!art?.61:.46)+.19*sin(clock*.42+.75)+.075*sin(clock*.81));
 }
 const low=wide?(side<0?pad:W-bank+pad):pad;
 const high=wide?(side<0?bank-pad:W-pad):W-pad;
 const curious=clock-lookAt;
 if(curious>8&&clock-lastMotion<.36&&(!wide||(u>.14&&u<.61))&&
    pointerX>=low-pad&&pointerX<=high+pad&&pointerY>0&&pointerY<H){
  lookAt=clock;
  goalX=clamp(pointerX+(pointerX>x?-1:1)*unit*21,low,high);
  goalY=clamp(pointerY+unit*6,unit*19,H-unit*27)
 }
 const age=clock-lookAt,interest=smooth(0,1.65,age)*(1-smooth(2.45,4.2,age));
 x+=(goalX-x)*interest;y+=(goalY-y)*interest;
 y+=unit*(2.3*sin(clock*1.8)+1.4*cos(clock*.76));
 if(wide&&previousSide!==side)face=-side;
 else if(interest>.88)face=pointerX>x?1:-1;
 else if(abs(x-previousX)>.32)face=x>previousX?1:-1;
 previousSide=side;previousX=x;
 return {x,y,interest}
}
function bloom(R){
 const margin=max(.055,(W-1140)/W*.25), drift=clock*.124;
 // Stagger the rises and contractions to keep a group visible at every depth.
 function swim(x,y,s,phase,tilt,palette,a){
  const sway=sin(drift+phase*2),lift=sin(drift*1.45+phase);
  jelly(x+.026*sway,y+.087*lift-.055*depth,s*R,phase,tilt+.075*sway,palette,a)
 }
 if(bank>=280){
  const edge=bank/W,span=min(R,bank*.68);
  const driftX=.038*sin(drift),lift=.05*sin(drift*1.5);
  jelly(edge*(.35+driftX),.37+lift,span*.52,2.45,-.24,1,.77);
  jelly(1-edge*(.43+driftX),.09-lift,span*.59,1.01,.21,0,.86);
  jelly(edge*.73,.13-lift,span*.265,4.69,-.16,2,.8);
  jelly(1-edge*.72,.74+lift,span*.31,3.54,.13,1,.74);
  jelly(edge*.65,.85-lift,span*.2,2.32,.19,0,.61);
  jelly(1-edge*.16,.57+lift,span*.15,5.8,-.17,2,.66);
 }else if(small){
  swim(.786,.084,.62,1.01,.2,0,.97);
  swim(.085,.49,.63,2.45,-.21,1,.75);
  swim(.85,.655,.45,4.69,.17,2,.83);
  swim(.27,.77,.26,3.2,-.18,0,.72);
 }else{
  swim(1-margin,.045,.56,1.01,.24,0,.87);
  swim(margin,.415,.47,2.45,-.26,1,.76);
  swim(.509,.221,.345,4.69,-.13,2,.87);
  swim(.725,.79,.37,3.54,.13,0,.68);
  swim(.478,.675,.19,2.32,.19,0,.63);
  swim(.946,.774,.155,5.8,-.17,1,.64);
 }
}

function measure(){
 depth=scrollY/max(1,root.scrollHeight-H);
  mask=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),range=document.createRange();
  while(walker.nextNode()){
   const n=walker.currentNode;
   if(!n.textContent.trim()||n.parentElement.closest('script,style,svg,dialog'))continue;
   range.selectNodeContents(n);
   for(const b of range.getClientRects())if(b.width&&b.bottom>-45&&b.top<H+45)mask.push(b)
  }
 dirty=false;
}
// The shoal cuts across the current in brief, staggered passes.
function shoal(){
 const time=mod(clock+8,39);
 if(time>25)return;
 const left=floor((clock+8)/39)%2;
 const head=(time/25)*(W+500)-165;
 for(let i=0;i<(small?6:10);i++){
  const [a,b,z,p]=motes[i+12],x=head-a*(small?120:245);
  const y=H*(art?.38:small?.7:.145)+(b-.5)*(small?60:116)+14*sin(x*.009+clock*.78+p);
  const tail=sin(clock*6+p*22)>.7?'|':'>';
  const glyphs=z>.48?tail+'<°>':tail+'°>';
  for(let j=0;j<glyphs.length;j++){
   const X=x+j*cw,ch=glyphs[j];
   const pos=left?W-X:X;
   if(bank>=280&&pos>bank&&pos<W-bank)continue;
   cell(pos,y,1,left?(ch==='>'?'<':ch==='<'?'>':ch):ch,j===2?'#fff2c4':'#82efed',.42+.42*z)
  }
 }
}
function plankton(){
 for(let i=0;i<(small?42:105);i++){
  const [a,b,z,p]=motes[i+75],phase=clock*(.55+z*.35)+p*TAU;
  let x=mod(a*W+19*cos(phase*.45)+wind*14,W),y=mod(b*H-clock*(2+z*6)+6*sin(phase),H);
  if(bank>=280&&i%4!==0)x=i%2?a*bank:W-a*bank;
  const pulse=(.5+.5*sin(phase))**5;
  const col=z>.82?'#afa2ff':'#5dffdf';
  if(pulse>.18)glow(x,y,7+z*9,col,.19*pulse);
  cell(x,y,.2,pulse>.87?'+':'·',col,.19+.78*pulse)
 }
}
// Tiny pixel diver. Independent fins, wings, air bubbles and blinking mask.
const suit=[
 '..vv........vv..',
 '..vpv......vpv..',
 '..vppvvvvvvppv..',
 '..vpllllllllpl..',
 '...lllbbbblll...',
 '..lyyyyyyyyyyl..',
 '..ycccccbycccy..',
 '..ycwwccbycwwy..',
 '..ycwkccbyckwy..',
 '..ycttttbyttty..',
 '...yyyyyyyyyy...',
 '....bbbsSbbb....',
 '...lblbssblbl...',
 '...lbybbbbbyl...',
 '....byyyyyyb....',
 '.....bbbbbb.....'
];
const swatches={v:'#7963bd',p:'#ed95bb',l:'#ac99ff',b:'#302961',y:'#ffbc57',c:'#3ca3cb',w:'#efffff',k:'#11163d',t:'#267396',s:'#91a7d4',S:'#e1efff'};
function diver(){
 const unit=small?2:art||bank>=600?4:W>1200?3:2;
 const {x,y,interest}=swimPath(unit);
 let opacity=art?1:.98;
 if(!art)for(const b of mask){
  const gap=max(b.left-x,x-b.right,b.top-y,y-b.bottom);
  opacity=min(opacity,.07+.91*smooth(0,unit*10,gap))
 }
 if(opacity<.1)return;
 glow(x,y,unit*22,'#53c7ff',.17*opacity);
 ctx.save();ctx.globalAlpha=opacity;
 ctx.translate(Math.round(x),Math.round(y));ctx.scale(unit*face,unit);
 ctx.rotate(.11*sin(clock*1.7)-interest*.22);
 function box(x,y,w,h,k){ctx.fillStyle=swatches[k];ctx.fillRect(x,y,w,h)}
 const beat=sin(clock*2.55+2*interest);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  for(let j=0;j<10;j++){
   const wave=side===1?interest*sin(clock*10)*j*.36:0;
   const Y=Math.round(wave+3-j*.57+beat*j*.34+abs(j-6)*.5);
   const length=7-floor(j*.42)-(j%4===2?2:0);
   box(5+j,Y,1,length,'v');box(5+j,Y,1,1,'l')
  }
  const kick=Math.round(beat*side);
  box(1,7,2,2+kick,'v');box(1,9+kick,4,1,'y');box(3,10+kick,3,1,'y');
  ctx.restore()
 }
 box(-7,2,4,6,'s');box(-7,3,4,1,'y');
 box(-6,4,7,1,'k');box(-6,2,1,3,'k');
 suit.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(k!=='.')box(i-8,j-8,1,1,mod(clock,5.6)>5.38&&(k==='k'||k==='w')?'t':k)
 }));
 if(interest>.83){
  box(9,-15,1,3,'y');box(9,-11,1,1,'y')
 }
 ctx.strokeStyle='#b8f8ff' ;ctx.lineWidth=.42;
 for(let i=0;i<5;i++){
  const h=mod(clock*.24+i*.2,1);
  ctx.globalAlpha=opacity*(1-h);
  ctx.beginPath();ctx.arc(8+sin(h*12+i)*1.6,-1-24*h,.58+1.05*h,0,TAU);ctx.stroke()
 }
 ctx.restore()
}

function draw(){
 wind+=(mouse-wind)*.065;
 if(!art&&dirty)measure();
 ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
 if(art){ctx.fillStyle='#040919';ctx.fillRect(0,0,W,H)}
 water();plankton();shoal();
 glow(.32*W,-.22*H,max(W,H)*.91,'#09537a',art?.39:.14);
 glow(.91*W,H,max(W,H)*.68,'#362578',art?.31:.1);
 for(const [a,b,z,p] of motes.slice(0,min(360,W*H/3100))){
  cell(mod(a*W+16*sin(clock*.22+p*32),W),mod(b*H-clock*(2+7*z),H),-1,z>.953?'+':z>.78?'o':'.','#9bdfff',.15+.4*z*(.6+.4*sin(clock*.68+10*p)));
 }
 const R=min(W*.24,H*.39,470);
 if(art){
  jelly(small?.45:.49,small?.224:.134,small?R*1.38:R*.86,1.01,-.20,0,1);
  jelly(.145,small?.55:.34,R*.49,2.23,.30,1,.8);
  jelly(.855,.10,R*.40,5.8,.25,2,.78);
  jelly(.82,.71,R*(small?.51:.315),3.21,-.25,1,.54);
  if(!small)jelly(.37,.77,R*.21,1.6,.07,0,.45);
 }else bloom(R);
 for(const n of active){
  const [,glyph,color,opacity]=grid[n],x=(n%cols+.5)*cw,y=(floor(n/cols)+.54)*ch;
  let light=opacity;
  if(!art){
   let nearest=60;
   for(const b of mask)nearest=min(nearest,max(0,b.left-x,x-b.right,b.top-y,y-b.bottom));
   light*=.105+.895*smooth(0,small?14:26,nearest);
  }
  ctx.globalAlpha=min(1,light);ctx.fillStyle=color;ctx.fillText(glyph,x,y);
  grid[n]=null;
 }
 active.length=0;
 diver();
}
function frame(now){
 if(!last)last=now;
 if(now-last>=1000/24){clock+=min(.085,(now-last)*.001);last=now;draw()}
 raf=requestAnimationFrame(frame);
}
function reset(){
 cancelAnimationFrame(raf);last=0;draw();
 if(!paused&&!document.hidden)raf=requestAnimationFrame(frame);
 if(!btn)return;
 btn.textContent=paused?'Play':'Pause';btn.setAttribute('aria-label',btn.textContent+' jellyfish animation');
}
if(btn)btn.onclick=()=>{paused=!paused;reset()};
addEventListener('pointermove',e=>{mouse=2*e.clientX/W-1},{passive:true});
addEventListener('resize',()=>{resize();reset()});
addEventListener('scroll',()=>{dirty=true;if(paused)draw()},{passive:true});
document.addEventListener('visibilitychange',reset);
reduce.addEventListener('change',()=>{paused=reduce.matches;reset()});

if(!art)new ResizeObserver(()=>{dirty=true;if(paused)draw()}).observe(document.body);
addEventListener('pointermove',noticePointer,{passive:true});
resize();reset();document.fonts.ready.then(()=>{dirty=true;reset()});
})();
