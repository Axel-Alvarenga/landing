"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Pencil,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  Link2,
  Trash2,
  X,
  CheckSquare,
  Type,
  Hash,
  Calendar,
  ListChecks,
} from "lucide-react";
import {
  disableOption,
  enableOption,
  formatOptionInactiveLabel,
  getOptionLabel,
  isOptionDisabled,
  type OptionDeactivateDuration,
} from "@/lib/custom-fields";

interface CustomFieldsSectionProps {
  customFields: any[];
  products?: any[];
  editingFieldId: string | null;
  fieldForm: any;
  savingField: boolean;
  onChangeFieldForm: (form: any) => void;
  onSave: (e: React.FormEvent) => void;
  onEdit: (field: any) => void;
  onDelete: (id: string) => void;
  onCancelEdit: () => void;
  onQuickUpdateOptions?: (field: any, nextOptions: string[]) => Promise<boolean>;
}

const TYPE_META: Record<
  string,
  { label: string; description: string; icon: any }
> = {
  SELECT: {
    label: "Grupo de opciones",
    description: "Lista de opciones elegibles (sabores, talles, salsas, etc.).",
    icon: ListChecks,
  },
  TEXT: {
    label: "Texto libre",
    description: "Campo de texto corto (ej: marca, material, ingredientes).",
    icon: Type,
  },
  NUMBER: {
    label: "Numérico",
    description: "Valor numérico (ej: peso en gramos, medida, garantía).",
    icon: Hash,
  },
  DATE: {
    label: "Fecha",
    description: "Selector de fecha (ej: vencimiento, lanzamiento).",
    icon: Calendar,
  },
  CHECKBOX: {
    label: "Casilla Sí / No",
    description: "Indicador booleano (ej: sin gluten, envío gratis).",
    icon: CheckSquare,
  },
};

