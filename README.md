# DaRepo — Repo GitHub tốt nhất theo từng lĩnh vực

> **Tiếng Việt** · [English below](#english)

**DaRepo** là trang web tĩnh tổng hợp những repository GitHub đáng xem nhất ở **mọi lĩnh vực** — AI/LLM, web, mobile, DevOps, dữ liệu, bảo mật, hệ thống, game, blockchain, học lập trình, phỏng vấn, awesome lists… — để gợi ý cho cộng đồng lập trình viên Việt Nam.

🌐 **Trang web:** https://realitechteam.github.io/darepo/

## Tính năng

- 🗂 **Hàng chục danh mục** gom theo nhóm, mỗi repo có ghi chú ngắn *vì sao nên xem* (song ngữ Việt/Anh).
- ⭐ **Số liệu thật** từ GitHub: sao, fork, ngôn ngữ, giấy phép, lần cập nhật gần nhất; làm mới **tự động hằng tuần** bằng GitHub Actions.
- 🔎 Tìm kiếm toàn trang, lọc theo ngôn ngữ, sắp xếp (sao / hoạt động gần đây / fork / mới / tên), ẩn repo ít hoạt động, chỉ xem *Đề xuất*.
- 🌗 Giao diện sáng/tối, song ngữ VI/EN, chạy tốt trên điện thoại, không cần build (HTML/CSS/JS thuần).
- 🔗 Mỗi danh mục có link chia sẻ riêng (`#/c/<id>?sort=…&lang=…`).
- 💡 Cộng đồng gợi ý repo mới qua [issue template](https://github.com/realitechteam/darepo/issues/new?template=suggest-repo.yml).

## Cấu trúc

```
index.html              trang web (hash routing, không cần build)
assets/app.js           logic giao diện, i18n, tìm kiếm, lọc
assets/styles.css       giao diện (design tokens, dark mode, responsive)
data/categories.json    taxonomy: nhóm + danh mục (tên/mô tả vi-en, topic GitHub, từ khoá)
data/candidates.json    danh sách repo ứng viên theo danh mục + ghi chú "vì sao"
data/overrides.json     repo bị loại thủ công (archived / exclude)
data/repos.json         DỮ LIỆU ĐÃ LÀM GIÀU mà trang web đọc (sinh ra bởi script)
scripts/enrich.mjs      lấy số liệu từ GitHub và sinh data/repos.json
.github/workflows/      refresh dữ liệu hằng tuần + deploy GitHub Pages
```

## Chạy local

```bash
# 1) Sinh/làm mới dữ liệu (cần Node >= 20)
GITHUB_TOKEN=ghp_xxx node scripts/enrich.mjs --force   # dùng GitHub API (GraphQL theo lô, chính xác, nhanh)
node scripts/enrich.mjs                                 # không token: dùng ungh.cc + shields.io (chậm hơn, sao có thể làm tròn)

# 2) Mở trang (cần HTTP server vì fetch JSON)
python3 -m http.server 8080     # hoặc: npx serve .
# → http://localhost:8080/
```

Tuỳ chọn của `enrich.mjs`: `--force` (bỏ qua cache 7 ngày), `--only <category-id>`, `--limit N`, `--no-network`. Biến môi trường: `CACHE_DAYS`, `CONCURRENCY`, `USE_GITHUB_API=0`.

## Đóng góp

1. **Gợi ý repo:** mở [issue theo mẫu](https://github.com/realitechteam/darepo/issues/new?template=suggest-repo.yml), hoặc gửi PR thêm vào `data/candidates.json`:
   ```json
   { "repo": "owner/name", "why_vi": "Vì sao đáng xem", "why_en": "Why it matters", "pick": false, "tags": ["optional"] }
   ```
2. **Gợi ý danh mục:** sửa `data/categories.json` (id kebab-case, `group` phải khớp một group id).
3. Repo archived hoặc không còn phù hợp: thêm vào `data/overrides.json`.
4. Chạy `npm run check` rồi `node scripts/enrich.mjs` trước khi gửi PR.

Quy tắc xếp hạng trong một danh mục: mặc định theo **số sao**; repo không có commit > 12 tháng được gắn nhãn *Ít hoạt động*; repo **archived** bị loại tự động.

## Nguồn dữ liệu

- GitHub GraphQL/REST API (khi có `GITHUB_TOKEN`, ví dụ trong GitHub Actions) — số liệu chính xác, bao gồm trạng thái archived và topics.
- [ungh.cc](https://ungh.cc) (proxy công khai của unjs) và [shields.io](https://shields.io) — dự phòng khi không có token; số sao từ shields.io được làm tròn và hiển thị kèm dấu `~`.

---

<a id="english"></a>
# DaRepo — The best GitHub repos in every category

**DaRepo** is a static website that maps the most notable GitHub repositories across **every category** — AI/LLM, web, mobile, DevOps, data, security, systems, games, blockchain, learning, interview prep, awesome lists… — curated for the developer community (UI in Vietnamese and English).

🌐 **Live site:** https://realitechteam.github.io/darepo/

**Features:** dozens of categories grouped by area, a short bilingual *why it matters* note per repo, real GitHub stats (stars, forks, language, license, last push) refreshed weekly by GitHub Actions, full-text search, language filter, sorting, inactive-repo filter, editors' picks, dark mode, mobile-friendly, zero build step, shareable category links, and a community [suggestion template](https://github.com/realitechteam/darepo/issues/new?template=suggest-repo.yml).

**Run locally:** `node scripts/enrich.mjs` (set `GITHUB_TOKEN` for exact, batched GraphQL lookups; otherwise it falls back to ungh.cc + shields.io), then serve the folder over HTTP (`python3 -m http.server 8080`).

**Contribute:** add entries to `data/candidates.json` (`{"repo": "owner/name", "why_vi": "...", "why_en": "...", "pick": false}`), adjust `data/categories.json`, or list stale repos in `data/overrides.json`; run `npm run check` before opening a PR. Archived repos are dropped automatically; repos without a commit in 12+ months are labelled *Inactive*.

**License:** MIT.
