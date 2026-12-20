import { useState, useEffect, useRef, useMemo } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, addDoc, setDoc, deleteDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { Wallet, TrendingUp, CreditCard, Camera, LogOut, LayoutDashboard, Calendar, RefreshCw, Landmark } from 'lucide-react';
import { auth, db, appId } from './firebase';
import { getTodayISO } from './lib/format';
import { calcularCuotaMensual } from './lib/finance';
import { getSafeDayInMonth } from './lib/cards';
import { scanReceipt } from './lib/scanner';
import { APP, DEFAULTS, CHART_COLORS } from './config';

import Toast from './components/Toast.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import ResumenTab from './components/ResumenTab.jsx';
import IngresosTab from './components/IngresosTab.jsx';
import GastosTab from './components/GastosTab.jsx';
import DeudasTab from './components/DeudasTab.jsx';
import TarjetasTab from './components/TarjetasTab.jsx';
import CalendarioTab from './components/CalendarioTab.jsx';
import PresupuestoModal from './components/PresupuestoModal.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState('resumen');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const [ingresos, setIngresos] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [deudas, setDeudas] = useState([]);
  const [cards, setCards] = useState([]);
  const [presupuestoConfig, setPresupuestoConfig] = useState({
    presupuestoBase: 0,
    usarIngresosComoBase: true,
  });

  const [ingNombre, setIngNombre] = useState('');
  const [ingMonto, setIngMonto] = useState('');
  const [ingFecha, setIngFecha] = useState(getTodayISO());
  const [ingTipo, setIngTipo] = useState('constante');

  const [gastoNombre, setGastoNombre] = useState('');
  const [gastoMonto, setGastoMonto] = useState('');
  const [gastoFecha, setGastoFecha] = useState(getTodayISO());
  const [gastoTipo, setGastoTipo] = useState('usual');
  const [gastoCardId, setGastoCardId] = useState('');
  const [gastoEntidad, setGastoEntidad] = useState('');
  const [gastoCuotas, setGastoCuotas] = useState(DEFAULTS.cuotas);
  const [gastoInteres, setGastoInteres] = useState('0');
  const [scanning, setScanning] = useState(false);
  const [scanPreview, setScanPreview] = useState(null);
  const fileInputCameraRef = useRef(null);
  const fileInputGalleryRef = useRef(null);

  const [deudaNombre, setDeudaNombre] = useState('');
  const [deudaCardId, setDeudaCardId] = useState('');
  const [deudaEntidad, setDeudaEntidad] = useState('');
  const [deudaFecha, setDeudaFecha] = useState(getTodayISO());
  const [deudaMonto, setDeudaMonto] = useState('');
  const [deudaInteres, setDeudaInteres] = useState(DEFAULTS.interesDeuda);
  const [deudaCuotas, setDeudaCuotas] = useState(DEFAULTS.cuotas);

  const [editingCardId, setEditingCardId] = useState(null);
  const [cardNombre, setCardNombre] = useState('');
  const [cardCorte, setCardCorte] = useState('15');
  const [cardLimite, setCardLimite] = useState('30');
  const [cardCupo, setCardCupo] = useState('');
  const [cardColor, setCardColor] = useState('cyan-600');

  const nowDate = new Date();
  const [calYear, setCalYear] = useState(nowDate.getFullYear());
  const [calMonth, setCalMonth] = useState(nowDate.getMonth());
  const [selectedDay, setSelectedDay] = useState(nowDate.getDate());

  const [showPresupuestoModal, setShowPresupuestoModal] = useState(false);
  const [tempPresupuesto, setTempPresupuesto] = useState('');

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 4500);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setIngresos([]);
      setGastos([]);
      setDeudas([]);
      setCards([]);
      return;
    }

    const uid = user.uid;
    const ingRef = collection(db, 'artifacts', appId, 'users', uid, 'ingresos');
    const gastosRef = collection(db, 'artifacts', appId, 'users', uid, 'gastos');
    const deudasRef = collection(db, 'artifacts', appId, 'users', uid, 'deudas');
    const cardsRef = collection(db, 'artifacts', appId, 'users', uid, 'cards');
    const configDocRef = doc(
      db,
      'artifacts',
      appId,
      'users',
      uid,
      'configuracion',
      'presupuesto'
    );

    const unsubIng = onSnapshot(
      ingRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
        setIngresos(list);
      },
      (err) => console.error('Error leyendo ingresos:', err)
    );

    const unsubGastos = onSnapshot(
      gastosRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
        setGastos(list);
      },
      (err) => console.error('Error leyendo gastos:', err)
    );

    const unsubDeudas = onSnapshot(
      deudasRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setDeudas(list);
      },
      (err) => console.error('Error leyendo deudas:', err)
    );

    const unsubCards = onSnapshot(
      cardsRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
        setCards(list);
      },
      (err) => console.error('Error leyendo tarjetas:', err)
    );

    const unsubConfig = onSnapshot(
      configDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setPresupuestoConfig(docSnap.data());
        }
      },
      (err) => console.error('Error leyendo configuración:', err)
    );

    return () => {
      unsubIng();
      unsubGastos();
      unsubDeudas();
      unsubCards();
      unsubConfig();
    };
  }, [user]);

  const totales = useMemo(() => {
    const ingFijos = ingresos
      .filter((i) => i.tipo === 'constante')
      .reduce((acc, i) => acc + (Number(i.monto) || 0), 0);
    const ingTemporales = ingresos
      .filter((i) => i.tipo === 'temporal')
      .reduce((acc, i) => acc + (Number(i.monto) || 0), 0);
    const totalIngresos = ingFijos + ingTemporales;

    const totalGastosUsuales = gastos
      .filter((g) => g.tipo !== 'deuda')
      .reduce((acc, g) => acc + (Number(g.monto) || 0), 0);

    const totalCuotasDeudas = deudas
      .filter((d) => (Number(d.cuotasPagadas) || 0) < (Number(d.cuotas) || 1))
      .reduce((acc, d) => {
        const { cuota } = calcularCuotaMensual(d.monto, d.interes, d.cuotas);
        return acc + cuota;
      }, 0);

    const presupuestoAsignado = presupuestoConfig.usarIngresosComoBase
      ? totalIngresos
      : Number(presupuestoConfig.presupuestoBase) || 0;

    const totalComprometido = totalGastosUsuales + totalCuotasDeudas;
    const presupuestoDisponible = presupuestoAsignado - totalComprometido;
    const porcentajeUsado =
      presupuestoAsignado > 0
        ? Math.min(100, Math.round((totalComprometido / presupuestoAsignado) * 100))
        : totalComprometido > 0
        ? 100
        : 0;

    return {
      ingFijos,
      ingTemporales,
      totalIngresos,
      totalGastosUsuales,
      totalCuotasDeudas,
      presupuestoAsignado,
      totalComprometido,
      presupuestoDisponible,
      porcentajeUsado,
    };
  }, [ingresos, gastos, deudas, presupuestoConfig]);

  const chartData = [
    { name: 'Ingresos', valor: totales.totalIngresos, fill: CHART_COLORS.ingresos },
    { name: 'Gastos', valor: totales.totalGastosUsuales, fill: CHART_COLORS.gastos },
    { name: 'Cuotas Deuda', valor: Math.round(totales.totalCuotasDeudas), fill: CHART_COLORS.cuotas },
  ];

  const calendarData = useMemo(() => {
    const eventsByDay = {};
    const ensureDay = (day) => {
      if (!eventsByDay[day]) {
        eventsByDay[day] = { cortes: [], pagos: [], totalPagarDia: 0 };
      }
      return eventsByDay[day];
    };

    const activeDeudas = deudas.filter(
      (d) => (Number(d.cuotasPagadas) || 0) < (Number(d.cuotas) || 1)
    );

    cards.forEach((card) => {
      const diaCorte = getSafeDayInMonth(calYear, calMonth, card.diaCorte);
      const diaLimite = getSafeDayInMonth(calYear, calMonth, card.diaLimite);

      const corteEntry = ensureDay(diaCorte);
      corteEntry.cortes.push(card);

      const deudasTarjeta = activeDeudas.filter(
        (d) => d.cardId === card.id || (!d.cardId && d.entidad?.toLowerCase() === card.nombre?.toLowerCase())
      );

      const montoTotalTarjeta = deudasTarjeta.reduce((acc, d) => {
        const { cuota } = calcularCuotaMensual(d.monto, d.interes, d.cuotas);
        return acc + cuota;
      }, 0);

      const pagoEntry = ensureDay(diaLimite);
      pagoEntry.pagos.push({
        card,
        deudas: deudasTarjeta,
        montoTotal: montoTotalTarjeta,
      });
      pagoEntry.totalPagarDia += montoTotalTarjeta;
    });

    const proximosPagos = Object.entries(eventsByDay)
      .filter(([, info]) => info.pagos.length > 0)
      .map(([dayStr, info]) => ({
        day: Number(dayStr),
        totalPagarDia: info.totalPagarDia,
        pagos: info.pagos,
      }))
      .sort((a, b) => a.day - b.day);

    return { eventsByDay, proximosPagos };
  }, [cards, deudas, calYear, calMonth]);

  const handleReceiptImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanning(true);
    try {
      const { preview, result } = await scanReceipt(file);
      setScanPreview(preview);
      if (result.comercio) setGastoNombre(result.comercio);
      if (result.total) setGastoMonto(String(result.total));
      if (result.fecha && /^\d{4}-\d{2}-\d{2}$/.test(result.fecha)) {
        setGastoFecha(result.fecha);
      }
      if (result.total) {
        notify('¡Recibo escaneado! Verifica los datos antes de guardar.', 'success');
      } else {
        notify('No se pudo leer el total del recibo. Intenta con más luz.', 'error');
      }
    } catch (err) {
      console.error('Error escaneando recibo:', err);
      notify('Error al analizar el recibo con IA. Puedes digitarlo manualmente.', 'error');
    } finally {
      setScanning(false);
      e.target.value = '';
    }
  };

  const handleAgregarIngreso = async (e) => {
    e.preventDefault();
    if (!user || !ingNombre.trim() || !Number(ingMonto)) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'ingresos'), {
        nombre: ingNombre.trim(),
        monto: Number(ingMonto),
        fecha: ingFecha,
        tipo: ingTipo,
        createdAt: new Date().toISOString(),
      });
      setIngNombre('');
      setIngMonto('');
      notify('Ingreso registrado correctamente.', 'success');
    } catch (err) {
      notify('No se pudo guardar el ingreso.', 'error');
    }
  };

  const handleEliminarIngreso = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'ingresos', id));
      notify('Ingreso eliminado.', 'success');
    } catch (err) {
      notify('Error al eliminar ingreso.', 'error');
    }
  };

  const handleAgregarGasto = async (e) => {
    e.preventDefault();
    if (!user || !gastoNombre.trim() || !Number(gastoMonto)) return;
    try {
      const uid = user.uid;
      const selectedCard = cards.find((c) => c.id === gastoCardId);
      const resolvedEntidad =
        gastoTipo === 'deuda'
          ? selectedCard
            ? selectedCard.nombre
            : gastoEntidad.trim() || 'Entidad no especificada'
          : '';

      await addDoc(collection(db, 'artifacts', appId, 'users', uid, 'gastos'), {
        nombre: gastoNombre.trim(),
        monto: Number(gastoMonto),
        fecha: gastoFecha,
        tipo: gastoTipo,
        cardId: gastoTipo === 'deuda' && selectedCard ? selectedCard.id : '',
        entidad: resolvedEntidad,
        cuotas: gastoTipo === 'deuda' ? Math.max(1, parseInt(gastoCuotas, 10) || 1) : 1,
        interes: gastoTipo === 'deuda' ? Number(gastoInteres) || 0 : 0,
        createdAt: new Date().toISOString(),
      });

      if (gastoTipo === 'deuda') {
        await addDoc(collection(db, 'artifacts', appId, 'users', uid, 'deudas'), {
          nombre: gastoNombre.trim(),
          cardId: selectedCard ? selectedCard.id : '',
          entidad: resolvedEntidad,
          fechaCompra: gastoFecha,
          monto: Number(gastoMonto),
          interes: Number(gastoInteres) || 0,
          cuotas: Math.max(1, parseInt(gastoCuotas, 10) || 1),
          cuotasPagadas: 0,
          origen: 'gasto',
          createdAt: new Date().toISOString(),
        });
      }

      setGastoNombre('');
      setGastoMonto('');
      setGastoCardId('');
      setGastoEntidad('');
      setGastoInteres('0');
      setGastoCuotas(DEFAULTS.cuotas);
      setGastoTipo('usual');
      setScanPreview(null);
      notify(
        gastoTipo === 'deuda'
          ? 'Gasto y deuda registrados. Cuota vinculada al calendario y descontada del presupuesto.'
          : 'Gasto usual descontado del presupuesto.',
        'success'
      );
    } catch (err) {
      notify('No se pudo guardar el gasto.', 'error');
    }
  };

  const handleEliminarGasto = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'gastos', id));
      notify('Gasto eliminado.', 'success');
    } catch (err) {
      notify('Error al eliminar gasto.', 'error');
    }
  };

  const handleAgregarDeuda = async (e) => {
    e.preventDefault();
    if (!user || !deudaNombre.trim() || !Number(deudaMonto)) return;
    try {
      const selectedCard = cards.find((c) => c.id === deudaCardId);
      const resolvedEntidad = selectedCard
        ? selectedCard.nombre
        : deudaEntidad.trim() || 'Entidad Financiera';

      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'deudas'), {
        nombre: deudaNombre.trim(),
        cardId: selectedCard ? selectedCard.id : '',
        entidad: resolvedEntidad,
        fechaCompra: deudaFecha,
        monto: Number(deudaMonto),
        interes: Number(deudaInteres) || 0,
        cuotas: Math.max(1, parseInt(deudaCuotas, 10) || 1),
        cuotasPagadas: 0,
        origen: 'directo',
        createdAt: new Date().toISOString(),
      });
      setDeudaNombre('');
      setDeudaCardId('');
      setDeudaEntidad('');
      setDeudaMonto('');
      notify('Deuda agregada, cuota actualizada y reflejada en el calendario.', 'success');
    } catch (err) {
      notify('No se pudo agregar la deuda.', 'error');
    }
  };

  const handlePagarCuota = async (deuda) => {
    if (!user) return;
    const pagadas = Number(deuda.cuotasPagadas) || 0;
    const total = Number(deuda.cuotas) || 1;
    if (pagadas >= total) return;
    try {
      await updateDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'deudas', deuda.id),
        { cuotasPagadas: pagadas + 1 }
      );
      notify(`Cuota ${pagadas + 1}/${total} marcada como pagada.`, 'success');
    } catch (err) {
      notify('Error al actualizar la cuota.', 'error');
    }
  };

  const handleEliminarDeuda = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'deudas', id));
      notify('Deuda eliminada.', 'success');
    } catch (err) {
      notify('Error al eliminar la deuda.', 'error');
    }
  };

  const handleGuardarCard = async (e) => {
    e.preventDefault();
    if (!user || !cardNombre.trim()) return;
    const payload = {
      nombre: cardNombre.trim(),
      diaCorte: Math.max(1, Math.min(31, parseInt(cardCorte, 10) || 1)),
      diaLimite: Math.max(1, Math.min(31, parseInt(cardLimite, 10) || 1)),
      cupo: Number(cardCupo) || 0,
      color: cardColor,
      updatedAt: new Date().toISOString(),
    };

    try {
      const uid = user.uid;
      if (editingCardId) {
        await updateDoc(doc(db, 'artifacts', appId, 'users', uid, 'cards', editingCardId), payload);
        notify('Tarjeta/entidad actualizada.', 'success');
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'users', uid, 'cards'), {
          ...payload,
          createdAt: new Date().toISOString(),
        });
        notify('Tarjeta/entidad registrada y vinculada al calendario.', 'success');
      }
      setEditingCardId(null);
      setCardNombre('');
      setCardCorte('15');
      setCardLimite('30');
      setCardCupo('');
      setCardColor('cyan-600');
    } catch (err) {
      notify('No se pudo guardar la tarjeta o entidad.', 'error');
    }
  };

  const handleEditarCard = (card) => {
    setEditingCardId(card.id);
    setCardNombre(card.nombre || '');
    setCardCorte(String(card.diaCorte || 15));
    setCardLimite(String(card.diaLimite || 30));
    setCardCupo(card.cupo ? String(card.cupo) : '');
    setCardColor(card.color || 'cyan-600');
  };

  const handleEliminarCard = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'cards', id));
      if (editingCardId === id) {
        setEditingCardId(null);
        setCardNombre('');
      }
      notify('Tarjeta/entidad eliminada.', 'success');
    } catch (err) {
      notify('Error al eliminar tarjeta o entidad.', 'error');
    }
  };

  const handleGuardarPresupuesto = async () => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'configuracion', 'presupuesto'),
        {
          presupuestoBase: Number(tempPresupuesto) || 0,
          usarIngresosComoBase: false,
        }
      );
      setShowPresupuestoModal(false);
      notify('Presupuesto base mensual actualizado.', 'success');
    } catch (err) {
      notify('Error al actualizar presupuesto.', 'error');
    }
  };

  const handleUsarIngresosComoBase = async () => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'configuracion', 'presupuesto'),
        {
          presupuestoBase: totales.totalIngresos,
          usarIngresosComoBase: true,
        }
      );
      setShowPresupuestoModal(false);
      notify('El presupuesto ahora se calcula con tus ingresos totales.', 'success');
    } catch (err) {
      notify('Error al actualizar configuración.', 'error');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    notify('Sesión cerrada de forma segura.', 'success');
  };

  const previewDeudaDirecta = calcularCuotaMensual(
    deudaMonto,
    deudaInteres,
    deudaCuotas
  );
  const previewDeudaGasto = calcularCuotaMensual(
    gastoMonto,
    gastoInteres,
    gastoCuotas
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-brand-50 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-brand-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen onNotify={notify} />
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: '', type: 'success' })}
        />
      </>
    );
  }

  const navItems = [
    { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
    { id: 'ingresos', label: 'Ingresos', icon: TrendingUp },
    { id: 'gastos', label: 'Gastos & Escáner', icon: Camera },
    { id: 'deudas', label: 'Deudas', icon: CreditCard },
    { id: 'tarjetas', label: 'Tarjetas', icon: Landmark },
    { id: 'calendario', label: 'Calendario', icon: Calendar },
  ];

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayWeekIndex = (new Date(calYear, calMonth, 1).getDay() + 6) % 7;
  const calCells = [
    ...Array(firstDayWeekIndex).fill(null),
    ...Array.from({ length: daysInCalMonth }, (_, i) => i + 1),
  ];
  const isCurrentMonthView =
    calYear === nowDate.getFullYear() && calMonth === nowDate.getMonth();
  const selectedDayInfo = calendarData.eventsByDay[selectedDay] || {
    cortes: [],
    pagos: [],
    totalPagarDia: 0,
  };

  const ctx = {
    calCells,
    calMonth,
    calYear,
    calendarData,
    cardColor,
    cardCorte,
    cardCupo,
    cardLimite,
    cardNombre,
    cards,
    chartData,
    deudaCardId,
    deudaCuotas,
    deudaEntidad,
    deudaFecha,
    deudaInteres,
    deudaMonto,
    deudaNombre,
    deudas,
    editingCardId,
    fileInputCameraRef,
    fileInputGalleryRef,
    gastoCardId,
    gastoCuotas,
    gastoEntidad,
    gastoFecha,
    gastoInteres,
    gastoMonto,
    gastoNombre,
    gastoTipo,
    gastos,
    handleAgregarDeuda,
    handleAgregarGasto,
    handleAgregarIngreso,
    handleEditarCard,
    handleEliminarCard,
    handleEliminarDeuda,
    handleEliminarGasto,
    handleEliminarIngreso,
    handleGuardarCard,
    handleGuardarPresupuesto,
    handlePagarCuota,
    handleReceiptImage,
    handleUsarIngresosComoBase,
    ingFecha,
    ingMonto,
    ingNombre,
    ingTipo,
    ingresos,
    isCurrentMonthView,
    monthNames,
    nowDate,
    previewDeudaDirecta,
    previewDeudaGasto,
    scanPreview,
    scanning,
    selectedDay,
    selectedDayInfo,
    setCalMonth,
    setCalYear,
    setCardColor,
    setCardCorte,
    setCardCupo,
    setCardLimite,
    setCardNombre,
    setDeudaCardId,
    setDeudaCuotas,
    setDeudaEntidad,
    setDeudaFecha,
    setDeudaInteres,
    setDeudaMonto,
    setDeudaNombre,
    setEditingCardId,
    setGastoCardId,
    setGastoCuotas,
    setGastoEntidad,
    setGastoFecha,
    setGastoInteres,
    setGastoMonto,
    setGastoNombre,
    setGastoTipo,
    setIngFecha,
    setIngMonto,
    setIngNombre,
    setIngTipo,
    setScanPreview,
    setSelectedDay,
    setShowPresupuestoModal,
    setTempPresupuesto,
    tempPresupuesto,
    totales,
    weekDays,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-brand-100 p-5 shrink-0 justify-between">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">{APP.name}</h1>
              <span className="text-xs text-brand-600 font-medium">{APP.subtitle}</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-brand-50 text-brand-700 border border-brand-200/70'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-brand-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <div className="px-2 mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Cuenta activa
            </p>
            <p className="text-xs text-slate-600 truncate mt-0.5" title={user.email || user.uid}>
              {user.email || 'Usuario Privado'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      <header className="md:hidden bg-white border-b border-brand-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-900">{APP.name}</span>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
          aria-label="Cerrar sesión"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl mx-auto w-full">
        {activeTab === 'resumen' && <ResumenTab ctx={ctx} />}

        {activeTab === 'ingresos' && <IngresosTab ctx={ctx} />}

        {activeTab === 'gastos' && <GastosTab ctx={ctx} />}

        {activeTab === 'deudas' && <DeudasTab ctx={ctx} />}

        {activeTab === 'tarjetas' && <TarjetasTab ctx={ctx} />}

        {activeTab === 'calendario' && <CalendarioTab ctx={ctx} />}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-brand-100 flex justify-around py-2 px-1 z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                active ? 'text-brand-700 bg-brand-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label.split(' ')[0]}
            </button>
          );
        })}
      </nav>

      {showPresupuestoModal && <PresupuestoModal ctx={ctx} />}

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
