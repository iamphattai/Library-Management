# Đặc tả REST API — BookHub

Tài liệu chuẩn hóa hợp đồng giao tiếp (API contract) giữa Frontend (`React 19`) và Backend (`PHP 8.2+` + `MySQL 8.0`) cho toàn bộ **7 module nghiệp vụ** và endpoint kiểm tra trạng thái hệ thống của **BookHub**.

---

## 1. Quy ước chung

- **Base URL (Local / Docker):** `http://localhost:8080`
- **Định dạng dữ liệu:**
  - Request/Response JSON: `Content-Type: application/json; charset=UTF-8`
  - Upload ảnh sách: `multipart/form-data`
- **Xác thực:** Bearer JWT (`HS256`) gửi qua HTTP Header:
  ```http
  Authorization: Bearer <accessToken>
  ```
- **Hệ thống phân quyền (`Role`):**
  - `ADMIN` — Quản trị viên (toàn quyền nghiệp vụ + quản trị nhân sự `/staffs`).
  - `NHANVIEN` — Nhân viên thủ thư (nghiệp vụ vận hành hằng ngày + hồ sơ cá nhân `/profile`).
  - `PUBLIC` — Không yêu cầu đăng nhập (chỉ dùng cho `/health`, luồng xác thực đầu vào và cổng tra cứu công khai chỉ đọc `/public/*`).

### 1.1. Cấu trúc JSON phản hồi chuẩn

**Thành công (dữ liệu đơn hoặc mảng không phân trang):**
```json
{
  "success": true,
  "message": "Thông báo kết quả xử lý.",
  "data": {}
}
```

**Thành công (danh sách có phân trang server-side):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

**Lỗi chuẩn:**
```json
{
  "success": false,
  "message": "Mô tả lỗi tiếng Việt rõ ràng.",
  "errors": {
    "fieldName": "Chi tiết lỗi theo trường (chỉ xuất hiện khi lỗi validate 422)."
  }
}
```

### 1.2. Bảng mã HTTP sử dụng

| Mã HTTP | Ý nghĩa | Trường hợp áp dụng |
| :---: | :--- | :--- |
| `200` | OK | Truy vấn, cập nhật, trả sách, thu phạt thành công. |
| `201` | Created | Tạo mới tài nguyên thành công (đầu sách, độc giả, phiếu mượn, phiếu phạt, nhân viên). |
| `204` | No Content | Phản hồi preflight `OPTIONS` (CORS). |
| `400` | Bad Request | Vi phạm quy tắc nghiệp vụ (mã OTP sai/hết hạn, mật khẩu hiện tại sai, sách bận, thẻ bị khóa, phiếu phạt đã thanh toán, file upload sai MIME/quá dung lượng). |
| `401` | Unauthorized | Thiếu JWT, token sai chữ ký hoặc đã hết hạn. |
| `403` | Forbidden | Không đủ quyền (`Role`) hoặc tài khoản đang ở trạng thái `TAM_KHOA`. |
| `404` | Not Found | Không tìm thấy đường dẫn API hoặc bản ghi theo mã định danh. |
| `405` | Method Not Allowed | Phương thức HTTP không được hỗ trợ cho đường dẫn yêu cầu. |
| `409` | Conflict | Xung đột dữ liệu (ví dụ: trùng mã/email/SĐT hoặc xóa thể loại đang còn đầu sách). |
| `422` | Unprocessable Entity | Dữ liệu đầu vào không hợp lệ theo quy tắc kiểm tra trường (`errors`). |
| `429` | Too Many Requests | Vượt giới hạn tần suất (ví dụ: gửi lại mã OTP trong vòng 60 giây). |
| `500` | Internal Server Error | Lỗi hệ thống, lỗi cơ sở dữ liệu hoặc lỗi gửi email SMTP. |

---

## 2. Đặc tả chi tiết Endpoint theo Module

### Kiểm tra hệ thống (`Health`) — *Đã triển khai*

| Method | Endpoint | Role | Mô tả |
| :---: | :--- | :---: | :--- |
| `GET` | `/health` | `PUBLIC` | Kiểm tra trạng thái hoạt động của BookHub API. |

---

### Module 1 — Xác thực (`Auth`) — *Đã triển khai*

