(function(){
var D = window.DATA;
var id = new URLSearchParams(location.search).get("id") || "";
var m = D.models.filter(function(x){ return x.id === id; })[0];
var u = D.unmeasured.filter(function(x){ return x.id === id; })[0];
function esc(s){ return String(s).replace(/[&<>]/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[ch]; }); }
function money(s){
  if(!s) return null;
  var nums = String(s).match(/[0-9]+(\.[0-9]+)?/g);
  if(!nums || nums.length < 2) return null;
  return [parseFloat(nums[0]), parseFloat(nums[1])];
}
function byDate(list){ return list.slice().sort(function(a,b){ return +new Date(a.date) - +new Date(b.date); }); }
function el(x){ return document.getElementById(x); }

if(!m && !u){ el("name").textContent = "没有这个模型"; return; }

if(u){
  var same = D.unmeasured.filter(function(x){ return x.vendor === u.vendor && x.id !== u.id; });
  document.title = u.name + " · AI 进步";
  el("name").textContent = u.name;
  el("vendor").innerHTML = esc(u.vendor) + " · " + u.date + " 发布 · 无第三方实测，不参与排名";
  el("big").innerHTML = '<div><div class="k">状 态</div><div class="v2" style="font-size:18px">未 测</div></div>' +
    '<div><div class="k">上 线</div><div class="v2" style="font-size:18px">' + u.date + '</div></div>';
  el("pos").innerHTML = '<div class="k">排名</div><div>不参与排名：没有第三方独立实测，本库不为它估算分数。</div>' +
    '<div class="k">同门</div><div>' + (same.length ? esc(same.map(function(x){return x.name;}).join("、")) + "（同样未测）" : "本库暂未收录同厂商其它模型") + '</div>';
  el("tl").innerHTML = '<div class="ev on"><div class="d">' + u.date + '</div><div class="t">发布</div><div class="x">' + esc(u.note) + '</div></div>';
  el("kv").innerHTML = '<div class="k">分数</div><div>暂无第三方独立实测；本页只记录已发生的事实，不估算分数。</div>';
  el("peers").innerHTML = "<thead><tr><th>说明</th></tr></thead><tbody><tr><td>没有公开标价，不做同价位对比。</td></tr></tbody>";
  el("gen").innerHTML = "<thead><tr><th>说明</th></tr></thead><tbody><tr><td>" + (same.length ? "同厂商另有 " + same.length + " 款在本库，同样未测，代际差无法量化。" : "本库未收录同厂商其它版本。") + "</td></tr></tbody>";
  el("srcs").innerHTML = '<div class="note">见当期《AI 前沿速递》。</div>';
  el("gap").innerHTML = '<div class="k">缺什么</div><div>第三方分数、输出速度、首 token 延迟、官方按量价。</div>';
  return;
}

var sorted = D.models.slice().sort(function(a,b){ return b.score - a.score; });
var rank = sorted.indexOf(m) + 1;
var lead = sorted[0], next = sorted[rank] || null;
var p = money(m.price);
var perScore = (p && m.score) ? p[1] / m.score : null;

document.title = m.name + " · AI 进步";
el("name").textContent = m.name;
el("vendor").innerHTML = esc(m.vendor) + " · " + m.date + " 发布 · 信源等级 " + m.level;
el("big").innerHTML =
  '<div><div class="k">AA 智 能 指 数</div><div class="v2">' + m.score.toFixed(1) + '<small>v5.0.1</small></div></div>' +
  '<div><div class="k">输 入 / 输 出</div><div class="v2" style="font-size:18px">' + esc(m.price) + '<small>每百万 token</small></div></div>' +
  '<div><div class="k">上 下 文</div><div class="v2" style="font-size:18px">' + esc(m.ctx) + '</div></div>' +
  '<div><div class="k">标 签</div><div class="v2" style="font-size:18px;color:#C08A5A">' + esc(m.tag) + '</div></div>';

el("pos").innerHTML =
  '<div class="k">排名</div><div>第 ' + rank + ' 名 / 共 ' + sorted.length + ' 款有实测</div>' +
  '<div class="k">与第 1 名</div><div>' + (rank === 1 ? "即第 1 名本身" : "差 " + (lead.score - m.score).toFixed(1) + " 分（" + lead.name + "）") + '</div>' +
  '<div class="k">与下一名</div><div>' + (next ? "领先 " + (m.score - next.score).toFixed(1) + " 分（" + next.name + "）" : "已是最后一名") + '</div>' +
  '<div class="k">每分成本</div><div>' + (perScore != null ? "$" + perScore.toFixed(2) + " 输出价 ÷ 1 分（越低越省）" : "无公开标价，无法计算") + '</div>' +
  '<div class="k">周变化</div><div>' + (m.delta == null ? "—（无上期快照）" : (m.delta > 0 ? "+" + m.delta.toFixed(1) : m.delta.toFixed(1))) + '</div>';

el("tl").innerHTML = m.events.map(function(e){
  return '<div class="ev on"><div class="d">' + e[0] + '</div><div class="t">' + esc(e[1]) + '</div><div class="x">' + esc(e[2]) + '</div></div>';
}).join("");

el("kv").innerHTML =
  '<div class="k">定价</div><div>' + esc(m.price) + '（每百万 token）</div>' +
  '<div class="k">缓存</div><div>' + esc(m.cache) + '</div>' +
  '<div class="k">上下文</div><div>' + esc(m.ctx) + '</div>' +
  '<div class="k">接入</div><div>API；具体区域与合规以官方文档为准</div>';

// 同价位：输入价相差 60% 以内，按分数排序
var peers = [];
if(p){
  peers = D.models.filter(function(x){
    if(x.id === m.id) return false;
    return money(x.price) != null;
  }).map(function(x){ return { x:x, q:money(x.price) }; })
   .sort(function(a,b){ return Math.abs(a.q[0]-p[0]) - Math.abs(b.q[0]-p[0]); })
   .slice(0,3).map(function(o){ return o.x; });
}
if(peers.length){
  var head = "<thead><tr><th>模型</th><th>厂商</th><th>AA 分</th><th>入价</th><th>入价差</th><th>出价</th><th>每分成本</th><th>上下文</th><th>分数差</th></tr></thead><tbody>";
  var body = '<tr class="me"><td>' + esc(m.name) + '</td><td class="dim">' + esc(m.vendor) + '</td><td class="mono">' + m.score.toFixed(1) +
    '</td><td class="mono">' + esc(m.price) + '</td><td class="mono dim">—</td><td class="mono">—</td><td class="mono">' + (perScore!=null?"$"+perScore.toFixed(2):"—") +
    '</td><td class="mono dim">' + esc(m.ctx) + '</td><td class="dim">本款</td></tr>';
  peers.forEach(function(x){
    var q = money(x.price), ps = (q && x.score) ? q[1]/x.score : null;
    var gap = x.score - m.score;
    body += '<tr><td><a class="lnk" href="model.html?id=' + x.id + '">' + esc(x.name) + '</a></td><td class="dim">' + esc(x.vendor) +
      '</td><td class="mono">' + x.score.toFixed(1) + '</td><td class="mono">' + esc(x.price) + '</td><td class="mono dim">' + (q[0]>=p[0]?"+":"") + Math.round((q[0]-p[0])/p[0]*100) + '%' + '</td><td class="mono">$' + q[1] +
      '</td><td class="mono">' + (ps!=null?"$"+ps.toFixed(2):"—") + '</td><td class="mono dim">' + esc(x.ctx) + '</td><td class="mono ' +
      (gap>0?"up":(gap<0?"down":"dim")) + '">' + (gap>0?"+":"") + gap.toFixed(1) + '</td></tr>';
  });
  el("peers").innerHTML = head + body + "</tbody>";
} else {
  el("peers").innerHTML = "<thead><tr><th>说明</th></tr></thead><tbody><tr><td>" +
    (p ? "本库没有与它输入价相近（±60%）的其它模型。" : "没有公开标价，不做同价位对比。") + "</td></tr></tbody>";
}

// 同门与代际：同厂商按日期排序，取前后各一款
var kin = byDate(D.models.filter(function(x){ return x.vendor === m.vendor; }));
var i = kin.map(function(x){return x.id;}).indexOf(m.id);
var prev = i > 0 ? kin[i-1] : null, nxt = (i >= 0 && i < kin.length-1) ? kin[i+1] : null;
var gh = "<thead><tr><th>代际</th><th>模型</th><th>日期</th><th>AA 分</th><th>分数差</th><th>入价</th><th>上下文</th></tr></thead><tbody>";
var gb = "";
function rowFor(x, label){
  var q = money(x.price), gap = m.score - x.score;
  return '<tr><td class="dim">' + label + '</td><td>' + (x.id===m.id ? esc(x.name) : '<a class="lnk" href="model.html?id=' + x.id + '">' + esc(x.name) + '</a>') +
    '</td><td class="mono dim">' + x.date + '</td><td class="mono">' + x.score.toFixed(1) + '</td><td class="mono ' +
    (x.id===m.id ? "dim" : (gap>0?"up":(gap<0?"down":"dim"))) + '">' + (x.id===m.id ? "本款" : ((gap>0?"+":"") + gap.toFixed(1))) +
    '</td><td class="mono">' + esc(x.price) + '</td><td class="mono dim">' + esc(x.ctx) + '</td></tr>';
}
if(prev) gb += rowFor(prev, "上一款");
gb += rowFor(m, "本款");
if(nxt) gb += rowFor(nxt, nxt.date === m.date ? "同门 · 同日" : "下一款");
el("gen").innerHTML = (kin.length > 1) ? (gh + gb + "</tbody>")
  : ("<thead><tr><th>说明</th></tr></thead><tbody><tr><td>本库目前只收录了 " + esc(m.vendor) + " 的 1 款模型，代际差无法比较；补进新版本后这里会自动出现上下代对照。</td></tr></tbody>");

el("srcs").innerHTML = '<a class="src" href="' + m.src + '" target="_blank" rel="noopener">' + m.src + '</a>';

el("gap").innerHTML =
  '<div class="k">分数</div><div>AA v5.0.1 经第三方汇总，未直连原站读数，按 C 级强度使用</div>' +
  '<div class="k">速度</div><div>' + (m.speed || "未获取（厂商不公布，第三方实测缺失）") + '</div>' +
  '<div class="k">首 token 延迟</div><div>未获取</div>' +
  '<div class="k">参数量</div><div>' + (m.params || "未公开") + '</div>' +
  '<div class="k">权重</div><div>' + (m.open ? "开源（" + m.open + "）" : "闭源，仅 API") + '</div>';

el("note").innerHTML = "对比对象只限本库已收录的模型（当前 " + (D.models.length + D.unmeasured.length) + " 款），不代表各厂商完整代际；" +
  "每分成本 = 输出价 ÷ AA 分，只对有公开标价的模型计算。价格与上下文取自厂商官方文档，分数为第三方口径，两者不可混读。";
})();