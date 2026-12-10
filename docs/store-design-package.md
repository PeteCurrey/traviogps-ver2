# Design package: the Travio store

The single creative deliverable for the store's cinematic layer. One approval
covers everything below. Nothing is generated and no credits are spent until
that approval, and each video segment still has to pass its own gate before it
is built into the page.

**Status:** awaiting approval. Balance at the time of writing: **4 credits**
on a basic plan, which is not enough to generate anything in this package.

**System in use:** the Avorria house system (`avorria-final-direction` Part A)
against Travio's approved palette, which wins on colour. The store is already
built to it: type scale, 2px and 4px shape, motion tokens, scroll-driven
entrances, the legibility scrims. What is missing is the imagery, and that is
what this package is for.

---

## 1. Concept

### Recommended: The Descent

One continuous fall from a city at blue hour to the indicator light on a
tracker concealed under a dashboard. Scroll takes the visitor down, and the
film goes down with it, ending on the thing they are buying.

It teaches the proposition in one move: the control room sees your car on your
drive, and the hardware that makes that true is this small object in the dark.

Why this one holds up under generation:

- **The motion agrees with the scroll.** A descent, read top to bottom.
- **One subject, one trajectory, no cuts.** The camera never changes heading.
- **Forgiving subjects throughout.** City lights, haze, glass, rain beads and
  an LED glow render beautifully. There are no hands, faces, keyboards or
  precise mechanisms anywhere in the journey, which is where generated video
  usually falls apart.
- **A real boundary crossing.** Passing through the windscreen is written in as
  a physical lens moment: reflection sliding off the glass, a beat of blur,
  rain beads crossing the lens. A clean pass reads as fake.
- **The ending is composed first.** It rests off-centre with the nav's margin
  above it and the left third clear for the H1, lead and CTA.

### Alternative: The Still Street

A single locked wide of a residential drive at 4am, one car, one streetlamp,
the frame alive only with drifting haze and the slow pulse of a single amber
indicator. Cheaper, calmer, and almost risk-free to generate, but it is a
landing-page moment rather than a £25k one. Worth holding as the fallback if
the descent fails its gate twice.

---

## 2. Storyboard

Three chained segments, 6 seconds each, 18 seconds in total. Each segment
starts from the previous one's final frame, so the trajectory is unbroken.

### Segment 1: The city

Opens high above a UK city at blue hour, rooftops and arterial roads picked out
in cool steel and ivory, a single warm orange practical among the street
lighting. The camera is already descending, slowly, straight down the centre of
frame. Haze drifts between the camera and the ground. Ends mid-motion, closer,
one residential street now resolving.

**Caption band 1** (opens assembled, then scroll-driven):

> It is three in the morning.

### Segment 2: The street

The descent continues into a quiet residential street. Wet tarmac holds the
reflection of a single orange streetlamp. One car sits on a drive, dark, still.
The camera keeps falling toward its windscreen, which is now filling the lower
frame. Ends mid-motion, the glass close enough to read the reflection in it.

**Caption band 2:**

> Your car has not moved.

### Segment 3: Through the glass

The camera passes through the windscreen. The boundary is sold properly:
reflection sliding away off the glass, rain beads crossing the lens, a single
beat of blur. Inside, the cabin is almost black. The camera settles on the
underside of the dashboard, where a concealed unit shows one small orange
indicator breathing in the dark. The shot comes to rest with the unit in the
right third, the left third falling away into soft shadow within the same
space.

**Caption band 3: the settle.** This is where the page begins, and it carries
the copy already shipped on `/store`:

> **Hardware that keeps the car on your drive.**
>
> Thatcham-approved trackers, evidence-grade cameras and the monitoring behind
> them. Fitted by our own engineers, usually within 48 hours, anywhere in
> mainland UK.
>
> `Shop trackers` · `See bundles`

Three arrivals in one band: headline words rise in order, then the lead, then
the CTA row.

### The second cinematic moment: the platform section

One 6-second shot, pinned and scrubbed, behind the "Every device in this shop
reports into one platform" section. A slow overhead drift across a night city
with vehicle lights drawing threads of light through the streets. No screens,
no interface, no floating dashboards. The one accent is a single thread that
runs warmer than the rest.

---

## 3. The page

The store's copy, structure and interaction are already built and live at
`/store`. This package does not restate them; it adds the imagery they were
designed around. For reference, the pages the film and stills land in:

| Route | What it gets |
|---|---|
| `/store` | Hero scroll film, department banner on the large mosaic tile, platform-section film |
| `/store/c/[slug]` | One banner still per department, used as the category opener |
| `/store/p/[slug]` | Real product photography (see §5), not generated |
| `/store/search` | No imagery of its own |
| `/store/cart`, `/checkout`, `/order` | No imagery, by design |

The one designed interaction, the protection finder, is built and working. It
is the store's signature element, so the boldness budget is spent there and on
the hero, and everything else stays quiet.

---

## 4. Assets

### Generate (Higgsfield)

| # | Asset | Type | Ratio | Where |
|---|---|---|---|---|
| 1 | Descent segment 1 start frame | Still, 2k | 16:9 | Hero, also the poster and LCP image |
| 2–4 | Descent segments 1–3 | Video, 6s, 1080p, silent | 16:9 | Hero |
| 5 | Platform drift start frame | Still, 2k | 16:9 | Platform section |
| 6 | Platform drift | Video, 6s, 1080p, silent | 16:9 | Platform section |
| 7–13 | Seven department banners | Stills, 2k | 16:9 | Mosaic tile and category openers |
| 14–16 | Three editorial stills | Stills, 2k | 16:9 | Buying guide, self-fit, concierge |
| 17–18 | Two OG images | Stills from resting frames | 16:9 | Store home, category default |