> **Quy tắc bảo mật:** Khu vực quản trị **không mở đăng ký tự do**; tài khoản nội bộ do `ADMIN` trực tiếp cấp qua `/staffs`. Phiên làm việc dùng JWT stateless (client xóa token khi đăng xuất).

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `POST` | `/auth/login` | `PUBLIC` | `identifier` (`MaNV` hoặc `Email`), `password` | Xác minh `bcrypt`, chặn tài khoản `TAM_KHOA` (`403`), trả `accessToken` (`HS256`). Trả cùng thông báo `401` khi sai thông tin để chống dò tài khoản. |
| `GET` | `/auth/me` | `ADMIN`, `NHANVIEN` | *(Header JWT)* | Lấy thông tin người dùng hiện tại (luôn loại bỏ `MatKhau`, chặn `TAM_KHOA`). |
| `POST` | `/auth/forgot-password` | `PUBLIC` | `email` | Sinh mã OTP 6 chữ số, lưu hash `bcrypt` vào `password_reset_otps` (hiệu lực `10 phút`), gửi qua PHPMailer SMTP. Giới hạn gửi lại `60 giây` (`429`); trả thông báo trung tính chống lộ email. |
| `POST` | `/auth/reset-password` | `PUBLIC` | `email`, `otp`, `newPassword`, `confirmPassword` *(tùy chọn)* | Transaction + `FOR UPDATE`: xác minh OTP còn hạn & chưa dùng, cập nhật mật khẩu mới (`bcrypt`), vô hiệu hóa toàn bộ OTP cũ. |
| `PATCH` | `/auth/change-password` | `ADMIN`, `NHANVIEN` | `currentPassword`, `newPassword`, `confirmPassword` *(tùy chọn)* | Yêu cầu JWT & xác minh mật khẩu hiện tại (`400` nếu sai); mật khẩu mới tối thiểu 6 ký tự và khác mật khẩu cũ; vô hiệu hóa OTP đang chờ. |

---

### Module 2 — Trang chủ Tổng quan (`Dashboard`)

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/dashboard/summary` | `ADMIN`, `NHANVIEN` | *(tùy chọn)* `year`, `range` | Trả 4 thẻ KPI (`kpis`), chuỗi 3 biểu đồ đường (`charts.dailyBorrows`, `charts.monthlyTrend`, `charts.onTimeReturnRate`) và danh sách `topBooks` (Top đầu sách mượn nhiều nhất). |

---

### Module 3 — Thể loại, Đầu sách, Cuốn sách & Hình ảnh (`Categories` & `Books`)

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/categories` | `ADMIN`, `NHANVIEN` | `search`, `page`, `limit` | Danh sách thể loại kèm số đầu sách (`SoDauSach`) và `pagination`. |
| `POST` | `/categories` | `ADMIN`, `NHANVIEN` | `MaTheLoai`, `TenTheLoai`, `MoTa` | Gọi `CALL ThemTheLoai(?, ?, ?)` (`201`). |
| `PATCH` | `/categories/{id}` | `ADMIN`, `NHANVIEN` | `TenTheLoai`, `MoTa` | Gọi `CALL CapNhatTheLoai(?, ?, ?)`. |
| `DELETE` | `/categories/{id}` | `ADMIN`, `NHANVIEN` | — | Gọi `CALL XoaTheLoai(?)`; chặn xóa khi thể loại đang có đầu sách liên kết (`409` / `400`). |
| `GET` | `/books` | `ADMIN`, `NHANVIEN` | `search` (`TenSach`/`TacGia`), `MaTheLoai`, `status`, `page`, `limit` | Truy vấn `v_quanlysach` kèm ảnh bìa, tồn kho còn/tổng và `pagination` server-side. |
| `GET` | `/books/{id}` | `ADMIN`, `NHANVIEN` | — | Chi tiết đầu sách kèm danh sách ảnh (`HinhAnh`) và danh sách bản sao (`CuonSach`). |
| `POST` | `/books` | `ADMIN`, `NHANVIEN` | `MaDauSach`, `TenSach`, `TacGia`, `NhaXuatBan`, `NamXuatBan`, `MaTheLoai`, `MoTa` | Gọi `CALL ThemDauSach(...)`, sanitize HTML trường `MoTa` chống XSS (`201`). |
| `PATCH` | `/books/{id}` | `ADMIN`, `NHANVIEN` | `TenSach`, `TacGia`, `NhaXuatBan`, `NamXuatBan`, `MaTheLoai`, `MoTa` | Gọi `CALL CapNhatDauSach(...)` và cập nhật `NhaXuatBan`, `MoTa` (đã sanitize HTML). |
| `DELETE` | `/books/{id}` | `ADMIN`, `NHANVIEN` | — | Bọc trong `Transaction`: kiểm tra ràng buộc cuốn sách đang mượn trước khi xóa đầu sách/ảnh/bản sao. |
| `GET` | `/books/{id}/instances` | `ADMIN`, `NHANVIEN` | — | Danh sách từng cuốn vật lý (`MaCuonSach`, `ViTriKe`, `TrangThai`, `TinhTrang`). |
| `POST` | `/books/{id}/instances` | `ADMIN`, `NHANVIEN` | `SoLuong`, `ViTriKe` | Gọi `CALL NhapKhoCuonSach(?, ?)` trong `Transaction` và gán vị trí kệ cho các bản sao mới (`201`). |
| `POST` | `/books/{id}/images` | `ADMIN`, `NHANVIEN` | `multipart/form-data` (`images[]`) | Kiểm tra MIME thực bằng `finfo` (`image/jpeg`, `image/png`, `image/webp`), tối đa **5 ảnh/đầu sách**, mỗi ảnh **`<= 3MB`**; lưu vào `backend/uploads/books/` và bảng `sach_hinhanh`. |
| `PATCH` | `/books/{id}/images/{imageId}/cover` | `ADMIN`, `NHANVIEN` | — | Đặt ảnh chỉ định làm ảnh bìa (`LaAnhBia = 1`). |
| `DELETE` | `/books/{id}/images/{imageId}` | `ADMIN`, `NHANVIEN` | — | Xóa bản ghi `sach_hinhanh` và tệp ảnh tương ứng trên ổ đĩa. |

