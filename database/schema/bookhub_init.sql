-- ============================================================================
-- BookHub Database Schema & Initial Data
-- Database: bookhub_db | Collation: utf8mb4_unicode_ci (MySQL 8.0+ / MariaDB 10.4+)
-- ============================================================================

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ct_phieumuon`
--

DROP TABLE IF EXISTS `ct_phieumuon`;
CREATE TABLE `ct_phieumuon` (
  `MaPM` varchar(20) NOT NULL,
  `MaCuonSach` varchar(20) NOT NULL,
  `NgayTraThucTe` datetime DEFAULT NULL,
  `TrangThai` varchar(50) DEFAULT 'Đang mượn',
  PRIMARY KEY (`MaPM`,`MaCuonSach`),
  KEY `FK_CTPM_CuonSach` (`MaCuonSach`),
  CONSTRAINT `FK_CTPM_CuonSach` FOREIGN KEY (`MaCuonSach`) REFERENCES `cuonsach` (`MaCuonSach`) ON DELETE RESTRICT,
  CONSTRAINT `FK_CTPM_PhieuMuon` FOREIGN KEY (`MaPM`) REFERENCES `phieumuon` (`MaPM`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `ct_phieumuon` WRITE;
INSERT INTO `ct_phieumuon` VALUES
  ('PM20261201001','C107','2026-12-08 10:35:05','Đã trả'),
  ('PM20261201001','C112','2026-12-08 10:35:05','Đã trả'),
  ('PM20261202002','C101','2026-12-09 10:51:19','Đã trả'),
  ('PM20261202002','C113','2026-12-09 10:51:19','Đã trả'),
  ('PM20261205003','C108','2026-12-12 12:34:03','Đã trả'),
  ('PM20261205003','C111','2026-12-12 12:34:03','Đã trả');
UNLOCK TABLES;

DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_MuonSach_CapNhatTrangThai` BEFORE INSERT ON `ct_phieumuon` FOR EACH ROW BEGIN
    DECLARE v_TrangThai VARCHAR(50);
    DECLARE v_TinhTrang VARCHAR(50);
    DECLARE v_NotFound BOOLEAN DEFAULT FALSE;
    DECLARE CONTINUE HANDLER FOR NOT FOUND
    BEGIN
        SET v_NotFound = TRUE;
    END;

    SELECT TrangThai, TinhTrang INTO v_TrangThai, v_TinhTrang
    FROM cuonsach
    WHERE MaCuonSach = NEW.MaCuonSach
    LIMIT 1;

    IF v_TrangThai IS NULL OR v_TrangThai != 'Sẵn sàng' OR v_TinhTrang != 'Bình Thường' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Cuốn sách này không có sẵn trong kho để cho mượn!';
    ELSE
        UPDATE cuonsach
        SET TrangThai = 'Đang mượn'
        WHERE MaCuonSach = NEW.MaCuonSach;
    END IF;
END */;;
DELIMITER ;

DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_TraSach_XuLyTuDong` AFTER UPDATE ON `ct_phieumuon` FOR EACH ROW BEGIN
    DECLARE v_NgayTraDuKien DATETIME;
    DECLARE v_MaDocGia VARCHAR(20);
    DECLARE v_MaNV VARCHAR(10);
    DECLARE v_TienPhat DECIMAL(18,2);
    DECLARE v_SoSachChuaTra INT;

    IF NEW.TrangThai = 'Đã trả' AND (OLD.TrangThai IS NULL OR OLD.TrangThai <> 'Đã trả') THEN
        UPDATE cuonsach
        SET TrangThai = 'Sẵn sàng'
        WHERE MaCuonSach = NEW.MaCuonSach;

        SELECT NgayTraDuKien, MaDocGia, MaNV INTO v_NgayTraDuKien, v_MaDocGia, v_MaNV
        FROM phieumuon WHERE MaPM = NEW.MaPM;

        SET v_TienPhat = fn_TinhTienPhat(DATE(v_NgayTraDuKien), DATE(IFNULL(NEW.NgayTraThucTe, NOW())));
        IF v_TienPhat > 0 THEN
            INSERT INTO phieuphat (MaDocGia, MaNV, MaPM, SoTien, LyDo, TrangThai, NgayTao)
            VALUES (v_MaDocGia, v_MaNV, NEW.MaPM, v_TienPhat, CONCAT('Trả trễ hạn cuốn sách ', NEW.MaCuonSach), 'Chưa thanh toán', NOW());
        END IF;

        SELECT COUNT(*) INTO v_SoSachChuaTra FROM ct_phieumuon
        WHERE MaPM = NEW.MaPM AND (TrangThai IS NULL OR TrangThai <> 'Đã trả');

        IF v_SoSachChuaTra = 0 THEN
            UPDATE phieumuon SET TrangThaiTongThe = 'Hoàn tất' WHERE MaPM = NEW.MaPM;
        END IF;
    END IF;
END */;;
DELIMITER ;

--
-- Table structure for table `cuonsach`
--

DROP TABLE IF EXISTS `cuonsach`;
CREATE TABLE `cuonsach` (
  `MaCuonSach` varchar(20) NOT NULL,
  `MaDauSach` varchar(20) NOT NULL,
  `TrangThai` enum('Sẵn sàng','Đang mượn') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'Sẵn sàng',
  `TinhTrang` enum('Bình Thường','Bị Hỏng') DEFAULT 'Bình Thường',
  PRIMARY KEY (`MaCuonSach`),
  KEY `FK_CuonSach_DauSach` (`MaDauSach`),
  CONSTRAINT `FK_CuonSach_DauSach` FOREIGN KEY (`MaDauSach`) REFERENCES `dausach` (`MaDauSach`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `cuonsach` WRITE;
INSERT INTO `cuonsach` VALUES
  ('C101','DS11','Sẵn sàng','Bình Thường'),
  ('C102','DS11','Đang mượn','Bình Thường'),
  ('C103','DS11','Sẵn sàng','Bị Hỏng'),
  ('C104','DS12','Sẵn sàng','Bình Thường'),
  ('C105','DS12','Sẵn sàng','Bình Thường'),
  ('C106','DS13','Đang mượn','Bình Thường'),
  ('C107','DS11','Sẵn sàng','Bình Thường'),
  ('C108','DS11','Sẵn sàng','Bình Thường'),
  ('C109','DS11','Sẵn sàng','Bình Thường'),
  ('C110','DS13','Sẵn sàng','Bình Thường'),
  ('C111','DS13','Sẵn sàng','Bình Thường'),
  ('C112','DS13','Sẵn sàng','Bình Thường'),
  ('C113','DS12','Sẵn sàng','Bình Thường'),
  ('C114','DS12','Sẵn sàng','Bình Thường'),
  ('C115','DS12','Sẵn sàng','Bình Thường'),
  ('C116','DS14','Sẵn sàng','Bình Thường'),
  ('C117','DS14','Sẵn sàng','Bình Thường');
UNLOCK TABLES;

--
-- Table structure for table `dausach`
--

DROP TABLE IF EXISTS `dausach`;
CREATE TABLE `dausach` (
  `MaDauSach` varchar(20) NOT NULL,
  `TenSach` varchar(255) NOT NULL,
  `TacGia` varchar(100) DEFAULT NULL,
  `NamXuatBan` smallint DEFAULT NULL,
  `MaTheLoai` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`MaDauSach`),
  KEY `FK_DauSach_TheLoai` (`MaTheLoai`),
  CONSTRAINT `FK_DauSach_TheLoai` FOREIGN KEY (`MaTheLoai`) REFERENCES `theloai` (`MaTheLoai`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `dausach` WRITE;
INSERT INTO `dausach` VALUES
  ('DS11','Tâm lý học đám đông','Gustave Le Bon',2020,'TL04'),
  ('DS12','Sapiens - Lược sử loài người','Yuval Noah Harari',2018,'TL11'),
  ('DS13','Việt Nam sử lược','Trần Trọng Kim',2015,'TL11'),
  ('DS14','Dune - Xứ cát','Frank Herbert',2021,'TL12');
UNLOCK TABLES;

--
-- Table structure for table `docgia`
--

DROP TABLE IF EXISTS `docgia`;
CREATE TABLE `docgia` (
  `MaDocGia` varchar(20) NOT NULL,
  `HoTen` varchar(100) NOT NULL,
  `NgaySinh` date DEFAULT NULL,
  `DiaChi` varchar(255) DEFAULT NULL,
  `DienThoai` varchar(15) DEFAULT NULL,
  `TrangThai` varchar(20) DEFAULT 'Hoạt Động',
  PRIMARY KEY (`MaDocGia`),
  UNIQUE KEY `DienThoai` (`DienThoai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `docgia` WRITE;
