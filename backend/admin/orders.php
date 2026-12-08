<?php
declare(strict_types=1);

require_once __DIR__ . '/_layout.php';

$pdo = getPDO();
$allowedStatuses = [
    'Pending',
    'Completed',
    'Cancelled',
];
$allowedPaymentStatuses = ['pending_cod', 'paid', 'authorized'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'update_status') {
        $orderId = (int) ($_POST['order_id'] ?? 0);
        $status = trim((string) ($_POST['status'] ?? ''));
        $paymentStatus = trim((string) ($_POST['payment_status'] ?? ''));

        if ($orderId <= 0 || !in_array($status, $allowedStatuses, true) || !in_array($paymentStatus, $allowedPaymentStatuses, true)) {
            setFlash('error', 'Invalid order status or payment status.');
            adminRedirect('orders.php');
        }

        $stmt = $pdo->prepare('UPDATE `orders` SET `status` = ?, `payment_status` = ? WHERE `id` = ?');
        $stmt->execute([$status, $paymentStatus, $orderId]);
        setFlash('success', "Order #{$orderId} updated.");
        adminRedirect('orders.php');
    }
}

$filterStatus = isset($_GET['status']) && is_string($_GET['status']) ? trim($_GET['status']) : '';
if ($filterStatus !== '' && in_array($filterStatus, $allowedStatuses, true)) {
    $stmt = $pdo->prepare('SELECT * FROM `orders` WHERE `status` = ? ORDER BY `id` DESC');
    $stmt->execute([$filterStatus]);
    $orders = $stmt->fetchAll();
} else {
    $filterStatus = '';
    $orders = $pdo->query('SELECT * FROM `orders` ORDER BY `id` DESC')->fetchAll();
}

$allItems = $pdo->query('SELECT * FROM `order_items` ORDER BY `id` ASC')->fetchAll();
$itemsByOrder = [];
foreach ($allItems as $item) {
    $itemsByOrder[(int) $item['order_id']][] = $item;
}

renderAdminHeader('Orders Management', 'orders');
?>
<div class="page-header">
  <div>
    <h2>Orders Management</h2>
    <p>Inspect customer orders and update fulfillment or payment status</p>
  </div>
  <form method="GET" action="orders.php" class="actions">
    <select name="status" onchange="this.form.submit()" style="width:auto;">
      <option value="">All Statuses</option>
      <?php foreach ($allowedStatuses as $st): ?>
        <option value="<?= e($st) ?>" <?= $filterStatus === $st ? 'selected' : '' ?>><?= e($st) ?></option>
      <?php endforeach; ?>
    </select>
  </form>
</div>

<div class="card">
  <h3>Orders (<?= count($orders) ?>)</h3>
  <?php if ($orders === []): ?>
    <p style="color:var(--muted); font-size:13px;">No orders found.</p>
  <?php else: ?>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer &amp; Address</th>
            <th>Bottles Ordered</th>
            <th>Totals</th>
            <th>Update Status</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($orders as $order): ?>
            <?php $items = $itemsByOrder[(int) $order['id']] ?? []; ?>
            <tr>
              <td>
                <strong><?= e($order['order_number']) ?></strong><br />
                <span style="color:var(--muted); font-size:11px;"><?= e($order['created_at']) ?></span><br />
                <span class="badge" style="margin-top:4px;"><?= e($order['delivery_tier']) ?> / <?= e($order['payment_method']) ?></span>
              </td>
              <td>
                <strong><?= e($order['customer_name']) ?></strong><br />
                <span style="color:var(--muted); font-size:12px;"><?= e($order['email']) ?> · <?= e($order['phone']) ?></span><br />
                <span style="color:var(--muted); font-size:12px;"><?= e($order['street_address']) ?>, <?= e($order['city']) ?> <?= e($order['postal_code']) ?></span>
              </td>
              <td>
                <?php foreach ($items as $it): ?>
                  <div><?= (int) $it['quantity'] ?> × <?= e($it['perfume_name']) ?> (<?= e($it['size']) ?>) — $<?= number_format((float) $it['line_total'], 2) ?></div>
                <?php endforeach; ?>
              </td>
              <td>
                <div>Subtotal: $<?= number_format((float) $order['subtotal'], 2) ?></div>
                <?php if ((float) $order['discount'] > 0): ?>
                  <div style="color:var(--accent);">Discount (<?= e($order['promo_code']) ?>): -$<?= number_format((float) $order['discount'], 2) ?></div>
                <?php endif; ?>
                <div>Shipping: $<?= number_format((float) $order['shipping_fee'], 2) ?></div>
                <strong>Total: $<?= number_format((float) $order['total_amount'], 2) ?></strong>
              </td>
              <td>
                <form method="POST" action="orders.php" style="display:flex; flex-direction:column; gap:6px; min-width:200px;">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="update_status" />
                  <input type="hidden" name="order_id" value="<?= (int) $order['id'] ?>" />
                  <select name="status">
                    <?php foreach ($allowedStatuses as $st): ?>
                      <option value="<?= e($st) ?>" <?= $order['status'] === $st ? 'selected' : '' ?>><?= e($st) ?></option>
                    <?php endforeach; ?>
                  </select>
                  <select name="payment_status">
                    <?php foreach ($allowedPaymentStatuses as $ps): ?>
                      <option value="<?= e($ps) ?>" <?= $order['payment_status'] === $ps ? 'selected' : '' ?>><?= e($ps) ?></option>
                    <?php endforeach; ?>
                  </select>
                  <button type="submit" class="btn btn-primary btn-sm">Save Status</button>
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
