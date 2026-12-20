import { Camera, Upload, Trash2, Sparkles, X, RefreshCw, FileText } from 'lucide-react';
import { formatCOP } from '../lib/format';

export default function GastosTab({ ctx }) {
  const { cards, fileInputCameraRef, fileInputGalleryRef, gastoCardId, gastoCuotas, gastoEntidad, gastoFecha, gastoInteres, gastoMonto, gastoNombre, gastoTipo, gastos, handleAgregarGasto, handleEliminarGasto, handleReceiptImage, previewDeudaGasto, scanPreview, scanning, setGastoCardId, setGastoCuotas, setGastoEntidad, setGastoFecha, setGastoInteres, setGastoMonto, setGastoNombre, setGastoTipo, setScanPreview, totales } = ctx;
  return (

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Gastos y Escáner de Recibos</h2>
              <p className="text-sm text-slate-500">
                Usa la cámara para escanear un recibo automáticamente o registra el gasto como usual o deuda adquirida.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-5 text-white shadow-md shadow-brand-600/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-brand-200" />
                    <h3 className="font-bold">Escáner Inteligente</h3>
                  </div>
                  <p className="text-xs text-brand-100 mb-4">
                    Toma una foto del recibo y extraeremos el total, comercio y fecha automáticamente.
                  </p>

                  <input
                    ref={fileInputCameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleReceiptImage}
                    className="hidden"
                  />
                  <input
                    ref={fileInputGalleryRef}
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptImage}
                    className="hidden"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={scanning}
                      onClick={() => fileInputCameraRef.current?.click()}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white text-brand-700 font-semibold text-xs shadow-sm hover:bg-brand-50 transition disabled:opacity-60"
                    >
                      {scanning ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      Abrir Cámara
                    </button>
                    <button
                      type="button"
                      disabled={scanning}
                      onClick={() => fileInputGalleryRef.current?.click()}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs border border-white/20 transition disabled:opacity-60"
                    >
                      <Upload className="w-4 h-4" />
                      Subir Foto
                    </button>
                  </div>

                  {scanPreview && (
                    <div className="mt-3 relative rounded-xl overflow-hidden border border-white/20">
                      <img
                        src={scanPreview}
                        alt="Vista previa del recibo"
                        className="w-full h-28 object-cover opacity-90"
                      />
                      <button
                        onClick={() => setScanPreview(null)}
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/50 text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleAgregarGasto}
                  className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm space-y-4"
                >
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-600" />
                    Registrar Gasto
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nombre / Comercio
                    </label>
                    <input
                      type="text"
                      required
                      value={gastoNombre}
                      onChange={(e) => setGastoNombre(e.target.value)}
                      placeholder="Ej. Supermercado, Celular a cuotas"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Valor Total
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={gastoMonto}
                        onChange={(e) => setGastoMonto(e.target.value)}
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
                        value={gastoFecha}
                        onChange={(e) => setGastoFecha(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Clasificación del Gasto
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGastoTipo('usual')}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          gastoTipo === 'usual'
                            ? 'bg-brand-50 border-brand-500 text-brand-700'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Usual / Rutinario
                      </button>
                      <button
                        type="button"
                        onClick={() => setGastoTipo('deuda')}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          gastoTipo === 'deuda'
                            ? 'bg-brand-50 border-brand-500 text-brand-700'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Deuda Adquirida
                      </button>
                    </div>
                  </div>

                  {gastoTipo === 'deuda' && (
                    <div className="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200 space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-brand-800 mb-1">
                          Tarjeta o Entidad Financiera
                        </label>
                        <select
                          value={gastoCardId}
                          onChange={(e) => {
                            setGastoCardId(e.target.value);
                            const found = cards.find((c) => c.id === e.target.value);
                            if (found) setGastoEntidad(found.nombre);
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-brand-200 bg-white outline-none text-sm focus:ring-2 focus:ring-brand-500"
                        >
                          <option value="">Otra / Sin tarjeta registrada</option>
                          {cards.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre} (Corte {c.diaCorte} · Límite {c.diaLimite})
                            </option>
                          ))}
                        </select>
                      </div>
                      {!gastoCardId && (
                        <div>
                          <label className="block text-xs font-semibold text-brand-800 mb-1">
                            Entidad a la que se debe pagar
                          </label>
                          <input
                            type="text"
                            required
                            value={gastoEntidad}
                            onChange={(e) => setGastoEntidad(e.target.value)}
                            placeholder="Ej. Banco, Tarjeta Crédito"
                            className="w-full px-3 py-2 rounded-lg border border-brand-200 bg-white outline-none text-sm focus:ring-2 focus:ring-brand-500"
                          />
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-brand-800 mb-1">
                            N° Cuotas
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={gastoCuotas}
                            onChange={(e) => setGastoCuotas(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-brand-200 bg-white outline-none text-sm focus:ring-2 focus:ring-brand-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-brand-800 mb-1">
                            Interés % mensual
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={gastoInteres}
                            onChange={(e) => setGastoInteres(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-brand-200 bg-white outline-none text-sm focus:ring-2 focus:ring-brand-500"
                          />
                        </div>
                      </div>
                      {Number(gastoMonto) > 0 && (
                        <div className="text-xs text-brand-900 flex justify-between pt-1 border-t border-brand-200/70">
                          <span>Cuota estimada/mes:</span>
                          <strong>{formatCOP(previewDeudaGasto.cuota)}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition"
                  >
                    {gastoTipo === 'deuda' ? 'Guardar Gasto y Deuda' : 'Guardar Gasto'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">Historial de Gastos</h3>
                  <span className="text-sm font-bold text-brand-700">
                    Usuales: {formatCOP(totales.totalGastosUsuales)}
                  </span>
                </div>
                {gastos.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-10">
                    No hay gastos registrados todavía.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {gastos.map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:border-brand-200 transition"
                      >
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-800 text-sm">
                              {g.nombre}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                g.tipo === 'deuda'
                                  ? 'bg-brand-700 text-white'
                                  : 'bg-brand-100 text-brand-800'
                              }`}
                            >
                              {g.tipo === 'deuda' ? 'Deuda Adquirida' : 'Usual'}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>{g.fecha}</span>
                            {g.tipo === 'deuda' && g.entidad && (
                              <span>· {g.entidad} ({g.cuotas} cuotas)</span>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-800 text-sm">
                            -{formatCOP(g.monto)}
                          </span>
                          <button
                            onClick={() => handleEliminarGasto(g.id)}
                            className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                            aria-label="Eliminar gasto"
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
