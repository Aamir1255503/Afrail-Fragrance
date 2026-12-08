<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

require_once __DIR__ . '/../config/database.php';

/**
 * Ensures only authenticated admins can access any dashboard page.
 */
if (empty($_SESSION['admin_logged_in'])) {
    header('Location: login.php');
    exit;
}

/**
 * Escapes HTML output to prevent XSS.
 */
function e(mixed $value): string
{
    return htmlspecialchars((string) ($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Generates or returns the session CSRF token.
 */
function csrfToken(): string
{
    if (empty($_SESSION['admin_csrf_token'])) {
        $_SESSION['admin_csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string) $_SESSION['admin_csrf_token'];
}

/**
 * Validates POST CSRF token.
 */
function verifyCsrf(): void
{
    $submitted = $_POST['csrf_token'] ?? '';
    $expected = $_SESSION['admin_csrf_token'] ?? '';
    if (!is_string($submitted) || $expected === '' || !hash_equals($expected, $submitted)) {
        http_response_code(403);
        die('Invalid or expired security token (CSRF). Please go back and refresh.');
    }
}

/**
 * Stores a one-time flash message in session.
 */
function setFlash(string $type, string $message): void
{
    $_SESSION['admin_flash'] = ['type' => $type, 'message' => $message];
}

/**
 * Redirects to an admin route.
 */
function adminRedirect(string $page): never
{
    header("Location: {$page}");
    exit;
}

/**
 * Renders the top of the Admin Dashboard layout.
 */
function renderAdminHeader(string $title, string $activePage): void
{
    $flash = $_SESSION['admin_flash'] ?? null;
    unset($_SESSION['admin_flash']);

    $navItems = [
        'overview'   => ['label' => 'Overview & Sales', 'href' => 'index.php'],
        'products'   => ['label' => 'Products (CRUD)', 'href' => 'products.php'],
        'categories' => ['label' => 'Categories (CRUD)', 'href' => 'categories.php'],
        'orders'     => ['label' => 'Orders', 'href' => 'orders.php'],
        'inquiries'  => ['label' => 'Contact Inquiries', 'href' => 'inquiries.php'],
    ];
    ?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= e($title) ?> — Afrail Fragrance Admin</title>
  <style>
    :root {
      --bg: #040504;
      --surface: #0b110a;
      --surface-2: #121a10;
      --border: rgba(214, 218, 220, 0.14);
      --accent: #a6d472;
      --accent-dark: #8ab957;
      --text: #f3f5f2;
      --muted: #a6b0a4;
      --danger: #ef4444;
      --warning: #f59e0b;
      --info: #38bdf8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      min-height: 100vh;
      display: flex;
    }
    a { color: inherit; text-decoration: none; }
    .sidebar {
      width: 250px;
      background: var(--surface);
      border-right: 1px solid var(--border);
      padding: 24px 16px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      flex-shrink: 0;
    }
    .brand {
      padding: 0 10px;
    }
    .brand small {
      display: block;
      color: var(--accent);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-weight: 600;
    }
    .brand h1 {
      font-size: 20px;
      font-weight: 600;
      margin-top: 2px;
    }
    .nav { display: flex; flex-direction: column; gap: 6px; }
    .nav a {
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 14px;
      color: var(--muted);
      transition: background 0.15s, color 0.15s;
    }
    .nav a:hover { background: rgba(166, 212, 114, 0.08); color: var(--text); }
    .nav a.active {
      background: rgba(166, 212, 114, 0.16);
      color: var(--accent);
      font-weight: 600;
      border: 1px solid rgba(166, 212, 114, 0.3);
    }
    .main {
      flex: 1;
      padding: 28px 32px;
      max-width: 1320px;
      width: 100%;
    }
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 18px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--border);
    }
    .page-header h2 { font-size: 24px; font-weight: 600; }
    .page-header p { font-size: 13px; color: var(--muted); margin-top: 2px; }

    .grid-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
    }
    .stat-card .label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
    .stat-card .value { font-size: 28px; font-weight: 700; margin-top: 6px; color: var(--text); }
    .stat-card.accent .value { color: var(--accent); }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .card h3 { font-size: 17px; font-weight: 600; margin-bottom: 14px; }

    .flash {
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-size: 14px;
      border: 1px solid;
    }
    .flash.success { background: rgba(166, 212, 114, 0.12); border-color: rgba(166, 212, 114, 0.4); color: var(--accent); }
    .flash.error { background: rgba(239, 68, 68, 0.12); border-color: rgba(239, 68, 68, 0.4); color: #fca5a5; }

    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td {
      text-align: left;
      padding: 12px 10px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    th { color: var(--muted); font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    tr:last-child td { border-bottom: none; }
    .table-wrap { overflow-x: auto; }

    .badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      background: rgba(214, 218, 220, 0.12);
      color: var(--text);
    }
    .badge.green { background: rgba(166, 212, 114, 0.18); color: var(--accent); }
    .badge.amber { background: rgba(245, 158, 11, 0.18); color: #fcd34d; }
    .badge.red { background: rgba(239, 68, 68, 0.18); color: #fca5a5; }
    .badge.blue { background: rgba(56, 189, 248, 0.18); color: #7dd3fc; }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }
    .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
    .form-group.full { grid-column: 1 / -1; }
    label { font-size: 12px; color: var(--muted); font-weight: 500; }
    input[type="text"], input[type="number"], input[type="email"], select, textarea {
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 9px 11px;
      border-radius: 8px;
      font-size: 13px;
      font-family: inherit;
      width: 100%;
    }
    textarea { min-height: 78px; resize: vertical; }
    input:focus, select:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid transparent;
      cursor: pointer;
      font-family: inherit;
    }
    .btn-primary { background: var(--accent); color: #040504; }
    .btn-primary:hover { background: var(--accent-dark); }
    .btn-secondary { background: var(--surface-2); color: var(--text); border-color: var(--border); }
    .btn-danger { background: rgba(239, 68, 68, 0.16); color: #fca5a5; border-color: rgba(239, 68, 68, 0.35); }
    .btn-sm { padding: 5px 10px; font-size: 12px; }
    .actions { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }

    @media (max-width: 820px) {
      body { flex-direction: column; }
      .sidebar { width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
      .nav { flex-direction: row; flex-wrap: wrap; }
      .main { padding: 20px 16px; }
    }
  </style>
</head>
<body>
  <aside class="sidebar">
    <div class="brand">
      <small>Afrail Fragrance</small>
      <h1>Admin Panel</h1>
    </div>
    <nav class="nav">
      <?php foreach ($navItems as $key => $item): ?>
        <a href="<?= e($item['href']) ?>" class="<?= $activePage === $key ? 'active' : '' ?>">
          <?= e($item['label']) ?>
        </a>
      <?php endforeach; ?>
    </nav>
    <div style="margin-top:auto; padding-top:16px; border-top:1px solid var(--border); font-size:12px;">
      <div style="color:var(--muted); margin-bottom:8px;">
        Signed in as <strong style="color:var(--text);"><?= e($_SESSION['admin_username'] ?? 'admin') ?></strong>
      </div>
      <a href="logout.php" class="btn btn-danger btn-sm" style="width:100%;">Sign Out</a>
    </div>
  </aside>
  <main class="main">
    <?php if (is_array($flash)): ?>
      <div class="flash <?= $flash['type'] === 'error' ? 'error' : 'success' ?>">
        <?= e($flash['message']) ?>
      </div>
    <?php endif; ?>
<?php
}

/**
 * Renders the bottom of the Admin Dashboard layout.
 */
function renderAdminFooter(): void
{
    ?>
  </main>
</body>
</html>
<?php
}
