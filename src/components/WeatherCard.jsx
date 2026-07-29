export default function WeatherCard({ data }) {
  const { name, main, wind, weather, sys } = data
  const condition = weather[0]
  const iconUrl = `https://openweathermap.org/img/wn/${condition.icon}@4x.png`

  return (
    <div className="weather-card">
      <div className="weather-card-header">
        <h2>📍 {name}{sys?.country ? `, ${sys.country}` : ''}</h2>
        <p className="condition-text">
          <img src={iconUrl} alt={condition.description} className="weather-icon" />
          {capitalize(condition.description)}
        </p>
      </div>

      <div className="weather-grid">
        <Stat label="Temperature" icon="🌡️" value={`${Math.round(main.temp)}°C`} />
        <Stat label="Feels Like" icon="🤗" value={`${Math.round(main.feels_like)}°C`} />
        <Stat label="Humidity" icon="💧" value={`${main.humidity}%`} />
        <Stat label="Wind" icon="💨" value={`${Math.round(wind.speed * 3.6)} km/h`} />
      </div>
    </div>
  )
}

function Stat({ label, icon, value }) {
  return (
    <div className="stat">
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  )
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
