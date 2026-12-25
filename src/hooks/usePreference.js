import { useEffect, useState } from 'react'

export function usePreference(key, initial, validate) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (validate(saved)) return saved
    } catch {
      // Storage can be unavailable in a private tab.
    }
    return initial
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Keep the current session usable when storage is blocked or full.
    }
  }, [key, value])
  return [value, setValue]
}
