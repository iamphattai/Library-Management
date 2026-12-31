<div align="center">

# BookHub — Hệ thống Quản lý Thư viện

**Nền tảng quản trị kho sách, luồng mượn–trả, phiếu phạt, nhân sự nội bộ và cổng tra cứu công khai cho độc giả**

[![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](#5-công-nghệ-sử-dụng)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](#5-công-nghệ-sử-dụng)
[![React](https://img.shields.io/badge/React-19.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](#5-công-nghệ-sử-dụng)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#5-công-nghệ-sử-dụng)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](#5-công-nghệ-sử-dụng)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](#7-hướng-dẫn-cài-đặt-và-cách-chạy)
[![License](https://img.shields.io/badge/License-MIT-171717?style=for-the-badge)](#)

</div>

---

## Mục lục

1. [Giới thiệu hệ thống](#1-giới-thiệu-hệ-thống)
2. [Kiến trúc hệ thống và Luồng dữ liệu](#2-kiến-trúc-hệ-thống-và-luồng-dữ-liệu)
3. [Các tính năng chính](#3-các-tính-năng-chính)
4. [Danh sách thành viên nhóm](#4-danh-sách-thành-viên-nhóm)
5. [Công nghệ sử dụng](#5-công-nghệ-sử-dụng)
6. [Cấu trúc thư mục](#6-cấu-trúc-thư-mục)
7. [Hướng dẫn cài đặt và Cách chạy](#7-hướng-dẫn-cài-đặt-và-cách-chạy)

---

## 1. Giới thiệu hệ thống

### 1.1. Bối cảnh và bài toán thực tế

Hoạt động vận hành tại một thư viện đòi hỏi độ chính xác cao ở cả tầng dữ liệu lẫn quy trình nghiệp vụ hằng ngày:

- **Kiểm soát tồn kho chi tiết:** Quản lý không chỉ theo đầu sách mà phải truy vết tới từng bản sao vật lý (`cuonsach`), tình trạng hư hỏng và **vị trí kệ** cụ thể.
- **Lưu thông mượn–trả phức tạp:** Độc giả thường mượn nhiều đầu sách trên cùng một phiếu, trả lẻ từng cuốn theo nhiều đợt hoặc cần gia hạn khi chưa quá hạn, đòi hỏi cơ chế khóa dòng chống âm kho và tránh xung đột đồng thời.
- **Đối soát vi phạm và phạt trễ hạn:** Tự động phát sinh phí phạt khi trả trễ (`5.000đ/ngày`), ngăn chặn thu lặp hóa đơn và cung cấp biên nhận in rõ ràng.
- **Bảo mật nội bộ và trải nghiệm bạn đọc:** Không cho phép tự đăng ký tài khoản quản trị, hỗ trợ khôi phục mật khẩu an toàn qua Email OTP, đồng thời mở cổng tra cứu công khai chỉ đọc để độc giả kiểm tra tình trạng còn/hết trước khi đến mượn.

### 1.2. Giải pháp tổng thể của BookHub

**BookHub** là hệ thống quản lý thư viện theo kiến trúc **Monorepo Full-Stack Web** (`React 19 SPA` + `PHP 8.2+ REST API` + `MySQL 8.0+`). Hệ thống đặt toàn bộ ràng buộc toàn vẹn cốt lõi ở tầng cơ sở dữ liệu (`InnoDB`, `Transaction`, `FOR UPDATE`, `Stored Procedures`, `Views`, `Triggers`), kết hợp giao diện **Material Dashboard tối giản** gồm **12 màn hình chính và 14 modals/panels**.

Các năng lực vận hành tích hợp xuyên suốt gồm: đăng nhập JWT và khôi phục mật khẩu bằng **Email OTP 6 số**, cấp tài khoản nội bộ qua **PHPMailer SMTP**, mượn nhiều cuốn / **trả lẻ checklist** / gia hạn phiếu mượn, thanh toán và in biên nhận phạt (`@media print`), **upload nhiều ảnh sách** kèm Lightbox Gallery, **Rich Text Editor** có lọc HTML chống XSS, phân trang server-side, tìm kiếm nhanh **`Ctrl+K`**, panel thông báo cảnh báo, xuất báo cáo **CSV/Excel chuẩn UTF-8 BOM & JSON**, mô phỏng cô lập giao dịch **`READ COMMITTED` / Phantom Read**, và cổng tra cứu công khai mặc định (**`/catalog`**) cho độc giả.

### 1.3. Phân quyền đối tượng sử dụng

| Vai trò | Mã quyền | Phạm vi chức năng |
| :--- | :---: | :--- |
| **Quản trị viên** | `ADMIN` | Toàn quyền vận hành thư viện cùng **quản trị nhân sự**: cấp tài khoản nhân viên (kèm gửi thông tin qua Email SMTP), phân quyền, khóa/mở khóa tài khoản (`TAM_KHOA`), xem báo cáo toàn hệ thống và cập nhật hồ sơ cá nhân. |
| **Nhân viên thủ thư** | `NHANVIEN` | Thực hiện nghiệp vụ hằng ngày: xem Trang chủ tổng quan, quản lý Đầu sách/Cuốn sách & nhập kho theo kệ, Thể loại, Độc giả (khóa/mở thẻ), lập/gia hạn/trả lẻ/trả tất cả Phiếu mượn, lập & thu Phiếu phạt, xem/xuất Báo cáo, tìm kiếm nhanh, xem thông báo, sửa hồ sơ cá nhân và đổi mật khẩu. |
| **Độc giả** | `PUBLIC` | Truy cập cổng tra cứu công khai `/catalog` ở chế độ chỉ đọc (`GET /public/*`) mà không cần đăng nhập để tìm đầu sách, xem ảnh, mô tả, tình trạng còn/hết và vị trí kệ; không tiếp cận dữ liệu nội bộ. |

### 1.4. Nguyên tắc thiết kế cốt lõi

- **Clean Monorepo Architecture:** Tách bạch rõ `frontend/`, `backend/`, `database/` và cấu hình `docker-compose.yml` dùng chung một network nội bộ (`library-management_net`), dễ mở rộng và kiểm thử tự động qua GitHub Actions CI.
- **RBAC & Security-by-Design:** Không mở đăng ký tự do ở khu vực quản trị; xác thực **JWT `HS256`** kèm middleware kiểm tra vai trò; khóa cứng `MaNV`, `VaiTro`, `TrangThai` khi người dùng tự cập nhật hồ sơ; dùng **PDO Prepared Statements** chống SQL Injection; kiểm tra MIME thực bằng `finfo` khi upload ảnh và lọc sạch HTML chống XSS.
- **ACID Transactions & Row-level Locking:** Mọi thao tác làm thay đổi tồn kho, gia hạn phiếu mượn và thu tiền phạt đều được bọc trong `Transaction`, `Stored Procedure` và khóa dòng `FOR UPDATE` để loại bỏ race condition, âm kho và thu trùng biên nhận.
- **UI/UX tối giản và đồng bộ:** 100% tiếng Việt chuyên nghiệp, bảng màu Material Dashboard sạch (`#F5F5F5`, `#171717`, `#43A047`), biểu tượng Lucide đơn sắc, bảng dữ liệu `table-fixed` căn chỉnh thẳng hàng và toàn bộ biểu đồ sử dụng dạng **biểu đồ đường (Line Chart)** màu `#43A047`.

---

## 2. Kiến trúc hệ thống và Luồng dữ liệu

![BookHub System Architecture](docs/system-architecture.svg)

---

## 3. Các tính năng chính

| STT | Phân hệ | Mô tả chi tiết luồng hoạt động |
| :-: | :--- | :--- |
| 1 | **Đăng nhập, Quên mật khẩu Email OTP & Đổi mật khẩu** | Đăng nhập bằng `MaNV` hoặc `Email` (`POST /auth/login`), chặn tài khoản `TAM_KHOA`, xác minh phiên qua `GET /auth/me` khi tải lại trang (`useAuthStore` + Axios interceptor `401`). Quên mật khẩu 2 bước qua **Email OTP 6 số** lưu hash `bcrypt` có hiệu lực `10 phút` (`password_reset_otps`) và đặt lại mật khẩu. Modal Đổi mật khẩu gồm 3 ô ẩn/hiện đồng bộ (`PasswordInput`), kiểm tra độ mạnh mật khẩu và gọi `PATCH /auth/change-password`. |
| 2 | **Trang chủ Tổng quan** | Hiển thị 4 thẻ chỉ số KPI trọng tâm, 3 biểu đồ đường (`Recharts`, `#43A047`) theo dõi xu hướng mượn–trả theo thời gian, trạng thái tải `Skeleton` và bảng **Top đầu sách mượn nhiều nhất**. |
| 3 | **Quản lý Đầu sách & Cuốn sách** | CRUD đầu sách, tìm kiếm đa tiêu chí, lọc theo thể loại và **phân trang server-side**. Hỗ trợ **Rich Text Editor** biên soạn mô tả/mục lục (lọc HTML chống XSS), **upload tối đa 5 ảnh** (`jpg`/`png`/`webp`, tối đa `3MB/ảnh`, kiểm tra MIME thực bằng `finfo`) kèm Gallery & Lightbox phóng to. Màn chi tiết hiển thị 4 ô thông số, danh sách từng bản sao vật lý căn thẳng cột **`VỊ TRÍ KỆ`** và biểu mẫu nhập kho nhanh (`NhapKhoCuonSach`). |
| 4 | **Quản lý Thể loại** | Tạo mới, cập nhật và xem danh sách thể loại kèm phân trang và thống kê số lượng đầu sách thuộc từng thể loại; áp dụng ràng buộc kiểm tra và chặn xóa khi thể loại vẫn còn đầu sách đang liên kết. |
| 5 | **Quản lý Độc giả** | Quản lý hồ sơ bạn đọc (`MaDocGia`, họ tên, ngày sinh, địa chỉ, SĐT Việt Nam 10 số, `Email`, `HanThe`), tìm kiếm nhanh, phân trang và thao tác **Khóa / Mở khóa thẻ** vi phạm qua hộp thoại xác nhận (`ConfirmDialog`, gọi `KhoaTheDocGia` / `MoKhoaTheDocGia`). |
| 6 | **Mượn nhiều sách, Trả lẻ, Trả tất cả & Gia hạn** | Thanh tab lọc trạng thái, lọc theo khoảng ngày và cảnh báo phiếu quá hạn. Lập phiếu mượn nhiều cuốn cùng lúc từ danh sách bản sao sẵn sàng (`ThucHienMuonNhieuSach`, chặn độc giả bị khóa thẻ, đang có sách quá hạn hoặc đã mượn đủ **5 cuốn**). Màn chi tiết hỗ trợ checklist **trả lẻ từng cuốn** (`ThucHienTraSach`), nút **Trả tất cả** (`TraNhieuSach`), tính phí phạt dự kiến và **gia hạn hạn trả** (`+7`/`+14 ngày` hoặc chọn ngày qua `GiaHanSach`, chặn phiếu đã hoàn tất hoặc đã quá hạn). |
| 7 | **Quản lý Phiếu phạt & In biên nhận** | Tự động phát sinh phiếu phạt **`5.000đ/ngày`** qua trigger `trg_TraSach_XuLyTuDong` khi trả trễ, đồng thời hỗ trợ lập phiếu phạt thủ công (tự điền độc giả từ `MaPM`). Thanh lọc theo `MaDocGia`, `MaPM`, trạng thái kèm thẻ tổng tiền chưa thu. Thanh toán an toàn qua `sp_ThanhToanTienPhat` với `FOR UPDATE` (chặn thu lặp phiếu đã đóng) và hỗ trợ xem/in **biên nhận thu phạt sạch** bằng `@media print`. |
| 8 | **Báo cáo & Thống kê** | Tổng hợp 3 chỉ số KPI, biểu đồ đường cả năm (Tháng 1 → Tháng 12), lọc dữ liệu theo khoảng ngày, bảng **Tỷ lệ khai thác theo thể loại** và các tab phụ (Sách đang mượn / Phiếu quá hạn). Hỗ trợ **xuất file CSV/Excel chuẩn dấu tiếng Việt (`UTF-8 BOM`)**, xuất **JSON**, in PDF qua `@media print`, và endpoint mô phỏng **`READ COMMITTED` / Phantom Read** (`GET /reports/export-phantom-demo`). |
| 9 | **Hồ sơ cá nhân & Quản trị Nhân sự** | Quản trị viên (`ADMIN`) quản lý danh sách nhân sự, **cấp tài khoản nhân viên mới** (kèm tùy chọn gửi thông tin đăng nhập qua Email SMTP), phân quyền và khóa/mở khóa tài khoản trong bảng điều khiển có 2 thao tác gọn (`Sửa`, `Khóa`). Cả 2 vai trò đều sử dụng thẻ hồ sơ dọc (`VerticalProfileCard`), xem thống kê hoạt động cá nhân và tự chỉnh sửa thông tin với các trường nhạy cảm (`MaNV`, `VaiTro`, `TrangThai`) bị **khóa cứng ở cả Frontend lẫn Backend**. |
| 10 | **Tìm kiếm nhanh & Thông báo cảnh báo** | Panel **Tìm kiếm nhanh toàn hệ thống** mở bằng phím tắt `Ctrl+K` (hỗ trợ `Enter` / `ESC`, nút xóa nhanh `×`, lọc theo tab loại dữ liệu, gọi `GET /search`). Panel **Thông báo cảnh báo** hiển thị nhắc quá hạn, hết kho và phiếu phạt chưa thu (`GET /notifications`), hỗ trợ đánh dấu đã đọc và giữ giao diện header sạch (không hiển thị badge đỏ gây rối). |
| 11 | **Trang tra cứu công khai cho Độc giả** | Khi chưa đăng nhập, đường dẫn gốc `/` tự động dẫn vào cổng tra cứu **`/catalog`** ở chế độ chỉ đọc (`GET /public/*`, không lộ dữ liệu nội bộ). Giao diện gồm **3 thẻ KPI**, **1 ô tìm kiếm duy nhất** kết hợp bộ lọc trạng thái (`Tất cả` / `Còn sẵn` / `Tạm hết`), bộ lọc thể loại & sắp xếp, lưới thẻ sách tỉ lệ `2:3` hiển thị tình trạng còn/hết cùng **vị trí kệ** và phân trang server-side. Khi `ADMIN` hoặc `NHANVIEN` đã đăng nhập mở `/catalog` từ thanh điều hướng, hệ thống hiển thị thanh xem trước kèm nút quay lại trang quản trị. |

---

## 4. Danh sách thành viên nhóm

| STT | Họ và Tên | MSSV | Vai trò |
| :-: | :--- | :---: | :--- |
| 1 | **Trần Phát Tài** | `086206011804` | **Project Leader & Full-stack Engineer** |
| 2 | **Nguyễn Thái Lộc** | `082206010500` | **Frontend Developer** |
| 3 | **Nguyễn Anh Duy** | `079206008860` | **Frontend Developer** |
| 4 | **Đào Chí Thành** | `077207008694` | **QA & Database Seed** |
| 5 | **Trần Đình Triệu** | `052206004802` | **Frontend Developer** |
| 6 | **Dương Văn Quốc Trung** | `082207013092` | **Reporting & UI Support** |

---

## 5. Công nghệ sử dụng

| Nhóm công nghệ | Thành phần & Phiên bản | Vai trò trong hệ thống |
| :--- | :--- | :--- |
| **Frontend Core & UI** | React `19.1`, TypeScript `5.8`, Vite `6.3`, Tailwind CSS `4.1`, `@tailwindcss/vite`, React Router DOM `7.6`, Lucide React `0.511`, `clsx` `2.1`, `tailwind-merge` `3.7`, `react-hot-toast` `2.6` | Xây dựng SPA tốc độ cao, type-safe, routing phân quyền, hệ thống thiết kế Material Dashboard tối giản và thông báo toast. |
| **State & Trực quan hóa** | Zustand `5.0`, Axios `1.9`, Recharts `2.15` | Lưu trữ và đồng bộ phiên đăng nhập (`persist`), giao tiếp REST API kèm Bearer JWT interceptor và vẽ biểu đồ đường `#43A047`. |
| **Backend Core & Bảo mật** | PHP `8.2+` (thuần), Apache `mod_rewrite` (`.htaccess`), Composer, PDO MySQL, JWT `HS256` (`HMAC-SHA256`), `password_hash` (`bcrypt`), `finfo` MIME check, PHPMailer `7.0` | Router động, xác thực không trạng thái, phân quyền RBAC, validate đầu vào, upload ảnh an toàn và gửi email SMTP TLS. |
| **Database Engine** | MySQL `8.0+` (`InnoDB`, `utf8mb4_unicode_ci`) | Lưu trữ chuẩn hóa 12 bảng, thực thi Transactions, khóa dòng `FOR UPDATE`, 28 Stored Procedures, 8 Views, 4 Triggers và 2 Functions. |
| **DevOps, Lint & CI/CD** | Docker & Docker Compose (`mysql:8.0`, `php:8.2-apache`, `node:20-alpine`), ESLint `9.27`, `typescript-eslint` `8.33`, `concurrently` `8.0`, GitHub Actions CI | Đóng gói đồng bộ 3 dịch vụ, kiểm tra cú pháp PHP (`php -l`), `typecheck`, `lint`, `build`, vệ sinh kho mã và xác thực `docker compose config -q`. |

---

## 6. Cấu trúc thư mục

```text
Library-Management/
├── .github/
│   ├── workflows/                  # Cấu hình GitHub Actions CI
│   └── PULL_REQUEST_TEMPLATE.md    # Mẫu Pull Request chuẩn của dự án
├── backend/                        # REST API viết bằng PHP 8.2+ thuần
│   ├── config/                     # Kết nối MySQL (PDO) & nạp biến môi trường
│   ├── core/                       # Router động, Auth JWT/RBAC, Response & Validator
│   ├── modules/                    # 11 phân hệ nghiệp vụ (auth, book, borrow, category, dashboard, fines, notification, public, report, search, user)
│   ├── services/                   # Dịch vụ gửi Email (PHPMailer) & upload ảnh (finfo MIME)
│   ├── uploads/books/              # Thư mục lưu trữ ảnh bìa/xem trước sách
│   ├── composer.json               # Khai báo phụ thuộc PHP
│   └── Dockerfile                  # Image php:8.2-apache cho dịch vụ backend
├── database/
│   ├── schema/                     # Script khởi tạo schema, Functions, Triggers, Views & Stored Procedures
│   ├── migration_bookhub_v2.sql    # Script nâng cấp schema v2 (bảng ảnh, OTP, thông báo & indexes)
│   └── seed_bookhub_sample.sql     # Bộ dữ liệu mẫu tiếng Việt sạch
├── docs/
│   ├── system-architecture.svg     # Sơ đồ kiến trúc hệ thống (Dark Mode SVG)
│   ├── api-spec.md                 # Đặc tả REST API
│   ├── setup-guide.md              # Hướng dẫn thiết lập môi trường chi tiết
│   └── test-cases.md               # Kịch bản kiểm thử chức năng & hồi quy
├── frontend/                       # Ứng dụng SPA React 19 + TypeScript + Vite 6
│   ├── public/                     # Tài nguyên tĩnh
│   ├── src/
│   │   ├── components/             # UI components & common components dùng chung
│   │   ├── layouts/                # Bố cục xác thực & bố cục quản trị chính
│   │   ├── pages/                  # 10 nhóm màn hình & modals nghiệp vụ
│   │   ├── services/               # Axios client & các service gọi REST API
│   │   ├── store/                  # Quản lý trạng thái xác thực (Zustand)
│   │   ├── styles/                 # Tailwind CSS 4 tokens & cấu hình in @media print
│   │   ├── types/                  # Khai báo kiểu dữ liệu dùng chung
│   │   └── utils/                  # Tiện ích định dạng & kiểm tra dữ liệu đầu vào
│   ├── Dockerfile                  # Image node:20-alpine cho dịch vụ frontend
│   └── package.json                # Khai báo phụ thuộc & scripts Frontend
├── .env.example                    # Mẫu biến môi trường (không chứa thông tin nhạy cảm)
├── CONTRIBUTING.md                 # Quy chuẩn cộng tác & quy trình Git
├── docker-compose.yml              # Điều phối 3 dịch vụ: mysql, backend, frontend
├── package.json                    # Script chạy song song Backend & Frontend ở local
└── README.md                       # Tài liệu tổng quan dự án
```

---

## 7. Hướng dẫn cài đặt và Cách chạy

### 7.1. Yêu cầu môi trường

- **Khuyến nghị (Docker):** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (hỗ trợ Docker Compose v2).
- **Hoặc chạy Local không dùng Docker:**
  - **PHP** `>= 8.2` (bật extension `pdo`, `pdo_mysql`, `mbstring`, `json`, `curl`, `fileinfo`).
  - **Composer** `2.x`.
  - **Node.js** `>= 20` và `npm`.
  - **MySQL** `>= 8.0`.

### 7.2. Clone mã nguồn và cấu hình biến môi trường

```bash
git clone https://github.com/iamphattai/Library-Management.git
cd Library-Management
cp .env.example .env
```

> **Windows PowerShell:** dùng `Copy-Item .env.example .env`. Tuyệt đối **không** commit file `.env` chứa khóa bí mật hoặc mật khẩu SMTP thật lên Git.

| Nhóm biến | Biến chính | Mô tả ngắn |
| :--- | :--- | :--- |
| **Ứng dụng & CORS** | `APP_ENV`, `APP_PORT`, `CORS_ORIGIN` | Môi trường chạy (`development`/`production`), cổng Backend (`8080`) và origin Frontend được phép (`http://localhost:5174`). |
| **Cơ sở dữ liệu** | `DB_HOST`, `DB_PORT`, `DB_HOST_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Thông số kết nối `bookhub_db` (mặc định host port Docker `3308` ánh xạ vào `3306` bên trong container). |
| **Xác thực JWT** | `JWT_SECRET`, `JWT_EXPIRES_IN` | Khóa bí mật ký JWT `HS256` (thay chuỗi ngẫu nhiên mạnh khi chạy thực tế) và thời hạn token tính bằng giây (`86400` = 24 giờ). |
| **Email SMTP & OTP** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME`, `OTP_EXPIRES_MINUTES` | Cấu hình PHPMailer gửi mã OTP 6 số và email cấp tài khoản nhân viên (`TLS :587`, hiệu lực OTP `10` phút). |
| **Frontend (Vite)** | `VITE_API_URL` | Địa chỉ gốc của Backend REST API (`http://localhost:8080`). |

### 7.3. Cách 1 — Chạy nhanh bằng Docker Compose (Khuyến nghị)

1. **Khởi động toàn bộ hệ thống (`mysql`, `backend`, `frontend`):**

   ```bash
   docker compose up -d --build
   ```

   Khi volume `bookhub_db_data` được khởi tạo lần đầu, container `bookhub_mysql` tự động chạy `database/schema/bookhub_init.sql` và `database/migration_bookhub_v2.sql`.

2. **Nạp bộ dữ liệu mẫu tiếng Việt sạch (`database/seed_bookhub_sample.sql`):**

   ```bash
   docker exec -i bookhub_mysql mysql -uroot -p<DB_PASSWORD> bookhub_db < database/seed_bookhub_sample.sql
   ```

   > *Mật khẩu mẫu của các tài khoản seed cục bộ được ghi chú trong file `database/seed_bookhub_sample.sql` và chỉ sử dụng cho môi trường phát triển/kiểm thử nội bộ.*

3. **Kiểm tra trạng thái các container:**

   ```bash
   docker compose ps
   ```

4. **Địa chỉ truy cập các dịch vụ:**

   | Dịch vụ | Container | URL / Cổng truy cập |
   | :--- | :--- | :--- |
   | **Frontend (React SPA)** | `bookhub_frontend` | `http://localhost:5174` (tra cứu công khai: `/catalog`) |
   | **Backend (PHP REST API)** | `bookhub_backend` | `http://localhost:8080` (kiểm tra nhanh: `GET /health`) |
   | **Database (MySQL 8.0)** | `bookhub_mysql` | `localhost:3308` (`bookhub_db`) |

### 7.4. Cách 2 — Chạy Local (không dùng Docker)

1. **Tạo và import cơ sở dữ liệu `bookhub_db` (collation `utf8mb4_unicode_ci`):**

   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS bookhub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   mysql -u root -p bookhub_db < database/schema/bookhub_init.sql
   mysql -u root -p bookhub_db < database/migration_bookhub_v2.sql
   mysql -u root -p bookhub_db < database/seed_bookhub_sample.sql
   ```

2. **Cài đặt dependencies cho Backend, Frontend và thư mục gốc:**

   ```bash
   cd backend && composer install
   cd ../frontend && npm install
   cd .. && npm install
   ```

3. **Khởi chạy đồng thời Backend (`:8080`) và Frontend (`:5174`):**

   ```bash
   npm run dev
   ```

   Hoặc khởi chạy riêng ở 2 cửa sổ terminal:
   - Backend: `cd backend && php -S localhost:8080 index.php` (hoặc cấu hình Apache VirtualHost trỏ về `backend/`).
   - Frontend: `cd frontend && npm run dev`

### 7.5. Xử lý lỗi thường gặp

- **Trùng cổng `3308`, `8080` hoặc `5174`:** Kiểm tra tiến trình đang chiếm cổng (hoặc dịch vụ MySQL/Apache cục bộ) và tắt trước khi chạy, hoặc đổi `DB_HOST_PORT`/`APP_PORT` trong `.env`.
- **Lỗi `node_modules` không tương thích trong container `bookhub_frontend` (Windows):** Đảm bảo file `frontend/.dockerignore` loại trừ `node_modules`, sau đó tái tạo anonymous volume bằng `docker compose up -d --build --renew-anon-volumes frontend`.
- **Lỗi CORS hoặc phiên JWT không hợp lệ (`401`):** Kiểm tra `CORS_ORIGIN` khớp chính xác `http://localhost:5174`, `VITE_API_URL` trỏ đúng `http://localhost:8080` và đảm bảo `JWT_SECRET` trong `.env` không bị để trống.
- **Không gửi được Email OTP / Email cấp tài khoản:** Kiểm tra lại `SMTP_HOST`, `SMTP_PORT=587`, tài khoản SMTP (App Password nếu dùng Gmail) và `SMTP_FROM_EMAIL` trong `.env`.
- **Lỗi hiển thị dấu tiếng Việt:** Đảm bảo database `bookhub_db` sử dụng `utf8mb4_unicode_ci` và import SQL với `SET NAMES utf8mb4`.

### 7.6. Kiểm tra chất lượng mã nguồn cục bộ

```bash
# Kiểm tra cú pháp toàn bộ file PHP (loại trừ vendor)
docker exec bookhub_backend sh -c 'find . -path ./vendor -prune -o -type f -name "*.php" -print0 | xargs -0 -n1 php -l'

# Kiểm tra TypeScript, ESLint và production build của Frontend
cd frontend
npm run typecheck
npm run lint
npm run build

# Xác thực cú pháp docker-compose.yml
cd ..
docker compose config -q
```
