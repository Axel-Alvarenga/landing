import { Bike, Clock, ExternalLink, MapPin, Store } from "lucide-react";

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
  isLightTheme?: boolean;
  themeCard?: string;
  themeAccent?: string;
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
  isLightTheme = false,
  themeCard,
  themeAccent = "text-emerald-400",
}: StoreHeaderProps) {
  const hasLocation = Boolean(address || mapsUrl);
  const hasDeliveryModes = Boolean(offersDelivery || offersPickup);
  const hasMeta = hasLocation || Boolean(businessHours) || hasDeliveryModes;

  if (!bannerUrl && !description && !hasMeta) {
    return null;
  }

  const cardSurface =
    themeCard || (isLightTheme ? "bg-white" : "bg-white/[0.04]");
  const borderTone = isLightTheme ? "border-black/10" : "border-white/10";
  const dividerTone = isLightTheme
    ? "md:divide-x divide-y md:divide-y-0 divide-black/10"
    : "md:divide-x divide-y md:divide-y-0 divide-white/10";

  return (
    <header className="max-w-6xl mx-auto px-4 pt-4 pb-6 md:pb-8">
      {bannerUrl && (
        <div className="w-full h-40 sm:h-56 md:h-64 rounded-2xl overflow-hidden shadow-md relative">
          <img
            src={bannerUrl}
            alt={`Portada de ${storeName}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
        </div>
      )}

      {(description || hasMeta) && (
        <div
          className={`${cardSurface} border ${borderTone} rounded-2xl shadow-sm backdrop-blur-sm ${
            bannerUrl ? "-mt-6 md:-mt-8 relative z-10 mx-2 sm:mx-4" : ""
          } overflow-hidden`}
        >
          {description && (
            <div
              className={`px-4 md:px-6 py-3.5 text-sm md:text-[15px] opacity-85 leading-relaxed ${
                hasMeta ? `border-b ${borderTone}` : ""
              }`}
            >
              {description}
            </div>
          )}

          {hasMeta && (
            <div
              className={`flex flex-col md:flex-row md:items-center md:justify-between ${dividerTone}`}
            >
              {/* Ubicación y horarios */}
              {(hasLocation || businessHours) && (
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-6 gap-y-2.5 px-4 md:px-6 py-3.5 text-xs md:text-sm flex-1 min-w-0">
                  {hasLocation &&
                    (mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 group min-w-0 hover:opacity-90 transition"
                      >
                        <MapPin
                          className={`w-4 h-4 shrink-0 ${themeAccent}`}
                        />
                        <span className="truncate font-medium group-hover:underline underline-offset-4">
                          {address || "Cómo llegar (Google Maps)"}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-50 shrink-0 group-hover:opacity-90 transition" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MapPin
                          className={`w-4 h-4 shrink-0 ${themeAccent}`}
                        />
                        <span className="truncate">{address}</span>
                      </span>
                    ))}

                  {businessHours && (
                    <span className="inline-flex items-center gap-2 min-w-0 opacity-85">
                      <Clock className={`w-4 h-4 shrink-0 ${themeAccent}`} />
                      <span className="truncate sm:whitespace-normal">
                        {businessHours}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {/* Modalidades de entrega */}
              {hasDeliveryModes && (
                <div className="flex items-center gap-4 px-4 md:px-6 py-3 text-xs font-semibold shrink-0">
                  {offersDelivery && (
                    <span className="inline-flex items-center gap-1.5 opacity-90">
                      <Bike className={`w-4 h-4 ${themeAccent}`} />
                      Delivery
                    </span>
                  )}
                  {offersPickup && (
                    <span className="inline-flex items-center gap-1.5 opacity-90">
                      <Store className={`w-4 h-4 ${themeAccent}`} />
                      Retiro en local
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
