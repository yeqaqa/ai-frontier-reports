import fs from "node:fs";
global.window = {};
new Function("window", fs.readFileSync("docs/year-data.js","utf8"))(global.window);
const out = [];
for (const mo of window.YEAR.months) for (const it of mo.items) out.push({ date: mo.m + "-" + it.d, src: it.src, title: it.t, lv: it.lv });
fs.writeFileSync("AI进步汇报表/tools/raw/all.json", JSON.stringify(out,null,1));
console.log("items", out.length, "withSrc", out.filter(x=>x.src).length);
