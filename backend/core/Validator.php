<?php

declare(strict_types=1);

class Validator
{
    /**
     * Đọc và kiểm tra JSON request body. Trả 400 nếu JSON không hợp lệ.
     */
    public static function getJsonBody(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }

        try {
            $decoded = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            Response::error('Dữ liệu JSON gửi lên không hợp lệ.', 400);
        }

        if (!is_array($decoded)) {
            Response::error('Dữ liệu JSON phải là một đối tượng.', 400);
        }

        return $decoded;
    }

    /**
     * Kiểm tra các trường bắt buộc và trả về danh sách lỗi theo tên trường.
     *
     * @param array<string, mixed> $data
     * @param array<string, string> $rules Map field => nhãn hiển thị tiếng Việt
     * @return array<string, string>
     */
    public static function required(array $data, array $rules): array
    {
        $errors = [];
        foreach ($rules as $field => $label) {
            $value = $data[$field] ?? null;
            if ($value === null || (is_string($value) && trim($value) === '')) {
                $errors[$field] = "{$label} không được để trống.";
            }
        }

        return $errors;
    }

    public static function isEmail(string $email): bool
    {
        return filter_var(trim($email), FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function isVietnamPhone(string $phone): bool
    {
        return preg_match('/^0\d{9}$/', trim($phone)) === 1;
    }

    public static function isValidPassword(string $password, int $minLength = 6): bool
    {
        return mb_strlen($password, 'UTF-8') >= $minLength;
    }

    public static function isValidOtp(string $otp): bool
    {
        return preg_match('/^\d{6}$/', trim($otp)) === 1;
    }

    public static function sanitizeString(?string $value): string
    {
        if ($value === null) {
            return '';
        }

        return trim(str_replace("\0", '', $value));
    }

    /**
     * Làm sạch HTML từ Rich Text Editor để phòng ngừa XSS.
     */
    public static function sanitizeHtml(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        // Gỡ bỏ các thẻ nguy hiểm kèm nội dung bên trong
        $clean = preg_replace(
            '#<(script|style|iframe|object|embed|svg|math|form)[^>]*>.*?</\1>#is',
            '',
            $html
        ) ?? '';

        // Chỉ giữ lại các thẻ định dạng văn bản cơ bản
        $allowedTags = '<p><br><strong><b><em><i><u><s><ul><ol><li><blockquote><h1><h2><h3><h4><a><hr><code><pre>';
        $clean = strip_tags($clean, $allowedTags);

        // Xóa toàn bộ thuộc tính sự kiện on* (onclick, onerror, ...)
        $clean = preg_replace('/\s+on[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean) ?? '';

        // Chặn giao thức javascript: / vbscript: / data: trong href và src
        $clean = preg_replace(
            '/(href|src)\s*=\s*(["\']?)\s*(?:javascript|vbscript|data):[^"\'>\s]*\2/i',
            '$1="#"',
            $clean
        ) ?? '';

        return trim($clean);
    }

    /**
     * Chuẩn hóa tham số phân trang từ query string.
     *
     * @return array{page: int, limit: int, offset: int}
     */
    public static function paginationParams(array $query, int $defaultLimit = 10, int $maxLimit = 100): array
    {
        $page = isset($query['page']) && is_numeric($query['page']) ? (int) $query['page'] : 1;
        $limit = isset($query['limit']) && is_numeric($query['limit']) ? (int) $query['limit'] : $defaultLimit;

        $page = max(1, $page);
        $limit = min(max(1, $limit), $maxLimit);

        return [
            'page' => $page,
            'limit' => $limit,
            'offset' => ($page - 1) * $limit,
        ];
    }
}
