# Phân chia Task Jira — Dự án BookHub (7 Sprints / 70 Tasks)

- **Dự án:** BookHub — Hệ thống Quản lý Thư viện Hiện đại (`PHP 8.2+ / MySQL 8.0+ / React 19 + TypeScript + Tailwind CSS 4`)
- **Jira Board:** https://tranphattai141206-1797841498089.atlassian.net/jira/software/projects/SCRUM/boards/1
- **Figma UI (25 frames):** https://www.figma.com/design/goIm5E25uy26ZHJE0M9XsP/BookHub----UI--Copy-?node-id=0-1
- **Repo GitHub:** https://github.com/phattai-gif/Library-Management.git
- **Thời gian thực hiện:** **7 Sprints (mỗi Sprint 1 tuần, 10 tasks / sprint)** — `2026-12-23` → `2027-02-09`

> **Lưu ý dọn dẹp ban đầu trên Jira:** Xóa 3 task mẫu mặc định (`SCRUM-1: Create your first tasks`, `SCRUM-2: Connect your coding tools`, `SCRUM-3: Get ready for your team`) và hoàn thành/xóa `SCRUM Sprint 0` trước khi bắt đầu `SCRUM Sprint 1`.

---

## 1. Lộ trình 7 Sprints

| Sprint | Thời gian (`Start date` → `Due date`) | Trọng tâm chính | Số Task | Story Points |
| :--- | :--- | :--- | :-: | :-: |
| **SCRUM Sprint 1** | `2026-12-23` → `2026-12-29` | Nền tảng Monorepo, DB, Core PHP, JWT/RBAC, Email OTP & Auth UI | 10 | 31 SP |
| **SCRUM Sprint 2** | `2026-12-30` → `2027-01-05` | Design System, MainLayout, UI Components & Trang chủ Dashboard | 10 | 30 SP |
| **SCRUM Sprint 3** | `2027-01-06` → `2027-01-12` | Quản lý Thể loại, Đầu sách, Upload nhiều ảnh, Editor & Cuốn sách | 10 | 31 SP |
| **SCRUM Sprint 4** | `2027-01-13` → `2027-01-19` | Quản lý Độc giả & Luồng Mượn nhiều cuốn / Trả lẻ / Gia hạn sách | 10 | 30 SP |
| **SCRUM Sprint 5** | `2027-01-20` → `2027-01-26` | Quản lý Phiếu phạt, Biên nhận in & Báo cáo Thống kê / Xuất file | 10 | 28 SP |
| **SCRUM Sprint 6** | `2027-01-27` → `2027-02-02` | Hồ sơ cá nhân, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | 10 | 28 SP |
| **SCRUM Sprint 7** | `2027-02-03` → `2027-02-09` | Trang Độc giả công khai, Bảo mật, Responsive, QA, Deploy & Slide báo cáo | 10 | 22 SP |
| **Tổng cộng** | **7 tuần** | **Toàn bộ hệ thống BookHub** | **70** | **200 SP** |

---

## 2. Phân bổ khối lượng theo thành viên (`20` / `10 × 5` tasks — Tỷ lệ nỗ lực `75% / 25%`)

| Jira Display Name | Số Task | Tổng SP | Tỷ lệ nỗ lực (SP) | Định hướng công việc |
| :--- | :-: | :-: | :-: | :--- |
| **`Phát Tài`** *(Leader & Fullstack)* | **20** | **150 SP** | **75.0%** | Toàn bộ Core, DB/SP/Migration, Bảo mật JWT/RBAC, API chính, Upload nhiều ảnh, Editor, Mượn–Trả, Báo cáo, Search/Notif, Public Catalog & Deploy |
| **`drikisipi`** | **10** | **10 SP** | **5.0%** | Task UI nhẹ (`1 SP`): AuthLayout, Badge/Button, Card/EmptyState, Gallery ảnh, Tab lọc, Date range, Modal Biên nhận, Lọc phiếu phạt, ProfileCard, Responsive |
| **`nguyendi`** | **10** | **10 SP** | **5.0%** | Task nhẹ (`1 SP`): PasswordInput, Validate Auth, Modal/ConfirmDialog, Thể loại UI/Modal, Độc giả modal, Tab Báo cáo, Sửa hồ sơ cá nhân, Keyboard states, UI QA |
| **`Thanh Chi`** | **10** | **10 SP** | **5.0%** | Task nhẹ (`1 SP`): Seed data, Độc giả bảng & kiểm thử Test Case xuyên suốt các Sprint 2, 3, 4, 5, 6, 7 |
| **`Triệu Trần Đình`** | **10** | **10 SP** | **5.0%** | Task nhẹ (`1 SP`): Khung Quên MK, Table, Pagination, Chi tiết sách, Chip sách, format.ts, Bảng tỷ lệ, 3 KPI & Hoạt động NV, Ảnh & README |
| **`Trung Dương Văn Quốc`** | **10** | **10 SP** | **5.0%** | Task nhẹ (`1 SP`): Setup guide, API Spec, Skeleton, Form nhập kho, Modal Gia hạn, Print CSS, Đổi mật khẩu, ERD/Đánh giá, Slide, Kịch bản thuyết trình |
| **Tổng cộng** | **70** | **200 SP** | **100%** | `20` core tasks (`Phát Tài`) + `50` lightweight tasks (`10/bạn`) |

---

## 3. Danh sách 7 Epics

| Epic | Sprint chính | Start date | Due date | Tổng SP |
| :--- | :--- | :--- | :--- | :-: |
| **EPIC 1: Nền tảng, Database & Xác thực (Auth & Security)** | Sprint 1 | `2026-12-23` | `2026-12-29` | 31 SP |
| **EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard)** | Sprint 2 | `2026-12-30` | `2027-01-05` | 30 SP |
| **EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories)** | Sprint 3 | `2027-01-06` | `2027-01-12` | 31 SP |
| **EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing)** | Sprint 4 | `2027-01-13` | `2027-01-19` | 30 SP |
| **EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports)** | Sprint 5 | `2027-01-20` | `2027-01-26` | 28 SP |
| **EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo** | Sprint 6 | `2027-01-27` | `2027-02-02` | 28 SP |
| **EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release)** | Sprint 7 | `2027-02-03` | `2027-02-09` | 22 SP |

---

## 4. Chi tiết 70 Tasks theo từng Sprint

### SCRUM Sprint 1 (`2026-12-23` → `2026-12-29`) — EPIC 1

#### BH-01 — `[Core/Setup] Khởi tạo Monorepo BookHub, Docker Compose & Import + chuẩn hóa CSDL railway (SP/Views/Triggers) + Migration v2`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2026-12-23` | **Due:** `2026-12-25`
- **Description:**
  1. **Mục tiêu:** Dựng cấu trúc monorepo (`backend/`, `frontend/`, `Database/`, `docs/`), cấu hình Docker Compose, chuẩn hóa CSDL `railway` (MySQL 8 / MariaDB) và viết migration mở rộng cho BookHub.
  2. **Tham chiếu:** `package.json`, `docker-compose.yml`, `.gitignore`, `Database/dump-railway-202604302245.sql`.
  3. **Các bước thực hiện:**
     - Cấu hình `concurrently` chạy song song Backend (`php -S localhost:3000 index.php`) & Frontend (`npm run dev`), tạo `.env.example`, cập nhật `.gitignore`.
     - Chuẩn hóa collation `utf8mb4_unicode_ci` để import mượt trên XAMPP MariaDB 10.4 & MySQL 8.0, kiểm tra toàn bộ SP, Views (`v_quanlysach`, `v_phieumuonchitiet`, `quanlyphieuquahan`) & Triggers.
     - Viết `Database/migration_bookhub_v2.sql`: thêm `Email`, `DiaChi`, `NgayThamGia`, `TrangThai` vào `nhanvien`; `NhaXuatBan`, `MoTa (LONGTEXT)` vào `dausach`; tạo bảng `sach_hinhanh`, `password_reset_otps`, `thongbao`.
  4. **Tiêu chí nghiệm thu:** Chạy `npm run dev` / `docker-compose up --build` không lỗi; import SQL + migration chạy sạch.

#### BH-02 — `[Core/BE] Xây dựng Core Router PHP, PDO Database, JWT Auth (HS256), Middleware RBAC & API Login/Me`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2026-12-25` | **Due:** `2026-12-27`
- **Description:**
  1. **Mục tiêu:** Xây dựng lõi Backend PHP thuần an toàn, chuẩn RESTful JSON, CORS, xác thực JWT `HS256` và phân quyền `ADMIN` / `NHANVIEN`.
  2. **Tham chiếu:** `backend/config/database.php`, `core/Router.php`, `core/Response.php`, `core/Auth.php`, `modules/auth/AuthController.php`.
  3. **Các bước thực hiện:**
     - `Database::getConnection()` đọc `.env`, `PDO::ATTR_EMULATE_PREPARES => false`.
     - `Router` hỗ trợ route động `{id}`, CORS preflight `OPTIONS 204`, global error handler trả JSON `500/404`.
     - `Auth` ký/giải mã JWT `HS256`, kiểm tra `exp`, `requireAuth()`, `requireRole(...$roles)`.
     - `POST /auth/login` (đăng nhập bằng Mã NV hoặc Email, chặn tài khoản `TAM_KHOA`) và `GET /auth/me`.
  4. **Tiêu chí nghiệm thu:** Đăng nhập đúng trả JWT + user (ẩn mật khẩu); thiếu token trả `401`, sai role trả `403`.

