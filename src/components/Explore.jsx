import { useState } from 'react'
import { Search } from 'lucide-react'
import { publicImageUrl } from '../lib/helpers'

export default function Explore({ posts, onOpen }) {
  const [q, setQ] = useState('')
  const filtered = posts.filter((p) =>
    !q || (p.caption || '').includes(q) ||
    (p.profiles?.username || '').includes(q.toLowerCase()) ||
    (p.profiles?.display_name || '').includes(q)
  )
  return (
    <div>
      <div className="search-bar">
        <Search size={16} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש פוסטים ומשתמשים..." />
      </div>
      <div className="grid3">
        {filtered.map((p) => (
          <button key={p.id} className="grid-cell" onClick={() => onOpen(p.id)}>
            <img src={publicImageUrl(p.image_path)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {filtered.length === 0 && <div className="empty-state">לא נמצאו תוצאות</div>}
    </div>
  )
}
