/**
 * 
 * @returns all released/available booking dates
 */
async function getAvailableDates(page) {
  await page.goto(
    'https://nyu.libcal.com/r/accessible?lid=5703&gid=13943'
  )
  await page.getByRole('button', {
    name: 'Show Availability',
  }).click()
  await page.locator('#date').waitFor()

  const dates = page.locator('#date option').evaluateAll(
    options => options.map(option => option.value)
  )
  return dates
}

/**
 * 
 * @returns all room data for a given date
 */
async function getRoomsForDate(page, date) {
  const dropdown = page.locator('#date')

  if (date !== await dropdown.inputValue()) {
    await dropdown.selectOption(date)
    await page.getByRole('button', {
      name: 'Show Availability',
    }).click()
    await page.waitForURL(url => url.searchParams.get('date') === date)
  }

  const rooms = await page.locator("fieldset").evaluateAll(
    fieldsets => fieldsets.map(fieldset => ({
      name: fieldset.querySelector("legend").textContent.trim(),
      slots: Array.from(
        fieldset.querySelectorAll(
          "input.booking-checkbox:not(:disabled)"
        )
      ).map(input => ({
        start: input.getAttribute("data-start"),
        end: input.getAttribute("data-end"),
      })),
    }))
  )

  return rooms
}

/**
 * Find the most preferred open room given list of preferred rooms and target interval 
 */
function findPreferredRoom(rooms, preferredNames, start, end) {
  for (const name of preferredNames) {
    const room = rooms.find(room => room.name === name)

    if (room && hasFullInterval(room.slots, start, end)) {
      return room
    }
  }

  return null
}
/** 
 * Helper for findPreferredRoom()
 * Check if given interval is available in a room
*/
function hasFullInterval(slots, start, end) {
  const sortedSlots = [...slots].sort((a, b) =>
    a.start.localeCompare(b.start)
  )

  let coveredUntil = start

  for (const slot of sortedSlots) {
    if (slot.end <= coveredUntil) continue
    if (slot.start > coveredUntil) return false

    coveredUntil = slot.end

    if (coveredUntil >= end) return true
  }

  return false
}

export {getAvailableDates, getRoomsForDate, findPreferredRoom}