---

### Module 4 — Độc giả & Mượn–Trả sách (`Readers` & `Borrow Tickets`)

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/readers` | `ADMIN`, `NHANVIEN` | `search` (`tukhoa`), `TrangThai`, `page`, `limit` | Danh sách độc giả kèm số sách đang mượn (`SoSachDangMuon`) và `pagination`. |
| `GET` | `/readers/{id}` | `ADMIN`, `NHANVIEN` | — | Chi tiết hồ sơ bạn đọc và trạng thái thẻ. |
| `POST` | `/readers` | `ADMIN`, `NHANVIEN` | `MaDocGia`, `HoTen`, `NgaySinh`, `DiaChi`, `DienThoai`, `Email`, `HanThe` | Validate SĐT Việt Nam (10 số), Email, gọi `CALL ThemDocGia(...)` (`201`). |
| `PATCH` | `/readers/{id}` | `ADMIN`, `NHANVIEN` | `HoTen`, `NgaySinh`, `DiaChi`, `DienThoai`, `Email`, `HanThe` | Gọi `CALL CapNhatDocGia(...)` và cập nhật `Email`, `HanThe`. |
| `DELETE` | `/readers/{id}` | `ADMIN`, `NHANVIEN` | — | Khóa thẻ độc giả (`CALL KhoaTheDocGia(?)` → `TrangThai = 'Bị Khóa'`). |
| `POST` | `/readers/{id}/unlock` | `ADMIN`, `NHANVIEN` | — | Mở khóa thẻ độc giả (`CALL MoKhoaTheDocGia(?)` → `TrangThai = 'Hoạt Động'`). |
| `GET` | `/borrow-tickets` | `ADMIN`, `NHANVIEN` | `search`, `status`, `TuNgay`, `DenNgay`, `page`, `limit` | Danh sách phiếu mượn kèm số cuốn, số cuốn chưa trả, cảnh báo quá hạn và `pagination`. |
| `GET` | `/borrow-tickets/{id}` | `ADMIN`, `NHANVIEN` | — | Chi tiết phiếu mượn từ `v_phieumuonchitiet` kèm danh sách từng cuốn (`ChiTiet[]`). |
| `POST` | `/borrow-tickets` | `ADMIN`, `NHANVIEN` | `MaDocGia`, `NgayTraDuKien`, `DanhSach` (`string[]`) | Lấy `MaNV` từ JWT; gọi `CALL ThucHienMuonNhieuSach(...)` (`201`). Trigger chặn độc giả đang có sách quá hạn, mượn đủ **5 cuốn**, hoặc cuốn sách không ở trạng thái `Sẵn sàng` / `Bình Thường`. |
| `DELETE` | `/borrow-tickets/{id}` | `ADMIN`, `NHANVIEN` | — | Xóa phiếu mượn (trigger `trg_XoaPhieuMuon_HoanTonKho` tự hoàn tồn kho sách đang mượn). |
| `PATCH` | `/borrow-tickets/{id}/deadline` | `ADMIN`, `NHANVIEN` | `SoNgayThem` (hoặc `NgayTraDuKienMoi`), `LyDo` *(tùy chọn)* | Gọi `CALL GiaHanSach(?, ?)` với `FOR UPDATE`; chặn gia hạn phiếu đã `Hoàn tất` hoặc đã quá hạn. |
| `POST` | `/borrow-tickets/{id}/books` | `ADMIN`, `NHANVIEN` | `DanhSach` (`string[]`) | Bổ sung bản sao vào phiếu mượn qua `CALL ThemSachVaoPhieuMuon(?, ?)`. |
| `DELETE` | `/borrow-tickets/{id}/books` | `ADMIN`, `NHANVIEN` | `DanhSach` (`string[]`) | **Trả lẻ từng cuốn** qua `CALL ThucHienTraSach(?, ?)`; trigger tự hoàn kho và tự tạo phiếu phạt (`5.000đ/ngày`) nếu trả trễ. |
| `POST` | `/borrow-tickets/{id}/return` | `ADMIN`, `NHANVIEN` | — | **Trả tất cả** sách còn lại trên phiếu qua `CALL TraNhieuSach(?)` và chuyển phiếu sang `Hoàn tất`. |

---

### Module 5 — Phiếu phạt & Báo cáo Thống kê (`Fines` & `Reports`)

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/fines` | `ADMIN`, `NHANVIEN` | `MaDocGia`, `MaPM`, `TrangThai`, `page`, `limit` | Danh sách phiếu phạt kèm tổng tiền chưa thu (`totalUnpaid`) và `pagination`. |
| `POST` | `/fines` | `ADMIN`, `NHANVIEN` | `MaDocGia`, `MaPM` *(tùy chọn)*, `SoTien`, `LyDo` | Lập phiếu phạt thủ công; lấy `MaNV` từ JWT (`201`). |
| `PATCH` | `/fines/{id}/pay` | `ADMIN`, `NHANVIEN` | — | Lấy `MaNV` thu tiền từ JWT; gọi `CALL sp_ThanhToanTienPhat(?, ?)` với khóa dòng `FOR UPDATE`, chặn thu lặp phiếu đã đóng (`400`). |
| `GET` | `/reports/books-by-category` | `ADMIN`, `NHANVIEN` | `TenTheLoai`, `MaTheLoai` | Gọi `CALL sp_ThongKeSachTheoTheLoai(?, ?)`. |
| `GET` | `/reports/currently-borrowed` | `ADMIN`, `NHANVIEN` | — | Gọi `CALL sp_ThongKeSachDangMuon()`. |
| `GET` | `/reports/borrow-stats` | `ADMIN`, `NHANVIEN` | `TuNgay`, `DenNgay` | Gọi `CALL sp_ThongKePhieuMuonTheoThoiGian(?, ?)` / `sp_ThongKeMuonTra_TheoGiaiDoan(?, ?)`. |
| `GET` | `/reports/overdue-tickets` | `ADMIN`, `NHANVIEN` | `TuNgay`, `DenNgay` *(tùy chọn)* | Truy vấn view `quanlyphieuquahan` hoặc `CALL sp_ThongKePhieuQuaHan_TheoThoiGian(?, ?)`. |
| `GET` | `/reports/export` | `ADMIN`, `NHANVIEN` | `format=csv\|json`, `TuNgay`, `DenNgay` | Xuất báo cáo JSON hoặc CSV chuẩn dấu tiếng Việt (`UTF-8 BOM`). |
| `GET` | `/reports/export-phantom-demo` | `ADMIN`, `NHANVIEN` | — | Mô phỏng cô lập `SET TRANSACTION ISOLATION LEVEL READ COMMITTED` (trả `uiData` & `jsonData`). |

