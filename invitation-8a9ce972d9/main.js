(() => {
'use strict';
const $ = (s,el=document)=>el.querySelector(s);
const all = (s,el=document)=>Array.from(el.querySelectorAll(s));
const assetQuery = new URL(document.currentScript.src).search;
const info = [
  {room:'洋馆藏书室',title:'想找的那只，在哪儿遇见？',lead:'按名称、编号、属性或招式查图鉴。看看它在哪一章出没、怎么进化，再对照自己的收集进度。',
   tips:['按持有情况筛选，也能同时查多个招式。','按进化家族找出还缺哪些异色。','在强度榜搜招式，筛出能学会它的精灵。'],
   views:[['图鉴大全','dex'],['异色收集','families'],['技能强度榜','moves']]},
  {room:'星象观测室',title:'今天的团战，值得重抽吗？',lead:'一眼看完各地区的异色首领。对照你的追闪目标和收藏，比较当前与预计重抽的两只。两只都有了，再看谁更抢手。',
   tips:['对比不吃果和使用金色蔓莓果各需多少球。','把团战加入捕获顺序，快到神兽命中时提醒切换。','规划挑战阵容，也能查看路闪候选章节。'],
   views:[['每日团战','daily'],['神兽捕捉','catch'],['阵容分析','teams'],['路闪预测','road']]},
  {room:'星象观测室',title:'蛋快孵好了吗？',lead:'打开培育屋，先看每个蛋巢还要等多久。切到「寄放与模拟」，查看辅助效果、百变怪专用位和亲代，试试下一颗蛋会有什么不同。',
   tips:['按类别和转生阶级查看辅助效果。','在独立的基拉祈许愿页预览未来 10 次奖励。','根据队伍进度和资源，规划培养顺序。'],
   views:[['孵化进度','nest'],['寄放模拟','helpers'],['基拉祈许愿','wish'],['养成总览','growth']]},
  {room:'洋馆拍卖厅',title:'什么时候交换更合适？',lead:'按本地时间查看交换大厅的热度，比较不同时段的交换速度，挑一个适合挂牌的时间。',
   tips:['看当前热度和下一次变化时间。','双向对比，看看双方的伙伴有多抢手。','选好交换伙伴和想要的伙伴，再做试算。'],
   views:[['时刻表','hours'],['抢手度','demand'],['交易试算','exchange']]},
  {room:'自动化',title:'想刷石头，还是蹲路闪？',lead:'从预测结果加入任务。刷石头时，洋馆会核对天气和同行成员。蹲路闪时，会在切章后核对目标地图。',
   tips:['MEGA 石刷取和路闪蹲点分开运行，避免切错章节。','给自动补果设定保留量，避免用光库存。','按需开启桌面通知，及时查看任务结果。'],
   views:[['任务列表','tasks'],['自动补果','berries'],['桌面通知','reminders']]}
];
const tabset=$('.switchboard'), tabs=all('button',tabset), screen=$('#screen'), box=$('#lightbox');
const stories=$('.stories'), template=$('.story'), large=$('img',box);
let active=0;
const chosen=info.map(()=>0);
template.remove();
// Keep every copy block in the same grid tracks so line wrapping never shifts the examples.
const panels=info.map((item,i)=>{
  const panel=template.cloneNode(true),examples=$('.examples',panel);
  panel.inert=i!==0;
  $('.room span',panel).textContent=item.room;
  $('h3',panel).textContent=item.title;
  $('p',panel).textContent=item.lead;
  all('li',panel).forEach((li,n)=>li.textContent=item.tips[n]);
  item.views.forEach(([label],j)=>{
    const b=document.createElement('button');
    b.textContent=label; b.onclick=()=>view(j); examples.append(b);
  });
  stories.append(panel);
  return panel;
});
function view(j){
  chosen[active]=j;
  const [label,file]=info[active].views[j];
  const name=document.documentElement.dataset.theme==='day'?'day':'night';
  const src=name+'-'+file+'.webp'+assetQuery;
  if(screen.getAttribute('src')!==src)screen.src=src;
  screen.alt=label+' · 洋馆插件示例界面';
  $('#screenName').textContent=label;
  $('.enlarge').setAttribute('aria-label','放大'+label+'界面');
  all('.examples button',panels[active]).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===j)));
  if(box.open)showPhoto();
}
function activate(i,focus=false){
  active=i;
  tabs.forEach((b,n)=>{b.id='feature'+n;b.tabIndex=i===n?0:-1;b.setAttribute('aria-selected',String(n===i))});
  $('#demo').setAttribute('aria-labelledby',tabs[i].id);
  if(focus)tabs[i].focus();
  panels.forEach((panel,n)=>panel.inert=n!==i);
  view(chosen[i]);
}
tabs.forEach((b,i)=>b.onclick=()=>activate(i));
tabset.onkeydown=e=>{
  const n=tabs.indexOf(e.target), N=tabs.length;
  const i={Home:0,End:N-1,ArrowLeft:(n+N-1)%N,ArrowRight:(n+1)%N}[e.key];
  if(i!=null){e.preventDefault();activate(i,true)}
};
activate(0);
new MutationObserver(()=>view(chosen[active])).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function showPhoto(){
  large.src=screen.src;large.alt=screen.alt;
  $('#photoTitle').textContent=$('#screenName').textContent+' · '+(chosen[active]+1)+' / '+info[active].views.length;
}
function move(direction){
  const length=info[active].views.length;
  view((chosen[active]+direction+length)%length);
}
$('.enlarge').onclick=()=>{showPhoto();box.showModal()};
$('#dismiss').onclick=()=>box.close();
$('#previous').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
box.onclick=e=>{if(e.target===box)box.close()};
box.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}};
let start;
large.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
large.ontouchend=e=>{
  const end=e.changedTouches[0];
  if(!start||e.touches.length)return;
  const dx=end.clientX-start.clientX;
  if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY))move(dx<0?1:-1);
  start=null;
};
const menu=$('#toggle'),header=$('header');
function expand(active){
  header.classList.toggle('open',active);
  menu.setAttribute('aria-expanded',active);
  menu.setAttribute('aria-label',active?'收起导航':'展开导航');
  $('use',menu).setAttribute('href',active?'#close':'#menu');
}
menu.onclick=()=>{
  const open=!header.classList.contains('open');
  expand(open);
  if(open)$('nav a[aria-current]').focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(header.classList.contains('open')&&!menu.contains(e.target))expand(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){expand(false);menu.focus()}});
