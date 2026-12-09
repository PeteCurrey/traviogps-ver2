"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, CornerDownLeft, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { suggest, type Suggestion } from "@/lib/store/catalog";
import { formatPrice } from "@/lib/store/format";
import { useCatalog } from "./CatalogProvider";

const POPULAR = [
  "Thatcham S5",
  "Dash cam",
  "Self-fit tracker",
  "Motorhome",
  "Fleet tracking",
  "Monitoring plan",
];

const RECENT_KEY = "travio.store.recent-searches";

export function StoreSearch({
  className,
  autoFocus = false,
  onNavigate,
  placeholder = "Search trackers, cameras, plans…",
}: {
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const { products, categories } = useCatalog();
  const [value, setValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) setRecent(JSON.parse(raw).slice(0, 5));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const suggestions = useMemo<Suggestion[]>(
    () => suggest(value, products, categories),
    [value, products, categories]
  );

  const rememberTerm = (term: string) => {
    const next = [term, ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const go = (href: string, term?: string) => {
    if (term) rememberTerm(term);
    setIsOpen(false);
    setHighlight(-1);
    onNavigate?.();
    router.push(href);
  };

  const submit = (term = value) => {
    const q = term.trim();
    if (!q) return;
    go(`/store/search?q=${encodeURIComponent(q)}`, q);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, -1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (highlight >= 0 && suggestions[highlight]) {
        go(suggestions[highlight].href, value);
      } else {
        submit();
      }
    }
  };

  const showPanel = isOpen && (value.trim().length > 0 || recent.length > 0);

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border bg-[#0B0F19] px-4 transition-colors",
          isOpen ? "border-[#FF6B1A]/60" : "border-[#262D3D] hover:border-[#3A4253]"
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-[#777E8E]" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="store-search-suggestions"
          aria-label="Search the Travio store"
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            setValue(e.target.value);
            setIsOpen(true);
            setHighlight(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={onKeyDown}
          className="h-11 w-full bg-transparent text-sm font-light text-[#F5F5F5] placeholder:text-[#555C6B] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="text-[#777E8E] transition-colors hover:text-[#F5F5F5]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showPanel && (
        <div
          id="store-search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#262D3D] bg-[#111625] shadow-2xl"
        >
          {value.trim().length > 0 ? (
            suggestions.length > 0 ? (
              <>
                <ul className="max-h-[22rem] overflow-y-auto py-2">
                  {suggestions.map((s, i) => (
                    <li key={`${s.kind}-${s.href}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={i === highlight}
                        onMouseEnter={() => setHighlight(i)}
                        onClick={() => go(s.href, value)}
                        className={cn(
                          "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                          i === highlight ? "bg-[#1E2533]" : "hover:bg-[#1E2533]"
                        )}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#262D3D] bg-[#0B0F19] text-[10px] font-light uppercase tracking-wider text-[#777E8E]">
                          {s.kind === "category" ? "Cat" : "Buy"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-light text-[#F5F5F5]">
                            {s.label}
                          </span>
                          {s.sublabel && (
                            <span className="block truncate text-xs font-light text-[#777E8E]">
                              {s.sublabel}
                            </span>
                          )}
                        </span>
                        {s.pricePence !== undefined && (
                          <span className="shrink-0 text-sm font-light text-[#999999]">
                            {formatPrice(s.pricePence)}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => submit()}
                  className="flex w-full items-center justify-between border-t border-[#262D3D] px-4 py-3 text-sm font-light text-[#FF6B1A] transition-colors hover:bg-[#1E2533]"
                >
                  See all results for “{value.trim()}”
                  <CornerDownLeft className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <div className="px-4 py-6 text-center">
                <p className="text-sm font-light text-[#999999]">
                  Nothing matched “{value.trim()}”.
                </p>
                <p className="mt-2 text-xs font-light text-[#777E8E]">
                  Try a vehicle type, a Thatcham category, or{" "}
                  <Link href="/contact" className="text-[#FF6B1A] hover:underline">
                    ask us what fits
                  </Link>
                  .
                </p>
              </div>
            )
          ) : (
            <div className="p-4">
              {recent.length > 0 && (
                <>
                  <p className="mb-2 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
                    Recent
                  </p>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {recent.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => submit(r)}
                        className="rounded-full border border-[#262D3D] px-3 py-1.5 text-xs font-light text-[#C9CFDB] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
                <TrendingUp className="h-3 w-3" /> Popular searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => submit(p)}
                    className="rounded-full border border-[#262D3D] px-3 py-1.5 text-xs font-light text-[#C9CFDB] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
