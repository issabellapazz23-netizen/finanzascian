import { X } from 'lucide-react';
import { formatCOP } from '../lib/format';

export default function PresupuestoModal({ ctx }) {
  const { handleGuardarPresupuesto, handleUsarIngresosComoBase, ingresos, setShowPresupuestoModal, setTempPresupuesto, tempPresupuesto, totales } = ctx;
  return (

        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-brand-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">Presupuesto Base Mensual</h3>
              <button
                onClick={() => setShowPresupuestoModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Define un monto fijo mensual o usa la suma automática de todos tus ingresos.
            </p>
            <input
              type="number"
              min="0"
              value={tempPresupuesto}
              onChange={(e) => setTempPresupuesto(e.target.value)}
              placeholder="Ej. 2500000"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm mb-4"
            />
            <div className="space-y-2">
              <button
                onClick={handleGuardarPresupuesto}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition"
              >
                Guardar Monto Personalizado
              </button>
              <button
                onClick={handleUsarIngresosComoBase}
                className="w-full py-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 text-sm font-semibold transition"
              >
                Usar mis Ingresos Totales ({formatCOP(totales.totalIngresos)})
              </button>
            </div>
          </div>
        </div>
      
  );
}
