-- ============================================================================
-- BookHub — Bộ dữ liệu Seed mẫu tiếng Việt sạch (SCRUM-86)
-- Database: bookhub_db | Collation: utf8mb4_unicode_ci (MySQL 8.0+ / MariaDB 10.4+)
-- Thứ tự import:
--   1. database/schema/bookhub_init.sql
--   2. database/migration_bookhub_v2.sql
--   3. database/seed_bookhub_sample.sql
--
-- Phạm vi phủ đủ 7 module:
--   1. Xác thực & Nhân sự (nhanvien, taikhoan)
--   2. Trang chủ / Dashboard (dữ liệu mượn–trả theo thời gian & top đầu sách)
--   3. Thể loại, Đầu sách, Cuốn sách & Hình ảnh (theloai, dausach, cuonsach, sach_hinhanh)
--   4. Độc giả & Mượn–Trả sách (docgia, phieumuon, ct_phieumuon)
--   5. Phiếu phạt & Báo cáo (phieuphat)
--   6. Tìm kiếm nhanh & Thông báo (thongbao)
--   7. Tra cứu công khai Độc giả (đầu sách có mô tả HTML, vị trí kệ, tình trạng còn/hết)
-- ============================================================================

SET NAMES utf8mb4;

-- ============================================================================
-- MODULE 1 & 6: NHÂN VIÊN & TÀI KHOẢN SẠCH (ADM001, THU001, THU002, THU003)
-- Mật khẩu mẫu local (bcrypt): "password" (đồng bộ với bookhub_init.sql)
-- ============================================================================

INSERT INTO `nhanvien` (`MaNV`, `HoTen`, `Email`, `DienThoai`, `DiaChi`, `NgayThamGia`, `TrangThai`) VALUES
  ('ADM001', 'Trần Minh Khoa',   'admin@bookhub.edu.vn',           '0989111222', '12 Nguyễn Huệ, Quận 1, TP.HCM',             '2024-08-15', 'HOAT_DONG'),
  ('THU001', 'Lê Minh Anh',      'minhanh.le@bookhub.edu.vn',      '0989333444', '45 Võ Văn Tần, Quận 3, TP.HCM',             '2025-01-10', 'HOAT_DONG'),
  ('THU002', 'Nguyễn Hoàng Nam', 'hoangnam.nguyen@bookhub.edu.vn', '0989555666', '88 Điện Biên Phủ, Bình Thạnh, TP.HCM',      '2025-03-20', 'HOAT_DONG'),
  ('THU003', 'Phạm Thảo Vy',     'thaovy.pham@bookhub.edu.vn',     '0989777888', '210 Cách Mạng Tháng 8, Quận 10, TP.HCM',    '2025-06-01', 'TAM_KHOA')
ON DUPLICATE KEY UPDATE
  `HoTen`       = VALUES(`HoTen`),
  `Email`       = VALUES(`Email`),
  `DienThoai`   = VALUES(`DienThoai`),
  `DiaChi`      = VALUES(`DiaChi`),
  `NgayThamGia` = VALUES(`NgayThamGia`),
  `TrangThai`   = VALUES(`TrangThai`);

INSERT INTO `taikhoan` (`MatKhau`, `MaNV`, `role`) VALUES
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADM001', 'ADMIN'),
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'THU001', 'NHANVIEN'),
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'THU002', 'NHANVIEN'),
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'THU003', 'NHANVIEN')
ON DUPLICATE KEY UPDATE
  `MatKhau` = VALUES(`MatKhau`),
  `role`    = VALUES(`role`);

-- ============================================================================
-- MODULE 3: THỂ LOẠI SÁCH (12 thể loại tiếng Việt)
-- ============================================================================

INSERT INTO `theloai` (`MaTheLoai`, `TenTheLoai`, `MoTa`) VALUES
  ('TL01', 'CNTT',                 'Công nghệ thông tin, lập trình, kiến trúc phần mềm và trí tuệ nhân tạo'),
  ('TL02', 'Văn học',              'Tác phẩm văn học Việt Nam và văn học kinh điển thế giới'),
  ('TL03', 'Kinh tế',              'Kinh tế học, tài chính cá nhân, khởi nghiệp và quản trị doanh nghiệp'),
  ('TL04', 'Khoa học',             'Khoa học tự nhiên, vũ trụ học và khám phá tri thức hiện đại'),
  ('TL05', 'Kỹ năng',              'Kỹ năng sống, tư duy phản biện, quản lý thời gian và phát triển bản thân'),
  ('TL06', 'Ngoại ngữ',            'Giáo trình tiếng Anh, tiếng Nhật, giao tiếp học thuật và luyện thi chứng chỉ'),
  ('TL07', 'Thiết kế & Nghệ thuật','Thiết kế đồ họa, trải nghiệm người dùng (UI/UX), mỹ thuật và kiến trúc'),
  ('TL08', 'Thiếu nhi',            'Văn học thiếu nhi, truyện kể nuôi dưỡng tâm hồn và giáo dục sớm'),
  ('TL09', 'Triết học',            'Tư tưởng triết học Đông – Tây, đạo đức học và logic học'),
  ('TL10', 'Tâm lý học',           'Nghiên cứu tâm lý hành vi, nhận thức và giao tiếp con người'),
  ('TL11', 'Lịch sử',              'Lịch sử Việt Nam, lịch sử văn minh nhân loại và địa chính trị'),
  ('TL12', 'Tiểu thuyết',          'Tiểu thuyết hiện đại, trinh thám và khoa học viễn tưởng')
ON DUPLICATE KEY UPDATE
  `TenTheLoai` = VALUES(`TenTheLoai`),
  `MoTa`       = VALUES(`MoTa`);

-- ============================================================================
-- MODULE 3 & 7: ĐẦU SÁCH (20 đầu sách tiếng Việt kèm NXB và Mô tả HTML sạch)
-- ============================================================================

