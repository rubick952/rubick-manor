(() => {
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,sky=$('#weather'),ctx=sky.getContext('2d'),
      scene=$('.vista'),theme=$('#theme'),motion=$('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,rand=Math.random;
let W,H,D,playing=!reduce.matches,inView=true,light=false,loop=0,since=0,prev=0,t=1,burst=[];
try{if(localStorage.rmMotion==='pause')playing=false}catch{}
const motes=Array.from({length:108},()=>({x:rand(),y:rand(),s:rand(),a:rand()*TAU,p:rand()*TAU}));
const petals=Array.from({length:38},()=>({x:.36+rand()*.89,y:rand(),s:rand(),phase:rand()*TAU}));
function glint(x,y,r,alpha,c){
  ctx.globalAlpha=alpha;ctx.fillStyle=c;
  ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r*.2,y-r*.18);ctx.lineTo(x,y-r*1.3);ctx.lineTo(x+r*.2,y-r*.18);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.2,y+r*.18);ctx.lineTo(x,y+r*1.3);ctx.lineTo(x-r*.2,y+r*.18);ctx.fill();
}
function glow(x,y,r,color,a){
  let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
  ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function weather(){
  ctx.clearRect(0,0,W,H);
  const unit=Math.max(.7,Math.min(1.4,W/1420)), small=innerWidth<741;
  if(!light){
    ctx.globalCompositeOperation='lighter';
    const left=innerWidth>960 ? .507 : .6+(.507-.6)*H*2.147/W,right=innerWidth>960 ? .813 : .6+(.813-.6)*H*2.147/W;
    for(const [x,y,s,k] of [[small ? .507 : left,.644,.051,7],[small ? .813 : right,.644,.055,5],[.756,.516,.034,10]]){
      glow(x*W,y*H,s*W,'#ff913a',.31+.09*sin(t*k)+.055*cos(t*(k+5)));
    }
    glow(.597*W,.198*H,.083*W,'#fff2d1',.13+.063*sin(t*1.6));
    // A comet with a bright head and a tapering tail.
    for(let i=0;i<2;i++){
      const progress=((t+5.4*i+1.1)%12.7)/1.38;
      if(progress>1)continue;
      const x=W*(.53+i*.1-progress*.19),y=H*(.054+i*.014+.23*progress);
      const line=ctx.createLinearGradient(x,y,x+W*.072,y-H*.087);
      line.addColorStop(0,'#fffef3');line.addColorStop(1,'#d2bfff00');
      ctx.lineWidth=1.6*unit;ctx.strokeStyle=line;ctx.globalAlpha=sin(progress*Math.PI)*.84;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.072*W,y-.087*H);ctx.stroke();glint(x,y,3.9*unit,sin(progress*Math.PI),'#fff8db');
    }
    ctx.globalCompositeOperation='source-over';
  }
  for(const m of motes){
    let x=m.x*W,y=m.y*H;
    if(m.y<.44){
      if(light||m.x>.66)continue;
      glint(x,y,(1.2+m.s*4)*unit,.16+.84*Math.pow(.5+.5*sin(t*(1.3+m.s*1.7)+m.p),3),m.s>.67?'#ffe7ac':'#e4e0ff');
    }else{
      if(!small&&m.x<.4&&m.y<.77)continue;
      x+=unit*(sin(t*.65+m.a)*21+sin(t*.95+m.p)*6);
      y+=unit*(cos(t*.61+m.p)*17+cos(t*.97+m.a)*7);
      const a=.1+.87*Math.pow(.5+.5*sin(m.a+t*(1.2+m.s)),2);
      glow(x,y,(5+m.s*8)*unit,'#ffb538',a*.52);
      const r=(1.4+m.s*2.9)*unit;
      ctx.fillStyle=light?'#fffef0':'#ffe39e';ctx.globalAlpha=a;ctx.fillRect(x-r/2,y-r/2,r,r);
    }
  }
  // Each petal has its own fall speed, sway and rotation.
  for(const p of petals){
    const phase=(p.y+t*(.041+.038*p.s))%1;
    let x=(p.x-phase*.26+.023*cos(phase*10+p.phase)+.009*sin(t*1.4+p.phase))*W;
    let y=phase*H, r=(2.1+p.s*4.2)*unit;
    if(x>W+10||(!small&&x<W*.39&&phase<.72)||x<0)continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+sin(t*.82+p.phase)*1.32+phase*2);
    ctx.scale(.28+.72*Math.abs(sin(phase*14+p.phase)),1);
    ctx.globalAlpha=(.53+p.s*.38)*Math.min(1,phase*8,(1-phase)*7);
    ctx.fillStyle=light?'#ff94b9':'#bc83fc';
    ctx.fillRect(-r*.56,-r*.65,r*1.16,r*1.22);ctx.fillRect(-r*.32,-r,r*.67,r*1.86);
    ctx.fillStyle=light?'#fff2ef':'#edc0ff';ctx.fillRect(-r*.32,-r,r*.65,r*.68);ctx.restore();
  }
  burst=burst.filter(b=>t-b.born<1.2);
  for(const b of burst){
    const d=t-b.born;glint(b.x+b.dx*d,b.y+b.dy*d+62*d*d,5*(1-d*.49),1-d/1.2,b.color);
  }
  ctx.globalAlpha=1;
}
// The same visit lasts across both themes. Each pair shares the shiny roll.
const rare=rand()<.10,tea=rand()<.5?[0,1]:[2,3];
const names=['来悲茶','怖思壶','斯魔茶','来悲粗茶','鬼斯','鬼斯通','耿鬼'];
// Opaque bounds in the extension's unmodified 192px sprites.
const bounds=[[56,68,78,56],[32,34,128,122],[38,48,116,96],[58,34,76,124],[32,42,130,110],[32,42,122,96],[34,40,116,112]];
let visitors=[];
function setPartners(){
  burst=[];
  visitors=(light?tea:[4,5,6]).map(id=>{
    const button=document.createElement('button'),img=new Image();
    const [x,y,w,h]=bounds[id];
    const location=id===5?' east':id%2===0&&id!==6?' little':'';
    button.className='visitor'+location+(rare?' shiny':'');
    button.dataset.id=id;
    button.title='和'+(rare?'异色':'')+names[id]+'打招呼';
    button.setAttribute('aria-label',button.title);
    button.style.aspectRatio=w+' / '+h;
    img.alt='';img.draggable=false;
    img.style.width=19200/w+'%';
    img.style.left=(96-x)*100/w+'%';
    img.style.top=(96-y)*100/h+'%';
    img.src='pal'+id+(rare?'s':'')+'.png';
    button.append(img);
    const a={button,id,start:-2};
    button.onclick=()=>{
      if(!playing){
        button.classList.add('greeting');
        setTimeout(()=>button.classList.remove('greeting'),650);
        return;
      }
      a.start=t;
      const frame=scene.getBoundingClientRect(),r=button.getBoundingClientRect();
      for(let i=0;i<14;i++){
        const angle=i/14*TAU,speed=r.width*(.65+.88*rand());
        burst.push({x:r.left+r.width*.5-frame.left,y:r.top+r.height*.56-frame.top,born:t,dx:speed*cos(angle),dy:speed*sin(angle)-42,color:['#ffd37a','#ffb4dc','#f8f4ff'][i%3]});
      }
      burst=burst.slice(-60);
    };
    return a;
  });
  $('.partners').replaceChildren(...visitors.map(a=>a.button));
}
function draw(){
  weather();
  for(const {id,button,start} of visitors){
    const jump=sin(Math.min(1,t-start)*Math.PI);
    const x=sin(t*.79+id*2.4)*Math.min(W*.006,10);
    const y=(sin(t*1.58+id*1.9)-jump*2.6)*Math.min(H*.014,11);
    const angle=sin(t*1.18+id)*3+jump*sin((t-start)*9)*14;
    button.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+angle.toFixed(1)+'deg)';
  }
}
function resize(){
  W=scene.clientWidth;H=scene.clientHeight;D=Math.min(devicePixelRatio,1.4);
  sky.width=Math.floor(W*D);sky.height=Math.floor(H*D);ctx.setTransform(D,0,0,D,0,0);draw();
}
function tick(ms){
  loop=requestAnimationFrame(tick);
  if(ms-since<31)return;
  t+=prev?Math.min(.09,(ms-prev)/1000):0;prev=ms;since=ms;draw();
}
function sync(){
  if(loop)cancelAnimationFrame(loop);loop=0;prev=0;
  if(playing&&inView&&!document.hidden)loop=requestAnimationFrame(tick);
  root.toggleAttribute('data-static',!playing);
  motion.title=playing?'暂停动画':'播放动画';
  motion.setAttribute('aria-label',motion.title);
  motion.firstElementChild.firstElementChild.setAttribute('href',playing?'#pause':'#play');
}
function setTheme(isLight){
  light=isLight;root.dataset.theme=light?'day':'night';
  setPartners();
  theme.title=light?'切换至午夜洋馆':'切换至庭院茶会';theme.setAttribute('aria-label',theme.title);
  $('meta[name="theme-color"]').content=light?'#faf9f1':'#100f23';draw();
}
motion.onclick=()=>{playing=!playing;sync();try{localStorage.rmMotion=playing?'play':'pause'}catch{}};
theme.onclick=()=>{setTheme(!light);try{localStorage.rmGarden=root.dataset.theme}catch{}};
reduce.addEventListener('change',e=>{playing=!e.matches;sync()});
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()}).observe($('.hero'));
new ResizeObserver(resize).observe(scene);
resize();setTheme(root.dataset.theme==='day');sync();
})();
