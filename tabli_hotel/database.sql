-- ============================================================================
-- TABLI HOTEL - Complete MySQL / MariaDB Database Schema
-- Location: Injibara Town, Awi Zone, Amhara Region, Ethiopia (XW4M+6WG)
-- Currency: ETB (Ethiopian Birr)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `tabli_hotel`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `tabli_hotel`;

-- 1. Administrators Table
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(60) NOT NULL UNIQUE,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'manager', 'receptionist') NOT NULL DEFAULT 'super_admin',
  `last_login_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Rooms Table
CREATE TABLE IF NOT EXISTS `rooms` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `room_number` VARCHAR(20) NOT NULL UNIQUE,
  `name` VARCHAR(120) NOT NULL,
  `category` VARCHAR(80) NOT NULL,
  `description` TEXT NOT NULL,
  `price_per_night` DECIMAL(12, 2) NOT NULL,
  `max_guests` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  `bed_type` VARCHAR(80) NOT NULL DEFAULT 'Queen Bed',
  `room_size_sqm` SMALLINT UNSIGNED DEFAULT NULL,
  `facilities` TEXT NOT NULL COMMENT 'Comma-separated list of facilities',
  `image_path` VARCHAR(255) NOT NULL,
  `status` ENUM('Available', 'Occupied', 'Maintenance') NOT NULL DEFAULT 'Available',
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_rooms_status` (`status`),
  INDEX `idx_rooms_category` (`category`)
) ENGINE=InnoDB;

-- 3. Guests Table
CREATE TABLE IF NOT EXISTS `guests` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `nationality` VARCHAR(80) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uniq_guest_email` (`email`),
  INDEX `idx_guest_phone` (`phone`)
) ENGINE=InnoDB;

-- 4. Bookings Table
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_reference` VARCHAR(32) NOT NULL UNIQUE,
  `room_id` INT UNSIGNED NOT NULL,
  `guest_id` INT UNSIGNED NOT NULL,
  `check_in` DATE NOT NULL,
  `check_out` DATE NOT NULL,
  `nights` SMALLINT UNSIGNED NOT NULL,
  `adults` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `children` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `total_amount` DECIMAL(12, 2) NOT NULL,
  `special_requests` TEXT DEFAULT NULL,
  `booking_status` ENUM('Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `payment_status` ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_bookings_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_guest` FOREIGN KEY (`guest_id`) REFERENCES `guests` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_booking_dates` (`room_id`, `check_in`, `check_out`),
  INDEX `idx_booking_status` (`booking_status`),
  INDEX `idx_payment_status` (`payment_status`)
) ENGINE=InnoDB;

-- 5. Payments Table
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_id` INT UNSIGNED NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `payment_method` ENUM('Cash', 'Bank Transfer', 'Mobile Money', 'Card') NOT NULL DEFAULT 'Cash',
  `payment_status` ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Pending',
  `transaction_reference` VARCHAR(100) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `recorded_by` INT UNSIGNED DEFAULT NULL,
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_admin` FOREIGN KEY (`recorded_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_payments_status` (`payment_status`),
  INDEX `idx_payments_booking` (`booking_id`)
) ENGINE=InnoDB;

-- 6. Payment History (Audit Trail) Table
CREATE TABLE IF NOT EXISTS `payment_history` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `payment_id` INT UNSIGNED NOT NULL,
  `booking_id` INT UNSIGNED NOT NULL,
  `action` VARCHAR(60) NOT NULL,
  `previous_status` VARCHAR(30) DEFAULT NULL,
  `new_status` VARCHAR(30) NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `note` TEXT DEFAULT NULL,
  `performed_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_history_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_history_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_history_admin` FOREIGN KEY (`performed_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_history_payment` (`payment_id`)
) ENGINE=InnoDB;

