<?php
declare(strict_types=1);

/**
 * Reads a multi-line SMTP server response and checks the expected 3-digit code.
 */
function smtpReadResponse($socket, int $expectedCode): bool
{
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        // A space at index 3 indicates the last line of the SMTP response
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    $code = (int) substr($response, 0, 3);
    if ($code !== $expectedCode) {
        error_log("[Afrail SMTP] Expected {$expectedCode}, got {$code}: " . trim($response));
        return false;
    }
    return true;
}

/**
 * Sends an SMTP command and verifies the expected response code.
 */
function smtpCommand($socket, string $command, int $expectedCode): bool
{
    fwrite($socket, $command . "\r\n");
    return smtpReadResponse($socket, $expectedCode);
}

/**
 * Sends an HTML email directly over SMTP (supports TLS/STARTTLS, SSL, or plain).
 * Never throws; logs errors and returns bool.
 */
function sendViaSmtp(
    string $to,
    string $subject,
    string $htmlBody,
    string $fromEmail,
    string $fromName
): bool {
    $host       = envValue('SMTP_HOST', '');
    $port       = (int) envValue('SMTP_PORT', '587');
    $encryption = strtolower(envValue('SMTP_ENCRYPTION', 'tls'));
    $username   = envValue('SMTP_USER', '');
    $password   = envValue('SMTP_PASS', '');

    if ($host === '' || $username === '' || $password === '') {
        error_log('[Afrail SMTP] SMTP_HOST, SMTP_USER, or SMTP_PASS is not configured in backend/.env.');
        return false;
    }

    $remote = ($encryption === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer'       => true,
            'verify_peer_name'  => true,
            'allow_self_signed' => false,
        ],
    ]);

    $socket = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        error_log("[Afrail SMTP] Connection failed ({$errno}): {$errstr}");
        return false;
    }

    stream_set_timeout($socket, 15);

    try {
        if (!smtpReadResponse($socket, 220)) {
            return false;
        }

        $ehloHost = $_SERVER['SERVER_NAME'] ?? 'localhost';
        if (!smtpCommand($socket, "EHLO {$ehloHost}", 250)) {
            return false;
        }

        if ($encryption === 'tls') {
            if (!smtpCommand($socket, 'STARTTLS', 220)) {
                return false;
            }
            if (!@stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) {
                error_log('[Afrail SMTP] Failed to enable TLS encryption.');
                return false;
            }
            if (!smtpCommand($socket, "EHLO {$ehloHost}", 250)) {
                return false;
            }
        }

        if (!smtpCommand($socket, 'AUTH LOGIN', 334)) {
            return false;
        }
        if (!smtpCommand($socket, base64_encode($username), 334)) {
            return false;
        }
        if (!smtpCommand($socket, base64_encode($password), 235)) {
            return false;
        }

        $envelopeFrom = $fromEmail !== '' ? $fromEmail : $username;
        if (!smtpCommand($socket, "MAIL FROM:<{$envelopeFrom}>", 250)) {
            return false;
        }
        if (!smtpCommand($socket, "RCPT TO:<{$to}>", 250)) {
            return false;
        }
        if (!smtpCommand($socket, 'DATA', 354)) {
            return false;
        }

        $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
        $encodedFromName = '=?UTF-8?B?' . base64_encode($fromName) . '?=';
        $dateHeader = date('r');
        $messageId = '<' . bin2hex(random_bytes(12)) . '@' . $ehloHost . '>';

        $rawMessage  = "Date: {$dateHeader}\r\n";
        $rawMessage .= "Message-ID: {$messageId}\r\n";
        $rawMessage .= "From: {$encodedFromName} <{$envelopeFrom}>\r\n";
        $rawMessage .= "To: <{$to}>\r\n";
        $rawMessage .= "Subject: {$encodedSubject}\r\n";
        $rawMessage .= "MIME-Version: 1.0\r\n";
        $rawMessage .= "Content-Type: text/html; charset=UTF-8\r\n";
        $rawMessage .= "Content-Transfer-Encoding: base64\r\n\r\n";
        $rawMessage .= chunk_split(base64_encode($htmlBody)) . "\r\n.";

        if (!smtpCommand($socket, $rawMessage, 250)) {
            return false;
        }

        smtpCommand($socket, 'QUIT', 221);
        return true;
    } finally {
        fclose($socket);
    }
}

/**
 * Sends a themed HTML order confirmation email to the customer via SMTP.
 *
 * @param array<string, mixed> $order
 */
