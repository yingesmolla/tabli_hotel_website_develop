<?php
require_once __DIR__ . '/../includes/functions.php';
$adminTitle = 'Guest Directory';
require_once __DIR__ . '/../includes/admin_header.php';

$pdo = getDB();
$guests = $pdo->query("
    SELECT g.*,
           COUNT(b.id) AS total_bookings,
           COALESCE(SUM(CASE WHEN b.booking_status != 'Cancelled' THEN b.total_amount ELSE 0 END), 0) AS total_value
    FROM guests g
    LEFT JOIN bookings b ON g.id = b.guest_id
    GROUP BY g.id
    ORDER BY g.created_at DESC
")->fetchAll();
?>

<div class="bg-white border rounded-3 overflow-hidden">
  <div class="table-responsive">
    <table class="table table-hover align-middle small mb-0">
      <thead class="table-light">
        <tr>
          <th>Guest Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th class="text-end">Reservations</th>
          <th class="text-end">Total Stay Value</th>
          <th>Registered</th>
        </tr>
      </thead>
      <tbody>
        <?php if (empty($guests)): ?>
          <tr><td colspan="6" class="text-center text-muted py-4">No registered guests yet.</td></tr>
        <?php else: ?>
          <?php foreach ($guests as $g): ?>
            <tr>
              <td class="fw-medium"><?= e($g['full_name']) ?></td>
              <td><?= e($g['email']) ?></td>
              <td class="tabular-nums"><?= e($g['phone']) ?></td>
              <td class="text-end tabular-nums"><?= (int)$g['total_bookings'] ?></td>
              <td class="text-end tabular-nums"><?= formatETB($g['total_value']) ?></td>
              <td class="tabular-nums"><?= e(substr($g['created_at'], 0, 10)) ?></td>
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
