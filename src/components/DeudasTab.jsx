import { Trash2, CheckCircle2, Building2, Percent, Hash, Calculator, Undo2, CalendarClock } from 'lucide-react';
import { formatCOP, formatFecha } from '../lib/format';
import { calcularCuotaMensual } from '../lib/finance';
import { getFechaCuota } from '../lib/ciclos';
import SaldosBanner from './SaldosBanner.jsx';
import CobroFecha from './CobroFecha.jsx';

export default function DeudasTab({ ctx }) {
  const { cards, deudaCardId, deudaCobroAuto, deudaCobroEfectivo, deudaCobroManual, deudaCuotas, deudaEntidad, deudaFecha, deudaInteres, deudaMonto, deudaNombre, deudaSiguienteCiclo, deudas, handleAgregarDeuda, handleDeshacerCuota, handleEliminarDeuda, handlePagarCuota, previewDeudaDirecta, saldosInfo, setDeudaCardId, setDeudaCobroManual, setDeudaCuotas, setDeudaEntidad, setDeudaFecha, setDeudaInteres, setDeudaMonto, setDeudaNombre, totales } = ctx;
  const deudaCardSel = cards.find((c) => c.id === deudaCardId);
  return (

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Deudas y Calculadora de Cuotas</h2>
              <p className="text-sm text-slate-500">
                Calcula el valor exacto de cada cuota mensual con intereses. La próxima cuota se reserva en tu saldo virtual y se descuenta del saldo real cuando la pagas.
              </p>
            </div>

            <SaldosBanner ctx={ctx} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleAgregarDeuda}
                className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4 h-fit"
              >
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-brand-600" />
                  Nueva Deuda
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nombre / Concepto
                  </label>
                  <input
                    type="text"
                    required
                    value={deudaNombre}
                    onChange={(e) => setDeudaNombre(e.target.value)}
                    placeholder="Ej. Crédito Vehículo, Préstamo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-brand-600" />
                    Tarjeta o Entidad Registrada
                  </label>
                  <select
                    value={deudaCardId}
                    onChange={(e) => {
                      setDeudaCardId(e.target.value);
                      const found = cards.find((c) => c.id === e.target.value);
                      if (found) setDeudaEntidad(found.nombre);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  >
                    <option value="">Otra / Sin tarjeta registrada</option>
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre} (Corte {c.diaCorte} · Pago {c.diaLimite})
                      </option>
                    ))}
                  </select>
                </div>
                {!deudaCardId && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nombre de la Entidad Manual
                    </label>
                    <input
                      type="text"
                      required
                      value={deudaEntidad}
                      onChange={(e) => setDeudaEntidad(e.target.value)}
                      placeholder="Ej. Bancolombia, Davivienda"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Monto Total
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={deudaMonto}
                      onChange={(e) => setDeudaMonto(e.target.value)}
                      placeholder="0"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Fecha Compra
                    </label>
                    <input
                      type="date"
                      value={deudaFecha}
                      onChange={(e) => setDeudaFecha(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5 text-brand-600" />
                      Interés % mes
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={deudaInteres}
                      onChange={(e) => setDeudaInteres(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-brand-600" />
                      N° Cuotas
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={deudaCuotas}
                      onChange={(e) => setDeudaCuotas(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <CobroFecha
                  titulo="Primer cobro"
                  auto={deudaCobroAuto}
                  efectivo={deudaCobroEfectivo}
                  manual={deudaCobroManual}
                  setManual={setDeudaCobroManual}
                  card={deudaCardSel}
                  siguienteCiclo={deudaSiguienteCiclo}
                  fechaRegistro={deudaFecha}
                />

                <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 space-y-1.5">
                  <div className="flex justify-between text-xs text-brand-800">
                    <span>Cuota mensual:</span>
                    <span className="font-bold text-base text-brand-900">
                      {formatCOP(previewDeudaDirecta.cuota)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-brand-700">
                    <span>Total intereses:</span>
                    <span>{formatCOP(previewDeudaDirecta.totalIntereses)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-brand-700">
                    <span>Saldo virtual tras registrar:</span>
                    <span className="font-semibold">
                      {formatCOP(saldosInfo.virtual)} → {formatCOP(saldosInfo.virtual - previewDeudaDirecta.cuota)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-brand-700">
                    <span>Total a pagar:</span>
                    <span className="font-semibold">
                      {formatCOP(previewDeudaDirecta.totalPagar)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition"
                >
                  Agregar Deuda
                </button>
              </form>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">Mis Deudas Activas</h3>
                  <span className="text-sm font-bold text-brand-700">
                    Cuotas/mes: {formatCOP(totales.totalCuotasDeudas)}
                  </span>
                </div>

                {deudas.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-10">
                    ¡Excelente! No tienes deudas registradas.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {deudas.map((d) => {
                      const { cuota, totalPagar } = calcularCuotaMensual(
                        d.monto,
                        d.interes,
                        d.cuotas
                      );
                      const pagadas = Number(d.cuotasPagadas) || 0;
                      const totalCuotas = Number(d.cuotas) || 1;
                      const finalizada = pagadas >= totalCuotas;
                      const pct = Math.min(100, Math.round((pagadas / totalCuotas) * 100));
                      const proximoCobro = finalizada ? null : getFechaCuota(d, cards, pagadas);

                      return (
                        <div
                          key={d.id}
                          className={`p-5 rounded-2xl border transition ${
                            finalizada
                              ? 'bg-slate-50 border-slate-200 opacity-75'
                              : 'bg-brand-50/30 border-brand-100 hover:border-brand-300'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-900">{d.nombre}</h4>
                                {d.origen === 'gasto' && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                                    Desde Gastos
                                  </span>
                                )}
                                {finalizada && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                    Pagada
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {d.entidad} · Capital: {formatCOP(d.monto)} · Interés: {d.interes}% mes
                              </p>
                            </div>
                            <div className="text-left sm:text-right">
                              <span className="text-xs text-slate-500 block">Cuota mensual</span>
                              <span className="text-lg font-bold text-brand-700">
                                {formatCOP(cuota)}
                              </span>
                            </div>
                          </div>

                          {proximoCobro && (
                            <p className="text-xs text-amber-800 flex items-center gap-1.5 mb-2">
                              <CalendarClock className="w-3.5 h-3.5" />
                              Cuota {pagadas + 1}/{totalCuotas} se cobra el <strong>{formatFecha(proximoCobro)}</strong>
                            </p>
                          )}

                          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mb-3">
                            <div
                              className="h-full bg-brand-600 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-slate-600">
                              Progreso: <strong>{pagadas}</strong> de <strong>{totalCuotas}</strong> cuotas ({formatCOP(totalPagar)} total)
                            </span>
                            <div className="flex items-center gap-2">
                              {!finalizada && (
                                <button
                                  onClick={() => handlePagarCuota(d)}
                                  className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition flex items-center gap-1"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Pagar cuota
                                </button>
                              )}
                              {pagadas > 0 && (
                                <button
                                  onClick={() => handleDeshacerCuota(d)}
                                  className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition"
                                  aria-label="Deshacer última cuota"
                                  title="Deshacer última cuota y devolver el saldo"
                                >
                                  <Undo2 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleEliminarDeuda(d.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                                aria-label="Eliminar deuda"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        
  );
}
