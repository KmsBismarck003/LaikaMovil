import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { BottomNavigation } from '../components/ui/BottomNavigation';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { Search, Calendar, MapPin, Tag, ChevronRight, UserCheck, ShieldAlert, ArrowUpRight, Flame } from 'lucide-react';

export function Home() {
  const { user, events } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'featured' | 'under1000' | 'upcoming' | 'presale'>('all');

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  // Sync state with BottomNavigation tabs/query search params
  useEffect(() => {
    if (location.search.includes('filter=upcoming')) {
      setSelectedFilter('upcoming');
    } else if (location.search.includes('filter=presale')) {
      setSelectedFilter('presale');
    } else {
      setSelectedFilter('all');
    }
  }, [location.search]);

  const handleEventClick = (id: string, name: string) => {
    simulateHaptic('click');
    handleSpeak(`Abriendo evento de ${name}`);
    navigate(`/event/${id}`);
  };

  // Filter logic combining Search Query, Selected Categories, Cities, and Months.
  const filteredEvents = events.filter((e) => {
    const artistMatch = e.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const venueMatch = e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = e.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!(artistMatch || venueMatch || descMatch)) return false;
    
    // Category filters
    if (selectedFilter === 'featured' && !e.featured) return false;
    if (selectedFilter === 'under1000') {
      const activePrice = e.presale && e.presalePrice ? e.presalePrice : e.price;
      if (activePrice > 1000) return false;
    }
    if (selectedFilter === 'upcoming' && !e.upcoming) return false;
    if (selectedFilter === 'presale' && !e.presale) return false;

    // City filters
    if (selectedCity !== 'all' && e.city.toLowerCase() !== selectedCity.toLowerCase()) return false;

    // Month date filters
    if (selectedMonth !== 'all') {
      const monthLower = selectedMonth.toLowerCase();
      if (!e.date.toLowerCase().includes(monthLower)) return false;
    }
    
    return true;
  });

  // Extract unique cities dynamically from events catalog
  const availableCities = Array.from(new Set(events.map(e => e.city)));
  const availableMonths = ['Jun', 'Jul'];

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        
        {/* Banner - Luxury wide hero banner */}
        <div 
          className="relative h-56 sm:h-72 lg:h-96 rounded-3xl overflow-hidden border border-border/80 shadow-lg cursor-pointer group"
          onClick={() => handleEventClick('e2', 'Parcels')}
          onMouseEnter={() => handleSpeak("Concierto destacado en preventa exclusiva: Parcels en Auditorio Telmex Guadalajara")}
        >
          <img 
            src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1600&q=80" 
            alt="Concierto destacado" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/25 to-transparent p-6 sm:p-8 flex flex-col justify-end">
            <span className="bg-primary border border-border text-primary-foreground text-[10px] sm:text-xs font-extrabold uppercase px-3 py-1 rounded-full w-max mb-3 tracking-widest flex items-center gap-1.5 shadow-md">
              <Flame className="w-4 h-4 fill-current animate-pulse" />
              <span>Preventa Exclusiva Activa</span>
            </span>
            <h3 className="text-foreground text-2xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-2">
              Parcels <ArrowUpRight className="w-6 h-6 opacity-85 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </h3>
            <p className="text-muted-foreground text-xs sm:text-sm mt-2 max-w-xl">
              Disfruta del mejor funk-pop australiano en directo en el Auditorio Telmex, Guadalajara. Compra hoy y obtén precio preferencial de $1,000 MXN en preventa.
            </p>
          </div>
        </div>

        {/* Title, Quick Access & Filters section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 
                className="font-extrabold text-xl sm:text-2xl tracking-tight text-foreground flex items-center gap-2.5 cursor-pointer"
                onClick={() => handleSpeak(selectedFilter === 'upcoming' ? 'Eventos Próximos' : selectedFilter === 'presale' ? 'Preventas Activas' : 'Cartelera de Conciertos')}
              >
                <Tag className="w-5 h-5 text-primary" />
                <span>
                  {selectedFilter === 'upcoming' ? 'Eventos Próximos' : selectedFilter === 'presale' ? 'Preventas Activas' : 'Cartelera de Conciertos'}
                </span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">Explora eventos y adquiere accesos seguros</p>
            </div>
            
            <div className="flex gap-2">
              {user?.type === 'admin' && (
                <Link 
                  to="/admin" 
                  onClick={() => simulateHaptic('click')}
                  className="border border-border/80 hover:bg-secondary bg-card px-4 py-2 rounded-xl text-xs font-bold text-foreground flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <ShieldAlert className="w-4 h-4 text-primary" />
                  <span>Panel Admin</span>
                </Link>
              )}

              {user?.type === 'operator' && (
                <Link 
                  to="/staff" 
                  onClick={() => simulateHaptic('click')}
                  className="border border-border/80 hover:bg-secondary bg-card px-4 py-2 rounded-xl text-xs font-bold text-foreground flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <UserCheck className="w-4 h-4 text-primary" />
                  <span>Terminal Staff</span>
                </Link>
              )}
            </div>
          </div>

          {/* Search bar & Grid select filters */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar artista, recinto o ciudad..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-secondary/35 border border-border/80 focus:border-primary/50 rounded-xl text-sm"
                aria-label="Buscar eventos"
              />
            </div>

            <div>
              <select
                id="cityFilter"
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  simulateHaptic('click');
                  handleSpeak(`Filtrando por ciudad: ${e.target.value === 'all' ? 'todas' : e.target.value}`);
                }}
                className="w-full bg-secondary/35 border border-border/80 p-3.5 rounded-xl text-xs font-semibold focus:border-primary/50"
                aria-label="Filtrar por Ciudad"
              >
                <option value="all">Todas las ciudades (México)</option>
                {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <select
                id="monthFilter"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  simulateHaptic('click');
                  handleSpeak(`Filtrando por mes: ${e.target.value === 'all' ? 'todos' : e.target.value}`);
                }}
                className="w-full bg-secondary/35 border border-border/80 p-3.5 rounded-xl text-xs font-semibold focus:border-primary/50"
                aria-label="Filtrar por Mes"
              >
                <option value="all">Todos los meses (2026)</option>
                {availableMonths.map(m => (
                  <option key={m} value={m}>
                    {m === 'Jun' ? 'Junio' : 'Julio'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Filtros rápidos">
            {(['all', 'featured', 'presale', 'upcoming', 'under1000'] as const).map((filterVal) => (
              <button
                key={filterVal}
                onClick={() => {
                  setSelectedFilter(filterVal);
                  if (filterVal === 'all') navigate('/');
                  simulateHaptic('click');
                  handleSpeak(`Filtrando por ${filterVal}`);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex-shrink-0 ${
                  selectedFilter === filterVal
                    ? 'bg-foreground text-background border-foreground shadow-sm scale-102'
                    : 'bg-card/45 text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary/40'
                }`}
              >
                {filterVal === 'all' ? 'Todos' :
                 filterVal === 'featured' ? 'Destacados' :
                 filterVal === 'presale' ? 'Preventas' :
                 filterVal === 'upcoming' ? 'Próximamente' :
                 'Menos de $1,000 MXN'}
              </button>
            ))}
          </div>
        </div>

        {/* Events Catalog Responsive Multi-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((e) => (
              <div
                key={e.id}
                onClick={() => handleEventClick(e.id, e.artist)}
                onMouseEnter={() => handleSpeak(`${e.artist} en ${e.venue}. Precio ${e.presale ? e.presalePrice : e.price} pesos.`)}
                className="bg-card/45 backdrop-blur-md hover:bg-secondary/15 rounded-3xl border border-border/80 overflow-hidden flex flex-col cursor-pointer group active:scale-[0.99] transition-all duration-300 shadow-sm hover:shadow-md hover:border-primary/20 animate-fadeIn"
                role="button"
                tabIndex={0}
                aria-label={`Ver detalles de ${e.artist} el día ${e.date} en ${e.venue}, ${e.city}. Precio: ${e.presale ? e.presalePrice : e.price} pesos.`}
              >
                {/* Image header container */}
                <div className="aspect-[16/10] w-full overflow-hidden relative border-b border-border/40">
                  <img 
                    src={e.image} 
                    alt={e.artist} 
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    {e.presale && (
                      <span className="bg-primary text-primary-foreground text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        Preventa
                      </span>
                    )}
                    {e.upcoming && (
                      <span className="bg-blue-500 text-white text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        Próximamente
                      </span>
                    )}
                    {e.featured && (
                      <span className="bg-green-500 text-white text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        Destacado
                      </span>
                    )}
                  </div>
                </div>

                {/* Card text content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-base leading-tight group-hover:text-primary transition-colors truncate">
                        {e.artist}
                      </h4>
                      <div className="text-right flex-shrink-0">
                        {e.presale ? (
                          <>
                            <span className="text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                              ${e.presalePrice} MXN
                            </span>
                            <span className="block text-[10px] text-muted-foreground line-through mt-0.5">
                              ${e.price} MXN
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                            ${e.price} MXN
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground line-clamp-2 h-8 leading-normal">
                      {e.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground pt-3 border-t border-border/30">
                    <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {e.date} • {e.time}</p>
                    <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> {e.venue} • {e.city}</p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-primary uppercase tracking-wider pt-2">
                    <span>{e.presale ? 'Comprar en Preventa' : e.upcoming ? 'Ver Detalles' : 'Comprar Boletos'}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 bg-card/25 rounded-3xl border border-dashed border-border/80 p-6">
              <p className="text-xs text-muted-foreground font-semibold">No se encontraron conciertos con los filtros actuales.</p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedCity('all'); setSelectedMonth('all'); setSelectedFilter('all'); }}
                className="mt-4 text-xs font-bold text-primary hover:underline"
              >
                Restablecer todos los filtros
              </button>
            </div>
          )}
        </div>
      </main>

      <FloatingThemeToggle />
      <BottomNavigation activeTab="/" />
    </div>
  );
}
