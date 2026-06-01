import { Link, useLocation } from 'react-router';
import { Home, Calendar, Ticket, Wallet, User, ShieldAlert, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';

interface BottomNavigationProps {
  activeTab: string;
}

export function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const { user } = useAuth();
  const { simulateHaptic, speakText, screenReaderActive } = useAccessibility();
  const location = useLocation();

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  const isUpcomingActive = location.search.includes('filter=upcoming');
  const isCarteleraActive = activeTab === '/' && !isUpcomingActive;

  return (
    <nav 
      className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-45 bg-card/85 backdrop-blur-xl border border-border/80 rounded-3xl shadow-2xl shadow-black/25 transition-all duration-300"
      aria-label="Navegación principal"
    >
      <div className="flex justify-around items-center py-2.5 px-4">
        {/* Cartelera Tab */}
        <Link
          to="/"
          onClick={() => simulateHaptic('click')}
          onMouseEnter={() => handleSpeak("Cartelera")}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
          aria-label="Ir a Cartelera"
          aria-current={isCarteleraActive ? 'page' : undefined}
        >
          <Home
            className="w-5 h-5 transition-all duration-300 hover:scale-110"
            style={{ color: isCarteleraActive ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
          />
          <span 
            className="text-[9px] font-bold tracking-wider uppercase"
            style={{ color: isCarteleraActive ? 'var(--foreground)' : 'var(--muted-foreground)' }}
          >
            Cartelera
          </span>
        </Link>

        {/* Proximamente Tab */}
        <Link
          to="/?filter=upcoming"
          onClick={() => simulateHaptic('click')}
          onMouseEnter={() => handleSpeak("Ver eventos próximos")}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
          aria-label="Ir a Próximamente"
          aria-current={isUpcomingActive ? 'page' : undefined}
        >
          <Calendar
            className="w-5 h-5 transition-all duration-300 hover:scale-110"
            style={{ color: isUpcomingActive ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
          />
          <span 
            className="text-[9px] font-bold tracking-wider uppercase"
            style={{ color: isUpcomingActive ? 'var(--foreground)' : 'var(--muted-foreground)' }}
          >
            Próximamente
          </span>
        </Link>

        {/* Guest user: show login button */}
        {!user ? (
          <Link
            to="/login"
            onClick={() => simulateHaptic('click')}
            onMouseEnter={() => handleSpeak("Iniciar sesión")}
            className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
            aria-label="Iniciar sesión"
            aria-current={activeTab === '/login' ? 'page' : undefined}
          >
            <LogIn
              className="w-5 h-5 transition-all duration-300 hover:scale-110"
              style={{ color: activeTab === '/login' ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
            />
            <span 
              className="text-[9px] font-bold tracking-wider uppercase"
              style={{ color: activeTab === '/login' ? 'var(--foreground)' : 'var(--muted-foreground)' }}
            >
              Ingresar
            </span>
          </Link>
        ) : (
          <>
            {/* Tickets Tab */}
            {user.type === 'user' && (
              <Link
                to="/tickets"
                onClick={() => simulateHaptic('click')}
                onMouseEnter={() => handleSpeak("Mis Boletos")}
                className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
                aria-label="Ir a Mis Boletos"
                aria-current={activeTab === '/tickets' ? 'page' : undefined}
              >
                <Ticket
                  className="w-5 h-5 transition-all duration-300 hover:scale-110"
                  style={{ color: activeTab === '/tickets' ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
                />
                <span 
                  className="text-[9px] font-bold tracking-wider uppercase"
                  style={{ color: activeTab === '/tickets' ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                >
                  Boletos
                </span>
              </Link>
            )}

            {/* Wallet Tab */}
            {user.type === 'user' && (
              <Link
                to="/wallet"
                onClick={() => simulateHaptic('click')}
                onMouseEnter={() => handleSpeak("Cartera")}
                className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
                aria-label="Ir a Cartera digital"
                aria-current={activeTab === '/wallet' ? 'page' : undefined}
              >
                <Wallet
                  className="w-5 h-5 transition-all duration-300 hover:scale-110"
                  style={{ color: activeTab === '/wallet' ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
                />
                <span 
                  className="text-[9px] font-bold tracking-wider uppercase"
                  style={{ color: activeTab === '/wallet' ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                >
                  Cartera
                </span>
              </Link>
            )}

            {/* Admin Dashboard Tab (Only Admin) */}
            {user.type === 'admin' && (
              <Link
                to="/admin"
                onClick={() => simulateHaptic('click')}
                onMouseEnter={() => handleSpeak("Panel administrativo")}
                className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
                aria-label="Ir al Panel de Administración"
                aria-current={activeTab === '/admin' ? 'page' : undefined}
              >
                <ShieldAlert
                  className="w-5 h-5 transition-all duration-300 hover:scale-110"
                  style={{ color: activeTab === '/admin' ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
                />
                <span 
                  className="text-[9px] font-bold tracking-wider uppercase"
                  style={{ color: activeTab === '/admin' ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                >
                  Admin
                </span>
              </Link>
            )}

            {/* Profile Tab */}
            <Link
              to="/profile"
              onClick={() => simulateHaptic('click')}
              onMouseEnter={() => handleSpeak("Mi Perfil")}
              className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl hover:bg-secondary/40 transition-all duration-200"
              aria-label="Ir a Perfil"
              aria-current={activeTab === '/profile' ? 'page' : undefined}
            >
              <User
                className="w-5 h-5 transition-all duration-300 hover:scale-110"
                style={{ color: activeTab === '/profile' ? 'var(--gold-accent)' : 'var(--muted-foreground)' }}
              />
              <span 
                className="text-[9px] font-bold tracking-wider uppercase"
                style={{ color: activeTab === '/profile' ? 'var(--foreground)' : 'var(--muted-foreground)' }}
              >
                Perfil
              </span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