---

### Module 6 — Hồ sơ cá nhân, Quản trị Nhân sự, Tìm kiếm nhanh & Thông báo

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/profile` | `ADMIN`, `NHANVIEN` | *(Header JWT)* | Lấy hồ sơ cá nhân, 3 chỉ số KPI công việc và danh sách hoạt động gần đây của người dùng đang đăng nhập. |
| `PATCH` | `/profile` | `ADMIN`, `NHANVIEN` | `HoTen`, `Email`, `DienThoai`, `DiaChi` | **Khóa cứng** `MaNV`, `role` và `TrangThai` ở phía Backend để chống tự nâng quyền/tự mở khóa. |
| `GET` | `/staffs` | **`ADMIN`** | `search`, `TrangThai`, `role`, `page`, `limit` | Danh sách nhân sự nội bộ (từ `nhanvien` + `taikhoan` / `v_DanhSachNhanVien`). |
| `GET` | `/staffs/{id}` | **`ADMIN`** | — | Chi tiết hồ sơ nhân viên theo `MaNV`. |
| `POST` | `/staffs` | **`ADMIN`** | `MaNV`, `HoTen`, `Email`, `DienThoai`, `DiaChi`, `password`, `role`, `sendEmail` | Tạo `nhanvien` + `taikhoan` (`bcrypt`) trong `Transaction`; tùy chọn gửi thông tin đăng nhập qua Email PHPMailer (`201`). |
| `PATCH` | `/staffs/{id}` | **`ADMIN`** | `HoTen`, `Email`, `DienThoai`, `DiaChi`, `role`, `TrangThai`, `password` *(tùy chọn)* | Cập nhật thông tin, phân quyền (`ADMIN`/`NHANVIEN`) và khóa/mở khóa (`HOAT_DONG`/`TAM_KHOA`). |
| `DELETE` | `/staffs/{id}` | **`ADMIN`** | — | Khóa/ngừng kích hoạt tài khoản nhân viên (`TAM_KHOA`) hoặc xóa khi không còn ràng buộc phiếu mượn/phiếu phạt. |
| `GET` | `/search` | `ADMIN`, `NHANVIEN` | `q`, `type=all\|books\|readers\|borrow` | Tìm kiếm gộp toàn hệ thống phục vụ Panel Tìm kiếm nhanh (`Ctrl+K`). |
| `GET` | `/notifications` | `ADMIN`, `NHANVIEN` | `unreadOnly`, `limit` | Lấy cảnh báo từ bảng `thongbao` (quá hạn, hết kho, phiếu phạt). |
| `PATCH` | `/notifications/{id}/read` | `ADMIN`, `NHANVIEN` | — | Đánh dấu 1 thông báo là đã đọc (`DaDoc = 1`). |
| `PATCH` | `/notifications/read-all` | `ADMIN`, `NHANVIEN` | — | Đánh dấu toàn bộ thông báo là đã đọc. |

---

### Module 7 — Cổng tra cứu công khai cho Độc giả (`Public Catalog`)

> Chỉ phục vụ thao tác **đọc (`GET`)**, tuyệt đối không trả thông tin độc giả, nhân viên, phiếu mượn hay phiếu phạt nội bộ.

| Method | Endpoint | Role | Query / Body chính | Ghi chú nghiệp vụ |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/public/books` | `PUBLIC` | `search`, `MaTheLoai`, `status=all\|available\|out_of_stock`, `availableOnly` *(tương thích ngược)*, `sort=title_asc\|newest\|available_desc`, `page`, `limit` | Trả danh sách đầu sách công khai kèm `AnhBia`, `SoLuongCon`, `TongSoLuong`, `ViTriKe[]`, khối `summary` (`totalBooks`, `availableCopies`, `availableTitles`, `outOfStockTitles`, `totalCategories` phục vụ 3 thẻ KPI & bộ đếm bộ lọc) và `pagination`. |
| `GET` | `/public/books/{id}` | `PUBLIC` | — | Chi tiết công khai 1 đầu sách (mô tả HTML đã sanitize, ảnh, tình trạng còn/hết, vị trí kệ). |
| `GET` | `/public/categories` | `PUBLIC` | — | Danh sách thể loại sách phục vụ bộ lọc trên trang `/catalog`. |

