"use client";

import type { ReactNode } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { CatalogProvider } from "./CatalogProvider";
import { CartProvider } from "./CartProvider";
import { StoreHeader } from "./StoreHeader";
import { CartDrawer } from "./CartDrawer";

/**
 * Wraps every /store route: the site chrome, then the store's own category bar,
 * search and basket. The catalogue and basket are provided once here so moving
 * between store pages never refetches or loses state.
 */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <CatalogProvider>
      <CartProvider>
        <PageWrapper>
          {/* Clears the site's fixed header. */}
          <div className="pt-[72px] lg:pt-[80px]">
            <StoreHeader />
            {children}
          </div>
          <CartDrawer />
        </PageWrapper>
      </CartProvider>
    </CatalogProvider>
  );
}