INSERT INTO `docgia` VALUES
  ('DG101','Nguyễn Thị Tuyết','2002-12-15','Quận 1, TP.HCM','0911222333','Hoạt Động'),
  ('DG102','Trần Hữu Nam','1998-07-22','Quận 3, TP.HCM','0922333444','Hoạt Động'),
  ('DG103','Lê Văn Khôi','2001-03-05','Bình Thạnh, TP.HCM','0933444555','Bị Khóa'),
  ('DG104','Phạm Quỳnh Như','2005-09-10','Thủ Đức, TP.HCM','0944555666','Bị Khóa'),
  ('DG105','Nguyễn Tấn Đạt','1995-11-20','Gò Vấp, TP.HCM','0955666777','Hoạt Động'),
  ('DG106','Nguyễn Hoàng Yến','2004-08-08','Quận 7, TP.HCM','0988666777','Hoạt Động'),
  ('DG107','Vũ Đồng Hành','2003-04-18','Tân Bình, TP.HCM','0977888999','Hoạt Động'),
  ('DG108','Nguyễn Văn Hùng','2003-05-15','Quận 5, TP.HCM','0966111222','Hoạt Động'),
  ('DG109','Lê Thị Mai','2004-11-12','Quận 10, TP.HCM','0977222333','Hoạt Động');
UNLOCK TABLES;

--
-- Table structure for table `nhanvien`
--

