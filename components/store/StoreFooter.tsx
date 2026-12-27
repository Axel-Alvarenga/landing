function toSocialUrl(platform: "instagram" | "tiktok" | "facebook", value: string) {
  const trimmed = value.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const handle = trimmed.replace(/^@/, "");
  if (platform === "instagram") return `https://instagram.com/${handle}`;
  if (platform === "tiktok") return `https://tiktok.com/@${handle}`;
  return `https://facebook.com/${handle}`;
}

interface StoreFooterProps {
  storeName: string;
  isLightTheme: boolean;
  instagram?: string | null;
  tiktok?: string | null;
  facebook?: string | null;
}

export function StoreFooter({
  storeName,
  isLightTheme,
  instagram,
  tiktok,
  facebook,
}: StoreFooterProps) {
  const hasSocial = Boolean(instagram || tiktok || facebook);

  return (
    <footer
      className={`py-8 text-center border-t ${
        isLightTheme ? "border-black/10" : "border-white/10"
      } text-xs space-y-3`}
    >
      {hasSocial && (
        <div className="flex items-center justify-center gap-5 font-medium">
          {instagram && (
            <a
              href={toSocialUrl("instagram", instagram)}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-80 hover:opacity-100 underline"
            >
              Instagram
            </a>
          )}
          {tiktok && (
            <a
              href={toSocialUrl("tiktok", tiktok)}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-80 hover:opacity-100 underline"
            >
              TikTok
            </a>
          )}
          {facebook && (
            <a
              href={toSocialUrl("facebook", facebook)}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-80 hover:opacity-100 underline"
            >
              Facebook
            </a>
          )}
        </div>
      )}
      <p className="opacity-60">© 2026 {storeName}. Creado con ARAE.</p>
    </footer>
  );
}