#### BH-03 — `[Core/BE] Tích hợp PHPMailer, API Quên mật khẩu Email OTP (6 số) & Đổi mật khẩu bảo mật`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2026-12-27` | **Due:** `2026-12-29`
- **Description:**
  1. **Mục tiêu:** Cài đặt luồng Quên mật khẩu thực tế bằng OTP 6 số gửi qua Email (PHPMailer) và API đổi mật khẩu.
  2. **Tham chiếu:** Figma Frame `02 - Quên mật khẩu (Auth)`, Frame `20 - Đổi mật khẩu`.
  3. **Các bước thực hiện:**
     - Tích hợp `PHPMailer` đọc `SMTP_*` từ `.env`.
     - `POST /auth/forgot-password`: nhận `{ email }`, sinh OTP 6 số, hash lưu `password_reset_otps` (hạn 10 phút), gửi email HTML BookHub.
     - `POST /auth/reset-password`: verify OTP chưa dùng/còn hạn, cập nhật bcrypt, đánh dấu `da_su_dung = 1`.
     - `PATCH /auth/change-password`: yêu cầu JWT, verify mật khẩu hiện tại trước khi đổi.
  4. **Tiêu chí nghiệm thu:** OTP sai/hết hạn/đã dùng trả `400`; mật khẩu mới đăng nhập được ngay.

#### BH-04 — `[UI] Dựng AuthLayout tối giản (Header BookHub, Footer) & khung thẻ Đăng nhập (01)`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-24` | **Due:** `2026-12-26`
- **Description:**
  1. **Mục tiêu:** Dựng layout tĩnh sạch đẹp cho màn Đăng nhập (`01`), chưa cần gắn API.
  2. **Tham chiếu:** Figma Frame `01 - Đăng nhập (Auth)`; `frontend/src/layouts/AuthLayout.tsx`.
  3. **Các bước thực hiện:**
     - Thanh header trắng bo góc: logo sách `#171717` + **`BookHub — Quản lý Thư viện`**.
     - Card đăng nhập nền trắng header tối `#171717`, checkbox `Ghi nhớ đăng nhập`, link `Quên mật khẩu?`, footer `© 2026 BookHub`.
     - Không thêm tab Đăng ký hay dòng tài khoản mẫu.
  4. **Tiêu chí nghiệm thu:** Khớp Figma `01`, căn giữa đẹp trên `1440px` và `390px`.

#### BH-05 — `[UI] Xây dựng component PasswordInput có icon ẩn/hiện mật khẩu (Eye/EyeOff)`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-25` | **Due:** `2026-12-27`
- **Description:**
  1. **Mục tiêu:** Tạo ô nhập mật khẩu tái sử dụng cho Login, Quên mật khẩu, Đổi mật khẩu và Cấp tài khoản.
  2. **Tham chiếu:** Figma Frames `01`, `02`, `20`.
  3. **Các bước thực hiện:**
     - Tạo `frontend/src/components/ui/PasswordInput.tsx` nhận `label`, `value`, `onChange`, `placeholder`, `error`.
     - Bấm icon Lucide `Eye` / `EyeOff` để bật/tắt `type="password"`.
  4. **Tiêu chí nghiệm thu:** Bấm icon mắt không làm mất focus input; hiển thị text lỗi rõ bên dưới.

#### BH-06 — `[FE] Viết helper validate form Auth (Email, mật khẩu tối thiểu 6 ký tự, xác nhận khớp)`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-27` | **Due:** `2026-12-29`
- **Description:**
  1. **Mục tiêu:** Tách riêng hàm validate dữ liệu đầu vào cho form Auth dễ tái sử dụng.
  2. **Tham chiếu:** Figma Frames `01`, `02`, `20`.
  3. **Các bước thực hiện:**
     - Tạo `frontend/src/utils/validators.ts` gồm: `isValidEmail`, `isValidPassword` (≥6 ký tự), `isPasswordMatch`, `isValidOTP` (đúng 6 chữ số).
     - Trả thông báo lỗi tiếng Việt ngắn gọn, rõ ràng.
  4. **Tiêu chí nghiệm thu:** Đủ hàm export TypeScript, không lỗi biên dịch khi truyền chuỗi rỗng.

#### BH-07 — `[DB] Chuẩn bị bộ dữ liệu seed mẫu tiếng Việt sạch (Thể loại, Sách, Độc giả, Nhân viên)`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-25` | **Due:** `2026-12-28`
- **Description:**
  1. **Mục tiêu:** Soạn dữ liệu mẫu tiếng Việt tự nhiên để cả nhóm demo và kiểm thử các bảng/biểu đồ.
  2. **Tham chiếu:** Figma Frames `03`–`11`.
  3. **Các bước thực hiện:**
     - Viết `Database/seed_bookhub_sample.sql`: 5 thể loại, 12–15 đầu sách kèm vị trí kệ (`Kệ A2 — Tầng 1`...), 8 độc giả, 4 nhân viên (1 Admin + 3 Nhân viên), 5 phiếu mượn đủ trạng thái, 3 phiếu phạt.
     - Không lặp mã/tên giả kiểu AI và không chứa dữ liệu cá nhân thật.
  4. **Tiêu chí nghiệm thu:** Import sạch vào DB `railway`, không lỗi khóa ngoại.

#### BH-08 — `[UI] Dựng khung giao diện 2 cột cho màn hình Quên mật khẩu (02) (chỉ giữ trường Email ở Bước 1)`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-26` | **Due:** `2026-12-29`
- **Description:**
  1. **Mục tiêu:** Dựng giao diện tĩnh 2 bước cho màn Quên mật khẩu để `Phát Tài` nối API ở Sprint 2.
  2. **Tham chiếu:** Figma Frame `02 - Quên mật khẩu (Auth)`.
  3. **Các bước thực hiện:**
     - Cột trái (**Bước 1: Xác minh tài khoản**): chỉ giữ ô **`Email`** (không có "hoặc Mã nhân viên") + nút `Gửi mã OTP`.
     - Cột phải (**Bước 2: Đặt mật khẩu mới**): `Mã xác nhận OTP (6 số)`, 2 ô `PasswordInput` (`Mật khẩu mới`, `Xác nhận mật khẩu mới`) + nút `Đặt lại mật khẩu`.
     - Link `← Quay lại Đăng nhập` ở dưới cùng.
  4. **Tiêu chí nghiệm thu:** Khớp Figma `02`, responsive xếp dọc gọn trên mobile.

#### BH-09 — `[Docs] Viết hướng dẫn cài môi trường local (XAMPP/Node/import DB/npm run dev) cho nhóm`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-24` | **Due:** `2026-12-26`
- **Description:**
  1. **Mục tiêu:** Hướng dẫn chi tiết để 6 thành viên tự cài đặt môi trường giống nhau.
  2. **Tham chiếu:** `README.md`.
  3. **Các bước thực hiện:**
     - Tạo `docs/setup-guide.md`: cài Node LTS, bật XAMPP (PHP 8.2 + `pdo_mysql`, MariaDB), import DB `railway`, tạo `.env`, chạy `npm install` + `npm run dev` và cách xử lý lỗi cổng `3306`/`3000` bị chiếm.
  4. **Tiêu chí nghiệm thu:** Đọc vào làm theo từng bước dễ hiểu, đủ lệnh copy-paste.

#### BH-10 — `[Docs] Lập tài liệu API Spec sơ bộ (Method, URL, Role, JSON mẫu) cho 7 module`
- **Epic:** EPIC 1: Nền tảng, Database & Xác thực (Auth & Security) | **Sprint:** SCRUM Sprint 1
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-27` | **Due:** `2026-12-29`
- **Description:**
  1. **Mục tiêu:** Ghi lại danh sách endpoint API thống nhất giữa Backend và Frontend.
  2. **Tham chiếu:** `backend/index.php`.
  3. **Các bước thực hiện:**
     - Tạo `docs/api-spec.md` chia bảng cho 7 module: `Auth`, `Books`, `Categories`, `Readers`, `Borrow`, `Fines`, `Reports/Staffs/Search/Notifications`.
     - Ghi rõ Method, Endpoint, Role yêu cầu, Query/Body và JSON phản hồi mẫu.
  4. **Tiêu chí nghiệm thu:** Đủ endpoint cốt lõi của toàn bộ 7 module.

---

### SCRUM Sprint 2 (`2026-12-30` → `2027-01-05`) — EPIC 2

#### BH-11 — `[Core/FE] Thiết lập Design System BookHub (Tailwind 4, Font, Axios Interceptor, Zustand, ProtectedRoute) & nối API Auth (01, 02)`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2026-12-30` | **Due:** `2027-01-01`
- **Description:**
  1. **Mục tiêu:** Chuẩn hóa theme BookHub, kết nối API xác thực thật và cơ chế bảo vệ route.
  2. **Tham chiếu:** `index.css`, `config/axios.ts`, `store/useAuthStore.ts`, `components/ProtectedRoute.tsx`, Figma `01` & `02`.
  3. **Các bước thực hiện:**
     - Cấu hình Tailwind 4 + `Roboto` / `JetBrains Mono` + token màu (`#171717`, `#F5F5F5`, `#E5E7EB`, `#43A047`).
     - Cấu hình Axios tự gắn `Bearer token` và tự logout về `/login` khi HTTP `401`.
     - Cài đặt `useAuthStore` (Zustand persist), `ProtectedRoute` hỗ trợ `allowedRoles={['ADMIN']}`.
     - Nối API thật cho `/login` (`BH-04`) và `/forgot-password` (`BH-08`).
  4. **Tiêu chí nghiệm thu:** F5 giữ phiên đăng nhập; luồng login & quên mật khẩu OTP chạy end-to-end.

