<?php
declare(strict_types=1);

require_once __DIR__ . '/_layout.php';

$pdo = getPDO();
$allowedStatuses = ['open', 'in_progress', 'resolved'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'update_status') {
        $id = (int) ($_POST['id'] ?? 0);
        $status = trim((string) ($_POST['status'] ?? ''));
        if ($id <= 0 || !in_array($status, $allowedStatuses, true)) {
            setFlash('error', 'Invalid inquiry status.');
            adminRedirect('inquiries.php');
        }
        $stmt = $pdo->prepare('UPDATE `contact_inquiries` SET `status` = ? WHERE `id` = ?');
        $stmt->execute([$status, $id]);
        setFlash('success', 'Inquiry status updated.');
        adminRedirect('inquiries.php');
    }

    if ($action === 'delete') {
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            $stmt = $pdo->prepare('DELETE FROM `contact_inquiries` WHERE `id` = ?');
            $stmt->execute([$id]);
            setFlash('success', 'Inquiry deleted.');
        }
        adminRedirect('inquiries.php');
    }
}

$inquiries = $pdo->query('SELECT * FROM `contact_inquiries` ORDER BY `id` DESC')->fetchAll();

renderAdminHeader('Contact Inquiries', 'inquiries');
?>
<div class="page-header">
  <div>
    <h2>Contact Inquiries</h2>
    <p>View customer messages and mark tickets as in progress or resolved</p>
  </div>
</div>

<div class="card">
  <h3>All Inquiries (<?= count($inquiries) ?>)</h3>
  <?php if ($inquiries === []): ?>
    <p style="color:var(--muted); font-size:13px;">No contact inquiries yet.</p>
  <?php else: ?>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Sender</th>
            <th>Topic &amp; Message</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($inquiries as $inq): ?>
            <tr>
              <td>
                <strong><?= e($inq['ticket_id']) ?></strong><br />
                <span style="color:var(--muted); font-size:11px;"><?= e($inq['created_at']) ?></span>
              </td>
              <td>
                <strong><?= e($inq['name']) ?></strong><br />
                <span style="color:var(--accent); font-size:12px;"><?= e($inq['email']) ?></span>
              </td>
              <td style="max-width:420px;">
                <div style="font-weight:600; margin-bottom:4px;"><?= e($inq['topic']) ?></div>
                <div style="color:var(--muted); font-size:12px; white-space:pre-wrap;"><?= e($inq['message']) ?></div>
              </td>
              <td>
                <form method="POST" action="inquiries.php" class="actions">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="update_status" />
                  <input type="hidden" name="id" value="<?= (int) $inq['id'] ?>" />
                  <select name="status" style="width:auto;">
                    <?php foreach ($allowedStatuses as $st): ?>
                      <option value="<?= e($st) ?>" <?= $inq['status'] === $st ? 'selected' : '' ?>><?= e($st) ?></option>
                    <?php endforeach; ?>
                  </select>
                  <button type="submit" class="btn btn-primary btn-sm">Update</button>
                </form>
              </td>
              <td>
                <form method="POST" action="inquiries.php" onsubmit="return confirm('Delete this inquiry?');">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="id" value="<?= (int) $inq['id'] ?>" />
                  <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>
<?php
renderAdminFooter();
