import { useEffect, useLayoutEffect, useState } from 'react'
import SearchBar from './components/SearchBar.jsx'
import Favorites from './components/Favorites.jsx'
import SkyPanel from './components/SkyPanel.jsx'
import DailyForecast from './components/DailyForecast.jsx'
import Details from './components/Details.jsx'
import Loading from './components/Loading.jsx'
import ErrorMessage from './components/ErrorMessage.jsx'
import SetupHelp from './components/SetupHelp.jsx'
import Icon from './components/Icon.jsx'
import { findPlace, findPlaceAt, hasApiKey } from './api.js'
import { useSetting } from './hooks/useSetting.js'
import { useWeather } from './hooks/useWeather.js'
import { getPosition } from './lib/geolocation.js'
import { readFavorites, writeFavorites } from './lib/storage.js'
import { createPlace, formatTemp } from './lib/weather.js'

const DEFAULT_PLACE = createPlace({ name: 'Kuala Lumpur', country: 'MY', lat: 3.15, lon: 101.69 })

const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false

export default function App() {
  const [theme, setTheme] = useSetting('theme', prefersDark() ? 'dark' : 'light')
  const [units, setUnits] = useSetting('units', 'metric')
  const [lastPlace, setLastPlace] = useSetting('last-place', DEFAULT_PLACE)
  const [favorites, setFavorites] = useState(readFavorites)
  const [selectedDay, setSelectedDay] = useState(null)
  const { report, error, loading, load, refresh } = useWeather()

  useEffect(() => writeFavorites(favorites), [favorites])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Open on the last place viewed. Runs once, when the app first mounts.
  useEffect(() => {
    if (hasApiKey) load(async () => lastPlace)
  }, [])

  useEffect(() => {
    if (!report) return
    setLastPlace(report.place)
    document.title = `${formatTemp(report.now.temp, units)} ${report.place.name} | Weather Dashboard`
  }, [report, units])

  const placeId = report?.place.id
  useEffect(() => setSelectedDay(null), [placeId])

  function handleUseLocation() {
    load(async (signal) => {
      const { latitude, longitude } = await getPosition()
      return findPlaceAt(latitude, longitude, signal)
    })
  }

  async function handleOpenFavorite(favorite) {
    if (!favorite.needsLookup) {
      load(async () => favorite)
      return
    }
    const found = await load((signal) => findPlace(favorite.name, signal))
    if (!found) return
    setFavorites((all) => [
      ...new Map(
        all
          .map((item) => (item.id === favorite.id ? found.place : item))
          .map((item) => [item.id, item]),
      ).values(),
    ])
  }

  const isFavorite = favorites.some((item) => item.id === placeId)

  function toggleFavorite() {
    setFavorites((all) =>
      isFavorite ? all.filter((item) => item.id !== placeId) : [...all, report.place],
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Dashboard</h1>
        <div className="app-settings">
          <div className="unit-switch" role="group" aria-label="Units">
            <button aria-pressed={units === 'metric'} aria-label="Celsius" onClick={() => setUnits('metric')}>
              °C
            </button>
            <button aria-pressed={units === 'imperial'} aria-label="Fahrenheit" onClick={() => setUnits('imperial')}>
              °F
            </button>
          </div>
          <button
            className="icon-button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
            title={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>

      {!hasApiKey ? (
        <SetupHelp />
      ) : (
        <>
          <SearchBar
            onSearch={(query) => load((signal) => findPlace(query, signal))}
            onSelect={(place) => load(async () => place)}
            onUseLocation={handleUseLocation}
          />
          <Favorites places={favorites} activeId={placeId} onOpen={handleOpenFavorite} />

          <main aria-busy={loading}>
            {error && <ErrorMessage message={error} />}
            {!report && loading && <Loading />}
            {report && (
              <div className={loading ? 'report is-loading' : 'report'}>
                <SkyPanel
                  report={report}
                  units={units}
                  selectedDay={selectedDay}
                  onClearDay={() => setSelectedDay(null)}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                  onRefresh={refresh}
                  loading={loading}
                />
                <DailyForecast
                  report={report}
                  units={units}
                  selectedDay={selectedDay}
                  onSelectDay={setSelectedDay}
                />
                <Details report={report} units={units} />
              </div>
            )}
          </main>
        </>
      )}

      <footer className="app-footer">
        Weather data from{' '}
        <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">
          OpenWeatherMap
        </a>
      </footer>
    </div>
  )
}
