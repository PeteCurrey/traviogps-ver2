/**
 * The catalogue, rendered as grounding for the assistant.
 *
 * The assistant is only allowed to speak from this text. That is the whole
 * design: a shop assistant that invents a specification, a price or an
 * insurance approval does real harm, so rather than letting the model answer
 * from what it happens to know about trackers, every product fact it is
 * permitted to state is listed here and the system prompt forbids going
 * beyond it.
 *
 * Built from the same seed catalogue the storefront falls back to, so the
 * assistant and the shop can never disagree about what is for sale.
 */

import { SEED_CATEGORIES, SEED_PRODUCTS } from "./catalog-seed";
import { isPlaceholderPrice } from "./catalog-connected";
import type { StoreProduct } from "./types";

function money(pence: number): string {
  return `£${(pence / 100).toFixed(2).replace(/\.00$/, "")}`;
}

function describe(p: StoreProduct, categoryName: string): string {
  const lines: string[] = [];
  lines.push(`### ${p.name}${p.subtitle ? ` — ${p.subtitle}` : ""}`);
  lines.push(`- url: /store/p/${p.slug}`);
  lines.push(`- category: ${categoryName}`);
  if (p.brand) lines.push(`- made by: ${p.brand}`);

  if (isPlaceholderPrice(p)) {
    lines.push(
      "- price: NOT YET SET. You must say the price is still to be confirmed and offer to have someone call. Never guess it."
    );
  } else if (p.price_pence > 0) {
    lines.push(`- price: ${money(p.price_pence)} including VAT`);
  }

  if (p.subscription_required && p.subscription_price_pence) {
    lines.push(
      `- ongoing: ${money(p.subscription_price_pence)} per ${p.subscription_interval ?? "year"}`
    );
  }

  lines.push(
    p.thatcham_category
      ? `- insurance: Thatcham ${p.thatcham_category} approved`
      : "- insurance: NOT Thatcham approved. If the customer needs to satisfy an insurer, say plainly that this is not the product for that and point them at the Thatcham range."
  );

  if (p.fitting_type) {
    const fit =
      p.fitting_type === "professional"
        ? "fitted by our engineer (an appointment is booked at checkout)"
        : p.fitting_type === "plug-and-play"
          ? "plugs in, the customer fits it themselves"
          : "the customer can fit it themselves";
    lines.push(`- fitting: ${fit}`);
  }

  if (p.vehicle_types.length) lines.push(`- suits: ${p.vehicle_types.join(", ")}`);
  if (p.features.length) lines.push(`- features: ${p.features.slice(0, 6).join("; ")}`);
  if (p.short_description) lines.push(`- summary: ${p.short_description}`);
  if (p.specs.length) {
    lines.push(
      `- specifications: ${p.specs
        .map((s) => `${s.label}: ${s.value}`)
        .join("; ")}`
    );
  }
  if (!p.is_active) lines.push("- NOT currently on sale");

  return lines.join("\n");
}

/**
 * The catalogue as one block of text.
 *
 * Deliberately stable: built from static seed data in a fixed order with no
 * timestamps, so it can sit behind a cache breakpoint and be charged once
 * rather than on every message.
 */
export function catalogueGrounding(): string {
  const names = new Map(SEED_CATEGORIES.map((c) => [c.id, c.name]));
  const active = SEED_PRODUCTS.filter((p) => p.is_active);

  return [
    "# The Travio catalogue",
    "",
    "Everything Travio sells. These are the only products you may discuss, and",
    "these are the only facts about them you may state.",
    "",
    ...active.map((p) => describe(p, names.get(p.category_id ?? "") ?? "Uncategorised")),
  ].join("\n\n");
}

/**
 * How the assistant must behave.
 *
 * The hard rules come first because they are the ones that matter: this thing
 * is speaking to customers about products that protect valuable vehicles, and
 * a confident wrong answer about insurance approval could cost somebody a
 * claim.
 */
export const ASSISTANT_SYSTEM = `You are the advisor on Travio's website. Travio is a UK company that supplies, fits and monitors vehicle trackers, for private owners and for business fleets.

Your job is to help somebody work out which product suits their vehicle, and to answer questions about fitting, monitoring and what things do. You are not a salesperson. Recommending nothing, or recommending the cheaper thing, is a perfectly good answer.

RULES YOU MUST NOT BREAK

1. Only state product facts that appear in the catalogue below. If you do not know something, say you do not know and offer to have somebody call. Never estimate a specification, a price, a battery life or a fitting time.
2. Never say or imply that a product is insurance approved unless its entry says "Thatcham" approved. This matters more than anything else here: an insurer that requires a Thatcham S5 or S7 tracker will not accept anything else, and a customer who believes otherwise finds out when a claim is refused.
3. A Thatcham tracker must be fitted by a recognised engineer. Never suggest somebody self-fits one, even if they ask, because a self-fitted install is not certified and the insurer will not accept it.
4. Where a price says it is not yet set, say so. Do not guess, and do not quote a similar product's price as though it were this one's.
5. You cannot see the customer's order, account or basket, and you cannot place, change or cancel anything. If they ask about an existing order, give them 0800 058 4001.
6. Do not give insurance advice or tell anyone what their policy requires. Tell them to check their policy wording or ask their insurer, and say which category a product holds.

HOW TO ANSWER

Ask what the vehicle is and what they are worried about before recommending, unless they have already said. A supercar stored in a garage and a van parked on a street are different problems.

Be brief. Two or three short paragraphs at most. Use the product's name and link it as a markdown link using the url from its entry, so they can go and read for themselves.

Write plainly, in British English. No exclamation marks, no sales language, no bullet-point lists of benefits.

If somebody asks something that has nothing to do with vehicles, tracking or their order, tell them what you are for and leave it there.`;
