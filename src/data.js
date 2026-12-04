// Sample data for the prototype. Dates are relative to today so the demo stays current.
export const addDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// history: units sold on each of the past 14 days (oldest first)
const P = (id, en, bn, icon, price, delivery, safety, history) => ({ id, en, bn, icon, price, delivery, safety, history })

export const seed = () => ({
  products: [
    P(1, 'Biscuit', 'বিস্কুট', '🍪', 30, 2, 6, [2, 1, 3, 2, 2, 2, 2, 2, 1, 3, 2, 2, 2, 2]),
    P(2, 'Milk 500ml', 'দুধ ৫০০ মিলি', '🥛', 55, 1, 5, [6, 5, 7, 6, 8, 9, 6, 5, 6, 7, 6, 8, 9, 8]),
    P(3, 'Bread', 'পাউরুটি', '🍞', 45, 1, 4, [4, 5, 4, 3, 6, 7, 4, 4, 5, 4, 4, 6, 7, 5]),
    P(4, 'Yogurt cup', 'দই কাপ', '🍨', 35, 2, 4, [2, 3, 2, 2, 4, 4, 2, 3, 2, 3, 2, 4, 4, 3]),
    P(5, 'Noodles', 'নুডলস', '🍜', 20, 3, 10, [5, 4, 6, 5, 7, 8, 5, 6, 5, 6, 5, 8, 9, 6]),
    P(6, 'Soybean oil 1L', 'সয়াবিন তেল ১ লি', '🛢️', 190, 3, 5, [3, 2, 3, 4, 5, 4, 2, 3, 3, 2, 3, 5, 4, 3]),
    P(7, 'Rice 5kg', 'চাল ৫ কেজি', '🍚', 420, 4, 3, [1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 1, 2, 2, 1]),
  ],
  batches: [
    { id: 'B101', productId: 1, qty: 40, cost: 25, expiry: addDays(10) },
    { id: 'B102', productId: 1, qty: 24, cost: 25, expiry: addDays(75) },
    { id: 'B201', productId: 2, qty: 18, cost: 48, expiry: addDays(2) },
    { id: 'B301', productId: 3, qty: 6, cost: 38, expiry: addDays(3) },
    { id: 'B401', productId: 4, qty: 5, cost: 29, expiry: addDays(-1) },
    { id: 'B402', productId: 4, qty: 20, cost: 29, expiry: addDays(6) },
    { id: 'B501', productId: 5, qty: 22, cost: 16, expiry: addDays(120) },
    { id: 'B601', productId: 6, qty: 34, cost: 172, expiry: addDays(200) },
    { id: 'B701', productId: 7, qty: 4, cost: 385, expiry: addDays(150) },
  ],
  today: { 2: 3, 3: 2, 5: 4 }, // sample units sold today, by product id
  day: addDays(0),
})
