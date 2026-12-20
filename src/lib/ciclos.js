import { calcularCuotaMensual } from './finance';
import { getSafeDayInMonth } from './cards';

const pad = (n) => String(n).padStart(2, '0');

export const parseISO = (iso) => {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  return { y, m: (m || 1) - 1, d: d || 1 };
};

// Arma una fecha ISO normalizando meses fuera de rango (mes 12 = enero del año siguiente)
// y ajustando el día al último día del mes si hace falta (30 de febrero -> 28).
export const toISO = (y, m, d) => {
  const base = new Date(y, m, 1);
  const yy = base.getFullYear();
  const mm = base.getMonth();
  const dim = new Date(yy, mm + 1, 0).getDate();
  const dd = Math.max(1, Math.min(Number(d) || 1, dim));
  return `${yy}-${pad(mm + 1)}-${pad(dd)}`;
};

export const monthKey = (year, month) => `${year}-${pad(month + 1)}`;

/**
 * Fecha del primer cobro según la entidad.
 * Regla: una compra hecha ANTES del día de corte entra al ciclo que cierra este mes;
 * una compra hecha EL día de corte o después entra al ciclo siguiente.
 * El pago se hace en el día límite de ese ciclo (si el día límite es menor o igual
 * al de corte, cae en el mes siguiente al corte).
 * Sin tarjeta/entidad registrada: se cobra `mesesSinTarjeta` meses después de la fecha.
 */
export const calcularPrimerCobro = (fechaISO, card, mesesSinTarjeta = 0) => {
  const { y, m, d } = parseISO(fechaISO);
  if (!y) return fechaISO;
  if (!card) return toISO(y, m + mesesSinTarjeta, d);

  const corte = getSafeDayInMonth(y, m, card.diaCorte);
  const cicloMes = d >= corte ? m + 1 : m;
  const limiteMes = Number(card.diaLimite) <= Number(card.diaCorte) ? cicloMes + 1 : cicloMes;
  return toISO(y, limiteMes, Number(card.diaLimite));
};

export const entraAlSiguienteCiclo = (fechaISO, card) => {
  if (!card) return false;
  const { y, m, d } = parseISO(fechaISO);
  return d >= getSafeDayInMonth(y, m, card.diaCorte);
};

export const findCard = (item, cards) =>
  cards.find((c) => c.id === item.cardId) ||
  (item.entidad
    ? cards.find((c) => c.nombre?.toLowerCase() === item.entidad.toLowerCase())
    : undefined);

export const getPrimerCobroDeuda = (deuda, cards) => {
  if (deuda.fechaPrimerCobro) return deuda.fechaPrimerCobro;
  const fecha = deuda.fechaCompra || (deuda.createdAt || '').slice(0, 10);
  return calcularPrimerCobro(fecha, findCard(deuda, cards), 1);
};

export const getFechaCuota = (deuda, cards, k) => {
  const primer = getPrimerCobroDeuda(deuda, cards);
  const { y, m, d } = parseISO(primer);
  const card = findCard(deuda, cards);
  const dia = Number(deuda.diaCobro) || (!deuda.fechaPrimerCobro && card ? card.diaLimite : d);
  return toISO(y, m + k, dia);
};

/**
 * Lista plana de todos los cobros: gastos usuales/inusuales y cada cuota de cada deuda,
 * con su fecha de cobro y si ya fue pagado.
 * Los gastos antiguos (sin campo `pagado`) se consideran ya pagados.
 */
export const getCargos = (gastos, deudas, cards) => {
  const out = [];

  gastos.forEach((g) => {
    if (g.tipo === 'deuda') return;
    out.push({
      key: `g-${g.id}`,
      kind: 'gasto',
      id: g.id,
      nombre: g.nombre,
      monto: Number(g.monto) || 0,
      fecha: g.fechaCobro || g.fecha || '',
      tipo: g.tipo === 'inusual' ? 'inusual' : 'usual',
      cardId: g.cardId || '',
      entidad: g.entidad || '',
      pagado: g.pagado !== false,
    });
  });

  deudas.forEach((d) => {
    const n = Math.max(1, Number(d.cuotas) || 1);
    const { cuota } = calcularCuotaMensual(d.monto, d.interes, d.cuotas);
    const pagadas = Number(d.cuotasPagadas) || 0;
    const card = findCard(d, cards);
    for (let k = 0; k < n; k++) {
      out.push({
        key: `c-${d.id}-${k}`,
        kind: 'cuota',
        id: d.id,
        nombre: d.nombre,
        monto: cuota,
        fecha: getFechaCuota(d, cards, k),
        tipo: 'cuota',
        cardId: d.cardId || card?.id || '',
        entidad: d.entidad || '',
        pagado: k < pagadas,
        cuotaN: k + 1,
        cuotasTotal: n,
      });
    }
  });

  return out;
};

const sum = (list) => list.reduce((acc, c) => acc + (Number(c.monto) || 0), 0);

export const presupuestoDelMes = (ingresos, config, key) => {
  if (!config.usarIngresosComoBase) return Number(config.presupuestoBase) || 0;
  return ingresos.reduce((acc, i) => {
    const mes = (i.fecha || '').slice(0, 7);
    const monto = Number(i.monto) || 0;
    if (i.tipo === 'constante') return mes <= key ? acc + monto : acc;
    return mes === key ? acc + monto : acc;
  }, 0);
};

export const calcularMes = (cargos, ingresos, config, key) => {
  const items = cargos.filter((c) => (c.fecha || '').slice(0, 7) === key);
  const programado = sum(items);
  const gastado = sum(items.filter((c) => c.pagado));
  const presupuesto = presupuestoDelMes(ingresos, config, key);
  return {
    key,
    items,
    presupuesto,
    programado,
    gastado,
    pendiente: programado - gastado,
    sobra: presupuesto - gastado,
    sobraProyectada: presupuesto - programado,
    usuales: sum(items.filter((c) => c.tipo === 'usual')),
    inusuales: sum(items.filter((c) => c.tipo === 'inusual')),
    cuotas: sum(items.filter((c) => c.tipo === 'cuota')),
    porcentajeUsado:
      presupuesto > 0
        ? Math.min(100, Math.round((gastado / presupuesto) * 100))
        : gastado > 0
        ? 100
        : 0,
    porcentajeProgramado:
      presupuesto > 0
        ? Math.min(100, Math.round((programado / presupuesto) * 100))
        : programado > 0
        ? 100
        : 0,
  };
};

/**
 * Lo que el saldo "virtual" ya descuenta: todos los gastos registrados y aún sin pagar
 * (usuales e inusuales) + la próxima cuota sin pagar de cada deuda activa.
 */
export const calcularComprometido = (cargos) => {
  const gastosPendientes = cargos.filter((c) => c.kind === 'gasto' && !c.pagado);
  const usuales = sum(gastosPendientes.filter((c) => c.tipo === 'usual'));
  const inusuales = sum(gastosPendientes.filter((c) => c.tipo === 'inusual'));

  const proximas = new Map();
  cargos.forEach((c) => {
    if (c.kind === 'cuota' && !c.pagado && !proximas.has(c.id)) proximas.set(c.id, c);
  });
  const cuotas = sum([...proximas.values()]);

  return { usuales, inusuales, cuotas, total: usuales + inusuales + cuotas };
};