---

## 3. JSON Request & Response mẫu

### 3.1. `GET /health` *(khớp phản hồi thực tế)*

```json
{
  "success": true,
  "message": "Hệ thống đang hoạt động bình thường.",
  "data": {
    "service": "BookHub API",
    "status": "ok",
    "timestamp": "2026-12-30T08:44:19+00:00"
  }
}
```

### 3.2. `POST /auth/login` *(khớp phản hồi thực tế)*

**Request:**
```json
{
  "identifier": "ADM001",
  "password": "********"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Đăng nhập thành công.",
  "data": {
    "accessToken": "<jwt-hs256-token>",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": 1,
      "MaNV": "ADM001",
      "HoTen": "Trần Minh Khoa",
      "Email": "admin@bookhub.edu.vn",
      "DienThoai": "0989111222",
      "DiaChi": "12 Nguyễn Huệ, Quận 1, TP.HCM",
      "NgayThamGia": "2024-08-15",
      "TrangThai": "HOAT_DONG",
      "role": "ADMIN"
    }
  }
}
```

### 3.3. `POST /auth/forgot-password` & `POST /auth/reset-password`

**Request `POST /auth/forgot-password`:**
```json
{
  "email": "admin@bookhub.edu.vn"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Nếu email tồn tại trong hệ thống, mã xác nhận OTP đã được gửi. Vui lòng kiểm tra hộp thư của bạn.",
  "data": {
    "expiresInMinutes": 10
  }
}
```

