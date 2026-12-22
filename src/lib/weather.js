// Pure functions that turn OpenWeatherMap responses into what the UI needs.
// Times are Unix seconds, temperatures Celsius, speeds metres per second.

const HOUR = 3600
const DAY = 24 * HOUR
const SLOT = 3 * HOUR
const SLOTS_IN_24H = 9 // both ends included

export function createPlace({ name, state, country, lat, lon }) {
  return { id: `${lat.toFixed(2)},${lon.toFixed(2)}`, name, state, country, lat, lon }
}

const countryNames = new Intl.DisplayNames('en', { type: 'region' })

export function describePlace({ state, country }) {
  return [state, country && countryNames.of(country)].filter(Boolean).join(', ')
}

/** Groups OpenWeatherMap condition codes into the kinds we draw. */
export function conditionKind(code) {
  if (code < 300) return 'storm'
  if (code < 600) return 'rain'
  if (code < 700) return 'snow'
  if (code < 800) return 'mist'
  if (code === 800) return 'clear'
  if (code <= 802) return 'partly'
  return 'cloud'
}

function toConditions(entry) {
  const [weather] = entry.weather
  return {
    time: entry.dt,
    temp: entry.main.temp,
    feelsLike: entry.main.feels_like,
    humidity: entry.main.humidity,
    pressure: entry.main.pressure,
    visibility: entry.visibility,
    windSpeed: entry.wind.speed,
    windGust: entry.wind.gust,
    windDeg: entry.wind.deg,
    kind: conditionKind(weather.id),
    description: capitalize(weather.description),
    isNight: weather.icon.endsWith('n'),
    rainChance: entry.pop ?? 0,
  }
}

export function toReport(place, current, forecast, air) {
  const now = toConditions(current)
  const slots = forecast.list.map(toConditions)
  const offset = current.timezone
  const airNow = air?.list?.[0]
  return {
    place,
    offset,
    now,
    sunrise: current.sys.sunrise || null,
    sunset: current.sys.sunset || null,
    slots,
    days: groupByDay(slots, now, offset),
    air: airNow ? { index: airNow.main.aqi, pm25: airNow.components.pm2_5 } : null,
    fetchedAt: Date.now(),
  }
}

/** One summary per calendar day in the city's own time zone. */
export function groupByDay(slots, now, offset) {
  const today = dateKey(now.time, offset)
  const groups = new Map()
  for (const slot of slots) {
    const key = dateKey(slot.time, offset)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(slot)
  }

  return [...groups]
    // The last day is often cut short, which would give a misleading high and low.
    .filter(([key, group]) => key === today || group.length >= 5)
    .slice(0, 5)
    .map(([key, group]) => {
      const isToday = key === today
      const temps = group.map((slot) => slot.temp)
      if (isToday) temps.push(now.temp)
      return {
        key,
        time: group[0].time,
        isToday,
        slots: group,
        low: Math.min(...temps),
        high: Math.max(...temps),
        rainChance: Math.max(...group.map((slot) => slot.rainChance)),
        kind: dayKind(group),
      }
    })
}

function dayKind(slots) {
  const wettest = slots.reduce((a, b) => (b.rainChance > a.rainChance ? b : a))
  if (wettest.rainChance >= 0.5) return wettest.kind
  const daytime = slots.filter((slot) => !slot.isNight)
  const counts = {}
  for (const { kind } of daytime.length ? daytime : slots) counts[kind] = (counts[kind] ?? 0) + 1
  return Object.keys(counts).reduce((a, b) => (counts[b] > counts[a] ? b : a))
}

export function next24Hours(slots) {
  return slots.slice(0, SLOTS_IN_24H)
}

/** One plain sentence about rain or snow in the next 24 hours. */
export function rainOutlook(slots, offset) {
  const upcoming = next24Hours(slots)
  const peak = Math.max(0, ...upcoming.map((slot) => slot.rainChance))
  const likely = upcoming.find((slot) => slot.rainChance >= 0.5)
  if (likely) {
    const what = likely.kind === 'snow' ? 'Snow' : 'Rain'
    return `${what} likely around ${formatTime(likely.time, offset)}, ${formatPercent(likely.rainChance)} chance.`
  }
  if (peak >= 0.2) return `Mostly dry for 24 hours, with up to a ${formatPercent(peak)} chance of rain.`
  return 'No rain expected in the next 24 hours.'
}

/** Which sky to paint behind the current conditions. */
export function skyTone({ now, sunrise, sunset }) {
  const open = now.kind === 'clear' || now.kind === 'partly'
  const nearHorizon = [sunrise, sunset].some((t) => t && Math.abs(now.time - t) < 0.75 * HOUR)
  if (open && nearHorizon) return 'dusk'
  if (now.isNight) return 'night'
  if (open) return 'clear'
  if (now.kind === 'rain' || now.kind === 'storm') return 'rain'
  return 'cloud'
}

/** Position of a time across evenly spaced 3-hour columns, 0 to 1. */
function columnPosition(time, slots) {
  return (0.5 + (time - slots[0].time) / SLOT) / slots.length
}

/** Stretches of night across the chart, as fractions of its width. */
export function nightBands(slots, sunrise, sunset) {
  if (!sunrise || !sunset || !slots.length) return []
  const bands = []
  for (let day = -1; day <= 6; day++) {
    const start = Math.max(0, columnPosition(sunset + day * DAY, slots))
    const end = Math.min(1, columnPosition(sunrise + (day + 1) * DAY, slots))
    if (end > start) bands.push({ start, end })
  }
  return bands
}

// ---- Formatting ----

// Shifting the time and formatting as UTC shows the city's clock, not the viewer's.
function format(time, offset, options) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format((time + offset) * 1000)
}

export function dateKey(time, offset) {
  return new Date((time + offset) * 1000).toISOString().slice(0, 10)
}

export const formatTime = (time, offset) =>
  format(time, offset, { hour: '2-digit', minute: '2-digit' })

export const formatWeekday = (time, offset) => format(time, offset, { weekday: 'long' })

export const formatDate = (time, offset) =>
  format(time, offset, { weekday: 'long', day: 'numeric', month: 'long' })

export const formatPercent = (fraction) => `${Math.round(fraction * 100)}%`

export function formatTemp(celsius, units) {
  const value = Math.round(units === 'imperial' ? celsius * 1.8 + 32 : celsius)
  return `${value === 0 ? 0 : value}°` // avoids "-0°"
}

export function formatSpeed(metresPerSecond, units) {
  return units === 'imperial'
    ? `${Math.round(metresPerSecond * 2.23694)} mph`
    : `${Math.round(metresPerSecond * 3.6)} km/h`
}

export function formatDistance(metres, units) {
  // The API caps visibility at 10 km.
  const more = metres >= 10000 ? ' or more' : ''
  const value = units === 'imperial' ? metres / 1609.34 : metres / 1000
  const unit = units === 'imperial' ? 'mi' : 'km'
  return `${value < 10 && value % 1 ? value.toFixed(1) : Math.round(value)} ${unit}${more}`
}

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export const windOrigin = (degrees) => COMPASS[Math.round(degrees / 45) % 8]

const AIR_LABELS = ['Good', 'Fair', 'Moderate', 'Poor', 'Very poor']
export const airLabel = (index) => AIR_LABELS[index - 1] ?? 'Unknown'

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
