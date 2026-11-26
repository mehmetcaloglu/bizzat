'use client'

import { useEffect, useRef, useState } from 'react'
import { listProvinces, type LocationReferenceItem } from '../../lib/api-client'
import { MarketIcon } from './market-icon'

export function MarketSearch() {
  const [category, setCategory] = useState<'sale' | 'rent' | 'car'>('sale')
  const [query, setQuery] = useState('')
  const [provinces, setProvinces] = useState<LocationReferenceItem[]>([])
  const [locationError, setLocationError] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    void listProvinces().then((items) => { if (!cancelled) setProvinces(items) })
      .catch(() => { if (!cancelled) setLocationError(true) })
    return () => { cancelled = true }
  }, [])

  return (
    <div className="market-search-panel">
      <div className="search-categories" role="group" aria-label="Aranacak ilan türü">
        {([['sale', 'Satılık daire', 'home'], ['rent', 'Kiralık daire', 'home'], ['car', 'Satılık otomobil', 'car']] as const).map(([value, label, icon]) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}><MarketIcon name={icon} size={18} />{label}</button>
        ))}
      </div>
      <form className="market-search-form" action={category === 'car' ? '/otomobil' : '/daire'} noValidate>
        {category !== 'car' && <input type="hidden" name="transactionType" value={category} />}
        <div className="market-query-field">
          <label htmlFor="home-query">Ne arıyorsun?</label>
          <div><MarketIcon name="search" size={18} /><input ref={input} id="home-query" type="search" name="q" maxLength={80} placeholder={category === 'car' ? 'İlan başlığında veya açıklamasında ara' : 'İlan başlığında veya açıklamasında ara'} value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button className="search-clear" type="button" aria-label="Aramayı temizle" onClick={() => { setQuery(''); input.current?.focus() }}><MarketIcon name="close" size={16} /></button>}</div>
        </div>
        <div className="market-location-field"><label htmlFor="home-province">Nerede?</label><div><MarketIcon name="pin" size={18} /><select id="home-province" name="provinceId" aria-describedby={locationError ? 'home-location-error' : undefined}><option value="">Tüm Türkiye</option>{provinces.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}</select></div></div>
        <button className="market-search-submit" type="submit">İlanları bul<MarketIcon name="arrow" size={18} /></button>
      </form>
      {locationError && <p id="home-location-error" className="search-location-note" role="status">Konum seçenekleri yüklenemedi. Tüm Türkiye’de arayabilirsin.</p>}
    </div>
  )
}
