# Finanzas Cian

Aplicación web de finanzas personales: ingresos, gastos, deudas con calculadora de cuotas, tarjetas, calendario de pagos y escáner de recibos con IA. Cada usuario inicia sesión con correo y contraseña y solo ve sus propios datos.

Tecnología: React + Vite, Tailwind CSS, Firebase (login y base de datos) y Gemini (escáner). Se publica en Vercel.

## Cómo está organizado

```
finanzas-cian/
├── index.html                 Título, descripción y color de la pestaña del navegador
├── package.json               Dependencias y comandos
├── tailwind.config.js         Color principal de la app
├── vite.config.js             Configuración de Vite
├── postcss.config.js          Necesario para Tailwind
├── firestore.rules            Reglas de seguridad de la base de datos
├── .env.example               Lista de variables que debes configurar
├── api/
│   └── scan-receipt.js        Función de Vercel que llama a Gemini (la clave queda en el servidor)
├── public/
│   └── favicon.svg            Icono de la pestaña
└── src/
    ├── main.jsx               Punto de entrada
    ├── App.jsx                Estado, conexión a Firestore y todas las acciones (guardar, borrar, pagar cuota)
    ├── config.js              Nombre, textos, moneda y valores por defecto
    ├── firebase.js            Conexión con Firebase
    ├── index.css              Estilos base
    ├── lib/
    │   ├── format.js          Formato de moneda y fecha de hoy
    │   ├── finance.js         Fórmula de la cuota mensual con interés
    │   ├── cards.js           Colores de tarjetas y ajuste de día al mes
    │   ├── ciclos.js          Fecha de corte y primer cobro, cobros por mes, saldo virtual
    │   └── scanner.js         Reduce la foto y la envía al escáner
    └── components/
        ├── AuthScreen.jsx     Pantalla de iniciar sesión y crear cuenta
        ├── Toast.jsx          Avisos emergentes
        ├── SetupNotice.jsx    Aviso cuando faltan las variables de Firebase
        ├── ResumenTab.jsx     Pestaña Resumen
        ├── IngresosTab.jsx    Pestaña Ingresos
        ├── GastosTab.jsx      Pestaña Gastos y Escáner
        ├── DeudasTab.jsx      Pestaña Deudas
        ├── TarjetasTab.jsx    Pestaña Tarjetas
        ├── CalendarioTab.jsx  Pestaña Calendario
        ├── SaldosTab.jsx      Pestaña Saldos (físico y digital)
        ├── AhorroTab.jsx      Pestaña Ahorro (aparte de todo)
        ├── SaldosBanner.jsx   Saldo real y virtual, y con qué saldo se paga
        ├── CobroFecha.jsx     Fecha de cobro según el corte de la entidad
        └── PresupuestoModal.jsx  Ventana para ajustar el presupuesto
```

`App.jsx` guarda todo el estado y las funciones. Cada pestaña recibe un objeto `ctx` con lo que necesita. Si agregas un dato nuevo que una pestaña debe usar, añádelo a la lista `const ctx = { ... }` de `App.jsx` y léelo en esa pestaña con `const { ... } = ctx;`.

## Puesta en marcha

