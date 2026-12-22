import { describe, expect, it } from 'vitest'
import * as w from '../lib/weather.js'
import { air, current, forecast, londons, NOON } from './fixtures.js'

const OFFSET = 8 * 3600
const place = w.createPlace(londons[0])
const report = w.toReport(place, current(), forecast, air)

describe('daily forecast', () => {
  it("groups by the city's calendar day, not UTC", () => {
    expect(report.days.map((day) => day.key)).toEqual([
      '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08', '2026-01-09',
    ])
  })

  it('counts the current temperature towards today', () => {
    expect(w.toReport(place, current(40), forecast, air).days[0].high).toBe(40)
  })

  it('drops a cut-off last day', () => {
    const short = { list: forecast.list.slice(0, 14) }
    expect(w.toReport(place, current(), short, air).days).toHaveLength(2)
  })

  it('works when nothing is left of today', () => {
    const tomorrow = { list: forecast.list.slice(4) }
    const [first] = w.toReport(place, current(), tomorrow, air).days
    expect(first.isToday).toBe(false)
  })
})

describe('rain outlook', () => {
  const slot = (rainChance, kind = 'cloud') => ({ time: NOON, rainChance, kind })
  it.each([
    [[slot(0.1)], 'No rain expected in the next 24 hours.'],
    [[slot(0.3)], 'Mostly dry for 24 hours, with up to a 30% chance of rain.'],
    [[slot(0), slot(0.7, 'rain')], 'Rain likely around 12:00, 70% chance.'],
    [[slot(0.9, 'snow')], 'Snow likely around 12:00, 90% chance.'],
  ])('describes the chance of rain', (slots, expected) => {
    expect(w.rainOutlook(slots, OFFSET)).toBe(expected)
  })
})

describe('sky and night', () => {
  it('picks a sky from the time and conditions', () => {
    const at = (now, sunset = NOON + 9999) => w.skyTone({ now: { time: NOON, ...now }, sunrise: null, sunset })
    expect(at({ kind: 'clear' })).toBe('clear')
    expect(at({ kind: 'clear', isNight: true })).toBe('night')
    expect(at({ kind: 'clear' }, NOON + 600)).toBe('dusk')
    expect(at({ kind: 'storm' })).toBe('rain')
  })

  it('shades one night within 24 hours', () => {
    const bands = w.nightBands(w.next24Hours(report.slots), report.sunrise, report.sunset)
    expect(bands).toHaveLength(1)
    // 19:24 is 6.9 hours after a chart that starts at 12:30, and spans 27 hours.
    expect(bands[0].start).toBeCloseTo(6.9 / 27)
  })

  it('shades nothing where the sun does not rise or set', () => {
    expect(w.nightBands(report.slots, null, null)).toEqual([])
  })
})

describe('formatting', () => {
  it('converts units', () => {
    expect(w.formatTemp(30, 'metric')).toBe('30°')
    expect(w.formatTemp(30, 'imperial')).toBe('86°')
    expect(w.formatTemp(-0.4, 'metric')).toBe('0°')
    expect(w.formatSpeed(10, 'metric')).toBe('36 km/h')
    expect(w.formatSpeed(10, 'imperial')).toBe('22 mph')
    expect(w.formatDistance(10000, 'metric')).toBe('10 km or more')
    expect(w.formatDistance(2500, 'metric')).toBe('2.5 km')
  })

  it("uses the city's clock", () => {
    expect(w.formatTime(NOON, OFFSET)).toBe('12:00')
    expect(w.windOrigin(350)).toBe('north')
  })
})
