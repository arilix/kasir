import { useState } from 'react'

const USER_HASH = 'ac125cf959b8e5bcbfeb574fcbe49679c17a86e17bd523f4c18157168f2daee6'
const PASS_HASH = 'ad5a26083529c897ea57509d12e07faf30acd64b1ef17a34f21cf0dfc58db1e6'

const sha = async (s) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.trim().toLowerCase()))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function Login({ onLogin }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const ok = (await sha(user)) === USER_HASH && (await sha(pass)) === PASS_HASH
    setBusy(false)
    if (ok) onLogin()
    else setErr('Username atau password salah.')
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">MilkyWay</div>
        <div className="login-co">Comterfood Indonesia</div>
        <label className="field">
          <span>Username</span>
          <input autoFocus autoComplete="username" value={user} onChange={(e) => { setUser(e.target.value); setErr('') }} />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={pass} onChange={(e) => { setPass(e.target.value); setErr('') }} />
        </label>
        {err && <div className="login-err" role="alert">{err}</div>}
        <button className="primary big" disabled={busy || !user || !pass}>Masuk</button>
      </form>
    </div>
  )
}
