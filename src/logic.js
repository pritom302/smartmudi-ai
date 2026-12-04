export const daysLeft = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  const now = new Date()
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5)
}

export const dailyDemand = (p) => {
  const last = p.history.slice(-7)
  return last.length ? last.reduce((a, b) => a + b, 0) / last.length : 0
}

// Earliest expiry first. Earlier batches use up demand before later ones.
export function analyseBatches(products, batches) {
  const out = []
  for (const p of products) {
    const rate = dailyDemand(p)
    let used = 0
    const own = batches.filter((b) => b.productId === p.id && b.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry))
    for (const b of own) {
      const days = daysLeft(b.expiry)
      let atRisk = 0
      let status = 'safe'
      if (days < 0) {
        atRisk = b.qty
        status = 'expired'
      } else if (rate === 0) {
        status = days <= 30 ? 'watch' : 'safe'
      } else {
        const sold = Math.min(b.qty, Math.max(0, Math.floor(rate * days - used)))
        used += sold
        atRisk = b.qty - sold
        if (atRisk > 0 && days <= 30) status = 'high'
        else if (atRisk > 0 || days <= 7) status = 'watch'
      }
      out.push({ ...b, product: p, days, rate, atRisk, status, lossValue: atRisk * b.cost, perDay: days > 0 ? Math.ceil(b.qty / days) : b.qty })
    }
  }
  return out.sort((a, b) => a.days - b.days)
}

export function restockPlan(products, analysed) {
  return products
    .map((p) => {
      const own = analysed.filter((b) => b.productId === p.id && b.status !== 'expired')
      const stock = own.reduce((a, b) => a + b.qty, 0)
      const usable = stock - own.reduce((a, b) => a + b.atRisk, 0)
      const rate = dailyDemand(p)
      const point = Math.ceil(rate * p.delivery + p.safety)
      const order = usable <= point ? Math.max(0, Math.ceil(rate * (p.delivery + 7) + p.safety - usable)) : 0
      const cover = rate ? usable / rate : null
      return { product: p, stock, usable, rate, point, order, cover, urgent: order > 0 && cover !== null && cover <= p.delivery }
    })
    .sort((a, b) => (b.order > 0) - (a.order > 0) || (a.cover ?? 999) - (b.cover ?? 999))
}

// First Expired, First Out. Expired batches are never sold.
export function sellFEFO(batches, productId, qty) {
  const order = batches
    .filter((b) => b.productId === productId && b.qty > 0 && daysLeft(b.expiry) >= 0)
    .sort((a, b) => a.expiry.localeCompare(b.expiry))
  if (order.reduce((a, b) => a + b.qty, 0) < qty) return null
  const take = {}
  let left = qty
  for (const b of order) {
    const n = Math.min(left, b.qty)
    if (n) take[b.id] = n
    left -= n
  }
  return { take, batches: batches.map((b) => (take[b.id] ? { ...b, qty: b.qty - take[b.id] } : b)) }
}
