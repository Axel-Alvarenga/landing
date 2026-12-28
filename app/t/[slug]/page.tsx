"use client";

import { useState } from "react";
import { useStore } from "@/hooks/store/useStore";
import { useCart } from "@/hooks/store/useCart";
import { useProductFilters } from "@/hooks/store/useProductFilters";
import { useCheckout } from "@/hooks/store/useCheckout";

import { getTheme, isLight } from "@/lib/store/templates";
import type { Product } from "@/lib/store/types";

import { StoreLoading } from "@/components/store/StoreLoading";
import { StoreNotFound } from "@/components/store/StoreNotFound";
import { StoreNavbar } from "@/components/store/StoreNavbar";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreFilters } from "@/components/store/StoreFilters";
import { ProductGrid } from "@/components/store/ProductGrid";
import { StoreFooter } from "@/components/store/StoreFooter";
import { CartDrawer } from "@/components/store/CartDrawer";
import { ProductDetailModal } from "@/components/store/ProductDetailModal";

export default function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { store, products, loading, slug } = useStore(params);

  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
  } = useCart(slug);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const filters = useProductFilters(products, store);

  const {
    customerName,
    setCustomerName,
    paymentMethod,
    setPaymentMethod,
    isCheckingOut,
    handleCheckout,
  } = useCheckout({
    store,
    cart,
    onSuccess: clearCart,
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  if (loading) return <StoreLoading />;
  if (!store) return <StoreNotFound />;

  const theme = getTheme(store.template);
  const isLightTheme = isLight(store.template);

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${theme.bg} ${theme.text} ${theme.fontClass || "font-sans"} relative overflow-x-hidden`}
    >
      <StoreNavbar
        store={store}
        isLightTheme={isLightTheme}
        navClass={theme.nav}
        themeAccent={theme.accent}
        themeButtonRadius={theme.buttonRadius}
        searchQuery={filters.searchQuery}
        onSearchChange={filters.setSearchQuery}
        totalItems={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <StoreHeader
        storeName={store.name}
        storeCategory={store.category}
        bannerUrl={store.bannerUrl}
        description={store.description}
        address={store.address}
        mapsUrl={store.mapsUrl}
        businessHours={store.businessHours}
        offersDelivery={store.offersDelivery}
        offersPickup={store.offersPickup}
        isLightTheme={isLightTheme}
        themeCard={theme.card}
        themeAccent={theme.accent}
      />

      <main className="max-w-6xl mx-auto px-4 pb-24">
        <StoreFilters
          isLightTheme={isLightTheme}
          searchQuery={filters.searchQuery}
          onSearchChange={filters.setSearchQuery}
          categoriesList={filters.categoriesList}
          selectedCategory={filters.selectedCategory}
          onCategoryChange={filters.setSelectedCategory}
          filterableFields={filters.filterableFields}
          customFilters={filters.customFilters}
          onCustomFilterChange={(fieldId, value) =>
            filters.setCustomFilters((prev) => ({
              ...prev,
              [fieldId]: value,
            }))
          }
          sortBy={filters.sortBy}
          onSortChange={filters.setSortBy}
          sortOptions={filters.sortOptions}
        />

        <ProductGrid
          products={products}
          filteredProducts={filters.filteredProducts}
          storeCustomFields={store.customFields}
          storeCategory={store.category}
          isLightTheme={isLightTheme}
          themeBg={theme.bg}
          themeCard={theme.card}
          themeAccent={theme.accent}
          themeRadius={theme.radius}
          themeCardStyle={theme.cardStyle}
          themeButtonRadius={theme.buttonRadius}
          themeLayout={theme.layout}
          onProductClick={(product) => setSelectedProduct(product)}
          onResetFilters={filters.resetFilters}
        />
      </main>

      <StoreFooter
        storeName={store.name}
        isLightTheme={isLightTheme}
        instagram={store.instagram}
        tiktok={store.tiktok}
        facebook={store.facebook}
      />

      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
          isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsCartOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        total={total}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        customerName={customerName}
        onCustomerNameChange={setCustomerName}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        isCheckingOut={isCheckingOut}
        onCheckout={handleCheckout}
        bankDetails={store.bankDetails}
        deliveryCost={store.offersDelivery ? store.deliveryCost : null}
        deliveryNote={store.offersDelivery ? store.deliveryNote : null}
        isLightTheme={isLightTheme}
        themeBg={theme.bg}
        themeCard={theme.card}
        themeText={theme.text}
        themeAccent={theme.accent}
        themeFontClass={theme.fontClass}
        themeButtonRadius={theme.buttonRadius}
      />

      <ProductDetailModal
        product={selectedProduct}
        storeCustomFields={store.customFields}
        isLightTheme={isLightTheme}
        themeBg={theme.bg}
        themeCard={theme.card}
        themeAccent={theme.accent}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />
    </div>
  );
}
