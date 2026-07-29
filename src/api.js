import axios from 'axios'

// Your API key lives in a .env file (see .env.example) so it never gets
// committed to GitHub by accident.
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

/**
 * Fetches current weather for a city name, e.g. "London" or "Kuala Lumpur".
 * Throws an Error with a friendly message if the city isn't found or the
 * request fails.
 */
export async function getWeatherByCity(city) {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: city,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(`Couldn't find a city called "${city}". Check the spelling and try again.`)
    }
    if (error.response?.status === 401) {
      throw new Error('Invalid API key. Double-check your .env file.')
    }
    throw new Error('Something went wrong fetching the weather. Please try again.')
  }
}

/**
 * Fetches current weather using latitude/longitude, used by the
 * "Use My Location" bonus feature.
 */
export async function getWeatherByCoords(lat, lon) {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    throw new Error('Could not fetch weather for your location.')
  }
}
