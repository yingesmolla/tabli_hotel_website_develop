import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Printer, Search, X } from 'lucide-react';
import { BookingConfirmation, HotelSettings, PageRoute, Room } from '../types';
import { formatETB } from './PublicPages';

interface BookingPageProps {
  rooms: Room[];
  settings: HotelSettings;
  initialRoomId?: number;
  initialCheckIn?: string;
  initialCheckOut?: string;
  onSuccess: (confirmation: BookingConfirmation) => void;
}

export function BookingPage({
  rooms,
  settings,
  initialRoomId,
  initialCheckIn,
  initialCheckOut,
  onSuccess,
}: BookingPageProps) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const bookableRooms = rooms.filter((r) => r.status !== 'Maintenance');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roomId, setRoomId] = useState<number>(initialRoomId || bookableRooms[0]?.id || 0);
  const [checkIn, setCheckIn] = useState(initialCheckIn || today);
  const [checkOut, setCheckOut] = useState(initialCheckOut || tomorrow);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Mobile Money'>('Cash');
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedRoom = bookableRooms.find((r) => r.id === Number(roomId));

  const calculation = useMemo(() => {
    if (!selectedRoom || !checkIn || !checkOut) return null;
    const cin = new Date(checkIn + 'T00:00:00');
    const cout = new Date(checkOut + 'T00:00:00');
    if (isNaN(cin.getTime()) || isNaN(cout.getTime()) || cout <= cin) return null;
    const nights = Math.round((cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24));
    return {
      nights,
      total: nights * selectedRoom.price_per_night,
    };
  }, [selectedRoom, checkIn, checkOut]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          room_id: roomId,
          check_in: checkIn,
          check_out: checkOut,
          adults,
          children,
          payment_method: paymentMethod,
          special_requests: specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete reservation.');
      } else {
        onSuccess(data.booking);
      }
    } catch {
      setError('Network error while submitting reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-8">
        <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
          Online Reservation
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#113224] mb-2">
          Reserve Your Stay at TABLI HOTEL
        </h1>
        <p className="text-sm text-[#5C6660] mb-6">
          Availability is checked live against existing reservations to prevent double-bookings.
        </p>

        {error && (
          <div className="mb-5 p-4 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-[#113224]/12 rounded-lg p-6 lg:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Guest Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Select Room *</label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(Number(e.target.value))}
                required
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              >
                {bookableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({formatETB(r.price_per_night)}/night · Max {r.max_guests})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Check-in Date *</label>
              <input
                type="date"
                required
                min={today}
                value={checkIn}
                onChange={(e) => {
                  const val = e.target.value;
                  setCheckIn(val);
                  if (val && checkOut <= val) {
                    const next = new Date(val + 'T00:00:00');
                    next.setDate(next.getDate() + 1);
                    setCheckOut(next.toISOString().split('T')[0]);
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Check-out Date *</label>
              <input
                type="date"
                required
                min={checkIn || today}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Adults *</label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Children</label>
              <input
                type="number"
                min={0}
                max={6}
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Preferred Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as 'Cash' | 'Bank Transfer' | 'Mobile Money')}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              >
                <option value="Cash">Cash at Hotel Reception</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
              </select>
              <p className="text-xs text-[#5C6660] mt-1">
                Online card processing is only enabled when a live payment gateway is integrated. Payment is settled via cash, bank transfer, or mobile money.
              </p>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Special Requests</label>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Estimated arrival time, extra pillows, dietary notes..."
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting || !calculation}
                className="px-8 py-3 bg-[#113224] hover:bg-[#1B4332] disabled:opacity-50 text-white text-sm font-medium rounded transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Reservation'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="lg:col-span-4">
        <div className="bg-white border border-[#113224]/12 rounded-lg p-6 sticky top-24">
          <h2 className="font-display text-2xl font-semibold text-[#113224] mb-4">Stay Summary</h2>
          {selectedRoom && calculation ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C6660]">Room</span>
                <strong className="text-[#1C201E]">{selectedRoom.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6660]">Duration</span>
                <strong className="tabular-nums">
                  {calculation.nights} {calculation.nights === 1 ? 'Night' : 'Nights'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6660]">Rate per night</span>
                <span className="tabular-nums">{formatETB(selectedRoom.price_per_night)}</span>
              </div>
              <div className="pt-3 border-t border-[#113224]/10 flex justify-between items-baseline">
                <span className="font-medium text-[#1C201E]">Estimated Total</span>
                <strong className="text-xl text-[#113224] tabular-nums">{formatETB(calculation.total)}</strong>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5C6660]">Select valid dates and a room to calculate your stay total.</p>
          )}
          <div className="mt-6 pt-4 border-t border-[#113224]/10 text-xs text-[#5C6660] space-y-1">
            <div>
              <strong>Check-in:</strong> {settings.check_in_time}
            </div>
            <div>
              <strong>Check-out:</strong> {settings.check_out_time}
            </div>
            <div>
              <strong>Currency:</strong> Ethiopian Birr ({settings.currency_code})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookingConfirmationPage({
  initialConfirmation,
  autoPrint = false,
  settings,
  onNavigate,
}: {
  initialConfirmation: BookingConfirmation | null;
  autoPrint?: boolean;
  settings: HotelSettings;
  onNavigate: (route: PageRoute) => void;
}) {
  const [searchRef, setSearchRef] = useState(initialConfirmation?.booking_reference || '');
  const [booking, setBooking] = useState<BookingConfirmation | null>(initialConfirmation);
  const [error, setError] = useState('');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialConfirmation) {
      setBooking(initialConfirmation);
      setSearchRef(initialConfirmation.booking_reference);
    }
  }, [initialConfirmation]);

  useEffect(() => {
    if (autoPrint && booking) {
      const timer = window.setTimeout(() => {
        try {
          window.print();
        } catch {
          setShowPrintPreview(true);
        }
      }, 300);
      return () => window.clearTimeout(timer);
    }
  }, [autoPrint, booking]);

  const handlePrintConfirmation = () => {
    if (!booking) return;
    let printTriggered = false;
    const onBeforePrint = () => {
      printTriggered = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });
    try {
      window.print();
    } catch {
      // Blocked inside sandboxed iframe
    }
    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!printTriggered) {
        setShowPrintPreview(true);
      }
    }, 300);
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRef.trim()) return;
    setLoading(true);
    setError('');
    setShowPrintPreview(false);
    try {
      const res = await fetch(`/api/bookings/lookup?ref=${encodeURIComponent(searchRef.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setBooking(null);
        setError(data.error || 'Booking not found.');
      } else {
        setBooking(data.booking);
      }
    } catch {
      setError('Unable to look up reservation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-14">
      <form onSubmit={handleLookup} className="bg-white border border-[#113224]/12 rounded-lg p-4 mb-8 flex gap-3 no-print">
        <input
          type="text"
          value={searchRef}
          onChange={(e) => setSearchRef(e.target.value)}
          placeholder="Enter Booking Reference (e.g. TBL-20261211-A1B2)"
          className="flex-1 px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded whitespace-nowrap cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Searching...' : 'Find Booking'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900 mb-6 no-print">
          {error}
        </div>
      )}

      {booking ? (
        <div className="bg-white border border-[#113224]/15 rounded-lg p-6 sm:p-10">
          <div className="flex flex-wrap justify-between items-start gap-4 pb-6 border-b border-[#113224]/10">
            <div>
              <div className="text-xs text-[#5C6660] mb-1">
                {settings.hotel_name} &middot; {settings.location_address}
              </div>
              <h1 className="font-display text-3xl font-semibold text-[#113224]">Booking Confirmation</h1>
              <div className="text-sm text-[#5C6660] mt-1">
                Reference:{' '}
                <strong className="text-[#1C201E] tabular-nums">{booking.booking_reference}</strong>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handlePrintConfirmation}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#113224]/30 text-xs font-medium rounded hover:border-[#113224] whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Confirmation
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="px-4 py-2 bg-[#113224] text-white text-xs font-medium rounded whitespace-nowrap cursor-pointer"
              >
                Explore Rooms
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-[#113224]/10 text-sm">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#5C6660] mb-2">Guest Information</div>
              <div className="font-semibold text-[#1C201E]">{booking.full_name}</div>
              <div className="text-[#5C6660]">{booking.email}</div>
              <div className="text-[#5C6660] tabular-nums">{booking.phone}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-[#5C6660] mb-2">Reservation Status</div>
              <div>
                <strong>Booking Status:</strong> {booking.booking_status}
              </div>
              <div>
                <strong>Payment Status:</strong> {booking.payment_status}
              </div>
              <div>
                <strong>Occupancy:</strong> {booking.adults} Adult(s), {booking.children} Child(ren)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-[#113224]/10 text-sm">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#5C6660] mb-2">Accommodation</div>
              <div className="font-semibold text-[#1C201E]">
                {booking.room_name} (Room {booking.room_number})
              </div>
              <div className="text-[#5C6660] tabular-nums">
                {booking.category} &middot; {formatETB(booking.price_per_night)} / night
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-[#5C6660] mb-2">Stay Dates</div>
              <div className="tabular-nums">
                <strong>Check-in:</strong> {booking.check_in} (from {settings.check_in_time})
              </div>
              <div className="tabular-nums">
                <strong>Check-out:</strong> {booking.check_out} (until {settings.check_out_time})
              </div>
              <div className="tabular-nums">
                <strong>Duration:</strong> {booking.nights} Night(s)
              </div>
            </div>
          </div>

          {booking.special_requests && (
            <div className="py-4 border-b border-[#113224]/10 text-sm">
              <div className="text-xs uppercase tracking-wider text-[#5C6660] mb-1">Special Requests</div>
              <p className="text-[#4A544E]">{booking.special_requests}</p>
            </div>
          )}

          <div className="pt-6 flex justify-between items-center">
            <span className="text-base font-medium text-[#1C201E]">Total Stay Amount</span>
            <span className="text-2xl font-bold text-[#113224] tabular-nums">
              {formatETB(booking.total_amount)}
            </span>
          </div>
        </div>
      ) : (
        !error && (
          <div className="text-center py-12 text-sm text-[#5C6660]">
            Enter your booking reference above to retrieve or print your confirmation.
          </div>
        )
      )}

      {showPrintPreview && booking && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 no-print"
          onClick={() => setShowPrintPreview(false)}
        >
          <div
            className="bg-[#F4F5F4] rounded-lg max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-black/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display font-semibold text-base text-[#113224]">Print Preview</div>
                <div className="text-xs text-[#5C6660]">
                  The embedded preview blocks direct printer access. Open in a browser tab to print to your printer.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/?ref=${encodeURIComponent(booking.booking_reference)}&print=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-xs font-medium rounded whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Printer Dialog in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setShowPrintPreview(false)}
                  aria-label="Close print preview"
                  className="p-1.5 text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="bg-white border border-black/15 rounded p-8 max-w-2xl mx-auto text-sm space-y-5 shadow-sm">
                <div className="flex justify-between items-start border-b border-black/10 pb-4">
                  <div>
                    <div className="text-xs text-[#5C6660] uppercase tracking-wider">{settings.hotel_name}</div>
                    <h2 className="font-display text-2xl font-bold text-[#113224]">Booking Confirmation</h2>
                    <div className="text-xs text-[#5C6660] mt-1">{settings.location_address}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#5C6660]">Reference</div>
                    <div className="font-bold text-[#113224] tabular-nums">{booking.booking_reference}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 border-b border-black/10 pb-4">
                  <div>
                    <div className="text-xs uppercase text-[#5C6660] mb-1">Guest</div>
                    <div className="font-semibold">{booking.full_name}</div>
                    <div className="text-xs text-[#5C6660]">{booking.email}</div>
                    <div className="text-xs text-[#5C6660] tabular-nums">{booking.phone}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-[#5C6660] mb-1">Status</div>
                    <div>Booking: <strong>{booking.booking_status}</strong></div>
                    <div>Payment: <strong>{booking.payment_status}</strong></div>
                    <div>Guests: {booking.adults} Adult(s), {booking.children} Child(ren)</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 border-b border-black/10 pb-4">
                  <div>
                    <div className="text-xs uppercase text-[#5C6660] mb-1">Room</div>
                    <div className="font-semibold">{booking.room_name} (Room {booking.room_number})</div>
                    <div className="text-xs text-[#5C6660] tabular-nums">{formatETB(booking.price_per_night)} / night</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-[#5C6660] mb-1">Dates</div>
                    <div className="tabular-nums">Check-in: {booking.check_in} ({settings.check_in_time})</div>
                    <div className="tabular-nums">Check-out: {booking.check_out} ({settings.check_out_time})</div>
                    <div className="tabular-nums">Nights: {booking.nights}</div>
                  </div>
                </div>

                {booking.special_requests && (
                  <div className="border-b border-black/10 pb-4">
                    <div className="text-xs uppercase text-[#5C6660] mb-1">Special Requests</div>
                    <p className="text-xs text-[#4A544E]">{booking.special_requests}</p>
                  </div>
                )}

                <div className="flex justify-between items-center pt-1">
                  <span className="font-medium">Total Amount</span>
                  <span className="text-xl font-bold text-[#113224] tabular-nums">{formatETB(booking.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
