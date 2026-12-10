// Recomputes every number quoted in README.md, the datapackage.json description and the view text.
// Run from the dataset root: node scripts/factcheck.js
const fs = require("fs");
const rd = (f) => fs.readFileSync(f, "utf8").trim().split("\n").slice(1).map((l) => { const o = []; let c = "", q = false; for (const ch of l) { if (ch == '"') q = !q; else if (ch == "," && !q) { o.push(c); c = ""; } else c += ch; } o.push(c); return o; });
const P = rd("data/participation-gap.csv").map((f) => ({ a: f[0], t: f[2], y: +f[3], g: f[4], f: +f[5], m: +f[6], d: +f[7], b: f[8] }));
const M = rd("data/women-in-management.csv").map((f) => ({ a: f[0], n: f[1], t: f[2], y: +f[3], v: +f[4], fl: f[5] }));
const G = rd("data/pay-gap.csv").map((f) => ({ a: f[0], n: f[1], y: +f[2], v: +f[3], fl: f[4] }));
const L = rd("data/latest.csv").map((f) => ({ a: f[0], n: f[1], py: +f[2], pf: +f[3], pm: +f[4], pg: +f[5], rk: +f[6], ex: f[7], my: +f[8], mv: f[9] === "" ? null : +f[9], gy: +f[10], gv: f[11] === "" ? null : +f[11] }));
const w = (g, y) => P.find((r) => r.a == "X01" && r.g == g && r.y == y);
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const r1 = (x) => Math.round(x * 10) / 10;
const mw = (y) => M.find((r) => r.a == "X01" && r.y == y).v;
const recentMgr = L.filter((c) => c.mv !== null && c.my >= 2018);
const recentPay = L.filter((c) => c.gv !== null && c.gy >= 2018);
const ranked = L.filter((c) => c.rk);
const gapNames = (ex) => L.filter((c) => c.ex == ex).sort((a, b) => a.rk - b.rk).map((c) => [c.n, c.py, r1(c.pg)]);
console.log(JSON.stringify({
  world15: { y1991: [w("15+", 1991).f, w("15+", 1991).m, w("15+", 1991).d], y2025: [w("15+", 2025).f, w("15+", 2025).m, w("15+", 2025).d], basis2025: w("15+", 2025).b, y2026basis: w("15+", 2026).b },
  world2554: { y1991: [w("25-54", 1991).f, w("25-54", 1991).m, w("25-54", 1991).d], y2025: [w("25-54", 2025).f, w("25-54", 2025).m, w("25-54", 2025).d] },
  worldManagers: { y2000: mw(2000), y2025: mw(2025), y2026: mw(2026) },
  countriesWithManagers2018on: recentMgr.length, medianManagers: r1(med(recentMgr.map((c) => c.mv))), halfOrMore: recentMgr.filter((c) => c.mv >= 50).length,
  lowestManagers: recentMgr.sort((a, b) => a.mv - b.mv).slice(0, 6).map((c) => [c.n, c.my, r1(c.mv)]),
  highestManagers: recentMgr.sort((a, b) => b.mv - a.mv).slice(0, 6).map((c) => [c.n, c.my, r1(c.mv)]),
  usa: L.filter((c) => ["USA", "GBR", "IND", "DEU"].includes(c.a)).map((c) => [c.n, c.mv, c.gv, c.gy, c.pg]),
  ranked: ranked.length, medianGap: r1(med(ranked.map((c) => c.pg))), gapWorseThan20: ranked.filter((c) => c.pg < -20).length, gapWorseThan40: ranked.filter((c) => c.pg < -40).length,
  largest: gapNames("largest"), smallest: gapNames("smallest"),
  countriesFemaleAbove: ranked.filter((c) => c.pg > 0).length,
  pay: { countries: new Set(G.map((r) => r.a)).size, rows: G.length, recent: recentPay.length, median: r1(med(recentPay.map((c) => c.gv))), above20: recentPay.filter((c) => c.gv >= 20).length, negative: recentPay.filter((c) => c.gv < 0).map((c) => [c.n, c.gy, r1(c.gv)]), flagged: G.filter((r) => r.fl).length, max: recentPay.sort((a, b) => b.gv - a.gv).slice(0, 4).map((c) => [c.n, c.gy, r1(c.gv)]) },
  usaGbrDeuIndPay: L.filter((c) => ["USA", "GBR", "KOR", "JPN"].includes(c.a)).map((c) => [c.n, c.gy, c.gv]),
  rows: { participation: P.length, management: M.length, pay: G.length, latest: L.length },
  countries: { participation: new Set(P.filter((r) => r.t == "country").map((r) => r.a)).size, management: new Set(M.filter((r) => r.t == "country").map((r) => r.a)).size, pay: new Set(G.map((r) => r.a)).size, areasParticipation: new Set(P.map((r) => r.a)).size },
  observedCountries2023: P.filter((r) => r.t == "country" && r.g == "15+" && r.y == 2023 && r.b == "observed").length, countries2023: P.filter((r) => r.t == "country" && r.g == "15+" && r.y == 2023).length,
  observedCountries2025: P.filter((r) => r.t == "country" && r.g == "15+" && r.y == 2025 && r.b == "observed").length, countries2025: P.filter((r) => r.t == "country" && r.g == "15+" && r.y == 2025).length,
  managersAreas: { aggregates: new Set(M.filter((r) => r.t != "country").map((r) => r.a)).size, countries: new Set(M.filter((r) => r.t == "country").map((r) => r.a)).size },
  payYears: [Math.min(...G.map((r) => r.y)), Math.max(...G.map((r) => r.y))],
  view1labels: [w("15+", 2025).m, w("15+", 2025).f, w("15+", 1991).m, w("15+", 1991).f], view3labels: [mw(2000), mw(2025)],
}, null, 1));