#### BH-12 — `[Core/BE] Xây dựng API tổng hợp Dashboard (/dashboard/summary): 4 KPI, chuỗi 3 biểu đồ & Top đầu sách`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-01` | **Due:** `2027-01-03`
- **Description:**
  1. **Mục tiêu:** Cung cấp 1 endpoint tổng hợp toàn bộ số liệu cho màn hình Trang chủ.
  2. **Tham chiếu:** `ReportController.php`, `v_quanlysach`, `quanlyphieuquahan`.
  3. **Các bước thực hiện:**
     - `GET /dashboard/summary` trả `kpis` (4 chỉ số + chênh lệch kỳ trước), `charts` (`dailyBorrows`, `monthlyTrend`, `onTimeReturnRate`) và `topBooks` (top 5 đầu sách mượn nhiều nhất).
     - Xử lý an toàn khi bảng trống (trả `0` / mảng rỗng).
  4. **Tiêu chí nghiệm thu:** API trả `< 300ms`, số liệu khớp trực tiếp với DB `railway`.

#### BH-13 — `[Core/FE] Hoàn thiện MainLayout phân quyền & màn Trang chủ (03): 4 KPI + 3 Biểu đồ đường Recharts (#43A047)`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-03` | **Due:** `2027-01-05`
- **Description:**
  1. **Mục tiêu:** Dựng MainLayout đồng bộ tiếng Việt và màn Trang chủ với 3 biểu đồ đường xanh lá + bảng Top đầu sách.
  2. **Tham chiếu:** Figma Frame `03 - Trang chủ`; `MainLayout.tsx`, `Dashboard.tsx`.
  3. **Các bước thực hiện:**
     - Sidebar trắng (`w-[244px]`): logo `BookHub` / `Quản lý Thư viện`, menu Lucide đơn sắc, mục `TÀI KHOẢN` tự đổi (`Hồ sơ & Nhân sự` cho Admin / `Hồ sơ cá nhân` cho Nhân viên), drawer mobile.
     - Topbar: `Trang / Trang chủ`, nút `Tìm kiếm nhanh...`, `+ Lập phiếu mượn`, chuông `Thông báo`.
     - 4 KPI cards + 3 Recharts `LineChart` (`#43A047`, chấm tròn, Tooltip tiếng Việt) + bảng `Đầu sách mượn nhiều nhất`.
  4. **Tiêu chí nghiệm thu:** Khớp Figma `03`, 100% tiếng Việt đồng bộ, không dùng bar chart.

#### BH-14 — `[UI] Xây dựng component Badge (6 màu trạng thái) & Button chuẩn style BookHub`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-30` | **Due:** `2027-01-01`
- **Description:**
  1. **Mục tiêu:** Tạo 2 component `Badge` và `Button` chuẩn dùng cho mọi trang.
  2. **Tham chiếu:** Figma BookHub design tokens.
  3. **Các bước thực hiện:**
     - `Badge.tsx`: hỗ trợ 6 màu (`green`, `red`, `amber`, `blue`, `dark`, `neutral`), `whitespace-nowrap`.
     - `Button.tsx`: biến thể `primary` (`#171717`), `secondary`, `success` (`#047857`), `danger`, hỗ trợ `loading` spinner và `disabled`.
  4. **Tiêu chí nghiệm thu:** TypeScript props đầy đủ, màu sắc & bo góc khớp Figma.

#### BH-15 — `[UI] Xây dựng component Card & EmptyState (trạng thái trống dữ liệu) dùng chung`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-02` | **Due:** `2027-01-04`
- **Description:**
  1. **Mục tiêu:** Tạo thẻ `Card` chuẩn và khối `EmptyState` hiển thị khi bảng/tìm kiếm không có dữ liệu.
  2. **Tham chiếu:** Figma BookHub.
  3. **Các bước thực hiện:**
     - `Card.tsx`: nền trắng, viền `#E5E7EB`, bo góc `12px`, bóng đổ nhẹ.
     - `EmptyState.tsx`: icon Lucide mờ, tiêu đề, mô tả ngắn và slot nút hành động (ví dụ `Xóa bộ lọc`).
  4. **Tiêu chí nghiệm thu:** Nhìn sạch đẹp trên cả nền bảng và nền trang.

#### BH-16 — `[UI] Xây dựng component Modal khung chuẩn (header tối, đóng bằng ESC/backdrop) & ConfirmDialog`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-31` | **Due:** `2027-01-02`
- **Description:**
  1. **Mục tiêu:** Tạo khung Modal chuẩn BookHub cho toàn bộ 14 modals/panels.
  2. **Tham chiếu:** Figma Frames `12`–`25`.
  3. **Các bước thực hiện:**
     - `Modal.tsx`: header tối `#171717`, footer `#FAFAFA`, đóng bằng phím `ESC` hoặc click vùng tối ngoài modal.
     - `ConfirmDialog.tsx`: hộp xác nhận xóa/khóa tài khoản thay thế `window.confirm`.
  4. **Tiêu chí nghiệm thu:** Không cuộn trang nền khi mở modal; phím `ESC` đóng được ngay.

#### BH-17 — `[QA] Kiểm thử luồng Đăng nhập, Quên mật khẩu OTP & phân quyền điều hướng 2 role`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-03` | **Due:** `2027-01-05`
- **Description:**
  1. **Mục tiêu:** Xác nhận toàn bộ luồng Sprint 1–2 hoạt động ổn định trước khi sang Sprint 3.
  2. **Tham chiếu:** `BH-11`, `BH-13`.
  3. **Các bước thực hiện:**
     - Kiểm thử: login đúng/sai, ẩn/hiện mật khẩu, F5 giữ phiên, gửi OTP, đặt lại mật khẩu, `NHANVIEN` thử truy cập `/staffs`.
     - Ghi kết quả vào `docs/test-cases.md`.
  4. **Tiêu chí nghiệm thu:** Có bảng kết quả test `Pass/Fail` cho tối thiểu 10 cases.

#### BH-18 — `[UI] Xây dựng component Table chuẩn (table-fixed, header tối, căn giữa THAO TÁC)`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2026-12-31` | **Due:** `2027-01-02`
- **Description:**
  1. **Mục tiêu:** Chuẩn hóa bảng dữ liệu dùng chung cho mọi màn hình.
  2. **Tham chiếu:** Figma Frames `04`–`10`.
  3. **Các bước thực hiện:**
     - Tạo `Table.tsx` hỗ trợ `table-fixed`, cuộn ngang `overflow-x-auto`, header nền `#171717` chữ in hoa bo 2 đầu, dòng hover `#FAFAFA`.
     - Đảm bảo cột `THAO TÁC` hỗ trợ căn giữa tuyệt đối với cụm nút.
  4. **Tiêu chí nghiệm thu:** Header và body không lệch cột khi đổi dữ liệu.

#### BH-19 — `[UI] Xây dựng component Pagination dùng chung (Hiển thị X–Y / Z, nút Trước/Sau)`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-03` | **Due:** `2027-01-05`
- **Description:**
  1. **Mục tiêu:** Tạo thanh phân trang đồng nhất cho Sách, Thể loại, Độc giả, Mượn–Trả, Phiếu phạt, Nhân viên.
  2. **Tham chiếu:** `Bai_tap_nhom.pdf` (*phân trang*).
  3. **Các bước thực hiện:**
     - Props: `page`, `limit`, `total`, `totalPages`, `onPageChange`.
     - Hiển thị `"Hiển thị X–Y / Z bản ghi"`, nút `Trước`, các số trang (active `#171717`), nút `Sau`.
  4. **Tiêu chí nghiệm thu:** Disable `Trước` ở trang 1, disable `Sau` ở trang cuối; ẩn gọn khi `total = 0`.

#### BH-20 — `[UI] Tạo Skeleton Loading cho 4 thẻ KPI, 3 biểu đồ & bảng Trang chủ khi chờ API`
- **Epic:** EPIC 2: Khung giao diện BookHub & Trang chủ (UI Shell & Dashboard) | **Sprint:** SCRUM Sprint 2
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-02` | **Due:** `2027-01-05`
- **Description:**
  1. **Mục tiêu:** Tăng độ mượt UX khi đang tải dữ liệu Trang chủ và các bảng danh sách.
  2. **Tham chiếu:** Figma Frame `03`.
  3. **Các bước thực hiện:**
     - Tạo `Skeleton.tsx`, `DashboardSkeleton` và `TableSkeleton` dùng `animate-pulse` đúng kích thước thật.
  4. **Tiêu chí nghiệm thu:** Không giật bố cục khi chuyển từ loading sang dữ liệu thật.

---

### SCRUM Sprint 3 (`2027-01-06` → `2027-01-12`) — EPIC 3

#### BH-21 — `[Core/BE] API Quản lý Thể loại, Đầu sách & Cuốn sách (CRUD, Phân trang, Tìm kiếm, Transaction xóa, Nhập kho SP)`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-06` | **Due:** `2027-01-08`
- **Description:**
  1. **Mục tiêu:** Xây dựng toàn bộ REST API cho Thể loại, Đầu sách và Bản sao cuốn sách có phân trang server-side.
  2. **Tham chiếu:** `CategoryController.php`, `BookController.php` (`TimKiemDauSach`, `ThemDauSach`, `CapNhatDauSach`, `NhapKhoCuonSach`).
  3. **Các bước thực hiện:**
     - `/categories`: CRUD + đếm `SoDauSach` + phân trang + chặn xóa thể loại còn sách.
     - `/books`: CRUD + lọc `q`/`MaTheLoai`/`trangThai` + phân trang `{ data, pagination }`, `DELETE` bọc `Transaction`.
     - `/books/{id}/instances`: xem danh sách cuốn sách kèm vị trí kệ, nhập kho hàng loạt (`SoLuong`, `ViTriKe`), sửa trạng thái (`Có sẵn`/`Bảo trì`).
  4. **Tiêu chí nghiệm thu:** Lọc + phân trang chính xác; xóa an toàn; nhập kho tự cộng số lượng cuốn.

