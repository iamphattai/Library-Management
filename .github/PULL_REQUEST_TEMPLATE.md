## Mã task Jira
- **Jira Issue:** `SCRUM-xx`
- **Loại thay đổi:** <!-- Chọn loại phù hợp -->
  - [ ] `feat` (Tính năng / màn hình mới)
  - [ ] `fix` (Sửa lỗi)
  - [ ] `docs` (Tài liệu)
  - [ ] `test` (Kiểm thử)
  - [ ] `chore` (Cấu hình / dọn dẹp / tối ưu)

## Mô tả thay đổi
- Tóm tắt ngắn gọn nội dung đã thực hiện và các module/file chính bị ảnh hưởng:
  - 

## Kết quả kiểm thử
> Ghi rõ những kiểm tra đã chạy thực tế trên local/Docker (xóa dòng không áp dụng nếu chỉ làm Docs):
- **Backend (`php -l` / API `curl` / Docker):**
  - 
- **Frontend (`typecheck` / `lint` / `build`):**
  - 

## Ảnh chụp giao diện (nếu có thay đổi UI)
- Đính kèm ảnh chụp Desktop (`1440px`) / Mobile (`390px`) sau khi thay đổi (hoặc ghi `N/A` nếu chỉ sửa Backend/Docs).

## Checklist bắt buộc trước khi gửi review
- [ ] Đã kéo `main` mới nhất và tạo nhánh riêng đúng quy ước (`feat/SCRUM-xx-...`, `fix/SCRUM-xx-...`, `docs/...`, `test/...`, `chore/...`).
- [ ] Commit message theo Conventional Commits kèm mã Jira (ví dụ: `feat(auth): mô tả ngắn (SCRUM-xx)`).
- [ ] Không commit `.env`, `node_modules/`, `backend/vendor/`, `frontend/dist/`, ảnh upload test trong `backend/uploads/books/` hay file dump DB.
- [ ] Không để `console.log` thừa hoặc code chết; giữ đúng port (`8080` / `5174` / `3308`) và cấu trúc đã thống nhất.
- [ ] Đã chạy kiểm thử thực tế không lỗi và đối chiếu đúng thiết kế Figma / tiêu chí nghiệm thu trên Jira.
