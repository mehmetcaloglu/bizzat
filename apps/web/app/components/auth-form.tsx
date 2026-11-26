'use client'

import { type FormEvent, useRef, useState } from 'react'
import { authClient } from '../../lib/auth-client'

export interface AuthFormProps { mode: 'login' | 'register' }

export function AuthForm({ mode }: AuthFormProps) {
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submitting = useRef(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const element = event.currentTarget
    const form = new FormData(element)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const nextErrors: Record<string, string> = {}
    if (mode === 'register' && !name) nextErrors.name = 'Adını yaz.'
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Geçerli bir e-posta adresi yaz.'
    if (password.length < 8) nextErrors.password = 'Şifren en az 8 karakter olmalı.'
    setErrors(nextErrors)
    setMessage('')
    if (Object.keys(nextErrors).length) {
      element.querySelector<HTMLInputElement>(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus()
      return
    }
    submitting.current = true
    setPending(true)
    try {
      const result = mode === 'register'
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password })
      if (result.error) { setMessage(mode === 'login' ? 'Giriş yapılamadı. E-posta ve şifreni kontrol edip tekrar dene.' : 'Hesap oluşturulamadı. Bilgilerini kontrol edip tekrar dene.'); return }
      window.location.href = '/'
    } catch {
      setMessage('Bağlantı kurulamadı. Bilgilerin burada; tekrar deneyebilirsin.')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      {mode === 'register' && <label htmlFor="auth-name">Adın<input id="auth-name" name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? 'auth-name-error' : undefined} />{errors.name && <span id="auth-name-error" className="field-error">{errors.name}</span>}</label>}
      <label htmlFor="auth-email">E-posta<input id="auth-email" name="email" type="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? 'auth-email-error' : undefined} placeholder="ornek@eposta.com" />{errors.email && <span id="auth-email-error" className="field-error">{errors.email}</span>}</label>
      <div className="auth-password-field"><label htmlFor="auth-password">Şifre</label><div className="auth-password-control"><input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={8} required aria-invalid={!!errors.password} aria-describedby={errors.password ? 'auth-password-error' : undefined} /><button type="button" aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Gizle' : 'Göster'}</button></div>{errors.password && <span id="auth-password-error" className="field-error">{errors.password}</span>}</div>
      <button className="auth-submit" type="submit" disabled={pending} aria-busy={pending}>{pending ? 'Lütfen bekle…' : mode === 'register' ? 'Hesap oluştur' : 'Giriş yap'}<span aria-hidden="true">→</span></button>
      <p className="auth-message" role="status" aria-live="polite">{message}</p>
    </form>
  )
}
