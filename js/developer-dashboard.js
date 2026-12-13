(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const labels={page_view:'Page view',whatsapp_click:'WhatsApp link',phone_click:'Phone link',booking_link_click:'Booking link',maps_click:'Directions',link_click:'Link click',button_click:'Button click',booking_request_whatsapp:'Booking via WhatsApp',booking_request_call:'Booking call',booking_request_sms:'Booking SMS',other_contact_click:'Other contact'};
 const number=n=>new Intl.NumberFormat('en-KE').format(Number(n)||0);
 function status(message,type){const el=$('status');el.textContent=message;el.className='status'+(type?' '+type:'');}
 function renderBars(id,obj){
  const el=$(id);el.replaceChildren();
  const entries=Object.entries(obj||{}).filter(([,v])=>Number(v)>0);
  if(!entries.length){const p=document.createElement('p');p.className='empty';p.textContent='No activity recorded yet.';el.append(p);return;}
  const max=Math.max(...entries.map(([,v])=>Number(v)),1);
  entries.forEach(([name,value])=>{
   const row=document.createElement('div');row.className='barrow';
   const label=document.createElement('span');label.className='name';label.textContent=name;
   const count=document.createElement('strong');count.textContent=number(value);
   const track=document.createElement('div');track.className='bar';
   const fill=document.createElement('i');fill.style.width=Math.max(3,Number(value)/max*100)+'%';
   track.append(fill);row.append(label,count,track);el.append(row);
  });
 }
 function renderDaily(data){
  const el=$('daily');el.replaceChildren();
  const days=Array.isArray(data)?data:[];
  const peak=Math.max(1,...days.map(x=>(Number(x.views)||0)+(Number(x.clicks)||0)));
  days.forEach(item=>{
   const day=document.createElement('div');day.className='day';
   const bars=document.createElement('div');bars.className='day-bars';
   const views=document.createElement('i');views.title=number(item.views)+' page views';views.style.height=Math.max(2,(Number(item.views)||0)/peak*100)+'%';
   const clicks=document.createElement('i');clicks.className='clicks';clicks.title=number(item.clicks)+' clicks';clicks.style.height=Math.max(2,(Number(item.clicks)||0)/peak*100)+'%';
   bars.append(views,clicks);
   const label=document.createElement('label');label.textContent=(item.day||'').slice(5);
   label.title=item.day||'';day.append(bars,label);el.append(day);
  });
  if(!days.length){const p=document.createElement('p');p.className='empty';p.textContent='No activity recorded yet.';el.append(p);}
 }
 function renderRecent(rows){
  const body=$('recent');body.replaceChildren();
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=5;td.className='empty';td.textContent='No activity recorded yet. Once analytics consent is accepted, visits and clicks will appear here.';tr.append(td);body.append(tr);return;}
  rows.forEach(item=>{
   const tr=document.createElement('tr');
   const date=new Date(item.at);
   const values=[
    Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(date),
    labels[item.event]||String(item.event||'Activity'),
    item.page||'—',item.label||'—',item.source||'—'
   ];
   values.forEach((value,index)=>{const td=document.createElement('td');td.textContent=value;if(index===1){const pill=document.createElement('span');pill.className='pill';pill.textContent=value;td.replaceChildren(pill);}tr.append(td);});
   body.append(tr);
  });
 }
 let lockStarted=false;
 const lockUrl='/developer-analytics.php?action=lock';
 function sendLockBeacon(){
  if(lockStarted)return;
  lockStarted=true;
  try{
   if(navigator.sendBeacon){
    navigator.sendBeacon(lockUrl,new Blob(['{}'],{type:'application/json'}));
   }else{
    fetch(lockUrl,{method:'POST',credentials:'same-origin',keepalive:true,headers:{'Content-Type':'application/json'},body:'{}'}).catch(()=>{});
   }
  }catch(_){}
 }
 async function lockAndLeave(){
  if(lockStarted){location.replace('/contact.html#booking');return;}
  lockStarted=true;
  try{
   await fetch(lockUrl,{method:'POST',credentials:'same-origin',keepalive:true,cache:'no-store',headers:{'Content-Type':'application/json'},body:'{}'});
  }catch(_){}
  location.replace('/contact.html#booking');
 }
 document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden')sendLockBeacon();
  else if(lockStarted)location.replace('/contact.html#booking');
 });
 window.addEventListener('pagehide',sendLockBeacon);
 window.addEventListener('pageshow',function(event){
  if(event.persisted){lockAndLeave();}
 });
 async function load(){
  try{
   const response=await fetch('/developer-analytics.php?action=summary',{credentials:'same-origin',cache:'no-store'});
   if(response.status===401){location.replace('/contact.html#booking');return;}
   const result=await response.json();if(!response.ok||!result.ok)throw new Error('Analytics could not be loaded.');
   const s=result.summary||{};
   $('visitors').textContent=number(s.visitors);$('sessions').textContent=number(s.sessions);
   $('pageviews').textContent=number((s.counts||{}).page_view);
   $('whatsapp').textContent=number(s.whatsapp);$('phone').textContent=number(s.phone);$('booking').textContent=number(s.booking_links);
   renderDaily(s.daily);renderBars('pages',s.pages);renderBars('clicks',s.clicks);renderRecent(s.recent||[]);
   status('Updated '+new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(new Date())+' · Rolling 30 days');
  }catch(error){status('Could not load analytics. Check the Vercel analytics service and database connection.','error');}
 }
 $('reset').addEventListener('click',async function(){
  const button=this;
  button.disabled=true;
  button.innerHTML='↻ <span>Resetting…</span>';
  status('Clearing all recorded visitor and click data…');
  try{
   const response=await fetch('/developer-analytics.php?action=reset',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:'{}'});
   const result=await response.json();
   if(response.status===401){location.replace('/contact.html#booking');return;}
   if(!response.ok||!result.ok)throw new Error(result.message||'Reset failed.');
   $('visitors').textContent='0';$('sessions').textContent='0';$('pageviews').textContent='0';
   $('whatsapp').textContent='0';$('phone').textContent='0';$('booking').textContent='0';
   renderDaily(Array.isArray(result.daily)?result.daily:[]);
   renderBars('pages',{});renderBars('clicks',{});renderRecent([]);
   status('Analytics successfully reset. New visitor activity will start counting from zero.','success');
  }catch(error){status(error.message||'Could not reset analytics. Please try again.','error');}
  finally{button.disabled=false;button.innerHTML='↻ <span>Reset data</span>';}
 });
 $('logout').addEventListener('click',function(){this.disabled=true;lockAndLeave();});
 load();
})();