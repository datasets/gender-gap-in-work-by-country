// Builds data/*.csv from three ILOSTAT indicators as fetched into archive/ by scripts/fetch.mjs:
//   EAP_2WAP_SEX_AGE_RT_A  labour force participation rate by sex and age (ILO modelled estimates, ILOEST)
//   SDG_T552_NOC_RT_A      share of women in managerial positions (SDG 5.5.2, ILOSDG)
//   EAR_GGAP_OCU_RT_A      gender wage gap, all occupations (GEND)
// Fails if the data break the checks below. Parsing and area typing follow
// https://github.com/datasets/unemployment-by-country (scripts/build.mjs).
// Run from the dataset root: node scripts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const sources = JSON.parse(readFileSync("archive/sources.json", "utf8"));
const [LFP, MGR, GAP] = sources.indicators;

function parseCSV(s) {
  s = s.replace(/^﻿/, "");
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}
const table = (text) => { const [h, ...b] = parseCSV(text); return b.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const load = (id) => table(gunzipSync(readFileSync(`archive/${id}.csv.gz`)).toString("utf8"));

const areaName = Object.fromEntries(table(readFileSync("archive/dic-ref_area.csv", "utf8")).map((r) => [r.ref_area, r["ref_area.label"]]));
const fail = [];

// ILO aggregates that are neither regions nor income groups.
const OTHER = new Set(["X82", "X83", "X84", "X85", "X87", "X88", "X89", "X90", "X91", "X92", "X97", "X98", "X99", "XA1"]);
function areaType(code) {
  const name = areaName[code];
  if (!name) { fail.push(`no name for ${code}`); return ""; }
  if (/^[A-Z]{3}$/.test(code) && !/^X/.test(code)) return "country";
  if (code === "X01") return "world";
  if (OTHER.has(code)) return "other_grouping";
  if (/^World: (Low|Lower-middle|Upper-middle|High) income$/.test(name)) return "world_income_group";
  if (/: (Low|Lower-middle|Upper-middle|High) income$/.test(name)) return "region_income_group";
  if (/^X[0-9A-Z]{2}$/.test(code) && !name.includes(":")) return "region";
  fail.push(`unclassified area ${code} ${name}`); return "";
}

const q = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const num = (x) => String(Math.round(x * 1000) / 1000);
const value = (r) => {
  const x = Number(r.obs_value);
  if (r.obs_value === "" || !Number.isFinite(x)) fail.push(`bad value ${JSON.stringify(r)}`);
  return x;
};

// ---- Labour force participation by sex ----
const SEX = { SEX_F: "female", SEX_M: "male" };
const AGE = { "AGE_AGGREGATE_YGE15": "15+", "AGE_AGGREGATE_Y25-54": "25-54" }; // 25-54 is the prime working age, before study and retirement
const lfp = new Map(); // area|age|year -> {f, m, fs, ms}
for (const r of load(LFP)) {
  if (r.indicator !== "EAP_2WAP_SEX_AGE_RT") fail.push(`indicator ${r.indicator}`);
  if (!["", "R"].includes(r.obs_status)) fail.push(`unexpected obs_status ${r.obs_status}`);
  const age = AGE[r.classif1];
  if (!age || !(r.sex in SEX)) continue; // totals and other age bands stay in the archive
  const x = value(r);
  if (x < 0 || x > 100) fail.push(`rate out of range ${JSON.stringify(r)}`);
  const k = `${r.ref_area}|${age}|${r.time}`;
  const o = lfp.get(k) ?? {};
  const s = r.sex === "SEX_F" ? "f" : "m";
  if (o[s] !== undefined) fail.push(`duplicate ${k} ${r.sex}`);
  o[s] = x; o[s + "s"] = r.obs_status;
  lfp.set(k, o);
}
const lfpKeys = [...lfp.keys()].map((k) => k.split("|"));
const lfpAreas = [...new Set(lfpKeys.map((k) => k[0]))].sort((a, b) => (a.startsWith("X") - b.startsWith("X")) || a.localeCompare(b));
const startYear = Math.min(...lfpKeys.map((k) => +k[2]));
const lastYear = Math.max(...lfpKeys.map((k) => +k[2]));
// Last year in which ILO has national data ("R", real value) for a meaningful number of countries; later years are projections.
const realByYear = {};
for (const [k, o] of lfp) { const [a, g, y] = k.split("|"); if (g === "15+" && o.fs === "R" && /^[A-Z]{3}$/.test(a) && !a.startsWith("X")) realByYear[y] = (realByYear[y] ?? 0) + 1; }
const lastReal = Math.max(...Object.entries(realByYear).filter(([, n]) => n >= 20).map(([y]) => +y));
// Completeness and consistency.
for (const a of lfpAreas) for (const g of Object.values(AGE)) {
  const ys = []; for (let y = startYear; y <= lastYear; y++) if (lfp.has(`${a}|${g}|${y}`)) ys.push(y);
  if (!ys.length) { fail.push(`no participation data ${a} ${g}`); continue; }
  if (ys.at(-1) - ys[0] + 1 !== ys.length) fail.push(`hole in participation ${a} ${g}`);
  for (const y of ys) { const o = lfp.get(`${a}|${g}|${y}`); if (o.f === undefined || o.m === undefined) fail.push(`missing sex ${a} ${g} ${y}`); }
}
// basis: "observed" = ILO flags both values R (real value, from national survey data); "estimate" = no flag
// (model-based or imputed; ILO does not say which); "projection" = after the last year with national data, unless flagged R.
const basis = (o, y) => (o.fs === "R" && o.ms === "R" ? "observed" : y > lastReal ? "projection" : "estimate");
const lfpRows = ["area_code,area,area_type,year,age_group,female_pct,male_pct,gap_pp,basis"];
for (const a of lfpAreas) for (const g of Object.values(AGE)) for (let y = startYear; y <= lastYear; y++) {
  const o = lfp.get(`${a}|${g}|${y}`); if (!o) continue;
  lfpRows.push([a, q(areaName[a] ?? ""), areaType(a), y, g, num(o.f), num(o.m), num(o.f - o.m), basis(o, y)].join(","));
}

// ---- Women in managerial positions ----
const FLAG = { "": "", B: "break", U: "unreliable" };
const mgr = new Map(); // area|year -> {x, s}
for (const r of load(MGR)) {
  if (r.indicator !== "SDG_T552_NOC_RT") fail.push(`indicator ${r.indicator}`);
  if (!(r.obs_status in FLAG)) fail.push(`unexpected obs_status ${r.obs_status}`);
  if (r.obs_value === "" && r.obs_status === "U") continue; // ILO marks the value unreliable and publishes none
  const x = value(r);
  if (x < 0 || x > 100) fail.push(`share out of range ${JSON.stringify(r)}`);
  const k = `${r.ref_area}|${r.time}`;
  if (mgr.has(k)) fail.push(`duplicate ${k}`);
  mgr.set(k, { x, s: FLAG[r.obs_status] });
}
const mgrRows = ["area_code,area,area_type,year,women_share_pct,flag"];
const mgrSorted = [...mgr].map(([k, o]) => [...k.split("|"), o]).sort((p, r) => (p[0].startsWith("X") - r[0].startsWith("X")) || p[0].localeCompare(r[0]) || p[1] - r[1]);
for (const [a, y, o] of mgrSorted) mgrRows.push([a, q(areaName[a] ?? ""), areaType(a), y, num(o.x), o.s].join(","));

// ---- Gender wage gap (all occupations) ----
const gap = new Map();
for (const r of load(GAP)) {
  if (r.indicator !== "EAR_GGAP_OCU_RT") fail.push(`indicator ${r.indicator}`);
  if (!(r.obs_status in FLAG)) fail.push(`unexpected obs_status ${r.obs_status}`);
  if (r.classif1 !== "OCU_SKILL_TOTAL") continue; // the all-occupations figure; occupation and skill-level gaps stay in the archive
  if (r.obs_value === "" && r.obs_status === "U") continue;
  const x = value(r);
  if (x > 100) fail.push(`wage gap above 100 ${JSON.stringify(r)}`);
  const k = `${r.ref_area}|${r.time}`;
  if (gap.has(k)) fail.push(`duplicate ${k}`);
  gap.set(k, { x, s: FLAG[r.obs_status] });
}
const gapRows = ["area_code,area,year,pay_gap_pct,flag"];
const gapSorted = [...gap].map(([k, o]) => [...k.split("|"), o]).sort((p, r) => p[0].localeCompare(r[0]) || p[1] - r[1]);
for (const [a, y, o] of gapSorted) {
  if (areaType(a) !== "country") fail.push(`wage gap for a non-country ${a}`);
  gapRows.push([a, q(areaName[a] ?? ""), y, num(o.x), o.s].join(","));
}

// ---- One row per country: the latest figure of each series ----
const latestOf = (pred, years) => years.filter(pred).at(-1);
const countries = [...new Set([...lfpAreas, ...mgrSorted.map((r) => r[0]), ...gapSorted.map((r) => r[0])])].filter((a) => areaType(a) === "country").sort();
const window = lastReal - 5; // ranked only where ILO has national data from the last six years
const rows = countries.map((a) => {
  const row = { a };
  const ys = []; for (let y = startYear; y <= lastReal; y++) ys.push(y);
  const py = latestOf((y) => { const o = lfp.get(`${a}|15+|${y}`); return o && o.fs === "R" && o.ms === "R"; }, ys);
  if (py && py >= window) { const o = lfp.get(`${a}|15+|${py}`); Object.assign(row, { py, pf: o.f, pm: o.m, pg: o.f - o.m }); }
  const my = latestOf((y) => mgr.has(`${a}|${y}`), ys.concat([lastYear]));
  if (my) row.my = my, row.mx = mgr.get(`${a}|${my}`).x;
  const gy = latestOf((y) => gap.has(`${a}|${y}`), [...Array(lastYear + 1).keys()]);
  if (gy) row.gy = gy, row.gx = gap.get(`${a}|${gy}`).x;
  return row;
});
// Rank by participation gap among countries with recent national data (1 = women furthest behind men).
const ranked = rows.filter((r) => r.pg !== undefined).sort((p, r) => p.pg - r.pg || p.a.localeCompare(r.a));
ranked.forEach((r, i) => { r.rank = i + 1; r.ext = i < 10 ? "largest" : i >= ranked.length - 10 ? "smallest" : ""; });
const latestRows = ["area_code,area,participation_year,participation_female_pct,participation_male_pct,participation_gap_pp,participation_gap_rank,gap_extreme,managers_year,women_managers_pct,pay_gap_year,pay_gap_pct"];
const f = (x) => (x === undefined ? "" : num(x));
for (const r of rows) latestRows.push([r.a, q(areaName[r.a] ?? ""), r.py ?? "", f(r.pf), f(r.pm), f(r.pg), r.rank ?? "", r.ext ?? "", r.my ?? "", f(r.mx), r.gy ?? "", f(r.gx)].join(","));

if (fail.length) { console.error([...new Set(fail)].slice(0, 30).join("\n")); console.error(`${fail.length} build check failures`); process.exit(1); }
writeFileSync("data/participation-gap.csv", lfpRows.join("\n") + "\n");
writeFileSync("data/women-in-management.csv", mgrRows.join("\n") + "\n");
writeFileSync("data/pay-gap.csv", gapRows.join("\n") + "\n");
writeFileSync("data/latest.csv", latestRows.join("\n") + "\n");
console.log(`edition ${sources.edition}; participation years ${startYear}-${lastYear} (national data to ${lastReal}, projections after); ${lfpAreas.length} areas; ranked ${ranked.length} countries (national data ${window}-${lastReal})`);
console.log(`participation-gap.csv ${lfpRows.length - 1} rows; women-in-management.csv ${mgrRows.length - 1}; pay-gap.csv ${gapRows.length - 1}; latest.csv ${latestRows.length - 1}`);
