/* DaRepo — app (vanilla ES module, no build step) */
const DATA_URL = 'data/repos.json';
const REPO_URL = 'https://github.com/realitechteam/darepo';
const PAGE = 48;

const T = {
  vi: {
    skip: 'Bỏ qua điều hướng', loading: 'Đang tải dữ liệu…', suggest: '+ Gợi ý repo', home: 'Trang chủ',
    search_ph: 'Tìm repo, mô tả, chủ đề…  ( / )', categories: 'Danh mục',
    hero_title: 'Repo GitHub <span class="grad">tốt nhất</span> theo từng lĩnh vực',
    hero_sub: 'Tổng hợp những repository đáng xem nhất ở mọi category — AI/LLM, web, mobile, DevOps, bảo mật, dữ liệu, học lập trình… — gợi ý cho cộng đồng lập trình viên Việt Nam.',
    st_repos: 'repo', st_cats: 'danh mục', st_groups: 'nhóm', st_updated: 'cập nhật',
    picks: 'Lựa chọn của ban biên tập', picks_sub: 'Những repo nổi bật nhất, được chọn tay từ mọi lĩnh vực.',
    top_overall: 'Nhiều sao nhất toàn trang', browse: 'Duyệt theo nhóm', view_all: 'Xem tất cả',
    sort: 'Sắp xếp', sort_stars: 'Nhiều sao nhất', sort_active: 'Hoạt động gần đây', sort_forks: 'Nhiều fork nhất', sort_name: 'Tên A→Z', sort_new: 'Mới tạo gần đây',
    lang: 'Ngôn ngữ', all_langs: 'Mọi ngôn ngữ', hide_inactive: 'Ẩn repo ít hoạt động', only_picks: 'Chỉ đề xuất',
    filter_ph: 'Lọc trong danh mục…', results: 'kết quả', no_results: 'Không tìm thấy repo phù hợp.', no_results_hint: 'Thử bỏ bớt bộ lọc hoặc dùng từ khoá khác.',
    load_more: 'Xem thêm', copy_clone: 'Sao chép lệnh clone', copied: 'Đã sao chép lệnh git clone!', homepage: 'Trang chủ', open_gh: 'Mở trên GitHub',
    pick: 'Đề xuất', inactive: 'Ít hoạt động', inactive_title: 'Không có commit mới trong hơn 1 năm', new: 'Mới',
    stars_t: 'Sao', forks_t: 'Fork', license_t: 'Giấy phép', pushed_t: 'Cập nhật', approx_t: 'Số sao làm tròn (nguồn shields.io)',
    search_for: 'Kết quả tìm kiếm cho', matching_cats: 'Danh mục liên quan', cat_missing: 'Thiếu repo hay? ', cat_missing_link: 'Gợi ý ngay',
    related_topics: 'Chủ đề GitHub', group_label: 'Nhóm',
    today: 'hôm nay', yesterday: 'hôm qua', days_ago: (n) => `${n} ngày trước`, months_ago: (n) => `${n} tháng trước`, years_ago: (n) => `${n} năm trước`,
    footer_data: 'Dữ liệu lấy từ GitHub qua GitHub API / ungh.cc / shields.io, làm mới tự động hằng tuần.',
    footer_contrib: 'Mã nguồn mở trên GitHub — mở issue để gợi ý repo hoặc danh mục mới.',
    err_title: 'Không tải được dữ liệu', err_body: 'Hãy chạy trang qua một HTTP server (ví dụ <code>npx serve</code> hoặc <code>python3 -m http.server</code>) và chắc chắn file <code>data/repos.json</code> tồn tại.',
    shortcut_hint: 'Nhấn <span class="kbd">/</span> để tìm kiếm',
    show_grid: 'Lưới', show_list: 'Danh sách',
  },
  en: {
    skip: 'Skip to content', loading: 'Loading data…', suggest: '+ Suggest a repo', home: 'Home',
    search_ph: 'Search repos, descriptions, topics…  ( / )', categories: 'Categories',
    hero_title: 'The <span class="grad">best</span> GitHub repos in every category',
    hero_sub: 'A curated map of the repositories worth knowing in every category — AI/LLM, web, mobile, DevOps, security, data, learning… — recommended for the developer community.',
    st_repos: 'repos', st_cats: 'categories', st_groups: 'groups', st_updated: 'updated',
    picks: "Editors' picks", picks_sub: 'The most notable repos, hand-picked across every category.',
    top_overall: 'Most starred overall', browse: 'Browse by group', view_all: 'View all',
    sort: 'Sort', sort_stars: 'Most stars', sort_active: 'Recently active', sort_forks: 'Most forks', sort_name: 'Name A→Z', sort_new: 'Newest',
    lang: 'Language', all_langs: 'All languages', hide_inactive: 'Hide inactive', only_picks: 'Picks only',
    filter_ph: 'Filter in category…', results: 'results', no_results: 'No matching repositories.', no_results_hint: 'Try removing a filter or using another keyword.',
    load_more: 'Load more', copy_clone: 'Copy clone command', copied: 'git clone command copied!', homepage: 'Homepage', open_gh: 'Open on GitHub',
    pick: 'Pick', inactive: 'Inactive', inactive_title: 'No commits in over a year', new: 'New',
    stars_t: 'Stars', forks_t: 'Forks', license_t: 'License', pushed_t: 'Last push', approx_t: 'Rounded star count (source: shields.io)',
    search_for: 'Search results for', matching_cats: 'Related categories', cat_missing: 'Missing a great repo? ', cat_missing_link: 'Suggest it',
    related_topics: 'GitHub topics', group_label: 'Group',
    today: 'today', yesterday: 'yesterday', days_ago: (n) => `${n} days ago`, months_ago: (n) => `${n} months ago`, years_ago: (n) => `${n} years ago`,
    footer_data: 'Data comes from GitHub via the GitHub API / ungh.cc / shields.io and refreshes automatically every week.',
    footer_contrib: 'Open source on GitHub — open an issue to suggest a repo or a category.',
    err_title: 'Could not load data', err_body: 'Serve the site over HTTP (e.g. <code>npx serve</code> or <code>python3 -m http.server</code>) and make sure <code>data/repos.json</code> exists.',
    shortcut_hint: 'Press <span class="kbd">/</span> to search',
    show_grid: 'Grid', show_list: 'List',
  },
};

