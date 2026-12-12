<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Contact Us | TABLI HOTEL Injibara';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed. Please submit your message again.');
        header('Location: contact.php');
        exit;
    }

    $fullName = trim($_POST['full_name'] ?? '');
    $email    = trim($_POST['email'] ?? '');
    $phone    = trim($_POST['phone'] ?? '');
    $subject  = trim($_POST['subject'] ?? '');
    $message  = trim($_POST['message'] ?? '');

    if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $subject === '' || $message === '') {
        set_flash('error', 'Please complete all required inquiry fields with a valid email address.');
        header('Location: contact.php');
        exit;
    }

    $stmt = $pdo->prepare("
        INSERT INTO inquiries (full_name, email, phone, subject, message, status)
        VALUES (:name, :email, :phone, :subject, :message, 'Unread')
    ");
    $stmt->execute([
        ':name'    => $fullName,
        ':email'   => $email,
        ':phone'   => $phone,
        ':subject' => $subject,
        ':message' => $message,
    ]);

    set_flash('success', 'Thank you for contacting TABLI HOTEL. Your inquiry has been received by our reception team.');
    header('Location: contact.php');
    exit;
}

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="mb-5">
    <p class="small fw-semibold text-muted mb-1">Contact & Directions</p>
    <h1 class="display-5 mb-2">Reach TABLI HOTEL in Injibara</h1>
    <p class="text-muted">Send an inquiry to our front desk or locate us in Injibara Town using Google Maps.</p>
  </div>

  <div class="row g-5">
    <div class="col-lg-5">
      <div class="bg-white border rounded-3 p-4 mb-4">
        <h4 class="mb-3">Hotel Address & Information</h4>
        <p class="small mb-2"><strong>Hotel:</strong> <?= e($settings['hotel_name']) ?></p>
        <p class="small mb-2"><strong>Location:</strong> <?= e($settings['location_address']) ?></p>
        <p class="small mb-3"><strong>Map Reference:</strong> <?= e($settings['plus_code']) ?></p>

        <?php if (!empty($settings['phone'])): ?>
          <p class="small mb-2"><strong>Phone:</strong> <?= e($settings['phone']) ?></p>
        <?php endif; ?>
        <?php if (!empty($settings['email'])): ?>
          <p class="small mb-3"><strong>Email:</strong> <?= e($settings['email']) ?></p>
        <?php endif; ?>

        <?php if (!empty($settings['whatsapp_number'])): ?>
          <?php $waDigits = preg_replace('/\D+/', '', $settings['whatsapp_number']); ?>
          <a href="https://wa.me/<?= e($waDigits) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-success btn-sm w-100 mb-3">
            <i class="fa-brands fa-whatsapp me-2"></i>Message on WhatsApp
          </a>
        <?php endif; ?>

        <?php if (!empty($settings['facebook_url']) || !empty($settings['instagram_url']) || !empty($settings['twitter_url'])): ?>
          <div class="pt-3 border-top d-flex gap-3">
            <?php if (!empty($settings['facebook_url'])): ?>
              <a href="<?= e($settings['facebook_url']) ?>" target="_blank" rel="noopener noreferrer" class="text-dark"><i class="fa-brands fa-facebook-f fa-lg"></i></a>
            <?php endif; ?>
            <?php if (!empty($settings['instagram_url'])): ?>
              <a href="<?= e($settings['instagram_url']) ?>" target="_blank" rel="noopener noreferrer" class="text-dark"><i class="fa-brands fa-instagram fa-lg"></i></a>
            <?php endif; ?>
            <?php if (!empty($settings['twitter_url'])): ?>
              <a href="<?= e($settings['twitter_url']) ?>" target="_blank" rel="noopener noreferrer" class="text-dark"><i class="fa-brands fa-x-twitter fa-lg"></i></a>
            <?php endif; ?>
          </div>
        <?php endif; ?>
      </div>

      <div class="border rounded-3 overflow-hidden bg-white">
        <iframe
          title="TABLI HOTEL Google Map"
          src="https://maps.google.com/maps?q=XW4M%2B6WG,+Injibara,+Ethiopia&t=&z=15&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="280"
          style="border:0; display:block;"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade">
        </iframe>
      </div>
    </div>

    <div class="col-lg-7">
      <form method="POST" class="bg-white border rounded-3 p-4 p-md-5">
        <?= csrf_field() ?>
        <h4 class="mb-3">Send Us a Message</h4>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-medium">Full Name *</label>
            <input type="text" name="full_name" class="form-control" required maxlength="120">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-medium">Email Address *</label>
            <input type="email" name="email" class="form-control" required maxlength="150">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-medium">Phone (Optional)</label>
            <input type="tel" name="phone" class="form-control" maxlength="40">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-medium">Subject *</label>
            <input type="text" name="subject" class="form-control" required maxlength="180">
          </div>
          <div class="col-12">
            <label class="form-label small fw-medium">Message *</label>
            <textarea name="message" rows="5" class="form-control" required></textarea>
          </div>
          <div class="col-12">
            <button type="submit" class="btn btn-tabli-primary px-4">Submit Inquiry</button>
          </div>
        </div>
      </form>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
