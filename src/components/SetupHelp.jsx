export default function SetupHelp() {
  return (
    <main className="setup">
      <h2>Add your API key to get started</h2>
      <ol>
        <li>
          Create a free account at{' '}
          <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer">
            openweathermap.org
          </a>{' '}
          and copy your key.
        </li>
        <li>
          Copy <code>.env.example</code> to a new file called <code>.env</code>.
        </li>
        <li>
          Paste the key after <code>VITE_OPENWEATHER_API_KEY=</code>.
        </li>
        <li>
          Stop the dev server, then run <code>npm run dev</code> again.
        </li>
      </ol>
    </main>
  )
}
