import { useState } from 'react';
import { Camera, Upload, Trash2, Sparkles, X, RefreshCw, FileText, CheckCircle2, Undo2 } from 'lucide-react';
import { formatCOP, formatFecha } from '../lib/format';
import SaldosBanner from './SaldosBanner.jsx';
import CobroFecha from './CobroFecha.jsx';

export default function GastosTab({ ctx }) {
  const { cards, fileInputCameraRef, fileInputGalleryRef, gastoCardId, gastoCobroAuto, gastoCobroEfectivo, gastoCobroManual, gastoCuotas, gastoEntidad, gastoFecha, gastoInteres, gastoMonto, gastoNombre, gastoPagarAhora, gastoSiguienteCiclo, gastoTipo, gastos, handleAgregarGasto, handleDesmarcarGasto, handleEliminarGasto, handlePagarGasto, handleReceiptImage, metodoPago, previewDeudaGasto, saldosInfo, scanPreview, scanning, setGastoCardId, setGastoCobroManual, setGastoCuotas, setGastoEntidad, setGastoFecha, setGastoInteres, setGastoMonto, setGastoNombre, setGastoPagarAhora, setGastoTipo, setScanPreview } = ctx;
  const [filtro, setFiltro] = useState('todos');

  const esPendiente = (g) => g.tipo !== 'deuda' && g.pagado === false;
  const esPagado = (g) => g.tipo !== 'deuda' && g.pagado !== false;
  const pendientes = gastos.filter(esPendiente);
  const pagados = gastos.filter(esPagado);
  const sumar = (list) => list.reduce((acc, g) => acc + (Number(g.monto) || 0), 0);
  const gastosVisibles = gastos.filter((g) => {
    if (filtro === 'pendientes') return esPendiente(g);
    if (filtro === 'pagados') return esPagado(g);
    return true;
  });
  const cardSel = cards.find((c) => c.id === gastoCardId);
  const montoNuevo = Number(gastoMonto) || 0;
  const montoVirtual = gastoTipo === 'deuda' ? previewDeudaGasto.cuota : montoNuevo;
  const pagaAhora = gastoTipo !== 'deuda' && !cardSel && gastoPagarAhora;
  return (

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Gastos y Escáner de Recibos</h2>
              <p className="text-sm text-slate-500">
                Usa la cámara para escanear un recibo o registra el gasto como usual, inusual o deuda adquirida. Cada gasto queda como cobro pendiente hasta que lo pagues.
              </p>
            </div>

            <SaldosBanner ctx={ctx} />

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
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        ['usual', 'Usual'],
                        ['inusual', 'Inusual'],
                        ['deuda', 'Deuda'],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setGastoTipo(id)}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                            gastoTipo === id
                              ? 'bg-brand-50 border-brand-500 text-brand-700'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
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

                  {gastoTipo !== 'deuda' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        ¿Se cobra a una tarjeta o entidad? (opcional)
                      </label>
                      <select
                        value={gastoCardId}
                        onChange={(e) => setGastoCardId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white outline-none text-sm focus:ring-2 focus:ring-brand-500"
                      >
                        <option value="">No, es un pago directo</option>
                        {cards.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre} (Corte {c.diaCorte} · Límite {c.diaLimite})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <CobroFecha
                    titulo={gastoTipo === 'deuda' ? 'Primer cobro' : 'Cobro'}
                    auto={gastoCobroAuto}
                    efectivo={gastoCobroEfectivo}
                    manual={gastoCobroManual}
                    setManual={setGastoCobroManual}
                    card={cardSel}
                    siguienteCiclo={gastoSiguienteCiclo}
                    fechaRegistro={gastoFecha}
                  />

                  {gastoTipo !== 'deuda' && !cardSel && (
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={gastoPagarAhora}
                        onChange={(e) => setGastoPagarAhora(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Ya lo pagué ahora (descontar del saldo {metodoPago === 'fisico' ? 'físico' : 'digital'})
                    </label>
                  )}

                  {montoVirtual > 0 && (
                    <div className="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1 border border-slate-100">
                      <div className="flex justify-between">
                        <span>Saldo virtual al guardar:</span>
                        <strong>
                          {formatCOP(saldosInfo.virtual)} → {formatCOP(saldosInfo.virtual - montoVirtual)}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Saldo real:</span>
                        <strong>
                          {pagaAhora
                            ? `${formatCOP(saldosInfo.real)} → ${formatCOP(saldosInfo.real - montoNuevo)}`
                            : `${formatCOP(saldosInfo.real)} (sin cambios hasta pagar)`}
                        </strong>
                      </div>
                      {gastoTipo === 'deuda' && (
                        <p className="text-slate-400">
                          En deudas el saldo virtual reserva la próxima cuota, no el total.
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm transition"
                  >
                    {gastoTipo === 'deuda' ? 'Guardar Gasto y Deuda' : pagaAhora ? 'Guardar y Pagar' : 'Guardar como Cobro Pendiente'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-100 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="font-bold text-slate-800">Historial de Gastos</h3>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs">
                    {[
                      ['todos', 'Todos'],
                      ['pendientes', 'Pendientes'],
                      ['pagados', 'Pagados'],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        onClick={() => setFiltro(id)}
                        className={`px-3 py-1 rounded-lg font-semibold transition ${
                          filtro === id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Pendiente por pagar: <strong className="text-amber-700">{formatCOP(sumar(pendientes))}</strong> · Pagado: <strong className="text-brand-700">{formatCOP(sumar(pagados))}</strong>
                </p>
                {gastosVisibles.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-10">
                    No hay gastos para mostrar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {gastosVisibles.map((g) => (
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
                                  : g.tipo === 'inusual'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-brand-100 text-brand-800'
                              }`}
                            >
                              {g.tipo === 'deuda' ? 'Deuda Adquirida' : g.tipo === 'inusual' ? 'Inusual' : 'Usual'}
                            </span>
                            {g.tipo !== 'deuda' && (
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  esPendiente(g)
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {esPendiente(g) ? 'Pendiente' : 'Pagado'}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 mt-0.5">
                            <span>{formatFecha(g.fecha)}</span>
                            {g.entidad && <span>· {g.entidad}{g.tipo === 'deuda' ? ` (${g.cuotas} cuotas)` : ''}</span>}
                            {g.fechaCobro && (
                              <span>· {g.tipo === 'deuda' ? 'primer cobro' : 'cobro'} {formatFecha(g.fechaCobro)}</span>
                            )}
                            {g.tipo !== 'deuda' && g.pagado !== false && g.fechaPago && (
                              <span>· pagado {formatFecha(g.fechaPago)}{g.metodoPago ? ` (${g.metodoPago === 'fisico' ? 'físico' : 'digital'})` : ''}</span>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-800 text-sm">
                            -{formatCOP(g.monto)}
                          </span>
                          {esPendiente(g) && (
                            <button
                              onClick={() => handlePagarGasto(g)}
                              className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Pagar
                            </button>
                          )}
                          {esPagado(g) && g.metodoPago && (
                            <button
                              onClick={() => handleDesmarcarGasto(g)}
                              className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition"
                              aria-label="Deshacer pago"
                              title="Deshacer pago y devolver el saldo"
                            >
                              <Undo2 className="w-4 h-4" />
                            </button>
                          )}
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
