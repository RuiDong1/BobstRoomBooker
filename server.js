import express from "express"
import {chromium} from "playwright"
import {getAvailableDates, getRoomsForDate, findPreferredRoom} from "./availability.js"

const app = express()
let browser = null;
let context = null
let page = null;

app.get("/api/health", (req, res) => {
  res.json({ message: 'Server is running' })
})


app.post("/api/open-browser", async (req, res) => {
  //open a browser and page if not opened
  if (!browser || !browser.isConnected()) {
      browser = await chromium.launch({ headless: false })
      context = await browser.newContext()
      page = null;
  }
  if(!page || page.isClosed()){
      page = await context.newPage()
  }

  //route: open-browser?destination=calendar 
  if (req.query.destination === 'calendar') {
    //get all the available booking dates
    const dates = await getAvailableDates(page)

    //configs
    const weeklySchedule = {
      1: { start: '18:00:00', end: '19:00:00' }, // Monday
      4: { start: '22:00:00', end: '22:45:00' }, // Thursday
    }
    const preferredNames = [
      'Floor 8 Individual Study Room 839',
      'Floor 8 Individual Study Room 838',
    ]

    //create a list of dates and intervals we need to book given our weekly config
    const datesToCheck = []

    for (const date of dates) {
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
      const interval = weeklySchedule[weekday]

      if (interval) {
        datesToCheck.push({
          date,
          start: interval.start,
          end: interval.end,
        })
      }
    }

    //for each date and intervals we need to book, find the best room.
    const results = []
    for (const { date, start, end } of datesToCheck) {
      const rooms = await getRoomsForDate(page, date)
      const match = findPreferredRoom(
        rooms,
        preferredNames,
        `${date} ${start}`,
        `${date} ${end}`
      )

      results.push({
        date,
        start,
        end,
        room: match?.name ?? 'No match',
      })
    }

    res.json(results);
    console.table(results)
    // console.table(datesToCheck)
    // console.log('Bookable dates:', availability.dates)
    // console.log('First room:', rooms[0])
  } else {
    await page.goto('https://home.nyu.edu/')
    res.json({ message: 'NYU page opened' })
  }

  await page.bringToFront();

})


app.listen(3000, 'localhost', () => {
  console.log('Server running at http://localhost:3000')
})