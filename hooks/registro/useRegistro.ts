"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { supabase } from "@/lib/supabase";
import { useDialog } from "@/lib/dialog-context";
import {
  DEFAULT_TEMPLATES,
  TEMPLATES_BY_CATEGORY,
  type PlanType,
  type RegistroFormData,
} from "@/lib/registro/constants";

export const TOTAL_STEPS = 4;

export function useRegistro() {
  const searchParams = useSearchParams();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const { showError, showInfo } = useDialog();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState<RegistroFormData>({
    name: "",
    category: "",
    email: "",
    password: "",
    countryCode: "+595",
    countryIso: "PY",
    whatsapp: "",
    template: "",
    plan: "trial",
  });

  // Preseleccionar plan si viene en la URL (?plan=pro o ?plan=trial)
  useEffect(() => {
    const planParam = searchParams.get("plan");
    if (planParam === "pro" || planParam === "trial") {
      setForm((prev) => ({ ...prev, plan: planParam }));
    }
  }, [searchParams]);

  const updateForm = (patch: Partial<RegistroFormData>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const setPlan = (plan: PlanType) => {
    updateForm({ plan });
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const isEmailInvalid = form.email.length > 0 && !isEmailValid;

  const isStep1Valid = form.name.trim().length > 2 && form.category !== "";
  const isStep2Valid =
    isEmailValid &&
    form.password.length >= 6 &&
    form.whatsapp.trim().length >= 6;
  const isStep3Valid = form.template !== "";

  const canProceed =
    (step === 1 && isStep1Valid) ||
    (step === 2 && isStep2Valid) ||
    (step === 3 && isStep3Valid);

  const handleNext = () => {
    if (!canProceed) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const handlePrev = () => {
    setStep((s) => Math.max(s - 1, 1));
  };

  const currentTemplates = form.category
    ? TEMPLATES_BY_CATEGORY[form.category] || DEFAULT_TEMPLATES
    : DEFAULT_TEMPLATES;

  const handleCreateStore = async () => {
    if (isLoading) return;

    if (!executeRecaptcha) {
      showInfo(
        "Verificando seguridad",
        "El sistema de seguridad aún está cargando. Esperá un segundo e intentá de nuevo."
      );
      return;
    }

    setIsLoading(true);

    try {
      const email = form.email.trim().toLowerCase();

      const slug = form.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      if (slug.length < 3) {
        showError(
          "Nombre no válido",
          "El nombre de la tienda debe generar un enlace válido de al menos 3 caracteres."
        );
        return;
      }

      // 1. Verificar sesión existente
      const { data: sessionData } = await supabase.auth.getSession();
      let accessToken = sessionData.session?.access_token;
      const currentEmail = sessionData.session?.user.email?.toLowerCase();

      if (accessToken && currentEmail !== email) {
        showError(
          "Sesión activa con otro correo",
          "Tenés una sesión iniciada con otro correo. Cerrá esa sesión antes de continuar."
        );
        return;
      }

      // 2. Registrar o iniciar sesión en Supabase Auth
      if (!accessToken) {
        const { data: signupData, error: signupError } =
          await supabase.auth.signUp({
            email,
            password: form.password,
          });

        if (signupError) {
          const msg = signupError.message.toLowerCase();
          if (
            msg.includes("already registered") ||
            msg.includes("already been registered")
          ) {
            const { data: loginData, error: loginError } =
              await supabase.auth.signInWithPassword({
                email,
                password: form.password,
              });

            if (loginError || !loginData.session) {
              showError(
                "Error de autenticación",
                "Este correo ya está registrado. Verificá que la contraseña sea correcta."
              );
              return;
            }

            accessToken = loginData.session.access_token;
          } else {
            showError("Error al crear cuenta", signupError.message);
            return;
          }
        } else if (signupData.session) {
          accessToken = signupData.session.access_token;
        } else {
          const { data: loginData, error: loginError } =
            await supabase.auth.signInWithPassword({
              email,
              password: form.password,
            });

          if (loginData.session && !loginError) {
            accessToken = loginData.session.access_token;
          } else {
            showInfo(
              "Confirmá tu correo",
              "Revisá tu bandeja de entrada para confirmar tu registro y luego iniciá sesión."
            );
            return;
          }
        }
      }

      if (!accessToken) {
        showError(
          "Sesión no disponible",
          "No se pudo obtener tu sesión. Iniciá sesión nuevamente."
        );
        return;
      }

      // 3. Ejecutar reCAPTCHA
      const recaptchaToken = await executeRecaptcha("registro_tienda");

      // 4. Crear tienda en la API
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          slug,
          name: form.name.trim(),
          category: form.category,
          template: form.template,
          email,
          whatsapp: `${form.countryCode} ${form.whatsapp}`,
          recaptchaToken,
        }),
      });

      const responseData = await res.json();

      // 5. Si ya tenía tienda registrada
      if (res.status === 409 && responseData.existingStore?.slug) {
        localStorage.setItem(
          "currentStoreSlug",
          responseData.existingStore.slug
        );
        window.location.href = "/dashboard";
        return;
      }

      if (!res.ok) {
        showError(
          "No se pudo crear la tienda",
          responseData.error || "Error al guardar la tienda."
        );
        return;
      }

      if (!responseData?.id || !responseData?.slug) {
        showError(
          "Respuesta incompleta",
          "La tienda se creó, pero el servidor devolvió datos incompletos."
        );
        return;
      }

      // 6. Guardar slug y redirigir según el plan elegido
      localStorage.setItem("currentStoreSlug", responseData.slug);

      if (form.plan === "pro") {
        window.location.href = `/upgrade?welcome=1&store=${encodeURIComponent(
          responseData.slug
        )}`;
      } else {
        window.location.href = "/dashboard";
      }
    } catch (error) {
      console.error("Error al crear tienda:", error);
      showError(
        "Error inesperado",
        "Hubo un problema al crear tu tienda. Intentá nuevamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    step,
    totalSteps: TOTAL_STEPS,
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
  };
}