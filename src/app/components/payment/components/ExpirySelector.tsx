import React, { useEffect, useState } from 'react';

interface ExpirySelectorProps {
  value: string; // Formato "MM/AA"
  onChange: (value: string) => void;
  required?: boolean;
}

export function ExpirySelector({ value, onChange, required = true }: ExpirySelectorProps) {
  const currentYear = new Date().getFullYear();
  const currentYearShort = currentYear % 100;

  // Extraer mes y año iniciales
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  useEffect(() => {
    if (value && value.includes('/')) {
      const [m, y] = value.split('/');
      setMonth(m || '');
      setYear(y || '');
    } else if (!value) {
      setMonth('');
      setYear('');
    }
  }, [value]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = e.target.value;
    setMonth(newMonth);
    onChange(newMonth && year ? `${newMonth}/${year}` : '');
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newYear = e.target.value;
    setYear(newYear);
    onChange(month && newYear ? `${month}/${newYear}` : '');
  };

  // Generar meses (01 a 12)
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = (i + 1).toString().padStart(2, '0');
    return m;
  });

  // Generar próximos 10 años (formato de 2 dígitos, ej: "26", "27")
  const years = Array.from({ length: 11 }, (_, i) => {
    return (currentYearShort + i).toString().padStart(2, '0');
  });

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="font-bold text-muted-foreground uppercase tracking-wider text-[11px] sm:text-xs">
        Vencimiento
      </label>
      <div className="grid grid-cols-2 gap-2">
        <select
          value={month}
          onChange={handleMonthChange}
          required={required}
          className="w-full bg-secondary/15 border border-border/80 focus:border-primary/50 text-sm py-2.5 px-3 rounded-xl font-medium text-foreground cursor-pointer transition-all hover:bg-secondary/25 outline-none"
          aria-label="Mes de vencimiento"
        >
          <option value="" disabled className="bg-background text-muted-foreground">Mes</option>
          {months.map((m) => (
            <option key={m} value={m} className="bg-background text-foreground">
              {m}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={handleYearChange}
          required={required}
          className="w-full bg-secondary/15 border border-border/80 focus:border-primary/50 text-sm py-2.5 px-3 rounded-xl font-medium text-foreground cursor-pointer transition-all hover:bg-secondary/25 outline-none"
          aria-label="Año de vencimiento"
        >
          <option value="" disabled className="bg-background text-muted-foreground">Año</option>
          {years.map((y) => (
            <option key={y} value={y} className="bg-background text-foreground">
              20{y}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
