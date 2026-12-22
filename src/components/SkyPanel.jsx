import {
  dateKey,
  describePlace,
  formatDate,
  formatTemp,
  formatTime,
  next24Hours,
  rainOutlook,
  skyTone,
} from '../lib/weather.js'
import HourlyChart from './HourlyChart.jsx'
import Icon from './Icon.jsx'
import WeatherIcon from './WeatherIcon.jsx'

/** Current conditions, on a background that matches the sky there right now. */
export default function SkyPanel({
  report,
  units,
  selectedDay,
  onClearDay,
  isFavorite,
  onToggleFavorite,
  onRefresh,
  loading,
}) {
  const { place, now, offset, slots, days } = report
  const day = days.find(({ key }) => key === selectedDay)
  const chartSlots = day ? day.slots : next24Hours(slots)
  const localTime = report.fetchedAt / 1000

  return (
    <section className="sky" data-tone={skyTone(report)} aria-label={`Weather in ${place.name}`}>
      <div className="sky-top">
        <div>
          <h2>{place.name}</h2>
          <p>{describePlace(place)}</p>
        </div>
        <div className="sky-actions">
          <button onClick={onToggleFavorite} aria-pressed={isFavorite}>
            <Icon name="star" filled={isFavorite} />
            {isFavorite ? 'Saved' : 'Save'}
          </button>
          <button onClick={onRefresh} disabled={loading}>
            <Icon name="refresh" />
            Refresh
          </button>
        </div>
      </div>

      <div className="sky-now">
        <p className="sky-temp">{formatTemp(now.temp, units)}</p>
        <WeatherIcon kind={now.kind} night={now.isNight} size={72} />
        <div>
          <p className="sky-condition">{now.description}</p>
          <p>Feels like {formatTemp(now.feelsLike, units)}</p>
        </div>
      </div>
      <p className="sky-outlook">{rainOutlook(slots, offset)}</p>

      <div className="sky-chart-heading">
        <h3>{day ? formatDate(day.time, offset) : 'Next 24 hours'}</h3>
        {day ? (
          <button onClick={onClearDay}>Back to next 24 hours</button>
        ) : (
          <p>
            Updated at {formatTime(localTime, offset)} local time
          </p>
        )}
      </div>
      <HourlyChart
        key={day?.key ?? `next-${dateKey(slots[0].time, offset)}-${slots[0].time}`}
        slots={chartSlots}
        report={report}
        units={units}
      />
    </section>
  )
}
