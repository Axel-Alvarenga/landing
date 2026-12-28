"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import type { Store } from "@/lib/store/types";

interface StoreNavbarProps {
  store: Store;
  isLightTheme: boolean;
  navClass: string;
  themeAccent?: string;
  themeButtonRadius?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
  onOpenCart: () => void;
}

export function StoreNavbar({
  store,
  isLightTheme,
  navClass,
  themeAccent = "text-emerald-400",
  themeButtonRadius = "rounded-full",
  searchQuery,
  onSearchChange,
  totalItems,
  onOpenCart,
}: StoreNavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const borderClass = isLightTheme ? "border-black/10" : "border-white/10";
  const accentBg = themeAccent.replace(/^text-/, "bg-");

  return (
    <nav
      className={`w-full ${navClass} backdrop-blur-md border-b ${borderClass} sticky top-0 z-40 transition-shadow duration-300 ${
        scrolled
          ? isLightTheme
            ? "shadow-sm"
            : "shadow-lg shadow-black/30"
          : ""
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3 md:gap-5">
        {/* Marca */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          {store.logoUrl && (
            <img
              src={store.logoUrl}
              alt={store.name}
              className={`w-9 h-9 md:w-10 md:h-10 rounded-full object-cover shadow-sm border ${
                isLightTheme ? "border-black/10 bg-white" : "border-white/15 bg-white/90"
              }`}
            />
          )}
          <span className="font-bold text-base md:text-lg tracking-tight truncate max-w-[140px] sm:max-w-[220px] md:max-w-none">
            {store.name}
          </span>
        </div>

        {/* Buscador desktop */}
        <div className="hidden md:flex flex-1 max-w-md mx-auto relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar productos..."
            className={`w-full pl-10 pr-9 py-2 rounded-full text-sm outline-none border transition-all ${
              isLightTheme
                ? "bg-black/[0.04] border-black/10 focus:bg-white focus:border-black/30 placeholder-black/45"
                : "bg-white/[0.08] border-white/10 focus:bg-white/[0.14] focus:border-white/30 placeholder-white/45"
            }`}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Limpiar búsqueda"
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full transition ${
                isLightTheme
                  ? "hover:bg-black/10 text-black/60"
                  : "hover:bg-white/15 text-white/70"
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-2 md:gap-3 text-sm font-medium shrink-0">
          {store.whatsapp && (
            <a
              href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className={`hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 ${themeButtonRadius} border text-xs font-semibold transition ${
                isLightTheme
                  ? "border-black/15 hover:bg-black/5"
                  : "border-white/20 hover:bg-white/10"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Contacto
            </a>
          )}

          <motion.button
            type="button"
            onClick={onOpenCart}
            whileTap={{ scale: 0.95 }}
            className={`relative px-3.5 md:px-4 py-2 ${themeButtonRadius} font-bold text-xs md:text-sm inline-flex items-center gap-2 transition hover:opacity-90 cursor-pointer ${
              isLightTheme ? "bg-black text-white" : "bg-white text-black"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Carrito</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={totalItems}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 24 }}
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center ${
                  totalItems > 0
                    ? `${accentBg} ${
                        themeAccent.includes("yellow") ||
                        themeAccent.includes("amber") ||
                        themeAccent.includes("lime") ||
                        themeAccent.includes("cyan") ||
                        themeAccent.includes("emerald") ||
                        themeAccent.includes("green")
                          ? "text-black"
                          : "text-white"
                      }`
                    : isLightTheme
                    ? "bg-white/20 text-white"
                    : "bg-black/10 text-black"
                }`}
              >
                {totalItems}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </nav>
  );
}
