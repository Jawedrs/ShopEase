/** Formats paise as Indian rupees, e.g. 123456 -> "₹1,234.56". Done by hand so it works the same on every JS engine. */
export function formatPrice(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const decimals = String(paise % 100).padStart(2, '0');
  const s = String(rupees);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `₹${rest ? `${rest},${last3}` : last3}${decimals === '00' ? '' : `.${decimals}`}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
