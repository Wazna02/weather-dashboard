import { useEffect, useId, useState } from 'react'
import { searchPlaces } from '../api.js'
import { describePlace } from '../lib/weather.js'
import Icon from './Icon.jsx'

const TYPING_PAUSE = 300

export default function SearchBar({ onSearch, onSelect, onUseLocation }) {
  const [text, setText] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const listId = useId()
  const query = text.trim()
  const open = suggestions.length > 0

  // Look up suggestions once typing pauses.
  useEffect(() => {
    setSuggestions([])
    setActiveIndex(-1)
    if (query.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const places = await searchPlaces(query, controller.signal)
        if (!controller.signal.aborted) setSuggestions(places)
      } catch {
        // Suggestions are optional. Searching will report any real problem.
      }
    }, TYPING_PAUSE)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  function choose(place) {
    setText('')
    setSuggestions([])
    onSelect(place)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (suggestions[activeIndex]) {
      choose(suggestions[activeIndex])
    } else if (query) {
      setText('')
      onSearch(query)
    }
  }

  function handleKeyDown(event) {
    if (!open) return
    if (event.key === 'Escape') {
      setSuggestions([])
      setActiveIndex(-1)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const count = suggestions.length
      setActiveIndex((index) => (index === -1 && step === -1 ? count - 1 : (index + step + count) % count))
    }
  }

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <div
        className="search-field"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setSuggestions([])
        }}
      >
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a city"
          aria-label="City"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        />
        <ul id={listId} role="listbox" aria-label="Matching cities" hidden={!open}>
          {suggestions.map((place, index) => (
            <li
              key={place.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()} // keep focus in the field
              onClick={() => choose(place)}
            >
              <span>{place.name}</span>
              <span className="muted">{describePlace(place)}</span>
            </li>
          ))}
        </ul>
      </div>
      <button type="submit" className="primary-button">
        Search
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={onUseLocation}
        aria-label="Use my location"
        title="Use my location"
      >
        <Icon name="location" />
      </button>
    </form>
  )
}