function sendOrderConfirmationEmail(array $order): bool
{
    $to = (string) ($order['email'] ?? '');
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    $fromEmail = envValue('MAIL_FROM_EMAIL', 'concierge@afrailfragrance.com');
    $fromName  = envValue('MAIL_FROM_NAME', 'Afrail Fragrance');
    $orderNum  = htmlspecialchars((string) ($order['orderNumber'] ?? ''), ENT_QUOTES, 'UTF-8');
    $customer  = htmlspecialchars((string) ($order['customerName'] ?? 'Valued Guest'), ENT_QUOTES, 'UTF-8');
    $status    = htmlspecialchars((string) ($order['status'] ?? 'Pending'), ENT_QUOTES, 'UTF-8');
    $address   = htmlspecialchars((string) ($order['fullAddress'] ?? ''), ENT_QUOTES, 'UTF-8');
    $delivery  = htmlspecialchars((string) ($order['deliveryTier'] ?? ''), ENT_QUOTES, 'UTF-8');
    $payment   = htmlspecialchars((string) ($order['paymentMethod'] ?? ''), ENT_QUOTES, 'UTF-8');
    $total     = number_format((float) ($order['total'] ?? 0), 2);

    $itemsHtml = '';
    foreach (($order['items'] ?? []) as $item) {
        $name = htmlspecialchars((string) ($item['name'] ?? ''), ENT_QUOTES, 'UTF-8');
        $size = htmlspecialchars((string) ($item['size'] ?? ''), ENT_QUOTES, 'UTF-8');
        $qty  = (int) ($item['quantity'] ?? 1);
        $line = number_format(((float) ($item['price'] ?? 0)) * $qty, 2);
        $itemsHtml .= "<tr>
            <td style=\"padding:8px 0; border-bottom:1px solid #1f291e; color:#f3f5f2; font-size:13px;\">{$qty} &times; {$name} <span style=\"color:#a6b0a4;\">({$size})</span></td>
            <td style=\"padding:8px 0; border-bottom:1px solid #1f291e; color:#a6d472; font-size:13px; text-align:right; font-weight:600;\">\${$line}</td>
        </tr>";
    }

    $subject = "Order Confirmed #{$orderNum} — Afrail Fragrance";

    $htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0; padding:0; background-color:#040504; font-family:Arial, Helvetica, sans-serif; color:#f3f5f2;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#040504; padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px; width:100%; background-color:#0b110a; border:1px solid #263624; border-radius:12px; overflow:hidden;">
          <tr>
            <td style="padding:26px 28px; border-bottom:1px solid #1f291e;">
              <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#a6d472; font-weight:bold;">Afrail Fragrance</div>
              <h1 style="margin:8px 0 4px; font-size:22px; color:#f3f5f2;">Your Order Is Confirmed</h1>
              <p style="margin:0; font-size:13px; color:#a6b0a4;">Thank you, {$customer}. Your order has been received and is now <strong style="color:#a6d472;">{$status}</strong>.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px; background-color:#10180e; border-bottom:1px solid #1f291e;">
              <div style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:#a6b0a4;">Order Tracking Number</div>
              <div style="font-size:20px; font-weight:bold; color:#a6d472; margin-top:4px;">#{$orderNum}</div>
              <div style="font-size:12px; color:#a6b0a4; margin-top:4px;">Keep this number to trace your order status anytime.</div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                {$itemsHtml}
                <tr>
                  <td style="padding:14px 0 0; font-size:14px; font-weight:bold; color:#f3f5f2;">Total</td>
                  <td style="padding:14px 0 0; font-size:16px; font-weight:bold; color:#a6d472; text-align:right;">\${$total}</td>
                </tr>
              </table>
              <div style="margin-top:18px; padding-top:14px; border-top:1px solid #1f291e; font-size:12px; color:#a6b0a4; line-height:1.6;">
                <strong style="color:#f3f5f2;">Delivery:</strong> {$delivery}<br />
                <strong style="color:#f3f5f2;">Address:</strong> {$address}<br />
                <strong style="color:#f3f5f2;">Payment:</strong> {$payment}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px; background-color:#070a06; border-top:1px solid #1f291e; font-size:11px; color:#717c6f; text-align:center;">
              Afrail Fragrance Concierge &middot; Reply to {$fromEmail} with order #{$orderNum} for assistance.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;

    return sendViaSmtp($to, $subject, $htmlBody, $fromEmail, $fromName);
}
