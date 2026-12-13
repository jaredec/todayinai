import { chromium } from "playwright-core";
const [url, out, w = "1280", h = "1100"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto(url, { waitUntil: "networkidle" });
await p.screenshot({ path: out });
console.log("scrollY", await p.evaluate(() => scrollY), "errors", errs);
await b.close();
