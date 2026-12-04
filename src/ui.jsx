import { createContext, useContext } from 'react'

export const Lang = createContext('en')
export function useT() {
  const lang = useContext(Lang)
  const bn = lang === 'bn'
  const t = (en, b) => (bn ? b : en)
  const n = (v, digits = 0) => Number(v).toLocaleString(bn ? 'bn-BD' : 'en-IN', { maximumFractionDigits: digits })
  const money = (v) => '৳' + n(v)
  const name = (p) => (bn ? p.bn : p.en)
  const date = (iso) => new Date(iso + 'T00:00').toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return { t, n, money, name, date, bn }
}

const paths = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
  cart: 'M3 4h2l2.4 11h10.2L20 7H6M9 20h.01M17 20h.01',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19h.01M17 19h.01',
  wallet: 'M4 6h14v3M4 6v13h16V9H6a2 2 0 0 1-2-3zM16 14h.01',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  arrow: 'M7 17L17 7M9 7h8v8',
}
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
)

export function Badge({ status }) {
  const { t } = useT()
  const label = { expired: t('Expired', 'মেয়াদোত্তীর্ণ'), high: t('High risk', 'উচ্চ ঝুঁকি'), watch: t('Watch', 'নজর রাখুন'), safe: t('Safe', 'নিরাপদ') }[status]
  return <span className={'badge ' + status}>{label}</span>
}

export function DaysText({ days }) {
  const { t, n } = useT()
  if (days < 0) return t(`expired ${n(-days)}d ago`, `${n(-days)} দিন আগে মেয়াদ শেষ`)
  if (days === 0) return t('expires today', 'আজ মেয়াদ শেষ')
  return t(`${n(days)} days left`, `${n(days)} দিন বাকি`)
}
