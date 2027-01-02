<?php

declare(strict_types=1);

class DashboardController
{
    private const DAY_LABELS = [
        1 => 'T2',
        2 => 'T3',
        3 => 'T4',
        4 => 'T5',
        5 => 'T6',
        6 => 'T7',
        7 => 'CN',
    ];

    /**
     * GET /dashboard/summary
     * Trả dữ liệu tổng hợp Trang chủ: 4 KPI, 3 biểu đồ đường và Top đầu sách mượn nhiều nhất.
     * Query tùy chọn: year (2000..2100), topLimit (1..20, mặc định 5).
     */
    public static function summary(): void
    {
        Auth::requireRole('ADMIN', 'NHANVIEN');

        $errors = [];

        $todayRow = null;
        try {
            $todayRow = Database::fetchOne('SELECT CURDATE() AS today');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }

        $todayStr = is_array($todayRow) && !empty($todayRow['today'])
            ? (string) $todayRow['today']
            : date('Y-m-d');
        $today = new DateTimeImmutable($todayStr);
        $currentYear = (int) $today->format('Y');

        $year = $currentYear;
        if (array_key_exists('year', $_GET) && trim((string) $_GET['year']) !== '') {
            $rawYear = trim((string) $_GET['year']);
            if (preg_match('/^\d{4}$/', $rawYear) !== 1 || (int) $rawYear < 2000 || (int) $rawYear > 2100) {
                $errors['year'] = 'Năm thống kê phải là số nguyên từ 2000 đến 2100.';
            } else {
                $year = (int) $rawYear;
            }
        }

        $topLimit = 5;
        if (array_key_exists('topLimit', $_GET) && trim((string) $_GET['topLimit']) !== '') {
            $rawLimit = trim((string) $_GET['topLimit']);
            if (preg_match('/^\d+$/', $rawLimit) !== 1 || (int) $rawLimit < 1 || (int) $rawLimit > 20) {
                $errors['topLimit'] = 'Số lượng đầu sách top phải là số nguyên từ 1 đến 20.';
            } else {
                $topLimit = (int) $rawLimit;
            }
        }

        if (count($errors) > 0) {
            Response::error('Tham số truy vấn không hợp lệ.', 422, $errors);
        }

        try {
            // 1. Thống kê kho & đầu sách
            $bookStats = Database::fetchOne(
                "SELECT
                    (SELECT COUNT(*) FROM dausach) AS totalBooks,
                    COUNT(*) AS totalCopies,
                    COALESCE(SUM(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END), 0) AS availableCopies
                 FROM cuonsach"
            );

            $totalBooks = (int) ($bookStats['totalBooks'] ?? 0);
            $totalCopies = (int) ($bookStats['totalCopies'] ?? 0);
            $availableCopies = (int) ($bookStats['availableCopies'] ?? 0);
            $availabilityPercent = $totalCopies > 0
                ? round(($availableCopies / $totalCopies) * 100, 1)
                : 0.0;

            // 2. Thống kê độc giả
            $readerStats = Database::fetchOne(
                "SELECT
                    COUNT(*) AS totalReaders,
                    COALESCE(SUM(CASE WHEN TrangThai = 'Hoạt Động' THEN 1 ELSE 0 END), 0) AS activeReaders,
                    COALESCE(SUM(CASE WHEN TrangThai = 'Bị Khóa' THEN 1 ELSE 0 END), 0) AS lockedReaders
                 FROM docgia"
            );

            $totalReaders = (int) ($readerStats['totalReaders'] ?? 0);
            $activeReaders = (int) ($readerStats['activeReaders'] ?? 0);
            $lockedReaders = (int) ($readerStats['lockedReaders'] ?? 0);
            $activeReaderPercent = $totalReaders > 0
                ? round(($activeReaders / $totalReaders) * 100, 1)
                : 0.0;

            // 3. Thống kê bản sao đang cho mượn
            $borrowedStats = Database::fetchOne(
                "SELECT COUNT(*) AS currentlyBorrowed
                 FROM ct_phieumuon
                 WHERE TrangThai = 'Đang mượn'"
            );

            $currentlyBorrowed = (int) ($borrowedStats['currentlyBorrowed'] ?? 0);
            $borrowRatio = $totalCopies > 0
                ? round(($currentlyBorrowed / $totalCopies) * 100, 1)
                : 0.0;

            // 4. Thống kê phiếu quá hạn (đồng bộ điều kiện với view quanlyphieuquahan)
            $overdueStats = Database::fetchOne(
                "SELECT
                    COUNT(DISTINCT CASE
                        WHEN ct.NgayTraThucTe IS NULL AND (ct.TrangThai IS NULL OR ct.TrangThai <> 'Đã trả')
                        THEN pm.MaPM
                    END) AS activeTickets,
                    COUNT(DISTINCT CASE
                        WHEN pm.NgayTraDuKien < CURDATE()
                         AND ct.NgayTraThucTe IS NULL
                         AND (ct.TrangThai IS NULL OR ct.TrangThai <> 'Đã trả')
                        THEN pm.MaPM
                    END) AS overdueTickets,
                    COALESCE(SUM(CASE
                        WHEN pm.NgayTraDuKien < CURDATE()
                         AND ct.NgayTraThucTe IS NULL
                         AND (ct.TrangThai IS NULL OR ct.TrangThai <> 'Đã trả')
                        THEN 1 ELSE 0
                    END), 0) AS overdueBooks
                 FROM phieumuon pm
                 INNER JOIN ct_phieumuon ct ON ct.MaPM = pm.MaPM"
            );

            $activeTickets = (int) ($overdueStats['activeTickets'] ?? 0);
            $overdueTickets = (int) ($overdueStats['overdueTickets'] ?? 0);
            $overdueBooks = (int) ($overdueStats['overdueBooks'] ?? 0);
            $overdueRatio = $activeTickets > 0
                ? round(($overdueTickets / $activeTickets) * 100, 1)
                : 0.0;

            $kpis = [
                [
                    'key' => 'totalBooks',
                    'label' => 'Tổng đầu sách',
                    'value' => $totalBooks,
                    'changePercent' => $availabilityPercent,
                    'changeLabel' => "{$availableCopies}/{$totalCopies} cuốn sẵn sàng",
                ],
                [
                    'key' => 'activeReaders',
                    'label' => 'Độc giả hoạt động',
                    'value' => $activeReaders,
                    'changePercent' => $activeReaderPercent,
                    'changeLabel' => "{$activeReaders}/{$totalReaders} tổng thẻ",
                ],
                [
                    'key' => 'currentlyBorrowed',
                    'label' => 'Đang cho mượn',
                    'value' => $currentlyBorrowed,
                    'changePercent' => $borrowRatio,
                    'changeLabel' => "{$borrowRatio}% tổng số lượng",
                ],
                [
                    'key' => 'overdueTickets',
                    'label' => 'Phiếu quá hạn',
                    'value' => $overdueTickets,
                    'changePercent' => $overdueRatio,
                    'changeLabel' => $overdueTickets > 0
                        ? "{$overdueBooks} cuốn quá hạn cần nhắc trả"
                        : 'Không có phiếu quá hạn',
                ],
            ];

            // 5. Biểu đồ 1: Lượt mượn 7 ngày gần nhất (đủ 7 điểm T2..CN)
            $dailyRows = Database::fetchAll(
                'SELECT DATE(pm.NgayMuon) AS borrowDate, COUNT(ct.MaCuonSach) AS total
                 FROM phieumuon pm
                 INNER JOIN ct_phieumuon ct ON ct.MaPM = pm.MaPM
                 WHERE DATE(pm.NgayMuon) BETWEEN DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND CURDATE()
                 GROUP BY DATE(pm.NgayMuon)'
            );

            $dailyMap = [];
            foreach ($dailyRows as $row) {
                $dailyMap[(string) $row['borrowDate']] = (int) $row['total'];
            }

            $dailyBorrows = [];
            for ($offset = 6; $offset >= 0; $offset--) {
                $day = $today->modify("-{$offset} days");
                $dateKey = $day->format('Y-m-d');
                $isoWeekday = (int) $day->format('N');

                $dailyBorrows[] = [
                    'label' => self::DAY_LABELS[$isoWeekday] ?? $dateKey,
                    'value' => $dailyMap[$dateKey] ?? 0,
                ];
            }

            // 6. Biểu đồ 2: Xu hướng lượt mượn theo 12 tháng (T1..T12)
            $monthlyRows = Database::fetchAll(
                'SELECT MONTH(pm.NgayMuon) AS monthNum, COUNT(ct.MaCuonSach) AS total
                 FROM phieumuon pm
                 INNER JOIN ct_phieumuon ct ON ct.MaPM = pm.MaPM
                 WHERE YEAR(pm.NgayMuon) = ?
                 GROUP BY MONTH(pm.NgayMuon)',
                [$year]
            );

            $monthlyMap = [];
            foreach ($monthlyRows as $row) {
                $monthlyMap[(int) $row['monthNum']] = (int) $row['total'];
            }

            $monthlyTrend = [];
            $latestActiveMonth = null;
            for ($month = 1; $month <= 12; $month++) {
                $count = $monthlyMap[$month] ?? 0;
                if ($count > 0) {
                    $latestActiveMonth = $month;
                }
                $monthlyTrend[] = [
                    'label' => "T{$month}",
                    'value' => $count,
                ];
            }

            $monthlyGrowthPercent = null;
            $referenceMonth = ($year === $currentYear)
                ? (int) $today->format('n')
                : ($latestActiveMonth ?? 12);

            if ($referenceMonth === 1) {
                $currentMonthValue = $monthlyMap[1] ?? 0;
                $prevDecRow = Database::fetchOne(
                    'SELECT COUNT(ct.MaCuonSach) AS total
                     FROM phieumuon pm
                     INNER JOIN ct_phieumuon ct ON ct.MaPM = pm.MaPM
                     WHERE YEAR(pm.NgayMuon) = ? AND MONTH(pm.NgayMuon) = 12',
                    [$year - 1]
                );
                $previousMonthValue = (int) ($prevDecRow['total'] ?? 0);
                if ($previousMonthValue > 0) {
                    $monthlyGrowthPercent = round(
                        (($currentMonthValue - $previousMonthValue) / $previousMonthValue) * 100,
                        1
                    );
                } elseif ($currentMonthValue === 0) {
                    $monthlyGrowthPercent = 0.0;
                }
            } elseif ($referenceMonth >= 2) {
                $currentMonthValue = $monthlyMap[$referenceMonth] ?? 0;
                $previousMonthValue = $monthlyMap[$referenceMonth - 1] ?? 0;
                if ($previousMonthValue > 0) {
                    $monthlyGrowthPercent = round(
                        (($currentMonthValue - $previousMonthValue) / $previousMonthValue) * 100,
                        1
                    );
                } elseif ($currentMonthValue === 0) {
                    $monthlyGrowthPercent = 0.0;
                }
            }

            // 7. Biểu đồ 3: Tỷ lệ sách trả đúng hạn (%) theo 12 tháng (T1..T12)
            $onTimeRows = Database::fetchAll(
                "SELECT
                    MONTH(ct.NgayTraThucTe) AS monthNum,
                    COUNT(*) AS totalReturned,
                    COALESCE(SUM(CASE WHEN DATE(ct.NgayTraThucTe) <= DATE(pm.NgayTraDuKien) THEN 1 ELSE 0 END), 0) AS onTimeReturned
                 FROM ct_phieumuon ct
                 INNER JOIN phieumuon pm ON pm.MaPM = ct.MaPM
                 WHERE ct.TrangThai = 'Đã trả'
                   AND ct.NgayTraThucTe IS NOT NULL
                   AND YEAR(ct.NgayTraThucTe) = ?
                 GROUP BY MONTH(ct.NgayTraThucTe)",
                [$year]
            );

            $onTimeMap = [];
            $yearTotalReturned = 0;
            $yearOnTimeReturned = 0;
            foreach ($onTimeRows as $row) {
                $totalRet = (int) $row['totalReturned'];
                $onTimeRet = (int) $row['onTimeReturned'];
                $yearTotalReturned += $totalRet;
                $yearOnTimeReturned += $onTimeRet;

                $onTimeMap[(int) $row['monthNum']] = $totalRet > 0
                    ? round(($onTimeRet / $totalRet) * 100, 1)
                    : 0.0;
            }

            $onTimeReturnRate = [];
            for ($month = 1; $month <= 12; $month++) {
                $onTimeReturnRate[] = [
                    'label' => "T{$month}",
                    'value' => $onTimeMap[$month] ?? 0.0,
                ];
            }

            $overallOnTimeRate = $yearTotalReturned > 0
                ? round(($yearOnTimeReturned / $yearTotalReturned) * 100, 1)
                : 0.0;

            // 8. Bảng Top đầu sách mượn nhiều nhất (tách 2 subquery tránh nhân bản số lượng cuốn)
            $pdo = Database::getConnection();
            $topStmt = $pdo->prepare(
                "SELECT
                    ds.MaDauSach,
                    ds.TenSach,
                    ds.TacGia,
                    tl.TenTheLoai,
                    bs.SoLuotMuon,
                    COALESCE(cs.SoLuongCon, 0) AS SoLuongCon,
                    COALESCE(cs.TongSoLuong, 0) AS TongSoLuong
                 FROM dausach ds
                 INNER JOIN (
                    SELECT c.MaDauSach, COUNT(ct.MaCuonSach) AS SoLuotMuon
                    FROM ct_phieumuon ct
                    INNER JOIN cuonsach c ON c.MaCuonSach = ct.MaCuonSach
                    GROUP BY c.MaDauSach
                 ) bs ON bs.MaDauSach = ds.MaDauSach
                 LEFT JOIN theloai tl ON tl.MaTheLoai = ds.MaTheLoai
                 LEFT JOIN (
                    SELECT
                        MaDauSach,
                        COUNT(*) AS TongSoLuong,
                        COALESCE(SUM(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END), 0) AS SoLuongCon
                    FROM cuonsach
                    GROUP BY MaDauSach
                 ) cs ON cs.MaDauSach = ds.MaDauSach
                 ORDER BY bs.SoLuotMuon DESC, ds.TenSach ASC
                 LIMIT ?"
            );
            $topStmt->bindValue(1, $topLimit, PDO::PARAM_INT);
            $topStmt->execute();
            $topRows = $topStmt->fetchAll() ?: [];
            $topStmt->closeCursor();

            $topBooks = [];
            foreach ($topRows as $row) {
                $topBooks[] = [
                    'MaDauSach' => (string) $row['MaDauSach'],
                    'TenSach' => (string) $row['TenSach'],
                    'TacGia' => $row['TacGia'] !== null ? (string) $row['TacGia'] : null,
                    'TenTheLoai' => $row['TenTheLoai'] !== null ? (string) $row['TenTheLoai'] : null,
                    'SoLuotMuon' => (int) $row['SoLuotMuon'],
                    'SoLuongCon' => (int) $row['SoLuongCon'],
                    'TongSoLuong' => (int) $row['TongSoLuong'],
                ];
            }

            Response::success([
                'kpis' => $kpis,
                'charts' => [
                    'dailyBorrows' => $dailyBorrows,
                    'monthlyTrend' => $monthlyTrend,
                    'onTimeReturnRate' => $onTimeReturnRate,
                ],
                'topBooks' => $topBooks,
                'meta' => [
                    'year' => $year,
                    'topLimit' => $topLimit,
                    'totalCopies' => $totalCopies,
                    'availableCopies' => $availableCopies,
                    'totalReaders' => $totalReaders,
                    'lockedReaders' => $lockedReaders,
                    'overdueBooks' => $overdueBooks,
                    'monthlyGrowthPercent' => $monthlyGrowthPercent,
                    'overallOnTimeRate' => $overallOnTimeRate,
                    'generatedAt' => gmdate('c'),
                ],
            ], 'Lấy dữ liệu tổng quan trang chủ thành công.');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    private static function handleDatabaseError(PDOException $e): never
    {
        $isDev = Env::get('APP_ENV', 'development') !== 'production';
        $message = $isDev
            ? 'Lỗi cơ sở dữ liệu: ' . $e->getMessage()
            : 'Không thể tải dữ liệu tổng quan lúc này. Vui lòng thử lại sau.';

        Response::error($message, 500);
    }
}
