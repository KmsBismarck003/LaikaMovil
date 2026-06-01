export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'carnet' | 'unknown';

export type CardBank = 
  | 'bbva'
  | 'citibanamex'
  | 'santander'
  | 'banorte'
  | 'hsbc'
  | 'nu'
  | 'mercadopago'
  | 'azteca'
  | 'unknown';

export interface CardMetadata {
  brand: CardBrand;
  bank: CardBank;
  cardName: string;
  themeClass: string; // Tailwind class name or gradient
  textColor: string;
}

// Clean any non-digit character
export function cleanCardNumber(num: string): string {
  return num.replace(/\D/g, '');
}

// Format number into groups of 4 digits (or 4-6-5 for AMEX)
export function formatCardNumber(num: string, brand: CardBrand = 'unknown'): string {
  const cleaned = cleanCardNumber(num);
  
  if (brand === 'amex') {
    // AMEX: 4-6-5 layout (e.g., 3782 822463 10005)
    const matches = cleaned.match(/^(\d{1,4})(\d{0,6})(\d{0,5})$/);
    if (matches) {
      return [matches[1], matches[2], matches[3]].filter(Boolean).join(' ');
    }
  }
  
  // Visa/MC/Others: 4-4-4-4 layout
  const matches = cleaned.match(/.{1,4}/g);
  return matches ? matches.join(' ') : cleaned;
}

// Detect brand based on prefix
export function detectCardBrand(num: string): CardBrand {
  const cleaned = cleanCardNumber(num);
  if (!cleaned) return 'unknown';

  if (/^4/.test(cleaned)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(cleaned)) return 'mastercard';
  if (/^3[47]/.test(cleaned)) return 'amex';
  if (/^(5062|5063|5064|6032|6272|6278)/.test(cleaned)) return 'carnet';

  return 'unknown';
}

// Detect bank based on BIN (first 6 digits)
export function detectCardBank(num: string): CardBank {
  const cleaned = cleanCardNumber(num);
  if (cleaned.length < 6) return 'unknown';

  const bin = cleaned.slice(0, 6);

  // Common BIN ranges in Mexico/LATAM
  const bbvaBins = ['415231', '455511', '402760', '480252', '501418', '416916', '451390', '415258', '415200'];
  const citibanamexBins = ['540605', '520416', '525678', '434256', '415175', '415214', '552615', '549179', '549180', '528131'];
  const santanderBins = ['557910', '554901', '491373', '552277', '491573', '552882', '554902', '555288'];
  const banorteBins = ['524147', '491566', '549141', '491572', '493181', '491307', '552261'];
  const hsbcBins = ['401925', '421312', '549324', '421345', '401926', '549323'];
  const nuBins = ['518486', '557909', '557908']; // Nu Mastercard BINs
  const mercadopagoBins = ['520697', '525619', '528205'];
  const aztecaBins = ['528006', '512534', '415233', '502213', '502212'];

  if (bbvaBins.includes(bin)) return 'bbva';
  if (citibanamexBins.includes(bin)) return 'citibanamex';
  if (santanderBins.includes(bin)) return 'santander';
  if (banorteBins.includes(bin)) return 'banorte';
  if (hsbcBins.includes(bin)) return 'hsbc';
  if (nuBins.includes(bin)) return 'nu';
  if (mercadopagoBins.includes(bin)) return 'mercadopago';
  if (aztecaBins.includes(bin)) return 'azteca';

  return 'unknown';
}

// Get the visual configuration (colors & details) for the bank/brand
export function getCardMetadata(num: string): CardMetadata {
  const brand = detectCardBrand(num);
  const bank = detectCardBank(num);

  let themeClass = 'bg-gradient-to-br from-slate-800 via-slate-900 to-black border-slate-700/80';
  let textColor = 'text-white';
  let cardName = 'Tarjeta Bancaria';

  // Bank styling takes precedence for card backgrounds
  switch (bank) {
    case 'bbva':
      themeClass = 'bg-gradient-to-br from-[#072146] via-[#004481] to-[#043263] border-blue-900/60';
      cardName = 'BBVA';
      break;
    case 'citibanamex':
      themeClass = 'bg-gradient-to-br from-[#002f6c] via-[#004b87] to-[#0072ce] border-blue-800/60';
      cardName = 'Citibanamex';
      break;
    case 'santander':
      themeClass = 'bg-gradient-to-br from-[#cc0000] via-[#ec1c24] to-[#990000] border-red-800/60';
      cardName = 'Santander';
      break;
    case 'banorte':
      themeClass = 'bg-gradient-to-br from-[#1c1c1c] via-[#b80c14] to-[#590408] border-red-950/60';
      cardName = 'Banorte';
      break;
    case 'hsbc':
      themeClass = 'bg-gradient-to-br from-[#db0011] via-[#333333] to-black border-neutral-800/80';
      cardName = 'HSBC';
      break;
    case 'nu':
      themeClass = 'bg-gradient-to-br from-[#530082] via-[#820ad1] to-[#ab47bc] border-purple-800/60';
      cardName = 'Nu';
      break;
    case 'mercadopago':
      themeClass = 'bg-gradient-to-br from-[#00a6e0] via-[#005cbf] to-[#004a9f] border-blue-700/60';
      cardName = 'Mercado Pago';
      break;
    case 'azteca':
      themeClass = 'bg-gradient-to-br from-[#006847] via-[#008f39] to-[#004a2f] border-emerald-800/60';
      cardName = 'Banco Azteca';
      break;
    default:
      // If bank is unknown, fall back to brand specific styles
      if (brand === 'visa') {
        themeClass = 'bg-gradient-to-br from-[#1a1f3c] via-[#0d2350] to-[#151b26] border-blue-900/40';
        cardName = 'Visa';
      } else if (brand === 'mastercard') {
        themeClass = 'bg-gradient-to-br from-[#1e1e24] via-[#3a3d40] to-black border-neutral-700/50';
        cardName = 'Mastercard';
      } else if (brand === 'amex') {
        themeClass = 'bg-gradient-to-br from-[#2d3a3a] via-[#4d6a6a] to-[#3a5252] border-teal-800/40';
        cardName = 'American Express';
      }
      break;
  }

  return {
    brand,
    bank,
    cardName,
    themeClass,
    textColor
  };
}

// Luhn Algorithm check for basic validation
export function validateLuhn(num: string): boolean {
  const cleaned = cleanCardNumber(num);
  if (!cleaned || cleaned.length < 13) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i), 10);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}
