import { expect, test, type Page } from '@playwright/test'
import {
  cleanupListingsByTitleToken,
  createSamplePngBuffer,
  promoteUserToModeratorByEmail,
} from './helpers/test-helpers'

const runToken = `E2E${Date.now().toString().slice(-6)}`
const sellerEmail = `e2e-seller-${runToken.toLowerCase()}@example.com`
const moderatorEmail = `e2e-mod-${runToken.toLowerCase()}@example.com`
const testPassword = 'BizzatE2EPassword!2026'

const carTitleInitial = `2023 Renault Clio ${runToken} temiz aile araci`
const carTitleUpdated = `2023 Renault Clio ${runToken} guncel temiz`
const apartmentTitle = `3+1 ferah satilik daire ${runToken} merkezi konum`

let carListingId = ''
let apartmentListingId = ''

async function registerViaUi(page: Page, name: string, email: string, password: string) {
  await page.goto('/register')
  await page.getByLabel('Adın').fill(name)
  await page.getByLabel('E-posta').fill(email)
  await page.getByLabel('Şifre', { exact: true }).fill(password)
  await page.getByRole('button', { name: /Hesap oluştur/ }).click()
  await page.waitForURL((url) => url.pathname === '/')
}

async function loginViaUi(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('E-posta').fill(email)
  await page.getByLabel('Şifre', { exact: true }).fill(password)
  await page.getByRole('button', { name: /Giriş yap/ }).click()
  await page.waitForURL((url) => url.pathname === '/')
}

