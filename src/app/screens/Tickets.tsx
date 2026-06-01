import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { BottomNavigation } from '../components/ui/BottomNavigation';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { Ticket as TicketIcon, Calendar, MapPin, ArrowRight } from 'lucide-react';

export function Tickets() {
  const { user } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'used'>('all');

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

  const filteredTickets = user.tickets.filter(t => {
    if (statusFilter === 'active') return t.status === 'active';
    if (statusFilter === 'used') return t.status === 'used';
    return true;
  });

  const handleTicketClick = (id: string, artistName: string) => {
    simulateHaptic('click');
    handleSpeak(`Cargando boleto para ${artistName}`);
    navigate('/wallet');
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Title */}
        <div className="flex items-center justify-between border-b border-border/30 pb-4">
          <div>
            <h2 
              className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2 cursor-pointer"
              onClick={() => handleSpeak("Mis Entradas")}
              onMouseEnter={() => handleSpeak("Mis Entradas")}
            >
              <TicketIcon className="w-6 h-6 text-primary" />
              <span>Mis Entradas</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">Acceso digital rápido y seguro para tus eventos</p>
          </div>
        </div>

        {/* Filter status tab group */}
        <div className="flex bg-secondary/40 p-1.5 rounded-2xl max-w-md gap-1 border border-border/50" role="tablist" aria-label="Filtrar por estado del boleto">
          {(['all', 'active', 'used'] as const).map((status) => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                simulateHaptic('click');
                handleSpeak(`Filtrando boletos: ${status === 'all' ? 'todos' : status === 'active' ? 'activos' : 'canjeados'}`);
              }}
              role="tab"
              aria-selected={statusFilter === status}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold capitalize transition-all ${
                statusFilter === status
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {status === 'all' ? 'Todos' : status === 'active' ? 'Activos' : status === 'used' ? 'Canjeados' : 'Inválidos'}
            </button>
          ))}
        </div>

        {/* Ticket Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTickets.length > 0 ? (
            filteredTickets.map((t) => (
              <div
                key={t.id}
                onClick={() => handleTicketClick(t.id, t.artist)}
                onMouseEnter={() => handleSpeak(`Boleto para ${t.artist} en fila ${t.row} asiento ${t.seat}. Estado: ${t.status === 'active' ? 'activo' : 'canjeado'}`)}
                className="bg-card/45 backdrop-blur-md border border-border/80 rounded-3xl overflow-hidden shadow-sm flex flex-col cursor-pointer group hover:bg-secondary/15 transition-all hover:border-primary/20 hover:shadow-md active:scale-[0.99]"
                role="button"
                tabIndex={0}
                aria-label={`Boleto para ${t.artist} el día ${t.date} en fila ${t.row} asiento ${t.seat}. Estado del boleto: ${t.status === 'active' ? 'activo' : 'usado'}`}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    handleTicketClick(t.id, t.artist);
                  }
                }}
              >
                {/* Top/Side image layout */}
                <div className="aspect-[16/10] w-full overflow-hidden relative border-b border-border/40">
                  <img src={t.image} alt={t.artist} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                  <span className={`absolute top-3 right-3 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-sm ${
                    t.status === 'active' 
                      ? 'bg-green-500 text-white border-transparent' 
                      : 'bg-primary text-primary-foreground border-transparent'
                  }`}>
                    {t.status === 'active' ? 'ACTIVO' : 'CANJEADO'}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-base leading-tight group-hover:text-primary transition-colors truncate">
                      {t.artist}
                    </h3>
                    <div className="space-y-0.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {t.date} • {t.time}</p>
                      <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {t.venue}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-border/30 pt-4">
                    <span className="text-xs font-bold text-muted-foreground uppercase">
                      Fila <strong className="text-foreground font-extrabold">{t.row}</strong> • Asiento <strong className="text-foreground font-extrabold">{t.seat}</strong>
                    </span>
                    <span className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1">
                      <span>Pase Digital</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 bg-card/25 rounded-3xl border border-dashed border-border p-6">
              <p className="text-xs text-muted-foreground font-semibold">No se encontraron boletos en esta sección.</p>
              <Link 
                to="/" 
                className="mt-4 inline-block bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm"
              >
                Comprar Boletos
              </Link>
            </div>
          )}
        </div>
      </main>

      <FloatingThemeToggle />
      <BottomNavigation activeTab="/tickets" />
    </div>
  );
}
