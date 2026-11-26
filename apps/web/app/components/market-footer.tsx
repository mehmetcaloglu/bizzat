import Link from 'next/link'
import { BrandMark } from './brand-mark'

export function MarketFooter() {
  return (
    <footer className="market-footer"><div className="market-footer-inner">
      <div><Link href="/" aria-label="Bizzat ana sayfa"><BrandMark /></Link><p>Bireysel ilanların adresi.</p></div>
      <nav aria-label="Alt menü"><Link href="/daire">Daire ilanları</Link><Link href="/otomobil">Otomobil ilanları</Link><Link href="/ilan-ver">İlan ver</Link></nav>
      <span>Evin. Otomobilin. Bizzat senin ilanın.</span>
    </div></footer>
  )
}
