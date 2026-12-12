import { useCallback, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BookingConfirmation, GalleryItem, HotelSettings, PageRoute, Review, Room } from './types';
import {
  AboutPage,
  ContactPage,
  GalleryPage,
  HomePage,
  ReviewsPage,
  RoomDetailsPage,
  RoomsPage,
} from './components/PublicPages';
import { BookingConfirmationPage, BookingPage } from './components/BookingPages';
import { AdminLoginPage, AdminWorkspace } from './components/AdminDashboard';

const DEFAULT_SETTINGS: HotelSettings = {
  id: 1,
  hotel_name: 'TABLI HOTEL',
  location_address: 'Injibara Town, Awi Zone, Amhara Region, Ethiopia',
  plus_code: 'XW4M+6WG, Injibara',
  currency_code: 'ETB',
  phone: '',
  email: '',
  whatsapp_number: '',
  facebook_url: '',
  instagram_url: '',
  twitter_url: '',
  check_in_time: '14:00',
  check_out_time: '11:00',
  bank_instructions: '',
  mobile_money_instructions: '',
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedRoomId, setSelectedRoomId] = useState<number | undefined>(undefined);
  const [prefillCheckIn, setPrefillCheckIn] = useState<string | undefined>(undefined);
  const [prefillCheckOut, setPrefillCheckOut] = useState<string | undefined>(undefined);
  const [prefillGuests, setPrefillGuests] = useState<number>(1);
  const [latestConfirmation, setLatestConfirmation] = useState<BookingConfirmation | null>(null);
  const [autoPrintConfirmation, setAutoPrintConfirmation] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<HotelSettings>(DEFAULT_SETTINGS);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [adminUser, setAdminUser] = useState<{ id: number; username: string; full_name: string } | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
        if (data.rooms) setRooms(data.rooms);
        if (data.gallery) setGallery(data.gallery);
        if (data.reviews) setReviews(data.reviews);
      }
    } catch {
      // Keep graceful defaults
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
    fetch('/api/admin/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.admin) setAdminUser(d.admin);
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    const printParam = params.get('print');
    if (refParam) {
      fetch(`/api/bookings/lookup?ref=${encodeURIComponent(refParam)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.booking) {
            setLatestConfirmation(d.booking);
            setAutoPrintConfirmation(printParam === '1');
            setRoute('confirmation');
          }
        })
        .catch(() => {});
    }
  }, [loadBootstrap]);

  const navigate = (
    nextRoute: PageRoute,
    params?: { roomId?: number; checkIn?: string; checkOut?: string; guests?: number }
  ) => {
    setRoute(nextRoute);
    setSelectedRoomId(params?.roomId);
    setPrefillCheckIn(params?.checkIn);
    setPrefillCheckOut(params?.checkOut);
    if (params?.guests !== undefined) setPrefillGuests(params.guests);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === 'admin-login') {
    if (adminUser) {
      return (
        <AdminWorkspace
          adminUser={adminUser}
          onLogout={async () => {
            await fetch('/api/admin/logout', { method: 'POST' });
            setAdminUser(null);
            navigate('home');
          }}
          onDataChanged={loadBootstrap}
          onNavigate={navigate}
        />
      );
    }
    return (
      <AdminLoginPage
        onLoginSuccess={(adm) => {
          setAdminUser(adm);
          setRoute('admin');
        }}
        onNavigate={navigate}
      />
    );
  }

  if (route === 'admin') {
    if (!adminUser) {
      return (
        <AdminLoginPage
          onLoginSuccess={(adm) => {
            setAdminUser(adm);
            setRoute('admin');
          }}
          onNavigate={navigate}
        />
      );
    }
    return (
      <AdminWorkspace
        adminUser={adminUser}
        onLogout={async () => {
          await fetch('/api/admin/logout', { method: 'POST' });
          setAdminUser(null);
          navigate('home');
        }}
        onDataChanged={loadBootstrap}
        onNavigate={navigate}
      />
    );
  }

  const navLinks: Array<{ id: PageRoute; label: string }> = [
    { id: 'rooms', label: 'Rooms' },
    { id: 'about', label: 'About' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1C201E]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#113224]/12 no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-xl font-bold tracking-[0.08em] text-[#113224] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.hotel_name || 'TABLI HOTEL'}
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1C201E]">
            {navLinks.map((link) => {
              const isActive =
                route === link.id || (link.id === 'rooms' && route === 'room-details');
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-[#113224]' : 'text-[#4A544E] hover:text-[#113224]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#C59B38]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('booking')}
              className="hidden sm:inline-flex px-4 py-2 bg-[#113224] hover:bg-[#1B4332] text-white text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Stay
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#113224] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#113224]/10 bg-[#FAF8F3] px-6 py-4 space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => navigate(link.id)}
                className="block w-full text-left py-2 text-sm font-medium text-[#1C201E] cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('booking')}
              className="w-full mt-2 py-2.5 bg-[#113224] text-white text-sm font-medium rounded cursor-pointer"
            >
              Book Your Stay
            </button>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            settings={settings}
            rooms={rooms}
            gallery={gallery}
            reviews={reviews}
            onNavigate={navigate}
          />
        )}
        {route === 'about' && <AboutPage settings={settings} />}
        {route === 'rooms' && (
          <RoomsPage
            initialCheckIn={prefillCheckIn}
            initialCheckOut={prefillCheckOut}
            initialGuests={prefillGuests}
            rooms={rooms}
            onNavigate={navigate}
          />
        )}
        {route === 'room-details' && (
          <RoomDetailsPage
            room={rooms.find((r) => r.id === selectedRoomId)}
            onNavigate={navigate}
          />
        )}
        {route === 'booking' && (
          <BookingPage
            rooms={rooms}
            settings={settings}
            initialRoomId={selectedRoomId}
            initialCheckIn={prefillCheckIn}
            initialCheckOut={prefillCheckOut}
            onSuccess={(conf) => {
              setLatestConfirmation(conf);
              navigate('confirmation');
            }}
          />
        )}
        {route === 'confirmation' && (
          <BookingConfirmationPage
            initialConfirmation={latestConfirmation}
            autoPrint={autoPrintConfirmation}
            settings={settings}
            onNavigate={navigate}
          />
        )}
        {route === 'gallery' && <GalleryPage gallery={gallery} />}
        {route === 'reviews' && <ReviewsPage reviews={reviews} />}
        {route === 'contact' && <ContactPage settings={settings} />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#113224] text-[#FAF8F3]/85 pt-14 pb-8 no-print">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div>
              <h3 className="font-display text-xl font-bold text-white mb-3">
                {settings.hotel_name || 'TABLI HOTEL'}
              </h3>
              <p className="text-xs text-white/75 leading-relaxed mb-3">
                Experience Comfort, Hospitality and Relaxation in Injibara, Ethiopia.
              </p>
              <p className="text-xs text-white/75">{settings.location_address}</p>
              <p className="text-xs text-[#E5C167] mt-1">Plus Code: {settings.plus_code}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Explore</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="hover:text-[#E5C167] cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#E5C167] cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('rooms')} className="hover:text-[#E5C167] cursor-pointer">
                    Rooms & Suites
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('gallery')} className="hover:text-[#E5C167] cursor-pointer">
                    Photo Gallery
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Reservations</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button type="button" onClick={() => navigate('booking')} className="hover:text-[#E5C167] cursor-pointer">
                    Book Online
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('confirmation')}
                    className="hover:text-[#E5C167] cursor-pointer"
                  >
                    Lookup Booking Reference
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('reviews')} className="hover:text-[#E5C167] cursor-pointer">
                    Guest Reviews
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('contact')} className="hover:text-[#E5C167] cursor-pointer">
                    Contact & Directions
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Hotel Information</h4>
              {settings.phone && <p className="text-xs text-white/80 mb-1">Phone: {settings.phone}</p>}
              {settings.email && <p className="text-xs text-white/80 mb-2">Email: {settings.email}</p>}
              {!settings.phone && !settings.email && (
                <p className="text-xs text-white/70 mb-2">
                  Send inquiries via our Contact page or check reception hours ({settings.check_in_time} check-in).
                </p>
              )}
              {(settings.facebook_url || settings.instagram_url || settings.twitter_url || settings.whatsapp_number) && (
                <div className="flex flex-wrap gap-3 text-xs text-[#E5C167] pt-2">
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
                      X
                    </a>
                  )}
                  {settings.whatsapp_number && (
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D+/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/60">
            <span>
              &copy; {new Date().getFullYear()} {settings.hotel_name || 'TABLI HOTEL'}. Injibara, Amhara Region, Ethiopia.
            </span>
            <button
              type="button"
              onClick={() => navigate('admin-login')}
              className="hover:text-[#E5C167] transition-colors cursor-pointer"
            >
              Staff & Admin Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
