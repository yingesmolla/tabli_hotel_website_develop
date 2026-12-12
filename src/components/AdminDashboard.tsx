import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  CalendarCheck,
  CreditCard,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Printer,
  Settings,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BookingConfirmation,
  DashboardData,
  GalleryItem,
  GuestRecord,
  HotelSettings,
  InquiryRecord,
  PageRoute,
  PaymentHistoryRecord,
  PaymentRecord,
  Review,
  Room,
} from '../types';
import { formatETB } from './PublicPages';
import { ImageWithFallback } from './ImageWithFallback';

type AdminTab =
  | 'overview'
  | 'rooms'
  | 'bookings'
  | 'guests'
  | 'payments'
  | 'reviews'
  | 'gallery'
  | 'inquiries'
  | 'reports'
  | 'settings';

export function AdminLoginPage({
  onLoginSuccess,
  onNavigate,
}: {
  onLoginSuccess: (admin: { id: number; username: string; full_name: string }) => void;
  onNavigate: (route: PageRoute) => void;
}) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed.');
      } else {
        onLoginSuccess(data.admin);
      }
    } catch {
      setError('Network error during sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#113224] flex items-center justify-center p-6">
      <div className="bg-white border border-black/10 rounded-lg p-8 w-full max-w-md shadow-sm">
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl font-semibold text-[#113224]">TABLI HOTEL</h1>
          <p className="text-xs text-[#5C6660] mt-1">Administrator Management Portal</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#1C201E] mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1C201E] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 p-3 rounded bg-[#FAF8F3] border border-[#113224]/10 text-xs text-[#5C6660]">
          Default credentials: <strong className="text-[#1C201E]">admin</strong> /{' '}
          <strong className="text-[#1C201E]">TabliAdmin@2026</strong> (change in Settings after login).
        </div>

        <div className="mt-5 pt-4 border-t border-[#113224]/10 text-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xs text-[#5C6660] hover:text-[#113224] cursor-pointer"
          >
            &larr; Return to Hotel Website
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminWorkspace({
  adminUser,
  onLogout,
  onDataChanged,
  onNavigate,
}: {
  adminUser: { id: number; username: string; full_name: string };
  onLogout: () => void;
  onDataChanged: () => void;
  onNavigate: (route: PageRoute) => void;
}) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<BookingConfirmation[]>([]);
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [paymentsData, setPaymentsData] = useState<{
    totals: { paid: number; pending: number; refunded: number };
    payments: PaymentRecord[];
    history: PaymentHistoryRecord[];
  } | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [settings, setSettings] = useState<HotelSettings | null>(null);

  // Room form state
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [roomForm, setRoomForm] = useState({
    room_number: '',
    name: '',
    category: 'Standard',
    description: '',
    price_per_night: '3000',
    max_guests: '2',
    bed_type: 'Queen Bed',
    room_size_sqm: '30',
    facilities: 'High-Speed Wi-Fi, En-Suite Hot Shower, Smart TV',
    image_path: '/src/assets/images/room_standard_1797062098574.jpg',
    status: 'Available' as 'Available' | 'Occupied' | 'Maintenance',
    is_featured: true,
  });

  // Booking filter
  const [bookingFilter, setBookingFilter] = useState('All');

  // Payment form
  const [payForm, setPayForm] = useState({
    booking_id: '',
    amount: '',
    payment_method: 'Cash' as 'Cash' | 'Bank Transfer' | 'Mobile Money',
    payment_status: 'Paid' as 'Pending' | 'Paid',
    transaction_reference: '',
    notes: '',
  });

  // Gallery upload form
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Exterior',
    caption: '',
    image_path: '/src/assets/images/hero_tabli_exterior_1797062097454.jpg',
  });

  // Reports state
  const firstDay = new Date().toISOString().slice(0, 8) + '01';
  const todayStr = new Date().toISOString().slice(0, 10);
  const [reportFrom, setReportFrom] = useState(firstDay);
  const [reportTo, setReportTo] = useState(todayStr);
  const [reportData, setReportData] = useState<{
    summary: {
      total_bookings: number;
      booked_nights: number;
      paid_revenue: number;
      pending_amount: number;
      refunded_amount: number;
    };
    byMethod: Array<{ payment_method: string; tx_count: number; total_amount: number }>;
  } | null>(null);

  // Password form
  const [passForm, setPassForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const flash = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  };

  const loadTab = async (target: AdminTab) => {
    try {
      if (target === 'overview') {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok) setDashboard(await res.json());
      } else if (target === 'rooms') {
        const res = await fetch('/api/admin/rooms');
        if (res.ok) setRooms((await res.json()).rooms);
      } else if (target === 'bookings') {
        const res = await fetch('/api/admin/bookings');
        if (res.ok) setBookings((await res.json()).bookings);
      } else if (target === 'guests') {
        const res = await fetch('/api/admin/guests');
        if (res.ok) setGuests((await res.json()).guests);
      } else if (target === 'payments') {
        const [pRes, bRes] = await Promise.all([
          fetch('/api/admin/payments'),
          fetch('/api/admin/bookings'),
        ]);
        if (pRes.ok) setPaymentsData(await pRes.json());
        if (bRes.ok) setBookings((await bRes.json()).bookings);
      } else if (target === 'reviews') {
        const res = await fetch('/api/admin/reviews');
        if (res.ok) setReviews((await res.json()).reviews);
      } else if (target === 'gallery') {
        const res = await fetch('/api/admin/gallery');
        if (res.ok) setGallery((await res.json()).gallery);
      } else if (target === 'inquiries') {
        const res = await fetch('/api/admin/inquiries');
        if (res.ok) setInquiries((await res.json()).inquiries);
      } else if (target === 'reports') {
        const res = await fetch(`/api/admin/reports?from=${reportFrom}&to=${reportTo}`);
        if (res.ok) setReportData(await res.json());
      } else if (target === 'settings') {
        const res = await fetch('/api/bootstrap');
        if (res.ok) setSettings((await res.json()).settings);
      }
    } catch {
      flash('error', 'Failed to load administrative records.');
    }
  };

  useEffect(() => {
    loadTab(tab);
  }, [tab]);

  const handleImageFileUpload = async (file: File, onUploaded: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('error', data.error || 'Image upload failed.');
      } else {
        onUploaded(data.path);
        flash('success', 'Image uploaded successfully.');
      }
    };
    reader.readAsDataURL(file);
  };

  const openNewRoom = () => {
    setEditingRoom(null);
    setRoomForm({
      room_number: '',
      name: '',
      category: 'Standard',
      description: '',
      price_per_night: '3000',
      max_guests: '2',
      bed_type: 'Queen Bed',
      room_size_sqm: '30',
      facilities: 'High-Speed Wi-Fi, En-Suite Hot Shower, Smart TV',
      image_path: '/src/assets/images/room_standard_1797062098574.jpg',
      status: 'Available',
      is_featured: true,
    });
    setShowRoomForm(true);
  };

  const openEditRoom = (r: Room) => {
    setEditingRoom(r);
    setRoomForm({
      room_number: r.room_number,
      name: r.name,
      category: r.category,
      description: r.description,
      price_per_night: String(r.price_per_night),
      max_guests: String(r.max_guests),
      bed_type: r.bed_type,
      room_size_sqm: String(r.room_size_sqm || ''),
      facilities: r.facilities,
      image_path: r.image_path,
      status: r.status,
      is_featured: r.is_featured === 1,
    });
    setShowRoomForm(true);
  };

  const saveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingRoom ? `/api/admin/rooms/${editingRoom.id}` : '/api/admin/rooms';
    const method = editingRoom ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...roomForm,
        price_per_night: Number(roomForm.price_per_night),
        max_guests: Number(roomForm.max_guests),
        room_size_sqm: roomForm.room_size_sqm ? Number(roomForm.room_size_sqm) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      flash('error', data.error || 'Could not save room.');
    } else {
      flash('success', editingRoom ? 'Room updated.' : 'Room added.');
      setShowRoomForm(false);
      loadTab('rooms');
      onDataChanged();
    }
  };

  const deleteRoom = async (id: number) => {
    const res = await fetch(`/api/admin/rooms/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      flash('error', data.error);
    } else {
      flash('success', 'Room deleted.');
      loadTab('rooms');
      onDataChanged();
    }
  };

  const updateBookingStatus = async (id: number, booking_status: string) => {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_status }),
    });
    if (res.ok) {
      flash('success', `Booking marked as ${booking_status}.`);
      loadTab('bookings');
      onDataChanged();
    }
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payForm,
        booking_id: Number(payForm.booking_id),
        amount: Number(payForm.amount),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      flash('error', data.error || 'Payment could not be recorded.');
    } else {
      flash('success', 'Payment recorded and audit history updated.');
      setPayForm({
        booking_id: '',
        amount: '',
        payment_method: 'Cash',
        payment_status: 'Paid',
        transaction_reference: '',
        notes: '',
      });
      loadTab('payments');
    }
  };

  const updatePaymentStatus = async (paymentId: number, payment_status: string) => {
    const res = await fetch(`/api/admin/payments/${paymentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status }),
    });
    const data = await res.json();
    if (!res.ok) {
      flash('error', data.error || 'Could not update payment.');
    } else {
      flash('success', `Payment marked ${payment_status}.`);
      loadTab('payments');
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'rooms', label: 'Rooms', icon: <BedDouble className="w-4 h-4" /> },
    { id: 'bookings', label: 'Bookings', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'guests', label: 'Guests', icon: <Users className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'inquiries', label: 'Inquiries', icon: <Mail className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const filteredBookings =
    bookingFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.booking_status === bookingFilter);

  return (
    <div className="min-h-screen flex bg-[#F4F5F4] text-[#1C201E]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#113224] text-[#FAF8F3] hidden lg:flex flex-col justify-between p-4 shrink-0 no-print">
        <div>
          <div className="px-2 py-3 mb-4 border-b border-white/10">
            <div className="font-display text-lg font-bold tracking-wider">TABLI HOTEL</div>
            <div className="text-xs text-white/60">Administration</div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setNotice(null);
                  setTab(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#C59B38]/20 text-white font-medium'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-white/80 hover:text-white cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" /> View Public Website
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-[#E5C167] hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-black/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#5C6660]">TABLI HOTEL Admin /</span>
            <h1 className="font-display text-xl font-semibold text-[#113224] capitalize">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-[#5C6660]">
              Signed in as <strong className="text-[#1C201E]">{adminUser.full_name}</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="lg:hidden px-2.5 py-1 border border-black/15 rounded cursor-pointer"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden px-2.5 py-1 bg-[#113224] text-white rounded cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Mobile Admin Tab Strip */}
        <div className="lg:hidden bg-white border-b border-black/10 px-4 py-2 flex gap-2 overflow-x-auto no-print">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs rounded whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'bg-[#113224] text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="p-6 flex-1 overflow-y-auto">
          {notice && (
            <div
              className={`mb-5 p-3.5 rounded-md text-xs flex justify-between items-center ${
                notice.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border border-red-200 text-red-900'
              }`}
            >
              <span>{notice.text}</span>
              <button type="button" onClick={() => setNotice(null)} className="font-bold ml-4 cursor-pointer">
                &times;
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && dashboard && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660] mb-1">Total Rooms</div>
                  <div className="text-2xl font-bold tabular-nums">{dashboard.rooms.total}</div>
                  <div className="text-xs text-[#5C6660] mt-1">
                    <span className="text-emerald-700">{dashboard.rooms.available} Available</span> &middot;{' '}
                    <span>{dashboard.rooms.occupied} Occupied</span>
                  </div>
                </div>
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660] mb-1">Total Bookings</div>
                  <div className="text-2xl font-bold tabular-nums">{dashboard.bookings.total}</div>
                  <div className="text-xs text-[#5C6660] mt-1">
                    {dashboard.bookings.pending} Pending &middot; {dashboard.bookings.confirmed} Confirmed &middot;{' '}
                    {dashboard.bookings.cancelled} Cancelled
                  </div>
                </div>
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660] mb-1">Registered Guests</div>
                  <div className="text-2xl font-bold tabular-nums">{dashboard.guests.total}</div>
                  <div className="text-xs text-[#5C6660] mt-1">Unique guest profiles</div>
                </div>
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660] mb-1">Paid Revenue</div>
                  <div className="text-xl font-bold text-emerald-700 tabular-nums">
                    {formatETB(dashboard.payments.paid)}
                  </div>
                  <div className="text-xs text-[#5C6660] mt-1 tabular-nums">
                    Pending: {formatETB(dashboard.payments.pending)} &middot; Refunded:{' '}
                    {formatETB(dashboard.payments.refunded)}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
                <div className="px-5 py-3.5 border-b border-black/10 flex justify-between items-center">
                  <h2 className="font-medium text-sm">Recent Reservations</h2>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="text-xs font-medium text-[#113224] hover:underline cursor-pointer"
                  >
                    Manage Bookings &rarr;
                  </button>
                </div>
                {dashboard.recentBookings.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#5C6660]">No reservations submitted yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">Reference</th>
                          <th className="px-4 py-2.5 font-medium">Guest</th>
                          <th className="px-4 py-2.5 font-medium">Room</th>
                          <th className="px-4 py-2.5 font-medium">Stay Dates</th>
                          <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                          <th className="px-4 py-2.5 font-medium">Status</th>
                          <th className="px-4 py-2.5 font-medium">Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5">
                        {dashboard.recentBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2.5 font-medium tabular-nums">{b.booking_reference}</td>
                            <td className="px-4 py-2.5">{b.full_name}</td>
                            <td className="px-4 py-2.5">{b.room_name}</td>
                            <td className="px-4 py-2.5 tabular-nums">
                              {b.check_in} &rarr; {b.check_out}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{formatETB(b.total_amount)}</td>
                            <td className="px-4 py-2.5">{b.booking_status}</td>
                            <td className="px-4 py-2.5">{b.payment_status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ROOMS */}
          {tab === 'rooms' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-xs text-[#5C6660]">
                  Add, update, or remove room categories and nightly ETB pricing.
                </p>
                <button
                  type="button"
                  onClick={openNewRoom}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#113224] text-white text-xs font-medium rounded cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Room
                </button>
              </div>

              {showRoomForm && (
                <form onSubmit={saveRoom} className="bg-white border border-black/10 rounded-lg p-6 space-y-4">
                  <h3 className="font-display text-lg font-semibold">
                    {editingRoom ? `Edit Room ${editingRoom.room_number}` : 'Add New Room'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block font-medium mb-1">Room Number *</label>
                      <input
                        type="text"
                        required
                        value={roomForm.room_number}
                        onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-medium mb-1">Room Name *</label>
                      <input
                        type="text"
                        required
                        value={roomForm.name}
                        onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Category *</label>
                      <input
                        type="text"
                        required
                        value={roomForm.category}
                        onChange={(e) => setRoomForm({ ...roomForm, category: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Rate / Night (ETB) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        value={roomForm.price_per_night}
                        onChange={(e) => setRoomForm({ ...roomForm, price_per_night: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Max Guests *</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        required
                        value={roomForm.max_guests}
                        onChange={(e) => setRoomForm({ ...roomForm, max_guests: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Bed Type</label>
                      <input
                        type="text"
                        value={roomForm.bed_type}
                        onChange={(e) => setRoomForm({ ...roomForm, bed_type: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Status</label>
                      <select
                        value={roomForm.status}
                        onChange={(e) =>
                          setRoomForm({
                            ...roomForm,
                            status: e.target.value as 'Available' | 'Occupied' | 'Maintenance',
                          })
                        }
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      >
                        <option value="Available">Available</option>
                        <option value="Occupied">Occupied</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Upload Room Photo</label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFileUpload(file, (p) => setRoomForm((f) => ({ ...f, image_path: p })));
                        }}
                        className="w-full text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block font-medium mb-1">Facilities (comma-separated)</label>
                      <input
                        type="text"
                        value={roomForm.facilities}
                        onChange={(e) => setRoomForm({ ...roomForm, facilities: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block font-medium mb-1">Description *</label>
                      <textarea
                        rows={3}
                        required
                        value={roomForm.description}
                        onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="feat"
                        checked={roomForm.is_featured}
                        onChange={(e) => setRoomForm({ ...roomForm, is_featured: e.target.checked })}
                      />
                      <label htmlFor="feat">Feature on Homepage</label>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-2 bg-[#113224] text-white text-xs rounded cursor-pointer">
                      Save Room
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRoomForm(false)}
                      className="px-4 py-2 border border-black/20 text-xs rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Room #</th>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium text-right">Nightly Rate</th>
                        <th className="px-4 py-3 font-medium text-right">Max Guests</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {rooms.map((r) => (
                        <tr key={r.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium tabular-nums">{r.room_number}</td>
                          <td className="px-4 py-3">{r.name}</td>
                          <td className="px-4 py-3">{r.category}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{formatETB(r.price_per_night)}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{r.max_guests}</td>
                          <td className="px-4 py-3 font-medium">{r.status}</td>
                          <td className="px-4 py-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditRoom(r)}
                              className="px-2.5 py-1 border border-black/20 rounded hover:border-black cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteRoom(r.id)}
                              className="px-2.5 py-1 border border-red-200 text-red-700 rounded hover:bg-red-50 cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* BOOKINGS */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`px-3 py-1.5 text-xs rounded cursor-pointer ${
                      bookingFilter === st ? 'bg-[#113224] text-white' : 'bg-white border border-black/10'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Reference</th>
                        <th className="px-4 py-3 font-medium">Guest</th>
                        <th className="px-4 py-3 font-medium">Room</th>
                        <th className="px-4 py-3 font-medium">Dates</th>
                        <th className="px-4 py-3 font-medium text-right">Total</th>
                        <th className="px-4 py-3 font-medium">Payment</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-[#5C6660]">
                            No bookings found.
                          </td>
                        </tr>
                      ) : (
                        filteredBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium tabular-nums">{b.booking_reference}</td>
                            <td className="px-4 py-3">
                              <div>{b.full_name}</div>
                              <div className="text-[#5C6660] tabular-nums">{b.phone}</div>
                            </td>
                            <td className="px-4 py-3">
                              {b.room_name} (#{b.room_number})
                            </td>
                            <td className="px-4 py-3 tabular-nums">
                              {b.check_in} &rarr; {b.check_out} ({b.nights}n)
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums font-medium">
                              {formatETB(b.total_amount)}
                            </td>
                            <td className="px-4 py-3">{b.payment_status}</td>
                            <td className="px-4 py-3">
                              <select
                                value={b.booking_status}
                                onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                                className="px-2 py-1 border border-black/20 rounded bg-white"
                              >
                                {['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'].map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* GUESTS */}
          {tab === 'guests' && (
            <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Guest Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Phone</th>
                      <th className="px-4 py-3 font-medium text-right">Bookings</th>
                      <th className="px-4 py-3 font-medium text-right">Total Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {guests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-[#5C6660]">
                          No registered guests yet.
                        </td>
                      </tr>
                    ) : (
                      guests.map((g) => (
                        <tr key={g.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium">{g.full_name}</td>
                          <td className="px-4 py-3">{g.email}</td>
                          <td className="px-4 py-3 tabular-nums">{g.phone}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{g.total_bookings}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{formatETB(g.total_value)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAYMENTS */}
          {tab === 'payments' && paymentsData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660]">Actual Revenue (Paid Only)</div>
                  <div className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                    {formatETB(paymentsData.totals.paid)}
                  </div>
                </div>
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660]">Pending Payments</div>
                  <div className="text-xl font-bold text-amber-700 tabular-nums mt-1">
                    {formatETB(paymentsData.totals.pending)}
                  </div>
                </div>
                <div className="bg-white border border-black/10 rounded-lg p-4">
                  <div className="text-xs text-[#5C6660]">Refunded Amount</div>
                  <div className="text-xl font-bold text-red-700 tabular-nums mt-1">
                    {formatETB(paymentsData.totals.refunded)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={submitPayment}
                  className="lg:col-span-4 bg-white border border-black/10 rounded-lg p-5 space-y-3 text-xs h-fit"
                >
                  <h3 className="font-semibold text-sm">Record Payment</h3>
                  <div>
                    <label className="block font-medium mb-1">Booking *</label>
                    <select
                      required
                      value={payForm.booking_id}
                      onChange={(e) => setPayForm({ ...payForm, booking_id: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    >
                      <option value="">Select booking...</option>
                      {bookings
                        .filter((b) => b.booking_status !== 'Cancelled')
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.booking_reference} - {b.full_name} ({formatETB(b.total_amount)})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Amount (ETB) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={payForm.amount}
                      onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Method *</label>
                    <select
                      value={payForm.payment_method}
                      onChange={(e) =>
                        setPayForm({
                          ...payForm,
                          payment_method: e.target.value as 'Cash' | 'Bank Transfer' | 'Mobile Money',
                        })
                      }
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Mobile Money">Mobile Money</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Status</label>
                    <select
                      value={payForm.payment_status}
                      onChange={(e) =>
                        setPayForm({ ...payForm, payment_status: e.target.value as 'Pending' | 'Paid' })
                      }
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Reference</label>
                    <input
                      type="text"
                      value={payForm.transaction_reference}
                      onChange={(e) => setPayForm({ ...payForm, transaction_reference: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-[#113224] text-white font-medium rounded cursor-pointer"
                  >
                    Save Payment
                  </button>
                </form>

                <div className="lg:col-span-8 space-y-5">
                  <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-black/10 text-xs font-semibold">
                      Payment Transactions
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-black/10 text-[#5C6660]">
                          <tr>
                            <th className="px-3 py-2">Ref</th>
                            <th className="px-3 py-2">Guest</th>
                            <th className="px-3 py-2">Method</th>
                            <th className="px-3 py-2 text-right">Amount</th>
                            <th className="px-3 py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {paymentsData.payments.map((p) => (
                            <tr key={p.id}>
                              <td className="px-3 py-2.5 tabular-nums font-medium">{p.booking_reference}</td>
                              <td className="px-3 py-2.5">{p.full_name}</td>
                              <td className="px-3 py-2.5">{p.payment_method}</td>
                              <td className="px-3 py-2.5 text-right tabular-nums">{formatETB(p.amount)}</td>
                              <td className="px-3 py-2.5">
                                <select
                                  value={p.payment_status}
                                  onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                                  className="px-2 py-1 border border-black/15 rounded bg-white"
                                >
                                  {['Pending', 'Paid', 'Refunded'].map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-black/10 text-xs font-semibold">
                      Payment Audit History
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-black/10 text-[#5C6660]">
                          <tr>
                            <th className="px-3 py-2">Date</th>
                            <th className="px-3 py-2">Ref</th>
                            <th className="px-3 py-2">Action</th>
                            <th className="px-3 py-2">Transition</th>
                            <th className="px-3 py-2 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {paymentsData.history.map((h) => (
                            <tr key={h.id}>
                              <td className="px-3 py-2 tabular-nums">{h.created_at.slice(0, 16)}</td>
                              <td className="px-3 py-2 tabular-nums">{h.booking_reference}</td>
                              <td className="px-3 py-2">{h.action}</td>
                              <td className="px-3 py-2">
                                {h.previous_status || '—'} &rarr; {h.new_status}
                              </td>
                              <td className="px-3 py-2 text-right tabular-nums">{formatETB(h.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Guest</th>
                      <th className="px-4 py-3 font-medium">Rating</th>
                      <th className="px-4 py-3 font-medium">Message</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {reviews.map((rv) => (
                      <tr key={rv.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium">{rv.guest_name}</div>
                          {rv.guest_origin && <div className="text-[#5C6660]">{rv.guest_origin}</div>}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{rv.rating} / 5</td>
                        <td className="px-4 py-3 max-w-md">{rv.message}</td>
                        <td className="px-4 py-3 font-medium">{rv.status}</td>
                        <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rv.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Approved' }),
                              });
                              loadTab('reviews');
                              onDataChanged();
                            }}
                            className="px-2 py-1 border border-emerald-300 text-emerald-800 rounded cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rv.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected' }),
                              });
                              loadTab('reviews');
                              onDataChanged();
                            }}
                            className="px-2 py-1 border border-amber-300 text-amber-800 rounded cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rv.id}`, { method: 'DELETE' });
                              loadTab('reviews');
                              onDataChanged();
                            }}
                            className="px-2 py-1 border border-red-200 text-red-700 rounded cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GALLERY */}
          {tab === 'gallery' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/gallery', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(galleryForm),
                  });
                  if (res.ok) {
                    flash('success', 'Photo added to gallery.');
                    setGalleryForm({ ...galleryForm, title: '', caption: '' });
                    loadTab('gallery');
                    onDataChanged();
                  }
                }}
                className="lg:col-span-4 bg-white border border-black/10 rounded-lg p-5 space-y-3 text-xs h-fit"
              >
                <h3 className="font-semibold text-sm">Add Gallery Photo</h3>
                <div>
                  <label className="block font-medium mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select
                    value={galleryForm.category}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  >
                    {['Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Caption</label>
                  <input
                    type="text"
                    value={galleryForm.caption}
                    onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Upload Photo *</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageFileUpload(file, (p) => setGalleryForm((f) => ({ ...f, image_path: p })));
                    }}
                    className="w-full text-xs"
                  />
                </div>
                <button type="submit" className="w-full py-2 bg-[#113224] text-white rounded cursor-pointer">
                  Save to Gallery
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {gallery.map((g) => (
                  <div key={g.id} className="bg-white border border-black/10 rounded-lg overflow-hidden">
                    <ImageWithFallback
                      src={g.image_path}
                      alt={g.title}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="p-3 flex justify-between items-center text-xs">
                      <div>
                        <div className="text-[#A67E22]">{g.category}</div>
                        <div className="font-medium">{g.title}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                          loadTab('gallery');
                          onDataChanged();
                        }}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                        aria-label="Delete photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INQUIRIES */}
          {tab === 'inquiries' && (
            <div className="bg-white border border-black/10 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 border-b border-black/10 text-[#5C6660]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Sender</th>
                      <th className="px-4 py-3 font-medium">Subject & Message</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {inquiries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-[#5C6660]">
                          No customer inquiries yet.
                        </td>
                      </tr>
                    ) : (
                      inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td className="px-4 py-3 tabular-nums">{inq.created_at.slice(0, 10)}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{inq.full_name}</div>
                            <div className="text-[#5C6660]">{inq.email}</div>
                            {inq.phone && <div className="text-[#5C6660] tabular-nums">{inq.phone}</div>}
                          </td>
                          <td className="px-4 py-3 max-w-md">
                            <div className="font-medium">{inq.subject}</div>
                            <div className="text-[#5C6660]">{inq.message}</div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={inq.status}
                              onChange={async (e) => {
                                await fetch(`/api/admin/inquiries/${inq.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                loadTab('inquiries');
                              }}
                              className="px-2 py-1 border border-black/15 rounded bg-white"
                            >
                              {['Unread', 'Read', 'Responded'].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-5">
              <div className="bg-white border border-black/10 rounded-lg p-4 flex flex-wrap items-end gap-4 text-xs no-print">
                <div>
                  <label className="block font-medium mb-1">From Date</label>
                  <input
                    type="date"
                    value={reportFrom}
                    onChange={(e) => setReportFrom(e.target.value)}
                    className="px-3 py-1.5 border border-black/15 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">To Date</label>
                  <input
                    type="date"
                    value={reportTo}
                    onChange={(e) => setReportTo(e.target.value)}
                    className="px-3 py-1.5 border border-black/15 rounded"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => loadTab('reports')}
                  className="px-4 py-1.5 bg-[#113224] text-white rounded cursor-pointer"
                >
                  Generate Report
                </button>
                <button
                  type="button"
                  onClick={() => {
                    let triggered = false;
                    const onBefore = () => { triggered = true; };
                    window.addEventListener('beforeprint', onBefore, { once: true });
                    try { window.print(); } catch {}
                    window.setTimeout(() => {
                      window.removeEventListener('beforeprint', onBefore);
                      if (!triggered) {
                        flash('error', 'The embedded preview frame blocks printer access. Open the app in a full browser tab to print directly to your printer.');
                      }
                    }, 300);
                  }}
                  className="ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 border border-black/20 rounded cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Report
                </button>
              </div>

              {reportData && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-black/10 rounded-lg p-4">
                      <div className="text-xs text-[#5C6660]">Bookings Created</div>
                      <div className="text-2xl font-bold tabular-nums">{reportData.summary.total_bookings}</div>
                    </div>
                    <div className="bg-white border border-black/10 rounded-lg p-4">
                      <div className="text-xs text-[#5C6660]">Nights Reserved</div>
                      <div className="text-2xl font-bold tabular-nums">{reportData.summary.booked_nights}</div>
                    </div>
                    <div className="bg-white border border-black/10 rounded-lg p-4">
                      <div className="text-xs text-[#5C6660]">Paid Revenue</div>
                      <div className="text-xl font-bold text-emerald-700 tabular-nums">
                        {formatETB(reportData.summary.paid_revenue)}
                      </div>
                    </div>
                    <div className="bg-white border border-black/10 rounded-lg p-4 text-xs">
                      <div className="text-[#5C6660] mb-1">Pending & Refunded</div>
                      <div className="tabular-nums">Pending: {formatETB(reportData.summary.pending_amount)}</div>
                      <div className="tabular-nums text-red-700">
                        Refunded: {formatETB(reportData.summary.refunded_amount)}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-black/10 rounded-lg p-5">
                    <h3 className="font-semibold text-sm mb-3">Paid Revenue by Payment Method</h3>
                    {reportData.byMethod.length === 0 ? (
                      <p className="text-xs text-[#5C6660]">No paid transactions recorded in this date range.</p>
                    ) : (
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-black/10 text-[#5C6660]">
                          <tr>
                            <th className="py-2">Method</th>
                            <th className="py-2 text-right">Transactions</th>
                            <th className="py-2 text-right">Total Paid (ETB)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {reportData.byMethod.map((m) => (
                            <tr key={m.payment_method}>
                              <td className="py-2">{m.payment_method}</td>
                              <td className="py-2 text-right tabular-nums">{m.tx_count}</td>
                              <td className="py-2 text-right tabular-nums font-medium">
                                {formatETB(m.total_amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && settings && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(settings),
                  });
                  if (res.ok) {
                    flash('success', 'Hotel settings saved.');
                    onDataChanged();
                  }
                }}
                className="lg:col-span-7 bg-white border border-black/10 rounded-lg p-6 space-y-4 text-xs"
              >
                <h3 className="font-semibold text-sm">Hotel Information & Official Channels</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium mb-1">Hotel Name</label>
                    <input
                      type="text"
                      value={settings.hotel_name}
                      onChange={(e) => setSettings({ ...settings, hotel_name: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Map Plus Code</label>
                    <input
                      type="text"
                      value={settings.plus_code}
                      onChange={(e) => setSettings({ ...settings, plus_code: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium mb-1">Address</label>
                    <input
                      type="text"
                      value={settings.location_address}
                      onChange={(e) => setSettings({ ...settings, location_address: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Official Phone</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Official Email</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={settings.whatsapp_number}
                      onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                      placeholder="+251..."
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-medium mb-1">Check-in</label>
                      <input
                        type="text"
                        value={settings.check_in_time}
                        onChange={(e) => setSettings({ ...settings, check_in_time: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Check-out</label>
                      <input
                        type="text"
                        value={settings.check_out_time}
                        onChange={(e) => setSettings({ ...settings, check_out_time: e.target.value })}
                        className="w-full px-3 py-2 border border-black/15 rounded"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Facebook URL</label>
                    <input
                      type="url"
                      value={settings.facebook_url}
                      onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={settings.instagram_url}
                      onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                      className="w-full px-3 py-2 border border-black/15 rounded"
                    />
                  </div>
                </div>
                <button type="submit" className="px-5 py-2 bg-[#113224] text-white rounded cursor-pointer">
                  Save Settings
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (passForm.new_password !== passForm.confirm_password) {
                    flash('error', 'New password and confirmation do not match.');
                    return;
                  }
                  const res = await fetch('/api/admin/password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(passForm),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    flash('error', data.error || 'Could not update password.');
                  } else {
                    flash('success', 'Administrator password updated.');
                    setPassForm({ current_password: '', new_password: '', confirm_password: '' });
                  }
                }}
                className="lg:col-span-5 bg-white border border-black/10 rounded-lg p-6 space-y-3 text-xs h-fit"
              >
                <h3 className="font-semibold text-sm">Change Administrator Password</h3>
                <div>
                  <label className="block font-medium mb-1">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={passForm.current_password}
                    onChange={(e) => setPassForm({ ...passForm, current_password: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">New Password (min 8 chars) *</label>
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={passForm.new_password}
                    onChange={(e) => setPassForm({ ...passForm, new_password: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={passForm.confirm_password}
                    onChange={(e) => setPassForm({ ...passForm, confirm_password: e.target.value })}
                    className="w-full px-3 py-2 border border-black/15 rounded"
                  />
                </div>
                <button type="submit" className="px-5 py-2 border border-black/25 rounded font-medium cursor-pointer">
                  Update Password
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
