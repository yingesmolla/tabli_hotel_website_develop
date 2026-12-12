<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();
$adminId = (int)$_SESSION['admin_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
        header('Location: payments.php');
        exit;
    }

    $action = $_POST['action'] ?? '';

    if ($action === 'record_payment') {
        $bookingId = (int)($_POST['booking_id'] ?? 0);
        $amount    = round((float)($_POST['amount'] ?? 0), 2);
        $method    = $_POST['payment_method'] ?? 'Cash';
        $status    = $_POST['payment_status'] ?? 'Paid';
        $txRef     = trim($_POST['transaction_reference'] ?? '');
        $notes     = trim($_POST['notes'] ?? '');

        $allowedMethods = ['Cash', 'Bank Transfer', 'Mobile Money'];
        $allowedStatuses = ['Pending', 'Paid'];

        if (!in_array($method, $allowedMethods, true)) {
            set_flash('error', 'Card payments require a live payment gateway integration. Choose Cash, Bank Transfer, or Mobile Money.');
            header('Location: payments.php');
            exit;
        }
        if (!in_array($status, $allowedStatuses, true) || $amount <= 0 || $bookingId <= 0) {
            set_flash('error', 'Please provide a valid booking and positive ETB payment amount.');
            header('Location: payments.php');
            exit;
        }

        try {
            $pdo->beginTransaction();
            $summary = getBookingPaymentSummary($bookingId);

            // Prevent overpayment against Paid + Pending amounts
            if ($status === 'Paid' && ($summary['paid_amount'] + $amount) > ($summary['total_amount'] + 0.01)) {
                $pdo->rollBack();
                set_flash('error', 'Overpayment prevented: Remaining balance is ' . formatETB($summary['remaining']) . '.');
                header('Location: payments.php');
                exit;
            }

            $paidAt = ($status === 'Paid') ? date('Y-m-d H:i:s') : null;
            $ins = $pdo->prepare("
                INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes, recorded_by, paid_at)
                VALUES (:bid, :amt, :method, :status, :ref, :notes, :admin, :paid_at)
            ");
            $ins->execute([
                ':bid'     => $bookingId,
                ':amt'     => $amount,
                ':method'  => $method,
                ':status'  => $status,
                ':ref'     => $txRef,
                ':notes'   => $notes,
                ':admin'   => $adminId,
                ':paid_at' => $paidAt,
            ]);
            $paymentId = (int)$pdo->lastInsertId();

            $hist = $pdo->prepare("
                INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note, performed_by)
                VALUES (:pid, :bid, 'Recorded', NULL, :status, :amt, :note, :admin)
            ");
            $hist->execute([
                ':pid'    => $paymentId,
                ':bid'    => $bookingId,
                ':status' => $status,
                ':amt'    => $amount,
                ':note'   => $method . ($txRef !== '' ? " (Ref: $txRef)" : ''),
                ':admin'  => $adminId,
            ]);

            $newSummary = getBookingPaymentSummary($bookingId);
            if ($newSummary['paid_amount'] >= $newSummary['total_amount']) {
                $pdo->prepare("UPDATE bookings SET payment_status = 'Paid' WHERE id = :bid")->execute([':bid' => $bookingId]);
            }

            $pdo->commit();
            set_flash('success', 'Payment recorded successfully.');
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            set_flash('error', 'Failed to record payment.');
        }
    } elseif ($action === 'update_status') {
        $paymentId = (int)($_POST['payment_id'] ?? 0);
        $newStatus = $_POST['new_status'] ?? '';
        if (in_array($newStatus, ['Pending', 'Paid', 'Refunded'], true)) {
            $pdo->beginTransaction();
            $pStmt = $pdo->prepare('SELECT * FROM payments WHERE id = :id FOR UPDATE');
            $pStmt->execute([':id' => $paymentId]);
            $payment = $pStmt->fetch();

            if ($payment && $payment['payment_status'] !== $newStatus) {
                if ($newStatus === 'Paid') {
                    $summary = getBookingPaymentSummary((int)$payment['booking_id']);
                    if (($summary['paid_amount'] + (float)$payment['amount']) > ($summary['total_amount'] + 0.01)) {
                        $pdo->rollBack();
                        set_flash('error', 'Overpayment prevented: marking this payment Paid exceeds total booking amount.');
                        header('Location: payments.php');
                        exit;
                    }
                }

                $paidAt = ($newStatus === 'Paid') ? date('Y-m-d H:i:s') : $payment['paid_at'];
                $pdo->prepare('UPDATE payments SET payment_status = :st, paid_at = :pa WHERE id = :id')
                    ->execute([':st' => $newStatus, ':pa' => $paidAt, ':id' => $paymentId]);

                $pdo->prepare("
                    INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note, performed_by)
                    VALUES (:pid, :bid, 'Status Changed', :prev, :next, :amt, 'Updated by administrator', :admin)
                ")->execute([
                    ':pid'   => $paymentId,
                    ':bid'   => $payment['booking_id'],
                    ':prev'  => $payment['payment_status'],
                    ':next'  => $newStatus,
                    ':amt'   => $payment['amount'],
                    ':admin' => $adminId,
                ]);

                $after = getBookingPaymentSummary((int)$payment['booking_id']);
                $bookingPayStatus = ($after['paid_amount'] >= $after['total_amount']) ? 'Paid' : ($after['refunded_amount'] > 0 && $after['paid_amount'] == 0 ? 'Refunded' : 'Pending');
                $pdo->prepare('UPDATE bookings SET payment_status = :bps WHERE id = :bid')
                    ->execute([':bps' => $bookingPayStatus, ':bid' => $payment['booking_id']]);

                $pdo->commit();
                set_flash('success', 'Payment status updated.');
            } else {
                $pdo->rollBack();
            }
        }
    }
    header('Location: payments.php');
    exit;
}

