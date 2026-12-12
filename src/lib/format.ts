/** 1, 999, 1.2k, 12k: the way star counts are usually written. Safe in the browser and at build time. */
export const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n).toLowerCase();
