import { useState } from 'react'
import { Heart, MessageCircle, Send, ShieldCheck } from 'lucide-react'
import Avatar from './Avatar'
import { timeAgo, publicImageUrl } from '../lib/helpers'

export default function PostCard({ post, me, onLike, onComment, onOpenProfile }) {
  const [comment, setComment] = useState('')
  const [showAll, setShowAll] = useState(false)
  const liked = post.likes.some((l) => l.user_id === me)
  const comments = showAll ? post.comments : post.comments.slice(-2)

  const send = () => { onComment(post, comment); setComment('') }

  return (
    <article className="post-card">
      <div className="post-head">
        <button className="plain" onClick={() => onOpenProfile(post.user_id)}>
          <Avatar profile={post.profiles} size={36} />
        </button>
        <div className="post-head-text">
          <button className="plain post-author" onClick={() => onOpenProfile(post.user_id)}>
            {post.profiles?.display_name}
          </button>
          <div className="post-meta">@{post.profiles?.username} · {timeAgo(post.created_at)}</div>
        </div>
        <ShieldCheck size={16} className="verified" title="אומת כתוכן מונדיאל" />
      </div>

      <img className="post-image" src={publicImageUrl(post.image_path)} alt={post.caption}
        loading="lazy" onDoubleClick={() => !liked && onLike(post)} />

      <div className="post-actions">
        <button className={`plain ${liked ? 'liked' : ''}`} onClick={() => onLike(post)}>
          <Heart size={24} fill={liked ? 'currentColor' : 'none'} />
        </button>
        <MessageCircle size={24} />
        <Send size={22} className="flip-x" />
      </div>

      <div className="post-body">
        {post.likes.length > 0 && <div className="likes-count">{post.likes.length} לייקים</div>}
        {post.caption && (
          <div className="caption"><b>{post.profiles?.display_name}</b> {post.caption}</div>
        )}
        {post.comments.length > 2 && !showAll && (
          <button className="plain muted" onClick={() => setShowAll(true)}>
            הצג את כל {post.comments.length} התגובות
          </button>
        )}
        {comments.map((c) => (
          <div key={c.id} className="comment"><b>{c.profiles?.display_name}</b> {c.text}</div>
        ))}
        <div className="comment-input-row">
          <input value={comment} onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="הוסיפו תגובה..." />
          {comment.trim() && <button className="plain publish" onClick={send}>פרסום</button>}
        </div>
      </div>
    </article>
  )
}
