"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { CustomField, Product } from "@/lib/store/types";
import { formatPrice } from "@/lib/store/format";
import { ProductCard } from "./ProductCard";

const GASTRONOMY_KEYWORDS = [
  "gastronomia",
  "gastronomía",
  "comida",
  "restaurante",
  "cafeteria",
  "cafetería",
  "fast food",
  "alimento",
  "bebida",
  "panaderia",
  "panadería",
  "pizzeria",
  "pizzería",
  "hamburgues",
  "heladeria",
  "heladería",
  "postre",
  "pasteleria",
  "pastelería",
  "rotiseria",
  "rotisería",
  "lanchonete",
  "bar",
  "menu",
  "menú",
];

function isGastronomyCategory(category?: string | null): boolean {
  if (!category) return false;
  const normalized = category.trim().toLowerCase();
  return GASTRONOMY_KEYWORDS.some((kw) => normalized.includes(kw));
}

interface ProductGridProps {
  products: Product[];
  filteredProducts: Product[];
  storeCustomFields: CustomField[];
  storeCategory?: string | null;
  isLightTheme: boolean;
  themeBg: string;
  themeCard: string;
  themeAccent: string;
  themeRadius?: string;
  themeCardStyle?: string;
  themeButtonRadius?: string;
  themeLayout?: "grid" | "menu";
  onProductClick: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  filteredProducts,
  storeCustomFields,
  storeCategory,
  isLightTheme,
  themeBg,
  themeCard,
  themeAccent,
  themeRadius,
  themeCardStyle,
  themeButtonRadius,
  themeLayout = "grid",
  onProductClick,
  onResetFilters,
}: ProductGridProps) {
  const isGastronomy = isGastronomyCategory(storeCategory);

  const groupedMenu = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const product of filteredProducts) {
      const cat = (product.category || "General").trim() || "General";
      const list = map.get(cat) || [];
      list.push(product);
      map.set(cat, list);
    }
    return Array.from(map.entries());
  }, [filteredProducts]);

  if (products.length === 0) {
    return (
      <div className="text-center py-20 opacity-60">
        <p className="text-xl">Próximamente habrá productos disponibles.</p>
      </div>
    );
  }

  if (filteredProducts.length === 0) {
    return (
      <div className="text-center py-20 opacity-60">
        <p className="text-xl">No se encontraron productos con esa búsqueda.</p>
        <button onClick={onResetFilters} className="mt-4 underline font-bold">
          Limpiar filtros
        </button>
      </div>
    );
  }

  if (themeLayout === "menu") {
    const dividerClass = isLightTheme ? "border-black/15" : "border-white/15";
    const sectionTitle = isGastronomy ? "Menú" : "Catálogo";
    const itemSingular = isGastronomy ? "plato" : "producto";
    const itemPlural = isGastronomy ? "platos" : "productos";

    return (
      <section className="space-y-10 pt-2">
        {/* Título principal estilo carta editorial */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="border-b pb-4 flex items-baseline justify-between gap-4 border-current/15"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-tight">
            {sectionTitle}
          </h2>
          <span className="text-xs font-mono uppercase tracking-widest opacity-60">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? itemSingular : itemPlural}
          </span>
        </motion.div>

        {/* Dos columnas de categorías estilo editorial */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {groupedMenu.map(([category, items], groupIdx) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.4,
                delay: Math.min(groupIdx * 0.06, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="space-y-1"
            >
              {/* Encabezado de categoría */}
              <div className={`pb-3 border-b ${dividerClass}`}>
                <h3 className="font-serif text-2xl md:text-[26px] font-normal tracking-tight">
                  {category}
                </h3>
                <p className="text-xs opacity-60 mt-1">
                  {items.length} {items.length === 1 ? "opción" : "opciones"}
                </p>
              </div>

              {/* Lista de ítems */}
              <div className={`divide-y ${dividerClass}`}>
                {items.map((p, idx) => {
                  const hasCustom =
                    storeCustomFields.length > 0 &&
                    (p.customFieldValues || []).some(
                      (v) => v.value && v.value.trim() !== ""
                    );

                  return (
                    <motion.button
                      key={p.id}
                      type="button"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min((idx % 6) * 0.04, 0.2),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ x: 4 }}
                      onClick={() => onProductClick(p)}
                      className="w-full py-5 text-left flex items-start gap-4 group cursor-pointer transition-colors"
                    >
                      {p.imageUrl && (
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-current/10">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="font-mono text-sm md:text-[15px] font-medium leading-snug group-hover:underline underline-offset-4">
                            {p.name}
                          </span>
                          <span
                            className={`font-mono text-sm md:text-[15px] font-semibold whitespace-nowrap shrink-0 ${themeAccent}`}
                          >
                            {formatPrice(p.price)}
                          </span>
                        </div>

                        <p className="text-xs opacity-65 mt-1.5 leading-relaxed">
                          {p.stock > 0
                            ? `Disponible · ${p.stock} ${
                                p.stock === 1 ? "unidad" : "unidades"
                              }`
                            : "Sin stock por el momento"}
                          {hasCustom ? " · Con opciones personalizables" : ""}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {filteredProducts.map((p, idx) => (
        <ProductCard
          key={p.id}
          index={idx}
          product={p}
          storeCustomFields={storeCustomFields}
          isLightTheme={isLightTheme}
          themeBg={themeBg}
          themeCard={themeCard}
          themeAccent={themeAccent}
          themeRadius={themeRadius}
          themeCardStyle={themeCardStyle}
          themeButtonRadius={themeButtonRadius}
          onClick={() => onProductClick(p)}
        />
      ))}
    </div>
  );
}
