'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getMe } from '../../lib/api-client'
import { authClient } from '../../lib/auth-client'
import { BrandMark } from './brand-mark'
import { MarketIcon } from './market-icon'

export function MarketHeader() {
  const { data: session, isPending } = authClient.useSession()
  const [role, setRole] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  useEffect(() => {
    if (!session) {
      setRole(null)
      return
    }
    let cancelled = false
    void getMe()
      .then((me) => {
        if (!cancelled) setRole(me.profile.role)
      })
      .catch(() => {
        if (!cancelled) setRole(null)
      })
    return () => {
      cancelled = true
    }
  }, [session?.user.id])

  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    setSignOutError(false)
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error('Sign out failed')
      window.location.href = '/'
    } catch {
      setSignOutError(true)
      setSigningOut(false)
    }
  }

  return (
    <header className="market-header">
      <div className="market-header-main">
      <Link className="market-wordmark" href="/" aria-label="Bizzat ana sayfa"><BrandMark /><span>Bireysel ilanların adresi.</span></Link>
      <nav className="market-nav" aria-label="Hesap menüsü">
        {isPending ? (
          <span className="market-session-status">Oturum…</span>
        ) : session ? (
          <details className="market-account-menu" onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }
          }}>
            <summary><MarketIcon name="user" size={18} /><span className="market-user-name">{session.user.name}</span><span aria-hidden="true">⌄</span></summary>
            <div className="market-account-links">
            <Link href="/ilanlarim">İlanlarım</Link>
            <Link href="/hesabim">Hesabım</Link>
            {(role === 'moderator' || role === 'admin') && (
              <>
                <Link href="/destek">Destek</Link>
                <Link href="/moderasyon/raporlar">Moderasyon</Link>
                <Link href="/moderasyon/itirazlar">İtirazlar</Link>
              </>
            )}
            {role === 'admin' && <Link href="/yonetim">Yönetim</Link>}
            <button className="market-signout" type="button" disabled={signingOut} onClick={() => void signOut()}>
              Çıkış yap
            </button>
            {signOutError && <span role="alert" className="field-error">Çıkış yapılamadı. Tekrar deneyebilirsin.</span>}
            </div>
          </details>
        ) : (
          <>
            <Link className="market-login" href="/login"><MarketIcon name="user" size={18} />Giriş yap</Link>
            <Link className="market-register" href="/register">Hesap oluştur</Link>
          </>
        )}
        <Link className="market-primary-link" href="/ilan-ver"><MarketIcon name="plus" size={18} />İlan ver</Link>
      </nav>
      </div>
      <div className="market-category-bar"><nav aria-label="Ana menü"><Link href="/"><MarketIcon name="grid" size={16} />Keşfet</Link><Link href="/daire"><MarketIcon name="home" size={18} />Daireler</Link><Link href="/otomobil"><MarketIcon name="car" size={18} />Otomobiller</Link></nav><span>Bireyselden bireysele.</span></div>
    </header>
  )
}
