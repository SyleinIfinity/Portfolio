# Hồ sơ Năng lực số e-Portfolio — Phan Văn Khánh (UTE – VNNIC 2026 · Bảng A)

## Triển khai tạm trên Vercel

Chọn nhánh `deploy/vercel`, thư mục gốc repo và preset **Other**. Dùng các lệnh trong `vercel.json`.

- Để trống `VITE_API_BASE_URL` khi VPS ngừng hoạt động. Bản tĩnh dùng dữ liệu mẫu trong `deploy/demo`, gồm hồ sơ, kết quả xác thực tại thời điểm xuất và hai bản CV. Trình duyệt đối chiếu SHA-256 cục bộ. Không có quản trị hay cập nhật trạng thái trực tiếp. Mã QR vẫn trỏ tới tên miền trong hồ sơ.
- Khi API hoạt động, đặt `VITE_API_BASE_URL` thành URL HTTPS đầy đủ có đuôi `/api`, thêm origin của frontend vào `CORS_ORIGINS` trên backend rồi build lại.
- Để tạo lại dữ liệu mẫu từ seed trên Linux, cài PostgreSQL và OpenSSL, chạy `npm ci`, `npm run db:generate`, rồi `sh deploy/refresh-demo.sh` từ gốc repo. Script dùng PostgreSQL tạm và khóa ký demo mới.


> Cuộc thi Thiết kế Hồ sơ Năng lực số **e-Portfolio năm 2026** — Chủ đề *“Dấu ấn UTE – Định danh số, kiến tạo năng lực”*  
> Thí sinh: **Phan Văn Khánh** (`K23 · Lớp 23T1 · MSSV 23115053122114`) — Khoa Công nghệ số, Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng  
> Bảng thi: **Bảng A – Tự phát triển (Code · Cá nhân)**

---

## 1. Giới thiệu sản phẩm

- **Tên sản phẩm:** Verified Engineering e-Portfolio (`Sylein` · Phan Văn Khánh)
- **Định danh số (`.id.vn`):** `https://<ten-mien-cua-ban>.id.vn` *(cấu hình động qua biến `PORTFOLIO_DOMAIN` và trang Quản trị M1)*
- **Repository GitHub:** `https://github.com/SyleinIfinity/Portfolio`
- **Video thuyết minh (3–5 phút, Vòng 2):** *(Cập nhật link YouTube Unlisted / Google Drive công khai trước hạn Vòng 2: 25/01/2027)*
- **Ảnh chụp màn hình Dashboard:** *(Xem hoặc cập nhật sau khi deploy chính thức lên `.id.vn`)*

### Điểm nổi bật bám sát Thể lệ & Phụ lục 3 (Bảng A)
1. **Đầy đủ M1–M7 động hoàn toàn từ PostgreSQL (không viết cứng HTML):** M1 Giới thiệu & CV PDF động không lộ PII, M2 Học vấn, M3 Kỹ năng & 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT), M4 Dự án & sản phẩm, M5 Thành tích & minh chứng xác thực, M6 Hoạt động & kinh nghiệm theo năm, M7 Nhật ký phát triển (hỗ trợ cả bản nháp và xuất bản).
2. **Biểu đồ Radar 6 Miền Năng lực số tương tác:** Bấm vào từng miền trên Radar lọc chéo trực tiếp các kỹ năng (M3) và dự án (M4) làm minh chứng.
3. **Luồng Chứng thực Minh chứng & Chống làm giả (RBAC 3 vai trò):**
   - `GUEST`: xem công khai, tra cứu `/verify/:code` (danh sách mã tải động từ CSDL), xem/sao chép khóa công khai **Ed25519 (PEM)**, quét QR và chạy **Tamper Check** (kéo-thả hoặc chọn tệp để tính SHA-256 trên trình duyệt bằng Web Crypto API, tự động dự phòng qua máy chủ `/check-file` khi chạy trên HTTP).
   - `ADMIN`: quản trị **thêm / sửa trực tiếp (inline edit) / xóa** toàn bộ M1–M7, bật/tắt xuất bản bài nháp M7, xem Audit Log (kèm nhật ký `LOGIN_SUCCESS`/`LOGIN_FAILED`), khôi phục dữ liệu demo (`Reset Demo`). Khi `ADMIN` sửa thông tin cốt lõi (`verificationCode`, tiêu đề, đơn vị cấp, ngày cấp hoặc tệp) của minh chứng đã ký, hệ thống tự động xóa chữ ký Ed25519 và đưa về `PENDING` để chống làm giả sau xác thực.
   - `VERIFIER`: duyệt hàng đợi minh chứng, ký số **Ed25519** hoặc thu hồi (`REVOKED`) kèm nhật ký kiểm toán.
