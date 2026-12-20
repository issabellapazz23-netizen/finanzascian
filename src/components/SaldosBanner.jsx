import { Wallet, Sparkles } from 'lucide-react';
import { formatCOP } from '../lib/format';

// Muestra el saldo real y el virtual, y con qué saldo se pagan los cobros.
export default function SaldosBanner({ ctx, toggle = true }) {
  const { saldosInfo, metodoPago, setMetodoPago } = ctx;
  const { real, virtual, fisico, digital, comprometido } = saldosInfo;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Wallet className="w-4 h-4 text-brand-600" />
          Saldo real
        </div>
        <p className={`text-2xl font-bold mt-1 ${real < 0 ? 'text-red-600' : 'text-slate-900'}`}>
          {formatCOP(real)}
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Lo que tienes hoy: físico {formatCOP(fisico)} · digital {formatCOP(digital)}. Solo baja cuando pagas.
        </p>
      </div>
      <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-4 text-white shadow-md shadow-brand-600/20">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-100">
          <Sparkles className="w-4 h-4" />
          Saldo virtual
        </div>
        <p className={`text-2xl font-bold mt-1 ${virtual < 0 ? 'text-red-200' : ''}`}>
          {formatCOP(virtual)}
        </p>
        <p className="text-[11px] text-brand-100 mt-0.5">
          Saldo real menos lo ya registrado sin pagar ({formatCOP(comprometido.total)}). Baja apenas registras.
        </p>
      </div>
      {toggle && (
        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold">Al pagar, descontar del saldo:</span>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            {[
              ['digital', 'Digital'],
              ['fisico', 'Físico'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMetodoPago(id)}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  metodoPago === id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
