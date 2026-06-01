import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { LogIn, Key, Mail, Shield, User, UserCheck } from 'lucide-react';

export function Login() {
  const { login, user } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.type === 'operator') {
        navigate('/staff');
      } else if (user.type === 'admin') {
        navigate('/admin');
      } else {
        const pending = localStorage.getItem('laikaclub_pending_checkout');
        if (pending) {
          try {
            const parsed = JSON.parse(pending);
            if (parsed.eventId) {
              navigate(`/event/${parsed.eventId}`);
              return;
            }
          } catch (e) {
            console.error('Pending checkout parse error', e);
          }
        }
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('click');

    if (!email || !password) {
      setError('Por favor llene todos los campos');
      handleSpeak('Error: Por favor llene todos los campos.');
      simulateHaptic('error');
      return;
    }

    const success = login(email, password);
    if (success) {
      setError('');
      simulateHaptic('success');
      handleSpeak(`Inicio de sesión exitoso.`);
    } else {
      setError('Credenciales incorrectas');
      handleSpeak('Error: Credenciales incorrectas.');
      simulateHaptic('error');
    }
  };

  const handleQuickLogin = (quickEmail: string) => {
    simulateHaptic('click');
    const success = login(quickEmail, '123456');
    if (success) {
      simulateHaptic('success');
      handleSpeak(`Sesión iniciada con acceso rápido.`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-card/45 backdrop-blur-md p-8 rounded-2xl border border-border/85 shadow-xl">
          {/* Header */}
          <div className="text-center mb-8">
            <span 
              className="inline-block bg-primary/10 border border-primary/30 text-primary px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3 cursor-pointer"
              onClick={() => handleSpeak("Área de Acceso")}
              onMouseEnter={() => handleSpeak("Área de Acceso")}
            >
              Área de Acceso
            </span>
            <h2 
              className="text-2xl font-extrabold tracking-tight cursor-pointer"
              onClick={() => handleSpeak("Bienvenido a Laika Club")}
              onMouseEnter={() => handleSpeak("Bienvenido a Laika Club")}
            >
              Bienvenido a LaikaClub
            </h2>
            <p 
              className="text-xs text-muted-foreground mt-2 cursor-pointer"
              onClick={() => handleSpeak("Gestiona tus boletos y eventos con la máxima comodidad.")}
              onMouseEnter={() => handleSpeak("Gestiona tus boletos y eventos con la máxima comodidad.")}
            >
              Gestiona tus boletos y eventos con la máxima comodidad.
            </p>
          </div>

          {error && (
            <div 
              className="bg-red-500/10 border border-red-500/35 text-red-500 text-xs p-4 rounded-xl mb-6 text-center font-semibold cursor-pointer"
              role="alert"
              aria-live="assertive"
              onClick={() => handleSpeak(error)}
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label 
                htmlFor="email" 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                onClick={() => handleSpeak("Correo Electrónico")}
              >
                <Mail className="w-3.5 h-3.5" /> Correo Electrónico
              </label>
              <input
                type="email"
                id="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-required="true"
                className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label 
                htmlFor="password" 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                onClick={() => handleSpeak("Contraseña")}
              >
                <Key className="w-3.5 h-3.5" /> Contraseña
              </label>
              <input
                type="password"
                id="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-required="true"
                className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-primary text-primary-foreground hover:opacity-95 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md mt-6"
              aria-label="Iniciar Sesión"
            >
              <LogIn className="w-4.5 h-4.5" />
              <span>Ingresar</span>
            </button>
          </form>

          {/* Registration Link */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="font-bold text-foreground hover:underline" aria-label="Ir a la pantalla de registro">
              Regístrate aquí
            </Link>
          </p>

          {/* Quick Logins Section */}
          <div className="border-t border-border/60 mt-8 pt-6">
            <h3 
              className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-4 cursor-pointer"
              onClick={() => handleSpeak("Accesos de Prueba Rápidos")}
            >
              Accesos de Prueba Rápidos
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickLogin('usuario@laikaclub.com')}
                onMouseEnter={() => handleSpeak("Acceso rápido Cliente")}
                className="flex flex-col items-center justify-center p-3 bg-secondary/35 hover:bg-secondary/70 border border-border/80 rounded-xl transition-all"
                aria-label="Acceso rápido como Cliente"
              >
                <User className="w-4.5 h-4.5 mb-1.5 text-green-500" />
                <span className="text-[10px] font-bold">Cliente</span>
              </button>

              <button
                onClick={() => handleQuickLogin('operador@laikaclub.com')}
                onMouseEnter={() => handleSpeak("Acceso rápido Operador Staff")}
                className="flex flex-col items-center justify-center p-3 bg-secondary/35 hover:bg-secondary/70 border border-border/80 rounded-xl transition-all"
                aria-label="Acceso rápido como Operador Staff"
              >
                <UserCheck className="w-4.5 h-4.5 mb-1.5 text-blue-500" />
                <span className="text-[10px] font-bold">Staff</span>
              </button>

              <button
                onClick={() => handleQuickLogin('admin@laikaclub.com')}
                onMouseEnter={() => handleSpeak("Acceso rápido Administrador")}
                className="flex flex-col items-center justify-center p-3 bg-secondary/35 hover:bg-secondary/70 border border-border/80 rounded-xl transition-all"
                aria-label="Acceso rápido como Administrador"
              >
                <Shield className="w-4.5 h-4.5 mb-1.5 text-red-500" />
                <span className="text-[10px] font-bold">Admin</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
