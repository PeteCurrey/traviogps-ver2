import { cn } from "@/lib/utils";
import { MapPin } from "lucide-react";

interface TravioLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * The Travio mark: a location pin with a live signal dot.
 *
 * The wordmark keeps Space Grotesk 700. A logo is a mark rather than
 * running text, so it sits outside the 200/300 weight rule that governs
 * the rest of the type system.
 */
export function TravioLogo({ className, size = "md" }: TravioLogoProps) {
  const text = { sm: "text-lg", md: "text-xl", lg: "text-2xl" };
  const pin = { sm: "h-5 w-5", md: "h-5 w-5", lg: "h-6 w-6" };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <MapPin className={cn(pin[size], "text-av-accent")} aria-hidden="true" />
        <span
          className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-av-accent motion-safe:animate-pulse"
          aria-hidden="true"
        />
      </div>
      <span className={cn("brand-wordmark tracking-tight leading-none", text[size])}>
        <span className="text-av-ivory">Trav</span>
        <span className="text-av-accent">io</span>
      </span>
    </div>
  );
}
