import express from "express"
import {chromium} from "playwright"
import {readAvailability, findPreferredRoom} from "./availability.js"

const app = express()
let browser = null;
let context = null
let page = null;

app.get("/api/health", (req, res) => {
  res.json({ message: 'Server is running' })
})

app.post("/api/open-browser", async (req, res) => {
    if (!browser || !browser.isConnected()) {
        browser = await chromium.launch({ headless: false })
        context = await browser.newContext()
        page = null;
    }
    if(!page || page.isClosed()){
        page = await context.newPage()
    }

    if (req.query.destination === 'calendar') {
      const availability = await readAvailability(page)

      const date = await page.locator('#date').inputValue()
      const preferredNames = [
        'Floor 8 Individual Study Room 838',
        'Floor 8 Individual Study Room 839',
      ]
      const match = findPreferredRoom(
        availability.rooms,
        preferredNames,
        `${date} 22:00:00`,
        `${date} 22:45:00`
      )
      console.log('Suggested room:', match?.name ?? 'No match')

      // console.log('Bookable dates:', availability.dates)
      // console.log('First room:', availability.rooms[0])
    } else {
      await page.goto('https://home.nyu.edu/')
    }

    await page.bringToFront();

    res.json({ message: 'NYU page opened' })
})

app.listen(3000, 'localhost', () => {
  console.log('Server running at http://localhost:3000')
})