4. **Live Ops Telemetry & Sinh CV PDF động:** Hiển thị độ trễ DB, trạng thái API (trả HTTP `503` nếu mất kết nối DB), phiên bản tag/commit, dấu vân tay khóa công khai Ed25519; nút tải CV PDF tự động sinh từ CSDL kèm bảng điểm 6 miền Thông tư 02/2025, mã QR xác thực, font tiếng Việt chuẩn (`Noto Sans`), header `Cache-Control: no-store` và ẩn hoàn toàn PII nhạy cảm (K13).
5. **Song ngữ Việt – Anh (VI / EN) lưu trạng thái & Khả năng tiếp cận (A11y):** Ghi nhớ ngôn ngữ chọn (`localStorage` + đồng bộ `<html lang>`), hỗ trợ skip-link bàn phím, phím `ESC` đóng lightbox minh chứng và chuẩn responsive di động (375px, K5).

---

## 2. Công nghệ sử dụng

| Tầng | Công nghệ & Công cụ |
| :--- | :--- |
| **Frontend (`apps/web`)** | React 19, Vite 6, TypeScript 5, Tailwind CSS 3, Recharts (Radar 6 miền), React Router 7, Lucide Icons, Font tự lưu trữ (`Be Vietnam Pro`, `JetBrains Mono`) |
| **Backend (`apps/api`)** | NestJS 11, TypeScript 5, Prisma ORM 6, `class-validator`, Helmet, Swagger/OpenAPI (`/api/docs`), `pdfkit` + `qrcode`, Node `crypto` (`scrypt`, `SHA-256`, `Ed25519`) |
| **Cơ sở dữ liệu** | PostgreSQL 16 (`postgres:16-alpine` trong Docker; hỗ trợ Render Postgres / Neon / Supabase) |
| **Hạ tầng & DevOps** | Docker (multi-stage), Docker Compose (`docker compose up --build`), Nginx reverse proxy, Vercel (`vercel.json`), Render (`render.yaml`), Caddy auto-HTTPS (`deploy/Caddyfile`), GitHub Actions CI/CD & GHCR |

---

## 3. Sơ đồ Kiến trúc, CSDL (ERD) & Luồng Chứng thực

### 3.1. Kiến trúc triển khai & phân tầng
```mermaid
flowchart LR
  User["Khách / BGK / Nhà tuyển dụng"] -->|"HTTPS (.id.vn)"| Web["React SPA (Vercel / Nginx)"]
  Admin["Admin / Verifier"] -->|"JWT + RBAC"| Web
  Web -->|"/api/*"| API["NestJS REST API + Swagger"]
  API -->|"Prisma ORM"| DB[("PostgreSQL 16")]
  API -->|"Ed25519 + SHA-256"| Crypto["Crypto & Verification Service"]
  API -->|"PDFKit + QR"| CV["Dynamic PII-safe PDF CV"]
```

### 3.2. Sơ đồ Cơ sở dữ liệu (ERD rút gọn)
```mermaid
erDiagram
  User ||--o{ Achievement : "verifies (VERIFIER)"
  User ||--o{ AuditLog : "writes"
  Profile {
    string id PK
    string fullName
    string domain
    string gpa
  }
  Education {
    string id PK
    string institutionVi
    string period
  }
  Skill {
    string id PK
    string name
    enum digitalDomain
    int proficiency
  }
  Project {
    string id PK
    string slug UK
    enum status
    string[] techStack
  }
  Achievement {
    string id PK
    string verificationCode UK
    string evidenceSha256
    enum verificationStatus
    string signatureEd25519
    string verifiedById FK
  }
  Experience {
    string id PK
    int year
    string period
  }
  BlogPost {
    string id PK
    string slug UK
    boolean published
  }
```

