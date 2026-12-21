# The CakeHouse Bakery: Project Status & Roadmap

**Target Business:** The CakeHouse Bakery (`https://www.thecakehousebakery.ca/`)  
**Founder & Head Baker:** Tammy  
**Lead Strategist & Project Lead:** Scott  
**Live Interactive Prototype:** [https://scottrepository.github.io/the-cakehouse-bakery/](https://scottrepository.github.io/the-cakehouse-bakery/)  
**GitHub Repository:** [ScottRepository/the-cakehouse-bakery](https://github.com/ScottRepository/the-cakehouse-bakery)  
**Last Updated:** October 29, 2026 (Weddings Showcase Microsite & Copy Integration)  

---

## 1. Project Overview & Tech Stack

### Executive Summary
The CakeHouse Bakery is an artisanal, custom-craft bakery based in Norwood, Ontario, serving Peterborough, the Kawartha Lakes, and Prince Edward County. Following our strategy and review session with Tammy and the integration of the dedicated Weddings & Events Showcase copy, the commercial structure and storefront design are aligned to maximize operational efficiency, protect Tammy's baking bandwidth, and drive guaranteed revenue.

The core platform is built around four focused commercial pillars:
1. **Bespoke Weddings & Inquiries (Primary Web Traffic Driver):** A dedicated micro-site experience providing transparent investment guides ($150 cutting cakes to $450+ tiered showpieces and $275+ croquembouche towers), quarterly $45 tasting boxes (6 miniature cake pairings, Norwood pickup or Canada shipping), a full-width masonry portfolio gallery, Wayward Gent wedding bar integration, and an enhanced date inquiry form with inspiration photo attachments.
2. **The Monthly Baker's Box (Soft Launch Cap: 50 Boxes):** Streamlined single flagship shippable box featuring giant New York-style stuffed cookies ($6/ea) and gourmet fudge brownies engineered for transit across Canada. Promoting in December with waitlist signups; first shipments dispatch January 2027.
3. **In-Person Baking Workshops ($60/Seat):** Hands-on cookie decorating classes at Norwood Town Hall with our signature hot chocolate bar, attendee intake, and an automated urgency trigger that alerts shoppers when inventory reaches 5 or fewer seats.
4. **Everyday Drops (Bi-Weekly Local Pre-Orders):** Alternating schedule between Week A (Brioche Cinnamon Buns in plain 6-packs or assorted 6-packs with gourmet toppings) and Week B (Market cookies and cupcakes). Strictly **Local Norwood Studio Pickup Only** (no shipping for fresh bakes).

*Deferred for Phase 2 (Early 2027):* The Dessert Club (finished monthly local drop club) and The Recipe Vault (digital masterclasses) have been temporarily paused to prevent operational overload.

```
                          ┌──────────────────────────────────┐
                          │   The CakeHouse Bakery Brand     │
                          │ Sage Green Accent & Editorial UI │
                          │  STRICTLY BY APPOINTMENT ONLY    │
                          └─────────────────┬────────────────┘
                                            │
         ┌───────────────────┬──────────────┴──────┬───────────────────┐
         ▼                   ▼                     ▼                   ▼
┌─────────────────┐ ┌─────────────────┐  ┌──────────────────┐ ┌─────────────────┐
│ Bespoke Weddings│ │The Baker's Box  │  │  Town Hall Class │ │ Everyday Drops  │
│(Showcase Microsite│(50 Soft-Launch  │  │($60 / Seat with  │ │  (Bi-Weekly     │
│+ Masonry + $45) │ │ Boxes • Canada) │  │ 5-Seat Trigger)  │ │ Pickup Only)    │
└────────┬────────┘ └────────┬────────┘  └────────┬─────────┘ └────────┬────────┘
         │                   │                     │                   │
         └───────────────────┴──────────┬──────────┴───────────────────┘
                                        ▼
                         ┌─────────────────────────────┐
                         │   Unified Shopify OS 2.0    │
                         │ Slide-Out Cart with Upsells │
                         │ (Wayward Gent Cocktail Jar) │
                         └─────────────────────────────┘
```

---

### Tech Stack & App Architecture

| Component | Prototype Implementation | Production Target (Shopify) |
| :--- | :--- | :--- |
| **Storefront Engine** | Single-Page Application (HTML5 / Tailwind CSS / Vanilla JS) | Shopify Online Store 2.0 (Custom child of Dawn) |
| **Styling & Palette** | Monochrome `#FFFFFF` & `#1A1A1A`, Soft Blush `#E6D8D7`, **Sage Green `#4A5E4D`** | Custom CSS & Web Fonts (Cormorant Garamond + Montserrat) |
| **Appointment Notice** | Prominent top banner warning: *By Appointment Only • No Pop-Ins* | Sitewide sticky announcement bar & checkout disclaimers |
| **Weddings Showcase** | Dedicated Microsite, Masonry Gallery, $45 Tasting Box, Investment Guide, Wayward Gent Modal, Inquiry Uploader | Standalone Page Template (`page.weddings.json`) |
| **Subscriptions Engine** | Flagship Baker's Box: 3-Mo Commitment ($42/mo, Save 15%), Monthly ($48), 1-Time ($52) | **Shopify Subscriptions** (Native, 0% added transaction fees) |
| **Upsell Integration** | Wayward Gent Cocktail Infusion Jar ($18.00) in cart & box builder | Shopify Checkout Extensibility / Theme Upsell Block |
| **Class Inventory Trigger** | Dynamic badge: triggers *"Only 5 seats left"* when inventory $\le$ 5 | Liquid inventory logic (`product.variants.first.inventory_quantity`) |
| **Local Pre-Orders** | Bi-weekly alternating Cinnamon Buns & Market Cookies (Local Pickup) | Shopify Local Pickup settings + Scheduled fulfillment windows |
| **Inquiry & Form Upload** | Form with Date, Servings, Timing, Venue, and File Attachment | Shopify Inbox / Klaviyo Custom Forms / UploadKit |
| **Lead Generation** | VIP Pop-Up & Embedded Footer with *Free Oreo Brookie Recipe* | Shopify Email / Klaviyo (4-part automated welcome sequence) |

---

## 2. Summary of Feedback & Updates Completed

### 1. Weddings & Events Showcase Integration (`weddings_showcase_copy.md`)
* **Hero Section:** "Lavish Cakes & Sweets" / "*The CakeHouse — Where Dessert Becomes Art*".
* **Full-Width High-Resolution Masonry Portfolio Gallery:** Replaced standard e-commerce sidebars with an editorial visual portfolio (Tiered Cakes, French Croquembouche, Artisanal Dessert Bars, Single-Tier Cutting Cakes, Monogram Favours, and Celebration Tiers).
* **Reserve Your Tasting Box ($45.00 CAD):**
  - Updated to **6 miniature signature cake pairings** with Swiss Meringue Buttercreams and fillings.
  - Set release timing for January 2027 in limited batches of 8–9 boxes to eliminate product waste.
  - Clearly articulated delivery options: Scheduled Studio Pickup in Norwood or Canada-wide Tracked Courier Shipping.
* **Investment & Pricing Guide:** Baseline planning investments for Cutting Cakes (from $150), 2 & 3 Tier Cakes (from $450), French Croquembouche (from $275), and Dessert Tables ($4.50+/guest).
* **Sister Company Spotlight (Wayward Gent Cocktails):** Elevated feature with interactive exploration modal detailing artisanal cocktail infusion jars ($18), custom wedding bar favours, and dehydrated garnishes.
* **Wedding Date Inquiry Form:** Multi-field availability form capturing couple names, date, servings/guest count, phone, venue name & city, dessert timing, vision notes, and an **inspiration photo attachment uploader**.

### 2. Brand Styling & Studio Policy Banners
* **Sage Green Brand Accents:** Incorporated Tammy's preferred green banners (`#4A5E4D`) alongside her signature blush accents and editorial typography.
* **Appointment-Only Warning Banner:** Added a top sticky banner making it clear that The CakeHouse operates **strictly by appointment only** from a dedicated home kitchen studio (no daily pop-in retail).

### 3. Streamlining The Baker's Box Subscription
* **Eliminated Complexity:** Removed the Patisserie Box and Junior Baker Family Box. Focused 100% on **The Monthly Baker's Box**.
* **Soft-Launch Capped at 50 Boxes:** Set a 50-subscriber soft-launch limit to test operations and generate predictable recurring revenue without overwhelming Tammy. Promotional waitlist opens in December; first boxes ship in January 2027.
* **Shippable Product Formulation:** Box features giant New York-style stuffed cookies ($6/ea) and gourmet fudge brownies chosen specifically for shipping durability across Ontario and Canada.
* **Pricing & Commitment Options:**
  - 3-Month Plan ($42.00/mo — Save 15%): Recommended option to secure a soft-launch spot.
  - Monthly Billing ($48.00/mo): Flexible monthly subscription.
  - One-Time Gift Box ($52.00): Single box purchase.
* **Dietary Policy:**
  - Nut-free and peanut-free options **completely removed** to eliminate cross-contamination liability in a facility that processes nuts.
  - Added a **Non-Celiac Gluten-Free Option (+ $6.00)** with a clear disclaimer: *"Prepared in a kitchen that handles wheat; not certified celiac-safe."*
* **Cross-Sell / Upsell:** Integrated the **Wayward Gent Cocktail Infusion Jar (+$18.00)** directly into the subscription configurator and slide-out cart drawer.

### 4. Class Setup & Seat Urgency Triggers
* Removed exact remaining seat counts (e.g. no "3 of 16 seats left").
* Replaced with an automated urgency trigger that alerts shoppers with a **"🔥 ONLY 5 SEATS LEFT"** badge once inventory drops to 5 or fewer tickets.

### 5. Everyday Drops (Bi-Weekly Local Pre-Orders)
* Renamed from Seasonal Drops to **Everyday Drops (Bi-Weekly Pre-Orders)**.
* **Local Norwood Pickup Only:** Prominently marked that fresh bakes and cinnamon buns do not ship.
* Structured on a bi-weekly alternating schedule:
  - Week A: Brioche Cinnamon Buns (Classic 6-Pack @ $24 or Assorted Mix with 6 toppings @ $28).
  - Week B: Signature Market Cookies (singles, custom counts, or 6-pack box @ $26) and cupcakes.

### 6. Contact Information & Privacy
* Removed the raw email address (`cakehousebakery@hotmail.com` or `hello@...`) from public view to protect against web scrapers.
* Set general location to **Norwood, Ontario** (exact street address sent with appointment/order confirmation).
* Replaced shop hours with **By Appointment Only**.

### 7. Product Photography & Weddings Showcase Repositioning
* **Authentic Baker's Box Imagery:** Generated high-resolution, luxury commercial photography of the Monthly Baker's Box showing an authentic kraft-boxed assortment containing exactly **6 giant New York-style stuffed cookies and 6 Belgian dark chocolate fudge brownies** (12 treats total) with parchment lining and baker's twine.
* **Grand Bespoke Wedding Cake Hero:** Replaced the generic cake imagery with an opulent 3-tier textured white wedding cake with cascading fresh florals, styled at a warm Ontario timber reception venue with glowing taper candles.
* **Repositioned Weddings Flow:**
  - Placed the **Investment & Pricing Guide** ($150 cutting cakes, $450+ 2-3 tier cakes, $275+ croquembouche, $4.50+/guest sweet tables) and **Wedding Date Inquiry Form** front-and-centre directly following the visual portfolio gallery.
  - Repositioned the **$45 Quarterly Tasting Box** as *"Step 1: Sample Flavours At Home Before Booking"* to ensure visitors recognize that bespoke multi-tiered wedding cakes are the core custom offering, rather than assuming The CakeHouse only provides tasting boxes.

### 8. Lead Magnet Documentation
* Authored [`HOW_TO_MANAGE_LEAD_MAGNET.md`](file:///c:/Users/scott/OneDrive/Consulting%20Business/Cakehouse/HOW_TO_MANAGE_LEAD_MAGNET.md) giving Tammy clear, non-technical instructions on where and how to swap the *Oreo Brookie* recipe PDF in both Wix and Shopify.

---

## 3. Current State of the Codebase & Project Files

### Directory Structure
```
📁 ~/the-cakehouse-bakery (Linux Local Git Repository)
│
├── assets/
│   └── images/
│       ├── bakers-box.jpg             <-- 6 Stuffed Cookies + 6 Brownies Kraft Box
│       └── bespoke-wedding-cake.jpg   <-- Opulent 3-tier Reception Wedding Cake
├── index.html                         <-- Complete, verified prototype with Weddings Showcase
├── PROJECT_STATUS.md                  <-- Master project summary & roadmap (this document)
├── HOW_TO_MANAGE_LEAD_MAGNET.md       <-- Tammy's guide for updating recipe PDFs & automations
├── email_to_tammy_review.md           <-- Updated review email incorporating meeting decisions
├── seo_and_schema_strategy.md         <-- Keyword matrix, JSON-LD schema & 301 redirect map
└── cakehouse_shopify_strategy.md      <-- Comprehensive architecture & lean app recommendations
```

### Key File Reference Links
* **Live Web URL:** [https://scottrepository.github.io/the-cakehouse-bakery/](https://scottrepository.github.io/the-cakehouse-bakery/)
* **Local Prototype HTML:** [index.html](file:///home/scottcarpentier/the-cakehouse-bakery/index.html)
* **Lead Magnet How-To Guide:** [HOW_TO_MANAGE_LEAD_MAGNET.md](file:///c:/Users/scott/OneDrive/Consulting%20Business/Cakehouse/HOW_TO_MANAGE_LEAD_MAGNET.md)
* **Client Review Email:** [email_to_tammy_review.md](file:///c:/Users/scott/OneDrive/Consulting%20Business/Cakehouse/email_to_tammy_review.md)
* **SEO & Redirect Strategy:** [seo_and_schema_strategy.md](file:///c:/Users/scott/OneDrive/Consulting%20Business/Cakehouse/seo_and_schema_strategy.md)
* **Shopify Strategy Blueprint:** [cakehouse_shopify_strategy.md](file:///c:/Users/scott/OneDrive/Consulting%20Business/Cakehouse/cakehouse_shopify_strategy.md)

---

## 4. Immediate Next Steps

### Publishing to GitHub Pages:
Run the following in the `scottcarpentier@penguin` terminal:
```bash
mkdir -p ~/the-cakehouse-bakery/assets/images
cp /home/scottcarpentier/.gemini/antigravity/brain/4bd08093-1526-4cc6-93c7-818f36c83665/bakers_box_cakehouse_png_1793284985297.jpg ~/the-cakehouse-bakery/assets/images/bakers-box.jpg
cp /home/scottcarpentier/.gemini/antigravity/brain/4bd08093-1526-4cc6-93c7-818f36c83665/bespoke_wedding_cake_png_1793285010909.jpg ~/the-cakehouse-bakery/assets/images/bespoke-wedding-cake.jpg
cd ~/the-cakehouse-bakery
git add .
git commit -m "feat: updated baker's box photo (6 cookies + 6 brownies) and grand wedding reception cake hero"
git push origin main
```
This deploys live in ~45 seconds to `https://scottrepository.github.io/the-cakehouse-bakery/`.

---

## 3. November 9, 2026 Strategy Session Alignment (Tam & Scott Review)

Following our strategy recording and review session with Tam on November 9, 2026, the prototype was restructured to align with her exact operational model, platform division, and customer separation:

### 1. Restructured Umbrella Navigation
* **Cake House Weddings:** Replaced cluttered menu bars with a focused boutique wedding experience.
* **Cake House School:** Dedicated home for hands-on cookie and cake decorating workshops held at Norwood Town Hall ($60/seat with automated 5-seat urgency trigger).
* **Cake House Pantry:** Unified e-commerce storefront for scalable pre-orders, Canada-wide subscriptions, and artisan bar provisions.
* **Sticky Quick-Jump Bar in Weddings:** Fast one-click navigation across `✦ Featured Showpieces`, `🎂 Flavors & Fillings`, `📋 Investment Guide`, `🎁 Tasting Box ($45)`, and `✉️ Date Inquiry`.

### 2. Dedicated Cake Flavors & Artisanal Fillings Showcase
* Added comprehensive interactive flavors section featuring 8 signature combinations:
  1. Madagascar Bourbon Vanilla Bean (Strawberry blossom compote)
  2. Dark Chocolate Decadence (Valrhona dark cocoa, salted caramel & ganache)
  3. Meyer Lemon & Wild Blueberry (Citrus sponge, Ontario blueberry reduction)
  4. Spiced Carrot & Toasted Pecan (Cream cheese Swiss meringue, spiced apple)
  5. Earl Grey Lavender Honey (Bergamot infusion, local Kawartha honey)
  6. Almond Amaretto Raspberry (Amaretto genoise, tart raspberry coulis)
  7. Vegan Dark Chocolate Ganache (100% plant-based, dairy & egg-free)
  8. Flourless Almond & Citrus (Non-celiac gluten-friendly)
* Interactive category filters: *All Pairings*, *Signature Pairings*, *Citrus & Fruit*, *Decadent & Spiced*, *Vegan & Gluten-Friendly*.
* Direct bridge to order the quarterly $45 Tasting Box (ships Canada-wide or Norwood pickup).

### 3. Unified Cake House Pantry Storefront
* **Streamlined Baker's Box Subscription:** Simplified to **1 single standard monthly subscription** ($48.00/mo, cancel or pause anytime) to eliminate fulfillment confusion, plus a One-Time Gift Box option ($52.00).
* **Bi-Weekly Everyday Drops (Local Pickup Only):** Brioche Cinnamon Buns ($24 classic 6-pack / $28 gourmet assorted) and Market Cookies ($22 6-pack) strictly for Norwood studio pickup.
* **Artisan Bar Provisions:** Wayward Gent cocktail infusion jars ($18) and handcrafted glass rimmers ($10).
* **Cross-Navigation Bridge:** Banner guiding wedding and class shoppers back to the consultation site.

### 4. 10% Discount Pop-up Lead Magnet
* Upgraded VIP popup to offer **10% Off First Order** on pantry items and workshops using promo code `WELCOME10` (specifically excludes recurring monthly subscriptions per Tam's request).
* Cart drawer automatically applies the 10% discount to eligible non-subscription items and displays the discount line item.

---

## 4. Dec 16, 2026 (Phase 5) — Reveal-Readiness & Hardening Checklist

### Verified Production State
* **Site:** `https://thecakehouse.ca/` (`the-cakehouse-bakery`, `noindex, nofollow` enabled sitewide)
* **D1 & R2 Clean:** All 5 D1 tables (`contacts`, `inquiries`, `consent_events`, `transactional_sends`, `sync_events`) verified at `0` rows and R2 `cakehouse-inquiries` empty (Dec 16 evening cleanup).
* **Bindings (`/api/health`):** `db: true`, `uploads: true`, `email: false` (email frozen until reveal).
* **Admin Auth:** Cloudflare Access (`ancient-flower-be6a.cloudflareaccess.com`) + RS256 JWT verification in `src/auth.js` protecting `/tam-dashboard*` and `/api/tam/*`.
* **Consent & Sync Semantics:** Non-subscriber inquiries record `service` / `inquiry_service_only` (never marketing granted) and queue `0` sync rows; explicit opt-ins queue `to_marketing_pending_decision` (`cakehouse_pending_store_decision`); `PATCH /api/tam/inquiries/:id` enforces status/stage allowlists, `404` on unknown ID, and zero mass-assignment.

### Reveal-Readiness & Open Decisions
1. **Scott manual check:** Test authenticated `PATCH` stage update in `/tam-dashboard/` with one fresh inquiry, then delete that test row.
2. **Scott decision — `workers.dev` route:** `the-cakehouse-bakery.scottcarpentier.workers.dev` is still enabled (`401` signed-out on admin paths); disable in Cloudflare Dashboard when ready.
3. **Scott decision — Shopify store choice:** On hold (dedicated CakeHouse Shopify store vs. collections inside Wayward Gent store).
4. **After-reveal — Email freeze lifted on go-ahead:** Choose transactional email provider (Cloudflare Email Service vs. Resend), configure `notify.` / `news.` DNS, and migrate Tam from Hotmail to Zoho Mail (`hello@thecakehouse.ca`).
5. **Tam decisions (at/after reveal):**
   * Public studio address & hours visibility (`4140 HWY 7`, Wed–Sat `10:00–15:00` vs. pickup-on-confirmation only).
   * Whether the `$45` Tasting Box fee is credited toward a booked wedding cake.
   * Confirm proposed GOLD customer rule (`booked wedding client OR 3+ Baker's Boxes OR 2+ classes OR $300+ lifetime spend`).
   * Class rescheduling, cancellation, and refund window (`$60/seat`).
6. **After-reveal — Migration & Cutover:** Export Wix/Flodesk/Wayward CSVs, Tam 2-minute phone task test, `thecakehousebakery.ca` 301 Bulk Redirects, and cancel Wix only on Scott/Tam's explicit go-ahead.

---

## 5. Dec 17, 2026 (Phase 7) — Three Doors, Weddings Depth & SEO/AI-Search Readiness

### Built in Source (Not Yet Activated — `noindex, nofollow` Remains Sitewide)
* **Three Doors Brand Architecture:** Realigned nav (`Weddings | Baker's Box | School | About Tam | Contact`) and homepage (`"One baker. Three ways to celebrate."`) around the 3 core experiences, with Custom Cakes & Shows as secondary supporting pages.
* **Weddings Depth:** 5-step process, verified FAQ + matching `FAQPage` JSON-LD, client-side Investment Calculator-Lite (`$8/$10/$12/$14`), regional delivery copy (Peterborough, Kawartha Lakes, PEC, Norwood), and real-photo gallery.
* **SEO & AI Search:** Unique titles/descriptions/canonicals/OG/Twitter per page, `width`/`height` on all `<img>` tags, truthful JSON-LD (`Bakery`, `Service`, `Product`, `Course`, `FAQPage`, `Review` with no invented ratings), `llms.txt`, and `robots.txt` (`/tam-dashboard/` & `/api/` disallowed).

### Tam-to-Confirm Policy List (Never Published as Promises)
1. Public street address (`4140 HWY 7`) and Wed–Sat `10:00–3:00` shop hours vs. pickup-on-confirmation only.
2. Whether the `$45` Wedding Tasting Box fee is credited toward a booked wedding cake.
3. Wedding deposit/retainer %, booking lead time, delivery fee schedule, and limited-commissions / consultation wording.
4. Dietary & allergen options (vegan / gluten-friendly cake availability).
5. Class rescheduling, cancellation, and refund policy (`$60/seat`).
6. GOLD customer definition (`booked wedding client OR 3+ Baker's Boxes OR 2+ classes OR $300+ lifetime spend`) and any early-access perks.
7. Whether to design a real "CakeHouse Certified Baking Expert" program/certification for CakeHouse School (held until Tammy designs a real program).

### Go-Live SEO Activation Checklist (Do Only on Scott/Tam Go-Ahead)
1. Remove `<meta name="robots" content="noindex, nofollow" />` and `X-Robots-Tag: noindex, nofollow` from HTML, `_headers`, and `src/worker.js`.
2. Submit `https://thecakehouse.ca/sitemap.xml` to Google Search Console and Bing Webmaster Tools.
3. Update Google Business Profile and Instagram links to `https://thecakehouse.ca`.
4. Enable Cloudflare Bulk Redirects for all old Wix URLs in `_redirects` (including all 10 `/post/*` wedding blog posts).
5. Add verified Google/Wix review links and any additional real wedding gallery photos with Tam's approved captions.

---

## 6. Dec 20, 2026 (Phase 8) — Splash Three Doors, Nav Dedupe & Delayed Offer Popup
* **Splash Above the Fold (`/`):** Replaced the tasting-box graphic hero with a three-panel triptych (`CakeHouse Weddings` | `The Baker’s Box` | `CakeHouse School`) under `"One baker. Three ways to celebrate."`, visible without scrolling on both desktop and `390×844` mobile, with subtle hover/tap expansion and static `prefers-reduced-motion` fallback.
* **Nav Dedupe:** Removed the duplicate top-right `Baker's Box` button; header nav is `Weddings | Baker's Box | School | About Tam | Contact` (with `Cart` button shown only on `/shop/`).
* **Delayed Newsletter / Special-Offers Popup:** Triggers at 12s or 50% scroll (whichever first) on eligible pages; excluded on `/weddings/`, `/shop/`, `/contact/`, and `/tam-dashboard*`; offers Tammy's Oreo Brookie recipe + flash-sale/class-date/Baker's Box drop alerts (no unconfirmed discount/GOLD claims); unchecked marketing consent, `Esc`/focus-trap, mobile bottom-sheet, and `localStorage` cap (once per 30 days, never again after signup or 2 closes).

---

## 7. Dec 20, 2026 (Phase 9) — Experience-First Hero & Parity Closeout
* **Experience-First Hero (`/`):** Updated headline to `"Three unforgettable ways to taste CakeHouse."` and subhead to customer-outcome copy; moved Tammy's personal story strictly to `/about-tam/`; updated the 3 splash panels with outcome copy (`CakeHouse Weddings — The Experience`, `The Baker’s Box — The Club`, `CakeHouse School — The Gathering`), with zero `Door 1/2/3` labels and zero `Certified Baking Expert` claims.
* **SEO & AI Search:** Updated homepage `<meta name="description">`, OG/Twitter descriptions, JSON-LD `Bakery.description`, and `llms.txt` to match the new experience-first positioning while keeping `noindex, nofollow` active until go-live.

* **Tammy Admin (`/admin`):** Built mobile-first Studio Admin protected by Cloudflare Access JWT (`src/admin-html.js`, `src/cms.js`) with 8 plain-language cards (`New Inquiries`, `Update Website`, `Classes & Seats`, `Baker's Box`, `Flash Sales`, `Photos`, `Blog`, `Numbers`), autosave draft/preview/publish/undo, R2 photo upload with alt-text prompt, blog CMS, and privacy-safe aggregated analytics.

### Wix Feature Parity & Post-Reveal Roadmap
| Feature | Status | Owner / Decision / Cost |
| :--- | :--- | :--- |
| Website pages, words, prices & SEO fields | **Covered now** (`/admin` → Update Website) | Included ($0 extra) |
| Inquiry forms, wedding photo upload & CRM stages | **Covered now** (`POST /api/inquiries` + `/admin`) | Included ($0 extra) |
| Photo library (R2 upload, compress, alt text, reuse) | **Covered now** (`/admin` → Photos) | Included ($0 extra) |
| Blog CMS (draft/preview/publish, categories) | **Covered now** (`/admin` → Blog; 0 fabricated posts) | After reveal: migrate 10 Wix `/post/*` stories if Tammy wants them |
| Privacy-safe page & form stats | **Covered now** (`/admin` → Numbers) | Included ($0 extra) |
| Old Wix URL redirects | **Mapped now** (`_redirects`, 43 rules incl. 10 `/post/*`) | Activate in Cloudflare at go-live |
| Online store, Baker's Box subscriptions, gift cards, coupons | **Roadmap after reveal** (Shopify) | Scott/Tammy decide: Wayward Gent collections vs. 2nd Shopify store |
| Class bookings, seat inventory & reminders | **Roadmap after reveal** | Shopify dated products ($0 app) vs. booking app if needed |
| Email marketing, automations & transactional replies | **Roadmap after reveal** (Email freeze active) | Shopify Messaging + Cloudflare Email / Resend + Zoho Mail migration |
| Live chat / DM inbox | **Tam-decides** | Only if Tammy confirms she can answer while baking |
| Wix Cancellation Gate | **Locked until proven** | Cancel Wix ONLY after store + bookings + email + blog + stats proven AND Tammy passes unaided phone task test (~2 min each) |

---

## 8. Dec 21, 2026 — Mobile Sticky Bar, Community List & 50-Subscriber Funnel
* **New Pages:** `/bakers-box/` (dedicated 50-subscriber funnel with waitlist, `$48/mo` & `$52` gift, dietary options, and FAQ) and `/links/` (mobile-first `@cakehouse.ca` Instagram link-in-bio hub + free list signup).
* **Mobile-First Polish:** Added 3-button sticky bottom bar (`Baker's Box | Classes | Recipes`) on `/bakers-box/`, `/classes/`, and `/shop/` (excluded on `/weddings/`), `16px` mobile form inputs + `autocomplete` attributes, and footer free-list signup (excluded on `/weddings/`).
* **Numbers Goal Tracking:** `/admin` → **Numbers** now reports real D1 counts toward the **50-subscriber Baker's Box goal** (active subscribers, waitlist count, community signups).
* **Tammy-Decides Proposals (Not Published as Promises):**
  1. Community name (`CakeHouse Club` vs. `CakeHouse List`).
  2. Baker's Box `Founding 50` framing, `skip/pause/cancel` self-serve terms (pending Shopify Subscriptions app confirmation), and `give/get` referral credit.
  3. Full Baker's Box shipping, freshness, and allergen policy wording.
  4. Whether to enable tap-to-call / tap-to-SMS on mobile (requires Tammy's phone-number display approval).

---

## 9. Dec 21, 2026 (Phase 12) — All 7 Verbatim Testimonials, Reveal Sequence & 2-Minute Phone Task Test

### Testimonials Audit (`thecakehousebakery.ca` Word on the Street)
* **Found:** 9 carousel slots (`2` duplicates: `Ab. L.` and `Alex`), **7 unique verbatim testimonials**, zero star ratings.
* **Already live (3):** `Ab. L.` (previously shortened as `A. L.`), `Alex`, `Sydney H.` (all 3 restored to full verbatim text).
* **Newly added (4):** `Jessica M.`, `Britt S.`, `Victoria M.`, `Katherine M.`.
* **Classes quotes:** `https://www.thecakehousebakery.ca/classes` is gated behind a Wix Members login wall (0 public class testimonials; none invented).

### Ordered Reveal & Cutover Sequence (With Gates)
1. **Scott Pre-Reveal Walkthrough:** Run the 5-step **Test Checklist** in `https://thecakehouse.ca/admin` + `?popup=1` test, then clean up all test edits/rows so D1/R2 are zero.
2. **Reveal to Tammy & Confirm Decisions (12 Items):**
   - Community name (`CakeHouse Club` vs. `CakeHouse List`)
   - Baker's Box `Founding 50` framing, `skip/pause/cancel` terms, & `give/get` referral credit
   - Public street address (`4140 HWY 7`), phone / tap-to-call visibility, & Wed–Sat `10:00–3:00` hours vs. pickup-on-confirmation only
   - `$45` Tasting Box credit toward booked wedding cake
   - Proposed GOLD customer rule (`booked wedding OR 3+ boxes OR 2+ classes OR $300+`)
   - Class rescheduling/refund policy (`$60/seat`) & Recipe Bundle / pricing (`Tammy to set`)
   - Dietary & allergen policy wording
   - Whether to build a real `CakeHouse Certified Baking Expert` program
   - Shopify store choice (Wayward Gent collections vs. 2nd CakeHouse Shopify store)
   - Email provider (Cloudflare Email Service vs. Resend) + Zoho Mail migration (`hello@thecakehouse.ca`)
   - Live chat / DM inbox policy (only if Tammy confirms she can answer while baking)
   - Clean Oreo Brookie photo (to replace generic cookie/brownie placeholder) + real class workshop photo of people decorating (to replace cookie photo in School panel)
3. **Add Tammy to Access & Connect Systems (Only After Tammy Agrees):**
   - Add Tammy's email to Cloudflare Zero Trust **CakeHouse Admin** policy & set `ADMIN_EMAIL`/notifications.
   - Configure transactional email (`notify.thecakehouse.ca`), Zoho Mail (`hello@thecakehouse.ca`), Shopify products/subscriptions/classes + test checkouts, and Flodesk export/suppression import (do not blast imported list on day 1).
4. **Tammy's 2-Minute Phone Task Test (Gate Before Any Wix Cancellation):**
   - On her phone, unaided, Tammy completes each in ~2 minutes:
     1. Add a class date & seats in `/admin` (or Shopify once connected)
     2. Swap/upload a photo with alt text in `/admin` → Photos
     3. Change a price in `/admin` → Update Website (and Undo)
     4. Add a product/recipe draft and publish
     5. Publish a "What's New" monthly highlight
     6. Find & reply to a wedding inquiry (Zoho Mail / `/admin`)
     7. Approve/send the monthly email in Shopify Messaging
   - **Gate:** Wix (`thecakehousebakery.ca`) stays live in parallel until store + bookings + email + blog + stats are proven AND Tammy passes all 7 tasks comfortably and gives explicit go-ahead. Then remove `noindex, nofollow`, enable `_redirects` Bulk Redirects, submit `sitemap.xml`, and cancel Wix.
