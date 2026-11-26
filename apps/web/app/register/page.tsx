import Link from 'next/link'
import { AuthForm } from '../components/auth-form'
import { AuthLayout } from '../components/auth-layout'

export const metadata = { title: 'Hesap oluştur | Bizzat' }

export default function RegisterPage() {
  return <AuthLayout><p className="section-kicker">BİZZAT’A HOŞ GELDİN</p><h1>Tanışalım.</h1><p className="auth-lead">Hesabını oluştur, bireysel ilanını yayınlamaya başla.<br />Şifren en az 8 karakter olmalı.</p><AuthForm mode="register" /><p className="auth-switch">Zaten hesabın var mı? <Link href="/login">Giriş yap</Link></p></AuthLayout>
}
