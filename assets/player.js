/* the video loads only when someone presses play; chapters jump inside it */
{
const p=$('.player[data-id]');
if(p){const go=t=>{const f=document.createElement('iframe');
f.src=`https://www.youtube-nocookie.com/embed/${p.dataset.id}?autoplay=1&start=${t}`;f.title=p.dataset.title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
p.replaceChildren(f)};
const plain=e=>!(e.ctrlKey||e.metaKey||e.shiftKey||e.button);
p.addEventListener('click',e=>{if(e.target.closest('a')&&plain(e)){e.preventDefault();go(0)}});
$$('.chapters a').forEach(a=>a.addEventListener('click',e=>{if(!plain(e))return;e.preventDefault();go(+a.dataset.t);$$('.chapters a').forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','true');if(p.getBoundingClientRect().top<60)p.scrollIntoView({block:'center'})}))}
}
