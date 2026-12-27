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
 show('<article><h2>Кабінет Steam</h2><p>Тестовий вхід. Сервіс може бути тимчасово недоступний. Підтверджуй вхід лише на steamcommunity.com для final-dawn-steam.santer8.workers.dev.</p><a class="cta" href="https://final-dawn-steam.santer8.workers.dev/">Відкрити кабінет Steam ↗</a></article><p>Локальний записник доступний без входу. Записи нижче зберігаються в цьому браузері окремо від Steam.</p><div class="cols">'+box('Мій персонаж',field('nick','Нікнейм')+field('group','Назва загону')+'<label>Мої цілі<textarea data-save id="notes"></textarea></label>')+box('Перший вихід',checks('task',['Знайти воду й їжу','Підготувати бинти','Зібрати теплий одяг','Знайти укриття','Визначити місце збору'])+'<output id="done"></output><a class="link" href="./#start">Як підключитися →</a>')+'</div>')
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
 const zones=[["Барига",2,3576.969970703125,8433.2998046875,100],["Драконій острів",2,1794.0799560546875,6719.8701171875,500],["K.M.U.C",1,7137.89990234375,11611.599609375,500],["UFO",1,9532.169921875,15260.2998046875,1300],["Аеропорт",1,5518.919921875,3467.929931640625,1000],["Арктика",1,14447.7001953125,14280.099609375,2400],["Архіпелаг",1,2680.7099609375,13769.400390625,1000],["Везувій",1,13998,2156.93994140625,1300],["Мінібункер",1,6569.10009765625,10914.400390625,100],["Псі-зона · Рифи",1,13818.599609375,11153.2998046875,130],["Торгова зона",5,5624.77001953125,5382.9501953125,150],["Барига · Niki",6,3575.852051,8435.126953,0],["Чорний ринок",7,10726,6135.709961,0],["Човни",7,7150.609863,5233.439941,0],["Риболовля",7,5230.160156,5370.209961,0],["KART · Linda",6,5617.79541,5392.286621,0],["Припаси",7,5635.640137,5389.029785,0],["Зброя",7,5649.540039,5432.97998,0],["Аксесуари",7,5669.080078,5386.390137,0],["Одяг",7,5668.27002,5421.02002,0],["Одяг II",7,5671.839844,5418.029785,0],["Транспорт",7,5614.350098,5408.529785,0],["Медицина",7,5677.02002,5404.660156,0],["Полювання",7,5684.319824,5383.009766,0],["Будівництво",7,5665.120117,5387.459961,0],["Автозапчастини",7,5599.689941,5376.200195,0],["Авіація",7,5701.470215,5397.790039,0],["FD · Guo",6,5595.533203,5352.984863,0],["Персональна скриня",8,5632.799805,5390.089844,0],["P2P · Irena",6,5632.12207,5378.806152,0],["Крафтовий стіл",8,6579.856934,10857.902344,0],["Платформа 1",8,3495.392578,12446.21875,0],["Платформа 2",8,1661.781616,12714.797852,0]], W=16384,types={1:'PvP',2:'PvE',5:'Безпечна',6:'NPC',7:'Автомати',8:'Об’єкти'},colors={1:'#ff7768',2:'#a4fd45',5:'#67dfff',6:'#ffda55',7:'#f5a9ff',8:'#a7bfff'}
 show(`<p>Deer Isle · 16 384 × 16 384 м · Зони FDZone та точки Expansion. Поза ними базовий режим PvE. Динамічні події та таймери можуть змінювати правила. Перевіряй індикатор у грі.</p>
 <div id="filters"></div>
 <div class="atlas"><div><div class="tools"><button id="minus" aria-label="Зменшити">−</button><button id="allMap">Уся карта</button><button id="plus" aria-label="Збільшити">＋</button></div>
 <button id="tradeFocus">Торгова зона</button><button id="layer">Без карти</button>
 <div id="mapFrame"><div id="tilesDI"></div><svg id="island" viewBox="0 0 840 840" aria-label="Координатна схема Deer Isle"></svg></div><small id="tileState"></small> <a class="link" href="https://www.izurvive.com/deerIsle/" target="_blank" rel="noopener">Карта · iZurvive ↗</a>
 <div id="cursorPos">Цифра — група точок. N — NPC, ₴ — автомат, ◆ — об’єкт. Натисни на карту для маршруту.</div>
 <output id="distance"></output><button id="undo">Назад</button><button id="coords">Копіювати маршрут</button>
 <details><summary>Власна підкладка</summary><label>Квадратна карта без полів, північ угорі. Файл залишається у браузері.<input id="underlay" type="file" accept="image/png,image/jpeg,image/webp"></label></details>
 </div><div><label>Знайти зону<input id="zoneQuery" type="search" placeholder="Назва або тип…"></label><div id="zoneList"></div></div></div>
 <p>Лінія показує пряму відстань між точками без урахування рельєфу. Червоним позначено відрізки, які перетинають PvP.</p>`)
 const svg=$('island'),active=new Set([1,2,5,6,7,8]), pts=get('points',[]), bg=new Image()
 let scale=1,cx=W/2,cz=W/2,drag=null,selected=-1,photo=''
 const unit=()=>840*scale/W,X=x=>420+(x-cx)*unit(),Y=z=>420-(z-cz)*unit()
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function focus(x,z,s){
  scale=clamp(s,1,256);let h=W/scale/2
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
 let terrain=true
 const layer=$('tilesDI'),state=$('tileState')
 function tiles(){
 layer.hidden=!terrain||!!photo
 if(layer.hidden){state.textContent=photo?'Власна карта':'Координатна сітка';return}
 const zoom=Math.min(6,2+Math.log2(scale)),n=2**zoom,w=W/n,side=840*scale/n
 const keep=new Set()
 for(let i=Math.max(0,Math.floor((cx-W/(2*scale))/w));i<Math.min(n,Math.ceil((cx+W/(2*scale))/w));i++)
 for(let k=Math.max(0,Math.floor((W-cz-W/(2*scale))/w));k<Math.min(n,Math.ceil((W-cz+W/(2*scale))/w));k++){
 let key='di-'+zoom+'-'+i+'-'+k,img=$(key)
 if(!img){img=new Image();img.id=key;img.alt='';img.referrerPolicy='no-referrer'
 img.onload=img.onerror=()=>{if(!img.isConnected||layer.hidden)return
 state.textContent=Array.from(layer.children).some(t=>t.complete&&!t.naturalWidth)?'Не всі плитки доступні. Можна вибрати власну карту.':'Супутникова карта'}
 img.src='https://maps.izurvive.com/maps/DeerIsle-Sat/4.9.0/tiles/'+zoom+'/'+i+'/'+k+'.webp'
 layer.append(img)}
 keep.add(key)
 img.style.cssText='left:'+X(i*w)/8.4+'%;top:'+Y(W-k*w)/8.4+'%;width:'+((side+.4)/8.4)+'%;height:'+((side+.4)/8.4)+'%'
 }
 for(let img of Array.from(layer.children))if(!keep.has(img.id))img.remove()
 }
 $('layer').onclick=()=>{if(photo){URL.revokeObjectURL(photo);photo='';$('underlay').value='';terrain=true}else terrain=!terrain;$('layer').textContent=terrain?'Без карти':'Показати карту';draw()}
 $('tradeFocus').onclick=()=>{selected=10;focus(5640,5395,64);list()}
 function draw(){
 tiles()
 let html=photo?'<image x="'+X(0)+'" y="'+Y(W)+'" width="'+840*scale+'" height="'+840*scale+'" href="'+photo+'"/>':''
 const step=2048/scale
 for(let i=0;i<=8*scale;i++){
 let x=X(i*step),y=Y(i*step)
 if(x>0&&x<840)html+='<path d="M'+x+' 0v840" stroke="#9bbbac44"/><text x="'+(x+3)+'" y="833">'+Math.round(i*step)+'</text>'
 if(y>0&&y<840)html+='<path d="M0 '+y+'h840" stroke="#9bbbac44"/><text x="4" y="'+(y-4)+'">'+Math.round(i*step)+'</text>'
 }
 let labels='',groups=[]
 zones.forEach(([name,t,x,z,r],i)=>{
 if(!active.has(t))return
 let a=X(x),b=Y(z),c=colors[t],rad=unit()*r
 if(!r){
 if(a<0||a>840||b<0||b>840)return
 let group=groups.find(g=>Math.hypot(g.a-a,g.b-b)<34)
 if(!group){group={a,b,ids:[]};groups.push(group)}
 group.ids.push(i);return
 }
 html+='<circle cx="'+a+'" cy="'+b+'" r="'+rad+'" stroke="'+c+'" stroke-width="'+(selected===i?5:2)+'" fill="'+c+'" fill-opacity=".2"/><circle cx="'+a+'" cy="'+b+'" r="4" fill="'+c+'"/>'
 if(a>=0&&a<=840&&b>=0&&b<=840)labels+='<text style="fill:'+c+';font-size:21px" text-anchor="'+(a>650?'end':'start')+'" x="'+(a+(a>650?-9:9))+'" y="'+(b+(i===8?20:-9))+'">'+name+'</text>'
 })
 let badges=''
 for(let g of groups){
 let i=g.ids.includes(selected)?selected:g.ids[0], [name,t,x,z]=zones[i],a=X(x),b=Y(z),count=g.ids.length
 const glyph=count>1?count:t===6?'N':t===7?'₴':'◆'
 badges+='<g data-spot="'+i+'" data-size="'+count+'" style="cursor:pointer"><title>'+g.ids.map(j=>zones[j][0]).join(', ')+'</title><circle cx="'+a+'" cy="'+b+'" r="16" fill="'+colors[t]+'" stroke="'+(selected===i?'white':'#171c1a')+'" stroke-width="3"/><text x="'+a+'" y="'+(b+6)+'" text-anchor="middle" style="stroke:none;fill:#12191b;font-size:19px">'+glyph+'</text></g>'
 if(i===selected)labels+='<text x="'+(a>600?a-20:a+20)+'" y="'+(b+7)+'" text-anchor="'+(a>600?'end':'start')+'" style="font-size:20px">'+name+'</text>'
 }
 let len=0,danger=false,marks=''
 pts.forEach(([u,v],i)=>{
 const x=u*W,z=(1-v)*W
 if(i){let [m,n]=pts[i-1],a=m*W,b=(1-n)*W,red=risk(x,z,a,b);danger||=red;len+=Math.hypot(x-a,z-b)
 html+='<path d="M'+X(a)+' '+Y(b)+'L'+X(x)+' '+Y(z)+'" stroke="'+(red?'#ff3939':'white')+'" stroke-width="4"/>'}
 marks+='<circle cx="'+X(x)+'" cy="'+Y(z)+'" r="14" fill="#fff"/><text text-anchor="middle" style="fill:#101710;stroke:none" x="'+X(x)+'" y="'+(Y(z)+6)+'">'+(i+1)+'</text>'
 })
 svg.innerHTML=html+labels+marks+badges+'<text x="14" y="27">↑ N　×'+scale+'</text>'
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
 const info=document.createElement('small');info.textContent='X '+Math.round(x)+' · Z '+Math.round(z)+(r?' · R '+r+' м':'');btn.append(info)
 btn.onclick=()=>{selected=i;focus(x,z,!r?128:r>1000?2:r>300?4:16);svg.scrollIntoView({block:'center'});$('cursorPos').textContent=name+(r?' · радіус '+r+' м':' · X '+Math.round(x)+' · Z '+Math.round(z));list()}
 host.append(btn)
 if(selected===i){let b=document.createElement('button');b.textContent='＋ До маршруту';b.onclick=()=>add(x,z);host.append(b)}
 })
 if(!host.children.length)host.textContent='Збігів немає'
 }
 for(let t of [1,2,5,6,7,8]){
 let l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=true;l.style.color=colors[t]
 l.append(b,types[t]+' · '+zones.filter(r=>r[1]===t).length);$('filters').append(l)
 b.onchange=()=>{if(b.checked)active.add(t);else active.delete(t);list();draw()}
 }
 $('zoneQuery').oninput=list
 let spot=null;svg.onpointerdown=e=>{spot=e.target.closest('[data-spot]');svg.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cz]}
 svg.onpointermove=e=>{
 if(drag){let k=W/scale/svg.getBoundingClientRect().width;focus(drag[2]-(e.clientX-drag[0])*k,drag[3]+(e.clientY-drag[1])*k,scale)}
 let [x,z]=world(e);$('cursorPos').textContent='X '+Math.round(x)+' · Z '+Math.round(z)+'　'+zones.filter(([,t,a,b,r])=>Math.hypot(x-a,z-b)<=r).map(([name,t])=>name+' · '+types[t]).join(', ')
 }
 svg.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){if(spot){selected=+spot.dataset.spot;const [name,,x,z]=zones[selected];focus(x,z,Number(spot.dataset.size)>1?Math.min(256,Math.max(64,scale*2)):scale);list();$('cursorPos').textContent=name+' · X '+Math.round(x)+' · Z '+Math.round(z)}else add(...world(e))}drag=null}
 svg.onpointercancel=()=>drag=null
 $('plus').onclick=()=>focus(cx,cz,scale*2);$('minus').onclick=()=>focus(cx,cz,scale/2)
 $('allMap').onclick=()=>{selected=-1;focus(W/2,W/2,1);list()}
 $('undo').onclick=()=>{pts.pop();put('points',pts);draw()}
 $('coords').onclick=()=>copy(pts.map(([x,y],i)=>(i+1)+'. X '+Math.round(W*x)+' / Z '+Math.round((1-y)*W)).join('\n'),$('coords'))
 $('underlay').onchange=e=>{const f=e.target.files[0];if(!f)return
 bg.onload=()=>{if(bg.width!==bg.height){$('cursorPos').textContent='Потрібна квадратна карта';return}photo=bg.src;$('layer').textContent='До супутникової карти';draw()}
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
function rank(){show('<article><h2>Жива статистика</h2><p>Переглядай реальні результати виживання, рейтинг та онлайн сервера.</p><a class="cta" href="https://ii-stalker-ii.github.io/FINAL-DAWN/player-stats.html">Відкрити статистику гравців ↗</a></article>')}
function admin(){
 show('<p>Підготуй оголошення для Discord. Чернетка зберігається тільки на цьому пристрої.</p>'+box('Нове оголошення',field('headline','Заголовок')+'<label>Текст<textarea data-save id="post"></textarea></label><button id="publish">Скопіювати для Discord</button>')+'<h2>Попередній перегляд</h2><output id="preview"></output>')
 const draw=()=>$('preview').textContent=$('headline').value+'\n'+$('post').value
 $('view').oninput=draw;draw();$('publish').onclick=()=>copy('**'+$('headline').value+'**\n'+$('post').value,$('publish'))
}
function render(){
 let k=location.hash.slice(1);if(!Object.hasOwn(pages,k))k='profile'
 const groups=[['Гравець',['profile','bank','garage','awards','clan','rank']],['Світ сервера',['map','events','wiki','mining']],['Будівництво',['market','studio','model']],['Сервіси',['bridge','admin']]]
 $('links').innerHTML=groups.map(([label,ids])=>'<div class="fd-side-group"><h2>'+label+'</h2>'+ids.map(id=>'<a class="'+(k===id?'current':'')+'" '+(k===id?'aria-current="page" ':'')+'href="#'+id+'">'+pages[id]+'<span aria-hidden="true">›</span></a>').join('')+'</div>').join('')
 document.body.dataset.chapter=k;for(const a of document.querySelectorAll('#nav a')){if(a.hash==='#map'||a.hash==='#profile'){if(a.hash===(k==='map'?'#map':'#profile'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}
 $('title').textContent=pages[k];document.title=pages[k]+' | FINAL DAWN';
 $('view').onchange=$('view').oninput=null
 ;({model,studio,bank,garage,awards,bridge,profile,market,map:mapPage,wiki,events,mining,clan,rank,admin})[k]()
 bind();if($('view').oninput)$('view').oninput();extend(k);
 scrollTo(0,0)
}
window.onhashchange=()=>{if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.startViewTransition(render)}else render()};render()
