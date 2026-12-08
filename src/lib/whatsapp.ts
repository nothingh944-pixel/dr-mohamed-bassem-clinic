/**
 * Normalizes any phone input (including Arabic-Indic digits, spaces, +, 00, or +20 01...)
 * into clean E.164 digits without '+' or '00' for WhatsApp links.
 */
export function normalizeWhatsAppDigits(rawPhone: string): string {
  const ascii = rawPhone
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

  let digits = ascii.replace(/[^\d]/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Fix "+20 010..." -> "2010..."
  if (/^2001[0125]\d{8}$/.test(digits)) {
    digits = `20${digits.slice(3)}`;
  }

  // Egyptian 11-digit mobile "010..." -> "2010..."
  if (/^01[0125]\d{8}$/.test(digits)) {
    digits = `2${digits}`;
  } else if (/^1[0125]\d{8}$/.test(digits)) {
    // 10-digit Egyptian mobile without leading 0 -> "2010..."
    digits = `20${digits}`;
  }

  return digits;
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(rawPhone);
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`;
}
