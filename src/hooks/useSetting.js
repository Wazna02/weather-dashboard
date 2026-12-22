import { useEffect, useState } from 'react'
import { read, write } from '../lib/storage.js'

/** useState that remembers its value between visits. */
export function useSetting(name, fallback) {
  const key = `weather-dashboard-${name}`
  const [value, setValue] = useState(() => read(key, fallback))
  useEffect(() => write(key, value), [key, value])
  return [value, setValue]
}
