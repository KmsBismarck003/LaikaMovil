import { Link } from 'react-router';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { Type, Volume2, VolumeX, Compass, User, LogIn } from 'lucide-react';

export function AccessibilityBar() {
  const { 
    fontScale, setFontScale, 
    screenReaderActive, setScreenReaderActive,
    simulateHaptic, speakText
  } = useAccessibility();

  const { user } = useAuth();

  const handleScaleCycle = () => {
    simulateHaptic('click');
    if (fontScale === 'normal') setFontScale('large');
    else if (fontScale === 'large') setFontScale('extra-large');
    else setFontScale('normal');
  };

  const toggleScreenReader = () => {
    simulateHaptic('click');
    const newState = !screenReaderActive;
    setScreenReaderActive(newState);
    
    if (newState) {
      setTimeout(() => {
        speakText("Lector de voz activado. Toca cualquier texto para escucharlo.");
      }, 100);
    }
  };

  return (
    <div 
      className="bg-card/90 backdrop-blur-md border-b border-border py-2.5 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-50 shadow-sm"
      role="toolbar" 
      aria-label="Herramientas de accesibilidad"
    >
      {/* Brand logo / title */}
      <span 
        className="font-bold text-sm tracking-wide text-foreground flex items-center gap-1.5 select-none cursor-pointer"
        onClick={() => speakText("Laika Club")}
        onMouseEnter={() => screenReaderActive && speakText("Laika Club")}
      >
        <Compass className="w-4 h-4 text-primary" />
        <span>LaikaClub</span>
      </span>

      {/* Settings tools */}
      <div className="flex items-center gap-2">
        {/* Text size selector */}
        <button
          onClick={handleScaleCycle}
          className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground flex items-center gap-1"
          title="Cambiar tamaño de texto"
          aria-label={`Tamaño de texto actual: ${fontScale}. Presiona para cambiar.`}
        >
          <Type className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase hidden xs:inline">
            {fontScale === 'normal' ? 'A' : fontScale === 'large' ? 'A+' : 'A++'}
          </span>
        </button>

        {/* Separator */}
        <span className="w-[1px] h-4 bg-border" />

        {/* Screen Reader simulator */}
        <button
          onClick={toggleScreenReader}
          className={`p-1.5 rounded-lg border-2 ${
            screenReaderActive 
              ? 'bg-primary/10 border-primary text-primary' 
              : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary'
          }`}
          title={screenReaderActive ? "Desactivar lector de voz" : "Activar lector de voz"}
          aria-label={screenReaderActive ? "Desactivar lector de voz" : "Activar lector de voz"}
          aria-pressed={screenReaderActive}
        >
          {screenReaderActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Separator */}
        <span className="w-[1px] h-4 bg-border" />

        {/* Dynamic User Profile/Login button in the Header */}
        {user ? (
          <Link
            to="/profile"
            onClick={() => simulateHaptic('click')}
            onMouseEnter={() => screenReaderActive && speakText("Ver mi perfil")}
            className="flex items-center gap-1.5 p-1 px-2 rounded-lg hover:bg-secondary text-foreground transition-all"
            aria-label="Ir a mi perfil"
          >
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-5 h-5 rounded-full object-cover border border-primary/20" />
            ) : (
              <User className="w-4 h-4 text-primary" />
            )}
            <span className="text-[10px] font-bold tracking-tight hidden sm:inline truncate max-w-[80px]">
              {user.name.split(' ')[0]}
            </span>
          </Link>
        ) : (
          <Link
            to="/login"
            onClick={() => simulateHaptic('click')}
            onMouseEnter={() => screenReaderActive && speakText("Iniciar sesión")}
            className="flex items-center gap-1 p-1 px-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-all font-bold text-[10px] uppercase tracking-wider"
            aria-label="Iniciar sesión"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Ingresar</span>
          </Link>
        )}
      </div>
    </div>
  );
}
