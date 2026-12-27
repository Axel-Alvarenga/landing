"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Link2, Plus, Trash2 } from "lucide-react";

interface ProductModalProps {
  open: boolean;
  editingProductId: string | null;
  newProduct: { name: string; price: string; stock: string; category: string };
  onChangeProduct: (product: any) => void;
  customFields: any[];
  products?: any[];
  customFieldValues: Record<string, string>;
  onChangeCustomFieldValue: (fieldId: string, value: string) => void;
  existingCategories: string[];
  onImageChange: (file: File | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isUploading: boolean;
}

export function ProductModal({
  open,
  editingProductId,
  newProduct,
  onChangeProduct,
  customFields,
  products = [],
  customFieldValues,
  onChangeCustomFieldValue,
  existingCategories,
  onImageChange,
  onSubmit,
  onClose,
  isUploading,
}: ProductModalProps) {
  const [isPickingGroups, setIsPickingGroups] = useState(false);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);

  // Sincronizar grupos seleccionados cada vez que se abre el modal
  useEffect(() => {
    if (!open) {
      setIsPickingGroups(false);
      return;
    }

    const activeIds = customFields
      .filter((f) => {
        const val = (customFieldValues[f.id] ?? "").trim();
        return val !== "" && val !== "false";
      })
      .map((f) => f.id);

    setSelectedGroupIds(activeIds);
    setIsPickingGroups(false);
  }, [open, editingProductId]);

