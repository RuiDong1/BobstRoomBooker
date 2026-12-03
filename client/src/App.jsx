import { useState } from 'react'
import './App.css'

export default function App() {
  const [serverMessage, setServerMessage] = useState("")
  const [results, setResults] = useState(null)
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState("")

  async function checkServer() {
    const response = await fetch('/api/health')
    const data = await response.json()
    setServerMessage(data.message)
  }

  async function openBookingPage() {
    await fetch('/api/open-browser', { method: 'POST' })
  }

  async function openCalendar() {
    setResults(null)
    setIsChecking(true)
    setError("")

    try{
      const response = await fetch('/api/open-browser?destination=calendar', { method: 'POST'})

      if (!response.ok){
        throw new Error("opening Bobst booking calendar request failed")
      }
      const roomResults = await response.json();
      setResults(roomResults);
    } catch {
      setError("Could not check Bobst calendar for room availability. Try again?")
    } finally {
      setIsChecking(false)
    }
  } 

  return (
    <main>
      <h1>Bobst Room Booker</h1>

      <button onClick={checkServer}>Check server connection</button>
      <p>{serverMessage}</p>

      <section>
        <h2>NYU sign-in</h2>
        <p>
          Sign in through NYUHome, then open the reservation calendar.
        </p>

        <button onClick={openBookingPage} disabled={isChecking}>
          Sign in to NYU
        </button>
        <button onClick={openCalendar} disabled={isChecking}>
          {isChecking ? "checking available dates and rooms" : "Preview avilable dates and rooms"}
        </button>
      </section>

      <section>
        <h2>Booking preferences</h2>
        <p>Choose your preferred rooms and weekly booking times.</p>
      </section>

      {results !== null && (
        <section>
          <h2>Booking preview</h2>
          {results.length === 0 ? (
            <p>No bookable dates match your schedule.</p>
          ) : (
            <ul>
              {results.map(({ date, start, end, room }) => (
                <li key={date}> {date}, {start}–{end} — {room} </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}