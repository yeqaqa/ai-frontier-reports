(function(){
var D = window.DATA, c = document.getElementById("c"), ctx = c.getContext("2d");
var t0 = +new Date(D.range[0]), t1 = +new Date(D.range[1]);
var nowT = t1, targetT = t1, playing = false, W = 0, H = 0, dpr = 1;
var pad = { l: 64, r: 500, t: 210, b: 150 };
var S0 = D.scoreDomain[0], S1 = D.scoreDomain[1];
var stars = [], parts = [], lastRows = "";

var models = D.models.map(function(m){
  return { id:m.id, name:m.name, vendor:m.vendor, color:D.vendors[m.vendor]||"#9E9E9E",
           date:+new Date(m.date), score:m.score, tag:m.tag, m:m };
}).sort(function(a,b){ return b.score - a.score; });
var unmeasured = D.unmeasured.map(function(u){
  return { id:u.id, name:u.name, vendor:u.vendor, color:D.vendors[u.vendor]||"#9E9E9E",
           date:+new Date(u.date), note:u.note };
});
var events = D.events.map(function(e){ return { t:+new Date(e[0]), d:e[0].slice(5), ti:e[1], x:e[2] }; })
                     .sort(function(a,b){ return a.t-b.t; });

function X(t){ return pad.l + (t - t0)/(t1 - t0) * (W - pad.l - pad.r); }
function Y(s){ return pad.t + (1 - (s - S0)/(S1 - S0)) * (H - pad.t - pad.b); }
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function lerp(a,b,k){ return a+(b-a)*k; }

function resize(){
  dpr = Math.min(window.devicePixelRatio||1, 2);
  W = window.innerWidth; H = window.innerHeight;
  c.width = W*dpr; c.height = H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  stars = [];
  for(var i=0;i<210;i++) stars.push({x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.1+.2, a:Math.random()*.14+.03, ph:Math.random()*6.28});
  parts = [];
  models.forEach(function(m){
    for(var i=0;i<14;i++) parts.push({ m:m, p:Math.random(), sp:.05+Math.random()*.12, r:.5+Math.random()*1.1, a:.18+Math.random()*.4 });
  });
}
window.addEventListener("resize", resize);

function drawGrid(){
  ctx.save();
  ctx.font = "10px " + "Consolas,monospace"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
  [66,62,58,54,50,43].forEach(function(v){
    var y = Y(v);
    ctx.strokeStyle = "rgba(255,255,255,.045)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, y+.5); ctx.lineTo(W-pad.r, y+.5); ctx.stroke();
    ctx.fillStyle = "#3D4147"; ctx.fillText(String(v), pad.l-14, y);
  });
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for(var d=1; d<=29; d+=7){
    var tt = t0 + d*86400000, x = X(tt);
    ctx.strokeStyle = "rgba(255,255,255,.03)"; ctx.beginPath(); ctx.moveTo(x+.5, pad.t); ctx.lineTo(x+.5, H-pad.b); ctx.stroke();
    ctx.fillStyle = "#3A3E44"; ctx.font = "10px Consolas,monospace";
    ctx.fillText("11." + (d<10?"0":"") + d, x, H-pad.b+12);
  }
  ctx.restore();
}

function trailGrad(m, x0, x1, lo, hi){
  var g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, hexA(m.color, lo));
  g.addColorStop(.55, hexA(m.color, (lo+hi)/2));
  g.addColorStop(1, hexA(m.color, hi));
  return g;
}
function drawTrack(m, headX, ghost){
  var x0 = X(m.date);
  if(headX <= x0) return;
  var y = Y(m.score);
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(headX, y);
  if(ghost){
    ctx.globalAlpha = 1; ctx.strokeStyle = hexA(m.color, .06); ctx.lineWidth = 1; ctx.stroke();
    return;
  }
  ctx.strokeStyle = trailGrad(m, x0, headX, .0, .55); ctx.lineWidth = 13;
  ctx.shadowColor = hexA(m.color, .55); ctx.shadowBlur = 18; ctx.stroke();
  ctx.shadowBlur = 8; ctx.strokeStyle = trailGrad(m, x0, headX, .02, .78); ctx.lineWidth = 5.2; ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = trailGrad(m, x0, headX, .06, 1); ctx.lineWidth = 1.7; ctx.stroke();
}

function drawHead(m, x, y, dim){
  var g = ctx.createRadialGradient(x, y, 0, x, y, 40);
  g.addColorStop(0, "rgba(255,250,240," + (dim?.25:.85) + ")");
  g.addColorStop(.22, hexA(m.color, dim?.18:.55));
  g.addColorStop(1, hexA(m.color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 6.284); ctx.fill();
  ctx.fillStyle = dim ? hexA(m.color,.5) : "#FFFDF7";
  ctx.beginPath(); ctx.arc(x, y, dim?3:4.4, 0, 6.284); ctx.fill();
}
function hexA(h,a){
  var n = parseInt(h.slice(1),16);
  return "rgba(" + ((n>>16)&255) + "," + ((n>>8)&255) + "," + (n&255) + "," + a + ")";
}

function drawParticles(dt){
  ctx.globalCompositeOperation = "lighter";
  var headXs = {};
  models.forEach(function(m){
    var x0 = X(m.date), x1 = X(Math.min(nowT, t1));
    if(nowT < m.date || x1 <= x0) return;
    headXs[m.id] = x1;
  });
  parts.forEach(function(p){
    var m = p.m, hx = headXs[m.id]; if(!hx) return;
    var x0 = X(m.date);
    p.p += p.sp*dt*(1 + (playing?1.6:0));
    if(p.p > 1){ p.p = .72 + Math.random()*.28; }
    var x = lerp(x0, hx, p.p), y = Y(m.score);
    var fade = Math.pow(p.p, .7);
    ctx.fillStyle = hexA(m.color, p.a*fade*.9);
    ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.284); ctx.fill();
    ctx.fillStyle = hexA("#FFF6E8", p.a*fade*.45);
    ctx.beginPath(); ctx.arc(x, y, p.r*.45, 0, 6.284); ctx.fill();
  });
  ctx.globalCompositeOperation = "source-over";
}

function drawLabels(released){
  var items = released.map(function(m){ return { m:m, y:Y(m.score) }; }).sort(function(a,b){ return a.y-b.y; });
  var minGap = 26, ly = items.map(function(i){ return i.y; });
  for(var i=1;i<ly.length;i++){ if(ly[i]-ly[i-1] < minGap) ly[i] = ly[i-1] + minGap; }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  items.forEach(function(it, i){
    var x = X(nowT) + 26, ty = ly[i];
    if(Math.abs(ty - it.y) > 2){
      ctx.strokeStyle = "rgba(255,255,255,.10)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x-18, it.y); ctx.lineTo(x-6, ty-4); ctx.stroke();
    }
    ctx.fillStyle = "#EDE9E1"; ctx.font = "600 13.5px " + "Microsoft YaHei,PingFang SC,sans-serif";
    ctx.fillText(it.m.name, x, ty);
    var w = ctx.measureText(it.m.name).width;
    ctx.fillStyle = "#7F858C"; ctx.font = "11px Consolas,monospace";
    ctx.fillText(it.m.score.toFixed(1), x + w + 10, ty - 1);
  });
}

function drawTimeCursor(){
  var x = X(nowT);
  ctx.strokeStyle = "rgba(255,248,236,.22)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x+.5, pad.t-30); ctx.lineTo(x+.5, H-pad.b+30); ctx.stroke();
}

function currentReleased(){ return models.filter(function(m){ return nowT >= m.date; }); }

function syncDOM(){
  var d = new Date(nowT), ds = d.getFullYear() + "." + pad2(d.getMonth()+1) + "." + pad2(d.getDate());
  document.getElementById("date").textContent = ds;
  var rel = currentReleased();
  var lead = document.getElementById("lead");
  if(rel.length){
    lead.innerHTML = "第 1 名 · <b>" + rel[0].name + "</b>　" + rel[0].vendor;
    document.getElementById("meta").innerHTML = "AA v5.0.1　" + rel[0].score.toFixed(1) + " 分" +
      (rel[1] ? "　领先第 2 名 " + (rel[0].score-rel[1].score).toFixed(1) + " 分" : "");
  } else {
    lead.innerHTML = "本月还没有第三方实测数据";
    document.getElementById("meta").textContent = "AA v5.0.1";
  }
  document.getElementById("mCount").textContent = rel.length;
  var seen = events.filter(function(e){ return e.t <= nowT; });
  document.getElementById("eCount").textContent = seen.length;
  var key = rel.map(function(m){ return m.id; }).join(",");
  if(key !== lastRows){
    lastRows = key;
    var rows = rel.map(function(m, i){
      return '<div class="row" data-id="' + m.id + '"><span class="n">' + (i+1) + '</span>' +
        '<span class="t"><span class="dot" style="background:' + m.color + '"></span>' + m.name +
        '<em>' + m.vendor + '</em></span><span class="s">' + m.score.toFixed(1) + '</span></div>';
    }).join("");
    var off = unmeasured.filter(function(u){ return u.date > nowT; }).length;
    if(off) rows += '<div class="row off"><span class="n">—</span><span class="t">另有 ' + off + ' 款无第三方实测<em>不参与排名</em></span><span class="s"></span></div>';
    document.getElementById("rows").innerHTML = rows;
  }
  var bar = document.getElementById("bar"), px = (nowT - t0)/(t1 - t0)*100;
  var knob = document.getElementById("knob");
  knob.style.left = px + "%"; document.getElementById("fill").style.width = px + "%";
  var cap = events.filter(function(e){ return e.t <= nowT; }).pop();
  var next = events.filter(function(e){ return e.t > nowT; })[0];
  var el = document.getElementById("cap");
  if(cap){
    el.innerHTML = '<span class="d">' + cap.d + '</span><b>' + cap.ti + '</b>' + cap.x;
  } else el.innerHTML = "";
}
function pad2(n){ return n<10 ? "0"+n : ""+n; }

function draw(dt){
  ctx.fillStyle = "#0A0B0D"; ctx.fillRect(0,0,W,H);
  var tt = Date.now()/1000;
  stars.forEach(function(s){
    var a = s.a * (.72 + .28*Math.sin(tt*.6 + s.ph));
    ctx.fillStyle = "rgba(185,194,208," + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.284); ctx.fill();
  });
  drawGrid();
  var rel = currentReleased();
  models.forEach(function(m){ if(nowT < m.date) drawTrack(m, X(t1), true); });
  rel.forEach(function(m){ drawTrack(m, X(nowT), false); });
  drawParticles(dt);
  drawTimeCursor();
  rel.forEach(function(m){ drawHead(m, X(nowT), Y(m.score), false); });
  drawLabels(rel);
  var anyU = false;
  unmeasured.forEach(function(u){
    if(nowT < u.date) return; anyU = true;
    var x = X(u.date), y = H - pad.b + 30;
    ctx.fillStyle = hexA(u.color, .8); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.284); ctx.fill();
  });
  if(anyU){
    ctx.fillStyle = "#3E434A"; ctx.font = "10px Consolas,monospace"; ctx.textAlign = "left";
    ctx.fillText("已发布但无第三方实测（不参与排名）", pad.l, H - pad.b + 46);
  }
}

