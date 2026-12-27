"use client";

import { useState } from "react";
import { useDashboard } from "@/hooks/dashboard/useDashboard";
import { useProducts } from "@/hooks/dashboard/useProducts";
import { useOrders } from "@/hooks/dashboard/useOrders";
import { useCustomFields } from "@/hooks/dashboard/useCustomFields";
import { useStoreSettings } from "@/hooks/dashboard/useStoreSettings";

import { Toast } from "@/components/dashboard/Toast";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { StoreErrorState } from "@/components/dashboard/StoreErrorState";
import { SubscriptionBlock } from "@/components/dashboard/SubscriptionBlock";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { MobileNav } from "@/components/dashboard/MobileNav";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { ProductsSection } from "@/components/dashboard/ProductsSection";
import { OrdersSection } from "@/components/dashboard/OrdersSection";
import { CustomFieldsSection } from "@/components/dashboard/CustomFieldsSection";
import { StoreSettingsSection } from "@/components/dashboard/StoreSettingsSection";
import { ProductModal } from "@/components/dashboard/ProductModal";
import { TemplatePreviewModal } from "@/components/dashboard/TemplatePreviewModal";
import { StoreQRModal } from "@/components/dashboard/StoreQRModal";

export default function DashboardPage() {
  const {
    store,
    setStore,
    products,
    setProducts,
    orders,
    setOrders,
    customFields,
    setCustomFields,
    loading,
    activeTab,
    setActiveTab,
    toast,
    showToast,
    handleLogout,
    handleCopyStoreLink,
  } = useDashboard();

  const {
    newProduct,
    setNewProduct,
    imageFile,
    setImageFile,
    isUploading,
    isAdding,
    setIsAdding,
    editingProductId,
    customFieldValues,
    setCustomFieldValues,
    resetForm,
    handleEditClick,
    handleSaveProduct,
    handleDeleteProduct,
    handleQuickStockUpdate,
    isUpdatingStock,
    handleToggleProductStatus,
    isTogglingStatus,
    handleRenameCategory,
    isRenamingCategory,
    handleImportCSV,
    isImporting,
  } = useProducts({ store, products, setProducts, customFields, showToast });

  const {
    loadingOrders,
    processingOrderId,
    refreshOrders,
    handleOrderAction,
  } = useOrders({
    orders,
    setOrders,
    setProducts,
    showToast,
    activeTab,
  });

  const {
    editingFieldId,
    fieldForm,
    setFieldForm,
    savingField,
    resetFieldForm,
    handleSaveCustomField,
    handleQuickUpdateOptions,
    handleEditCustomField,
    handleDeleteCustomField,
  } = useCustomFields({ store, customFields, setCustomFields, showToast });

  const {
    logoFile,
    setLogoFile,
    isUploadingLogo,
    handleUploadLogo,
    bannerFile,
    setBannerFile,
    isUploadingBanner,
    handleUploadBanner,
    handleRemoveBanner,
    profileForm,
    setProfileForm,
    isSavingProfile,
    handleSaveProfile,
    selectedTemplate,
    setSelectedTemplate,
    previewTemplate,
    setPreviewTemplate,
    isSavingTemplate,
    handleApplyTemplate,
  } = useStoreSettings({ store, setStore, showToast });

  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [catalogSubTab, setCatalogSubTab] = useState<"productos" | "opcionales">("productos");

  if (loading) return <LoadingState />;
  if (!store) return <StoreErrorState />;

  if (store.subscription && !store.subscription.canManage) {
    return (
      <SubscriptionBlock subscription={store.subscription} onLogout={handleLogout} />
    );
  }

  const existingCategories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  ) as string[];

  const storeUrl = `${window.location.origin}/t/${store.slug}`;
  const pendingOrdersCount = orders.filter((o) => o.status === "PENDING").length;
  const isCatalogView = activeTab === "productos" || activeTab === "campos";
  const currentCatalogTab =
    activeTab === "campos" ? "opcionales" : catalogSubTab;

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans flex flex-col md:flex-row relative">
      <Toast toast={toast} />

      <StoreQRModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        storeUrl={storeUrl}
        storeName={store.name}
      />

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          store={store}
          isSaving={isSavingTemplate}
          onCancel={() => setPreviewTemplate(null)}
          onApply={handleApplyTemplate}
        />
      )}

      <ProductModal
        open={isAdding}
        editingProductId={editingProductId}
        newProduct={newProduct}
        onChangeProduct={setNewProduct}
        storeId={store.id}
        customFields={customFields}
        products={products}
        customFieldValues={customFieldValues}
        onChangeCustomFieldValue={(fieldId, value) =>
          setCustomFieldValues((prev) => ({ ...prev, [fieldId]: value }))
        }
        onCustomFieldCreated={(created) => {
          setCustomFields((prev) =>
            [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder)
          );
          showToast("Grupo creado correctamente.");
        }}
        existingCategories={existingCategories}
        onImageChange={setImageFile}
        onSubmit={handleSaveProduct}
        onClose={() => resetForm()}
        isUploading={isUploading}
      />

      <DashboardSidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        pendingOrdersCount={pendingOrdersCount}
      />

      <MobileNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        pendingOrdersCount={pendingOrdersCount}
      />

      <main className="flex-1 p-6 md:p-10 overflow-y-auto pb-24 md:pb-10">
        <DashboardHeader
          storeName={store.name}
          storeSlug={store.slug}
          onCopyLink={handleCopyStoreLink}
          onOpenQR={() => setIsQRModalOpen(true)}
        />

        {activeTab === "resumen" && (
          <DashboardOverview
            orders={orders}
            products={products}
            onChangeTab={setActiveTab}
          />
        )}

        {isCatalogView && (
          <div className="space-y-5">
            {/* Switcher píldora Productos / Opcionales */}
            <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 bg-[#15181e] border border-slate-800 p-1 rounded-full w-full sm:w-80">
              <button
                type="button"
                onClick={() => {
                  setCatalogSubTab("productos");
                  if (activeTab !== "productos") setActiveTab("productos");
                }}
                className={`py-2 px-5 rounded-full text-sm font-bold transition ${
                  currentCatalogTab === "productos"
                    ? "bg-emerald-500 text-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Productos
              </button>

              <button
                type="button"
                onClick={() => {
                  setCatalogSubTab("opcionales");
                  if (activeTab !== "productos") setActiveTab("productos");
                }}
                className={`py-2 px-5 rounded-full text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                  currentCatalogTab === "opcionales"
                    ? "bg-emerald-500 text-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Opcionales
                {customFields.length > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                      currentCatalogTab === "opcionales"
                        ? "bg-black/20 text-black"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {customFields.length}
                  </span>
                )}
              </button>
            </div>

            {currentCatalogTab === "productos" ? (
              <ProductsSection
                products={products}
                customFields={customFields}
                onAdd={(defaultCategory = "") => {
                  resetForm(defaultCategory);
                  setIsAdding(true);
                }}
                onEdit={handleEditClick}
                onDelete={handleDeleteProduct}
                onUpdateStock={handleQuickStockUpdate}
                isUpdatingStock={isUpdatingStock}
                onToggleStatus={handleToggleProductStatus}
                isTogglingStatus={isTogglingStatus}
                onRenameCategory={handleRenameCategory}
                isRenamingCategory={isRenamingCategory}
                onImportCSV={handleImportCSV}
                isImporting={isImporting}
              />
            ) : (
              <CustomFieldsSection
                customFields={customFields}
                products={products}
                editingFieldId={editingFieldId}
                fieldForm={fieldForm}
                savingField={savingField}
                onChangeFieldForm={setFieldForm}
                onSave={handleSaveCustomField}
                onQuickUpdateOptions={handleQuickUpdateOptions}
                onEdit={handleEditCustomField}
                onDelete={(id) =>
                  handleDeleteCustomField(id, (deletedId) => {
                    setCustomFieldValues((prev) => {
                      const next = { ...prev };
                      delete next[deletedId];
                      return next;
                    });
                  })
                }
                onCancelEdit={resetFieldForm}
              />
            )}
          </div>
        )}

        {activeTab === "pedidos" && (
          <OrdersSection
            orders={orders}
            loadingOrders={loadingOrders}
            processingOrderId={processingOrderId}
            onRefresh={() => refreshOrders(false)}
            onAction={handleOrderAction}
          />
        )}

        {activeTab === "ajustes" && (
          <StoreSettingsSection
            store={store}
            logoFile={logoFile}
            isUploadingLogo={isUploadingLogo}
            bannerFile={bannerFile}
            isUploadingBanner={isUploadingBanner}
            profileForm={profileForm}
            isSavingProfile={isSavingProfile}
            selectedTemplate={selectedTemplate}
            previewTemplate={previewTemplate}
            isSavingTemplate={isSavingTemplate}
            onLogoFileChange={setLogoFile}
            onUploadLogo={handleUploadLogo}
            onBannerFileChange={setBannerFile}
            onUploadBanner={handleUploadBanner}
            onRemoveBanner={handleRemoveBanner}
            onProfileFormChange={setProfileForm}
            onSaveProfile={handleSaveProfile}
            onPreviewTemplate={setPreviewTemplate}
            onLogout={handleLogout}
          />
        )}
      </main>

      {isCatalogView && currentCatalogTab === "productos" && (
        <button
          onClick={() => {
            resetForm();
            setIsAdding(true);
          }}
          className="md:hidden fixed bottom-20 right-6 bg-emerald-500 text-black w-14 h-14 rounded-full flex items-center justify-center text-3xl font-bold shadow-[0_0_20px_rgba(16,185,129,0.5)] z-40 active:scale-95"
        >
          +
        </button>
      )}
    </div>
  );
}
