import Link from 'next/link'
import { MarketHeader } from '../components/market-header'
import { MarketIcon } from '../components/market-icon'

export default function CreateListingPage() {
  return (
    <main id="main-content" className="market-shell">
      <MarketHeader />

      <section className="catalog-intro">
        <p className="listing-create-eyebrow">İlan ver</p>
        <h1>Ne yayınlamak istiyorsun?</h1>
        <p>Otomobil veya daire ilanını bireysel olarak oluştur.</p>
      </section>

      <section className="market-section catalog-section">
        <div className="listing-category-grid">
          <Link className="listing-category-card" href="/ilan-ver/otomobil">
            <span className="category-card-icon"><MarketIcon name="car" size={42} /></span>
            <span>Vasıta</span>
            <strong>Satılık otomobil</strong>
            <p>Marka, model ve araç bilgileriyle otomobil ilanı oluştur.</p>
            <span className="category-card-action">Otomobil ilanı oluştur <MarketIcon name="arrow" size={19} /></span>
          </Link>
          <Link className="listing-category-card" href="/ilan-ver/daire">
            <span className="category-card-icon"><MarketIcon name="home" size={42} /></span>
            <span>Emlak</span>
            <strong>Satılık veya kiralık daire</strong>
            <p>Oda sayısı, metrekare ve konum bilgileriyle daire ilanı oluştur.</p>
            <span className="category-card-action">Daire ilanı oluştur <MarketIcon name="arrow" size={19} /></span>
          </Link>
        </div>
      </section>
    </main>
  )
}
