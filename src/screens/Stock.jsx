import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useT, Badge } from '../ui.jsx'
import { addDays } from '../data.js'

function Label({ batch, close }) {
  const { t, name, date } = useT()
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(`SmartMudi AI\nBatch: ${batch.id}\nProduct: ${batch.product.en}\nExpiry: ${batch.expiry}`, { width: 440, margin: 1 }).then(setSrc)
    const esc = (e) => e.key === 'Escape' && close()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [batch])
  return (
    <div className="overlay" onClick={close}>
      <div className="card modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{name(batch.product)} · {batch.id}</h2>
        <p className="muted">{t('Expires', 'মেয়াদ')}: {date(batch.expiry)}</p>
        {src && <img src={src} alt="QR" width="220" height="220" />}
        <p className="muted">{t('Scan with a phone camera to read the batch details.', 'ব্যাচের তথ্য দেখতে ফোনের ক্যামেরায় স্ক্যান করুন।')}</p>
        <div className="actions">
          <a className="btn primary" href={src} download={`${batch.id}.png`}>{t('Download', 'ডাউনলোড')}</a>
          <button className="btn" onClick={close}>{t('Close', 'বন্ধ')}</button>
        </div>
      </div>
    </div>
  )
}

export default function Stock({ data, analysed, addBatch, notify }) {
  const { t, n, money, name, date } = useT()
  const blank = { productId: 'new', name: '', qty: '', cost: '', price: '', expiry: addDays(30), daily: '' }
  const [f, setF] = useState(blank)
  const [q, setQ] = useState('')
  const [label, setLabel] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const isNew = f.productId === 'new'
  const submit = (e) => {
    e.preventDefault()
    if (isNew && !f.name.trim()) return notify(t('Enter a product name', 'পণ্যের নাম লিখুন'))
    const id = addBatch(f)
    notify(t(`Batch ${id} added`, `ব্যাচ ${id} যোগ হয়েছে`))
    setF(blank)
  }
  const rows = analysed.filter((b) => `${b.product.en} ${b.product.bn} ${b.id}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="grid reverse">
      <section className="card">
        <div className="head">
          <h2>{t('All batches', 'সব ব্যাচ')}</h2>
          <input className="search" placeholder={t('Search product or batch', 'পণ্য বা ব্যাচ খুঁজুন')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {rows.length === 0 && <p className="muted">{t('No batch found.', 'কোনো ব্যাচ পাওয়া যায়নি।')}</p>}
        {rows.map((b) => (
          <div className="row" key={b.id}>
            <span className="emoji">{b.product.icon}</span>
            <div className="grow"><b>{name(b.product)}</b><small>{b.id} · {date(b.expiry)}</small></div>
            <span className="num">{n(b.qty)} {t('pcs', 'টি')}<small className="hide-sm">{money(b.cost)} {t('each', 'প্রতিটি')}</small></span>
            <Badge status={b.status} />
            <button className="btn small" onClick={() => setLabel(b)}>QR</button>
          </div>
        ))}
      </section>
      <form className="card form" onSubmit={submit}>
        <h2>{t('Receive new stock', 'নতুন স্টক যোগ করুন')}</h2>
        <label>{t('Product', 'পণ্য')}
          <select value={f.productId} onChange={set('productId')}>
            <option value="new">＋ {t('New product', 'নতুন পণ্য')}</option>
            {data.products.map((p) => <option key={p.id} value={p.id}>{name(p)}</option>)}
          </select>
        </label>
        {isNew && (
          <>
            <label>{t('Product name', 'পণ্যের নাম')}<input required value={f.name} onChange={set('name')} /></label>
            <label>{t('Selling price (৳)', 'বিক্রয়মূল্য (৳)')}<input required type="number" min="0" value={f.price} onChange={set('price')} /></label>
            <label>{t('Expected daily sales (optional)', 'দৈনিক আনুমানিক বিক্রি (ঐচ্ছিক)')}<input type="number" min="0" value={f.daily} onChange={set('daily')} /></label>
          </>
        )}
        <label>{t('Quantity', 'পরিমাণ')}<input required type="number" min="1" step="1" value={f.qty} onChange={set('qty')} /></label>
        <label>{t('Cost per unit (৳)', 'প্রতিটির ক্রয়মূল্য (৳)')}<input required type="number" min="0" value={f.cost} onChange={set('cost')} /></label>
        <label>{t('Expiry date', 'মেয়াদের তারিখ')}<input required type="date" min={addDays(0)} value={f.expiry} onChange={set('expiry')} /></label>
        <button className="btn primary wide">{t('Add to stock', 'স্টকে যোগ করুন')}</button>
      </form>
      {label && <Label batch={label} close={() => setLabel(null)} />}
    </div>
  )
}
