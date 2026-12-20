export const calcularCuotaMensual = (monto, tasaInteresMensualPct, cuotas) => {
  const P = Number(monto) || 0;
  const n = Math.max(1, parseInt(cuotas, 10) || 1);
  const r = (Number(tasaInteresMensualPct) || 0) / 100;
  if (P <= 0) return { cuota: 0, totalPagar: 0, totalIntereses: 0 };
  if (r <= 0) {
    const cuota = P / n;
    return { cuota, totalPagar: P, totalIntereses: 0 };
  }
  const factor = Math.pow(1 + r, n);
  const cuota = (P * r * factor) / (factor - 1);
  const totalPagar = cuota * n;
  const totalIntereses = totalPagar - P;
  return { cuota, totalPagar, totalIntereses };
};
