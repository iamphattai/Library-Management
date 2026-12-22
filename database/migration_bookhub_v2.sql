-- ============================================================================
-- BookHub Migration v2 (SCRUM-11)
-- Tương thích MySQL 8.0+ và MariaDB 10.4+ (XAMPP)
-- Chạy sau khi đã import database/schema/bookhub_init.sql vào database bookhub_db
-- ============================================================================

SET NAMES utf8mb4;

-- 1. Mở rộng bảng nhanvien (phục vụ Hồ sơ cá nhân, Quản trị Nhân sự & Email OTP)
ALTER TABLE `nhanvien`
  ADD COLUMN `Email` VARCHAR(150) NULL AFTER `HoTen`,
  ADD COLUMN `DiaChi` VARCHAR(255) NULL AFTER `DienThoai`,
  ADD COLUMN `NgayThamGia` DATE NULL AFTER `DiaChi`,
  ADD COLUMN `TrangThai` ENUM('HOAT_DONG', 'TAM_KHOA') NOT NULL DEFAULT 'HOAT_DONG' AFTER `NgayThamGia`,
  ADD UNIQUE KEY `UQ_NhanVien_Email` (`Email`);

-- 2. Mở rộng bảng dausach (Nhà xuất bản & Mô tả Rich Text Editor)
ALTER TABLE `dausach`
  ADD COLUMN `NhaXuatBan` VARCHAR(150) NULL AFTER `TacGia`,
  ADD COLUMN `MoTa` LONGTEXT NULL AFTER `MaTheLoai`;

-- 3. Mở rộng bảng cuonsach (Vị trí kệ hiển thị trong Chi tiết Đầu sách & Public Catalog)
ALTER TABLE `cuonsach`
  ADD COLUMN `ViTriKe` VARCHAR(100) NOT NULL DEFAULT 'Kệ A1 — Tầng 1' AFTER `MaDauSach`;

-- 4. Mở rộng bảng docgia (Email & Hạn thẻ thư viện)
ALTER TABLE `docgia`
  ADD COLUMN `Email` VARCHAR(150) NULL AFTER `DienThoai`,
  ADD COLUMN `HanThe` DATE NULL AFTER `Email`;

-- 5. Bảng lưu nhiều ảnh bìa/xem trước cho Đầu sách (tối đa 5 ảnh/đầu sách)
CREATE TABLE IF NOT EXISTS `sach_hinhanh` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `MaDauSach` VARCHAR(20) NOT NULL,
  `DuongDan` VARCHAR(255) NOT NULL,
  `LaAnhBia` TINYINT(1) NOT NULL DEFAULT 0,
  `ThuTu` INT NOT NULL DEFAULT 0,
  `NgayTao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `IDX_SachHinhAnh_MaDauSach` (`MaDauSach`),
  CONSTRAINT `FK_SachHinhAnh_DauSach`
    FOREIGN KEY (`MaDauSach`) REFERENCES `dausach` (`MaDauSach`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng lưu mã OTP Quên mật khẩu (hash bcrypt/sha256, hiệu lực 10 phút)
CREATE TABLE IF NOT EXISTS `password_reset_otps` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `MaNV` VARCHAR(10) NOT NULL,
  `Email` VARCHAR(150) NOT NULL,
  `OtpHash` VARCHAR(255) NOT NULL,
  `HetHanLuc` DATETIME NOT NULL,
  `DaSuDung` TINYINT(1) NOT NULL DEFAULT 0,
  `NgayTao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `IDX_PasswordReset_Email` (`Email`, `DaSuDung`),
  KEY `IDX_PasswordReset_MaNV` (`MaNV`),
  CONSTRAINT `FK_PasswordReset_NhanVien`
    FOREIGN KEY (`MaNV`) REFERENCES `nhanvien` (`MaNV`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng Thông báo hệ thống (cảnh báo quá hạn, hết kho, phiếu phạt)
CREATE TABLE IF NOT EXISTS `thongbao` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `Loai` ENUM('QUA_HAN', 'HET_KHO', 'PHIEU_PHAT', 'HE_THONG') NOT NULL DEFAULT 'HE_THONG',
  `TieuDe` VARCHAR(200) NOT NULL,
  `NoiDung` TEXT NOT NULL,
  `LienKet` VARCHAR(255) NULL,
  `DaDoc` TINYINT(1) NOT NULL DEFAULT 0,
  `NgayTao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `IDX_ThongBao_DaDoc_NgayTao` (`DaDoc`, `NgayTao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bổ sung Index tối ưu tìm kiếm, lọc và phân trang
CREATE INDEX `IDX_DauSach_TenSach` ON `dausach` (`TenSach`);
CREATE INDEX `IDX_PhieuMuon_TrangThai_Ngay` ON `phieumuon` (`TrangThaiTongThe`, `NgayTraDuKien`);
CREATE INDEX `IDX_PhieuPhat_TrangThai` ON `phieuphat` (`TrangThai`, `NgayTao`);
