'use client'
import { useActionState, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { registerUser, createBlog, type FormState } from '@/app/actions'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(data: FormData) {
    setBusy(true); setError('')
    const result = await signIn('credentials', { username: data.get('username'), password: data.get('password'), redirect: false })
    setBusy(false)
    if (!result?.ok) { setError('Invalid username or password'); return }
    document.cookie = 'notice=Login%20successful; path=/; SameSite=Lax'; router.push('/'); router.refresh()
  }
  return <form action={submit} className="card max-w-md">
    <label>Username<input name="username" autoComplete="username" required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p data-testid="error-message" className="error">{error}</p>}
    <button data-testid="login-button" disabled={busy}>Login</button>
  </form>
}
const initial: FormState = {}
export function RegisterForm() {
  const [state, action, pending] = useActionState(registerUser, initial)
  return <form action={action} className="card max-w-md">
    {(['username','name','password','passwordConfirm'] as const).map((key) => {
      const label = { username: 'Username', name: 'Name', password: 'Password', passwordConfirm: 'Confirm Password' }[key]
      return <div key={key}><label>{label}<input name={key} type={key.startsWith('password') ? 'password' : 'text'} defaultValue={state.values?.[key]} /></label>
        {state.errors?.[key] && <p className="error" data-testid={key + '-error'}>{state.errors[key]}</p>}</div>
    })}
    <button data-testid="register-button" disabled={pending}>Register</button>
  </form>
}
export function BlogForm() {
  const [state, action, pending] = useActionState(createBlog, initial)
  return <form action={action} className="card max-w-md">
    {(['title','author','url'] as const).map(key => <div key={key}>
      <label>{key === 'url' ? 'URL' : key[0].toUpperCase() + key.slice(1)}<input name={key} defaultValue={state.values?.[key]} /></label>
      {state.errors?.[key] && <p className="error" data-testid={key + '-error'}>{state.errors[key]}</p>}
    </div>)}
    {state.errors?.general && <p className="error">{state.errors.general}</p>}
    <button data-testid="create-blog-button" disabled={pending}>Create</button>
  </form>
}

