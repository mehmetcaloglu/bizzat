'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { listPublicApartmentListings, listPublicCarListings, type PublicApartmentListingItem, type PublicCarListingItem } from '../../lib/api-client'
import { PublicCarListingCard } from './public-car-listings'
import { PublicApartmentCard } from './public-apartment-listings'
import { MarketIcon } from './market-icon'

type ListingGroup = 'all' | 'apartment' | 'car'

export function HomeListings() {
  const [group, setGroup] = useState<ListingGroup>('all')
  const [cars, setCars] = useState<PublicCarListingItem[]>([])
  const [apartments, setApartments] = useState<PublicApartmentListingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState<string[]>([])
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void Promise.allSettled([
      listPublicApartmentListings({ limit: 3, filters: { transactionType: 'sale' } }),
      listPublicApartmentListings({ limit: 3, filters: { transactionType: 'rent' } }),
      listPublicCarListings({ limit: 6 }),
    ]).then(([sale, rent, car]) => {
      if (cancelled) return
      setApartments([...(sale.status === 'fulfilled' ? sale.value.items : []), ...(rent.status === 'fulfilled' ? rent.value.items : [])])
      setCars(car.status === 'fulfilled' ? car.value.items : [])
      setFailed([sale.status === 'rejected' ? 'Satılık daire' : '', rent.status === 'rejected' ? 'Kiralık daire' : '', car.status === 'rejected' ? 'Otomobil' : ''].filter(Boolean))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [retry])

  const visibleApartments = group === 'car' ? [] : apartments
  const visibleCars = group === 'apartment' ? [] : cars
  // The API doesn't expose a cross-category date order; simply alternate categories.
  const cards = Array.from({ length: Math.max(visibleApartments.length, visibleCars.length) }, (_, index) => [
    visibleApartments[index] ? <PublicApartmentCard key={visibleApartments[index].id} item={visibleApartments[index]} /> : null,
    visibleCars[index] ? <PublicCarListingCard key={visibleCars[index].id} item={visibleCars[index]} /> : null,
  ]).flat().filter(Boolean)

  return (
    <section className="home-listings" aria-labelledby="home-listings-heading">
      <div className="market-section-heading"><div><span className="section-kicker">KEŞFETMEYE BAŞLA</span><h2 id="home-listings-heading">Yeni bir ilan, yeni bir ihtimal.</h2></div><span className="listing-update-note">Son eklenen ilanlardan</span></div>
      <div className="home-listing-tabs" role="group" aria-label="Ana sayfa ilan kategorisi">{([['all', 'Tüm ilanlar', 'grid'], ['apartment', 'Daire', 'home'], ['car', 'Otomobil', 'car']] as const).map(([value, label, icon]) => <button key={value} type="button" aria-pressed={group === value} onClick={() => setGroup(value)}><MarketIcon name={icon} size={17} />{label}</button>)}</div>
      {loading ? <div className="public-list-state home-loading" role="status"><span className="market-loader" /><strong>İlanlar yükleniyor…</strong><span>Yeni ilanlar birazdan burada.</span></div> : <>
        {failed.length > 0 && <div className="home-feed-warning" role="alert"><span>{failed.join(', ')} ilanları yüklenemedi.</span><button type="button" onClick={() => setRetry((value) => value + 1)}>Tekrar dene</button></div>}
        {cards.length > 0 ? <div className="public-listing-grid home-listing-grid">{cards}</div> : <div className="public-list-state"><MarketIcon name="document" size={28} /><strong>{failed.length === 3 ? 'İlanlara şu anda ulaşılamıyor.' : 'Bu kategoride henüz ilan yok.'}</strong><span>{failed.length === 3 ? 'Biraz sonra tekrar deneyebilirsin.' : 'İlanını oluşturarak ilk adımı sen atabilirsin.'}</span><Link href="/ilan-ver">İlan ver</Link></div>}
      </>}
      <div className="home-browse-links"><Link href="/daire">Tüm daire ilanları<MarketIcon name="arrow" size={16} /></Link><Link href="/otomobil">Tüm otomobil ilanları<MarketIcon name="arrow" size={16} /></Link></div>
    </section>
  )
}
