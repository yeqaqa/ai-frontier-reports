(function(){
var D = window.DATA, MS = window.MILESTONES || [], c = document.getElementById("c"), ctx = c.getContext("2d");
var SEAMT = +new Date("2026-09-01T00:00:00");
var ENDT  = +new Date((D.range && D.range[1]) || "2026-11-30T23:59:59");
var Y0 = 2017, NY = 10;
var W=0,H=0,dpr=1,pad={l:64,r:500,t:200,b:242},plotL=64,plotR=0,seamX=0,histSeg=0;
var S0=D.scoreDomain[0], S1=D.scoreDomain[1];
var nowT=ENDT, targetT=ENDT, playing=false, stars=[], parts=[], lastRows="", hover=null, sel=null;
var models = D.models.map(function(m){ return {id:m.id,name:m.name,vendor:m.vendor,color:D.vendors[m.vendor]||"#9E9E9E",date:+new Date(m.date),score:m.score,tag:m.tag}; }).sort(function(a,b){return b.score-a.score;});
var unmeasured = D.unmeasured.map(function(u){ return {id:u.id,name:u.name,vendor:u.vendor,date:+new Date(u.date)}; });
var events = D.events.map(function(e){ return {t:+new Date(e[0]),d:e[0].slice(5),ti:e[1],x:e[2]}; }).sort(function(a,b){return a.t-b.t;});
var ms = MS.map(function(m){ return {t:+new Date(m[0]),d:m[0].slice(5),ti:m[1],x:m[2],y:0,row:0}; });

function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function lerp(a,b,k){return a+(b-a)*k;}
function hexA(h,a){var n=parseInt(h.slice(1),16);return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")";}
function p2(n){return n<10?"0"+n:""+n;}
function yearStart(y){ return +new Date(y+"-01-01T00:00:00"); }
function yearEnd(y){ return y>=2026 ? SEAMT : +new Date((y+1)+"-01-01T00:00:00"); }
function histX(t){
  var d=new Date(t), y=d.getFullYear();
  if(y<Y0) return plotL;
  if(y>2026) return seamX;
  var i=y-Y0, f=clamp((t-yearStart(y))/(yearEnd(y)-yearStart(y)),0,1);
  return plotL + (i+f)*histSeg;
}
function recentX(t){ return seamX + (t-SEAMT)/(ENDT-SEAMT)*(plotR-seamX); }
function X(t){ return t<SEAMT ? histX(t) : recentX(t); }
function Y(s){ return pad.t + (1-(s-S0)/(S1-S0))*(H-pad.t-pad.b); }
function axisY(){ return H-pad.b; }

function layoutMilestones(){
  var lastX=[-999,-999,-999];
  ms.slice().sort(function(a,b){return a.t-b.t;}).forEach(function(e){
    var x=X(e.t), row=0;
    var gap = e.t>=SEAMT ? 108 : 26;
    for(var r=0;r<3;r++){ if(x-lastX[r] > gap){ row=r; break; } if(r===2) row=2; }
    lastX[row]=x; e.row=row; e.y=axisY()+32+row*15;
  });
}

function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2);
  W=window.innerWidth; H=window.innerHeight;
  c.width=W*dpr; c.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  plotL=pad.l; plotR=W-pad.r;
  seamX = plotL + (plotR-plotL)*0.34;
  histSeg = (seamX-plotL)/NY;
  stars=[];
  for(var i=0;i<200;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.1+.2,a:Math.random()*.12+.03,ph:Math.random()*6.28});
  parts=[];
  models.forEach(function(m){ for(var i=0;i<34;i++) parts.push({m:m,p:Math.random(),sp:.04+Math.random()*.14,r:.45+Math.random()*1.05,a:.11+Math.random()*.3}); });
  layoutMilestones();
}
window.addEventListener("resize",resize);

function drawGrid(){
  ctx.textAlign="right"; ctx.textBaseline="middle"; ctx.font="10px Consolas,monospace";
  [66,62,58,54,50,43].forEach(function(v){
    var y=Y(v);
    ctx.strokeStyle="rgba(255,255,255,.04)"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(seamX,y+.5); ctx.lineTo(plotR,y+.5); ctx.stroke();
    ctx.fillStyle="#33373D"; ctx.fillText(String(v), seamX-10, y);
  });
}

