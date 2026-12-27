"use client";

import { motion } from "framer-motion";
import type { CustomField, Product } from "@/lib/store/types";
import { formatPrice } from "@/lib/store/format";

interface ProductCardProps {
  product: Product;
  storeCustomFields: CustomField[];
  isLightTheme: boolean;
  themeBg: string;
  themeCard: string;
  themeAccent: string;
  themeRadius?: string;
  themeCardStyle?: string;
  themeButtonRadius?: string;
  onClick: () => void;
  index?: number;
}

export function ProductCard({
  product,
  isLightTheme,
  themeBg,
  themeCard,
  themeAccent,
  themeRadius = "rounded-2xl",
  themeCardStyle,
  themeButtonRadius = "rounded-lg",
  onClick,
  index = 0,
}: ProductCardProps) {
  const defaultBorder = isLightTheme ? "border border-black/5 shadow-sm" : "border border-white/5 shadow-sm";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.4,
        delay: Math.min((index % 4) * 0.05, 0.15),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`${themeCard} ${themeRadius} ${themeCardStyle || defaultBorder} overflow-hidden group flex flex-col cursor-pointer transition-shadow hover:shadow-xl`}
    >
      <div className="overflow-hidden relative">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-40 md:h-48 w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div
            className={`h-40 md:h-48 w-full ${themeBg} opacity-30 flex items-center justify-center`}
          >
            <span className="text-4xl">🛍️</span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 mb-1 block">
          {product.category || "General"}
        </span>

        <h3 className="font-bold text-sm md:text-base mb-1 leading-tight line-clamp-3 md:line-clamp-2">
          {product.name}
        </h3>

        <p className="text-xs opacity-70 mb-3">
          {product.stock > 0
            ? `${product.stock} disponibles`
            : "Sin stock"}
        </p>

        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`text-base sm:text-lg font-bold whitespace-nowrap ${themeAccent}`}
          >
            {formatPrice(product.price)}
          </span>

          <span
            className={`w-full sm:w-auto text-center px-3 py-2 ${themeButtonRadius} text-xs font-bold transition-transform group-hover:scale-[1.03] ${
              isLightTheme
                ? "bg-black text-white"
                : "bg-white text-black"
            }`}
          >
            Ver detalle
          </span>
        </div>
      </div>
    </motion.div>
  );
}
