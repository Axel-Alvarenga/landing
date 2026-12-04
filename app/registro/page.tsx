"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRegistro } from "@/hooks/registro/useRegistro";
import { StepProgress } from "@/components/registro/StepProgress";
import { StepBusinessInfo } from "@/components/registro/StepBusinessInfo";
import { StepContactInfo } from "@/components/registro/StepContactInfo";
import { StepTemplateSelect } from "@/components/registro/StepTemplateSelect";
import { StepPlanSelect } from "@/components/registro/StepPlanSelect";

function RegistroWizard() {
  const {
    step,
    totalSteps,
    form,
    updateForm,
    setPlan,
    isLoading,
    isEmailInvalid,
    canProceed,
    currentTemplates,
    handleNext,
    handlePrev,
    handleCreateStore,
  } = useRegistro();

  return (
    <div className="max-w-xl mx-auto">
      <Link
        href="/"
        className="text-sm text-slate-500 hover:text-emerald-400 transition mb-8 inline-block"
      >
        ← Volver al inicio
      </Link>

      <StepProgress step={step} totalSteps={totalSteps} />

      {step === 1 && <StepBusinessInfo form={form} onChange={updateForm} />}

      {step === 2 && (
        <StepContactInfo
          form={form}
          isEmailInvalid={isEmailInvalid}
          onChange={updateForm}
        />
      )}

      {step === 3 && (
        <StepTemplateSelect
          form={form}
          templates={currentTemplates}
          onSelectTemplate={(template) => updateForm({ template })}
        />
      )}

      {step === 4 && <StepPlanSelect form={form} onSelectPlan={setPlan} />}

      <div className="flex gap-3 mt-10">
        {step > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            disabled={isLoading}
            className="flex-1 border border-slate-600 py-3 rounded-lg font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Atrás
          </button>
        )}

        {step < totalSteps ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={!canProceed}
            className={`flex-1 py-3 rounded-lg font-bold transition ${
              !canProceed
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : "bg-emerald-500 text-black hover:bg-emerald-400"
            }`}
          >
            Continuar
          </button>
        ) : (
          <button
            type="button"
            disabled={isLoading}
            onClick={handleCreateStore}
            className="flex-1 bg-emerald-500 text-black py-3 rounded-lg font-bold hover:bg-emerald-400 disabled:opacity-50"
          >
            {isLoading
              ? "Creando tienda..."
              : form.plan === "pro"
              ? "Crear tienda y activar Pro"
              : "Crear tienda y empezar gratis"}
          </button>
        )}
      </div>

      <p className="text-center text-xs text-slate-500 mt-6 max-w-md mx-auto">
        Este sitio está protegido por reCAPTCHA y se aplican la{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-slate-300"
        >
          Política de Privacidad
        </a>{" "}
        y los{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-slate-300"
        >
          Términos de Servicio
        </a>{" "}
        de Google.
      </p>
    </div>
  );
}

export default function RegistroPage() {
  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans selection:bg-emerald-500/30 pt-24 px-4 pb-12">
      <Suspense
        fallback={
          <div className="max-w-xl mx-auto text-center text-slate-400 py-20">
            Cargando registro...
          </div>
        }
      >
        <RegistroWizard />
      </Suspense>
    </div>
  );
}