import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import HomePage from '../app/page'

describe('marketplace home page', () => {
  it('renders Bizzat identity and the public marketplace entry point', () => {
    const html = renderToStaticMarkup(<HomePage />)

    expect(html).toContain('bizzat')
    expect(html).toContain('Bireysel ilanların adresi.')
    expect(html).toContain('Aranacak ilan türü')
    expect(html).toContain('Yeni bir ilan, yeni bir ihtimal.')
  })
})
