import { useEffect, useState } from 'react'
import SearchBar from './components/SearchBar.jsx'
import WeatherCard from './components/WeatherCard.jsx'
import Loading from './components/Loading.jsx'
import ErrorMessage from './components/Error.jsx'
import { getWeatherByCity, getWeatherByCoords } from './api.js'

const FAVORITES_KEY = 'weather-dashboard-favorites'

export default function App() {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [darkMode, setDarkMode] = useState(false)
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem(FAVORITES_KEY)
    return saved ? JSON.parse(saved) : []
  })

  // Load a default city once, when the app first mounts.
  useEffect(() => {
    handleSearch('Kuala Lumpur')
  }, [])

  // Keep favorites in sync with localStorage whenever they change.
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  }, [favorites])

  async function handleSearch(city) {
    setLoading(true)
    setError(null)
    try {
      const data = await getWeatherByCity(city)
      setWeather(data)
    } catch (err) {
      setError(err.message)
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const data = await getWeatherByCoords(
            position.coords.latitude,
            position.coords.longitude
          )
          setWeather(data)
        } catch (err) {
          setError(err.message)
        } finally {
          setLoading(false)
        }
      },
      () => {
        setError('Permission denied. Enable location access and try again.')
        setLoading(false)
      }
    )
  }

  function toggleFavorite() {
    if (!weather) return
    setFavorites((prev) =>
      prev.includes(weather.name)
        ? prev.filter((c) => c !== weather.name)
        : [...prev, weather.name]
    )
  }

  const isFavorite = weather && favorites.includes(weather.name)

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <div className="app-shell">
        <header className="app-header">
          <h1>Weather Dashboard</h1>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode((d) => !d)}
            title="Toggle dark mode"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </header>

        <SearchBar onSearch={handleSearch} onUseLocation={handleUseLocation} />

        {favorites.length > 0 && (
          <div className="favorites">
            {favorites.map((city) => (
              <button key={city} className="favorite-chip" onClick={() => handleSearch(city)}>
                ⭐ {city}
              </button>
            ))}
          </div>
        )}

        <main className="content">
          {loading && <Loading />}
          {!loading && error && <ErrorMessage message={error} />}
          {!loading && !error && weather && (
            <>
              <WeatherCard data={weather} />
              <button className="favorite-toggle" onClick={toggleFavorite}>
                {isFavorite ? '★ Remove favorite' : '☆ Add to favorites'}
              </button>
            </>
          )}
        </main>

        <footer className="app-footer">
          Data from <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">OpenWeatherMap</a>
        </footer>
      </div>
    </div>
  )
}
