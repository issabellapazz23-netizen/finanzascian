import { Wallet, CreditCard, PieChart as PieChartIcon, DollarSign, ArrowUpRight, ArrowDownRight, PiggyBank, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { formatCOP } from '../lib/format';
import { CHART_COLORS } from '../config';
import SaldosBanner from './SaldosBanner.jsx';

export default function ResumenTab({ ctx }) {
  const { anio, chartData, mes, monthNames, nowDate, resMonth, resYear, setResMonth, setResYear, setShowPresupuestoModal, setTempPresupuesto, totalAhorro } = ctx;

  const irMes = (delta) => {
    let m = resMonth + delta;
    let y = resYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setResMonth(m);
    setResYear(y);
  };
  const sobraNegativa = mes.sobra < 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Resumen Mensual</h2>
          <p className="text-sm text-slate-500">
            Lo que debías gastar, lo que ya gastaste y lo que te sobra en cada mes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-brand-100 rounded-xl p-1 shadow-sm">
            <button onClick={() => irMes(-1)} className="p-2 rounded-lg hover:bg-brand-50 text-slate-600" aria-label="Mes anterior">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-sm font-bold text-slate-800 min-w-[130px] text-center">
              {monthNames[resMonth]} {resYear}
            </span>
            <button onClick={() => irMes(1)} className="p-2 rounded-lg hover:bg-brand-50 text-slate-600" aria-label="Mes siguiente">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setResMonth(nowDate.getMonth()); setResYear(nowDate.getFullYear()); }}
              className="px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition"
            >
              Hoy
            </button>
          </div>
          <button
            onClick={() => {
              setTempPresupuesto(String(Math.round(mes.presupuesto)));
              setShowPresupuestoModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-brand-200 text-brand-700 hover:bg-brand-50 text-sm font-semibold shadow-sm transition"
          >
            <DollarSign className="w-4 h-4" />
            Ajustar Presupuesto
          </button>
        </div>
      </div>

      <SaldosBanner ctx={ctx} toggle={false} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Presupuesto del mes</span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600"><ArrowUpRight className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCOP(mes.presupuesto)}</p>
          <p className="text-xs text-slate-500 mt-1">Lo que se suponía que podías gastar</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Gastado</span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-700"><ArrowDownRight className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCOP(mes.gastado)}</p>
          <p className="text-xs text-slate-500 mt-1">Cobros de este mes ya pagados</p>
        </div>

        <div className={`rounded-2xl p-5 shadow-md ${sobraNegativa ? 'bg-red-600 text-white shadow-red-600/20' : 'bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-brand-600/20'}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Sobra</span>
            <div className="p-2 rounded-xl bg-white/20"><Wallet className="w-4 h-4 text-white" /></div>
          </div>
          <p className="text-2xl font-bold">{formatCOP(mes.sobra)}</p>
          <p className="text-xs text-white/80 mt-1">
            Si pagas todo lo programado: {formatCOP(mes.sobraProyectada)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Por pagar este mes</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700"><Clock className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCOP(mes.pendiente)}</p>
          <p className="text-xs text-slate-500 mt-1">Programado: {formatCOP(mes.programado)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-slate-800">Uso del presupuesto de {monthNames[resMonth]}</h3>
          <span className={`text-sm font-bold ${sobraNegativa ? 'text-red-600' : 'text-brand-700'}`}>
            {mes.porcentajeUsado}% gastado
          </span>
        </div>
        <div className="relative w-full h-4 bg-brand-50 rounded-full overflow-hidden border border-brand-100">
          <div
            className="absolute inset-y-0 left-0 bg-brand-200 rounded-full transition-all duration-500"
            style={{ width: `${mes.porcentajeProgramado}%` }}
          />
          <div
            className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${sobraNegativa ? 'bg-red-500' : 'bg-gradient-to-r from-brand-400 to-brand-600'}`}
            style={{ width: `${mes.porcentajeUsado}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-400 mt-1.5">
          Barra oscura: gastado · barra clara: programado (incluye lo que falta por pagar)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <span className="text-slate-500">Gastos usuales</span>
            <p className="font-bold text-slate-800 text-sm">{formatCOP(mes.usuales)}</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <span className="text-slate-500">Gastos inusuales</span>
            <p className="font-bold text-slate-800 text-sm">{formatCOP(mes.inusuales)}</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <span className="text-slate-500 flex items-center gap-1"><CreditCard className="w-3 h-3" /> Cuotas de deudas</span>
            <p className="font-bold text-slate-800 text-sm">{formatCOP(mes.cuotas)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <PieChartIcon className="w-5 h-5 text-brand-600" />
          <h3 className="font-bold text-slate-800">Mes a mes de {resYear}</h3>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ecfeff" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip
                formatter={(value) => formatCOP(value)}
                contentStyle={{ borderRadius: '12px', borderColor: '#cffafe', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Presupuesto" fill={CHART_COLORS.presupuesto} radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar dataKey="Programado" fill={CHART_COLORS.programado} radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar dataKey="Gastado" fill={CHART_COLORS.gastado} radius={[6, 6, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto mt-5">
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="py-2 font-semibold">Mes</th>
                <th className="py-2 font-semibold text-right">Presupuesto</th>
                <th className="py-2 font-semibold text-right">Programado</th>
                <th className="py-2 font-semibold text-right">Gastado</th>
                <th className="py-2 font-semibold text-right">Sobra</th>
              </tr>
            </thead>
            <tbody>
              {anio.map((m, i) => (
                <tr
                  key={m.key}
                  onClick={() => setResMonth(i)}
                  className={`border-b border-slate-50 cursor-pointer hover:bg-brand-50/50 ${i === resMonth ? 'bg-brand-50 font-semibold' : ''}`}
                >
                  <td className="py-2">{monthNames[i]}</td>
                  <td className="py-2 text-right">{formatCOP(m.presupuesto)}</td>
                  <td className="py-2 text-right">{formatCOP(m.programado)}</td>
                  <td className="py-2 text-right">{formatCOP(m.gastado)}</td>
                  <td className={`py-2 text-right ${m.sobra < 0 ? 'text-red-600' : 'text-brand-700'}`}>{formatCOP(m.sobra)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
          <PiggyBank className="w-5 h-5" />
          Ahorro (aparte del saldo)
        </div>
        <span className="text-lg font-bold text-emerald-700">{formatCOP(totalAhorro)}</span>
      </div>
    </div>
  );
}