### 3.3. Luồng Chứng thực & Chống làm giả (Sequence)
```mermaid
sequenceDiagram
  participant Admin as Chủ hồ sơ (ADMIN)
  participant API as NestJS API
  participant Verifier as Người xác thực (VERIFIER)
  participant Guest as Nhà tuyển dụng / BGK

  Admin->>API: POST /api/admin/achievements (kèm minh chứng)
  API->>API: Tính SHA-256, lưu trạng thái PENDING
  Verifier->>API: POST /api/verifier/achievements/:id/verify
  API->>API: Ký số Ed25519 (canonical payload + SHA-256), lưu VERIFIED + AuditLog
  Guest->>API: GET /api/verify/:code (quét QR trên hồ sơ/CV)
  API-->>Guest: Trả về trạng thái chữ ký Ed25519 hợp lệ + SHA-256 gốc
  Guest->>API: Chọn tệp minh chứng (Tamper Check SHA-256)
  API-->>Guest: INTACT (khớp 100%) hoặc TAMPERED (đã bị chỉnh sửa)
```

---

## 4. Hướng dẫn chạy trên máy cục bộ (1 lệnh Docker Compose)

### Yêu cầu cài đặt
- Docker Engine (`>= 24`) và Docker Compose v2 (`docker compose version`)
- *(Tuỳ chọn chạy không Docker)* Node.js `>= 20` và PostgreSQL 16

### Khởi chạy bằng Docker Compose (khuyên dùng cho BGK kiểm chứng)
```bash
git clone https://github.com/SyleinIfinity/Portfolio.git
cd Portfolio
cp .env.example .env
docker compose up --build
```
- **Trang công khai & Dashboard (M1–M7):** `http://localhost:8080`
- **Cổng Xác thực QR & Tamper Check:** `http://localhost:8080/verify/UTE-VNPT-2026-01`
- **Trang Quản trị / Người xác thực:** `http://localhost:8080/admin`
- **Tài liệu OpenAPI (Swagger):** `http://localhost:8080/api/docs`
- **Health Telemetry:** `http://localhost:8080/api/health`

> Khi container `api` khởi động, script `docker-entrypoint.sh` tự động chạy `prisma migrate deploy` và nạp dữ liệu mẫu idempotent (`prisma/seed.ts`) — không cần thao tác thủ công.

### Khởi chạy dev thủ công & Kiểm thử tự động
```bash
npm ci
npm run db:generate
npm run check          # TypeScript check (API + Web), 4 Jest suites (11 unit tests) và production build
```
CI trên GitHub Actions (`.github/workflows/ci.yml`) tự động kiểm tra cổng an toàn K9/K13 (chặn `.env` và private key PEM), chạy `npm ci && npm run check`, kiểm tra build cả 2 Dockerfile và tự động chuẩn hóa tên owner chữ thường để publish image lên GHCR khi gắn tag `v*`.

---

## 5. Hồ sơ triển khai (Phụ lục 2)