INSERT INTO `dausach` (`MaDauSach`, `TenSach`, `TacGia`, `NhaXuatBan`, `NamXuatBan`, `MaTheLoai`, `MoTa`) VALUES
  ('DS01', 'Clean Code — Mã sạch và con đường trở thành lập trình viên giỏi', 'Robert C. Martin', 'NXB Dân Trí', 2022, 'TL01',
   '<p>Cuốn cẩm nang kinh điển giúp lập trình viên rèn luyện tư duy viết mã nguồn dễ đọc, dễ bảo trì và hạn chế lỗi tiềm ẩn trong các dự án phần mềm thực tế.</p><ul><li>Nguyên tắc đặt tên biến, hàm và cấu trúc lớp rõ ràng.</li><li>Kỹ thuật tái cấu trúc (refactoring) và viết kiểm thử đơn vị hiệu quả.</li></ul>'),

  ('DS02', 'Thiết kế Hệ thống Dữ liệu Chuyên sâu (DDIA)', 'Martin Kleppmann', 'NXB Khoa Học & Kỹ Thuật', 2023, 'TL01',
   '<p>Phân tích chuyên sâu kiến trúc các hệ thống phân tán hiện đại: cơ sở dữ liệu quan hệ, NoSQL, sao chép dữ liệu, phân mảnh và xử lý luồng thời gian thực.</p>'),

  ('DS03', 'Giải thuật và Lập trình', 'Lê Minh Hoàng', 'NXB Đại học Sư phạm', 2021, 'TL01',
   '<p>Tài liệu nền tảng về cấu trúc dữ liệu, quy hoạch động, đồ thị và kỹ thuật tối ưu thuật toán dành cho sinh viên công nghệ thông tin Việt Nam.</p>'),

  ('DS04', 'Dế Mèn Phiêu Lưu Ký', 'Tô Hoài', 'NXB Kim Đồng', 2020, 'TL08',
   '<p>Tác phẩm văn học thiếu nhi bất hủ của nhà văn Tô Hoài kể về hành trình trưởng thành đầy bài học nhân văn của chú Dế Mèn qua thế giới loài vật sống động.</p>'),

  ('DS05', 'Mắt Biếc', 'Nguyễn Nhật Ánh', 'NXB Trẻ', 2019, 'TL02',
   '<p>Câu chuyện tình cảm trong trẻo nhưng day dứt giữa Ngạn và Hà Lan gắn liền với ký ức làng Đo Đo, mang đậm chất thơ đặc trưng của Nguyễn Nhật Ánh.</p>'),

  ('DS06', 'Số Đỏ', 'Vũ Trọng Phụng', 'NXB Văn Học', 2021, 'TL02',
   '<p>Tiểu thuyết trào phúng xuất sắc phản ánh xã hội đô thị Việt Nam đầu thế kỷ XX qua nhân vật Xuân Tóc Đỏ với giọng văn châm biếm sắc sảo.</p>'),

  ('DS07', 'Nhà Đầu Tư Thông Minh', 'Benjamin Graham', 'NXB Thế Giới', 2022, 'TL03',
   '<p>Tác phẩm nền tảng về triết lý <strong>đầu tư giá trị</strong>, hướng dẫn cách đánh giá doanh nghiệp, quản trị rủi ro và giữ vững tâm lý trước biến động thị trường.</p>'),

  ('DS08', 'Tư Duy Nhanh và Chậm', 'Daniel Kahneman', 'NXB Thế Giới', 2021, 'TL10',
   '<p>Công trình nghiên cứu đoạt giải Nobel Kinh tế giải mã hai hệ thống tư duy của não bộ và những thiên kiến nhận thức ảnh hưởng đến quyết định hằng ngày.</p>'),

  ('DS09', 'Lược Sử Thời Gian', 'Stephen Hawking', 'NXB Trẻ', 2020, 'TL04',
   '<p>Hành trình khám phá vũ trụ từ vụ nổ Big Bang, hố đen đến bản chất của không – thời gian được diễn giải súc tích và gần gũi với độc giả phổ thông.</p>'),

  ('DS10', 'Thói Quen Nguyên Tử (Atomic Habits)', 'James Clear', 'NXB Thế Giới', 2022, 'TL05',
   '<p>Phương pháp khoa học giúp xây dựng thói quen tích cực và loại bỏ thói quen xấu thông qua những cải thiện nhỏ 1% mỗi ngày.</p>'),

  ('DS11', 'Tâm lý học đám đông', 'Gustave Le Bon', 'NXB Thế Giới', 2020, 'TL10',
   '<p>Phân tích sâu sắc cơ chế hình thành tâm lý tập thể, cảm xúc lan truyền và hành vi của con người khi hòa mình vào đám đông trong xã hội hiện đại.</p>'),

  ('DS12', 'Sapiens - Lược sử loài người', 'Yuval Noah Harari', 'NXB Tri Thức', 2018, 'TL11',
   '<p>Bức tranh toàn cảnh về tiến trình phát triển của loài Homo Sapiens qua các cuộc Cách mạng Nhận thức, Nông nghiệp và Khoa học.</p>'),

  ('DS13', 'Việt Nam sử lược', 'Trần Trọng Kim', 'NXB Kim Đồng', 2015, 'TL11',
   '<p>Bộ thông sử đầu tiên của Việt Nam viết bằng chữ Quốc ngữ, trình bày mạch lạc lịch sử dân tộc từ thời Hồng Bàng đến đầu thế kỷ XX.</p>'),

  ('DS14', 'Dune - Xứ cát', 'Frank Herbert', 'NXB Hội Nhà Văn', 2021, 'TL12',
   '<p>Kiệt tác khoa học viễn tưởng lấy bối cảnh hành tinh sa mạc Arrakis, nơi giao thoa giữa chính trị, sinh thái học và số phận gia tộc Atreides.</p>'),

  ('DS15', 'Đắc Nhân Tâm', 'Dale Carnegie', 'NXB Tổng Hợp TP.HCM', 2022, 'TL05',
   '<p>Nghệ thuật giao tiếp, lắng nghe và tạo thiện cảm bền vững trong học tập, công việc và đời sống hằng ngày.</p>'),

  ('DS16', 'English Grammar in Use (Bản chú giải tiếng Việt)', 'Raymond Murphy', 'NXB Trẻ', 2023, 'TL06',
   '<p>Tài liệu tự học ngữ pháp tiếng Anh trình độ trung cấp kinh điển kèm hệ thống bài tập thực hành bám sát tình huống giao tiếp và luyện thi IELTS.</p>'),

  ('DS17', 'Đừng Bắt Tôi Phải Nghĩ (Don''t Make Me Think)', 'Steve Krug', 'NXB Lao Động', 2022, 'TL07',
   '<p>Hướng dẫn thực tiễn về thiết kế giao diện web và trải nghiệm người dùng (UX), nhấn mạnh tính trực quan, rõ ràng và kiểm thử khả năng sử dụng.</p>'),

  ('DS18', 'Thế Giới Của Sophie', 'Jostein Gaarder', 'NXB Hội Nhà Văn', 2021, 'TL09',
   '<p>Cuốn tiểu thuyết dẫn dắt người đọc đi qua lịch sử triết học phương Tây hơn 3.000 năm qua những lá thư bí ẩn gửi đến cô bé Sophie.</p>'),

  ('DS19', 'Nhà Giả Kim', 'Paulo Coelho', 'NXB Hội Nhà Văn', 2020, 'TL12',
   '<p>Hành trình đi tìm kho báu của chàng chăn cừu Santiago từ Tây Ban Nha sang Ai Cập, gửi gắm thông điệp lắng nghe trái tim và theo đuổi ước mơ.</p>'),

  ('DS20', 'Cà Phê Cùng Tony', 'Tony Buổi Sáng', 'NXB Trẻ', 2021, 'TL05',
   '<p>Tập tản văn hài hước, chân thành chia sẻ kinh nghiệm học tập, khởi nghiệp và kỹ năng sống văn minh dành cho giới trẻ Việt Nam.</p>')
