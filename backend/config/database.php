<?php

declare(strict_types=1);

require_once __DIR__ . '/env.php';

class Database
{
    private static ?PDO $instance = null;

    public static function getConnection(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        Env::load();

        $host = Env::get('DB_HOST', 'localhost') ?: 'localhost';
        $port = Env::get('DB_PORT', '3306') ?: '3306';
        $dbname = Env::get('DB_NAME', 'bookhub_db') ?: 'bookhub_db';
        $username = Env::get('DB_USER', 'root') ?: 'root';
        $password = Env::get('DB_PASSWORD', '') ?? '';
        $charset = Env::get('DB_CHARSET', 'utf8mb4') ?: 'utf8mb4';

        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            $host,
            $port,
            $dbname,
            $charset
        );

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        self::$instance = new PDO($dsn, $username, $password, $options);
        return self::$instance;
    }

    /**
     * Thực thi câu lệnh trả về nhiều tập kết quả (hỗ trợ Stored Procedure).
     */
    public static function query(string $sql, array $params = []): array
    {
        $pdo = self::getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $resultSets = [];
        do {
            if ($stmt->columnCount() > 0) {
                $rows = $stmt->fetchAll();
                if ($rows !== false) {
                    $resultSets[] = $rows;
                }
            }
        } while ($stmt->nextRowset());

        $stmt->closeCursor();
        return $resultSets;
    }

    public static function fetchOne(string $sql, array $params = []): ?array
    {
        $pdo = self::getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();
        $stmt->closeCursor();

        return $row === false ? null : $row;
    }

    public static function fetchAll(string $sql, array $params = []): array
    {
        $pdo = self::getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        $stmt->closeCursor();

        return $rows === false ? [] : $rows;
    }

    public static function execute(string $sql, array $params = []): int
    {
        $pdo = self::getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $affected = $stmt->rowCount();
        $stmt->closeCursor();

        return $affected;
    }

    /**
     * Bọc nghiệp vụ trong PDO Transaction, tự commit hoặc rollback khi có lỗi.
     */
    public static function transaction(callable $callback): mixed
    {
        $pdo = self::getConnection();
        $pdo->beginTransaction();

        try {
            $result = $callback($pdo);
            $pdo->commit();
            return $result;
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }
}
