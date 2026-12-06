import fs from "node:fs";
global.window = {};
new Function("window", fs.readFileSync("docs/year-data.js","utf8"))(global.window);
const Y = global.window.YEAR;
const out = [];
for (const mo of (Y.months||[])) for (const it of (mo.items||[])) {
  out.push({ date: mo.m.slice(0, 4) + "-" + it.d, type: it.type, title: it.t, vendor: it.v, detail: it.detail, src: it.src, level: it.lv, price: it.price, score: it.score });
}
fs.writeFileSync("AI进步汇报表/tools/raw/manual.json", JSON.stringify(out,null,1));
console.log("manual", out.length, (Y.months||[]).map(m=>m.m).join(","));