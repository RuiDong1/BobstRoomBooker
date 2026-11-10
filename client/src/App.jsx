import { useState } from 'react'
import './App.css'

export default function App() {
  const [serverMessage, setServerMessage] = useState("")

  async function checkServer() {
    const response = await fetch('/api/health')
    const data = await response.json()
    setServerMessage(data.message)
  }

  async function openBookingPage() {
    await fetch('/api/open-browser', { method: 'POST' })
  }

  return (
    <main>
      <h1>Bobst Room Booker</h1>

      <button onClick={checkServer}>Check server connection</button>
      <p>{serverMessage}</p>

      <section>
        <h2>NYU sign-in</h2>
        <p>Not signed in.</p>
        <button onClick={openBookingPage}>Sign in to NYU</button>
      </section>

      <section>
        <h2>Booking preferences</h2>
        <p>Choose your preferred rooms and weekly booking times.</p>
      </section>
    </main>
  )
}