#### BH-22 — `[Core/BE] API Upload nhiều ảnh sách (finfo MIME check, tối đa 5 ảnh) & Sanitize HTML mô tả chống XSS`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-08` | **Due:** `2027-01-10`
- **Description:**
  1. **Mục tiêu:** Đáp ứng tính năng nâng cao **upload nhiều ảnh** và **lưu HTML từ Rich Text Editor an toàn**.
  2. **Tham chiếu:** `Bai_tap_nhom.pdf`, bảng `sach_hinhanh`.
  3. **Các bước thực hiện:**
     - `POST /books/{id}/images`: tối đa 5 ảnh (`jpg/jpeg/png/webp`, ≤3MB/ảnh), kiểm tra MIME thực bằng `finfo`, lưu `backend/uploads/books/`.
     - `DELETE /books/{id}/images/{imageId}` (xóa file vật lý + DB) & `PATCH .../cover` (đặt ảnh bìa).
     - Viết hàm sanitize HTML cho `MoTa` chống XSS (`<script>`, `onerror`, `javascript:`).
  4. **Tiêu chí nghiệm thu:** Upload nhiều ảnh chạy mượt; file giả mạo `.php` hoặc >3MB bị trả `400`.

#### BH-23 — `[Core/FE] Màn hình Quản lý Sách (04) & Modal Thêm/Sửa Đầu sách (12) tích hợp Rich Text Editor & Upload nhiều ảnh`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-10` | **Due:** `2027-01-12`
- **Description:**
  1. **Mục tiêu:** Dựng màn `/books` có phân trang và Modal `12` tích hợp Rich Text Editor + kéo thả nhiều ảnh.
  2. **Tham chiếu:** Figma Frames `04` & `12`; `BookList.tsx`.
  3. **Các bước thực hiện:**
     - `/books`: search debounce 500ms, lọc thể loại, bảng cột `SỐ LƯỢNG` (bỏ `Bản sao`), `[Chi tiết] [Sửa] [Xóa]`, `Pagination`.
     - Modal `12`: đủ trường + **TipTap/Quill editor** cho `Mô tả / Mục lục` + khu kéo thả nhiều ảnh (preview, chọn ảnh bìa, xóa từng ảnh).
  4. **Tiêu chí nghiệm thu:** Lưu đầu sách kèm 3 ảnh và mô tả định dạng đậm/danh sách hiển thị lại đầy đủ.

#### BH-24 — `[UI] Component Gallery xem ảnh bìa/xem trước & lightbox phóng to ảnh sách`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-09` | **Due:** `2027-01-11`
- **Description:**
  1. **Mục tiêu:** Tạo component xem bộ ảnh sách cho Modal `13` và Trang Public Catalog.
  2. **Tham chiếu:** Bảng `sach_hinhanh`.
  3. **Các bước thực hiện:**
     - Hiển thị ảnh bìa lớn + thumbnail nhỏ bên dưới, click ảnh mở lightbox phóng to (đóng bằng `ESC`).
     - Có placeholder gọn đẹp khi đầu sách chưa có ảnh.
  4. **Tiêu chí nghiệm thu:** Ảnh giữ đúng tỷ lệ (`object-cover`), đổi thumbnail mượt.

#### BH-25 — `[FE] Dựng giao diện bảng Quản lý Thể loại (05) kèm tìm kiếm & phân trang`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-07` | **Due:** `2027-01-09`
- **Description:**
  1. **Mục tiêu:** Dựng màn `/categories` dùng `Table` và `Pagination` chung.
  2. **Tham chiếu:** Figma Frame `05 - Quản lý Thể loại`.
  3. **Các bước thực hiện:**
     - Header `Quản lý Thể loại` + nút `+ Thêm thể loại` + ô tìm kiếm + bảng `Mã TL | Tên thể loại | Số đầu sách | Mô tả | THAO TÁC` (`[Sửa] [Xóa]`).
  4. **Tiêu chí nghiệm thu:** Khớp Figma `05`, `THAO TÁC` căn giữa chuẩn.

#### BH-26 — `[FE] Dựng Modal Thêm/Sửa Thể loại (14) & ConfirmDialog chặn xóa thể loại đang có sách`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-09` | **Due:** `2027-01-11`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện thao tác thêm/sửa/xóa thể loại kết nối API `BH-21`.
  2. **Tham chiếu:** Figma Frame `14 - Modal: Thêm / Sửa Thể loại`.
  3. **Các bước thực hiện:**
     - Modal `14`: `Mã thể loại` (khóa khi sửa), `Tên thể loại` (bắt buộc), `Mô tả`.
     - Khi xóa dùng `ConfirmDialog`, hiển thị toast cảnh báo rõ khi API báo thể loại đang còn sách.
  4. **Tiêu chí nghiệm thu:** CRUD cập nhật bảng ngay, thông báo lỗi/thành công rõ ràng.

#### BH-27 — `[QA] Lập bộ Test Case kiểm thử CRUD Thể loại, Đầu sách & Phân trang`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-10` | **Due:** `2027-01-11`
- **Description:**
  1. **Mục tiêu:** Kiểm thử CRUD Thể loại, Đầu sách, tìm kiếm & phân trang.
  2. **Tham chiếu:** Figma `04`, `05`, `14`.
  3. **Các bước thực hiện:**
     - Viết ~10 test cases kiểm tra thêm trùng mã, xóa thể loại còn sách, lọc kết hợp & chuyển trang.
  4. **Tiêu chí nghiệm thu:** Ghi nhận kết quả vào `docs/test-cases.md`.

#### BH-28 — `[QA] Kiểm thử Upload nhiều ảnh (file hợp lệ/sai định dạng/quá dung lượng) & Rich Text Editor`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-11` | **Due:** `2027-01-12`
- **Description:**
  1. **Mục tiêu:** Đảm bảo 2 tính năng nâng cao trọng tâm hoạt động an toàn.
  2. **Tham chiếu:** `BH-22`, `BH-23`.
  3. **Các bước thực hiện:**
     - Test tải 1 & 5 ảnh hợp lệ, thử tải 6 ảnh, thử tải file `.txt`/`.php` đổi đuôi, thử ảnh >3MB, thử chèn `<script>` vào Rich Text Editor.
  4. **Tiêu chí nghiệm thu:** File xấu bị từ chối và script không thực thi khi xem chi tiết sách.

#### BH-29 — `[FE] Dựng Modal Chi tiết Đầu sách (13): 4 ô thông số & bảng cuốn sách căn thẳng cột VỊ TRÍ KỆ`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-09` | **Due:** `2027-01-12`
- **Description:**
  1. **Mục tiêu:** Dựng modal chi tiết đầu sách với bảng cuốn sách căn thẳng cột `VỊ TRÍ KỆ`.
  2. **Tham chiếu:** Figma Frame `13 - Modal: Chi tiết Đầu sách`.
  3. **Các bước thực hiện:**
     - 4 ô thông số (`Thể loại`, `NXB`, `Năm XB`, `Còn / Tổng`), khu vực hiển thị Gallery ảnh & mô tả HTML.
     - Bảng `table-fixed`: **`MÃ CUỐN` (`w-[100px]`)**, **`VỊ TRÍ KỆ` (`flex-1`)**, **`TRẠNG THÁI` (`w-[120px] text-center`)**.
  4. **Tiêu chí nghiệm thu:** Header và dữ liệu cột `VỊ TRÍ KỆ` thẳng hàng dọc 100%.

