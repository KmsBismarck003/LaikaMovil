import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth, EventItem, User, Venue, Ticket } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { 
  ShieldAlert, Calendar, Users, MapPin, Ticket as TicketIcon, 
  Plus, Edit, Trash, ChevronLeft, LogOut, Save, X, Upload, Image, Key, Tag
} from 'lucide-react';

export function AdminDashboard() {
  const { 
    user, events, venues, allUsers, 
    createEvent, updateEvent, deleteEvent,
    createUser, updateUser, deleteUser,
    createVenue, updateVenue, deleteVenue,
    addTicket, updateTicket, deleteTicket,
    logout 
  } = useAuth();

  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'events' | 'users' | 'venues' | 'tickets'>('events');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit'>('create');
  
  // Form States
  const [formData, setFormData] = useState<any>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.type !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user || user.type !== 'admin') return null;

  const openCreateModal = () => {
    simulateHaptic('click');
    setModalType('create');
    setFormData({
      upcoming: false,
      presale: false,
      featured: false,
      city: 'CDMX',
    });
    setIsModalOpen(true);
    handleSpeak("Formulario de creación abierto");
  };

  const openEditModal = (item: any) => {
    simulateHaptic('click');
    setModalType('edit');
    setFormData(item);
    setIsModalOpen(true);
    handleSpeak("Formulario de edición abierto");
  };

  const closeModal = () => {
    simulateHaptic('click');
    setIsModalOpen(false);
    setFormData({});
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawBase64 = reader.result as string;
        const img = new window.Image();
        img.src = rawBase64;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = activeTab === 'events' ? 600 : 250;
          let w = img.width;
          let h = img.height;
          if (w > h) {
            if (w > maxDim) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            }
          } else {
            if (h > maxDim) {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL('image/jpeg', 0.7);
            setFormData((prev: any) => ({
              ...prev,
              image: compressed,
              avatar: compressed,
            }));
            simulateHaptic('success');
            handleSpeak("Imagen cargada y optimizada con éxito.");
          } else {
            setFormData((prev: any) => ({
              ...prev,
              image: rawBase64,
              avatar: rawBase64,
            }));
            simulateHaptic('success');
            handleSpeak("Imagen cargada con éxito.");
          }
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    simulateHaptic('click');
    fileInputRef.current?.click();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('success');

    if (activeTab === 'events') {
      const eventData = {
        artist: formData.artist || '',
        date: formData.date || '',
        time: formData.time || '',
        city: formData.city || 'CDMX',
        venueId: formData.venueId || venues[0]?.id || '',
        venue: venues.find(v => v.id === formData.venueId)?.name || venues[0]?.name || '',
        price: Number(formData.price) || 0,
        image: formData.image || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800&q=80',
        description: formData.description || '',
        featured: Boolean(formData.featured),
        upcoming: Boolean(formData.upcoming),         // Set upcoming state
        presale: Boolean(formData.presale),           // Set presale state
        presalePrice: formData.presale ? (Number(formData.presalePrice) || 0) : undefined // Presale discount price
      };

      if (modalType === 'create') {
        createEvent(eventData);
        handleSpeak("Evento creado correctamente");
      } else {
        updateEvent(formData.id, eventData);
        handleSpeak("Evento actualizado correctamente");
      }
    } 
    
    else if (activeTab === 'users') {
      const userData = {
        name: formData.name || '',
        email: formData.email || '',
        password: formData.password || '123456',
        type: formData.type || 'user',
        avatar: formData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80'
      };

      if (modalType === 'create') {
        createUser(userData);
        handleSpeak("Usuario creado correctamente");
      } else {
        updateUser(formData.id, userData);
        handleSpeak("Usuario actualizado correctamente");
      }
    } 
    
    else if (activeTab === 'venues') {
      const venueData = {
        name: formData.name || '',
        address: formData.address || '',
        capacity: Number(formData.capacity) || 0
      };

      if (modalType === 'create') {
        createVenue(venueData);
        handleSpeak("Recinto creado correctamente");
      } else {
        updateVenue(formData.id, venueData);
        handleSpeak("Recinto actualizado correctamente");
      }
    } 
    
    else if (activeTab === 'tickets') {
      const ticketData = {
        id: formData.id || 'TKT-' + Math.floor(10000 + Math.random() * 90000),
        artistId: formData.artistId || events[0]?.id || '',
        artist: events.find(ev => ev.id === formData.artistId)?.artist || events[0]?.artist || '',
        date: events.find(ev => ev.id === formData.artistId)?.date || events[0]?.date || '',
        time: events.find(ev => ev.id === formData.artistId)?.time || events[0]?.time || '',
        venue: events.find(ev => ev.id === formData.artistId)?.venue || events[0]?.venue || '',
        row: formData.row || 'A',
        seat: formData.seat || '1',
        image: events.find(ev => ev.id === formData.artistId)?.image || events[0]?.image || '',
        status: formData.status || 'active'
      };

      if (modalType === 'create') {
        addTicket(ticketData);
        handleSpeak("Boleto registrado correctamente");
      } else {
        updateTicket(formData.id, ticketData);
        handleSpeak("Boleto actualizado correctamente");
      }
    }

    setIsModalOpen(false);
    setFormData({});
  };

  const handleDelete = (id: string) => {
    simulateHaptic('warning');
    if (confirm('¿Está seguro de eliminar este registro?')) {
      if (activeTab === 'events') {
        deleteEvent(id);
        handleSpeak("Evento eliminado");
      } else if (activeTab === 'users') {
        deleteUser(id);
        handleSpeak("Usuario eliminado");
      } else if (activeTab === 'venues') {
        deleteVenue(id);
        handleSpeak("Recinto eliminado");
      } else if (activeTab === 'tickets') {
        deleteTicket(id);
        handleSpeak("Boleto eliminado");
      }
    }
  };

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
            <h2 className="text-base font-bold flex items-center gap-1.5 cursor-pointer" onClick={() => handleSpeak("Panel de administración")}>
              <ShieldAlert className="w-4 h-4 text-primary" />
              <span>Panel de Control Administrativo</span>
            </h2>
            <p className="text-[10px] text-muted-foreground">LaikaClub • Sistema CRUD</p>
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

      {/* Tabs */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="flex bg-secondary/40 p-1.5 rounded-xl border border-border/80 gap-1.5" role="tablist">
          <button
            onClick={() => { setActiveTab('events'); simulateHaptic('click'); handleSpeak("Sección Eventos"); }}
            className={`flex-1 py-3 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'events' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Calendar className="w-4 h-4 text-primary" />
            <span>Eventos</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('users'); simulateHaptic('click'); handleSpeak("Sección Usuarios"); }}
            className={`flex-1 py-3 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'users' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Users className="w-4 h-4 text-primary" />
            <span>Usuarios</span>
          </button>

          <button
            onClick={() => { setActiveTab('venues'); simulateHaptic('click'); handleSpeak("Sección Recintos"); }}
            className={`flex-1 py-3 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'venues' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MapPin className="w-4 h-4 text-primary" />
            <span>Recintos</span>
          </button>

          <button
            onClick={() => { setActiveTab('tickets'); simulateHaptic('click'); handleSpeak("Sección Boletos"); }}
            className={`flex-1 py-3 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'tickets' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <TicketIcon className="w-4 h-4 text-primary" />
            <span>Boletos</span>
          </button>
        </div>

        {/* Table representation */}
        <section className="bg-card/45 backdrop-blur-md border border-border/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Gestionar {activeTab === 'events' ? 'Eventos' : activeTab === 'users' ? 'Usuarios' : activeTab === 'venues' ? 'Recintos' : 'Boletos'}
            </h3>
            <button
              onClick={openCreateModal}
              className="bg-primary text-primary-foreground hover:opacity-95 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Registro</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'events' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-bold uppercase">
                    <th className="pb-3">Artista</th>
                    <th className="pb-3">Ciudad</th>
                    <th className="pb-3">Recinto</th>
                    <th className="pb-3">Precios</th>
                    <th className="pb-3">Etiquetas</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {events.map(item => (
                    <tr key={item.id} className="hover:bg-secondary/10">
                      <td className="py-3 font-semibold flex items-center gap-2">
                        <img src={item.image} alt="" className="w-7 h-7 rounded object-cover border border-border" />
                        <span>{item.artist}</span>
                      </td>
                      <td className="py-3 text-muted-foreground">{item.city}</td>
                      <td className="py-3 text-muted-foreground">{item.venue}</td>
                      <td className="py-3 font-bold">
                        <div>Base: ${item.price} MXN</div>
                        {item.presale && (
                          <div className="text-primary text-[10px] font-semibold">Preventa: ${item.presalePrice} MXN</div>
                        )}
                      </td>
                      <td className="py-3 space-x-1">
                        {item.upcoming && <span className="bg-blue-500/10 text-blue-500 text-[9px] font-bold px-1.5 py-0.5 rounded border border-blue-500/20">PRÓXIMO</span>}
                        {item.presale && <span className="bg-primary/10 text-primary text-[9px] font-bold px-1.5 py-0.5 rounded border border-primary/20">PREVENTA</span>}
                        {item.featured && <span className="bg-green-500/10 text-green-500 text-[9px] font-bold px-1.5 py-0.5 rounded border border-green-500/20">DESTACADO</span>}
                      </td>
                      <td className="py-3 text-right space-x-1.5">
                        <button onClick={() => openEditModal(item)} className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'users' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-bold uppercase">
                    <th className="pb-3">Nombre</th>
                    <th className="pb-3">Correo</th>
                    <th className="pb-3">Rol</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {allUsers.map(item => (
                    <tr key={item.id} className="hover:bg-secondary/10">
                      <td className="py-3 font-semibold flex items-center gap-2">
                        <img src={item.avatar} alt="" className="w-7 h-7 rounded-full object-cover border border-border" />
                        <span>{item.name}</span>
                      </td>
                      <td className="py-3 text-muted-foreground font-mono">{item.email}</td>
                      <td className="py-3"><span className="px-2 py-0.5 rounded bg-secondary/50 text-[10px] uppercase font-bold">{item.type}</span></td>
                      <td className="py-3 text-right space-x-1.5">
                        <button onClick={() => openEditModal(item)} className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'venues' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-bold uppercase">
                    <th className="pb-3">Nombre</th>
                    <th className="pb-3">Dirección</th>
                    <th className="pb-3">Capacidad</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {venues.map(item => (
                    <tr key={item.id} className="hover:bg-secondary/10">
                      <td className="py-3 font-semibold">{item.name}</td>
                      <td className="py-3 text-muted-foreground">{item.address}</td>
                      <td className="py-3 text-muted-foreground">{item.capacity} personas</td>
                      <td className="py-3 text-right space-x-1.5">
                        <button onClick={() => openEditModal(item)} className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'tickets' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-bold uppercase">
                    <th className="pb-3">Código</th>
                    <th className="pb-3">Artista</th>
                    <th className="pb-3">Asiento</th>
                    <th className="pb-3">Estado</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {allUsers.flatMap(u => u.tickets.map(t => ({ ...t, ownerName: u.name }))).map(item => (
                    <tr key={item.id} className="hover:bg-secondary/10">
                      <td className="py-3 font-mono font-bold">{item.id}</td>
                      <td className="py-3 font-semibold">{item.artist} <span className="text-[10px] text-muted-foreground font-normal">({item.ownerName})</span></td>
                      <td className="py-3 text-muted-foreground">Fila {item.row} • {item.seat}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          item.status === 'active' ? 'bg-green-500/10 text-green-500' :
                          item.status === 'used' ? 'bg-primary/10 text-primary' :
                          'bg-red-500/10 text-red-500'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1.5">
                        <button onClick={() => openEditModal(item)} className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      {/* Modal Editor Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md border border-border rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-foreground">
                {modalType === 'create' ? 'Crear Registro' : 'Editar Registro'}
              </h3>
              <button onClick={closeModal} className="p-1 hover:bg-secondary rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              {activeTab === 'events' && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Artista</label>
                    <input type="text" value={formData.artist || ''} onChange={e => setFormData({ ...formData, artist: e.target.value })} required />
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Ciudad / Estado (México)</label>
                    <select value={formData.city || 'CDMX'} onChange={e => setFormData({ ...formData, city: e.target.value })}>
                      <option value="CDMX">Ciudad de México (CDMX)</option>
                      <option value="Guadalajara">Guadalajara (Jal.)</option>
                      <option value="Monterrey">Monterrey (N.L.)</option>
                      <option value="Querétaro">Querétaro (Qro.)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Fecha</label>
                    <input type="text" value={formData.date || ''} onChange={e => setFormData({ ...formData, date: e.target.value })} placeholder="Ej: 15 Jun, 2026" required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Hora</label>
                    <input type="text" value={formData.time || ''} onChange={e => setFormData({ ...formData, time: e.target.value })} placeholder="Ej: 20:00" required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Recinto</label>
                    <select value={formData.venueId || venues[0]?.id || ''} onChange={e => setFormData({ ...formData, venueId: e.target.value })}>
                      {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Precio Base ($ MXN)</label>
                    <input type="number" value={formData.price || ''} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                  </div>

                  {/* Pre-sale options toggle & price */}
                  <div className="bg-secondary/20 p-4 rounded-xl border border-border/70 space-y-3">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="presale" 
                        checked={Boolean(formData.presale)} 
                        onChange={e => setFormData({ ...formData, presale: e.target.checked })} 
                      />
                      <label htmlFor="presale" className="font-semibold text-muted-foreground cursor-pointer flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-primary" />
                        <span>Activar Fase de Preventa</span>
                      </label>
                    </div>

                    {formData.presale && (
                      <div className="flex flex-col gap-1 animate-fadeIn">
                        <label className="font-semibold text-muted-foreground">Precio de Preventa ($ MXN)</label>
                        <input 
                          type="number" 
                          value={formData.presalePrice || ''} 
                          onChange={e => setFormData({ ...formData, presalePrice: e.target.value })} 
                          placeholder="Ej: 1000"
                          required 
                        />
                      </div>
                    )}
                  </div>

                  {/* Upcoming & featured flags */}
                  <div className="flex gap-4 py-1">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="upcoming" 
                        checked={Boolean(formData.upcoming)} 
                        onChange={e => setFormData({ ...formData, upcoming: e.target.checked })} 
                      />
                      <label htmlFor="upcoming" className="font-semibold text-muted-foreground cursor-pointer">
                        Marcar como Próximamente
                      </label>
                    </div>
                  </div>

                  {/* Base64 File Uploader */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-muted-foreground">Poster o Imagen del Evento</label>
                    {formData.image && (
                      <img src={formData.image} alt="" className="w-full h-32 object-cover rounded-xl border border-border" />
                    )}
                    <button
                      type="button"
                      onClick={triggerFileUpload}
                      className="py-2.5 border border-dashed border-border/80 hover:bg-secondary/20 rounded-xl text-[10px] font-bold text-muted-foreground flex items-center justify-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir Imagen del Dispositivo</span>
                    </button>
                    <input type="url" value={formData.image || ''} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="O pega URL de imagen (https://...)" className="mt-1" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Descripción</label>
                    <textarea value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-secondary/20 border border-border p-2.5 rounded-xl h-20" />
                  </div>
                  <div className="flex items-center gap-2 py-2">
                    <input type="checkbox" id="featured" checked={Boolean(formData.featured)} onChange={e => setFormData({ ...formData, featured: e.target.checked })} />
                    <label htmlFor="featured" className="font-semibold text-muted-foreground cursor-pointer">Destacado</label>
                  </div>
                </>
              )}

              {activeTab === 'users' && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Nombre</label>
                    <input type="text" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Correo</label>
                    <input type="email" value={formData.email || ''} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                  </div>

                  {/* Password modifier */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-primary" /> Contraseña del Usuario
                    </label>
                    <input 
                      type="text" 
                      value={formData.password || ''} 
                      onChange={e => setFormData({ ...formData, password: e.target.value })} 
                      placeholder="Mínimo 6 caracteres" 
                      required 
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground font-mono">Rol</label>
                    <select value={formData.type || 'user'} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                      <option value="user">Cliente</option>
                      <option value="operator">Operador Staff</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>

                  {/* Base64 User avatar uploader */}
                  <div className="flex flex-col gap-1.5 pt-2">
                    <label className="font-semibold text-muted-foreground">Avatar de Usuario</label>
                    {formData.avatar && (
                      <img src={formData.avatar} alt="" className="w-12 h-12 rounded-full object-cover border border-border mx-auto" />
                    )}
                    <button
                      type="button"
                      onClick={triggerFileUpload}
                      className="py-2 border border-dashed border-border/80 hover:bg-secondary/20 rounded-xl text-[10px] font-bold text-muted-foreground flex items-center justify-center gap-1"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Subir Foto del Dispositivo</span>
                    </button>
                    <input type="url" value={formData.avatar || ''} onChange={e => setFormData({ ...formData, avatar: e.target.value })} placeholder="O pega URL de foto" className="mt-1" />
                  </div>
                </>
              )}

              {activeTab === 'venues' && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Nombre</label>
                    <input type="text" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Dirección</label>
                    <input type="text" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Capacidad</label>
                    <input type="number" value={formData.capacity || ''} onChange={e => setFormData({ ...formData, capacity: e.target.value })} required />
                  </div>
                </>
              )}

              {activeTab === 'tickets' && (
                <>
                  {modalType === 'edit' && (
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-muted-foreground">Código de Boleto</label>
                      <input type="text" value={formData.id || ''} disabled className="bg-secondary/30" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Seleccionar Evento</label>
                    <select value={formData.artistId || events[0]?.id || ''} onChange={e => setFormData({ ...formData, artistId: e.target.value })}>
                      {events.map(ev => <option key={ev.id} value={ev.id}>{ev.artist} ({ev.venue})</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Fila</label>
                    <input type="text" value={formData.row || ''} onChange={e => setFormData({ ...formData, row: e.target.value })} placeholder="Ej: B" required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Asiento</label>
                    <input type="text" value={formData.seat || ''} onChange={e => setFormData({ ...formData, seat: e.target.value })} placeholder="Ej: 8" required />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-muted-foreground">Estado</label>
                    <select value={formData.status || 'active'} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                      <option value="active">Activo</option>
                      <option value="used">Canjeado</option>
                      <option value="invalid">Inválido</option>
                    </select>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-primary text-primary-foreground hover:opacity-95 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-sm mt-6"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </button>
            </form>
          </div>
        </div>
      )}

      <FloatingThemeToggle />
    </div>
  );
}
