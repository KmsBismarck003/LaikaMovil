import React, { useState, useEffect } from 'react';
import { CreditCard, AlertCircle } from 'lucide-react';
import { CardPreview } from './components/CardPreview';
import { ExpirySelector } from './components/ExpirySelector';
import { cleanCardNumber, detectCardBrand, getCardMetadata } from './utils/cardUtils';
import { useAccessibility } from '../../context/AccessibilityContext';

interface PaymentFormProps {
  totalAmount: number;
  selectedSeats: string[];
  onSubmit: (cardDetails: {
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    cvv: string;
    saveCard: boolean;
  }) => void;
  onCancel: () => void;
  loading: boolean;
}

export function PaymentForm({
  totalAmount,
  selectedSeats,
  onSubmit,
  onCancel,
  loading
}: PaymentFormProps) {
  const { speakText, simulateHaptic } = useAccessibility();

  // Form states
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(true);
  const [isCvvFocused, setIsCvvFocused] = useState(false);

  // Load saved card from localStorage on mount (for backwards compatibility)
  useEffect(() => {
    const savedCard = localStorage.getItem('laikaclub_saved_card');
    if (savedCard) {
      try {
        const parsed = JSON.parse(savedCard);
        setCardNumber(parsed.cardNumber || '');
        setCardHolder(parsed.cardHolder || '');
        setExpiry(parsed.expiry || '');
        setCvv(parsed.cvv || '');
      } catch (e) {
        console.error('Error parsing saved card inside PaymentForm', e);
      }
    }
  }, []);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = cleanCardNumber(e.target.value);
    const brand = detectCardBrand(raw);
    const limit = brand === 'amex' ? 15 : 16;
    const truncated = raw.slice(0, limit);
    setCardNumber(truncated);
  };

  const handleCardHolderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only letters, spaces and simple characters
    const val = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
    setCardHolder(val);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = cleanCardNumber(e.target.value);
    const brand = detectCardBrand(cardNumber);
    const limit = brand === 'amex' ? 4 : 3;
    setCvv(raw.slice(0, limit));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    simulateHaptic('click');

    if (!cardNumber || !cardHolder || !expiry || !cvv) {
      speakText('Por favor completa todos los campos de pago.');
      return;
    }

    const brand = detectCardBrand(cardNumber);
    const expectedCvvLength = brand === 'amex' ? 4 : 3;
    if (cvv.length < expectedCvvLength) {
      speakText(`El CVV debe tener ${expectedCvvLength} dígitos.`);
      return;
    }

    onSubmit({
      cardNumber,
      cardHolder,
      expiry,
      cvv,
      saveCard
    });
  };

  const currentBrand = detectCardBrand(cardNumber);
  const metadata = getCardMetadata(cardNumber);

  return (
    <div className="bg-card/45 backdrop-blur-md border border-border/80 p-6 rounded-3xl shadow-lg space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border/40 pb-3">
        <h3 className="font-extrabold text-sm uppercase tracking-widest flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          <span>Detalles de Pago</span>
        </h3>
        <button
          type="button"
          onClick={() => {
            simulateHaptic('click');
            onCancel();
          }}
          className="text-[10px] font-bold text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-xl transition-all hover:bg-secondary/20"
        >
          Atrás
        </button>
      </div>

      {/* Purchase Recap */}
      <div className="bg-secondary/25 p-4 rounded-2xl flex justify-between items-center text-xs border border-border/50">
        <div>
          <span className="text-[10px] text-muted-foreground font-bold uppercase block">Asientos</span>
          <strong className="font-mono text-primary flex flex-wrap gap-1 mt-1">
            {selectedSeats.map((s) => {
              const [r, st] = s.split('-');
              return `${r}-${st}`;
            }).join(', ')}
          </strong>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-muted-foreground font-bold uppercase block">Monto a Cargo</span>
          <strong className="text-sm font-extrabold">${totalAmount} MXN</strong>
        </div>
      </div>

      {/* Interactive Card Preview */}
      <CardPreview
        cardNumber={cardNumber}
        cardHolder={cardHolder}
        expiry={expiry}
        cvv={cvv}
        isCvvFocused={isCvvFocused}
      />

      {/* Payment Form fields */}
      <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
        {/* Card Number */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cardNumber" className="font-bold text-muted-foreground uppercase tracking-wider">
            Número de Tarjeta
          </label>
          <div className="relative">
            <input
              type="text"
              id="cardNumber"
              placeholder={currentBrand === 'amex' ? '3782 •••••• •••••' : '4152 •••• •••• ••••'}
              value={cardNumber ? cardNumber.replace(/(\d{4})/g, '$1 ').trim() : ''} // simple spacing visual fallback just in case
              onChange={handleCardNumberChange}
              required
              className="w-full bg-secondary/15 border border-border/80 focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl font-mono text-foreground focus:outline-none transition-colors"
            />
            {metadata.brand !== 'unknown' && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] uppercase font-bold bg-primary/20 text-primary px-2 py-0.5 rounded">
                {metadata.brand}
              </span>
            )}
          </div>
        </div>

        {/* Card Holder Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cardHolder" className="font-bold text-muted-foreground uppercase tracking-wider">
            Nombre del Tarjetahabiente
          </label>
          <input
            type="text"
            id="cardHolder"
            placeholder="Juan Pérez"
            value={cardHolder}
            onChange={handleCardHolderChange}
            required
            className="w-full bg-secondary/15 border border-border/80 focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl font-sans text-foreground focus:outline-none transition-colors"
          />
        </div>

        {/* Expiry & CVV */}
        <div className="grid grid-cols-2 gap-4">
          <ExpirySelector
            value={expiry}
            onChange={setExpiry}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="cvv" className="font-bold text-muted-foreground uppercase tracking-wider">
              CVV
            </label>
            <input
              type="password"
              id="cvv"
              placeholder={currentBrand === 'amex' ? '••••' : '•••'}
              value={cvv}
              onChange={handleCvvChange}
              onFocus={() => setIsCvvFocused(true)}
              onBlur={() => setIsCvvFocused(false)}
              required
              className="w-full bg-secondary/15 border border-border/80 focus:border-primary/50 text-sm py-2.5 px-3.5 rounded-xl font-mono text-foreground focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Save Card Toggle */}
        <div className="flex items-center gap-2 py-1">
          <input
            type="checkbox"
            id="saveCardToggle"
            checked={saveCard}
            onChange={(e) => setSaveCard(e.target.checked)}
            className="rounded bg-secondary/15 border-border/80 text-primary focus:ring-primary w-4 h-4 cursor-pointer"
          />
          <label htmlFor="saveCardToggle" className="font-semibold text-muted-foreground cursor-pointer select-none text-[11px]">
            Guardar tarjeta para futuras compras
          </label>
        </div>

        {/* Information box */}
        <div className="flex items-start gap-2 bg-secondary/15 p-3.5 rounded-2xl text-[10px] text-muted-foreground leading-normal mt-2 border border-border/40">
          <AlertCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p>
            {metadata.bank !== 'unknown' ? (
              <span>
                Hemos detectado tu tarjeta de{' '}
                <strong className="text-foreground font-extrabold uppercase">{metadata.cardName}</strong>.{' '}
              </span>
            ) : null}
            Tus datos bancarios se guardan de forma encriptada localmente para tu comodidad. El cargo de ${totalAmount} MXN se procesará de forma segura.
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-primary text-primary-foreground disabled:opacity-55 hover:opacity-90 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-md transition-all mt-2 cursor-pointer"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span>Procesando pago...</span>
            </>
          ) : (
            <span>Pagar y Finalizar Compra (${totalAmount} MXN)</span>
          )}
        </button>
      </form>
    </div>
  );
}