function drawHistoryZone(){
  var aY=axisY();
  ctx.fillStyle="rgba(255,255,255,.014)"; ctx.fillRect(plotL, pad.t-24, seamX-plotL, aY-pad.t+24);
  for(var i=0;i<NY;i++){
    var x=plotL+i*histSeg;
    ctx.strokeStyle="rgba(255,255,255,.035)"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x+.5,pad.t); ctx.lineTo(x+.5,aY+6); ctx.stroke();
    if(i%2===0){ ctx.fillStyle="#3A3E44"; ctx.font="9.5px Consolas,monospace"; ctx.textAlign="left"; ctx.textBaseline="top";
    ctx.fillText(String(Y0+i), x+5, aY+10); }
  }
  ctx.strokeStyle="rgba(255,255,255,.10)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(plotL,aY+.5); ctx.lineTo(seamX,aY+.5); ctx.stroke();
  ctx.fillStyle="#4A4F56"; ctx.font="9.5px Consolas,monospace"; ctx.textAlign="left"; ctx.textBaseline="alphabetic";
  ctx.fillText("2017 — 2026.08　里程碑：点菱形看事件", plotL+8, pad.t+20);
  ctx.strokeStyle="rgba(192,138,90,.35)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(seamX+.5,pad.t-30); ctx.lineTo(seamX+.5,aY+22); ctx.stroke();
  ctx.save(); ctx.translate(seamX-6, pad.t+250); ctx.rotate(-Math.PI/2);
  ctx.fillStyle="#7A6248"; ctx.font="9.5px Consolas,monospace"; ctx.textAlign="left"; ctx.textBaseline="alphabetic";
  ctx.fillText("2026.09 · 边界", 0, 0); ctx.restore();
}

function drawRecentAxis(){
  var aY=axisY();
  ctx.strokeStyle="rgba(255,255,255,.12)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(seamX,aY+.5); ctx.lineTo(plotR,aY+.5); ctx.stroke();
  for(var t=SEAMT; t<=ENDT; t+=14*86400000){
    var x=recentX(t), dd=new Date(t);
    ctx.strokeStyle="rgba(255,255,255,.10)"; ctx.beginPath(); ctx.moveTo(x+.5,aY); ctx.lineTo(x+.5,aY+5); ctx.stroke();
    ctx.fillStyle="#3A3E44"; ctx.font="9.5px Consolas,monospace"; ctx.textAlign="center"; ctx.textBaseline="top";
    ctx.fillText((dd.getMonth()+1)+"."+p2(dd.getDate()), x, aY+9);
  }
  var ed=new Date(ENDT);
  ctx.strokeStyle="rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(plotR-.5,aY); ctx.lineTo(plotR-.5,aY+5); ctx.stroke();
  ctx.fillStyle="#5A5F66"; ctx.font="9.5px Consolas,monospace"; ctx.textAlign="right"; ctx.textBaseline="top";
  ctx.fillText((ed.getMonth()+1)+"."+p2(ed.getDate()), plotR, aY+9);
  ctx.fillStyle="#2E3338"; ctx.font="10px 'Microsoft YaHei',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="alphabetic";
  ctx.fillText("9–10 月：本库从 11 月才开始收集", (seamX+recentX(+new Date("2026-11-01T00:00:00")))/2, pad.t+22);
  if(!models.some(function(m){return nowT>=m.date;})){
    ctx.fillStyle="#5A5F66"; ctx.font="13px 'Microsoft YaHei',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText("这段时间还没有分数 —— 往右拖，或点左边的菱形看历史事件", (seamX+plotR)/2, (pad.t+axisY())/2);
  }
}

