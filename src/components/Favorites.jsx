import { describePlace } from '../lib/weather.js'

export default function Favorites({ places, activeId, onOpen }) {
  if (!places.length) return null
  return (
    <nav className="favorites" aria-label="Favorite cities">
      {places.map((place) => (
        <button
          key={place.id}
          onClick={() => onOpen(place)}
          aria-current={place.id === activeId ? 'true' : undefined}
          title={[place.name, describePlace(place)].filter(Boolean).join(', ')}
        >
          {place.name}
          {place.country && <span className="muted"> {place.country}</span>}
        </button>
      ))}
    </nav>
  )
}
