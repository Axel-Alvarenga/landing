"use client";

import type { CartItem } from "@/lib/store/types";
import { formatPrice } from "@/lib/store/format";

interface CartItemRowProps {
  item: CartItem;
  isLightTheme?: boolean;
  themeAccent?: string;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemove: (cartItemId: string) => void;
}

export function CartItemRow({
  item,
  isLightTheme = true,
  themeAccent = "text-emerald-600",
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const borderClass = isLightTheme ? "border-black/10" : "border-white/10";
  const thumbBg = isLightTheme ? "bg-black/5" : "bg-white/10";
  const btnHover = isLightTheme ? "hover:bg-black/10" : "hover:bg-white/15";

  return (
    <div className={`flex gap-4 items-start border-b ${borderClass} pb-4`}>
      <div
        className={`w-16 h-16 ${thumbBg} rounded-xl flex items-center justify-center overflow-hidden shrink-0 border ${borderClass}`}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xl">🛍️</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm line-clamp-1">{item.name}</h4>

        {item.selectedOptions && item.selectedOptions.length > 0 && (
          <p className="text-[11px] opacity-70 mt-0.5 font-medium">
            {item.selectedOptions
              .map((o) => `${o.fieldName}: ${o.value}`)
              .join(" · ")}
          </p>
        )}

        <p className={`${themeAccent} font-bold mt-1`}>
          {formatPrice(item.price)}
        </p>

        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.cartItemId, -1)}
            className={`w-7 h-7 rounded-lg border ${borderClass} flex items-center justify-center ${btnHover} transition`}
          >
            -
          </button>
          <span className="text-sm font-semibold w-4 text-center">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.cartItemId, 1)}
            disabled={item.quantity >= item.stock}
            className={`w-7 h-7 rounded-lg border ${borderClass} flex items-center justify-center ${btnHover} disabled:opacity-40 transition`}
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onRemove(item.cartItemId)}
        className="text-red-400 hover:text-red-500 text-xs font-semibold p-2 shrink-0 transition"
      >
        Eliminar
      </button>
    </div>
  );
}
