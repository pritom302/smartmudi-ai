import { useState } from 'react'
import { useT, Badge, DaysText } from '../ui.jsx'

export default function Expiry({ analysed, remove }) {
  const { t, n, money, name } = useT()
  const [filter, setFilter] = useState('all')
  const filters = [['all', t('All', 'সব')], ['expired', t('Expired', 'মেয়াদোত্তীর্ণ')], ['high', t('High risk', 'উচ্চ ঝুঁকি')], ['watch', t('Watch', 'নজর রাখুন')], ['safe', t('Safe', 'নিরাপদ')]]
  const rows = analysed.filter((b) => filter === 'all' || b.status === filter)
  const advice = (b) => {
    if (b.status === 'expired') return t('Do not sell. Remove it from the shelf.', 'বিক্রি করবেন না। তাক থেকে সরান।')
    if (b.rate === 0) return t('No sales data yet. Check this batch by hand.', 'বিক্রির তথ্য নেই। ব্যাচটি নিজে যাচাই করুন।')
    if (b.status === 'high') return t(`Sell about ${n(b.perDay)} a day to clear it (now ${n(b.rate, 1)}). Try a discount or bundle, and order less next time.`, `শেষ করতে দিনে প্রায় ${n(b.perDay)}টি বিক্রি দরকার (এখন ${n(b.rate, 1)})। ছাড় বা কম্বো দিন, পরের বার কম অর্ডার করুন।`)
    if (b.status === 'watch') return t('Keep it at the front of the shelf.', 'তাকের সামনে রাখুন।')
    return t('On track at the current sales rate.', 'বর্তমান বিক্রির হারে ঠিক আছে।')
  }
  return (
    <>
      <div className="chips">
        {filters.map(([k, label]) => (
          <button key={k} className={filter === k ? 'chip on' : 'chip'} onClick={() => setFilter(k)}>
            {label} <b>{n(k === 'all' ? analysed.length : analysed.filter((b) => b.status === k).length)}</b>
          </button>
        ))}
      </div>
      {rows.length === 0 && <p className="card muted">{t('No batch in this group.', 'এই ভাগে কোনো ব্যাচ নেই।')}</p>}
      <div className="cards">
        {rows.map((b) => (
          <article className={'card risk ' + b.status} key={b.id}>
            <div className="head">
              <span className="emoji lg">{b.product.icon}</span>
              <div className="grow"><b>{name(b.product)}</b><small>{b.id} · <DaysText days={b.days} /></small></div>
              <Badge status={b.status} />
            </div>
            <div className="split">
              <div><small>{t('In stock', 'স্টকে')}</small><strong>{n(b.qty)}</strong></div>
              <div><small>{t('May remain', 'থেকে যেতে পারে')}</small><strong>{n(b.atRisk)}</strong></div>
              <div><small>{t('Loss at cost', 'সম্ভাব্য ক্ষতি')}</small><strong>{money(b.lossValue)}</strong></div>
            </div>
            <div className="progress"><i style={{ width: (b.atRisk / b.qty) * 100 + '%' }} /></div>
            <p>{advice(b)}</p>
            {b.status === 'expired' && <button className="btn wide" onClick={() => remove(b.id)}>{t('Mark as removed', 'সরানো হয়েছে')}</button>}
          </article>
        ))}
      </div>
    </>
  )
}
