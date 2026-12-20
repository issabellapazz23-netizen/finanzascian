export const getSafeDayInMonth = (year, month, targetDay) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const d = parseInt(targetDay, 10) || 1;
  return Math.max(1, Math.min(d, daysInMonth));
};

export const CARD_COLORS = [
  { id: 'cyan-600', label: 'Cian', bg: 'bg-brand-600', soft: 'bg-brand-50', text: 'text-brand-700', border: 'border-brand-200' },
  { id: 'teal-600', label: 'Teal', bg: 'bg-teal-600', soft: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  { id: 'sky-600', label: 'Azul Cielo', bg: 'bg-sky-600', soft: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  { id: 'indigo-600', label: 'Índigo', bg: 'bg-indigo-600', soft: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  { id: 'slate-700', label: 'Pizarra', bg: 'bg-slate-700', soft: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' },
];

export const getCardColorMeta = (colorId) =>
  CARD_COLORS.find((c) => c.id === colorId) || CARD_COLORS[0];
