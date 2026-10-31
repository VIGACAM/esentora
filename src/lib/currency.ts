export type Region = "BR" | "ES";

export const REGIONS: Record<Region, { label: string; symbol: string; country: string }> = {
  BR: { label: "BR", symbol: "R$", country: "Brasil" },
  ES: { label: "ES", symbol: "€", country: "Espanha" },
};

/**
 * Nominal parity: the number never changes between countries, only the symbol.
 * Formatted manually (not Intl) so SSR and browser output are identical.
 */
export function formatPrice(value: number, region: Region): string {
  const [int = "0", dec = "00"] = value.toFixed(2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${REGIONS[region].symbol} ${grouped},${dec}`;
}
