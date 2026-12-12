import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

// Ensure data and uploads directories exist
const dataDir = path.resolve(process.cwd(), 'data');
const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const db = new Database(path.join(dataDir, 'tabli_hotel.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize all 10 normalized tables matching tabli_hotel/database.sql
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'super_admin',
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    price_per_night REAL NOT NULL,
    max_guests INTEGER NOT NULL DEFAULT 2,
    bed_type TEXT NOT NULL DEFAULT 'Queen Bed',
    room_size_sqm INTEGER,
    facilities TEXT NOT NULL,
    image_path TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Occupied', 'Maintenance')),
    is_featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    nationality TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_reference TEXT NOT NULL UNIQUE,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    nights INTEGER NOT NULL,
    adults INTEGER NOT NULL DEFAULT 1,
    children INTEGER NOT NULL DEFAULT 0,
    total_amount REAL NOT NULL,
    special_requests TEXT,
    booking_status TEXT NOT NULL DEFAULT 'Pending' CHECK (booking_status IN ('Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled')),
    payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Refunded')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'Cash' CHECK (payment_method IN ('Cash', 'Bank Transfer', 'Mobile Money', 'Card')),
    payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Refunded')),
    transaction_reference TEXT,
    notes TEXT,
    recorded_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    paid_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS payment_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    amount REAL NOT NULL,
    note TEXT,
    performed_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_name TEXT NOT NULL,
    guest_origin TEXT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Unread' CHECK (status IN ('Unread', 'Read', 'Responded')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Exterior' CHECK (category IN ('Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities')),
    image_path TEXT NOT NULL,
    caption TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS hotel_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    hotel_name TEXT NOT NULL DEFAULT 'TABLI HOTEL',
    location_address TEXT NOT NULL DEFAULT 'Injibara Town, Awi Zone, Amhara Region, Ethiopia',
    plus_code TEXT NOT NULL DEFAULT 'XW4M+6WG, Injibara',
    currency_code TEXT NOT NULL DEFAULT 'ETB',
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    whatsapp_number TEXT DEFAULT '',
    facebook_url TEXT DEFAULT '',
    instagram_url TEXT DEFAULT '',
    twitter_url TEXT DEFAULT '',
    check_in_time TEXT NOT NULL DEFAULT '14:00',
    check_out_time TEXT NOT NULL DEFAULT '11:00',
    bank_instructions TEXT,
    mobile_money_instructions TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Seed initial records if empty
function seedDatabase() {
  const adminCount = db.prepare('SELECT COUNT(*) AS c FROM admins').get() as { c: number };
  if (adminCount.c === 0) {
    const hash = bcrypt.hashSync('TabliAdmin@2026', 10);
    db.prepare('INSERT INTO admins (username, full_name, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('admin', 'Hotel Administrator', hash, 'super_admin');
  }

  const settingsCount = db.prepare('SELECT COUNT(*) AS c FROM hotel_settings').get() as { c: number };
  if (settingsCount.c === 0) {
    db.prepare(`
      INSERT INTO hotel_settings (
        id, hotel_name, location_address, plus_code, currency_code,
        phone, email, whatsapp_number, facebook_url, instagram_url, twitter_url,
        check_in_time, check_out_time, bank_instructions, mobile_money_instructions
      ) VALUES (1, 'TABLI HOTEL', 'Injibara Town, Awi Zone, Amhara Region, Ethiopia', 'XW4M+6WG, Injibara', 'ETB',
        '', '', '', '', '', '', '14:00', '11:00',
        'Bank transfer details are provided upon reservation confirmation or at reception.',
        'Mobile money payment instructions can be updated in Admin Settings.')
    `).run();
  }

  const roomCount = db.prepare('SELECT COUNT(*) AS c FROM rooms').get() as { c: number };
  if (roomCount.c === 0) {
    const insertRoom = db.prepare(`
      INSERT INTO rooms (room_number, name, category, description, price_per_night, max_guests, bed_type, room_size_sqm, facilities, image_path, status, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?)
    `);
    insertRoom.run(
      '101',
      'Standard Highland Room',
      'Standard',
      'A serene and thoughtfully appointed room featuring crisp cotton linens, handcrafted Ethiopian timber furnishings, natural daylight, and modern en-suite comforts for solo travelers or couples visiting Injibara.',
      2800,
      2,
      'Queen Bed',
      28,
      'High-Speed Wi-Fi, En-Suite Hot Shower, Flat-Screen TV, Work Desk, Daily Housekeeping, Bottled Highland Water',
      '/src/assets/images/room_standard_1797062098574.jpg',
      1
    );
    insertRoom.run(
      '201',
      'Deluxe Highland View Room',
      'Deluxe',
      'Spacious deluxe accommodation with panoramic windows overlooking the lush Awi highlands, featuring an ergonomic reading corner, warm brass lighting, and elevated bath amenities.',
      4200,
      2,
      'King Bed',
      36,
      'High-Speed Wi-Fi, Highland View, Seating Lounge, En-Suite Rain Shower, Smart TV, Tea & Coffee Tray, Room Service',
      '/src/assets/images/room_deluxe_1797062098105.jpg',
      1
    );
    insertRoom.run(
      '301',
      'Executive Tabli Suite',
      'Suite',
      'Our signature suite offering a private reception lounge, separate king bedroom, bespoke timber and forest-green upholstery, and generous space suited for executive stays or extended relaxation.',
      6800,
      3,
      'King Bed + Lounge Sofa',
      58,
      'Separate Living Lounge, High-Speed Wi-Fi, King Bed, Mini Refrigerator, Espresso & Ethiopian Coffee Setup, Priority Room Service, Balcony Access',
      '/src/assets/images/room_executive_suite_1797062098735.jpg',
      1
    );
    insertRoom.run(
      '302',
      'Family Garden Suite',
      'Family Suite',
      'Designed for families and small groups seeking comfort together in Injibara, combining two sleeping zones with tranquil garden proximity and full dining service access.',
      7500,
      4,
      '1 King Bed + 2 Twin Beds',
      65,
      'Two Sleeping Zones, High-Speed Wi-Fi, Family Dining Table, En-Suite Bath, Smart TV, Laundry Service Access, Extra Wardrobe',
      '/src/assets/images/room_deluxe_1797062098105.jpg',
      0
    );
  }

  const galleryCount = db.prepare('SELECT COUNT(*) AS c FROM gallery').get() as { c: number };
  if (galleryCount.c === 0) {
    const insGallery = db.prepare('INSERT INTO gallery (title, category, image_path, caption, sort_order) VALUES (?, ?, ?, ?, ?)');
    insGallery.run('Tabli Hotel Exterior at Golden Hour', 'Exterior', '/src/assets/images/hero_tabli_exterior_1797062097454.jpg', 'Stone and timber facade surrounded by landscaped highland gardens in Injibara.', 1);
    insGallery.run('Reception & Welcome Lounge', 'Reception', '/src/assets/images/hotel_lobby_reception_1797062099343.jpg', 'Warm timber architecture and our dedicated guest welcome desk.', 2);
    insGallery.run('Dining Hall & Coffee Lounge', 'Dining', '/src/assets/images/hotel_dining_lounge_1797062098477.jpg', 'Evening dining and traditional Ethiopian coffee service.', 3);
    insGallery.run('Standard Highland Room', 'Rooms', '/src/assets/images/room_standard_1797062098574.jpg', 'Quiet sanctuary with warm wooden textures and crisp white bedding.', 4);
    insGallery.run('Deluxe Highland View Room', 'Rooms', '/src/assets/images/room_deluxe_1797062098105.jpg', 'Natural light and sweeping views over the Awi Zone countryside.', 5);
    insGallery.run('Executive Tabli Suite', 'Rooms', '/src/assets/images/room_executive_suite_1797062098735.jpg', 'Private lounge and refined residential comfort.', 6);
  }

  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM reviews').get() as { c: number };
  if (reviewCount.c === 0) {
    const insReview = db.prepare('INSERT INTO reviews (guest_name, guest_origin, rating, message, status) VALUES (?, ?, ?, ?, ?)');
    insReview.run('Dawit Tadesse', 'Bahir Dar, Ethiopia', 5, 'Calm atmosphere, spotless rooms, and attentive reception staff. A welcome retreat when traveling through Injibara.', 'Approved');
    insReview.run('Selamawit Bekele', 'Addis Ababa, Ethiopia', 5, 'The highland air, comfortable bedding, and warm dining hospitality made our stay thoroughly restful.', 'Approved');
    insReview.run('Henrik Lindqvist', 'Stockholm, Sweden', 5, 'Clean, peaceful, and thoughtfully designed. The staff helped arrange local transport smoothly.', 'Approved');
  }
}

seedDatabase();

// Session signing helpers
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AdminSession {
  id: number;
  username: string;
  full_name: string;
  exp: number;
}

function signSession(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySession(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as AdminSession;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function isRoomAvailable(roomId: number, checkIn: string, checkOut: string): boolean {
  const room = db.prepare('SELECT status FROM rooms WHERE id = ?').get(roomId) as { status: string } | undefined;
  if (!room || room.status === 'Maintenance') return false;
  const conflict = db.prepare(`
    SELECT COUNT(*) AS cnt FROM bookings
    WHERE room_id = ?
      AND booking_status IN ('Pending', 'Confirmed', 'Checked In')
      AND check_in < ?
      AND check_out > ?
  `).get(roomId, checkOut, checkIn) as { cnt: number };
  return conflict.cnt === 0;
}

function getBookingPaymentSummary(bookingId: number) {
  const booking = db.prepare('SELECT total_amount FROM bookings WHERE id = ?').get(bookingId) as { total_amount: number } | undefined;
  const totalAmount = booking ? Number(booking.total_amount) : 0;
  const sums = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS paid_amount,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS pending_amount,
      COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS refunded_amount
    FROM payments WHERE booking_id = ?
  `).get(bookingId) as { paid_amount: number; pending_amount: number; refunded_amount: number };

  return {
    total_amount: totalAmount,
    paid_amount: Number(sums.paid_amount),
    pending_amount: Number(sums.pending_amount),
    refunded_amount: Number(sums.refunded_amount),
    remaining: Math.max(0, totalAmount - Number(sums.paid_amount)),
  };
}

function generateBookingReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  for (let i = 0; i < 10; i++) {
    const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
    const ref = `TBL-${datePart}-${rand}`;
    const existing = db.prepare('SELECT id FROM bookings WHERE booking_reference = ?').get(ref);
    if (!existing) return ref;
  }
  return `TBL-${datePart}-${Date.now().toString().slice(-4)}`;
}

const app = express();
app.use(express.json({ limit: '8mb' }));
app.use('/uploads', express.static(uploadsDir));

// Auth middleware
interface AuthedRequest extends Request {
  admin?: AdminSession;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySession(cookies.tabli_admin_session);
  if (!session) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.admin = session;
  next();
}

// ---------------- PUBLIC API ----------------

app.get('/api/bootstrap', (_req, res) => {
  const settings = db.prepare('SELECT * FROM hotel_settings WHERE id = 1').get();
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY price_per_night ASC').all();
  const gallery = db.prepare('SELECT * FROM gallery ORDER BY sort_order ASC, id DESC').all();
  const reviews = db.prepare("SELECT * FROM reviews WHERE status = 'Approved' ORDER BY created_at DESC").all();
  res.json({ settings, rooms, gallery, reviews });
});

app.get('/api/rooms/availability', (req, res) => {
  const checkIn = String(req.query.check_in || '');
  const checkOut = String(req.query.check_out || '');
  const guests = Math.max(1, Number(req.query.guests || 1));
  const category = String(req.query.category || '').trim();

  let sql = 'SELECT * FROM rooms WHERE max_guests >= ?';
  const params: unknown[] = [guests];
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  sql += ' ORDER BY price_per_night ASC';

  const rooms = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  const validDates = Boolean(checkIn && checkOut && new Date(checkOut) > new Date(checkIn));

  const enriched = rooms.map((r) => ({
    ...r,
    is_available_for_dates: validDates
      ? isRoomAvailable(Number(r.id), checkIn, checkOut)
      : r.status === 'Available',
  }));

  res.json({ rooms: enriched, dateFilterActive: validDates });
});

app.post('/api/bookings', (req, res) => {
  const {
    full_name,
    email,
    phone,
    room_id,
    check_in,
    check_out,
    adults,
    children,
    payment_method,
    special_requests,
  } = req.body || {};

  const cleanName = String(full_name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPhone = String(phone || '').trim();
  const roomIdNum = Number(room_id);
  const checkInStr = String(check_in || '').trim();
  const checkOutStr = String(check_out || '').trim();
  const adultsNum = Math.max(1, Number(adults || 1));
  const childrenNum = Math.max(0, Number(children || 0));
  const allowedMethods = ['Cash', 'Bank Transfer', 'Mobile Money'];
  const method = allowedMethods.includes(payment_method) ? payment_method : 'Cash';
  const requestsStr = String(special_requests || '').trim();

  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !cleanPhone || !roomIdNum) {
    res.status(400).json({ error: 'Please complete all required guest details and select a room.' });
    return;
  }

  const cin = new Date(checkInStr + 'T00:00:00');
  const cout = new Date(checkOutStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(cin.getTime()) || isNaN(cout.getTime()) || cin < today || cout <= cin) {
    res.status(400).json({ error: 'Please provide valid check-in and check-out dates.' });
    return;
  }

  const nights = Math.round((cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24));
  if (nights < 1 || nights > 90) {
    res.status(400).json({ error: 'Stay duration must be between 1 and 90 nights.' });
    return;
  }

  try {
    const bookingRef = db.transaction(() => {
      const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(roomIdNum) as
        | { id: number; price_per_night: number; max_guests: number; status: string }
        | undefined;
      if (!room || room.status === 'Maintenance') {
        throw new Error('The selected room is unavailable.');
      }
      if (adultsNum + childrenNum > room.max_guests) {
        throw new Error(`Maximum occupancy for this room is ${room.max_guests} guests.`);
      }
      if (!isRoomAvailable(roomIdNum, checkInStr, checkOutStr)) {
        throw new Error('Sorry, this room is already reserved for the selected dates.');
      }

      const existingGuest = db.prepare('SELECT id FROM guests WHERE email = ?').get(cleanEmail) as { id: number } | undefined;
      let guestId: number;
      if (existingGuest) {
        guestId = existingGuest.id;
        db.prepare("UPDATE guests SET full_name = ?, phone = ?, updated_at = datetime('now') WHERE id = ?")
          .run(cleanName, cleanPhone, guestId);
      } else {
        const resGuest = db.prepare('INSERT INTO guests (full_name, email, phone) VALUES (?, ?, ?)')
          .run(cleanName, cleanEmail, cleanPhone);
        guestId = Number(resGuest.lastInsertRowid);
      }

      const totalAmount = Number(room.price_per_night) * nights;
      const ref = generateBookingReference();

      const resBooking = db.prepare(`
        INSERT INTO bookings (booking_reference, room_id, guest_id, check_in, check_out, nights, adults, children, total_amount, special_requests, booking_status, payment_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Pending')
      `).run(ref, roomIdNum, guestId, checkInStr, checkOutStr, nights, adultsNum, childrenNum, totalAmount, requestsStr);
      const bookingId = Number(resBooking.lastInsertRowid);

      const resPay = db.prepare(`
        INSERT INTO payments (booking_id, amount, payment_method, payment_status, notes)
        VALUES (?, ?, ?, 'Pending', 'Initial reservation balance')
      `).run(bookingId, totalAmount, method);
      const paymentId = Number(resPay.lastInsertRowid);

      db.prepare(`
        INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note)
        VALUES (?, ?, 'Created', NULL, 'Pending', ?, ?)
      `).run(paymentId, bookingId, totalAmount, `Guest selected ${method} at booking`);

      return ref;
    })();

    const booking = db.prepare(`
      SELECT b.*, r.name AS room_name, r.room_number, r.category, r.price_per_night,
             g.full_name, g.email, g.phone
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN guests g ON b.guest_id = g.id
      WHERE b.booking_reference = ?
    `).get(bookingRef);

    res.status(201).json({ booking });
  } catch (err) {
    res.status(409).json({ error: (err as Error).message || 'Could not create reservation.' });
  }
});

app.get('/api/bookings/lookup', (req, res) => {
  const ref = String(req.query.ref || '').trim().toUpperCase();
  if (!ref) {
    res.status(400).json({ error: 'Booking reference is required.' });
    return;
  }
  const booking = db.prepare(`
    SELECT b.*, r.name AS room_name, r.room_number, r.category, r.price_per_night,
           g.full_name, g.email, g.phone
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    WHERE b.booking_reference = ?
  `).get(ref);

  if (!booking) {
    res.status(404).json({ error: `No reservation found with reference ${ref}.` });
    return;
  }
  res.json({ booking });
});

app.post('/api/reviews', (req, res) => {
  const { guest_name, guest_origin, rating, message } = req.body || {};
  const name = String(guest_name || '').trim();
  const origin = String(guest_origin || '').trim();
  const rate = Number(rating);
  const msg = String(message || '').trim();

  if (!name || !msg || isNaN(rate) || rate < 1 || rate > 5) {
    res.status(400).json({ error: 'Please provide your name, a rating from 1 to 5, and your review message.' });
    return;
  }

  db.prepare("INSERT INTO reviews (guest_name, guest_origin, rating, message, status) VALUES (?, ?, ?, ?, 'Pending')")
    .run(name, origin, rate, msg);

  res.status(201).json({ message: 'Thank you! Your review has been submitted and awaits administrator approval.' });
});

app.post('/api/inquiries', (req, res) => {
  const { full_name, email, phone, subject, message } = req.body || {};
  const name = String(full_name || '').trim();
  const emailStr = String(email || '').trim();
  const phoneStr = String(phone || '').trim();
  const subj = String(subject || '').trim();
  const msg = String(message || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr) || !subj || !msg) {
    res.status(400).json({ error: 'Please complete all required inquiry fields with a valid email.' });
    return;
  }

  db.prepare("INSERT INTO inquiries (full_name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, 'Unread')")
    .run(name, emailStr, phoneStr, subj, msg);

  res.status(201).json({ message: 'Your inquiry has been received by the TABLI HOTEL reception team.' });
});

// ---------------- ADMIN AUTH ----------------

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = String(username || '').trim();
  const pass = String(password || '');

  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(user) as
    | { id: number; username: string; full_name: string; password_hash: string }
    | undefined;

  if (!admin || !bcrypt.compareSync(pass, admin.password_hash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  db.prepare("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?").run(admin.id);

  const token = signSession({
    id: admin.id,
    username: admin.username,
    full_name: admin.full_name,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });

  res.cookie('tabli_admin_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 12,
  });

  res.json({ admin: { id: admin.id, username: admin.username, full_name: admin.full_name } });
});

app.post('/api/admin/logout', (_req, res) => {
  res.clearCookie('tabli_admin_session', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ admin: req.admin });
});

// ---------------- ADMIN DASHBOARD & CRUD ----------------

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const rooms = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) AS available,
      SUM(CASE WHEN status = 'Occupied' THEN 1 ELSE 0 END) AS occupied
    FROM rooms
  `).get();

  const bookings = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN booking_status = 'Pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN booking_status IN ('Confirmed', 'Checked In') THEN 1 ELSE 0 END) AS confirmed,
      SUM(CASE WHEN booking_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled
    FROM bookings
  `).get();

  const guests = db.prepare('SELECT COUNT(*) AS total FROM guests').get();

  const payments = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS paid,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS pending,
      COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS refunded
    FROM payments
  `).get();

  const recentBookings = db.prepare(`
    SELECT b.*, r.name AS room_name, r.room_number, g.full_name, g.email, g.phone
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY b.created_at DESC
    LIMIT 8
  `).all();

  res.json({ rooms, bookings, guests, payments, recentBookings });
});

// Upload base64 image securely (PNG/JPEG/WebP, max 5MB)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { dataUrl } = req.body || {};
  if (typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Invalid image payload.' });
    return;
  }
  const match = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Only JPG, PNG, and WebP images are permitted.' });
    return;
  }
  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  const buf = Buffer.from(match[3], 'base64');
  if (buf.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image size must not exceed 5 MB.' });
    return;
  }
  const filename = `tabli_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(uploadsDir, filename), buf);
  res.json({ path: `/uploads/${filename}` });
});

// Rooms CRUD
app.get('/api/admin/rooms', requireAdmin, (_req, res) => {
  res.json({ rooms: db.prepare('SELECT * FROM rooms ORDER BY room_number ASC').all() });
});

app.post('/api/admin/rooms', requireAdmin, (req, res) => {
  const { room_number, name, category, description, price_per_night, max_guests, bed_type, room_size_sqm, facilities, image_path, status, is_featured } = req.body || {};
  if (!room_number || !name || !category || Number(price_per_night) <= 0) {
    res.status(400).json({ error: 'Room number, name, category, and positive ETB rate are required.' });
    return;
  }
  try {
    const info = db.prepare(`
      INSERT INTO rooms (room_number, name, category, description, price_per_night, max_guests, bed_type, room_size_sqm, facilities, image_path, status, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(room_number).trim(),
      String(name).trim(),
      String(category).trim(),
      String(description || '').trim(),
      Number(price_per_night),
      Math.max(1, Number(max_guests || 2)),
      String(bed_type || 'Queen Bed').trim(),
      room_size_sqm ? Number(room_size_sqm) : null,
      String(facilities || '').trim(),
      String(image_path || '/src/assets/images/room_standard_1797062098574.jpg').trim(),
      ['Available', 'Occupied', 'Maintenance'].includes(status) ? status : 'Available',
      is_featured ? 1 : 0
    );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch {
    res.status(409).json({ error: 'Room number already exists.' });
  }
});