ON DUPLICATE KEY UPDATE
  `TenSach`    = VALUES(`TenSach`),
  `TacGia`     = VALUES(`TacGia`),
  `NhaXuatBan` = VALUES(`NhaXuatBan`),
  `NamXuatBan` = VALUES(`NamXuatBan`),
  `MaTheLoai`  = VALUES(`MaTheLoai`),
  `MoTa`       = VALUES(`MoTa`);

-- ============================================================================
-- MODULE 3: CUỐN SÁCH (Vị trí kệ rõ ràng + đồng bộ trạng thái kho sạch)
-- ============================================================================

-- Đồng bộ lại vị trí kệ & trạng thái kho sạch cho các cuốn khởi tạo từ bookhub_init.sql
UPDATE `cuonsach` SET `ViTriKe` = 'Kệ E1 — Tầng 2' WHERE `MaDauSach` = 'DS11';
UPDATE `cuonsach` SET `ViTriKe` = 'Kệ F1 — Tầng 2' WHERE `MaDauSach` = 'DS12';
UPDATE `cuonsach` SET `ViTriKe` = 'Kệ F2 — Tầng 2' WHERE `MaDauSach` = 'DS13';
UPDATE `cuonsach` SET `ViTriKe` = 'Kệ B2 — Tầng 1' WHERE `MaDauSach` = 'DS14';
UPDATE `cuonsach` SET `TrangThai` = 'Sẵn sàng' WHERE `MaCuonSach` IN ('C102', 'C106');

