import { useState } from 'react';
import { PiggyBank, Trash2, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { formatCOP, formatFecha, getTodayISO } from '../lib/format';

export default function AhorroTab({ ctx }) {
  const { ahorros, totalAhorro, handleAgregarAhorro, handleEliminarAhorro } = ctx;
  const [tipo, setTipo] = useState('deposito');
  const [monto, setMonto] = useState('');
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState(getTodayISO());

  const submit = async (e) => {
    e.preventDefault();
    const ok = await handleAgregarAhorro({ tipo, monto, nota, fecha });
    if (ok) {
      setMonto('');
      setNota('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Ahorro</h2>
        <p className="text-sm text-slate-500">
          Tu ahorro va aparte: no cuenta dentro del saldo real, del saldo virtual ni del presupuesto del mes.
        </p>
      </div>

      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white shadow-md shadow-emerald-600/20">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-100">
          <PiggyBank className="w-4 h-4" />
          Total ahorrado
        </div>
        <p className="text-3xl font-bold mt-1">{formatCOP(totalAhorro)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={submit}
          className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-4 h-fit"
        >
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-emerald-600" />
            Registrar movimiento
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['deposito', 'Ahorrar', ArrowDownToLine],
              ['retiro', 'Retirar', ArrowUpFromLine],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTipo(id)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                  tipo === id
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Monto</label>
            <input
              type="number"
              required
              min="1"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nota (opcional)</label>
            <input
              type="text"
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Ej. Fondo de emergencia, viaje"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition"
          >
            {tipo === 'retiro' ? 'Registrar retiro' : 'Registrar ahorro'}
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Movimientos de ahorro</h3>
          {ahorros.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10">
              Aún no has registrado ahorros.
            </p>
          ) : (
            <div className="space-y-3">
              {ahorros.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50"
                >
                  <div>
                    <span className="font-semibold text-slate-800 text-sm">
                      {a.nota || (a.tipo === 'retiro' ? 'Retiro' : 'Ahorro')}
                    </span>
                    <span className="text-xs text-slate-400 block mt-0.5">
                      {formatFecha(a.fecha)} · {a.tipo === 'retiro' ? 'Retiro' : 'Depósito'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-bold text-sm ${
                        a.tipo === 'retiro' ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {a.tipo === 'retiro' ? '-' : '+'}
                      {formatCOP(a.monto)}
                    </span>
                    <button
                      onClick={() => handleEliminarAhorro(a.id)}
                      className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                      aria-label="Eliminar movimiento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
