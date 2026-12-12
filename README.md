# TABLI HOTEL – Hotel Website & Reservation System

A complete luxury hotel website, online reservation system, and administrative management dashboard built for **TABLI HOTEL** in **Injibara Town, Awi Zone, Amhara Region, Ethiopia** (`XW4M+6WG, Injibara`).

## Technology Stack (XAMPP / PHP Edition in `tabli_hotel/`)

- **Frontend:** HTML5, CSS3, JavaScript, Bootstrap 5, Font Awesome, Playfair Display & Poppins
- **Backend:** PHP 8+, PDO prepared statements, CSRF protection, `password_hash()` authentication
- **Database:** MySQL / MariaDB (`tabli_hotel` database with 10 normalized tables)

## How to Run in XAMPP

1. Copy the `tabli_hotel/` folder into your XAMPP `htdocs` directory:
   - Windows: `C:\xampp\htdocs\tabli_hotel\`
   - macOS/Linux: `/Applications/XAMPP/htdocs/tabli_hotel/` or `/opt/lampp/htdocs/tabli_hotel/`
2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. Open **phpMyAdmin** (`http://localhost/phpmyadmin`), create a database named `tabli_hotel` (or import directly), and import `tabli_hotel/database.sql`.
4. Verify database credentials in `tabli_hotel/config/database.php` (defaults: host `127.0.0.1`, user `root`, empty password).
5. Open the public website at: `http://localhost/tabli_hotel/`
6. Open the Admin Dashboard at: `http://localhost/tabli_hotel/admin/login.php`
   - Default username: `admin`
   - Default password: `TabliAdmin@2026`
   - **Important:** Change the default password immediately under **Admin > Settings** and configure your official hotel phone, email, WhatsApp number, social links, and actual room rates.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
