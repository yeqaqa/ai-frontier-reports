import fs from "node:fs";
const E2C = { model:"模型", capital:"资本", policy:"政策", research:"研究", labor:"劳工" };
const files = ["manual","q1","q2","q3","q4"];
let all = [];
for (const f of files) {
  const p = "AI进步汇报表/tools/raw/" + f + ".json";
  if (!fs.existsSync(p)) { console.log("skip", f); continue; }
  const arr = JSON.parse(fs.readFileSync(p,"utf8"));
  for (const it of arr) all.push(it);
}
const norm = s => String(s||"").replace(/[\s·（）()]/g,"").toLowerCase();
const k1 = it => it.date + "|" + it.type + "|" + norm(it.vendor);
const k2 = it => it.date + "|" + norm(it.title).slice(0,10);
const rank = it => (it.lv === "A" ? 3 : it.lv === "B" ? 2 : 1) * 1000 + (it.detail || "").length;

const out = [];
const keys = new Set();
const owner = new Map();
for (const raw of all) {
  if (!raw.date || !raw.title) continue;
  let d = String(raw.date).trim();
  if (/^\d{2}-\d{2}$/.test(d)) d = "2026-" + d;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
  let ty = raw.type || "model";
  if (!E2C[ty]) ty = Object.keys(E2C).find(k=>E2C[k]===ty) || "model";
  const item = { date: d, type: ty, title: String(raw.title).trim(), vendor: raw.vendor ? String(raw.vendor).trim() : "",
    detail: raw.detail ? String(raw.detail).trim() : "", src: raw.src || "", lv: String(raw.lv||raw.level||"C").toUpperCase().slice(0,1) };
  if (raw.price) item.price = raw.price;
  if (raw.score) item.score = raw.score;

  const a = k1(item), b = k2(item);
  const hit = keys.has(a) ? a : (keys.has(b) ? b : null);
  if (hit) {
    const idx = owner.get(hit);
    const prev = out[idx];
    if (rank(item) > rank(prev)) {
      keys.delete(k1(prev)); keys.delete(k2(prev));
      out[idx] = item;
      keys.add(a); keys.add(b);
      owner.set(a, idx); owner.set(b, idx);
    }
    continue;
  }
  keys.add(a); keys.add(b);
  owner.set(a, out.length); owner.set(b, out.length);
  out.push(item);
}

const months = {};
for (const it of out) { const m = it.date.slice(0,7); (months[m]=months[m]||[]).push(it); }
const list = Object.keys(months).sort((a,b)=> a<b?1:-1).map(m => {
  const arr = months[m].sort((a,b)=> a.date<b.date?1:a.date>b.date?-1:0).map(it => {
    const o = { d: it.date.slice(5), type: E2C[it.type], t: it.title, detail: it.detail, v: it.vendor, lv: it.lv, src: it.src };
    if (it.price) o.price = it.price;
    if (it.score) o.score = it.score;
    return o;
  });
  return { m, note: m === "2026-12" ? "本月进行中" : "", items: arr };
});
fs.writeFileSync("docs/year-data.js", "window.YEAR = " + JSON.stringify({ updated: "2026-12-06", months: list },null,1) + ";\n");
console.log("total", out.length, list.map(x=>x.m+":"+x.items.length).join(" "));
const lv = {}; for (const it of out) lv[it.lv]=(lv[it.lv]||0)+1;
console.log("level", JSON.stringify(lv));