#### BH-30 — `[UI] Component form nhỏ + Thêm cuốn (nhập kho số lượng & vị trí kệ) trong Modal 13`
- **Epic:** EPIC 3: Quản lý Kho sách & Thể loại (Books & Categories) | **Sprint:** SCRUM Sprint 3
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-10` | **Due:** `2027-01-12`
- **Description:**
  1. **Mục tiêu:** Tạo form nhập kho nhanh ngay trong chân Modal `13`.
  2. **Tham chiếu:** Figma Frame `13` (nút `+ Thêm cuốn`).
  3. **Các bước thực hiện:**
     - Khi bấm `+ Thêm cuốn`, mở dải nhập `Số lượng (> 0)` và `Vị trí kệ` (mặc định `Kệ A1 — Tầng 1`), nút `Lưu` gọi `POST /books/{id}/instances`.
  4. **Tiêu chí nghiệm thu:** Nhập xong tự cập nhật bảng cuốn sách và số `Còn / Tổng`.

---

### SCRUM Sprint 4 (`2027-01-13` → `2027-01-19`) — EPIC 4

#### BH-31 — `[Core/BE] API Độc giả (CRUD, Khóa/Mở thẻ) & API Mượn nhiều sách, Trả lẻ, Trả tất cả, Gia hạn (Stored Procedures)`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-13` | **Due:** `2027-01-15`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện toàn bộ backend API cho Độc giả và nghiệp vụ Mượn – Trả – Gia hạn dựa trên Stored Procedures.
  2. **Tham chiếu:** `ReadersController.php`, `BorrowController.php` (`ThucHienMuonNhieuSach`, `ThucHienTraSach`, `TraNhieuSach`, `GiaHanSach`).
  3. **Các bước thực hiện:**
     - `/readers`: CRUD + tìm kiếm + phân trang + khóa/mở khóa thẻ.
     - `/borrow-tickets`: lọc `TenDocGia`/`trangThai`/`TuNgay`/`DenNgay` + phân trang + `counts` 4 tab.
     - `POST` lập phiếu nhiều cuốn (chặn thẻ khóa/sách bận), `DELETE /books` trả lẻ, `POST /return` trả tất cả, `PATCH /deadline` gia hạn.
  4. **Tiêu chí nghiệm thu:** Đủ logic ràng buộc dữ liệu, trả lẻ không đóng cả phiếu.

#### BH-32 — `[Core/FE] Màn hình Mượn & Trả sách (07) & Modal Lập Phiếu mượn nhiều sách (16)`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `8` | **Start:** `2027-01-15` | **Due:** `2027-01-17`
- **Description:**
  1. **Mục tiêu:** Dựng màn `/borrow-tickets` và modal lập phiếu mượn nhiều cuốn.
  2. **Tham chiếu:** Figma Frames `07` & `16`; `BorrowList.tsx`.
  3. **Các bước thực hiện:**
     - Bảng `Mã phiếu | Độc giả | Sách mượn | Mượn → Hạn trả | Trạng thái | THAO TÁC` (`[Trả sách] [Gia hạn] [Chi tiết]` hoặc `[Chi tiết]`).
     - Modal `16`: chọn độc giả đang hoạt động, tìm & chọn nhiều cuốn `Có sẵn`, chọn ngày mượn & hạn trả.
  4. **Tiêu chí nghiệm thu:** Lập phiếu 2 cuốn tự trừ tồn kho đúng 2; `THAO TÁC` căn giữa đẹp.

#### BH-33 — `[Core/FE] Modal Chi tiết Phiếu mượn & Trả sách (17) với checklist trả lẻ từng cuốn & phí phạt dự kiến`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-17` | **Due:** `2027-01-19`
- **Description:**
  1. **Mục tiêu:** Hiện thực hóa modal chi tiết phiếu mượn đúng bản Figma `17` (`node-id=2003-2`).
  2. **Tham chiếu:** Figma Frame `17` (`node-id=2003-2`); `BorrowList.tsx`.
  3. **Các bước thực hiện:**
     - 3 ô thông số: `Ngày mượn`, `Hạn trả`, `Trễ hạn`.
     - Checklist chọn trả lẻ từng cuốn (đang chọn viền đen tick trắng, chưa chọn viền xám, đã trả làm mờ tick xanh).
     - Dải phí phạt dự kiến + chân modal `[Đóng] [Gia hạn]` bên trái, `[Trả sách đã chọn (N)] [Trả tất cả]` bên phải.
  4. **Tiêu chí nghiệm thu:** Trả lẻ cập nhật đúng từng cuốn; bấm `Gia hạn` mở Modal `25`.

#### BH-34 — `[UI] Thanh Tab lọc trạng thái phiếu mượn (Tất cả/Đang mượn/Quá hạn/Đã trả) kèm số đếm`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-14` | **Due:** `2027-01-16`
- **Description:**
  1. **Mục tiêu:** Tạo hàng tab lọc trạng thái kèm số lượng cho màn `07`.
  2. **Tham chiếu:** Figma Frame `07`.
  3. **Các bước thực hiện:**
     - Render 4 nút tab: `Tất cả (N)`, `Đang mượn (N)`, `Quá hạn (N)`, `Đã trả (N)` (active `#171717` chữ trắng).
  4. **Tiêu chí nghiệm thu:** Chuyển tab mượt, gọi callback `onChange` chính xác.

#### BH-35 — `[UI] Bộ lọc khoảng ngày (Từ ngày → Đến ngày) & nút Xóa lọc cho màn Mượn & Trả`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-16` | **Due:** `2027-01-18`
- **Description:**
  1. **Mục tiêu:** Tạo component lọc ngày gọn gàng dùng cho cả `Mượn & Trả` và `Báo cáo`.
  2. **Tham chiếu:** `BorrowList.tsx`, `ReportPage.tsx`.
  3. **Các bước thực hiện:**
     - 2 input `type="date"` (`Từ ngày`, `Đến ngày`) + nút `Xóa lọc`, chặn `Từ ngày > Đến ngày`.
  4. **Tiêu chí nghiệm thu:** Responsive không vỡ trên mobile.

#### BH-36 — `[FE] Dựng Modal Thêm/Sửa Độc giả (15) kèm validate SĐT Việt Nam (10 số) & Email`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-14` | **Due:** `2027-01-16`
- **Description:**
  1. **Mục tiêu:** Dựng modal form thêm/sửa thông tin bạn đọc sạch đẹp.
  2. **Tham chiếu:** Figma Frame `15`.
  3. **Các bước thực hiện:**
     - Đủ các trường `Mã độc giả` (khóa khi sửa), `Ngày sinh`, `Họ và tên`, `SĐT`, `Email`, `Hạn thẻ`, `Trạng thái`, `Địa chỉ`.
     - Validate SĐT 10 số (`/^0\d{9}$/`), email hợp lệ.
  4. **Tiêu chí nghiệm thu:** Lỗi hiện rõ dưới field; lưu xong reload bảng Độc giả.

#### BH-37 — `[FE] Dựng giao diện bảng Quản lý Độc giả (06) kèm tìm kiếm, phân trang & nút Khóa/Mở thẻ`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-14` | **Due:** `2027-01-16`
- **Description:**
  1. **Mục tiêu:** Dựng trang `/readers` kết nối API `BH-31`.
  2. **Tham chiếu:** Figma Frame `06`; `ReaderList.tsx`.
  3. **Các bước thực hiện:**
     - Thanh tìm kiếm + nút `+ Thêm độc giả` + bảng `Mã ĐG | Họ tên | SĐT | Hạn thẻ | Trạng thái | THAO TÁC` (`[Sửa] [Khóa/Mở]`) + `Pagination`.
  4. **Tiêu chí nghiệm thu:** Badge màu chuẩn (`Hoạt động`, `Đang trễ hạn`, `Hết hạn thẻ`); dùng `ConfirmDialog` khi khóa.

#### BH-38 — `[QA] Kiểm thử luồng Mượn nhiều cuốn, Trả lẻ từng cuốn, Trả tất cả, Gia hạn & thẻ bị khóa`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-17` | **Due:** `2027-01-19`
- **Description:**
  1. **Mục tiêu:** Đảm bảo không phát sinh lỗi logic mượn/trả/gia hạn.
  2. **Tham chiếu:** `BH-31`, `BH-32`, `BH-33`, `BH-40`.
  3. **Các bước thực hiện:**
     - Test mượn thẻ khóa, mượn 3 cuốn, trả lẻ 1 cuốn, trả hết 2 cuốn còn lại, gia hạn +7/+14 ngày, gia hạn lùi ngày.
  4. **Tiêu chí nghiệm thu:** Ghi kết quả vào `docs/test-cases.md` mục Sprint 4.

#### BH-39 — `[UI] Component SelectedBookChips (gỡ cuốn bằng x) & cảnh báo ngày quá hạn trên bảng 07`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-16` | **Due:** `2027-01-18`
- **Description:**
  1. **Mục tiêu:** Hiển thị trực quan danh sách cuốn đang chọn mượn và hạn trả quá hạn.
  2. **Tham chiếu:** Figma Frames `07` & `16`.
  3. **Các bước thực hiện:**
     - `SelectedBookChips`: hiện chip xanh (`CS-003 • Clean Code ×`), đếm `2/3 cuốn`.
     - Helper tô đỏ ngày hạn trả nếu đã quá hạn và hiển thị `(Trễ X ngày)`.
  4. **Tiêu chí nghiệm thu:** Gỡ chip mượt, chọn lại được cuốn vừa gỡ.

