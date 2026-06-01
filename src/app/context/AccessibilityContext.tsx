import React, { createContext, useContext, useState, useEffect } from 'react';

export type AppTheme = 'light' | 'dark' | 'high-contrast';
export type FontScale = 'normal' | 'large' | 'extra-large';

interface AccessibilityContextType {
  theme: AppTheme;
  fontScale: FontScale;
  screenReaderActive: boolean;
  hapticsSimulated: boolean;
  setTheme: (theme: AppTheme) => void;
  setFontScale: (scale: FontScale) => void;
  setScreenReaderActive: (active: boolean) => void;
  setHapticsSimulated: (active: boolean) => void;
  speakText: (text: string) => void;
  simulateHaptic: (type: 'success' | 'warning' | 'error' | 'click') => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>('dark');
  const [fontScale, setFontScaleState] = useState<FontScale>('normal');
  const [screenReaderActive, setScreenReaderActive] = useState<boolean>(false);
  const [hapticsSimulated, setHapticsSimulated] = useState<boolean>(true);

  // Sync theme class with HTML element
  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'high-contrast');
    
    if (newTheme === 'dark') {
      root.classList.add('dark');
    } else if (newTheme === 'high-contrast') {
      root.classList.add('high-contrast');
    } else {
      root.classList.add('light');
    }

    if (screenReaderActive) {
      speakText(`Tema cambiado a ${
        newTheme === 'dark' ? 'Oscuro' : newTheme === 'light' ? 'Claro' : 'Alto Contraste'
      }`);
    }
  };

  const setFontScale = (scale: FontScale) => {
    setFontScaleState(scale);
    const root = document.documentElement;
    root.style.setProperty('--font-scale', scale === 'normal' ? '1' : scale === 'large' ? '1.15' : '1.3');
    
    if (screenReaderActive) {
      speakText(`Tamaño de texto cambiado a ${
        scale === 'normal' ? 'Normal' : scale === 'large' ? 'Grande' : 'Muy Grande'
      }`);
    }
  };

  const speakText = (text: string) => {
    if (screenReaderActive && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-MX'; // Mexican Spanish localization
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const simulateHaptic = (type: 'success' | 'warning' | 'error' | 'click') => {
    if (!hapticsSimulated) return;
    
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'success') {
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
      } else if (type === 'error') {
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'warning') {
        oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.2);
      } else {
        // click
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.05);
      }
    } catch (e) {
      console.log('Audio Context error during haptic simulation', e);
    }
    
    if (navigator.vibrate) {
      if (type === 'success') navigator.vibrate([100, 50, 100]);
      else if (type === 'error') navigator.vibrate([200, 100, 200]);
      else if (type === 'warning') navigator.vibrate([150]);
      else navigator.vibrate(10);
    }
  };

  useEffect(() => {
    setTheme('dark');
    setFontScale('normal');
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        theme,
        fontScale,
        screenReaderActive,
        hapticsSimulated,
        setTheme,
        setFontScale,
        setScreenReaderActive,
        setHapticsSimulated,
        speakText,
        simulateHaptic,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
