/* Prison Break — shared browser helpers: DOM lookup, escaping, and number formats.
   Pure helpers. No state, no DOM writes, no network. */

export const nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export const nf1 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function el(id) { return document.getElementById(id); }

export function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function fmtInt(n) { return nf0.format(Math.round(n)); }
