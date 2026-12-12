<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['review_id'])) {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
    } else {
        $reviewId = (int)$_POST['review_id'];
        if (isset($_POST['delete'])) {
            $pdo->prepare('DELETE FROM reviews WHERE id = :id')->execute([':id' => $reviewId]);
            set_flash('success', 'Review deleted.');
        } elseif (isset($_POST['status']) && in_array($_POST['status'], ['Pending', 'Approved', 'Rejected'], true)) {
            $pdo->prepare('UPDATE reviews SET status = :st WHERE id = :id')->execute([':st' => $_POST['status'], ':id' => $reviewId]);
            set_flash('success', 'Review moderation status updated.');
        }
    }
    header('Location: reviews.php');
    exit;
}

$adminTitle = 'Reviews Moderation';
require_once __DIR__ . '/../includes/admin_header.php';

$reviews = $pdo->query('SELECT * FROM reviews ORDER BY created_at DESC')->fetchAll();
?>

<div class="bg-white border rounded-3 overflow-hidden">
  <div class="table-responsive">
    <table class="table table-hover align-middle small mb-0">
      <thead class="table-light">
        <tr>
          <th>Guest</th>
          <th>Rating</th>
          <th>Message</th>
          <th>Status</th>
          <th class="text-end">Moderation</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($reviews as $rv): ?>
          <tr>
            <td>
              <strong><?= e($rv['guest_name']) ?></strong>
              <?php if (!empty($rv['guest_origin'])): ?>
                <div class="text-muted"><?= e($rv['guest_origin']) ?></div>
              <?php endif; ?>
            </td>
            <td class="tabular-nums"><?= (int)$rv['rating'] ?> / 5</td>
            <td style="max-width: 360px;"><?= e($rv['message']) ?></td>
            <td><?= e($rv['status']) ?></td>
            <td class="text-end">
              <form method="POST" class="d-inline-flex gap-1">
                <?= csrf_field() ?>
                <input type="hidden" name="review_id" value="<?= (int)$rv['id'] ?>">
                <button type="submit" name="status" value="Approved" class="btn btn-sm btn-outline-success">Approve</button>
                <button type="submit" name="status" value="Rejected" class="btn btn-sm btn-outline-warning">Reject</button>
                <button type="submit" name="delete" value="1" class="btn btn-sm btn-outline-danger" onclick="return confirm('Delete review?');">Delete</button>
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