const LANG_COLORS = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Go: '#00ADD8', Rust: '#dea584', Java: '#b07219', 'C++': '#f34b7d', C: '#555555', 'C#': '#178600', PHP: '#4F5D95', Ruby: '#701516', Swift: '#F05138', Kotlin: '#A97BFF', Dart: '#00B4AB', Shell: '#89e051', HTML: '#e34c26', CSS: '#563d7c', Vue: '#41b883', Svelte: '#ff3e00', Scala: '#c22d40', Elixir: '#6e4a7e', Haskell: '#5e5086', Lua: '#000080', R: '#198CE7', Julia: '#a270ba', 'Jupyter Notebook': '#DA5B0B', 'Objective-C': '#438eff', Clojure: '#db5855', Zig: '#ec915c', Nix: '#7e7eff', Dockerfile: '#384d54', Markdown: '#083fa1', TeX: '#3D6117', 'Vim Script': '#199f4b', 'Emacs Lisp': '#c065db', OCaml: '#ef7a08', Perl: '#0298c3', PowerShell: '#012456', Solidity: '#AA6746', Assembly: '#6E4C13', Makefile: '#427819', CMake: '#DA3434', MDX: '#fcb32c', Astro: '#ff5a03', Mojo: '#ff4c1f', Cuda: '#3A4E3A', HCL: '#844FBA', Groovy: '#4298b8', Crystal: '#000100', Nim: '#ffc200', Fortran: '#4d41b1', Erlang: '#B83998', 'F#': '#b845fc', SCSS: '#c6538c', Less: '#1d365d', Elm: '#60B5CC', Gleam: '#ffaff3', Odin: '#60AFFE', V: '#4f87c4', Typst: '#239dad', GDScript: '#355570', Batchfile: '#C1F12E', Roff: '#ecdebe', PLpgSQL: '#336790', WebAssembly: '#04133b', Cython: '#fedf5b', Starlark: '#76d275', Jsonnet: '#0064bd', CoffeeScript: '#244776', Haxe: '#df7900', ReScript: '#ed5051', PureScript: '#1D222D', Lean: '#5f8fc6', Coq: '#d0b68c', 'Common Lisp': '#3fb68b', Scheme: '#1e4aec', Racket: '#3c5caa', Prolog: '#74283c', Smalltalk: '#596706', Pascal: '#E3F171', Ada: '#02f88c', D: '#ba595e', Tcl: '#e4cc98', Verilog: '#b2b7f8', VHDL: '#adb2cb', Bicep: '#519aba', Move: '#4a137a', Cairo: '#ff4a48', Vyper: '#2980b9', GLSL: '#5686a5', HLSL: '#aace60', WGSL: '#1a5e9a', Metal: '#8f14e9', Jinja: '#a52a22', Blade: '#f7523f', Twig: '#c1d026', Pug: '#a86454', Stylus: '#ff6347', YAML: '#cb171e', JSON: '#292929', SQL: '#e38c00', Nushell: '#4E9906', 'Protocol Buffer': '#9dd0e0', GraphQL: '#e10098', Ballerina: '#FF5000', Raku: '#0000fb', ABAP: '#E8274B', Apex: '#1797c0', COBOL: '#1B3A5A', MATLAB: '#e16737', Idris: '#b30000', Agda: '#315665', Isabelle: '#FEFE00', Rego: '#fff' };

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (n == null ? '—' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(n));
const fmtFull = (n) => (n == null ? '—' : n.toLocaleString('en-US'));

