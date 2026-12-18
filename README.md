# ClosetIQ

**CS 5340 Human–Computer Interaction, Group 4 (F26_4), Final Project**

Alexander Li, Chao Qin, Kaushal Nair and Taniya Mary Varghese

ClosetIQ helps travelers use clothes they own to cover every occasion on a trip. Enter the itinerary, choose garments, and check which days still need an outfit. One pair of trousers can cover several events. Two travel days need two fresh T-shirts.

**[Watch the recorded demo on Google Drive (14:53)](https://drive.google.com/file/d/1RmLkyb5Y0XJQ5tey-kAwn2SSsGut5iHN/view?usp=drivesdk)** · [Repeat the Boston task](#repeat-the-boston-task) · [Screenshots](#screenshots) · [Design and evaluation](#design-and-evaluation)

[GitHub repository](https://github.com/Offsideplayer24/ClosetIQ) · [Download the standalone HTML](https://github.com/Offsideplayer24/ClosetIQ/raw/refs/heads/main/demo/ClosetIQ.html)

| Start a trip | Check the itinerary | Review the completed selection |
| --- | --- | --- |
| ![Trip description on the home screen](screenshots/Screenshot%202026-12-17%20202615.png) | ![Friday dinner and Saturday wedding in Boston](screenshots/Screenshot%202026-12-17%20202804.png) | ![Seven pieces selected, no required items missing](screenshots/Screenshot%202026-12-17%20203039.png) |

## Run from a fresh checkout

Use Git, **Node.js 24** with its bundled npm, a current browser and an internet connection for installation. The tested environment used Windows, Node 24.16.0, npm 11.13.0 and Edge. No account, API key, database, global Vite installation or environment file is needed for the core app.

1. Check your tools. Use a new directory for the clone. If you downloaded the source ZIP, extract it and open a terminal inside its top-level directory, then run `cd demo` and continue at step 3.

   ```sh
   git --version
   node --version
   npm --version
   ```

2. Clone the project and enter the application directory. Run all remaining npm commands from this directory.

   ```sh
   git clone https://github.com/Offsideplayer24/ClosetIQ.git
   cd ClosetIQ/demo
   ```

3. Install the locked dependencies and start both the frontend and the local API.

   ```sh
   npm ci
   npm run dev
   ```

4. Keep the terminal open. Use the URL printed by Vite, normally [http://localhost:5173/](http://localhost:5173/). Add `?demo` to that URL for the [wedding walkthrough](http://localhost:5173/?demo). Press Ctrl+C in the terminal to stop both services.

**Demo credentials:** none. The wedding demo uses fixed trip details, sample weather and sample photo labels. It does not save changes. The regular app supports a custom trip and saves the trip and wardrobe in the current browser. Use the same host and port to resume a saved trip.

## Repeat the Boston task

**Video 04:33–09:15.** Plan a wedding weekend in Boston, cover both events with clothes you own, and check what happens if the wedding falls outside the trip. Allow about five minutes. The manual route needs no account or API key.

1. Open the address printed by Vite **without** `?demo`. Use a fresh browser profile to avoid any saved trip. Enter “I'm going to a friend's wedding in Boston from Friday to Sunday” and click **Start Planning a Trip**. The text is retained as trip notes. Enter **Boston** in Destination and select Boston, Massachusetts, United States if suggestions appear.
2. Name the trip **Wedding weekend**. Set Leave to **December 18, 2026** and Return to **December 20, 2026**. Use **Add event** twice. Set **Rehearsal dinner** to Friday, Dec 18, **Smart casual**, and **Wedding ceremony** to Saturday, Dec 19, **Formal**. Leave both attendance boxes unchecked.
3. Click **Save trip details**. Check the city, two nights, weather and two events, then click **Confirm trip**.
4. Choose **Add manually** and **Save item** for each of these name/category pairs. Use Trousers / Trousers, T-shirt / T-shirt, Dress shirt / Dress shirt, and Suit / Formal outfit. Select **View packing plan**.
5. In the recording, the checklist starts at **4/7 selected · 3 missing**. The trousers cover travel and dinner. The dinner shirt and suit cover the two events. The return day still needs a fresh T-shirt.
6. Open **T-shirt**, select **I have one · Add item**, then reopen **T-shirt**. Mark each shirt as packed and go **Back to packing plan**. Add **Sleepwear** and, if required, **Warm coat** from their checklist rows. The recorded result at **08:24** is **7/7 selected · 0 missing**. Both shirts are packed. The remaining items are selected until you mark them packed.
7. Refresh to check that your plan persists. Use the top-left back arrow twice, then **Edit trip details**. Change Return to Dec 18. The Saturday event shows an error. Attempting to save focuses its Day field. Restore Dec 20 to correct it, or choose another valid event day.
8. Choose **Start over** and **Keep trip** to test cancellation. Choose **Start over** again and **Clear trip** to return home. Saved clothes remain available in normal mode.

**Weather can change the count.** The video shows a low of −3°C and a high of 5°C. The planner requires a warm coat below 5°C and suggests an optional light jacket from 5°C to below 15°C. At highs of 25°C or more, travel days need shorts. If weather is unavailable, try **Retry** or continue without the weather layer. Follow the required rows until **0 missing**. Use the fixed New York example below for identical results without a weather service.

## Fixed New York example

This separate example uses the rehearsal dinner and ceremony discussed in the design segment. It works offline with the standalone HTML. Allow about two minutes.

1. Open `/?demo`. Select **Start Planning a Trip**, choose **Yes, dinner and ceremony**, then **Confirm trip**.
2. Select **Use sample photo**, **Confirm 2 items**, then **View packing plan**. Expect **2 pieces**, **2/6 selected** and **4 missing**. The optional jacket does not count toward the six required pieces.
3. Open **Dress shirt**, enter a name and select **I have one · Add item**. Dinner now has a shirt and trousers. The formal outfit is still missing.
4. Inspect the trousers to see the three occasions they cover. Use the back arrow to return to the checklist. Open **T-shirt** to add a second one. Mark each shirt as packed individually.
5. Add a formal outfit and sleepwear. The required checklist should now read **6/6 selected · 0 missing**. Selecting a garment and marking it as packed are separate actions.
6. Choose **Start over** and **Keep trip** to check that progress survives cancellation. **Clear trip** resets the trip and leaves saved clothes intact in normal mode.

## Test, build and preview

Stop the development server or use another terminal in `demo/`.

```sh
npm test
npm run build
npm run preview
```

- `npm test` runs five Node tests covering item counts, reuse, optional and cold-weather layers, dates, laundry and input fallback.
- `npm run build` runs Vue type checking and Vite, then creates `dist/ClosetIQ.html` with embedded scripts, styles and the sample image.
- `npm run preview` serves the built app with the local API, normally at [http://localhost:4173/](http://localhost:4173/). Add `?demo` for the sample. Stop with Ctrl+C.
- **Offline option:** Open [demo/ClosetIQ.html](demo/ClosetIQ.html) directly in a browser and click **Try this trip**. For the fixed demo, append `?demo` to the file URL in the address bar. A file opened directly has no local API server. To refresh the checked-in copy after a build, copy `demo/dist/ClosetIQ.html` to `demo/ClosetIQ.html` from the repository root.

## Project structure and dependencies

| Path under `demo/` | Role |
| --- | --- |
| `src/App.vue`, `src/TripForm.vue`, `src/CityCard.vue` | Vue 3 navigation, input, date validation and trip confirmation |
| `src/Wardrobe.vue`, `src/Pack.vue`, `src/model.ts` | Garment entry, required and optional pieces, packing status and reuse |
| `src/weather.ts`, `src/store.ts`, `src/cloud.ts` | Open-Meteo requests, browser storage and optional Supabase synchronization |
| `vite.config.ts`, `server/openai.ts` | Local development and preview API middleware, validation and OpenAI calls |
| `api/trip.ts`, `api/clothes.ts` | Server functions for the two POST endpoints when hosted on Vercel |
| `supabase/schema.sql` | Optional wardrobe table and access policies |
| `tests/planner.test.mjs`, `scripts/offline.mjs` | Regression tests and standalone build |
| `package.json`, `package-lock.json` | Vue, Supabase JS, TypeScript, Vite, the Vue plugin and vue-tsc |

The browser sends AI requests to `POST /api/trip` and `POST /api/clothes` on the same origin. Vite starts the backend middleware with the frontend. No second server command is required. The core packing rules run locally. The regular app looks up places and weather through Open-Meteo without a key. It labels historical estimates and offers a retry when weather is unavailable.

## Optional services

Skip this section for the walkthrough. For optional features, create `.env.local` **once** in `demo/` by copying [.env.example](demo/.env.example). Use `Copy-Item .env.example .env.local` in PowerShell or `cp .env.example .env.local` in macOS/Linux. If the file exists, edit it directly. Restart the server after changing values.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-only key for parsing descriptions and suggesting clothes from uploaded photos |
| `OPENAI_MODEL` | Optional override for the default `gpt-4.1-mini` model |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Public client key for that project |

**AI.** For live recognition, create a project API key in the [OpenAI API dashboard](https://platform.openai.com/api-keys) and set `OPENAI_API_KEY` in `demo/.env.local`. The arrow beside the trip description and photo recognition may send text or image data to OpenAI and incur charges. Without a key, the endpoints return HTTP 503 and the app offers manual entry. Never commit a private key or put one in a `VITE_` variable.

**Accounts.** Create a Supabase project, run [schema.sql](demo/supabase/schema.sql) in its SQL editor, enable email/password sign-in and provide both public client settings above. Use **Sign in** to create your own test account and confirm your email if the project requires it. The first sign-in merges local clothes with the account. The wardrobe syncs across devices. The trip stays local. Signing out removes local account data and the active trip.

**Hosting.** For an optional Vercel deployment, set the project root to `demo`, use the Vite build and configure any required environment values there. A static HTML upload alone cannot serve the two API functions. No hosted instance is required for assessment.

## Known limitations and troubleshooting

| Symptom | What to check |
| --- | --- |
| npm cannot find `package.json` | Enter `ClosetIQ/demo`. In a ZIP, enter the extracted folder and then `demo`. |
| PowerShell blocks npm.ps1 | Run `npm.cmd ci`, `npm.cmd test` or `npm.cmd run dev` instead. |
| TypeScript test runner reports an unknown option | Check `node --version` and use Node 24. |
| Port 5173 is occupied | Use the port printed by Vite, or run `npm run dev -- --port 5180`. |
| AI or accounts are unavailable | The sample and manual entry work without setup. Check the optional variables and restart if needed. |
| Weather is unavailable | Check connectivity and select **Retry** on the packing plan. You can still enter garments. |

Packing suggestions use category and date rules. The cabin-case estimate covers selected clothing only and does not measure baggage or check airline restrictions.

Live photo recognition and account sync require external services and were outside the final clean-install check. The sample photo uses preset labels. The revised interface has not yet had another round of user testing on phones.

## Screenshots

The Boston examples below follow the task order. Weather readings can vary between runs.

| Trip notes | Event details | Travel wardrobe |
| --- | --- | --- |
| ![Manual form after automatic parsing was unavailable](screenshots/Screenshot%202026-12-17%20202657.png) | ![Two events with different dress codes](screenshots/Screenshot%202026-12-17%20202743.png) | ![Four garments chosen for the wedding weekend](screenshots/Screenshot%202026-12-17%20202927.png) |

| Initial plan | Completed selection |
| --- | --- |
| ![Four selected and three missing](screenshots/Screenshot%202026-12-17%20203231.png) | ![Seven selected and both T-shirts marked packed](screenshots/Screenshot%202026-12-17%20203039.png) |

| Shortened trip | Date conflict | Reset confirmation |
| --- | --- | --- |
| ![Return changed to Friday](screenshots/Screenshot%202026-12-17%20203340.png) | ![Saturday ceremony requires a new date](screenshots/Screenshot%202026-12-17%20203348.png) | ![Keep trip or clear trip](screenshots/Screenshot%202026-12-17%20203400.png) |

## Design and evaluation

- **Original design.** The [Phase 3 interactive prototype and source](https://github.com/Offsideplayer24/ClosetIQ/tree/51972e666baeb586d68c4a3d1ef99cae98accf97/demo) show the original four-screen flow. [Download the original HTML](https://github.com/Offsideplayer24/ClosetIQ/raw/51972e666baeb586d68c4a3d1ef99cae98accf97/demo/ClosetIQ.html) and open it locally. Choose **Try this trip** and include dinner. Add a dress shirt from the carry-on view to see the dinner check mark while the wedding outfit stays open. The current interface is implemented in [Vue components and CSS](demo/src).
- **Research.** See the [interview questions](Reports_Eval%20Materials/ClosetIQ%20First%20round%20user%20Interview%20Template%20%28do%20not%20fill%20this%20file%2C%20create%20a%20copy%29.pdf) and [Phase 2 findings](Reports_Eval%20Materials/CS5340%20ClosetIQ%20%28F26_4%29%20Phase%202.pdf). The wedding example came from an interview about an unexpected dinner dress code.
- **User testing.** The [session tasks, prompts and results](Reports_Eval%20Materials/ClosetIQ_Usability_Report_Module10_Discussion_1.pdf) cover planning the trip, completing the dinner outfit and reviewing the plan. Three participants tried the earlier prototype in person while thinking aloud. One completed planning independently, all three covered dinner independently, and two reviewed the plan independently. Mean SUS was 94.17/100.
- **Changes.** The [Phase 4 evaluation report](Reports_Eval%20Materials/ClosetIQ%20Phase%204%20Report.pdf) includes the test method and findings (pp. 2–3), a Nielsen heuristic review (pp. 4–5), before-and-after comparisons (pp. 6–10) and verification (p. 11). Seven of eight inspection findings were addressed. Whether users discover the lower rows on small screens remains open.
- **Accessibility.** The checklist combines text, symbols and color. [TripForm.vue](demo/src/TripForm.vue) associates a date error with its field and moves focus there after an invalid submission. [Pack.vue](demo/src/Pack.vue) exposes each multi-item packing toggle's pressed state and announces weather changes. These implementation checks do not establish screen-reader usability.

## AI usage

| Tool | How we used it |
| --- | --- |
| **Claude** (Anthropic), through Claude Code | Helped write and test the Phase 4 code: trip planning, weather, the AI and account features, and the packing checklist. Also helped draft the usability-test kit, README text, before-and-after screenshots and presentation notes. |
| **Codex** (OpenAI) | Assisted with the Phase 3 prototype, the heuristic walkthrough of build `d266ba5`, regression checks, documentation and video editing. |
| **ChatGPT** (OpenAI) | Grouped session observations into themes and proposed severity ratings in the Module 10 usability report (Steps 6–7). The team reviewed and adjusted the results. |
| **AI image generation** | Created the sample clothing photo, `demo/src/sample.jpg` (a T-shirt and trousers), used in demo mode. It is a placeholder, not a photo of real clothes. |
| **OpenAI API** (`gpt-4.1-mini`) | Optional feature inside the app: reads a trip description and suggests clothing names and categories from a photo. It runs only when a key is set. |

The team reviewed, tested and edited all AI-assisted code and writing. Usability-test observations come from real sessions with participants. AI was used to organize and analyze them, not to create them.

## Credits

**Data and services**

- Weather, historical weather and place search: [Open-Meteo](https://open-meteo.com), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Place search uses [GeoNames](https://www.geonames.org) data (CC BY 4.0).
- Optional accounts and cloud storage: [Supabase](https://supabase.com).
- Optional AI features: [OpenAI API](https://platform.openai.com).

**Open-source libraries** (versions are pinned in `demo/package-lock.json`)

| Library | License |
| --- | --- |
| [Vue](https://vuejs.org) | MIT |
| [Vite](https://vite.dev) and [@vitejs/plugin-vue](https://github.com/vitejs/vite-plugin-vue) | MIT |
| [TypeScript](https://www.typescriptlang.org) | Apache-2.0 |
| [vue-tsc](https://github.com/vuejs/language-tools) | MIT |
| [@supabase/supabase-js](https://github.com/supabase/supabase-js) | MIT |
