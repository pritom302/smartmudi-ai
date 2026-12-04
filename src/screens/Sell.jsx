import { useState } from 'react'
import { useT } from '../ui.jsx'

export default function Sell({ data, analysed, sell, undo, log }) {
  const { t, n, money, name } = useT()
  const [q, setQ] = useState('')
  const list = data.products.filter((p) => `${p.en} ${p.bn}`.toLowerCase().includes(q.toLowerCase()))
  const total = data.products.reduce((a, p) => a + (data.today[p.id] || 0) * p.price, 0)
  return (
    <div className="grid">
      <div className="col">
        <input className="search full" placeholder={t('Search product', 'পণ্য খুঁজুন')} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="tiles">
          {list.map((p) => {
            const own = analysed.filter((b) => b.productId === p.id && b.status !== 'expired')
            const stock = own.reduce((a, b) => a + b.qty, 0)
            return (
              <div className="card tile" key={p.id}>
                <span className="emoji lg">{p.icon}</span>
                <b>{name(p)}</b>
                <small>{money(p.price)} · {t('stock', 'স্টক')} {n(stock)}</small>
                <small className="next">{own[0] ? t(`Next: ${own[0].id}`, `পরের ব্যাচ: ${own[0].id}`) : t('Out of stock', 'স্টক শেষ')}</small>
                <div className="actions">
                  <button className="btn primary" disabled={stock < 1} onClick={() => sell(p, 1)}>+{n(1)}</button>
                  <button className="btn" disabled={stock < 5} onClick={() => sell(p, 5)}>+{n(5)}</button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <aside className="card">
        <h2>{t("Today's sales", 'আজকের বিক্রি')}</h2>
        <strong className="big">{money(total)}</strong>
        <p className="muted">{t('Stock is taken from the earliest-expiring batch first (FEFO).', 'যে ব্যাচের মেয়াদ আগে শেষ হবে, সেটি থেকে আগে কমে (FEFO)।')}</p>
        {log.length > 0 && <button className="btn wide" onClick={undo}>{t('Undo last sale', 'শেষ বিক্রি বাতিল')}</button>}
        {log.slice(0, 6).map((s) => (
          <div className="row" key={s.key}>
            <span className="emoji">{s.product.icon}</span>
            <div className="grow"><b>{name(s.product)} × {n(s.qty)}</b><small>{Object.entries(s.take).map(([id, c]) => `${id}: ${n(c)}`).join(', ')}</small></div>
            <b>{money(s.qty * s.product.price)}</b>
          </div>
        ))}
      </aside>
    </div>
  )
}
