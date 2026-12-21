const $=id=>document.getElementById(id),pages={model:'3D-моделі',studio:'3D-студія',bank:'Банк',garage:'Гараж',awards:'Досягнення',bridge:'FD WebBridge',profile:'Кабінет гравця',market:'Маркет BBP',map:'Карта і маршрут',wiki:'Вікі сервера',events:'Центр подій',mining:'Майнінг',clan:'Загін',rank:'Рейтинг',admin:'Оголошення'}
const get=(k,d='')=>JSON.parse(localStorage.getItem('fd_'+k)??JSON.stringify(d)),put=(k,x)=>localStorage.setItem('fd_'+k,JSON.stringify(x))
function box(title,body){return '<article><h2>'+title+'</h2>'+body+'</article>'}
function show(html){$('view').innerHTML=html}
function field(k,label,def='',type='text'){return '<label>'+label+'<input data-save="'+k+'" type="'+type+'" '+(type==='number'?'min="0" step="any"':'')+' id="'+k+'" value="'+def+'"></label>'}
function bind(){document.querySelectorAll('[data-save]').forEach(el=>{el.value=get(el.id,el.value);el.oninput=()=>put(el.id,el.value)})}
function checks(k,names){return names.map((n,i)=>'<label><input type="checkbox" data-check="'+k+i+'" '+(get(k+i,false)?'checked':'')+'>'+n+'</label>').join('')}
document.onchange=e=>{if(e.target.dataset.check)put(e.target.dataset.check,e.target.checked)}
async function copy(text,b){try{await navigator.clipboard.writeText(text);b.textContent='Скопійовано ✓'}catch{prompt('Скопіюй текст',text)}}
function profile(){
 show('<p>Особистий записник. Усі дані зберігаються лише в цьому браузері.</p><div class="cols">'+box('Мій персонаж',field('nick','Нікнейм')+field('group','Назва загону')+'<label>Мої цілі<textarea data-save id="notes"></textarea></label>')+box('Перший вихід',checks('task',['Знайти воду й їжу','Підготувати бинти','Зібрати теплий одяг','Знайти укриття','Визначити місце збору'])+'<output id="done"></output><a class="link" href="./#start">Як підключитися →</a>')+'</div>')
 const progress=()=>$('done').textContent=document.querySelectorAll(':checked[type=checkbox]').length+' / 5 виконано'
 $('view').onchange=progress;progress()
}
async function market(){
 const cart=JSON.parse(localStorage.fdCart||'{}')
 show('<p>Підготуй замовлення для Discord. Ціни й видача предметів узгоджуються окремо.</p><a class="cta" href="catalog.html">＋ Вибрати оздоблення</a><div id="products" class="cols"></div><output id="count"></output><button id="order">Скопіювати список</button>')
 const host=$('products'),items=await fetch('../data/items.json').then(r=>r.json()).then(a=>Object.fromEntries(a.map(r=>[r[0],[r[1],r[5]]])))
 if(!host.isConnected)return
 function draw(){
 host.replaceChildren();let sum=0,lines=[]
 for(const [id,q] of Object.entries(cart)){
 if(!Object.hasOwn(items,id))continue
 const [name,img]=items[id],el=document.createElement('article')
 el.innerHTML=(img?'<img alt="" width="100">':'')+'<h2></h2><code></code><p></p><button>−</button><button>＋</button>'
 if(img){const [f,p,i]=img.split('/');fetch('../data/'+f+'/'+p+'.json').then(r=>r.json()).then(a=>el.querySelector('img').src='data:image/jpeg;base64,'+a[i]).catch(()=>el.querySelector('img').alt=name)}el.querySelector('h2').textContent=name;el.querySelector('code').textContent=id;el.querySelector('p').textContent=q+' шт.'
 el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{cart[id]+=i?1:-1;if(!cart[id])delete cart[id];localStorage.fdCart=JSON.stringify(cart);draw()})
 host.append(el);sum+=q;lines.push(name+' · '+id+' × '+q)
 }
 $('count').textContent=sum?'Усього · '+sum+' шт.':'Список порожній. Додай предмет із каталогу.'
 $('order').hidden=!sum;$('order').onclick=()=>copy(['BBP · '+get('nick'),...lines].join('\n'),$('order'))
 }draw()
}
function mapPage(){
 show('<p>Планувальник маршруту. Завантаж квадратну карту Deer Isle без полів, введи ширину місцевості та натискай на карту. Без зображення доступна координатна сітка.</p><label>Карта з пристрою<input type="file" id="file" accept="image/png,image/jpeg,image/webp"></label>'+field('km','Ширина карти, км','','number')+'<div id="chart"></div><output id="distance"></output><button id="undo">Прибрати останню точку</button><button id="coords">Копіювати маршрут</button><p>Точки зберігаються локально. Після перезавантаження зображення потрібно вибрати повторно. Початок координат унизу ліворуч.</p>')
 const points=get('points',[]),chart=$('chart')
 $('file').onchange=()=>{let f=$('file').files[0];if(f)chart.style.backgroundImage='url('+URL.createObjectURL(f)+')',chart.style.backgroundSize='100% 100%'}
 function draw(){
 chart.replaceChildren();let length=0,k=Math.max(0,+$('km').value)*1000
 let rows=points.map(([x,y],i)=>{let el=document.createElement('span');el.style.left=x*100+'%';el.style.top=y*100+'%';el.textContent=i+1;chart.append(el);if(i)length+=Math.hypot(x-points[i-1][0],y-points[i-1][1]);return (i+1)+'. X '+Math.round(x*k)+' / Z '+Math.round((1-y)*k)})
 $('distance').textContent=k?['Маршрут · '+Math.round(length*k)+' м',...rows].join('\n'):'Для розрахунку відстані вкажи ширину карти.'
 $('coords').disabled=!k||!points.length;put('points',points)
 }
 chart.onclick=e=>{let r=chart.getBoundingClientRect();points.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);draw()}
 $('km').addEventListener('input',draw);$('undo').onclick=()=>{points.pop();draw()};$('coords').onclick=()=>copy($('distance').textContent,$('coords'));draw()
}
const guides=[
 ['Підключення до DayZ','У лаунчері відкрий Direct Connect. IP 178.159.214.232, порт 2300. Дочекайся встановлення модів.'],
 ['FDZone · PvE та PvP','Перевіряй назву зони перед боєм. Після виходу з PvP дочекайся завершення таймера. Наявність ботів не залежить від дозволу на бій між гравцями.'],
 ['BBP · будівництво','Вибери стелю, підлогу, панно або шпалери. Натисни на фото для збільшення. Додай варіант у список і скопіюй замовлення в маркеті.'],
 ['FD Mining Farm','Перевір живлення, процесор, пам’ять, охолодження та відеокарти. Перед обслуговуванням вимкни живлення. Для оцінки витрат введи показники в калькулятор.'],
 ['FD SONAR GPS','На воді звіряй напрямок руху з мінікартою, стеж за глибиною та сигналами маяків.'],
 ['Зимове виживання','Тримай сухий запас одягу в герметичній тарі. До переправи знайди місце, де зможеш розвести багаття та висушити спорядження.'],
 ['FD Hitmarker','Натисни F4 для керування індикатором влучань, якщо мод активний на сервері.']]
