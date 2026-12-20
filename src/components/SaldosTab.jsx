import { useState, useEffect } from 'react';
import { Banknote, Smartphone, Save } from 'lucide-react';
import { formatCOP } from '../lib/format';
import SaldosBanner from './SaldosBanner.jsx';

export default function SaldosTab({ ctx }) {
  const { saldos, saldosInfo, handleGuardarSaldos } = ctx;
  const [fisico, setFisico] = useState(String(saldos.fisico || ''));
  const [digital, setDigital] = useState(String(saldos.digital || ''));

  useEffect(() => {
    setFisico(String(saldos.fisico || ''));
    setDigital(String(saldos.digital || ''));
  }, [saldos.fisico, saldos.digital]);

  const { comprometido } = saldosInfo;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Mis Saldos</h2>
        <p className="text-sm text-slate-500">
          Escribe cuánto tienes en efectivo y cuánto en cuentas o billeteras digitales. Cada vez que pagues un gasto o una cuota se descuenta del saldo que elijas.
        </p>
      </div>

      <SaldosBanner ctx={ctx} toggle={false} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGuardarSaldos(fisico, digital);
          }}
          className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4 h-fit"
        >
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Banknote className="w-5 h-5 text-brand-600" />
            Actualizar saldos
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Banknote className="w-3.5 h-3.5 text-brand-600" />
              Saldo en físico (efectivo)
            </label>
            <input
              type="number"
              value={fisico}
              onChange={(e) => setFisico(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5 text-brand-600" />
              Saldo digital (cuentas, billeteras)
            </label>
            <input
              type="number"
              value={digital}
              onChange={(e) => setDigital(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Guardar saldos
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800">De dónde sale el saldo virtual</h3>
          <p className="text-xs text-slate-500">
            El saldo virtual descuenta de inmediato todo lo que registras aunque todavía no lo hayas pagado.
          </p>
          <div className="divide-y divide-slate-100 text-sm">
            <div className="flex justify-between py-2.5">
              <span className="text-slate-600">Saldo real</span>
              <strong>{formatCOP(saldosInfo.real)}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-600">− Gastos usuales pendientes</span>
              <strong>{formatCOP(comprometido.usuales)}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-600">− Gastos inusuales pendientes</span>
              <strong>{formatCOP(comprometido.inusuales)}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-600">− Próxima cuota de cada deuda activa</span>
              <strong>{formatCOP(comprometido.cuotas)}</strong>
            </div>
            <div className="flex justify-between py-2.5 text-brand-800">
              <span className="font-semibold">= Saldo virtual</span>
              <strong>{formatCOP(saldosInfo.virtual)}</strong>
            </div>
          </div>
          <p className="text-[11px] text-slate-400">
            Tu ahorro no entra en estas cuentas: se maneja aparte en la pestaña Ahorro.
          </p>
        </div>
      </div>
    </div>
  );
}
