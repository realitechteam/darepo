#!/usr/bin/env node
/**
 * enrich.mjs — builds data/repos.json from data/categories.json + data/candidates.json
 *
 * For every candidate repo it fetches live metadata:
 *   1. GitHub REST API   (exact; used when GITHUB_TOKEN is set — e.g. in GitHub Actions)
 *   2. ungh.cc           (exact stars/forks/pushedAt; public proxy, occasionally rate-limited)
 *   3. img.shields.io    (approximate stars, top language, license, last-commit; always available)
 * Results are cached in data/cache/meta.json for CACHE_DAYS days.
 *
 * Usage:  node scripts/enrich.mjs [--force] [--only <category-id>] [--limit N] [--no-network]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P = (p) => resolve(ROOT, p);
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };

const FORCE = flag('--force');
const NO_NETWORK = flag('--no-network');
const ONLY = opt('--only');
const LIMIT = Number(opt('--limit') || 0);
const CACHE_DAYS = Number(process.env.CACHE_DAYS || 7);
const CONCURRENCY = Number(process.env.CONCURRENCY || 4);
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
let USE_GH_API = !!TOKEN && process.env.USE_GITHUB_API !== '0';
const INACTIVE_DAYS = 365;

const categoriesFile = JSON.parse(readFileSync(P('data/categories.json'), 'utf8'));
const candidates = JSON.parse(readFileSync(P('data/candidates.json'), 'utf8'));
const overridesPath = P('data/overrides.json');
const overrides = existsSync(overridesPath) ? JSON.parse(readFileSync(overridesPath, 'utf8')) : {};
const OV_ARCHIVED = new Set((overrides.archived || []).map((x) => x.toLowerCase()));
const OV_EXCLUDE = new Set((overrides.exclude || []).map((x) => x.toLowerCase()));
const prevOutPath = P('data/repos.json');
let prevById = new Map();
try { if (existsSync(prevOutPath)) prevById = new Map(JSON.parse(readFileSync(prevOutPath, 'utf8')).repos.map((r) => [(r.id || r.full_name).toLowerCase(), r])); } catch { /* ignore a corrupt previous file */ }
const ALLOW_SHRINK = flag('--allow-shrink');
const cachePath = P('data/cache/meta.json');
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => s.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '').replace(/\.git$/, '');
const key = (s) => norm(s).toLowerCase();

async function fetchJson(url, headers = {}, tries = 4) {
  let delay = 1000;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'darepo-enrich/1.0', ...headers } });
      if (res.status === 404) return { notFound: true };
      if (res.status === 401) return { error: 401, body: await res.text().catch(() => '') };
      if (res.status === 403) {
        const body = await res.text().catch(() => '');
        if (/not available|not enabled|Bad credentials|sessions are bound/i.test(body)) return { error: 403, body };
        if (i === tries - 1) return { error: 403, body };
        await sleep(delay); delay *= 2; continue;
      }
      if (res.status === 429 || res.status >= 500) { await sleep(delay); delay *= 2; continue; }
      if (!res.ok) return { error: res.status };
      return await res.json();
    } catch (e) {
      await sleep(delay); delay *= 2;
    }
  }
  return { error: 'exhausted' };
}

