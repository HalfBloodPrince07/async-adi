const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* dark and light */
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)'),dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
const lab=()=>{$('#theme').textContent=dark()?'Light':'Dark';$('#theme').setAttribute('aria-label','Switch to '+(dark()?'light':'dark')+' mode')};
try{const t=localStorage.getItem('adi-theme');if(t)root.dataset.theme=t}catch(e){}
$('#theme').onclick=()=>{const t=dark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('adi-theme',t)}catch(e){}lab()};
const themeWatch=new MutationObserver(lab);themeWatch.observe(root,{attributes:true,attributeFilter:['data-theme']});mq.addEventListener('change',lab);lab();

/* Python colours */
const RX=/("""[\s\S]*?"""|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*')|(#[^\n]*)|\b(import|from|as|def|return|for|in|if|not|or|and|else|while|with|try|except|finally|raise|yield|async|await|class|global|lambda|is|None|True|False)\b|\b(\d[\d_.]*)\b|\b([A-Za-z_]\w*)(?=\()/g;
const py=t=>{let o='',i=0;for(const m of t.matchAll(RX)){o+=esc(t.slice(i,m.index))+`<span class="${m[1]?'s':m[2]?'c':m[3]?'k':m[4]?'n':'f'}">${esc(m[0])}</span>`;i=m.index+m[0].length}return o+esc(t.slice(i))};
$$('code.py').forEach(c=>{c.innerHTML=py(c.textContent)});

/* file tabs */
$$('.files').forEach(b=>{const t=[...b.querySelectorAll('[role=tab]')],p=[...b.querySelectorAll('[role=tabpanel]')];
const show=i=>t.forEach((x,j)=>{x.setAttribute('aria-selected',i===j);x.tabIndex=i===j?0:-1;p[j].hidden=i!==j});
t.forEach((x,i)=>{x.onclick=()=>show(i);x.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const j=(i+d+t.length)%t.length;show(j);t[j].focus()}}})});

/* copy buttons */
const copy=async(b,t)=>{const was=b.dataset.was??=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch(e){b.textContent="Couldn't copy"}setTimeout(()=>{b.textContent=was},1600)};
document.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;
copy(b,b.dataset.copy?JSON.parse($('#'+b.dataset.copy).textContent):b.closest('.code').querySelector('pre').textContent)});
