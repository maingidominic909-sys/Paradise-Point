(function(){
 const $=id=>document.getElementById(id);
 const labels={page_view:'Page view',whatsapp_click:'WhatsApp link',phone_click:'Phone link',booking_link_click:'Booking link',maps_click:'Directions',booking_request_whatsapp:'Booking via WhatsApp',booking_request_call:'Booking call',booking_request_sms:'Booking SMS',other_contact_click:'Other contact'};
 function set(id,v){$(id).textContent=String(v??0)}
 function list(el,obj,format){
  const entries=Object.entries(obj||{}).filter(x=>x[1]>0);
  if(!entries.length){el.innerHTML='<p class="empty">No activity recorded yet.</p>';return}
  const max=Math.max(...entries.map(x=>x[1]),1);
  el.innerHTML=entries.map(([name,n])=>'<div class="barrow"><span>'+format(name)+'</span><strong>'+n+'</strong><div class="bar"><i style="width:'+Math.max(3,n/max*100)+'%"></i></div></div>').join('');
 }
 async function load(){
  try{
   const r=await fetch('/developer-analytics.php?action=summary',{credentials:'same-origin',cache:'no-store'});
   if(r.status===401){location.replace('/contact.html#booking');return}
   const j=await r.json();if(!j.ok)throw new Error('Unable to load');
   const s=j.summary;set('visitors',s.visitors);set('sessions',s.sessions);set('pageviews',s.counts.page_view||0);set('whatsapp',s.whatsapp);set('phone',s.phone);set('booking',s.booking_links);
   list($('pages'),s.pages,n=>n);
   list($('clicks'),s.clicks,n=>n);
   const daily=s.daily||[];const peak=Math.max(...daily.map(x=>x.views+x.clicks),1);
   $('daily').innerHTML=daily.map(x=>'<div class="barrow"><span>'+x.day+'</span><strong>'+x.views+' views · '+x.clicks+' clicks</strong><div class="bar"><i style="width:'+Math.max(2,(x.views+x.clicks)/peak*100)+'%"></i></div></div>').join('')||'<p class="empty">No activity recorded yet.</p>';
   const rows=s.recent||[];
   $('recent').innerHTML=rows.length?rows.map(x=>{
    const d=new Date(x.at);const time=new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(d);
    return '<tr><td>'+time+'</td><td><span class="pill">'+(labels[x.event]||x.event)+'</span></td><td></td><td></td><td></td></tr>';
   }).join(''):'<tr><td colspan="5" class="empty">No activity recorded yet. Accept analytics on the public site and test a few pages.</td></tr>';
   rows.forEach((x,i)=>{const tr=$('recent').rows[i];if(!tr)return;tr.cells[2].textContent=x.page||'';tr.cells[3].textContent=x.label||'—';tr.cells[4].textContent=x.source||'—'});
   $('status').textContent='Updated '+new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(new Date())+' · Last 30 days';
  }catch(e){$('status').textContent='Could not load analytics. Check that PHP is enabled and the private storage folder is writable.'}
 }
 $('logout').addEventListener('click',async()=>{try{await fetch('/developer-analytics.php?action=logout',{method:'POST',credentials:'same-origin'})}finally{location.replace('/contact.html#booking')}});
 load();
})();