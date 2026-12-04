import { useT } from '../ui.jsx'

export default function Restock({ plan, notify }) {
  const { t, n, name } = useT()
  const need = plan.filter((r) => r.order > 0)
  const copy = async () => {
    const text = t('Order list', 'অর্ডার তালিকা') + '\n' + need.map((r) => `• ${name(r.product)}: ${n(r.order)}`).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      notify(t('Order list copied', 'অর্ডার তালিকা কপি হয়েছে'))
    } catch {
      notify(t('Could not copy', 'কপি করা যায়নি'))
    }
  }
  return (
    <section className="card">
      <div className="head">
        <div>
          <h2>{t('Restock suggestions', 'রিস্টক পরামর্শ')}</h2>
          <p className="muted">{t(`${n(need.length)} products need an order. Quantities cover delivery time plus 7 days.`, `${n(need.length)}টি পণ্য অর্ডার করতে হবে। পরিমাণ ডেলিভারি সময় ও আরও ৭ দিনের জন্য।`)}</p>
        </div>
        <button className="btn primary" onClick={copy} disabled={!need.length}>{t('Copy order list', 'অর্ডার তালিকা কপি')}</button>
      </div>
      {plan.map((r) => (
        <div className="row restock" key={r.product.id}>
          <span className="emoji">{r.product.icon}</span>
          <div className="grow">
            <b>{name(r.product)}</b>
            <small>{t(`Usable ${n(r.usable)} · reorder at ${n(r.point)} · sells ${n(r.rate, 1)}/day`, `ব্যবহারযোগ্য ${n(r.usable)} · অর্ডার সীমা ${n(r.point)} · দিনে বিক্রি ${n(r.rate, 1)}`)}</small>
            <div className="progress thin"><i style={{ width: Math.min(100, (r.usable / Math.max(1, r.point * 2)) * 100) + '%' }} /></div>
          </div>
          <span className="num hide-sm">{r.cover === null ? t('No sales data', 'তথ্য নেই') : t(`${n(r.cover, 1)} days cover`, `${n(r.cover, 1)} দিন চলবে`)}</span>
          {r.order > 0
            ? <span className={'badge ' + (r.urgent ? 'high' : 'watch')}>{t(`Order ${n(r.order)}`, `${n(r.order)}টি অর্ডার`)}</span>
            : <span className="badge safe">{t('Enough', 'যথেষ্ট')}</span>}
        </div>
      ))}
    </section>
  )
}
