# Urban Company — Home care, remembered

An independent, mobile-first MVP for a customer-retention concept built as part of a NextLeap AI Product Management graduation project.

> **Independent MVP prototype — not the official Urban Company app.** This project uses fictional customers and local demo data. It does not book services, contact professionals, send messages or notifications, use real accounts, or reproduce official brand assets.

## The problem

Home-service apps are often useful at the moment of booking, then disappear from the customer's mind until something breaks. This concept explores a calmer retention loop built around:

- remembering a customer's previous service;
- explaining why a related service is relevant;
- offering an editable care reminder;
- giving customers a small, optional weekly home-care activity;
- inviting feedback without rewarding only positive ratings.

## Demo customers

Switch customers from **Profile** to compare two different histories and recommendation sets.

| Customer | Latest fictional booking | What changes |
| --- | --- | --- |
| Ananya Sharma | AC Service & Repair, 14 Nov 2026 | AC-related discovery, care reminders, feedback prompt and Quest progress |
| Rohan Mehta | Full Home Deep Cleaning, 26 Sep 2026 | Deep-cleaning and pest-control relevance, reminders, feedback and Quest progress |

The selected customer, reminders, feedback, Quest progress and preferences persist in `localStorage` under `urban-company-retention-demo-v1`.

## Screens

- **Home** — greeting, previous service recap, explained recommendations, reminder preview, Home Quest card, seasonal tip and feedback prompt.
- **My Services** — completed booking history with service and feedback filters.
- **Explore Services** — search, category filters, explained recommendations and service detail sheets.
- **Reminders** — upcoming, completed and dismissed reminders; add, edit, complete, dismiss, restore and undo.
- **Home Quest** — a short quiz, weekly fact, low-pressure challenge, seasonal tip, progress and badges. No streaks or countdown pressure.
- **Service Feedback** — star rating, "what went well" tags, optional comments, submission, viewing and editing.
- **Profile** — customer switching, two simple Home preferences, demo reset and prototype notes.

The five-item bottom navigation contains Home, My Services, Explore, Reminders and Profile. Home Quest is reached from a prominent card on Home.

## Product guardrails

- Recommendations are deterministic and explain relevance using only the selected customer's fictional booking history.
- Reminder intervals are shown as editable starting points, not verified maintenance requirements.
- Feedback confirmation is neutral for every rating. There are no points or rewards for positive ratings.
- Home Quest avoids addictive mechanics, streak loss, scarcity or pressure.
- No screen requests credentials, phone numbers or real account access.
- Every interactive control performs a local, reversible demo action.

## Stack

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Lucide icons
- React Context and reducer with `localStorage` persistence
- No paid APIs, backend or authentication

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Checks

```bash
npm run lint
npm run build
```

A browser smoke test covers the main journey, customer switching, persistence, reminders, Explore filters, feedback, Quest, preferences, reset and desktop layout:

```bash
npm run dev
# In another terminal:
npm run smoke
```

The smoke script uses an installed Chrome or Edge browser through `playwright-core`. Set `PLAYWRIGHT_CHROME_PATH` if the browser is in a non-standard location. Set `BASE_URL` to test another port.

## Project structure

```text
src/
  app/
    explore/                 Explore Services screen and client filters
    feedback/[bookingId]/    Service Feedback form and submitted view
    profile/                 Demo customer and preference controls
    quest/                   Home Quest activities and progress
    reminders/               Reminder list, filters and form trigger
    services/                Booking history and feedback filters
    layout.tsx               Fonts, metadata and app shell
    page.tsx                 Home journey
  components/
    layout/                  App shell, navigation and page header
    reminders/               Reminder form sheet
    services/                Service visuals and detail sheet
    ui/                      Buttons, sheet, toggle, pills and headers
  lib/
    demo-data.ts             Fictional customers, services, content and seed state
    recommendations.ts       History-based relevance rules
    store.tsx                Reducer, persistence and demo actions
    types.ts                 Domain types
    utils.ts                 Dates, formatting and lookup helpers
public/images/               Local demo service photography
scripts/smoke.mjs            End-to-end browser smoke journey
```

## Deploy to Vercel

1. Push this directory to a Git repository.
2. Import the repository in Vercel.
3. Keep the default Next.js build settings (`npm run build`).
4. Deploy. No environment variables, database or API keys are required.

## Data and limitations

- All customers, bookings, feedback, dates and addresses are fictional.
- The prototype stores demo state only in the current browser. Clearing site data or using **Reset demo data** restores the seed state.
- Recommendations use simple local rules for demonstration, not a production recommendation system.
- Reminder dates are personal prompts. They are not a maintenance schedule endorsed by Urban Company.
- This is a design and product-learning prototype, not a production service platform.

## Image credits

Demo service photography is sourced from [Unsplash](https://unsplash.com/) and stored locally so the prototype can run without external image requests. Photography is used for demonstration only.
