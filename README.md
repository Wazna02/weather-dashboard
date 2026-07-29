# 🌤️ Weather Dashboard

A React + Vite weather app that lets you search any city and see its current
temperature, humidity, wind speed, and condition, powered by the
OpenWeatherMap API.

## Features

- 🌍 Search weather by city name
- 📍 "Use my location" (browser geolocation)
- 🌡️ Temperature, feels-like, humidity, and wind speed
- ☁️ Weather condition with icon
- 🌙 Dark mode toggle
- ⭐ Save favorite cities (stored in your browser)
- ⏳ Loading and error states

## Getting Started

### 1. Install dependencies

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

## Project Structure

```
weather-dashboard/
├── src/
│   ├── components/
│   │   ├── SearchBar.jsx    # Input + search/location buttons
│   │   ├── WeatherCard.jsx  # Displays the weather result
│   │   ├── Loading.jsx      # Spinner shown while fetching
│   │   └── Error.jsx        # Friendly error message
│   ├── App.jsx              # Main app logic and state
│   ├── App.css              # Styling
│   ├── main.jsx             # React entry point
│   └── api.js                # OpenWeatherMap API calls
├── package.json
└── README.md
```

## Building for Production

```bash
npm run build
```

This creates an optimized `dist/` folder you can deploy to Vercel, Netlify,
GitHub Pages, or any static host.

## Tech Stack

- React 18
- Vite
- Axios
- OpenWeatherMap Current Weather API
