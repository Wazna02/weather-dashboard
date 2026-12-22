# 🌤️ Weather Dashboard

A React + Vite weather app: current conditions, a 5-day forecast and air
quality for any city, powered by the OpenWeatherMap API.

## Features

- 🌍 City search with suggestions, so you can tell London, UK from London, Canada
- 📍 "Use my location" (browser geolocation)
- 📈 24-hour temperature chart, with night hours shaded
- 📅 5-day forecast. Pick a day to see it in the chart
- ☔ A one-line rain outlook for the next 24 hours
- 💨 Air quality, humidity, wind, pressure, visibility, sunrise and sunset
- 🎨 Background that follows the sky in that city: day, dusk, night, cloud or rain
- 🌡️ °C / °F switch
- 🌙 Light and dark themes, starting with your system's setting
- ⭐ Saved cities. Your last city, units and theme are remembered too
- ♿ Works with a keyboard and screen readers, and on phones

## Getting Started

### 1. Install dependencies

You need Node.js 22.12 or newer.

```bash
npm install
```

### 2. Get a free OpenWeatherMap API key

1. Create a free account at https://openweathermap.org/api
2. Go to your account's "API keys" tab and copy your key
3. Note: new keys can take up to ~1 hour to activate

### 3. Add your API key

Copy `.env.example` to a new file called `.env`:

```bash
cp .env.example .env
```

Then open `.env` and paste your key:

```
VITE_OPENWEATHER_API_KEY=your_actual_key_here
```

### 4. Run the app

```bash
npm run dev
```

Open the URL shown in your terminal (usually http://localhost:5173).

## Running the tests

```bash
npm test
```

The tests use sample responses, so they don't need an API key.

## Project Structure

```
weather-dashboard/
├── src/
│   ├── components/              # What you see on the page
│   ├── hooks/
│   │   ├── useWeather.js        # Loading, errors, cancelling, refreshing
│   │   └── useSetting.js        # State that is remembered between visits
│   ├── lib/
│   │   ├── weather.js           # Turns API data into what the page shows
│   │   ├── geolocation.js       # Browser location, with clear errors
│   │   └── storage.js           # Safe reading and writing of saved data
│   ├── test/                    # Tests and sample API responses
│   ├── api.js                   # OpenWeatherMap API calls
│   ├── App.jsx                  # Puts it all together
│   └── App.css                  # Styling
└── index.html
```

## Building for Production

```bash
npm run build
```

This creates an optimized `dist/` folder you can deploy to Vercel, Netlify,
GitHub Pages, or any static host.

### Before you deploy

Keeping the key in `.env` keeps it out of GitHub, but Vite copies it into the
built site, where any visitor can find it. For a public site, use a separate
free key that you can replace, or move the API calls into a small serverless
function that holds the key.

On GitHub Pages, also set `base: '/weather-dashboard/'` in `vite.config.js`.

## Tech Stack

- React 18
- Vite
- Axios
- Vitest and Testing Library
- OpenWeatherMap: Current Weather, 5 Day / 3 Hour Forecast, Air Pollution and
  Geocoding APIs (all on the free plan)
