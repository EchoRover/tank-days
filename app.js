const byId = (id) => document.getElementById(id)
const form = byId('household-form')
const elapsed = byId('elapsed')
const profile = byId('profile')
const dailyUse = byId('daily-use')
const profileRates = { villa: 350, flat: 225 }
const copyButton = byId('copy-plan')
const planText = byId('plan-text')
const copyStatus = byId('copy-status')
const numbers = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const savingsOptions = ['garden', 'laundry', 'car'].map((name) => ({
  selected: byId(name),
  litres: byId(`${name}-litres`),
}))
const inputNames = [
  'people', 'capacity', 'fill', 'daily-use', 'bottled-litres', 'reserve-rate', 'days',
]

const setText = (id, value) => { byId(id).textContent = value }
const litres = (value) => `${numbers.format(value)} L`
const plural = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'}`

function duration(hours) {
  if (hours === 0) return '0 h'
  if (hours < 1) return 'Less than 1 h'
  const wholeHours = Math.floor(hours)
  const days = Math.floor(wholeHours / 24)
  const remainder = wholeHours % 24
  if (days === 0) return `${wholeHours} h`
  return [plural(days, 'day'), remainder ? `${remainder} h` : ''].filter(Boolean).join(' ')
}

function readNumber(input) {
  const valid = input.validity.valid && Number.isFinite(input.valueAsNumber)
  if (valid) input.removeAttribute('aria-invalid')
  else input.setAttribute('aria-invalid', 'true')
  return valid ? input.valueAsNumber : NaN
}

function readInputs() {
  const values = Object.fromEntries(inputNames.map((name) => [name, readNumber(byId(name))]))
  const savings = savingsOptions.map(({ selected, litres: input }) => {
    input.disabled = !selected.checked
    if (selected.checked) return readNumber(input)
    input.removeAttribute('aria-invalid')
    return 0
  })
  const everythingValid = [...Object.values(values), ...savings].every(Number.isFinite)
  if (!everythingValid) return null
  return {
    people: values.people,
    capacity: values.capacity,
    fill: values.fill,
    dailyUse: values['daily-use'],
    bottledLitres: values['bottled-litres'],
    reserveRate: values['reserve-rate'],
    days: values.days,
    savings: savings.reduce((sum, value) => sum + value, 0),
  }
}

function showQuickAnswer() {
  const [people, capacity, fill, usual] = ['people', 'capacity', 'fill', 'daily-use']
    .map((id) => readNumber(byId(id)))
  if (![people, capacity, fill, usual].every(Number.isFinite)) {
    setText('quick-duration', 'Check your inputs')
    setText('quick-assumption', 'Enter valid household and tank figures to see an estimate.')
    return
  }
  const fillLabel = fill === 100 ? 'Full tank' : `${fill}% full`
  const rateLabel = profile.value === 'custom' ? 'Your estimate' : `${profile.value === 'villa' ? 'Villa' : 'Flat'} design estimate`
  setText('quick-duration', duration(hoursForStock(capacity * fill / 100, people * usual)))
  setText('quick-assumption', `${fillLabel} · ${rateLabel}, ${litres(usual)} per person per day.`)
}

function showTank(model, variant, rate, hours, remaining) {
  setText(`${variant}-duration`, hours === null ? 'Check savings' : duration(hours))
  setText(`${variant}-rate`, hours === null ? 'Check daily savings' : `${litres(rate)}/day`)
  setText(`${variant}-remaining`, remaining === null ? 'Estimate unavailable' : `${litres(remaining)} left`)
  const fill = model.capacity > 0 && remaining !== null ? remaining / model.capacity * 100 : 0
  byId(`${variant}-water`).style.height = `${fill}%`
}

function showTankOutcome(model) {
  if (model.plannedHours === null) {
    setText('tank-outcome', 'Adjust the selected savings to compare the two plans.')
    return
  }
  const extra = model.plannedHours - model.usualHours
  if (extra > 0) setText('tank-outcome', `Extra tank time with these changes: ${duration(extra).toLowerCase()}.`)
  else setText('tank-outcome', 'Both scenarios give the same tank duration.')
}

