/**
 * Normalizes Arabic text for forgiving, instant mobile search.
 * Handles alef variants, taa marbuta, yaa/alef maqsura, diacritics, and hamza forms.
 */
export function normalizeArabic(input: string): string {
  return input
    .toLowerCase()
    .trim()
    // Remove Arabic diacritics (tashkeel) and tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Normalize Alef variants -> ا
    .replace(/[أإآٱ]/g, 'ا')
    // Normalize Alef Maqsura & Yaa -> ي
    .replace(/[ىي]/g, 'ي')
    // Normalize Taa Marbuta -> ه
    .replace(/ة/g, 'ه')
    // Normalize Hamza on waw/yaa
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    // Collapse whitespace
    .replace(/\s+/g, ' ');
}

export function matchesArabicQuery(target: string, rawQuery: string): boolean {
  const query = normalizeArabic(rawQuery);
  if (!query) return true;
  const normalizedTarget = normalizeArabic(target);
  if (normalizedTarget.includes(query)) return true;

  // Multi-word matching: every token in the query must exist in target
  const tokens = query.split(' ').filter(Boolean);
  return tokens.every((token) => normalizedTarget.includes(token));
}
