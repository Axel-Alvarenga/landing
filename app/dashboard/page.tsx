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
    selectedTemplate,
    setSelectedTemplate,
    previewTemplate,
    setPreviewTemplate,
    isSavingTemplate,
    handleApplyTemplate,
  } = useStoreSettings({ store, setStore, showToast });

  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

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
        customFields={customFields}
        customFieldValues={customFieldValues}
        onChangeCustomFieldValue={(fieldId, value) =>
          setCustomFieldValues((prev) => ({ ...prev, [fieldId]: value }))
        }
        existingCategories={existingCategories}
        onImageChange={setImageFile}
        onSubmit={handleSaveProduct}
        onClose={() => resetForm()}
        isUploading={isUploading}
      />

      <DashboardSidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onLogout={handleLogout}
        pendingOrdersCount={pendingOrdersCount}
      />

      <MobileNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onLogout={handleLogout}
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

        {activeTab === "productos" && (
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
        )}

        {activeTab === "campos" && (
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
            selectedTemplate={selectedTemplate}
            previewTemplate={previewTemplate}
            isSavingTemplate={isSavingTemplate}
            onLogoFileChange={setLogoFile}
            onUploadLogo={handleUploadLogo}
            onPreviewTemplate={setPreviewTemplate}
          />
        )}
      </main>

      {activeTab === "productos" && (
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