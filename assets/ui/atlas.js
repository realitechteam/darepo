// Star Atlas: every repo is a star, plotted in the sector of its group. Brighter means more GitHub stars.
const L = {
  en: { h: 'Every star here is a repo', lead: (n) => `${n} open-source projects, charted by field. The brighter the star, the more people starred it.`, hint: 'Point at a star to see what it is. The five circled ones are today’s picks.', today: 'Today’s five', todayS: 'One from five different fields. A new set every day.', idx: 'Index', idxS: 'All 66 categories, by field.', up: 'Brightening fastest', upS: (d) => `Most stars gained since ${d}.`, stars: 'stars', gained: 'gained', pushed: 'updated', quiet: 'quiet for a year', copy: 'Copy git clone', site: 'Website', map: 'Star chart of all repositories. The same repositories are listed in the index below.' },
  vi: { h: 'Mỗi ngôi sao là một repo', lead: (n) => `${n} dự án mã nguồn mở, xếp theo lĩnh vực. Sao càng sáng thì càng nhiều người gắn sao.`, hint: 'Chỉ vào một ngôi sao để xem đó là repo nào. Năm sao được khoanh là gợi ý hôm nay.', today: 'Năm repo hôm nay', todayS: 'Từ năm lĩnh vực khác nhau, mỗi ngày một bộ mới.', idx: 'Mục lục', idxS: 'Toàn bộ 66 danh mục, theo lĩnh vực.', up: 'Sáng lên nhanh nhất', upS: (d) => `Tăng nhiều sao nhất từ ${d}.`, stars: 'sao', gained: 'tăng thêm', pushed: 'cập nhật', quiet: 'im ắng hơn một năm', copy: 'Chép git clone', site: 'Trang chủ', map: 'Bản đồ sao của toàn bộ repo. Các repo này cũng có trong mục lục bên dưới.' },
};
const SHORT = {
  ai: ['AI', 'AI'], web: ['Web', 'Web'], 'mobile-desktop': ['Mobile & desktop', 'Mobile & desktop'], 'eng-tooling': ['Dev tools', 'Công cụ dev'], apps: ['Self-hosting', 'Self-host'], infra: ['Cloud & DevOps', 'Cloud & DevOps'], security: ['Security', 'Bảo mật'], data: ['Data', 'Dữ liệu'], systems: ['Systems', 'Hệ thống'], 'games-graphics': ['Games', 'Game'], blockchain: ['Web3', 'Web3'], learning: ['Learning', 'Học tập'],
};
const C = 500, R = 440; // chart centre and radius in a 1000-unit square
const mag = (s) => Math.min(1, Math.max(0, (Math.log10(Math.max(s || 1, 100)) - 2) / 3.75));
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; };

let chart = null;
function plot(s) {
  if (chart) return chart;
  const { groups, categories, repos } = s.db;
  const cats = new Map(groups.map((g) => [g.id, categories.filter((c) => c.group === g.id)]));
  const w = groups.map((g) => Math.sqrt(cats.get(g.id).length)); const sum = w.reduce((a, b) => a + b, 0);
  let a0 = -Math.PI / 2; const sectors = [], centre = new Map();
  groups.forEach((g, gi) => {
    const span = (w[gi] / sum) * 2 * Math.PI, list = cats.get(g.id);
    list.forEach((c, i) => {
      const a = a0 + span * (0.12 + 0.76 * ((i + 0.5) / list.length));
      const f = (i * 0.618 + 0.35 + gi * 0.21) % 1;
      centre.set(c.id, [a, R * Math.sqrt(0.1 + 0.72 * f)]);
    });
    sectors.push({ g, a0, a1: a0 + span }); a0 += span;
  });
  const secOf = new Map(sectors.map((x) => [x.g.id, x]));
  const stars = repos.filter((r) => centre.has(r.categories[0])).map((r) => {
    const cid = r.categories[0], [a, d] = centre.get(cid), rnd = hash(r.id), m = mag(r.stars);
    const q = rnd() * 2 * Math.PI, dist = R * 0.105 * Math.sqrt(-Math.log(1 - 0.93 * rnd())) * (1.15 - 0.45 * m);
    let x = d * Math.cos(a) + dist * Math.cos(q), y = d * Math.sin(a) + dist * Math.sin(q);
    // Keep each star inside its own sector and the chart edge.
    const sec = secOf.get(s.catById.get(cid).group); let ang = Math.atan2(y, x); while (ang < sec.a0 - (sec.a0 + 2 * Math.PI - sec.a1) / 2) ang += 2 * Math.PI;
    const len = Math.min(Math.max(Math.hypot(x, y), 26), R - 12); ang = Math.min(Math.max(ang, sec.a0 + 6 / len), sec.a1 - 6 / len);
    return { r, cid, m, x: C + len * Math.cos(ang), y: C + len * Math.sin(ang), rad: 0.9 + 7.2 * m ** 2.6 };
  });
  const lines = categories.map((c) => {
    const pts = stars.filter((p) => p.cid === c.id).sort((p, q) => q.m - p.m).slice(0, 6);
    const [cx, cy] = [0, 1].map((k) => pts.reduce((v, p) => v + (k ? p.y : p.x), 0) / pts.length);
    return pts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
  });
  return (chart = { sectors, stars, lines, byId: new Map(stars.map((p) => [p.r.id, p])) });
}

