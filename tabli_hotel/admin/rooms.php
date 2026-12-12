<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['delete_room_id'])) {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
    } else {
        $roomId = (int)$_POST['delete_room_id'];
        try {
            $stmt = $pdo->prepare('DELETE FROM rooms WHERE id = :id');
            $stmt->execute([':id' => $roomId]);
            set_flash('success', 'Room deleted successfully.');
        } catch (PDOException $e) {
            set_flash('error', 'Cannot delete room because existing bookings reference it. Set status to Maintenance instead.');
        }
    }
    header('Location: rooms.php');
    exit;
}

$adminTitle = 'Rooms Management';
require_once __DIR__ . '/../includes/admin_header.php';

$rooms = $pdo->query('SELECT * FROM rooms ORDER BY room_number ASC')->fetchAll();
?>

<div class="d-flex justify-content-between align-items-center mb-4">
  <p class="text-muted small mb-0">Manage room categories, nightly ETB rates, occupancy, and availability.</p>
  <a href="add_room.php" class="btn btn-tabli-primary btn-sm"><i class="fa-solid fa-plus me-1"></i>Add New Room</a>
</div>

<div class="bg-white border rounded-3 overflow-hidden">
  <div class="table-responsive">
    <table class="table table-hover align-middle small mb-0">
      <thead class="table-light">
        <tr>
          <th>Room #</th>
          <th>Name</th>
          <th>Category</th>
          <th>Rate / Night</th>
          <th>Max Guests</th>
          <th>Status</th>
          <th class="text-end">Actions</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($rooms as $r): ?>
          <tr>
            <td class="fw-medium tabular-nums"><?= e($r['room_number']) ?></td>
            <td><?= e($r['name']) ?></td>
            <td><?= e($r['category']) ?></td>
            <td class="tabular-nums"><?= formatETB($r['price_per_night']) ?></td>
            <td class="tabular-nums"><?= (int)$r['max_guests'] ?></td>
            <td>
              <span class="<?= $r['status'] === 'Available' ? 'text-success' : ($r['status'] === 'Occupied' ? 'text-warning' : 'text-danger') ?> fw-medium">
                <?= e($r['status']) ?>
              </span>
            </td>
            <td class="text-end">
              <a href="edit_room.php?id=<?= (int)$r['id'] ?>" class="btn btn-outline-dark btn-sm">Edit</a>
              <form method="POST" class="d-inline" onsubmit="return confirm('Delete this room?');">
                <?= csrf_field() ?>
                <input type="hidden" name="delete_room_id" value="<?= (int)$r['id'] ?>">
                <button type="submit" class="btn btn-outline-danger btn-sm">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
