<?php

declare(strict_types=1);

class Response
{
    public static function json(mixed $data, int $status = 200): never
    {
        if (!headers_sent()) {
            http_response_code($status);
            header('Content-Type: application/json; charset=UTF-8');
        }

        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function success(mixed $data = null, string $message = 'Thành công', int $status = 200): never
    {
        self::json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $status);
    }

    public static function paginated(array $items, int $total, int $page, int $limit): never
    {
        $safeLimit = max(1, $limit);
        $totalPages = $total > 0 ? (int) ceil($total / $safeLimit) : 0;

        self::json([
            'success' => true,
            'data' => $items,
            'pagination' => [
                'page' => max(1, $page),
                'limit' => $safeLimit,
                'total' => max(0, $total),
                'totalPages' => $totalPages,
            ],
        ], 200);
    }

    public static function noContent(): never
    {
        if (!headers_sent()) {
            http_response_code(204);
        }
        exit;
    }

    public static function error(string $message, int $status = 400, ?array $errors = null): never
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== null && count($errors) > 0) {
            $payload['errors'] = $errors;
        }

        self::json($payload, $status);
    }
}
