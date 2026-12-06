(function () {
  var Y = window.YEAR || { updated: "", months: [] };
  document.getElementById("upd").textContent = Y.updated || "—";
  var total = 0;
  var host = document.getElementById("months");
  var frag = document.createDocumentFragment();

  Y.months.forEach(function (m, idx) {
    var items = (m.items || []).slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    total += items.length;

    var d = document.createElement("details");
    d.className = "mo";
    d.id = "m-" + m.m;
    if (idx === 0) d.open = true;

    var cnt = {};
    items.forEach(function (it) { cnt[it.type] = (cnt[it.type] || 0) + 1; });

    var sum = document.createElement("summary");
    var sp1 = document.createElement("span");
    sp1.className = "mm";
    sp1.textContent = m.m.slice(5);
    var sp2 = document.createElement("span");
    sp2.className = "mt";
    sp2.textContent = m.m.slice(0, 4) + " 年 " + Number(m.m.slice(5)) + " 月";
    if (m.note) {
      var em = document.createElement("em");
      em.className = "mnote";
      em.textContent = "　" + m.note;
      sp2.appendChild(em);
    }
    var sp3 = document.createElement("span");
    sp3.className = "mc";
    sp3.textContent = items.length + " 条";
    var sp4 = document.createElement("span");
    sp4.className = "mk";
    sp4.textContent = Object.keys(cnt).map(function (k) { return k + " " + cnt[k]; }).join(" · ");
    sum.appendChild(sp1); sum.appendChild(sp2); sum.appendChild(sp3); sum.appendChild(sp4);
    d.appendChild(sum);

    var ol = document.createElement("ol");
    ol.className = "items";
    var prevDay = "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      li.className = "it";

      var time = document.createElement("time");
      if (it.d === prevDay) { time.className = "same"; }
      else { time.textContent = it.d; prevDay = it.d; }

      var mid = document.createElement("div");
      var h4 = document.createElement("h4");
      var ty = document.createElement("span");
      ty.className = "ty";
      ty.textContent = it.type;
      h4.appendChild(ty);
      h4.appendChild(document.createTextNode(it.t));
      mid.appendChild(h4);
      if (it.detail) {
        var p = document.createElement("p");
        p.textContent = it.detail;
        if (it.v) {
          var vn = document.createElement("span");
          vn.className = "vn";
          vn.textContent = " · " + it.v;
          p.appendChild(vn);
        }
        mid.appendChild(p);
      }

      var rt = document.createElement("div");
      rt.className = "rt";
      var lv = document.createElement("span");
      lv.className = "lv";
      lv.textContent = it.lv || "C";
      rt.appendChild(lv);
      if (it.src) {
        var a = document.createElement("a");
        a.href = it.src;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "信源";
        rt.appendChild(a);
      }

      li.appendChild(time); li.appendChild(mid); li.appendChild(rt);
      ol.appendChild(li);
    });
    d.appendChild(ol);
    frag.appendChild(d);
  });

  host.appendChild(frag);
  document.getElementById("cnt").textContent = total;

  // 月度导航条
  var strip = document.getElementById("strip");
  if (strip) {
    var maxN = 1;
    Y.months.forEach(function (m) { maxN = Math.max(maxN, (m.items || []).length); });
    Y.months.slice().sort(function (a, b) { return a.m < b.m ? -1 : 1; }).forEach(function (m) {
      var n = (m.items || []).length;
      var cell = document.createElement("button");
      cell.type = "button";
      cell.className = "sc";
      cell.title = m.m + "　" + n + " 条";
      cell.style.setProperty("--o", (0.16 + (n / maxN) * 0.6).toFixed(2));
      var num = document.createElement("span");
      num.className = "sn";
      num.textContent = Number(m.m.slice(5));
      cell.appendChild(num);
      cell.addEventListener("click", function () {
        var t = document.getElementById("m-" + m.m);
        if (t) { t.open = true; t.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
      strip.appendChild(cell);
    });
  }

  var q = new URLSearchParams(location.search).get("m");
  if (q) {
    var t = document.getElementById("m-" + q);
    if (t) { t.open = true; t.scrollIntoView({ block: "start" }); }
  }
})();