import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { formatCOP } from '../lib/format';

export default function CalendarioTab({ ctx }) {
  const { calCells, calMonth, calYear, calendarData, isCurrentMonthView, monthNames, nowDate, selectedDay, selectedDayInfo, setCalMonth, setCalYear, setSelectedDay, weekDays } = ctx;
  return (

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Calendario de Pagos</h2>
                <p className="text-sm text-slate-500">
                  Visualiza tus fechas de corte, fechas límite y el valor exacto a pagar cada día.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-white border border-brand-100 rounded-xl p-1 shadow-sm">
                <button
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else {
                      setCalMonth((m) => m - 1);
                    }
                    setSelectedDay(1);
                  }}
                  className="p-2 rounded-lg hover:bg-brand-50 text-slate-600"
                  aria-label="Mes anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-bold text-slate-800 min-w-[140px] text-center">
                  {monthNames[calMonth]} {calYear}
                </span>
                <button
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else {
                      setCalMonth((m) => m + 1);
                    }
                    setSelectedDay(1);
                  }}
                  className="p-2 rounded-lg hover:bg-brand-50 text-slate-600"
                  aria-label="Mes siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setCalYear(nowDate.getFullYear());
                    setCalMonth(nowDate.getMonth());
                    setSelectedDay(nowDate.getDate());
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition"
                >
                  Hoy
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-brand-600" />
                <h3 className="font-bold text-slate-800 text-sm">Próximos pagos del mes</h3>
              </div>
              {calendarData.proximosPagos.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Registra tarjetas o entidades en la pestaña &ldquo;Tarjetas&rdquo; para ver tus vencimientos aquí.
                </p>
              ) : (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {calendarData.proximosPagos.map((item) => (
                    <button
                      key={item.day}
                      onClick={() => setSelectedDay(item.day)}
                      className={`shrink-0 text-left px-4 py-3 rounded-xl border transition min-w-[170px] ${
                        selectedDay === item.day
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-brand-50/50 border-brand-100 hover:border-brand-300 text-slate-800'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-bold uppercase block ${
                          selectedDay === item.day ? 'text-brand-100' : 'text-brand-700'
                        }`}
                      >
                        Día {item.day} de {monthNames[calMonth]}
                      </span>
                      <span className="text-base font-bold block mt-0.5">
                        {formatCOP(item.totalPagarDia)}
                      </span>
                      <span
                        className={`text-[11px] truncate block ${
                          selectedDay === item.day ? 'text-brand-100' : 'text-slate-500'
                        }`}
                      >
                        {item.pagos.map((p) => p.nombre).join(', ')}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl p-4 sm:p-5 border border-brand-100 shadow-sm">
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-500 mb-3 px-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    Fecha de corte
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-600" />
                    Fecha límite de pago
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1 mb-1">
                  {weekDays.map((wd) => (
                    <div
                      key={wd}
                      className="text-center text-[11px] font-bold text-slate-400 uppercase py-1"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {calCells.map((day, idx) => {
                    if (!day) return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
                    const info = calendarData.eventsByDay[day];
                    const isToday = isCurrentMonthView && day === nowDate.getDate();
                    const isSelected = day === selectedDay;

                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                          isSelected
                            ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/20'
                            : 'bg-slate-50/40 border-slate-100 hover:border-brand-200'
                        }`}
                      >
                        <span
                          className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                            isToday
                              ? 'bg-brand-600 text-white'
                              : isSelected
                              ? 'text-brand-800'
                              : 'text-slate-700'
                          }`}
                        >
                          {day}
                        </span>
                        <div className="space-y-0.5 w-full overflow-hidden">
                          {info?.cortes.length > 0 && (
                            <div className="text-[9px] font-bold px-1 rounded bg-amber-100 text-amber-800 truncate">
                              Corte ({info.cortes.length})
                            </div>
                          )}
                          {info?.pagos.length > 0 && (
                            <div className="text-[9px] font-bold px-1 rounded bg-brand-600 text-white truncate">
                              {info.totalPagarDia > 0
                                ? formatCOP(info.totalPagarDia)
                                : info.pagos.some((p) => p.items.length > 0)
                                ? 'Pagado'
                                : `Pago (${info.pagos.length})`}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-brand-100 shadow-sm h-fit space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    Detalle del día
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedDay} de {monthNames[calMonth]} de {calYear}
                  </h3>
                </div>

                {selectedDayInfo.pagos.length > 0 && (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white">
                    <span className="text-xs text-brand-100 block">
                      Pendiente por pagar este día
                    </span>
                    <span className="text-2xl font-bold">
                      {formatCOP(selectedDayInfo.totalPagarDia)}
                    </span>
                  </div>
                )}

                {selectedDayInfo.cortes.length === 0 && selectedDayInfo.pagos.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    No hay fechas de corte ni pagos programados para este día.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {selectedDayInfo.cortes.map((card) => (
                      <div
                        key={`corte-${card.id}`}
                        className="p-3.5 rounded-xl bg-amber-50 border border-amber-200"
                      >
                        <span className="text-[10px] font-bold uppercase text-amber-700">
                          Fecha de corte
                        </span>
                        <p className="font-bold text-slate-800 text-sm">{card.nombre}</p>
                        <p className="text-xs text-amber-800/80 mt-0.5">
                          Cierre de facturación mensual. Su pago vence el día {card.diaLimite}.
                        </p>
                      </div>
                    ))}

                    {selectedDayInfo.pagos.map((pago) => (
                      <div
                        key={`pago-${pago.id}`}
                        className="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-brand-700">
                              {pago.card ? 'Fecha límite de pago' : 'Cobro programado'}
                            </span>
                            <p className="font-bold text-slate-900 text-sm">{pago.nombre}</p>
                          </div>
                          <span className="font-bold text-brand-800 text-sm">
                            {formatCOP(pago.montoTotal)}
                          </span>
                        </div>
                        {pago.items.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No hay cobros programados en esta fecha.
                          </p>
                        ) : (
                          <ul className="space-y-1.5 pt-2 border-t border-brand-200/60">
                            {pago.items.map((it) => (
                              <li
                                key={it.key}
                                className="flex items-center justify-between text-xs text-slate-700"
                              >
                                <span className={`truncate pr-2 ${it.pagado ? 'line-through text-slate-400' : ''}`}>
                                  {it.nombre}
                                  {it.kind === 'cuota' ? ` (${it.cuotaN}/${it.cuotasTotal})` : ''}
                                  {it.pagado ? ' · pagado' : ''}
                                </span>
                                <strong className="shrink-0">{formatCOP(it.monto)}</strong>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        
  );
}