$adminTitle = 'Payment Management';
require_once __DIR__ . '/../includes/admin_header.php';

$totals = $pdo->query("
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS paid_total,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS pending_total,
      COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS refunded_total
    FROM payments
")->fetch();

$bookingsList = $pdo->query("
    SELECT b.id, b.booking_reference, b.total_amount, g.full_name
    FROM bookings b
    JOIN guests g ON b.guest_id = g.id
    WHERE b.booking_status != 'Cancelled'
    ORDER BY b.created_at DESC
")->fetchAll();

$payments = $pdo->query("
    SELECT p.*, b.booking_reference, g.full_name
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY p.created_at DESC
")->fetchAll();

$history = $pdo->query("
    SELECT ph.*, b.booking_reference, a.username AS admin_user
    FROM payment_history ph
    JOIN bookings b ON ph.booking_id = b.id
    LEFT JOIN admins a ON ph.performed_by = a.id
    ORDER BY ph.created_at DESC
    LIMIT 20
")->fetchAll();
?>

<div class="row g-3 mb-4">
  <div class="col-md-4">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Actual Revenue (Paid Only)</div>
      <div class="fs-4 fw-bold tabular-nums text-success"><?= formatETB($totals['paid_total']) ?></div>
    </div>
  </div>
  <div class="col-md-4">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Pending Payments</div>
      <div class="fs-4 fw-bold tabular-nums text-warning"><?= formatETB($totals['pending_total']) ?></div>
    </div>
  </div>
  <div class="col-md-4">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Refunded Amount</div>
      <div class="fs-4 fw-bold tabular-nums text-danger"><?= formatETB($totals['refunded_total']) ?></div>
    </div>
  </div>
</div>

<div class="row g-4">
  <div class="col-lg-4">
    <form method="POST" class="bg-white border rounded-3 p-4">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="record_payment">
      <h6 class="fw-semibold mb-3">Record Payment</h6>
      <div class="mb-3">
        <label class="form-label small">Booking *</label>
        <select name="booking_id" class="form-select form-select-sm" required>
          <option value="">Select booking...</option>
          <?php foreach ($bookingsList as $bk): ?>
            <option value="<?= (int)$bk['id'] ?>"><?= e($bk['booking_reference']) ?> - <?= e($bk['full_name']) ?> (<?= formatETB($bk['total_amount']) ?>)</option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small">Amount (ETB) *</label>
        <input type="number" step="0.01" min="1" name="amount" class="form-control form-control-sm" required>
      </div>
      <div class="mb-3">
        <label class="form-label small">Payment Method *</label>
        <select name="payment_method" class="form-select form-select-sm">
          <option value="Cash">Cash</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Mobile Money">Mobile Money</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small">Status</label>
        <select name="payment_status" class="form-select form-select-sm">
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small">Transaction Reference</label>
        <input type="text" name="transaction_reference" class="form-control form-control-sm" placeholder="Receipt / Bank ref">
      </div>
      <div class="mb-3">
        <label class="form-label small">Notes</label>
        <input type="text" name="notes" class="form-control form-control-sm">
      </div>
      <button type="submit" class="btn btn-tabli-primary btn-sm w-100">Save Payment</button>
    </form>
  </div>

  <div class="col-lg-8">
    <div class="bg-white border rounded-3 overflow-hidden mb-4">
      <div class="px-3 py-2 border-bottom fw-semibold small bg-light">Payment Transactions</div>
      <div class="table-responsive">
        <table class="table table-hover align-middle small mb-0">
          <thead>
            <tr>
              <th>Booking Ref</th>
              <th>Guest</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($payments as $p): ?>
              <tr>
                <td class="tabular-nums fw-medium"><?= e($p['booking_reference']) ?></td>
                <td><?= e($p['full_name']) ?></td>
                <td><?= e($p['payment_method']) ?></td>
                <td class="tabular-nums"><?= formatETB($p['amount']) ?></td>
                <td><?= e($p['payment_status']) ?></td>
                <td>
                  <form method="POST" class="d-flex gap-1">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="update_status">
                    <input type="hidden" name="payment_id" value="<?= (int)$p['id'] ?>">
                    <select name="new_status" class="form-select form-select-sm" style="width: 110px;">
                      <?php foreach (['Pending', 'Paid', 'Refunded'] as $st): ?>
                        <option value="<?= $st ?>" <?= $p['payment_status'] === $st ? 'selected' : '' ?>><?= $st ?></option>
                      <?php endforeach; ?>
                    </select>
                    <button type="submit" class="btn btn-sm btn-outline-dark">Update</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>

    <div class="bg-white border rounded-3 overflow-hidden">
      <div class="px-3 py-2 border-bottom fw-semibold small bg-light">Payment History Audit Log</div>
      <div class="table-responsive">
        <table class="table table-sm align-middle small mb-0">
          <thead>
            <tr>
              <th>Date</th>
              <th>Ref</th>
              <th>Action</th>
              <th>Transition</th>
              <th>Amount</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($history as $h): ?>
              <tr>
                <td class="tabular-nums"><?= e($h['created_at']) ?></td>
                <td class="tabular-nums"><?= e($h['booking_reference']) ?></td>
                <td><?= e($h['action']) ?></td>
                <td><?= e($h['previous_status'] ?: '—') ?> &rarr; <?= e($h['new_status']) ?></td>
                <td class="tabular-nums"><?= formatETB($h['amount']) ?></td>
                <td><?= e($h['admin_user'] ?: 'System') ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
