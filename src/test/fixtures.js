// Responses in the shape OpenWeatherMap documents, for a city at UTC+8.

const OFFSET = 8 * 3600
export const NOON = Date.UTC(2026, 0, 5, 4) / 1000 // Monday 5 January, 12:00 local

const entry = (dt, temp, { id = 802, icon = '03d', description = 'scattered clouds', pop } = {}) => ({
  dt,
  main: { temp, feels_like: temp + 3, humidity: 74, pressure: 1010 },
  weather: [{ id, icon, description }],
  wind: { speed: 5, deg: 225, gust: 8 },
  visibility: 10000,
  ...(pop != null && { pop }),
})

export const current = (temp = 31) => ({
  ...entry(NOON, temp),
  timezone: OFFSET,
  sys: { sunrise: NOON - 4.6 * 3600, sunset: NOON + 7.4 * 3600 },
})

const TEMPS = [32, 31, 28, 27, 26, 25, 27, 31]
export const forecast = {
  list: Array.from({ length: 40 }, (_, i) => {
    const dt = NOON + (i * 3 + 2) * 3600 // 14:00 local, then every 3 hours
    const hour = (14 + i * 3) % 24
    const night = hour < 7 || hour > 19
    const temp = TEMPS[i % 8] + Math.floor(i / 8) * 0.6
    return hour === 17 && i !== 17
      ? entry(dt, temp, { id: 501, icon: '10d', description: 'moderate rain', pop: 0.7 })
      : entry(dt, temp, { icon: night ? '03n' : '03d', pop: 0.1 })
  }),
}

export const air = { list: [{ main: { aqi: 2 }, components: { pm2_5: 14.2 } }] }

export const londons = [
  { name: 'London', state: 'England', country: 'GB', lat: 51.507, lon: -0.128 },
  { name: 'London', state: 'Ontario', country: 'CA', lat: 42.983, lon: -81.243 },
]