export function card(r, opts, x) {
  const l = L[x.state.lang], d = Math.round(4 + 24 * mag(r.stars) ** 1.8), home = x.safeUrl(r.homepage);
  return `<article class="mag" data-id="${x.esc(r.id)}"><div class="mag-dot" aria-hidden="true"><i style="width:${d}px;height:${d}px"></i></div><div>
    <h3><a href="${x.esc(r.url)}" target="_blank" rel="noopener">${x.esc(r.name)}</a></h3>
    <p class="facts"><b>${x.fmt(r.stars)} ${l.stars}</b>${opts.gain && r.gain > 0 ? `<b>+${x.fmtFull(r.gain)} ${l.gained}</b>` : ''}<span>${x.esc(r.owner)}</span>${r.language ? `<span>${x.esc(r.language)}</span>` : ''}<span>${r.inactive ? l.quiet : `${l.pushed} ${x.esc(x.timeAgo(r.pushed_at))}`}</span></p>
    <p>${x.esc(x.why(r) || r.description || '')}</p>
    <div class="acts"><button type="button" class="txt-btn copy-clone" data-clone="git clone ${x.esc(r.url)}.git">${l.copy}</button>${home ? `<a href="${x.esc(home)}" target="_blank" rel="noopener noreferrer">${l.site}</a>` : ''}</div>
  </div></article>`;
}

