# Hướng dẫn cài đặt môi trường Local — BookHub (SCRUM-87)

Tài liệu này hướng dẫn thành viên mới cài đặt môi trường phát triển cho **BookHub** bằng **XAMPP (PHP 8.2)** hoặc **Docker**, cấu hình database `bookhub_db`, biến môi trường `.env` và xử lý lỗi xung đột cổng.

## 1. Yêu cầu hệ thống
- **PHP**: 8.2+ (khuyến nghị XAMPP PHP 8.2, bật Apache + MariaDB/MySQL)
- **Database**: MariaDB / MySQL, tên database: `bookhub_db`
- **Node.js**: bản LTS (`npm` / `pnpm` / `yarn`)
- **Docker**: Docker Desktop & Docker Compose (nếu chạy bằng container)
- **Git**

## 2. Clone dự án
```bash
git clone <repository-url> bookhub
cd bookhub
```

## 3. Cấu hình biến môi trường (`.env`)
```bash
cp .env.example .env
```

Ví dụ cấu hình mẫu (không dùng secret thật):
```env
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8080

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bookhub_db
DB_USERNAME=root
DB_PASSWORD=

JWT_SECRET=change-me-local
```

> Nếu chạy Docker với MySQL map ra cổng `3308`, đổi `DB_PORT=3308` (hoặc dùng tên service DB nếu gọi từ bên trong container).

## 4. Cài đặt bằng XAMPP (PHP 8.2)
1. Bật **Apache** và **MySQL/MariaDB** trong XAMPP Control Panel.
2. Tạo database `bookhub_db`:
   ```sql
   CREATE DATABASE IF NOT EXISTS bookhub_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
3. Import schema / seed (nếu có file SQL trong thư mục `cơ sở dữ liệu/`):
   ```bash
   mysql -u root -p bookhub_db < "cơ sở dữ liệu/schema.sql"
   ```
4. Cấu hình DocumentRoot / VirtualHost trỏ về thư mục public của backend (`phần phụ trợ/` hoặc thư mục backend tương ứng).
5. Cài dependencies và chạy frontend (Node LTS) trong thư mục `giao diện người dùng/` (nếu có `package.json` riêng):
   ```bash
   npm install
   npm run dev
   ```

## 5. Cài đặt bằng Docker
Port mặc định:
- **Backend / API / Web**: `8080`
- **Frontend (Vite dev)**: `5174`
- **MySQL / MariaDB**: `3308`

```bash
docker compose up -d --build
docker compose ps
```

## 6. Xử lý lỗi xung đột cổng
- **Cổng `8080` bị chiếm**:
  - Windows: `netstat -ano | findstr :8080` | macOS/Linux: `lsof -i :8080`
  - Đổi mapping trong `docker-compose.yml` (ví dụ `8081:8080`) hoặc đổi port Apache, cập nhật lại `APP_URL`.
- **Cổng `5174` bị chiếm**:
  - Chạy `npm run dev -- --port 5175` (hoặc sửa `server.port` trong config Vite) và kiểm tra CORS ở backend.
- **Cổng `3308` / `3306` bị chiếm**:
  - Dừng dịch vụ trùng hoặc đổi host port DB (ví dụ `3309:3306`), cập nhật `DB_PORT` trong `.env`.
  - Nếu báo `Connection refused` / `Access denied`, kiểm tra `DB_HOST` (`127.0.0.1` vs `localhost` vs tên container) và chờ DB sẵn sàng.

## 7. Checklist xác nhận hoàn tất (AC)
- [ ] Mở được giao diện local.
- [ ] Gọi được API / healthcheck.
- [ ] Kết nối được `bookhub_db` và đăng nhập thử thành công.
```
