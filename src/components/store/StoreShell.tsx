"use client";

import type { ReactNode } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { CatalogProvider } from "./CatalogProvider";
import { CartProvider } from "./CartProvider";
import { StoreHeader } from "./StoreHeader";
import { CartDrawer } from "./CartDrawer";
import { StoreAssistant } from "./StoreAssistant";
import { StoreMotion } from "./StoreMotion";
import { EnvironmentLayer } from "./EnvironmentLayer";

/**
 * Wraps every /store route: the site chrome, the store's own nav, search and
 * basket, the fixed environment layer and the scroll-driven motion layer.
 *
 * The catalogue and basket are provided once here, so moving between store
 * pages never refetches the catalogue or loses what is in the basket.
 */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <CatalogProvider>
      <CartProvider>
        <PageWrapper>
          <div className="store-system relative bg-av-canvas">
            <EnvironmentLayer />
            {/* Clears the site's fixed header. */}
            <div className="relative z-10 pt-[72px] lg:pt-[80px]">
              <StoreHeader />
              <StoreMotion>{children}</StoreMotion>
            </div>
          </div>
          <CartDrawer />
          {/* Hides itself when the server has no API key. */}
          <StoreAssistant />
        </PageWrapper>
      </CartProvider>
    </CatalogProvider>
  );
}
