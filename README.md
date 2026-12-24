# DaRepo: the best GitHub repos in every category

**English** · [Tiếng Việt](#tieng-viet)

2,400+ GitHub repositories in 66 categories, each with a one-line reason to care. English and Vietnamese.

**Live site:** https://darepo.pages.dev/

- **Today's 5:** a fresh set of picks every day.
- **Fastest growing:** stars gained since the last baseline snapshot.
- **Browse and filter:** search, language filter, sorting, picks only, hide inactive.
- **Clean data:** archived repos are dropped, and repos with no push in 12 months are labelled.
- **No build step:** plain HTML, CSS and JavaScript. Dark mode, mobile and keyboard friendly.

Lists were curated by AI agents from GitHub Topics, awesome lists and web search. Corrections are welcome.

## Run locally

```bash
GITHUB_TOKEN=... node scripts/enrich.mjs --force   # exact stats through the GitHub API
node scripts/enrich.mjs                            # no token: ungh.cc and shields.io
python3 -m http.server 8080
```

## Deploy

Add the repository secrets `CLOUDFLARE_API_TOKEN` (permission: Cloudflare Pages, Edit) and `CLOUDFLARE_ACCOUNT_ID`, then merge to `main`. Stats refresh every day at 03:17 UTC and each refresh is deployed.

## Contribute

Open an [issue](https://github.com/realitechteam/darepo/issues/new?template=suggest-repo.yml), or add an entry to `data/candidates.json` and run `npm run check`:

```json
{ "repo": "owner/name", "why_en": "Why it matters", "why_vi": "Vì sao đáng xem", "pick": false }
```

License: MIT.

---

<a id="tieng-viet"></a>
# Tiếng Việt

**DaRepo** là trang web tĩnh tổng hợp những repository GitHub đáng xem nhất ở **mọi lĩnh vực** — AI/LLM, web, mobile, DevOps, dữ liệu, bảo mật, hệ thống, game, blockchain, học lập trình, phỏng vấn, awesome lists… — để gợi ý cho cộng đồng lập trình viên Việt Nam.

🌐 **Trang web:** https://darepo.pages.dev/

## Tính năng

- 🗂 **66 danh mục trong 12 nhóm**, khoảng **2.400 repo** được tuyển chọn; mỗi repo có ghi chú ngắn *vì sao nên xem* (song ngữ Việt/Anh) và 5–8 repo *Đề xuất* mỗi danh mục.
- 🇻🇳 Danh mục riêng cho **cộng đồng lập trình viên Việt Nam**: dự án của dev Việt và công cụ cho tiếng Việt.
- ⭐ **Số liệu thật** từ GitHub: sao, fork, ngôn ngữ, giấy phép, lần cập nhật gần nhất; làm mới **tự động hằng ngày** bằng GitHub Actions.
- 🔎 Tìm kiếm toàn trang, lọc theo ngôn ngữ, sắp xếp (sao / hoạt động gần đây / fork / mới / tên), ẩn repo ít hoạt động, chỉ xem *Đề xuất*.
- 🌗 Giao diện sáng/tối, song ngữ VI/EN, chạy tốt trên điện thoại, hỗ trợ bàn phím và trình đọc màn hình, không cần build (HTML/CSS/JS thuần).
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
.github/workflows/      refresh dữ liệu hằng ngày + deploy Cloudflare Pages
```

## Triển khai (Cloudflare Pages)

1. Tạo API token tại Cloudflare: *My Profile → API Tokens → Create Token*, quyền **Account → Cloudflare Pages → Edit**.
2. Thêm hai secret trong *Settings → Secrets and variables → Actions* của repo: `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` (Account ID ở trang tổng quan Cloudflare).
3. Push bất kỳ nhánh nào (hoặc *Run workflow* "Deploy to Cloudflare Pages"): `main` lên `https://darepo.pages.dev`, nhánh khác có link preview riêng.

Script làm giàu dữ liệu có cơ chế an toàn: nếu nhiều repo không lấy được số liệu (lỗi mạng/API), nó dùng lại dữ liệu cũ và từ chối ghi đè, nên trang không bao giờ bị rỗng.

## Cách tuyển chọn

- Mỗi danh mục bắt đầu từ các trang GitHub Topics (sắp xếp theo sao), danh sách *awesome* và tìm kiếm web.
- Người tuyển chọn (AI có kiểm duyệt) giữ lại repo có **mục đích chính** đúng danh mục, loại repo xếp nhầm chỗ, bổ sung các dự án kinh điển còn thiếu và viết ghi chú.
- Repo **archived** bị loại (kiểm tra trực tiếp trên GitHub); repo không có commit trong 12 tháng được gắn nhãn *Ít hoạt động*.
- Repo đổi tên được gộp về tên mới, kể cả khi danh sách liệt kê cả tên cũ và tên mới.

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