const links=all('nav a'),sections=links.map(a=>$(a.hash));
function updateNav(){
  header.classList.toggle('solid',scrollY>20);
  const cutoff=header.offsetHeight+innerHeight*.22;
  let selected=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<cutoff)selected=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-6)selected=sections.length-1;
  links.forEach((a,i)=>{
    if(i===selected){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});
addEventListener('resize',()=>{updateNav();if(innerWidth>960)expand(false)});
updateNav();
function guide(mode){
  const upgrade=mode==='upgrade';
  $('#firstInstall').hidden=upgrade;
  $('#upgradeGuide').hidden=!upgrade;
  all('[data-guide]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guide===mode)));
}
all('[data-guide]').forEach(b=>b.onclick=()=>{
  guide(b.dataset.guide);
  history.replaceState(null,'','#'+b.dataset.guide);
});
function route(hash){
  if(hash==='#install'||hash==='#installer'||hash==='#upgrade'){
    guide(hash==='#upgrade'?'upgrade':'install');
    if(hash==='#upgrade')$('[data-guide=upgrade]').focus({preventScroll:true});
    $('#install').scrollIntoView();
  }else if(hash==='#nest'||hash==='#wish'||hash==='#helpers'){
    chosen[2]=info[2].views.findIndex(([,key])=>'#'+key===hash);activate(2);tabs[2].focus({preventScroll:true});
    $('#features').scrollIntoView();
  }else if(hash==='#catch'||hash==='#daily'){
    chosen[1]=info[1].views.findIndex(([,key])=>'#'+key===hash);activate(1);tabs[1].focus({preventScroll:true});
    $('#features').scrollIntoView();
  }
}
addEventListener('hashchange',()=>route(location.hash));
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
  if(a.hash===location.hash)route(a.hash);
}));
route(location.hash);

let timer;
const label=$('#copyAddress span'),help=$('#helpCopy');
function selectBrowser(edge){
  clearTimeout(timer);label.textContent='复制';help.textContent='';
  $('#which').textContent=edge?'Edge':'Chrome';
  $('#address').textContent=(edge?'edge':'chrome')+'://extensions/';
  $('#loadAction').textContent=edge?'加载解压缩的扩展':'加载已解压的扩展程序';
  all('[data-client]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.client===$('#which').textContent)));
}
all('[data-client]').forEach(b=>b.onclick=()=>selectBrowser(b.dataset.client==='Edge'));
selectBrowser(/Edg\//.test(navigator.userAgent));
$('#copyAddress').onclick=async()=>{
  const addr=$('#address'),v=addr.textContent;clearTimeout(timer);
  let ok=false;
  try{await navigator.clipboard.writeText(v);ok=true}catch{
    const range=document.createRange(); range.selectNodeContents(addr);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    try{ok=document.execCommand('copy')}catch{}
    if(ok)sel.removeAllRanges();
  }
  if(v!==addr.textContent)return;
  help.textContent=ok?'地址已复制，请在浏览器地址栏粘贴。':'请选中上面的地址并手动复制。';
  label.textContent=ok?'已复制':'复制';
  timer=setTimeout(()=>{help.textContent='';label.textContent='复制'},3500);
};
// Only numeric versions on the same release path may replace the bundled download.
async function version(){
  const timer=new AbortController(),stop=setTimeout(()=>timer.abort(),4500);
  try{
    const res=await fetch('https://rubick952.github.io/rubick-manor/version.json',{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:timer.signal});
    if(!res.ok)return;
    const v=(await res.json()).version;
    if(typeof v!=='string'||!/^\d{1,5}(\.\d{1,5}){2,3}$/.test(v))return;
    const parts=value=>value.split('.').map(Number).concat(0).slice(0,4);
    const current=parts($('[data-version]').textContent.trim().slice(1)), nums=parts(v);
    const diff=nums.findIndex((n,i)=>n!==current[i]);
    if(diff<0 || nums[diff]<current[diff])return;
    const tag='v'+v,base='https://github.com/rubick952/rubick-manor/releases/';
    all('[data-download]').forEach(a=>a.href=base+'download/'+tag+'/Rubick-Manor-'+tag+'.zip');
    all('[data-version]').forEach(a=>a.textContent=tag);
    const release=document.createElement('article'),num=document.createElement('div'),block=document.createElement('div'),a=document.createElement('a');
    num.textContent=tag;a.href=base+'tag/'+tag;a.textContent='在 GitHub 查看本次更新说明';a.target='_blank';a.rel='noopener';a.style.color='var(--key)';
    block.append(a);release.append(num,block);$('.changes').prepend(release);
  }catch{}finally{clearTimeout(stop)}
}
version();
})();
