// Dynamic per-page QCF (King Fahd Complex Font) loader from official Quran Foundation CDN:
// - QCF v4 COLRv1: Official 1441H Madinah Mushaf with per-letter color-coded Tajweed
// - QCF v2 Plain:  Official Madinah Mushaf in classic pure ink (no Tajweed colors)
// Uses browser FontFace API so code_v2 PUA glyphs ONLY activate after the page font is 100% loaded.

export type QcfVariant = 'v4_tajweed' | 'v2_plain';

const loadedFamilies = new Map<string, string>();
const inFlightLoads = new Map<string, Promise<string | null>>();

export function getQcfFontFamilyName(
  pageNumber: number,
  variant: QcfVariant
): string {
  const safePage = Math.max(1, Math.min(604, Math.round(pageNumber) || 1));
  return variant === 'v4_tajweed'
    ? `QCF_V4_TAJWEED_P${safePage}`
    : `QCF_V2_PLAIN_P${safePage}`;
}

export function buildQcfFontUrl(
  pageNumber: number,
  variant: QcfVariant
): string {
  const safePage = Math.max(1, Math.min(604, Math.round(pageNumber) || 1));
  if (variant === 'v4_tajweed') {
    return `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${safePage}.woff2`;
  }
  return `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${safePage}.woff2`;
}

export async function loadQcfPageFont(
  pageNumber: number,
  variant: QcfVariant
): Promise<string | null> {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof FontFace === 'undefined' ||
    !document.fonts
  ) {
    return null;
  }

  const family = getQcfFontFamilyName(pageNumber, variant);
  if (loadedFamilies.has(family)) {
    return family;
  }

  const existingPromise = inFlightLoads.get(family);
  if (existingPromise) {
    return existingPromise;
  }

  const url = buildQcfFontUrl(pageNumber, variant);
  const loadPromise = (async () => {
    try {
      const face = new FontFace(family, `url(${url}) format('woff2')`, {
        display: 'swap',
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
      loadedFamilies.set(family, url);
      return family;
    } catch {
      return null;
    } finally {
      inFlightLoads.delete(family);
    }
  })();

  inFlightLoads.set(family, loadPromise);
  return loadPromise;
}

export function prefetchQcfPageFont(
  pageNumber: number,
  variant: QcfVariant
): void {
  if (pageNumber < 1 || pageNumber > 604) return;
  void loadQcfPageFont(pageNumber, variant);
}
