'use strict';
const $ = (id) => document.getElementById(id);
const pad = (n, width=2) => String(n).padStart(width,'0');
const allowed = new Set(['planned','active','passed','failed']);
const statusText = {planned:'Planned',active:'In progress',passed:'Passed',failed:'Failed'};
const fallback = {
  robot:{version:'v0.1 · CONCEPT',environment:'SIMULATION',physical:'Pending',experience:'None whatsoever.',status:'INITIALIZING',skills:[{icon:'↗',title:'Basic mobility',description:'Move without hitting every nearby wall.',unlocked:false},{icon:'◎',title:'Perception',description:'Understand what is in the way.',unlocked:false},{icon:'◇',title:'Autonomous navigation',description:'Find a route through an unfamiliar environment.',unlocked:false},{icon:'⌁',title:'Human interaction',description:'Survive unpredictable humans.',unlocked:false}]},
  missions:[{id:1,title:'Learning to exist.',description:'Move without hitting a wall. A surprisingly ambitious starting point.',status:'planned',attempts:0,current:true}]
};
let missions = fallback.missions;
let activeFilter = 'all';
function el(tag, className, value){const e=document.createElement(tag);if(className)e.className=className;if(value!==undefined)e.textContent=String(value);return e;}
function state(m){return allowed.has(m.status)?m.status:'planned';}
function pill(m){return el('span','status-pill '+state(m),statusText[state(m)]);}
function igLink(url){try{const u=new URL(url);if(u.protocol!=='https:'||!['instagram.com','www.instagram.com'].includes(u.hostname))return null;const a=el('a','','Watch on Instagram ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}}
function renderMissions(){
  const filtered=missions.filter(m=>activeFilter==='all'||state(m)===activeFilter);
  $('mission-count').textContent=pad(filtered.length);$('mission-list').replaceChildren();
  if(!filtered.length){$('mission-list').append(el('p','empty','No missions in this category yet. Humanity is waiting.'));return;}
  filtered.forEach(m=>{const row=el('article','mission-row');const info=el('div');info.append(el('h4','',m.title),el('p','',m.description));if(m.suggested_by)info.append(el('p','','Suggested by '+m.suggested_by));const link=igLink(m.instagram_url);if(link)info.append(link);row.append(el('span','mission-number','#'+pad(m.id,3)),info,pill(m));$('mission-list').append(row);});
}
function render(data){
  const r=data.robot;missions=[...data.missions].sort((a,b)=>Number(b.id)-Number(a.id));
  ['environment','physical','experience'].forEach(k=>{$(k).textContent=r[k];});$('robot-version').textContent=r.version;$('stat-status').textContent=r.status;
  $('stat-missions').textContent=pad(missions.filter(m=>state(m)==='passed').length);
  $('stat-attempts').textContent=pad(missions.reduce((sum,m)=>sum+(Number(m.attempts)||0),0));
  $('stat-skills').textContent=pad(r.skills.filter(s=>s.unlocked===true).length);
  const m=missions.find(m=>m.current)||missions.find(m=>state(m)==='active')||missions.find(m=>state(m)==='planned');
  const feature=$('current-mission');const info=feature.querySelector('.mission-info');info.replaceChildren();
  if(m){info.append(el('span','eyebrow','CURRENT MISSION / '+pad(m.id,3)),el('h3','',m.title),el('p','',m.description),pill(m));const link=igLink(m.instagram_url);if(link){info.append(document.createElement('br'),link);}feature.querySelector('.mission-art-label').textContent='TEST ENVIRONMENT / '+pad(m.id,3);}else{info.append(el('span','eyebrow','AWAITING INPUT'),el('h3','','Next mission pending.'),el('p','','The next challenge is up to humanity.'));feature.querySelector('.mission-art-label').textContent='AWAITING NEXT TEST';}
  renderMissions();
}
async function load(){
  try{const [robot,missions]=await Promise.all(['robot','missions'].map(async name=>{const res=await fetch('data/'+name+'.json',{cache:'no-cache'});if(!res.ok)throw Error('Data unavailable');return res.json();}));if(!Array.isArray(robot.skills)||!Array.isArray(missions))throw Error('Invalid data');render({robot,missions});}catch(e){$('data-notice').hidden=false;render(fallback);console.warn('NOBI data fallback:',e.message);}
}
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{activeFilter=button.dataset.filter;document.querySelectorAll('.filter').forEach(b=>{const selected=b===button;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});renderMissions();}));
const toggle=document.querySelector('.menu-toggle');const nav=$('nav');function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');}toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
render(fallback);load();
