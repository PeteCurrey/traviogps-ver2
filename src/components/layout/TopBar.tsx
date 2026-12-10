import { Phone, Mail, ShieldCheck } from "lucide-react";

/**
 * Secondary contact strip above the main nav.
 *
 * The live site keeps this fixed at top:41px while the bar itself scrolls
 * away, which leaves a transparent 41px gap above the nav. Here the bar
 * lives inside the fixed header and collapses on scroll instead, so the
 * nav closes up to the top edge and the film never permanently loses the
 * height to it.
 */
export function TopBar() {
  return (
    <div className="container-premium flex items-center justify-between gap-6 py-2 text-sm">
      <div className="flex items-center gap-6">
        <a
          href="tel:03300600499"
          className="flex items-center gap-2 text-[#999999] transition-colors duration-200 hover:text-av-accent"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>0330 060 0499</span>
        </a>
        <a
          href="mailto:info@travio.com"
          className="hidden sm:flex items-center gap-2 text-[#999999] transition-colors duration-200 hover:text-av-accent"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>info@travio.com</span>
        </a>
      </div>

      <div className="hidden md:flex items-center gap-2 text-[#999999]">
        {/*
          The fleet line read "Trusted by 22,000+ Businesses". That is a
          business count and this strip now sits above a page addressed to
          private owners, so it states what Travio is rather than how many
          customers it has: a claim that needs no figure to stand up.
        */}
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-av-accent" aria-hidden="true" />
        <span>Thatcham Approved Installers</span>
      </div>
    </div>
  );
}
