(function(){
var D = window.DATA;
var id = new URLSearchParams(location.search).get("id") || "";
var m = D.models.filter(function(x){ return x.id === id; })[0];
var u = D.unmeasured.filter(function(x){ return x.id === id; })[0];
function esc(s){ return String(s).replace(/[&<>]/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[ch]; }); }

if(!m && !u){ document.getElementById("name").textContent = "没有这个模型"; return; }

if(u){
  document.title = u.name + " · AI 进步";
  document.getElementById("name").textContent = u.name;
  document.getElementById("vendor").innerHTML = u.vendor + " · " + u.date + " 发布 · 无第三方实测，不参与排名";
  document.getElementById("big").innerHTML = '<div><div class="k">状 态</div><div class="v2" style="font-size:18px">未 测</div></div>' +
    '<div><div class="k">上 线</div><div class="v2" style="font-size:18px">' + u.date + '</div></div>';
  document.getElementById("tl").innerHTML = '<div class="ev on"><div class="d">' + u.date + '</div><div class="t">发布</div><div class="x">' + esc(u.note) + '</div></div>';
  document.getElementById("kv").innerHTML = '<div class="k">分数</div><div>暂无第三方独立实测；本页只记录已发生的事实，不估算分数。</div>';
  document.getElementById("srcs").innerHTML = '<div class="note">见当期《AI 前沿速递》。</div>';
  return;
}

document.title = m.name + " · AI 进步";
document.getElementById("name").textContent = m.name;
document.getElementById("vendor").innerHTML = m.vendor + " · " + m.date + " 发布 · 信源等级 " + m.level;
document.getElementById("big").innerHTML =
  '<div><div class="k">AA 智 能 指 数</div><div class="v2">' + m.score.toFixed(1) + '<small>v5.0.1</small></div></div>' +
  '<div><div class="k">输 入 / 输 出</div><div class="v2" style="font-size:18px">' + m.price + '<small>每百万 token</small></div></div>' +
  '<div><div class="k">上 下 文</div><div class="v2" style="font-size:18px">' + m.ctx + '</div></div>' +
  '<div><div class="k">标 签</div><div class="v2" style="font-size:18px;color:#C08A5A">' + m.tag + '</div></div>';

document.getElementById("tl").innerHTML = m.events.map(function(e){
  return '<div class="ev on"><div class="d">' + e[0] + '</div><div class="t">' + esc(e[1]) + '</div><div class="x">' + esc(e[2]) + '</div></div>';
}).join("");

document.getElementById("kv").innerHTML =
  '<div class="k">定价</div><div>' + m.price + '（每百万 token）</div>' +
  '<div class="k">缓存</div><div>' + m.cache + '</div>' +
  '<div class="k">上下文</div><div>' + m.ctx + '</div>' +
  '<div class="k">接入</div><div>API；具体区域与合规以官方文档为准</div>';

document.getElementById("srcs").innerHTML = '<a class="src" href="' + m.src + '" target="_blank" rel="noopener">' + m.src + '</a>';
document.getElementById("note").innerHTML = "分数为第三方口径（Artificial Analysis v5.0.1，经 benchleader 汇总，非原站直读），与厂商自评基准不可混读。价格与上下文取自厂商官方文档。";
})();
