import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { MarketFooter } from './components/market-footer'

export const metadata: Metadata = {
  title: 'Bizzat',
  description: 'Bireysel ilanların adresi.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body><a className="skip-link" href="#main-content">İçeriğe geç</a>{children}<MarketFooter /></body>
    </html>
  )
}
