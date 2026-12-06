// 校验 2026 全年数据文件里每条 src 是否可达（200/3xx），输出不可达清单
import { readFile } from "node:fs/promises";

const file = process.argv[2] || "AI进步汇报表/2026-全年时间线.json";
const data = JSON.parse(await readFile(file, "utf8"));
const items = Array.isArray(data) ? data : (data.items || []);
const seen = new Map();
for (const it of items) if (it.src) seen.set(it.src, (seen.get(it.src) || 0) + 1);

const urls = [...seen.keys()];
const out = [];
let i = 0;
async function one(u) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(u, { redirect: "follow", signal: ctl.signal, headers: { "user-agent": "Mozilla/5.0 (compatible; dsh-check)" } });
    return { u, status: r.status };
  } catch (e) {
    return { u, status: 0, err: String(e && e.message || e).slice(0, 60) };
  } finally { clearTimeout(t); }
}
async function worker() { while (i < urls.length) { const k = i++; out.push(await one(urls[k])); } }
await Promise.all([worker(), worker(), worker(), worker()]);

const bad = out.filter(o => !(o.status >= 200 && o.status < 400));
const tally = {};
for (const b of bad) tally[b.status] = (tally[b.status] || 0) + 1;
console.log(JSON.stringify({ urls: urls.length, bad: bad.length, tally, items: bad.map(b => b.status + " " + b.u) }, null, 1));
