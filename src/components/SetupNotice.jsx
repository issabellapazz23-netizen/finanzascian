export default function SetupNotice() {
  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
      <div className="max-w-md bg-white rounded-2xl border border-brand-100 shadow-lg p-8">
        <h1 className="text-xl font-bold text-slate-900 mb-2">Falta configurar Firebase</h1>
        <p className="text-sm text-slate-600">
          Agrega las variables VITE_FIREBASE_* en el archivo .env (local) o en Vercel
          (Settings, Environment Variables) y vuelve a desplegar. Los pasos están en el README.
        </p>
      </div>
    </div>
  );
}
