export const convertEnglishToArabic = (number) => {
    if (number === null || number === undefined) return "";
    const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return String(number).replace(/\d/g, (digit) => arabicNumbers[digit]);
};

export const convertArabicToEnglish = (value) => {
    if (value === null || value === undefined) return "";
    const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    const persianNumbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return String(value)
        .replace(/[٠-٩]/g, (digit) => englishNumbers[arabicNumbers.indexOf(digit)])
        .replace(/[۰-۹]/g, (digit) => englishNumbers[persianNumbers.indexOf(digit)]);
};

export const ZOOM_STEPS = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
export const MIN_ZOOM = 50;
export const MAX_ZOOM = 200;

/**
 * Move zoom to the next/previous preset. If the current zoom is not exactly
 * on a preset (e.g. 125%), we first snap to the nearest preset in that
 * direction instead of jumping to 50%.
 */
export const stepZoom = (currentZoom, direction) => {
    const current = Number(currentZoom) || 100;
    const exactIndex = ZOOM_STEPS.indexOf(current);

    if (exactIndex !== -1) {
        const nextIndex = Math.min(
            ZOOM_STEPS.length - 1,
            Math.max(0, exactIndex + direction)
        );
        return ZOOM_STEPS[nextIndex];
    }

    if (direction > 0) {
        return ZOOM_STEPS.find((step) => step > current) ?? MAX_ZOOM;
    }
    return [...ZOOM_STEPS].reverse().find((step) => step < current) ?? MIN_ZOOM;
};

/**
 * Normalize Arabic/Persian text so searches match regardless of
 * diacritics, tatweel, alef/yeh/kaf variants, etc.
 */
export const normalizeArabicText = (text) =>
    String(text || "")
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // diacritics + tatweel
        .replace(/[أإآٱ]/g, "ا")
        .replace(/[یى]/g, "ي")
        .replace(/ک/g, "ك")
        .replace(/ة/g, "ه")
        .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
        .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
        .replace(/\s+/g, " ")
        .trim();

const ARABIC_CHAR_CLASSES = {
    ا: "[اأإآٱ]",
    ي: "[يىی]",
    ك: "[كک]",
    ه: "[هة]",
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Build a RegExp that matches the given query in Arabic/Persian text while
 * ignoring diacritics, tatweel and common letter variants (ي/ی, ك/ک, ...).
 */
export const buildArabicSearchRegex = (query, flags = "gi") => {
    const normalized = normalizeArabicText(query);
    if (!normalized) return null;

    // Optional diacritics/tatweel may appear after every letter.
    const diacritics = "[\\u064B-\\u065F\\u0670\\u0640]*";

    const pattern = Array.from(normalized)
        .map((char) => {
            if (/\s/.test(char)) return "\\s+";
            if (/\d/.test(char)) {
                const arabic = String.fromCharCode(0x0660 + Number(char));
                const persian = String.fromCharCode(0x06f0 + Number(char));
                return `(?:${char}|${arabic}|${persian})${diacritics}`;
            }
            const charClass = ARABIC_CHAR_CLASSES[char] || escapeRegExp(char);
            return `(?:${charClass})${diacritics}`;
        })
        .join("");

    try {
        return new RegExp(pattern, flags);
    } catch {
        return null;
    }
};
