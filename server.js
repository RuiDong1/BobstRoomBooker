import express from "express"
import {chromium} from "playwright"
import {readAvailability} from "./availability.js"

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

      console.log('Bookable dates:', availability.dates)
      console.log('First room:', availability.rooms[0])
    } else {
      await page.goto('https://home.nyu.edu/')
    }

    await page.bringToFront();

    res.json({ message: 'NYU page opened' })
})

app.listen(3000, 'localhost', () => {
  console.log('Server running at http://localhost:3000')
})