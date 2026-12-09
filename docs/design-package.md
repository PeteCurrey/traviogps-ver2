# Design Package: Travio GPS home hero

## 0. Header

- **Client:** Travio (Thatcham-certified GPS trackers for high-value vehicles)
- **Project:** Home hero scroll film and visual rebuild
- **Date:** 9 December 2026 · **Version:** 1
- **Design system in use:** Avorria house system (`avorria-final-direction.md` Part A) with a **client colour override**.
  - Overridden: palette only. Travio's navy surfaces and orange accent are kept.
  - Not overridden: type (Work Sans 200/300 replaces Syne and DM Sans), motion tokens, imagery direction, legibility system, copy rules, quality floor.
- **Approved reference:** none exists. No prior concept or mock-up, so this package is the spec.
- **Deviations from the house system:**
  | Deviation | Reason |
  |---|---|
  | Accent is Travio orange `#FF6B1A`, not electric blue | Client decision. Measured 6.7:1 on canvas, so it passes body text and carries the accent role safely. |
  | Canvas is `#0B0F19`, not `#0A1020` | Travio's existing navy. Same role, same depth, within the house family. |
  | Graphite raised from Travio's `#555555` to `#7C869A` | `#555555` measures about 3.0:1 on canvas and fails the 4.5:1 body floor. Non-negotiable under the quality floor. |
  | One re-roll budget of zero | Credit balance. Agreed knowingly. See §9. |

---

## 1. The premise

Travio sells the hours the owner is not there. The car is in a garage, on a driveway, outside a hotel, and the owner is asleep or elsewhere. Theft of high-value vehicles happens in that gap. Everything Travio supplies, the Thatcham S5 or S7 device, the covert installation, the control centre, the immobilisation, exists to close it.

**The one idea the site teaches: the gap is covered.**

- **The one conversion action:** get a quote (`/get-quote`).
- **Secondary path:** the theft risk score tool (`/theft-risk-score`).

---

## 2. Tokens

Travio's palette mapped onto the house roles. Contrast measured against `--av-canvas`.

```css
:root{
  /* Surfaces */
  --av-abyss:   #060A12;  /* deepest layer: fixed environment backdrop, footer floor */
  --av-canvas:  #0B0F19;  /* page background (Travio) */
  --av-panel:   #111625;  /* cards, raised sections (Travio) */
  --av-raised:  #1E2533;  /* hover surfaces, inputs, menus (Travio) */
  --av-line:        rgba(169,178,195,.14);
  --av-line-strong: rgba(169,178,195,.32);

  /* Text */
  --av-ivory:   #F5F5F5;  /* primary text and display   — 15.8:1 on canvas */
  --av-mist:    #999999;  /* secondary text, body        —  6.4:1 on canvas */
  --av-graphite:#7C869A;  /* labels, meta, captions      —  4.6:1 on canvas */

  /* Accent (one per site) */
  --av-accent:      #FF6B1A;  /* 6.7:1 on canvas, passes body text */
  --av-accent-soft: color-mix(in oklab, var(--av-accent) 22%, transparent);

  /* Scrim */
  --av-scrim-rgb: 6,10,18;
}
```

**Retired:** `#555555` (`travio-text-muted`) fails contrast and is removed from the codebase.

**Accent discipline.** Orange is for the primary CTA, focus states, the tracker indicator in the film, and at most two emphasis moments per page. Body copy is never orange. The current build paints orange on headings, icons and links throughout; that is stripped.

---

## 3. Type

Work Sans, loaded with `next/font/google`, weights **200 and 300 only**.

| Role | Weight | Size | Line-height | Tracking |
|---|---|---|---|---|
| Display / H1 | 200 | `clamp(3rem, 2rem + 4.6vw, 7.5rem)` | 1.02 | -0.025em |
| H2 | 300 | `clamp(2.25rem, 1.6rem + 2.6vw, 4.25rem)` | 1.08 | -0.015em |
| H3 | 300 | `clamp(1.5rem, 1.25rem + 1vw, 2.125rem)` | 1.2 | -0.01em |
| Lead | 300 | `clamp(1.25rem, 1.1rem + .6vw, 1.625rem)` | 1.5 | 0 |
| Body | 300 | `1.0625rem` / `1rem` mobile | 1.7 | 0.005em |
| Label / kicker | 300 | `0.8125rem` | 1.4 | 0.16em, uppercase |
| Button | 300 | `0.9375rem` | 1 | 0.04em |

Syne and DM Sans are removed. `strong, b, th { font-weight: 300 }`. British English.

---

## 4. Sitemap and page plan

This package covers the **home hero** only. The rest of the site is listed so the scope is explicit.

| Route | Purpose | Cinematic moment | Status |
|---|---|---|---|
| `/` | Sell the gap being covered | **Chained hero film, 3 segments** | **In this package** |
| `/vehicles/*` | Four vehicle categories | Supporting stills | Deferred, see §9 |
| `/products/s5-protection`, `/s7-protection`, `/remote-immobilisation` | Product detail | Supporting stills | Deferred |
| `/pricing`, `/how-it-works`, `/about`, `/contact`, `/app` | Support pages | None | Token and type pass only |
| `/get-quote` | The conversion action | None | Separate task, already scoped |

