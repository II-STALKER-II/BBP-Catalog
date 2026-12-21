async function studio(){
 show('<p>Обертай кімнату мишею або пальцем. Це макет для порівняння оздоблення. Масштаб текстур у грі може відрізнятися.</p><a class="cta" href="#model">Відкрити власну 3D-модель →</a><div id="room"><div id="cube"><i></i><i></i><i></i><i></i><i></i><i hidden></i></div></div><label>Масштаб<input type="range" id="scale" min="60" max="160" value="100"></label><button id="center">Скинути ракурс</button><button id="addSet">До списку покупок</button><a href="#market" class="cta">Мій список →</a><div id="choices" class="cols"></div><output id="feedback"></output>')
 const room=$('room'),cube=$('cube'),faces=cube.children,scale=$('scale'),feedback=$('feedback'),choices=$('choices')
 let x=-7,y=12,last
 function rotate(){cube.style.transform='scale('+Math.min(room.clientWidth/620,room.clientHeight/390)*scale.value/100+') rotateX('+x+'deg) rotateY('+y+'deg)'}
 room.onpointerdown=e=>{last=[e.clientX,e.clientY];room.setPointerCapture(e.pointerId)}
 room.onpointermove=e=>{if(!last)return;y=Math.max(-40,Math.min(40,y+(e.clientX-last[0])/4));x=Math.max(-26,Math.min(26,x-(e.clientY-last[1])/4));last=[e.clientX,e.clientY];rotate()}
 room.onlostpointercapture=()=>last=null
 $('center').onclick=()=>{x=-7;y=12;scale.value=100;rotate()}
 scale.oninput=rotate;rotate();new ResizeObserver(rotate).observe(room)
 const add=$('addSet');add.disabled=true
 try{
 let data=await fetch('../data/items.json').then(r=>r.json())
 if(!room.isConnected)return
 let controls=[],cache=new Map()
 for(const c of [3,1,0,2]){
 let rows=data.filter(r=>r[4]===c&&r[5]),label=document.createElement('label'),select=document.createElement('select')
 label.textContent=['Стеля','Підлога','Настінне панно','Шпалери'][c]
 if(c===2)select.add(new Option('Без панно',''))
 rows.forEach(r=>select.add(new Option(r[1],r[0])))
 const saved=get('finish'+c,null)
 if(saved!==null&&Array.from(select.options).some(o=>o.value===saved))select.value=saved
 label.append(select);choices.append(label);controls.push(select)
 async function paint(){
 let id=select.value,row=rows.find(r=>r[0]===id)
 const targets=[[4],[3],[5],[0,1,2]][c]
 if(!row){targets.forEach(j=>faces[j].hidden=true);return}
 let [f,p,n]=row[5].split('/'),url='../data/'+f+'/'+p+'.json'
 try{if(!cache.has(url))cache.set(url,fetch(url).then(r=>r.json()));let src=(await cache.get(url))[n];if(!src)throw Error()
 if(select.value!==id)return
 targets.forEach(j=>{faces[j].hidden=false;faces[j].style.backgroundImage='url(data:image/jpeg;base64,'+src+')'})
 }catch{cache.delete(url);feedback.textContent='Не завантажено '+row[1];targets.forEach(j=>faces[j].style.backgroundImage='none')}
 }
 select.onchange=()=>{put('finish'+c,select.value);paint()};paint()
 }
 add.disabled=false;add.onclick=()=>{let cart=JSON.parse(localStorage.fdCart||'{}')
 controls.forEach(s=>{if(s.value)cart[s.value]=(cart[s.value]||0)+1})
 localStorage.fdCart=JSON.stringify(cart);feedback.textContent='Додано по одному зразку кожного оздоблення.'}
 }catch{feedback.textContent='Не вдалося завантажити каталог. Спробуй оновити сторінку.'}
}
function model(){
 show('<p>Перегляд геометрії транспорту, одягу й спорядження. Відкрий свій файл OBJ до 12 МБ без матеріалів. Для P3D спочатку експортуй модель у OBJ.</p><input type="file" id="obj" accept=".obj" aria-label="Модель OBJ"><output id="info"></output><canvas width="900" height="600" id="scene" style="width:100%;touch-action:none;background:#0a120e"></canvas><label>Масштаб<input type="range" min="30" max="240" value="100" id="size"></label><button id="resetCam">Скинути ракурс</button><a class="cta" href="#studio">До кімнати BBP</a>')
 const canvas=$('scene'),ctx=canvas.getContext('2d'),info=$('info'),size=$('size')
 let v=[],faces=[],yaw=.6,pitch=-.3,last,frame
 function draw(){
 ctx.clearRect(0,0,900,600)
 ctx.strokeStyle='#253729';ctx.beginPath()
 for(let i=0;i<900;i+=45){ctx.moveTo(i,0);ctx.lineTo(i,600);ctx.moveTo(0,i);ctx.lineTo(900,i)}ctx.stroke()
 const s=Math.sin(yaw),c=Math.cos(yaw),u=Math.sin(pitch),w=Math.cos(pitch)
 let pts=v.map(([x,y,z])=>{let a=x*c+z*s,b=z*c-x*s,d=y*u+b*w,k=4.5*size.value/(2.5-d);return [450+a*k,300-(y*w-b*u)*k,d]})
 const list=faces.map(([a,b,c])=>[pts[a],pts[b],pts[c],pts[a][2]+pts[b][2]+pts[c][2]]).sort((a,b)=>a[3]-b[3])
 for(const [a,b,c] of list){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=190*(b[2]-a[2]),ex=c[0]-a[0],ey=c[1]-a[1],ez=190*(c[2]-a[2])
 let x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex
 let lum=Math.abs((.25*x-.65*y+.68*z)/(Math.hypot(x,y,z)||1))
 ctx.fillStyle='hsl(96 35% '+(16+lum*56)+'%)';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fill();ctx.stroke()
 }
 }
 function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 function load(text){
 let vertices=[],triangles=[]
 for(let row of text.split(/\r?\n/)){
 let [key,...args]=row.split('#')[0].trim().split(/\s+/)
 if(key==='v'){
 let p=args.slice(0,3).map(Number);if(p.length!==3||p.some(x=>!Number.isFinite(x)||Math.abs(x)>1e10)||vertices.length>=100000)throw Error();vertices.push(p)
 }else if(key==='f'){
 let idx=args.map(s=>Number(s.split('/')[0])).map(n=>n<0?vertices.length+n:n-1)
 if(idx.some(n=>!Number.isInteger(n)||n<0||n>=vertices.length))throw Error()
 for(let i=2;i<idx.length;i++){triangles.push([idx[0],idx[i-1],idx[i]]);if(triangles.length>40000)throw Error()}
 }}
 if(!triangles.length)throw Error()
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 for(let p of vertices)p.forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)})
 let r=Math.max(...hi.map((x,i)=>x-lo[i]))/2;if(!r)throw Error()
 v=vertices.map(p=>p.map((x,i)=>(x-(hi[i]+lo[i])/2)/r));faces=triangles;info.textContent=v.length+' вершин · '+faces.length+' трикутників';draw()
 }
 $('obj').onchange=async e=>{try{let f=e.target.files[0];if(!f||f.size>12582912)throw Error();load(await f.text())}catch{info.textContent='Файл не відкрито. Перевір OBJ, до 40 000 трикутників.'}}
 canvas.onpointerdown=e=>{last=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>last=null
 canvas.onpointermove=e=>{if(!last)return;yaw+=(e.clientX-last[0])*.013;pitch+=(e.clientY-last[1])*.013;last=[e.clientX,e.clientY];refresh()}
 size.oninput=refresh;$('resetCam').onclick=()=>{yaw=.6;pitch=-.3;size.value=100;refresh()}
 load('v -1 -.6 -.7\nv 1 -.6 -.7\nv 1 .6 -.7\nv -1 .6 -.7\nv -1 -.6 .7\nv 1 -.6 .7\nv 1 .6 .7\nv -1 .6 .7\nf 1 2 3 4\nf 5 6 7 8\nf 1 2 6 5\nf 4 3 7 8\nf 2 3 7 6\nf 1 4 8 5')
 info.textContent='Тестовий блок · перетягни для обертання'
}
