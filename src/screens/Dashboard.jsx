import { useState } from 'react'
import { useT, Icon, Badge, DaysText } from '../ui.jsx'
import { addDays } from '../data.js'
import { dailyDemand } from '../logic.js'

function Chart({ products }) {
  const { t, money, bn } = useT()
  const past = Array.from({ length: 14 }, (_, i) => ({
    offset: i - 14,
    value: products.reduce((a, p) => a + (p.history[p.history.length - 14 + i] || 0) * p.price, 0),
  }))
  const estimate = products.reduce((a, p) => a + dailyDemand(p) * p.price, 0)
  const bars = [...past, ...[0, 1, 2].map((i) => ({ offset: i, value: estimate, forecast: true }))]
  const [sel, setSel] = useState(13)
  const max = Math.max(...bars.map((b) => b.value), 1)
  const label = (o) => new Date(addDays(o) + 'T00:00').toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' })
  const s = bars[sel]
  return (
    <section className="card">
      <div className="head">
        <div>
          <h2>{t('Sales and demand estimate', 'বিক্রি ও চাহিদার পূর্বাভাস')}</h2>
          <p className="muted">{t('Past 14 days and next 3 days (7-day average)', 'গত ১৪ দিন ও পরের ৩ দিন (৭ দিনের গড়)')}</p>
        </div>
        <div className="readout">
          <small>{label(s.offset)} · {s.forecast ? t('estimate', 'পূর্বাভাস') : t('sold', 'বিক্রি')}</small>
          <strong>{money(Math.round(s.value))}</strong>
        </div>
      </div>
      <div className="chart">
        {bars.map((b, i) => (
          <button key={i} className={`bar ${b.forecast ? 'forecast' : ''} ${i === sel ? 'on' : ''}`} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)} aria-label={`${label(b.offset)} ${money(Math.round(b.value))}`}>
            <i style={{ height: (b.value / max) * 100 + '%' }} />
            <span>{new Date(addDays(b.offset) + 'T00:00').toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric' })}</span>
          </button>
        ))}
      </div>
      <p className="legend"><b className="k1" />{t('Sold', 'বিক্রি')} <b className="k2" />{t('Estimate', 'পূর্বাভাস')}</p>
    </section>
  )
}

function Gauge({ value }) {
  const { n } = useT()
  const ticks = 19
  return (
    <svg viewBox="0 0 220 125" className="gauge" role="img" aria-label={value + '%'}>
      {Array.from({ length: ticks }, (_, i) => (
        <rect key={i} x="14" y="107" width="26" height="7" rx="3.5" transform={`rotate(${(i * 180) / (ticks - 1)} 110 110)`} fill={i < Math.round((value / 100) * ticks) ? 'var(--violet-soft)' : '#fff'} />
      ))}
      <text x="110" y="104" textAnchor="middle">{n(value)}%</text>
    </svg>
  )
}

export default function Dashboard({ data, analysed, plan, go }) {
  const { t, n, money, name } = useT()
  const good = analysed.filter((b) => b.status !== 'expired')
  const stockValue = good.reduce((a, b) => a + b.qty * b.cost, 0)
  const riskValue = analysed.reduce((a, b) => a + b.lossValue, 0)
  const allValue = analysed.reduce((a, b) => a + b.qty * b.cost, 0)
  const health = allValue ? Math.round((1 - riskValue / allValue) * 100) : 100
  const risky = analysed.filter((b) => b.atRisk > 0)
  const low = plan.filter((r) => r.order > 0)
  const todayTotal = data.products.reduce((a, p) => a + (data.today[p.id] || 0) * p.price, 0)
  const first = risky.filter((b) => b.status !== 'expired').slice(0, 4)
  const top = [...risky].sort((a, b) => b.lossValue - a.lossValue)[0]

  const stats = [
    ['wallet', money(stockValue), t('Stock value (cost)', 'স্টকের ক্রয়মূল্য'), 'stock'],
    ['cart', money(todayTotal), t("Today's sales", 'আজকের বিক্রি'), 'sell'],
    ['truck', n(low.length), t('Products to restock', 'রিস্টক লাগবে'), 'restock'],
    ['alert', n(risky.length), t('Batches at risk', 'ঝুঁকিতে থাকা ব্যাচ'), 'expiry'],
  ]

  return (
    <div className="grid">
      <div className="col">
        <div className="stats">
          {stats.map(([icon, value, label, to]) => (
            <button key={label} className="card stat" onClick={() => go(to)}>
              <Icon name={icon} size={26} />
              <strong>{value}</strong>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <Chart products={data.products} />
        <section className="card">
          <div className="head">
            <h2>{t('Sell these first', 'আগে এগুলো বিক্রি করুন')}</h2>
            <button className="round" onClick={() => go('expiry')} aria-label={t('Open expiry risk', 'মেয়াদ ঝুঁকি দেখুন')}><Icon name="arrow" size={16} /></button>
          </div>
          {first.length === 0 && <p className="muted">{t('Nothing at risk right now.', 'এখন কোনো ঝুঁকি নেই।')}</p>}
          {first.map((b) => (
            <div className="row" key={b.id}>
              <span className="emoji">{b.product.icon}</span>
              <div className="grow"><b>{name(b.product)}</b><small>{b.id} · <DaysText days={b.days} /></small></div>
              <span className="hide-sm">{t(`${n(b.atRisk)} of ${n(b.qty)} may remain`, `${n(b.qty)}টির মধ্যে ${n(b.atRisk)}টি থেকে যেতে পারে`)}</span>
              <Badge status={b.status} />
            </div>
          ))}
        </section>
      </div>
      <aside className="col">
        <section className="card hero">
          <h2>{t('Money at risk', 'ঝুঁকিতে থাকা টাকা')}</h2>
          <strong className="big">{money(riskValue)}</strong>
          <div className="progress"><i style={{ width: Math.min(100, 100 - health) + '%' }} /></div>
          {top ? (
            <p>
              <b>{t('Act first: ', 'আগে দেখুন: ')}{name(top.product)}</b><br />
              {top.status === 'expired'
                ? t(`Remove ${n(top.qty)} expired units from the shelf.`, `${n(top.qty)}টি মেয়াদোত্তীর্ণ পণ্য তাক থেকে সরান।`)
                : t(`${n(top.atRisk)} units may not sell in time.`, `${n(top.atRisk)}টি সময়মতো বিক্রি নাও হতে পারে।`)}
            </p>
          ) : <p>{t('No loss expected.', 'ক্ষতির আশঙ্কা নেই।')}</p>}
          <button className="btn wide" onClick={() => go('expiry')}>{t('View action plan', 'করণীয় দেখুন')}</button>
        </section>
        <section className="card center">
          <h2>{t('Stock health', 'স্টকের অবস্থা')}</h2>
          <Gauge value={health} />
          <p className="muted">{t('Share of stock value not expected to expire unsold', 'স্টকমূল্যের যে অংশ নষ্ট হওয়ার আশঙ্কা নেই')}</p>
          <div className="split">
            <div><small>{t('Products', 'পণ্য')}</small><strong>{n(data.products.length)}</strong></div>
            <div><small>{t('Units in stock', 'মোট ইউনিট')}</small><strong>{n(good.reduce((a, b) => a + b.qty, 0))}</strong></div>
          </div>
        </section>
      </aside>
    </div>
  )
}
