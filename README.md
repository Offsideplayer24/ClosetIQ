# ClosetIQ

CS 5340 Human-Computer Interaction | Group 5 (F26_5)

## Team Members

- Alexander Li
- Chao Qin
- Kaushal Nair
- Taniya Mary Varghese

## Project Description

ClosetIQ is a planned AI-assisted mobile application focused on travel packing and wardrobe organization. The project explores the challenges people face when deciding what to pack for different trips, such as forgetting essential items, bringing clothing that does not suit the weather, activities, or dress code, and buying items they already own.

## Phase 3 demo

Download [ClosetIQ.html](https://github.com/Offsideplayer24/ClosetIQ/raw/refs/heads/main/demo/ClosetIQ.html) and open it in a browser. The mobile-first demo runs offline with a sample New York wedding itinerary, weather forecast, and photo recognition results.

Try adding the rehearsal dinner to the trip. A dress shirt and the same trousers worn on travel days cover dinner, while the packing plan still flags the formal wedding outfit.

Next, we plan to test whether travelers understand which items they can reuse and what they still need. Later iterations can support more trip types and add AI-assisted itinerary planning and photo recognition while keeping clothing choices editable.

## Using ClosetIQ for real trips

The app now plans any trip, not only the sample wedding:

- **Trip details:** describe the trip in a sentence, or fill in a form (destination, dates, events and their dress codes). Travel days are added automatically.
- **Weather:** live forecast from [Open-Meteo](https://open-meteo.com) (free, no key). Trips more than about 16 days away use last year's weather for the same dates, labeled "typical".
- **Packing rules:** each dress code maps to clothing categories; warm days swap trousers for shorts, cool or cold days add a jacket or coat. One owned piece covers every occasion that needs its category.
- **Saved clothes:** the wardrobe and the current trip are saved in the browser, so a reload keeps them. Clothes stay saved for the next trip.
- **Photos:** take or upload a photo of clothes. With AI enabled the app suggests names and categories; you can always edit them.

Open `ClosetIQ.html?demo` (or `http://localhost:5173/?demo`) for the original offline walkthrough: any text opens the sample wedding and nothing is saved. Use this for usability tests.

### Run it locally with AI

```bash
cd demo
npm ci
cp .env.example .env.local   # then paste your OpenAI key into .env.local
npm run dev                  # http://localhost:5173
```

The key stays on the server: the browser calls `/api/trip` and `/api/clothes`, and the dev server forwards them to OpenAI (`server/openai.ts`). Without a key, or in the offline HTML file, the app falls back to the form and to manual naming. Set `OPENAI_MODEL` in `.env.local` to use a different model (default `gpt-4.1-mini`).

### Accounts (optional)

Signing in saves the closet to an account, so it opens on any phone or computer. Without accounts configured, the app keeps working and saves on the device only.

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project, open **SQL Editor**, paste `demo/supabase/schema.sql`, and run it. It creates the `closet_items` table with row-level security, so each user can read and change only their own clothes.
3. Under **Authentication → Sign In / Providers → Email**, choose whether new users must confirm their email.
4. Copy **Project URL** and the **anon public** key from **Project Settings → API** into `demo/.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart `npm run dev`. On Vercel, add the same two variables.

Clothes already on the device move into the account at first sign-in. Signing out removes the closet and current trip from the device.

### Deploy

Import the repository into [Vercel](https://vercel.com) with **Root Directory** `demo` (it detects Vite), then add `OPENAI_API_KEY` under Settings → Environment Variables. The functions in `demo/api/` serve the AI endpoints.
