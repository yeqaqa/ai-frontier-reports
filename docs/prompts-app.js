(function(){
var D=window.PROMPTS, items=D.items, list=document.getElementById('list'), empty=document.getElementById('empty'), stat=document.getElementById('stat'), cnt=document.getElementById('cnt'), q=document.getElementById('q'), fT=document.getElementById('topic'), fY=document.getElementById('type'), fS=document.getElementById('scene');
var TOPIC_ORDER=[]; items.forEach(function(it){ if(TOPIC_ORDER.indexOf(it.topic)<0) TOPIC_ORDER.push(it.topic) });
function opt(sel,arr){ arr.forEach(function(v){ var o=document.createElement('option'); o.value=v; o.textContent=v; sel.appendChild(o) }) }
opt(fT,TOPIC_ORDER);
var types=[]; items.forEach(function(it){ if(types.indexOf(it.type)<0) types.push(it.type) }); opt(fY,types.sort());
var scenes=[]; items.forEach(function(it){ it.scene.forEach(function(s){ if(scenes.indexOf(s)<0) scenes.push(s) }) }); opt(fS,scenes.sort());
function esc(s){ return String(s).replace(/[&<>]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c] }) }
function hl(s,toks){ var h=esc(s); toks.forEach(function(t){ if(!t) return; var re=new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'); h=h.replace(re,'<mark>$1</mark>') }); return h }
function norm(it){ return [it.id,it.title,it.topic,it.type,it.scene.join(' '),it.tags.join(' '),it.use,it.verify,it.body].join(' ').toLowerCase() }
items.forEach(function(it){ it._h=norm(it) });
function cur(){ return { q:q.value.trim().toLowerCase(), t:fT.value, y:fY.value, s:fS.value } }
function render(){
 var c=cur(), toks=c.q?c.q.split(/\s+/).filter(Boolean):[];
 var hit=items.filter(function(it){ if(c.t&&it.topic!==c.t) return false; if(c.y&&it.type!==c.y) return false; if(c.s&&it.scene.indexOf(c.s)<0) return false; return toks.every(function(t){ return it._h.indexOf(t)>=0 }) });
 list.innerHTML='';
 hit.forEach(function(it){
  var el=document.createElement('article'); el.className='pi';
  var tags='<span class="tag k">'+esc(it.topic)+'</span><span class="tag">'+esc(it.type)+'</span>'+it.scene.map(function(s){ return '<span class="tag">'+esc(s)+'</span>' }).join('');
  el.innerHTML='<div class="top"><span class="id">'+it.id+'</span><h2>'+hl(it.title,toks)+'</h2></div><div class="tags">'+tags+'</div><p class="use">适合：'+hl(it.use,toks)+'</p><div class="pb"><button class="cp" type="button">复制</button><pre>'+esc(it.body)+'</pre></div><p class="vf"><b>验收</b>　'+esc(it.verify)+'</p>';
  el.querySelector('.cp').addEventListener('click', function(){ var b=this; copy(it.body).then(function(){ b.textContent='已复制'; b.className='cp ok'; setTimeout(function(){ b.textContent='复制'; b.className='cp' },1600) }) });
  list.appendChild(el);
 });
 empty.className='pempty'+(hit.length?'':' on');
 stat.textContent=hit.length+' / '+items.length+' 条'+(c.q?'　关键词「'+c.q+'」':'');
 if(cnt) cnt.textContent=items.length+' 条';
 var near=document.getElementById('near');
 if(!hit.length){ var t0=(c.t||''); near.textContent=t0?'该专题下没有符合关键词的条目，试试清掉关键词。':'可试：周报、报错、配色、论文、邮件。' }
 var p=new URLSearchParams(); if(c.q)p.set('q',c.q); if(c.t)p.set('topic',c.t); if(c.y)p.set('type',c.y); if(c.s)p.set('scene',c.s);
 var qs=p.toString(); history.replaceState(null,'',qs?'?'+qs:location.pathname);
}
function copy(t){ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t); return new Promise(function(res,rej){ var a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); res() }catch(e){ rej(e) } document.body.removeChild(a) }) }
[q,fT,fY,fS].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render) });
document.getElementById('reset').addEventListener('click',function(){ q.value=''; fT.value=''; fY.value=''; fS.value=''; render(); q.focus() });
document.addEventListener('keydown',function(e){ if(e.key==='/'&&document.activeElement!==q){ e.preventDefault(); q.focus() } });
var u=new URLSearchParams(location.search); if(u.get('q'))q.value=u.get('q'); if(u.get('topic'))fT.value=u.get('topic'); if(u.get('type'))fY.value=u.get('type'); if(u.get('scene'))fS.value=u.get('scene');
render();
})();