export function CustomFieldsSection({
  customFields,
  products = [],
  editingFieldId,
  fieldForm,
  savingField,
  onChangeFieldForm,
  onSave,
  onEdit,
  onDelete,
  onCancelEdit,
  onQuickUpdateOptions,
}: CustomFieldsSectionProps) {
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estado para el modal de "Agregar una opción rápida" dentro de un grupo SELECT
  const [quickOptionField, setQuickOptionField] = useState<any | null>(null);
  const [quickOptionText, setQuickOptionText] = useState("");
  const [savingQuickOption, setSavingQuickOption] = useState(false);

  // Estado para el modal de desactivar una opción (30m / hoy / indefinido)
  const [optionToDeactivate, setOptionToDeactivate] = useState<{
    field: any;
    rawOption: string;
    label: string;
  } | null>(null);

  // Mantener siempre un campo seleccionado en escritorio si existen campos
  useEffect(() => {
    if (customFields.length === 0) {
      setSelectedFieldId(null);
      return;
    }
    if (!selectedFieldId || !customFields.some((f) => f.id === selectedFieldId)) {
      setSelectedFieldId(customFields[0].id);
    }
  }, [customFields, selectedFieldId]);

  const filteredFields = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customFields;
    return customFields.filter((f) => {
      const matchName = f.name.toLowerCase().includes(q);
      const matchOpt = (f.options || []).some((opt: string) =>
        opt.toLowerCase().includes(q)
      );
      return matchName || matchOpt;
    });
  }, [customFields, searchQuery]);

  const selectedField = useMemo(
    () => customFields.find((f) => f.id === selectedFieldId) || null,
    [customFields, selectedFieldId]
  );

  // Calcular qué productos usan un campo específico
  const getLinkedProducts = (fieldId: string) => {
    return products.filter((p) =>
      (p.customFieldValues || []).some(
        (v: any) => v.fieldId === fieldId && v.value && v.value.trim() !== ""
      )
    );
  };

  // Manejo de opciones en el modal principal (convertimos entre string con comas y array visual)
  const modalOptionsList: string[] = useMemo(() => {
    if (Array.isArray(fieldForm.optionsList)) return fieldForm.optionsList;
    if (typeof fieldForm.options === "string") {
      return fieldForm.options
        .split(",")
        .map((o: string) => o.trim())
        .filter(Boolean);
    }
    return [];
  }, [fieldForm.options, fieldForm.optionsList]);

  const syncModalOptions = (nextList: string[]) => {
    onChangeFieldForm({
      ...fieldForm,
      optionsList: nextList,
      options: nextList.join(", "),
    });
  };

  const handleOpenCreate = () => {
    onCancelEdit();
    onChangeFieldForm({
      name: "",
      type: "SELECT",
      options: "",
      optionsList: [""],
      required: false,
      showInStore: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (field: any) => {
    onEdit(field);
    const opts = Array.isArray(field.options) ? [...field.options] : [];
    onChangeFieldForm({
      name: field.name,
      type: field.type,
      options: opts.join(", "),
      optionsList: opts.length > 0 ? opts : [""],
      required: Boolean(field.required),
      showInStore: Boolean(field.showInStore),
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    onCancelEdit();
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(e);
    setIsModalOpen(false);
  };

  // Agregar una opción rápida desde el panel derecho o acordeón móvil
  const handleConfirmQuickOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickOptionField || !quickOptionText.trim()) return;
    const clean = quickOptionText.trim();
    const currentOpts: string[] = quickOptionField.options || [];

    if (
      currentOpts.some(
        (o) => getOptionLabel(o).toLowerCase() === clean.toLowerCase()
      )
    ) {
      setQuickOptionText("");
      setQuickOptionField(null);
      return;
    }

    const nextOptions = [...currentOpts, clean];
    if (onQuickUpdateOptions) {
      setSavingQuickOption(true);
      const ok = await onQuickUpdateOptions(quickOptionField, nextOptions);
      setSavingQuickOption(false);
      if (ok) {
        setQuickOptionText("");
        setQuickOptionField(null);
      }
    } else {
      handleOpenEdit({ ...quickOptionField, options: nextOptions });
      setQuickOptionText("");
      setQuickOptionField(null);
    }
  };

  const handleToggleSingleOption = async (field: any, targetRaw: string) => {
    if (!isOptionDisabled(targetRaw)) {
      setOptionToDeactivate({
        field,
        rawOption: targetRaw,
        label: getOptionLabel(targetRaw),
      });
      return;
    }

    const currentOpts: string[] = field.options || [];
    const nextOptions = currentOpts.map((opt) =>
      opt === targetRaw ? enableOption(opt) : opt
    );
    if (onQuickUpdateOptions) {
      await onQuickUpdateOptions(field, nextOptions);
    } else {
      handleOpenEdit({ ...field, options: nextOptions });
    }
  };

  const handleConfirmDeactivateOption = async (
    duration: OptionDeactivateDuration
  ) => {
    if (!optionToDeactivate) return;
    const { field, rawOption } = optionToDeactivate;
    setOptionToDeactivate(null);

    const currentOpts: string[] = field.options || [];
    const nextOptions = currentOpts.map((opt) =>
      opt === rawOption ? disableOption(opt, duration) : opt
    );
    if (onQuickUpdateOptions) {
      await onQuickUpdateOptions(field, nextOptions);
    } else {
      handleOpenEdit({ ...field, options: nextOptions });
    }
  };

  const handleRemoveSingleOption = async (field: any, optionToRemove: string) => {
    const currentOpts: string[] = field.options || [];
    const nextOptions = currentOpts.filter((o) => o !== optionToRemove);
    if (nextOptions.length === 0) {
      // Si es la última opción, abrir modal de edición o eliminar campo
      handleOpenEdit(field);
      return;
    }
    if (onQuickUpdateOptions) {
      await onQuickUpdateOptions(field, nextOptions);
    } else {
      handleOpenEdit({ ...field, options: nextOptions });
    }
  };

  const renderFieldDetailContent = (field: any, isMobile = false) => {
    const linkedProducts = getLinkedProducts(field.id);
    const isSelect = field.type === "SELECT";
    const options: string[] = field.options || [];
    const typeInfo = TYPE_META[field.type] || TYPE_META.TEXT;
    const TypeIcon = typeInfo.icon;

    return (
      <div className="divide-y divide-slate-800/80">
        {/* Cabecera del panel derecho (en escritorio) */}
        {!isMobile && (
          <div className="p-5 md:p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="text-xl font-bold text-white truncate">
                {field.name}
              </h2>
              <button
                type="button"
                onClick={() => handleOpenEdit(field)}
                title="Editar grupo / campo"
                className="w-8 h-8 rounded-full bg-[#1a1e26] border border-slate-700 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 flex items-center justify-center shrink-0 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isSelect && (
                <button
                  type="button"
                  onClick={() => {
                    setQuickOptionField(field);
                    setQuickOptionText("");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500 hover:text-black transition"
                >
                  <Plus className="w-4 h-4" />
                  Agregar una opción
                </button>
              )}
              <button
                type="button"
                onClick={() => onDelete(field.id)}
                title="Eliminar campo"
                className="w-10 h-10 rounded-xl bg-[#1a1e26] border border-slate-800 text-red-400 hover:bg-red-500/10 hover:border-red-500/40 flex items-center justify-center transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Barra de productos vinculados y reglas activas */}
        <div className="px-5 py-3 bg-[#12151b] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400 min-w-0">
            <Link2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            {linkedProducts.length > 0 ? (
              <span className="truncate">
                Usado en:{" "}
                <strong className="text-slate-200 font-medium">
                  {linkedProducts
                    .slice(0, 3)
                    .map((p: any) => p.name)
                    .join(", ")}
                  {linkedProducts.length > 3
                    ? ` y ${linkedProducts.length - 3} más`
                    : ""}
                </strong>
              </span>
            ) : (
              <span>Sin productos vinculados todavía</span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-2.5 py-0.5 rounded-full font-semibold ${
                field.required
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {field.required ? "Obligatorio" : "Opcional"}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-semibold ${
                field.showInStore
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {field.showInStore ? "Visible en tienda" : "Solo interno"}
            </span>
          </div>
        </div>

        {/* Botón rápido de agregar opción en móvil */}
        {isMobile && (
          <div className="p-3 bg-[#12151b] flex items-center gap-2">
            {isSelect && (
              <button
                type="button"
                onClick={() => {
                  setQuickOptionField(field);
                  setQuickOptionText("");
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-xs hover:bg-emerald-500 hover:text-black transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar una opción
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(field.id)}
              className="px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold"
            >
              Eliminar
            </button>
          </div>
        )}

        {/* Contenido principal: Lista de opciones si es SELECT, o tarjeta informativa si es otro tipo */}
        {isSelect ? (
          options.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm text-slate-400">
                Este grupo todavía no tiene opciones cargadas.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuickOptionField(field);
                  setQuickOptionText("");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 text-black font-bold text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar primera opción
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {options.map((opt: string) => {
                const disabled = isOptionDisabled(opt);
                const label = getOptionLabel(opt);
                const inactiveLabel = disabled
                  ? formatOptionInactiveLabel(opt)
                  : null;

                return (
                  <div
                    key={opt}
                    className={`px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#1a1e26]/40 transition group ${
                      disabled ? "opacity-60" : ""
                    }`}
                  >
                    <div>
                      <p
                        className={`text-sm sm:text-base font-semibold ${
                          disabled ? "text-slate-400 line-through" : "text-white"
                        }`}
                      >
                        {label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {disabled
                          ? inactiveLabel
                            ? `No disponible · ${inactiveLabel}`
                            : "No disponible en tienda"
                          : "Opción disponible"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleSingleOption(field, opt)}
                        title={
                          disabled
                            ? `Activar "${label}"`
                            : `Desactivar "${label}"`
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                          disabled
                            ? "bg-slate-800 border border-slate-700 text-slate-400 hover:border-emerald-500/40 hover:text-emerald-400"
                            : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            disabled ? "bg-slate-500" : "bg-emerald-400"
                          }`}
                        />
                        {disabled ? "Inactiva" : "Activa"}
                      </button>

                      {options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSingleOption(field, opt)}
                          title={`Quitar "${label}"`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="p-6">
            <div className="bg-[#0f1115] border border-slate-800 rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <TypeIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">{typeInfo.label}</p>
                <p className="text-xs text-slate-400">{typeInfo.description}</p>
                <p className="text-xs text-slate-500 pt-1">
                  Este valor se completa individualmente dentro de cada producto al crearlo o editarlo.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* MODAL: Desactivar opción (3 opciones igual que en Productos) */}
      {optionToDeactivate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setOptionToDeactivate(null)}
        >
          <div
            className="w-full max-w-md bg-[#15181e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-white">
                Desactivar opción
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                ¿Por cuánto tiempo querés ocultar{" "}
                <span className="text-white font-medium">
                  {optionToDeactivate.label}
                </span>{" "}
                del grupo{" "}
                <span className="text-white font-medium">
                  {optionToDeactivate.field.name}
                </span>
                ?
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleConfirmDeactivateOption("30m")}
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1e26] border border-slate-800 hover:border-emerald-500/50 hover:bg-[#1f242e] transition group"
              >
                <p className="text-sm font-semibold text-white group-hover:text-emerald-400 transition">
                  ⏱ Desactivar por 30 minutos
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Se volverá a mostrar automáticamente pasados 30 minutos.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleConfirmDeactivateOption("today")}
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1e26] border border-slate-800 hover:border-emerald-500/50 hover:bg-[#1f242e] transition group"
              >
                <p className="text-sm font-semibold text-white group-hover:text-emerald-400 transition">
                  📅 Desactivar por hoy
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Permanecerá oculta hasta las 23:59 de hoy y volverá mañana.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleConfirmDeactivateOption("indefinite")}
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1e26] border border-slate-800 hover:border-amber-500/50 hover:bg-[#1f242e] transition group"
              >
                <p className="text-sm font-semibold text-white group-hover:text-amber-400 transition">
                  ⏸ Desactivar hasta que la vuelva a activar
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  No se mostrará en la tienda hasta que la actives manualmente.
                </p>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setOptionToDeactivate(null)}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: Agregar / Editar grupo de opciones (estilo captura 2)        */}
      {/* ===================================================================== */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-lg bg-[#15181e] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white leading-tight">
                  {editingFieldId
                    ? "Editar grupo de opciones"
                    : "Agregar un grupo de opciones"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Configurá el nombre, las reglas y las opciones disponibles.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-white p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario scrolleable */}
            <form
              onSubmit={handleModalSubmit}
              className="p-6 overflow-y-auto space-y-6"
            >
              {/* Nombre del grupo */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nombre del grupo de opciones{" "}
                  <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  placeholder="Ej: Sabores, Salsas, Talle, Color..."
                  value={fieldForm.name}
                  onChange={(e) =>
                    onChangeFieldForm({ ...fieldForm, name: e.target.value })
                  }
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Tipo de campo */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tipo de campo
                </label>
                <select
                  value={fieldForm.type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    onChangeFieldForm({
                      ...fieldForm,
                      type: nextType,
                      optionsList:
                        nextType === "SELECT" && modalOptionsList.length === 0
                          ? [""]
                          : modalOptionsList,
                    });
                  }}
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition"
                >
                  <option value="SELECT">Selección múltiple (Opcionales)</option>
                  <option value="TEXT">Texto libre</option>
                  <option value="NUMBER">Número</option>
                  <option value="DATE">Fecha</option>
                  <option value="CHECKBOX">Casilla Sí / No</option>
                </select>
              </div>

              {/* Reglas (con toggles tipo PedidosYa Partner) */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-white">Reglas</h4>

                <div className="bg-[#0f1115] border border-slate-800 rounded-xl divide-y divide-slate-800">
                  {/* Regla 1: Obligatorio */}
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        Este campo o grupo es obligatorio
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Los productos deberán tener al menos una opción o valor asignado.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(fieldForm.required)}
                      onClick={() =>
                        onChangeFieldForm({
                          ...fieldForm,
                          required: !fieldForm.required,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        fieldForm.required ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          fieldForm.required ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Regla 2: Visible en tienda */}
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        Mostrar en la tienda pública
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Los clientes podrán ver estas opciones en el catálogo online.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(fieldForm.showInStore)}
                      onClick={() =>
                        onChangeFieldForm({
                          ...fieldForm,
                          showInStore: !fieldForm.showInStore,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        fieldForm.showInStore ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          fieldForm.showInStore
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Opcionales (solo si es SELECT) */}
              {fieldForm.type === "SELECT" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">
                      Opcionales{" "}
                      <span className="text-slate-400 font-normal">
                        ({modalOptionsList.filter(Boolean).length})
                      </span>
                    </h4>
                  </div>

                  <div className="space-y-2">
                    {(modalOptionsList.length > 0 ? modalOptionsList : [""]).map(
                      (opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={50}
                            placeholder={`Opción ${idx + 1} (ej: Frutilla, Flan, Dulce de leche...)`}
                            value={opt}
                            onChange={(e) => {
                              const copy = [
                                ...(modalOptionsList.length > 0
                                  ? modalOptionsList
                                  : [""]),
                              ];
                              copy[idx] = e.target.value;
                              syncModalOptions(copy);
                            }}
                            className="flex-1 bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-emerald-500 transition"
                          />
                          {(modalOptionsList.length > 1 || opt !== "") && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = modalOptionsList.filter(
                                  (_, i) => i !== idx
                                );
                                syncModalOptions(next.length > 0 ? next : [""]);
                              }}
                              className="p-2.5 rounded-xl bg-[#0f1115] border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => syncModalOptions([...modalOptionsList, ""])}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1a1e26] border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500/10 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar una opción
                  </button>
                </div>
              )}

              {/* Footer Confirmar */}
              <div className="pt-2 border-t border-slate-800 flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-3 rounded-xl font-bold text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingField || !fieldForm.name.trim()}
                  className="flex-1 py-3 rounded-xl font-bold text-sm bg-emerald-500 text-black hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 transition"
                >
                  {savingField ? "Guardando..." : "Confirmar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: Agregar una opción rápida al grupo seleccionado              */}
      {/* ===================================================================== */}
      {quickOptionField && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setQuickOptionField(null)}
        >
          <form
            onSubmit={handleConfirmQuickOption}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#15181e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-white">
                Agregar opción en &ldquo;{quickOptionField.name}&rdquo;
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Se sumará inmediatamente a las opciones disponibles de este grupo.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Nombre de la opción
              </label>
              <input
                type="text"
                required
                autoFocus
                maxLength={50}
                placeholder="Ej: Banana split, Salsa barbacoa, XL..."
                value={quickOptionText}
                onChange={(e) => setQuickOptionText(e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setQuickOptionField(null)}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingQuickOption || !quickOptionText.trim()}
                className="px-5 py-2 text-sm font-bold text-black bg-emerald-500 rounded-lg hover:bg-emerald-400 disabled:opacity-50 transition"
              >
                {savingQuickOption ? "Agregando..." : "Confirmar"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* BARRA DE BÚSQUEDA                                                     */}
      {/* ===================================================================== */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar grupo u opción..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#15181e] border border-slate-800 rounded-full pl-11 pr-4 py-2.5 text-white text-sm outline-none focus:border-emerald-500 transition"
        />
      </div>

      {/* ===================================================================== */}
      {/* VISTA MÓVIL (< lg): Acordeón vertical de grupos de opciones           */}
      {/* ===================================================================== */}
      <div className="lg:hidden space-y-3">
        <button
          type="button"
          onClick={handleOpenCreate}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#15181e] border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500/10 transition"
        >
          <Plus className="w-4 h-4" />
          Agregar un grupo de opciones
        </button>

        {filteredFields.length === 0 ? (
          <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-white">
              {searchQuery
                ? "No se encontraron resultados"
                : "No tenés grupos ni campos creados"}
            </p>
            <p className="text-xs text-slate-400">
              Creá grupos como &ldquo;Sabores&rdquo;, &ldquo;Salsas&rdquo; o &ldquo;Talle&rdquo; para tus productos.
            </p>
          </div>
        ) : (
          filteredFields.map((field: any) => {
            const isOpen =
              mobileExpandedId === field.id || searchQuery.trim() !== "";
            const isSelect = field.type === "SELECT";
            const count = (field.options || []).length;

            return (
              <div
                key={field.id}
                className={`bg-[#15181e] border rounded-2xl overflow-hidden transition ${
                  isOpen ? "border-emerald-500/50" : "border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between p-4 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpandedId((prev) =>
                        prev === field.id ? null : field.id
                      )
                    }
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-base font-bold text-white truncate">
                        {field.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {isSelect
                          ? `${count} ${count === 1 ? "Opcional" : "Opcionales"}`
                          : TYPE_META[field.type]?.label || field.type}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(field)}
                    title="Editar grupo"
                    className="w-8 h-8 rounded-full bg-[#1a1e26] border border-slate-700 text-slate-300 hover:text-emerald-400 flex items-center justify-center shrink-0 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-800/80">
                    {renderFieldDetailContent(field, true)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ===================================================================== */}
      {/* VISTA ESCRITORIO (lg+): Maestro-Detalle 2 columnas                    */}
      {/* ===================================================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-start">
        {/* COLUMNA IZQUIERDA: GRUPOS / CAMPOS */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-2.5">
          <button
            type="button"
            onClick={handleOpenCreate}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#15181e] border border-emerald-500/40 text-emerald-400 font-semibold text-sm hover:bg-emerald-500/10 hover:border-emerald-500 transition"
          >
            <Plus className="w-4 h-4" />
            Agregar un grupo de opciones
          </button>

          {filteredFields.map((field: any) => {
            const isSelected = selectedField?.id === field.id;
            const isSelect = field.type === "SELECT";
            const count = (field.options || []).length;

            return (
              <button
                key={field.id}
                type="button"
                onClick={() => setSelectedFieldId(field.id)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition ${
                  isSelected
                    ? "bg-[#15181e] border-emerald-500 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]"
                    : "bg-[#15181e] border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p
                    className={`text-sm font-bold truncate ${
                      isSelected ? "text-emerald-400" : "text-white"
                    }`}
                  >
                    {field.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isSelect
                      ? `${count} ${count === 1 ? "Opcional" : "Opcionales"}`
                      : TYPE_META[field.type]?.label || field.type}
                  </p>
                </div>

                <ChevronRight
                  className={`w-4 h-4 shrink-0 ${
                    isSelected ? "text-emerald-400" : "text-slate-500"
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* PANEL DERECHO: DETALLE DEL GRUPO SELECCIONADO */}
        <section className="lg:col-span-8 xl:col-span-9 bg-[#15181e] border border-slate-800 rounded-2xl overflow-hidden">
          {!selectedField ? (
            <div className="p-14 text-center space-y-3">
              <h3 className="text-lg font-bold text-white">
                {searchQuery
                  ? "No se encontraron coincidencias"
                  : "Todavía no tenés grupos de opciones"}
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Creá grupos como &ldquo;Sabores&rdquo;, &ldquo;Salsas&rdquo; o &ldquo;Talle&rdquo; para personalizar tus productos y mostrarlos en la tienda.
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-sm hover:bg-emerald-400 transition"
                >
                  <Plus className="w-4 h-4" />
                  Agregar primer grupo
                </button>
              )}
            </div>
          ) : (
            renderFieldDetailContent(selectedField, false)
          )}
        </section>
      </div>
    </div>
  );
}