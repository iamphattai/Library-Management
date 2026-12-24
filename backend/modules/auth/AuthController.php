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
     * POST /auth/forgot-password
     * Sinh mã OTP 6 số, lưu hash bcrypt (hiệu lực 10 phút) và gửi qua Email.
     */
    public static function forgotPassword(): void
    {
        $body = Validator::getJsonBody();
        $email = Validator::sanitizeString(
            isset($body['email']) ? (string) $body['email'] : ''
        );

        $errors = [];
        if ($email === '') {
            $errors['email'] = 'Email không được để trống.';
        } elseif (!Validator::isEmail($email)) {
            $errors['email'] = 'Định dạng email không hợp lệ.';
        }

        if (count($errors) > 0) {
            Response::error('Vui lòng kiểm tra lại thông tin email.', 422, $errors);
        }

        $normalizedEmail = mb_strtolower($email, 'UTF-8');
        $expiresMinutes = max(1, min(60, Env::getInt('OTP_EXPIRES_MINUTES', 10)));
        $neutralMessage = 'Nếu email tồn tại trong hệ thống, mã xác nhận OTP đã được gửi. Vui lòng kiểm tra hộp thư của bạn.';

        try {
            $user = Database::fetchOne(
                'SELECT
                    n.MaNV,
                    n.HoTen,
                    n.Email,
                    n.TrangThai
                 FROM nhanvien n
                 INNER JOIN taikhoan t ON t.MaNV = n.MaNV
                 WHERE n.Email IS NOT NULL AND LOWER(n.Email) = ?
                 LIMIT 1',
                [$normalizedEmail]
            );

            // Trả thông báo trung tính để tránh lộ danh sách email trong hệ thống
            if ($user === null) {
                Response::success(['expiresInMinutes' => $expiresMinutes], $neutralMessage);
            }

            if ((string) ($user['TrangThai'] ?? 'HOAT_DONG') === 'TAM_KHOA') {
                Response::error('Tài khoản đã bị tạm khóa. Vui lòng liên hệ quản trị viên.', 403);
            }

            $maNV = (string) $user['MaNV'];
            $recentOtp = Database::fetchOne(
                'SELECT Id
                 FROM password_reset_otps
                 WHERE MaNV = ?
                   AND DaSuDung = 0
                   AND NgayTao >= DATE_SUB(NOW(), INTERVAL 60 SECOND)
                 ORDER BY Id DESC
                 LIMIT 1',
                [$maNV]
            );

            if ($recentOtp !== null) {
                Response::error('Vui lòng đợi 60 giây trước khi yêu cầu gửi lại mã OTP mới.', 429);
            }

            $otpCode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $otpHash = password_hash($otpCode, PASSWORD_BCRYPT);
            $targetEmail = (string) $user['Email'];

            $otpId = Database::transaction(static function (PDO $pdo) use ($maNV, $targetEmail, $otpHash, $expiresMinutes): int {
                $invalidateStmt = $pdo->prepare(
                    'UPDATE password_reset_otps SET DaSuDung = 1 WHERE MaNV = ? AND DaSuDung = 0'
                );
                $invalidateStmt->execute([$maNV]);
                $invalidateStmt->closeCursor();

                $insertStmt = $pdo->prepare(
                    "INSERT INTO password_reset_otps (MaNV, Email, OtpHash, HetHanLuc, DaSuDung)
                     VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL {$expiresMinutes} MINUTE), 0)"
                );
                $insertStmt->execute([$maNV, $targetEmail, $otpHash]);
                $newId = (int) $pdo->lastInsertId();
                $insertStmt->closeCursor();

                return $newId;
            });

            $mailResult = MailService::sendPasswordResetOtp(
                $targetEmail,
                (string) $user['HoTen'],
                $otpCode,
                $expiresMinutes
            );

            if (!$mailResult['sent']) {
                Database::execute(
                    'UPDATE password_reset_otps SET DaSuDung = 1 WHERE Id = ?',
                    [$otpId]
                );

                $isDev = Env::get('APP_ENV', 'development') !== 'production';
                $message = $isDev && !empty($mailResult['error'])
                    ? 'Không thể gửi email xác nhận: ' . $mailResult['error']
                    : 'Không thể gửi email xác nhận lúc này. Vui lòng thử lại sau.';

                Response::error($message, 500);
            }

            $responseData = ['expiresInMinutes' => $expiresMinutes];
            if (Env::get('APP_ENV', 'development') === 'development' && $mailResult['mode'] === 'log') {
                $responseData['deliveryMode'] = 'log';
                $responseData['devOtp'] = $otpCode;
            }

            Response::success($responseData, $neutralMessage);
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * POST /auth/reset-password
     * Xác minh mã OTP 6 số (còn hạn, chưa dùng) và đặt lại mật khẩu mới.
     */
    public static function resetPassword(): void
    {
        $body = Validator::getJsonBody();
        $email = Validator::sanitizeString(
            isset($body['email']) ? (string) $body['email'] : ''
        );
        $otp = Validator::sanitizeString(
            isset($body['otp']) ? (string) $body['otp'] : ''
        );
        $newPassword = isset($body['newPassword']) && is_string($body['newPassword']) ? $body['newPassword'] : '';

        $errors = [];
        if ($email === '') {
            $errors['email'] = 'Email không được để trống.';
        } elseif (!Validator::isEmail($email)) {
            $errors['email'] = 'Định dạng email không hợp lệ.';
        }

        if ($otp === '') {
            $errors['otp'] = 'Mã OTP không được để trống.';
        } elseif (!Validator::isValidOtp($otp)) {
            $errors['otp'] = 'Mã OTP phải gồm đúng 6 chữ số.';
        }

        if ($newPassword === '') {
            $errors['newPassword'] = 'Mật khẩu mới không được để trống.';
        } elseif (!Validator::isValidPassword($newPassword, 6)) {
            $errors['newPassword'] = 'Mật khẩu mới phải có tối thiểu 6 ký tự.';
        }

        if (array_key_exists('confirmPassword', $body)) {
            $confirmPassword = is_string($body['confirmPassword']) ? $body['confirmPassword'] : '';
            if ($confirmPassword !== $newPassword) {
                $errors['confirmPassword'] = 'Xác nhận mật khẩu mới không khớp.';
            }
        }

        if (count($errors) > 0) {
            Response::error('Vui lòng kiểm tra lại thông tin đặt lại mật khẩu.', 422, $errors);
        }

        $normalizedEmail = mb_strtolower($email, 'UTF-8');

        try {
            $result = Database::transaction(static function (PDO $pdo) use ($normalizedEmail, $otp, $newPassword): array {
                $userStmt = $pdo->prepare(
                    'SELECT n.MaNV, n.TrangThai
                     FROM nhanvien n
                     INNER JOIN taikhoan t ON t.MaNV = n.MaNV
                     WHERE n.Email IS NOT NULL AND LOWER(n.Email) = ?
                     LIMIT 1'
                );
                $userStmt->execute([$normalizedEmail]);
                $user = $userStmt->fetch();
                $userStmt->closeCursor();

                if ($user === false) {
                    return [
                        'ok' => false,
                        'status' => 400,
                        'message' => 'Mã OTP không hợp lệ hoặc đã hết hạn.',
                    ];
                }

                if ((string) ($user['TrangThai'] ?? 'HOAT_DONG') === 'TAM_KHOA') {
                    return [
                        'ok' => false,
                        'status' => 403,
                        'message' => 'Tài khoản đã bị tạm khóa. Vui lòng liên hệ quản trị viên.',
                    ];
                }

                $maNV = (string) $user['MaNV'];

                $otpStmt = $pdo->prepare(
                    'SELECT Id, OtpHash
                     FROM password_reset_otps
                     WHERE MaNV = ?
                       AND LOWER(Email) = ?
                       AND DaSuDung = 0
                       AND HetHanLuc >= NOW()
                     ORDER BY Id DESC
                     LIMIT 1
                     FOR UPDATE'
                );
                $otpStmt->execute([$maNV, $normalizedEmail]);
                $otpRow = $otpStmt->fetch();
                $otpStmt->closeCursor();

                if ($otpRow === false || !password_verify($otp, (string) $otpRow['OtpHash'])) {
                    return [
                        'ok' => false,
                        'status' => 400,
                        'message' => 'Mã OTP không hợp lệ hoặc đã hết hạn.',
                    ];
                }

                $newHash = password_hash($newPassword, PASSWORD_BCRYPT);

                $updatePwdStmt = $pdo->prepare('UPDATE taikhoan SET MatKhau = ? WHERE MaNV = ?');
                $updatePwdStmt->execute([$newHash, $maNV]);
                $updatePwdStmt->closeCursor();

                $markUsedStmt = $pdo->prepare(
                    'UPDATE password_reset_otps SET DaSuDung = 1 WHERE MaNV = ? AND DaSuDung = 0'
                );
                $markUsedStmt->execute([$maNV]);
                $markUsedStmt->closeCursor();

                return [
                    'ok' => true,
                    'status' => 200,
                    'message' => 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.',
                ];
            });

            if (!$result['ok']) {
                Response::error($result['message'], $result['status']);
            }

            Response::success(null, $result['message']);
        } catch (PDOException $e) {
            self::handleDatabaseError($e);
        }
    }

    /**
     * PATCH /auth/change-password
     * Đổi mật khẩu cho người dùng đang đăng nhập (yêu cầu JWT và xác minh mật khẩu hiện tại).
     */
    public static function changePassword(): void
    {
        $payload = Auth::requireAuth();
        $maNV = (string) ($payload['sub'] ?? '');

        $body = Validator::getJsonBody();
        $currentPassword = isset($body['currentPassword']) && is_string($body['currentPassword']) ? $body['currentPassword'] : '';
        $newPassword = isset($body['newPassword']) && is_string($body['newPassword']) ? $body['newPassword'] : '';

        $errors = [];
        if ($currentPassword === '') {
            $errors['currentPassword'] = 'Mật khẩu hiện tại không được để trống.';
        }

        if ($newPassword === '') {
            $errors['newPassword'] = 'Mật khẩu mới không được để trống.';
        } elseif (!Validator::isValidPassword($newPassword, 6)) {
            $errors['newPassword'] = 'Mật khẩu mới phải có tối thiểu 6 ký tự.';
        } elseif ($currentPassword !== '' && $newPassword === $currentPassword) {
            $errors['newPassword'] = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
        }

        if (array_key_exists('confirmPassword', $body)) {
            $confirmPassword = is_string($body['confirmPassword']) ? $body['confirmPassword'] : '';
            if ($confirmPassword !== $newPassword) {
                $errors['confirmPassword'] = 'Xác nhận mật khẩu mới không khớp.';
            }
        }

        if (count($errors) > 0) {
            Response::error('Vui lòng kiểm tra lại thông tin đổi mật khẩu.', 422, $errors);
        }

        try {
            $user = Database::fetchOne(
                'SELECT t.MaNV, t.MatKhau, n.TrangThai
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

            if (!password_verify($currentPassword, (string) $user['MatKhau'])) {
                Response::error('Mật khẩu hiện tại không chính xác.', 400);
            }

            $newHash = password_hash($newPassword, PASSWORD_BCRYPT);

            Database::transaction(static function (PDO $pdo) use ($maNV, $newHash): void {
                $updatePwdStmt = $pdo->prepare('UPDATE taikhoan SET MatKhau = ? WHERE MaNV = ?');
                $updatePwdStmt->execute([$newHash, $maNV]);
                $updatePwdStmt->closeCursor();

                $invalidateOtpStmt = $pdo->prepare(
                    'UPDATE password_reset_otps SET DaSuDung = 1 WHERE MaNV = ? AND DaSuDung = 0'
                );
                $invalidateOtpStmt->execute([$maNV]);
                $invalidateOtpStmt->closeCursor();
            });

            Response::success(null, 'Đổi mật khẩu thành công.');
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
