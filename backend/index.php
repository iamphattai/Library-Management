<?php

declare(strict_types=1);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$uri = is_string($requestUri) ? $requestUri : '/';

// Cho phép PHP built-in server (php -S) phục vụ trực tiếp ảnh tĩnh trong /uploads/
if (PHP_SAPI === 'cli-server' && str_starts_with($uri, '/uploads/')) {
    $uploadsRoot = realpath(__DIR__ . '/uploads');
    $targetFile = realpath(__DIR__ . $uri);
    if (
        $uploadsRoot !== false &&
        $targetFile !== false &&
        str_starts_with($targetFile, $uploadsRoot . DIRECTORY_SEPARATOR) &&
        is_file($targetFile)
    ) {
        return false;
    }
}

require_once __DIR__ . '/config/env.php';
Env::load();

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/core/Response.php';
require_once __DIR__ . '/core/Validator.php';
require_once __DIR__ . '/core/Auth.php';
require_once __DIR__ . '/core/Router.php';
require_once __DIR__ . '/services/MailService.php';

require_once __DIR__ . '/modules/auth/AuthController.php';
require_once __DIR__ . '/modules/dashboard/DashboardController.php';
require_once __DIR__ . '/modules/public/PublicCatalogController.php';

// Cấu hình CORS theo biến môi trường CORS_ORIGIN (hỗ trợ nhiều origin cách nhau dấu phẩy)
$corsConfig = Env::get('CORS_ORIGIN', 'http://localhost:5174') ?: 'http://localhost:5174';
$allowedOrigins = array_map('trim', explode(',', $corsConfig));
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

$allowCredentials = false;
if ($requestOrigin !== '' && in_array($requestOrigin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$requestOrigin}");
    header('Vary: Origin');
    $allowCredentials = true;
} elseif (in_array('*', $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: *');
} elseif (count($allowedOrigins) > 0 && $allowedOrigins[0] !== '') {
    header("Access-Control-Allow-Origin: {$allowedOrigins[0]}");
    $allowCredentials = true;
}

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($allowCredentials) {
    header('Access-Control-Allow-Credentials: true');
}
header('Content-Type: application/json; charset=UTF-8');

if ($method === 'OPTIONS') {
    Response::noContent();
}

$router = new Router();

// Kiểm tra trạng thái hoạt động Backend API
$router->get('/health', static function (): void {
    Response::success([
        'service' => 'BookHub API',
        'status' => 'ok',
        'timestamp' => gmdate('c'),
    ], 'Hệ thống đang hoạt động bình thường.');
});

// Nhóm route Xác thực
$router->post('/auth/login', static fn() => AuthController::login());
$router->get('/auth/me', static fn() => AuthController::getMe());
$router->post('/auth/forgot-password', static fn() => AuthController::forgotPassword());
$router->post('/auth/reset-password', static fn() => AuthController::resetPassword());
$router->patch('/auth/change-password', static fn() => AuthController::changePassword());

// Nhóm route Trang chủ (Dashboard)
$router->get('/dashboard/summary', static fn() => DashboardController::summary());

// Nhóm route Cổng tra cứu công khai (PUBLIC — chỉ đọc)
$router->get('/public/categories', static fn() => PublicCatalogController::listCategories());
$router->get('/public/books', static fn() => PublicCatalogController::listBooks());
$router->get('/public/books/{id}', static fn(array $params) => PublicCatalogController::getBookDetail($params));

try {
    $router->dispatch($method, $uri);
} catch (Throwable $e) {
    $isDev = Env::get('APP_ENV', 'development') !== 'production';
    $message = $isDev
        ? 'Lỗi hệ thống: ' . $e->getMessage()
        : 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';

    Response::error($message, 500);
}
