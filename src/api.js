import axios from 'axios'
import { createPlace, toReport } from './lib/weather.js'

// The key lives in a .env file (see .env.example) so it isn't committed.
// Vite still bundles it into the built site, so anyone visiting a deployed
// copy can read it. See "Before you deploy" in the README.
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org'

export const hasApiKey = Boolean(API_KEY) && API_KEY !== 'your_api_key_here'

async function request(path, params, signal) {
  try {
    const response = await axios.get(`${BASE_URL}${path}`, {
      params: { ...params, appid: API_KEY },
      signal,
      timeout: 12000,
    })
    return response.data
  } catch (error) {
    if (axios.isCancel(error)) throw error
    throw new Error(describeFailure(error))
  }
}

function describeFailure(error) {
  const status = error.response?.status
  if (status === 401) {
    return 'OpenWeatherMap rejected the API key. Check it in your .env file. New keys can take an hour or so to activate.'
  }
  if (status === 429) {
    return 'The API key has reached its request limit. Wait a minute, then refresh.'
  }
  if (!error.response) {
    return "Can't reach OpenWeatherMap. Check your internet connection, then try again."
  }
  return `OpenWeatherMap returned an error (${status}). Try again in a few minutes.`
}

export const isCancelled = axios.isCancel

/** Up to five places matching what was typed. */
export async function searchPlaces(query, signal) {
  // The API expects "London,CA" with no space after the comma.
  const q = query.replace(/\s*,\s*/g, ',')
  const results = await request('/geo/1.0/direct', { q, limit: 5 }, signal)
  const unique = new Map(results.map(createPlace).map((place) => [place.id, place]))
  return [...unique.values()]
}

/** The best match for a city name. */
export async function findPlace(query, signal) {
  const [place] = await searchPlaces(query, signal)
  if (!place) {
    throw new Error(`No city found for "${query}". Check the spelling, or add a country, like "London, CA".`)
  }
  return place
}

/** Names a pair of coordinates. Rounded to about 1 km before it is used or saved. */
export async function findPlaceAt(lat, lon, signal) {
  const coords = { lat: Number(lat.toFixed(2)), lon: Number(lon.toFixed(2)) }
  const [match] = await request('/geo/1.0/reverse', { ...coords, limit: 1 }, signal)
  return createPlace({ name: 'Your location', ...match, ...coords })
}

/** Everything the dashboard shows for one place. */
export async function getReport(place, signal) {
  const params = { lat: place.lat, lon: place.lon }
  const [current, forecast, air] = await Promise.all([
    request('/data/2.5/weather', { ...params, units: 'metric' }, signal),
    request('/data/2.5/forecast', { ...params, units: 'metric' }, signal),
    // Air quality is an extra: the rest still works without it.
    request('/data/2.5/air_pollution', params, signal).catch(() => null),
  ])
  return toReport(place, current, forecast, air)
}
