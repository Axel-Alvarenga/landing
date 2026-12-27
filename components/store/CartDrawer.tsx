"use client";

import type { CartItem } from "@/lib/store/types";
import { formatPrice } from "@/lib/store/format";
import { CartItemRow } from "./CartItemRow";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  total: number;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemove: (cartItemId: string) => void;
  customerName: string;
  onCustomerNameChange: (value: string) => void;
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  isCheckingOut: boolean;
  onCheckout: () => void;
  bankDetails?: string | null;
  deliveryCost?: number | null;
  deliveryNote?: string | null;
  isLightTheme?: boolean;
  themeBg?: string;
  themeCard?: string;
  themeText?: string;
  themeAccent?: string;
  themeFontClass?: string;
  themeButtonRadius?: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  total,
  onUpdateQuantity,
  onRemove,
  customerName,
  onCustomerNameChange,
  paymentMethod,
  onPaymentMethodChange,
  isCheckingOut,
  onCheckout,
  bankDetails,
  deliveryCost,
  deliveryNote,
  isLightTheme = true,
  themeBg = "bg-white",
  themeCard = "bg-white",
  themeText = "text-slate-900",
  themeAccent = "text-emerald-600",
  themeFontClass = "font-sans",
  themeButtonRadius = "rounded-lg",
}: CartDrawerProps) {
  const borderClass = isLightTheme ? "border-black/10" : "border-white/10";
  const panelBg = isLightTheme ? "bg-black/[0.03]" : "bg-white/[0.04]";
  const inputClass = isLightTheme
    ? "bg-white/80 border-black/15 text-slate-900 placeholder:text-slate-400"
    : "bg-black/30 border-white/15 text-white placeholder:text-white/40";
  const optionClass = isLightTheme
    ? "bg-white text-slate-900"
    : "bg-zinc-900 text-white";

  return (
    <aside
      className={`fixed top-0 right-0 h-full w-full max-w-sm ${themeBg} ${themeText} ${themeFontClass} border-l ${borderClass} z-50 shadow-2xl transform transition-transform duration-300 flex flex-col ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className={`p-5 border-b ${borderClass} flex justify-between items-center ${panelBg}`}>
        <h2 className="text-xl font-bold tracking-tight">Tu Carrito</h2>
        <button
          type="button"
          onClick={onClose}
          className="opacity-70 hover:opacity-100 text-2xl font-bold p-2 transition"
          aria-label="Cerrar carrito"
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {cart.length === 0 ? (
          <div className="text-center opacity-50 mt-10">
            <p className="text-4xl mb-4">🛒</p>
            <p className="text-sm">Tu carrito está vacío</p>
          </div>
        ) : (
          cart.map((item) => (
            <CartItemRow
              key={item.cartItemId}
              item={item}
              isLightTheme={isLightTheme}
              themeAccent={themeAccent}
              onUpdateQuantity={onUpdateQuantity}
              onRemove={onRemove}
            />
          ))
        )}
      </div>

      {cart.length > 0 && (
        <div className={`p-5 border-t ${borderClass} ${panelBg} space-y-4 overflow-y-auto`}>
          <h3 className="font-bold text-base">Datos del pedido</h3>

          <div>
            <label className="block text-xs font-medium opacity-70 mb-1.5">
              Nombre del cliente
            </label>
            <input
              type="text"
              placeholder="Ingresa tu nombre"
              value={customerName}
              onChange={(e) => onCustomerNameChange(e.target.value)}
              maxLength={80}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-current/25 transition ${inputClass}`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium opacity-70 mb-1.5">
              Método de pago
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => onPaymentMethodChange(e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-current/25 transition ${inputClass}`}
            >
              <option value="Efectivo" className={optionClass}>
                Efectivo
              </option>
              <option value="Transferencia bancaria" className={optionClass}>
                Transferencia bancaria
              </option>
            </select>
          </div>

          {deliveryNote && (
            <p
              className={`text-xs opacity-85 border ${borderClass} ${themeCard} rounded-lg px-3 py-2`}
            >
              🛵 {deliveryNote}
            </p>
          )}

          {deliveryCost !== null && deliveryCost !== undefined && (
            <div className="flex justify-between items-center text-sm opacity-85">
              <span>Envío estimado:</span>
              <span className="font-semibold">
                {deliveryCost === 0 ? "Gratis" : formatPrice(deliveryCost)}
              </span>
            </div>
          )}

          {paymentMethod === "Transferencia bancaria" && bankDetails && (
            <div
              className={`border ${borderClass} ${themeCard} rounded-lg p-3 text-xs whitespace-pre-line`}
            >
              <p className={`font-bold mb-1 ${themeAccent}`}>
                Datos para transferencia:
              </p>
              <span className="opacity-85">{bankDetails}</span>
            </div>
          )}

          <div
            className={`flex justify-between items-center pt-3 border-t ${borderClass} text-lg font-bold`}
          >
            <span>Total:</span>
            <span className={themeAccent}>{formatPrice(total)}</span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            disabled={!customerName.trim() || isCheckingOut}
            className={`w-full bg-[#25D366] text-white py-3 ${themeButtonRadius} font-bold flex items-center justify-center gap-2 hover:bg-[#20b858] transition disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isCheckingOut ? "Registrando pedido..." : "Finalizar por WhatsApp"}
          </button>

          <p className="text-xs opacity-60 text-center">
            Tu pedido será enviado directamente al WhatsApp de la tienda.
          </p>
        </div>
      )}
    </aside>
  );
}
