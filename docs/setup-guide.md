# Hướng dẫn cài đặt môi trường phát triển — BookHub

Tài liệu này hướng dẫn thiết lập và chạy môi trường phát triển cục bộ cho hệ thống **BookHub** (`Library-Management`) theo **Docker Compose (khuyến nghị)** hoặc **Local (XAMPP / PHP 8.2 + MySQL 8.0 + Node.js 20)**, cấu hình đúng biến môi trường `.env`, nạp dữ liệu mẫu `bookhub_db` và xử lý các lỗi thường gặp.

---

## 1. Yêu cầu môi trường

### Cách 1 — Chạy bằng Docker Compose (Khuyến nghị)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (hỗ trợ Docker Compose v2).
- [Git](https://git-scm.com/).

### Cách 2 — Chạy Local (không dùng Docker)
- **PHP `>= 8.2`** (có thể dùng XAMPP PHP 8.2), bật các extension: `pdo`, `pdo_mysql`, `mbstring`, `json`, `curl`, `fileinfo`.
- **Composer `2.x`** để cài đặt phụ thuộc Backend (`phpmailer/phpmailer`).
- **Node.js `>= 20` LTS** và **npm** để chạy Frontend Vite + React 19.
- **MySQL `>= 8.0`** (cơ sở dữ liệu `bookhub_db`, collation `utf8mb4_unicode_ci`).
- **Git**.

---

## 2. Clone mã nguồn

```bash
git clone https://github.com/iamphattai/Library-Management.git
cd Library-Management
```

---

## 3. Cấu hình biến môi trường (`.env`)

Sao chép file mẫu `.env.example` thành `.env` tại thư mục gốc của repo:

- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```

> **Bảo mật:** Tuyệt đối không commit file `.env` chứa mật khẩu cơ sở dữ liệu, khóa JWT hoặc thông tin SMTP thật lên Git.

Bảng các biến môi trường chuẩn theo `.env.example`:

| Biến môi trường | Giá trị mẫu | Mô tả |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Môi trường chạy (`development` hoặc `production`). |
| `APP_PORT` | `8080` | Cổng Backend API trên máy host (ánh xạ vào cổng `80` của Apache trong container). |
| `CORS_ORIGIN` | `http://localhost:5174` | Origin Frontend được phép gọi API (có thể khai báo nhiều origin cách nhau dấu phẩy). |
| `DB_HOST` | `localhost` | Địa chỉ MySQL khi chạy Local (trong Docker Compose tự động ghi đè thành `mysql`). |
| `DB_PORT` | `3306` | Cổng MySQL nội bộ khi chạy Local hoặc bên trong mạng Docker. |
| `DB_HOST_PORT` | `3308` | Cổng MySQL ánh xạ ra máy host khi chạy bằng Docker Compose. |
| `DB_NAME` | `bookhub_db` | Tên database của dự án. |
| `DB_USER` | `root` | Tài khoản kết nối MySQL. |
| `DB_PASSWORD` | *(để trống hoặc mật khẩu local)* | Mật khẩu MySQL (trong Docker Compose mặc định fallback là `bookhub123` nếu để trống). |
| `JWT_SECRET` | `change-me-in-local-env` | Khóa bí mật ký JWT `HS256` (bắt buộc không để trống; đổi sang chuỗi ngẫu nhiên mạnh khi deploy). |
| `JWT_EXPIRES_IN` | `86400` | Thời hạn hiệu lực JWT tính bằng giây (`86400` = 24 giờ). |
| `SMTP_HOST` | `smtp.gmail.com` | Máy chủ SMTP dùng bởi PHPMailer để gửi Email OTP & cấp tài khoản. |
| `SMTP_PORT` | `587` | Cổng SMTP TLS. |
| `SMTP_USER` | *(tùy chọn khi test local)* | Tài khoản email gửi đi. |
| `SMTP_PASS` | *(tùy chọn khi test local)* | Mật khẩu ứng dụng (App Password) của email gửi đi. |
| `SMTP_FROM_EMAIL` | *(tùy chọn khi test local)* | Địa chỉ hiển thị ở trường `From`. |
| `SMTP_FROM_NAME` | `BookHub Library` | Tên hiển thị người gửi email. |
| `OTP_EXPIRES_MINUTES` | `10` | Thời gian hiệu lực mã OTP quên mật khẩu (phút). |
| `VITE_API_URL` | `http://localhost:8080` | URL gốc Backend API mà Frontend Axios sử dụng. |

---

## 4. Cách 1 — Cài đặt và chạy bằng Docker Compose (Khuyến nghị)

Hệ thống đóng gói đồng bộ 3 dịch vụ trong cùng project `library-management` (`library-management_net`):

| Dịch vụ | Container | Cổng host : container | Địa chỉ truy cập |
| :--- | :--- | :---: | :--- |
| **Frontend (React 19 + Vite)** | `bookhub_frontend` | `5174:5174` | `http://localhost:5174` |
| **Backend (PHP 8.2 + Apache)** | `bookhub_backend` | `8080:80` | `http://localhost:8080` |
| **Database (MySQL 8.0)** | `bookhub_mysql` | `3308:3306` | `localhost:3308` (`bookhub_db`) |

### Bước 1: Build và khởi động các container

```bash
docker compose up -d --build
```

Khi named volume `bookhub_db_data` được tạo mới lần đầu, `bookhub_mysql` sẽ tự động chạy theo đúng thứ tự:
1. `database/schema/bookhub_init.sql` (`01-init.sql`)
2. `database/migration_bookhub_v2.sql` (`02-migration.sql`)

### Bước 2: Nạp bộ dữ liệu mẫu sạch (`database/seed_bookhub_sample.sql`)

Chờ container `bookhub_mysql` chuyển sang trạng thái `healthy` (kiểm tra bằng `docker compose ps`), sau đó nạp file seed:

- **macOS / Linux / Git Bash:**
  ```bash
  docker exec -i bookhub_mysql mysql -uroot -p<DB_PASSWORD> bookhub_db < database/seed_bookhub_sample.sql
  ```
- **Windows PowerShell:**
  ```powershell
  Get-Content -Raw -Encoding UTF8 database/seed_bookhub_sample.sql | docker exec -i bookhub_mysql mysql -uroot -p<DB_PASSWORD> bookhub_db
  ```

> Nếu dùng `.env` mặc định chưa đặt `DB_PASSWORD`, mật khẩu root mặc định trong `docker-compose.yml` là `bookhub123`. Không ghi mật khẩu thật vào file commit. Thông tin tài khoản mẫu (`ADM001`, `THU001`, `THU002`, `THU003`) phục vụ kiểm thử nội bộ được chú thích ngay trong `database/seed_bookhub_sample.sql`.

### Bước 3: Kiểm tra trạng thái container

```bash
docker compose ps
```

> **Lưu ý trên Windows:** nếu gặp lỗi `node_modules` không tương thích giữa Windows và container Linux sau khi cập nhật `frontend/package.json`, hãy chạy lại:
> ```bash
> docker compose up -d --build --renew-anon-volumes frontend
> ```

---

## 5. Cách 2 — Cài đặt và chạy Local (XAMPP / PHP 8.2 + MySQL 8.0 + Node 20)

### Bước 1: Tạo database `bookhub_db` và import đúng 3 file SQL theo thứ tự

Bật MySQL 8.0 (hoặc MySQL trong XAMPP Control Panel), tạo database và chạy lần lượt:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS bookhub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p bookhub_db < database/schema/bookhub_init.sql
mysql -u root -p bookhub_db < database/migration_bookhub_v2.sql
mysql -u root -p bookhub_db < database/seed_bookhub_sample.sql
```

*(Có thể import tương tự bằng phpMyAdmin / MySQL Workbench / DBeaver theo đúng thứ tự: `bookhub_init.sql` → `migration_bookhub_v2.sql` → `seed_bookhub_sample.sql`.)*

### Bước 2: Cài đặt phụ thuộc Backend, Frontend và công cụ chạy song song

```bash
cd backend && composer install
cd ../frontend && npm install
cd .. && npm install
```

### Bước 3: Khởi chạy Backend (`:8080`) và Frontend (`:5174`)

Chạy đồng thời cả 2 dịch vụ từ thư mục gốc (dùng `concurrently` trong `package.json`):

```bash
npm run dev
```

Hoặc chạy riêng trên 2 cửa sổ terminal:
- **Backend (PHP built-in server):**
  ```bash
  cd backend
  php -S localhost:8080 index.php
  ```
  *(Nếu chạy qua Apache XAMPP, trỏ `DocumentRoot` của VirtualHost vào thư mục `backend/` — nơi chứa `index.php` và `.htaccess` — đồng thời bật `mod_rewrite` và `AllowOverride All` để chuyển tiếp header `Authorization` cho JWT.)*
- **Frontend (Vite dev server):**
  ```bash
  cd frontend
  npm run dev
  ```

---

## 6. Xử lý lỗi xung đột cổng và sự cố thường gặp

- **Cổng `8080` (Backend) bị chiếm:**
  - Windows: `netstat -ano | findstr :8080` | macOS/Linux: `lsof -i :8080`.
  - Đổi `APP_PORT=8081` trong `.env` (hoặc sửa port mapping thành `"8081:80"` vì Apache trong container chạy cổng nội bộ **`80`**), đồng thời cập nhật `VITE_API_URL=http://localhost:8081`.
- **Cổng `5174` (Frontend) bị chiếm:**
  - Chạy `npm run dev -- --port 5175` (hoặc sửa `ports` trong `docker-compose.yml` và `server.port` trong `frontend/vite.config.ts`), đồng thời cập nhật `CORS_ORIGIN=http://localhost:5175` trong `.env`.
- **Cổng `3308` hoặc `3306` (MySQL) bị chiếm:**
  - Tắt dịch vụ MySQL trùng trên máy host, hoặc đổi `DB_HOST_PORT=3309` trong `.env` (Docker) / `DB_PORT` (Local).
  - Nếu gặp `Connection refused` hoặc `Access denied`, kiểm tra `DB_HOST` (`localhost`/`127.0.0.1` khi chạy Local; `mysql` bên trong mạng Docker), `DB_USER`, `DB_PASSWORD` và đảm bảo `bookhub_mysql` đã `healthy`.
- **Lỗi `CORS` hoặc `401 Unauthorized`:**
  - Đảm bảo `CORS_ORIGIN` khớp chính xác URL trình duyệt (`http://localhost:5174`), `VITE_API_URL` trỏ đúng URL Backend (`http://localhost:8080`) và `JWT_SECRET` trong `.env` đã được khai báo.
- **Không gửi được Email OTP / Email cấp tài khoản:**
  - Kiểm tra `SMTP_HOST`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS` (dùng App Password nếu bật xác minh 2 bước Gmail) và `SMTP_FROM_EMAIL` trong `.env`.
- **Lỗi hiển thị dấu tiếng Việt:**
  - Xác nhận database `bookhub_db` sử dụng `utf8mb4_unicode_ci` và các script SQL được import với mã hóa UTF-8 (`SET NAMES utf8mb4`).

---

## 7. Kiểm tra xác nhận cài đặt & chất lượng mã nguồn

### Kiểm tra nhanh dịch vụ đang chạy
- **Backend Healthcheck:** mở `http://localhost:8080/health` (kỳ vọng HTTP `200`, `"status": "ok"`).
- **Frontend Auth & Catalog:** mở `http://localhost:5174/login` (đăng nhập thử bằng tài khoản mẫu từ `database/seed_bookhub_sample.sql`) và `http://localhost:5174/catalog`.

### Lệnh kiểm tra chất lượng cục bộ (khớp CI)

```bash
# Kiểm tra cú pháp PHP trong container backend (loại trừ vendor)
docker exec bookhub_backend sh -c 'find . -path ./vendor -prune -o -type f -name "*.php" -print0 | xargs -0 -n1 php -l'

# Kiểm tra TypeScript, ESLint và production build Frontend
cd frontend
npm run typecheck
npm run lint
npm run build

# Xác thực cú pháp docker-compose.yml
cd ..
docker compose config -q
```