let animated = false, cleanup = null;
export function home(main, x) {
  cleanup?.();
  const { state: s, esc } = x, l = L[s.lang], vi = s.lang === 'vi', ch = plot(s), today = x.daily();
  const rising = s.db.repos.filter((r) => r.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, 9);
  const since = new Date(s.db.gain_since).toLocaleDateString(vi ? 'vi-VN' : 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const pt = (a, r) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;
  const rim = ch.sectors.map(({ g, a0, a1 }, i) => {
    const mid = (a0 + a1) / 2, low = Math.sin(mid) > 0.1; // lower labels run the other way so they stay upright
    const d = low ? `M${pt(a1, R + 32)}A${R + 32} ${R + 32} 0 0 0 ${pt(a0, R + 32)}` : `M${pt(a0, R + 17)}A${R + 17} ${R + 17} 0 0 1 ${pt(a1, R + 17)}`;
    return `<path class="grid" d="M${pt(a0, 26)}L${pt(a0, R + 10)}"/><path id="rim${i}" d="${d}" fill="none"/><a href="#/#g-${esc(g.id)}"><text text-anchor="middle"><textPath href="#rim${i}" startOffset="50%">${esc(SHORT[g.id]?.[vi ? 1 : 0] || x.groupName(g))}</textPath></text></a>`;
  }).join('');
  const marks = today.map((r) => ch.byId.get(r.id)).filter(Boolean).map((p) => { const left = p.x > 640; return `<g class="today"><circle cx="${p.x}" cy="${p.y}" r="${p.rad + 8}"/><text x="${p.x + (left ? -1 : 1) * (p.rad + 14)}" y="${p.y + 5}" text-anchor="${left ? 'end' : 'start'}">${esc(p.r.name)}</text></g>`; }).join('');
  main.innerHTML = `<section class="sky"><div class="sky-text"><div><h1 tabindex="-1">${l.h}</h1><p class="sky-lead">${l.lead(x.fmtFull(s.db.repos.length))}</p></div><div class="sky-info" id="skyInfo"><p>${l.hint}</p></div></div>
    <div class="sky-map"><canvas role="img" aria-label="${esc(l.map)}"></canvas><svg viewBox="0 0 1000 1000">${[0.33, 0.66, 1].map((k) => `<circle class="grid" cx="${C}" cy="${C}" r="${R * k}"/>`).join('')}<circle class="grid" cx="${C}" cy="${C}" r="${R + 10}"/>${rim}${marks}<circle class="cur" r="0"/></svg></div></section>
  <section class="a-sec"><h2>${l.today}</h2><p>${l.todayS}</p><div class="repo-grid">${today.map((r) => card(r, {}, x)).join('')}</div></section>
  <section class="a-sec"><h2>${l.idx}</h2><p>${l.idxS}</p><div class="gaz">${s.db.groups.map((g) => `<section><h3 class="group-anchor" id="g-${esc(g.id)}">${esc(x.groupName(g))}</h3><ul>${s.db.categories.filter((c) => c.group === g.id).map((c) => `<li><a href="${x.catHref(c.id)}"><span>${esc(x.catName(c))}</span><span>${c.count}</span></a></li>`).join('')}</ul></section>`).join('')}</div></section>
  ${rising.length ? `<section class="a-sec"><h2>${l.up}</h2><p>${l.upS(since)}</p><div class="repo-grid">${rising.map((r) => card(r, { gain: true }, x)).join('')}</div></section>` : ''}`;

  const cv = main.querySelector('canvas'), g2 = cv.getContext('2d'), cur = main.querySelector('.cur'), info = main.querySelector('#skyInfo');
  let raf = 0;
  const draw = (p = 1) => {
    const size = cv.clientWidth; if (!size) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(document.documentElement);
    if (cv.width !== Math.round(size * dpr)) cv.width = cv.height = Math.round(size * dpr);
    const k = cv.width / 1000; g2.setTransform(k, 0, 0, k, 0, 0); g2.clearRect(0, 0, 1000, 1000);
    g2.strokeStyle = css.getPropertyValue('--link'); g2.lineWidth = 1.1; g2.globalAlpha = Math.max(0, p * 2 - 1);
    for (const ln of ch.lines) { g2.beginPath(); ln.forEach((q, i) => (i ? g2.lineTo(q.x, q.y) : g2.moveTo(q.x, q.y))); g2.stroke(); }
    g2.fillStyle = css.getPropertyValue('--star');
    const small = size < 480 ? 1.5 : 1;
    for (const q of ch.stars) { g2.globalAlpha = Math.min(1, Math.max(0, p * 2 - (1 - q.m))) * (0.55 + 0.45 * q.m); g2.beginPath(); g2.arc(q.x, q.y, q.rad * small, 0, 7); g2.fill(); }
    g2.globalAlpha = 1;
  };
  if (animated || matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
  else { let t0 = 0; const step = (now) => { t0 ||= now; const p = Math.min(1, (now - t0) / 1100); draw(p); if (p < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  animated = true;
  let first = true;
  const ro = new ResizeObserver(() => { if (first) { first = false; return; } cancelAnimationFrame(raf); draw(); }); ro.observe(cv);
  const mo = new MutationObserver(() => draw()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // Field names on the rim jump to that field in the index (also when clicked twice in a row).
  main.querySelectorAll('.sky-map svg a').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); const h = document.getElementById(el.getAttribute('href').split('#').pop()); h.tabIndex = -1; h.scrollIntoView(); h.focus({ preventScroll: true }); }));
  let last = null;
  const at = (e) => {
    const b = cv.getBoundingClientRect(), k = 1000 / b.width, px = (e.clientX - b.left) * k, py = (e.clientY - b.top) * k;
    let best = null, bd = (e.pointerType === 'touch' ? 26 : 14) * k;
    for (const q of ch.stars) { const d = Math.hypot(q.x - px, q.y - py) - q.rad; if (d < bd) { bd = d; best = q; } }
    if (!best || best === last) return best;
    last = best; const r = best.r;
    cur.setAttribute('cx', best.x); cur.setAttribute('cy', best.y); cur.setAttribute('r', best.rad + 7);
    info.innerHTML = `<h2><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h2><p><span class="n">${x.fmtFull(r.stars)} ${l.stars}</span></p><p>${esc(x.why(r) || r.description || '')}</p><p><a href="${x.catHref(best.cid)}">${esc(x.catName(s.catById.get(best.cid)))}</a></p>`;
    return best;
  };
  cv.addEventListener('pointermove', at); cv.addEventListener('pointerdown', at);
  cv.addEventListener('dblclick', (e) => { const q = at(e); if (q) open(q.r.url, '_blank', 'noopener'); });
  cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); };
}
