const $=id=>document.getElementById(id),modal=$('panel'),nav=$('nav')
function menu(open){nav.classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>menu(!nav.classList.contains('open'))
function route(){
 menu(false)
 const key=location.hash.slice(1)||'home',t=$(key)
 for(const a of nav.children)a.classList.toggle('active',a.hash==='#'+key)
 if(t instanceof HTMLTemplateElement){$('detail').replaceChildren(t.content.cloneNode(true));modal.showModal();modal.scrollTop=0}
 else if(modal.open)modal.close()
 if(key==='home')scrollTo(0,0)
}
window.onhashchange=route;route()
modal.onclose=()=>{if($(location.hash.slice(1)) instanceof HTMLTemplateElement)history.replaceState(null,'',location.pathname);route()}
$('closePanel').onclick=()=>modal.close()
document.addEventListener('click',async e=>{
 const b=e.target.closest('.copy')
 if(!b)return
 const value=b.dataset.ip||'178.159.214.232:2300'
 try{await navigator.clipboard.writeText(value);b.dataset.original ||= b.textContent;b.textContent='Скопійовано ✓';clearTimeout(b.timeout);b.timeout=setTimeout(()=>b.textContent=b.dataset.original,1800)}catch{prompt('Скопіюй адресу',value)}
})
function displayLive(state,...fields){
 const bar=$('liveTop')
 bar.dataset.state=state
 bar.replaceChildren(...fields.map(value=>{const e=document.createElement('span');e.textContent=value;return e}))
 $('status').textContent=fields.join(' · ')
}
async function monitor(){
 try{const u=new URL(JSON.parse(localStorage.fd_apiPath||'null')||'https://hood-variable-vehicles-director.trycloudflare.com/v1/status');if(u.protocol==='https:'&&u.pathname==='/v1/status'&&!u.search&&!u.hash){const r=await fetch(u,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});const d=await r.json();if(r.ok&&Number.isInteger(d.online)&&Number.isFinite(Date.parse(d.updated))){displayLive('on','Онлайн: '+d.online+' / 50',String(d.world).toLowerCase()==='deerisle'?'Deer Isle':String(d.world),'Час у грі '+String(d.hour).padStart(2,'0')+':'+String(d.minute).padStart(2,'0'));return}}}catch{}
 try{
 const res=await fetch('https://api.battlemetrics.com/servers?filter[game]=dayz&filter[search]=178.159.214.232',{signal:AbortSignal.timeout(12000)})
 const server=(await res.json()).data.find(({attributes:s})=>s.ip==='178.159.214.232'&&+s.port===2300)?.attributes
 if(!server||!['online','offline'].includes(server.status))throw Error()
 if(server.status==='online')displayLive('on','Онлайн: '+server.players+' / 50','BattleMetrics')
 else displayLive('off','Офлайн','BattleMetrics')
 }catch{displayLive('unknown','Статус тимчасово недоступний')}
}
monitor();setInterval(()=>{if(!document.hidden)monitor()},30000)

const kyivClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const slots=['00:00','04:00','08:00','12:00','16:00','20:00']
function nextSlot(now){
 let at=Math.floor(now/60000)*60000
 for(let i=0;i<360;i++,at+=60000){
  const label=kyivClock.format(at)
  if(slots.includes(label))return {at,label}
 }
 throw Error('Kyiv schedule')
}
function level(sec){return sec<=0?0:sec<=300?5:sec<=600?10:sec<=900?15:30}
function countdown(sec){return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':')}

let target,lastTick=0
function tickRestart(){
 const now=Date.now()
 if(!target||now>=target.at+60000||now<lastTick||now-lastTick>60000){
  target=nextSlot(now)
  document.querySelectorAll('#schedule time').forEach(t=>t.classList.toggle('next',t.textContent===target.label))
 }
 lastTick=now
 const seconds=Math.max(0,Math.ceil((target.at-now)/1000)),warning=level(seconds)
 $('clock').textContent=countdown(seconds)
 $('nextTime').textContent=target.label+' · Київ'
 $('restart').dataset.level=warning
 $('rlabel').textContent=warning===0?'Плановий час рестарту':warning<=15?'⚠ До рестарту':'До рестарту'
}
tickRestart();setInterval(tickRestart,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tickRestart()})
