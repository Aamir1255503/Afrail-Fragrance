<?php
declare(strict_types=1);

require_once __DIR__ . '/_layout.php';

$pdo = getPDO();

$salesRow = $pdo->query(
    "SELECT COALESCE(SUM(`total_amount`), 0) AS total_sales, COUNT(*) AS total_orders
     FROM `orders`
     WHERE `status` <> 'Cancelled'"
)->fetch();

$paidRow = $pdo->query(
    "SELECT COALESCE(SUM(`total_amount`), 0) AS paid_sales
     FROM `orders`
     WHERE `payment_status` = 'paid' AND `status` <> 'Cancelled'"
)->fetch();

$productsCount = (int) $pdo->query("SELECT COUNT(*) FROM `perfumes`")->fetchColumn();
$categoriesCount = (int) $pdo->query("SELECT COUNT(*) FROM `scent_worlds`")->fetchColumn();
$openInquiriesCount = (int) $pdo->query("SELECT COUNT(*) FROM `contact_inquiries` WHERE `status` = 'open'")->fetchColumn();

$recentOrders = $pdo->query(
    "SELECT `id`, `order_number`, `customer_name`, `total_amount`, `status`, `payment_status`, `created_at`
     FROM `orders`
     ORDER BY `id` DESC
     LIMIT 8"
)->fetchAll();

$recentInquiries = $pdo->query(
    "SELECT `ticket_id`, `name`, `email`, `topic`, `status`, `created_at`
     FROM `contact_inquiries`
     ORDER BY `id` DESC
     LIMIT 5"
)->fetchAll();

renderAdminHeader('Overview & Sales', 'overview');
?>
<div class="page-header">
  <div>
    <h2>Overview &amp; Total Sales</h2>
    <p>Live store metrics from your MySQL database</p>
  </div>
  <div class="actions">
    <a href="products.php?new=1" class="btn btn-primary">+ Add Product</a>
    <a href="orders.php" class="btn btn-secondary">Manage Orders</a>
  </div>
</div>

<div class="grid-stats">
  <div class="stat-card accent">
    <div class="label">Total Sales (Active)</div>
    <div class="value">$<?= number_format((float) ($salesRow['total_sales'] ?? 0), 2) ?></div>
  </div>
  <div class="stat-card">
    <div class="label">Paid Revenue</div>
    <div class="value">$<?= number_format((float) ($paidRow['paid_sales'] ?? 0), 2) ?></div>
  </div>
  <div class="stat-card">
    <div class="label">Total Orders</div>
    <div class="value"><?= (int) ($salesRow['total_orders'] ?? 0) ?></div>
  </div>
  <div class="stat-card">
    <div class="label">Products</div>
    <div class="value"><?= $productsCount ?></div>
  </div>
  <div class="stat-card">
    <div class="label">Categories</div>
    <div class="value"><?= $categoriesCount ?></div>
  </div>
  <div class="stat-card">
    <div class="label">Open Inquiries</div>
    <div class="value"><?= $openInquiriesCount ?></div>
  </div>
</div>

<div class="card">
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
    <h3 style="margin:0;">Recent Orders</h3>
    <a href="orders.php" class="btn btn-secondary btn-sm">View All</a>
  </div>
  <?php if ($recentOrders === []): ?>
    <p style="color:var(--muted); font-size:13px;">No orders placed yet.</p>
  <?php else: ?>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recentOrders as $order): ?>
            <tr>
              <td><strong><?= e($order['order_number']) ?></strong></td>
              <td><?= e($order['customer_name']) ?></td>
              <td>$<?= number_format((float) $order['total_amount'], 2) ?></td>
              <td><span class="badge"><?= e($order['payment_status']) ?></span></td>
              <td>
                <span class="badge <?= $order['status'] === 'Completed' ? 'green' : ($order['status'] === 'Cancelled' ? 'red' : 'amber') ?>">
                  <?= e($order['status']) ?>
                </span>
              </td>
              <td style="color:var(--muted);"><?= e($order['created_at']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>

<div class="card">
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
    <h3 style="margin:0;">Recent Contact Inquiries</h3>
    <a href="inquiries.php" class="btn btn-secondary btn-sm">View All</a>
  </div>
  <?php if ($recentInquiries === []): ?>
    <p style="color:var(--muted); font-size:13px;">No contact inquiries yet.</p>
  <?php else: ?>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Name</th>
            <th>Topic</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recentInquiries as $inq): ?>
            <tr>
              <td><strong><?= e($inq['ticket_id']) ?></strong></td>
              <td><?= e($inq['name']) ?></td>
              <td><?= e($inq['topic']) ?></td>
              <td>
                <span class="badge <?= $inq['status'] === 'resolved' ? 'green' : ($inq['status'] === 'in_progress' ? 'amber' : 'blue') ?>">
                  <?= e($inq['status']) ?>
                </span>
              </td>
              <td style="color:var(--muted);"><?= e($inq['created_at']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>
<?php
renderAdminFooter();
