<?php

declare(strict_types=1);

class PublicCatalogController
{
    private const ALLOWED_STATUS = ['all', 'available', 'out_of_stock'];
    private const ALLOWED_SORT = ['title_asc', 'title_desc', 'newest', 'available_desc'];
    private const ALLOWED_HTML_TAGS = '<p><br><ul><ol><li><strong><b><em><i><u><h3><h4><blockquote>';

    /**
     * GET /public/categories
     * Danh sách thể loại công khai (chỉ đọc) kèm số đầu sách và số đầu sách còn sẵn.
     */
    public static function listCategories(): void
    {
        try {
            $rows = Database::fetchAll(
                "SELECT
                    tl.MaTheLoai,
                    tl.TenTheLoai,
                    tl.MoTa,
                    COUNT(ds.MaDauSach) AS SoDauSach,
                    COALESCE(SUM(CASE WHEN COALESCE(cs.SoLuongCon, 0) > 0 THEN 1 ELSE 0 END), 0) AS SoDauSachSanSang
                 FROM theloai tl
                 LEFT JOIN dausach ds ON ds.MaTheLoai = tl.MaTheLoai
                 LEFT JOIN (
                    SELECT
                        MaDauSach,
                        SUM(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END) AS SoLuongCon
                    FROM cuonsach
                    GROUP BY MaDauSach
                 ) cs ON cs.MaDauSach = ds.MaDauSach
                 GROUP BY tl.MaTheLoai, tl.TenTheLoai, tl.MoTa
                 ORDER BY tl.TenTheLoai ASC, tl.MaTheLoai ASC"
            );

            $categories = [];
            foreach ($rows as $row) {
                $categories[] = [
                    'MaTheLoai' => (string) $row['MaTheLoai'],
                    'TenTheLoai' => (string) $row['TenTheLoai'],
                    'MoTa' => $row['MoTa'] !== null ? (string) $row['MoTa'] : null,
                    'SoDauSach' => (int) ($row['SoDauSach'] ?? 0),
                    'SoDauSachSanSang' => (int) ($row['SoDauSachSanSang'] ?? 0),
                ];
            }

            Response::success($categories, 'Lấy danh sách thể loại công khai thành công.');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * GET /public/books
     * Tra cứu đầu sách công khai (chỉ đọc), hỗ trợ tìm kiếm, lọc thể loại,
     * trạng thái còn/hết, sắp xếp và phân trang server-side.
     */
    public static function listBooks(): void
    {
        $errors = [];

        $search = '';
        if (array_key_exists('search', $_GET)) {
            $search = trim((string) $_GET['search']);
            if (mb_strlen($search, 'UTF-8') > 120) {
                $errors['search'] = 'Từ khóa tìm kiếm không được vượt quá 120 ký tự.';
            }
        }

        $maTheLoai = '';
        if (array_key_exists('MaTheLoai', $_GET)) {
            $maTheLoai = trim((string) $_GET['MaTheLoai']);
            if (mb_strlen($maTheLoai, 'UTF-8') > 20) {
                $errors['MaTheLoai'] = 'Mã thể loại không hợp lệ.';
            }
        }

        $status = 'all';
        $hasStatusParam = array_key_exists('status', $_GET) && trim((string) $_GET['status']) !== '';
        if ($hasStatusParam) {
            $rawStatus = strtolower(trim((string) $_GET['status']));
            if (!in_array($rawStatus, self::ALLOWED_STATUS, true)) {
                $errors['status'] = 'Trạng thái lọc chỉ chấp nhận: all, available hoặc out_of_stock.';
            } else {
                $status = $rawStatus;
            }
        } elseif (array_key_exists('availableOnly', $_GET) && trim((string) $_GET['availableOnly']) !== '') {
            $rawAvail = strtolower(trim((string) $_GET['availableOnly']));
            if (in_array($rawAvail, ['1', 'true'], true)) {
                $status = 'available';
            } elseif (in_array($rawAvail, ['0', 'false'], true)) {
                $status = 'all';
            } else {
                $errors['availableOnly'] = 'Tham số availableOnly phải là true/false hoặc 1/0.';
            }
        }

        $sort = 'title_asc';
        if (array_key_exists('sort', $_GET) && trim((string) $_GET['sort']) !== '') {
            $rawSort = strtolower(trim((string) $_GET['sort']));
            if (!in_array($rawSort, self::ALLOWED_SORT, true)) {
                $errors['sort'] = 'Kiểu sắp xếp không hợp lệ (title_asc, title_desc, newest, available_desc).';
            } else {
                $sort = $rawSort;
            }
        }

        $page = 1;
        if (array_key_exists('page', $_GET) && trim((string) $_GET['page']) !== '') {
            $rawPage = trim((string) $_GET['page']);
            if (preg_match('/^\d+$/', $rawPage) !== 1 || (int) $rawPage < 1) {
                $errors['page'] = 'Số trang phải là số nguyên lớn hơn hoặc bằng 1.';
            } else {
                $page = (int) $rawPage;
            }
        }

        $limit = 6;
        if (array_key_exists('limit', $_GET) && trim((string) $_GET['limit']) !== '') {
            $rawLimit = trim((string) $_GET['limit']);
            if (preg_match('/^\d+$/', $rawLimit) !== 1 || (int) $rawLimit < 1 || (int) $rawLimit > 24) {
                $errors['limit'] = 'Số lượng mỗi trang phải là số nguyên từ 1 đến 24.';
            } else {
                $limit = (int) $rawLimit;
            }
        }

        if (count($errors) > 0) {
            Response::error('Tham số truy vấn không hợp lệ.', 422, $errors);
        }

        try {
            $pdo = Database::getConnection();

            // 1. Thống kê tổng toàn kho (cố định cho 3 thẻ KPI)
            $summaryRow = Database::fetchOne(
                "SELECT
                    COUNT(ds.MaDauSach) AS totalBooks,
                    COALESCE(SUM(COALESCE(cs.TongSoLuong, 0)), 0) AS totalCopies,
                    COALESCE(SUM(COALESCE(cs.SoLuongCon, 0)), 0) AS availableCopies,
                    COALESCE(SUM(CASE WHEN COALESCE(cs.SoLuongCon, 0) > 0 THEN 1 ELSE 0 END), 0) AS availableTitles,
                    COALESCE(SUM(CASE WHEN COALESCE(cs.SoLuongCon, 0) = 0 THEN 1 ELSE 0 END), 0) AS outOfStockTitles,
                    (SELECT COUNT(*) FROM theloai) AS totalCategories
                 FROM dausach ds
                 LEFT JOIN (
                    SELECT
                        MaDauSach,
                        COUNT(*) AS TongSoLuong,
                        SUM(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END) AS SoLuongCon
                    FROM cuonsach
                    GROUP BY MaDauSach
                 ) cs ON cs.MaDauSach = ds.MaDauSach"
            );

            $summary = [
                'totalBooks' => (int) ($summaryRow['totalBooks'] ?? 0),
                'totalCopies' => (int) ($summaryRow['totalCopies'] ?? 0),
                'availableCopies' => (int) ($summaryRow['availableCopies'] ?? 0),
                'availableTitles' => (int) ($summaryRow['availableTitles'] ?? 0),
                'outOfStockTitles' => (int) ($summaryRow['outOfStockTitles'] ?? 0),
                'totalCategories' => (int) ($summaryRow['totalCategories'] ?? 0),
            ];

            // 2. Điều kiện lọc chung (search + MaTheLoai) để tính filterCounts cho Segmented Control
            $baseConditions = [];
            $baseParams = [];

            if ($search !== '') {
                $escaped = addcslashes($search, "\\%_");
                $pattern = '%' . $escaped . '%';
                $baseConditions[] = "(
                    ds.TenSach LIKE ? ESCAPE '\\\\'
                    OR ds.TacGia LIKE ? ESCAPE '\\\\'
                    OR ds.MaDauSach LIKE ? ESCAPE '\\\\'
                    OR ds.NhaXuatBan LIKE ? ESCAPE '\\\\'
                    OR tl.TenTheLoai LIKE ? ESCAPE '\\\\'
                )";
                $baseParams[] = $pattern;
                $baseParams[] = $pattern;
                $baseParams[] = $pattern;
                $baseParams[] = $pattern;
                $baseParams[] = $pattern;
            }

            if ($maTheLoai !== '') {
                $baseConditions[] = 'ds.MaTheLoai = ?';
                $baseParams[] = $maTheLoai;
            }

            $baseWhere = count($baseConditions) > 0
                ? 'WHERE ' . implode(' AND ', $baseConditions)
                : '';

            $copySubquery = "(
                SELECT
                    MaDauSach,
                    COUNT(*) AS TongSoLuong,
                    SUM(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END) AS SoLuongCon
                FROM cuonsach
                GROUP BY MaDauSach
            )";

            $countRow = Database::fetchOne(
                "SELECT
                    COUNT(ds.MaDauSach) AS countAll,
                    COALESCE(SUM(CASE WHEN COALESCE(cs.SoLuongCon, 0) > 0 THEN 1 ELSE 0 END), 0) AS countAvailable,
                    COALESCE(SUM(CASE WHEN COALESCE(cs.SoLuongCon, 0) = 0 THEN 1 ELSE 0 END), 0) AS countOutOfStock
                 FROM dausach ds
                 LEFT JOIN theloai tl ON tl.MaTheLoai = ds.MaTheLoai
                 LEFT JOIN {$copySubquery} cs ON cs.MaDauSach = ds.MaDauSach
                 {$baseWhere}",
                $baseParams
            );

            $filterCounts = [
                'all' => (int) ($countRow['countAll'] ?? 0),
                'available' => (int) ($countRow['countAvailable'] ?? 0),
                'outOfStock' => (int) ($countRow['countOutOfStock'] ?? 0),
            ];

            // 3. Áp thêm bộ lọc trạng thái còn/hết
            $fullConditions = $baseConditions;
            if ($status === 'available') {
                $fullConditions[] = 'COALESCE(cs.SoLuongCon, 0) > 0';
            } elseif ($status === 'out_of_stock') {
                $fullConditions[] = 'COALESCE(cs.SoLuongCon, 0) = 0';
            }

            $fullWhere = count($fullConditions) > 0
                ? 'WHERE ' . implode(' AND ', $fullConditions)
                : '';

            $totalFiltered = match ($status) {
                'available' => $filterCounts['available'],
                'out_of_stock' => $filterCounts['outOfStock'],
                default => $filterCounts['all'],
            };

            $orderBy = match ($sort) {
                'title_desc' => 'ds.TenSach DESC, ds.MaDauSach ASC',
                'newest' => 'COALESCE(ds.NamXuatBan, 0) DESC, ds.TenSach ASC, ds.MaDauSach ASC',
                'available_desc' => 'COALESCE(cs.SoLuongCon, 0) DESC, ds.TenSach ASC, ds.MaDauSach ASC',
                default => 'ds.TenSach ASC, ds.MaDauSach ASC',
            };

            $offset = ($page - 1) * $limit;

            $stmt = $pdo->prepare(
                "SELECT
                    ds.MaDauSach,
                    ds.TenSach,
                    ds.TacGia,
                    ds.NhaXuatBan,
                    ds.NamXuatBan,
                    ds.MaTheLoai,
                    tl.TenTheLoai,
                    ds.MoTa,
                    COALESCE(cs.TongSoLuong, 0) AS TongSoLuong,
                    COALESCE(cs.SoLuongCon, 0) AS SoLuongCon
                 FROM dausach ds
                 LEFT JOIN theloai tl ON tl.MaTheLoai = ds.MaTheLoai
                 LEFT JOIN {$copySubquery} cs ON cs.MaDauSach = ds.MaDauSach
                 {$fullWhere}
                 ORDER BY {$orderBy}
                 LIMIT ? OFFSET ?"
            );

            $bindIndex = 1;
            foreach ($baseParams as $param) {
                $stmt->bindValue($bindIndex++, $param, PDO::PARAM_STR);
            }
            $stmt->bindValue($bindIndex++, $limit, PDO::PARAM_INT);
            $stmt->bindValue($bindIndex, $offset, PDO::PARAM_INT);
            $stmt->execute();
            $rows = $stmt->fetchAll() ?: [];
            $stmt->closeCursor();

            // 4. Nạp gộp ảnh bìa & vị trí kệ cho các đầu sách trên trang (tránh N+1)
            $bookIds = array_map(static fn(array $r): string => (string) $r['MaDauSach'], $rows);
            $coverMap = [];
            $shelfMap = [];

            if (count($bookIds) > 0) {
                $placeholders = implode(', ', array_fill(0, count($bookIds), '?'));

                $imgRows = Database::fetchAll(
                    "SELECT MaDauSach, DuongDan
                     FROM sach_hinhanh
                     WHERE MaDauSach IN ({$placeholders})
                     ORDER BY LaAnhBia DESC, ThuTu ASC, Id ASC",
                    $bookIds
                );
                foreach ($imgRows as $img) {
                    $code = (string) $img['MaDauSach'];
                    if (!array_key_exists($code, $coverMap)) {
                        $coverMap[$code] = (string) $img['DuongDan'];
                    }
                }

                $shelfRows = Database::fetchAll(
                    "SELECT
                        MaDauSach,
                        ViTriKe,
                        MAX(CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 1 ELSE 0 END) AS CoSanSang
                     FROM cuonsach
                     WHERE MaDauSach IN ({$placeholders})
                     GROUP BY MaDauSach, ViTriKe
                     ORDER BY CoSanSang DESC, ViTriKe ASC",
                    $bookIds
                );
                foreach ($shelfRows as $sr) {
                    $code = (string) $sr['MaDauSach'];
                    $shelf = trim((string) ($sr['ViTriKe'] ?? ''));
                    if ($shelf !== '') {
                        $shelfMap[$code][] = $shelf;
                    }
                }
            }

            $items = [];
            foreach ($rows as $row) {
                $code = (string) $row['MaDauSach'];
                $rawDesc = $row['MoTa'] !== null ? (string) $row['MoTa'] : null;

                $items[] = [
                    'MaDauSach' => $code,
                    'TenSach' => (string) $row['TenSach'],
                    'TacGia' => $row['TacGia'] !== null ? (string) $row['TacGia'] : null,
                    'NhaXuatBan' => $row['NhaXuatBan'] !== null ? (string) $row['NhaXuatBan'] : null,
                    'NamXuatBan' => $row['NamXuatBan'] !== null ? (int) $row['NamXuatBan'] : null,
                    'MaTheLoai' => $row['MaTheLoai'] !== null ? (string) $row['MaTheLoai'] : null,
                    'TenTheLoai' => $row['TenTheLoai'] !== null ? (string) $row['TenTheLoai'] : null,
                    'MoTa' => self::sanitizePublicHtml($rawDesc),
                    'MoTaNgan' => self::extractPlainExcerpt($rawDesc, 145),
                    'AnhBia' => $coverMap[$code] ?? null,
                    'SoLuongCon' => (int) ($row['SoLuongCon'] ?? 0),
                    'TongSoLuong' => (int) ($row['TongSoLuong'] ?? 0),
                    'ViTriKe' => $shelfMap[$code] ?? [],
                ];
            }

            $totalPages = $totalFiltered > 0 ? (int) ceil($totalFiltered / $limit) : 0;

            Response::json([
                'success' => true,
                'data' => $items,
                'pagination' => [
                    'page' => $page,
                    'limit' => $limit,
                    'total' => $totalFiltered,
                    'totalPages' => $totalPages,
                ],
                'summary' => $summary,
                'filterCounts' => $filterCounts,
            ], 200);
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * GET /public/books/{id}
     * Chi tiết công khai 1 đầu sách (chỉ đọc): thông tin sách, mô tả HTML đã làm sạch,
     * bộ ảnh và danh sách bản sao kèm vị trí kệ & trạng thái còn/hết.
     */
    public static function getBookDetail(array $params): void
    {
        $maDauSach = trim((string) ($params['id'] ?? ''));
        if ($maDauSach === '' || mb_strlen($maDauSach, 'UTF-8') > 20 || preg_match('/[\x00-\x1F\x7F]/', $maDauSach) === 1) {
            Response::error('Mã đầu sách không hợp lệ.', 422, [
                'id' => 'Mã đầu sách phải có độ dài từ 1 đến 20 ký tự.',
            ]);
        }

        try {
            $book = Database::fetchOne(
                "SELECT
                    ds.MaDauSach,
                    ds.TenSach,
                    ds.TacGia,
                    ds.NhaXuatBan,
                    ds.NamXuatBan,
                    ds.MaTheLoai,
                    tl.TenTheLoai,
                    ds.MoTa
                 FROM dausach ds
                 LEFT JOIN theloai tl ON tl.MaTheLoai = ds.MaTheLoai
                 WHERE ds.MaDauSach = ?
                 LIMIT 1",
                [$maDauSach]
            );

            if ($book === null) {
                Response::error('Không tìm thấy đầu sách yêu cầu.', 404);
            }

            $imageRows = Database::fetchAll(
                "SELECT Id, MaDauSach, DuongDan, LaAnhBia, ThuTu, NgayTao
                 FROM sach_hinhanh
                 WHERE MaDauSach = ?
                 ORDER BY LaAnhBia DESC, ThuTu ASC, Id ASC",
                [$maDauSach]
            );

            $images = [];
            foreach ($imageRows as $img) {
                $images[] = [
                    'Id' => (int) $img['Id'],
                    'MaDauSach' => (string) $img['MaDauSach'],
                    'DuongDan' => (string) $img['DuongDan'],
                    'LaAnhBia' => (bool) $img['LaAnhBia'],
                    'ThuTu' => (int) $img['ThuTu'],
                    'NgayTao' => (string) $img['NgayTao'],
                ];
            }

            $copyRows = Database::fetchAll(
                "SELECT MaCuonSach, ViTriKe, TrangThai, TinhTrang
                 FROM cuonsach
                 WHERE MaDauSach = ?
                 ORDER BY
                    CASE WHEN TrangThai = 'Sẵn sàng' AND TinhTrang = 'Bình Thường' THEN 0 ELSE 1 END ASC,
                    ViTriKe ASC,
                    MaCuonSach ASC",
                [$maDauSach]
            );

            $copies = [];
            $availableCount = 0;
            $shelfSet = [];
            foreach ($copyRows as $copy) {
                $trangThai = (string) $copy['TrangThai'];
                $tinhTrang = (string) $copy['TinhTrang'];
                $viTriKe = (string) $copy['ViTriKe'];

                if ($trangThai === 'Sẵn sàng' && $tinhTrang === 'Bình Thường') {
                    $availableCount++;
                }

                if ($viTriKe !== '' && !in_array($viTriKe, $shelfSet, true)) {
                    $shelfSet[] = $viTriKe;
                }

                $copies[] = [
                    'MaCuonSach' => (string) $copy['MaCuonSach'],
                    'ViTriKe' => $viTriKe,
                    'TrangThai' => $trangThai,
                    'TinhTrang' => $tinhTrang,
                ];
            }

            $rawDesc = $book['MoTa'] !== null ? (string) $book['MoTa'] : null;

            Response::success([
                'MaDauSach' => (string) $book['MaDauSach'],
                'TenSach' => (string) $book['TenSach'],
                'TacGia' => $book['TacGia'] !== null ? (string) $book['TacGia'] : null,
                'NhaXuatBan' => $book['NhaXuatBan'] !== null ? (string) $book['NhaXuatBan'] : null,
                'NamXuatBan' => $book['NamXuatBan'] !== null ? (int) $book['NamXuatBan'] : null,
                'MaTheLoai' => $book['MaTheLoai'] !== null ? (string) $book['MaTheLoai'] : null,
                'TenTheLoai' => $book['TenTheLoai'] !== null ? (string) $book['TenTheLoai'] : null,
                'MoTa' => self::sanitizePublicHtml($rawDesc),
                'MoTaNgan' => self::extractPlainExcerpt($rawDesc, 145),
                'AnhBia' => count($images) > 0 ? $images[0]['DuongDan'] : null,
                'SoLuongCon' => $availableCount,
                'TongSoLuong' => count($copies),
                'ViTriKe' => $shelfSet,
                'HinhAnh' => $images,
                'CuonSach' => $copies,
            ], 'Lấy chi tiết đầu sách công khai thành công.');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * Loại bỏ hoàn toàn thẻ nguy hiểm (script/style/iframe...) trước khi xử lý HTML hoặc rút trích văn bản.
     */
    private static function stripDangerousBlocks(string $html): string
    {
        $cleaned = preg_replace(
            '#<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*>.*?</\1>#is',
            '',
            $html
        );
        return is_string($cleaned) ? $cleaned : '';
    }

    /**
     * Làm sạch HTML mô tả sách theo danh sách thẻ định dạng an toàn, loại bỏ mọi thuộc tính chống XSS.
     */
    private static function sanitizePublicHtml(?string $html): ?string
    {
        if ($html === null) {
            return null;
        }

        $withoutDanger = self::stripDangerousBlocks($html);
        $stripped = strip_tags($withoutDanger, self::ALLOWED_HTML_TAGS);
        $noAttrs = preg_replace('/<([a-z0-9]+)\b[^>]*>/i', '<$1>', $stripped);
        $result = trim(is_string($noAttrs) ? $noAttrs : '');

        return $result !== '' ? $result : null;
    }

    /**
     * Tạo đoạn mô tả ngắn dạng plain-text cho thẻ sách trên /catalog (không cắt giữa từ).
     */
    private static function extractPlainExcerpt(?string $html, int $maxLength = 145): ?string
    {
        if ($html === null) {
            return null;
        }

        $withoutDanger = self::stripDangerousBlocks($html);
        $spaced = preg_replace('#</(p|li|h3|h4|blockquote)>|<br\s*/?>#i', ' ', $withoutDanger);
        $plain = strip_tags(is_string($spaced) ? $spaced : $withoutDanger);
        $decoded = html_entity_decode($plain, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $normalized = trim((string) preg_replace('/\s+/u', ' ', $decoded));

        if ($normalized === '') {
            return null;
        }

        if (mb_strlen($normalized, 'UTF-8') <= $maxLength) {
            return $normalized;
        }

        $truncated = mb_substr($normalized, 0, $maxLength, 'UTF-8');
        $lastSpace = mb_strrpos($truncated, ' ', 0, 'UTF-8');
        if ($lastSpace !== false && $lastSpace > 40) {
            $truncated = mb_substr($truncated, 0, $lastSpace, 'UTF-8');
        }

        return rtrim($truncated, ".,;:-–— ") . '...';
    }

    private static function handleDatabaseError(PDOException $e): never
    {
        $isDev = Env::get('APP_ENV', 'development') !== 'production';
        $message = $isDev
            ? 'Lỗi cơ sở dữ liệu: ' . $e->getMessage()
            : 'Không thể tải danh mục sách công khai lúc này. Vui lòng thử lại sau.';

        Response::error($message, 500);
    }
}