var last = 0;
function loop(ts){
  var dt = last ? Math.min((ts-last)/1000, .05) : .016; last = ts;
  if(playing){ targetT += dt * (t1-t0)/38; if(targetT >= t1){ targetT = t1; playing = false; } }
  if(Math.abs(targetT - nowT) > 40) nowT = lerp(nowT, targetT, .14); else nowT = targetT;
  draw(dt); syncDOM();
  requestAnimationFrame(loop);
}

/* ---- 交互 ---- */
var dragging = false, downX = 0, downY = 0, downAt = 0, moved = 0;
function setFromX(clientX){
  var k = clamp((clientX - pad.l) / (W - pad.l - pad.r), 0, 1);
  targetT = t0 + k*(t1-t0); nowT = targetT; playing = false;
}
window.addEventListener("pointerdown", function(e){
  if(e.target.closest && e.target.closest(".row")) return;
  dragging = true; moved = 0; downX = e.clientX; downY = e.clientY; downAt = Date.now();
  setFromX(e.clientX);
});
window.addEventListener("pointermove", function(e){
  if(!dragging) return;
  moved = Math.max(moved, Math.abs(e.clientX-downX) + Math.abs(e.clientY-downY));
  setFromX(e.clientX);
});
window.addEventListener("pointerup", function(e){
  if(!dragging) return; dragging = false;
  var quick = (Date.now()-downAt) < 420 && moved < 8;
  if(!quick) return;
  var mx = e.clientX, my = e.clientY, best = null, bd = 1e9;
  currentReleased().forEach(function(m){
    var d = Math.hypot(mx - X(nowT), my - Y(m.score));
    if(d < bd){ bd = d; best = m; }
  });
  if(best && bd < 46) location.href = "model.html?id=" + best.id;
});
document.getElementById("rows").addEventListener("click", function(e){
  var row = e.target.closest(".row"); if(!row || !row.dataset.id) return;
  location.href = "model.html?id=" + row.dataset.id;
});
window.addEventListener("wheel", function(e){
  targetT = clamp(targetT + (e.deltaY>0?1:-1)*86400000*.5, t0, t1); nowT = targetT; playing = false;
}, { passive:true });
window.addEventListener("keydown", function(e){
  if(e.code === "Space"){ e.preventDefault(); playing = !playing; if(playing && targetT >= t1) { targetT = t0; nowT = t0; } }
  if(e.key === "ArrowRight"){ targetT = clamp(targetT + 86400000, t0, t1); nowT = targetT; }
  if(e.key === "ArrowLeft"){ targetT = clamp(targetT - 86400000, t0, t1); nowT = targetT; }
});

var qd = new URLSearchParams(location.search).get("d");
if(qd){ var q = +new Date(qd); if(!isNaN(q)){ targetT = clamp(q, t0, t1); nowT = targetT; } }
resize(); syncDOM(); requestAnimationFrame(loop);
})();
