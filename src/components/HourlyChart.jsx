import { useState } from 'react'
import { formatPercent, formatSpeed, formatTemp, formatTime, nightBands } from '../lib/weather.js'
import WeatherIcon from './WeatherIcon.jsx'

const percent = (fraction) => `${fraction * 100}%`

/** Temperature every 3 hours. Night hours are shaded behind the line. */
export default function HourlyChart({ slots, report, units }) {
  const [selected, setSelected] = useState(0)
  const { offset, sunrise, sunset } = report

  const temps = slots.map((slot) => slot.temp)
  const low = Math.min(...temps)
  // At least 4 degrees tall, so a steady day doesn't look like a dramatic one.
  const range = Math.max(4, Math.max(...temps) - low)
  const points = slots.map((slot, index) => ({
    x: (index + 0.5) / slots.length,
    y: 0.88 - ((slot.temp - low) / range) * 0.56,
  }))
  const detail = slots[selected]

  return (
    <div className="hourly">
      <div className="hourly-scroll">
        <div className="hourly-plot" style={{ '--columns': slots.length }}>
          {nightBands(slots, sunrise, sunset).map(({ start, end }) => (
            <span
              key={start}
              className="hourly-night"
              style={{ left: percent(start), width: percent(end - start) }}
            />
          ))}
          <div className="hourly-line" aria-hidden="true">
            <svg viewBox="0 0 1 1" preserveAspectRatio="none">
              <polyline points={points.map(({ x, y }) => `${x},${y}`).join(' ')} />
            </svg>
            {points.map(({ x, y }, index) => (
              <span
                key={slots[index].time}
                className={index === selected ? 'hourly-point is-selected' : 'hourly-point'}
                style={{ left: percent(x), top: percent(y) }}
              >
                {formatTemp(slots[index].temp, units)}
              </span>
            ))}
          </div>
          <div className="hourly-columns">
            {slots.map((slot, index) => (
              <button
                key={slot.time}
                aria-pressed={index === selected}
                aria-label={`${formatTime(slot.time, offset)}, ${formatTemp(slot.temp, units)}, ${slot.description}, ${formatPercent(slot.rainChance)} chance of rain`}
                onClick={() => setSelected(index)}
                onFocus={() => setSelected(index)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setSelected(index)}
              >
                <WeatherIcon kind={slot.kind} night={slot.isNight} size={28} />
                <span>{formatTime(slot.time, offset)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <dl className="hourly-detail">
        <div>
          <dt>{formatTime(detail.time, offset)}</dt>
          <dd>{detail.description}</dd>
        </div>
        <div>
          <dt>Feels like</dt>
          <dd>{formatTemp(detail.feelsLike, units)}</dd>
        </div>
        <div>
          <dt>Chance of rain</dt>
          <dd>{formatPercent(detail.rainChance)}</dd>
        </div>
        <div>
          <dt>Wind</dt>
          <dd>{formatSpeed(detail.windSpeed, units)}</dd>
        </div>
      </dl>
    </div>
  )
}
