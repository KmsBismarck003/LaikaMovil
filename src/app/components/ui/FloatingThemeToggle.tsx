import { useAccessibility } from '../../context/AccessibilityContext';
import { Palette, Sun, Moon, Eye } from 'lucide-react';

export function FloatingThemeToggle() {
  const { theme, setTheme, simulateHaptic, speakText, screenReaderActive } = useAccessibility();

  const cycleTheme = () => {
    simulateHaptic('click');
    let nextTheme: typeof theme = 'dark';
    if (theme === 'dark') nextTheme = 'light';
    else if (theme === 'light') nextTheme = 'high-contrast';
    else nextTheme = 'dark';

    setTheme(nextTheme);

    if (screenReaderActive) {
      speakText(`Tema cambiado a ${
        nextTheme === 'dark' ? 'Oscuro' : nextTheme === 'light' ? 'Claro' : 'Alto Contraste'
      }`);
    }
  };

  return (
    <button
      onClick={cycleTheme}
      onMouseEnter={() => screenReaderActive && speakText("Cambiar tema visual")}
      className="fixed bottom-20 right-4 z-50 w-11 h-11 bg-primary text-primary-foreground hover:opacity-90 rounded-full flex items-center justify-center shadow-lg border border-border/10 backdrop-blur-md active:scale-95 transition-all"
      aria-label={`Tema actual: ${theme}. Presiona para cambiar.`}
      title="Cambiar tema visual"
    >
      {theme === 'light' && <Sun className="w-5 h-5" />}
      {theme === 'dark' && <Moon className="w-5 h-5" />}
      {theme === 'high-contrast' && <Eye className="w-5 h-5" />}
    </button>
  );
}
