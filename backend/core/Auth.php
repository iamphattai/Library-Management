<?php

declare(strict_types=1);

class Auth
{
    private const DEFAULT_TTL = 86400;

    /**
     * Tạo JWT ký bằng HMAC-SHA256 (HS256).
     */
    public static function generateJWT(array $payload, ?int $ttl = null): string
    {
        $now = time();
        $expiresIn = $ttl ?? Env::getInt('JWT_EXPIRES_IN', self::DEFAULT_TTL);
        if ($expiresIn <= 0) {
            $expiresIn = self::DEFAULT_TTL;
        }

        $claims = array_merge($payload, [
            'iat' => $now,
            'exp' => $now + $expiresIn,
        ]);

        $headerJson = json_encode(['alg' => 'HS256', 'typ' => 'JWT'], JSON_UNESCAPED_SLASHES);
        $payloadJson = json_encode($claims, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if ($headerJson === false || $payloadJson === false) {
            throw new RuntimeException('Không thể mã hóa JWT payload.');
        }

        $headerB64 = self::base64UrlEncode($headerJson);
        $payloadB64 = self::base64UrlEncode($payloadJson);
        $signature = hash_hmac('sha256', "{$headerB64}.{$payloadB64}", self::getSecret(), true);
        $signatureB64 = self::base64UrlEncode($signature);

        return "{$headerB64}.{$payloadB64}.{$signatureB64}";
    }

    /**
     * Trích xuất Bearer token từ HTTP Authorization header (tương thích Apache & php -S).
     */
    public static function getToken(): ?string
    {
        $header = '';

        if (function_exists('getallheaders')) {
            $headers = getallheaders();
            if (is_array($headers)) {
                foreach ($headers as $name => $value) {
                    if (strcasecmp((string) $name, 'Authorization') === 0) {
                        $header = (string) $value;
                        break;
                    }
                }
            }
        }

        if ($header === '') {
            $header = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
        }

        if (preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches) === 1) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Giải mã và xác minh chữ ký, thuật toán (HS256) và thời hạn JWT.
     */
    public static function decodeJWT(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerB64, $payloadB64, $sigB64] = $parts;

        $headerRaw = self::base64UrlDecode($headerB64);
        $payloadRaw = self::base64UrlDecode($payloadB64);
        $signature = self::base64UrlDecode($sigB64);

        if ($headerRaw === null || $payloadRaw === null || $signature === null) {
            return null;
        }

        $header = json_decode($headerRaw, true);
        if (!is_array($header) || ($header['alg'] ?? '') !== 'HS256') {
            return null;
        }

        $expectedSig = hash_hmac('sha256', "{$headerB64}.{$payloadB64}", self::getSecret(), true);
        if (!hash_equals($expectedSig, $signature)) {
            return null;
        }

        $payload = json_decode($payloadRaw, true);
        if (!is_array($payload) || empty($payload['sub'])) {
            return null;
        }

        if (!isset($payload['exp']) || !is_numeric($payload['exp']) || (int) $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }

    /**
     * Bắt buộc người dùng đã đăng nhập với JWT hợp lệ (401 nếu thiếu/sai/hết hạn).
     */
    public static function requireAuth(): array
    {
        $token = self::getToken();
        if ($token === null) {
            Response::error('Chưa xác thực: Vui lòng đăng nhập để tiếp tục.', 401);
        }

        $payload = self::decodeJWT($token);
        if ($payload === null) {
            Response::error('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.', 401);
        }

        return $payload;
    }

    /**
     * Kiểm tra phân quyền RBAC theo danh sách vai trò cho phép (403 nếu không đủ quyền).
     */
    public static function requireRole(string ...$roles): array
    {
        $payload = self::requireAuth();
        $userRole = strtoupper((string) ($payload['role'] ?? ''));
        $allowedRoles = array_map('strtoupper', $roles);

        if ($userRole === '' || !in_array($userRole, $allowedRoles, true)) {
            Response::error('Bạn không có quyền thực hiện thao tác này.', 403);
        }

        return $payload;
    }

    private static function getSecret(): string
    {
        Env::load();
        $secret = Env::get('JWT_SECRET', '');
        if ($secret === null || trim($secret) === '') {
            throw new RuntimeException('JWT_SECRET chưa được cấu hình trong tệp .env.');
        }

        return $secret;
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $input): ?string
    {
        $remainder = strlen($input) % 4;
        if ($remainder > 0) {
            $input .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode(strtr($input, '-_', '+/'), true);
        return $decoded === false ? null : $decoded;
    }
}