-- Bổ sung 48 cuốn sách cho 16 đầu sách mới (C118 -> C165), tổng 65 cuốn
INSERT INTO `cuonsach` (`MaCuonSach`, `MaDauSach`, `ViTriKe`, `TrangThai`, `TinhTrang`) VALUES
  ('C118', 'DS01', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C119', 'DS01', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C120', 'DS01', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C121', 'DS02', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C122', 'DS02', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C123', 'DS02', 'Kệ A1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C124', 'DS03', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C125', 'DS03', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C126', 'DS03', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C127', 'DS04', 'Kệ D1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C128', 'DS04', 'Kệ D1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C129', 'DS04', 'Kệ D1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C130', 'DS05', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C131', 'DS05', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C132', 'DS05', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C133', 'DS06', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C134', 'DS06', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C135', 'DS06', 'Kệ B1 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C136', 'DS07', 'Kệ C1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C137', 'DS07', 'Kệ C1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C138', 'DS07', 'Kệ C1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C139', 'DS08', 'Kệ E1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C140', 'DS08', 'Kệ E1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C141', 'DS08', 'Kệ E1 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C142', 'DS09', 'Kệ C2 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C143', 'DS09', 'Kệ C2 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C144', 'DS09', 'Kệ C2 — Tầng 2', 'Sẵn sàng', 'Bình Thường'),
  ('C145', 'DS09', 'Kệ C2 — Tầng 2', 'Sẵn sàng', 'Bị Hỏng'),
  ('C146', 'DS10', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C147', 'DS10', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C148', 'DS10', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C149', 'DS15', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C150', 'DS15', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C151', 'DS15', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C152', 'DS16', 'Kệ E2 — Tầng 3', 'Sẵn sàng', 'Bình Thường'),
  ('C153', 'DS16', 'Kệ E2 — Tầng 3', 'Sẵn sàng', 'Bình Thường'),
  ('C154', 'DS16', 'Kệ E2 — Tầng 3', 'Sẵn sàng', 'Bình Thường'),
  ('C155', 'DS17', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C156', 'DS17', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C157', 'DS17', 'Kệ A2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C158', 'DS18', 'Kệ F3 — Tầng 3', 'Sẵn sàng', 'Bình Thường'),
  ('C159', 'DS18', 'Kệ F3 — Tầng 3', 'Sẵn sàng', 'Bình Thường'),
  ('C160', 'DS18', 'Kệ F3 — Tầng 3', 'Sẵn sàng', 'Bị Hỏng'),
  ('C161', 'DS19', 'Kệ B2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C162', 'DS19', 'Kệ B2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C163', 'DS20', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C164', 'DS20', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường'),
  ('C165', 'DS20', 'Kệ D2 — Tầng 1', 'Sẵn sàng', 'Bình Thường')
ON DUPLICATE KEY UPDATE
  `MaDauSach` = VALUES(`MaDauSach`),
  `ViTriKe`   = VALUES(`ViTriKe`),
  `TrangThai` = VALUES(`TrangThai`),
  `TinhTrang` = VALUES(`TinhTrang`);

-- ============================================================================
-- MODULE 3 & 7: HÌNH ẢNH ĐẦU SÁCH MẪU (Gallery & Ảnh bìa)
-- ============================================================================

INSERT INTO `sach_hinhanh` (`MaDauSach`, `DuongDan`, `LaAnhBia`, `ThuTu`) VALUES
  ('DS01', '/uploads/books/ds01-clean-code-bia.jpg',       1, 1),
  ('DS01', '/uploads/books/ds01-clean-code-mucluc.jpg',    0, 2),
  ('DS02', '/uploads/books/ds02-ddia-bia.jpg',             1, 1),
  ('DS05', '/uploads/books/ds05-mat-biec-bia.jpg',         1, 1),
  ('DS05', '/uploads/books/ds05-mat-biec-trichdoan.jpg',   0, 2),
  ('DS08', '/uploads/books/ds08-tu-duy-nhanh-cham.jpg',    1, 1),
  ('DS10', '/uploads/books/ds10-atomic-habits-bia.jpg',    1, 1),
  ('DS11', '/uploads/books/ds11-tam-ly-hoc-dam-dong.jpg',  1, 1),
  ('DS12', '/uploads/books/ds12-sapiens-bia.jpg',          1, 1),
  ('DS14', '/uploads/books/ds14-dune-xu-cat-bia.jpg',      1, 1),
  ('DS17', '/uploads/books/ds17-dont-make-me-think.jpg',   1, 1),
  ('DS19', '/uploads/books/ds19-nha-gia-kim-bia.jpg',      1, 1);

-- ============================================================================
-- MODULE 4: ĐỘC GIẢ (15 bạn đọc có Email & Hạn thẻ hợp lệ / hết hạn / bị khóa)
-- ============================================================================

UPDATE `docgia` SET `Email` = 'tuyet.nguyen@gmail.com',    `HanThe` = DATE_ADD(CURDATE(), INTERVAL 300 DAY) WHERE `MaDocGia` = 'DG101';
UPDATE `docgia` SET `Email` = 'huunam.tran@gmail.com',     `HanThe` = DATE_ADD(CURDATE(), INTERVAL 240 DAY) WHERE `MaDocGia` = 'DG102';
UPDATE `docgia` SET `Email` = 'vankhoi.le@gmail.com',      `HanThe` = DATE_ADD(CURDATE(), INTERVAL 120 DAY) WHERE `MaDocGia` = 'DG103';
UPDATE `docgia` SET `Email` = 'quynhnhu.pham@gmail.com',   `HanThe` = DATE_SUB(CURDATE(), INTERVAL 20 DAY)  WHERE `MaDocGia` = 'DG104';
UPDATE `docgia` SET `Email` = 'tandat.nguyen@gmail.com',   `HanThe` = DATE_ADD(CURDATE(), INTERVAL 180 DAY) WHERE `MaDocGia` = 'DG105';
UPDATE `docgia` SET `Email` = 'hoangyen.nguyen@gmail.com', `HanThe` = DATE_ADD(CURDATE(), INTERVAL 210 DAY) WHERE `MaDocGia` = 'DG106';
UPDATE `docgia` SET `Email` = 'donghanh.vu@gmail.com',     `HanThe` = DATE_ADD(CURDATE(), INTERVAL 270 DAY) WHERE `MaDocGia` = 'DG107';
UPDATE `docgia` SET `Email` = 'vanhung.nguyen@gmail.com',  `HanThe` = DATE_ADD(CURDATE(), INTERVAL 195 DAY) WHERE `MaDocGia` = 'DG108';
UPDATE `docgia` SET `Email` = 'thimai.le@gmail.com',       `HanThe` = DATE_ADD(CURDATE(), INTERVAL 320 DAY) WHERE `MaDocGia` = 'DG109';

INSERT INTO `docgia` (`MaDocGia`, `HoTen`, `NgaySinh`, `DiaChi`, `DienThoai`, `Email`, `HanThe`, `TrangThai`) VALUES
  ('DG110', 'Đỗ Quang Minh',     '2002-06-14', 'Phú Nhuận, TP.HCM',       '0903112233', 'quangminh.do@gmail.com',    DATE_ADD(CURDATE(), INTERVAL 350 DAY), 'Hoạt Động'),
  ('DG111', 'Bùi Ngọc Hân',      '2003-09-25', 'Quận 4, TP.HCM',          '0903445566', 'ngochan.bui@gmail.com',     DATE_ADD(CURDATE(), INTERVAL 280 DAY), 'Hoạt Động'),
  ('DG112', 'Hoàng Đức Thịnh',   '2000-01-30', 'Tân Phú, TP.HCM',         '0903778899', 'ducthinh.hoang@gmail.com',  DATE_ADD(CURDATE(), INTERVAL 150 DAY), 'Hoạt Động'),
  ('DG113', 'Võ Minh Thư',       '2004-04-12', 'Quận 11, TP.HCM',         '0918223344', 'minhthu.vo@gmail.com',      DATE_ADD(CURDATE(), INTERVAL 310 DAY), 'Hoạt Động'),
  ('DG114', 'Phan Gia Bảo',      '2001-10-08', 'Bình Tân, TP.HCM',        '0918556677', 'giabao.phan@gmail.com',     DATE_ADD(CURDATE(), INTERVAL 260 DAY), 'Hoạt Động'),
  ('DG115', 'Trịnh Thanh Tùng',  '1999-12-03', 'Quận 8, TP.HCM',          '0918889900', 'thanhtung.trinh@gmail.com', DATE_SUB(CURDATE(), INTERVAL 45 DAY),  'Bị Khóa')
ON DUPLICATE KEY UPDATE
  `HoTen`     = VALUES(`HoTen`),
  `NgaySinh`  = VALUES(`NgaySinh`),
  `DiaChi`    = VALUES(`DiaChi`),
  `DienThoai` = VALUES(`DienThoai`),
  `Email`     = VALUES(`Email`),
  `HanThe`    = VALUES(`HanThe`),
  `TrangThai` = VALUES(`TrangThai`);

-- ============================================================================
-- MODULE 2 & 4: PHIẾU MƯỢN & CHI TIẾT PHIẾU MƯỢN (Đủ 3 trạng thái)
--   - Đã trả (Hoàn tất): 4 phiếu mới (+ 3 phiếu có sẵn từ bookhub_init.sql = 7 phiếu)
--   - Đang mượn trong hạn: 4 phiếu (gồm 1 phiếu đã trả lẻ 1 cuốn & 1 phiếu làm DS19 hết kho)
--   - Quá hạn (Đang mượn & NgayTraDuKien < CURDATE()): 3 phiếu
-- Lưu ý Trigger:
--   - trg_MuonSach_CapNhatTrangThai tự chuyển cuonsach.TrangThai -> 'Đang mượn'
--     khi INSERT vào ct_phieumuon, nên các cuốn đã trả sẽ được trả về 'Sẵn sàng'.
--   - trg_KiemTraDocGiaQuaHan kiểm tra độc giả không có phiếu quá hạn trước đó.
-- ============================================================================

-- 4.1. Phiếu mượn ĐÃ TRẢ (Hoàn tất) — phục vụ lịch sử mượn & biểu đồ Dashboard/Báo cáo
INSERT INTO `phieumuon` (`MaPM`, `MaDocGia`, `MaNV`, `NgayMuon`, `NgayTraDuKien`, `TrangThaiTongThe`) VALUES
  ('PM20261115001', 'DG109', 'THU001', DATE_SUB(NOW(), INTERVAL 42 DAY), DATE_SUB(CURDATE(), INTERVAL 28 DAY), 'Hoàn tất'),
  ('PM20261122002', 'DG113', 'THU002', DATE_SUB(NOW(), INTERVAL 35 DAY), DATE_SUB(CURDATE(), INTERVAL 21 DAY), 'Hoàn tất'),
  ('PM20261208004', 'DG114', 'THU001', DATE_SUB(NOW(), INTERVAL 19 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY),  'Hoàn tất'),
  ('PM20261214005', 'DG108', 'ADM001', DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY),  'Hoàn tất');

