interface StoreHeaderProps {
  storeName: string;
  storeCategory: string;
  bannerUrl?: string | null;
  description?: string | null;
  address?: string | null;
  mapsUrl?: string | null;
  businessHours?: string | null;
  offersDelivery?: boolean;
  offersPickup?: boolean;
}

export function StoreHeader({
  storeName,
  bannerUrl,
  description,
  address,
  mapsUrl,
  businessHours,
  offersDelivery,
  offersPickup,
}: StoreHeaderProps) {
  return (
    <header className="mb-8 md:mb-10">
      {bannerUrl && (
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <div className="w-full h-40 sm:h-56 md:h-64 rounded-2xl overflow-hidden shadow-sm">
            <img
              src={bannerUrl}
              alt={`Portada de ${storeName}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      <div className="py-6 md:py-10 px-4 text-center max-w-3xl mx-auto space-y-3">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
          Catálogo de {storeName}
        </h1>

        {description && (
          <p className="text-sm md:text-base opacity-80 max-w-2xl mx-auto">
            {description}
          </p>
        )}

        {(address || businessHours || offersDelivery || offersPickup) && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs md:text-sm opacity-80">
            {address &&
              (mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:opacity-100"
                >
                  📍 {address}
                </a>
              ) : (
                <span>📍 {address}</span>
              ))}

            {businessHours && <span>🕒 {businessHours}</span>}

            {offersDelivery && <span>🛵 Delivery</span>}
            {offersPickup && <span>🏪 Retiro en local</span>}
          </div>
        )}
      </div>
    </header>
  );
}
