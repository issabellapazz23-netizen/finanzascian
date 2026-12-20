import { CURRENCY } from '../config';

export const formatCOP = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(num);
};

export const getTodayISO = () => new Date().toISOString().split('T')[0];
