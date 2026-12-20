import { CalendarClock } from 'lucide-react';
import { formatFecha } from '../lib/format';

// Muestra la fecha en la que entra el cobro según el corte de la entidad,
// y deja cambiarla a mano si hace falta.
export default function CobroFecha({ titulo, auto, efectivo, manual, setManual, card, siguienteCiclo, fechaRegistro }) {
  return (
    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
        <CalendarClock className="w-4 h-4" />
        {titulo}: <strong className="text-sm">{formatFecha(efectivo)}</strong>
      </div>
      <p className="text-[11px] text-amber-900/80">
        {card
          ? siguienteCiclo
            ? `${card.nombre} corta el día ${card.diaCorte}. Como la compra es el ${formatFecha(fechaRegistro)} (en o después del corte), no entra a este ciclo: se cobra en el siguiente, con límite de pago el día ${card.diaLimite}.`
            : `${card.nombre} corta el día ${card.diaCorte}. La compra entra a este ciclo y se paga con límite el día ${card.diaLimite}.`
          : 'Sin tarjeta registrada: se cobra en la fecha indicada. Puedes registrar la entidad en Tarjetas para que use su fecha de corte.'}
      </p>
      <div className="flex items-center gap-2">
        <label className="text-[11px] font-semibold text-amber-900 shrink-0">Cambiar fecha:</label>
        <input
          type="date"
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white outline-none text-xs focus:ring-2 focus:ring-amber-400"
        />
        {manual && (
          <button
            type="button"
            onClick={() => setManual('')}
            className="text-[11px] font-semibold text-amber-800 underline shrink-0"
          >
            Automática
          </button>
        )}
      </div>
    </div>
  );
}
