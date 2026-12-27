"use client";

import { Fragment, useState, useMemo, useRef, useEffect } from "react";
import {
  Pencil,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  ImageOff,
  SlidersHorizontal,
  MoreVertical,
  X,
} from "lucide-react";

type DeactivateDuration = "30m" | "today" | "indefinite";

interface ProductsSectionProps {
  products: any[];
  customFields: any[];
  onAdd: (defaultCategory?: string) => void;
  onEdit: (product: any) => void;
  onDelete: (id: string) => void;
  onUpdateStock: (id: string, delta: number) => void;
  isUpdatingStock: string | null;
  onToggleStatus: (
    id: string,
    nextStatus: boolean,
    duration?: DeactivateDuration
  ) => void;
  isTogglingStatus: string | null;
  onRenameCategory: (oldCategory: string, newCategory: string) => Promise<boolean>;
  isRenamingCategory: boolean;
  onImportCSV: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isImporting: boolean;
}

const ALL_CATEGORIES_KEY = "__ALL__";

export function ProductsSection({
  products,
  customFields,
  onAdd,
  onEdit,
  onDelete,
  onUpdateStock,
  isUpdatingStock,
  onToggleStatus,
  isTogglingStatus,
  onRenameCategory,
  isRenamingCategory,
  onImportCSV,
  isImporting,
}: ProductsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES_KEY);
  const [mobileExpandedCategory, setMobileExpandedCategory] = useState<string | null>(null);
  const [localCategories, setLocalCategories] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyInactiveFilter, setOnlyInactiveFilter] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Modales
  const [productToDeactivate, setProductToDeactivate] = useState<any | null>(null);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [renameTargetCategory, setRenameTargetCategory] = useState<string | null>(null);
  const [renameCategoryValue, setRenameCategoryValue] = useState("");

  const itemsPerPage = 10;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isProductCurrentlyActive = (product: any) => {
    if (product.isActive !== false) return true;
    if (product.inactiveUntil) {
      return new Date(product.inactiveUntil).getTime() <= Date.now();
    }
    return false;
  };

  const categoriesSummary = useMemo(() => {
    const map = new Map<string, { name: string; total: number; inactive: number }>();

    for (const p of products) {
      const catName = (p.category || "General").trim() || "General";
      const entry = map.get(catName) || { name: catName, total: 0, inactive: 0 };
      entry.total += 1;
      if (!isProductCurrentlyActive(p)) {
        entry.inactive += 1;
      }
      map.set(catName, entry);
    }

    for (const localCat of localCategories) {
      const clean = localCat.trim();
      if (clean && !map.has(clean)) {
        map.set(clean, { name: clean, total: 0, inactive: 0 });
      }
    }

    return Array.from(map.values());
  }, [products, localCategories]);

  useEffect(() => {
    if (
      selectedCategory !== ALL_CATEGORIES_KEY &&
      !categoriesSummary.some((c) => c.name === selectedCategory)
    ) {
      setSelectedCategory(ALL_CATEGORIES_KEY);
    }
  }, [categoriesSummary, selectedCategory]);

  const totalInactiveAll = useMemo(
    () => products.filter((p) => !isProductCurrentlyActive(p)).length,
    [products]
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const isSearching = normalizedSearch.length > 0;

  // Todos los productos que coinciden con búsqueda y filtro de estado (en todas las categorías)
  const matchingProductsAll = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !normalizedSearch ||
        (p.name || "").toLowerCase().includes(normalizedSearch) ||
        (p.category || "").toLowerCase().includes(normalizedSearch);
      const matchesStatus = !onlyInactiveFilter || !isProductCurrentlyActive(p);
      return matchesSearch && matchesStatus;
    });
  }, [products, normalizedSearch, onlyInactiveFilter]);

  const matchCountByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of matchingProductsAll) {
      const catName = (p.category || "General").trim() || "General";
      map.set(catName, (map.get(catName) || 0) + 1);
    }
    return map;
  }, [matchingProductsAll]);

  const highlightMatch = (text: string) => {
    if (!normalizedSearch) return text;
    const escaped = normalizedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "ig");
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === normalizedSearch ? (
        <mark
          key={idx}
          className="bg-amber-300 text-black rounded px-0.5 font-bold"
        >
          {part}
        </mark>
      ) : (
        <Fragment key={idx}>{part}</Fragment>
      )
    );
  };

  // Productos filtrados para escritorio
  const filteredProducts = useMemo(() => {
    return matchingProductsAll.filter((p) => {
      const catName = (p.category || "General").trim() || "General";
      return (
        selectedCategory === ALL_CATEGORIES_KEY || catName === selectedCategory
      );
    });
  }, [matchingProductsAll, selectedCategory]);

  // Si hay búsqueda activa y la categoría elegida no tiene coincidencias,
  // saltar automáticamente a la primera categoría que sí tenga resultados.
  useEffect(() => {
    if (!isSearching) return;
    if (selectedCategory === ALL_CATEGORIES_KEY) return;
    if ((matchCountByCategory.get(selectedCategory) || 0) > 0) return;

    const firstMatching = categoriesSummary.find(
      (c) => (matchCountByCategory.get(c.name) || 0) > 0
    );
    if (firstMatching) {
      setSelectedCategory(firstMatching.name);
      setCurrentPage(1);
    }
  }, [isSearching, selectedCategory, matchCountByCategory, categoriesSummary]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleSelectCategory = (catKey: string) => {
    setSelectedCategory(catKey);
    setCurrentPage(1);
    setExpandedId(null);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const getFieldValue = (product: any, fieldId: string) => {
    const match = (product.customFieldValues || []).find(
      (v: any) => v.fieldId === fieldId
    );
    return match?.value ?? "";
  };

  const formatFieldValue = (field: any, value: string) => {
    if (!value) return "—";
    if (field.type === "CHECKBOX") return value === "true" ? "Sí" : "No";
    if (field.type === "DATE") {
      const d = new Date(value);
      return Number.isNaN(d.getTime())
        ? value
        : d.toLocaleDateString("es-PY");
    }
    return value;
  };

  const formatInactiveLabel = (product: any) => {
    if (!product.inactiveUntil) return null;
    const until = new Date(product.inactiveUntil);
    if (Number.isNaN(until.getTime()) || until.getTime() <= Date.now()) {
      return null;
    }
    const timeStr = until.toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `Vuelve ${timeStr}`;
  };

  const formatPricePYG = (price: number) => {
    return `${Number(price || 0).toLocaleString("es-PY")} PYG`;
  };

  const handleConfirmDeactivate = (duration: DeactivateDuration) => {
    if (!productToDeactivate) return;
    const targetId = productToDeactivate.id;
    setProductToDeactivate(null);
    onToggleStatus(targetId, false, duration);
  };

  const handleCreateLocalCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;

    setLocalCategories((prev) =>
      prev.includes(clean) ? prev : [...prev, clean]
    );
    setSelectedCategory(clean);
    setMobileExpandedCategory(clean);
    setNewCategoryName("");
    setIsNewCategoryModalOpen(false);
    setCurrentPage(1);
  };

  const openRenameForCategory = (categoryName: string) => {
    if (!categoryName || categoryName === ALL_CATEGORIES_KEY) return;
    setRenameTargetCategory(categoryName);
    setRenameCategoryValue(categoryName);
  };

  const handleConfirmRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTargetCategory) return;
    const oldName = renameTargetCategory;
    const nextName = renameCategoryValue.trim();
    if (!nextName) return;

    const currentCatInfo = categoriesSummary.find((c) => c.name === oldName);
    if (currentCatInfo && currentCatInfo.total === 0) {
      setLocalCategories((prev) =>
        prev.map((c) => (c === oldName ? nextName : c))
      );
      if (selectedCategory === oldName) setSelectedCategory(nextName);
      if (mobileExpandedCategory === oldName) setMobileExpandedCategory(nextName);
      setRenameTargetCategory(null);
      return;
    }

    const ok = await onRenameCategory(oldName, nextName);
    if (ok) {
      setLocalCategories((prev) =>
        prev.map((c) => (c === oldName ? nextName : c))
      );
      if (selectedCategory === oldName) setSelectedCategory(nextName);
      if (mobileExpandedCategory === oldName) setMobileExpandedCategory(nextName);
      setRenameTargetCategory(null);
    }
  };

  const handleDownloadTemplate = () => {
    const baseColumns = ["nombre", "precio", "stock", "categoria"];
    const customColumns = customFields.map((f) => f.name.toLowerCase());
    const headers = [...baseColumns, ...customColumns].join(",");
    const exampleValues = [
      "Tallarín con carne + jugo",
      "20000",
      "10",
      "Menu del dia",
      ...customColumns.map(() => "Ejemplo"),
    ].join(",");

    const csvContent = `${headers}\n${exampleValues}`;
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "plantilla-productos-arae.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeCategoryTitle =
    selectedCategory === ALL_CATEGORIES_KEY
      ? "Todos los productos"
      : selectedCategory;

  // Renderizado reutilizable de cada tarjeta de producto (usado en móvil y desktop)
  const renderProductRow = (p: any, showCategoryBadge = false) => {
    const isExpanded = expandedId === p.id;
    const filledCustomFields = (p.customFieldValues || []).filter(
      (v: any) => v.value && v.value.trim() !== ""
    );
    const hasCustomFields =
      customFields.length > 0 && filledCustomFields.length > 0;
    const isUpdatingThis = isUpdatingStock === p.id;
    const isTogglingThis = isTogglingStatus === p.id;
    const isActive = isProductCurrentlyActive(p);
    const inactiveLabel = !isActive ? formatInactiveLabel(p) : null;

    return (
      <div
        key={p.id}
        className={`p-4 md:p-5 hover:bg-[#1a1e26]/40 transition ${
          !isActive ? "opacity-65" : ""
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Izquierda: Miniatura + Info + Opciones */}
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#0f1115] border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
              {p.imageUrl ? (
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageOff className="w-5 h-5 text-slate-600" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-white text-sm sm:text-base leading-snug">
                    {highlightMatch(p.name || "")}
                  </h3>
                  {showCategoryBadge && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {p.category || "General"}
                    </span>
                  )}
                </div>

                {/* Stock inline */}
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-slate-400">Stock:</span>
                  <button
                    type="button"
                    onClick={() => onUpdateStock(p.id, -1)}
                    disabled={p.stock <= 0 || isUpdatingThis}
                    className="w-5 h-5 rounded bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 disabled:opacity-40 text-xs font-bold transition"
                  >
                    -
                  </button>
                  <span
                    className={`text-xs font-semibold min-w-[20px] text-center ${
                      isUpdatingThis
                        ? "text-slate-500 animate-pulse"
                        : "text-slate-200"
                    }`}
                  >
                    {p.stock}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateStock(p.id, 1)}
                    disabled={isUpdatingThis}
                    className="w-5 h-5 rounded bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 disabled:opacity-40 text-xs font-bold transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Píldora "Ver opciones" */}
              <div>
                {hasCustomFields ? (
                  <button
                    type="button"
                    onClick={() => toggleExpand(p.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a1e26] border border-slate-700 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-400 transition"
                  >
                    {isExpanded ? "Ocultar opciones" : "Ver opciones"}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Sin opciones</span>
                )}
              </div>
            </div>
          </div>

          {/* Derecha: Switch arriba + Acciones y Precio abajo */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
            <div className="flex items-center gap-2">
              {inactiveLabel && (
                <span className="text-[11px] text-amber-400/90 font-medium">
                  {inactiveLabel}
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                disabled={isTogglingThis}
                onClick={() => {
                  if (isActive) {
                    setProductToDeactivate(p);
                  } else {
                    onToggleStatus(p.id, true);
                  }
                }}
                title={
                  isActive
                    ? "Activo en tienda (clic para desactivar)"
                    : "Inactivo en tienda (clic para activar)"
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${
                  isActive ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    isActive ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(p)}
                className="px-2.5 py-1 rounded-full border border-blue-400/40 text-blue-400 hover:bg-blue-400/10 text-xs font-semibold transition"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(p.id)}
                className="px-2.5 py-1 rounded-full border border-red-400/40 text-red-400 hover:bg-red-400/10 text-xs font-semibold transition"
              >
                Borrar
              </button>
              <span className="text-sm md:text-base font-bold text-slate-100 pl-1">
                {formatPricePYG(p.price)}
              </span>
            </div>
          </div>
        </div>

        {/* Panel desplegable de campos personalizados */}
        {isExpanded && hasCustomFields && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {customFields.map((field) => (
              <div
                key={field.id}
                className="bg-[#0f1115] border border-slate-800 rounded-lg p-2.5"
              >
                <p className="text-[10px] uppercase tracking-wide text-slate-500 font-bold">
                  {field.name}
                </p>
                <p className="text-xs text-slate-200 mt-0.5 break-words">
                  {formatFieldValue(field, getFieldValue(p, field.id))}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept=".csv"
        ref={fileInputRef}
        onChange={onImportCSV}
        className="hidden"
      />

      {/* Modal 1: Desactivar producto (3 opciones) */}
      {productToDeactivate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setProductToDeactivate(null)}
        >
          <div
            className="w-full max-w-md bg-[#15181e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-white">
                Desactivar producto
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                ¿Por cuánto tiempo querés ocultar{" "}
                <span className="text-white font-medium">
                  {productToDeactivate.name}
                </span>{" "}
                de tu tienda?
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleConfirmDeactivate("30m")}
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
                onClick={() => handleConfirmDeactivate("today")}
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1e26] border border-slate-800 hover:border-emerald-500/50 hover:bg-[#1f242e] transition group"
              >
                <p className="text-sm font-semibold text-white group-hover:text-emerald-400 transition">
                  📅 Desactivar por hoy
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Permanecerá oculto hasta las 23:59 de hoy y volverá mañana.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleConfirmDeactivate("indefinite")}
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1e26] border border-slate-800 hover:border-amber-500/50 hover:bg-[#1f242e] transition group"
              >
                <p className="text-sm font-semibold text-white group-hover:text-amber-400 transition">
                  ⏸ Desactivar hasta que lo vuelva a activar
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  No se mostrará en la tienda hasta que lo actives manualmente.
                </p>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setProductToDeactivate(null)}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Agregar nueva categoría */}
      {isNewCategoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setIsNewCategoryModalOpen(false)}
        >
          <form
            onSubmit={handleCreateLocalCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#15181e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-white">Nueva categoría</h3>
              <p className="text-xs text-slate-400 mt-1">
                Creá la sección para empezar a agregar productos dentro de ella.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Nombre de la categoría
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Ej: Menu del dia, Minutas, Bebidas..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewCategoryModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-bold text-black bg-emerald-500 rounded-lg hover:bg-emerald-400 transition"
              >
                Crear categoría
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Renombrar categoría */}
      {renameTargetCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setRenameTargetCategory(null)}
        >
          <form
            onSubmit={handleConfirmRename}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#15181e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-white">
                Renombrar categoría
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Se actualizará el nombre en todos los productos de esta categoría.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Nuevo nombre
              </label>
              <input
                type="text"
                required
                autoFocus
                value={renameCategoryValue}
                onChange={(e) => setRenameCategoryValue(e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenameTargetCategory(null)}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isRenamingCategory}
                className="px-5 py-2 text-sm font-bold text-black bg-emerald-500 rounded-lg hover:bg-emerald-400 disabled:opacity-50 transition"
              >
                {isRenamingCategory ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BARRA SUPERIOR: Buscador + Filtro + Menú CSV */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar en todos los productos..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full bg-[#15181e] border border-slate-800 rounded-full pl-10 pr-9 py-2.5 text-white text-sm outline-none focus:border-emerald-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              title="Limpiar búsqueda"
              className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Botón de filtro: Solo inactivos */}
        <button
          type="button"
          onClick={() => {
            setOnlyInactiveFilter((prev) => !prev);
            setCurrentPage(1);
          }}
          title={
            onlyInactiveFilter
              ? "Mostrando solo desactivados (clic para ver todos)"
              : "Filtrar solo desactivados"
          }
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition ${
            onlyInactiveFilter
              ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
              : "bg-[#15181e] border-slate-800 text-slate-300 hover:border-slate-700"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        {/* Menú de acciones extra en móvil (CSV / plantilla) */}
        <div className="relative lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="w-10 h-10 rounded-full bg-[#15181e] border border-slate-800 text-slate-300 flex items-center justify-center shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {mobileMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-48 bg-[#15181e] border border-slate-800 rounded-xl shadow-2xl py-1.5 z-30"
              onMouseLeave={() => setMobileMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  fileInputRef.current?.click();
                }}
                disabled={isImporting}
                className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-[#1a1e26]"
              >
                {isImporting ? "Importando..." : "⬆ Importar CSV"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleDownloadTemplate();
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-400 hover:bg-[#1a1e26]"
              >
                Descargar plantilla CSV
              </button>
            </div>
          )}
        </div>

        {/* Botones CSV visibles directo en escritorio */}
        <div className="hidden lg:flex items-center gap-3 pl-1">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="text-xs font-medium text-slate-400 hover:text-white underline transition"
          >
            Descargar plantilla
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="bg-[#15181e] border border-slate-800 text-slate-200 px-3.5 py-2 rounded-xl font-semibold text-xs hover:bg-[#1a1e26] disabled:opacity-50 transition"
          >
            {isImporting ? "Importando..." : "⬆ Importar CSV"}
          </button>
        </div>
      </div>

      {onlyInactiveFilter && (
        <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2 text-xs text-amber-300">
          <span>Mostrando únicamente productos desactivados</span>
          <button
            type="button"
            onClick={() => setOnlyInactiveFilter(false)}
            className="underline font-semibold"
          >
            Quitar filtro
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISTA MÓVIL (< lg): Acordeón vertical de categorías como en captura   */}
      {/* ===================================================================== */}
      <div className="lg:hidden space-y-3">
        <button
          type="button"
          onClick={() => setIsNewCategoryModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#15181e] border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500/10 transition"
        >
          <Plus className="w-4 h-4" />
          Agregar una categoría
        </button>

        {categoriesSummary.length === 0 ? (
          <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-400">
              Todavía no tenés categorías ni productos creados.
            </p>
            <button
              type="button"
              onClick={() => onAdd("")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 text-black font-bold text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar primer producto
            </button>
          </div>
        ) : (
          categoriesSummary.map((cat) => {
            const catProducts = products.filter((p) => {
              const pCat = (p.category || "General").trim() || "General";
              const matchesCat = pCat === cat.name;
              const matchesSearch = p.name
                .toLowerCase()
                .includes(searchQuery.toLowerCase());
              const matchesStatus =
                !onlyInactiveFilter || !isProductCurrentlyActive(p);
              return matchesCat && matchesSearch && matchesStatus;
            });

            // Si hay búsqueda o filtro activo, ocultar categorías sin coincidencias
            if ((searchQuery.trim() !== "" || onlyInactiveFilter) && catProducts.length === 0) {
              return null;
            }

            const isOpen =
              mobileExpandedCategory === cat.name ||
              searchQuery.trim() !== "" ||
              onlyInactiveFilter;

            return (
              <div
                key={cat.name}
                className={`bg-[#15181e] border rounded-2xl overflow-hidden transition ${
                  isOpen ? "border-emerald-500/50" : "border-slate-800"
                }`}
              >
                {/* Cabecera de la tarjeta de categoría en móvil */}
                <div className="flex items-center justify-between p-4 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpandedCategory((prev) =>
                        prev === cat.name ? null : cat.name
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
                        {cat.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {cat.total} {cat.total === 1 ? "Producto" : "Productos"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {cat.inactive > 0 && (
                      <span className="w-6 h-6 rounded-full bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center">
                        {cat.inactive}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openRenameForCategory(cat.name)}
                      title="Renombrar categoría"
                      className="w-8 h-8 rounded-full bg-[#1a1e26] border border-slate-700 text-slate-300 hover:text-emerald-400 flex items-center justify-center transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Contenido desplegado de la categoría en móvil */}
                {isOpen && (
                  <div className="border-t border-slate-800/80 bg-[#12151b]">
                    <div className="p-3 border-b border-slate-800/60 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onAdd(cat.name)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-xs hover:bg-emerald-500 hover:text-black transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Agregar un producto en {cat.name}
                      </button>
                    </div>

                    {catProducts.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-500">
                        Sin productos en esta categoría todavía.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-800/80">
                        {catProducts.map((p) => renderProductRow(p, false))}
                      </div>
                    )}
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
        {/* COLUMNA IZQUIERDA: CATEGORÍAS */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-2.5">
          <button
            type="button"
            onClick={() => setIsNewCategoryModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#15181e] border border-emerald-500/40 text-emerald-400 font-semibold text-sm hover:bg-emerald-500/10 hover:border-emerald-500 transition"
          >
            <Plus className="w-4 h-4" />
            Agregar una categoría
          </button>

          <button
            type="button"
            onClick={() => handleSelectCategory(ALL_CATEGORIES_KEY)}
            className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition ${
              selectedCategory === ALL_CATEGORIES_KEY
                ? "bg-[#15181e] border-emerald-500 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]"
                : "bg-[#15181e] border-slate-800 hover:border-slate-700"
            }`}
          >
            <div>
              <p
                className={`text-sm font-bold ${
                  selectedCategory === ALL_CATEGORIES_KEY
                    ? "text-emerald-400"
                    : "text-white"
                }`}
              >
                Todas las categorías ({isSearching ? matchingProductsAll.length : products.length})
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {isSearching
                  ? `${matchingProductsAll.length} ${
                      matchingProductsAll.length === 1 ? "coincidencia" : "coincidencias"
                    }`
                  : `${products.length} ${
                      products.length === 1 ? "Producto" : "Productos"
                    }`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {totalInactiveAll > 0 && (
                <span
                  title={`${totalInactiveAll} productos desactivados`}
                  className="w-6 h-6 rounded-full bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center"
                >
                  {totalInactiveAll}
                </span>
              )}
              <ChevronRight
                className={`w-4 h-4 ${
                  selectedCategory === ALL_CATEGORIES_KEY
                    ? "text-emerald-400"
                    : "text-slate-500"
                }`}
              />
            </div>
          </button>

          <div className="space-y-2.5">
            {categoriesSummary.map((cat) => {
              const matchCount = matchCountByCategory.get(cat.name) || 0;
              if (isSearching && matchCount === 0) return null;

              const isSelected = selectedCategory === cat.name;
              const displayedCount = isSearching ? matchCount : cat.total;

              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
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
                      {cat.name} ({displayedCount})
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isSearching
                        ? `${matchCount} ${matchCount === 1 ? "coincidencia" : "coincidencias"}`
                        : `${cat.total} ${cat.total === 1 ? "Producto" : "Productos"}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {cat.inactive > 0 && (
                      <span
                        title={`${cat.inactive} desactivados en esta categoría`}
                        className="w-6 h-6 rounded-full bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center"
                      >
                        {cat.inactive}
                      </span>
                    )}
                    <ChevronRight
                      className={`w-4 h-4 ${
                        isSelected ? "text-emerald-400" : "text-slate-500"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* PANEL DERECHO: PRODUCTOS DE LA CATEGORÍA SELECCIONADA */}
        <section className="lg:col-span-8 xl:col-span-9 bg-[#15181e] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 md:p-6 border-b border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white">
                {activeCategoryTitle}
              </h2>

              {selectedCategory !== ALL_CATEGORIES_KEY && (
                <button
                  type="button"
                  onClick={() => openRenameForCategory(selectedCategory)}
                  title="Renombrar categoría"
                  className="w-8 h-8 rounded-full bg-[#1a1e26] border border-slate-700 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 flex items-center justify-center transition"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onAdd(
                  selectedCategory === ALL_CATEGORIES_KEY
                    ? ""
                    : selectedCategory
                )
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500 hover:text-black transition"
            >
              <Plus className="w-4 h-4" />
              Agregar un producto
            </button>
          </div>

          {paginatedProducts.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-slate-400 text-sm">
                {searchQuery || onlyInactiveFilter
                  ? "No se encontraron productos con ese filtro."
                  : selectedCategory === ALL_CATEGORIES_KEY
                  ? "Todavía no tenés productos creados."
                  : `No hay productos en "${selectedCategory}" todavía.`}
              </p>
              {!searchQuery && !onlyInactiveFilter && (
                <button
                  type="button"
                  onClick={() =>
                    onAdd(
                      selectedCategory === ALL_CATEGORIES_KEY
                        ? ""
                        : selectedCategory
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar primer producto
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {paginatedProducts.map((p) =>
                renderProductRow(p, selectedCategory === ALL_CATEGORIES_KEY)
              )}
            </div>
          )}

          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-[#1a1e26]">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 disabled:opacity-50"
              >
                ← Anterior
              </button>
              <span className="text-xs text-slate-400">
                Página {currentPage} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 disabled:opacity-50"
              >
                Siguiente →
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}