const CLOUD = 'M10.5 25a5.5 5.5 0 0 1-.4-11 7.5 7.5 0 0 1 14.3 1.7A4.7 4.7 0 0 1 23.5 25Z'

/** Decorative: a text description always sits beside it or in its button's label. */
export default function WeatherIcon({ kind, night = false, size }) {
  const wet = kind === 'rain' || kind === 'storm' || kind === 'snow'
  return (
    <svg className="weather-icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {kind === 'clear' && <Orb night={night} />}
      {kind === 'partly' && (
        <g transform="translate(5.5 -1) scale(.68)">
          <Orb night={night} />
        </g>
      )}
      {(kind === 'partly' || kind === 'cloud') && <path className="wi-cloud" d={CLOUD} />}
      {wet && <path className="wi-cloud" d={CLOUD} transform="translate(0 -5.5)" />}
      {kind === 'rain' && <path className="wi-rain" d="m11 22.5-1.5 5M17 22.5l-1.5 5M23 22.5l-1.5 5" />}
      {kind === 'storm' && <path className="wi-sun" d="M17.5 17.5 12 24.5h3.7L14 30l6-7.5h-3.7l2.2-5Z" />}
      {kind === 'snow' && <path className="wi-snow" d="M10.5 24v0M16.5 24v0M22.5 24v0M13.5 28v0M19.5 28v0" />}
      {kind === 'mist' && <path className="wi-mist" d="M6 11h16M10 16h16M6 21h16" />}
    </svg>
  )
}

function Orb({ night }) {
  if (night) return <path className="wi-moon" d="M25.5 19A10 10 0 0 1 13 6.5 10 10 0 1 0 25.5 19Z" />
  return (
    <g className="wi-sun">
      <circle cx="16" cy="16" r="6" />
      <path
        className="wi-rays"
        d="M16 4v3M16 25v3M4 16h3M25 16h3M7.5 7.5l2.1 2.1M22.4 22.4l2.1 2.1M7.5 24.5l2.1-2.1M22.4 9.6l2.1-2.1"
      />
    </g>
  )
}
