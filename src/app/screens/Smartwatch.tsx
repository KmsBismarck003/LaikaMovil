import { ChevronLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

export function Smartwatch() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user || user.tickets.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-center p-6">
          <p style={{ fontSize: '14px', color: '#666666' }}>
            No tienes tickets
          </p>
        </div>
      </div>
    );
  }

  const ticket = user.tickets[0];

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b-2" style={{ borderColor: '#e5e5e5' }}>
        <Link to="/profile">
          <ChevronLeft className="w-5 h-5" style={{ color: '#000000' }} />
        </Link>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#000000' }}>
          Vista Smartwatch
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-gray-50">
        {/* Smartwatch Preview */}
        <div
          className="relative bg-black overflow-hidden"
          style={{
            width: '280px',
            height: '280px',
            borderRadius: '50%',
            border: '12px solid #1a1a1a',
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
          }}
        >
          {/* Watch Screen */}
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-white">
            {/* Compact Ticket Info */}
            <div className="text-center mb-3">
              <p style={{ fontSize: '10px', color: '#666666', marginBottom: '4px' }}>
                {ticket.date.split(',')[0]}
              </p>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#000000', lineHeight: '1.2' }}>
                {ticket.artist}
              </h3>
              <p style={{ fontSize: '10px', color: '#666666', marginTop: '4px' }}>
                {ticket.venue.split(',')[0]}
              </p>
            </div>

            {/* Compact QR Code */}
            <div className="mb-2">
              <svg width="120" height="120" viewBox="0 0 200 200">
                <rect width="200" height="200" fill="#ffffff" />

                {/* Corner squares */}
                <rect x="10" y="10" width="50" height="50" fill="#000000" />
                <rect x="20" y="20" width="30" height="30" fill="#ffffff" />
                <rect x="25" y="25" width="20" height="20" fill="#000000" />

                <rect x="140" y="10" width="50" height="50" fill="#000000" />
                <rect x="150" y="20" width="30" height="30" fill="#ffffff" />
                <rect x="155" y="25" width="20" height="20" fill="#000000" />

                <rect x="10" y="140" width="50" height="50" fill="#000000" />
                <rect x="20" y="150" width="30" height="30" fill="#ffffff" />
                <rect x="25" y="155" width="20" height="20" fill="#000000" />

                {/* Pattern blocks */}
                <rect x="70" y="10" width="10" height="10" fill="#000000" />
                <rect x="90" y="10" width="10" height="10" fill="#000000" />
                <rect x="110" y="10" width="10" height="10" fill="#000000" />
                <rect x="80" y="20" width="10" height="10" fill="#000000" />
                <rect x="100" y="20" width="10" height="10" fill="#000000" />
                <rect x="120" y="20" width="10" height="10" fill="#000000" />

                <rect x="10" y="70" width="10" height="10" fill="#000000" />
                <rect x="10" y="90" width="10" height="10" fill="#000000" />
                <rect x="10" y="110" width="10" height="10" fill="#000000" />
                <rect x="20" y="80" width="10" height="10" fill="#000000" />
                <rect x="20" y="100" width="10" height="10" fill="#000000" />
                <rect x="20" y="120" width="10" height="10" fill="#000000" />

                <rect x="70" y="70" width="10" height="10" fill="#000000" />
                <rect x="90" y="70" width="10" height="10" fill="#000000" />
                <rect x="110" y="70" width="10" height="10" fill="#000000" />
                <rect x="80" y="80" width="10" height="10" fill="#000000" />
                <rect x="100" y="90" width="10" height="10" fill="#000000" />
                <rect x="120" y="100" width="10" height="10" fill="#000000" />

                <rect x="140" y="70" width="10" height="10" fill="#000000" />
                <rect x="160" y="80" width="10" height="10" fill="#000000" />
                <rect x="180" y="90" width="10" height="10" fill="#000000" />
                <rect x="150" y="100" width="10" height="10" fill="#000000" />
                <rect x="170" y="110" width="10" height="10" fill="#000000" />

                <rect x="70" y="140" width="10" height="10" fill="#000000" />
                <rect x="90" y="150" width="10" height="10" fill="#000000" />
                <rect x="110" y="160" width="10" height="10" fill="#000000" />
                <rect x="130" y="170" width="10" height="10" fill="#000000" />
                <rect x="150" y="180" width="10" height="10" fill="#000000" />

                <rect x="140" y="140" width="10" height="10" fill="#000000" />
                <rect x="160" y="150" width="10" height="10" fill="#000000" />
                <rect x="180" y="160" width="10" height="10" fill="#000000" />
                <rect x="150" y="170" width="10" height="10" fill="#000000" />
                <rect x="170" y="180" width="10" height="10" fill="#000000" />
              </svg>
            </div>

            {/* Seat Info */}
            <div className="flex gap-3 text-center">
              <div>
                <p style={{ fontSize: '8px', color: '#666666' }}>FILA</p>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#000000' }}>{ticket.row}</p>
              </div>
              <div style={{ width: '1px', backgroundColor: '#e5e5e5' }} />
              <div>
                <p style={{ fontSize: '8px', color: '#666666' }}>ASIENTO</p>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#000000' }}>{ticket.seat}</p>
              </div>
            </div>
          </div>

          {/* Watch Button */}
          <div
            className="absolute"
            style={{
              right: '-8px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '6px',
              height: '40px',
              backgroundColor: '#1a1a1a',
              borderRadius: '0 3px 3px 0',
            }}
          />
        </div>
      </div>

      <div className="p-4 text-center border-t-2" style={{ borderColor: '#e5e5e5' }}>
        <p style={{ fontSize: '14px', color: '#666666' }}>
          Previsualización de Apple Watch / WearOS
        </p>
      </div>
    </div>
  );
}