The seven department banners, in the same world as the film:

1. **Vehicle Trackers**: macro on a concealed unit behind a dash panel, one orange indicator
2. **Dash Cams**: windscreen interior at night, rain beads on the glass, city bokeh beyond
3. **Fleet Hardware**: a row of vans on a depot at blue hour, shot from above
4. **Monitoring and Plans**: a control room read as architecture: low-key, no legible screens
5. **Accessories and Spares**: brushed aluminium and cable on dark stone, macro still life
6. **Installation and Services**: an open door sill and an engineer's tool roll on dark stone at dusk, no people
7. **Bundles and Offers**: two devices composed together on dark stone

### Do not generate: the 25 products

**Product photography must be real.** A customer buys a tracker from its
picture, so a generated image of a device that does not match the device in the
box misrepresents what is being sold, and it fails the brand-coherence check as
well: a detail in the category's generic colour instead of Travio's own is a
miss the audience spots instantly.

What Higgsfield can properly do once real photographs exist: take a real
product photo as the start frame and place it in the house world, cut
backgrounds, and upscale. That is a second phase, after the photographs.

Until then the store renders a typographic plate per product and the admin
product list flags every product still waiting on a picture. Nothing in the
shop pretends to be a photograph of something it is not.

---

## 5. Cost preflight

Quoted live, not estimated. One 6-second 1080p 16:9 silent segment, and one 2k
16:9 still:

| Video model | Per 6s segment | Note |
|---|---|---|
| Cinema Studio Video 3.0 | **78 credits** | Cinema-grade, genre control, 1080p |
| Seedance 2.5 (the default) | 96 credits | Strongest multi-shot continuity |
| MAGI-2 | 15 credits | Lower cost, 1080p only, slower renders |

| Image model | Per 2k still |
|---|---|
| Soul Cinema | **~0.12 credits**, billed as 1 |
| GPT Image 2.6 (high) | 2 credits |
| Cinema Studio Image 2.5 | 2 credits |

### Volumes

4 segments to ship. The video gate routinely takes two attempts and the skill
allows three before the concept changes, so the budget carries 8 segments.
16 stills to ship, budgeted at 24 to allow for inspection re-rolls.

| Option | Video | Stills | **Total** |
|---|---|---|---|
| **A. Test first**: MAGI-2 ×3 concept shots, Soul Cinema start frames | 45 | ~4 | **~49** |
| **B. Recommended production**: Cinema Studio 3.0 ×8, Soul Cinema ×24 | 624 | ~24 | **~648** |
| C. Default stack: Seedance 2.5 ×8, GPT Image 2.6 ×24 | 768 | 48 | ~816 |
| D. Budget: MAGI-2 ×8, Soul Cinema ×24 | 120 | ~24 | ~144 |

### Recommendation

**Run A, then B.** Spend about 49 credits proving the descent works at 15
credits a shot, where a failed concept costs almost nothing. Only once the
three beats are approved does the money go on Cinema Studio 3.0 for the
segments that actually ship. That puts the realistic commitment at roughly
**700 credits** for the full cinematic layer, with a decision point after the
first 49.

Option D is honest value if the budget is tight. MAGI-2 at 1080p is good
footage; it is slower to render and has less camera control, which on a
descent matters less than it would on a complex move.

Your balance is 4 credits, so even the test run needs a top-up first.

---

## 6. Mobile plan

The store hero ships the **designed still sequence** on phones and touch
tablets, not a mobile encode: resting frames crossfading on scroll with the
same caption bands. Two reasons. The action lane of a vertical descent survives
a portrait crop badly, and someone shopping on a phone wants the products, not
eighteen seconds of film before them.

A mobile scrub replaces it only if the encode lands at 6 MB or less and it has
been checked on a real phone on a real connection.

Desktop route is **A, the scrubbed video**: poster first, the film streamed as
a Blob behind an honest progress ring, a 20-second watchdog that aborts to the
still, and gated seeks. Film length is about 600vh of scroll rather than the
full 1000vh of a site home, because this is a store sub-home and the products
need to start quickly.

Under reduced motion, and with media blocked, the page is the composed still
hero and everything below it works. That path already exists and is live.

---

## 7. Deviations from the house direction

| Deviation | Reason |
|---|---|
| The accent is Travio orange, not electric blue | The client's approved design wins on colour. Every other Part A rule still applies. |
| The hero film is 3 segments at ~600vh, not 3–4 at ~1000vh | This is a store sub-home. Shoppers need the catalogue sooner than a marketing home page does. |
| Product imagery is real photography, not generated | A customer buys from the picture. Generating it would misrepresent the goods and fail the truth gate. |
| No proof section until real reviews exist | I removed three testimonials I had invented. The section now renders only from published reviews in the database. |
| The signature element is a performed interaction, not a generated set piece | The protection finder is on-theme, already built, and converts. The boldness budget is better spent there and on the hero. |

---

## 8. What approval starts

1. Top up credits.
2. Run A: three MAGI-2 concept shots of the descent, saved to `review/`,
   outside `public/` and outside git. Each one comes back with a critique and a
   re-roll price before anything else happens.
3. On a yes, run B: the shipping segments on Cinema Studio 3.0, chained by
   final-frame PNG, each through its own gate.
4. Process to the scrub encode (`-g 8`), the mobile stills, and AVIF posters.
5. Build the film into the hero that already exists, then the self-test:
   the flick test, the worst-frame legibility audit on every band, reduced
   motion both directions, media blocked, four widths, Chrome and Safari.

Separately, and not blocked by any of this: **real product photography for 25
SKUs**, uploaded through the admin product editor.
