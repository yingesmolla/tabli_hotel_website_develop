import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Coffee,
  MapPin,
  ShieldCheck,
  Star,
  Utensils,
  Wifi,
  Clock,
  Car,
  X,
} from 'lucide-react';
import { GalleryItem, HotelSettings, PageRoute, Review, Room } from '../types';
import { ImageWithFallback } from './ImageWithFallback';

export function formatETB(value: number): string {
  return `ETB ${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface HomeProps {
  settings: HotelSettings;
  rooms: Room[];
  gallery: GalleryItem[];
  reviews: Review[];
  onNavigate: (route: PageRoute, params?: { roomId?: number; checkIn?: string; checkOut?: string; guests?: number }) => void;
}

export function HomePage({ settings, rooms, gallery, reviews, onNavigate }: HomeProps) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [guests, setGuests] = useState(2);

  const featuredRooms = rooms.filter((r) => r.is_featured === 1).slice(0, 3);
  const displayRooms = featuredRooms.length > 0 ? featuredRooms : rooms.slice(0, 3);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('rooms', { checkIn, checkOut, guests });
  };

  return (
    <div>
      {/* Full-Screen Hero */}
      <section className="relative min-h-[78vh] flex items-center bg-[#0D271C] text-white overflow-hidden">
        <ImageWithFallback
          src="/src/assets/images/hero_tabli_exterior_1797062097454.jpg"
          alt="TABLI HOTEL in Injibara, Ethiopia"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11, 34, 24, 0.45) 0%, rgba(11, 34, 24, 0.72) 55%, rgba(11, 34, 24, 0.88) 100%)',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#E5C167] tracking-wide mb-3">
              {settings.location_address}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-balance mb-5">
              Welcome to TABLI HOTEL
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-8 max-w-xl">
              Experience Comfort, Hospitality and Relaxation in Injibara, Ethiopia.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="px-6 py-3 bg-[#C59B38] hover:bg-[#B08727] text-[#112219] font-semibold text-sm rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Our Rooms
              </button>
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="px-6 py-3 border border-white/60 hover:bg-white/10 text-white font-medium text-sm rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Your Stay
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-1.5 px-3 py-3 text-white/90 hover:text-[#E5C167] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Contact Us <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Quick Availability Strip below Hero */}
      <section className="max-w-7xl mx-auto px-6 -mt-10 relative z-20">
        <form
          onSubmit={handleQuickSearch}
          className="bg-white border border-[#113224]/15 rounded-lg p-5 sm:p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label htmlFor="hero-checkin" className="block text-xs font-medium text-[#5C6660] mb-1.5">
              Check-in Date
            </label>
            <input
              id="hero-checkin"
              type="date"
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
              className="w-full px-3 py-2.5 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3] focus:outline-none focus:border-[#113224]"
              required
            />
          </div>
          <div>
            <label htmlFor="hero-checkout" className="block text-xs font-medium text-[#5C6660] mb-1.5">
              Check-out Date
            </label>
            <input
              id="hero-checkout"
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3] focus:outline-none focus:border-[#113224]"
              required
            />
          </div>
          <div>
            <label htmlFor="hero-guests" className="block text-xs font-medium text-[#5C6660] mb-1.5">
              Guests
            </label>
            <select
              id="hero-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full px-3 py-2.5 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3] focus:outline-none focus:border-[#113224]"
            >
              <option value={1}>1 Guest</option>
              <option value={2}>2 Guests</option>
              <option value={3}>3 Guests</option>
              <option value={4}>4 Guests</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full px-5 py-2.5 bg-[#113224] hover:bg-[#1B4332] text-white font-medium text-sm rounded transition-colors whitespace-nowrap cursor-pointer"
          >
            Check Availability
          </button>
        </form>
      </section>

      {/* Introduction */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-2">
              Ethiopian Highland Hospitality
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113224] text-balance mb-5">
              A Calm Sanctuary in the Heart of Injibara
            </h2>
            <p className="text-[#4A544E] leading-relaxed mb-4">
              Set in Injibara Town within the scenic Awi Zone of Ethiopia&apos;s Amhara Region, TABLI HOTEL welcomes local and international guests with peaceful accommodation, attentive personal service, and genuine warmth.
            </p>
            <p className="text-[#4A544E] leading-relaxed mb-7">
              Designed for restful nights and unhurried mornings, our rooms, reception lounge, and dining spaces provide a dependable sanctuary for business travelers, families, and visitors exploring northwestern Ethiopia.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-5 py-2.5 border border-[#113224] text-[#113224] hover:bg-[#113224] hover:text-white text-sm font-medium rounded transition-colors cursor-pointer"
              >
                About TABLI HOTEL
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <ImageWithFallback
              src="/src/assets/images/hotel_lobby_reception_1797062099343.jpg"
              alt="TABLI HOTEL Reception Lounge"
              className="w-full h-full min-h-[320px] max-h-[440px] object-cover rounded-lg border border-[#113224]/12"
            />
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="bg-[#F2EEE4] border-y border-[#113224]/10 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
                Accommodations
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113224]">
                Featured Rooms & Suites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#113224] hover:text-[#A67E22] transition-colors cursor-pointer"
            >
              View All Rooms <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayRooms.map((room) => (
              <article
                key={room.id}
                className="bg-white border border-[#113224]/12 rounded-lg overflow-hidden flex flex-col"
              >
                <ImageWithFallback
                  src={room.image_path}
                  alt={room.name}
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs text-[#5C6660] mb-2">
                    {room.category} &middot; Up to {room.max_guests} Guests &middot; {room.status}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1C201E] mb-2">
                    {room.name}
                  </h3>
                  <p className="text-sm text-[#5C6660] leading-relaxed flex-1 mb-5">
                    {room.description.length > 130
                      ? `${room.description.slice(0, 130)}...`
                      : room.description}
                  </p>
                  <div className="pt-4 border-t border-[#113224]/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-base text-[#113224] tabular-nums">
                        {formatETB(room.price_per_night)}
                      </span>
                      <span className="text-xs text-[#5C6660]"> / night</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('room-details', { roomId: room.id })}
                        className="px-3 py-1.5 border border-[#113224]/25 text-xs font-medium text-[#1C201E] hover:border-[#113224] rounded transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('booking', { roomId: room.id })}
                        className="px-3.5 py-1.5 bg-[#113224] hover:bg-[#1B4332] text-white text-xs font-medium rounded transition-colors cursor-pointer"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dining & Facilities */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <ImageWithFallback
              src="/src/assets/images/hotel_dining_lounge_1797062098477.jpg"
              alt="TABLI HOTEL Dining Hall and Coffee Lounge"
              className="w-full h-full min-h-[320px] max-h-[460px] object-cover rounded-lg border border-[#113224]/12"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-2">
              Facilities & Dining
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113224] mb-4">
              Ethiopian Coffee Service & Guest Comforts
            </h2>
            <p className="text-[#4A544E] leading-relaxed mb-7">
              Start your morning in Injibara with freshly roasted Ethiopian coffee and warm breakfast service, stay connected with complimentary Wi-Fi, and rely on our 24-hour reception team throughout your stay.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#113224]/12 rounded-md p-4">
                <div className="flex items-center gap-2 font-medium text-sm text-[#113224] mb-1">
                  <Utensils className="w-4 h-4 text-[#C59B38]" /> Restaurant & Lounge
                </div>
                <p className="text-xs text-[#5C6660]">Freshly prepared Ethiopian and international dishes served daily.</p>
              </div>
              <div className="bg-white border border-[#113224]/12 rounded-md p-4">
                <div className="flex items-center gap-2 font-medium text-sm text-[#113224] mb-1">
                  <Coffee className="w-4 h-4 text-[#C59B38]" /> Coffee Ceremony
                </div>
                <p className="text-xs text-[#5C6660]">Traditional Ethiopian buna service in our tranquil lounge.</p>
              </div>
              <div className="bg-white border border-[#113224]/12 rounded-md p-4">
                <div className="flex items-center gap-2 font-medium text-sm text-[#113224] mb-1">
                  <Wifi className="w-4 h-4 text-[#C59B38]" /> High-Speed Wi-Fi
                </div>
                <p className="text-xs text-[#5C6660]">Reliable wireless internet across guest rooms and common spaces.</p>
              </div>
              <div className="bg-white border border-[#113224]/12 rounded-md p-4">
                <div className="flex items-center gap-2 font-medium text-sm text-[#113224] mb-1">
                  <Car className="w-4 h-4 text-[#C59B38]" /> Secure On-Site Parking
                </div>
                <p className="text-xs text-[#5C6660]">Gated compound parking and 24/7 reception oversight.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Strip */}
      <section className="bg-[#F2EEE4] border-y border-[#113224]/10 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
                Visual Tour
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#113224]">
                Inside TABLI HOTEL
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#113224] hover:text-[#A67E22] transition-colors cursor-pointer"
            >
              Open Full Gallery <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {gallery.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className="text-left group cursor-pointer"
              >
                <div className="overflow-hidden rounded-md border border-[#113224]/12">
                  <ImageWithFallback
                    src={item.image_path}
                    alt={item.title}
                    className="w-full aspect-[4/3] object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="text-xs font-medium text-[#1C201E] mt-2">{item.title}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Approved Testimonials */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
                Guest Impressions
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#113224]">
                What Our Guests Say
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#113224] hover:text-[#A67E22] transition-colors cursor-pointer"
            >
              Read & Share Reviews <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rv) => (
              <div key={rv.id} className="bg-white border border-[#113224]/12 rounded-lg p-6 flex flex-col">
                <div className="flex items-center gap-1 text-[#C59B38] mb-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${idx < rv.rating ? 'fill-[#C59B38] text-[#C59B38]' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[#4A544E] leading-relaxed flex-1 mb-5">
                  &ldquo;{rv.message}&rdquo;
                </p>
                <div className="pt-3 border-t border-[#113224]/10 text-xs">
                  <div className="font-semibold text-[#1C201E]">{rv.guest_name}</div>
                  {rv.guest_origin && <div className="text-[#5C6660]">{rv.guest_origin}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Location & Map */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-white border border-[#113224]/12 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
              Location & Directions
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#113224] mb-4">
              Visit Us in Injibara
            </h2>
            <p className="text-sm text-[#4A544E] mb-2">{settings.location_address}</p>
            <p className="text-sm text-[#1C201E] font-medium mb-4">
              Map Reference: {settings.plus_code}
            </p>
            {settings.phone && (
              <p className="text-sm text-[#4A544E] mb-1">
                <strong>Phone:</strong> {settings.phone}
              </p>
            )}
            {settings.email && (
              <p className="text-sm text-[#4A544E] mb-4">
                <strong>Email:</strong> {settings.email}
              </p>
            )}
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-4 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
              >
                Contact Reception
              </button>
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="px-4 py-2 border border-[#113224]/30 hover:border-[#113224] text-[#1C201E] text-sm font-medium rounded transition-colors cursor-pointer"
              >
                Book Online
              </button>
            </div>
          </div>
          <div className="lg:col-span-7 min-h-[340px]">
            <iframe
              title="TABLI HOTEL Location in Injibara"
              src="https://maps.google.com/maps?q=XW4M%2B6WG,+Injibara,+Ethiopia&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full min-h-[340px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutPage({ settings }: { settings: HotelSettings }) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-16">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-2">
            About TABLI HOTEL
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#113224] mb-5">
            Warm Ethiopian Hospitality in Injibara
          </h1>
          <p className="text-[#4A544E] leading-relaxed mb-4">
            Located in Injibara Town within the Awi Zone of Ethiopia&apos;s Amhara Region, TABLI HOTEL provides travelers, families, and visiting guests with peaceful accommodation and thoughtful everyday hospitality.
          </p>
          <p className="text-[#4A544E] leading-relaxed">
            Surrounded by the refreshing highland climate of northwestern Ethiopia, our spaces combine crisp contemporary comfort with attentive personal care from arrival through check-out.
          </p>
        </div>
        <div className="lg:col-span-6">
          <ImageWithFallback
            src="/src/assets/images/hero_tabli_exterior_1797062097454.jpg"
            alt="TABLI HOTEL Exterior"
            className="w-full h-full min-h-[300px] max-h-[420px] object-cover rounded-lg border border-[#113224]/12"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        <div className="bg-white border border-[#113224]/12 rounded-lg p-8">
          <h2 className="font-display text-2xl font-semibold text-[#113224] mb-3">Our Mission</h2>
          <p className="text-sm text-[#4A544E] leading-relaxed">
            To provide dependable comfort, spotless rooms, and genuine Ethiopian hospitality that leaves every guest feeling rested, respected, and well cared for during their stay in Injibara.
          </p>
        </div>
        <div className="bg-white border border-[#113224]/12 rounded-lg p-8">
          <h2 className="font-display text-2xl font-semibold text-[#113224] mb-3">Our Vision</h2>
          <p className="text-sm text-[#4A544E] leading-relaxed">
            To serve as a trusted hospitality destination in the Awi Zone and Amhara Region—recognized for serene accommodations, transparent reservations, and welcoming guest service.
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#113224]/12 rounded-lg p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <ImageWithFallback
            src="/src/assets/images/hotel_lobby_reception_1797062099343.jpg"
            alt="TABLI HOTEL Reception"
            className="w-full aspect-[4/3] object-cover rounded-md border border-[#113224]/12"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113224] mb-3">
            Hospitality Philosophy & Why Choose Us
          </h2>
          <p className="text-sm text-[#4A544E] leading-relaxed mb-5">
            True hospitality lies in quiet reliability: fresh linens, clean rooms, warm local coffee, and attentive staff ready to help at any hour.
          </p>
          <ul className="space-y-2.5 text-sm text-[#4A544E]">
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#113224] mt-0.5 shrink-0" />
              <span>Accessible Injibara location ({settings.plus_code})</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#113224] mt-0.5 shrink-0" />
              <span>Transparent nightly pricing in Ethiopian Birr (ETB) with live room availability checks</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#113224] mt-0.5 shrink-0" />
              <span>Accommodations tailored for solo travelers, couples, executives, and families</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#113224] mt-0.5 shrink-0" />
              <span>On-site dining lounge, Wi-Fi connectivity, and 24-hour front desk support</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

interface RoomsPageProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  rooms: Room[];
  onNavigate: (route: PageRoute, params?: { roomId?: number; checkIn?: string; checkOut?: string }) => void;
}

export function RoomsPage({
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests = 1,
  rooms,
  onNavigate,
}: RoomsPageProps) {
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [category, setCategory] = useState('');
  const [filteredRooms, setFilteredRooms] = useState<Room[] | null>(null);
  const [dateFilterActive, setDateFilterActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const categories = Array.from(new Set(rooms.map((r) => r.category)));
  const today = new Date().toISOString().split('T')[0];

  const runFilter = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        check_in: checkIn,
        check_out: checkOut,
        guests: String(guests),
        category,
      });
      const res = await fetch(`/api/rooms/availability?${qs.toString()}`);
      const data = await res.json();
      setFilteredRooms(data.rooms);
      setDateFilterActive(Boolean(data.dateFilterActive));
    } finally {
      setLoading(false);
    }
  };

  const displayedRooms = filteredRooms ?? rooms.filter((r) => r.max_guests >= guests && (!category || r.category === category));

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
          Accommodations
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#113224] mb-2">Rooms & Suites</h1>
        <p className="text-sm text-[#5C6660]">
          Explore our rooms in Injibara with real-time date availability and transparent rates in ETB.
        </p>
      </div>

      <form
        onSubmit={runFilter}
        className="bg-white border border-[#113224]/12 rounded-lg p-5 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#5C6660] mb-1">Check-in</label>
          <input
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C6660] mb-1">Check-out</label>
          <input
            type="date"
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C6660] mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C6660] mb-1">Min Guests</label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
          >
            {[1, 2, 3, 4].map((g) => (
              <option key={g} value={g}>
                {g}+ Guests
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
        >
          {loading ? 'Checking...' : 'Check Availability'}
        </button>
      </form>

      {displayedRooms.length === 0 ? (
        <div className="bg-white border border-[#113224]/12 rounded-lg p-12 text-center">
          <h3 className="font-display text-xl text-[#113224] mb-2">No rooms match your filter</h3>
          <p className="text-sm text-[#5C6660] mb-4">Adjust guest count or clear your category filter to view all rooms.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('');
              setGuests(1);
              setCheckIn('');
              setCheckOut('');
              setFilteredRooms(null);
              setDateFilterActive(false);
            }}
            className="px-4 py-2 border border-[#113224] text-sm rounded cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {displayedRooms.map((room) => {
            const avail = dateFilterActive ? Boolean(room.is_available_for_dates) : room.status === 'Available';
            const statusText = dateFilterActive
              ? avail
                ? 'Available for selected dates'
                : 'Booked for selected dates'
              : room.status;
            return (
              <article key={room.id} className="bg-white border border-[#113224]/12 rounded-lg overflow-hidden flex flex-col">
                <ImageWithFallback
                  src={room.image_path}
                  alt={room.name}
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs text-[#5C6660] mb-2">
                    {room.category} &middot; Room {room.room_number} &middot; Max {room.max_guests} Guests &middot;{' '}
                    <span className={avail ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                      {statusText}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C201E] mb-2">{room.name}</h2>
                  <p className="text-sm text-[#4A544E] leading-relaxed mb-3">{room.description}</p>
                  <p className="text-xs text-[#5C6660] mb-5 flex-1">
                    <strong className="text-[#1C201E]">Facilities:</strong> {room.facilities}
                  </p>
                  <div className="pt-4 border-t border-[#113224]/10 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-lg text-[#113224] tabular-nums">
                        {formatETB(room.price_per_night)}
                      </span>
                      <span className="text-xs text-[#5C6660]"> / night</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('room-details', { roomId: room.id })}
                        className="px-4 py-2 border border-[#113224]/25 text-xs font-medium rounded hover:border-[#113224] transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                      {avail ? (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate('booking', {
                              roomId: room.id,
                              checkIn: dateFilterActive ? checkIn : undefined,
                              checkOut: dateFilterActive ? checkOut : undefined,
                            })
                          }
                          className="px-4 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-xs font-medium rounded transition-colors cursor-pointer"
                        >
                          Book Now
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="px-4 py-2 bg-gray-200 text-gray-500 text-xs font-medium rounded cursor-not-allowed"
                        >
                          Unavailable
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RoomDetailsPage({
  room,
  onNavigate,
}: {
  room: Room | undefined;
  onNavigate: (route: PageRoute, params?: { roomId?: number }) => void;
}) {
  if (!room) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-[#113224] mb-3">Room Not Found</h1>
        <button
          type="button"
          onClick={() => onNavigate('rooms')}
          className="px-5 py-2.5 bg-[#113224] text-white text-sm rounded cursor-pointer"
        >
          Back to Rooms
        </button>
      </div>
    );
  }

  const facilities = room.facilities
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="text-xs text-[#5C6660] mb-6 flex items-center gap-2">
        <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#113224] cursor-pointer">
          Home
        </button>
        <span>/</span>
        <button type="button" onClick={() => onNavigate('rooms')} className="hover:text-[#113224] cursor-pointer">
          Rooms
        </button>
        <span>/</span>
        <span className="text-[#1C201E] font-medium">{room.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <ImageWithFallback
            src={room.image_path}
            alt={room.name}
            className="w-full max-h-[500px] object-cover rounded-lg border border-[#113224]/12"
          />
        </div>
        <div className="lg:col-span-5">
          <div className="text-xs text-[#5C6660] mb-1">
            {room.category} &middot; Room {room.room_number}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#113224] mb-3">
            {room.name}
          </h1>
          <div className="text-2xl font-bold text-[#113224] tabular-nums mb-5">
            {formatETB(room.price_per_night)} <span className="text-sm font-normal text-[#5C6660]">/ night</span>
          </div>
          <p className="text-sm text-[#4A544E] leading-relaxed mb-6">{room.description}</p>

          <div className="bg-white border border-[#113224]/12 rounded-lg p-5 grid grid-cols-2 gap-3 text-xs mb-6">
            <div>
              <span className="text-[#5C6660] block">Maximum Occupancy</span>
              <strong className="text-[#1C201E]">{room.max_guests} Guests</strong>
            </div>
            <div>
              <span className="text-[#5C6660] block">Bed Configuration</span>
              <strong className="text-[#1C201E]">{room.bed_type}</strong>
            </div>
            <div>
              <span className="text-[#5C6660] block">Availability Status</span>
              <strong className={room.status === 'Available' ? 'text-emerald-700' : 'text-red-700'}>
                {room.status}
              </strong>
            </div>
            {room.room_size_sqm && (
              <div>
                <span className="text-[#5C6660] block">Room Size</span>
                <strong className="text-[#1C201E]">{room.room_size_sqm} m&sup2;</strong>
              </div>
            )}
          </div>

          <h2 className="font-display text-lg font-semibold text-[#113224] mb-3">Room Facilities</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A544E] mb-7">
            {facilities.map((fac) => (
              <li key={fac} className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#113224] shrink-0" />
                <span>{fac}</span>
              </li>
            ))}
          </ul>

          {room.status !== 'Maintenance' ? (
            <button
              type="button"
              onClick={() => onNavigate('booking', { roomId: room.id })}
              className="w-full py-3 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
            >
              Reserve This Room
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="w-full py-3 bg-gray-200 text-gray-500 text-sm font-medium rounded cursor-not-allowed"
            >
              Currently Under Maintenance
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GalleryPage({ gallery }: { gallery: GalleryItem[] }) {
  const [activeCat, setActiveCat] = useState<string>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const categories = ['All', 'Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities'];

  const items = activeCat === 'All' ? gallery : gallery.filter((g) => g.category === activeCat);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">Gallery</p>
          <h1 className="font-display text-4xl font-semibold text-[#113224]">Explore TABLI HOTEL</h1>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-[#F2EEE4] p-1 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCat === cat ? 'bg-white text-[#113224] shadow-sm' : 'text-[#5C6660] hover:text-[#113224]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#113224]/12 rounded-lg p-12 text-center text-sm text-[#5C6660]">
          No photographs have been added to this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="bg-white border border-[#113224]/12 rounded-lg overflow-hidden text-left group cursor-pointer"
            >
              <div className="overflow-hidden">
                <ImageWithFallback
                  src={item.image_path}
                  alt={item.title}
                  className="w-full aspect-[4/3] object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <div className="text-xs text-[#A67E22] mb-1">{item.category}</div>
                <div className="font-medium text-sm text-[#1C201E]">{item.title}</div>
                {item.caption && <p className="text-xs text-[#5C6660] mt-1">{item.caption}</p>}
              </div>
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-lg max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
              <div>
                <div className="text-xs text-[#A67E22]">{lightbox.category}</div>
                <div className="font-display font-semibold text-[#113224]">{lightbox.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="p-1.5 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ImageWithFallback
              src={lightbox.image_path}
              alt={lightbox.title}
              className="w-full max-h-[70vh] object-cover"
            />
            {lightbox.caption && <p className="px-5 py-3 text-xs text-[#5C6660]">{lightbox.caption}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function ReviewsPage({ reviews }: { reviews: Review[] }) {
  const [guestName, setGuestName] = useState('');
  const [guestOrigin, setGuestOrigin] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guest_name: guestName, guest_origin: guestOrigin, rating, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Unable to submit review.' });
      } else {
        setStatusMsg({ type: 'success', text: data.message });
        setGuestName('');
        setGuestOrigin('');
        setRating(5);
        setMessage('');
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error submitting review.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7">
        <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
          Guest Testimonials
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#113224] mb-6">Verified Guest Reviews</h1>
        {reviews.length === 0 ? (
          <div className="bg-white border border-[#113224]/12 rounded-lg p-8 text-sm text-[#5C6660]">
            No approved reviews yet. Share your experience using the form.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rv) => (
              <div key={rv.id} className="bg-white border border-[#113224]/12 rounded-lg p-6">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <span className="font-semibold text-sm text-[#1C201E]">{rv.guest_name}</span>
                    {rv.guest_origin && <span className="text-xs text-[#5C6660] ml-2">&middot; {rv.guest_origin}</span>}
                  </div>
                  <div className="flex items-center gap-0.5 text-[#C59B38]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < rv.rating ? 'fill-[#C59B38]' : 'text-gray-300'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#4A544E] leading-relaxed">&ldquo;{rv.message}&rdquo;</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-5">
        <form onSubmit={handleSubmit} className="bg-white border border-[#113224]/12 rounded-lg p-6">
          <h2 className="font-display text-2xl font-semibold text-[#113224] mb-1">Share Your Stay</h2>
          <p className="text-xs text-[#5C6660] mb-5">
            Submitted reviews are checked by hotel management before publication.
          </p>

          {statusMsg && (
            <div
              className={`mb-4 p-3 rounded text-xs ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">City / Country (Optional)</label>
              <input
                type="text"
                value={guestOrigin}
                onChange={(e) => setGuestOrigin(e.target.value)}
                placeholder="e.g. Bahir Dar, Ethiopia"
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Star Rating *</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              >
                <option value={5}>5 Stars — Exceptional</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs Improvement</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C201E] mb-1">Your Review *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ContactPage({ settings }: { settings: HotelSettings }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send message.' });
      } else {
        setFeedback({ type: 'success', text: data.message });
        setFullName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error sending inquiry.' });
    } finally {
      setSending(false);
    }
  };

  const whatsappDigits = settings.whatsapp_number.replace(/\D+/g, '');

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#A67E22] uppercase mb-1">
          Contact & Directions
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#113224] mb-2">
          Reach TABLI HOTEL in Injibara
        </h1>
        <p className="text-sm text-[#5C6660]">
          Send an inquiry directly to our reception desk or locate us using our Injibara Google Maps coordinates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#113224]/12 rounded-lg p-6 space-y-3 text-sm">
            <h2 className="font-display text-2xl font-semibold text-[#113224] mb-2">Hotel Location</h2>
            <p className="flex items-start gap-2.5 text-[#4A544E]">
              <MapPin className="w-4 h-4 text-[#C59B38] mt-1 shrink-0" />
              <span>
                {settings.location_address}
                <br />
                <strong className="text-[#1C201E]">Map Plus Code:</strong> {settings.plus_code}
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-[#4A544E]">
              <Clock className="w-4 h-4 text-[#C59B38] shrink-0" />
              <span>
                Check-in: {settings.check_in_time} &middot; Check-out: {settings.check_out_time}
              </span>
            </p>
            {settings.phone && (
              <p className="text-[#4A544E]">
                <strong>Official Phone:</strong> {settings.phone}
              </p>
            )}
            {settings.email && (
              <p className="text-[#4A544E]">
                <strong>Official Email:</strong> {settings.email}
              </p>
            )}
            {!settings.phone && !settings.email && (
              <p className="text-xs text-[#5C6660] pt-2 border-t border-[#113224]/10">
                Official phone, email, WhatsApp, and social media channels appear here once configured by hotel administration.
              </p>
            )}

            {whatsappDigits && (
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded transition-colors mt-2"
              >
                Chat on WhatsApp
              </a>
            )}

            {(settings.facebook_url || settings.instagram_url || settings.twitter_url) && (
              <div className="pt-3 border-t border-[#113224]/10 flex flex-wrap gap-4 text-xs font-medium text-[#113224]">
                {settings.facebook_url && (
                  <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    Facebook
                  </a>
                )}
                {settings.instagram_url && (
                  <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    Instagram
                  </a>
                )}
                {settings.twitter_url && (
                  <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    X / Twitter
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="border border-[#113224]/12 rounded-lg overflow-hidden bg-white">
            <iframe
              title="TABLI HOTEL Injibara Map"
              src="https://maps.google.com/maps?q=XW4M%2B6WG,+Injibara,+Ethiopia&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="w-full h-72 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-white border border-[#113224]/12 rounded-lg p-6 lg:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#113224] mb-4">Send Us an Inquiry</h2>
            {feedback && (
              <div
                className={`mb-5 p-3 rounded text-xs ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.text}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1C201E] mb-1">Full Name *</label>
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
                <label className="block text-xs font-medium text-[#1C201E] mb-1">Phone (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C201E] mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1C201E] mb-1">Message *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#113224]/20 rounded bg-[#FAF8F3]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="px-6 py-2.5 bg-[#113224] hover:bg-[#1B4332] text-white text-sm font-medium rounded transition-colors cursor-pointer"
                >
                  {sending ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
