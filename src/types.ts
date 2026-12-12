export type PageRoute =
  | 'home'
  | 'about'
  | 'rooms'
  | 'room-details'
  | 'booking'
  | 'confirmation'
  | 'gallery'
  | 'contact'
  | 'reviews'
  | 'admin-login'
  | 'admin';

export interface HotelSettings {
  id: number;
  hotel_name: string;
  location_address: string;
  plus_code: string;
  currency_code: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  check_in_time: string;
  check_out_time: string;
  bank_instructions: string;
  mobile_money_instructions: string;
}

export interface Room {
  id: number;
  room_number: string;
  name: string;
  category: string;
  description: string;
  price_per_night: number;
  max_guests: number;
  bed_type: string;
  room_size_sqm: number | null;
  facilities: string;
  image_path: string;
  status: 'Available' | 'Occupied' | 'Maintenance';
  is_featured: number;
  is_available_for_dates?: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: 'Exterior' | 'Rooms' | 'Reception' | 'Dining' | 'Surroundings' | 'Facilities';
  image_path: string;
  caption: string | null;
  sort_order: number;
}

export interface Review {
  id: number;
  guest_name: string;
  guest_origin: string | null;
  rating: number;
  message: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
}

export interface BookingConfirmation {
  id: number;
  booking_reference: string;
  room_id: number;
  room_name: string;
  room_number: string;
  category: string;
  price_per_night: number;
  full_name: string;
  email: string;
  phone: string;
  check_in: string;
  check_out: string;
  nights: number;
  adults: number;
  children: number;
  total_amount: number;
  special_requests: string | null;
  booking_status: 'Pending' | 'Confirmed' | 'Checked In' | 'Checked Out' | 'Cancelled';
  payment_status: 'Pending' | 'Paid' | 'Refunded';
  created_at: string;
}

export interface GuestRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  total_bookings: number;
  total_value: number;
  created_at: string;
}

export interface PaymentRecord {
  id: number;
  booking_id: number;
  booking_reference: string;
  full_name: string;
  amount: number;
  payment_method: 'Cash' | 'Bank Transfer' | 'Mobile Money' | 'Card';
  payment_status: 'Pending' | 'Paid' | 'Refunded';
  transaction_reference: string | null;
  notes: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface PaymentHistoryRecord {
  id: number;
  payment_id: number;
  booking_id: number;
  booking_reference: string;
  action: string;
  previous_status: string | null;
  new_status: string;
  amount: number;
  note: string | null;
  admin_user: string | null;
  created_at: string;
}

export interface InquiryRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: 'Unread' | 'Read' | 'Responded';
  created_at: string;
}

export interface DashboardData {
  rooms: { total: number; available: number; occupied: number };
  bookings: { total: number; pending: number; confirmed: number; cancelled: number };
  guests: { total: number };
  payments: { paid: number; pending: number; refunded: number };
  recentBookings: BookingConfirmation[];
}