DROP TABLE IF EXISTS `nhanvien`;
CREATE TABLE `nhanvien` (
  `MaNV` varchar(10) NOT NULL,
  `HoTen` varchar(100) NOT NULL,
  `DienThoai` varchar(15) DEFAULT NULL,
  PRIMARY KEY (`MaNV`),
  UNIQUE KEY `DienThoai` (`DienThoai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `nhanvien` WRITE;
INSERT INTO `nhanvien` VALUES
  ('ADM001','Trần Minh Khoa','0989111222'),
  ('THU001','Lê Minh Anh','0989333444'),
  ('THU002','Nguyễn Hoàng Nam','0989555666');
UNLOCK TABLES;

--
-- Table structure for table `phieumuon`
--

DROP TABLE IF EXISTS `phieumuon`;
CREATE TABLE `phieumuon` (
  `MaPM` varchar(20) NOT NULL,
  `MaDocGia` varchar(20) NOT NULL,
  `MaNV` varchar(10) NOT NULL,
  `NgayMuon` datetime DEFAULT CURRENT_TIMESTAMP,
  `NgayTraDuKien` datetime NOT NULL,
  `TrangThaiTongThe` varchar(50) DEFAULT 'Đang xử lý',
  PRIMARY KEY (`MaPM`),
  KEY `FK_PhieuMuon_DocGia` (`MaDocGia`),
  KEY `FK_PhieuMuon_NhanVien` (`MaNV`),
  CONSTRAINT `FK_PhieuMuon_DocGia` FOREIGN KEY (`MaDocGia`) REFERENCES `docgia` (`MaDocGia`) ON DELETE RESTRICT,
  CONSTRAINT `FK_PhieuMuon_NhanVien` FOREIGN KEY (`MaNV`) REFERENCES `nhanvien` (`MaNV`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `phieumuon` WRITE;
INSERT INTO `phieumuon` VALUES
  ('PM20261201001','DG101','THU001','2026-12-01 09:15:00','2026-12-15 00:00:00','Hoàn tất'),
  ('PM20261202002','DG108','THU001','2026-12-02 10:34:49','2026-12-16 00:00:00','Hoàn tất'),
  ('PM20261205003','DG107','THU002','2026-12-05 14:20:00','2026-12-19 00:00:00','Hoàn tất');
UNLOCK TABLES;

DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_KiemTraDocGiaQuaHan` BEFORE INSERT ON `phieumuon` FOR EACH ROW BEGIN
    DECLARE v_SoPhieuQuaHan INT;
    SELECT COUNT(*) INTO v_SoPhieuQuaHan
    FROM phieumuon p
    WHERE p.MaDocGia = NEW.MaDocGia
      AND p.TrangThaiTongThe IN ('Đang xử lý', 'Đang mượn')
      AND p.NgayTraDuKien < CURDATE();

    IF v_SoPhieuQuaHan > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Độc giả đang có sách mượn quá hạn chưa trả!';
    END IF;

    IF fn_DemSoSachDangMuon(NEW.MaDocGia) >= 5 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Độc giả đã mượn đủ 5 cuốn!';
    END IF;
END */;;
DELIMITER ;

DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_XoaPhieuMuon_HoanTonKho` BEFORE DELETE ON `phieumuon` FOR EACH ROW BEGIN
    UPDATE cuonsach
    SET TrangThai = 'Sẵn sàng'
    WHERE MaCuonSach IN (
        SELECT MaCuonSach
        FROM ct_phieumuon
        WHERE MaPM = OLD.MaPM AND TrangThai = 'Đang mượn'
    );
END */;;
DELIMITER ;

--
-- Table structure for table `phieuphat`
--

DROP TABLE IF EXISTS `phieuphat`;
CREATE TABLE `phieuphat` (
  `MaPhieuPhat` int NOT NULL AUTO_INCREMENT,
  `MaDocGia` varchar(20) NOT NULL,
  `MaNV` varchar(10) NOT NULL,
  `MaPM` varchar(20) DEFAULT NULL,
  `SoTien` decimal(10,2) NOT NULL,
  `LyDo` varchar(255) NOT NULL,
  `TrangThai` varchar(50) DEFAULT 'Chưa thanh toán',
  `NgayTao` datetime DEFAULT CURRENT_TIMESTAMP,
  `NgayThanhToan` datetime DEFAULT NULL,
  PRIMARY KEY (`MaPhieuPhat`),
  KEY `FK_PhieuPhat_DocGia` (`MaDocGia`),
  KEY `FK_PhieuPhat_NhanVien` (`MaNV`),
  KEY `FK_PhieuPhat_PhieuMuon` (`MaPM`),
  CONSTRAINT `FK_PhieuPhat_DocGia` FOREIGN KEY (`MaDocGia`) REFERENCES `docgia` (`MaDocGia`) ON DELETE RESTRICT,
  CONSTRAINT `FK_PhieuPhat_NhanVien` FOREIGN KEY (`MaNV`) REFERENCES `nhanvien` (`MaNV`) ON DELETE RESTRICT,
  CONSTRAINT `FK_PhieuPhat_PhieuMuon` FOREIGN KEY (`MaPM`) REFERENCES `phieumuon` (`MaPM`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `taikhoan`
--

DROP TABLE IF EXISTS `taikhoan`;
CREATE TABLE `taikhoan` (
  `MatKhau` varchar(255) NOT NULL,
  `MaNV` varchar(10) DEFAULT NULL,
  `role` enum('NHANVIEN','ADMIN') NOT NULL DEFAULT 'NHANVIEN',
  `id` int NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`),
  UNIQUE KEY `MaNV` (`MaNV`),
  CONSTRAINT `FK_TaiKhoan_NhanVien` FOREIGN KEY (`MaNV`) REFERENCES `nhanvien` (`MaNV`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `taikhoan` WRITE;
-- Mật khẩu mẫu mặc định (bcrypt): "password" — chỉ dùng cho dev/test local
INSERT INTO `taikhoan` VALUES
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','ADM001','ADMIN',1),
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','THU001','NHANVIEN',2),
  ('$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','THU002','NHANVIEN',3);
UNLOCK TABLES;

--
-- Table structure for table `theloai`
--

DROP TABLE IF EXISTS `theloai`;
CREATE TABLE `theloai` (
  `MaTheLoai` varchar(10) NOT NULL,
  `TenTheLoai` varchar(100) NOT NULL,
  `MoTa` text,
  PRIMARY KEY (`MaTheLoai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `theloai` WRITE;
INSERT INTO `theloai` VALUES
  ('TL01','CNTT','Công nghệ thông tin & Lập trình'),
  ('TL02','Văn học','Tác phẩm văn học trong nước và thế giới'),
  ('TL03','Kinh tế','Kinh tế, tài chính và quản trị'),
  ('TL04','Khoa học','Khoa học tự nhiên & Tâm lý học'),
  ('TL05','Kỹ năng','Kỹ năng sống và phát triển bản thân'),
  ('TL10','Tâm lý học','Nghiên cứu hành vi và nhận thức'),
  ('TL11','Lịch sử','Lịch sử Việt Nam và Thế giới'),
  ('TL12','Tiểu thuyết','Văn học hư cấu và viễn tưởng');
UNLOCK TABLES;

--
-- Functions & Stored Procedures
--

/*!50003 DROP FUNCTION IF EXISTS `fn_DemSoSachDangMuon` */;
DELIMITER ;;
CREATE FUNCTION `fn_DemSoSachDangMuon`(p_MaDocGia VARCHAR(50)) RETURNS int
    READS SQL DATA
BEGIN
    DECLARE v_TongSach INT;
    SELECT COUNT(ct.MaCuonSach) INTO v_TongSach
    FROM phieumuon pm
    JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
    WHERE pm.MaDocGia = p_MaDocGia AND ct.TrangThai = 'Đang mượn';
    RETURN IFNULL(v_TongSach, 0);
END ;;
DELIMITER ;

/*!50003 DROP FUNCTION IF EXISTS `fn_TinhTienPhat` */;
DELIMITER ;;
CREATE FUNCTION `fn_TinhTienPhat`(p_NgayTraDuKien DATE, p_NgayTraThucTe DATE) RETURNS decimal(18,2)
    READS SQL DATA
BEGIN
    DECLARE v_TienPhat DECIMAL(18,2) DEFAULT 0;
    DECLARE v_SoNgayTre INT;
    DECLARE v_NgayTra DATE;
    SET v_NgayTra = IFNULL(p_NgayTraThucTe, CURDATE());
    SET v_SoNgayTre = DATEDIFF(v_NgayTra, p_NgayTraDuKien);
    IF v_SoNgayTre > 0 THEN
        SET v_TienPhat = v_SoNgayTre * 5000;
    END IF;
    RETURN v_TienPhat;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `CapNhatDauSach` */;
DELIMITER ;;
CREATE PROCEDURE `CapNhatDauSach`(
    IN p_MaDauSach VARCHAR(20),
    IN p_TenSach VARCHAR(255),
    IN p_MaTheLoai VARCHAR(10),
    IN p_TacGia VARCHAR(100),
    IN p_NamXB INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF p_MaTheLoai IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM theloai WHERE MaTheLoai = p_MaTheLoai) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã thể loại không tồn tại!';
        END IF;
    END IF;
    UPDATE dausach
    SET TenSach = COALESCE(p_TenSach, TenSach),
        MaTheLoai = COALESCE(p_MaTheLoai, MaTheLoai),
        TacGia = COALESCE(p_TacGia, TacGia),
        NamXuatBan = COALESCE(p_NamXB, NamXuatBan)
    WHERE MaDauSach = p_MaDauSach;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `CapNhatDocGia` */;
DELIMITER ;;
CREATE PROCEDURE `CapNhatDocGia`(
    IN MaDocGiaMoi VARCHAR(20),
    IN HoTenMoi VARCHAR(100),
    IN NgaySinhMoi DATE,
    IN DiaChiMoi VARCHAR(255),
    IN DienThoaiMoi VARCHAR(15)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM docgia WHERE MaDocGia = MaDocGiaMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Độc Giả không tồn tại!';
    ELSE
        UPDATE docgia
        SET HoTen = COALESCE(HoTenMoi, HoTen),
            NgaySinh = COALESCE(NgaySinhMoi, NgaySinh),
            DiaChi = COALESCE(DiaChiMoi, DiaChi),
            DienThoai = COALESCE(DienThoaiMoi, DienThoai)
        WHERE MaDocGia = MaDocGiaMoi;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `CapNhatNhanVien` */;
DELIMITER ;;
CREATE PROCEDURE `CapNhatNhanVien`(
    IN MaNVMoi VARCHAR(10),
    IN HoTenMoi VARCHAR(100),
    IN DienThoaiMoi VARCHAR(15),
    IN MatKhauMoi VARCHAR(255),
    IN RoleMoi VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM nhanvien WHERE MaNV = MaNVMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Nhân Viên không tồn tại!';
    ELSEIF DienThoaiMoi IS NOT NULL AND EXISTS (
        SELECT 1 FROM nhanvien WHERE DienThoai = DienThoaiMoi AND MaNV <> MaNVMoi
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Số điện thoại đã tồn tại cho nhân viên khác!';
    ELSE
        UPDATE nhanvien
        SET HoTen = COALESCE(HoTenMoi, HoTen),
            DienThoai = COALESCE(DienThoaiMoi, DienThoai)
        WHERE MaNV = MaNVMoi;
        UPDATE taikhoan
        SET MatKhau = COALESCE(MatKhauMoi, MatKhau),
            role = COALESCE(RoleMoi, role)
        WHERE MaNV = MaNVMoi;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `CapNhatTheLoai` */;
DELIMITER ;;
CREATE PROCEDURE `CapNhatTheLoai`(
    IN MaTheLoaiMoi VARCHAR(10),
    IN TenTheLoaiMoi VARCHAR(100),
    IN MoTaMoi TEXT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM theloai WHERE MaTheLoai = MaTheLoaiMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Thể Loại không tồn tại!';
    ELSE
        UPDATE theloai
        SET TenTheLoai = COALESCE(TenTheLoaiMoi, TenTheLoai),
            MoTa = COALESCE(MoTaMoi, MoTa)
        WHERE MaTheLoai = MaTheLoaiMoi;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `GiaHanSach` */;
DELIMITER ;;
CREATE PROCEDURE `GiaHanSach`(
    IN p_MaPM VARCHAR(20),
    IN p_SoNgayThem INT
)
BEGIN
    DECLARE v_TrangThai VARCHAR(50);
    DECLARE v_NgayTraDuKien DATETIME;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    SELECT TrangThaiTongThe, NgayTraDuKien INTO v_TrangThai, v_NgayTraDuKien
    FROM phieumuon WHERE MaPM = p_MaPM FOR UPDATE;

    IF v_TrangThai IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy phiếu mượn!';
    ELSEIF v_TrangThai = 'Hoàn tất' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Phiếu mượn này đã hoàn tất, không thể gia hạn!';
    ELSEIF v_NgayTraDuKien < CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Phiếu mượn ĐÃ QUÁ HẠN. Phải trả sách và đóng phạt, không được gia hạn!';
    ELSE
        UPDATE phieumuon
        SET NgayTraDuKien = DATE_ADD(NgayTraDuKien, INTERVAL p_SoNgayThem DAY)
        WHERE MaPM = p_MaPM;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `KhoaTheDocGia` */;
DELIMITER ;;
CREATE PROCEDURE `KhoaTheDocGia`(IN MaDocGiaMoi VARCHAR(20))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM docgia WHERE MaDocGia = MaDocGiaMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Độc Giả không tồn tại!';
    ELSE
        UPDATE docgia SET TrangThai = 'Bị Khóa' WHERE MaDocGia = MaDocGiaMoi;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `MoKhoaTheDocGia` */;
DELIMITER ;;
CREATE PROCEDURE `MoKhoaTheDocGia`(IN MaDocGiaMoi VARCHAR(20))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM docgia WHERE MaDocGia = MaDocGiaMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Độc Giả không tồn tại!';
    ELSE
        UPDATE docgia SET TrangThai = 'Hoạt Động' WHERE MaDocGia = MaDocGiaMoi;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `NhapKhoCuonSach` */;
DELIMITER ;;
CREATE PROCEDURE `NhapKhoCuonSach`(
    IN MaDauSachMoi VARCHAR(20),
    IN SoLuong INT
)
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE maxID INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM dausach WHERE MaDauSach = MaDauSachMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Đầu Sách không tồn tại!';
    ELSE
        SELECT IFNULL(MAX(CAST(SUBSTRING(MaCuonSach, 2) AS UNSIGNED)), 0) INTO maxID
        FROM cuonsach WHERE MaCuonSach LIKE 'C%';
        WHILE i <= SoLuong DO
            SET maxID = maxID + 1;
            INSERT INTO cuonsach(MaCuonSach, MaDauSach, TrangThai, TinhTrang)
            VALUES (CONCAT('C', LPAD(maxID, 3, '0')), MaDauSachMoi, 'Sẵn sàng', 'Bình Thường');
            SET i = i + 1;
        END WHILE;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThanhToanTienPhat` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThanhToanTienPhat`(
    IN p_MaPhieuPhat INT,
    IN p_MaNV VARCHAR(10)
)
BEGIN
    DECLARE v_TrangThai VARCHAR(50);
    DECLARE v_MaDocGia VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    SELECT TrangThai, MaDocGia INTO v_TrangThai, v_MaDocGia
    FROM phieuphat WHERE MaPhieuPhat = p_MaPhieuPhat FOR UPDATE;

    IF v_TrangThai IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy phiếu phạt!';
    END IF;
    IF v_TrangThai = 'Đã thanh toán' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Phiếu phạt này đã được thanh toán trước đó!';
    END IF;

    UPDATE phieuphat
    SET TrangThai = 'Đã thanh toán',
        NgayThanhToan = NOW(),
        MaNV = p_MaNV
    WHERE MaPhieuPhat = p_MaPhieuPhat;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThongKeMuonTra_TheoGiaiDoan` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThongKeMuonTra_TheoGiaiDoan`(
    IN p_TuNgay DATE,
    IN p_DenNgay DATE
)
BEGIN
    IF p_TuNgay IS NULL OR p_DenNgay IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu và ngày kết thúc không được để trống!';
    END IF;
    IF p_TuNgay > p_DenNgay THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu không được lớn hơn ngày kết thúc!';
    END IF;

    SELECT
        pm.MaPM, pm.NgayMuon, pm.NgayTraDuKien, pm.MaDocGia,
        dg.HoTen AS TenDocGia, pm.MaNV, nv.HoTen AS TenNhanVien,
        COUNT(ct.MaCuonSach) AS TongSoSach,
        SUM(CASE WHEN ct.TrangThai = 'Đã trả' THEN 1 ELSE 0 END) AS SoSachDaTra,
        SUM(CASE WHEN ct.TrangThai = 'Đang mượn' THEN 1 ELSE 0 END) AS SoSachDangMuon,
        pm.TrangThaiTongThe AS TrangThaiPhieu
    FROM phieumuon pm
    JOIN docgia dg ON pm.MaDocGia = dg.MaDocGia
    JOIN nhanvien nv ON pm.MaNV = nv.MaNV
    JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
    WHERE pm.NgayMuon BETWEEN p_TuNgay AND p_DenNgay
    GROUP BY pm.MaPM, pm.NgayMuon, pm.NgayTraDuKien, pm.MaDocGia, dg.HoTen, pm.MaNV, nv.HoTen, pm.TrangThaiTongThe
    ORDER BY pm.NgayMuon ASC;

    SELECT
        COUNT(DISTINCT pm.MaPM) AS TongSoPhieuMuon,
        SUM(CASE WHEN pm.TrangThaiTongThe = 'Hoàn tất' THEN 1 ELSE 0 END) AS SoPhieuHoanTat,
        SUM(CASE WHEN pm.TrangThaiTongThe = 'Đang xử lý' THEN 1 ELSE 0 END) AS SoPhieuDangXuLy,
        COUNT(ct.MaCuonSach) AS TongSoLuotMuon,
        SUM(CASE WHEN ct.TrangThai = 'Đã trả' THEN 1 ELSE 0 END) AS TongSachDaTra,
        SUM(CASE WHEN ct.TrangThai = 'Đang mượn' THEN 1 ELSE 0 END) AS TongSachDangMuon
    FROM phieumuon pm
    JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
    WHERE pm.NgayMuon BETWEEN p_TuNgay AND p_DenNgay;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThongKePhieuMuonTheoThoiGian` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThongKePhieuMuonTheoThoiGian`(
    IN p_TuNgay DATE,
    IN p_DenNgay DATE
)
BEGIN
    IF p_TuNgay IS NULL OR p_DenNgay IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thiếu ngày!';
    END IF;
    IF p_TuNgay > p_DenNgay THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Sai khoảng thời gian!';
    END IF;

    SELECT
        pm.MaPM, pm.NgayMuon, pm.NgayTraDuKien,
        MAX(ct.NgayTraThucTe) AS NgayTraThucTe,
        dg.HoTen AS TenDocGia,
        COUNT(ct.MaCuonSach) AS TongSach,
        SUM(CASE WHEN ct.TrangThai = 'Đang mượn' THEN 1 ELSE 0 END) AS DangMuon,
        SUM(CASE WHEN ct.TrangThai = 'Đã trả' THEN 1 ELSE 0 END) AS DaTra
    FROM phieumuon pm
    JOIN docgia dg ON pm.MaDocGia = dg.MaDocGia
    JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
    WHERE pm.NgayMuon BETWEEN p_TuNgay AND p_DenNgay
    GROUP BY pm.MaPM, pm.NgayMuon, pm.NgayTraDuKien, ct.NgayTraThucTe, dg.HoTen
    ORDER BY pm.NgayMuon ASC;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThongKePhieuQuaHan_TheoThoiGian` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThongKePhieuQuaHan_TheoThoiGian`(
    IN p_TuNgay DATE,
    IN p_DenNgay DATE
)
BEGIN
    IF p_TuNgay IS NULL OR p_DenNgay IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu và ngày kết thúc không được để trống!';
    END IF;
    IF p_TuNgay > p_DenNgay THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu không được lớn hơn ngày kết thúc!';
    END IF;

    SELECT
        pm.MaPM, dg.HoTen AS TenDocGia, pm.NgayMuon, pm.NgayTraDuKien,
        COUNT(ct.MaCuonSach) AS TongSach,
        SUM(CASE WHEN ct.TrangThai = 'Đang mượn' THEN 1 ELSE 0 END) AS DangMuon,
        DATEDIFF(CURDATE(), pm.NgayTraDuKien) AS SoNgayQuaHan
    FROM phieumuon pm
    JOIN docgia dg ON pm.MaDocGia = dg.MaDocGia
    JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
    WHERE DATE(pm.NgayMuon) BETWEEN p_TuNgay AND p_DenNgay
      AND ct.NgayTraThucTe IS NULL
      AND pm.NgayTraDuKien < CURDATE()
    GROUP BY pm.MaPM, dg.HoTen, pm.NgayMuon, pm.NgayTraDuKien;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThongKeSachDangMuon` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThongKeSachDangMuon`()
BEGIN
    SELECT ds.MaDauSach, ds.TenSach, ds.SoLuongDangMuon
    FROM thongkesachdangmuon ds;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_ThongKeSachTheoTheLoai` */;
DELIMITER ;;
CREATE PROCEDURE `sp_ThongKeSachTheoTheLoai`(
    IN p_TenTheLoai VARCHAR(100),
    IN p_MaTheLoai VARCHAR(100)
)
BEGIN
    SELECT * FROM thongkesachtheotheloai
    WHERE (p_MaTheLoai IS NULL OR MaTheLoai = p_MaTheLoai)
      AND (p_TenTheLoai IS NULL OR TenTheLoai LIKE CONCAT('%', p_TenTheLoai, '%'));
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_TimKiemDocGia` */;
DELIMITER ;;
CREATE PROCEDURE `sp_TimKiemDocGia`(IN p_TuKhoa VARCHAR(100))
BEGIN
    SELECT * FROM docgia
    WHERE HoTen LIKE CONCAT('%', p_TuKhoa, '%')
       OR DienThoai LIKE CONCAT('%', p_TuKhoa, '%')
       OR p_TuKhoa IS NULL;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `sp_TraCuuPhieuMuon` */;
DELIMITER ;;
CREATE PROCEDURE `sp_TraCuuPhieuMuon`(IN p_TuKhoa VARCHAR(100))
BEGIN
    SELECT MaPM, TenDocGia, TenNhanVien, NgayMuon, NgayTraDuKien, TrangThaiTongThe
    FROM v_lichsumuon
    WHERE MaPM LIKE CONCAT('%', p_TuKhoa, '%')
       OR TenDocGia LIKE CONCAT('%', p_TuKhoa, '%')
       OR NgayMuon LIKE CONCAT('%', p_TuKhoa, '%');
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThemDauSach` */;
DELIMITER ;;
CREATE PROCEDURE `ThemDauSach`(
    IN MaDauSachMoi VARCHAR(20),
    IN TenSachMoi VARCHAR(255),
    IN MaTheLoaiMoi VARCHAR(10),
    IN TacGiaMoi VARCHAR(100),
    IN NamXBMoi SMALLINT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM dausach WHERE MaDauSach = MaDauSachMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Đầu Sách đã tồn tại!';
    ELSEIF NOT EXISTS (SELECT 1 FROM theloai WHERE MaTheLoai = MaTheLoaiMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Thể Loại không tồn tại!';
    ELSE
        INSERT INTO dausach(MaDauSach, TenSach, MaTheLoai, TacGia, NamXuatBan)
        VALUES (MaDauSachMoi, TenSachMoi, MaTheLoaiMoi, TacGiaMoi, NamXBMoi);
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThemDocGia` */;
DELIMITER ;;
CREATE PROCEDURE `ThemDocGia`(
    IN MaDocGiaMoi VARCHAR(20),
    IN HoTenMoi VARCHAR(100),
    IN NgaySinhMoi DATE,
    IN DiaChiMoi VARCHAR(255),
    IN DienThoaiMoi VARCHAR(15)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM docgia WHERE MaDocGia = MaDocGiaMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Độc Giả đã tồn tại!';
    ELSE
        INSERT INTO docgia(MaDocGia, HoTen, NgaySinh, DiaChi, DienThoai, TrangThai)
        VALUES (MaDocGiaMoi, HoTenMoi, NgaySinhMoi, DiaChiMoi, DienThoaiMoi, 'Hoạt Động');
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThemNhanVien` */;
DELIMITER ;;
CREATE PROCEDURE `ThemNhanVien`(
    IN MaNVMoi VARCHAR(10),
    IN HoTenMoi VARCHAR(100),
    IN DienThoaiMoi VARCHAR(15)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM nhanvien WHERE MaNV = MaNVMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Nhân Viên đã tồn tại!';
    ELSE
        INSERT INTO nhanvien(MaNV, HoTen, DienThoai) VALUES (MaNVMoi, HoTenMoi, DienThoaiMoi);
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThemSachVaoPhieuMuon` */;
DELIMITER ;;
CREATE PROCEDURE `ThemSachVaoPhieuMuon`(
    IN p_MaPM VARCHAR(20),
    IN p_DanhSach JSON
)
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE n INT;
    DECLARE v_MaCuonSach VARCHAR(50);
    DECLARE v_message TEXT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_DanhSach IS NULL OR JSON_LENGTH(p_DanhSach) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Danh sách sách không hợp lệ!';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM phieumuon WHERE MaPM = p_MaPM) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu mượn không tồn tại!';
    END IF;

    START TRANSACTION;
    SET n = JSON_LENGTH(p_DanhSach);
    WHILE i < n DO
        SET v_MaCuonSach = JSON_UNQUOTE(JSON_EXTRACT(p_DanhSach, CONCAT('$[', i, ']')));
        IF NOT EXISTS (SELECT 1 FROM cuonsach WHERE MaCuonSach = v_MaCuonSach) THEN
            SET v_message = CONCAT('Cuốn sách không tồn tại: ', v_MaCuonSach);
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_message;
        END IF;
        INSERT INTO ct_phieumuon(MaPM, MaCuonSach) VALUES (p_MaPM, v_MaCuonSach);
        SET i = i + 1;
    END WHILE;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThemTheLoai` */;
DELIMITER ;;
CREATE PROCEDURE `ThemTheLoai`(
    IN MaTheLoaiMoi VARCHAR(10),
    IN TenTheLoaiMoi VARCHAR(100),
    IN MoTaMoi TEXT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM theloai tl WHERE tl.MaTheLoai = MaTheLoaiMoi) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'MaTheLoai da ton tai!';
    ELSE
        INSERT INTO theloai(MaTheLoai, TenTheLoai, MoTa) VALUES (MaTheLoaiMoi, TenTheLoaiMoi, MoTaMoi);
    END IF;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThucHienMuonNhieuSach` */;
DELIMITER ;;
CREATE PROCEDURE `ThucHienMuonNhieuSach`(
    IN p_MaDocGia VARCHAR(20),
    IN p_MaNV VARCHAR(10),
    IN p_NgayTraDuKien DATETIME,
    IN p_DanhSach JSON
)
BEGIN
    DECLARE v_MaPM VARCHAR(20);
    DECLARE i INT DEFAULT 0;
    DECLARE n INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    SET v_MaPM = CONCAT('PM', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'));
    SET n = JSON_LENGTH(p_DanhSach);

    START TRANSACTION;
    INSERT INTO phieumuon(MaPM, MaDocGia, MaNV, NgayTraDuKien, TrangThaiTongThe)
    VALUES (v_MaPM, p_MaDocGia, p_MaNV, p_NgayTraDuKien, 'Đang mượn');

    WHILE i < n DO
        INSERT INTO ct_phieumuon(MaPM, MaCuonSach)
        VALUES (v_MaPM, JSON_UNQUOTE(JSON_EXTRACT(p_DanhSach, CONCAT('$[', i, ']'))));
        SET i = i + 1;
    END WHILE;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `ThucHienTraSach` */;
DELIMITER ;;
CREATE PROCEDURE `ThucHienTraSach`(
    IN p_MaPM VARCHAR(20),
    IN p_DanhSach JSON
)
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE n INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    SET n = JSON_LENGTH(p_DanhSach);
    START TRANSACTION;
    WHILE i < n DO
        UPDATE ct_phieumuon
        SET NgayTraThucTe = NOW(), TrangThai = 'Đã trả'
        WHERE MaPM = p_MaPM
          AND MaCuonSach = JSON_UNQUOTE(JSON_EXTRACT(p_DanhSach, CONCAT('$[', i, ']')));
        SET i = i + 1;
    END WHILE;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `TimKiemDauSach` */;
DELIMITER ;;
CREATE PROCEDURE `TimKiemDauSach`(
    IN p_TenSach VARCHAR(255),
    IN p_TacGia VARCHAR(100),
    IN p_MaTheLoai VARCHAR(10)
)
BEGIN
    SELECT * FROM v_quanlysach
    WHERE (p_TenSach IS NULL OR TenSach LIKE CONCAT('%', p_TenSach, '%'))
      AND (p_TacGia IS NULL OR TacGia LIKE CONCAT('%', p_TacGia, '%'))
      AND (p_MaTheLoai IS NULL OR MaTheLoai = p_MaTheLoai);
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `TimKiemMuonSach` */;
DELIMITER ;;
CREATE PROCEDURE `TimKiemMuonSach`(
    IN p_TenDocGia VARCHAR(100),
    IN p_TuNgay DATE,
    IN p_DenNgay DATE
)
BEGIN
    SELECT MaPM, TenDocGia, NhanVienLap, NgayMuon, NgayTraDuKien, TrangThaiPhieu
    FROM v_phieumuonchitiet v
    WHERE (p_TenDocGia IS NULL OR v.TenDocGia LIKE CONCAT('%', p_TenDocGia, '%'))
      AND (p_TuNgay IS NULL OR DATE(CONVERT_TZ(v.NgayMuon, '+00:00', '+07:00')) >= p_TuNgay)
      AND (p_DenNgay IS NULL OR DATE(CONVERT_TZ(v.NgayMuon, '+00:00', '+07:00')) <= p_DenNgay);
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `TraNhieuSach` */;
DELIMITER ;;
CREATE PROCEDURE `TraNhieuSach`(IN p_MaPM VARCHAR(20))
BEGIN
    DECLARE v_KiemTra INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    SELECT COUNT(*) INTO v_KiemTra FROM phieumuon WHERE MaPM = p_MaPM;
    IF v_KiemTra = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy phiếu mượn này!';
    END IF;
    UPDATE ct_phieumuon SET TrangThai = 'Đã trả', NgayTraThucTe = NOW()
    WHERE MaPM = p_MaPM AND TrangThai = 'Đang mượn';
    UPDATE phieumuon SET TrangThaiTongThe = 'Hoàn tất' WHERE MaPM = p_MaPM;
    COMMIT;
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `XemDanhSachNguoiMuonTheoTen` */;
DELIMITER ;;
CREATE PROCEDURE `XemDanhSachNguoiMuonTheoTen`(IN p_HoTen VARCHAR(100))
BEGIN
    SELECT dg.MaDocGia, dg.HoTen, pm.MaPM, pm.NgayMuon, pm.TrangThaiTongThe
    FROM docgia dg
    JOIN phieumuon pm ON dg.MaDocGia = pm.MaDocGia
    WHERE pm.TrangThaiTongThe = 'Đang Mượn'
      AND dg.HoTen LIKE CONCAT('%', p_HoTen, '%');
END ;;
DELIMITER ;

/*!50003 DROP PROCEDURE IF EXISTS `XoaTheLoai` */;
DELIMITER ;;
CREATE PROCEDURE `XoaTheLoai`(IN MaTheLoaiXoa VARCHAR(10))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM theloai WHERE MaTheLoai = MaTheLoaiXoa) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã Thể Loại không tồn tại!';
    ELSE
        DELETE FROM theloai WHERE MaTheLoai = MaTheLoaiXoa;
    END IF;
    COMMIT;
END ;;
DELIMITER ;

--
-- Views
--

DROP TABLE IF EXISTS `quanlyphieuquahan`;
DROP VIEW IF EXISTS `quanlyphieuquahan`;
CREATE VIEW `quanlyphieuquahan` AS
SELECT
    pm.MaPM AS MaPM,
    dg.HoTen AS TenDocGia,
    nv.HoTen AS TenNhanVien,
    pm.NgayMuon AS NgayMuon,
    pm.NgayTraDuKien AS NgayTraDuKien,
    COUNT(ct.MaCuonSach) AS SoSachDangMuon,
    (TO_DAYS(CURDATE()) - TO_DAYS(pm.NgayTraDuKien)) AS SoNgayTre
FROM phieumuon pm
JOIN docgia dg ON dg.MaDocGia = pm.MaDocGia
JOIN nhanvien nv ON nv.MaNV = pm.MaNV
JOIN ct_phieumuon ct ON ct.MaPM = pm.MaPM
WHERE pm.NgayTraDuKien < CURDATE() AND ct.NgayTraThucTe IS NULL
GROUP BY pm.MaPM, dg.HoTen, nv.HoTen, pm.NgayMuon, pm.NgayTraDuKien;

DROP TABLE IF EXISTS `thongkesachdangmuon`;
DROP VIEW IF EXISTS `thongkesachdangmuon`;
CREATE VIEW `thongkesachdangmuon` AS
SELECT
    ds.MaDauSach AS MaDauSach,
    ds.TenSach AS TenSach,
    pm.MaDocGia AS MaDocGia,
    COUNT(ct.MaCuonSach) AS SoLuongDangMuon
FROM ct_phieumuon ct
JOIN phieumuon pm ON pm.MaPM = ct.MaPM
JOIN cuonsach cs ON cs.MaCuonSach = ct.MaCuonSach
JOIN dausach ds ON ds.MaDauSach = cs.MaDauSach
WHERE ct.TrangThai = 'Đang mượn'
GROUP BY ds.MaDauSach, ds.TenSach, pm.MaDocGia;

DROP TABLE IF EXISTS `thongkesachtheotheloai`;
DROP VIEW IF EXISTS `thongkesachtheotheloai`;
CREATE VIEW `thongkesachtheotheloai` AS
SELECT
    tl.MaTheLoai AS MaTheLoai,
    tl.TenTheLoai AS TenTheLoai,
    COUNT(cs.MaCuonSach) AS TongSoSach
FROM theloai tl
LEFT JOIN dausach ds ON ds.MaTheLoai = tl.MaTheLoai
LEFT JOIN cuonsach cs ON cs.MaDauSach = ds.MaDauSach
GROUP BY tl.MaTheLoai, tl.TenTheLoai;

DROP TABLE IF EXISTS `v_DanhSachNhanVien`;
DROP VIEW IF EXISTS `v_DanhSachNhanVien`;
CREATE VIEW `v_DanhSachNhanVien` AS
SELECT
    nv.MaNV AS `Mã Nhân Viên`,
    nv.HoTen AS `Họ Tên`,
    nv.DienThoai AS `Số Điện Thoại`,
    tk.role AS `Vai Trò`
FROM nhanvien nv
LEFT JOIN taikhoan tk ON nv.MaNV = tk.MaNV;

DROP TABLE IF EXISTS `v_lichsumuon`;
DROP VIEW IF EXISTS `v_lichsumuon`;
CREATE VIEW `v_lichsumuon` AS
SELECT
    pm.MaPM AS MaPM,
    dg.HoTen AS TenDocGia,
    dg.NgaySinh AS NgaySinh,
    nv.HoTen AS TenNhanVien,
    pm.NgayMuon AS NgayMuon,
    pm.NgayTraDuKien AS NgayTraDuKien,
    pm.TrangThaiTongThe AS TrangThaiTongThe
FROM phieumuon pm
JOIN docgia dg ON pm.MaDocGia = dg.MaDocGia
JOIN nhanvien nv ON pm.MaNV = nv.MaNV;

DROP TABLE IF EXISTS `v_phieumuonchitiet`;
DROP VIEW IF EXISTS `v_phieumuonchitiet`;
CREATE VIEW `v_phieumuonchitiet` AS
SELECT
    pm.MaPM AS MaPM,
    dg.HoTen AS TenDocGia,
    nv.HoTen AS NhanVienLap,
    GROUP_CONCAT(CONCAT(ds.TenSach, ' - ', cs.MaCuonSach, ' (', ct.TrangThai, ')') SEPARATOR ', ') AS DanhSachCuonSach,
    pm.NgayMuon AS NgayMuon,
    pm.NgayTraDuKien AS NgayTraDuKien,
    pm.TrangThaiTongThe AS TrangThaiPhieu
FROM phieumuon pm
JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
JOIN cuonsach cs ON ct.MaCuonSach = cs.MaCuonSach
JOIN dausach ds ON cs.MaDauSach = ds.MaDauSach
JOIN docgia dg ON pm.MaDocGia = dg.MaDocGia
JOIN nhanvien nv ON pm.MaNV = nv.MaNV
GROUP BY pm.MaPM, dg.HoTen, nv.HoTen, pm.NgayMuon, pm.NgayTraDuKien, pm.TrangThaiTongThe;

DROP TABLE IF EXISTS `v_quanlysach`;
DROP VIEW IF EXISTS `v_quanlysach`;
CREATE VIEW `v_quanlysach` AS
SELECT
    ds.MaDauSach AS MaDauSach,
    ds.TenSach AS TenSach,
    ds.TacGia AS TacGia,
    ds.NamXuatBan AS NamXuatBan,
    ds.MaTheLoai AS MaTheLoai,
    tl.TenTheLoai AS TenTheLoai,
    COUNT(cs.MaCuonSach) AS TongSoCuon,
    SUM(CASE WHEN cs.TrangThai = 'Sẵn sàng' AND cs.TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END) AS SoCuonSanSang
FROM dausach ds
JOIN theloai tl ON ds.MaTheLoai = tl.MaTheLoai
LEFT JOIN cuonsach cs ON ds.MaDauSach = cs.MaDauSach
GROUP BY ds.MaDauSach, ds.TenSach, ds.TacGia, ds.NamXuatBan, ds.MaTheLoai, tl.TenTheLoai;

DROP TABLE IF EXISTS `v_sachdangmuon_docgia`;
DROP VIEW IF EXISTS `v_sachdangmuon_docgia`;
CREATE VIEW `v_sachdangmuon_docgia` AS
SELECT
    dg.MaDocGia AS MaDocGia,
    dg.HoTen AS HoTen,
    COUNT(ct.MaCuonSach) AS TongDangMuon
FROM docgia dg
JOIN phieumuon pm ON dg.MaDocGia = pm.MaDocGia
JOIN ct_phieumuon ct ON pm.MaPM = ct.MaPM
WHERE ct.TrangThai = 'Đang mượn'
GROUP BY dg.MaDocGia, dg.HoTen;

/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