#### BH-40 — `[FE] Dựng Modal Gia hạn Phiếu mượn (25) với các pill gia hạn nhanh +7/+14 ngày & date picker`
- **Epic:** EPIC 4: Quản lý Độc giả & Luồng Mượn – Trả sách (Readers & Borrowing) | **Sprint:** SCRUM Sprint 4
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-16` | **Due:** `2027-01-19`
- **Description:**
  1. **Mục tiêu:** Hiện thực hóa modal gia hạn hạn trả đúng bản Figma `25` (`node-id=2003-74`).
  2. **Tham chiếu:** Figma Frame `25` (`node-id=2003-74`).
  3. **Các bước thực hiện:**
     - Header tối có icon đồng hồ + thẻ tóm tắt PM/độc giả/sách đang mượn.
     - 2 ô khóa icon ổ khóa (`Ngày mượn`, `Hạn trả hiện tại`).
     - 3 pill `+ 7 ngày`, `+ 14 ngày`, `Tùy chọn` tự động cộng ngày vào ô `Ngày trả mới` (`type="date"`), ô `Lý do gia hạn`, nút `[Hủy] [Xác nhận gia hạn]`.
  4. **Tiêu chí nghiệm thu:** Tính ngày chính xác, mở được từ bảng `07` và Modal `17`.

---

### SCRUM Sprint 5 (`2027-01-20` → `2027-01-26`) — EPIC 5

#### BH-41 — `[Core/BE] API Quản lý Phiếu phạt (Lập, Lọc, Phân trang, Thanh toán SP) & API Báo cáo (SP, Views, Phantom Read Demo)`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-20` | **Due:** `2027-01-22`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện backend Phiếu phạt và giữ nguyên toàn bộ Báo cáo nâng cao từ source cũ.
  2. **Tham chiếu:** `FinesController.php`, `ReportController.php` (`sp_ThanhToanTienPhat`, `sp_ThongKe*`, `exportPhantomDemo`).
  3. **Các bước thực hiện:**
     - `/fines`: lọc + phân trang + `totalUnpaid`, `POST` lập phiếu phạt, `GET/{id}` biên nhận, `PATCH pay` lấy `MaNV` từ JWT.
     - `/reports`: giữ đủ 5 endpoint (kể cả `READ COMMITTED` Phantom Read Demo) + bổ sung lượt mượn 12 tháng & tổng tiền phạt đã thu.
  4. **Tiêu chí nghiệm thu:** Chặn thu lặp phiếu đã đóng; báo cáo khớp số liệu DB.

#### BH-42 — `[Core/BE+FE] API Xuất báo cáo CSV/Excel (UTF-8 BOM) & màn Quản lý Phiếu phạt (08) + Modal Lập phiếu phạt (18)`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-22` | **Due:** `2027-01-24`
- **Description:**
  1. **Mục tiêu:** Bổ sung xuất CSV/Excel tiếng Việt chuẩn & dựng màn Phiếu phạt + modal lập phiếu.
  2. **Tham chiếu:** Figma Frames `08` & `18`; `FineList.tsx`.
  3. **Các bước thực hiện:**
     - `GET /reports/export?type=csv|json&scope=...` kèm header attachment và UTF-8 BOM (`\xEF\xBB\xBF`).
     - Màn `/fines`: bảng cột `Số tiền` căn phải mono, `THAO TÁC` căn giữa (`[Thu tiền] [Chi tiết]` / `[Biên nhận]`).
     - Modal `18`: chọn `Mã PM` tự điền `Độc giả` & gợi ý tiền phạt trễ hạn.
  4. **Tiêu chí nghiệm thu:** Mở file CSV trên Excel đúng dấu tiếng Việt; lập phiếu mới hiện ngay đầu bảng.

#### BH-43 — `[Core/FE] Màn hình Báo cáo & Thống kê (09): 3 KPI, Biểu đồ đường cả năm (T1–T12), Lọc ngày & Xuất file`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-24` | **Due:** `2027-01-26`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện màn `/reports` trực quan với biểu đồ đường cả năm và xuất đa định dạng.
  2. **Tham chiếu:** Figma Frame `09`; `ReportPage.tsx`.
  3. **Các bước thực hiện:**
     - 3 KPI cards ngang + lọc `Từ ngày → Đến ngày` + dropdown `Xuất Excel / PDF / JSON`.
     - Biểu đồ đường Recharts cả năm (`T1 → T12`, màu `#43A047`).
     - Tích hợp bảng `Tỷ lệ khai thác` (`BH-49`) và các tab phụ (`BH-46`).
  4. **Tiêu chí nghiệm thu:** Đổi ngày cập nhật biểu đồ & bảng; tải được cả 3 định dạng báo cáo.

#### BH-44 — `[FE] Dựng Modal Chi tiết & Biên nhận Phiếu phạt (19) kèm nút xác nhận đã thu`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-21` | **Due:** `2027-01-23`
- **Description:**
  1. **Mục tiêu:** Dựng modal biên nhận phiếu phạt chuẩn Figma `19`.
  2. **Tham chiếu:** Figma Frame `19`.
  3. **Các bước thực hiện:**
     - Hiển thị từng cặp thông tin: `Độc giả`, `Phiếu mượn liên quan`, `Lý do vi phạm`, `Tổng tiền phạt`, `Trạng thái`.
     - Chân modal: `[In biên nhận]` và `[Xác nhận đã thu]` (chỉ hiện khi `Chưa đóng`).
  4. **Tiêu chí nghiệm thu:** Thu xong đổi ngay sang badge `Đã đóng`.

#### BH-45 — `[UI] Thanh lọc Phiếu phạt (Mã ĐG, Mã PM, Trạng thái) & thẻ hiển thị Tổng tiền chưa thu`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-23` | **Due:** `2027-01-25`
- **Description:**
  1. **Mục tiêu:** Tạo khu vực lọc nhanh và thẻ tổng hợp nợ phạt cho màn `08`.
  2. **Tham chiếu:** Figma Frame `08`; `FineList.tsx`.
  3. **Các bước thực hiện:**
     - 2 ô tìm (`Mã độc giả`, `Mã phiếu mượn`), dropdown `Trạng thái`, nút `Tìm kiếm`.
     - Dải cảnh báo nhỏ hiển thị `Tổng chưa thanh toán: ... đ` màu đỏ nhạt khi `> 0`.
  4. **Tiêu chí nghiệm thu:** Lọc đúng kết quả, ẩn dải cảnh báo khi không còn phiếu chưa thu.

#### BH-46 — `[UI] Tab chuyển bảng dữ liệu phụ (Sách đang mượn / Phiếu quá hạn) trên màn Báo cáo`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-23` | **Due:** `2027-01-25`
- **Description:**
  1. **Mục tiêu:** Tổ chức gọn dữ liệu phụ trên màn Báo cáo bằng tab.
  2. **Tham chiếu:** `ReportPage.tsx`.
  3. **Các bước thực hiện:**
     - 3 tab: `Theo thể loại`, `Sách đang mượn`, `Phiếu quá hạn`.
     - Khi bảng trống dùng `EmptyState` chung.
  4. **Tiêu chí nghiệm thu:** Chuyển tab mượt, không reload lại cả trang.

#### BH-47 — `[QA] Kiểm thử tính tiền phạt trễ hạn, chặn thu lặp & đối chiếu số liệu Báo cáo với MySQL`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-25` | **Due:** `2027-01-26`
- **Description:**
  1. **Mục tiêu:** Đối chiếu chính xác số liệu tiền phạt & báo cáo giữa UI và database.
  2. **Tham chiếu:** Figma `08`, `09`, `18`, `19`.
  3. **Các bước thực hiện:**
     - Test lập phiếu, thu 1 lần, thử thu lặp, xuất CSV mở bằng Excel, so khớp `COUNT`/`SUM` với SQL trực tiếp.
  4. **Tiêu chí nghiệm thu:** Cập nhật `docs/test-cases.md` mục Sprint 5.

#### BH-48 — `[FE] Viết tiện ích format.ts dùng chung (formatVND, formatDateVN, formatPercent)`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-21` | **Due:** `2027-01-22`
- **Description:**
  1. **Mục tiêu:** Thống nhất định dạng tiền tệ, ngày giờ và phần trăm toàn hệ thống.
  2. **Tham chiếu:** Các màn `03`, `07`, `08`, `09`, `17`, `19`.
  3. **Các bước thực hiện:**
     - Tạo `frontend/src/utils/format.ts`: `formatVND(30000)` → `"30,000 đ"`, `formatDateVN("2026-12-21")` → `"21/12/2026"`, `formatPercent(23.33)` → `"23.3%"`.
  4. **Tiêu chí nghiệm thu:** Xử lý an toàn `null`/`undefined`/chuỗi rỗng trả `"—"`.

#### BH-49 — `[UI] Dựng bảng Tỷ lệ khai thác theo thể loại (badge % khai thác) cho màn Báo cáo (09)`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-23` | **Due:** `2027-01-25`
- **Description:**
  1. **Mục tiêu:** Dựng bảng thống kê thể loại đúng thiết kế Figma `09`.
  2. **Tham chiếu:** Figma Frame `09`.
  3. **Các bước thực hiện:**
     - Bảng `table-fixed`: `Thể loại | Tổng đầu sách | Đang mượn | Tỷ lệ khai thác` (dùng `Badge` xanh/vàng).
  4. **Tiêu chí nghiệm thu:** Số liệu mono căn giữa sạch đẹp.

