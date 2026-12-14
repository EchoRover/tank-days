function hoursForStock(stock, dailyUse) {
  return stock / dailyUse * 24
}

function calculateWaterPlan(values, elapsedHours) {
  const usableTank = values.capacity * values.fill / 100
  const dailyUsual = values.people * values.dailyUse
  const dailyPlanned = dailyUsual - values.savings
  const dailyBottled = values.people * values.reserveRate
  const target = dailyBottled * values.days
  const remaining = (daily) => Math.max(0, usableTank - daily * elapsedHours / 24)
  return {
    usableTank,
    dailyUsual,
    dailyPlanned,
    usualHours: hoursForStock(usableTank, dailyUsual),
    plannedHours: dailyPlanned > 0 ? hoursForStock(usableTank, dailyPlanned) : null,
    usualLeft: remaining(dailyUsual),
    planLeft: dailyPlanned > 0 ? remaining(dailyPlanned) : null,
    bottledHours: hoursForStock(values.bottledLitres, dailyBottled),
    target,
    shortfall: Math.max(0, target - values.bottledLitres),
    stock: values.bottledLitres,
    days: values.days,
    capacity: values.capacity,
  }
}

if (typeof module === 'object' && module.exports) {
  module.exports = { calculateWaterPlan }
}
