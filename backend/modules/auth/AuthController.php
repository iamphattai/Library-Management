<?php

declare(strict_types=1);

class AuthController
{
    /**
     * POST /auth/login
     * Đăng nhập bằng Mã nhân viên hoặc Email (chặn tài khoản TAM_KHOA).
     */
    public static function login(): void
    {
        $body = Validator::getJsonBody();

        $identifier = Validator::sanitizeString(
            isset($body['identifier']) ? (string) $body['identifier'] : (
                isset($body['MaNV']) ? (string) $body['MaNV'] : (
                    isset($body['email']) ? (string) $body['email'] : ''
                )
            )
        );
        $password = isset($body['password']) && is_string($body['password']) ? $body['password'] : '';

        $errors = [];
        if ($identifier === '') {
            $errors['identifier'] = 'Mã nhân viên hoặc email không được để trống.';
        }
        if ($password === '') {
            $errors['password'] = 'Mật khẩu không được để trống.';
        }

        if (count($errors) > 0) {
            Response::error('Vui lòng nhập đầy đủ thông tin đăng nhập.', 422, $errors);
        }

        try {
            $user = Database::fetchOne(
                'SELECT
                    t.id,
                    t.MaNV,
                    t.MatKhau,
                    t.role,
                    n.HoTen,
                    n.Email,
                    n.DienThoai,
                    n.DiaChi,
                    n.NgayThamGia,
                    n.TrangThai
                 FROM taikhoan t
                 INNER JOIN nhanvien n ON t.MaNV = n.MaNV
                 WHERE t.MaNV = ?
                    OR (n.Email IS NOT NULL AND LOWER(n.Email) = LOWER(?))
                 LIMIT 1',
                [$identifier, $identifier]
            );

            // Trả cùng một thông báo 401 để tránh dò tài khoản hợp lệ
            if ($user === null || !password_verify($password, (string) $user['MatKhau'])) {
                Response::error('Thông tin đăng nhập hoặc mật khẩu không chính xác.', 401);
            }

            $status = (string) ($user['TrangThai'] ?? 'HOAT_DONG');
            if ($status === 'TAM_KHOA') {
                Response::error('Tài khoản đã bị tạm khóa. Vui lòng liên hệ quản trị viên.', 403);
            }

            $role = strtoupper((string) $user['role']);
            $expiresIn = Env::getInt('JWT_EXPIRES_IN', 86400);
            if ($expiresIn <= 0) {
                $expiresIn = 86400;
            }

            $accessToken = Auth::generateJWT([
                'sub' => (string) $user['MaNV'],
                'role' => $role,
            ], $expiresIn);

            Response::success([
                'accessToken' => $accessToken,
                'tokenType' => 'Bearer',
                'expiresIn' => $expiresIn,
                'user' => self::formatUser($user),
            ], 'Đăng nhập thành công.');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * GET /auth/me
     * Trả thông tin người dùng hiện tại theo JWT Bearer token.
     */
    public static function getMe(): void
    {
        $payload = Auth::requireAuth();
        $maNV = (string) ($payload['sub'] ?? '');

        try {
            $user = Database::fetchOne(
                'SELECT
                    t.id,
                    t.MaNV,
                    t.role,
                    n.HoTen,
                    n.Email,
                    n.DienThoai,
                    n.DiaChi,
                    n.NgayThamGia,
                    n.TrangThai
                 FROM taikhoan t
                 INNER JOIN nhanvien n ON t.MaNV = n.MaNV
                 WHERE t.MaNV = ?
                 LIMIT 1',
                [$maNV]
            );

            if ($user === null) {
                Response::error('Không tìm thấy thông tin tài khoản.', 404);
            }

            if ((string) ($user['TrangThai'] ?? 'HOAT_DONG') === 'TAM_KHOA') {
                Response::error('Tài khoản đã bị tạm khóa. Vui lòng liên hệ quản trị viên.', 403);
            }

            Response::success(self::formatUser($user), 'Lấy thông tin tài khoản thành công.');
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * Chuẩn hóa dữ liệu người dùng trả về client (luôn loại bỏ MatKhau).
     *
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function formatUser(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'MaNV' => (string) $row['MaNV'],
            'HoTen' => (string) $row['HoTen'],
            'Email' => $row['Email'] !== null ? (string) $row['Email'] : null,
            'DienThoai' => $row['DienThoai'] !== null ? (string) $row['DienThoai'] : null,
            'DiaChi' => $row['DiaChi'] !== null ? (string) $row['DiaChi'] : null,
            'NgayThamGia' => $row['NgayThamGia'] !== null ? (string) $row['NgayThamGia'] : null,
            'TrangThai' => (string) ($row['TrangThai'] ?? 'HOAT_DONG'),
            'role' => strtoupper((string) $row['role']),
        ];
    }

    private static function handleDatabaseError(PDOException $e): never
    {
        $isDev = Env::get('APP_ENV', 'development') !== 'production';
        $message = $isDev
            ? 'Lỗi cơ sở dữ liệu: ' . $e->getMessage()
            : 'Không thể xử lý yêu cầu lúc này. Vui lòng thử lại sau.';

        Response::error($message, 500);
    }
}
