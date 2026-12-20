import { Wallet, CreditCard, PieChart as PieChartIcon, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { formatCOP } from '../lib/format';

export default function ResumenTab({ ctx }) {
  const { chartData, deudas, gastos, ingresos, setShowPresupuestoModal, setTempPresupuesto, totales } = ctx;
  return (

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Resumen Mensual</h2>
                <p className="text-sm text-slate-500">
                  Seguimiento en tiempo real de tus ingresos, presupuesto y cuotas.
                </p>
              </div>
              <button
                onClick={() => {
                  setTempPresupuesto(String(totales.presupuestoAsignado));
                  setShowPresupuestoModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-brand-200 text-brand-700 hover:bg-brand-50 text-sm font-semibold shadow-sm transition"
              >
                <DollarSign className="w-4 h-4" />
                Ajustar Presupuesto
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Ingresos Totales
                  </span>
                  <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCOP(totales.totalIngresos)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Fijos: {formatCOP(totales.ingFijos)} · Temp: {formatCOP(totales.ingTemporales)}
                </p>
              </div>

              <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-5 text-white shadow-md shadow-brand-600/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-100">
                    Presupuesto Disponible
                  </span>
                  <div className="p-2 rounded-xl bg-white/20">
                    <Wallet className="w-4 h-4 text-white" />
                  </div>
                </div>
                <p className="text-2xl font-bold">
                  {formatCOP(totales.presupuestoDisponible)}
                </p>
                <p className="text-xs text-brand-100 mt-1">
                  Base: {formatCOP(totales.presupuestoAsignado)}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Gastos del Mes
                  </span>
                  <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
                    <ArrowDownRight className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCOP(totales.totalGastosUsuales)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {gastos.filter((g) => g.tipo !== 'deuda').length} registros usuales
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Cuotas de Deuda / Mes
                  </span>
                  <div className="p-2 rounded-xl bg-brand-50 text-brand-800">
                    <CreditCard className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCOP(totales.totalCuotasDeudas)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {deudas.filter((d) => (d.cuotasPagadas || 0) < d.cuotas).length} deudas activas
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-800">Uso del Presupuesto Mensual</h3>
                <span
                  className={`text-sm font-bold ${
                    totales.presupuestoDisponible < 0 ? 'text-red-600' : 'text-brand-700'
                  }`}
                >
                  {totales.porcentajeUsado}% comprometido
                </span>
              </div>
              <div className="w-full h-4 bg-brand-50 rounded-full overflow-hidden border border-brand-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    totales.presupuestoDisponible < 0
                      ? 'bg-red-500'
                      : 'bg-gradient-to-r from-brand-400 to-brand-600'
                  }`}
                  style={{ width: `${totales.porcentajeUsado}%` }}
                />
              </div>
              <div className="flex flex-wrap justify-between text-xs text-slate-500 mt-2.5 gap-2">
                <span>
                  Comprometido: <strong className="text-slate-700">{formatCOP(totales.totalComprometido)}</strong>
                </span>
                <span>
                  Disponible: <strong className={totales.presupuestoDisponible < 0 ? 'text-red-600' : 'text-brand-700'}>{formatCOP(totales.presupuestoDisponible)}</strong>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <PieChartIcon className="w-5 h-5 text-brand-600" />
                <h3 className="font-bold text-slate-800">Distribución Financiera</h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ecfeff" />
                    <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip
                      formatter={(value) => formatCOP(value)}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#cffafe',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="valor" radius={[8, 8, 0, 0]} maxBarSize={72}>
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        
  );
}