| Hạng mục | Khai báo của thí sinh |
| :--- | :--- |
| **Nền tảng chạy ứng dụng** | **Frontend:** Vercel (`vercel.json`, gắn trực tiếp tên miền `.id.vn` có HTTPS tự động). **Backend:** Render Free (Docker Web Service theo `render.yaml`) hoặc VPS Linux cài Docker + Caddy (`deploy/Caddyfile`). |
| **Nền tảng cơ sở dữ liệu** | PostgreSQL 16 (Render Managed PostgreSQL / Neon / Supabase trên cloud; `postgres:16-alpine` trong `docker-compose.yml`). |
| **Hình thức triển khai** | Build từ repository GitHub + đóng gói multi-stage Docker image (CI tự động đẩy image công khai lên `ghcr.io/syleinifinity/portfolio-api` và `portfolio-web` khi gắn tag `v*`). |
| **Runtime, phiên bản chính** | Node.js `22` (Docker Alpine LTS; tương thích Node 20–26), NestJS `11`, React `19`, Vite `6`, Prisma `6.8`, PostgreSQL `16`, Nginx `1.27`. |
| **Biến môi trường** *(chỉ liệt kê tên, không ghi giá trị)* | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `NODE_ENV`, `API_PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `SIGNING_PRIVATE_KEY`, `PORTFOLIO_DOMAIN`, `CORS_ORIGINS`, `APP_VERSION`, `APP_COMMIT_SHA`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_VERIFIER_EMAIL`, `SEED_VERIFIER_PASSWORD`, `WEB_PORT`, `VITE_API_BASE_URL`. |
| **Khởi tạo cơ sở dữ liệu** | Tự động qua `apps/api/docker-entrypoint.sh` (`npx prisma migrate deploy && npx tsx prisma/seed.ts`) hoặc thủ công qua `npm run db:migrate && npm run db:seed`. |
| **Giới hạn gói đang dùng** | Khi chạy Backend trên Render Free tier, dịch vụ có thể ngủ sau 15 phút không truy cập và cần **cold start khoảng 20–45 giây** (đảm bảo **≤ 60 giây** theo thể lệ); Frontend Vercel phục vụ tĩnh CDN ngay lập tức (< 500ms). Khi chuyển sang VPS Docker, không có cold start. |
| **Khôi phục dữ liệu demo** | Đăng nhập `/admin` bằng tài khoản `ADMIN` và nhấn nút **"Khôi phục Demo" (`POST /api/admin/reset-demo`)**, hoặc chạy `docker compose exec api npx tsx prisma/seed.ts`. |

> **An toàn thông tin & Bảo vệ dữ liệu cá nhân (K9 & K13):**
> - Tài khoản thử nghiệm `ADMIN` và `VERIFIER` sử dụng mật khẩu riêng cho cuộc thi và được gửi qua Google Form nộp bài — **không chứa mật khẩu thật hay khóa API trong repository**.
> - Mật khẩu lưu dưới dạng mã băm `scrypt` kèm salt ngẫu nhiên (`crypto.timingSafeEqual`); endpoint `POST /api/auth/login` có bộ giới hạn tần suất chống brute-force (HTTP `429` + `Retry-After`) và ghi nhật ký `LOGIN_SUCCESS`/`LOGIN_FAILED` vào `AuditLog`.
> - CORS giới hạn theo `CORS_ORIGINS` và `PORTFOLIO_DOMAIN`; chặn path traversal khi băm tệp minh chứng; chuẩn hóa kiểm tra đầu vào bằng `PartialType` DTO + `PrismaExceptionFilter` (`404`/`409`/`400`); ẩn email tài khoản Verifier khỏi API công khai `/api/verify/:code`; Nginx bổ sung security headers (`nosniff`, `SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`) và giới hạn tải tệp `12MB`.
> - Hồ sơ và CV PDF động đã loại bỏ hoàn toàn thông tin cá nhân nhạy cảm (số CCCD, địa chỉ nhà chi tiết, ngày sinh, SĐT cá nhân).

---

## 6. Khai báo sử dụng Công cụ AI & Mã nguồn bên thứ ba

Tuân thủ quy định trung thực và minh bạch của Thể lệ cuộc thi:
- **Thư viện mã nguồn mở:** NestJS, Prisma, React, Vite, Tailwind CSS, Recharts, Lucide React, PDFKit, QRCode, Fontsource (`Be Vietnam Pro`, `JetBrains Mono`) — đều sử dụng theo giấy phép mở (MIT / Apache-2.0 / OFL).
- **Công cụ AI hỗ trợ phát triển:** Sử dụng trợ lý AI (Google Antigravity / Gemini) để hỗ trợ rà soát yêu cầu thể lệ, phác thảo cấu trúc monorepo, sinh khung code boilerplate NestJS/React/Docker, kiểm thử tự động và rà soát tài liệu. Toàn bộ dữ liệu hồ sơ, minh chứng thực tập VNPT Quảng Ngãi (9.5/10), dự án thật (Recipe Hub, DoctorFinder, WebPC, VeloAxis), quyết định kiến trúc và triển khai cuối cùng đều do thí sinh **Phan Văn Khánh** trực tiếp kiểm chứng, chịu trách nhiệm và vận hành.
