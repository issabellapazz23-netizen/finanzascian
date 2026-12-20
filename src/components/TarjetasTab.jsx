import { CreditCard, Trash2, Landmark, Edit3 } from 'lucide-react';
import { formatCOP } from '../lib/format';
import { calcularCuotaMensual } from '../lib/finance';
import { CARD_COLORS, getCardColorMeta } from '../lib/cards';

export default function TarjetasTab({ ctx }) {
  const { cardColor, cardCorte, cardCupo, cardLimite, cardNombre, cards, deudas, editingCardId, handleEditarCard, handleEliminarCard, handleGuardarCard, setCardColor, setCardCorte, setCardCupo, setCardLimite, setCardNombre, setEditingCardId } = ctx;
  return (

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Tarjetas y Entidades</h2>
              <p className="text-sm text-slate-500">
                Registra tus tarjetas de crédito o entidades financieras con su fecha de corte y fecha límite de pago mensual.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleGuardarCard}
                className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-brand-600" />
                    {editingCardId ? 'Editar Tarjeta / Entidad' : 'Nueva Tarjeta / Entidad'}
                  </h3>
                  {editingCardId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCardId(null);
                        setCardNombre('');
                      }}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nombre de la tarjeta o entidad
                  </label>
                  <input
                    type="text"
                    required
                    value={cardNombre}
                    onChange={(e) => setCardNombre(e.target.value)}
                    placeholder="Ej. Bancolombia Visa, Nu, Davivienda"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Día de corte (1-31)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="31"
                      value={cardCorte}
                      onChange={(e) => setCardCorte(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Día límite pago (1-31)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="31"
                      value={cardLimite}
                      onChange={(e) => setCardLimite(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Cupo total (opcional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={cardCupo}
                    onChange={(e) => setCardCupo(e.target.value)}
                    placeholder="Ej. 5000000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    Color distintivo
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CARD_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCardColor(c.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          cardColor === c.id
                            ? `${c.soft} ${c.border} ${c.text} ring-2 ring-brand-400/50`
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full ${c.bg}`} />
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition"
                >
                  {editingCardId ? 'Actualizar Tarjeta / Entidad' : 'Guardar Tarjeta / Entidad'}
                </button>
              </form>

              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
                {cards.length === 0 ? (
                  <div className="sm:col-span-2 bg-white rounded-2xl p-10 border border-brand-100 text-center text-sm text-slate-400">
                    Aún no has registrado tarjetas ni entidades financieras.
                  </div>
                ) : (
                  cards.map((card) => {
                    const meta = getCardColorMeta(card.color);
                    const deudasAsociadas = deudas.filter(
                      (d) =>
                        (Number(d.cuotasPagadas) || 0) < (Number(d.cuotas) || 1) &&
                        (d.cardId === card.id ||
                          (!d.cardId && d.entidad?.toLowerCase() === card.nombre?.toLowerCase()))
                    );
                    const cuotaMesCard = deudasAsociadas.reduce((acc, d) => {
                      const { cuota } = calcularCuotaMensual(d.monto, d.interes, d.cuotas);
                      return acc + cuota;
                    }, 0);

                    return (
                      <div
                        key={card.id}
                        className="bg-white rounded-2xl border border-brand-100 shadow-sm overflow-hidden flex flex-col justify-between"
                      >
                        <div className={`${meta.bg} px-5 py-4 text-white flex items-center justify-between`}>
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                              Tarjeta / Entidad
                            </p>
                            <h4 className="font-bold text-lg leading-snug">{card.nombre}</h4>
                          </div>
                          <CreditCard className="w-7 h-7 text-white/70" />
                        </div>
                        <div className="p-5 space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-800">
                              <span className="block text-[10px] uppercase font-bold text-amber-600">
                                Fecha de corte
                              </span>
                              Día <strong>{card.diaCorte}</strong> de cada mes
                            </div>
                            <div className="p-2.5 rounded-xl bg-brand-50 border border-brand-100 text-brand-800">
                              <span className="block text-[10px] uppercase font-bold text-brand-600">
                                Límite de pago
                              </span>
                              Día <strong>{card.diaLimite}</strong> de cada mes
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                            <span className="text-slate-500">
                              {deudasAsociadas.length} deuda(s) activa(s)
                            </span>
                            <span className="font-bold text-brand-700">
                              Cuota mes: {formatCOP(cuotaMesCard)}
                            </span>
                          </div>
                          {card.cupo > 0 && (
                            <p className="text-[11px] text-slate-400">
                              Cupo registrado: {formatCOP(card.cupo)}
                            </p>
                          )}

                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              onClick={() => handleEditarCard(card)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Editar
                            </button>
                            <button
                              onClick={() => handleEliminarCard(card.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        
  );
}
