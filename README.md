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

- **Trip details:** fill in a form (destination, dates, events and their dress codes). Travel days are added automatically.
- **Weather:** live forecast from [Open-Meteo](https://open-meteo.com) (free, no key). Trips more than about 16 days away use last year's weather for the same dates, labeled "typical".
- **Packing rules:** each dress code maps to clothing categories; warm days swap trousers for shorts, cool or cold days add a jacket or coat. One owned piece covers every occasion that needs its category.
- **Saved clothes:** the wardrobe and the current trip are saved in the browser, so a reload keeps them. Clothes stay saved for the next trip.
- **Photos:** take or upload a photo of clothes. Name each piece and pick its category.

Open `ClosetIQ.html?demo` (or `http://localhost:5173/?demo`) for the original offline walkthrough: any text opens the sample wedding and nothing is saved. Use this for usability tests.

### Run it locally

```bash
cd demo
npm ci
npm run dev   # http://localhost:5173
```

`npm run build` also writes the single-file offline version to `dist/ClosetIQ.html`.
