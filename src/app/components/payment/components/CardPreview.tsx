import React from 'react';
import { getCardMetadata, formatCardNumber } from '../utils/cardUtils';
import '../styles/payment.css';

interface CardPreviewProps {
  cardNumber: string;
  cardHolder: string;
  expiry: string;
  cvv: string;
  isCvvFocused: boolean;
}

export function CardPreview({
  cardNumber,
  cardHolder,
  expiry,
  cvv,
  isCvvFocused
}: CardPreviewProps) {
  const metadata = getCardMetadata(cardNumber);
  const formattedNumber = formatCardNumber(cardNumber, metadata.brand);

  // Mask number for showing placeholder spaces
  const getMaskedNumber = () => {
    if (!cardNumber) {
      return '•••• •••• •••• ••••';
    }
    
    // Add placeholders to complete the 16 digits
    const cleaned = cardNumber.replace(/\D/g, '');
    let result = formattedNumber;
    
    const targetLength = metadata.brand === 'amex' ? 15 : 16;
    const currentLength = cleaned.length;
    
    if (currentLength < targetLength) {
      const remaining = targetLength - currentLength;
      const dots = '•'.repeat(remaining);
      const spacedDots = formatCardNumber(cleaned + dots, metadata.brand);
      result = spacedDots;
    }
    
    return result;
  };

  // SVGs for Logos
  const renderBrandLogo = () => {
    switch (metadata.brand) {
      case 'visa':
        return (
          <span className="text-white font-extrabold italic text-lg tracking-wider select-none">
            VISA
          </span>
        );
      case 'mastercard':
        return (
          <div className="flex -space-x-2.5 items-center select-none" aria-hidden="true">
            <div className="w-6.5 h-6.5 rounded-full bg-[#eb001b] opacity-95" />
            <div className="w-6.5 h-6.5 rounded-full bg-[#ff5f00] opacity-95" />
          </div>
        );
      case 'amex':
        return (
          <div className="bg-sky-600 border border-sky-400 text-white font-black px-2 py-0.5 rounded text-[10px] tracking-tight select-none">
            AMEX
          </div>
        );
      case 'carnet':
        return (
          <span className="text-white font-black text-xs bg-gradient-to-r from-emerald-500 to-indigo-500 px-2 py-0.5 rounded shadow-sm select-none">
            Carnet
          </span>
        );
      default:
        return (
          <div className="w-6.5 h-4.5 rounded border border-white/20 flex items-center justify-center text-[8px] opacity-40 select-none">
            CARD
          </div>
        );
    }
  };

  const renderBankLogo = () => {
    switch (metadata.bank) {
      case 'bbva':
        return (
          <div className="flex flex-col">
            <span className="text-white font-black tracking-tighter text-sm">BBVA</span>
          </div>
        );
      case 'citibanamex':
        return (
          <div className="flex flex-col leading-none">
            <span className="text-white font-bold text-xs tracking-tight">citi</span>
            <span className="text-sky-300 font-extrabold text-[10px] tracking-tighter">banamex</span>
          </div>
        );
      case 'santander':
        return (
          <div className="flex items-center gap-1">
            <span className="text-white font-extrabold text-sm italic tracking-tight">Santander</span>
          </div>
        );
      case 'banorte':
        return (
          <span className="text-white font-black text-xs tracking-tight uppercase bg-white/10 px-2 py-0.5 rounded border border-white/15">
            BANORTE
          </span>
        );
      case 'hsbc':
        return (
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-[#db0011] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2L2 12h5v10h10V12h5z" /> {/* Simple HSBC shape */}
            </svg>
            <span className="text-white font-bold text-xs tracking-tight">HSBC</span>
          </div>
        );
      case 'nu':
        return (
          <div className="flex items-center gap-1.5">
            <span className="text-white font-extrabold text-xs tracking-wide bg-purple-950/40 border border-purple-400/30 px-2 py-0.5 rounded-lg">
              nu
            </span>
          </div>
        );
      case 'mercadopago':
        return (
          <span className="text-white font-black italic text-xs tracking-tighter">
            mercado <span className="text-sky-300">pago</span>
          </span>
        );
      case 'azteca':
        return (
          <span className="text-emerald-300 font-black text-xs tracking-tight">
            Banco Azteca
          </span>
        );
      default:
        return (
          <span className="text-white/60 font-semibold tracking-wider text-[10px] uppercase">
            {metadata.cardName}
          </span>
        );
    }
  };

  return (
    <div className={`card-container ${isCvvFocused ? 'flipped' : ''}`}>
      <div className="card-inner">
        {/* CARD FRONT */}
        <div className={`card-front ${metadata.themeClass} text-white`}>
          <div className="glass-overlay" />
          <div className="glass-glow" />
          
          {/* Header: Bank & Contactless */}
          <div className="flex justify-between items-start z-10 w-full">
            <div className="flex items-center">{renderBankLogo()}</div>
            {/* Contactless Wifi Icon */}
            <svg className="w-5 h-5 opacity-70 text-white fill-current rotate-90" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3a9 9 0 0 0-9 9h2a7 7 0 0 1 7-7V3zm0 4a5 5 0 0 0-5 5h2a3 3 0 0 1 3-3V7zm0 4a1 1 0 0 0-1 1h2a1 1 0 0 0-1-1z" />
            </svg>
          </div>

          {/* Middle: Chip & Brand */}
          <div className="flex justify-between items-end z-10 w-full mt-4">
            {/* Chip */}
            <div className="card-chip" aria-hidden="true">
              <div className="card-chip-line card-chip-line-h" />
              <div className="card-chip-line card-chip-line-v1" />
              <div className="card-chip-line card-chip-line-v2" />
            </div>
            
            {/* Brand Logo */}
            <div>{renderBrandLogo()}</div>
          </div>

          {/* Card Number */}
          <div className="z-10 w-full mt-5">
            <div className="font-mono text-base sm:text-lg tracking-widest text-center text-white/95 drop-shadow-md select-all">
              {getMaskedNumber()}
            </div>
          </div>

          {/* Footer: Holder & Expiration */}
          <div className="flex justify-between items-end z-10 w-full mt-3">
            <div className="flex flex-col max-w-[70%]">
              <span className="text-[8px] text-white/50 font-bold uppercase tracking-wider">Tarjetahabiente</span>
              <span className="font-semibold text-xs tracking-wide uppercase truncate drop-shadow-sm">
                {cardHolder || 'NOMBRE DEL TITULAR'}
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[8px] text-white/50 font-bold uppercase tracking-wider">Vence</span>
              <span className="font-mono text-xs font-semibold tracking-widest drop-shadow-sm">
                {expiry || 'MM/AA'}
              </span>
            </div>
          </div>
        </div>

        {/* CARD BACK */}
        <div className={`card-back ${metadata.themeClass} text-white`}>
          <div className="glass-overlay" />
          
          <div className="w-full">
            <div className="magnetic-strip" />
          </div>

          <div>
            <div className="px-6 text-[8px] text-white/50 font-bold uppercase tracking-widest text-left">
              Firma Autorizada / Authorized Signature
            </div>
            <div className="signature-panel shadow-inner">
              <span className="cvv-text">{cvv ? cvv.replace(/./g, '•') : '•••'}</span>
            </div>
          </div>

          <div className="px-6 flex justify-between items-center text-[8px] text-white/40 leading-normal">
            <span>
              Esta tarjeta es propiedad de su banco emisor. Su uso está sujeto a los términos vigentes.
            </span>
            <span className="font-bold select-none text-[9px] text-white/70">
              {metadata.brand.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
