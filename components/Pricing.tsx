"use client";

import { useState } from "react";
import Link from "next/link";

type PlanKey = "trial" | "pro";

interface PlanDetail {
  key: PlanKey;
  name: string;
  badge: string;
  price: string;
  period: string;
  subtitle: string;
  highlight: boolean;
  cta: string;
  features: string[];
  modalTitle: string;
  modalDescription: string;
  includedDetails: string[];
  billingNote: string;
}

const PLANS: PlanDetail[] = [
  {
    key: "trial",
    name: "Prueba Gratuita",
    badge: "7 días sin costo",
    price: "Gs. 0",
    period: "por 7 días",
    subtitle: "Probá todas las herramientas de tu tienda sin compromiso.",
    highlight: false,
    cta: "Comenzar 7 días gratis",
    features: [
      "Tienda online lista con enlace propio (/t/tu-tienda)",
      "Productos y categorías ilimitados",
      "Pedidos directos a tu WhatsApp con reserva de stock",
      "Campos personalizados (talles, colores, variantes)",
      "Código QR descargable para tu local o redes",
    ],
    modalTitle: "Prueba Gratuita de 7 días",
    modalDescription:
      "Creá tu tienda hoy y accedé a todas las funciones completas durante 7 días corridos sin ingresar tarjeta ni realizar pagos previos.",
    includedDetails: [
      "Acceso total al panel de administración y métricas en tiempo real",
      "Catálogo público con plantillas personalizables y buscador",
      "Control automático de inventario al recibir o cancelar pedidos",
      "Importación masiva de productos desde archivo CSV",
      "Sin límite de visitas ni comisiones por venta",
    ],
    billingNote:
      "Al finalizar los 7 días de prueba, podés activar el Plan Pro por Gs. 70.000/mes para seguir gestionando tu catálogo y recibiendo pedidos.",
  },
  {
    key: "pro",
    name: "Plan Pro",
    badge: "Recomendado",
    price: "Gs. 70.000",
    period: "/ mes",
    subtitle: "Todo lo que necesitás para vender todos los días sin límites.",
    highlight: true,
    cta: "Elegir Plan Pro",
    features: [
      "Todo lo incluido en la prueba gratuita",
      "Tienda activa las 24 hs sin interrupciones",
      "Gestión ilimitada de pedidos, stock y clientes",
      "Soporte prioritario por WhatsApp",
      "2 días de período de gracia ante vencimiento",
    ],
    modalTitle: "Plan Pro — Gs. 70.000 / mes",
    modalDescription:
      "Diseñado para comercios, emprendedores y locales que necesitan mantener su catálogo abierto y recibir pedidos por WhatsApp de forma continua.",
    includedDetails: [
      "Catálogo ilimitado con imágenes optimizadas y variantes",
      "Enlace personalizado y QR listo para imprimir o compartir en Instagram/WhatsApp",
      "Panel completo de ventas: pendientes, vendidos, cancelados e ingresos",
      "Cero comisiones por transacción: cobrás directo en efectivo o transferencia",
      "Período de gracia de 2 días para renovar sin perder tus pedidos activos",
    ],
    billingNote:
      "Podés registrarte ahora, elegir el Plan Pro y activarlo al instante o comenzar con tus 7 días de prueba.",
  },
];

export default function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState<PlanDetail | null>(null);

  return (
    <section id="precios" className="py-20 px-4 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 mb-3">
            Precios transparentes
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
            Empezá gratis y crecé con un plan simple
          </h2>
          <p className="text-slate-600 mt-3">
            Sin comisiones por venta ni costos ocultos. Probá 7 días gratis o activá tu Plan Pro mensual.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.key}
              className={`rounded-2xl p-8 border-2 flex flex-col justify-between transition ${
                plan.highlight
                  ? "border-emerald-600 shadow-xl bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="font-bold text-xl">{plan.name}</h3>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      plan.highlight
                        ? "bg-emerald-500 text-black"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      plan.highlight ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {plan.period}
                  </span>
                </div>

                <p
                  className={`text-sm mb-6 ${
                    plan.highlight ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.subtitle}
                </p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`text-sm flex items-start gap-2.5 ${
                        plan.highlight ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <Link
                  href={`/registro?plan=${plan.key}`}
                  className={`block w-full text-center py-3.5 rounded-xl font-bold transition ${
                    plan.highlight
                      ? "bg-emerald-500 text-black hover:bg-emerald-400"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {plan.cta}
                </Link>

                <button
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full py-2 text-xs font-semibold underline underline-offset-4 transition cursor-pointer ${
                    plan.highlight
                      ? "text-slate-300 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Ver detalle completo del plan
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL DETALLE DE PRECIOS */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedPlan(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pricing-modal-title"
            className="w-full max-w-lg rounded-2xl bg-[#15181e] border border-slate-700 text-white shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 mb-2">
                  {selectedPlan.badge}
                </span>
                <h3 id="pricing-modal-title" className="text-2xl font-bold">
                  {selectedPlan.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="text-slate-400 hover:text-white text-2xl leading-none p-1 cursor-pointer"
                aria-label="Cerrar modal"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedPlan.modalDescription}
              </p>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  ¿Qué incluye exactamente?
                </h4>
                <ul className="space-y-2.5">
                  {selectedPlan.includedDetails.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2.5 text-sm text-slate-200"
                    >
                      <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-xs text-slate-300 leading-relaxed">
                <strong className="text-white block mb-1">
                  Condiciones de suscripción:
                </strong>
                {selectedPlan.billingNote}
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-[#1a1e26] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
              >
                Cerrar
              </button>
              <Link
                href={`/registro?plan=${selectedPlan.key}`}
                onClick={() => setSelectedPlan(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 text-black text-sm font-bold text-center hover:bg-emerald-400 transition"
              >
                {selectedPlan.cta}
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}