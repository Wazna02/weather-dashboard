const MESSAGES = {
  1: "Location access is blocked. Allow it in your browser's site settings, or search for your city.",
  2: "Your device couldn't work out where it is. Search for your city instead.",
  3: 'Finding your location took too long. Try again, or search for your city.',
}

export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This browser can't share your location. Search for your city instead."))
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(coords),
      ({ code }) => reject(new Error(MESSAGES[code] ?? MESSAGES[2])),
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  })
}
