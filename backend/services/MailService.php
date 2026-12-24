<?php

declare(strict_types=1);

class MailService
{
    /**
     * Kiểm tra đã cấu hình đầy đủ biến môi trường SMTP hay chưa.
     */
    public static function isConfigured(): bool
    {
        Env::load();

        $host = trim((string) (Env::get('SMTP_HOST', '') ?? ''));
        $user = trim((string) (Env::get('SMTP_USER', '') ?? ''));
        $pass = trim((string) (Env::get('SMTP_PASS', '') ?? ''));

        return $host !== '' && $user !== '' && $pass !== '';
    }

    /**
     * Gửi email qua PHPMailer SMTP (hoặc ghi log khi dev local chưa cấu hình SMTP).
     *
     * @return array{sent: bool, mode: string, error: ?string}
     */
    public static function send(
        string $toEmail,
        string $toName,
        string $subject,
        string $htmlBody,
        string $altBody = ''
    ): array {
        Env::load();

        $isProduction = Env::get('APP_ENV', 'development') === 'production';

        if (!self::isConfigured()) {
            if (!$isProduction) {
                error_log(sprintf(
                    '[BookHub Mail][LOG MODE] To: %s | Subject: %s',
                    $toEmail,
                    $subject
                ));

                return [
                    'sent' => true,
                    'mode' => 'log',
                    'error' => null,
                ];
            }

            return [
                'sent' => false,
                'mode' => 'smtp',
                'error' => 'Dịch vụ SMTP chưa được cấu hình.',
            ];
        }

        $autoloadPath = dirname(__DIR__) . '/vendor/autoload.php';
        if (is_file($autoloadPath)) {
            require_once $autoloadPath;
        }

        if (!class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
            return [
                'sent' => false,
                'mode' => 'smtp',
                'error' => 'Chưa cài đặt thư viện PHPMailer (chạy composer install).',
            ];
        }

        $host = trim((string) (Env::get('SMTP_HOST', '') ?? ''));
        $port = Env::getInt('SMTP_PORT', 587);
        $user = trim((string) (Env::get('SMTP_USER', '') ?? ''));
        $pass = (string) (Env::get('SMTP_PASS', '') ?? '');
        $fromEmail = trim((string) (Env::get('SMTP_FROM_EMAIL', '') ?? ''));
        if ($fromEmail === '') {
            $fromEmail = $user;
        }
        $fromName = trim((string) (Env::get('SMTP_FROM_NAME', 'BookHub Library') ?? 'BookHub Library'));
        if ($fromName === '') {
            $fromName = 'BookHub Library';
        }

        try {
            $mail = new \PHPMailer\PHPMailer\PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = $host;
            $mail->SMTPAuth = true;
            $mail->Username = $user;
            $mail->Password = $pass;
            $mail->Port = $port;
            $mail->SMTPSecure = $port === 465
                ? \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS
                : \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
            $mail->CharSet = 'UTF-8';
            $mail->Timeout = 15;

            $mail->setFrom($fromEmail, $fromName);
            $mail->addAddress($toEmail, $toName);
            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $htmlBody;
            $mail->AltBody = $altBody !== '' ? $altBody : trim(strip_tags($htmlBody));

            $mail->send();

            return [
                'sent' => true,
                'mode' => 'smtp',
                'error' => null,
            ];
        } catch (Throwable $e) {
            error_log('[BookHub Mail][SMTP ERROR] ' . $e->getMessage());

            return [
                'sent' => false,
                'mode' => 'smtp',
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Gửi email chứa mã OTP 6 số đặt lại mật khẩu.
     *
     * @return array{sent: bool, mode: string, error: ?string}
     */
    public static function sendPasswordResetOtp(
        string $toEmail,
        string $fullName,
        string $otpCode,
        int $expiresMinutes = 10
    ): array {
        $safeName = self::escape($fullName);
        $safeOtp = self::escape($otpCode);
        $subject = '[BookHub] Mã xác nhận đặt lại mật khẩu';

        $contentHtml = <<<HTML
<p style="margin:0 0 12px;color:#171717;font-size:15px;line-height:1.6;">Xin chào <strong>{$safeName}</strong>,</p>
<p style="margin:0 0 20px;color:#404040;font-size:14px;line-height:1.6;">
  Hệ thống BookHub nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
  Vui lòng nhập mã xác nhận gồm 6 chữ số bên dưới để tiếp tục:
</p>
<div style="margin:0 0 20px;padding:16px;background-color:#F5F5F5;border:1px solid #E5E7EB;border-radius:8px;text-align:center;">
  <span style="display:inline-block;font-family:'Courier New',Courier,monospace;font-size:28px;font-weight:700;letter-spacing:8px;color:#171717;">{$safeOtp}</span>
</div>
<p style="margin:0 0 8px;color:#404040;font-size:13px;line-height:1.6;">
  Mã xác nhận có hiệu lực trong <strong>{$expiresMinutes} phút</strong> và chỉ sử dụng được một lần.
</p>
<p style="margin:0;color:#737373;font-size:13px;line-height:1.6;">
  Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này. Tuyệt đối không chia sẻ mã OTP cho bất kỳ ai.
</p>
HTML;

        $htmlBody = self::wrapLayout('Xác nhận đặt lại mật khẩu', $contentHtml);
        $altBody = "Xin chao {$fullName},\n\n"
            . "Ma OTP dat lai mat khau BookHub cua ban la: {$otpCode}\n"
            . "Ma co hieu luc trong {$expiresMinutes} phut va chi su dung 1 lan.\n\n"
            . "Neu ban khong thuc hien yeu cau nay, vui long bo qua email nay.";

        return self::send($toEmail, $fullName, $subject, $htmlBody, $altBody);
    }

    /**
     * Gửi email thông báo thông tin tài khoản mới do Quản trị viên cấp.
     *
     * @return array{sent: bool, mode: string, error: ?string}
     */
    public static function sendStaffAccountCreated(
        string $toEmail,
        string $fullName,
        string $maNV,
        string $tempPassword,
        string $roleLabel,
        string $loginUrl = ''
    ): array {
        $safeName = self::escape($fullName);
        $safeMaNV = self::escape($maNV);
        $safeEmail = self::escape($toEmail);
        $safeTempPassword = self::escape($tempPassword);
        $safeRole = self::escape($roleLabel);
        $subject = '[BookHub] Thông tin tài khoản nhân sự mới';

        $loginSection = '';
        if (trim($loginUrl) !== '') {
            $safeUrl = self::escape($loginUrl);
            $loginSection = <<<HTML
<p style="margin:20px 0 0;text-align:center;">
  <a href="{$safeUrl}" style="display:inline-block;padding:10px 20px;background-color:#171717;color:#FFFFFF;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">
    Đăng nhập BookHub
  </a>
</p>
HTML;
        }

        $contentHtml = <<<HTML
<p style="margin:0 0 12px;color:#171717;font-size:15px;line-height:1.6;">Xin chào <strong>{$safeName}</strong>,</p>
<p style="margin:0 0 16px;color:#404040;font-size:14px;line-height:1.6;">
  Quản trị viên đã khởi tạo tài khoản truy cập hệ thống quản lý thư viện BookHub cho bạn với thông tin như sau:
</p>
<table role="presentation" style="width:100%;border-collapse:collapse;background-color:#F5F5F5;border:1px solid #E5E7EB;border-radius:8px;margin-bottom:16px;">
  <tr>
    <td style="padding:10px 14px;color:#525252;font-size:13px;border-bottom:1px solid #E5E7EB;">Mã nhân viên</td>
    <td style="padding:10px 14px;color:#171717;font-size:13px;font-weight:600;border-bottom:1px solid #E5E7EB;font-family:'Courier New',Courier,monospace;">{$safeMaNV}</td>
  </tr>
  <tr>
    <td style="padding:10px 14px;color:#525252;font-size:13px;border-bottom:1px solid #E5E7EB;">Email đăng nhập</td>
    <td style="padding:10px 14px;color:#171717;font-size:13px;font-weight:600;border-bottom:1px solid #E5E7EB;">{$safeEmail}</td>
  </tr>
  <tr>
    <td style="padding:10px 14px;color:#525252;font-size:13px;border-bottom:1px solid #E5E7EB;">Vai trò</td>
    <td style="padding:10px 14px;color:#171717;font-size:13px;font-weight:600;border-bottom:1px solid #E5E7EB;">{$safeRole}</td>
  </tr>
  <tr>
    <td style="padding:10px 14px;color:#525252;font-size:13px;">Mật khẩu tạm thời</td>
    <td style="padding:10px 14px;color:#171717;font-size:13px;font-weight:700;font-family:'Courier New',Courier,monospace;">{$safeTempPassword}</td>
  </tr>
</table>
<p style="margin:0;color:#737373;font-size:13px;line-height:1.6;">
  Vì lý do bảo mật, vui lòng đăng nhập và đổi mật khẩu ngay trong lần sử dụng đầu tiên.
</p>
{$loginSection}
HTML;

        $htmlBody = self::wrapLayout('Tài khoản nhân sự BookHub', $contentHtml);
        $altBody = "Xin chao {$fullName},\n\n"
            . "Tai khoan BookHub cua ban da duoc khoi tao:\n"
            . "- Ma nhan vien: {$maNV}\n"
            . "- Email: {$toEmail}\n"
            . "- Vai tro: {$roleLabel}\n"
            . "- Mat khau tam thoi: {$tempPassword}\n\n"
            . ($loginUrl !== '' ? "Dang nhap tai: {$loginUrl}\n\n" : '')
            . "Vui long doi mat khau ngay sau khi dang nhap lan dau.";

        return self::send($toEmail, $fullName, $subject, $htmlBody, $altBody);
    }

    private static function wrapLayout(string $heading, string $contentHtml): string
    {
        $safeHeading = self::escape($heading);

        return <<<HTML
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>{$safeHeading}</title>
</head>
<body style="margin:0;padding:24px;background-color:#F5F5F5;font-family:'Roboto',Arial,Helvetica,sans-serif;">
  <table role="presentation" style="width:100%;max-width:560px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:20px 24px;background-color:#171717;">
        <div style="color:#FFFFFF;font-size:18px;font-weight:700;letter-spacing:0.2px;">BookHub</div>
        <div style="color:#A3A3A3;font-size:12px;margin-top:2px;">{$safeHeading}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        {$contentHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background-color:#FAFAFA;border-top:1px solid #E5E7EB;color:#737373;font-size:12px;text-align:center;">
        Email này được gửi tự động từ hệ thống quản lý thư viện BookHub.
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
    }

    private static function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