function wiki(){
 show('<input type="search" aria-label="Пошук у вікі" placeholder="Знайти мод або механіку…" id="query"><div id="results"></div>')
 function draw(){let a=guides.filter(r=>r.join(' ').toLowerCase().includes($('query').value.toLowerCase().trim()));$('results').innerHTML=a.map(([h,t])=>'<details><summary>'+h+'</summary>'+t+'</details>').join('')||'Збігів немає.'}
 $('query').oninput=draw;draw()
}
function events(){
 show('<p>Вибери подію та підготуй спорядження. Час збору уточни в Discord. Позначки бачиш лише ти.</p><div class="cols">'+[['Облога бази','Визнач сектори оборони та шлях відступу.',['Боєкомплект','Запас бинтів','Позиція для відступу']],['Полювання на заражених','Виманюй заражених малими групами.',['Холодна зброя','Рукавиці','Їжа та вода']],['Бій із босом','Узгодь, хто прикриває поранених.',['Аптечка','Запасний магазин','Рація']]].map(([h,p,a],i)=>box(h,'<p>'+p+'</p>'+checks('event'+i,a))).join('')+'</div><a class="cta" href="https://discord.gg/Cvxahhk8fR">Уточнити розклад ↗</a> <a class="cta" href="#clan">Зібрати загін</a>')
}
function mining(){
 show('<p>Оцінка за твоїми ігровими показниками. Введи всі суми в одній валюті.</p><div class="cols">'+box('Обладнання',field('cards','Кількість відеокарт',1,'number')+field('income','Дохід однієї карти за годину','','number')+field('hours','Годин роботи на добу',24,'number'))+box('Витрати',field('power','Споживання всієї ферми, Вт','','number')+field('rate','Ціна за кВт·год','','number')+'<output id="calc"></output>')+'</div>')
 const calc=()=>{let a=Array.from(document.querySelectorAll('#view input[data-save]'),el=>el.value===''?NaN:+el.value),[n,d,h,p,r]=a,net=(n*d-p*r/1000)*h;$('calc').textContent=a.every(v=>Number.isFinite(v)&&v>=0)&&h<=24&&Number.isInteger(n)?'За добу · '+net.toFixed(2)+'\nЗа 30 днів · '+(30*net).toFixed(2):'Заповни всі поля. Годин на добу — до 24.'}
 $('view').oninput=calc;calc()
}
function clan(){
 show('<p>Підготуй оголошення для свого загону. Публікуй його самостійно в Discord.</p>'+box('Збір загону',field('group','Назва загону')+field('goal','Мета виходу')+field('meeting','Місце та час збору')+field('roles','Кого шукаємо')+'<button id="recruit">Скопіювати оголошення</button>'))
 $('recruit').onclick=()=>copy(Array.from(document.querySelectorAll('#view input[data-save]'),i=>i.parentElement.textContent+' · '+i.value).join('\n'),$('recruit'))
}
function rank(){
 show('<p>Локальний рейтинг за списком результатів. Дані з ігрового сервера ще не надходять. Встав рядки у форматі «нік;бали».</p><textarea id="scores" aria-label="Результати" placeholder="Нік;бали"></textarea><button id="sort">Побудувати рейтинг</button><output id="table"></output>')
 $('sort').onclick=()=>{let a=$('scores').value.trim().split('\n').map(s=>s.split(';'));$('table').textContent=a.some(r=>r.length!==2||!r[0].trim()||!r[1].trim()||!Number.isFinite(+r[1]))?'Перевір рядки. Кожен має містити нік і число через крапку з комою.':a.sort((a,b)=>b[1]-a[1]).map(([n,s],i)=>(i+1)+'　'+n+'　'+s).join('\n')}
}
function admin(){
 show('<p>Підготуй оголошення для Discord. Чернетка зберігається тільки на цьому пристрої.</p>'+box('Нове оголошення',field('headline','Заголовок')+'<label>Текст<textarea data-save id="post"></textarea></label><button id="publish">Скопіювати для Discord</button>')+'<h2>Попередній перегляд</h2><output id="preview"></output>')
 const draw=()=>$('preview').textContent=$('headline').value+'\n'+$('post').value
 $('view').oninput=draw;draw();$('publish').onclick=()=>copy('**'+$('headline').value+'**\n'+$('post').value,$('publish'))
}
function render(){
 let k=location.hash.slice(1);if(!Object.hasOwn(pages,k))k='profile'
 $('links').innerHTML=Object.entries(pages).map(([id,n],i)=>'<a class="'+(k===id?'current':'')+'" href="#'+id+'">'+String(i+1).padStart(2,'0')+'　'+n+'</a>').join('')
 $('title').textContent=pages[k];document.title=pages[k]+' | FINAL DAWN';$('badge').textContent='FD　/　REACTOR 6.0'
 $('view').onchange=$('view').oninput=null
 ;({model,studio,bank,garage,awards,bridge,profile,market,map:mapPage,wiki,events,mining,clan,rank,admin})[k]()
 bind();if($('view').oninput)$('view').oninput();extend(k);if(k==='map')$('km').dispatchEvent(new Event('input'))
 document.querySelector('.current').scrollIntoView({inline:'nearest',block:'nearest'});scrollTo(0,0)
}
window.onhashchange=render;render()
