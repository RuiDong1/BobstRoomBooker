async function readAvailability(page) {
  await page.goto(
    "https://nyu.libcal.com/r/accessible?lid=5703&gid=13943"
  )

  await page.getByRole("button", {
    name: "Show Availability"
  }).click()

  await page.locator("#date").waitFor()

  const dates = await page.locator("#date option").evaluateAll(
    options => options.map(option => option.value)
  )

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

  return { dates, rooms }
}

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

function findPreferredRoom(rooms, preferredNames, start, end) {
  for (const name of preferredNames) {
    const room = rooms.find(room => room.name === name)

    if (room && hasFullInterval(room.slots, start, end)) {
      return room
    }
  }

  return null
}

export {readAvailability, hasFullInterval, findPreferredRoom}