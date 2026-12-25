// Crate: flip through groups like record dividers; every repo is a typographic sleeve in its group's colour.
const L = {
  en: { h: 'Dig for good repos', lead: (n) => `${n} GitHub projects, filed under 66 categories. Pull a divider to flip through.`, cats: (n) => `${n} categories`, today: 'Today’s five', todayS: 'Five sleeves from five sections. Restocked every day.', up: 'Climbing the chart', upS: (d) => `Most stars gained since ${d}.`, top: 'All-time greats', topS: 'The most-starred repos in the whole shop.', stars: 'stars', quiet: 'quiet for a year', copy: 'Copy git clone', site: 'Website' },
  vi: { h: 'Lục tìm repo hay', lead: (n) => `${n} dự án GitHub, xếp vào 66 danh mục. Rút một tấm ngăn ra để lục.`, cats: (n) => `${n} danh mục`, today: 'Năm repo hôm nay', todayS: 'Năm bìa từ năm kệ khác nhau, mỗi ngày một bộ mới.', up: 'Đang leo hạng', upS: (d) => `Tăng nhiều sao nhất từ ${d}.`, top: 'Kinh điển mọi thời', topS: 'Những repo nhiều sao nhất cả tiệm.', stars: 'sao', quiet: 'im ắng hơn một năm', copy: 'Chép git clone', site: 'Trang chủ' },
};
const D = '#24123a', W = '#ffffff';
const COLORS = { ai: ['#ff6a4d', D], web: ['#ffc62e', D], 'mobile-desktop': ['#146c43', W], 'eng-tooling': ['#6cc4f5', D], apps: ['#2f46d0', W], infra: ['#ff9bcb', D], security: ['#6a2594', W], data: ['#8fe3c4', D], systems: ['#a63d1e', W], 'games-graphics': ['#f3ea6b', D], blockchain: ['#0c6b78', W], learning: ['#c3b5f0', D] };
const paint = (gid) => { const [c, i] = COLORS[gid] || ['#c3b5f0', D]; return `--c:${c};--i:${i}`; };

export function card(r, opts, x) {
  const { esc } = x, l = L[x.state.lang], home = x.safeUrl(r.homepage);
  const cat = x.state.catById.get(opts.cat && r.categories.includes(opts.cat) ? opts.cat : r.categories[0]);
  // Fit the name to the sleeve: the longest unbreakable part decides the size.
  const name = r.name.replace(/([-_.])/g, '$1\u200b'), longest = Math.max(...r.name.split(/(?<=[-_.])/).map((p) => p.length), 4), lines = r.name.length / Math.max(longest, 7);
  const fs = Math.min(150 / longest, 30, lines > 3 ? 13 : 30).toFixed(1);
  return `<article class="sleeve" data-id="${esc(r.id)}" style="${paint(cat?.group)}">
    <a class="cover" href="${esc(r.url)}" target="_blank" rel="noopener"><strong style="--fs:${fs}cqi">${esc(name)}</strong><span class="foot"><span>${esc(r.owner)}</span><img class="avatar" src="https://avatars.githubusercontent.com/${esc(r.owner)}?s=104" alt="" width="52" height="52" loading="lazy" decoding="async"></span></a>
    <p class="st">${x.fmt(r.stars)} ${l.stars} <small>${esc([r.language, r.inactive ? l.quiet : ''].filter(Boolean).join(', '))}</small></p>
    <p>${esc(x.why(r) || r.description || '')}</p>
    <div class="acts"><button type="button" class="txt-btn copy-clone" data-clone="git clone ${esc(r.url)}.git">${l.copy}</button>${home ? `<a href="${esc(home)}" target="_blank" rel="noopener noreferrer">${l.site}</a>` : ''}</div>
  </article>`;
}

export function home(main, x) {
  const { state: s, esc } = x, l = L[s.lang], vi = s.lang === 'vi';
  const rising = s.db.repos.filter((r) => r.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, 10);
  const since = new Date(s.db.gain_since).toLocaleDateString(vi ? 'vi-VN' : 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const want = s.route?.anchor?.slice(2) || (innerWidth > 640 ? 'ai' : '');
  const dividers = s.db.groups.map((g, i) => {
    const cats = s.db.categories.filter((c) => c.group === g.id);
    return `<details class="div group-anchor" name="crate" id="g-${esc(g.id)}" style="${paint(g.id)};--o:${[0, 24, 48, 12, 36, 60][i % 6]}"${g.id === want ? ' open' : ''}><summary><h3>${esc(x.groupName(g))}<small>${cats.length}</small></h3></summary>
      <div class="div-body"><ul>${cats.map((c) => `<li><a href="${x.catHref(c.id)}"><b>${esc(x.catName(c))}</b><span>${(s.byCat.get(c.id) || []).slice(0, 3).map((r) => esc(r.name)).join(', ')}</span></a></li>`).join('')}</ul></div></details>`;
  }).join('');
  main.innerHTML = `<section class="dig"><h1 tabindex="-1">${l.h}</h1><p>${l.lead(x.fmtFull(s.db.repos.length))}</p></section>
  <section class="crate">${dividers}</section>
  <section class="c-sec"><h2>${l.today}</h2><p>${l.todayS}</p><div class="today-row">${x.daily().map((r) => card(r, {}, x)).join('')}</div></section>
  ${rising.length ? `<section class="c-sec"><h2>${l.up}</h2><p>${l.upS(since)}</p><ol class="chart">${rising.map((r, i) => `<li><span class="pos">${i + 1}</span><span><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a><small>${esc(x.why(r) || r.description || '')}</small></span><span class="up">+${x.fmt(r.gain)}</span></li>`).join('')}</ol></section>` : ''}
  <section class="c-sec"><h2>${l.top}</h2><p>${l.topS}</p><div class="repo-grid">${x.sortRepos(s.db.repos, 'stars').slice(0, 8).map((r) => card(r, {}, x)).join('')}</div></section>`;
}
