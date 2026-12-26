'use strict';
const one = (selector, scope=document) => scope.querySelector(selector);
const all = (selector, scope=document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const toast = one('.toast');
let toastTimer;
function notify(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);
}

const toggle = one('#theme');
function theme() {
  const night = root.dataset.sky==='night';
  one('use',toggle).setAttribute('href', night?'#sun':'#moon');
  toggle.title=night?'Switch to day':'Switch to night';
  toggle.setAttribute('aria-label',toggle.title);
  one('meta[name="theme-color"]').content=night?'#071126':'#eef8ff';
}
theme();
toggle.addEventListener('click',()=>{
  root.dataset.sky=root.dataset.sky==='night'?'day':'night';
  theme();
  try {localStorage.setItem('archit.sky',root.dataset.sky)} catch {}
});

const music=one('#music'),sound=one('#sound');
music.volume=.38;
function updateMusic(){
  sound.setAttribute('aria-pressed',String(!music.paused));
  sound.setAttribute('aria-label',music.paused?'Play music':'Pause music');
  one('#sound-label').textContent=music.paused?'Sound off':'Sound on';
}
sound.addEventListener('click',async()=>{
  if(!music.paused){music.pause();return}
  try{await music.play()}catch(e){if(e.name!=='AbortError') notify('Audio unavailable. Try again later.')}
});
music.addEventListener('play',updateMusic);
music.addEventListener('pause',updateMusic);
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause()});

const nav=one('nav'),menu=one('.burger'),navItems=all('nav a'),header=one('header');
function setMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');setMenu(open);if(open)navItems[0].focus({preventScroll:true})});
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('focusin',e=>{if(!header.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
const sections=navItems.map(a=>one(a.hash));
let last=-1;
function positionNav(){
  header.classList.toggle('compact',scrollY>32);
  const active=scrollY+innerHeight>root.scrollHeight-5 ? sections.length-1 : Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.36));
  if(active===last)return;
  last=active;
  navItems.forEach((a,i)=> i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
positionNav();
window.addEventListener('scroll',positionNav,{passive:true});
window.addEventListener('resize',()=>{setMenu(false);positionNav()});
window.addEventListener('pageshow',positionNav);
const scene=one('.scene'),hero=one('.hero');
hero.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse')return;
  const box=hero.getBoundingClientRect();
  scene.style.setProperty('--x', ((e.clientX/box.width-.5)*-14)+'px');
  scene.style.setProperty('--y', (((e.clientY-box.top)/box.height-.5)*-9)+'px');
});
hero.addEventListener('pointerleave',()=>{scene.style.removeProperty('--x');scene.style.removeProperty('--y')});
for(let i=0;i<25;i++){
  const dot=document.createElement('i');
  dot.style.cssText='--dot:'+(1+i%3)+'px;--delay:-'+(i%9*1.1)+'s;--speed:'+(6+i%6)+'s;left:'+(35+Math.random()*65)+'%;top:'+(5+Math.random()*95)+'%';
  one('.dust').append(dot);
}
const clock = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true});
function time(){one('time').textContent=clock.format(new Date())}
time(); setInterval(time,10000);
const copy=one('.copy');
copy.addEventListener('click',async()=>{
  const email=one('.email-group a');
  try{
    await navigator.clipboard.writeText(email.textContent);
    one('use',copy).setAttribute('href','#tick');
    notify('Email copied');
    setTimeout(()=>one('use',copy).setAttribute('href','#copy'),2000)
  }catch{
    const range=document.createRange();range.selectNodeContents(email);
    const selected=window.getSelection();selected.removeAllRanges();selected.addRange(range);
    notify('Select Copy to save the address');
  }
});

