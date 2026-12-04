import { useEffect, useMemo, useState } from 'react'
import { seed, addDays } from './data.js'
import { analyseBatches, restockPlan, sellFEFO } from './logic.js'
import { Lang, Icon } from './ui.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Stock from './screens/Stock.jsx'
import Sell from './screens/Sell.jsx'
import Expiry from './screens/Expiry.jsx'
import Restock from './screens/Restock.jsx'

const KEY = 'smartmudi-v2'
const TABS = [
  ['dashboard', 'home', 'Dashboard', 'ড্যাশবোর্ড'],
  ['stock', 'box', 'Stock', 'স্টক'],
  ['sell', 'cart', 'Sell', 'বিক্রি'],
  ['expiry', 'clock', 'Expiry Risk', 'মেয়াদ ঝুঁকি'],
  ['restock', 'truck', 'Restock', 'রিস্টক'],
]

// Move sales from earlier days into history when a new day starts.
function rollDay(d) {
  const today = addDays(0)
  if (d.day === today) return d
  const gap = Math.max(1, Math.round((new Date(today) - new Date(d.day)) / 864e5))
  return {
    ...d,
    day: today,
    today: {},
    products: d.products.map((p) => ({ ...p, history: [...p.history, d.today[p.id] || 0, ...Array(gap - 1).fill(0)].slice(-14) })),
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    // A long-idle demo would only show zero sales, so start fresh after 2 days.
    if (saved?.products && (new Date(addDays(0)) - new Date(saved.day)) / 864e5 <= 2) return rollDay(saved)
  } catch { /* storage unavailable */ }
  return seed()
}

const pageFromHash = () => (TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard')

export default function App() {
  const [data, setData] = useState(load)
  const [page, setPage] = useState(pageFromHash)
  const [lang, setLang] = useState('en')
  const [log, setLog] = useState([])
  const [toast, setToast] = useState('')
  const t = (en, bn) => (lang === 'bn' ? bn : en)

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* ignore */ } }, [data])
  useEffect(() => {
    const on = () => { setPage(pageFromHash()); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(id)
  }, [toast])

  const analysed = useMemo(() => analyseBatches(data.products, data.batches), [data])
  const plan = useMemo(() => restockPlan(data.products, analysed), [data, analysed])
  const go = (p) => { location.hash = p }

  const sell = (product, qty) => {
    const result = sellFEFO(data.batches, product.id, qty)
    if (!result) return setToast(t('Not enough stock', 'যথেষ্ট স্টক নেই'))
    setData({ ...data, batches: result.batches, today: { ...data.today, [product.id]: (data.today[product.id] || 0) + qty } })
    setLog([{ key: Date.now() + Math.random(), product, qty, take: result.take }, ...log])
    setToast(t(`Sold ${qty} × ${product.en}`, `${product.bn} × ${qty.toLocaleString("bn-BD")} বিক্রি হয়েছে`))
  }
  const undo = () => {
    const [last, ...rest] = log
    if (!last) return
    setData({
      ...data,
      batches: data.batches.map((b) => (last.take[b.id] ? { ...b, qty: b.qty + last.take[b.id] } : b)),
      today: { ...data.today, [last.product.id]: data.today[last.product.id] - last.qty },
    })
    setLog(rest)
  }
  const addBatch = (f) => {
    let products = data.products
    let productId = Number(f.productId)
    if (f.productId === 'new') {
      productId = Math.max(0, ...products.map((p) => p.id)) + 1
      const history = f.daily ? Array(14).fill(Number(f.daily)) : []
      products = [...products, { id: productId, en: f.name.trim(), bn: f.name.trim(), icon: '🛒', price: Number(f.price), delivery: 2, safety: 4, history }]
    }
    const id = 'B' + (Math.max(0, ...data.batches.map((b) => Number(b.id.slice(1)))) + 1)
    setData({ ...data, products, batches: [...data.batches, { id, productId, qty: Math.floor(Number(f.qty)), cost: Number(f.cost), expiry: f.expiry }] })
    return id
  }
  const remove = (id) => {
    setData({ ...data, batches: data.batches.map((b) => (b.id === id ? { ...b, qty: 0 } : b)) })
    setLog(log.filter((s) => !s.take[id]))
    setToast(t('Batch removed', 'ব্যাচ সরানো হয়েছে'))
  }
  const reset = () => { setData(seed()); setLog([]); setToast(t('Sample data reset', 'নমুনা তথ্য রিসেট হয়েছে')) }

  const hour = new Date().getHours()
  const greet = hour >= 5 && hour < 12 ? t('Good morning', 'সুপ্রভাত') : hour >= 12 && hour < 17 ? t('Good afternoon', 'শুভ অপরাহ্ন') : t('Good evening', 'শুভ সন্ধ্যা')
  const current = TABS.find(([k]) => k === page)

  return (
    <Lang.Provider value={lang}>
      <div className="shell">
        <header>
          <a className="logo" href="#dashboard">
            <span><Icon name="box" /></span>
            <b>SmartMudi <em>AI</em></b>
          </a>
          <nav aria-label="Main">
            {TABS.map(([k, icon, en, bn]) => (
              <a key={k} href={'#' + k} className={page === k ? 'on' : ''} aria-current={page === k ? 'page' : undefined}>
                <Icon name={icon} size={20} />
                <span>{t(en, bn)}</span>
              </a>
            ))}
          </nav>
          <div className="tools">
            <button className="btn small" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{lang === 'en' ? 'বাংলা' : 'English'}</button>
            <button className="btn small" onClick={reset}>{t('Reset', 'রিসেট')}</button>
          </div>
        </header>
        <main>
          <div className="title">
            <h1>{page === 'dashboard' ? `${greet}!` : t(current[2], current[3])}</h1>
            <span className="note">{t('Prototype with sample data', 'নমুনা তথ্যের প্রোটোটাইপ')}</span>
          </div>
          {page === 'dashboard' && <Dashboard data={data} analysed={analysed} plan={plan} go={go} />}
          {page === 'stock' && <Stock data={data} analysed={analysed} addBatch={addBatch} notify={setToast} />}
          {page === 'sell' && <Sell data={data} analysed={analysed} sell={sell} undo={undo} log={log} />}
          {page === 'expiry' && <Expiry analysed={analysed} remove={remove} />}
          {page === 'restock' && <Restock plan={plan} notify={setToast} />}
        </main>
        <div className={toast ? 'toast show' : 'toast'} role="status">{toast}</div>
      </div>
    </Lang.Provider>
  )
}