INSERT INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  ('PM20261115001', 'C119', DATE_SUB(NOW(), INTERVAL 30 DAY), 'Đã trả'),
  ('PM20261115001', 'C127', DATE_SUB(NOW(), INTERVAL 30 DAY), 'Đã trả'),
  ('PM20261122002', 'C131', DATE_SUB(NOW(), INTERVAL 18 DAY), 'Đã trả'),
  ('PM20261122002', 'C146', DATE_SUB(NOW(), INTERVAL 22 DAY), 'Đã trả'),
  ('PM20261208004', 'C152', DATE_SUB(NOW(), INTERVAL 7 DAY),  'Đã trả'),
  ('PM20261208004', 'C158', DATE_SUB(NOW(), INTERVAL 7 DAY),  'Đã trả'),
  ('PM20261214005', 'C163', DATE_SUB(NOW(), INTERVAL 4 DAY),  'Đã trả'),
  ('PM20261214005', 'C139', DATE_SUB(NOW(), INTERVAL 4 DAY),  'Đã trả');

-- Hoàn lại trạng thái 'Sẵn sàng' cho các cuốn thuộc phiếu đã hoàn tất
UPDATE `cuonsach`
SET `TrangThai` = 'Sẵn sàng'
WHERE `MaCuonSach` IN ('C119', 'C127', 'C131', 'C146', 'C152', 'C158', 'C163', 'C139');

-- 4.2. Phiếu mượn ĐANG MƯỢN (trong hạn)
INSERT INTO `phieumuon` (`MaPM`, `MaDocGia`, `MaNV`, `NgayMuon`, `NgayTraDuKien`, `TrangThaiTongThe`) VALUES
  ('PM20261224006', 'DG101', 'THU001', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'Đang mượn'),
  ('PM20261225007', 'DG102', 'THU002', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 11 DAY), 'Đang mượn'),
  ('PM20261226008', 'DG110', 'THU001', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), 'Đang mượn'),
  ('PM20261227009', 'DG111', 'ADM001', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 13 DAY), 'Đang mượn');

