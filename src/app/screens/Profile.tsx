import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { BottomNavigation } from '../components/ui/BottomNavigation';
import { FloatingThemeToggle } from '../components/ui/FloatingThemeToggle';
import { 
  User, Settings, Volume2, Sparkles, LogOut, Save, 
  Smartphone, Eye, UserCheck, Upload, Image 
} from 'lucide-react';

const AVATAR_PRESETS = [
  { name: 'Avatar Uno', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&q=80' },
  { name: 'Avatar Dos', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80' },
  { name: 'Avatar Tres', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80' },
  { name: 'Avatar Cuatro', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80' },
];

export function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const { 
    theme, setTheme, 
    fontScale, setFontScale,
    screenReaderActive, setScreenReaderActive,
    hapticsSimulated, setHapticsSimulated,
    speakText, simulateHaptic 
  } = useAccessibility();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      setName(user.name);
      setEmail(user.email);
      setAvatar(user.avatar || '');
    }
  }, [user, navigate]);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('success');
    updateProfile(name, email, avatar);
    setSaveSuccess(true);
    handleSpeak('Información del perfil actualizada correctamente.');
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const selectAvatarPreset = (url: string, name: string) => {
    simulateHaptic('click');
    setAvatar(url);
    handleSpeak(`Avatar cambiado.`);
  };

  // Convert uploaded image file to Base64 to save in LocalStorage database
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
          const maxDim = 250;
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
            setAvatar(compressed);
            simulateHaptic('success');
            handleSpeak("Foto de perfil cargada y optimizada.");
          } else {
            setAvatar(rawBase64);
            simulateHaptic('success');
            handleSpeak("Foto de perfil cargada.");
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

  const handleLogout = () => {
    simulateHaptic('warning');
    handleSpeak('Sesión terminada con éxito.');
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Title */}
        <div className="border-b border-border/30 pb-4">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Mi Perfil</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Administra tu información personal y opciones de accesibilidad</p>
        </div>

        {/* Dynamic Responsive Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: Avatar & Actions Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card/45 backdrop-blur-md border border-border/80 p-6 rounded-3xl shadow-sm flex flex-col items-center text-center">
              <div className="relative group cursor-pointer" onClick={triggerFileUpload}>
                <img 
                  src={avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80'} 
                  alt={`Foto de perfil de ${user.name}`} 
                  className="w-28 h-28 rounded-full object-cover border-4 border-primary/20 shadow-md hover:opacity-85 transition-opacity"
                />
                <span className="absolute bottom-1 right-1 bg-primary text-primary-foreground border border-border p-2 rounded-full text-xs shadow-md">
                  <Upload className="w-4 h-4" />
                </span>
              </div>

              <h2 className="text-lg font-extrabold mt-4 tracking-tight">{user.name}</h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">{user.email}</p>
              
              <div className="mt-3.5 mb-6">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                  user.type === 'admin' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                  user.type === 'operator' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                  'bg-green-500/10 text-green-500 border-green-500/20'
                }`}>
                  {user.type === 'admin' ? 'Administrador' : user.type === 'operator' ? 'Operador Staff' : 'Cliente'}
                </span>
              </div>

              {/* Action buttons list inside profile sidebar */}
              <div className="w-full space-y-2 pt-4 border-t border-border/30">
                {user.type === 'operator' && (
                  <button
                    onClick={() => { simulateHaptic('click'); navigate('/staff'); }}
                    className="w-full py-3 bg-primary/10 border border-primary/25 hover:bg-primary hover:text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs text-primary transition-all"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Verificar Boletos (Staff)</span>
                  </button>
                )}
                
                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-destructive/10 border border-destructive/25 text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all"
                  aria-label="Cerrar Sesión"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Settings form & Accessibility toggles */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Edit details card */}
            <section className="bg-card/45 backdrop-blur-md border border-border/80 p-6 rounded-3xl shadow-sm">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-5 flex items-center gap-1.5 border-b border-border/40 pb-2">
                <User className="w-4.5 h-4.5 text-primary" />
                <span>Información del Perfil</span>
              </h3>

              {saveSuccess && (
                <div className="bg-green-500/10 border border-green-500/35 text-green-500 text-xs p-3 rounded-xl mb-4 text-center font-bold">
                  ✓ Cambios guardados correctamente
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="editName" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Nombre Completo</label>
                    <input 
                      type="text" 
                      id="editName" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      required
                      className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl animate-fadeIn"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="editEmail" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Correo Electrónico</label>
                    <input 
                      type="email" 
                      id="editEmail" 
                      value={email} 
                      onChange={e => setEmail(e.target.value)} 
                      required
                      className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
                    />
                  </div>
                </div>

                {/* Upload Preset list & local upload */}
                <div className="flex flex-col gap-1.5 pt-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Imagen o Avatar de Perfil</label>
                  
                  {/* Local upload hidden input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={triggerFileUpload}
                      className="sm:w-48 flex items-center justify-center gap-1.5 py-3 border border-dashed border-border/80 hover:bg-secondary/20 rounded-xl text-xs font-bold transition-all text-muted-foreground bg-secondary/10"
                    >
                      <Upload className="w-4 h-4 text-primary" />
                      <span>Subir de mi Dispositivo</span>
                    </button>
                    
                    <div className="flex-1 grid grid-cols-4 gap-2">
                      {AVATAR_PRESETS.map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => selectAvatarPreset(p.url, p.name)}
                          className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all p-0.5 ${
                            avatar === p.url ? 'border-primary scale-105 shadow-sm' : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                          aria-label={`Seleccionar preset de foto: ${p.name}`}
                        >
                          <img src={p.url} alt="" className="w-full h-full object-cover rounded-lg" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="editAvatar" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">O pega una URL de Imagen</label>
                  <input 
                    type="url" 
                    id="editAvatar" 
                    value={avatar} 
                    onChange={e => setAvatar(e.target.value)} 
                    placeholder="https://..."
                    className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-48 py-3.5 bg-primary text-primary-foreground hover:opacity-95 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition-all ml-auto"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar Cambios</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Accessibility features */}
            <section className="bg-card/45 backdrop-blur-md border border-border/80 p-6 rounded-3xl shadow-sm">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-5 flex items-center gap-1.5 border-b border-border/40 pb-2">
                <Settings className="w-4.5 h-4.5 text-primary" />
                <span>Accesibilidad y Confort</span>
              </h3>

              <div className="space-y-4 text-sm">
                {/* Font Scale */}
                <div className="flex items-center justify-between py-2 border-b border-border/30">
                  <div>
                    <p className="font-semibold flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-muted-foreground" /> Tamaño de Texto</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Escala el tamaño general del texto de la aplicación</p>
                  </div>
                  <select
                    value={fontScale}
                    onChange={(e) => {
                      simulateHaptic('click');
                      setFontScale(e.target.value as typeof fontScale);
                    }}
                    className="py-2 px-3 border rounded-xl text-xs bg-input-background font-semibold"
                    aria-label="Seleccionar tamaño de letra"
                  >
                    <option value="normal">Normal</option>
                    <option value="large">Grande (+15%)</option>
                    <option value="extra-large">Muy Grande (+30%)</option>
                  </select>
                </div>

                {/* Voice feedback reader */}
                <div className="flex items-center justify-between py-2 border-b border-border/30">
                  <div>
                    <p className="font-semibold flex items-center gap-1.5"><Volume2 className="w-4 h-4 text-muted-foreground" /> Lector de Pantalla Simulada</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Escucha el texto de los botones al tocarlos o pasar por encima</p>
                  </div>
                  <button
                    onClick={() => {
                      simulateHaptic('click');
                      const newState = !screenReaderActive;
                      setScreenReaderActive(newState);
                      if (newState) {
                        speakText('Lector de voz activado');
                      }
                    }}
                    className={`w-12 h-6 rounded-full transition-all relative ${
                      screenReaderActive ? 'bg-primary' : 'bg-switch-background'
                    }`}
                    aria-label="Alternar lector de voz simulado"
                    aria-pressed={screenReaderActive}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-card transition-all ${
                      screenReaderActive ? 'right-1' : 'left-1'
                    }`} />
                  </button>
                </div>

                {/* Vibration simulator */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-semibold flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-muted-foreground" /> Respuesta Táctil Auditiva</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Simula vibraciones hápticas del dispositivo con sonidos mecánicos discretos</p>
                  </div>
                  <button
                    onClick={() => {
                      simulateHaptic('click');
                      const newState = !hapticsSimulated;
                      setHapticsSimulated(newState);
                      if (newState) {
                        speakText('Sonido de vibración activado');
                      }
                    }}
                    className={`w-12 h-6 rounded-full transition-all relative ${
                      hapticsSimulated ? 'bg-primary' : 'bg-switch-background'
                    }`}
                    aria-label="Alternar vibración simulada por sonido"
                    aria-pressed={hapticsSimulated}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-card transition-all ${
                      hapticsSimulated ? 'right-1' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>
            </section>
            
          </div>
        </div>
      </main>

      <FloatingThemeToggle />
      <BottomNavigation activeTab="/profile" />
    </div>
  );
}
