import fs from "node:fs";

// 用法：node year-add.mjs <新增条目.json> [YYYY-MM-DD]
// 新增条目格式：[{ date:"2026-12-08", type:"模型"|"capital"..., title, vendor, detail, src, lv }]
const NEW = process.argv[2];
if (!NEW) { console.error("需要新增条目 JSON 路径"); process.exit(2); }
const TODAY = process.argv[3] || new Date().toISOString().slice(0, 10);

const E2C = { model: "模型", capital: "资本", policy: "政策", research: "研究", labor: "劳工" };
const C2E = Object.fromEntries(Object.entries(E2C).map(([k, v]) => [v, k]));
const norm = (s) => String(s || "").replace(/[\s·（）()]/g, "").toLowerCase();
const k1 = (it) => it.date + "|" + it.type + "|" + norm(it.vendor);
const k2 = (it) => it.date + "|" + norm(it.title).slice(0, 10);
const rank = (it) => (it.lv === "A" ? 3 : it.lv === "B" ? 2 : 1) * 1000 + (it.detail || "").length;
const pad = (n) => String(n).padStart(2, "0");

function normalize(raw) {
  if (!raw || !raw.title) return null;
  let d = String(raw.date || "").trim();
  if (/^\d{2}-\d{2}$/.test(d)) d = (TODAY.slice(0, 4)) + "-" + d;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  let ty = raw.type || "model";
  if (!E2C[ty]) ty = C2E[ty] || "model";
  const it = {
    date: d, type: ty, title: String(raw.title).trim(),
    vendor: raw.vendor ? String(raw.vendor).trim() : "",
    detail: raw.detail ? String(raw.detail).trim() : "",
    src: raw.src || "", lv: String(raw.lv || raw.level || "C").toUpperCase().slice(0, 1),
  };
  if (raw.price) it.price = raw.price;
  if (raw.score) it.score = raw.score;
  return it;
}

// 读现有数据
const cur = fs.readFileSync("docs/year-data.js", "utf8");
const json = JSON.parse(cur.replace(/^window\.YEAR = /, "").replace(/;\s*$/, ""));
const existing = [];
for (const mo of json.months) for (const it of mo.items) {
  existing.push(normalize({
    date: mo.m + "-" + String(it.d).slice(-2),
    type: it.type, title: it.t, vendor: it.v, detail: it.detail, src: it.src, lv: it.lv, price: it.price, score: it.score,
  }));
}

const fresh = JSON.parse(fs.readFileSync(NEW, "utf8")).map(normalize).filter(Boolean);
const out = [], keys = new Set(), owner = new Map();
function accept(it) {
  if (!it) return false;
  const a = k1(it), b = k2(it);
  const hit = keys.has(a) ? a : keys.has(b) ? b : null;
  if (hit) {
    const idx = owner.get(hit), prev = out[idx];
    if (rank(it) > rank(prev)) { keys.delete(k1(prev)); keys.delete(k2(prev)); out[idx] = it; keys.add(a); keys.add(b); owner.set(a, idx); owner.set(b, idx); }
    return false;
  }
  keys.add(a); keys.add(b); owner.set(a, out.length); owner.set(b, out.length); out.push(it);
  return true;
}
for (const it of existing) accept(it);
if (!existing.length) { console.error("现有数据解析失败"); process.exit(3); }
let added = 0;
for (const it of fresh) if (accept(it)) added++;

const months = {};
for (const it of out) { const m = it.date.slice(0, 7); (months[m] = months[m] || []).push(it); }
const thisMonth = TODAY.slice(0, 7);
const list = Object.keys(months).sort((a, b) => (a < b ? 1 : -1)).map((m) => {
  const arr = months[m].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).map((it) => {
    const o = { d: it.date.slice(5), type: E2C[it.type], t: it.title, detail: it.detail, v: it.vendor, lv: it.lv, src: it.src };
    if (it.price) o.price = it.price;
    if (it.score) o.score = it.score;
    return o;
  });
  return { m, note: m === thisMonth ? "本月进行中" : "", items: arr };
});
fs.writeFileSync("docs/year-data.js", "window.YEAR = " + JSON.stringify({ updated: TODAY, months: list }, null, 1) + ";\n");
console.log("新增 " + added + " 条，现有 " + out.length + " 条；" + list.map((x) => x.m + ":" + x.items.length).join(" "));
