(()=>{
const paths=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21','M12 2L22 7 12 12 2 7ZM2 12L12 17 22 12M2 17L12 22 22 17','M3 15L6 7H18L21 15V20H18V18H6V20H3ZM5 12H19M7 15H8M16 15H17','M4 3H20V21H4ZM8 8H16M8 12H16M8 16H13','M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 12L11 15 16 9','M2 12H7L10 3 14 21 17 12H22']
const icon=i=>'<svg aria-hidden="true" class="fdicon" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
document.querySelectorAll('[data-fdi]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.fdi)))
const dock=document.createElement('div')
dock.className='fddock'
dock.setAttribute('role','navigation')
dock.setAttribute('aria-label','Швидкі переходи')
;['./','portal.html#map','catalog.html','https://ii-stalker-ii.github.io/FINAL-DAWN/player-stats.html','portal.html#profile'].forEach((url,i)=>{const a=document.createElement('a');a.href=url;a.innerHTML=icon(i)+['Головна','Карта','Каталог','Статистика','Кабінет'][i];dock.append(a)})
function mark(){for(const a of dock.children)a.toggleAttribute('aria-current',a.href.split('?')[0]===location.origin+location.pathname+location.hash)}
document.body.append(dock);mark();addEventListener('hashchange',mark)
const menu=document.getElementById('links'),sectionToggle=document.getElementById('sectionToggle')
if(menu&&sectionToggle){const mq=matchMedia('(max-width:850px)');function set(open){menu.hidden=!open;sectionToggle.textContent=open?'Згорнути розділи ↑':'Усі розділи порталу ↓';sectionToggle.setAttribute('aria-expanded',String(open))}const reset=()=>set(!mq.matches);reset();mq.addEventListener('change',reset);sectionToggle.onclick=()=>set(menu.hidden);menu.addEventListener('click',e=>{if(e.target.closest('a')&&mq.matches)set(false)})}
const topNav=document.getElementById('nav'),topMenu=document.getElementById('menu');if(topNav&&topMenu&&!document.getElementById('home')){function open(on){topNav.classList.toggle('open',on);topMenu.setAttribute('aria-expanded',String(on))}topMenu.onclick=()=>open(!topNav.classList.contains('open'));topNav.addEventListener('click',()=>open(false));document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)})}
const pop=document.createElement('dialog');pop.id='fdpop';pop.setAttribute('aria-label','Перегляд');document.body.append(pop)
function show(el){const close=document.createElement('button');close.textContent='Закрити ×';close.onclick=()=>pop.close();pop.replaceChildren(close,el);pop.showModal()}
document.querySelectorAll('.fdphoto').forEach(b=>b.onclick=()=>show(b.firstElementChild.cloneNode()))
const btn=document.getElementById('fdinstall')
let promptEvent
addEventListener('beforeinstallprompt',e=>{if(btn){e.preventDefault();promptEvent=e}})
if(btn){
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)btn.remove()
btn.onclick=async()=>{if(promptEvent){const p=promptEvent;promptEvent=null;await p.prompt();return}
const info=document.createElement('p');info.textContent='На iPhone відкрий сайт у Safari → Поділитися → На початковий екран. На Android відкрий меню Chrome ⋮ → Додати на головний екран. Якщо ти у Discord, спершу відкрий посилання в браузері.';show(info)}
addEventListener('appinstalled',()=>btn.remove())
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
})()
