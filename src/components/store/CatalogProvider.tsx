"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchCatalog, type Catalog } from "@/lib/store/queries";
import { buildCategoryTree, type CategoryNode } from "@/lib/store/catalog";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/lib/store/catalog-seed";
import { DEFAULT_SETTINGS } from "@/lib/store/queries";

interface CatalogContextValue extends Catalog {
  tree: CategoryNode[];
  isLoading: boolean;
}

const INITIAL: Catalog = {
  products: SEED_PRODUCTS,
  categories: SEED_CATEGORIES,
  settings: DEFAULT_SETTINGS,
  source: "seed",
};

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

/**
 * The store section loads the catalogue once and shares it, so category
 * switching, filtering and search never wait on the network. The seed
 * catalogue is the initial value, which keeps the first paint useful and makes
 * the store resilient if the database is unreachable.
 */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(INITIAL);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchCatalog()
      .then((next) => {
        if (!cancelled) setCatalog(next);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<CatalogContextValue>(
    () => ({
      ...catalog,
      tree: buildCategoryTree(catalog.categories, catalog.products),
      isLoading,
    }),
    [catalog, isLoading]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside a CatalogProvider");
  return ctx;
}
