import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth, Ticket } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { 
  Scan, CheckCircle, XCircle, AlertTriangle, Search, 
  HelpCircle, ChevronLeft, LogOut, RefreshCw, Sparkles 
} from 'lucide-react';

export function StaffTerminal() {
  const { 
    user, events, scanLogs, validateTicketScan, 
    allUsers, updateTicket, clearScanLogs, logout 
  } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [selectedEventId, setSelectedEventId] = useState('');
  const [ticketInput, setTicketInput] = useState('');
  const [scanResult, setScanResult] = useState<{
    status: 'idle' | 'success' | 'error' | 'duplicate';
    message: string;
  }>({ status: 'idle', message: '' });

  const [searchCode, setSearchCode] = useState('');
  const [foundTicketInfo, setFoundTicketInfo] = useState<{
    ticket: Ticket;
    ownerName: string;
    ownerEmail: string;
  } | null>(null);

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.type !== 'operator' && user.type !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  if (!user || (user.type !== 'operator' && user.type !== 'admin')) {
    return null;
  }

  const handleEventChange = (id: string) => {
    setSelectedEventId(id);
    simulateHaptic('click');
    const ev = events.find(e => e.id === id);
    handleSpeak(`Cambiado a escanear boletos para el evento: ${ev ? ev.artist : 'Desconocido'}`);
    setScanResult({ status: 'idle', message: '' });
  };

  const handleScanSubmit = (codeToScan: string) => {
    if (!codeToScan) return;
    simulateHaptic('click');

    const result = validateTicketScan(codeToScan, selectedEventId);
    
    if (result.status === 'success') {
      simulateHaptic('success');
      setScanResult({ status: 'success', message: result.message });
    } else if (result.status === 'duplicate') {
      simulateHaptic('error');
      setScanResult({ status: 'duplicate', message: result.message });
    } else {
      simulateHaptic('warning');
      setScanResult({ status: 'error', message: result.message });
    }

    setTicketInput('');
    handleSpeak(`Resultado del escaneo: ${result.message}`);
  };

  const handleTicketSearch = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('click');

    if (!searchCode) {
      handleSpeak('Por favor ingrese un código de boleto.');
      return;
    }

    let ticketFound: Ticket | null = null;
    let ownerName = '';
    let ownerEmail = '';

    allUsers.forEach(u => {
      const t = u.tickets.find(tk => tk.id.toLowerCase() === searchCode.toLowerCase());
      if (t) {
        ticketFound = t;
        ownerName = u.name;
        ownerEmail = u.email;
      }
    });

    if (ticketFound) {
      setFoundTicketInfo({
        ticket: ticketFound,
        ownerName,
        ownerEmail
      });
      handleSpeak(`Boleto ${searchCode} encontrado.`);
      simulateHaptic('success');
    } else {
      setFoundTicketInfo(null);
      handleSpeak(`Boleto ${searchCode} no encontrado.`);
      simulateHaptic('error');
    }
  };

  const toggleTicketStatus = (tktId: string, currentStatus: Ticket['status']) => {
    simulateHaptic('click');
    const newStatus: Ticket['status'] = currentStatus === 'active' ? 'invalid' : 'active';
    updateTicket(tktId, { status: newStatus });
    
    if (foundTicketInfo) {
      setFoundTicketInfo({
        ...foundTicketInfo,
        ticket: { ...foundTicketInfo.ticket, status: newStatus }
      });
    }
    handleSpeak(`Estado del boleto cambiado.`);
  };

  const totalScanned = scanLogs.length;
  const successCount = scanLogs.filter(l => l.status === 'success').length;
  const duplicateCount = scanLogs.filter(l => l.status === 'duplicate').length;
  const errorCount = scanLogs.filter(l => l.status === 'error').length;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-[53px] z-30">
        <div className="flex items-center gap-3">
          <Link to="/profile" className="p-2 hover:bg-secondary rounded-lg" aria-label="Ir al perfil">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-base font-bold flex items-center gap-1.5 cursor-pointer" onClick={() => handleSpeak("Terminal de Operador")}>
              <Scan className="w-4 h-4 text-primary" />
              <span>Terminal de Operador</span>
            </h2>
            <p className="text-[10px] text-muted-foreground">LaikaClub • Control de Acceso</p>
          </div>
        </div>

        <button
          onClick={() => {
            simulateHaptic('warning');
            logout();
            navigate('/login');
          }}
          className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg border border-transparent hover:border-destructive/20"
          aria-label="Cerrar sesión"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 w-full max-w-md lg:max-w-3xl mx-auto px-4 pt-6 space-y-6">
        
        {/* Event Selection Selector */}
        <section className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-2xl shadow-sm">
          <h3 
            className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 cursor-pointer"
            onClick={() => handleSpeak("Seleccionar Evento Activo")}
          >
            1. Seleccionar Evento Activo
          </h3>
          <select
            value={selectedEventId}
            onChange={(e) => handleEventChange(e.target.value)}
            className="w-full bg-input-background text-foreground border border-border/80 p-3.5 rounded-xl font-bold text-sm focus:border-primary/50"
            aria-label="Seleccionar evento para validar boletos"
          >
            {events.map(ev => (
              <option key={ev.id} value={ev.id}>
                {ev.artist} ({ev.venue}) - {ev.date}
              </option>
            ))}
          </select>
        </section>

        {/* Scan Simulator Panel */}
        <section className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-2xl shadow-sm">
          <h3 
            className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2 cursor-pointer"
            onClick={() => handleSpeak("Escanear boletos")}
          >
            <Scan className="w-4 h-4 text-primary" />
            <span>2. Escanear Boletos (Simulador)</span>
          </h3>

          {/* Scanner viewfinder mockup */}
          <div className="relative border border-dashed border-border/80 rounded-xl h-44 flex flex-col items-center justify-center bg-secondary/15 overflow-hidden mb-5">
            {scanResult.status === 'idle' && (
              <>
                <div className="w-16 h-16 border border-muted-foreground/30 rounded-lg flex items-center justify-center animate-pulse">
                  <Scan className="w-8 h-8 text-muted-foreground/45" />
                </div>
                <p className="text-xs text-muted-foreground font-semibold mt-3">Cámara lista para escanear</p>
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 animate-bounce" />
              </>
            )}

            {scanResult.status === 'success' && (
              <div className="text-center p-4">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                <p className="text-sm font-bold text-green-500 mt-2">✓ ACCESO PERMITIDO</p>
                <p className="text-xs text-muted-foreground mt-1">{scanResult.message}</p>
              </div>
            )}

            {scanResult.status === 'duplicate' && (
              <div className="text-center p-4">
                <AlertTriangle className="w-12 h-12 text-primary mx-auto" />
                <p className="text-sm font-bold text-primary mt-2">⚠ DUPLICADO / COPIA DETECTADA</p>
                <p className="text-xs text-muted-foreground mt-1">{scanResult.message}</p>
              </div>
            )}

            {scanResult.status === 'error' && (
              <div className="text-center p-4">
                <XCircle className="w-12 h-12 text-red-500 mx-auto" />
                <p className="text-sm font-bold text-red-500 mt-2">✗ ACCESO DENEGADO</p>
                <p className="text-xs text-muted-foreground mt-1">{scanResult.message}</p>
              </div>
            )}
          </div>

          {/* Action simulator test tiles */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Digitar código de boleto (Ej: TKT-1001)"
                value={ticketInput}
                onChange={e => setTicketInput(e.target.value)}
                className="flex-1 text-sm py-3 px-4 font-mono uppercase bg-secondary/20 border border-border focus:border-primary/50 rounded-xl"
                aria-label="Código de boleto manual"
              />
              <button
                onClick={() => handleScanSubmit(ticketInput)}
                className="bg-primary text-primary-foreground hover:opacity-90 px-6 rounded-xl text-xs font-bold font-mono shadow-sm"
              >
                Validar
              </button>
            </div>

            {/* Test Tiles */}
            <div>
              <p 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-1 cursor-pointer"
                onClick={() => handleSpeak("Acciones de prueba rápidas")}
              >
                <Sparkles className="w-3 h-3 text-primary" />
                Acciones de Prueba Rápidas
              </p>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                <button
                  onClick={() => handleScanSubmit('TKT-1001')}
                  onMouseEnter={() => handleSpeak("Escanear boleto válido")}
                  className="bg-secondary/35 hover:bg-secondary/70 p-2.5 rounded-lg border border-border/80 text-left truncate flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span>Válido (TKT-1001)</span>
                </button>

                <button
                  onClick={() => handleScanSubmit('TKT-1002')}
                  onMouseEnter={() => handleSpeak("Escanear boleto de otro concierto")}
                  className="bg-secondary/35 hover:bg-secondary/70 p-2.5 rounded-lg border border-border/80 text-left truncate flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Otro concierto (TKT-1002 - Error)</span>
                </button>

                <button
                  onClick={() => handleScanSubmit('TKT-9999')}
                  onMouseEnter={() => handleSpeak("Escanear boleto inexistente")}
                  className="bg-secondary/35 hover:bg-secondary/70 p-2.5 rounded-lg border border-border/80 text-left truncate flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-gray-500" />
                  <span>Inexistente (TKT-9999)</span>
                </button>

                <button
                  onClick={() => {
                    setScanResult({ status: 'idle', message: '' });
                    handleSpeak('Cámara restablecida.');
                    simulateHaptic('click');
                  }}
                  className="bg-secondary/35 hover:bg-secondary/70 p-2.5 rounded-lg border border-border/80 text-center flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restablecer Cámara</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Scan Log Statistics */}
        <section className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-4 border-b border-border/40 pb-2">
            <h3 
              className="text-xs font-bold text-muted-foreground uppercase tracking-widest cursor-pointer"
              onClick={() => handleSpeak("Resumen de historial")}
            >
              3. Resumen e Historial de Canjes
            </h3>
            <button
              onClick={() => {
                clearScanLogs();
                simulateHaptic('click');
                handleSpeak('Historial de escaneos borrado.');
              }}
              className="text-[10px] font-bold text-destructive hover:underline"
            >
              Borrar Historial
            </button>
          </div>

          {/* Counts */}
          <div className="grid grid-cols-4 gap-2 text-center mb-5">
            <div className="bg-secondary/40 p-2.5 rounded-xl">
              <strong className="block text-lg font-extrabold">{totalScanned}</strong>
              <span className="text-[9px] text-muted-foreground uppercase font-semibold">Totales</span>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 p-2.5 rounded-xl text-green-500">
              <strong className="block text-lg font-extrabold">{successCount}</strong>
              <span className="text-[9px] uppercase font-semibold">Exitosos</span>
            </div>
            <div className="bg-primary/10 border border-primary/20 p-2.5 rounded-xl text-primary">
              <strong className="block text-lg font-extrabold">{duplicateCount}</strong>
              <span className="text-[9px] uppercase font-semibold">Copias</span>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-red-500">
              <strong className="block text-lg font-extrabold">{errorCount}</strong>
              <span className="text-[9px] uppercase font-semibold">Errores</span>
            </div>
          </div>

          {/* Logs lists */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {scanLogs.length > 0 ? (
              scanLogs.map((log) => (
                <div 
                  key={log.id} 
                  className="bg-secondary/20 p-2.5 rounded-lg border border-border/20 text-xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate">
                      {log.ticketId} • <span className="text-[10px] text-muted-foreground">{log.eventTitle}</span>
                    </p>
                    <p className={`text-[10px] font-bold mt-0.5 ${
                      log.status === 'success' ? 'text-green-500' :
                      log.status === 'duplicate' ? 'text-primary' :
                      'text-red-500'
                    }`}>
                      {log.message}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">{log.time}</span>
                </div>
              ))
            ) : (
              <p className="text-center py-6 text-xs text-muted-foreground font-semibold">No hay registros de escaneo recientes.</p>
            )}
          </div>
        </section>

        {/* Operator Clarifications module */}
        <section className="bg-card/45 backdrop-blur-md border border-border/80 p-5 rounded-2xl shadow-sm mb-6">
          <h3 
            className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-border/40 pb-2 cursor-pointer"
            onClick={() => handleSpeak("Aclaraciones y soporte")}
          >
            <HelpCircle className="w-4 h-4 text-primary" />
            <span>4. Aclaraciones y Soporte</span>
          </h3>

          <form onSubmit={handleTicketSearch} className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar código de boleto (Ej: TKT-1001)..."
                value={searchCode}
                onChange={e => setSearchCode(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 text-xs font-mono uppercase bg-secondary/20 border border-border focus:border-primary/50 rounded-xl"
                aria-label="Código de boleto para aclarar"
              />
            </div>
            <button
              type="submit"
              className="bg-primary text-primary-foreground hover:opacity-90 px-4 rounded-xl text-xs font-bold"
            >
              Buscar
            </button>
          </form>

          {/* Search result display */}
          {foundTicketInfo ? (
            <div className="bg-secondary/20 border border-border/80 p-4 rounded-xl text-xs space-y-3">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="font-bold text-sm">{foundTicketInfo.ticket.artist}</h4>
                  <p className="text-muted-foreground mt-0.5">{foundTicketInfo.ticket.venue}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  foundTicketInfo.ticket.status === 'active' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                  foundTicketInfo.ticket.status === 'used' ? 'bg-primary/10 text-primary border border-primary/20' :
                  'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  {foundTicketInfo.ticket.status === 'active' ? 'Activo' : foundTicketInfo.ticket.status === 'used' ? 'Canjeado' : 'Inválido'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border/30 pt-3">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Propietario</span>
                  <strong>{foundTicketInfo.ownerName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Correo</span>
                  <span className="font-mono">{foundTicketInfo.ownerEmail}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Código</span>
                  <span className="font-mono font-bold text-primary">{foundTicketInfo.ticket.id}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Asiento</span>
                  <span>Fila {foundTicketInfo.ticket.row}, Asiento {foundTicketInfo.ticket.seat}</span>
                </div>
              </div>

              <div className="flex gap-2 border-t border-border/30 pt-3.5">
                <button
                  type="button"
                  onClick={() => toggleTicketStatus(foundTicketInfo.ticket.id, foundTicketInfo.ticket.status)}
                  className="flex-1 bg-primary text-primary-foreground hover:opacity-90 py-2.5 rounded-lg font-semibold text-[10px]"
                >
                  {foundTicketInfo.ticket.status === 'active' ? 'Marcar como Inválido' : 'Restablecer a Activo'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    simulateHaptic('click');
                    handleSpeak('Revisión escalada.');
                    alert('Revisión escalada para el boleto ' + foundTicketInfo.ticket.id);
                  }}
                  className="px-3 bg-secondary hover:bg-secondary/80 py-2.5 rounded-lg border border-border text-[10px] font-bold"
                >
                  Escalar Caso
                </button>
              </div>
            </div>
          ) : (
            searchCode && (
              <p className="text-center py-4 text-xs text-muted-foreground italic">
                Usa el buscador para localizar boletos y realizar aclaraciones o resolver disputas.
              </p>
            )
          )}
        </section>
      </main>

      <FloatingThemeToggle />
    </div>
  );
}
