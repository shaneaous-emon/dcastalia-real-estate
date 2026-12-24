/** Bangladeshi numbers are often typed as 01…; WhatsApp needs the country code. */
export function waNumber(phone: string) {
  const d = phone.replace(/\D/g, '').replace(/^00/, '')
  return /^01\d{9}$/.test(d) ? `88${d}` : d
}
