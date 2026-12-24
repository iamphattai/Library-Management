<?php

declare(strict_types=1);

class Env
{
    private static bool $loaded = false;

    /**
     * Nạp biến môi trường từ tệp .env (ưu tiên biến hệ thống/Docker đã thiết lập).
     */
    public static function load(?string $path = null): void
    {
        if (self::$loaded && $path === null) {
            return;
        }

        $candidates = $path !== null
            ? [$path]
            : [
                dirname(__DIR__, 2) . '/.env',
                dirname(__DIR__) . '/.env',
            ];

        $envFile = null;
        foreach ($candidates as $candidate) {
            if (is_file($candidate) && is_readable($candidate)) {
                $envFile = $candidate;
                break;
            }
        }

        self::$loaded = true;

        if ($envFile === null) {
            return;
        }

        $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return;
        }

        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                continue;
            }

            if (str_starts_with($trimmed, 'export ')) {
                $trimmed = trim(substr($trimmed, 7));
            }

            $separatorPos = strpos($trimmed, '=');
            if ($separatorPos === false) {
                continue;
            }

            $key = trim(substr($trimmed, 0, $separatorPos));
            $value = trim(substr($trimmed, $separatorPos + 1));

            if ($key === '') {
                continue;
            }

            // Gỡ dấu ngoặc kép/đơn bao quanh giá trị
            $len = strlen($value);
            if (
                $len >= 2 &&
                (
                    ($value[0] === '"' && $value[$len - 1] === '"') ||
                    ($value[0] === "'" && $value[$len - 1] === "'")
                )
            ) {
                $value = substr($value, 1, -1);
            }

            // Không ghi đè biến đã có sẵn từ OS hoặc Docker Compose
            if (getenv($key) === false && !array_key_exists($key, $_ENV)) {
                putenv("{$key}={$value}");
                $_ENV[$key] = $value;
            }
        }
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        $value = getenv($key);
        if ($value !== false) {
            return $value;
        }

        if (array_key_exists($key, $_ENV)) {
            return (string) $_ENV[$key];
        }

        return $default;
    }

    public static function getInt(string $key, int $default = 0): int
    {
        $value = self::get($key);
        if ($value === null || $value === '' || !is_numeric($value)) {
            return $default;
        }

        return (int) $value;
    }
}
