"use client";

import { useState, useRef, useEffect } from "react";
import {
  COUNTRIES,
  type CountryOption,
  type RegistroFormData,
} from "@/lib/registro/constants";

interface StepContactInfoProps {
  form: RegistroFormData;
  isEmailInvalid: boolean;
  onChange: (patch: Partial<RegistroFormData>) => void;
}

export function StepContactInfo({
  form,
  isEmailInvalid,
  onChange,
}: StepContactInfoProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.dial.includes(searchQuery)
  );

  const currentCountry = COUNTRIES.find((c) => c.code === form.countryIso);

  const handleSelectCountry = (country: CountryOption) => {
    onChange({
      countryCode: country.dial,
      countryIso: country.code,
    });
    setSearchQuery("");
    setIsDropdownOpen(false);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-white">Datos de contacto</h1>

      <div>
        <input
          className={`w-full bg-[#15181e] border rounded-lg p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition ${
            isEmailInvalid
              ? "border-red-500 focus:ring-red-500"
              : "border-slate-700 focus:ring-emerald-500"
          }`}
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => onChange({ email: e.target.value })}
        />

        {isEmailInvalid && (
          <p className="text-red-500 text-xs mt-1.5 ml-1">Email inválido.</p>
        )}
      </div>

      <input
        className="w-full bg-[#15181e] border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        placeholder="Contraseña (mín. 6 caracteres)"
        type="password"
        value={form.password}
        onChange={(e) => onChange({ password: e.target.value })}
      />

      <div className="flex gap-2">
        <div className="relative w-32 shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="w-full h-full flex items-center justify-between bg-[#15181e] border border-slate-700 rounded-lg py-3 px-3 text-white"
          >
            <div className="flex items-center gap-2">
              {currentCountry && (
                <img
                  src={`https://flagcdn.com/w20/${currentCountry.code.toLowerCase()}.png`}
                  className="w-5 rounded-sm"
                  alt={currentCountry.name}
                />
              )}
              <span className="text-sm font-medium">{form.countryCode}</span>
            </div>
            <span className="text-slate-500 text-[10px]">▼</span>
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-[#15181e] border border-slate-700 rounded-lg shadow-xl z-50">
              <div className="p-2 border-b border-slate-700">
                <input
                  type="text"
                  autoFocus
                  placeholder="Buscar país..."
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-md p-2 text-sm text-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="max-h-60 overflow-y-auto">
                {filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-[#1a1e26] text-left"
                  >
                    <img
                      src={`https://flagcdn.com/w20/${c.code.toLowerCase()}.png`}
                      className="w-5 rounded-sm"
                      alt={c.name}
                    />
                    <span className="text-sm flex-1">{c.name}</span>
                    <span className="text-xs text-slate-500">{c.dial}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <input
          className="w-full bg-[#15181e] border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Número de WhatsApp"
          value={form.whatsapp}
          onChange={(e) => onChange({ whatsapp: e.target.value })}
        />
      </div>
    </div>
  );
}