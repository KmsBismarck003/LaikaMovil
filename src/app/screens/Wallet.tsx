import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, Ticket } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { BottomNavigation } from '../components/ui/BottomNavigation';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { Wallet as WalletIcon, ChevronLeft, ChevronRight, MapPin, ShieldCheck } from 'lucide-react';

export function Wallet() {
  const { user } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [activeTicketIndex, setActiveTicketIndex] = useState(0);

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  const tickets = user.tickets;
  const activeTicket: Ticket | undefined = tickets[activeTicketIndex];

  const handlePrevTicket = () => {
    if (activeTicketIndex > 0) {
      simulateHaptic('click');
      const prevIndex = activeTicketIndex - 1;
      setActiveTicketIndex(prevIndex);
      handleSpeak(`Cambiado a boleto anterior de ${tickets[prevIndex].artist}`);
    }
  };

  const handleNextTicket = () => {
    if (activeTicketIndex < tickets.length - 1) {
      simulateHaptic('click');
      const nextIndex = activeTicketIndex + 1;
      setActiveTicketIndex(nextIndex);
      handleSpeak(`Cambiado a siguiente boleto de ${tickets[nextIndex].artist}`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <main className="flex-1 w-full max-w-md lg:max-w-2xl mx-auto px-4 pt-6 flex flex-col justify-between">
        
        {/* Title */}
        <div className="mb-6">
          <h2 
            className="text-lg font-bold flex items-center gap-2 cursor-pointer"
            onClick={() => handleSpeak("Cartera Digital")}
            onMouseEnter={() => handleSpeak("Cartera Digital")}
          >
            <WalletIcon className="w-5 h-5 text-primary" />
            <span>Cartera Digital</span>
          </h2>
          <p className="text-xs text-muted-foreground">Tus pases de acceso rápido en un solo lugar</p>
        </div>

        {tickets.length > 0 && activeTicket ? (
          <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
            
            {/* Ticket Carousel Nav */}
            {tickets.length > 1 && (
              <div className="flex items-center justify-between mb-4 bg-secondary/30 p-2 rounded-xl border border-border/60">
                <button
                  onClick={handlePrevTicket}
                  disabled={activeTicketIndex === 0}
                  className="p-1.5 hover:bg-card disabled:opacity-30 rounded-lg"
                  aria-label="Ver boleto anterior"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Boleto {activeTicketIndex + 1} de {tickets.length}
                </span>
                <button
                  onClick={handleNextTicket}
                  disabled={activeTicketIndex === tickets.length - 1}
                  className="p-1.5 hover:bg-card disabled:opacity-30 rounded-lg"
                  aria-label="Ver siguiente boleto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Ticket Pass Card */}
            <div className="bg-card/45 backdrop-blur-md border-2 border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
              
              {/* Header Info */}
              <div className="p-5 border-b border-dashed border-border/50 bg-secondary/15 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-border/20 flex-shrink-0">
                  <img src={activeTicket.image} alt={activeTicket.artist} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base leading-tight">{activeTicket.artist}</h3>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-primary" /> {activeTicket.venue}
                  </p>
                </div>
              </div>

              {/* Pass details */}
              <div className="p-5 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-0.5">Fecha y Hora</p>
                  <p className="font-semibold">{activeTicket.date} • {activeTicket.time}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-0.5">Asiento</p>
                  <p className="font-semibold">Fila {activeTicket.row}, Asiento {activeTicket.seat}</p>
                </div>
              </div>

              {/* QR Container */}
              <div className="bg-secondary/10 p-6 flex flex-col items-center justify-center border-t border-dashed border-border/50">
                
                {/* Simulated QR Code using SVG */}
                <div 
                  className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-center border-4"
                  style={{ borderColor: activeTicket.status === 'active' ? 'var(--primary)' : '#a1a1aa' }}
                >
                  <svg 
                    width="140" 
                    height="140" 
                    viewBox="0 0 100 100" 
                    className="text-black"
                    role="img" 
                    aria-label={`Código QR de boleto ${activeTicket.id}`}
                  >
                    {/* Corners */}
                    <rect x="0" y="0" width="25" height="25" fill="currentColor" />
                    <rect x="3" y="3" width="19" height="19" fill="white" />
                    <rect x="7" y="7" width="11" height="11" fill="currentColor" />

                    <rect x="75" y="0" width="25" height="25" fill="currentColor" />
                    <rect x="78" y="3" width="19" height="19" fill="white" />
                    <rect x="82" y="7" width="11" height="11" fill="currentColor" />

                    <rect x="0" y="75" width="25" height="25" fill="currentColor" />
                    <rect x="3" y="78" width="19" height="19" fill="white" />
                    <rect x="7" y="82" width="11" height="11" fill="currentColor" />

                    {/* QR Code detailed mock grid pattern */}
                    <rect x="35" y="10" width="5" height="15" fill="currentColor" />
                    <rect x="50" y="5" width="10" height="5" fill="currentColor" />
                    <rect x="40" y="30" width="15" height="5" fill="currentColor" />
                    <rect x="10" y="35" width="5" height="10" fill="currentColor" />
                    <rect x="25" y="45" width="20" height="5" fill="currentColor" />
                    <rect x="65" y="35" width="5" height="20" fill="currentColor" />
                    <rect x="70" y="45" width="15" height="5" fill="currentColor" />
                    <rect x="90" y="30" width="5" height="15" fill="currentColor" />

                    <rect x="35" y="60" width="10" height="5" fill="currentColor" />
                    <rect x="55" y="55" width="5" height="15" fill="currentColor" />
                    <rect x="30" y="70" width="5" height="20" fill="currentColor" />
                    <rect x="45" y="75" width="15" height="5" fill="currentColor" />
                    <rect x="65" y="70" width="10" height="10" fill="currentColor" />
                    <rect x="70" y="85" width="20" height="5" fill="currentColor" />
                    <rect x="90" y="65" width="5" height="10" fill="currentColor" />
                    
                    {/* Small center logo block */}
                    <rect x="42" y="42" width="16" height="16" fill="white" />
                    <rect x="45" y="45" width="10" height="10" fill="currentColor" />
                  </svg>
                </div>

                <p className="text-[10px] font-mono mt-4 text-muted-foreground select-all">{activeTicket.id}</p>
                
                {/* Active/Used state text */}
                <div className="mt-4 flex items-center gap-1.5">
                  <ShieldCheck className={`w-4 h-4 ${activeTicket.status === 'active' ? 'text-green-500' : 'text-muted-foreground'}`} />
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTicket.status === 'active' ? 'text-green-500' : 'text-muted-foreground'}`}>
                    {activeTicket.status === 'active' ? 'Pase Válido para Entrar' : 'Boleto ya Canjeado'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-card/25 rounded-2xl border border-dashed border-border p-6 max-w-sm mx-auto w-full">
            <p className="text-xs text-muted-foreground font-semibold mb-4">No tienes pases cargados en tu cartera.</p>
            <button 
              onClick={() => navigate('/')}
              className="bg-primary text-primary-foreground px-5 py-3 rounded-xl text-xs font-bold shadow-sm"
            >
              Comprar Boletos
            </button>
          </div>
        )}
      </main>

      <FloatingThemeToggle />
      <BottomNavigation activeTab="/wallet" />
    </div>
  );
}