const state = {
  lang: 'vi', theme: 'auto', db: null, byCat: new Map(), catById: new Map(), groupById: new Map(), route: null, shown: PAGE, view: 'grid',
};

/* ---------- prefs ---------- */
function loadPrefs() {
  try {
    const l = localStorage.getItem('darepo.lang'); if (l === 'vi' || l === 'en') state.lang = l;
    else state.lang = /^vi/i.test(navigator.language || '') ? 'vi' : 'vi';
    const t = localStorage.getItem('darepo.theme'); if (['auto', 'light', 'dark'].includes(t)) state.theme = t;
    const v = localStorage.getItem('darepo.view'); if (v === 'list' || v === 'grid') state.view = v;
  } catch {}
}
function savePref(k, v) { try { localStorage.setItem('darepo.' + k, v); } catch {} }
function t(k, ...a) { const v = (T[state.lang] || T.vi)[k] ?? T.vi[k] ?? k; return typeof v === 'function' ? v(...a) : v; }
function applyTheme() { document.documentElement.setAttribute('data-theme', state.theme); }
function applyLang() {
  document.documentElement.lang = state.lang;
  $('#langToggle').textContent = state.lang === 'vi' ? 'EN' : 'VI';
  $('#langToggle').setAttribute('aria-label', state.lang === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt');
  $('#q').placeholder = t('search_ph');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
}

/* ---------- helpers ---------- */
function timeAgo(iso) {
  if (!iso) return '—';
  const days = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 86400e3));
  if (days === 0) return t('today');
  if (days === 1) return t('yesterday');
  if (days < 45) return t('days_ago', days);
  if (days < 365) return t('months_ago', Math.round(days / 30));
  return t('years_ago', Math.max(1, Math.round(days / 365)));
}
function catName(c) { return state.lang === 'vi' ? c.name_vi : c.name_en; }
function catDesc(c) { return state.lang === 'vi' ? c.desc_vi : c.desc_en; }
function groupName(g) { return state.lang === 'vi' ? g.name_vi : g.name_en; }
function why(r) { return (r.why && (state.lang === 'vi' ? r.why.vi || r.why.en : r.why.en || r.why.vi)) || ''; }
function suggestUrl(catId) { return `${REPO_URL}/issues/new?template=suggest-repo.yml${catId ? '&category=' + encodeURIComponent(catId) : ''}`; }
function catHref(id, params) { return `#/c/${encodeURIComponent(id)}${params ? '?' + params : ''}`; }
function isNew(r) { return r.created_at && (Date.now() - Date.parse(r.created_at)) < 365 * 86400e3; }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 1800); }