const projects={
  repo:{
    name:'RepoPulse',path:'RepoPulse',live:'https://repo-pulse-psi.vercel.app/',
    tech:['React','Tailwind CSS','Node.js','Express','GitHub REST API'],
    description:'RepoPulse brings commits, pull requests and contributors into a single dashboard. I connected the React views to the GitHub API through Express so you can go from a repository URL to an individual commit or contributor profile.',
    show(container){
      container.innerHTML='<div class="analytics demo"><div class="demo-top"><div class="demo-switch"><button aria-pressed="true">Commits</button><button aria-pressed="false">Pull requests</button></div><span class="demo-note">Sample week</span></div><div class="graph"></div></div>';
      const chart=one('.graph',container);
      const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
      labels.forEach(day=>chart.insertAdjacentHTML('beforeend','<span><b></b><i></i><small>'+day+'</small></span>'));
      function draw(i){
        const set=[[12,24,17,31,28,9,5],[3,5,7,6,11,4,2]][i];
        all('.demo-switch button',container).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
        all('.graph span',container).forEach((bar,index)=>{
          one('b',bar).textContent=set[index];
          one('i',bar).style.height=(set[index]/32*66)+'%';
        })
      }
      all('.demo-switch button',container).forEach((b,i)=>b.onclick=()=>draw(i));draw(0);
    }
  },
  study:{
    name:'StudyBuddy',path:'STUDYBUDDY',
    tech:['JavaScript','HTML','CSS','Express','MongoDB'],
    description:'A shared library for class notes. Students can search for resources and keep their saved and liked materials together. I built the library interface and an Express API for user profiles and study resources.',
    show(container){
      container.innerHTML='<div class="library demo"><div class="demo-top"><strong>My library</strong><span class="demo-note">Sample resources</span></div><input type="search" placeholder="Search notes by title or subject" aria-label="Search sample notes"><ul aria-live="polite"></ul></div>';
      const notes=[['Sorting algorithms','Algorithms'],['SQL joins','Databases'],['Linear regression','ML']];
      const input=one('input',container);
      function filter(){
        const results=notes.filter(row=>row.join(' ').toLowerCase().includes(input.value.trim().toLowerCase()));
        one('ul',container).innerHTML=results.map(([title,subject])=>'<li>'+title+'<small>'+subject+'</small></li>').join('')||'<li>No matches. Try “SQL”.</li>';
      }
      input.addEventListener('input',filter);filter();
    }
  },
  calc:{
    name:'CalCeesIt',path:'CALSEES-IT',live:'https://calsees-it.vercel.app/',
    tech:['HTML','CSS','JavaScript'],
    description:'A web calculator with a responsive keypad. I built it to practice handling input and updating the display as people type. Try a calculation here or open the full app for expressions with parentheses.',
    show(container){
      container.innerHTML='<div class="calculator demo"><div class="pad"><output aria-label="Calculator display">0</output></div></div>';
      const keypad=one('.pad',container),display=one('output',keypad);
      let value='0',stored=null,operator=null,start=true;
      const operation={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b};
      function clearAll(){stored=null;value='0';operator=null;start=true}
      function press(key){
        if(value==='Error')clearAll();
        if(key==='AC')clearAll();
        else if(key==='Del'){value=start?'0':value.slice(0,-1)||'0';if(value==='-')value='0'}
        else if(key==='±'){if(Number(value)!==0)value=String(-Number(value))}
        else if(key==='.'||/^\d$/.test(key)){
          if(start){value='0';start=false}
          if(key==='.'&&!value.includes('.'))value+='.';
          else if(key!=='.'&&value.length<12)value=value==='0'?key:value+key;
        }else{
          if(operator&&!start){
            const answer=operation[operator](stored,Number(value));
            value=Number.isFinite(answer)?String(Number(answer.toPrecision(11))):'Error';
          }
          operator=key==='='?null:key;
          stored=operator?Number(value):null;start=true;
        }
        display.textContent=value;display.style.fontSize=value.length>12?'1.1rem':'';
        all('.op',keypad).forEach(b=>b.style.background=b.textContent===operator?'#231465':'');
      }
      ['AC','Del','±','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='].forEach(key=>{
        const button=document.createElement('button');button.textContent=key;
        if(key in operation||key==='=')button.className='op';
        if(key==='0')button.className='double';
        button.onclick=()=>press(key);keypad.append(button)
      });
      detail.onkeydown=e=>{
        if(e.ctrlKey||e.metaKey||e.altKey)return;
        const key=({'/':'÷','*':'×','-':'−','Backspace':'Del','Delete':'AC'})[e.key]||e.key;
        if(/^[0-9.+×÷−=]$/.test(key)||key==='AC'||key==='Del'){e.preventDefault();press(key)}
      };
    }
  }
};
[4,3,8,7,11,6,9,13,7,6,11,14,8,5,7,12,10,14,16,10,13].forEach(v=>{
  const bar=document.createElement('i');bar.style.height=100*v/16+'%';one('.mini-chart').append(bar)
});
for(const k of '789÷456×123−0.=+'){
  const key=document.createElement('i');key.textContent=k;one('.keys').append(key)
}
const detail=one('#detail');
all('.project').forEach(card=>card.addEventListener('click',()=>{
  const p=projects[card.dataset.project];
  one('#detail-title').textContent=p.name;
  one('#project-desc').textContent=p.description;
  one('#project-stack').innerHTML=p.tech.map(t=>'<span>'+t+'</span>').join('');
  one('#live').hidden=!p.live;
  if(p.live)one('#live').href=p.live;else one('#live').removeAttribute('href');
  one('#repo').href='https://github.com/scrolllord017/'+p.path;
  p.show(one('#sandbox'));detail.showModal();detail.scrollTop=0;
}));
one('.close').addEventListener('click',()=>detail.close());
detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
detail.addEventListener('close',()=>{detail.onkeydown=null;one('#sandbox').replaceChildren()});