app.put('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { room_number, name, category, description, price_per_night, max_guests, bed_type, room_size_sqm, facilities, image_path, status, is_featured } = req.body || {};
  try {
    db.prepare(`
      UPDATE rooms
      SET room_number = ?, name = ?, category = ?, description = ?, price_per_night = ?,
          max_guests = ?, bed_type = ?, room_size_sqm = ?, facilities = ?, image_path = ?,
          status = ?, is_featured = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      String(room_number).trim(),
      String(name).trim(),
      String(category).trim(),
      String(description || '').trim(),
      Number(price_per_night),
      Math.max(1, Number(max_guests || 2)),
      String(bed_type || 'Queen Bed').trim(),
      room_size_sqm ? Number(room_size_sqm) : null,
      String(facilities || '').trim(),
      String(image_path || '/src/assets/images/room_standard_1797062098574.jpg').trim(),
      ['Available', 'Occupied', 'Maintenance'].includes(status) ? status : 'Available',
      is_featured ? 1 : 0,
      id
    );
    res.json({ ok: true });
  } catch {
    res.status(409).json({ error: 'Unable to update room.' });
  }
});

app.delete('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  try {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
    res.json({ ok: true });
  } catch {
    res.status(409).json({ error: 'Cannot delete room referenced by existing bookings. Set it to Maintenance instead.' });
  }
});

// Bookings Management
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  const bookings = db.prepare(`
    SELECT b.*, r.name AS room_name, r.room_number, r.category, r.price_per_night,
           g.full_name, g.email, g.phone
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY b.created_at DESC
  `).all();
  res.json({ bookings });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { booking_status } = req.body || {};
  const allowed = ['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'];
  if (!allowed.includes(booking_status)) {
    res.status(400).json({ error: 'Invalid booking status.' });
    return;
  }

  const booking = db.prepare('SELECT room_id FROM bookings WHERE id = ?').get(id) as { room_id: number } | undefined;
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  db.prepare("UPDATE bookings SET booking_status = ?, updated_at = datetime('now') WHERE id = ?").run(booking_status, id);
  if (booking_status === 'Checked In') {
    db.prepare("UPDATE rooms SET status = 'Occupied' WHERE id = ?").run(booking.room_id);
  } else if (booking_status === 'Checked Out' || booking_status === 'Cancelled') {
    db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(booking.room_id);
  }
  res.json({ ok: true });
});

// Guests
app.get('/api/admin/guests', requireAdmin, (_req, res) => {
  const guests = db.prepare(`
    SELECT g.*,
           COUNT(b.id) AS total_bookings,
           COALESCE(SUM(CASE WHEN b.booking_status != 'Cancelled' THEN b.total_amount ELSE 0 END), 0) AS total_value
    FROM guests g
    LEFT JOIN bookings b ON g.id = b.guest_id
    GROUP BY g.id
    ORDER BY g.created_at DESC
  `).all();
  res.json({ guests });
});

// Payments & History
app.get('/api/admin/payments', requireAdmin, (_req, res) => {
  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS paid,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS pending,
      COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS refunded
    FROM payments
  `).get();

  const payments = db.prepare(`
    SELECT p.*, b.booking_reference, g.full_name
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY p.created_at DESC
  `).all();

  const history = db.prepare(`
    SELECT ph.*, b.booking_reference, a.username AS admin_user
    FROM payment_history ph
    JOIN bookings b ON ph.booking_id = b.id
    LEFT JOIN admins a ON ph.performed_by = a.id
    ORDER BY ph.created_at DESC
    LIMIT 30
  `).all();

  res.json({ totals, payments, history });
});

