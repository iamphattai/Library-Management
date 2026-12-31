# Phân chia Task Jira — Dự án BookHub (7 Sprints / 56 Tasks)

- **Dự án:** BookHub — Hệ thống Quản lý Thư viện (`PHP 8.2+ / MySQL 8.0+ / React 19 + TypeScript + Tailwind CSS 4`)
- **Jira Board:** https://tranphattai141206-1797841498089.atlassian.net/jira/software/projects/SCRUM/boards/1
- **Figma UI (26 frames):** https://www.figma.com/design/xazRQmrSf9xqQEP9Rp4gaw/BookHub_UI--Copy-?node-id=0-1
- **Repo GitHub:** https://github.com/iamphattai/Library-Management.git
- **Thời gian thực hiện:** **7 Sprints** — `2026-12-23` → `2027-02-09`
- **Cấu trúc Jira:** **7 Epics (`SCRUM-4`..`SCRUM-10`)**, **56 Tasks (`SCRUM-11`, `SCRUM-81`..`SCRUM-135`)**.

---

## 1. Lộ trình 7 Sprints

| Sprint | Thời gian | Trọng tâm chính | Số Task |
| :--- | :--- | :--- | :-: |
| **SCRUM Sprint 1** | `23 Dec – 29 Dec` | Nền tảng Monorepo, Docker, CSDL `bookhub_db`, Core PHP, JWT/RBAC, Email OTP & Auth UI | 8 |
| **SCRUM Sprint 2** | `30 Dec – 5 Jan` | Design System, MainLayout, UI Components, API & Màn hình Trang chủ Dashboard & Cổng tra cứu công khai (`/catalog`) | 8 |
| **SCRUM Sprint 3** | `6 Jan – 12 Jan` | Quản lý Thể loại, Đầu sách, Upload nhiều ảnh, Rich Text Editor & Cuốn sách | 8 |
| **SCRUM Sprint 4** | `13 Jan – 19 Jan` | Quản lý Độc giả & Luồng Mượn nhiều cuốn / Trả lẻ / Trả tất cả / Gia hạn | 8 |
| **SCRUM Sprint 5** | `20 Jan – 26 Jan` | Quản lý Phiếu phạt, Biên nhận in & Báo cáo Thống kê / Xuất file | 8 |
| **SCRUM Sprint 6** | `27 Jan – 2 Feb` | Hồ sơ cá nhân, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo | 8 |
| **SCRUM Sprint 7** | `3 Feb – 9 Feb` | Deploy Production/Demo, Bảo mật, Responsive, QA & Slide báo cáo | 8 |
| **Tổng cộng** | **7 tuần** | **Toàn bộ hệ thống BookHub** | **56** |

---

## 2. Danh sách 56 Tasks theo Sprint (Đồng bộ Jira Backlog)

### SCRUM Sprint 1 (`23 Dec – 29 Dec`) — 8 Tasks
- `SCRUM-11`: `[Core/Setup] Khởi tạo Monorepo BookHub, Docker Compose (8080/5174/3308), chuẩn hóa CSDL bookhub_db & Migration v2`
- `SCRUM-81`: `[Core/BE] Xây dựng Core PHP (Router động, PDO, Response, Validator), JWT Auth (HS256), Middleware RBAC & API Login/Me`
- `SCRUM-82`: `[Core/BE] Tích hợp PHPMailer, API Quên mật khẩu Email OTP (6 số) & API Đổi mật khẩu bảo mật`
- `SCRUM-83`: `[FE] Dựng AuthLayout & màn hình Đăng nhập (01) kèm ẩn/hiện mật khẩu, validate và kết nối POST /auth/login`
- `SCRUM-84`: `[FE] Dựng màn hình Quên mật khẩu 2 bước (02 — Email OTP) kèm validate & kết nối API khôi phục mật khẩu`
- `SCRUM-85`: `[FE] Dựng Modal Đổi mật khẩu (20b) với 3 ô ẩn/hiện, validate độ mạnh & nối PATCH /auth/change-password`
- `SCRUM-86`: `[DB] Xây dựng bộ dữ liệu seed mẫu tiếng Việt sạch (database/seed_bookhub_sample.sql) cho đủ 7 module`
- `SCRUM-87`: `[Docs] Viết hướng dẫn cài đặt môi trường local (setup-guide.md) & tài liệu đặc tả API (api-spec.md)`