### 1. Firebase
1. Entra a [console.firebase.google.com](https://console.firebase.google.com) y crea un proyecto.
2. **Authentication → Sign-in method**: activa **Correo electrónico/Contraseña**.
3. **Firestore Database → Crear base de datos** (modo producción).
4. En Firestore, pestaña **Reglas**: pega el contenido de `firestore.rules` y publica.
5. **Configuración del proyecto → Tus apps → Web (`</>`)**: registra la app y copia los valores de `firebaseConfig`.

### 2. Gemini (escáner de recibos)
Crea una clave en [aistudio.google.com/apikey](https://aistudio.google.com/apikey). La clave nunca va en el código del navegador: solo la lee `api/scan-receipt.js` en el servidor.

### 3. Variables de entorno
Copia `.env.example` como `.env` y llénalo:

| Variable | Qué es |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_APP_ID` | Nombre de la carpeta de datos en Firestore (déjalo como `finanzas-cian-app`) |
| `GEMINI_API_KEY` | Clave de Gemini |
| `GEMINI_MODEL` | Modelo de Gemini (por defecto `gemini-3-flash-preview`) |

El archivo `.env` no se sube a GitHub (está en `.gitignore`).

### 4. Probar en tu computador
```
npm install
npm run dev
```
Abre la dirección que aparece (normalmente `http://localhost:5173`). El escáner usa la carpeta `api/`, que solo corre en Vercel: para probarlo en local usa `npx vercel dev` (si no toma tus variables, ejecuta antes `npx vercel env pull`).

Antes de subir, comprueba que compile con `npm run build`.

### 5. Subir a GitHub
Crea un repositorio y sube todo el contenido de esta carpeta, con `package.json` en la raíz. No subas `node_modules` ni `.env`.

### 6. Publicar en Vercel
1. En [vercel.com](https://vercel.com) pulsa **Add New → Project** e importa el repositorio.
2. Vercel detecta **Vite** solo. No cambies nada del build.
3. En **Environment Variables** agrega todas las variables de la tabla anterior.
4. Pulsa **Deploy**.
5. En Firebase, **Authentication → Settings → Authorized domains**, agrega el dominio que te dio Vercel (por ejemplo `tu-proyecto.vercel.app`). Sin esto el inicio de sesión falla.

Si cambias una variable en Vercel, debes volver a desplegar (**Deployments → ⋯ → Redeploy**).

## Cómo cambiar cada cosa

### Nombre, eslogan y subtítulo
`src/config.js`, objeto `APP`:
- `name`: nombre que aparece en el login, el menú y el encabezado móvil.
- `tagline`: frase del login.
- `subtitle`: texto bajo el nombre en el menú lateral.

El título de la pestaña del navegador y la descripción para buscadores están en `index.html` (`<title>` y `<meta name="description">`).

### Moneda y formato
`src/config.js`, objeto `CURRENCY`: `locale` (por ejemplo `es-CO`, `es-MX`) y `code` (`COP`, `MXN`, `USD`).

### Valores iniciales de los formularios
`src/config.js`, objeto `DEFAULTS`: `cuotas` (número de cuotas) e `interesDeuda` (interés mensual %) que aparecen al abrir los formularios.

### Color principal
1. `tailwind.config.js`: cambia `colors.cyan` por otra paleta de Tailwind, por ejemplo `colors.violet`, `colors.emerald`, `colors.rose`. Cambia toda la app.
2. `src/config.js`, `CHART_COLORS`: los tres colores del gráfico del Resumen (en hexadecimal).
3. `index.html`: `theme-color` y `public/favicon.svg` si quieres que coincidan.

Los colores para elegir en las tarjetas están en `src/lib/cards.js`, lista `CARD_COLORS`.

### Pestañas del menú
En `src/App.jsx`, lista `navItems`: `id`, nombre (`label`) e icono. El contenido de cada pestaña está en su archivo de `src/components/`. Para agregar una pestaña nueva:
1. Crea `src/components/MiTab.jsx` con `export default function MiTab({ ctx }) { ... }`.
2. Impórtala en `App.jsx` y agrega `{activeTab === 'mitab' && <MiTab ctx={ctx} />}` junto a las otras.
3. Agrega su entrada en `navItems`.

### Textos de cada pantalla
Están dentro del archivo de cada pestaña en `src/components/` (títulos, etiquetas, mensajes de los formularios). Los mensajes emergentes de éxito o error están en las funciones `handle...` de `src/App.jsx`.

### Fórmula de las cuotas
`src/lib/finance.js`: usa cuota fija con interés compuesto mensual (sistema francés). Con interés 0 divide el monto entre las cuotas.

### Saldo real, saldo virtual y cobros
- **Saldo real** = saldo físico + saldo digital (pestaña Saldos). Solo baja cuando marcas un gasto o una cuota como pagado, y descuenta del saldo que elijas (Digital o Físico).
- **Saldo virtual** = saldo real menos todo lo registrado que aún no has pagado: gastos usuales e inusuales pendientes y la próxima cuota de cada deuda activa. Baja apenas registras.
- Todo gasto nuevo queda como **cobro pendiente**. Si no lleva tarjeta, puedes marcar "Ya lo pagué ahora".
- **Fecha de cobro según el corte**: una compra hecha antes del día de corte entra al ciclo de ese mes; si se registra el mismo día de corte o después, el cobro pasa al ciclo siguiente. El pago cae en el día límite de la tarjeta. Si el día límite es menor o igual al de corte, cae en el mes siguiente al corte. Se puede cambiar la fecha a mano. La lógica está en `src/lib/ciclos.js` (`calcularPrimerCobro`).
- Cada cuota de una deuda se cobra en el mes que le toca, desde el primer cobro.
- El **Resumen** muestra por mes: presupuesto (lo que debías gastar), gastado (cobros de ese mes ya pagados) y sobra (presupuesto menos gastado), más lo programado y lo que falta por pagar. El cálculo está en `calcularMes` (`src/lib/ciclos.js`).
- El **Ahorro** es independiente: no entra en el saldo real, el virtual ni el presupuesto.
- Los gastos creados antes de esta versión se consideran ya pagados.

### Cálculo de totales y presupuesto
`src/App.jsx`: `totales` (ingresos y cuotas de deudas activas), `mes` y `anio` (resumen mensual), `saldosInfo` (saldo real y virtual). El calendario se calcula en `calendarData`.

### Escáner de recibos
- Instrucción que recibe la IA: constante `PROMPT` en `api/scan-receipt.js`.
- Modelo: variable `GEMINI_MODEL` (sin tocar código).
- Tamaño de la foto antes de enviarla: `MAX_SIDE` y `QUALITY` en `src/lib/scanner.js`. Se reduce para no superar el límite de Vercel (4,5 MB).
- La función rechaza peticiones de personas sin sesión iniciada en Firebase.

### Dónde se guardan los datos
Firestore, con esta estructura (solo el dueño puede leer y escribir, por `firestore.rules`):

```
artifacts/{VITE_APP_ID}/users/{uid}/
├── ingresos/
├── gastos/
├── deudas/
├── cards/
├── ahorros/
└── configuracion/
    ├── presupuesto
    └── saldos
```

## Problemas comunes

| Síntoma | Causa y solución |
|---|---|
| Pantalla "Falta configurar Firebase" | Faltan las variables `VITE_FIREBASE_*`. Agrégalas y vuelve a desplegar. |
| `auth/unauthorized-domain` al entrar | Agrega tu dominio de Vercel en Firebase, Authentication, Authorized domains. |
| `permission-denied` o no cargan los datos | No publicaste `firestore.rules`, o cambiaste `VITE_APP_ID` y la ruta ya no coincide con las reglas. |
| El escáner dice error | Revisa `GEMINI_API_KEY` en Vercel. Si el mensaje es "Gemini respondió 404", cambia `GEMINI_MODEL` por un modelo disponible en tu cuenta. Error 401: cierra sesión y vuelve a entrar. |
| El escáner no funciona con `npm run dev` | Es normal: la carpeta `api/` solo corre con `npx vercel dev` o ya publicada. |
| Falla `npm run build` | Copia el error completo y revisa el archivo que menciona. |

## Seguridad

- La clave de Gemini solo está en el servidor.
- La `apiKey` de Firebase que va en el navegador es pública por diseño. Lo que protege los datos son `firestore.rules` y el inicio de sesión.
- Nunca subas el archivo `.env` a GitHub.
