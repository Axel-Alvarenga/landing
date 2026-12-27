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
  const hasLocation = Boolean(address || mapsUrl);
  const hasMeta = hasLocation || Boolean(businessHours) || offersDelivery || offersPickup;

  if (!bannerUrl && !description && !hasMeta) {
    return null;
  }

  return (
    <header className="mb-6 md:mb-8">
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

      {(description || hasMeta) && (
        <div className="py-5 md:py-7 px-4 text-center max-w-3xl mx-auto space-y-3">
          {description && (
            <p className="text-sm md:text-base opacity-80 max-w-2xl mx-auto">
              {description}
            </p>
          )}

        {hasMeta && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs md:text-sm">
            {hasLocation &&
              (mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 hover:bg-black/20 border border-current/15 font-medium transition"
                >
                  <span>📍</span>
                  <span className="underline underline-offset-2">
                    {address || "Ver ubicación en Google Maps"}
                  </span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 border border-current/15">
                  📍 {address}
                </span>
              ))}

            {businessHours && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 border border-current/15">
                🕒 {businessHours}
              </span>
            )}

            {offersDelivery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 border border-current/15">
                🛵 Delivery
              </span>
            )}

            {offersPickup && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 border border-current/15">
                🏪 Retiro en local
              </span>
            )}
          </div>
        )}
        </div>
      )}
    </header>
  );
}
