const $=id=>document.getElementById(id),pages={model:'3D-моделі',studio:'3D-студія',bank:'Банк',garage:'Гараж',awards:'Досягнення',bridge:'FD WebBridge',profile:'Кабінет гравця',market:'Маркет BBP',map:'Карта Deer Isle',wiki:'Вікі сервера',events:'Центр подій',mining:'Майнінг',clan:'Загін',rank:'Рейтинг',admin:'Оголошення'}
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
 const zones=[["Барига",2,3576.969970703125,8433.2998046875,100],["Драконій острів",2,1794.0799560546875,6719.8701171875,500],["K.M.U.C",1,7137.89990234375,11611.599609375,500],["UFO",1,9532.169921875,15260.2998046875,1300],["Аеропорт",1,5518.919921875,3467.929931640625,1000],["Арктика",1,14447.7001953125,14280.099609375,2400],["Архіпелаг",1,2680.7099609375,13769.400390625,1000],["Везувій",1,13998,2156.93994140625,1300],["Мінібункер",1,6569.10009765625,10914.400390625,100],["Псі-зона · Рифи",1,13818.599609375,11153.2998046875,130],["Торгова зона",5,5624.77001953125,5382.9501953125,150]], W=16384,types={1:'PvP',2:'PvE',5:'Безпечна'},colors={1:'#ff7768',2:'#a4fd45',5:'#67dfff'}
 show(`<p>Deer Isle · 16 384 × 16 384 м · Статичні зони FDZone. Поза ними базовий режим PvE. Динамічні події та таймери можуть змінювати правила. Перевіряй індикатор у грі.</p>
 <div id="filters"></div>
 <div class="atlas"><div><div class="tools"><button id="minus" aria-label="Зменшити">−</button><button id="allMap">Уся карта</button><button id="plus" aria-label="Збільшити">＋</button></div>
 <svg id="island" viewBox="0 0 840 840" aria-label="Координатна схема Deer Isle"></svg>
 <div id="cursorPos">Натисни на схему, щоб додати точку. Перетягни для переміщення.</div>
 <output id="distance"></output><button id="undo">Назад</button><button id="coords">Копіювати маршрут</button>
 <details><summary>Власна підкладка</summary><label>Квадратна карта без полів, північ угорі. Файл залишається у браузері.<input id="underlay" type="file" accept="image/png,image/jpeg,image/webp"></label></details>
 </div><div><label>Знайти зону<input id="zoneQuery" type="search" placeholder="Назва або тип…"></label><div id="zoneList"></div></div></div>
 <p>Лінія показує пряму відстань між точками без урахування рельєфу. Червоним позначено відрізки, які перетинають PvP.</p>`)
 const svg=$('island'),active=new Set([1,2,5]), pts=get('points',[]), bg=new Image()
 let scale=1,cx=W/2,cz=W/2,drag=null,selected=-1,photo=''
 const unit=()=>840*scale/W,X=x=>420+(x-cx)*unit(),Y=z=>420-(z-cz)*unit()
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function focus(x,z,s){
  scale=clamp(s,1,32);let h=W/scale/2
  cx=clamp(x,h,W-h);cz=clamp(z,h,W-h);draw()
 }
 function world(e){
 const r=svg.getBoundingClientRect()
 return [clamp(cx+((e.clientX-r.left)/r.width-.5)*W/scale,0,W),clamp(cz-((e.clientY-r.top)/r.height-.5)*W/scale,0,W)]
 }
 function risk(x,z,a,b){
 return zones.some(([,t,h,k,r])=>{
 if(t!==1)return false
 const dx=a-x,dz=b-z,u=clamp(((h-x)*dx+(k-z)*dz)/(dx*dx+dz*dz||1),0,1)
 return Math.hypot(x+dx*u-h,z+dz*u-k)<=r})
 }
 function draw(){
 let html=photo?'<image x="'+X(0)+'" y="'+Y(W)+'" width="'+840*scale+'" height="'+840*scale+'" href="'+photo+'"/>':''
 const step=2048/scale
 for(let i=0;i<=8*scale;i++){
 let x=X(i*step),y=Y(i*step)
 if(x>0&&x<840)html+='<path d="M'+x+' 0v840" stroke="#9bbbac44"/><text x="'+(x+3)+'" y="833">'+Math.round(i*step)+'</text>'
 if(y>0&&y<840)html+='<path d="M0 '+y+'h840" stroke="#9bbbac44"/><text x="4" y="'+(y-4)+'">'+Math.round(i*step)+'</text>'
 }
 let labels=''
 zones.forEach(([name,t,x,z,r],i)=>{
 if(!active.has(t))return
 let a=X(x),b=Y(z),c=colors[t],rad=unit()*r
 html+='<circle cx="'+a+'" cy="'+b+'" r="'+rad+'" stroke="'+c+'" stroke-width="'+(selected===i?5:2)+'" fill="'+c+'" fill-opacity=".2"/><circle cx="'+a+'" cy="'+b+'" r="4" fill="'+c+'"/>'
 if(a>=0&&a<=840&&b>=0&&b<=840)labels+='<text style="fill:'+c+';font-size:21px" text-anchor="'+(a>650?'end':'start')+'" x="'+(a+(a>650?-9:9))+'" y="'+(b+(i===8?20:-9))+'">'+name+'</text>'
 })
 let len=0,danger=false,marks=''
 pts.forEach(([u,v],i)=>{
 const x=u*W,z=(1-v)*W
 if(i){let [m,n]=pts[i-1],a=m*W,b=(1-n)*W,red=risk(x,z,a,b);danger||=red;len+=Math.hypot(x-a,z-b)
 html+='<path d="M'+X(a)+' '+Y(b)+'L'+X(x)+' '+Y(z)+'" stroke="'+(red?'#ff3939':'white')+'" stroke-width="4"/>'}
 marks+='<circle cx="'+X(x)+'" cy="'+Y(z)+'" r="14" fill="#fff"/><text text-anchor="middle" style="fill:#101710;stroke:none" x="'+X(x)+'" y="'+(Y(z)+6)+'">'+(i+1)+'</text>'
 })
 svg.innerHTML=html+labels+marks+'<text x="14" y="27">↑ N　×'+scale+'</text>'
 $('distance').textContent=pts.length+' точок · '+Math.round(len)+' м'+(danger?' · Увага! Маршрут через PvP':'')
 $('undo').disabled=$('coords').disabled=!pts.length
 }
 function add(x,z){pts.push([x/W,1-z/W]);put('points',pts);draw()}
 function list(){
 let host=$('zoneList');host.replaceChildren()
 zones.forEach(([name,t,x,z,r],i)=>{
 if(!active.has(t)||!(name+' '+types[t]).toLowerCase().includes($('zoneQuery').value.trim().toLowerCase()))return
 const btn=document.createElement('button');btn.style.borderLeft='4px solid '+colors[t]
 btn.textContent=name+' · '+types[t]
 const info=document.createElement('small');info.textContent='X '+Math.round(x)+' · Z '+Math.round(z)+' · R '+r+' м';btn.append(info)
 btn.onclick=()=>{selected=i;focus(x,z,r>1000?2:r>300?4:16);svg.scrollIntoView({block:'center'});$('cursorPos').textContent=name+' · центр зони, радіус '+r+' м';list()}
 host.append(btn)
 if(selected===i){let b=document.createElement('button');b.textContent='＋ Центр у маршрут';b.onclick=()=>add(x,z);host.append(b)}
 })
 if(!host.children.length)host.textContent='Збігів немає'
 }
 for(let t of [1,2,5]){
 let l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=true;l.style.color=colors[t]
 l.append(b,types[t]+' · '+zones.filter(r=>r[1]===t).length);$('filters').append(l)
 b.onchange=()=>{if(b.checked)active.add(t);else active.delete(t);list();draw()}
 }
 $('zoneQuery').oninput=list
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cz]}
 svg.onpointermove=e=>{
 if(drag){let k=W/scale/svg.getBoundingClientRect().width;focus(drag[2]-(e.clientX-drag[0])*k,drag[3]+(e.clientY-drag[1])*k,scale)}
 let [x,z]=world(e);$('cursorPos').textContent='X '+Math.round(x)+' · Z '+Math.round(z)+'　'+zones.filter(([,t,a,b,r])=>Math.hypot(x-a,z-b)<=r).map(([name,t])=>name+' · '+types[t]).join(', ')
 }
 svg.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)add(...world(e));drag=null}
 svg.onpointercancel=()=>drag=null
 $('plus').onclick=()=>focus(cx,cz,scale*2);$('minus').onclick=()=>focus(cx,cz,scale/2)
 $('allMap').onclick=()=>{selected=-1;focus(W/2,W/2,1);list()}
 $('undo').onclick=()=>{pts.pop();put('points',pts);draw()}
 $('coords').onclick=()=>copy(pts.map(([x,y],i)=>(i+1)+'. X '+Math.round(W*x)+' / Z '+Math.round((1-y)*W)).join('\n'),$('coords'))
 $('underlay').onchange=e=>{const f=e.target.files[0];if(!f)return
 bg.onload=()=>{if(bg.width!==bg.height){$('cursorPos').textContent='Потрібна квадратна карта';return}photo=bg.src;draw()}
 bg.src=URL.createObjectURL(f)}
 list();draw()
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
 bind();if($('view').oninput)$('view').oninput();extend(k);
 document.querySelector('.current').scrollIntoView({inline:'nearest',block:'nearest'});scrollTo(0,0)
}
window.onhashchange=render;render()