INSERT INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  -- PM20261224006: Đang mượn 2 cuốn
  ('PM20261224006', 'C118', NULL, 'Đang mượn'),
  ('PM20261224006', 'C125', NULL, 'Đang mượn'),
  -- PM20261225007: Trả lẻ 1 cuốn (C130 Đã trả) + còn đang mượn 1 cuốn (C133)
  ('PM20261225007', 'C130', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Đã trả'),
  ('PM20261225007', 'C133', NULL, 'Đang mượn'),
  -- PM20261226008: Mượn toàn bộ 2 bản sao của DS19 (Nhà Giả Kim -> hết kho sẵn sàng)
  ('PM20261226008', 'C161', NULL, 'Đang mượn'),
  ('PM20261226008', 'C162', NULL, 'Đang mượn'),
  -- PM20261227009: Đang mượn 2 cuốn
  ('PM20261227009', 'C140', NULL, 'Đang mượn'),
  ('PM20261227009', 'C148', NULL, 'Đang mượn');

-- Hoàn lại 'Sẵn sàng' cho cuốn C130 đã trả lẻ trong phiếu PM20261225007
UPDATE `cuonsach` SET `TrangThai` = 'Sẵn sàng' WHERE `MaCuonSach` = 'C130';

-- 4.2b. Lịch sử mượn–trả đã hoàn tất (T7–T11/2026, 7 ngày gần nhất & T1/2027)
-- Giúp biểu đồ Trang chủ/Báo cáo có chuỗi số liệu đầy đủ mà KHÔNG làm đổi tồn kho đang mượn.
INSERT IGNORE INTO `phieumuon` (`MaPM`, `MaDocGia`, `MaNV`, `NgayMuon`, `NgayTraDuKien`, `TrangThaiTongThe`) VALUES
  ('PM20260710001', 'DG107', 'THU001', '2026-07-10 09:00:00', '2026-07-24 00:00:00', 'Hoàn tất'),
  ('PM20260720002', 'DG108', 'THU002', '2026-07-20 14:30:00', '2026-08-03 00:00:00', 'Hoàn tất'),
  ('PM20260808001', 'DG109', 'THU001', '2026-08-08 10:15:00', '2026-08-22 00:00:00', 'Hoàn tất'),
  ('PM20260818002', 'DG113', 'ADM001', '2026-08-18 15:00:00', '2026-09-01 00:00:00', 'Hoàn tất'),
  ('PM20260906001', 'DG114', 'THU002', '2026-09-06 09:20:00', '2026-09-20 00:00:00', 'Hoàn tất'),
  ('PM20260919002', 'DG107', 'THU001', '2026-09-19 11:00:00', '2026-10-03 00:00:00', 'Hoàn tất'),
  ('PM20261005001', 'DG108', 'THU002', '2026-10-05 08:45:00', '2026-10-19 00:00:00', 'Hoàn tất'),
  ('PM20261018002', 'DG109', 'ADM001', '2026-10-18 16:00:00', '2026-11-01 00:00:00', 'Hoàn tất'),
  ('PM20261108001', 'DG114', 'THU001', '2026-11-08 09:30:00', '2026-11-22 00:00:00', 'Hoàn tất'),
  ('PM20261228001', 'DG107', 'THU001', '2026-12-28 09:15:00', '2026-12-30 00:00:00', 'Hoàn tất'),
  ('PM20261229001', 'DG108', 'THU002', '2026-12-29 14:00:00', '2026-12-31 00:00:00', 'Hoàn tất'),
  ('PM20261230001', 'DG109', 'ADM001', '2026-12-30 10:30:00', '2027-01-01 00:00:00', 'Hoàn tất'),
  ('PM20261231001', 'DG113', 'THU001', '2026-12-31 15:20:00', '2027-01-02 00:00:00', 'Hoàn tất'),
  ('PM20270101001', 'DG114', 'THU002', '2027-01-01 09:40:00', '2027-01-02 00:00:00', 'Hoàn tất'),
  ('PM20270102001', 'DG107', 'THU001', '2027-01-02 08:30:00', '2027-01-02 00:00:00', 'Hoàn tất');

-- Đợt 1 (T7–T10/2026): mỗi mã cuốn xuất hiện đúng 1 lần trong đợt để thỏa trigger kho
INSERT IGNORE INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  ('PM20260710001', 'C101', '2026-07-21 10:00:00', 'Đã trả'),
  ('PM20260710001', 'C104', '2026-07-21 10:00:00', 'Đã trả'),
  ('PM20260710001', 'C119', '2026-07-22 15:00:00', 'Đã trả'),
  ('PM20260710001', 'C127', '2026-07-22 15:00:00', 'Đã trả'),
  ('PM20260720002', 'C130', '2026-08-01 09:00:00', 'Đã trả'),
  ('PM20260720002', 'C134', '2026-08-02 11:00:00', 'Đã trả'),
  ('PM20260720002', 'C146', '2026-08-05 16:00:00', 'Đã trả'),
  ('PM20260808001', 'C105', '2026-08-20 09:30:00', 'Đã trả'),
  ('PM20260808001', 'C113', '2026-08-20 09:30:00', 'Đã trả'),
  ('PM20260808001', 'C122', '2026-08-20 09:30:00', 'Đã trả'),
  ('PM20260808001', 'C128', '2026-08-20 09:30:00', 'Đã trả'),
  ('PM20260808001', 'C149', '2026-08-21 14:00:00', 'Đã trả'),
  ('PM20260808001', 'C152', '2026-08-21 14:00:00', 'Đã trả'),
  ('PM20260808001', 'C158', '2026-08-21 14:00:00', 'Đã trả'),
  ('PM20260808001', 'C163', '2026-08-21 14:00:00', 'Đã trả'),
  ('PM20260818002', 'C110', '2026-08-29 10:00:00', 'Đã trả'),
  ('PM20260818002', 'C120', '2026-08-29 10:00:00', 'Đã trả'),
  ('PM20260818002', 'C131', '2026-08-29 10:00:00', 'Đã trả'),
  ('PM20260906001', 'C107', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C114', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C123', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C129', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C135', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C139', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C147', '2026-09-18 09:00:00', 'Đã trả'),
  ('PM20260906001', 'C153', '2026-09-23 15:00:00', 'Đã trả'),
  ('PM20260919002', 'C116', '2026-09-29 11:00:00', 'Đã trả'),
  ('PM20260919002', 'C124', '2026-09-29 11:00:00', 'Đã trả'),
  ('PM20260919002', 'C137', '2026-09-29 11:00:00', 'Đã trả'),
  ('PM20260919002', 'C156', '2026-09-29 11:00:00', 'Đã trả'),
  ('PM20260919002', 'C164', '2026-09-29 11:00:00', 'Đã trả'),
  ('PM20261005001', 'C108', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C115', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C126', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C132', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C138', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C141', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C151', '2026-10-16 09:00:00', 'Đã trả'),
  ('PM20261005001', 'C154', '2026-10-22 14:30:00', 'Đã trả'),
  ('PM20261005001', 'C159', '2026-10-22 14:30:00', 'Đã trả'),
  ('PM20261018002', 'C111', '2026-10-29 10:00:00', 'Đã trả'),
  ('PM20261018002', 'C117', '2026-10-29 10:00:00', 'Đã trả'),
  ('PM20261018002', 'C143', '2026-10-29 10:00:00', 'Đã trả'),
  ('PM20261018002', 'C144', '2026-10-29 10:00:00', 'Đã trả'),
  ('PM20261018002', 'C157', '2026-10-29 10:00:00', 'Đã trả'),
  ('PM20261018002', 'C165', '2026-10-29 10:00:00', 'Đã trả');

UPDATE `cuonsach`
SET `TrangThai` = 'Sẵn sàng'
WHERE `MaCuonSach` IN (
  'C101','C104','C105','C107','C108','C110','C111','C113','C114','C115',
  'C116','C117','C119','C120','C122','C123','C124','C126','C127','C128',
  'C129','C130','C131','C132','C134','C135','C137','C138','C139','C141',
  'C143','C144','C146','C147','C149','C151','C152','C153','C154','C156',
  'C157','C158','C159','C163','C164','C165'
);

-- Đợt 2 (T11/2026)
INSERT IGNORE INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  ('PM20261108001', 'C102', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C106', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C109', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C112', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C120', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C127', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C130', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C139', '2026-11-20 09:00:00', 'Đã trả'),
  ('PM20261108001', 'C146', '2026-11-24 16:00:00', 'Đã trả');

UPDATE `cuonsach`
SET `TrangThai` = 'Sẵn sàng'
WHERE `MaCuonSach` IN ('C102','C106','C109','C112','C120','C127','C130','C139','C146');

-- Đợt 3 (7 ngày gần nhất & đầu T1/2027)
INSERT IGNORE INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  ('PM20261228001', 'C101', '2026-12-30 10:00:00', 'Đã trả'),
  ('PM20261228001', 'C119', '2026-12-30 10:00:00', 'Đã trả'),
  ('PM20261228001', 'C127', '2026-12-30 10:00:00', 'Đã trả'),
  ('PM20261229001', 'C104', '2026-12-31 11:00:00', 'Đã trả'),
  ('PM20261229001', 'C131', '2026-12-31 11:00:00', 'Đã trả'),
  ('PM20261229001', 'C146', '2026-12-31 11:00:00', 'Đã trả'),
  ('PM20261229001', 'C152', '2026-12-31 11:00:00', 'Đã trả'),
  ('PM20261230001', 'C122', '2027-01-01 09:30:00', 'Đã trả'),
  ('PM20261230001', 'C158', '2027-01-02 08:15:00', 'Đã trả'),
  ('PM20261231001', 'C113', '2027-01-02 08:20:00', 'Đã trả'),
  ('PM20261231001', 'C128', '2027-01-02 08:20:00', 'Đã trả'),
  ('PM20261231001', 'C139', '2027-01-02 08:20:00', 'Đã trả'),
  ('PM20261231001', 'C149', '2027-01-02 08:20:00', 'Đã trả'),
  ('PM20261231001', 'C163', '2027-01-02 08:20:00', 'Đã trả'),
  ('PM20270101001', 'C105', '2027-01-02 08:40:00', 'Đã trả'),
  ('PM20270101001', 'C120', '2027-01-02 08:40:00', 'Đã trả'),
  ('PM20270101001', 'C134', '2027-01-02 08:40:00', 'Đã trả'),
  ('PM20270101001', 'C151', '2027-01-02 08:40:00', 'Đã trả'),
  ('PM20270101001', 'C164', '2027-01-02 08:40:00', 'Đã trả'),
  ('PM20270102001', 'C107', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C116', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C123', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C130', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C147', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C156', '2027-01-02 09:00:00', 'Đã trả'),
  ('PM20270102001', 'C165', '2027-01-02 09:00:00', 'Đã trả');

UPDATE `cuonsach`
SET `TrangThai` = 'Sẵn sàng'
WHERE `MaCuonSach` IN (
  'C101','C104','C105','C107','C113','C116','C119','C120','C122','C123',
  'C127','C128','C130','C131','C134','C139','C146','C147','C149','C151',
  'C152','C156','C158','C163','C164','C165'
);

-- 4.3. Phiếu mượn QUÁ HẠN (Đang mượn & NgayTraDuKien < CURDATE())
INSERT INTO `phieumuon` (`MaPM`, `MaDocGia`, `MaNV`, `NgayMuon`, `NgayTraDuKien`, `TrangThaiTongThe`) VALUES
  ('PM20261203010', 'DG105', 'THU001', DATE_SUB(NOW(), INTERVAL 24 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Đang mượn'),
  ('PM20261206011', 'DG106', 'THU002', DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(CURDATE(), INTERVAL 7 DAY),  'Đang mượn'),
  ('PM20261210012', 'DG112', 'THU001', DATE_SUB(NOW(), INTERVAL 17 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY),  'Đang mượn');

INSERT INTO `ct_phieumuon` (`MaPM`, `MaCuonSach`, `NgayTraThucTe`, `TrangThai`) VALUES
  ('PM20261203010', 'C121', NULL, 'Đang mượn'),
  ('PM20261203010', 'C136', NULL, 'Đang mượn'),
  ('PM20261206011', 'C142', NULL, 'Đang mượn'),
  ('PM20261210012', 'C150', NULL, 'Đang mượn'),
  ('PM20261210012', 'C155', NULL, 'Đang mượn');

-- ============================================================================
-- MODULE 5: PHIẾU PHẠT MẪU (Đủ 2 trạng thái: Chưa thanh toán & Đã thanh toán)
-- Mức phạt trễ hạn chuẩn của hệ thống: 5.000đ / ngày (fn_TinhTienPhat)
-- ============================================================================

INSERT INTO `phieuphat` (`MaDocGia`, `MaNV`, `MaPM`, `SoTien`, `LyDo`, `TrangThai`, `NgayTao`, `NgayThanhToan`) VALUES
  ('DG105', 'THU001', 'PM20261203010',  50000.00, 'Trễ hạn trả sách 10 ngày đối với phiếu PM20261203010 (5.000đ/ngày)', 'Chưa thanh toán', DATE_SUB(NOW(), INTERVAL 2 DAY),  NULL),
  ('DG106', 'THU002', 'PM20261206011',  35000.00, 'Trễ hạn trả sách 7 ngày đối với phiếu PM20261206011 (5.000đ/ngày)',  'Chưa thanh toán', DATE_SUB(NOW(), INTERVAL 1 DAY),  NULL),
  ('DG103', 'ADM001', NULL,             80000.00, 'Làm rách bìa cứng và mất trang phụ lục sách Tâm lý học đám đông (C103)', 'Chưa thanh toán', DATE_SUB(NOW(), INTERVAL 5 DAY),  NULL),
  ('DG113', 'THU002', 'PM20261122002',  15000.00, 'Trả trễ hạn 3 ngày cuốn sách C131 (Mắt Biếc)',                       'Đã thanh toán',   DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 17 DAY)),
  ('DG108', 'THU001', 'PM20261202002',  20000.00, 'Làm cong gáy và bẩn bìa sách khi hoàn trả phiếu PM20261202002',      'Đã thanh toán',   DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)),
  ('DG109', 'ADM001', 'PM20261115001',  25000.00, 'Phí cấp lại thẻ thư viện bị mất cho độc giả Lê Thị Mai',             'Đã thanh toán',   DATE_SUB(NOW(), INTERVAL 25 DAY), DATE_SUB(NOW(), INTERVAL 25 DAY));

-- ============================================================================
-- MODULE 6: THÔNG BÁO HỆ THỐNG MẪU (Đủ 4 loại: QUA_HAN, HET_KHO, PHIEU_PHAT, HE_THONG)
-- ============================================================================

INSERT INTO `thongbao` (`Loai`, `TieuDe`, `NoiDung`, `LienKet`, `DaDoc`, `NgayTao`) VALUES
  ('QUA_HAN',
   'Phiếu mượn PM20261203010 đã quá hạn 10 ngày',
   'Độc giả Nguyễn Tấn Đạt (DG105) chưa hoàn trả 2 cuốn sách thuộc phiếu PM20261203010. Cần liên hệ nhắc trả và tính phí phạt.',
   '/borrow-tickets', 0, DATE_SUB(NOW(), INTERVAL 2 HOUR)),

  ('QUA_HAN',
   'Phiếu mượn PM20261206011 đã quá hạn 7 ngày',
   'Độc giả Nguyễn Hoàng Yến (DG106) chưa hoàn trả cuốn Lược Sử Thời Gian (C142).',
   '/borrow-tickets', 0, DATE_SUB(NOW(), INTERVAL 6 HOUR)),

  ('QUA_HAN',
   'Phiếu mượn PM20261210012 đã quá hạn 3 ngày',
   'Độc giả Hoàng Đức Thịnh (DG112) quá hạn trả 2 cuốn sách (C150, C155).',
   '/borrow-tickets', 0, DATE_SUB(NOW(), INTERVAL 12 HOUR)),

  ('HET_KHO',
   'Đầu sách "Nhà Giả Kim" (DS19) tạm hết bản sao sẵn sàng',
   'Toàn bộ 2/2 cuốn của đầu sách DS19 tại Kệ B2 — Tầng 1 hiện đang được mượn. Cân nhắc nhập bổ sung kho.',
   '/books', 0, DATE_SUB(NOW(), INTERVAL 1 DAY)),

  ('PHIEU_PHAT',
   'Còn 3 phiếu phạt chưa thanh toán (tổng 165.000đ)',
   'Có 3 phiếu phạt đang chờ thu tiền từ các độc giả DG105, DG106 và DG103.',
   '/fines', 0, DATE_SUB(NOW(), INTERVAL 1 DAY)),

  ('PHIEU_PHAT',
   'Đã thu thành công phiếu phạt của độc giả Võ Minh Thư (DG113)',
   'Thủ thư Nguyễn Hoàng Nam (THU002) đã xác nhận thu 15.000đ cho phiếu mượn PM20261122002.',
   '/fines', 1, DATE_SUB(NOW(), INTERVAL 17 DAY)),

  ('HE_THONG',
   'Cập nhật dữ liệu danh mục sách & vị trí kệ BookHub v2',
   'Hệ thống đã hoàn tất chuẩn hóa 20 đầu sách, 65 bản sao cuốn sách và thông tin email/hạn thẻ cho 15 bạn đọc.',
   '/books', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),

  ('HE_THONG',
   'Nhắc kiểm kê định kỳ kho sách cuối tháng',
   'Thủ thư kiểm tra tình trạng vật lý các cuốn sách bị hỏng (C103, C145, C160) và cập nhật báo cáo kho.',
   '/reports', 1, DATE_SUB(NOW(), INTERVAL 3 DAY));
