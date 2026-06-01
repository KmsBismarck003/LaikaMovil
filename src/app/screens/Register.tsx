import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibilityBar } from '../components/ui/AccessibilityBar';
import { UserPlus, User, Mail, Key } from 'lucide-react';

export function Register() {
  const { register, user } = useAuth();
  const { speakText, screenReaderActive, simulateHaptic } = useAccessibility();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSpeak = (text: string) => {
    if (screenReaderActive) {
      speakText(text);
    }
  };

  useEffect(() => {
    if (user) {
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
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('click');

    if (!name || !email || !password || !confirmPassword) {
      setError('Por favor complete todos los campos');
      handleSpeak('Error: Por favor complete todos los campos.');
      simulateHaptic('error');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      handleSpeak('Error: Las contraseñas no coinciden.');
      simulateHaptic('error');
      return;
    }

    register(name, email, password);
    setError('');
    simulateHaptic('success');
    handleSpeak(`Cuenta creada con éxito.`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-300">
      <AccessibilityBar />

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-card/45 backdrop-blur-md p-8 rounded-2xl border border-border/85 shadow-xl">
          <div className="text-center mb-8">
            <span 
              className="inline-block bg-primary/10 border border-primary/30 text-primary px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3 cursor-pointer"
              onClick={() => handleSpeak("Nuevo Registro")}
              onMouseEnter={() => handleSpeak("Nuevo Registro")}
            >
              Nuevo Registro
            </span>
            <h2 
              className="text-2xl font-extrabold tracking-tight cursor-pointer"
              onClick={() => handleSpeak("Crea tu Cuenta")}
              onMouseEnter={() => handleSpeak("Crea tu Cuenta")}
            >
              Crea tu Cuenta
            </h2>
            <p 
              className="text-xs text-muted-foreground mt-2 cursor-pointer"
              onClick={() => handleSpeak("Únete a LaikaClub y consigue tus entradas al instante.")}
              onMouseEnter={() => handleSpeak("Únete a LaikaClub y consigue tus entradas al instante.")}
            >
              Únete a LaikaClub y consigue tus entradas al instante.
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label 
                htmlFor="name" 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                onClick={() => handleSpeak("Nombre Completo")}
              >
                <User className="w-3.5 h-3.5" /> Nombre Completo
              </label>
              <input
                type="text"
                id="name"
                placeholder="Tu nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                aria-required="true"
                className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
              />
            </div>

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
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-required="true"
                className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label 
                htmlFor="confirmPassword" 
                className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                onClick={() => handleSpeak("Confirmar Contraseña")}
              >
                <Key className="w-3.5 h-3.5" /> Confirmar Contraseña
              </label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="Confirme su contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                aria-required="true"
                className="w-full bg-secondary/20 border border-border focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-primary text-primary-foreground hover:opacity-95 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md mt-6"
              aria-label="Registrarse y Crear Cuenta"
            >
              <UserPlus className="w-4.5 h-4.5" />
              <span>Registrarse</span>
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="font-bold text-foreground hover:underline" aria-label="Ir a iniciar sesión">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