#### BH-50 — `[UI] Tạo mẫu in biên nhận thu phạt & báo cáo PDF sạch bằng CSS @media print`
- **Epic:** EPIC 5: Quản lý Phiếu phạt & Báo cáo Thống kê (Fines & Reports) | **Sprint:** SCRUM Sprint 5
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-23` | **Due:** `2027-01-26`
- **Description:**
  1. **Mục tiêu:** Đảm bảo in biên nhận & xuất PDF đẹp không dính sidebar/topbar.
  2. **Tham chiếu:** Modal `19`, Trang `09`.
  3. **Các bước thực hiện:**
     - Thêm quy tắc `@media print` trong `index.css` ẩn thành phần điều hướng, chỉ hiển thị khung in có logo BookHub và thông tin rõ nét trên A4/A5.
  4. **Tiêu chí nghiệm thu:** Print Preview sạch đẹp, không cắt đôi bảng.

---

### SCRUM Sprint 6 (`2027-01-27` → `2027-02-02`) — EPIC 6

#### BH-51 — `[Core/BE] API Quản trị Nhân sự (Admin cấp TK + gửi Email, Phân quyền, Khóa) & API Hồ sơ cá nhân (khóa MaNV/VaiTro)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-27` | **Due:** `2027-01-29`
- **Description:**
  1. **Mục tiêu:** Triển khai mô hình **Admin cấp tài khoản nội bộ** và API hồ sơ cá nhân an toàn.
  2. **Tham chiếu:** `StaffsController.php`; Figma `10`, `11`, `20`, `23`, `24`.
  3. **Các bước thực hiện:**
     - `/staffs` (chỉ `ADMIN`): tạo nhân viên (hash MK tạm + tùy chọn gửi email PHPMailer), sửa thông tin/vai trò/trạng thái, khóa mềm.
     - `/profile` (`ADMIN`/`NHANVIEN`): `GET` (3 KPI + 10 hoạt động gần đây), `PATCH` (chỉ sửa `HoTen/Email/SDT/DiaChi`, **khóa cứng `MaNV/vaitro/TrangThai`**).
  4. **Tiêu chí nghiệm thu:** `NHANVIEN` không gọi được `/staffs` và không tự nâng quyền được.

#### BH-52 — `[Core/FE] Màn hình Hồ sơ & Nhân sự Admin (10), Modal Cấp tài khoản (20) & Phân quyền Nhân viên (24)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-29` | **Due:** `2027-01-31`
- **Description:**
  1. **Mục tiêu:** Dựng màn quản trị hợp nhất cho Admin đúng Figma `10`, `20`, `24`.
  2. **Tham chiếu:** Figma Frames `10`, `20`, `24` (`node-id=18-225`).
  3. **Các bước thực hiện:**
     - Màn `/staffs`: 2 cột (trái `VerticalProfileCard`, phải bảng Nhân viên: bản thân `[Sửa]`, người khác `[Phân quyền] [Sửa] [Khóa]`).
     - Modal `20` (`+ Thêm nhân viên`): mật khẩu tạm có nút mắt + checkbox **`Gửi thông tin đăng nhập qua Email`**.
     - Modal `24` (`Chỉnh sửa & Phân quyền`): dropdown `Vai trò` & `Trạng thái tài khoản`.
  4. **Tiêu chí nghiệm thu:** Hồ sơ dọc mạch lạc; cấp/phân quyền/khóa cập nhật ngay.

#### BH-53 — `[Core/FS] API & UI Panel Tìm kiếm nhanh (21, Ctrl+K) & Panel Thông báo cảnh báo (22, không badge đỏ)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-01-31` | **Due:** `2027-02-02`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện full-stack 2 panel toàn cục trên Topbar đúng bản thiết kế mới nhất.
  2. **Tham chiếu:** Figma Frame `21` (`node-id=18-2`) & Frame `22` (`node-id=18-99`).
  3. **Các bước thực hiện:**
     - BE: `GET /search?q=...&type=...` (gộp Sách/Độc giả/PM + counts), `GET /notifications`, `PATCH /notifications/read-all`.
     - FE Panel `21`: mở từ Topbar / `Ctrl+K`, header tối rõ ràng, input viền đen + nút `×` + nút **`Tìm kiếm`**, tab lọc có số đếm, click kết quả mở chi tiết.
     - FE Panel `22`: header tối **không có badge đỏ `3 chưa đọc`**, có `Đánh dấu đã đọc`, tab lọc trung tính (`Tất cả/Chưa đọc/Quá hạn/Kho sách`), nút `Đóng`.
  4. **Tiêu chí nghiệm thu:** Tìm kiếm nhanh lọc realtime rõ nét; Thông báo không còn nhãn đỏ đếm số lượng.

#### BH-54 — `[UI] Thẻ thông tin cá nhân dạng dọc (VerticalProfileCard) dùng chung cho màn Admin (10) & Nhân viên (11)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-28` | **Due:** `2027-01-30`
- **Description:**
  1. **Mục tiêu:** Tạo component thẻ hồ sơ dọc khoa học tái sử dụng cho cả Admin và Nhân viên.
  2. **Tham chiếu:** Figma Frames `10` & `11`.
  3. **Các bước thực hiện:**
     - Avatar viết tắt nền `#171717`, tên đậm, badge role, chấm xanh `Đang hoạt động`.
     - Các dòng xếp dọc `Mã nhân viên`, `Email`, `Số điện thoại`, `Ngày tham gia` + 2 nút `Chỉnh sửa thông tin` & `Đổi mật khẩu`.
  4. **Tiêu chí nghiệm thu:** Trình bày dọc sạch đẹp (không trải ngang).

#### BH-55 — `[FE] Dựng Modal Chỉnh sửa thông tin cá nhân (23) dùng chung Admin/Nhân viên (khóa MaNV/VaiTro)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-29` | **Due:** `2027-02-01`
- **Description:**
  1. **Mục tiêu:** Dựng modal sửa thông tin cá nhân đúng Figma `23` (`node-id=18-150`).
  2. **Tham chiếu:** Figma Frame `23` (`node-id=18-150`).
  3. **Các bước thực hiện:**
     - Thẻ tóm tắt tài khoản ở đầu; khóa chỉ đọc icon ổ khóa cho `Mã NV`, `Vai trò`, `Ngày tham gia`, `Trạng thái`.
     - Cho sửa `Họ tên`, `Email`, `SĐT`, `Địa chỉ`; submit cập nhật lại `useAuthStore`.
  4. **Tiêu chí nghiệm thu:** Đổi tên cập nhật Sidebar ngay không cần F5; không sửa được ô khóa.

#### BH-56 — `[UI] Kiểm tra trạng thái rỗng & phím tắt ESC/Enter cho Panel Tìm kiếm nhanh (21) & Thông báo (22)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-01` | **Due:** `2027-02-02`
- **Description:**
  1. **Mục tiêu:** Tinh chỉnh trải nghiệm bàn phím và empty state cho 2 panel.
  2. **Tham chiếu:** Figma Frames `21` & `22`.
  3. **Các bước thực hiện:**
     - Hiển thị thông báo sạch khi tìm kiếm không có kết quả hoặc lọc thông báo trống.
     - Đảm bảo nhấn `ESC` đóng panel và nhấn `Enter` kích hoạt tìm kiếm ngay.
  4. **Tiêu chí nghiệm thu:** Phản hồi mượt bằng cả chuột và bàn phím.

#### BH-57 — `[QA] Kiểm thử bảo mật phân quyền (Admin vs Nhân viên, TK bị khóa, chống tự nâng quyền)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-01` | **Due:** `2027-02-02`
- **Description:**
  1. **Mục tiêu:** Kiểm tra chặt chẽ các kịch bản bảo mật tài khoản Sprint 6.
  2. **Tham chiếu:** `BH-51`, `BH-52`, `BH-53`.
  3. **Các bước thực hiện:**
     - Thử đăng nhập tài khoản vừa bị khóa; thử dùng token `NHANVIEN` gọi `/staffs`; thử gửi `vaitro: ADMIN` vào `PATCH /profile`; xác nhận Thông báo không có nhãn đỏ.
  4. **Tiêu chí nghiệm thu:** Ghi kết quả vào `docs/test-cases.md` mục Sprint 6.

#### BH-58 — `[FE] Dựng 3 thẻ KPI công việc cá nhân cho màn Hồ sơ Nhân viên (11)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-29` | **Due:** `2027-01-30`
- **Description:**
  1. **Mục tiêu:** Dựng hàng 3 thẻ thống kê bên phải màn Hồ sơ Nhân viên.
  2. **Tham chiếu:** Figma Frame `11`.
  3. **Các bước thực hiện:**
     - 3 card: `Phiếu mượn đã lập`, `Phiếu trả đã xử lý`, `Tiền phạt đã thu` (icon hộp tối `#171717`, số mono lớn).
  4. **Tiêu chí nghiệm thu:** Đồng bộ kiểu dáng với KPI Trang chủ (`03`).

#### BH-59 — `[FE] Dựng bảng Hoạt động gần đây cho màn Hồ sơ Nhân viên (11)`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-31` | **Due:** `2027-02-01`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện bảng lịch sử công việc gần đây của nhân viên.
  2. **Tham chiếu:** Figma Frame `11`.
  3. **Các bước thực hiện:**
     - Bảng `table-fixed`: `Hoạt động | Mã phiếu (mono) | Thời gian (căn phải)` nối dữ liệu từ `GET /profile`.
  4. **Tiêu chí nghiệm thu:** Khớp Figma `11`, không tràn chữ.

