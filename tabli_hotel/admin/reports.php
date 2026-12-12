<?php
require_once __DIR__ . '/../includes/functions.php';
$adminTitle = 'Financial & Occupancy Reports';
require_once __DIR__ . '/../includes/admin_header.php';

$pdo = getDB();
$fromDate = $_GET['from'] ?? date('Y-m-01');
$toDate   = $_GET['to'] ?? date('Y-m-d');

$stmt = $pdo->prepare("
    SELECT
      COUNT(DISTINCT b.id) AS total_bookings,
      COALESCE(SUM(CASE WHEN b.booking_status != 'Cancelled' THEN b.nights ELSE 0 END), 0) AS booked_nights,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Paid' THEN p.amount ELSE 0 END), 0) AS paid_revenue,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Pending' THEN p.amount ELSE 0 END), 0) AS pending_amount,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Refunded' THEN p.amount ELSE 0 END), 0) AS refunded_amount
    FROM bookings b
    LEFT JOIN payments p ON b.id = p.booking_id
    WHERE DATE(b.created_at) BETWEEN :from_d AND :to_d
");
$stmt->execute([':from_d' => $fromDate, ':to_d' => $toDate]);
$summary = $stmt->fetch();

$byMethodStmt = $pdo->prepare("
    SELECT payment_method, COUNT(*) AS tx_count, SUM(amount) AS total_amount
    FROM payments
    WHERE payment_status = 'Paid' AND DATE(created_at) BETWEEN :from_d AND :to_d
    GROUP BY payment_method
");
$byMethodStmt->execute([':from_d' => $fromDate, ':to_d' => $toDate]);
$byMethod = $byMethodStmt->fetchAll();
?>

<form method="GET" class="bg-white border rounded-3 p-3 mb-4 d-flex flex-wrap gap-3 align-items-end no-print">
  <div>
    <label class="form-label small">From Date</label>
    <input type="date" name="from" class="form-control form-control-sm" value="<?= e($fromDate) ?>">
  </div>
  <div>
    <label class="form-label small">To Date</label>
    <input type="date" name="to" class="form-control form-control-sm" value="<?= e($toDate) ?>">
  </div>
  <button type="submit" class="btn btn-tabli-primary btn-sm">Generate Report</button>
  <button type="button" onclick="window.print()" class="btn btn-outline-dark btn-sm ms-auto"><i class="fa-solid fa-print me-1"></i>Print Report</button>
</form>

<div class="row g-3 mb-4">
  <div class="col-md-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Bookings Created</div>
      <div class="fs-4 fw-bold tabular-nums"><?= (int)$summary['total_bookings'] ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Nights Reserved</div>
      <div class="fs-4 fw-bold tabular-nums"><?= (int)$summary['booked_nights'] ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Paid Revenue</div>
      <div class="fs-4 fw-bold tabular-nums text-success"><?= formatETB($summary['paid_revenue']) ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Pending / Refunded</div>
      <div class="small tabular-nums">Pending: <?= formatETB($summary['pending_amount']) ?></div>
      <div class="small tabular-nums text-danger">Refunded: <?= formatETB($summary['refunded_amount']) ?></div>
    </div>
  </div>
</div>

<div class="bg-white border rounded-3 p-4">
  <h6 class="fw-semibold mb-3">Paid Revenue Breakdown by Payment Method</h6>
  <?php if (empty($byMethod)): ?>
    <p class="text-muted small mb-0">No paid transactions recorded in this date range.</p>
  <?php else: ?>
    <table class="table table-sm small mb-0">
      <thead>
        <tr>
          <th>Payment Method</th>
          <th class="text-end">Transactions</th>
          <th class="text-end">Paid Total (ETB)</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($byMethod as $row): ?>
          <tr>
            <td><?= e($row['payment_method']) ?></td>
            <td class="text-end tabular-nums"><?= (int)$row['tx_count'] ?></td>
            <td class="text-end tabular-nums fw-medium"><?= formatETB($row['total_amount']) ?></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  <?php endif; ?>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
