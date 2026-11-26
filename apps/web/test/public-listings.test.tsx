import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import HomePage from '../app/page.js'
import CarsPage from '../app/otomobil/page.js'

describe('public marketplace surfaces', () => {
  it('renders the marketplace homepage', () => {
    const html = renderToStaticMarkup(<HomePage />)

    expect(html).toContain('Bireysel ilanların adresi.')
    expect(html).toContain('Ana sayfa ilan kategorisi')
    expect(html).toContain('Tüm otomobil ilanları')
    expect(html).toContain('Tüm daire ilanları')
    expect(html).toContain('İlan ver')
  })

  it('renders the public car listing page', () => {
    const html = renderToStaticMarkup(<CarsPage />)

    expect(html).toContain('Satılık otomobiller')
    expect(html).toContain('filtrele, sırala ve incele')
    expect(html).toContain('Filtreler hazırlanıyor…')
  })
})
