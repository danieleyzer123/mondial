import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { AVATARS, AVATAR_BG } from '../lib/helpers'
import Logo from './Logo'

export default function Auth({ session, onProfileReady }) {
  const [mode, setMode] = useState(session ? 'complete' : 'login')
  const [form, setForm] = useState({ email: '', password: '', username: '', displayName: '' })
  const [avatar, setAvatar] = useState(0)
  const [bg, setBg] = useState(0)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const createProfile = async (userId) => {
    const username = form.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 30)
    if (username.length < 2) { setErr('שם משתמש קצר מדי (אותיות באנגלית, מספרים וקו תחתון)'); return false }
    const { data, error } = await supabase.from('profiles').insert({
      id: userId,
      username,
      display_name: form.displayName.trim() || username,
      avatar: AVATARS[avatar],
      avatar_bg: AVATAR_BG[bg],
    }).select().single()
    if (error) {
      setErr(error.code === '23505' ? 'שם המשתמש כבר תפוס' : 'שגיאה ביצירת הפרופיל: ' + error.message)
      return false
    }
    onProfileReady(data)
    return true
  }

  const submit = async () => {
    setErr(''); setBusy(true)
    try {
      if (mode === 'register') {
        if (form.password.length < 6) { setErr('סיסמה: לפחות 6 תווים'); return }
        const { data, error } = await supabase.auth.signUp({ email: form.email.trim(), password: form.password })
        if (error) { setErr(translateAuthError(error.message)); return }
        if (!data.session) { setErr('נשלח אימייל אימות — אשרו אותו והתחברו. (אפשר לבטל אימות אימייל בהגדרות Supabase)'); setMode('login'); return }
        await createProfile(data.user.id)
      } else if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password })
        if (error) { setErr(translateAuthError(error.message)); return }
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
        if (prof) onProfileReady(prof)
        else setMode('complete')
      } else if (mode === 'complete') {
        await createProfile(session.user.id)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="center-screen">
      <div className="auth-card">
        <Logo size={30} />
        <p className="auth-sub">הרשת החברתית של גביע העולם. רק מונדיאל, רק כדורגל ⚽</p>

        {mode !== 'complete' && (
          <div className="tabs">
            <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => { setMode('login'); setErr('') }}>התחברות</button>
            <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => { setMode('register'); setErr('') }}>הרשמה</button>
          </div>
        )}

        {mode === 'complete' && <div className="info-box">כמעט שם! בחרו שם משתמש ואווטאר להשלמת הפרופיל.</div>}

        {mode !== 'complete' && (
          <>
            <input className="input" type="email" placeholder="אימייל" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="input" type="password" placeholder="סיסמה" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && mode === 'login' && submit()} />
          </>
        )}

        {(mode === 'register' || mode === 'complete') && (
          <>
            <input className="input" placeholder="שם משתמש (אנגלית, למשל: danny_fan)" value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} dir="ltr" style={{ textAlign: 'right' }} />
            <input className="input" placeholder="שם תצוגה (למשל: דני האוהד)" value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })} />

            <div className="picker">
              <div className="picker-label">בחרו אווטאר:</div>
              <div className="picker-row">
                {AVATARS.map((a, i) => (
                  <button key={a} onClick={() => setAvatar(i)}
                    className={`avatar-opt ${avatar === i ? 'selected' : ''}`}
                    style={{ background: AVATAR_BG[bg] }}>{a}</button>
                ))}
              </div>
              <div className="picker-row">
                {AVATAR_BG.map((c, i) => (
                  <button key={c} onClick={() => setBg(i)}
                    className={`color-opt ${bg === i ? 'selected' : ''}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
          </>
        )}

        {err && <div className="error-text">{err}</div>}

        <button className="btn-primary" onClick={submit} disabled={busy}>
          {busy ? 'רגע...' : mode === 'login' ? 'התחברות' : mode === 'register' ? 'יצירת חשבון' : 'סיום הרשמה'}
        </button>
      </div>
    </div>
  )
}

function translateAuthError(msg) {
  if (/invalid login/i.test(msg)) return 'אימייל או סיסמה שגויים'
  if (/already registered/i.test(msg)) return 'האימייל כבר רשום — נסו להתחבר'
  if (/valid email/i.test(msg)) return 'כתובת אימייל לא תקינה'
  if (/rate limit/i.test(msg)) return 'יותר מדי ניסיונות — נסו שוב עוד רגע'
  return msg
}