**Request `POST /auth/reset-password`:**
```json
{
  "email": "admin@bookhub.edu.vn",
  "otp": "482915",
  "newPassword": "********",
  "confirmPassword": "********"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.",
  "data": null
}
```

### 3.4. `PATCH /auth/change-password`

**Request:**
```json
{
  "currentPassword": "********",
  "newPassword": "********",
  "confirmPassword": "********"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Đổi mật khẩu thành công.",
  "data": null
}
```

### 3.5. `GET /books?page=1&limit=10&MaTheLoai=TL01`

```json
{
  "success": true,
  "data": [
    {
      "MaDauSach": "DS01",
      "TenSach": "Clean Code — Mã sạch và con đường trở thành lập trình viên giỏi",
      "TacGia": "Robert C. Martin",
      "NhaXuatBan": "NXB Dân Trí",
      "NamXuatBan": 2022,
      "MaTheLoai": "TL01",
      "TenTheLoai": "CNTT",
      "MoTa": "<p>Cuốn cẩm nang kinh điển về viết mã nguồn sạch...</p>",
      "TongSoLuong": 5,
      "SoLuongCon": 3,
      "AnhBia": "/uploads/books/clean-code-cover.webp"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 20,
    "totalPages": 2
  }
}
```

### 3.6. `POST /borrow-tickets` & `DELETE /borrow-tickets/{id}/books`

**Request `POST /borrow-tickets`:**
```json
{
  "MaDocGia": "DG101",
  "NgayTraDuKien": "2027-01-13",
  "DanhSach": ["C101", "C104"]
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Thêm phiếu mượn thành công!",
  "data": {
    "MaPM": "PM20261230154500"
  }
}
```

**Request `DELETE /borrow-tickets/PM20261230154500/books` (trả lẻ từng cuốn):**
```json
{
  "DanhSach": ["C101"]
}
```

### 3.7. `PATCH /fines/{id}/pay`

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Thanh toán tiền phạt thành công!",
  "data": {
    "MaPhieuPhat": 1,
    "TrangThai": "Đã thanh toán",
    "MaNV": "THU001",
    "NgayThanhToan": "2026-12-30 15:50:12"
  }
}
```

### 3.8. `GET /public/books?search=Clean&page=1&limit=12`

```json
{
  "success": true,
  "data": [
    {
      "MaDauSach": "DS01",
      "TenSach": "Clean Code — Mã sạch và con đường trở thành lập trình viên giỏi",
      "TacGia": "Robert C. Martin",
      "NhaXuatBan": "NXB Dân Trí",
      "NamXuatBan": 2022,
      "TenTheLoai": "CNTT",
      "MoTa": "<p>Cuốn cẩm nang kinh điển...</p>",
      "AnhBia": "/uploads/books/clean-code-cover.webp",
      "SoLuongCon": 3,
      "TongSoLuong": 5,
      "ViTriKe": ["Kệ A1 — Tầng 1"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "totalPages": 1
  }
}
```

### 3.9. Mẫu phản hồi lỗi chuẩn (`422` & `429`)

**`422 Unprocessable Entity`:**
```json
{
  "success": false,
  "message": "Vui lòng kiểm tra lại thông tin email.",
  "errors": {
    "email": "Định dạng email không hợp lệ."
  }
}
```

**`429 Too Many Requests`:**
```json
{
  "success": false,
  "message": "Vui lòng đợi 60 giây trước khi yêu cầu gửi lại mã OTP mới."
}
```