  // Calcular qué productos usan cada grupo de opcionales (para mostrar con ícono Link2)
  const linkedProductsByField = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const field of customFields) {
      const names = products
        .filter((p) =>
          (p.customFieldValues || []).some(
            (v: any) =>
              v.fieldId === field.id &&
              typeof v.value === "string" &&
              v.value.trim() !== ""
          )
        )
        .map((p) => p.name)
        .filter(Boolean);
      map.set(field.id, names);
    }
    return map;
  }, [customFields, products]);

  if (!open) return null;

  const attachedFields = customFields.filter((f) =>
    selectedGroupIds.includes(f.id)
  );

  const handleToggleGroup = (field: any) => {
    setSelectedGroupIds((prev) => {
      if (prev.includes(field.id)) {
        onChangeCustomFieldValue(field.id, "");
        return prev.filter((id) => id !== field.id);
      }
      return [...prev, field.id];
    });
  };

  const handleRemoveGroup = (fieldId: string) => {
    setSelectedGroupIds((prev) => prev.filter((id) => id !== fieldId));
    onChangeCustomFieldValue(fieldId, "");
  };

  const getFieldSummary = (field: any) => {
    if (field.type === "SELECT" && Array.isArray(field.options) && field.options.length > 0) {
      return `${field.options.join(", ")}.`;
    }
    if (field.type === "CHECKBOX") return "Opción de Sí / No.";
    if (field.type === "NUMBER") return "Campo numérico.";
    if (field.type === "DATE") return "Selector de fecha.";
    return "Texto libre.";
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {isPickingGroups ? (
          <>
            {/* HEADER DEL SELECTOR: ← Agregar opcionales */}
            <div className="p-5 border-b border-slate-800 flex items-center gap-3 bg-[#1a1e26]">
              <button
                type="button"
                onClick={() => setIsPickingGroups(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
                title="Volver"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white">
                Agregar opcionales
              </h2>
            </div>

            {/* LISTA DE GRUPOS DE OPCIONALES */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800">
              {customFields.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-white">
                    Todavía no tenés grupos de opcionales creados.
                  </p>
                  <p className="text-xs text-slate-400">
                    Crealos en la pestaña <span className="text-emerald-400 font-medium">Opcionales</span> del catálogo para poder asignarlos a tus productos.
                  </p>
                </div>
              ) : (
                customFields.map((field) => {
                  const isChecked = selectedGroupIds.includes(field.id);
                  const linkedNames = linkedProductsByField.get(field.id) || [];

                  return (
                    <label
                      key={field.id}
                      className={`flex items-start gap-4 p-5 cursor-pointer transition ${
                        isChecked ? "bg-emerald-500/5" : "hover:bg-[#1a1e26]/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleGroup(field)}
                        className="mt-1 w-4 h-4 rounded accent-emerald-500 shrink-0"
                      />

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <p className="text-base font-bold text-white leading-tight">
                            {field.name}
                          </p>
                          {field.required && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 font-semibold">
                              Obligatorio
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-slate-400 leading-snug">
                          {getFieldSummary(field)}
                        </p>

                        {linkedNames.length > 0 && (
                          <div className="flex items-start gap-2 pt-1.5 text-xs text-slate-400">
                            <Link2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                            <span className="leading-snug">
                              {linkedNames.join(", ")}.
                            </span>
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            {/* FOOTER DEL SELECTOR */}
            <div className="p-4 border-t border-slate-800 bg-[#1a1e26] flex justify-end">
              <button
                type="button"
                onClick={() => setIsPickingGroups(false)}
                className="bg-emerald-500 text-black px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-emerald-400 transition"
              >
                Listo ({selectedGroupIds.length})
              </button>
            </div>
          </>
        ) : (
          <>
            {/* HEADER NORMAL DEL MODAL */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#1a1e26]">
              <h2 className="text-xl font-bold text-white">
                {editingProductId ? "Editar Producto" : "Nuevo Producto"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-white text-2xl"
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={onSubmit}
              className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  required
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-3 text-white text-sm outline-none focus:border-emerald-500"
                  value={newProduct.name}
                  onChange={(e) =>
                    onChangeProduct({ ...newProduct, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Categoría
                </label>
                <input
                  type="text"
                  list="category-suggestions"
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-3 text-white text-sm outline-none focus:border-emerald-500"
                  value={newProduct.category}
                  onChange={(e) =>
                    onChangeProduct({ ...newProduct, category: e.target.value })
                  }
                />
                <datalist id="category-suggestions">
                  {existingCategories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Precio
                </label>
                <input
                  type="number"
                  required
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-3 text-white text-sm outline-none focus:border-emerald-500"
                  value={newProduct.price}
                  onChange={(e) =>
                    onChangeProduct({ ...newProduct, price: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Stock
                </label>
                <input
                  type="number"
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-3 text-white text-sm outline-none focus:border-emerald-500"
                  value={newProduct.stock}
                  onChange={(e) =>
                    onChangeProduct({ ...newProduct, stock: e.target.value })
                  }
                />
              </div>

              {/* SECCIÓN: GRUPOS DE OPCIONALES */}
              <div className="md:col-span-2 space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">
                    Grupos de opcionales
                  </h3>
                  {attachedFields.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsPickingGroups(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar un grupo de opciones
                    </button>
                  )}
                </div>

                {attachedFields.length === 0 ? (
                  <div className="bg-[#0f1115] border border-slate-800 rounded-2xl p-6 text-center space-y-3">
                    <div>
                      <p className="text-base font-bold text-white">
                        Ningún opcional agregado
                      </p>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        Agregá grupos de opciones a este producto para que los
                        clientes puedan personalizar sus pedidos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPickingGroups(true)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500 hover:text-black transition"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar un grupo de opciones
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attachedFields.map((field: any) => {
                      const currentValue = customFieldValues[field.id] ?? "";
                      const isMultiSelect = field.type === "SELECT";
                      const selectedOptions = isMultiSelect
                        ? currentValue.split(",").filter(Boolean)
                        : [];

                      const handleToggleOption = (opt: string) => {
                        const newValue = selectedOptions.includes(opt)
                          ? selectedOptions
                              .filter((o: string) => o !== opt)
                              .join(",")
                          : [...selectedOptions, opt].join(",");
                        onChangeCustomFieldValue(field.id, newValue);
                      };

                      return (
                        <div
                          key={field.id}
                          className="bg-[#0f1115] border border-slate-800 p-4 rounded-xl space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-sm font-bold text-white">
                              {field.name}{" "}
                              {field.required && (
                                <span className="text-red-400">*</span>
                              )}
                            </label>
                            <button
                              type="button"
                              onClick={() => handleRemoveGroup(field.id)}
                              title="Quitar grupo de este producto"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {isMultiSelect ? (
                            <div className="flex flex-wrap gap-2">
                              {(field.options || []).map((opt: string) => {
                                const isSelected =
                                  selectedOptions.includes(opt);
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => handleToggleOption(opt)}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                                      isSelected
                                        ? "bg-emerald-500 text-black border border-transparent"
                                        : "bg-[#15181e] text-slate-300 border border-slate-700 hover:border-slate-500"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          ) : field.type === "CHECKBOX" ? (
                            <label className="flex items-center gap-2 bg-[#15181e] border border-slate-700 rounded-lg p-3 text-sm text-white cursor-pointer w-fit">
                              <input
                                type="checkbox"
                                checked={currentValue === "true"}
                                onChange={(e) =>
                                  onChangeCustomFieldValue(
                                    field.id,
                                    e.target.checked ? "true" : "false"
                                  )
                                }
                              />
                              Sí
                            </label>
                          ) : (
                            <input
                              type={
                                field.type === "NUMBER"
                                  ? "number"
                                  : field.type === "DATE"
                                  ? "date"
                                  : "text"
                              }
                              required={field.required}
                              value={currentValue}
                              onChange={(e) =>
                                onChangeCustomFieldValue(
                                  field.id,
                                  e.target.value
                                )
                              }
                              className="w-full bg-[#15181e] border border-slate-700 rounded-lg p-3 text-white text-sm outline-none focus:border-emerald-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Imagen (Se ajustará a 800x800px)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-2 text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-500 file:text-black"
                  onChange={(e) =>
                    onImageChange(e.target.files?.[0] || null)
                  }
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-lg font-bold text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="bg-emerald-500 text-black px-6 py-2.5 rounded-lg font-bold hover:bg-emerald-400 disabled:opacity-50"
                >
                  {isUploading ? "Procesando..." : "Guardar Producto"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
