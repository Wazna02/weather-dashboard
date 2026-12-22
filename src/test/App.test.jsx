import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axios from 'axios'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { air, current, forecast, londons } from './fixtures.js'

const FAVORITES = 'weather-dashboard-favorites'
let handlers

beforeEach(() => {
  localStorage.clear()
  handlers = {
    '/geo/1.0/direct': ({ q }) => (/london/i.test(q) ? londons : []),
    '/geo/1.0/reverse': () => [londons[0]],
    '/data/2.5/weather': () => current(),
    '/data/2.5/forecast': () => forecast,
    '/data/2.5/air_pollution': () => air,
  }
  vi.spyOn(axios, 'get').mockImplementation(async (url, { params }) => ({
    data: await handlers[new URL(url).pathname](params),
  }))
})

afterEach(() => {
  cleanup()
  delete navigator.geolocation
})

const httpError = (status) => Object.assign(new Error('failed'), { response: { status } })
const heading = (name) => screen.findByRole('heading', { level: 2, name })
const search = async (user, text) => user.type(screen.getByRole('combobox'), `${text}{Enter}`)

it('opens on Kuala Lumpur with conditions, forecast and air quality', async () => {
  render(<App />)
  await heading('Kuala Lumpur')
  expect(screen.getByText('Rain likely around 17:00, 70% chance.')).toBeTruthy()
  expect(screen.getByRole('heading', { name: '5-day forecast' })).toBeTruthy()
  expect(screen.getByText('Fair')).toBeTruthy()
})

it('lets you pick between cities with the same name, and saves them separately', async () => {
  const user = userEvent.setup()
  render(<App />)
  await heading('Kuala Lumpur')
  for (const region of ['England, United Kingdom', 'Ontario, Canada']) {
    await user.type(screen.getByRole('combobox'), 'London')
    await user.click(await screen.findByText(region))
    await waitFor(() => expect(document.querySelector('.sky-top p').textContent).toBe(region))
    await user.click(screen.getByRole('button', { name: 'Save' }))
  }
  expect(JSON.parse(localStorage.getItem(FAVORITES)).map((f) => f.country)).toEqual(['GB', 'CA'])
})

it('supports choosing a suggestion with the keyboard', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByRole('combobox'), 'London')
  await screen.findByText('Ontario, Canada')
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
  await heading('London')
  expect(screen.getByText('Ontario, Canada')).toBeTruthy()
})

it('ignores a slow reply once a newer search has started', async () => {
  const user = userEvent.setup()
  let finishSlow
  render(<App />)
  await heading('Kuala Lumpur')
  handlers['/data/2.5/weather'] = ({ lat }) =>
    lat > 50 ? new Promise((resolve) => (finishSlow = () => resolve(current(5)))) : current(20)
  handlers['/geo/1.0/direct'] = ({ q }) => [q.startsWith('slow') ? londons[0] : { ...londons[1], name: 'Fast' }]
  await search(user, 'slow')
  await waitFor(() => expect(finishSlow).toBeTruthy())
  await search(user, 'fast')
  await heading('Fast')
  finishSlow()
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(screen.queryByRole('heading', { level: 2, name: 'London' })).toBeNull()
})

it('explains an unknown city and keeps the current report on screen', async () => {
  const user = userEvent.setup()
  render(<App />)
  await heading('Kuala Lumpur')
  await search(user, 'Atlantis')
  expect((await screen.findByRole('alert')).textContent).toContain('No city found for "Atlantis"')
  await heading('Kuala Lumpur')
})

it.each([
  [401, /rejected the API key/],
  [429, /request limit/],
  [503, /returned an error \(503\)/],
])('explains a %i response', async (status, message) => {
  handlers['/data/2.5/weather'] = () => { throw httpError(status) }
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toMatch(message)
})

it('still works when air quality is unavailable', async () => {
  handlers['/data/2.5/air_pollution'] = () => { throw httpError(500) }
  render(<App />)
  await heading('Kuala Lumpur')
  expect(screen.queryByText('Air quality')).toBeNull()
})

it.each([
  [1, /blocked/],
  [3, /took too long/],
])('tells location failures apart (code %i)', async (code, message) => {
  navigator.geolocation = { getCurrentPosition: (_, fail) => fail({ code }) }
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Use my location' }))
  expect((await screen.findByRole('alert')).textContent).toMatch(message)
})

it('upgrades favorites saved by version 1', async () => {
  localStorage.setItem(FAVORITES, '["London"]')
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'London' }))
  await heading('London')
  await waitFor(() => expect(JSON.parse(localStorage.getItem(FAVORITES))[0].country).toBe('GB'))
})

it('survives damaged saved data', async () => {
  localStorage.setItem(FAVORITES, '{oops')
  render(<App />)
  await heading('Kuala Lumpur')
})

it('switches units without another request, and remembers the choice', async () => {
  const user = userEvent.setup()
  render(<App />)
  await heading('Kuala Lumpur')
  const calls = axios.get.mock.calls.length
  await user.click(screen.getByRole('button', { name: 'Fahrenheit' }))
  expect(document.querySelector('.sky-temp').textContent).toBe('88°')
  expect(axios.get.mock.calls.length).toBe(calls)
  expect(localStorage.getItem('weather-dashboard-units')).toBe('"imperial"')
})

it('shows a chosen day in the chart and goes back', async () => {
  const user = userEvent.setup()
  render(<App />)
  await heading('Kuala Lumpur')
  await user.click(screen.getByRole('button', { name: /^Wednesday/ }))
  expect(screen.getByRole('heading', { name: /^Wednesday,? 7 January$/ })).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Back to next 24 hours' }))
  expect(screen.getByRole('heading', { name: 'Next 24 hours' })).toBeTruthy()
})
