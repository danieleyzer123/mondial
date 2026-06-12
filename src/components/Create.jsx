import { useState, useRef } from 'react'
import { Camera, X, Loader2, ShieldCheck, ShieldX } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { compressImage, moderatePost } from '../lib/helpers'

export default function Create({ me, onDone, showToast }) {
  const [blob, setBlob] = useState(null)
  const [preview, setPreview] = useState(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState('')
  const [rejected, setRejected] = useState(null)
  const fileRef = useRef()

  const pick = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const b = await compressImage(f)
      setBlob(b)
      setPreview(URL.createObjectURL(b))
      setRejected(null)
    } catch {
      showToast('לא הצלחנו לטעון את התמונה', 'err')
    }
  }

  const publish = async () => {
    if (!blob) { showToast('נא לבחור תמונה', 'err'); return }
    setBusy(true); setRejected(null)
    try {
      setStage('בודק שזה מונדיאל...')
      const mod = await moderatePost(caption)
      if (!mod.ok) { setRejected(mod.reason); return }

      setStage('מעלה תמונה...')
      const path = `${me}/${crypto.randomUUID()}.jpg`
      const { error: upErr } = await supabase.storage.from('post-images')
        .upload(path, blob, { contentType: 'image/jpeg' })
      if (upErr) { showToast('שגיאה בהעלאת התמונה: ' + upErr.message, 'err'); return }

      setStage('מפרסם...')
      const { error } = await supabase.from('posts').insert({ user_id: me, caption: caption.trim(), image_path: path })
      if (error) { showToast('שגיאה בפרסום: ' + error.message, 'err'); return }

      setBlob(null); setPreview(null); setCaption('')
      onDone()
    } finally {
      setBusy(false); setStage('')
    }
  }

  return (
    <div className="create-page">
      <h2>פוסט חדש</h2>

      <div className="info-box green">
        <ShieldCheck size={18} />
        <div>כאן מפרסמים רק מונדיאל ⚽ — כל פוסט נבדק לפני פרסום. תוכן שלא קשור לכדורגל לא יעלה.</div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />

      {!preview ? (
        <button className="upload-zone" onClick={() => fileRef.current.click()}>
          <Camera size={40} />
          <span>לחצו לבחירת תמונה</span>
        </button>
      ) : (
        <div className="preview-wrap">
          <img src={preview} alt="תצוגה מקדימה" />
          <button className="remove-img" onClick={() => { setBlob(null); setPreview(null); setRejected(null) }}>
            <X size={16} />
          </button>
        </div>
      )}

      <textarea rows={3} value={caption} onChange={(e) => setCaption(e.target.value)}
        placeholder="כתבו כיתוב... (למשל: איזה גול של הנבחרת! ⚽🔥)" />

      {rejected && (
        <div className="info-box red">
          <ShieldX size={18} />
          <div><b>הפוסט נדחה:</b> {rejected}</div>
        </div>
      )}

      <button className="btn-primary" onClick={publish} disabled={busy || !blob}>
        {busy ? (<><Loader2 size={16} className="spin" /> {stage}</>) : 'שיתוף'}
      </button>
    </div>
  )
}
