import { useState } from 'react'

export default function SearchBar({ onSearch, onUseLocation }) {
  const [city, setCity] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = city.trim()
    if (!trimmed) return
    onSearch(trimmed)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Search a city, e.g. Alor Setar"
        aria-label="City name"
      />
      <button type="submit">Search</button>
      <button
        type="button"
        className="location-btn"
        onClick={onUseLocation}
        title="Use my location"
      >
        📍
      </button>
    </form>
  )
}