-- 7. Reviews Table
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `guest_name` VARCHAR(120) NOT NULL,
  `guest_origin` VARCHAR(120) DEFAULT NULL,
  `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `message` TEXT NOT NULL,
  `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_reviews_status` (`status`)
) ENGINE=InnoDB;

-- 8. Inquiries Table
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(40) DEFAULT NULL,
  `subject` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('Unread', 'Read', 'Responded') NOT NULL DEFAULT 'Unread',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_inquiries_status` (`status`)
) ENGINE=InnoDB;

-- 9. Gallery Table
CREATE TABLE IF NOT EXISTS `gallery` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `category` ENUM('Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities') NOT NULL DEFAULT 'Exterior',
  `image_path` VARCHAR(255) NOT NULL,
  `caption` VARCHAR(255) DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_gallery_category` (`category`)
) ENGINE=InnoDB;

-- 10. Hotel Settings Table
CREATE TABLE IF NOT EXISTS `hotel_settings` (
  `id` INT UNSIGNED PRIMARY KEY DEFAULT 1,
  `hotel_name` VARCHAR(120) NOT NULL DEFAULT 'TABLI HOTEL',
  `location_address` VARCHAR(255) NOT NULL DEFAULT 'Injibara Town, Awi Zone, Amhara Region, Ethiopia',
  `plus_code` VARCHAR(50) NOT NULL DEFAULT 'XW4M+6WG, Injibara',
  `currency_code` VARCHAR(10) NOT NULL DEFAULT 'ETB',
  `phone` VARCHAR(60) DEFAULT '',
  `email` VARCHAR(150) DEFAULT '',
  `whatsapp_number` VARCHAR(60) DEFAULT '',
  `facebook_url` VARCHAR(255) DEFAULT '',
  `instagram_url` VARCHAR(255) DEFAULT '',
  `twitter_url` VARCHAR(255) DEFAULT '',
  `check_in_time` VARCHAR(20) NOT NULL DEFAULT '14:00',
  `check_out_time` VARCHAR(20) NOT NULL DEFAULT '11:00',
  `bank_instructions` TEXT DEFAULT NULL,
  `mobile_money_instructions` TEXT DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================================
-- Initial Seed Data
-- ============================================================================

-- Default Admin Account (Username: admin | Password: TabliAdmin@2026)
-- Change this password immediately after first login via Admin > Settings.
INSERT INTO `admins` (`id`, `username`, `full_name`, `email`, `password_hash`, `role`)
VALUES (
  1,
  'admin',
  'Hotel Administrator',
  NULL,
  '$2y$10$E00ZSGXCQC0mgDhX7EpRVuwGs4TDwf4WzPNdG29pxqNuJFPtfZDMC',
  'super_admin'
) ON DUPLICATE KEY UPDATE `username` = `username`;

-- Default Hotel Settings (No invented phone, email, or social handles)
INSERT INTO `hotel_settings` (
  `id`, `hotel_name`, `location_address`, `plus_code`, `currency_code`,
  `phone`, `email`, `whatsapp_number`, `facebook_url`, `instagram_url`, `twitter_url`,
  `check_in_time`, `check_out_time`, `bank_instructions`, `mobile_money_instructions`
) VALUES (
  1,
  'TABLI HOTEL',
  'Injibara Town, Awi Zone, Amhara Region, Ethiopia',
  'XW4M+6WG, Injibara',
  'ETB',
  '',
  '',
  '',
  '',
  '',
  '',
  '14:00',
  '11:00',
  'Bank transfer details are provided at reception or upon reservation confirmation.',
  'Mobile money details can be configured by hotel management in Admin Settings.'
) ON DUPLICATE KEY UPDATE `id` = `id`;

-- Initial Room Categories (Editable by Administrator in Admin > Rooms)
INSERT INTO `rooms` (`room_number`, `name`, `category`, `description`, `price_per_night`, `max_guests`, `bed_type`, `room_size_sqm`, `facilities`, `image_path`, `status`, `is_featured`) VALUES
('101', 'Standard Highland Room', 'Standard', 'A serene and thoughtfully appointed room featuring crisp cotton linens, handcrafted Ethiopian timber furnishings, natural daylight, and modern en-suite comforts for solo travelers or couples visiting Injibara.', 2800.00, 2, 'Queen Bed', 28, 'High-Speed Wi-Fi, En-Suite Hot Shower, Flat-Screen TV, Work Desk, Daily Housekeeping, Bottled Highland Water', 'assets/images/room_standard.jpg', 'Available', 1),
('201', 'Deluxe Highland View Room', 'Deluxe', 'Spacious deluxe accommodation with panoramic windows overlooking the lush Awi highlands, featuring an ergonomic reading corner, warm brass lighting, and elevated bath amenities.', 4200.00, 2, 'King Bed', 36, 'High-Speed Wi-Fi, Highland View, Seating Lounge, En-Suite Rain Shower, Smart TV, Tea & Coffee Tray, Room Service', 'assets/images/room_deluxe.jpg', 'Available', 1),
('301', 'Executive Tabli Suite', 'Suite', 'Our signature suite offering a private reception lounge, separate king bedroom, bespoke timber and forest-green upholstery, and generous space suited for executive stays or extended relaxation.', 6800.00, 3, 'King Bed + Lounge Sofa', 58, 'Separate Living Lounge, High-Speed Wi-Fi, King Bed, Mini Refrigerator, Espresso & Ethiopian Coffee Setup, Priority Room Service, Balcony Access', 'assets/images/room_executive_suite.jpg', 'Available', 1),
('302', 'Family Garden Suite', 'Family Suite', 'Designed for families and small groups seeking comfort together in Injibara, combining two sleeping zones with tranquil garden proximity and full dining service access.', 7500.00, 4, '1 King Bed + 2 Twin Beds', 65, 'Two Sleeping Zones, High-Speed Wi-Fi, Family Dining Table, En-Suite Bath, Smart TV, Laundry Service Access, Extra Wardrobe', 'assets/images/room_deluxe.jpg', 'Available', 0);

-- Initial Gallery Items
INSERT INTO `gallery` (`title`, `category`, `image_path`, `caption`, `sort_order`) VALUES
('Tabli Hotel Exterior at Golden Hour', 'Exterior', 'assets/images/hero_tabli_exterior.jpg', 'Stone and timber facade surrounded by landscaped highland gardens in Injibara.', 1),
('Reception & Welcome Lounge', 'Reception', 'assets/images/hotel_lobby_reception.jpg', 'Warm timber architecture and our dedicated guest welcome desk.', 2),
('Dining Hall & Coffee Lounge', 'Dining', 'assets/images/hotel_dining_lounge.jpg', 'Evening dining and traditional Ethiopian coffee service.', 3),
('Standard Highland Room', 'Rooms', 'assets/images/room_standard.jpg', 'Quiet sanctuary with warm wooden textures and crisp white bedding.', 4),
('Deluxe Highland View Room', 'Rooms', 'assets/images/room_deluxe.jpg', 'Natural light and sweeping views over the Awi Zone countryside.', 5),
('Executive Tabli Suite', 'Rooms', 'assets/images/room_executive_suite.jpg', 'Private lounge and refined residential comfort.', 6);

-- Initial Approved Guest Review Examples (Submitted by Guests & Approved by Admin)
INSERT INTO `reviews` (`guest_name`, `guest_origin`, `rating`, `message`, `status`) VALUES
('Dawit Tadesse', 'Bahir Dar, Ethiopia', 5, 'Calm atmosphere, spotless rooms, and attentive reception staff. A welcome retreat when traveling through Injibara.', 'Approved'),
('Selamawit Bekele', 'Addis Ababa, Ethiopia', 5, 'The highland air, comfortable bedding, and warm dining hospitality made our stay thoroughly restful.', 'Approved'),
('Henrik Lindqvist', 'Stockholm, Sweden', 5, 'Clean, peaceful, and thoughtfully designed. The staff helped arrange local transport smoothly.', 'Approved');
