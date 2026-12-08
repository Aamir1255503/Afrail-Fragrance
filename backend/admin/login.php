<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

require_once __DIR__ . '/../config/database.php';

if (!empty($_SESSION['admin_logged_in'])) {
    header('Location: index.php');
    exit;
}

if (empty($_SESSION['login_csrf_token'])) {
    $_SESSION['login_csrf_token'] = bin2hex(random_bytes(32));
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $submittedCsrf = $_POST['csrf_token'] ?? '';
    $expectedCsrf  = $_SESSION['login_csrf_token'] ?? '';
    if (!is_string($submittedCsrf) || $expectedCsrf === '' || !hash_equals($expectedCsrf, $submittedCsrf)) {
        $error = 'Invalid security token. Please refresh and try again.';
    } else {
        $username = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');

        if ($username === '' || $password === '') {
            $error = 'Please enter both username and password.';
        } else {
            $authenticated = false;

            // 1. Try admin_users table in MySQL if it exists
            try {
                $pdo = getPDO();
                $stmt = $pdo->prepare('SELECT `id`, `username`, `password_hash` FROM `admin_users` WHERE `username` = ? LIMIT 1');
                $stmt->execute([$username]);
                $userRow = $stmt->fetch();
                if ($userRow && password_verify($password, (string) $userRow['password_hash'])) {
                    $authenticated = true;
                }
            } catch (Throwable $e) {
                // Table may not be imported yet; fall back to .env credentials
            }

            // 2. Fallback to .env ADMIN_USER / ADMIN_PASS
            if (!$authenticated) {
                $envUser = envValue('ADMIN_USER', 'admin');
                $envPass = envValue('ADMIN_PASS', 'afrail@2026');
                if (hash_equals($envUser, $username) && hash_equals($envPass, $password)) {
                    $authenticated = true;
                }
            }

            if ($authenticated) {
                session_regenerate_id(true);
                $_SESSION['admin_logged_in'] = true;
                $_SESSION['admin_username'] = $username;
                unset($_SESSION['login_csrf_token']);
                header('Location: index.php');
                exit;
            }

            $error = 'Invalid username or password.';
        }
    }
}

$e = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Login — Afrail Fragrance</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: #040504;
      color: #f3f5f2;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .login-card {
      width: 100%;
      max-width: 400px;
      background: #0b110a;
      border: 1px solid rgba(166, 212, 114, 0.25);
      border-radius: 14px;
      padding: 32px 28px;
    }
    .brand small {
      display: block;
      color: #a6d472;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-weight: 600;
    }
    .brand h1 {
      font-size: 24px;
      font-weight: 600;
      margin-top: 4px;
      margin-bottom: 6px;
    }
    .brand p {
      font-size: 13px;
      color: #a6b0a4;
      margin-bottom: 24px;
    }
    .error {
      background: rgba(239, 68, 68, 0.14);
      border: 1px solid rgba(239, 68, 68, 0.4);
      color: #fca5a5;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 16px;
    }
    .form-group { margin-bottom: 16px; }
    label {
      display: block;
      font-size: 12px;
      color: #a6b0a4;
      margin-bottom: 6px;
      font-weight: 500;
    }
    input {
      width: 100%;
      background: #121a10;
      border: 1px solid rgba(214, 218, 220, 0.16);
      color: #f3f5f2;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 14px;
    }
    input:focus { outline: none; border-color: #a6d472; }
    button {
      width: 100%;
      background: #a6d472;
      color: #040504;
      border: none;
      padding: 11px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 6px;
    }
    button:hover { background: #8ab957; }
  </style>
</head>
<body>
  <div class="login-card">
    <div class="brand">
      <small>Afrail Fragrance</small>
      <h1>Admin Sign In</h1>
      <p>Authorized personnel only. Enter your admin credentials to manage the store.</p>
    </div>

    <?php if ($error !== ''): ?>
      <div class="error"><?= $e($error) ?></div>
    <?php endif; ?>

    <form method="POST" action="login.php">
      <input type="hidden" name="csrf_token" value="<?= $e((string) $_SESSION['login_csrf_token']) ?>" />
      <div class="form-group">
        <label for="username">Username</label>
        <input id="username" type="text" name="username" required autofocus autocomplete="username" />
      </div>
      <div class="form-group">
        <label for="password">Password</label>
        <input id="password" type="password" name="password" required autocomplete="current-password" />
      </div>
      <button type="submit">Sign In to Dashboard</button>
    </form>
  </div>
</body>
</html>
