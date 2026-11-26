import Link from 'next/link'
import { AuthForm } from '../components/auth-form'
import { AuthLayout } from '../components/auth-layout'

export const metadata = { title: 'Giriş yap | Bizzat' }

export default function LoginPage() {
  return <AuthLayout><p className="section-kicker">TEKRAR HOŞ GELDİN</p><h1>Giriş yap.</h1><p className="auth-lead">İlanlarını yönetmeye kaldığın yerden devam et.</p><AuthForm mode="login" /><p className="auth-switch">Hesabın yok mu? <Link href="/register">Hesap oluştur</Link></p></AuthLayout>
}