function drawMilestones(){
  ms.forEach(function(e){
    var x=X(e.t), inHist=e.t<SEAMT, on = (hover===e||sel===e);
    ctx.strokeStyle = inHist ? "rgba(192,138,90,.16)" : "rgba(192,138,90,.26)";
    ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x+.5,axisY()+2); ctx.lineTo(x+.5,e.y-6); ctx.stroke();
    ctx.save(); ctx.translate(x,e.y); ctx.rotate(Math.PI/4);
    ctx.fillStyle = on ? "#F0C08A" : (inHist ? "rgba(192,138,90,.6)" : "#C08A5A");
    var s = on?4.2:3.2; ctx.fillRect(-s,-s,s*2,s*2); ctx.restore();
    if(on){
      ctx.fillStyle="rgba(240,192,138,.14)"; ctx.beginPath(); ctx.arc(x,e.y,13,0,6.284); ctx.fill();
    }

  });
}

function drawTrack(m, headX, ghost){
  var x0=X(m.date); if(headX<=x0) return;
  var y=Y(m.score); ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(headX,y);
  if(ghost){ ctx.strokeStyle=hexA(m.color,.05); ctx.lineWidth=1; ctx.stroke(); return; }
  function grad(lo,hi){ var g=ctx.createLinearGradient(x0,0,headX,0);
    g.addColorStop(0,hexA(m.color,lo)); g.addColorStop(.55,hexA(m.color,(lo+hi)/2)); g.addColorStop(1,hexA(m.color,hi)); return g; }
  ctx.strokeStyle=grad(0,.55); ctx.lineWidth=13; ctx.shadowColor=hexA(m.color,.5); ctx.shadowBlur=18; ctx.stroke();
  ctx.shadowBlur=8; ctx.strokeStyle=grad(.02,.78); ctx.lineWidth=5.2; ctx.stroke();
  ctx.shadowBlur=0; ctx.strokeStyle=grad(.06,1); ctx.lineWidth=1.7; ctx.stroke();
}

function drawHead(m,x,y,dim){
  var g=ctx.createRadialGradient(x,y,0,x,y,40);
  g.addColorStop(0,"rgba(255,250,240,"+(dim?.22:.85)+")");
  g.addColorStop(.22,hexA(m.color,dim?.16:.5));
  g.addColorStop(1,hexA(m.color,0));
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,40,0,6.284); ctx.fill();
  ctx.fillStyle=dim?hexA(m.color,.45):"#FFFDF7"; ctx.beginPath(); ctx.arc(x,y,dim?2.6:4.2,0,6.284); ctx.fill();
}

function drawParticles(dt){
  ctx.globalCompositeOperation="lighter";
  var headX=recentX(Math.min(nowT,ENDT));
  models.forEach(function(m){
    if(nowT<m.date) return;
    var x0=X(m.date), y=Y(m.score);
    if(headX<=x0) return;
    parts.forEach(function(p){
      if(p.m!==m) return;
      p.p += p.sp*dt*(playing?1.7:1);
      if(p.p>1) p.p=.72+Math.random()*.28;
      var x=lerp(x0,headX,p.p), fade=Math.pow(p.p,.7);
      ctx.fillStyle=hexA(m.color,p.a*fade*.9); ctx.beginPath(); ctx.arc(x,y,p.r,0,6.284); ctx.fill();
      ctx.fillStyle=hexA("#FFF6E8",p.a*fade*.42); ctx.beginPath(); ctx.arc(x,y,p.r*.45,0,6.284); ctx.fill();
    });
  });
  ctx.globalCompositeOperation="source-over";
}

function drawLabels(rel){
  var items=rel.map(function(m){return {m:m,y:Y(m.score)};}).sort(function(a,b){return a.y-b.y;});
  var ly=items.map(function(i){return i.y;});
  for(var i=1;i<ly.length;i++) if(ly[i]-ly[i-1]<40) ly[i]=ly[i-1]+40;
  var hx=recentX(nowT)+24;
  items.forEach(function(it,i){
    if(Math.abs(ly[i]-it.y)>2){
      ctx.strokeStyle="rgba(255,255,255,.10)"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(hx-16,it.y); ctx.lineTo(hx-5,ly[i]-4); ctx.stroke();
    }
    ctx.textAlign="left"; ctx.textBaseline="alphabetic";
    ctx.fillStyle="#EDE9E1"; ctx.font="600 13px 'Microsoft YaHei','PingFang SC',sans-serif";
    ctx.fillText(it.m.name,hx,ly[i]);
    ctx.fillStyle="#7F858C"; ctx.font="10px Consolas,monospace";
    ctx.fillText(it.m.score.toFixed(1),hx,ly[i]+14);
  });
}

