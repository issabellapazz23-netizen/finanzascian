import { CURRENCY } from '../config';

export const formatCOP = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(num);
};

// Fecha de hoy en la zona horaria del dispositivo (no en UTC), para que
// a las 8 p. m. en Colombia no aparezca ya el día siguiente.
export const getTodayISO = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// "2027-01-30" -> "30 ene 2027"
export const formatFecha = (iso) => {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return iso || '';
  return `${d} ${MESES_CORTOS[m - 1]} ${y}`;
};
