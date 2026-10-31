import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { formatPrice, type Region } from "@/lib/currency";

const KEY = "esentora-region";

type Ctx = { region: Region; setRegion: (r: Region) => void; fmt: (value: number) => string };
const RegionContext = createContext<Ctx | null>(null);

export function RegionProvider({ children }: { children: ReactNode }) {
  const [region, setRegionState] = useState<Region>("BR");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "BR" || saved === "ES") setRegionState(saved);
  }, []);

  const setRegion = useCallback((r: Region) => {
    setRegionState(r);
    window.localStorage.setItem(KEY, r);
  }, []);

  const fmt = useCallback((value: number) => formatPrice(value, region), [region]);

  return <RegionContext.Provider value={{ region, setRegion, fmt }}>{children}</RegionContext.Provider>;
}

export function useRegion() {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion must be used inside <RegionProvider>");
  return ctx;
}
