"use client";

import Link from "next/link";

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="navbar-pricing-modal-title"
        className="w-full max-w-2xl rounded-2xl bg-[#15181e] border border-slate-700 text-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* HEADER */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 mb-2">
              Planes y Métodos de Pago
            </span>
            <h2
              id="navbar-pricing-modal-title"
              className="text-2xl font-bold text-white"
            >
              Empezá gratis o activá tu Plan Pro
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none p-1 cursor-pointer"
            aria-label="Cerrar modal"
          >
            ×
          </button>
        </div>

        {/* CUERPO SCROLLEABLE */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* TARJETAS DE PLANES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* PLAN PRUEBA GRATUITA */}
            <div className="rounded-xl border border-slate-700 bg-[#0f1115] p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                  7 días sin costo
                </span>
                <h3 className="text-lg font-bold text-white mt-3">
                  Prueba Gratuita
                </h3>
                <p className="text-3xl font-extrabold text-white mt-1">
                  Gs. 0{" "}
                  <span className="text-xs font-normal text-slate-400">
                    / 7 días
                  </span>
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-300">
                  <li>✓ Tienda online con enlace propio y QR</li>
                  <li>✓ Productos y categorías ilimitados</li>
                  <li>✓ Pedidos a WhatsApp con reserva de stock</li>
                  <li>✓ Sin tarjeta ni pago previo</li>
                </ul>
              </div>

              <Link
                href="/registro?plan=trial"
                onClick={onClose}
                className="mt-6 block w-full text-center py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold transition"
              >
                Crear cuenta gratis
              </Link>
            </div>

            {/* PLAN PRO */}
            <div className="rounded-xl border-2 border-emerald-500 bg-[#0f1115] p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                  Recomendado
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Plan Pro</h3>
                <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                  Gs. 70.000{" "}
                  <span className="text-xs font-normal text-slate-400">
                    / mes
                  </span>
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-300">
                  <li>✓ Todo lo incluido en la prueba gratuita</li>
                  <li>✓ Tienda activa 24/7 sin interrupciones</li>
                  <li>✓ Cero comisiones por venta</li>
                  <li>✓ Soporte prioritario por WhatsApp</li>
                </ul>
              </div>

              <Link
                href="/registro?plan=pro"
                onClick={onClose}
                className="mt-6 block w-full text-center py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold transition"
              >
                Crear cuenta Pro
              </Link>
            </div>
          </div>

          {/* OPCIONES DE PAGO */}
          <div className="rounded-xl bg-[#0f1115] border border-slate-800 p-5">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              🏦 Opciones de pago para el Plan Pro
            </h4>
            <p className="text-xs text-slate-400 mb-3">
              El abono mensual se realiza mediante{" "}
              <strong className="text-slate-200">transferencia bancaria</strong>{" "}
              y enviando el comprobante por WhatsApp al finalizar tu registro:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-[#15181e] border border-slate-800 rounded-lg p-3 text-slate-300">
              <div>
                <span className="text-slate-500 block">Banco</span>
                <strong className="text-white">Tu Financiera</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Titular</span>
                <strong className="text-white">Mirian Williams</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Alias</span>
                <strong className="text-emerald-400">2674427</strong>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-800 bg-[#1a1e26] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}