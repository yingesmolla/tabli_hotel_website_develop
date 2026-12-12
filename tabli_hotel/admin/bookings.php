<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['booking_id'], $_POST['booking_status'])) {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
    } else {
        $bookingId = (int)$_POST['booking_id'];
        $newStatus = $_POST['booking_status'];
        $allowed = ['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'];

        if (in_array($newStatus, $allowed, true)) {
            $stmt = $pdo->prepare('SELECT room_id FROM bookings WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $bookingId]);
            $b = $stmt->fetch();

            if ($b) {
                $upd = $pdo->prepare('UPDATE bookings SET booking_status = :status WHERE id = :id');
                $upd->execute([':status' => $newStatus, ':id' => $bookingId]);

                if ($newStatus === 'Checked In') {
                    $pdo->prepare("UPDATE rooms SET status = 'Occupied' WHERE id = :rid")->execute([':rid' => $b['room_id']]);
                } elseif (in_array($newStatus, ['Checked Out', 'Cancelled'], true)) {
                    $pdo->prepare("UPDATE rooms SET status = 'Available' WHERE id = :rid")->execute([':rid' => $b['room_id']]);
                }
                set_flash('success', 'Booking status updated to ' . $newStatus . '.');
            }
        }
    }
    header('Location: bookings.php');
    exit;
}

$adminTitle = 'Bookings Management';
require_once __DIR__ . '/../includes/admin_header.php';

$statusFilter = $_GET['status'] ?? '';
$sql = "
    SELECT b.*, r.name AS room_name, r.room_number, g.full_name, g.phone, g.email
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
";
$params = [];
if ($statusFilter !== '') {
    $sql .= " WHERE b.booking_status = :status";
    $params[':status'] = $statusFilter;
}
$sql .= " ORDER BY b.created_at DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$bookings = $stmt->fetchAll();
?>

<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
  <div class="d-flex flex-wrap gap-2">
    <a href="bookings.php" class="btn btn-sm <?= $statusFilter === '' ? 'btn-tabli-primary' : 'btn-outline-dark' ?>">All</a>
    <?php foreach (['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'] as $st): ?>
      <a href="bookings.php?status=<?= urlencode($st) ?>" class="btn btn-sm <?= $statusFilter === $st ? 'btn-tabli-primary' : 'btn-outline-dark' ?>"><?= $st ?></a>
    <?php endforeach; ?>
  </div>
</div>

<div class="bg-white border rounded-3 overflow-hidden">
  <div class="table-responsive">
    <table class="table table-hover align-middle small mb-0">
      <thead class="table-light">
        <tr>
          <th>Reference</th>
          <th>Guest</th>
          <th>Room</th>
          <th>Check-in / Out</th>
          <th>Total (ETB)</th>
          <th>Payment</th>
          <th>Status</th>
          <th>Update</th>
        </tr>
      </thead>
      <tbody>
        <?php if (empty($bookings)): ?>
          <tr><td colspan="8" class="text-center text-muted py-4">No bookings found for this filter.</td></tr>
        <?php else: ?>
          <?php foreach ($bookings as $b): ?>
            <tr>
              <td class="fw-medium tabular-nums">
                <a href="../booking_confirmation.php?ref=<?= urlencode($b['booking_reference']) ?>" target="_blank" class="text-decoration-none">
                  <?= e($b['booking_reference']) ?>
                </a>
              </td>
              <td>
                <div><?= e($b['full_name']) ?></div>
                <div class="text-muted"><?= e($b['phone']) ?></div>
              </td>
              <td><?= e($b['room_name']) ?> (#<?= e($b['room_number']) ?>)</td>
              <td class="tabular-nums"><?= e($b['check_in']) ?> &rarr; <?= e($b['check_out']) ?> (<?= (int)$b['nights'] ?>n)</td>
              <td class="tabular-nums fw-medium"><?= formatETB($b['total_amount']) ?></td>
              <td><?= e($b['payment_status']) ?></td>
              <td><?= e($b['booking_status']) ?></td>
              <td>
                <form method="POST" class="d-flex gap-1">
                  <?= csrf_field() ?>
                  <input type="hidden" name="booking_id" value="<?= (int)$b['id'] ?>">
                  <select name="booking_status" class="form-select form-select-sm" style="width: 130px;">
                    <?php foreach (['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'] as $opt): ?>
                      <option value="<?= $opt ?>" <?= $b['booking_status'] === $opt ? 'selected' : '' ?>><?= $opt ?></option>
                    <?php endforeach; ?>
                  </select>
                  <button type="submit" class="btn btn-sm btn-outline-dark">Save</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
