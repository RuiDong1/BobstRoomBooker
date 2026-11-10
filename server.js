import express from "express"
import {chromium} from "playwright"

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
        await page.goto("https://home.nyu.edu/")
        //https://nyu.libcal.com/reserve/bobst-individual-study
    }
    await page.bringToFront();
    res.json({ message: 'Reservation page opened' })
})

app.listen(3000, 'localhost', () => {
  console.log('Server running at http://localhost:3000')
})