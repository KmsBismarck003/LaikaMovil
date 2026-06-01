import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useAuth, Ticket } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { ChevronLeft, Calendar, MapPin, Armchair, ZoomIn, ZoomOut, RotateCcw, Flame, CheckCircle } from 'lucide-react';
import { PaymentForm } from '../components/payment';

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, events, addTicket } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const eventItem = events.find((e) => e.id === id);

  const [selectedSection, setSelectedSection] = useState<'VIP' | 'General' | 'Preferente'>('General');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  
  // Seating Map Zoom factor
  const [zoomScale, setZoomScale] = useState(1.0);



  // Predefined occupied seats
  const [occupiedSeats] = useState<Set<string>>(() => {
    const occupied = new Set<string>();
    occupied.add('A-2'); occupied.add('A-3'); occupied.add('A-7');
    occupied.add('B-1'); occupied.add('B-8'); occupied.add('B-9');
    occupied.add('C-4'); occupied.add('C-5'); occupied.add('C-10');
    occupied.add('D-3'); occupied.add('D-6'); occupied.add('D-7');
    return occupied;
  });

  const rows = ['A', 'B', 'C', 'D', 'E'];
  const leftColGroup = ['1', '2', '3'];
  const centerColGroup = ['4', '5', '6', '7'];
  const rightColGroup = ['8', '9', '10'];

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  const handleZoomIn = () => {
    simulateHaptic('click');
    setZoomScale(prev => Math.min(prev + 0.15, 2.0));
    handleSpeak("Aumentando zoom del mapa de asientos");
  };

  const handleZoomOut = () => {
    simulateHaptic('click');
    setZoomScale(prev => Math.max(prev - 0.15, 0.7));
    handleSpeak("Reduciendo zoom del mapa de asientos");
  };

  const handleZoomReset = () => {
    simulateHaptic('click');
    setZoomScale(1.0);
    handleSpeak("Restableciendo escala del mapa de asientos");
  };

  useEffect(() => {
    if (!eventItem) {
      navigate('/');
      return;
    }

    const pending = localStorage.getItem('laikaclub_pending_checkout');
    if (pending) {
      try {
        const parsed = JSON.parse(pending);
        if (parsed.eventId === id) {
          setSelectedSection(parsed.selectedSection || 'General');
          setSelectedSeats(parsed.selectedSeats || []);
          if (user) {
            setShowPayment(true);
          }
        }
      } catch (e) {
        console.error('Error restoring pending checkout', e);
      }
      localStorage.removeItem('laikaclub_pending_checkout');
    }



    handleSpeak(`Detalles del evento de ${eventItem.artist}.`);
  }, [eventItem, id, navigate, user]);

  if (!eventItem) return null;

  // Use pre-sale price if active, otherwise use default catalog price
  const basePrice = eventItem.presale && eventItem.presalePrice ? eventItem.presalePrice : eventItem.price;
  const sectionPriceMultiplier = selectedSection === 'VIP' ? 1.5 : selectedSection === 'Preferente' ? 1.25 : 1.0;
  const singlePrice = Math.round(basePrice * sectionPriceMultiplier);
  const totalAmount = singlePrice * selectedSeats.length;

  const handleSectionSelect = (sec: 'VIP' | 'General' | 'Preferente') => {
    simulateHaptic('click');
    setSelectedSection(sec);
    const updatedPrice = Math.round(basePrice * (sec === 'VIP' ? 1.5 : sec === 'Preferente' ? 1.25 : 1.0));
    handleSpeak(`Sección cambiada a ${sec}. Precio por asiento: ${updatedPrice} pesos.`);
  };

  const handleSeatSelect = (row: string, seat: string) => {
    const seatId = `${row}-${seat}`;
    
    if (occupiedSeats.has(seatId)) {
      simulateHaptic('error');
      handleSpeak(`Asiento ${seat} de la fila ${row} ya está ocupado.`);
      return;
    }

    simulateHaptic('click');
    
    setSelectedSeats((prev) => {
      let nextSeats;
      if (prev.includes(seatId)) {
        nextSeats = prev.filter(s => s !== seatId);
        handleSpeak(`Asiento ${seat} fila ${row} quitado de la selección.`);
      } else {
        nextSeats = [...prev, seatId];
        handleSpeak(`Asiento ${seat} fila ${row} agregado.`);
      }
      return nextSeats;
    });
  };

  const handleProceedToCheckout = () => {
    simulateHaptic('click');

    if (selectedSeats.length === 0) {
      handleSpeak('Por favor selecciona al menos un asiento.');
      return;
    }

    if (!user) {
      const checkoutState = {
        eventId: eventItem.id,
        selectedSection,
        selectedSeats
      };
      localStorage.setItem('laikaclub_pending_checkout', JSON.stringify(checkoutState));
      
      handleSpeak('Inicia sesión o regístrate para proceder al pago.');
      navigate('/login');
      return;
    }

    setShowPayment(true);
    handleSpeak('Completa tus datos de pago.');
  };

  const handlePaymentSubmit = (cardDetails: {
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    cvv: string;
    saveCard: boolean;
  }) => {
    setLoading(true);

    setTimeout(() => {
      if (cardDetails.saveCard) {
        localStorage.setItem(
          'laikaclub_saved_card',
          JSON.stringify({
            cardNumber: cardDetails.cardNumber,
            cardHolder: cardDetails.cardHolder,
            expiry: cardDetails.expiry,
            cvv: cardDetails.cvv
          })
        );
      } else {
        localStorage.removeItem('laikaclub_saved_card');
      }

      selectedSeats.forEach((seatId) => {
        const [row, seat] = seatId.split('-');
        const ticketId = 'TKT-' + Math.floor(10000 + Math.random() * 90000);
        
        const newTicket: Ticket = {
          id: ticketId,
          artistId: eventItem.id,
          artist: eventItem.artist,
          date: eventItem.date,
          time: eventItem.time,
          venue: eventItem.venue,
          row,
          seat,
          image: eventItem.image,
          status: 'active'
        };

        addTicket(newTicket);
      });

      setLoading(false);
      simulateHaptic('success');
      handleSpeak(`Compra de ${selectedSeats.length} boletos procesada con éxito.`);
      
      setSelectedSeats([]);
      setShowPayment(false);
      
      navigate('/tickets');
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {/* Back Link */}
        <Link 
          to="/" 
          onClick={() => simulateHaptic('click')}
          onMouseEnter={() => handleSpeak("Volver a la cartelera")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-6"
          aria-label="Volver a la cartelera de eventos"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Volver a Cartelera</span>
        </Link>

        {/* Large Grid Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: Poster, Section Picker & Seating Map */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Event Header Banner */}
            <div className="bg-card/45 backdrop-blur-md rounded-3xl overflow-hidden border border-border/80 shadow-md">
              <div className="h-56 sm:h-72 relative">
                <img src={eventItem.image} alt={eventItem.artist} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent p-6 flex flex-col justify-end">
                  <h2 
                    className="text-xl sm:text-3xl font-extrabold text-foreground cursor-pointer tracking-tight"
                    onClick={() => handleSpeak(eventItem.artist)}
                  >
                    {eventItem.artist}
                  </h2>
                  <p className="text-muted-foreground text-xs sm:text-sm mt-2 leading-relaxed max-w-xl">{eventItem.description}</p>
                </div>
              </div>
              <div className="p-4 sm:p-5 bg-secondary/10 grid grid-cols-2 gap-4 text-xs text-muted-foreground border-t border-border/40 font-semibold">
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {eventItem.date} • {eventItem.time}</div>
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> {eventItem.venue} • {eventItem.city}</div>
              </div>
            </div>

            {/* Pre-sale Banner Notice */}
            {eventItem.presale && (
              <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl text-xs font-bold text-primary flex items-center gap-2 shadow-sm animate-pulse">
                <Flame className="w-5 h-5 fill-current text-primary flex-shrink-0" />
                <span>Fase de Preventa Exclusiva Activa — Ahorra hoy reservando tus boletos a precio preferencial.</span>
              </div>
            )}

            {/* Section Selector */}
            <div className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-3xl shadow-sm">
              <h3 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-1.5 cursor-pointer border-b border-border/30 pb-2"
                onClick={() => handleSpeak("Paso uno: Selecciona tu sección")}
              >
                <Armchair className="w-4.5 h-4.5 text-primary" />
                <span>1. Selecciona tu Sección</span>
              </h3>
              
              <div className="grid grid-cols-3 gap-3" role="group" aria-label="Secciones del recinto">
                {(['VIP', 'General', 'Preferente'] as const).map((sec) => (
                  <button
                    key={sec}
                    onClick={() => handleSectionSelect(sec)}
                    onMouseEnter={() => handleSpeak(`Sección ${sec}`)}
                    className={`py-4 px-3 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center justify-center gap-1 ${
                      selectedSection === sec
                        ? 'bg-foreground text-background border-foreground shadow-md scale-102'
                        : 'bg-secondary/15 text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary/35'
                    }`}
                    aria-label={`Sección ${sec}`}
                  >
                    <span className="text-sm font-extrabold">{sec}</span>
                    <span className="text-[10px] opacity-75 font-normal">
                      {sec === 'VIP' ? '+50%' : sec === 'Preferente' ? '+25%' : 'Precio base'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Seating Map Container */}
            <div className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-3xl shadow-sm relative">
              
              {/* Zoom Controls Overlay */}
              <div className="absolute top-5 right-5 flex items-center bg-secondary/50 backdrop-blur-sm border border-border/70 rounded-xl p-1 gap-1.5 z-20">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1.5 hover:bg-card rounded-lg text-foreground transition-all"
                  title="Acercar mapa"
                  aria-label="Acercar mapa"
                >
                  <ZoomIn className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1.5 hover:bg-card rounded-lg text-foreground transition-all"
                  title="Alejar mapa"
                  aria-label="Alejar mapa"
                >
                  <ZoomOut className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomReset}
                  className="p-1.5 hover:bg-card rounded-lg text-foreground transition-all"
                  title="Restablecer tamaño"
                  aria-label="Restablecer tamaño"
                >
                  <RotateCcw className="w-4.5 h-4.5" />
                </button>
                <span className="text-[10px] font-mono font-bold px-1.5 select-none">
                  {Math.round(zoomScale * 100)}%
                </span>
              </div>

              <h3 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-6 cursor-pointer border-b border-border/30 pb-2 pr-28"
                onClick={() => handleSpeak("Paso dos: Selecciona tus asientos")}
              >
                2. Selecciona tus Asientos
              </h3>
              
              {/* Screen Graphic */}
              <div className="relative mb-10 text-center">
                <div className="w-2/3 h-1.5 bg-muted-foreground/30 rounded-full mx-auto shadow-sm" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-2.5 block">
                  Pantalla / Escenario
                </span>
              </div>

              {/* Scrollable grid area */}
              <div className="overflow-auto w-full py-6 border border-border/20 rounded-2xl bg-secondary/5 min-h-[300px] flex justify-start lg:justify-center items-start">
                <div 
                  className="space-y-4 flex flex-col items-center justify-center min-w-[350px] mx-auto p-4"
                  style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: 'top center',
                    transition: 'transform 0.15s ease-out'
                  }}
                  role="rowgroup"
                >
                  {rows.map((row) => (
                    <div key={row} className="flex items-center gap-2.5" role="row" aria-label={`Fila ${row}`}>
                      <span className="w-4 text-xs font-extrabold text-muted-foreground text-center select-none">{row}</span>
                      
                      {/* Left Columns Group */}
                      <div className="flex gap-1.5">
                        {leftColGroup.map((seat) => {
                          const seatId = `${row}-${seat}`;
                          const isOccupied = occupiedSeats.has(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <button
                              key={seat}
                              disabled={isOccupied}
                              onClick={() => handleSeatSelect(row, seat)}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[9px] sm:text-xs font-bold border transition-all ${
                                isOccupied 
                                  ? 'bg-secondary/20 text-muted-foreground/35 border-transparent cursor-not-allowed line-through'
                                  : isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-extrabold scale-105 shadow-sm'
                                    : 'bg-card hover:bg-secondary/40 text-foreground border-border/80'
                              }`}
                              style={{
                                backgroundColor: isSelected ? 'var(--primary)' : undefined,
                                color: isSelected ? 'var(--primary-foreground)' : undefined,
                              }}
                              aria-label={`Asiento ${seat} de la fila ${row} ${isOccupied ? 'ocupado' : isSelected ? 'seleccionado' : 'disponible'}`}
                              aria-pressed={isSelected}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>

                      <div className="w-3 sm:w-4 flex-shrink-0" aria-hidden="true" />

                      {/* Center Columns Group */}
                      <div className="flex gap-1.5">
                        {centerColGroup.map((seat) => {
                          const seatId = `${row}-${seat}`;
                          const isOccupied = occupiedSeats.has(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <button
                              key={seat}
                              disabled={isOccupied}
                              onClick={() => handleSeatSelect(row, seat)}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[9px] sm:text-xs font-bold border transition-all ${
                                isOccupied 
                                  ? 'bg-secondary/20 text-muted-foreground/35 border-transparent cursor-not-allowed line-through'
                                  : isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-extrabold scale-105 shadow-sm'
                                    : 'bg-card hover:bg-secondary/40 text-foreground border-border/80'
                              }`}
                              style={{
                                backgroundColor: isSelected ? 'var(--primary)' : undefined,
                                color: isSelected ? 'var(--primary-foreground)' : undefined,
                              }}
                              aria-label={`Asiento ${seat} de la fila ${row} ${isOccupied ? 'ocupado' : isSelected ? 'seleccionado' : 'disponible'}`}
                              aria-pressed={isSelected}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>

                      <div className="w-3 sm:w-4 flex-shrink-0" aria-hidden="true" />

                      {/* Right Columns Group */}
                      <div className="flex gap-1.5">
                        {rightColGroup.map((seat) => {
                          const seatId = `${row}-${seat}`;
                          const isOccupied = occupiedSeats.has(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <button
                              key={seat}
                              disabled={isOccupied}
                              onClick={() => handleSeatSelect(row, seat)}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[9px] sm:text-xs font-bold border transition-all ${
                                isOccupied 
                                  ? 'bg-secondary/20 text-muted-foreground/35 border-transparent cursor-not-allowed line-through'
                                  : isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-extrabold scale-105 shadow-sm'
                                    : 'bg-card hover:bg-secondary/40 text-foreground border-border/80'
                              }`}
                              style={{
                                backgroundColor: isSelected ? 'var(--primary)' : undefined,
                                color: isSelected ? 'var(--primary-foreground)' : undefined,
                              }}
                              aria-label={`Asiento ${seat} de la fila ${row} ${isOccupied ? 'ocupado' : isSelected ? 'seleccionado' : 'disponible'}`}
                              aria-pressed={isSelected}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>

                      <span className="w-4 text-xs font-extrabold text-muted-foreground text-center select-none">{row}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legends */}
              <div className="flex justify-center gap-4 mt-8 pt-4 border-t border-border/30 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border border-border/70 bg-card inline-block" />
                  <span>Disponible</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-primary inline-block" />
                  <span>Tu Selección</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-secondary/20 line-through inline-block" />
                  <span>Ocupado</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Sticky Checkout / Payment Summary Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-[120px] space-y-6">
            
            {!showPayment ? (
              <div className="bg-card/45 backdrop-blur-md border border-border/80 p-6 rounded-3xl shadow-lg flex flex-col gap-5">
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-widest text-muted-foreground border-b border-border/35 pb-2">
                    Resumen de Compra
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-border/30 text-xs">
                    <span className="text-muted-foreground font-semibold">Evento</span>
                    <span className="font-bold text-right">{eventItem.artist}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30 text-xs">
                    <span className="text-muted-foreground font-semibold">Sección</span>
                    <span className="font-bold text-right">{selectedSection}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30 text-xs">
                    <span className="text-muted-foreground font-semibold">Precio Unitario</span>
                    <span className="font-bold text-right">${singlePrice} MXN</span>
                  </div>
                  
                  <div className="py-2 text-xs">
                    <span className="text-muted-foreground font-semibold block mb-1.5">Asientos Seleccionados ({selectedSeats.length})</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSeats.length > 0 ? (
                        selectedSeats.map(s => {
                          const [r, st] = s.split('-');
                          return (
                            <span key={s} className="px-2.5 py-1 bg-secondary text-foreground rounded-lg font-mono font-bold border border-border/60">
                              {r}-{st}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-muted-foreground italic text-[11px]">Ningún asiento seleccionado aún</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-secondary/25 p-4 rounded-2xl flex justify-between items-center mt-2 border border-border/50">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Total a pagar</span>
                  <h3 className="font-extrabold text-lg text-primary">${totalAmount} MXN</h3>
                </div>

                <button
                  onClick={handleProceedToCheckout}
                  disabled={selectedSeats.length === 0}
                  className="w-full py-4 bg-primary text-primary-foreground disabled:opacity-55 hover:opacity-90 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-md transition-all mt-2"
                  aria-label="Confirmar Compra de Entradas"
                >
                  <span>Proceder al Pago (${totalAmount} MXN)</span>
                </button>
              </div>
            ) : (
              <PaymentForm
                totalAmount={totalAmount}
                selectedSeats={selectedSeats}
                onSubmit={handlePaymentSubmit}
                onCancel={() => setShowPayment(false)}
                loading={loading}
              />
            )}
            
          </div>
        </div>
      </main>

      <FloatingThemeToggle />
    </div>
  );
}
