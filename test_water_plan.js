const assert = require('node:assert/strict')
const test = require('node:test')
const { calculateWaterPlan } = require('./model.js')

const example = {
  people: 4,
  capacity: 1500,
  fill: 100,
  dailyUse: 350,
  bottledLitres: 24,
  reserveRate: 4,
  days: 3,
  savings: 180,
}

test('estimates both tank scenarios and the separate sealed reserve', () => {
  const plan = calculateWaterPlan(example, 24)
  assert.equal(plan.usableTank, 1500)
  assert.equal(plan.dailyUsual, 1400)
  assert.equal(plan.dailyPlanned, 1220)
  assert.equal(plan.usualLeft, 100)
  assert.equal(plan.planLeft, 280)
  assert.equal(plan.bottledHours, 36)
  assert.equal(plan.target, 48)
  assert.equal(plan.shortfall, 24)
})

test('accounts for fill and the separate flat design estimate', () => {
  const plan = calculateWaterPlan({ ...example, fill: 75, dailyUse: 225, savings: 0 }, 15)
  assert.equal(plan.usableTank, 1125)
  assert.equal(plan.usualHours, 30)
  assert.equal(plan.plannedHours, plan.usualHours)
  assert.equal(plan.planLeft, 562.5)
})

test('caps tank stock at zero and never counts it as sealed drinking water', () => {
  const emptyTank = calculateWaterPlan({ ...example, capacity: 0, bottledLitres: 48 }, 72)
  const usedTank = calculateWaterPlan({ ...example, bottledLitres: 48 }, 72)
  assert.equal(emptyTank.usualHours, 0)
  assert.equal(usedTank.planLeft, 0)
  assert.equal(usedTank.bottledHours, 72)
  assert.equal(emptyTank.bottledHours, usedTank.bottledHours)
  assert.equal(usedTank.shortfall, 0)
})

test('rejects a zero or negative planned use without changing sealed-water math', () => {
  for (const savings of [1400, 2000]) {
    const plan = calculateWaterPlan({ ...example, savings, reserveRate: 5 }, 12)
    assert.equal(plan.plannedHours, null)
    assert.equal(plan.planLeft, null)
    assert.equal(plan.shortfall, 36)
  }
})
