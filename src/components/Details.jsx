import { airLabel, formatDistance, formatSpeed, formatTime, windOrigin } from '../lib/weather.js'

export default function Details({ report, units }) {
  const { now, air, sunrise, sunset, offset } = report

  const rows = [
    air && ['Air quality', airLabel(air.index), `PM2.5 at ${Math.round(air.pm25)} µg/m³`],
    ['Humidity', `${now.humidity}%`],
    [
      'Wind',
      formatSpeed(now.windSpeed, units),
      [
        now.windDeg != null && `From the ${windOrigin(now.windDeg)}`,
        now.windGust > now.windSpeed && `gusts of ${formatSpeed(now.windGust, units)}`,
      ]
        .filter(Boolean)
        .join(', '),
    ],
    ['Pressure', `${now.pressure} hPa`],
    now.visibility != null && ['Visibility', formatDistance(now.visibility, units)],
    sunrise && ['Sunrise', formatTime(sunrise, offset)],
    sunset && ['Sunset', formatTime(sunset, offset)],
  ].filter(Boolean)

  return (
    <section className="details">
      <h3>Right now</h3>
      <dl>
        {rows.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              {note && <small className="muted">{note}</small>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
