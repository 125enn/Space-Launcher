'use strict';
const appsEl=document.getElementById('apps'),countEl=document.getElementById('count'),statusEl=document.getElementById('status');
const icons=['✉','◉','▶','☁','▣','✦','◎','◇'];
function safeHost(url){try{return new URL(url).hostname;}catch{return url;}}
async function render(){
 const apps=await window.spaceLauncher.list(); countEl.textContent=`${apps.length} APP${apps.length===1?'':'S'}`; appsEl.replaceChildren();
 if(!apps.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='No apps yet. Add your first website below to get started.';appsEl.append(empty);return;}
 apps.forEach((app,index)=>{const card=document.createElement('article');card.className='app-card';const icon=document.createElement('div');icon.className='app-icon';icon.textContent=icons[index%icons.length];const name=document.createElement('strong');name.textContent=app.name;const host=document.createElement('small');host.textContent=safeHost(app.url);const actions=document.createElement('div');actions.className='app-actions';const open=document.createElement('button');open.textContent='Launch ↗';open.addEventListener('click',async()=>{try{await window.spaceLauncher.open(app.id);}catch(e){statusEl.textContent=e.message;}});const remove=document.createElement('button');remove.className='remove';remove.textContent='Remove';remove.addEventListener('click',async()=>{await window.spaceLauncher.remove(app.id);render();});actions.append(open,remove);card.append(icon,name,host,actions);appsEl.append(card);});
}
document.getElementById('add-form').addEventListener('submit',async event=>{event.preventDefault();statusEl.textContent='';try{await window.spaceLauncher.add({name:document.getElementById('app-name').value,url:document.getElementById('app-url').value});event.target.reset();statusEl.textContent='Website added successfully.';await render();}catch(error){statusEl.textContent=error.message||'Could not add this website.';}});
render();
