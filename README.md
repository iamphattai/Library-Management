<div align="center">

# BookHub — Hệ thống Quản lý Thư viện Hiện đại

**Đề tài:** *Nền tảng Quản lý Thư viện & Vận hành Kho sách (Xây dựng lại & nâng cấp từ PHP + MySQL)*  
**Môn học:** *Lập trình Web*

[![Status](https://img.shields.io/badge/Status-In%20Progress-0ea5e9?style=for-the-badge)](#4-tiến-độ-triển-khai-dự-án-project-progress)
[![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](#5-công-nghệ-sử-dụng-tech-stack)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](#6-quản-lý-database--schema)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](#5-công-nghệ-sử-dụng-tech-stack)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.2-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](#5-công-nghệ-sử-dụng-tech-stack)
[![License](https://img.shields.io/badge/License-MIT-171717?style=for-the-badge)](#)

[Thiết kế UI/UX (Figma — 25 frames)](https://www.figma.com/design/goIm5E25uy26ZHJE0M9XsP/BookHub----UI--Copy-?node-id=0-1) • [Tính năng chính](#2-các-tính-năng-chính-key-features) • [Cấu trúc thư mục](#7-cấu-trúc-thư-mục-project-structure) • [Cách chạy](#8-cách-chạy-how-to-run)

</div>

---

## Mục lục

1. [Giới thiệu hệ thống](#1-giới-thiệu-hệ-thống-system-introduction)
2. [Các tính năng chính](#2-các-tính-năng-chính-key-features)
3. [Danh sách thành viên nhóm](#3-danh-sách-thành-viên-nhóm-members)
4. [Tiến độ triển khai dự án](#4-tiến-độ-triển-khai-dự-án-project-progress)
5. [Công nghệ sử dụng](#5-công-nghệ-sử-dụng-tech-stack)
6. [Quản lý Database & Schema](#6-quản-lý-database--schema)
7. [Cấu trúc thư mục](#7-cấu-trúc-thư-mục-project-structure)
8. [Cách chạy](#8-cách-chạy-how-to-run)

---

## 1. Giới thiệu hệ thống (System Introduction)

> **Xem trước giao diện thiết kế (Figma — 25 frames):** [BookHub — Material Dashboard UI](https://www.figma.com/design/goIm5E25uy26ZHJE0M9XsP/BookHub----UI--Copy-?node-id=0-1) (11 màn hình chính + 14 modals/panels).  
> **Quy chuẩn làm việc nhóm (Git/PR):** Xem chi tiết tại [CONTRIBUTING.md](CONTRIBUTING.md).

**BookHub** là hệ thống quản lý thư viện kiến trúc Monorepo (React SPA + PHP REST API + MySQL), được xây dựng lại sạch từ đầu dựa trên nghiệp vụ quản lý thư viện cốt lõi, chuẩn hóa giao diện **Material Dashboard** tối giản và mở rộng các tính năng vận hành hiện đại.

### 1.1. Bối cảnh

- Quản lý kho sách, từng bản sao cuốn sách (vị trí kệ, tình trạng), thẻ bạn đọc và phiếu mượn trả dễ phát sinh sai lệch nếu thao tác thủ công hoặc thiếu ràng buộc dữ liệu.
- Hệ thống nền tảng cũ đã xử lý tốt tầng cơ sở dữ liệu (Stored Procedures, Transactions, Views), nhưng thiếu **quên mật khẩu Email OTP, tìm kiếm nhanh toàn hệ thống, thông báo quá hạn, phân trang server-side, upload nhiều ảnh và Rich Text Editor**.
- Việc cho phép tự đăng ký tài khoản nhân viên tự do tiềm ẩn rủi ro bảo mật cho dữ liệu nội bộ thư viện.

### 1.2. Đối tượng sử dụng

| Vai trò | Mã quyền | Phạm vi |
| :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `ADMIN` | Toàn quyền vận hành thư viện + **quản trị nhân sự** (cấp tài khoản nhân viên, gửi Email, phân quyền, khóa/mở khóa tài khoản) và quản lý hồ sơ cá nhân. |
| **Nhân viên thủ thư** | `NHANVIEN` | Nghiệp vụ hằng ngày: quản lý Sách & nhập kho, Thể loại, Độc giả, lập/gia hạn/trả lẻ Phiếu mượn, lập & thu Phiếu phạt, xem Báo cáo, sửa thông tin cá nhân & đổi mật khẩu. |
| **Độc giả** | `PUBLIC` | Tra cứu danh mục sách công khai (tình trạng còn/hết, vị trí kệ) tại trang `/catalog` không cần đăng nhập. |

### 1.3. Kiến trúc tổng thể (System Architecture)

```mermaid
flowchart LR
    User["Người dùng\n(Admin / Nhân viên / Độc giả)"] -->|HTTPS / SPA| FE["Frontend\nReact 19 + TypeScript\nVite + Tailwind CSS 4\nZustand + Recharts"]
    FE -->|REST API + Bearer JWT| BE["Backend API\nPHP 8.2+ thuần\nRouter + Auth Middleware\nPDO MySQL"]
    BE -->|SQL / CALL SP / Transaction| DB[("Database\nMySQL 8.0+ / MariaDB\nStored Procedures, Views, Triggers")]
    BE -->|OTP / Cấp tài khoản| Mail["Email Service\n(SMTP / PHPMailer)"]
```

---

## 2. Các tính năng chính (Key Features)

| # | Tính năng | Trạng thái | Mô tả |
| :-: | :--- | :--- | :--- |
| 1 | **Đăng nhập & Khôi phục mật khẩu** | Đang khung (Sprint 1) | Đăng nhập JWT (`POST /auth/login`, `GET /auth/me`), ẩn/hiện mật khẩu và **Quên mật khẩu qua Email OTP (6 số)**. |
| 2 | **Trang chủ (Trang chủ / Dashboard)** | Kế hoạch (Sprint 2) | 4 chỉ số KPI, 3 biểu đồ đường (`#43A047`) và bảng Top đầu sách mượn nhiều nhất. |
| 3 | **Quản lý Đầu sách & Cuốn sách** | Kế hoạch (Sprint 3) | CRUD đầu sách, phân trang, tìm kiếm đa tiêu chí, upload nhiều ảnh, Rich Text Editor, nhập kho theo vị trí kệ. |
| 4 | **Quản lý Thể loại** | Kế hoạch (Sprint 3) | Tạo, cập nhật, xóa (chặn xóa khi còn sách) và thống kê đầu sách theo thể loại. |
| 5 | **Quản lý Độc giả** | Kế hoạch (Sprint 4) | Quản lý hồ sơ bạn đọc, hạn thẻ thư viện, khóa và mở khóa thẻ vi phạm. |
| 6 | **Mượn, Trả lẻ, Trả tất cả & Gia hạn** | Kế hoạch (Sprint 4) | Lập phiếu mượn nhiều cuốn, trả lẻ từng cuốn (checklist), trả tất cả và **gia hạn phiếu mượn** (`+7/+14 ngày`). |
| 7 | **Quản lý Phiếu phạt & Biên nhận** | Kế hoạch (Sprint 5) | Lập phiếu phạt, thanh toán qua Stored Procedure, xem/in biên nhận (`@media print`). |
| 8 | **Báo cáo & Thống kê** | Kế hoạch (Sprint 5) | Biểu đồ đường cả năm (T1–T12), bảng tỷ lệ khai thác, lọc ngày, mô phỏng Phantom Read và xuất CSV/Excel (UTF-8 BOM). |
| 9 | **Hồ sơ cá nhân & Quản trị Nhân sự** | Kế hoạch (Sprint 6) | Admin cấp tài khoản & phân quyền nhân viên; hồ sơ dọc khoa học cho 2 role, sửa thông tin cá nhân & đổi mật khẩu. |
| 10 | **Tìm kiếm nhanh & Thông báo** | Kế hoạch (Sprint 6) | Panel Tìm kiếm nhanh (`Ctrl+K`) và Panel Thông báo cảnh báo (không badge đỏ ở header). |
| 11 | **Trang tra cứu công khai cho Độc giả** | Kế hoạch (Sprint 7) | Route `/catalog` chỉ đọc phục vụ Độc giả tra cứu sách còn/hết và vị trí kệ. |

---

## 3. Danh sách thành viên nhóm (Members)

| STT | Họ và Tên | MSSV | Tên Jira | Vai trò |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Trần Phát Tài** | *Đang cập nhật* | `Phát Tài` | **Project Leader & Fullstack Developer** |
| 2 | **Nguyễn Thái Lộc** | *Đang cập nhật* | `drikisipi` | **UI / Frontend Developer (Components & Responsive)** |
| 3 | **Nguyễn Anh Duy** | *Đang cập nhật* | `nguyendi` | **Frontend Developer (Forms, Validation & Modals)** |
| 4 | **Đào Chí Thành** | *Đang cập nhật* | `Thanh Chi` | **QA / Tester & Database Seed** |
| 5 | **Trần Đình Triệu** | *Đang cập nhật* | `Triệu Trần Đình` | **Frontend Developer (Tables, KPI & UI Docs)** |
| 6 | **Dương Văn Quốc Trung** | *Đang cập nhật* | `Trung Dương Văn Quốc` | **Technical Docs, Reporting & UI Support** |

---

## 4. Tiến độ triển khai dự án (Project Progress)

- **Giai đoạn 1 — Khởi tạo, Thiết kế UI/UX & Lập kế hoạch:**
  - [x] Hoàn thiện **25 frames thiết kế trên Figma** (11 màn hình chính + 14 modals/panels) kèm prototype tương tác.
  - [x] Lập kế hoạch **7 Sprint (23/12/2026 – 09/02/2027)** với **7 Epic & 70 Task** trên Jira (đã gán đầy đủ).
  - [x] Khởi tạo **cấu trúc Monorepo sạch** kèm `.gitignore`, `.editorconfig`, `.env.example`, `.vscode/`, `CONTRIBUTING.md`, PR template.
- **Giai đoạn 2 — Hiện thực hóa từng Sprint (Sprint 1 → Sprint 6):** *Đang bắt đầu (`SCRUM Sprint 1` đang Active).*
- **Giai đoạn 3 — Trang Độc giả, Kiểm thử QA, Deploy & Báo cáo cuối kỳ (Sprint 7):** *Chờ triển khai.*

---

## 5. Công nghệ sử dụng (Tech Stack)

| Thành phần | Công nghệ |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Zustand, Axios, Recharts, Lucide React |
| **Backend** | PHP 8.2+ thuần, Router tự định nghĩa + Apache URL Rewrite (`.htaccess`), PDO MySQL, JWT (`HS256`), PHPMailer |
| **Database** | MySQL 8.0+ / MariaDB 10.4+ (Stored Procedures, Views, Triggers, Transactions, Row-level Locking) |
| **Thiết kế & Quản lý** | Figma, Jira Scrum, Docker & Docker Compose, GitHub |

---

## 6. Quản lý Database & Schema

Toàn bộ script SQL được lưu chuẩn hóa trong thư mục chữ thường **`database/`**:

- `database/schema/` — Nơi đặt bản dump SQL gốc (`dump-railway-202604302245.sql`, bổ sung ở `SCRUM-11`).
- `database/migration_bookhub_v2.sql` — Script nâng cấp bảng ảnh sách, bảng OTP quên mật khẩu & index (`SCRUM-11`).
- `database/seed_bookhub_sample.sql` — Dữ liệu mẫu tiếng Việt sạch phục vụ dev & QA (`SCRUM-17`).

---

## 7. Cấu trúc thư mục (Project Structure)

```text
Library-Management/
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md      # Mẫu Pull Request gắn mã Jira
├── .vscode/
│   ├── extensions.json               # Extension khuyến nghị cho VS Code
│   └── settings.json                 # Cấu hình format/encoding thống nhất
├── backend/                          # REST API Backend viết bằng PHP thuần
│   ├── config/                       # database.php, env.php
│   ├── core/                         # Auth.php, Response.php, Router.php, Validator.php
│   ├── services/                     # MailService.php, UploadService.php
│   ├── modules/                      # auth, dashboard, category, book, borrow, user, fines, report, search, notification, public
│   ├── uploads/books/                # Thư mục lưu ảnh sách upload (.gitkeep)
│   ├── .htaccess
│   ├── composer.json
│   ├── Dockerfile
│   └── index.php                     # Entry point & đăng ký routes
├── frontend/                         # Ứng dụng SPA React + TypeScript + Vite
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                   # Badge, Button, Card, EmptyState, Modal, ConfirmDialog, PasswordInput, Table, Pagination, Skeleton
│   │   │   └── common/               # ProtectedRoute, BookImageGallery, DateRangeFilter, SelectedBookChips, VerticalProfileCard, QuickSearchPanel, NotificationPanel
│   │   ├── layouts/                  # AuthLayout, MainLayout
│   │   ├── pages/                    # auth, dashboard, books, categories, readers, borrow, fines, reports, profile, public
│   │   ├── services/                 # Axios API clients theo module
│   │   ├── store/                    # Zustand authStore
│   │   ├── styles/                   # index.css, print.css
│   │   ├── types/                    # TypeScript interfaces dùng chung
│   │   ├── utils/                    # validators.ts, format.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── database/                         # Script SQL chuẩn hóa (chữ thường)
│   ├── schema/
│   ├── migration_bookhub_v2.sql
│   └── seed_bookhub_sample.sql
├── docs/                             # Tài liệu dự án & Jira
│   ├── diagrams/
│   ├── final-report/
│   ├── images/
│   ├── api-spec.md
│   ├── jira-import-bookhub.csv
│   ├── jira-task-breakdown.md
│   ├── presentation-script.md
│   ├── setup-guide.md
│   └── test-cases.md
├── .editorconfig
├── .env.example
├── .gitignore
├── CONTRIBUTING.md
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 8. Cách chạy (How to run)

> **Lưu ý:** Repo hiện đang ở giai đoạn **khởi tạo khung dự án (scaffold)** — các file mã nguồn chứa chú thích `TODO (SCRUM-xx)` để nhóm bắt đầu code theo từng Sprint trên Jira.

### Bước 1: Clone repository

```bash
git clone https://github.com/phattai-gif/Library-Management.git
cd Library-Management
```

### Bước 2: Thiết lập biến môi trường

```bash
cp .env.example .env
```

Cập nhật các giá trị `DB_*`, `JWT_SECRET` và `SMTP_*` phù hợp với máy local (không commit file `.env` lên GitHub).

### Bước 3: Khởi tạo tài khoản & dữ liệu

Tài khoản Admin/Nhân viên và dữ liệu mẫu sẽ được khởi tạo qua `database/seed_bookhub_sample.sql` (hoặc cấu hình trong `.env` khi triển khai `SCRUM-11` và `SCRUM-17`). Không lưu mật khẩu mặc định cứng trong tài liệu công khai.

### Bước 4: Hướng dẫn chi tiết theo từng môi trường

Xem thêm tại `docs/setup-guide.md` (sẽ được cập nhật ở `SCRUM-19`).