function drawCursor(){
  var x=recentX(clamp(nowT,SEAMT,ENDT));
  ctx.strokeStyle="rgba(255,248,236,.24)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(x+.5,pad.t-16); ctx.lineTo(x+.5,axisY()+8); ctx.stroke();
}

function released(){ return models.filter(function(m){return nowT>=m.date;}); }

function syncDOM(){
  var d=new Date(nowT);
  document.getElementById("date").textContent=d.getFullYear()+"."+p2(d.getMonth()+1)+"."+p2(d.getDate());
  var rel=released(), lead=document.getElementById("lead"), meta=document.getElementById("meta");
  if(nowT<=SEAMT+1000){
    lead.innerHTML="边界 · 左边是里程碑历史";
    meta.innerHTML="拖不回 9 月以前　<i>|</i>　历史区只放事件，不放分数";
  } else if(rel.length){
    lead.innerHTML="第 1 名 · <b>"+rel[0].name+"</b>　"+rel[0].vendor;
    meta.innerHTML="AA v5.0.1　"+rel[0].score.toFixed(1)+" 分"+(rel[1]?"　领先第 2 名 "+(rel[0].score-rel[1].score).toFixed(1)+" 分":"");
  } else {
    lead.innerHTML="这段时间还没有第三方实测";
    meta.textContent="AA v5.0.1";
  }
  document.getElementById("mCount").textContent=rel.length;
  document.getElementById("eCount").textContent=events.filter(function(e){return e.t<=nowT;}).length;
  var key=rel.map(function(m){return m.id;}).join(",");
  if(key!==lastRows){
    lastRows=key;
    var rows=rel.map(function(m,i){
      return '<div class="row" data-id="'+m.id+'"><span class="n">'+(i+1)+'</span><span class="t"><span class="dot" style="background:'+m.color+'"></span>'+m.name+'<em>'+m.vendor+'</em></span><span class="s">'+m.score.toFixed(1)+'</span></div>';
    }).join("");
    var off=unmeasured.filter(function(u){return u.date<=nowT;}).length;
    if(off) rows+='<div class="row off"><span class="n">—</span><span class="t">另有 '+off+' 款无第三方实测<em>不参与排名</em></span><span class="s"></span></div>';
    document.getElementById("rows").innerHTML=rows;
  }
  var k=document.getElementById("knob"), f=document.getElementById("fill");
  var pct=(recentX(clamp(nowT,SEAMT,ENDT))-plotL)/(plotR-plotL)*100;
  k.style.left=pct+"%"; f.style.width=pct+"%";
  var el=document.getElementById("cap");
  if(hover){
    el.innerHTML='<span class="d">'+hover.d+'</span><b>'+hover.ti+'</b>'+hover.x+'<span class="d" style="margin-left:14px">点菱形看详情</span>';
  } else if(nowT<=SEAMT+1000){
    el.innerHTML='<span class="d">2017 → 2026.08</span><b>'+ms.length+' 个里程碑</b>拖动到边界会停住；点上方的菱形看具体事件　·　2025-02 至 2026-10 待补';
  } else {
    var cap=events.filter(function(e){return e.t<=nowT;}).pop();
    el.innerHTML=cap?'<span class="d">'+cap.d+'</span><b>'+cap.ti+'</b>'+cap.x:'';
  }
}

function draw(dt){
  ctx.fillStyle="#0A0B0D"; ctx.fillRect(0,0,W,H);
  var tt=Date.now()/1000;
  stars.forEach(function(s){ var a=s.a*(.72+.28*Math.sin(tt*.6+s.ph));
    ctx.fillStyle="rgba(185,194,208,"+a.toFixed(3)+")"; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.284); ctx.fill(); });
  drawGrid(); drawHistoryZone(); drawRecentAxis(); drawMilestones();
  var rel=released();
  models.forEach(function(m){ if(nowT<m.date) drawTrack(m,plotR,true); });
  rel.forEach(function(m){ drawTrack(m,recentX(nowT),false); });
  drawParticles(dt); drawCursor();
  rel.forEach(function(m){ drawHead(m,recentX(nowT),Y(m.score),false); });
  drawLabels(rel);
}