### SCRUM Sprint 2 (`30 Dec – 5 Jan`) — 8 Tasks
- `SCRUM-88`: `[Core/FE] Thiết lập Design System BookHub (Tailwind 4, Font, Axios Interceptor, Zustand, ProtectedRoute) & MainLayout phân quyền`
- `SCRUM-89`: `[Core/BE] Xây dựng API tổng hợp Trang chủ (/dashboard/summary): 4 KPI, chuỗi 3 biểu đồ đường & Top đầu sách`
- `SCRUM-90`: `[Core/FE] Dựng màn hình Trang chủ (03): 4 thẻ KPI, 3 Biểu đồ đường Recharts (#43A047), Skeleton & bảng Top đầu sách`
- `SCRUM-91`: `[FE] Xây dựng bộ UI Components dùng chung (Button, Badge 6 màu, Card, EmptyState, PasswordInput)`
- `SCRUM-92`: `[FE] Xây dựng khung Modal chuẩn BookHub (header tối, ESC/backdrop), ConfirmDialog & Toast thông báo`
- `SCRUM-93`: `[FE] Xây dựng Table chuẩn (table-fixed, căn giữa THAO TÁC), Pagination dùng chung & tiện ích format (VND/Date/%)`
- `SCRUM-94`: `[QA] Kiểm thử luồng Đăng nhập, Quên mật khẩu OTP, Đổi mật khẩu & phân quyền điều hướng 2 role (Admin/Nhân viên)`
- `SCRUM-135`: `[Core/FS] Xây dựng API công khai chỉ đọc (/public/*), Trang tra cứu danh mục sách cho Độc giả (/catalog) & điều hướng mặc định (/)`

### SCRUM Sprint 3 (`6 Jan – 12 Jan`) — 8 Tasks
- `SCRUM-95`: `[Core/BE] API Quản lý Thể loại, Đầu sách & Cuốn sách (CRUD, Phân trang server-side, Transaction xóa, Nhập kho SP theo kệ)`
- `SCRUM-96`: `[Core/BE] API Upload nhiều ảnh sách (finfo MIME check, tối đa 5 ảnh <=3MB) & Sanitize HTML mô tả chống XSS`
- `SCRUM-97`: `[Core/FE] Dựng màn hình Quản lý Sách (04) có lọc/phân trang & Modal Thêm/Sửa Đầu sách (12) tích hợp Rich Text Editor + Upload nhiều ảnh`
- `SCRUM-98`: `[FE] Dựng component Gallery xem ảnh bìa/thumbnail & Lightbox phóng to cho Chi tiết sách và Public Catalog`
- `SCRUM-99`: `[FE] Dựng màn hình Quản lý Thể loại (05) & Modal Thêm/Sửa Thể loại (14) kèm phân trang và chặn xóa thể loại còn sách`
- `SCRUM-100`: `[FE] Dựng Modal Chi tiết Đầu sách (13): 4 ô thông số, Gallery & bảng cuốn sách căn thẳng cột VỊ TRÍ KỆ`
- `SCRUM-101`: `[FE] Dựng form nhập kho nhanh (+ Thêm cuốn: số lượng & vị trí kệ) trong Modal 13 & nối POST /books/{id}/instances`
- `SCRUM-102`: `[QA] Kiểm thử CRUD Thể loại, Đầu sách, Phân trang, Upload nhiều ảnh (sai định dạng/quá dung lượng) & chống XSS Editor`

### SCRUM Sprint 4 (`13 Jan – 19 Jan`) — 8 Tasks
- `SCRUM-103`: `[Core/BE] API Quản lý Độc giả (CRUD, Khóa/Mở thẻ) & API Mượn nhiều sách, Trả lẻ, Trả tất cả, Gia hạn (Stored Procedures)`
- `SCRUM-104`: `[Core/FE] Dựng màn hình Mượn & Trả sách (07) với thanh Tab trạng thái, lọc khoảng ngày, cảnh báo quá hạn & phân trang`
- `SCRUM-105`: `[Core/FE] Dựng Modal Chi tiết Phiếu mượn & Trả sách (17) với checklist trả lẻ từng cuốn, phí phạt dự kiến & nút Trả tất cả`
- `SCRUM-106`: `[FE] Dựng Modal Lập Phiếu mượn nhiều sách (16) kèm tìm cuốn sẵn sàng, SelectedBookChips & nối POST /borrow-tickets`
- `SCRUM-107`: `[FE] Dựng Modal Thêm/Sửa Độc giả (15) kèm validate SĐT Việt Nam (10 số), Email, Hạn thẻ & nối API CRUD`
- `SCRUM-108`: `[FE] Dựng màn hình Quản lý Độc giả (06) kèm tìm kiếm, phân trang & ConfirmDialog Khóa/Mở thẻ bạn đọc`
- `SCRUM-109`: `[FE] Dựng Modal Gia hạn Phiếu mượn (25) với pill gia hạn nhanh +7/+14 ngày, DatePicker & nối PATCH /deadline`
- `SCRUM-110`: `[QA] Kiểm thử luồng Độc giả bị khóa thẻ, Mượn nhiều cuốn, Trả lẻ từng cuốn, Trả tất cả & Gia hạn hạn trả`

