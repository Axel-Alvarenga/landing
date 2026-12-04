import type { PlanType, RegistroFormData } from "@/lib/registro/constants";

interface StepPlanSelectProps {
  form: RegistroFormData;
  onSelectPlan: (plan: PlanType) => void;
}

export function StepPlanSelect({ form, onSelectPlan }: StepPlanSelectProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Elegí tu plan</h1>
        <p className="text-slate-400 mt-1">
          Seleccioná cómo querés empezar con{" "}
          <b className="text-white">{form.name}</b>.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* OPCIÓN 1: PRUEBA GRATUITA */}
        <button
          type="button"
          onClick={() => onSelectPlan("trial")}
          className={`text-left rounded-2xl p-5 border-2 transition flex flex-col justify-between cursor-pointer ${
            form.plan === "trial"
              ? "border-emerald-500 bg-[#1a1e26] ring-1 ring-emerald-500/30"
              : "border-slate-700 bg-[#15181e] hover:border-slate-500"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                7 días gratis
              </span>
              {form.plan === "trial" && (
                <span className="text-emerald-400 font-bold text-sm">✓</span>
              )}
            </div>

            <h3 className="text-lg font-bold text-white">Prueba Gratuita</h3>
            <p className="text-2xl font-extrabold text-white mt-1">
              Gs. 0{" "}
              <span className="text-xs font-normal text-slate-400">
                / 7 días
              </span>
            </p>

            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              <li>✓ Acceso completo sin pago previo</li>
              <li>✓ Entrás directo a tu Dashboard</li>
              <li>✓ Podés pasar a Pro cuando quieras</li>
            </ul>
          </div>
        </button>

        {/* OPCIÓN 2: PLAN PRO */}
        <button
          type="button"
          onClick={() => onSelectPlan("pro")}
          className={`text-left rounded-2xl p-5 border-2 transition flex flex-col justify-between cursor-pointer ${
            form.plan === "pro"
              ? "border-emerald-500 bg-[#1a1e26] ring-1 ring-emerald-500/30"
              : "border-slate-700 bg-[#15181e] hover:border-slate-500"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                Recomendado
              </span>
              {form.plan === "pro" && (
                <span className="text-emerald-400 font-bold text-sm">✓</span>
              )}
            </div>

            <h3 className="text-lg font-bold text-white">Plan Pro</h3>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">
              Gs. 70.000{" "}
              <span className="text-xs font-normal text-slate-400">/ mes</span>
            </p>

            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              <li>✓ Tienda activa sin interrupciones</li>
              <li>✓ Soporte prioritario por WhatsApp</li>
              <li>✓ Activación inmediata tras transferir</li>
            </ul>
          </div>
        </button>
      </div>

      {/* RESUMEN DE LA TIENDA */}
      <div className="bg-[#15181e] border border-slate-800 p-5 rounded-xl text-sm space-y-2.5 text-slate-300">
        <p className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-1">
          Resumen de tu tienda
        </p>
        <p>
          🏪 Tienda: <strong className="text-white">{form.name}</strong>
        </p>
        <p>🏷️ Rubro: {form.category}</p>
        <p>📧 Email: {form.email}</p>
        <p>
          📱 WhatsApp: {form.countryCode} {form.whatsapp}
        </p>
        <p>
          ⭐ Plan seleccionado:{" "}
          <strong className="text-emerald-400">
            {form.plan === "pro"
              ? "Plan Pro (Gs. 70.000 / mes)"
              : "Prueba Gratuita (7 días)"}
          </strong>
        </p>
      </div>
    </div>
  );
}