app.post('/api/admin/payments', requireAdmin, (req: AuthedRequest, res) => {
  const { booking_id, amount, payment_method, payment_status, transaction_reference, notes } = req.body || {};
  const bookingId = Number(booking_id);
  const amt = Math.round(Number(amount) * 100) / 100;
  const allowedMethods = ['Cash', 'Bank Transfer', 'Mobile Money'];
  const allowedStatuses = ['Pending', 'Paid'];

  if (!allowedMethods.includes(payment_method)) {
    res.status(400).json({ error: 'Card payments require a live payment gateway integration. Select Cash, Bank Transfer, or Mobile Money.' });
    return;
  }
  if (!bookingId || !amt || amt <= 0 || !allowedStatuses.includes(payment_status)) {
    res.status(400).json({ error: 'Valid booking and positive ETB amount are required.' });
    return;
  }

  try {
    db.transaction(() => {
      const summary = getBookingPaymentSummary(bookingId);
      if (payment_status === 'Paid' && summary.paid_amount + amt > summary.total_amount + 0.01) {
        throw new Error(`Overpayment prevented: remaining balance is ETB ${summary.remaining.toFixed(2)}.`);
      }

      const paidAt = payment_status === 'Paid' ? new Date().toISOString() : null;
      const ins = db.prepare(`
        INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes, recorded_by, paid_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(bookingId, amt, payment_method, payment_status, transaction_reference || null, notes || null, req.admin!.id, paidAt);

      db.prepare(`
        INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note, performed_by)
        VALUES (?, ?, 'Recorded', NULL, ?, ?, ?, ?)
      `).run(Number(ins.lastInsertRowid), bookingId, payment_status, amt, `${payment_method}${transaction_reference ? ` (Ref: ${transaction_reference})` : ''}`, req.admin!.id);

      const updated = getBookingPaymentSummary(bookingId);
      if (updated.paid_amount >= updated.total_amount) {
        db.prepare("UPDATE bookings SET payment_status = 'Paid' WHERE id = ?").run(bookingId);
      }
    })();

    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.patch('/api/admin/payments/:id', requireAdmin, (req: AuthedRequest, res) => {
  const paymentId = Number(req.params.id);
  const { payment_status } = req.body || {};
  if (!['Pending', 'Paid', 'Refunded'].includes(payment_status)) {
    res.status(400).json({ error: 'Invalid payment status.' });
    return;
  }

  try {
    db.transaction(() => {
      const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(paymentId) as
        | { id: number; booking_id: number; amount: number; payment_status: string; paid_at: string | null }
        | undefined;
      if (!payment) throw new Error('Payment record not found.');
      if (payment.payment_status === payment_status) return;

      if (payment_status === 'Paid') {
        const summary = getBookingPaymentSummary(payment.booking_id);
        if (summary.paid_amount + payment.amount > summary.total_amount + 0.01) {
          throw new Error('Overpayment prevented: marking this payment Paid exceeds the booking total.');
        }
      }

      const paidAt = payment_status === 'Paid' ? new Date().toISOString() : payment.paid_at;
      db.prepare("UPDATE payments SET payment_status = ?, paid_at = ?, updated_at = datetime('now') WHERE id = ?")
        .run(payment_status, paidAt, paymentId);

      db.prepare(`
        INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note, performed_by)
        VALUES (?, ?, 'Status Changed', ?, ?, ?, 'Updated by administrator', ?)
      `).run(paymentId, payment.booking_id, payment.payment_status, payment_status, payment.amount, req.admin!.id);

      const after = getBookingPaymentSummary(payment.booking_id);
      const nextBookingPayStatus =
        after.paid_amount >= after.total_amount
          ? 'Paid'
          : after.refunded_amount > 0 && after.paid_amount === 0
            ? 'Refunded'
            : 'Pending';
      db.prepare('UPDATE bookings SET payment_status = ? WHERE id = ?').run(nextBookingPayStatus, payment.booking_id);
    })();
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Reviews Moderation
app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
  res.json({ reviews: db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all() });
});

app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  db.prepare("UPDATE reviews SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  res.json({ ok: true });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Gallery Management
app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
  res.json({ gallery: db.prepare('SELECT * FROM gallery ORDER BY sort_order ASC, id DESC').all() });
});

app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const { title, category, image_path, caption } = req.body || {};
  if (!title || !image_path) {
    res.status(400).json({ error: 'Title and image are required.' });
    return;
  }
  const allowedCats = ['Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities'];
  const cat = allowedCats.includes(category) ? category : 'Exterior';
  db.prepare('INSERT INTO gallery (title, category, image_path, caption) VALUES (?, ?, ?, ?)')
    .run(String(title).trim(), cat, String(image_path).trim(), String(caption || '').trim());
  res.status(201).json({ ok: true });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM gallery WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Inquiries
app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  res.json({ inquiries: db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all() });
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!['Unread', 'Read', 'Responded'].includes(status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  db.prepare("UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  res.json({ ok: true });
});

// Reports
app.get('/api/admin/reports', requireAdmin, (req, res) => {
  const from = String(req.query.from || new Date().toISOString().slice(0, 8) + '01');
  const to = String(req.query.to || new Date().toISOString().slice(0, 10));

  const summary = db.prepare(`
    SELECT
      COUNT(DISTINCT b.id) AS total_bookings,
      COALESCE(SUM(CASE WHEN b.booking_status != 'Cancelled' THEN b.nights ELSE 0 END), 0) AS booked_nights,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Paid' THEN p.amount ELSE 0 END), 0) AS paid_revenue,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Pending' THEN p.amount ELSE 0 END), 0) AS pending_amount,
      COALESCE(SUM(CASE WHEN p.payment_status = 'Refunded' THEN p.amount ELSE 0 END), 0) AS refunded_amount
    FROM bookings b
    LEFT JOIN payments p ON b.id = p.booking_id
    WHERE date(b.created_at) BETWEEN ? AND ?
  `).get(from, to);

  const byMethod = db.prepare(`
    SELECT payment_method, COUNT(*) AS tx_count, SUM(amount) AS total_amount
    FROM payments
    WHERE payment_status = 'Paid' AND date(created_at) BETWEEN ? AND ?
    GROUP BY payment_method
  `).all(from, to);

  res.json({ from, to, summary, byMethod });
});

// Settings & Password
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const s = req.body || {};
  db.prepare(`
    UPDATE hotel_settings
    SET hotel_name = ?, location_address = ?, plus_code = ?,
        phone = ?, email = ?, whatsapp_number = ?,
        facebook_url = ?, instagram_url = ?, twitter_url = ?,
        check_in_time = ?, check_out_time = ?,
        bank_instructions = ?, mobile_money_instructions = ?,
        updated_at = datetime('now')
    WHERE id = 1
  `).run(
    String(s.hotel_name || 'TABLI HOTEL').trim(),
    String(s.location_address || '').trim(),
    String(s.plus_code || '').trim(),
    String(s.phone || '').trim(),
    String(s.email || '').trim(),
    String(s.whatsapp_number || '').trim(),
    String(s.facebook_url || '').trim(),
    String(s.instagram_url || '').trim(),
    String(s.twitter_url || '').trim(),
    String(s.check_in_time || '14:00').trim(),
    String(s.check_out_time || '11:00').trim(),
    String(s.bank_instructions || '').trim(),
    String(s.mobile_money_instructions || '').trim()
  );
  res.json({ settings: db.prepare('SELECT * FROM hotel_settings WHERE id = 1').get() });
});

app.post('/api/admin/password', requireAdmin, (req: AuthedRequest, res) => {
  const { current_password, new_password } = req.body || {};
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin!.id) as { id: number; password_hash: string } | undefined;
  if (!admin || !bcrypt.compareSync(String(current_password || ''), admin.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (String(new_password || '').length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters.' });
    return;
  }
  const hash = bcrypt.hashSync(String(new_password), 10);
  db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(hash, admin.id);
  res.json({ ok: true });
});

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TABLI HOTEL server listening on http://localhost:${PORT}`);
  });
}

startServer();
