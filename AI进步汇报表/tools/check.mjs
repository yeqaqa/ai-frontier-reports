import fs from "node:fs";
for (const f of process.argv.slice(2)) {
  try { new Function(fs.readFileSync(f, "utf8")); console.log("ok", f); }
  catch (e) { console.log("FAIL", f, e.message); }
}