---

## 5. Storyboard

**Concept: The Descent.** One continuous fall from the night sky to the car on the driveway. Scrolling down is literally descending, which satisfies prompt law 1 and law 6. Every subject is a forgiving one: city lights at distance, cloud, haze, rain, wet tarmac, car bodywork at mid distance. No mechanical macro, no faces, no hands.

### Segment 1 — Above
- **World:** A UK city at night from high altitude, seen through thin cloud. Streets read as a constellation of warm sodium points on a navy field.
- **Camera:** A slow, steady vertical descent straight down the centre of frame. Cloud drifts up past the lens.
- **Subject life:** Light glimmers and shifts through moving cloud; the grid slowly resolves.
- **Ends:** Mid-motion, the city grid filling more of the frame, still descending at constant speed.
- **Route:** Higgsfield video, chained.

### Segment 2 — Through
- **World:** The descent continues past rooftop height into a rain-slicked residential street. Wet tarmac holds reflected light.
- **Camera:** The same descent, levelling into a slow forward glide at street height.
- **Boundary moment:** The camera passes through a veil of falling rain. Droplets streak and refract across the lens, with a short beat of defocus. This is where the seam is hidden.
- **Subject life:** Rain falls continuously; reflections ripple; a distant light sweeps.
- **Ends:** Mid-motion, gliding toward a gated private driveway.
- **Route:** Higgsfield video, chained from segment 1's final frame.

### Segment 3 — Arrival (the resting frame)
- **World:** A private driveway under a single architectural wall light. A low supercar sits at a three-quarter angle, rain beading on its flank.
- **Camera:** The glide decelerates and settles. No cut, no re-frame.
- **Subject life:** Rain continues; one small **orange** indicator glows at the sill, breathing slowly. That is the tracker, and it is the only orange in the frame.
- **Exact final frame:** The car occupies the **right third**, its roofline below the vertical midpoint. The **upper-left two thirds** is wet wall and deep shadow falling away into the same world, holding no objects and no highlights. Generous headroom above the car for the nav. This is the composed rest the page settles on.
- **Route:** Higgsfield video, chained from segment 2's final frame.

**Seam law:** both seams land inside continuous motion. Seam 1 sits mid-descent at constant speed; seam 2 sits inside the rain veil, which refreshes texture. No rest-to-rest joins.

---

## 6. The band map

Pinned height **1000vh** for 18s of footage. Ranges are starting points, validated by the flick test.

| Band | Range | Footage moment | Copy (verbatim) | Entrance |
|---|---|---|---|---|
| 1 | 0.00–0.14 | High above the cloud, descent begins | **THATCHAM S5 AND S7 CERTIFIED** (kicker)<br>"Night is when they come looking." | Masked line rise. Opens assembled on a 1.2s load ramp. |
| 2 | 0.19–0.34 | The grid resolves below | "Your car is parked somewhere you cannot see." | Masked line rise, 80ms stagger. |
| 3 | 0.40–0.54 | Through the rain veil | "We can." | Blur-to-sharp. Two stacked copies crossfade as the lens clears. Echoes the defocus beat. |
| 4 | 0.59–0.73 | Gliding up the driveway | "Live location, remote immobilisation, and a control centre that never closes." | Precision snap. Characters slide into place in reading order. |
| 5 | 0.80–1.00 | The settle | **H1** "Your car sleeps. We don't."<br>**Lead** "Thatcham S5 and S7 trackers for supercars, luxury SUVs, motorhomes and motorcycles. Fitted at your door by an accredited engineer, watched around the clock."<br>**CTA** "Get protected" → `/get-quote`<br>**Secondary** "Check your theft risk" → `/theft-risk-score` | Staged settle. Headline words rise in order, then the lead on `--ks`, then the CTA row on `--kb`. |

Bands 1 to 4 sit in the **upper-left** calm region. Band 5 sits upper-left against the composed rest, clear of the car in the right third.

**Copy notes.** No statistics appear anywhere in the film. Travio has no verified theft figures on file, so under the truth gate none are claimed. No em dashes. "We can." is a deliberate two-word beat and stays.

---

## 7. Mobile and reduced-motion plan

- **Desktop (`full`):** route A scrubbed video. Target encode ≤ 15 MB at `-g 8`.
- **Touch:** mobile encode, portrait cover-crop centred on the descent axis, target ≤ 6 MB. The action lane is dead centre in all three segments, so the 9:16 crop survives. If the encode misses 6 MB, ship the designed still sequence from the five band frames instead.
- **Reduced motion:** composed final states, no media requests. Static hero is the segment 3 resting frame as a `next/image` poster with band 5's copy already in place.

The static composed hero is also the pre-JS default and the LCP element.