### SCRUM Sprint 5 (`20 Jan – 26 Jan`) — 8 Tasks
- `SCRUM-111`: `[Core/BE] API Quản lý Phiếu phạt (Lập, Lọc, Thanh toán SP) & API Báo cáo (SP, Views, Phantom Read Demo, Xuất CSV UTF-8 BOM)`
- `SCRUM-112`: `[Core/FE] Dựng màn hình Quản lý Phiếu phạt (08) có thanh lọc (Mã ĐG/PM/Trạng thái), phân trang & thẻ tổng tiền chưa thu`
- `SCRUM-113`: `[Core/FE] Dựng màn hình Báo cáo & Thống kê (09): 3 KPI, Biểu đồ đường cả năm (T1–T12), Lọc ngày & Xuất Excel/PDF/JSON`
- `SCRUM-114`: `[FE] Dựng Modal Chi tiết & Biên nhận Phiếu phạt (19) kèm nút Xác nhận đã thu (PATCH pay) & In biên nhận`
- `SCRUM-115`: `[FE] Dựng Modal Lập Phiếu phạt mới (18) tự điền độc giả từ Mã PM, gợi ý tiền phạt & nối POST /fines`
- `SCRUM-116`: `[FE] Dựng bảng Tỷ lệ khai thác theo thể loại & các tab bảng phụ (Sách đang mượn / Phiếu quá hạn) trên màn Báo cáo (09)`
- `SCRUM-117`: `[FE] Xây dựng mẫu in biên nhận thu phạt & báo cáo PDF sạch bằng CSS @media print (print.css)`
- `SCRUM-118`: `[QA] Kiểm thử lập/thu phiếu phạt (chặn thu lặp), xuất file CSV tiếng Việt trên Excel & đối chiếu số liệu Báo cáo với MySQL`

### SCRUM Sprint 6 (`27 Jan – 2 Feb`) — 8 Tasks
- `SCRUM-119`: `[Core/BE] API Quản trị Nhân sự (Admin cấp TK + gửi Email, Phân quyền, Khóa) & API Hồ sơ cá nhân (khóa cứng MaNV/VaiTro/TrangThai)`
- `SCRUM-120`: `[Core/BE] API Tìm kiếm nhanh gộp toàn hệ thống (/search) & API Thông báo cảnh báo quá hạn/hết kho/phiếu phạt (/notifications)`
- `SCRUM-121`: `[Core/FE] Dựng màn hình Hồ sơ & Nhân sự Admin (10 — cột THAO TÁC [Sửa]/[Khóa]) & Hồ sơ Nhân viên (11 — 3 KPI + Hoạt động gần đây)`
- `SCRUM-122`: `[FE] Dựng Modal Cấp tài khoản Nhân viên (20 — tùy chọn gửi Email) & thẻ hồ sơ dọc VerticalProfileCard dùng chung`
- `SCRUM-123`: `[FE] Dựng Modal Chỉnh sửa thông tin cá nhân (23 — khóa MaNV/VaiTro) & Modal Chỉnh sửa/Phân quyền Nhân viên (24)`
- `SCRUM-124`: `[FE] Dựng Panel Tìm kiếm nhanh (21 — Ctrl+K, ô nhập rõ, nút Tìm kiếm, tab lọc) & nối GET /search`
- `SCRUM-125`: `[FE] Dựng Panel Thông báo cảnh báo (22 — không badge đỏ header, đánh dấu đã đọc, phím ESC) & nối GET /notifications`
- `SCRUM-126`: `[QA] Kiểm thử bảo mật phân quyền (Admin vs Nhân viên, TK bị khóa, chống tự nâng quyền) & luồng Tìm kiếm/Thông báo`

### SCRUM Sprint 7 (`3 Feb – 9 Feb`) — 8 Tasks
- `SCRUM-127`: `[Core/DevOps] Triển khai (Deploy) hệ thống BookHub lên môi trường Production/Demo (Frontend, Backend API, MySQL & HTTPS)`
- `SCRUM-128`: `[Core/DevOps] Rà soát bảo mật (SQLi/XSS/CORS), tối ưu Index/Production Build, đóng gói Docker, Deploy demo & gắn tag v1.0.0`
- `SCRUM-129`: `[FE/QA] Kiểm thử & tinh chỉnh Responsive Mobile/Tablet (390px, 768px) toàn bộ 12 màn hình (gồm Public Catalog) & 14 modal`
- `SCRUM-130`: `[FE/QA] Rà soát đồng bộ tiếng Việt, căn chỉnh bảng (THAO TÁC, VỊ TRÍ KỆ), icon Lucide & kiểm thử giao diện toàn app`
- `SCRUM-131`: `[QA] Tổng hợp bảng 40+ Test Case nghiệm thu (docs/test-cases.md) & chạy Regression Test toàn hệ thống sau deploy`
- `SCRUM-132`: `[Docs] Chụp bộ ảnh giao diện thực tế (docs/images/), hoàn thiện README.md & điền đủ MSSV/vai trò 6 thành viên`
- `SCRUM-133`: `[Docs] Vẽ sơ đồ ERD, Use Case, biên soạn Báo cáo & Slide thuyết trình cuối kỳ (.pptx/.pdf)`
- `SCRUM-134`: `[Docs] Viết kịch bản thuyết trình 10–12 phút (presentation-script.md) & kiểm tra gói nộp bài cuối kỳ (Source + Slide + Link)`