var last=0;
function loop(ts){
  var dt=last?Math.min((ts-last)/1000,.05):.016; last=ts;
  if(playing){ targetT+=dt*(ENDT-SEAMT)/38; if(targetT>=ENDT){targetT=ENDT;playing=false;} }
  nowT=lerp(nowT,targetT,.2); if(Math.abs(targetT-nowT)<200) nowT=targetT;
  draw(dt); syncDOM(); requestAnimationFrame(loop);
}

var dragging=false,downX=0,downY=0,downAt=0,moved=0;
function setFromX(cx){
  playing=false;
  if(cx<=seamX){ targetT=SEAMT; return; }
  targetT=clamp(SEAMT+((cx-seamX)/(plotR-seamX))*(ENDT-SEAMT),SEAMT,ENDT);
}
function cpos(e){ var r=c.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }
function pick(cx,cy){
  var best=null,bd=16;
  ms.forEach(function(e){ var d=Math.hypot(cx-X(e.t),cy-e.y); if(d<bd){bd=d;best=e;} });
  return best;
}
window.addEventListener("pointerdown",function(e){
  if(e.target.closest&&(e.target.closest(".row")||e.target.closest("#evt"))) return;
  var p=cpos(e);
  dragging=true; moved=0; downX=p[0]; downY=p[1]; downAt=Date.now();
  var hit=pick(p[0],p[1]);
  if(hit && hit.y && p[1]>axisY()-6){ return; }
  setFromX(p[0]);
});
window.addEventListener("pointermove",function(e){
  var p=cpos(e);
  if(!dragging){
    var h=pick(p[0],p[1]);
    hover=h; c.style.cursor=h?"pointer":"default";
    return;
  }
  moved=Math.max(moved,Math.abs(p[0]-downX)+Math.abs(p[1]-downY));
  setFromX(p[0]);
});
window.addEventListener("pointerup",function(e){
  if(!dragging) return; dragging=false;
  var quick=(Date.now()-downAt)<420&&moved<8;
  if(!quick) return;
  var p=cpos(e);
  var hit=pick(p[0],p[1]);
  if(hit){ showEvent(hit); return; }
  var rel=released(),best=null,bb=1e9;
  rel.forEach(function(m){ var d=Math.hypot(p[0]-recentX(nowT),p[1]-Y(m.score)); if(d<bb){bb=d;best=m;} });
  if(best&&bb<46) location.href="model.html?id="+best.id;
});
window.showEvent=function(ev){
  sel=ev;
  var box=document.getElementById("evt");
  box.innerHTML='<div class="t">'+ev.ti+'</div><div class="d">'+ev.d+'</div><div class="x">'+ev.x+'</div><div class="c" id="evc">关闭</div>';
  box.style.display="block";
  document.getElementById("evc").onclick=function(){ box.style.display="none"; sel=null; };
};
document.getElementById("rows").addEventListener("click",function(e){
  var row=e.target.closest(".row"); if(!row||!row.dataset.id) return;
  location.href="model.html?id="+row.dataset.id;
});
window.addEventListener("wheel",function(e){
  if(window.scrollY>4) return;
  try{ if(e.target.closest&&e.target.closest("#evt")) return; }catch(_){}
  targetT=clamp(targetT+(e.deltaY>0?1:-1)*86400000*.5,SEAMT,ENDT); playing=false;
},{passive:true});
window.addEventListener("keydown",function(e){
  if(e.code==="Space"){ e.preventDefault(); playing=!playing; if(playing&&targetT>=ENDT) targetT=SEAMT; }
  if(e.key==="ArrowRight"){ targetT=clamp(targetT+86400000,SEAMT,ENDT); playing=false; }
  if(e.key==="ArrowLeft"){ targetT=clamp(targetT-86400000,SEAMT,ENDT); playing=false; }
});
var qd=new URLSearchParams(location.search).get("d");
if(qd){ var q=+new Date(qd); if(!isNaN(q)){ targetT=clamp(q,SEAMT,ENDT); nowT=targetT; } }
resize(); syncDOM(); requestAnimationFrame(loop);
})();