---

## 8. Section outline (home, below the film)

The sections below the hero keep their current structure and copy for this pass, with the token and type system applied. Three changes are required by the gates:

- **Hero panel images.** The three Unsplash hotlinks in the current hero are removed with the hero itself. No stock imagery remains on the page.
- **Testimonials.** The current section carries three named customer quotes (a Lamborghini Urus owner, a Bürstner motorhome owner, and one other) that came from the Lovable build. **The proof inventory is empty.** Under the truth gate the section is removed until Travio supplies real, approved testimonials with name, role and vehicle.
- **Em dashes.** Present in the current copy ("comes to you — at home, work, or your dealership"). Rewritten to commas before the copy gate runs.

**Living element:** the fixed environment layer, a slow rain-direction drift of grain over an abyss-to-canvas gradient, 60s cycle, paused off-screen and on hidden tabs.

**The interactive moment:** the existing `/theft-risk-score` tool, which is currently a client-side mock. It is **not** presented as analysis until it does real work. For this pass it is linked as the secondary CTA and labelled honestly.

---

## 9. Asset list and cost

Preflighted with `estimate_video_cost` and `estimate_image_cost`. No job submitted.

| Asset | Route | Type | Model | Credits | Status |
|---|---|---|---|---|---|
| Segment 1 start frame | 16:9 2k still | Image | `gpt_image_2_6` | 0.75 | To generate |
| Segment 1 — Above | 6s 1080p 16:9 | Video | `minimax_hailuo` 2.3 | 10 | To generate |
| Segment 2 — Through | 6s 1080p 16:9, chained | Video | `minimax_hailuo` 2.3 | 10 | To generate |
| Segment 3 — Arrival | 6s 1080p 16:9, chained | Video | `minimax_hailuo` 2.3 | 10 | To generate |
| Hero poster, OG image, closing CTA backdrop | Extracted frames | ffmpeg | — | 0 | Free from segment 3 |
| **Total** | | | | **30.75** | |

**Balance:** 34.75. **Remaining after the film: 4.00.**

### Model comparison for the same shot (6s, 1080p, 16:9)

| Model | Credits/segment | 3-segment chain |
|---|---|---|
| **Minimax Hailuo 2.3** | **10** | **30** |
| FLUX 3 Video | 48 | 144 |
| Cinema Studio 3.0 | 78 | 234 |
| Seedance 2.5 | 96 | 288 |

**Recommendation and the risk, stated plainly.** Minimax Hailuo 2.3 is the only model the balance reaches, at roughly a fifth of the next option. It handles the chosen subjects (cloud, city lights, rain, wet tarmac, car bodywork at mid distance) well, which is why the concept was built around forgiving subjects rather than mechanical macro. But **there is no re-roll budget.** The house standard gates each segment and expects to pay for retries. At 34.75 credits one failed gate exhausts the plan. If a segment fails, we stop and reassess rather than ship a shot that did not pass. That was accepted knowingly.

**Deferred for want of credits:** supporting stills for the four vehicle pages and three product pages. Seven stills at 0.75 is 5.25 credits, which the balance will not cover alongside the film. Those pages keep their current Unsplash hotlinks for now, which is a standing law-zero breach recorded here rather than hidden.

---

## 10. Vector and motion layer

- Self-drawing hairlines on section arrival, `stroke-dashoffset` scrubbed at `scrub: 0.6`.
- Fixed environment layer, one element, 60s cycle, paused off-screen and off-tab.
- Custom cursor on `(pointer: fine)` only: a small ivory ring that grows over interactive media.
- Every item honours reduced motion with final states and stopped drives.

---

## 11. Build and data list

- **Engineering standard:** `scrub-pipeline.md` in full. Lenis on `gsap.ticker` with `autoRaf: false`, `lerp: 0.085`. Drive loop at `K = 0.2`, no `scrub:` on the film trigger. Seek gating. `gsap.matchMedia` mode switching with `data-hero-mode` set before first paint. Never IntersectionObserver.
- **New dependencies:** `@gsap/react`, `gsap/SplitText`, `lenis/react`. `framer-motion` is removed from the hero path.
- **Media hosting:** `public/media/`, with `Cache-Control: public, max-age=31536000, immutable` on `/media/*` in `next.config`, and versioned filenames (`hero-scrub.v1.mp4`). `raw/` and `review/` are gitignored on day one.
- **Supabase:** unchanged by this package. The estate-purge migration is still unapplied and remains a separate decision.
- **SEO:** `metadataBase` from `NEXT_PUBLIC_SITE_URL`. OG image is the segment 3 resting frame.
- **Deploy:** Vercel preview, then production, per `deploy.md`.

---

## 12. The gates line

Every viewer-facing line above ships verbatim. The build must pass every gate before anyone sees it: the copy gate (zero em dashes, zero stock words, the AI-tell sweep), the weight gate (200/300 only), the truth gate (the proof inventory is empty, so no proof section ships), and the fidelity comparison against this package.
