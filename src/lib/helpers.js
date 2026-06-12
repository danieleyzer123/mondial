import { supabase } from './supabase'

export const timeAgo = (ts) => {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 60) return 'עכשיו'
  const m = Math.floor(s / 60)
  if (m < 60) return `לפני ${m} דק׳`
  const h = Math.floor(m / 60)
  if (h < 24) return `לפני ${h} שע׳`
  const d = Math.floor(h / 24)
  return `לפני ${d} ימים`
}

export const AVATARS = ['⚽','🏆','🥅','🟨','🧤','📣','🦁','🐐','🔥','⭐','🎯','👑']
export const AVATAR_BG = ['#1a7a4c','#c8a13a','#1d3557','#b5402e','#5b2a86','#0f766e','#92400e','#334155']

const KEYWORDS = ['מונדיאל','כדורגל','גביע','נבחרת','גול','שער','world cup','fifa','מסי','רונאלדו','אמבפה','שוער','פנדל','בתים','גמר','אצטדיון','soccer','football','mondial','2026','משחק','אוהד','קבוצה','שופט','הרכב','מאמן']
export const keywordCheck = (t) => KEYWORDS.some((k) => (t || '').toLowerCase().includes(k))

// בדיקת התאמה למונדיאל: קודם Edge Function (AI), ואם לא זמינה — מילות מפתח
export async function moderatePost(caption) {
  try {
    const { data, error } = await supabase.functions.invoke('moderate', { body: { caption } })
    if (error || !data || data.error) throw new Error('no fn')
    return { ok: !!data.related, reason: data.reason || '' }
  } catch {
    return keywordCheck(caption)
      ? { ok: true, reason: 'אושר' }
      : { ok: false, reason: 'לא זוהה קשר למונדיאל בכיתוב. הוסיפו הקשר כדורגלי (נבחרת, משחק, שחקן...) ונסו שוב.' }
  }
}

// דחיסת תמונה לפני העלאה
export const compressImage = (file, maxDim = 1080, quality = 0.8) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()
    reader.onload = (e) => { img.src = e.target.result }
    reader.onerror = reject
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((blob) => resolve(blob), 'image/jpeg', quality)
    }
    img.onerror = reject
    reader.readAsDataURL(file)
  })

export const publicImageUrl = (path) =>
  supabase.storage.from('post-images').getPublicUrl(path).data.publicUrl
