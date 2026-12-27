
"use client";

import { useState } from "react";
import type { CustomField, Product, SelectedOption } from "@/lib/store/types";
import { formatPrice } from "@/lib/store/format";
import { getOptionLabel, isOptionDisabled } from "@/lib/custom-fields";

interface ProductDetailModalProps {
  product: Product | null;
  storeCustomFields: CustomField[];
  isLightTheme: boolean;
  themeBg: string;
  themeCard: string;
  themeAccent: string;
  onClose: () => void;
  onAddToCart: (product: Product, selectedOptions: SelectedOption[]) => void;
}

export function ProductDetailModal({
  product,
  storeCustomFields,
  isLightTheme,
  themeBg,
  themeCard,
  themeAccent,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const variantFields = storeCustomFields.filter(
    (f) =>
      f.type === "SELECT" &&
      (product.customFieldValues || []).some((v) => v.fieldId === f.id)
  );

  const getFieldValues = (field: CustomField) => {
    const cfv = (product.customFieldValues || []).find(
      (v) => v.fieldId === field.id
    );

    if (!cfv?.value) return [];

    const disabledSet = new Set(
      (field.options || [])
        .filter((opt) => isOptionDisabled(opt))
        .map((opt) => getOptionLabel(opt).trim().toLowerCase())
    );

    return cfv.value
      .split(",")
      .filter(Boolean)
      .filter((opt) => !disabledSet.has(opt.trim().toLowerCase()));
  };

  const handleOptionChange = (fieldId: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const isReadyToBuy = variantFields.every(
    (f) => !f.required || selectedOptions[f.id]
  );

  const handleAddClick = () => {
    const optionsArray: SelectedOption[] = variantFields
      .map((f) => ({
        fieldId: f.id,
        fieldName: f.name,
        value: selectedOptions[f.id] || "",
      }))
      .filter((o) => o.value !== "");

    for (let i = 0; i < quantity; i++) {
      onAddToCart(product, optionsArray);
    }

    onClose();
    setQuantity(1);
    setSelectedOptions({});
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-6">
      <div
        className={`${themeCard} relative border ${
          isLightTheme ? "border-black/10" : "border-white/10"
        } rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[92dvh] max-h-[850px]`}
      >
        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-2xl font-bold w-9 h-9 flex items-center justify-center rounded-full bg-black/50 text-white z-30"
          aria-label="Cerrar"
        >
          ×
        </button>

        {/* Imagen */}
        <div className="w-full h-56 sm:h-64 md:w-1/2 md:h-auto shrink-0 relative">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full ${themeBg} opacity-30 flex items-center justify-center`}
            >
              <span className="text-6xl">🛍️</span>
            </div>
          )}
        </div>

        {/* Panel derecho */}
        <div className="w-full md:w-1/2 flex-1 min-h-0 flex flex-col">

          {/* Contenido desplazable */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 md:p-8">

            <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 mb-1 block">
              {product.category || "General"}
            </span>

            <h2 className="text-2xl md:text-3xl font-bold mb-2 leading-tight">
              {product.name}
            </h2>

            <p className={`text-2xl font-bold ${themeAccent} mb-5`}>
              {formatPrice(product.price)}
            </p>

            <p className="text-sm opacity-70 mb-6">
              {product.stock > 0
                ? `Stock disponible: ${product.stock} unidades`
                : "Sin stock por el momento"}
            </p>

            {/* Opciones y variantes */}
            {variantFields.length > 0 && (
              <div className="space-y-5 mb-6">
                {variantFields.map((field) => {
                  const options = getFieldValues(field);

                  if (options.length === 0) return null;

                  return (
                    <div key={field.id}>
                      <p className="text-sm font-bold mb-2">
                        {field.name}:{" "}
                        <span className="font-normal opacity-70">
                          {selectedOptions[field.id] ||
                            "Seleccioná una opción"}
                        </span>
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {options.map((opt) => {
                          const isSelected =
                            selectedOptions[field.id] === opt;

                          return (
                            <button
                              key={opt}
                              onClick={() =>
                                handleOptionChange(field.id, opt)
                              }
                              className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                                isSelected
                                  ? `border-current ${themeAccent} bg-current/10`
                                  : isLightTheme
                                  ? "border-black/20 text-black/70 hover:border-black/50"
                                  : "border-white/20 text-white/70 hover:border-white/50"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Barra inferior siempre visible */}
          <div
            className={`shrink-0 p-4 md:px-8 md:py-5 border-t ${
              isLightTheme ? "border-black/10 bg-white" : "border-white/10"
            }`}
          >
            {/* Cantidad */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-sm font-bold">
                Cantidad:
              </span>

              <div className="flex items-center gap-3 border rounded-lg px-3 py-2 border-current/20">
                <button
                  onClick={() =>
                    setQuantity(Math.max(1, quantity - 1))
                  }
                  disabled={quantity <= 1}
                  className="w-6 h-6 flex items-center justify-center hover:opacity-50 disabled:opacity-20"
                >
                  -
                </button>

                <span className="text-sm font-bold w-5 text-center">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity(
                      Math.min(product.stock, quantity + 1)
                    )
                  }
                  disabled={quantity >= product.stock}
                  className="w-6 h-6 flex items-center justify-center hover:opacity-50 disabled:opacity-20"
                >
                  +
                </button>
              </div>
            </div>

            {/* Agregar al carrito */}
            <button
              onClick={handleAddClick}
              disabled={product.stock === 0 || !isReadyToBuy}
              className={`w-full py-3.5 rounded-xl font-bold text-base transition ${
                isLightTheme
                  ? "bg-black text-white hover:bg-gray-800"
                  : "bg-white text-black hover:bg-gray-200"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              Agregar al carrito
            </button>

            {!isReadyToBuy && (
              <p className="text-xs text-red-400 text-center mt-2">
                Por favor, seleccioná todas las opciones.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
