async function startCatalog(){
const response=await fetch('../data/items.json');
if(!response.ok)throw Error(response.status);
const data=await response.json();

const cache=new Map();
async function loadPic(i){let [folder,part,slot]=i.split('/');let k='../data/'+folder+'/'+part;if(!cache.has(k))cache.set(k,fetch(k+'.json').then(r=>r.json()).catch(e=>{cache.delete(k);throw e}));return 'data:image/jpeg;base64,'+(await cache.get(k))[slot]}
const labels=['Стелі','Підлога','Настінні панно','Шпалери'],size=48;
labels.forEach((l,i)=>cat.add(new Option(l+' · '+data.filter(r=>r[4]===i).length,i)));
let a=[],pageNo=0,index=0;
function node(tag,t){let e=document.createElement(tag);e.textContent=t;return e}
function photo(r){if(!r[5])return node('p','Прев’ю не включено · '+r[2].split('\\').pop());let im=new Image();im.alt=r[1];loadPic(r[5]).then(src=>im.src=src).catch(()=>im.alt='Не вдалося завантажити. Оновіть сторінку.');return im}
async function copy(c,b){try{await navigator.clipboard.writeText(c);b.textContent='Скопійовано'}catch{prompt('Скопіюйте текст',c)}}
function show(i){index=(i+a.length)%a.length;let r=a[index];titleText.textContent=r[1];pic.replaceChildren(photo(r));cls.textContent=r[0];pathText.textContent=r[2];copyBtn.textContent='Копіювати код';share.textContent='Скопіювати посилання';share.onclick=()=>copy(location.href.split('#')[0]+'#'+r[0],share);copyBtn.onclick=()=>copy(r[0],copyBtn);if(!zoom.open)zoom.showModal()}
function draw(i){pageNo=i;let pages=Math.ceil(a.length/size);grid.replaceChildren();total.textContent='Знайдено '+a.length+' із '+data.length;page.textContent=pages?'Сторінка '+(i+1)+' з '+pages:'';prev.disabled=!i;next.disabled=i+1>=pages;jump.replaceChildren();for(let j=0;j<pages;j++)jump.add(new Option(j+1,j));jump.value=i;jump.hidden=!pages;
a.slice(i*size,(i+1)*size).forEach((r,j)=>{let el=node('article',''),view=node('button',''),b=node('button','Копіювати код');view.append(photo(r));view.onclick=()=>show(i*size+j);b.onclick=()=>copy(r[0],b);el.append(view,node('small',labels[r[4]]),node('strong',r[1]),node('code',r[0]),node('p',r[3]),b);let plus=node('button','＋ До списку');plus.onclick=()=>{let c=JSON.parse(localStorage.fdCart||'{}');c[r[0]]=(c[r[0]]||0)+1;localStorage.fdCart=JSON.stringify(c);plus.textContent='Додано · '+c[r[0]]};let fit=node('button','Приміряти в 3D');fit.onclick=()=>location.href='portal.html#studio';fit.onclick=()=>{localStorage.setItem('fd_finish'+r[4],JSON.stringify(r[0]));location.href='portal.html#studio'};el.append(plus,fit);grid.append(el)});if(!pages)grid.append(node('p','Збігів немає. Спробуйте інший номер або скиньте фільтри.'))}
const norm=t=>t.toLowerCase().replaceAll('і','i').replaceAll('’',"'");
function findRows(){let term=norm(q.value.trim());a=data.filter(r=>(!cat.value||+cat.value===r[4])&&(!mode.selectedIndex||!!r[5]===(mode.selectedIndex===1))&&norm(r.slice(0,3).join(' ')).includes(term));draw(0)}
q.oninput=cat.onchange=mode.onchange=findRows;reset.onclick=()=>{q.value=cat.value='';mode.selectedIndex=0;findRows()};function go(i){draw(i);scrollTo(0,0)}prev.onclick=()=>go(pageNo-1);next.onclick=()=>go(pageNo+1);jump.onchange=()=>go(+jump.value);left.onclick=()=>show(index-1);right.onclick=()=>show(index+1);closeBtn.onclick=()=>zoom.close();zoom.onkeydown=e=>{if(e.key==='ArrowRight')right.click();if(e.key==='ArrowLeft')left.click()};findRows()


loadPic(data[1][5]).then(u=>document.body.style.setProperty('--art','url('+u+')'))
function deep(){let i=data.findIndex(r=>r[0]===location.hash.slice(1));if(i>=0){reset.onclick();draw(Math.floor(i/size));show(i)}}deep();window.onhashchange=deep;

}
startCatalog().catch(()=>document.getElementById('total').textContent='Не вдалося завантажити каталог. Оновіть сторінку.');