function sortRepos(list, sort) {
  const a = [...list];
  const byStars = (x, y) => (y.stars ?? -1) - (x.stars ?? -1) || x.full_name.localeCompare(y.full_name);
  if (sort === 'active') a.sort((x, y) => (Date.parse(y.pushed_at || 0) || 0) - (Date.parse(x.pushed_at || 0) || 0) || byStars(x, y));
  else if (sort === 'forks') a.sort((x, y) => (y.forks ?? -1) - (x.forks ?? -1) || byStars(x, y));
  else if (sort === 'name') a.sort((x, y) => x.name.localeCompare(y.name, undefined, { sensitivity: 'base' }) || byStars(x, y));
  else if (sort === 'new') a.sort((x, y) => (Date.parse(y.created_at || 0) || 0) - (Date.parse(x.created_at || 0) || 0) || byStars(x, y));
  else a.sort(byStars);
  return a;
}

function searchRepos(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  for (const r of state.db.repos) {
    const name = r.full_name.toLowerCase();
    const desc = (r.description || '').toLowerCase();
    const w = ((r.why?.vi || '') + ' ' + (r.why?.en || '')).toLowerCase();
    const topics = (r.topics || []).concat(r.tags || []).join(' ').toLowerCase();
    const cats = r.categories.map((id) => { const c = state.catById.get(id); return c ? (c.name_vi + ' ' + c.name_en).toLowerCase() : ''; }).join(' ');
    let score = 0;
    for (const word of words) {
      if (r.name.toLowerCase() === word) score += 50;
      else if (r.name.toLowerCase().startsWith(word)) score += 25;
      else if (name.includes(word)) score += 15;
      else if (topics.includes(word)) score += 8;
      else if (desc.includes(word)) score += 5;
      else if (w.includes(word)) score += 4;
      else if (cats.includes(word)) score += 2;
      else { score = -1; break; }
    }
    if (score > 0) scored.push({ r, score: score + Math.log10((r.stars || 1) + 1) });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.r);
}

/* ---------- rendering ---------- */
function repoCard(r, i, opts = {}) {
  const color = LANG_COLORS[r.language] || '#8b949e';
  const chips = r.categories.map((id) => { const c = state.catById.get(id); return c ? `<a class="chip${opts.cat === id ? ' active' : ''}" href="${catHref(id)}">${esc(c.icon)} ${esc(catName(c))}</a>` : ''; }).join('');
  const badges = [
    r.pick ? `<span class="badge badge-pick" title="${esc(t('picks'))}">★ ${esc(t('pick'))}</span>` : '',
    r.inactive ? `<span class="badge badge-inactive" title="${esc(t('inactive_title'))}">⏸ ${esc(t('inactive'))}</span>` : '',
    isNew(r) ? `<span class="badge badge-new">✦ ${esc(t('new'))}</span>` : '',
  ].join('');
  const w = why(r);
  const rank = opts.rank != null ? `<span class="rank${opts.rank <= 3 ? ' top' : ''}" aria-label="#${opts.rank}">${opts.rank}</span>` : '';
  const topics = (r.topics || []).slice(0, 6).map((x) => '#' + esc(x)).join(' ');
  return `<article class="card${r.pick ? ' is-pick' : ''}" data-id="${esc(r.id)}">
  ${rank}
  <div class="card-head">
    <img class="avatar" src="https://avatars.githubusercontent.com/${esc(r.owner)}?s=72" alt="" width="36" height="36" loading="lazy" decoding="async">
    <div class="card-title">
      <a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(t('open_gh'))}"><span class="owner">${esc(r.owner)}/</span><strong>${esc(r.name)}</strong></a>
      ${badges ? `<div class="badges">${badges}</div>` : ''}
    </div>
    <span class="stars${r.exact ? '' : ' approx'}" title="${esc(t('stars_t'))}: ${fmtFull(r.stars)}${r.exact ? '' : ' (' + esc(t('approx_t')) + ')'}"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1z"/></svg>${fmt(r.stars)}</span>
  </div>
  ${r.description ? `<p class="desc">${esc(r.description)}</p>` : ''}
  ${w ? `<p class="why">💡 ${esc(w)}</p>` : ''}
  <div class="meta">
    ${r.language ? `<span><i class="lang-dot" style="background:${color}"></i>${esc(r.language)}</span>` : ''}
    ${r.forks != null ? `<span title="${esc(t('forks_t'))}">⑂ ${fmt(r.forks)}</span>` : ''}
    ${r.license ? `<span title="${esc(t('license_t'))}">⚖ ${esc(r.license)}</span>` : ''}
    ${r.pushed_at ? `<span title="${esc(t('pushed_t'))}: ${esc(r.pushed_at.slice(0, 10))}">⟳ ${esc(timeAgo(r.pushed_at))}</span>` : ''}
  </div>
  ${topics ? `<div class="topics-mini" title="${esc(topics)}">${topics}</div>` : ''}
  <div class="chips">${chips}</div>
  <div class="card-actions">
    <button type="button" class="btn-sm copy-clone" data-clone="git clone ${esc(r.url)}.git" title="${esc(t('copy_clone'))}">⎘ git clone</button>
    ${r.homepage ? `<a class="btn-sm" href="${esc(r.homepage)}" target="_blank" rel="noopener">🔗 ${esc(t('homepage'))}</a>` : ''}
    <span class="spacer"></span>
    <a class="btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener">GitHub ↗</a>
  </div>
</article>`;
}

