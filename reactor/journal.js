(()=>{
const book=document.querySelector('.book'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const panel=document.querySelector('.fd-pane');
if(panel){
const turn=document.createElement('div');turn.className='turns';
function refresh(){const links=[...document.querySelectorAll('#links a')],i=links.findIndex(a=>a.classList.contains('current'));if(i<0)return;
turn.replaceChildren(...[-1,1].map(d=>{const a=document.createElement('a'),target=links[(i+d+links.length)%links.length];a.href=target.hash;a.textContent=(d<0?'← ':'')+target.firstChild.textContent+(d>0?' →':'');return a}))}
panel.prepend(turn);new MutationObserver(refresh).observe(document.querySelector('#links'),{childList:true});refresh();
}
if(!book)return;
const pages=[
['Вступ','DEER ISLE  /  PVE + PVP','FINAL','DAWN','Твій останній світанок виживання.','Почати гру','#start','isle.webp',''],
['Карта','Навігація','DEER','ISLE','Проклади маршрут через торгові точки та зони PvP.','Відкрити карту','portal.html#map','isle.webp','map'],
['Події','Спільнота','Події','сервера','Облога бази, полювання на заражених і бої з босами.','Обрати подію','portal.html#events','tiles.webp','events'],
['Будівництво','Оздоблення бази','BBP','Catalog','Обери покриття та приміряй його у 3D-студії.','До каталогу','catalog.html','tiles.webp','build'],
['Гараж','Транспорт','BABA','YAGA','Роздивись пікап та мотоцикл у галереї сервера.','До галереї','vehicles.html','ram.webp','truck'],
['Рейтинг','Статистика гравців','Рейтинг','гравців','Знайди свій нік, час у грі та результати полювання.','До статистики','https://ii-stalker-ii.github.io/FINAL-DAWN/player-stats.html','tiles.webp','rank'],
['Кабінет','Портал гравця','Мій','загін','Відкрий свій профіль, збери команду та сплануй вихід.','До кабінету','portal.html#profile','bike.webp','bike']];
const spread=document.getElementById('spread'),tabs=document.getElementById('chapters');let current=0,busy=false;
const controls=pages.map((p,i)=>{const b=document.createElement('button');b.textContent=p[0];b.onclick=()=>flip(i,i>current?1:-1);tabs.append(b);return b});
function paint(i){const [name,tag,first,last,desc,action,url,art,kind]=pages[i];
spread.className='spread '+kind;spread.style.setProperty('--artwork','url('+art+')');
spread.innerHTML='<div class="leaf"><div class="folio">'+tag+'</div><h1>'+first+'<br><em>'+last+'</em></h1><p>'+desc+'</p><div class="actions"><a class="primary" href="'+url+'">'+action+' ↗</a>'+(i===0?'<button class="copy">Копіювати IP</button>':i===3?'<a href="portal.html#studio">3D-студія</a>':'')+'</div></div><div class="page-no">'+String(i+1).padStart(2,'0')+' / 07</div>';
controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));current=i;
const b=controls[i];tabs.scrollLeft=b.offsetLeft-tabs.clientWidth/2+b.offsetWidth/2}
function flip(i,dir){if(busy||i===current)return;
if(reduce.matches||!book.animate){paint(i);return}
busy=true;
const old=spread.cloneNode(true);old.removeAttribute('id');old.removeAttribute('aria-live');old.inert=true;
paint(i);
const sheet=document.createElement('div');sheet.className='sheet '+(dir===1?'forward':'backward');sheet.inert=true;sheet.setAttribute('aria-hidden','true');
const back=spread.cloneNode(true);back.removeAttribute('id');back.removeAttribute('aria-live');
for(const [face,copy] of [['front',old],['reverse',back]]){let side=document.createElement('div');side.className=face;side.append(copy);sheet.append(side)}
const hold=old.cloneNode(true);hold.classList.add('hold',dir===1?'left':'right');hold.setAttribute('aria-hidden','true');book.append(hold,sheet);
const fx=sheet.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-dir*83)+'deg) translateZ(14px)',offset:.48},{transform:'rotateY('+(-dir*180)+'deg)'}],{duration:810,easing:'cubic-bezier(.45,.03,.18,1)',fill:'both'});
fx.finished.catch(()=>{}).then(()=>{sheet.remove();hold.remove();busy=false})}
function step(d){flip((current+d+pages.length)%pages.length,d)}
document.getElementById('nextPage').onclick=()=>step(1);document.getElementById('backPage').onclick=()=>step(-1);
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea,dialog,[contenteditable]')||document.querySelector('dialog[open]')||book.getBoundingClientRect().bottom<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
let touch;
book.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
book.addEventListener('touchend',e=>{if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.clientX;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(p.clientY-touch.clientY)*1.6)step(dx<0?1:-1);touch=null},{passive:true});
book.onpointermove=e=>{if(reduce.matches||e.pointerType!=='mouse'||busy)return;const r=book.getBoundingClientRect();book.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*3+'deg');book.style.setProperty('--light',((e.clientX-r.left)/r.width)*100+'%')};
book.onpointerleave=()=>book.style.setProperty('--tilt','0deg');paint(0)
})();