test.describe.serial('Bizzat critical E2E user flows', () => {
  test.afterAll(async () => {
    await cleanupListingsByTitleToken(runToken)
  })

  test('1. registers a user and signs in with cookie session', async ({ browser }) => {
    const registerContext = await browser.newContext()
    const registerPage = await registerContext.newPage()

    await registerViaUi(registerPage, 'E2E Satıcı', sellerEmail, testPassword)
    await registerPage.goto('/hesabim')
    await expect(registerPage.getByText(sellerEmail)).toBeVisible()
    await registerContext.close()

    const loginContext = await browser.newContext()
    const loginPage = await loginContext.newPage()
    await loginViaUi(loginPage, sellerEmail, testPassword)
    await loginPage.goto('/ilanlarim')
    await expect(loginPage.getByText('Henüz otomobil ilanın yok.')).toBeVisible()
    await loginContext.close()
  })

  test('2. creates and publishes a car listing with mock EİDS verification', async ({ page }) => {
    await loginViaUi(page, sellerEmail, testPassword)
    await page.goto('/ilan-ver/otomobil')

    await page.getByRole('button', { name: /Renault/ }).click()
    await page.getByRole('button', { name: /Clio/ }).click()
    await page.getByRole('button', { name: /1\.0 TCe/ }).click()
    await page.getByRole('button', { name: /Evolution/ }).click()

    await page.getByRole('button', { name: 'İlan taslağını oluştur' }).click()
    await expect(page.getByText('İlan taslağın hazır.')).toBeVisible()

    const draftNoText = await page.getByText(/Taslak no:/).textContent()
    carListingId = draftNoText?.replace(/.*Taslak no:\s*/, '').trim() ?? ''
    expect(carListingId).toMatch(/^[0-9a-f-]{36}$/i)

    await page.locator('input[name="title"]').fill(carTitleInitial)
    await page.locator('input[name="modelYear"]').fill('2023')
    await page.locator('input[name="mileageKm"]').fill('38500')
    await page.locator('input[name="priceAmount"]').fill('1245000')

    await page.getByLabel('Yakıt').selectOption('benzin')
    await page.getByLabel('Vites').selectOption('otomatik')
    await page.getByLabel('Araç durumu').selectOption('second_hand')
    await page.getByLabel('Kasa tipi').selectOption('hatchback')
    await page.getByLabel('Motor gücü').fill('90')
    await page.getByLabel('Motor hacmi').fill('999')
    await page.getByLabel('Çekiş').selectOption('front')
    await page.getByLabel('Renk').fill('Beyaz')
    await page.getByLabel('Garanti').selectOption('yes')
    await page.getByLabel('Ağır hasar kaydı').selectOption('no')
    await page.getByLabel('Plaka / uyruk').selectOption('tr')
    await page.getByLabel('Takas').selectOption('no')
    await page.getByLabel('Boya durumu').selectOption('original')
    await page.getByLabel('Değişen parça').selectOption('none')

    const provinceSelect = page.locator('select[name="provinceId"]')
    await expect(provinceSelect.locator('option', { hasText: 'İstanbul' })).toHaveCount(1)
    await provinceSelect.selectOption({ label: 'İstanbul' })

    const districtSelect = page.locator('select[name="districtId"]')
    await expect(districtSelect.locator('option', { hasText: 'Güngören' })).toHaveCount(1)
    await districtSelect.selectOption({ label: 'Güngören' })

    const neighborhoodSelect = page.locator('select[name="neighborhoodId"]')
    await expect(neighborhoodSelect.locator('option', { hasText: 'Haznedar' })).toHaveCount(1)
    await neighborhoodSelect.selectOption({ label: 'Haznedar' })

    await page
      .locator('textarea[name="description"]')
      .fill('Bakimlari zamaninda yapilmis, tek elden kullanilmis bireysel otomobil ilani.')
    await page.getByLabel('İletişim telefonu').fill('+905551234567')
    const showPhoneBox = page.getByLabel('Telefon numaramı ilanda göster')
    if (!(await showPhoneBox.isChecked())) {
      await showPhoneBox.check()
    }

    await page.locator('input[type="file"]').setInputFiles({
      name: 'car.png',
      mimeType: 'image/png',
      buffer: createSamplePngBuffer(),
    })
    await expect(page.getByText('Fotoğraflar · 1/10')).toBeVisible()

    await page.getByRole('button', { name: 'Taslağı kaydet' }).click()
    await expect(page.getByText(/kaydedildi/i)).toBeVisible()

    await page.goto('/ilanlarim')
    const carCard = page.locator('article.my-listing-card', { hasText: carTitleInitial })
    await expect(carCard).toBeVisible()
    await carCard.getByRole('button', { name: 'Yayınla' }).click()
    await expect(carCard.getByText('Yayında', { exact: true })).toBeVisible()
  })

  test('3. creates and publishes a sale apartment listing with mock EİDS verification', async ({ page }) => {
    await loginViaUi(page, sellerEmail, testPassword)
    await page.goto('/ilan-ver/daire')

    await page.getByRole('button', { name: 'Taslak oluştur' }).click()
    await expect(page.getByRole('heading', { name: 'Yeni daire taslağı' })).toBeVisible()

    await page.getByLabel('Başlık').fill(apartmentTitle)
    await page.getByLabel('Fiyat (TL)').fill('4850000')
    await page.getByLabel('Telefon', { exact: true }).fill('+905559876543')
    await page
      .getByLabel('Açıklama')
      .fill('Sahibinden merkezi konumda, ulasima yakin, aydinlik ve genis satilik daire.')

    const locationSection = page.locator('.listing-form-section', {
      has: page.getByRole('heading', { name: 'Konum' }),
    })
    const provinceSelect = locationSection.locator('select').nth(0)
    await expect(provinceSelect.locator('option', { hasText: 'İstanbul' }).first()).toBeAttached()
    await provinceSelect.selectOption({ label: 'İstanbul' })

    const districtSelect = locationSection.locator('select').nth(1)
    await expect(districtSelect.locator('option', { hasText: 'Güngören' }).first()).toBeAttached()
    await districtSelect.selectOption({ label: 'Güngören' })

    const neighborhoodSelect = locationSection.locator('select').nth(2)
    await expect(neighborhoodSelect.locator('option', { hasText: 'Haznedar' }).first()).toBeAttached()
    await neighborhoodSelect.selectOption({ label: 'Haznedar' })

    await page.getByLabel('Brüt m²').fill('115')
    await page.getByLabel('Net m²').fill('95')
    await page.getByLabel('Bina yaşı').fill('6')
    await page.getByLabel('Kat numarası').fill('3')
    await page.getByLabel('Kat sayısı').fill('6')
    await page.getByLabel('Banyo sayısı').fill('2')

    await page.locator('input[type="file"]').setInputFiles({
      name: 'apartment.png',
      mimeType: 'image/png',
      buffer: createSamplePngBuffer(),
    })
    await expect(page.getByText('Fotoğraflar · 1/10')).toBeVisible()

    await page.getByRole('button', { name: 'Taslağı kaydet' }).click()
    await expect(page.getByRole('status').filter({ hasText: /kaydedildi/i })).toBeVisible()

    await page.getByRole('button', { name: 'Yayınla' }).click()
    const viewLink = page.getByRole('link', { name: 'İlanı gör' })
    await expect(viewLink).toBeVisible()

    const viewHref = await viewLink.getAttribute('href')
    apartmentListingId = viewHref?.replace(/^\/daire\//, '').trim() ?? ''
    expect(apartmentListingId).toMatch(/^[0-9a-f-]{36}$/i)
  })

  test('4. browses and filters published listings via URL query state', async ({ browser }) => {
    const guestContext = await browser.newContext()
    const page = await guestContext.newPage()

    await page.goto('/otomobil')
    await page.getByLabel('Kelime').fill(runToken)
    await page.getByRole('button', { name: 'Filtrele' }).click()

    await expect(page).toHaveURL(new RegExp(`q=${runToken}`))
    await expect(page.getByRole('link', { name: carTitleInitial })).toBeVisible()

    await page.goto(`/daire?transactionType=sale&q=${encodeURIComponent(runToken)}`)
    await expect(page.getByRole('link', { name: apartmentTitle })).toBeVisible()
    await guestContext.close()
  })

  test('5. opens listing detail and reveals contact phone only on explicit action', async ({ browser }) => {
    const guestContext = await browser.newContext()
    const page = await guestContext.newPage()

    await page.goto(`/otomobil/${carListingId}`)
    await expect(page.getByRole('heading', { name: carTitleInitial })).toBeVisible()
    await expect(page.getByText('1.245.000 TL').first()).toBeVisible()
    await expect(page.getByText('38.500 km').first()).toBeVisible()
    await expect(page.getByText('+90 555 123 45 67')).toHaveCount(0)

    await page.getByRole('button', { name: 'Telefonu göster' }).click()
    await expect(page.getByRole('link', { name: '+90 555 123 45 67' })).toHaveAttribute(
      'href',
      'tel:+905551234567',
    )
    await guestContext.close()
  })

  test('6. edits and deactivates own published listing', async ({ browser }) => {
    const sellerContext = await browser.newContext()
    const page = await sellerContext.newPage()
    await loginViaUi(page, sellerEmail, testPassword)

    await page.goto('/ilanlarim')
    const carCard = page.locator('article.my-listing-card', { hasText: carTitleInitial })
    await carCard.getByRole('link', { name: 'Düzenle' }).click()
    await page.waitForURL((url) => url.pathname === '/ilan-ver/otomobil')

    await expect(page.locator('input[name="title"]')).toHaveValue(carTitleInitial)
    await page.locator('input[name="title"]').fill(carTitleUpdated)
    await page.locator('input[name="priceAmount"]').fill('1295000')
    await page.getByRole('button', { name: 'Taslağı kaydet' }).click()
    await expect(page.getByText(/kaydedildi/i)).toBeVisible()

    await page.goto('/ilanlarim')
    const updatedCard = page.locator('article.my-listing-card', { hasText: carTitleUpdated })
    await expect(updatedCard).toBeVisible()
    await expect(updatedCard.getByText('1.295.000 TL')).toBeVisible()

    await updatedCard.getByRole('button', { name: 'Yayından kaldır' }).click()
    await expect(updatedCard.getByText('Yayından kaldırıldı', { exact: true })).toBeVisible()
    await sellerContext.close()

    const guestContext = await browser.newContext()
    const guestPage = await guestContext.newPage()
    await guestPage.goto(`/otomobil/${carListingId}`)
    await expect(guestPage.getByText('İlan bulunamadı.')).toBeVisible()
    await guestContext.close()
  })

  test('7. visitor reports a listing and moderator removes it from public view', async ({ browser }) => {
    // Guest reports the published apartment listing
    const guestContext = await browser.newContext()
    const guestPage = await guestContext.newPage()
    await guestPage.goto(`/daire/${apartmentListingId}`)
    await expect(guestPage.getByRole('heading', { name: apartmentTitle })).toBeVisible()

    await guestPage.getByRole('button', { name: 'İlanı raporla' }).click()
    await guestPage.getByLabel('Rapor nedeni').selectOption('misleading')
    await guestPage.getByLabel('Ek bilgi (isteğe bağlı)').fill('E2E moderasyon testi icin bildirim.')
    await guestPage.getByRole('button', { name: 'Raporu gönder' }).click()
    await expect(guestPage.getByText('Raporun alındı.')).toBeVisible()
    await guestContext.close()

    // Register moderator, promote via server-owned DB role, and reject the listing
    const modContext = await browser.newContext()
    const modPage = await modContext.newPage()
    await registerViaUi(modPage, 'E2E Moderatör', moderatorEmail, testPassword)
    await promoteUserToModeratorByEmail(moderatorEmail)

    await modPage.goto('/moderasyon/raporlar')
    const reportCard = modPage.locator('article.moderation-report-card', { hasText: apartmentTitle })
    await expect(reportCard).toBeVisible()

    await reportCard
      .getByLabel('Moderasyon notu (isteğe bağlı)')
      .fill('E2E inceleme sonucu ilan yayindan kaldirildi.')
    await reportCard.getByRole('button', { name: 'İlanı reddet' }).click()
    await expect(reportCard).toHaveCount(0)
    await modContext.close()

    // Listing is removed from public detail
    const verifyContext = await browser.newContext()
    const verifyPage = await verifyContext.newPage()
    await verifyPage.goto(`/daire/${apartmentListingId}`)
    await expect(verifyPage.getByText('İlan bulunamadı.').first()).toBeVisible()
    await verifyContext.close()
  })
})
