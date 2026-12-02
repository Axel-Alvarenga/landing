"use client";

import { useState, useRef, useEffect } from "react";
import { CATEGORIES, type RegistroFormData } from "@/lib/registro/constants";

interface StepBusinessInfoProps {
  form: RegistroFormData;
  onChange: (patch: Partial<RegistroFormData>) => void;
}

export function StepBusinessInfo({ form, onChange }: StepBusinessInfoProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState(form.category);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCategories = CATEGORIES.filter((category) =>
    category.toLowerCase().includes(categorySearch.toLowerCase().trim())
  );

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-white">Datos de tu negocio</h1>
      <p className="text-slate-400">Empecemos con lo básico.</p>

      <input
        className="w-full bg-[#15181e] border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        placeholder="Nombre de tu tienda"
        value={form.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />

      <div className="relative" ref={dropdownRef}>
        <input
          type="text"
          placeholder="Buscar rubro de tu negocio..."
          value={categorySearch}
          onFocus={() => setIsDropdownOpen(true)}
          onChange={(e) => {
            setCategorySearch(e.target.value);
            setIsDropdownOpen(true);
            onChange({ category: "" });
          }}
          className="w-full bg-[#15181e] border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        {isDropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[#15181e] border border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      onChange({ category });
                      setCategorySearch(category);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-[#202630] transition ${
                      form.category === category
                        ? "text-emerald-400 bg-[#202630]"
                        : "text-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span>{category}</span>
                      {form.category === category && (
                        <span className="text-emerald-400">✓</span>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <p className="p-4 text-sm text-slate-500">
                  No encontramos ese rubro. Probá con otra búsqueda o seleccioná
                  &quot;Otros&quot;.
                </p>
              )}
            </div>
          </div>
        )}

        {form.category && (
          <p className="text-xs text-emerald-400 mt-2">
            ✓ Rubro seleccionado: {form.category}
          </p>
        )}
      </div>
    </div>
  );
}