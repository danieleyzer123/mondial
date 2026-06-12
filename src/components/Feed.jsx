import { Loader2, RefreshCw } from 'lucide-react'
import PostCard from './PostCard'

export default function Feed({ posts, loading, me, onLike, onComment, onOpenProfile, onRefresh }) {
  if (loading) return <div className="loading-block"><Loader2 className="spin" /></div>
  return (
    <div>
      <button className="refresh-btn" onClick={onRefresh}><RefreshCw size={14} /> רענון</button>
      {posts.length === 0 && (
        <div className="empty-state">אין עדיין פוסטים. תהיו הראשונים להעלות! ⚽</div>
      )}
      {posts.map((p) => (
        <PostCard key={p.id} post={p} me={me} onLike={onLike} onComment={onComment} onOpenProfile={onOpenProfile} />
      ))}
    </div>
  )
}
