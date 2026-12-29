# Đặc tả REST API — BookHub / Quản lý thư viện (SCRUM-87)

Tài liệu đặc tả các endpoint chính theo chuẩn REST API cho **7 module**, kèm **Method**, **URL**, **Role**, xác thực và **JSON mẫu**.

## 1. Quy ước chung
- **Base URL (Local):** `http://localhost:8080/api/v1`
- **Header chung:** `Content-Type: application/json`, `Accept: application/json`
- **Xác thực:** Bearer JWT (`Authorization: Bearer <token>`)
- **Vai trò (`Role`):** `guest` | `member` | `librarian` | `admin`

## 2. Đặc tả 7 module
1. **Auth (Xác thực)**
   - `POST /auth/login` (`guest`) — Đăng nhập.
   - `POST /auth/register` (`guest`) — Đăng ký tài khoản.
   - `POST /auth/logout` (`member`, `librarian`, `admin`) — Đăng xuất.
   - `GET /auth/me` (`member`, `librarian`, `admin`) — Thông tin người dùng hiện tại.
2. **Books (Sách)**
   - `GET /books` (`guest`, `member`, `librarian`, `admin`) — Danh sách sách.
   - `GET /books/{id}` (`guest`, `member`, `librarian`, `admin`) — Chi tiết sách.
   - `POST /books` (`librarian`, `admin`) — Thêm sách.
   - `PUT /books/{id}` (`librarian`, `admin`) — Cập nhật sách.
   - `DELETE /books/{id}` (`admin`) — Xóa sách.
3. **Categories (Danh mục)**
   - `GET /categories` (`guest`, `member`, `librarian`, `admin`) — Danh sách danh mục.
   - `POST /categories` (`librarian`, `admin`) — Tạo danh mục.
   - `DELETE /categories/{id}` (`admin`) — Xóa danh mục.
4. **Members (Độc giả / Thành viên)**
   - `GET /members` (`librarian`, `admin`) — Danh sách thành viên.
   - `GET /members/{id}` (`librarian`, `admin`) — Chi tiết thành viên.
   - `PATCH /members/{id}/status` (`admin`) — Khóa/mở tài khoản.
5. **Loans (Mượn / Trả sách)**
   - `GET /loans` (`member`, `librarian`, `admin`) — Danh sách phiếu mượn.
   - `POST /loans` (`member`, `librarian`, `admin`) — Tạo phiếu mượn.
   - `POST /loans/{id}/return` (`librarian`, `admin`) — Xác nhận trả sách.
6. **Reservations (Đặt trước)**
   - `GET /reservations` (`member`, `librarian`, `admin`) — Danh sách đặt trước.
   - `POST /reservations` (`member`) — Đặt giữ sách.
   - `DELETE /reservations/{id}` (`member`, `librarian`, `admin`) — Hủy đặt trước.
7. **Reports & Audit (Báo cáo & Thống kê)**
   - `GET /reports/summary` (`librarian`, `admin`) — Tổng quan lượt mượn/trả.
   - `GET /reports/overdue` (`librarian`, `admin`) — Danh sách quá hạn.

## 3. JSON mẫu (Request & Response)
- **Đăng nhập (`POST /auth/login`)**
  - Request: `{"email": "member@bookhub.local", "password": "********"}`
  - Response `200 OK`: `{"success": true, "data": {"access_token": "<jwt-token>", "token_type": "Bearer", "user": {"id": 1, "role": "member"}}}`
- **Tạo phiếu mượn (`POST /loans`)**
  - Request: `{"book_id": 10, "due_date": "2026-01-12"}`
  - Response `201 Created`: `{"success": true, "data": {"loan_id": 501, "status": "borrowed", "due_date": "2026-01-12"}}`

## 4. Mã lỗi chuẩn
- `400 Bad Request` — Dữ liệu không hợp lệ.
- `401 Unauthorized` — Thiếu hoặc sai token.
- `403 Forbidden` — Không đủ `Role`.
- `404 Not Found` — Không tìm thấy tài nguyên.
- `422 Unprocessable Entity` — Lỗi validate trường dữ liệu.
- `500 Internal Server Error` — Lỗi hệ thống.
