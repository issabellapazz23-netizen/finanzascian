import { Plus, Trash2, Calendar } from 'lucide-react';
import { formatCOP } from '../lib/format';

export default function IngresosTab({ ctx }) {
  const { handleAgregarIngreso, handleEliminarIngreso, ingFecha, ingMonto, ingNombre, ingTipo, ingresos, setIngFecha, setIngMonto, setIngNombre, setIngTipo, totales } = ctx;
  return (

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Ingresos Mensuales</h2>
              <p className="text-sm text-slate-500">
                Registra tus ingresos constantes (fijos) y temporales (variables).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleAgregarIngreso}
                className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4 h-fit"
              >
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-brand-600" />
                  Nuevo Ingreso
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Concepto / Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={ingNombre}
                    onChange={(e) => setIngNombre(e.target.value)}
                    placeholder="Ej. Salario mensual, Bono, Freelance"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Monto
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={ingMonto}
                    onChange={(e) => setIngMonto(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={ingFecha}
                    onChange={(e) => setIngFecha(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Tipo de Ingreso
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIngTipo('constante')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                        ingTipo === 'constante'
                          ? 'bg-brand-50 border-brand-500 text-brand-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      Constante (Fijo)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIngTipo('temporal')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                        ingTipo === 'temporal'
                          ? 'bg-brand-50 border-brand-500 text-brand-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      Temporal (Variable)
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition"
                >
                  Guardar Ingreso
                </button>
              </form>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">Historial de Ingresos</h3>
                  <span className="text-sm font-bold text-brand-700">
                    Total: {formatCOP(totales.totalIngresos)}
                  </span>
                </div>
                {ingresos.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-10">
                    Aún no has registrado ingresos.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {ingresos.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:border-brand-200 transition"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800 text-sm">
                              {item.nombre}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                item.tipo === 'constante'
                                  ? 'bg-brand-100 text-brand-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.tipo === 'constante' ? 'Fijo' : 'Temporal'}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" /> {item.fecha}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-brand-700 text-sm">
                            +{formatCOP(item.monto)}
                          </span>
                          <button
                            onClick={() => handleEliminarIngreso(item.id)}
                            className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                            aria-label="Eliminar ingreso"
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