function parseShieldNumber(msg) {
  if (!msg) return null;
  const m = String(msg).replace(/,/g, '').match(/^([\d.]+)\s*([kKmM])?$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  const mult = m[2] ? (m[2].toLowerCase() === 'k' ? 1e3 : 1e6) : 1;
  return Math.round(n * mult);
}

// "today" | "yesterday" | "3 days ago" | "last week" | "2 months ago" | "last year" | "4 years ago" | "May 2024"
function parseRelativeDate(msg, now) {
  if (!msg) return null;
  const s = String(msg).toLowerCase();
  const d = new Date(now);
  if (s === 'today') return d.toISOString();
  if (s === 'yesterday') { d.setDate(d.getDate() - 1); return d.toISOString(); }
  const unit = { second: 1 / 86400, minute: 1 / 1440, hour: 1 / 24, day: 1, week: 7, month: 30, year: 365 };
  let m = s.match(/^(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/);
  if (m) { d.setDate(d.getDate() - Math.round(Number(m[1]) * unit[m[2]])); return d.toISOString(); }
  m = s.match(/^last\s+(week|month|year)$/);
  if (m) { d.setDate(d.getDate() - unit[m[1]]); return d.toISOString(); }
  const parsed = Date.parse(msg);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

async function viaGitHubApi(full) {
  const j = await fetchJson(`https://api.github.com/repos/${full}`, {
    authorization: `Bearer ${TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28',
  });
  if (j.notFound) return { notFound: true };
  if (j.error === 401 || j.error === 403 || (j.error && !j.full_name && /not available|not enabled|Bad credentials/i.test(j.body || ''))) {
    if (USE_GH_API) console.warn('! GitHub API unavailable for this token/session — falling back to ungh.cc + shields.io');
    USE_GH_API = false; return null;
  }
  if (j.error || !j.full_name) return null;
  return {
    source: 'github-api', full_name: j.full_name, description: j.description, homepage: j.homepage || null,
    stars: j.stargazers_count, forks: j.forks_count, open_issues: j.open_issues_count,
    language: j.language, license: j.license?.spdx_id && j.license.spdx_id !== 'NOASSERTION' ? j.license.spdx_id : (j.license?.name || null),
    archived: !!j.archived, disabled: !!j.disabled, topics: j.topics || [], pushed_at: j.pushed_at, created_at: j.created_at,
    default_branch: j.default_branch, exact: true,
  };
}

function ghqlEntry(n) {
  return {
    source: 'github-graphql', full_name: n.nameWithOwner, description: n.description, homepage: n.homepageUrl || null,
    stars: n.stargazerCount, forks: n.forkCount, language: n.primaryLanguage?.name || null,
    license: n.licenseInfo ? (n.licenseInfo.spdxId && n.licenseInfo.spdxId !== 'NOASSERTION' ? n.licenseInfo.spdxId : n.licenseInfo.name) : null,
    archived: !!n.isArchived, disabled: !!n.isDisabled, topics: (n.repositoryTopics?.nodes || []).map((x) => x.topic?.name).filter(Boolean),
    pushed_at: n.pushedAt, created_at: n.createdAt, default_branch: n.defaultBranchRef?.name || null, exact: true,
  };
}

/** Batched GraphQL lookup: returns Map<key, meta|{notFound:true}>; returns null if GraphQL is unusable. */
async function viaGraphQLBatch(fulls) {
  const q = fulls.map((f, i) => { const [o, n] = f.split('/'); return `r${i}: repository(owner:${JSON.stringify(o)}, name:${JSON.stringify(n)}) { ...F }`; }).join('\n');
  const query = `fragment F on Repository { nameWithOwner description homepageUrl stargazerCount forkCount isArchived isDisabled pushedAt createdAt primaryLanguage { name } licenseInfo { spdxId name } defaultBranchRef { name } repositoryTopics(first: 12) { nodes { topic { name } } } }\nquery { ${q} }`;
  let res;
  try {
    res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json', 'user-agent': 'darepo-enrich/1.0' }, body: JSON.stringify({ query }) });
  } catch { return null; }
  if (res.status === 401 || res.status === 403) { const body = await res.text().catch(() => ''); console.warn(`! GraphQL unavailable (${res.status}): ${body.slice(0, 120)}`); return null; }
  if (!res.ok) return null;
  const j = await res.json().catch(() => null);
  if (!j || !j.data) return null;
  const out = new Map();
  fulls.forEach((f, i) => {
    const n = j.data[`r${i}`];
    // Missing entries (NOT_FOUND) are left to the per-repo REST/ungh path, which follows renames.
    if (n) out.set(key(f), ghqlEntry(n));
  });
  return out;
}

async function viaUngh(full) {
  const j = await fetchJson(`https://ungh.cc/repos/${full}`);
  if (j.notFound) return { notFound: true };
  if (!j || j.error || !j.repo) return null;
  const r = j.repo;
  return {
    source: 'ungh', full_name: r.repo, description: r.description, stars: r.stars, forks: r.forks,
    pushed_at: r.pushedAt, created_at: r.createdAt, default_branch: r.defaultBranch, exact: true,
  };
}

async function viaShields(full, now) {
  const [stars, lang, lic, last] = await Promise.all([
    fetchJson(`https://img.shields.io/github/stars/${full}.json`),
    fetchJson(`https://img.shields.io/github/languages/top/${full}.json`),
    fetchJson(`https://img.shields.io/github/license/${full}.json`),
    fetchJson(`https://img.shields.io/github/last-commit/${full}.json`),
  ]);
  const bad = (x) => !x || x.error || x.notFound || /not found|invalid|repo not found/i.test(x.message || '');
  const saysNotFound = (x) => x && !x.error && /repo not found|not found/i.test(x.message || '');
  if (bad(stars)) return saysNotFound(stars) && saysNotFound(last) ? { notFound: true } : null;
  const out = { source: 'shields', full_name: full, stars: parseShieldNumber(stars.message), exact: false };
  if (!bad(lang) && lang.name && lang.name !== 'language') out.language = lang.name;
  if (!bad(lic) && lic.message && !/not identifiable|not specified/i.test(lic.message)) out.license = lic.message;
  if (!bad(last)) out.pushed_at = parseRelativeDate(last.message, now);
  return out;
}

function staleFromPrevious(full) {
  const r = prevById.get(key(full));
  if (!r) return null;
  return {
    source: `${r.source || 'previous'}-stale`, full_name: r.full_name, description: r.description, homepage: r.homepage,
    stars: r.stars, forks: r.forks, open_issues: r.open_issues, language: r.language, license: r.license, topics: r.topics,
    pushed_at: r.pushed_at, created_at: r.created_at, exact: r.exact, stale: true, fetched_at: '1970-01-01T00:00:00.000Z',
  };
}

function normalizeHomepage(h) {
  h = (h || '').trim();
  if (!h) return null;
  if (/^https?:\/\//i.test(h)) return h;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(h)) return 'https://' + h;
  return null;
}

function titleCaseLanguage(l) {
  if (!l) return null;
  const map = { 'c++': 'C++', 'c#': 'C#', 'javascript': 'JavaScript', 'typescript': 'TypeScript', 'objective-c': 'Objective-C', 'html': 'HTML', 'css': 'CSS', 'php': 'PHP', 'sql': 'SQL', 'vue': 'Vue', 'scss': 'SCSS', 'tex': 'TeX', 'dockerfile': 'Dockerfile', 'jupyter notebook': 'Jupyter Notebook', 'c': 'C', 'go': 'Go', 'ocaml': 'OCaml', 'mdx': 'MDX', 'plpgsql': 'PLpgSQL', 'hcl': 'HCL', 'glsl': 'GLSL', 'asp.net': 'ASP.NET', 'f#': 'F#', 'cuda': 'Cuda', 'vim script': 'Vim Script', 'emacs lisp': 'Emacs Lisp', 'nix': 'Nix', 'shell': 'Shell', 'powershell': 'PowerShell', 'batchfile': 'Batchfile', 'llvm': 'LLVM', 'yaml': 'YAML', 'json': 'JSON', 'smarty': 'Smarty', 'coffeescript': 'CoffeeScript', 'webassembly': 'WebAssembly', 'mojo': 'Mojo', 'zig': 'Zig', 'solidity': 'Solidity', 'svelte': 'Svelte', 'astro': 'Astro', 'rust': 'Rust', 'python': 'Python', 'java': 'Java', 'kotlin': 'Kotlin', 'swift': 'Swift', 'dart': 'Dart', 'ruby': 'Ruby', 'scala': 'Scala', 'elixir': 'Elixir', 'erlang': 'Erlang', 'haskell': 'Haskell', 'clojure': 'Clojure', 'lua': 'Lua', 'perl': 'Perl', 'r': 'R', 'julia': 'Julia', 'matlab': 'MATLAB', 'assembly': 'Assembly', 'makefile': 'Makefile', 'cmake': 'CMake', 'groovy': 'Groovy', 'markdown': 'Markdown', 'roff': 'Roff', 'crystal': 'Crystal', 'nim': 'Nim', 'd': 'D', 'fortran': 'Fortran', 'v': 'V', 'gleam': 'Gleam', 'odin': 'Odin', 'jinja': 'Jinja', 'bicep': 'Bicep', 'starlark': 'Starlark', 'jsonnet': 'Jsonnet', 'cython': 'Cython', 'verilog': 'Verilog', 'vhdl': 'VHDL', 'prolog': 'Prolog', 'racket': 'Racket', 'scheme': 'Scheme', 'common lisp': 'Common Lisp', 'blade': 'Blade', 'twig': 'Twig', 'pug': 'Pug', 'less': 'Less', 'stylus': 'Stylus', 'freemarker': 'FreeMarker', 'typst': 'Typst', 'move': 'Move', 'cairo': 'Cairo', 'vyper': 'Vyper', 'metal': 'Metal', 'hlsl': 'HLSL', 'wgsl': 'WGSL', 'godot': 'GDScript', 'gdscript': 'GDScript', 'haxe': 'Haxe', 'rescript': 'ReScript', 'reason': 'Reason', 'purescript': 'PureScript', 'elm': 'Elm', 'idris': 'Idris', 'agda': 'Agda', 'lean': 'Lean', 'coq': 'Coq', 'isabelle': 'Isabelle', 'tla': 'TLA', 'smalltalk': 'Smalltalk', 'pascal': 'Pascal', 'delphi': 'Pascal', 'ada': 'Ada', 'cobol': 'COBOL', 'abap': 'ABAP', 'apex': 'Apex', 'dax': 'DAX', 'm': 'M', 'q#': 'Q#', 'ballerina': 'Ballerina', 'raku': 'Raku', 'tcl': 'Tcl', 'awk': 'Awk', 'sed': 'sed', 'xslt': 'XSLT', 'antlr': 'ANTLR', 'bison': 'Bison', 'yacc': 'Yacc', 'lex': 'Lex', 'ragel': 'Ragel', 'thrift': 'Thrift', 'protocol buffer': 'Protocol Buffer', 'graphql': 'GraphQL', 'open policy agent': 'Open Policy Agent', 'rego': 'Rego', 'cue': 'CUE', 'dhall': 'Dhall', 'nickel': 'Nickel', 'pkl': 'Pkl', 'kcl': 'KCL', 'nushell': 'Nushell', 'fish': 'fish', 'zsh': 'Shell', 'bash': 'Shell' };
  const k = String(l).toLowerCase();
  return map[k] || String(l).replace(/\b\w/g, (c) => c.toUpperCase());
}

async function enrichOne(full, now) {
  const k = key(full);
  const cached = cache[k];
  if (cached && cached.fetched_at && Date.parse(cached.fetched_at) >= now) return cached; // fetched during this run (GraphQL batch)
  if (!FORCE && cached && cached.fetched_at && (now - Date.parse(cached.fetched_at)) < CACHE_DAYS * 86400e3) return cached;
  if (NO_NETWORK) return cached || null;

  let meta = null;
  if (USE_GH_API) meta = await viaGitHubApi(full);
  if (!meta || (!meta.notFound && !meta.full_name)) meta = await viaUngh(full);
  if (meta && meta.notFound) return { notFound: true, fetched_at: new Date(now).toISOString() };
  // shields is used for language/license when the exact source lacks them, or as full fallback
  if (!meta || !meta.language) {
    const sh = await viaShields(full, now);
    if (sh && sh.notFound && !meta) return { notFound: true, fetched_at: new Date(now).toISOString() };
    if (sh && !sh.notFound) meta = meta ? { ...sh, ...meta, language: meta.language || sh.language, license: meta.license || sh.license, pushed_at: meta.pushed_at || sh.pushed_at } : sh;
  }
  if (!meta) return cached || staleFromPrevious(full);
  // A failed language/license lookup must not blank out what we already knew.
  const prev = prevById.get(key(meta.full_name || full));
  meta.language = titleCaseLanguage(meta.language) || prev?.language || null;
  meta.license = meta.license || prev?.license || null;
  meta.fetched_at = new Date(now).toISOString();
  return meta;
}

async function main() {
  const now = Date.now();
  const cats = categoriesFile.categories.filter((c) => !ONLY || c.id === ONLY);
  const catIds = new Set(categoriesFile.categories.map((c) => c.id));

  // Collect unique repos -> their category memberships
  const members = new Map(); // key -> { full, entries: [{category, why, pick, tags}] }
  for (const [catId, list] of Object.entries(candidates)) {
    if (!catIds.has(catId)) { console.warn(`! candidates for unknown category "${catId}" ignored`); continue; }
    if (ONLY && catId !== ONLY) continue;
    for (const c of list) {
      const full = norm(c.repo);
      if (!/^[\w.-]+\/[\w.-]+$/.test(full)) { console.warn(`! bad repo id "${c.repo}" in ${catId}`); continue; }
      const k = key(full);
      if (!members.has(k)) members.set(k, { full, entries: [] });
      members.get(k).entries.push({ category: catId, why_vi: c.why_vi || '', why_en: c.why_en || '', pick: !!c.pick, tags: c.tags || [] });
    }
  }
  let keys = [...members.keys()];
  if (LIMIT) keys = keys.slice(0, LIMIT);
  console.log(`${keys.length} unique repos across ${cats.length} categories (preferred source: ${USE_GH_API ? 'github-api' : 'ungh+shields'}, cache ${CACHE_DAYS}d)`);

  let done = 0, fresh = 0, missing = 0;
  if (USE_GH_API && !NO_NETWORK) {
    const need = keys.filter((k) => FORCE || !cache[k] || !cache[k].fetched_at || (now - Date.parse(cache[k].fetched_at)) >= CACHE_DAYS * 86400e3);
    console.log(`GraphQL batch lookup for ${need.length} repos…`);
    for (let i = 0; i < need.length; i += 50) {
      const chunk = need.slice(i, i + 50);
      const got = await viaGraphQLBatch(chunk.map((k) => members.get(k).full));
      if (!got) { console.warn('! GraphQL batch failed — falling back to per-repo lookups'); break; }
      for (const [k, meta] of got) { if (!meta.notFound) meta.language = titleCaseLanguage(meta.language); meta.fetched_at = new Date(now).toISOString(); cache[k] = meta; fresh++; if (meta.notFound) missing++; }
      console.log(`  graphql ${Math.min(i + 50, need.length)}/${need.length}`);
    }
    mkdirSync(dirname(cachePath), { recursive: true });
    writeFileSync(cachePath, JSON.stringify(cache, null, 1));
  }
  const queue = [...keys];
  async function worker() {
    while (queue.length) {
      const k = queue.shift();
      const { full } = members.get(k);
      const before = cache[k];
      const meta = await enrichOne(full, now);
      if (meta) { cache[k] = meta; if (meta !== before) fresh++; if (meta.notFound) missing++; }
      done++;
      if (done % 25 === 0 || done === keys.length) {
        console.log(`  ${done}/${keys.length} (${fresh} fetched, ${missing} not found)`);
        mkdirSync(dirname(cachePath), { recursive: true });
        writeFileSync(cachePath, JSON.stringify(cache, null, 1));
      }
      if (!USE_GH_API) await sleep(150);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  mkdirSync(dirname(cachePath), { recursive: true });
  writeFileSync(cachePath, JSON.stringify(cache, null, 1));

  // Assemble output — group candidates by their resolved name so renamed repos listed twice become one entry.
  const canon = new Map();
  for (const k of members.keys()) {
    const { full, entries } = members.get(k);
    const meta = cache[k];
    const ck = meta && !meta.notFound && meta.full_name ? key(meta.full_name) : k;
    if (!canon.has(ck)) canon.set(ck, { full, k, aliases: new Set([k]), entries: [] });
    const slot = canon.get(ck);
    slot.aliases.add(k);
    for (const e of entries) {
      const same = slot.entries.find((x) => x.category === e.category);
      if (!same) slot.entries.push({ ...e });
      else { same.pick = same.pick || e.pick; if (!same.why_vi && e.why_vi) { same.why_vi = e.why_vi; same.why_en = e.why_en; } }
    }
  }
  const repos = [];
  const dropped = [];
  for (const [ck, { full, k, aliases, entries }] of canon) {
    const meta = cache[k];
    const hit = (set) => set.has(ck) || [...aliases].some((a) => set.has(a));
    if (!meta || meta.notFound) { dropped.push({ repo: full, reason: meta?.notFound ? 'not-found' : 'no-metadata' }); continue; }
    if (hit(OV_EXCLUDE)) { dropped.push({ repo: full, reason: 'excluded-by-override' }); continue; }
    if (meta.archived || meta.disabled || hit(OV_ARCHIVED)) { dropped.push({ repo: full, reason: 'archived' }); continue; }
    const [owner, name] = (meta.full_name || full).split('/');
    const pushed = meta.pushed_at ? Date.parse(meta.pushed_at) : null;
    const daysSincePush = pushed ? Math.round((now - pushed) / 86400e3) : null;
    const primary = entries.find((e) => e.why_vi || e.why_en) || entries[0];
    // Compact record: id/owner/name/url are derived from full_name in the browser.
    repos.push({
      full_name: `${owner}/${name}`,
      description: meta.description || null, homepage: normalizeHomepage(meta.homepage),
      stars: meta.stars ?? null, forks: meta.forks ?? null,
      language: meta.language || null, license: meta.license || null, topics: (meta.topics || []).slice(0, 8),
      pushed_at: meta.pushed_at || null, created_at: meta.created_at || null,
      inactive: daysSincePush != null ? daysSincePush > INACTIVE_DAYS : false,
      exact: !!meta.exact, source: meta.source,
      categories: entries.map((e) => e.category),
      why: { vi: primary.why_vi, en: primary.why_en },
      pick: entries.some((e) => e.pick),
      tags: [...new Set(entries.flatMap((e) => e.tags))].filter((x) => x !== 'seed').slice(0, 8),
    });
  }
  // Safety net for scheduled CI runs: refuse to publish if many repos lost their metadata (network/API trouble).
  const noMeta = dropped.filter((d) => d.reason === 'no-metadata').length;
  if (!ALLOW_SHRINK && noMeta > Math.max(10, canon.size * 0.05)) {
    console.error(`✗ ${noMeta} repos have no metadata (network/API problem?) — not writing data/repos.json. Re-run, or pass --allow-shrink.`);
    writeFileSync(P('data/cache/dropped.json'), JSON.stringify(dropped, null, 2));
    process.exit(2);
  }
  repos.sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || a.full_name.localeCompare(b.full_name));

  // Star growth against the newest snapshot that is at least 7 days old (else the oldest one we have).
  const histPath = P('data/history.json');
  const history = existsSync(histPath) ? JSON.parse(readFileSync(histPath, 'utf8')) : {};
  const today = new Date(now).toISOString().slice(0, 10);
  const weekAgo = new Date(now - 7 * 86400e3).toISOString().slice(0, 10);
  const past = Object.keys(history).filter((x) => x < today).sort();
  const base = past.filter((x) => x <= weekAgo).pop() || past[0] || null;
  if (base) for (const r of repos) {
    const was = history[base][r.full_name.toLowerCase()];
    if (was != null && r.stars != null && r.exact) r.gain = r.stars - was;
  }
  history[today] = Object.fromEntries(repos.filter((r) => r.stars != null && r.exact).map((r) => [r.full_name.toLowerCase(), r.stars]));
  for (const x of Object.keys(history)) if (x < today && x !== base && x < weekAgo) delete history[x];

  const counts = {};
  for (const r of repos) for (const c of r.categories) counts[c] = (counts[c] || 0) + 1;
  const sources = {};
  for (const r of repos) { sources[r.source] = (sources[r.source] || 0) + 1; }
  const out = {
    generated_at: new Date(now).toISOString(),
    source: Object.keys(sources).sort((a, b) => sources[b] - sources[a]).join('+') || 'none',
    sources,
    stats: { repos: repos.length, categories: categoriesFile.categories.length, dropped: dropped.length },
    gain_since: base,
    groups: categoriesFile.groups,
    categories: categoriesFile.categories.map(({ example_repos, ...c }) => ({ ...c, count: counts[c.id] || 0 })),
    repos,
  };
  for (const r of repos) delete r.source; // provenance is summarised in `sources`; not needed per repo
  mkdirSync(P('data'), { recursive: true });
  writeFileSync(P('data/repos.json'), JSON.stringify(out));
  if (!ONLY && !LIMIT) writeFileSync(histPath, JSON.stringify(history));
  writeFileSync(P('data/cache/dropped.json'), JSON.stringify(dropped, null, 2));
  writeFileSync(P('data/cache/inactive.json'), JSON.stringify(repos.filter((r) => r.inactive).map((r) => ({ repo: r.full_name, pushed_at: r.pushed_at, stars: r.stars })), null, 2));
  console.log(`\nwrote data/repos.json: ${repos.length} repos, ${dropped.length} dropped (see data/cache/dropped.json)`);
  const thin = out.categories.filter((c) => c.count < 10).map((c) => `${c.id}(${c.count})`);
  if (thin.length) console.log(`thin categories (<10): ${thin.join(', ')}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
