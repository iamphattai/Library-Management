# Hướng dẫn đóng góp & Quy chuẩn Git — BookHub

Tài liệu này quy định thống nhất quy trình làm việc trên Git/GitHub và Jira cho 6 thành viên nhóm **BookHub**.

## 1. Quy ước đặt tên nhánh (Branch Naming)

Luôn tách nhánh mới từ `main` và gắn mã task Jira tương ứng:

- Tính năng mới: `feat/SCRUM-xx-mo-ta-ngan` (ví dụ: `feat/SCRUM-83-auth-layout`)
- Sửa lỗi: `fix/SCRUM-xx-mo-ta-ngan` (ví dụ: `fix/SCRUM-100-align-shelf-column`)
- Tài liệu: `docs/SCRUM-xx-mo-ta-ngan` (ví dụ: `docs/SCRUM-87-setup-guide`)
- Kiểm thử: `test/SCRUM-xx-mo-ta-ngan` (ví dụ: `test/SCRUM-94-auth-cases`)
- Cấu hình / dọn dẹp: `chore/SCRUM-xx-mo-ta-ngan`

## 2. Quy ước Commit Message (Conventional Commits)

Sử dụng định dạng:

```text
<type>(<scope>): <mô tả ngắn gọn bằng tiếng Việt hoặc tiếng Anh>
```

Các `type` hợp lệ:
- `feat`: thêm tính năng hoặc màn hình mới
- `fix`: sửa lỗi giao diện hoặc logic
- `docs`: cập nhật `README.md`, tài liệu trong `docs/`
- `style`: chỉnh định dạng code, spacing, không đổi logic
- `test`: thêm/cập nhật test case
- `chore`: cấu hình môi trường, `.gitignore`, dependencies

Ví dụ:
```text
feat(auth): dựng AuthLayout tối giản cho màn Đăng nhập (SCRUM-83)
docs(setup): bổ sung hướng dẫn cài môi trường XAMPP (SCRUM-87)
```

## 3. Quy trình Pull Request (PR) vào `main`

1. Cập nhật nhánh `main` mới nhất: `git checkout main && git pull origin main`
2. Tạo nhánh task: `git checkout -b feat/SCRUM-xx-mo-ta`
3. Làm đúng phạm vi task trong Jira, commit nhỏ & rõ ràng.
4. Push nhánh lên GitHub: `git push -u origin feat/SCRUM-xx-mo-ta`
5. Tạo Pull Request vào `main`, điền đầy đủ `.github/PULL_REQUEST_TEMPLATE.md`.
6. Nhờ Leader (`Trần Phát Tài`) review và merge; sau đó chuyển thẻ Jira sang `Done`.

## 4. Danh sách file KHÔNG được commit

- `.env` và mọi file chứa mật khẩu/JWT secret/SMTP thật (chỉ sửa `.env.example` khi thêm biến mới).
- `node_modules/`, `frontend/node_modules/`, `backend/vendor/`
- `dist/`, `frontend/dist/`, `build/`
- Ảnh upload khi test local trong `backend/uploads/books/` (trừ `.gitkeep`).
- File rác của hệ điều hành (`.DS_Store`, `Thumbs.db`) và cache IDE cá nhân.
