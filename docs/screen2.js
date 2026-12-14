/* 第二板块渲染：模型能力 → 各界看法 → 大佬赌注 → 分歧地图 */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var DATA = window.DATA || {};
  var CARDS = window.CARDS || [];
  var VOICES = window.VOICES || [];
  var BETS = window.BETS || [];
  var FIELDS = [["学界", "离事实最近：可验证与否由他们判定"], ["监管", "离规则最近：决定能做什么"],
    ["资本", "离钱最近：决定谁撑得住"], ["劳工", "离后果最近：成本落在谁身上"], ["产业", "离交付最近：决定什么时候能用"]];

  var secModels = function () {
    var cards = CARDS.map(function (c) {
      var best = (c.best || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
      return '<article class="mc"><div class="mch"><span class="r">' + String(c.rank).padStart(2, "0") + "</span><h4>" + esc(c.n) +
        '</h4><span class="vg">' + esc(c.v) + '</span></div><p class="pers">' + esc(c.persona) +
        '</p><div class="fit"><span class="lab">最适合</span><ul>' + best + "</ul></div>" +
        '<p class="avoid"><b>别用于</b>' + esc(c.avoid) + "</p>" +
        '<div class="mcf"><span class="pr">' + esc(c.price) + '</span><span class="px">' + esc(c.px) +
        '</span><a href="model.html?id=' + esc(c.id) + '">详情 →</a></div></article>';
    }).join("");
    var unm = (DATA.unmeasured || []).map(function (m) { return esc(m.name) + "（" + esc(m.vendor) + "）"; }).join(" · ");
    return '<section class="sec" id="s-models"><div class="sh"><span class="n">2.1</span><h3>模型能力：先看它适合干什么</h3>' +
      '<span class="tip">排名口径 AA 智能指数（11 月 v5.0.1，12-11 起 v5.0.2）· 价格取官方</span></div>' +
      '<div class="mgrid">' + cards + "</div>" +
      (unm ? '<p class="unm"><b>已发布但无第三方实测（本页不给分数，也不估算）</b>' + unm + "</p>" : "") + "</section>";
  };

  var secVoices = function () {
    var cols = FIELDS.map(function (f) {
      var items = VOICES.filter(function (v) { return v.f === f[0]; }).map(function (v) {
        return '<article class="vc"><div class="who"><b>' + esc(v.who) + "</b> · " + esc(v.org) + " · " + esc(v.date) + "</div>" +
          "<blockquote>「" + esc(v.q) + "」" + (v.orig ? '<em style="display:block;margin-top:6px;font-size:11px;color:#54585E">' + esc(v.orig) + "</em>" : "") + "</blockquote>" +
          '<div class="rd"><span>编者判断</span>' + esc(v.read) + "</div>" +
          '<a class="s" href="' + esc(v.src) + '" target="_blank" rel="noopener">信源 ' + esc(v.lvl) + " ↗</a></article>";
      }).join("");
      return '<div class="vcol"><header><span class="vf">' + f[0] + "</span><em>" + f[1] + "</em></header>" + items + "</div>";
    }).join("");
    return '<section class="sec" id="s-voices"><div class="sh"><span class="n">2.2</span><h3>各界怎么看</h3>' +
      '<span class="tip">同一条新闻，五种人读出五种结论 · 每条都有人、机构、日期、原话</span></div><div class="vgrid">' + cols + "</div></section>";
  };

  var secBets = function () {
    var rows = BETS.map(function (b) {
      var cls = b.st === "已改口" ? "chg" : (b.st === "进行中" ? "now" : "");
      return '<article class="bet"><div class="l"><h4>' + esc(b.who) + "</h4><span>" + esc(b.org) + '</span><span class="tp">' + esc(b.topic) + "</span></div>" +
        "<blockquote>「" + esc(b.q) + "」" + (b.orig ? "<em>" + esc(b.orig) + "</em>" : "") +
        '<div class="note">' + esc(b.note) + "</div></blockquote>" +
        '<div class="r"><div><i>说于</i>' + esc(b.date) + "</div><div><i>到期</i>" + esc(b.due) +
        '</div><div><i>状态</i><span class="st ' + cls + '">' + esc(b.st) + "</span></div>" +
        '<a href="' + esc(b.src) + '" target="_blank" rel="noopener">信源 ' + esc(b.lvl) + " ↗</a></div></article>";
    }).join("");
    return '<section class="sec" id="s-bets"><div class="sh"><span class="n">2.3</span><h3>大佬在赌什么</h3>' +
      '<span class="tip">原话 · 说于 · 到期 · 状态｜只列事实，不打分，不排序</span></div>' + rows + "</section>";
  };

  var secMap = function () {
    var W = 1180, H = 520, L = 90, R = W - 40, T = 40, B = H - 56;
    var P = [
      ["Sam Altman", "OpenAI", 92, 96], ["Dario Amodei", "Anthropic", 80, 86],
      ["Demis Hassabis", "Google DeepMind", 66, 74], ["张亚勤", "清华 AIR", 58, 62],
      ["Ray Kurzweil", "Google", 95, 52], ["Andrej Karpathy", "独立", 46, 58],
      ["Ilya Sutskever", "SSI", 36, 34], ["Geoffrey Hinton", "多伦多大学", 20, 24],
      ["Yann LeCun", "AMI Labs", 25, 9]
    ];
    var X = function (v) { return L + (R - L) * v / 100; };
    var Y = function (v) { return B - (B - T) * v / 100; };
    var dots = P.map(function (p) {
      var end = p[2] > 74, dx = end ? -15 : 15, anchor = end ? "end" : "start";
      return '<g><title>' + esc(p[0] + " · " + p[1]) + '</title>' +
        '<circle cx="' + X(p[2]) + '" cy="' + Y(p[3]) + '" r="5" fill="#C08A5A" opacity=".85"/>' +
        '<circle cx="' + X(p[2]) + '" cy="' + Y(p[3]) + '" r="14" fill="none" stroke="#C08A5A" stroke-opacity=".18"/>' +
        '<text x="' + (X(p[2]) + dx) + '" y="' + (Y(p[3]) + 5) + '" fill="#EDE9E1" font-size="13" text-anchor="' + anchor + '">' + esc(p[0]) + "</text>" +
        '<text x="' + (X(p[2]) + dx) + '" y="' + (Y(p[3]) + 22) + '" fill="#54585E" font-size="10.5" text-anchor="' + anchor + '">' + esc(p[1]) + "</text></g>";
    }).join("");
    return '<section class="sec" id="s-map"><div class="sh"><span class="n">2.4</span><h3>分歧地图</h3>' +
      '<span class="tip">横轴＝对到来的乐观度　纵轴＝对 LLM 路线的信心</span></div><div class="mapwrap">' +
      '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="AI 大佬立场分布">' +
      '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#23262B"/>' +
      '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#23262B"/>' +
      '<line x1="' + L + '" y1="' + ((T + B) / 2) + '" x2="' + R + '" y2="' + ((T + B) / 2) + '" stroke="#1A1C20" stroke-dasharray="3 6"/>' +
      '<line x1="' + ((L + R) / 2) + '" y1="' + T + '" x2="' + ((L + R) / 2) + '" y2="' + B + '" stroke="#1A1C20" stroke-dasharray="3 6"/>' +
      dots +
      '<text x="' + L + '" y="' + (T - 16) + '" fill="#54585E" font-size="10.5" letter-spacing="2">对 LLM 路线信心 高</text>' +
      '<text x="' + L + '" y="' + (B - 8) + '" fill="#54585E" font-size="10.5" letter-spacing="2">低</text>' +
      '<text x="' + (L + 6) + '" y="' + (B + 26) + '" fill="#54585E" font-size="10.5" letter-spacing="2">越右＝越相信很快就到</text>' +
      "</svg></div>" +
      '<p class="mapnote">位置来自各自最近一次公开表述，不是精确坐标，只表达相对方位。点名的依据见上一节；没有一手原话的人不画点。' +
      "右上＝相信「同一套办法继续放大就行」；左下＝相信「这条路根本到不了」。</p></section>";
  };

  var html = '<div id="band2"><div class="b2">' +
    '<div class="b2head"><div class="k">继续往下 · 数据截至 ' + esc(DATA.updated || "") + " · 编辑判断均单独标注</div>" +
    "<h2>谁在说 · 谁在赌 · 谁该选</h2>" +
    '<p class="sub">上面那条曲线画的是<strong>分数</strong>；从这里往下，是<strong>分数背后的人和事</strong>。2.1 先说每个模型适合干什么，' +
    "2.2 各界怎么读同一件事，2.3 大佬押了哪些注、什么时候到期，2.4 一眼看清谁跟谁一派。" +
    "所有引语都有人、机构、日期和一条可点的信源；<b>「编者判断」是我的解读，不是事实</b>。</p></div>" +
    secModels() + secVoices() + secBets() + secMap() +
    '<div class="b2foot">信源等级：A＝一手（官方公告、本人原文、监管文件）；B＝主流媒体直报；C＝二手转述或聚合，需交叉核对。' +
    " 排名与价格口径见《AI 进步汇报表 2026-11》；本页不估计任何未公开的数字。" +
    ' <a href="rank.html">完整排行表</a> · <a href="#" id="totop">回到时间轴 ↑</a></div></div></div>';

  var holder = document.createElement("div");
  holder.innerHTML = html;
  document.body.appendChild(holder.firstChild);

  var cue = document.createElement("div");
  cue.id = "cue";
  cue.innerHTML = "↓ 继续往下：<b>模型能力 · 各界看法 · 大佬赌注 · 分歧地图</b>";
  (document.getElementById("stage") || document.body).appendChild(cue);
  cue.addEventListener("click", function () {
    var b = document.getElementById("band2");
    if (b) b.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  var onScroll = function () {
    var s = window.scrollY > 40;
    document.body.classList.toggle("scrolled", s);
    cue.style.opacity = s ? "0" : "1";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var top = document.getElementById("totop");
  if (top) top.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
})();
