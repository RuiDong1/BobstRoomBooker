async function readAvailability(page) {
  await page.goto(
    'https://nyu.libcal.com/r/accessible?lid=5703&gid=13943'
  )

  await page.getByRole('button', {
    name: 'Show Availability',
    exact: true,
  }).click()

  await page.locator('#date').waitFor()

  const dates = await page.locator('#date option').evaluateAll(
    options => options.map(option => option.value)
  )

  const rooms = await page.locator('fieldset').evaluateAll(
    fieldsets => fieldsets.map(fieldset => ({
      name: fieldset.querySelector('legend').textContent.trim(),
      slots: Array.from(
        fieldset.querySelectorAll(
          'input.booking-checkbox:not(:disabled)'
        )
      ).map(input => ({
        start: input.getAttribute('data-start'),
        end: input.getAttribute('data-end'),
      })),
    }))
  )

  return { dates, rooms }
}

export {readAvailability}