function showBottles(model) {
  const coverage = Math.min(100, model.stock / model.target * 100)
  byId('bottle-progress').hidden = false
  byId('bottle-progress').setAttribute('aria-valuenow', String(Math.round(coverage)))
  byId('bottle-fill').style.width = `${coverage}%`
  setText('bottle-duration', duration(model.bottledHours))
  setText('bottle-detail', `${litres(model.stock)} set aside · ${litres(model.target)} target`)
  const targetDays = plural(model.days, 'day')
  const outcome = byId('bottle-outcome')
  if (model.shortfall > 0.000001) {
    const amount = document.createElement('strong')
    amount.textContent = litres(Math.ceil(model.shortfall))
    outcome.replaceChildren('Add ', amount, ` to reach your ${targetDays} target.`)
  } else {
    outcome.textContent = `Your sealed drinking water covers the ${targetDays} target at this rate.`
  }
}

function formatPlan(model) {
  const planned = duration(model.plannedHours)
  const bottles = model.shortfall > 0.000001
    ? `Add ${litres(Math.ceil(model.shortfall))} of sealed drinking water.`
    : 'The drinking-water target is covered at the planning rate entered.'
  return [
    `Tank Days · ${plural(model.days, 'day')} outage plan`,
    `Accessible tank water: ${litres(model.usableTank)}. Usual use: ${duration(model.usualHours)}. With chosen changes: ${planned}.`,
    `Sealed drinking water: ${litres(model.stock)} on hand, ${litres(model.target)} target. ${bottles}`,
    'Planning estimates only. For an Abu Dhabi water emergency, call 992 and follow local water advisories.',
  ].join('\n')
}

function render() {
  showQuickAnswer()
  const values = readInputs()
  const hasErrors = values === null
  setText('fill-value', `${byId('fill').value}%`)
  byId('fill').setAttribute('aria-valuetext', `${byId('fill').value}% full`)
  byId('result-error').hidden = !hasErrors
  byId('tank-results').hidden = hasErrors
  byId('bottle-progress').hidden = hasErrors
  byId('savings-error').hidden = true
  copyStatus.textContent = ''
  planText.hidden = true
  if (hasErrors) {
    setText('result-error', 'Enter a valid amount in each highlighted field to calculate your plan.')
    setText('tank-stock', 'Awaiting inputs')
    setText('bottle-duration', 'Awaiting inputs')
    setText('bottle-outcome', 'Enter valid household and drinking-water amounts.')
    setText('bottle-detail', '')
    planText.value = ''
    copyButton.disabled = true
    return
  }

  elapsed.max = String(values.days * 24)
  const timeLabel = elapsed.valueAsNumber === 0 ? 'Outage starts' : duration(elapsed.valueAsNumber)
  elapsed.setAttribute('aria-valuetext', timeLabel)
  setText('elapsed-value', timeLabel)
  setText('timeline-end', plural(values.days, 'day'))
  const model = calculateWaterPlan(values, elapsed.valueAsNumber)
  setText('tank-stock', `${litres(model.usableTank)} usable now`)
  showTank(model, 'usual', model.dailyUsual, model.usualHours, model.usualLeft)
  showTank(model, 'plan', model.dailyPlanned, model.plannedHours, model.planLeft)
  showTankOutcome(model)
  showBottles(model)
  byId('savings-error').hidden = model.plannedHours !== null
  copyButton.disabled = model.plannedHours === null
  planText.value = model.plannedHours === null ? '' : formatPlan(model)
}

async function copyPlan() {
  try {
    await navigator.clipboard.writeText(planText.value)
    copyStatus.textContent = 'Plan copied.'
  } catch {
    planText.hidden = false
    planText.focus()
    planText.select()
    copyStatus.textContent = 'Plan selected. Copy it from the text box.'
  }
}

form.addEventListener('input', (event) => {
  if (event.target === profile && profile.value in profileRates) dailyUse.value = profileRates[profile.value]
  if (event.target === dailyUse) profile.value = 'custom'
  render()
})
form.addEventListener('submit', (event) => event.preventDefault())
form.addEventListener('reset', () => {
  elapsed.value = elapsed.defaultValue
  window.requestAnimationFrame(render)
})
elapsed.addEventListener('input', render)
copyButton.addEventListener('click', copyPlan)
render()
