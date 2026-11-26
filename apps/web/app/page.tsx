import Link from 'next/link'
import { MarketHeader } from './components/market-header'
import { MarketSearch } from './components/market-search'
import { HomeListings } from './components/home-listings'
import { MarketIcon } from './components/market-icon'

export default function HomePage() {
  return (
    <main id="main-content" className="market-shell">
      <MarketHeader />
      <div className="home-layout">
        <aside className="home-sidebar" aria-label="İlan kategorileri">
          <div className="category-directory">
            <span className="section-kicker">KATEGORİLER</span><h2>Ne arıyorsun?</h2>
            <div className="directory-category"><MarketIcon name="home" size={23} /><strong>Daire</strong></div>
            <Link href="/daire?transactionType=sale">Satılık daire<MarketIcon name="arrow" size={15} /></Link>
            <Link href="/daire?transactionType=rent">Kiralık daire<MarketIcon name="arrow" size={15} /></Link>
            <div className="directory-category"><MarketIcon name="car" size={23} /><strong>Otomobil</strong></div>
            <Link href="/otomobil">Satılık otomobil<MarketIcon name="arrow" size={15} /></Link>
          </div>
          <div className="sidebar-publish"><span className="sidebar-publish-icon"><MarketIcon name="plus" size={24} /></span><h3>Bir ilanın mı var?</h3><p>Evini veya otomobilini arayan kişiyle buluştur.</p><Link href="/ilan-ver">İlanını oluştur<MarketIcon name="arrow" size={16} /></Link></div>
          <p className="sidebar-note">Bireysel emlak ve araç ilanları.<br />Sade. Doğal. Açık.</p>
        </aside>
        <div className="home-main">
          <section className="discovery-intro" aria-labelledby="home-heading">
            <div><p className="section-kicker">EVİNİ, OTOMOBİLİNİ BİZZAT BUL.</p><h1 id="home-heading">Bireysel ilanların<br /><span>adresi.</span></h1><p>Yeni evin, sıradaki otomobilin.<br className="mobile-break" /> İlan verenle doğrudan görüş.</p></div>
            <div className="discovery-signature" aria-hidden="true"><MarketIcon name="home" size={66} /><span>ev de.</span><MarketIcon name="car" size={66} /><span>otomobil de.</span></div>
          </section>
          <MarketSearch />
          <div className="home-principles"><span><MarketIcon name="user" size={17} />Bireysel ilanlar</span><span><MarketIcon name="phone" size={17} />Doğrudan iletişim</span><span><MarketIcon name="search" size={17} />İhtiyacına göre filtrele</span></div>
          <HomeListings />
          <section className="home-publish-banner"><div><p className="section-kicker">BİZZAT SATMAK İSTERSEN.</p><h2>İlanın, arayanını bulsun.</h2><p>Bilgileri gir, fotoğrafları ekle, ilanını oluştur.</p></div><Link className="market-cta" href="/ilan-ver">İlan ver<MarketIcon name="plus" size={18} /></Link></section>
        </div>
      </div>
    </main>
  )
}
