import Link from 'next/link'
import type { ReactNode } from 'react'
import { BrandMark } from './brand-mark'
import { MarketIcon } from './market-icon'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="auth-shell">
      <aside className="auth-brand-panel">
        <Link href="/" aria-label="Bizzat ana sayfa"><BrandMark /></Link>
        <div><span className="section-kicker">BİREYSELDEN BİREYSELE</span><h2>Evin de.<br />Otomobilin de.<br /><span>İlanın bizzat.</span></h2><p>Bireysel emlak ve araç ilanları.<br />İlan verenle doğrudan iletişim.</p><div className="auth-category-symbols" aria-hidden="true"><MarketIcon name="home" size={38} /><MarketIcon name="car" size={38} /></div></div>
        <span className="auth-brand-caption">Bireysel ilanların adresi.</span>
      </aside>
      <section className="auth-content"><Link className="auth-back" href="/">← İlanlara dön</Link><div className="auth-content-inner">{children}</div><p className="auth-footnote">Satılık da kiralık da. Aradığın, Bizzat’ta.</p></section>
    </main>
  )
}
