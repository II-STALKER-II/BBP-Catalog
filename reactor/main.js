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
 try{const u=new URL(JSON.parse(localStorage.fd_apiPath||'null')||'https://hood-variable-vehicles-director.trycloudflare.com/v1/status');if(u.protocol==='https:'&&u.pathname==='/v1/status'&&!u.search&&!u.hash){const r=await fetch(u,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});const d=await r.json();if(r.ok&&Number.isInteger(d.online)&&Number.isFinite(Date.parse(d.updated))){displayLive('on','Онлайн: '+d.online,String(d.world).toLowerCase()==='deerisle'?'Deer Isle':String(d.world),'Час у грі '+String(d.hour).padStart(2,'0')+':'+String(d.minute).padStart(2,'0'));return}}}catch{}
 try{
 const res=await fetch('https://api.battlemetrics.com/servers?filter[game]=dayz&filter[search]=178.159.214.232',{signal:AbortSignal.timeout(12000)})
 const server=(await res.json()).data.find(({attributes:s})=>s.ip==='178.159.214.232'&&+s.port===2300)?.attributes
 if(!server||!['online','offline'].includes(server.status))throw Error()
 if(server.status==='online')displayLive('on','Онлайн: '+server.players+' / '+server.maxPlayers,'BattleMetrics')
 else displayLive('off','Офлайн','BattleMetrics')
 }catch{displayLive('unknown','Статус тимчасово недоступний')}
}
monitor();setInterval(()=>{if(!document.hidden)monitor()},30000)
