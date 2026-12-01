(function(){
var D = window.DATA;
function esc(s){ return String(s).replace(/[&<>]/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[ch]; }); }
function money(s){
  if(!s) return null;
  var nums = String(s).match(/[0-9]+(\.[0-9]+)?/g);
  if(!nums || nums.length < 2) return null;
  return [parseFloat(nums[0]), parseFloat(nums[1])];
}
var rows = D.models.map(function(m){
  var p = money(m.price);
  return { m:m, inP: p?p[0]:null, outP: p?p[1]:null, per:(p&&m.score)? (p[1]/m.score):null };
}).sort(function(a,b){ return b.m.score - a.m.score; });

document.getElementById("sub").innerHTML = "截至 " + (D.now || "") + "　·　纵轴口径：" + D.yLabel;
document.getElementById("big").innerHTML =
  '<div><div class="k">收 录 模 型</div><div class="v2">' + (D.models.length + D.unmeasured.length) + '<small>款</small></div></div>' +
  '<div><div class="k">有 实 测</div><div class="v2">' + D.models.length + '<small>款</small></div></div>' +
  '<div><div class="k">本 周 事 件</div><div class="v2">' + D.events.length + '<small>条</small></div></div>' +
  '<div><div class="k">上 次 更 新</div><div class="v2" style="font-size:18px">' + (D.updated || D.now) + '</div></div>';

var head = ["#","模型","厂商","AA 分","周变化","入价","出价","每分成本","上下文","标签"];
function cell(v){ return '<td>' + v + '</td>'; }
var html = "<thead><tr>" + head.map(function(h){ return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>";
rows.forEach(function(r, i){
  var m = r.m, d = (m.delta==null || m.delta===0) ? '<span class="dim">—</span>'
    : (m.delta>0 ? '<span class="up">+' + m.delta.toFixed(1) + ' ▲</span>' : '<span class="down">' + m.delta.toFixed(1) + ' ▼</span>');
  html += '<tr><td class="mono dim">' + (i+1) + '</td>' +
    '<td><a class="lnk" href="model.html?id=' + m.id + '"><span class="dot" style="background:' + (D.vendors[m.vendor]||"#9E9E9E") + '"></span>' + esc(m.name) + '</a></td>' +
    '<td class="dim">' + esc(m.vendor) + '</td>' +
    '<td class="mono">' + m.score.toFixed(1) + '</td>' +
    '<td class="mono">' + d + '</td>' +
    '<td class="mono">' + (r.inP!=null ? "$"+r.inP : esc(m.price)) + '</td>' +
    '<td class="mono">' + (r.outP!=null ? "$"+r.outP : "—") + '</td>' +
    '<td class="mono">' + (r.per!=null ? "$"+r.per.toFixed(2) : "—") + '</td>' +
    '<td class="mono dim">' + esc(m.ctx) + '</td>' +
    '<td class="ochre">' + esc(m.tag) + '</td></tr>';
});
document.getElementById("t1").innerHTML = html + "</tbody>";

document.getElementById("t2").innerHTML = "<thead><tr><th>模型</th><th>厂商</th><th>日期</th><th>说明</th><th>状态</th></tr></thead><tbody>" +
  D.unmeasured.map(function(u){
    return '<tr><td><a class="lnk" href="model.html?id=' + u.id + '">' + esc(u.name) + '</a></td><td class="dim">' + esc(u.vendor) +
      '</td><td class="mono dim">' + u.date + '</td><td class="dim">' + esc(u.note) + '</td><td class="dim">未测</td></tr>';
  }).join("") + "</tbody>";

document.getElementById("note").innerHTML =
  "口径：AA 智能指数 v5.0.1，第三方（经 benchleader 汇总，非 AA 原站直读，按 C 级强度使用）；厂商自评基准（如 SWE-bench、GPQA 自报分）一律不进这张表，避免两种口径混读。" +
  "<br>每分成本 = 输出价 ÷ AA 分，用来比较「买到的能力有多贵」，越低越好；只对有公开标价的模型计算，开源权重与未公开定价的计为「—」。" +
  "<br>周变化 = 相对上一次更新的 AA 分差；第一次更新没有上期快照，全部为「—」。";
})();