#### BH-60 — `[FE] Dựng Modal Đổi mật khẩu (20b) với 3 ô ẩn/hiện mật khẩu & validate độ mạnh`
- **Epic:** EPIC 6: Hồ sơ, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | **Sprint:** SCRUM Sprint 6
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-01-30` | **Due:** `2027-02-01`
- **Description:**
  1. **Mục tiêu:** Dựng modal đổi mật khẩu dùng chung cho Admin và Nhân viên.
  2. **Tham chiếu:** Figma Frame `20` (Đổi mật khẩu); `PasswordInput` (`BH-05`).
  3. **Các bước thực hiện:**
     - 3 ô `PasswordInput`: `Mật khẩu hiện tại`, `Mật khẩu mới`, `Xác nhận mật khẩu mới`.
     - Validate ≥6 ký tự, khác mật khẩu cũ, khớp xác nhận rồi gọi `PATCH /auth/change-password`.
  4. **Tiêu chí nghiệm thu:** Báo lỗi rõ khi sai mật khẩu cũ hoặc xác nhận không khớp.

---

### SCRUM Sprint 7 (`2027-02-03` → `2027-02-09`) — EPIC 7

#### BH-61 — `[Core/FS] Xây dựng API công khai chỉ đọc & Trang tra cứu sách Độc giả (Public Catalog)`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-02-03` | **Due:** `2027-02-05`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện trang người dùng công khai cho Độc giả đáp ứng đầy đủ yêu cầu *"có trang người dùng và trang quản trị Admin"* trong `Bai_tap_nhom.pdf`.
  2. **Tham chiếu:** `Bai_tap_nhom.pdf`, Design System BookHub, `BH-24`.
  3. **Các bước thực hiện:**
     - BE: `GET /public/books`, `GET /public/books/{id}`, `GET /public/categories` (không cần JWT, chỉ đọc, không lộ dữ liệu nội bộ).
     - FE: Route `/catalog` (Header BookHub + nút `Đăng nhập quản trị`, tìm kiếm, lọc thể loại, lưới card sách, modal chi tiết kèm Gallery ảnh, mô tả & vị trí kệ).
  4. **Tiêu chí nghiệm thu:** Khách chưa đăng nhập tra cứu mượt tình trạng còn/hết & vị trí kệ trên mọi thiết bị.

#### BH-62 — `[Core/DevOps] Kiểm tra bảo mật (SQLi/XSS/CORS), tối ưu Index/Build, đóng gói Docker, Deploy demo & tag v1.0.0`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Phát Tài` | **Priority:** High | **Story Points:** `7` | **Start:** `2027-02-05` | **Due:** `2027-02-08`
- **Description:**
  1. **Mục tiêu:** Chốt chất lượng kỹ thuật, bảo mật, đóng gói Docker và triển khai bản demo cuối kỳ.
  2. **Tham chiếu:** Toàn bộ `backend/`, `frontend/`, `docker-compose.yml`.
  3. **Các bước thực hiện:**
     - Rà SQL Prepared Statements, XSS sanitization, CORS, `.env`; thêm index MySQL cho cột hay lọc.
     - Đảm bảo `npm run build` (`tsc -b && vite build`) exit `0`; test `docker-compose up --build` sạch.
     - Deploy demo online (nếu có) và gắn release tag `v1.0.0` trên GitHub.
  4. **Tiêu chí nghiệm thu:** Bản build production sạch lỗi; link demo / Docker chạy ổn định.

#### BH-63 — `[UI] Kiểm tra & tinh chỉnh Responsive Mobile/Tablet (390px, 768px) toàn bộ màn hình & modal`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `drikisipi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-04` | **Due:** `2027-02-06`
- **Description:**
  1. **Mục tiêu:** Đảm bảo không vỡ giao diện trên điện thoại và máy tính bảng.
  2. **Tham chiếu:** Chrome DevTools (`390px`, `768px`, `1440px`).
  3. **Các bước thực hiện:**
     - Kiểm tra lần lượt 11 màn hình + Public Catalog + các modal `12`–`25`, sửa các chỗ tràn chữ/nút quá sát.
  4. **Tiêu chí nghiệm thu:** Không tràn ngang ngoài container bảng có scroll.

#### BH-64 — `[UI] Rà soát đồng bộ tiếng Việt, căn giữa THAO TÁC, icon SVG & thông báo Toast toàn app`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `nguyendi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-05` | **Due:** `2027-02-07`
- **Description:**
  1. **Mục tiêu:** Chăm chút lần cuối độ đồng bộ giao diện toàn dự án.
  2. **Tham chiếu:** Checklist UI BookHub.
  3. **Các bước thực hiện:**
     - Rà không sót chữ tiếng Anh lẫn (`Dashboard`, `Pages`, `Submit`, `Cancel`), không emoji, cột `THAO TÁC` căn giữa mọi bảng, `VỊ TRÍ KỆ` thẳng hàng, `Thông báo` không badge đỏ.
  4. **Tiêu chí nghiệm thu:** Toàn app nhất quán tiếng Việt & icon Lucide đơn sắc.

#### BH-65 — `[QA] Tổng hợp bảng 40+ Test Case nghiệm thu cuối kỳ (docs/test-cases.md)`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-05` | **Due:** `2027-02-07`
- **Description:**
  1. **Mục tiêu:** Gộp và chuẩn hóa toàn bộ test cases của dự án vào 1 tài liệu duy nhất.
  2. **Tham chiếu:** `docs/test-cases.md` từ các Sprint 2–6.
  3. **Các bước thực hiện:**
     - Hoàn thiện đủ 40+ test cases có đủ cột: `ID`, `Module`, `Bước thực hiện`, `Kết quả mong đợi`, `Thực tế`, `Trạng thái`.
  4. **Tiêu chí nghiệm thu:** Đủ 100% luồng chức năng cốt lõi và phân quyền.

#### BH-66 — `[QA] Chạy Regression Test toàn bộ luồng chính sau deploy & xác nhận 0 lỗi nghiêm trọng`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Thanh Chi` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-07` | **Due:** `2027-02-08`
- **Description:**
  1. **Mục tiêu:** Kiểm tra hồi quy lần cuối trước buổi thuyết trình.
  2. **Tham chiếu:** Bản deploy / Docker (`BH-62`) & `docs/test-cases.md`.
  3. **Các bước thực hiện:**
     - Chạy lại các luồng chính từ đầu tới cuối, chụp bằng chứng nếu phát sinh bug để sửa kịp.
  4. **Tiêu chí nghiệm thu:** 100% luồng chính `Pass`, 0 bug mức High/Critical.

#### BH-67 — `[Docs] Chụp bộ ảnh giao diện thực tế vào docs/images/ & cập nhật README.md, MSSV 6 thành viên`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Triệu Trần Đình` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-06` | **Due:** `2027-02-08`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện trang GitHub ấn tượng cho người chấm điểm.
  2. **Tham chiếu:** `README.md`.
  3. **Các bước thực hiện:**
     - Chụp 5–8 ảnh giao diện thật lưu vào `docs/images/`, chèn vào `README.md`, điền đủ MSSV/vai trò 6 thành viên, link demo và cập nhật tiến độ `100%`.
  4. **Tiêu chí nghiệm thu:** `README.md` hiển thị đầy đủ ảnh đẹp trên GitHub.

#### BH-68 — `[Docs] Vẽ sơ đồ ERD, Use Case & bảng đánh giá đóng góp thành viên từ số liệu Jira`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-05` | **Due:** `2027-02-07`
- **Description:**
  1. **Mục tiêu:** Chuẩn bị phần phân tích thiết kế hệ thống & đánh giá thành viên theo đúng yêu cầu đề bài.
  2. **Tham chiếu:** `Bai_tap_nhom.pdf`, DB `railway` + `migration_bookhub_v2.sql`, Jira Board.
  3. **Các bước thực hiện:**
     - Xuất sơ đồ ERD sạch, Use Case 3 tác nhân (`Admin`, `Nhân viên`, `Độc giả`) và bảng phần trăm đóng góp khớp Jira (`Phát Tài 75%`, 5 thành viên `25%`).
  4. **Tiêu chí nghiệm thu:** Hình nét, dễ đọc khi đưa lên Slide.

#### BH-69 — `[Docs] Biên soạn Slide báo cáo thuyết trình cuối kỳ (.pptx/.pdf) theo tiêu chí đề bài`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-07` | **Due:** `2027-02-08`
- **Description:**
  1. **Mục tiêu:** Hoàn thiện slide báo cáo trực quan, đúng thang điểm (`Slide 1đ`).
  2. **Tham chiếu:** `Bai_tap_nhom.pdf`, `BH-67`, `BH-68`.
  3. **Các bước thực hiện:**
     - Thiết kế 15–18 slides: Bối cảnh → Kiến trúc → Phân quyền → ERD & kỹ thuật MySQL nâng cao → Demo UI BookHub → Kết quả QA → Đánh giá 6 thành viên → Hướng phát triển. Xuất `.pptx` & `.pdf` vào `docs/final-report/`.
  4. **Tiêu chí nghiệm thu:** Đủ tất cả mục yêu cầu, bố cục thoáng đẹp.

#### BH-70 — `[Docs] Viết kịch bản thuyết trình 10–12 phút & kiểm tra gói nộp bài cuối kỳ (Source + Slide + Link)`
- **Epic:** EPIC 7: Tra cứu Độc giả, Kiểm thử & Hoàn thiện Đồ án (QA & Release) | **Sprint:** SCRUM Sprint 7
- **Assignee:** `Trung Dương Văn Quốc` | **Priority:** Low | **Story Points:** `1` | **Start:** `2027-02-08` | **Due:** `2027-02-09`
- **Description:**
  1. **Mục tiêu:** Đảm bảo buổi thuyết trình trôi chảy và nộp đủ toàn bộ thành phần yêu cầu.
  2. **Tham chiếu:** `Bai_tap_nhom.pdf` (*Source code, Slide .ppt/.pdf, Link deploy nếu có*).
  3. **Các bước thực hiện:**
     - Viết `docs/final-report/presentation-script.md` phân thời lượng từng phần demo & người nói.
     - Kiểm tra checklist nộp bài trước giờ deadline.
  4. **Tiêu chí nghiệm thu:** Đủ 100% file nộp, kịch bản rõ ràng vừa khung 10–12 phút.