function renderSidebar() {
  const { groups, categories } = state.db;
  const active = state.route?.view === 'category' ? state.route.id : null;
  const html = [`<div class="nav-home nav-item"><a href="#/" class="${state.route?.view === 'home' ? 'active' : ''}"><span class="ico">🏠</span>${esc(t('home'))}</a></div>`];
  for (const g of groups) {
    const cats = categories.filter((c) => c.group === g.id);
    if (!cats.length) continue;
    html.push(`<div class="nav-group"><div class="nav-group-title"><span>${esc(g.icon)}</span>${esc(groupName(g))}</div><ul class="nav-list">`);
    for (const c of cats) html.push(`<li class="nav-item"><a href="${catHref(c.id)}" class="${active === c.id ? 'active' : ''}"><span class="ico">${esc(c.icon)}</span><span>${esc(catName(c))}</span><span class="count">${c.count}</span></a></li>`);
    html.push('</ul></div>');
  }
  $('#sidebar').innerHTML = html.join('');
  if (active) $('#sidebar a.active')?.scrollIntoView?.({ block: 'nearest' });
}

function renderFooter() {
  const d = state.db;
  const date = new Date(d.generated_at).toLocaleDateString(state.lang === 'vi' ? 'vi-VN' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  $('#footer').innerHTML = `<div class="footer-inner">
    <span>${esc(t('footer_data'))} <b>${esc(t('st_updated'))}: ${esc(date)}</b></span>
    <span>${esc(t('footer_contrib'))} <a href="${REPO_URL}" target="_blank" rel="noopener">realitechteam/darepo</a> · <a href="${suggestUrl()}" target="_blank" rel="noopener">${esc(t('suggest'))}</a></span>
  </div>`;
}

function renderHome() {
  const d = state.db;
  const picks = sortRepos(d.repos.filter((r) => r.pick), 'stars').slice(0, 12);
  const top = sortRepos(d.repos, 'stars').slice(0, 12);
  const date = new Date(d.generated_at).toLocaleDateString(state.lang === 'vi' ? 'vi-VN' : 'en-US');
  const html = [`<section class="hero">
    <h1>${t('hero_title')}</h1>
    <p>${esc(t('hero_sub'))}</p>
    <div class="stats">
      <span class="stat"><b>${fmtFull(d.stats.repos)}</b> ${esc(t('st_repos'))}</span>
      <span class="stat"><b>${d.categories.length}</b> ${esc(t('st_cats'))}</span>
      <span class="stat"><b>${d.groups.length}</b> ${esc(t('st_groups'))}</span>
      <span class="stat">${esc(t('st_updated'))} <b>${esc(date)}</b></span>
      <span class="stat hint">${t('shortcut_hint')}</span>
    </div>
  </section>`];
  if (picks.length) {
    html.push(`<section class="section"><div class="section-head"><h2>⭐ ${esc(t('picks'))}</h2></div><p class="section-sub">${esc(t('picks_sub'))}</p><div class="picks-strip">${picks.map((r) => repoCard(r)).join('')}</div></section>`);
  }
  html.push(`<section class="section"><div class="section-head"><h2>🧭 ${esc(t('browse'))}</h2></div>`);
  for (const g of d.groups) {
    const cats = d.categories.filter((c) => c.group === g.id);
    if (!cats.length) continue;
    html.push(`<h3 class="group-anchor" id="g-${esc(g.id)}" style="margin:22px 0 10px;font-size:16px;display:flex;align-items:center;gap:8px">${esc(g.icon)} ${esc(groupName(g))} <span class="hint">· ${cats.length} ${esc(t('st_cats'))}</span></h3><div class="cat-grid">`);
    for (const c of cats) {
      const top3 = (state.byCat.get(c.id) || []).slice(0, 3);
      html.push(`<a class="cat-card" href="${catHref(c.id)}">
        <div class="cat-top"><span class="cat-ico">${esc(c.icon)}</span><h3>${esc(catName(c))}</h3><span class="cat-count">${c.count} ${esc(t('st_repos'))}</span></div>
        <p>${esc(catDesc(c))}</p>
        <ul class="cat-top3">${top3.map((r) => `<li>${esc(r.name)}</li>`).join('')}</ul>
      </a>`);
    }
    html.push('</div>');
  }
  html.push('</section>');
  html.push(`<section class="section"><div class="section-head"><h2>🏆 ${esc(t('top_overall'))}</h2></div><div class="repo-grid${state.view === 'list' ? ' list' : ''}">${top.map((r, i) => repoCard(r, i, { rank: i + 1 })).join('')}</div></section>`);
  $('#main').innerHTML = html.join('');
  document.title = 'DaRepo — ' + (state.lang === 'vi' ? 'Repo GitHub tốt nhất theo từng lĩnh vực' : 'The best GitHub repos in every category');
}

function renderCategory() {
  const { id, params } = state.route;
  const c = state.catById.get(id);
  if (!c) { $('#main').innerHTML = `<div class="empty"><div class="big">🤷</div>${esc(t('no_results'))}</div>`; return; }
  const g = state.groupById.get(c.group);
  const sort = params.get('sort') || 'stars';
  const lang = params.get('lang') || '';
  const hideInactive = params.get('active') === '1';
  const onlyPicks = params.get('picks') === '1';
  const q = (params.get('q') || '').trim().toLowerCase();
  let list = state.byCat.get(id) || [];
  const langs = [...new Set(list.map((r) => r.language).filter(Boolean))].sort();
  if (lang) list = list.filter((r) => r.language === lang);
  if (hideInactive) list = list.filter((r) => !r.inactive);
  if (onlyPicks) list = list.filter((r) => r.pick);
  if (q) list = list.filter((r) => (r.full_name + ' ' + (r.description || '') + ' ' + why(r) + ' ' + (r.topics || []).join(' ')).toLowerCase().includes(q));
  list = sortRepos(list, sort);
  const total = list.length;
  const shown = list.slice(0, state.shown);
  const rankBase = sort === 'stars' && !q && !lang && !hideInactive && !onlyPicks;

  $('#main').innerHTML = `
  <div class="crumbs"><a href="#/">${esc(t('home'))}</a> › ${g ? `<a href="#/#g-${esc(g.id)}">${esc(g.icon)} ${esc(groupName(g))}</a> › ` : ''}${esc(catName(c))}</div>
  <header class="cat-head">
    <span class="big-ico" aria-hidden="true">${esc(c.icon)}</span>
    <div>
      <h1>${esc(catName(c))}</h1>
      <p>${esc(catDesc(c))}</p>
      ${(c.topics || []).length ? `<div class="topics-row">${c.topics.map((x) => `<span class="topic"><a href="https://github.com/topics/${esc(x)}" target="_blank" rel="noopener" title="${esc(t('related_topics'))}">#${esc(x)}</a></span>`).join('')}</div>` : ''}
    </div>
  </header>
  <form class="toolbar" id="catToolbar">
    <label>${esc(t('sort'))}
      <select name="sort">
        ${[['stars', 'sort_stars'], ['active', 'sort_active'], ['forks', 'sort_forks'], ['new', 'sort_new'], ['name', 'sort_name']].map(([v, k]) => `<option value="${v}"${sort === v ? ' selected' : ''}>${esc(t(k))}</option>`).join('')}
      </select></label>
    <label>${esc(t('lang'))}
      <select name="lang"><option value="">${esc(t('all_langs'))}</option>${langs.map((l) => `<option value="${esc(l)}"${lang === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" name="active" value="1"${hideInactive ? ' checked' : ''}> ${esc(t('hide_inactive'))}</label>
    <label class="chk"><input type="checkbox" name="picks" value="1"${onlyPicks ? ' checked' : ''}> ★ ${esc(t('only_picks'))}</label>
    <input type="search" name="q" value="${esc(params.get('q') || '')}" placeholder="${esc(t('filter_ph'))}" aria-label="${esc(t('filter_ph'))}">
    <span class="spacer"></span>
    <button type="button" class="pill-btn view-toggle" aria-pressed="${state.view === 'list'}" title="${esc(state.view === 'list' ? t('show_grid') : t('show_list'))}">${state.view === 'list' ? '▦' : '☰'}</button>
    <span class="result-count" aria-live="polite"><b>${total}</b> ${esc(t('results'))}</span>
  </form>
  ${total ? `<div class="repo-grid${state.view === 'list' ? ' list' : ''}" id="repoGrid">${shown.map((r, i) => repoCard(r, i, { cat: id, rank: rankBase ? i + 1 : null })).join('')}</div>` : `<div class="empty"><div class="big">🔍</div><b>${esc(t('no_results'))}</b><br><span class="hint">${esc(t('no_results_hint'))}</span></div>`}
  ${total > shown.length ? `<div class="load-more"><button type="button" class="btn" id="loadMore">${esc(t('load_more'))} (${total - shown.length})</button></div>` : ''}
  <p class="hint" style="margin-top:28px">${esc(t('cat_missing'))}<a href="${suggestUrl(id)}" target="_blank" rel="noopener">${esc(t('cat_missing_link'))} →</a></p>`;

  document.title = `${catName(c)} — DaRepo`;
  const form = $('#catToolbar');
  const update = () => {
    const fd = new FormData(form);
    const p = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (v && !(k === 'sort' && v === 'stars')) p.set(k, v);
    state.shown = PAGE;
    const next = catHref(id, p.toString());
    if (location.hash !== next) location.hash = next;
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  let timer; form.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 250); });
  form.querySelector('.view-toggle').addEventListener('click', () => { state.view = state.view === 'list' ? 'grid' : 'list'; savePref('view', state.view); render(); });
  $('#loadMore')?.addEventListener('click', () => { state.shown += PAGE; render(); });
}

function renderSearch() {
  const q = state.route.q.trim();
  const list = q ? searchRepos(q) : [];
  const ql = q.toLowerCase();
  const cats = state.db.categories.filter((c) => (c.name_vi + ' ' + c.name_en + ' ' + c.keywords.join(' ') + ' ' + c.topics.join(' ')).toLowerCase().includes(ql)).slice(0, 8);
  const shown = list.slice(0, state.shown);
  $('#main').innerHTML = `
  <div class="crumbs"><a href="#/">${esc(t('home'))}</a> › ${esc(t('search_for'))} “${esc(q)}”</div>
  <h1 style="margin:0 0 6px;font-size:26px">${esc(t('search_for'))} <em>${esc(q)}</em> <span class="hint" style="font-size:15px;font-weight:400">· ${list.length} ${esc(t('results'))}</span></h1>
  ${cats.length ? `<div class="hint">${esc(t('matching_cats'))}:</div><div class="search-cats">${cats.map((c) => `<a class="chip" href="${catHref(c.id)}">${esc(c.icon)} ${esc(catName(c))} <span class="hint">(${c.count})</span></a>`).join('')}</div>` : ''}
  ${list.length ? `<div class="repo-grid${state.view === 'list' ? ' list' : ''}">${shown.map((r) => repoCard(r)).join('')}</div>` : `<div class="empty"><div class="big">🔍</div><b>${esc(t('no_results'))}</b><br><span class="hint">${esc(t('no_results_hint'))}</span></div>`}
  ${list.length > shown.length ? `<div class="load-more"><button type="button" class="btn" id="loadMore">${esc(t('load_more'))} (${list.length - shown.length})</button></div>` : ''}`;
  $('#loadMore')?.addEventListener('click', () => { state.shown += PAGE; render(); });
  document.title = `“${q}” — DaRepo`;
}

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const params = new URLSearchParams(qs);
  const seg = path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  if (seg[0] === 'c' && seg[1]) return { view: 'category', id: seg[1], params };
  if (seg[0] === 's') return { view: 'search', q: seg.slice(1).join('/') || params.get('q') || '', params };
  return { view: 'home', params, anchor: raw.startsWith('#g-') ? raw.slice(1) : null };
}

function render() {
  if (!state.db) return;
  const prev = state.route;
  state.route = parseRoute();
  if (!prev || prev.view !== state.route.view || prev.id !== state.route.id || prev.q !== state.route.q) { state.shown = PAGE; }
  renderSidebar();
  if (state.route.view === 'category') renderCategory();
  else if (state.route.view === 'search') renderSearch();
  else renderHome();
  renderFooter();
  applyLang();
  if (state.route.view === 'search') $('#q').value = state.route.q; else if (state.route.view === 'home' && !prev) $('#q').value = '';
  if (!prev || prev.view !== state.route.view || prev.id !== state.route.id || prev.q !== state.route.q) {
    if (state.route.anchor) document.getElementById(state.route.anchor)?.scrollIntoView(); else window.scrollTo({ top: 0 });
  }
  document.body.classList.remove('nav-open'); $('#navBackdrop').hidden = true; $('#navToggle').setAttribute('aria-expanded', 'false');
}

/* ---------- boot ---------- */
async function boot() {
  loadPrefs(); applyTheme(); applyLang();
  $('#langToggle').addEventListener('click', () => { state.lang = state.lang === 'vi' ? 'en' : 'vi'; savePref('lang', state.lang); render(); applyLang(); });
  $('#themeToggle').addEventListener('click', () => { state.theme = state.theme === 'auto' ? 'dark' : state.theme === 'dark' ? 'light' : 'auto'; savePref('theme', state.theme); applyTheme(); toast(state.theme); });
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#q').value.trim(); location.hash = q ? `#/s/${encodeURIComponent(q)}` : '#/'; });
  let st; $('#q').addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => { const q = $('#q').value.trim(); if (q.length >= 2) location.hash = `#/s/${encodeURIComponent(q)}`; else if (!q && state.route?.view === 'search') location.hash = '#/'; }, 300); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); $('#q').focus(); $('#q').select(); } if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { document.body.classList.remove('nav-open'); $('#navBackdrop').hidden = true; } });
  const toggleNav = (open) => { document.body.classList.toggle('nav-open', open); $('#navBackdrop').hidden = !open; $('#navToggle').setAttribute('aria-expanded', String(open)); };
  $('#navToggle').addEventListener('click', () => toggleNav(!document.body.classList.contains('nav-open')));
  $('#navBackdrop').addEventListener('click', () => toggleNav(false));
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('.copy-clone'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.clone); toast(t('copied')); } catch { prompt('git clone', b.dataset.clone); }
  });
  document.addEventListener('error', (e) => { if (e.target?.classList?.contains('avatar')) e.target.classList.add('hidden'); }, true);
  window.addEventListener('hashchange', render);

  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const db = await res.json();
    state.db = db;
    state.catById = new Map(db.categories.map((c) => [c.id, c]));
    state.groupById = new Map(db.groups.map((g) => [g.id, g]));
    for (const c of db.categories) state.byCat.set(c.id, []);
    for (const r of db.repos) for (const cid of r.categories) state.byCat.get(cid)?.push(r);
    for (const [cid, list] of state.byCat) { state.byCat.set(cid, sortRepos(list, 'stars')); const c = state.catById.get(cid); if (c) c.count = list.length; }
    render();
  } catch (err) {
    $('#main').innerHTML = `<div class="error-box"><h2 style="margin-top:0">${esc(t('err_title'))}</h2><p>${t('err_body')}</p><code>${esc(String(err))}</code></div>`;
  }
}
boot();
