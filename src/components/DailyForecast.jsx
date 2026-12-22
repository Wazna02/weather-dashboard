import { formatPercent, formatTemp, formatWeekday } from '../lib/weather.js'
import WeatherIcon from './WeatherIcon.jsx'

export default function DailyForecast({ report, units, selectedDay, onSelectDay }) {
  const { days, offset } = report
  const low = Math.min(...days.map((day) => day.low))
  const range = Math.max(1, Math.max(...days.map((day) => day.high)) - low)

  return (
    <section className="daily">
      <h3>{days.length}-day forecast</h3>
      <ul>
        {days.map((day) => (
          <li key={day.key}>
            <button
              aria-pressed={day.isToday ? !selectedDay : day.key === selectedDay}
              onClick={() => onSelectDay(day.isToday ? null : day.key)}
            >
              <span className="daily-name">{day.isToday ? 'Today' : formatWeekday(day.time, offset)}</span>
              <WeatherIcon kind={day.kind} size={30} />
              <span className="daily-rain muted">
                {day.rainChance >= 0.1 && (
                  <>
                    {formatPercent(day.rainChance)}
                    <span className="visually-hidden"> chance of rain</span>
                  </>
                )}
              </span>
              <span className="daily-low muted">
                <span className="visually-hidden">Low </span>
                {formatTemp(day.low, units)}
              </span>
              <span className="daily-track" aria-hidden="true">
                <span
                  style={{
                    left: `${((day.low - low) / range) * 100}%`,
                    right: `${100 - ((day.high - low) / range) * 100}%`,
                  }}
                />
              </span>
              <span className="daily-high">
                <span className="visually-hidden">High </span>
                {formatTemp(day.high, units)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
