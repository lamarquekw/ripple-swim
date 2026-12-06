# Ripple Swim School

A phone-first website for booking children's swimming classes, built with **Next.js 16**, React 19 and TypeScript.

**Live site:** https://ripple-swim.vercel.app

Parents can browse seasons, see groups and places left, work out the family discount, and book a 4-week block in a few taps:
season → class (period, shift, group/lane) → children → family discount → pay → confirmation.

## Pages

| Page | Path |
|---|---|
| Home (3D pool, seasons, groups, discount, FAQ) | `/` |
| Classes (what each group learns) | `/classes` |
| Timetable (places left; tap a slot to book) | `/timetable` |
| Prices (calculator, season prices, discount) | `/prices` |
| Pool & safety | `/about` |
| FAQ | `/faq` |
| Contact (question form) | `/contact` |
| Booking checkout | `/book` → `/book/children` → `/book/discount` → `/book/pay` → `/book/confirmed` |

## Reusable components (`src/components`)

SeasonCard, SeasonTabs, Chip/ChipRow, ChildStepper, ChildCard, DiscountBadge/DiscountTiers, SpotsBadge, GroupDot, GroupCard,
OptionCard, PoolScene (three.js), PriceSummary, PriceCalculator, TimetableGrid, ContactForm, SiteHeader, SiteFooter,
Section/PageHero/CtaBand, FeatureGrid/StepsList, FaqList, ScreenHeader/StepProgress, Card/Alert/BottomBar, Button, Field inputs.

## Run it

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where to edit content

- `src/lib/data.ts` — seasons, shifts, groups, prices, places left (sample data)
- `src/lib/site.ts` — menu, contact details, opening hours, group descriptions, FAQ
- `src/lib/pricing.ts` — family discount rules (2 children 10%, 3+ 15%)

## Deploying

Pushing to `main` deploys to Vercel automatically.

## Notes

- Sample content: contact details, prices and places left are placeholders.
- The contact form and card payment don't send or charge anything yet (the site says so).
- `artifact/` builds a single-page version for a claude.ai artifact link (`npm run build:artifact`); it isn't part of the Next.js deploy.
