"use client";

import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import {
  allTemplates,
  getTemplateGroupForCategory,
  TEMPLATE_GROUPS,
  type TemplateGroup,
} from "@/lib/templates";
import type { StoreProfileForm } from "@/hooks/dashboard/useStoreSettings";

interface StoreSettingsSectionProps {
  store: any;
  logoFile: File | null;
  isUploadingLogo: boolean;
  bannerFile: File | null;
  isUploadingBanner: boolean;
  profileForm: StoreProfileForm;
  isSavingProfile: boolean;
  selectedTemplate: string;
  previewTemplate: any;
  isSavingTemplate: boolean;
  onLogoFileChange: (file: File | null) => void;
  onUploadLogo: () => void;
  onBannerFileChange: (file: File | null) => void;
  onUploadBanner: () => void;
  onRemoveBanner: () => void;
  onProfileFormChange: (next: StoreProfileForm) => void;
  onSaveProfile: () => void;
  onPreviewTemplate: (template: any) => void;
  onLogout: () => void;
}

export function StoreSettingsSection({
  store,
  logoFile,
  isUploadingLogo,
  bannerFile,
  isUploadingBanner,
  profileForm,
  isSavingProfile,
  selectedTemplate,
  previewTemplate,
  isSavingTemplate,
  onLogoFileChange,
  onUploadLogo,
  onBannerFileChange,
  onUploadBanner,
  onRemoveBanner,
  onProfileFormChange,
  onSaveProfile,
  onPreviewTemplate,
  onLogout,
}: StoreSettingsSectionProps) {
  const storeGroup: TemplateGroup = getTemplateGroupForCategory(store.category);
  const [templateFilter, setTemplateFilter] = useState<TemplateGroup | "Todas">(
    storeGroup
  );

  const selectedTemplateObj = allTemplates.find(
    (t) => t.id === selectedTemplate
  );
  const filteredTemplates =
    templateFilter === "Todas"
      ? allTemplates
      : allTemplates.filter((t) => t.category === templateFilter);

  const updateField = <K extends keyof StoreProfileForm>(
    key: K,
    value: StoreProfileForm[K]
  ) => {
    onProfileFormChange({ ...profileForm, [key]: value });
  };

  return (
    <div className="space-y-8">
      {/* ESTADO DE SUSCRIPCIÓN */}
      {store.subscription && (
        <div className="bg-[#15181e] border border-slate-800 rounded-xl p-5">
          {store.subscription.status === "TRIAL" ? (
            <>
              <p className="text-emerald-400 font-bold">
                🎁 Período de prueba gratuito
              </p>
              <p className="text-slate-300 text-sm mt-2">
                Te quedan {store.subscription.daysRemaining} días de prueba.
              </p>
            </>
          ) : store.subscription.status === "PRO" ? (
            <>
              <p className="text-emerald-400 font-bold">⭐ Plan Pro activo</p>
              <p className="text-slate-300 text-sm mt-2">
                Vencimiento:{" "}
                {new Date(store.subscription.expiresAt).toLocaleDateString(
                  "es-PY"
                )}
              </p>
            </>
          ) : null}
        </div>
      )}

      {/* DATOS BÁSICOS E INFORMACIÓN COMERCIAL */}
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">
            Perfil de la tienda
          </h2>
          <p className="text-slate-400 text-sm">
            Estos datos se muestran en tu catálogo público y en los pedidos.
          </p>
        </div>

        {/* Datos básicos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Nombre de la tienda *
            </label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => updateField("name", e.target.value)}
              maxLength={80}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Categoría *
            </label>
            <input
              type="text"
              value={profileForm.category}
              onChange={(e) => updateField("category", e.target.value)}
              maxLength={60}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              WhatsApp (con código de país) *
            </label>
            <input
              type="text"
              placeholder="595981123456"
              value={profileForm.whatsapp}
              onChange={(e) => updateField("whatsapp", e.target.value)}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Descripción corta
          </label>
          <textarea
            rows={2}
            maxLength={300}
            placeholder="Contá brevemente qué vendés o qué te diferencia..."
            value={profileForm.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500 resize-none"
          />
        </div>

        {/* Dirección, Maps, Horarios */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Dirección / Ubicación
            </label>
            <input
              type="text"
              placeholder="Ej: Av. Principal 123, Ciudad del Este"
              value={profileForm.address}
              onChange={(e) => updateField("address", e.target.value)}
              maxLength={200}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Link de Google Maps
            </label>
            <input
              type="url"
              placeholder="https://maps.app.goo.gl/..."
              value={profileForm.mapsUrl}
              onChange={(e) => updateField("mapsUrl", e.target.value)}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Horarios de atención
          </label>
          <input
            type="text"
            placeholder="Ej: Lun a Sáb de 08:00 a 18:00"
            value={profileForm.businessHours}
            onChange={(e) => updateField("businessHours", e.target.value)}
            maxLength={200}
            className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
          />
        </div>

        {/* Redes sociales */}
        <div className="pt-2 border-t border-slate-800">
          <h3 className="text-sm font-bold text-white mb-3">Redes sociales</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Instagram (usuario o link)
              </label>
              <input
                type="text"
                placeholder="@tutienda"
                value={profileForm.instagram}
                onChange={(e) => updateField("instagram", e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                TikTok (usuario o link)
              </label>
              <input
                type="text"
                placeholder="@tutienda"
                value={profileForm.tiktok}
                onChange={(e) => updateField("tiktok", e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Facebook (usuario o link)
              </label>
              <input
                type="text"
                placeholder="https://facebook.com/tutienda"
                value={profileForm.facebook}
                onChange={(e) => updateField("facebook", e.target.value)}
                className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Entrega y pago */}
        <div className="pt-2 border-t border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">
            Modalidad de entrega y pago
          </h3>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={profileForm.offersDelivery}
                onChange={(e) => updateField("offersDelivery", e.target.checked)}
                className="accent-emerald-500 w-4 h-4"
              />
              Ofrece delivery
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={profileForm.offersPickup}
                onChange={(e) => updateField("offersPickup", e.target.checked)}
                className="accent-emerald-500 w-4 h-4"
              />
              Permite retiro en local
            </label>
          </div>

          {profileForm.offersDelivery && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Costo fijo de envío (Gs.) — dejá vacío si varía por zona
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="Ej: 15000"
                  value={profileForm.deliveryCost}
                  onChange={(e) => updateField("deliveryCost", e.target.value)}
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Nota de zonas / horarios de delivery
                </label>
                <input
                  type="text"
                  placeholder="Ej: Envío gratis en el centro. Otras zonas desde Gs. 20.000"
                  value={profileForm.deliveryNote}
                  onChange={(e) => updateField("deliveryNote", e.target.value)}
                  maxLength={200}
                  className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Datos de transferencia bancaria (se muestran al cliente si elige Transferencia)
            </label>
            <textarea
              rows={3}
              maxLength={600}
              placeholder={"Banco: ...\nTitular: ...\nAlias / Cuenta: ...\nCI / RUC: ..."}
              value={profileForm.bankDetails}
              onChange={(e) => updateField("bankDetails", e.target.value)}
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-emerald-500 resize-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSaveProfile}
          disabled={isSavingProfile}
          className="bg-emerald-500 text-black px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-emerald-400 disabled:opacity-50"
        >
          {isSavingProfile ? "Guardando..." : "Guardar perfil"}
        </button>
      </div>

      {/* BANNER / PORTADA */}
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-2">
          Banner / Portada de la tienda
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          Imagen horizontal opcional para la cabecera de tu catálogo. Recomendamos
          1200x400 píxeles.
        </p>

        <div className="space-y-4">
          <div className="w-full aspect-[3/1] max-h-48 rounded-2xl bg-[#0f1115] border border-slate-700 flex items-center justify-center overflow-hidden">
            {store.bannerUrl ? (
              <img
                src={store.bannerUrl}
                alt="Banner"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-slate-600 text-sm">Sin portada</span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              type="file"
              accept="image/*"
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-2 text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-500 file:text-black"
              onChange={(e) => onBannerFileChange(e.target.files?.[0] || null)}
            />
            <button
              type="button"
              onClick={onUploadBanner}
              disabled={!bannerFile || isUploadingBanner}
              className="bg-emerald-500 text-black px-6 py-2 rounded-lg font-bold text-sm hover:bg-emerald-400 disabled:opacity-50 shrink-0"
            >
              {isUploadingBanner ? "Subiendo..." : "Actualizar Portada"}
            </button>
            {store.bannerUrl && (
              <button
                type="button"
                onClick={onRemoveBanner}
                disabled={isUploadingBanner}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/10 disabled:opacity-50 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                Quitar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LOGO */}
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-2">
          Logo de la tienda
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          Subí una imagen cuadrada. Recomendamos 500x500 píxeles (se ajustará
          automáticamente).
        </p>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-[#0f1115] border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt="Logo"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-slate-600 text-xs text-center p-2">
                Sin logo
              </span>
            )}
          </div>

          <div className="flex-1 w-full space-y-3">
            <input
              type="file"
              accept="image/*"
              className="w-full bg-[#0f1115] border border-slate-700 rounded-lg p-2 text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-500 file:text-black"
              onChange={(e) => onLogoFileChange(e.target.files?.[0] || null)}
            />
            <button
              onClick={onUploadLogo}
              disabled={!logoFile || isUploadingLogo}
              className="bg-emerald-500 text-black px-6 py-2 rounded-lg font-bold text-sm hover:bg-emerald-400 disabled:opacity-50"
            >
              {isUploadingLogo ? "Subiendo..." : "Actualizar Logo"}
            </button>
          </div>
        </div>
      </div>

      {/* DISEÑO */}
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              Diseño de tu tienda
            </h2>
            <p className="text-slate-400 text-sm">
              Plantillas organizadas por categoría. Hacé clic en una para
              previsualizarla antes de aplicarla.
            </p>
          </div>
          {selectedTemplateObj && (
            <span className="text-xs text-slate-400 bg-[#0f1115] border border-slate-800 px-3 py-1.5 rounded-full shrink-0">
              Activa:{" "}
              <span className="text-emerald-400 font-semibold">
                {selectedTemplateObj.name}
              </span>{" "}
              ({selectedTemplateObj.category})
            </span>
          )}
        </div>

        {/* TABS POR CATEGORÍA */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TEMPLATE_GROUPS.map((group) => {
            const count = allTemplates.filter(
              (t) => t.category === group
            ).length;
            const isActive = templateFilter === group;
            const isStoreCategory = storeGroup === group;
            const hasSelected = selectedTemplateObj?.category === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setTemplateFilter(group)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
                  isActive
                    ? "bg-emerald-500 text-black border-emerald-500"
                    : "bg-[#0f1115] text-slate-300 border-slate-700 hover:border-slate-500"
                }`}
              >
                <span>{group}</span>
                <span
                  className={`text-[10px] ${
                    isActive ? "text-black/70" : "text-slate-500"
                  }`}
                >
                  ({count})
                </span>
                {isStoreCategory && (
                  <span
                    className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full font-bold ${
                      isActive
                        ? "bg-black/15 text-black"
                        : "bg-emerald-500/15 text-emerald-400"
                    }`}
                  >
                    Tu rubro
                  </span>
                )}
                {hasSelected && !isActive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                    title="Plantilla activa en esta categoría"
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setTemplateFilter("Todas")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
              templateFilter === "Todas"
                ? "bg-emerald-500 text-black border-emerald-500"
                : "bg-[#0f1115] text-slate-300 border-slate-700 hover:border-slate-500"
            }`}
          >
            Todas ({allTemplates.length})
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredTemplates.map((t) => {
            const isMenuLayout = t.layout === "menu";
            const lineTone = t.isLight ? "bg-black/15" : "bg-white/20";
            const mutedTone = t.isLight ? "bg-black/10" : "bg-white/10";
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onPreviewTemplate(t)}
                className={`relative border-2 rounded-xl overflow-hidden transition-all duration-200 group text-left ${
                  selectedTemplate === t.id
                    ? "border-emerald-500 shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)] ring-2 ring-emerald-500/20"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                <div
                  className={`h-28 p-3 flex flex-col justify-between ${t.color} ${t.fontClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`font-bold text-[10px] truncate ${t.textColor}`}
                    >
                      {store.name}
                    </div>
                    <span
                      className={`text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded-full font-sans font-bold shrink-0 ${
                        t.isLight
                          ? "bg-black/10 text-black/70"
                          : "bg-white/15 text-white/90"
                      }`}
                    >
                      {isMenuLayout ? "Carta" : "Grilla"}
                    </span>
                  </div>

                  {isMenuLayout ? (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[0, 1].map((col) => (
                        <div key={col} className="space-y-1.5">
                          <div className={`h-1 w-8 rounded-full ${lineTone}`} />
                          <div className="flex items-center justify-between gap-1 pb-1 border-b border-current/15">
                            <div className={`h-1.5 w-10 rounded ${mutedTone}`} />
                            <div
                              className={`h-1.5 w-4 rounded opacity-70 ${t.textColor.replace(
                                "text-",
                                "bg-"
                              )}`}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <div className={`h-1.5 w-9 rounded ${mutedTone}`} />
                            <div
                              className={`h-1.5 w-4 rounded opacity-70 ${t.textColor.replace(
                                "text-",
                                "bg-"
                              )}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5 mt-auto">
                      {[0, 1].map((card) => (
                        <div
                          key={card}
                          className={`p-1.5 ${t.radius} ${
                            t.isLight ? "bg-white/75" : "bg-white/10"
                          } border ${
                            t.isLight ? "border-black/10" : "border-white/15"
                          }`}
                        >
                          <div
                            className={`h-6 w-full mb-1 opacity-30 ${t.radius} ${t.textColor.replace(
                              "text-",
                              "bg-"
                            )}`}
                          />
                          <div className={`h-1 w-2/3 rounded ${lineTone}`} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#0f1115] px-2.5 py-2 border-t border-slate-800 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-slate-200 truncate">
                      {t.name}
                    </span>
                    <span className="block text-[9px] text-slate-500 truncate">
                      {t.category}
                    </span>
                  </div>
                  {selectedTemplate === t.id && (
                    <span className="text-emerald-500 text-xs font-bold shrink-0">
                      ✓
                    </span>
                  )}
                </div>

                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="text-white text-xs font-bold bg-black/60 px-3 py-1.5 rounded-full">
                    Previsualizar
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* CUENTA Y SESIÓN */}
      <div className="bg-[#15181e] border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Sesión de la cuenta</h2>
          <p className="text-slate-400 text-sm mt-1">
            Cerrá tu sesión en este dispositivo de forma segura.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-sm hover:bg-red-500/20 hover:border-red-500/50 transition shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
