import { ChevronLeft, Calendar, MapPin, Clock } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const eventDetails: Record<string, any> = {
  '1': {
    artist: 'The Midnight',
    date: 'Jun 15, 2026',
    time: '8:00 PM',
    venue: 'Brooklyn Steel',
    location: 'New York, NY',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
    description: 'Join us for an unforgettable night of synthwave and electronic music',
  },
  '4': {
    artist: 'Glass Animals',
    date: 'Jun 18, 2026',
    time: '9:00 PM',
    venue: 'Radio City Music Hall',
    location: 'New York, NY',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
    description: 'Experience the incredible sound of Glass Animals live',
  },
};

export function ScreenDisplay() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const event = eventDetails[id || '1'] || eventDetails['1'];

  return (
    <div className="flex flex-col h-screen bg-black">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-4 border-b-2" style={{ borderColor: '#333333' }}>
        <Link to="/profile">
          <ChevronLeft className="w-6 h-6" style={{ color: '#ffffff' }} />
        </Link>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#ffffff' }}>
          Vista Pantalla
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-auto">
        {/* Screen Preview - TV/Monitor Size */}
        <div
          className="relative bg-black overflow-hidden"
          style={{
            width: '100%',
            maxWidth: '1200px',
            aspectRatio: '16/9',
            border: '20px solid #1a1a1a',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}
        >
          {/* Screen Content */}
          <div
            className="w-full h-full relative"
            style={{
              backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${event.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Content Overlay */}
            <div className="absolute inset-0 flex flex-col justify-end p-12 md:p-16">
              {/* Event Info */}
              <div className="max-w-3xl">
                <h1
                  className="mb-6"
                  style={{
                    fontSize: 'clamp(32px, 6vw, 72px)',
                    fontWeight: '700',
                    color: '#ffffff',
                    lineHeight: '1.1',
                  }}
                >
                  {event.artist}
                </h1>

                <div className="flex flex-wrap gap-6 mb-6">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-8 h-8" style={{ color: '#ffffff' }} />
                    <div>
                      <p style={{ fontSize: '14px', color: '#e5e5e5', opacity: 0.8 }}>
                        Fecha
                      </p>
                      <p style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff' }}>
                        {event.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8" style={{ color: '#ffffff' }} />
                    <div>
                      <p style={{ fontSize: '14px', color: '#e5e5e5', opacity: 0.8 }}>
                        Hora
                      </p>
                      <p style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff' }}>
                        {event.time}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="w-8 h-8" style={{ color: '#ffffff' }} />
                    <div>
                      <p style={{ fontSize: '14px', color: '#e5e5e5', opacity: 0.8 }}>
                        Venue
                      </p>
                      <p style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff' }}>
                        {event.venue}
                      </p>
                    </div>
                  </div>
                </div>

                <p
                  className="mb-8"
                  style={{
                    fontSize: 'clamp(16px, 2vw, 24px)',
                    color: '#e5e5e5',
                    opacity: 0.9,
                  }}
                >
                  {event.description}
                </p>

                {/* Logo */}
                <div className="flex items-center gap-4">
                  <div
                    className="px-6 py-3"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '13px',
                    }}
                  >
                    <span style={{ fontSize: '24px', fontWeight: '700', color: '#000000' }}>
                      LaikaClub
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Power LED */}
            <div
              className="absolute"
              style={{
                bottom: '-40px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '8px',
                height: '8px',
                backgroundColor: '#22c55e',
                borderRadius: '50%',
                boxShadow: '0 0 10px #22c55e',
              }}
            />
          </div>

          {/* TV Stand */}
          <div
            className="absolute"
            style={{
              bottom: '-60px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '200px',
              height: '60px',
              backgroundColor: '#1a1a1a',
              clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',
            }}
          />
        </div>
      </div>

      <div className="p-4 text-center border-t-2" style={{ borderColor: '#333333' }}>
        <p style={{ fontSize: '14px', color: '#666666' }}>
          Previsualización para TV / Monitor / Pantalla Grande
        </p>
      </div>
    </div>
  );
}
