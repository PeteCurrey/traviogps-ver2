"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, PackageSearch, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCatalog } from "./CatalogProvider";
import { useCart } from "./CartProvider";
import { StoreSearch } from "./StoreSearch";
import { CategoryIcon } from "./ui";

export function StoreHeader() {
  const { tree, settings } = useCatalog();
  const { count, openDrawer } = useCart();
  const pathname = usePathname();
  const [openDept, setOpenDept] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    setOpenDept(null);
    setIsMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {settings.announcement && (
        <div className="border-b border-av-line bg-av-canvas">
          <div className="container-premium py-2.5 text-center t-meta tracking-wide text-av-mist">
            {settings.announcement}
          </div>
        </div>
      )}

      <div
        className="sticky top-[72px] z-40 border-b border-av-line bg-av-canvas/95 backdrop-blur-md lg:top-[80px]"
        onMouseLeave={() => setOpenDept(null)}
      >
        <div className="container-premium">
          <div className="flex items-center gap-4 py-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Browse store categories"
              className="btn btn-sm btn-secondary lg:hidden"
            >
              <Menu className="h-4 w-4" />
              Shop
            </button>

            <Link
              href="/store"
              className="hidden shrink-0 items-center gap-2 t-label-lg text-av-ivory transition-colors hover:text-av-accent lg:flex"
            >
              STORE
            </Link>

            {/* Department nav */}
            <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Store categories">
              {tree.map((dept) => (
                <div key={dept.id} onMouseEnter={() => setOpenDept(dept.id)}>
                  {dept.children.length > 0 ? (
                    <button
                      type="button"
                      aria-expanded={openDept === dept.id}
                      onClick={() => setOpenDept(openDept === dept.id ? null : dept.id)}
                      className={cn(
                        "flex items-center gap-1 px-3 py-2 text-sm font-light transition-colors",
                        openDept === dept.id ? "text-av-accent" : "text-av-mist hover:text-av-ivory"
                      )}
                    >
                      {dept.name}
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform",
                          openDept === dept.id && "rotate-180"
                        )}
                      />
                    </button>
                  ) : (
                    <Link
                      href={`/store/c/${dept.slug}`}
                      className="px-3 py-2 text-sm font-light text-av-mist transition-colors hover:text-av-ivory"
                    >
                      {dept.name}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            <StoreSearch className="min-w-0 flex-1 lg:max-w-sm" />

            <Link
              href="/store/order"
              aria-label="Track an order"
              className="pick hidden items-center gap-2 px-3 py-2 text-xs font-light text-av-mist hover:text-av-accent md:flex"
            >
              <PackageSearch className="h-4 w-4" />
              Track order
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open basket, ${count} item${count === 1 ? "" : "s"}`}
              className="btn btn-sm btn-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Basket</span>
              {count > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-av-canvas px-1.5 text-[11px] text-av-accent">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega menu */}
        {tree.map((dept) =>
          openDept === dept.id && dept.children.length > 0 ? (
            <div key={dept.id} className="absolute left-0 right-0 top-full border-b border-av-line-strong bg-av-panel">
              <div className="container-premium grid gap-8 py-8 lg:grid-cols-[1fr_280px]">
                <div>
                  <div className="mb-5 flex items-center gap-3">
                    <CategoryIcon name={dept.icon} className="h-4 w-4 text-av-accent" />
                    <Link
                      href={`/store/c/${dept.slug}`}
                      className="t-label-lg text-av-ivory hover:text-av-accent"
                    >
                      ALL {dept.name.toUpperCase()}
                    </Link>
                    <span className="text-xs font-light text-av-graphite">
                      {dept.productCount} product{dept.productCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                    {dept.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/store/c/${child.slug}`}
                          className="group flex items-baseline justify-between gap-3 r-control px-3 py-2.5 transition-colors hover:bg-av-raised"
                        >
                          <span>
                            <span className="block text-sm font-light text-av-ivory group-hover:text-av-accent">
                              {child.name}
                            </span>
                            {child.headline && (
                              <span className="mt-0.5 block text-xs font-light leading-relaxed text-av-graphite">
                                {child.headline}
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 text-xs font-light text-av-graphite">
                            {child.productCount}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="r-card border border-av-line bg-av-canvas p-6">
                  <p className="t-label text-av-accent">
                    Not sure what fits?
                  </p>
                  <p className="mt-3 text-sm font-light leading-relaxed text-av-mist">
                    Tell us the vehicle and what your insurer has asked for. We will tell you the
                    exact category you need, and nothing more.
                  </p>
                  <Link
                    href="/get-quote"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-light text-av-accent hover:underline"
                  >
                    Get a recommendation →
                  </Link>
                </div>
              </div>
            </div>
          ) : null
        )}
      </div>

      {/* Mobile shop drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-full max-w-sm overflow-y-auto border-r border-av-line bg-av-panel">
            <div className="flex items-center justify-between border-b border-av-line p-5">
              <span className="t-label-lg text-av-ivory">SHOP</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setIsMobileOpen(false)}
                className="p-1 text-av-mist hover:text-av-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <StoreSearch onNavigate={() => setIsMobileOpen(false)} />
            </div>
            <nav className="px-5 pb-10">
              {tree.map((dept) => (
                <MobileDept key={dept.id} dept={dept} onNavigate={() => setIsMobileOpen(false)} />
              ))}
              <Link
                href="/store/order"
                onClick={() => setIsMobileOpen(false)}
                className="mt-6 flex items-center gap-2 text-sm font-light text-av-mist"
              >
                <PackageSearch className="h-4 w-4" /> Track an order
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

function MobileDept({
  dept,
  onNavigate,
}: {
  dept: ReturnType<typeof useCatalog>["tree"][number];
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (dept.children.length === 0) {
    return (
      <Link
        href={`/store/c/${dept.slug}`}
        onClick={onNavigate}
        className="flex items-center justify-between border-b border-av-line py-3.5 text-sm font-light text-av-ivory"
      >
        {dept.name}
      </Link>
    );
  }
  return (
    <div className="border-b border-av-line">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-3.5 text-sm font-light text-av-ivory"
      >
        <span className="flex items-center gap-3">
          <CategoryIcon name={dept.icon} className="h-4 w-4 text-av-accent" />
          {dept.name}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-av-graphite transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="pb-3">
          <li>
            <Link
              href={`/store/c/${dept.slug}`}
              onClick={onNavigate}
              className="block py-2 pl-7 text-sm font-light text-av-accent"
            >
              All {dept.name}
            </Link>
          </li>
          {dept.children.map((child) => (
            <li key={child.id}>
              <Link
                href={`/store/c/${child.slug}`}
                onClick={onNavigate}
                className="flex items-center justify-between py-2 pl-7 pr-1 text-sm font-light text-av-mist"
              >
                {child.name}
                <span className="text-xs text-av-graphite">{child.productCount}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
