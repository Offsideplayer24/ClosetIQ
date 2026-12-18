# ClosetIQ

**CS 5340 Human–Computer Interaction, Group 4 (F26_4), Phase 4**

Alexander Li, Chao Qin, Kaushal Nair and Taniya Mary Varghese

ClosetIQ helps travelers check whether the clothes they own cover every event on a trip. A New York wedding guest can reuse one pair of trousers for travel and dinner, add a dress shirt for Friday, and still see that Saturday's ceremony needs a formal outfit.

[GitHub repository](https://github.com/Offsideplayer24/ClosetIQ) · [Download the standalone HTML](https://github.com/Offsideplayer24/ClosetIQ/raw/refs/heads/main/demo/ClosetIQ.html)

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

## Check the main workflow in two minutes

1. Open `/?demo`. Select **Start Planning a Trip**, choose **Yes, dinner and ceremony**, then **Confirm trip**.
2. Select **Use sample photo**, **Confirm 2 items**, then **View packing plan**. Expect **2 pieces**, **2/6 selected** and **4 missing**. The optional jacket does not count toward the six required pieces.
3. Open **Dress shirt**, enter a name and select **I have one · Add item**. Dinner now has a shirt and trousers. The formal outfit is still missing.
4. Inspect the trousers to see the three occasions they cover. Use the back arrow to return to the checklist. Open **T-shirt** to add a second one. Mark each shirt as packed individually.
5. Add a formal outfit and sleepwear. The required checklist should now read **6/6 selected · 0 missing**. Selecting a garment and marking it as packed are separate actions.
6. Choose **Start over** and **Keep trip** to check that progress survives cancellation. **Clear trip** resets the trip and leaves saved clothes intact in normal mode.

For a custom trip, open `/`, enter a city such as Boston and choose **Start Planning a Trip**. Set the dates and add events. After saving, confirm the trip and use **Add manually**. Refresh the page to check persistence. If you shorten the trip past an event, choose a new date or remove the event before saving.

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

**AI.** Enter a server key only if you want to use the external service. The arrow beside the trip description and photo recognition may send text or image data to OpenAI and incur charges. Without a key, the endpoints return HTTP 503 and the app offers manual entry. Never commit a private key or put one in a `VITE_` variable.

**Accounts.** Create a Supabase project, run [schema.sql](demo/supabase/schema.sql) in its SQL editor, enable email/password sign-in and provide both public client settings above. Use **Sign in** to create your own test account and confirm your email if the project requires it. The first sign-in merges local clothes with the account. The wardrobe syncs across devices. The trip stays local. Signing out removes local account data and the active trip.

**Hosting.** For an optional Vercel deployment, set the project root to `demo`, use the Vite build and configure any required environment values there. A static HTML upload alone cannot serve the two API functions. No hosted instance is required for assessment.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| npm cannot find `package.json` | Enter `ClosetIQ/demo`. In a ZIP, enter the extracted folder and then `demo`. |
| PowerShell blocks npm.ps1 | Run `npm.cmd ci`, `npm.cmd test` or `npm.cmd run dev` instead. |
| TypeScript test runner reports an unknown option | Check `node --version` and use Node 24. |
| Port 5173 is occupied | Use the port printed by Vite, or run `npm run dev -- --port 5180`. |
| AI or accounts are unavailable | The sample and manual entry work without setup. Check the optional variables and restart if needed. |
| Weather is unavailable | Check connectivity and select **Retry** on the packing plan. You can still enter garments. |

Packing suggestions use category and date rules. The cabin-case estimate covers selected clothing only and does not measure baggage or check airline restrictions.


## Final Demo

The screenshots below are from the demo shown in the final video.

![Final demo screenshot 1](screenshots/Screenshot%202026-12-17%20202615.png)

![Final demo screenshot 2](screenshots/Screenshot%202026-12-17%20202657.png)

![Final demo screenshot 3](screenshots/Screenshot%202026-12-17%20202743.png)

![Final demo screenshot 4](screenshots/Screenshot%202026-12-17%20202804.png)

![Final demo screenshot 5](screenshots/Screenshot%202026-12-17%20202927.png)

![Final demo screenshot 6](screenshots/Screenshot%202026-12-17%20203039.png)

![Final demo screenshot 7](screenshots/Screenshot%202026-12-17%20203231.png)

![Final demo screenshot 8](screenshots/Screenshot%202026-12-17%20203340.png)

![Final demo screenshot 9](screenshots/Screenshot%202026-12-17%20203348.png)

![Final demo screenshot 10](screenshots/Screenshot%202026-12-17%20203400.png)



### Final demo Video

Add Google drive link here


## AI usage

| Tool | How we used it |
| --- | --- |
| **Claude** (Anthropic), through Claude Code | Helped write and test the Phase 4 code: trip planning, weather, the AI and account features, and the packing checklist. Also helped draft the usability-test kit, README text, before-and-after screenshots and presentation notes. |
| **Codex** (OpenAI) | Ran the AI-assisted heuristic walkthrough of build `d266ba5` described in the Phase 4 report. |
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
