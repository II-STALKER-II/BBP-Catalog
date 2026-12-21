const fmt=n=>Number(n).toLocaleString('uk-UA',{maximumFractionDigits:2})
function line(host,txt){const p=document.createElement('p');p.textContent=txt;host.append(p);return p}
function bank(){
 show('<p>Особистий журнал ігрових коштів. Записи на пристрої не змінюють рахунок у DayZ.</p><output id="balance"></output><div class="cols">'+box('Нова операція','<form id="op"><select aria-label="Тип операції" id="kind"><option value="1">Надходження</option><option value="-1">Витрата</option></select><label>Сума<input type="number" id="amount" min="1" max="1000000000" required></label><label>Призначення<input id="memo" required maxlength="90"></label><button>Записати</button></form>')+box('Історія','<div id="history"></div><button id="cancelOp">Скасувати останню операцію</button>')+'</div>')
 let ops=get('ops',[])
 function draw(){
 let total=ops.reduce((s,r)=>s+r.value,0)
 $('balance').textContent='Баланс журналу · '+fmt(total)
 $('history').replaceChildren();$('cancelOp').disabled=!ops.length
 for(const r of ops.slice(-50).reverse())line($('history'),r.date+' · '+r.note+' · '+(r.value>0?'+':'')+fmt(r.value))
 put('ops',ops)
 }
 $('op').onsubmit=e=>{e.preventDefault();ops.push({value:+$('kind').value*Number($('amount').value),note:$('memo').value,date:new Date().toLocaleDateString('uk-UA')});draw();e.target.reset()}
 $('cancelOp').onclick=()=>{if(confirm('Скасувати останній запис у журналі?')){ops.pop();draw()}}
 draw()
}
function listEditor(host,key,title,hint){
 let wrap=document.createElement('article')
 wrap.innerHTML='<h2>'+title+'</h2><form><input required maxlength="120" placeholder="'+hint+'" aria-label="'+hint+'"><button>Додати</button></form><div></div>'
 host.append(wrap)
 let rows=get(key,[]),input=wrap.querySelector('input'),out=wrap.querySelector('div')
 function draw(){out.replaceChildren();rows.forEach((r,i)=>{let p=line(out,r+' '),b=document.createElement('button');b.textContent='Прибрати';b.onclick=()=>{rows.splice(i,1);put(key,rows);draw()};p.append(b)})}
 wrap.querySelector('form').onsubmit=e=>{e.preventDefault();if(input.value.trim())rows.push(input.value.trim());put(key,rows);input.value='';draw()};draw()
}
function garage(){
 show('<p>Облік транспорту на цьому пристрої. Запиши модель, стан і потрібні запчастини.</p><div class="cols" id="cars"></div>')
 listEditor($('cars'),'garage','Мій транспорт','Модель та стан')
 listEditor($('cars'),'repair','Ремонт','Транспорт і запчастина')
}
function awards(){
 let a=[['Перші кроки',[0,1,2,3,4].every(i=>get('task'+i,false)),'Заверши п’ять завдань у кабінеті.'],['Архітектор',[0,1,3].every(i=>get('finish'+i)),'Обери стелю, підлогу й шпалери у студії.'],['Механік',get('garage',[]).length,'Додай транспорт до гаража.'],['Командир',get('team',[]).length>=2,'Додай двох учасників загону.'],['Скарбник',get('ops',[]).length>=3,'Запиши три операції.'],['Картограф',get('points',[]).length>=3,'Проклади маршрут через три точки.']]
 show('<p>Локальні досягнення порталу без ігрових нагород.</p><output>'+a.filter(r=>r[1]).length+' / '+a.length+'</output><div class="cols">'+a.map(([t,v,h])=>box(t,(v?'<strong>✓ ЗДОБУТО</strong>':h))).join('')+'</div>')
}
function extend(k){
 if(k==='clan')listEditor($('view'),'team','Склад загону','Нікнейм і роль')
 if(k==='profile')$('view').insertAdjacentHTML('afterbegin','<a class="cta" href="#bank">Журнал коштів</a><a class="cta" href="#garage">Гараж</a><a class="cta" href="#awards">Досягнення</a>')
 if(k==='mining'){
 $('view').insertAdjacentHTML('beforeend',box('Кошторис ферми','<label>Відкрий FDMiningFarm.json з Expansion Market<input type="file" id="prices" accept=".json"></label><p>Розрахунок за MaxPriceThreshold. Файл обробляється на пристрої.</p><div id="parts"></div><output id="price"></output>'))
 let parts=$('parts'),price=$('price')
 $('prices').onchange=async e=>{parts.replaceChildren();price.textContent=''
 try{let f=e.target.files[0];if(!f||f.size>1000000)throw Error()
 let items=JSON.parse((await f.text()).replace(/^\uFEFF/,'')).Items
 if(!Array.isArray(items)||!items.length||items.length>300||items.some(i=>typeof i.ClassName!=='string'||!Number.isFinite(i.MaxPriceThreshold)))throw Error()
 let inputs=items.map(i=>{let p=line(parts,i.ClassName+' · '+fmt(i.MaxPriceThreshold)),n=document.createElement('input');n.type='number';n.min=0;n.value=0;n.setAttribute('aria-label',i.ClassName);p.append(n);return n})
 parts.oninput=()=>price.textContent='До сплати · '+fmt(inputs.reduce((s,n,i)=>s+Math.max(0,Math.floor(+n.value))*items[i].MaxPriceThreshold,0))
 parts.oninput()
 }catch{price.textContent='Перевір формат Expansion Market та розмір до 1 МБ.'}}
 }
}
function bridge(){
 show('<p>FD WebBridge читає зведення з мода сервера. Натисни «Оновити» для перевірки API або вибери fd-status.json. Доступ до файлів сервера сайт не отримує.</p>'+box('Стан сервера','<label>Адреса API<input id="apiPath" type="url" placeholder="https://…/v1/status"></label><button id="sync">Оновити</button><label>Зведення з диска<input id="snapshot" type="file" accept=".json"></label><output id="stats"></output>')+'<a class="cta" href="FDWebBridge.zip" download>Завантажити серверний комплект</a>')
 let out=$('stats')
 function display(d){if(!Number.isInteger(d.online)||d.online<0||typeof d.world!=='string')throw Error()
 out.textContent=d.world+' · Гравців у зведенні: '+d.online+' · Час у грі '+String(d.hour).padStart(2,'0')+':'+String(d.minute).padStart(2,'0')+(d.updated?' · '+new Date(d.updated).toLocaleString('uk-UA'):' · файл без перевірки актуальності')}
 $('apiPath').value=get('apiPath','https://hood-variable-vehicles-director.trycloudflare.com/v1/status')
 $('sync').onclick=async()=>{try{let u=new URL($('apiPath').value);if(u.protocol!=='https:'||u.pathname!=='/v1/status'||u.search||u.hash||u.username||u.password)throw Error()
 let r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error();const d=await r.json();if(!(Math.abs(Date.now()-Date.parse(d.updated))<100000))throw Error();display(d);if(u.href==='https://hood-variable-vehicles-director.trycloudflare.com/v1/status')localStorage.removeItem('fd_apiPath');else put('apiPath',u.href)}catch{out.textContent='Немає свіжого зведення. Перевір HTTPS, доступ і адресу /v1/status.'}}
 $('snapshot').onchange=async e=>{try{display(JSON.parse(await e.target.files[0].text()))}catch{out.textContent='Некоректне зведення.'}}
}
