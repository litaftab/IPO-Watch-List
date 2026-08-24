export const fmt0 = (n: number) => Math.round(n).toLocaleString("en-IN");
export const fmtCr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN") + " cr";
export const fmtX = (n: number) => n.toFixed(2) + "x";
export const fmtPctSigned = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(1) + "%";
export const fmtPctPlain = (n: number) => n.toFixed(1) + "%";
export const fmtPP = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(1) + " pp";
