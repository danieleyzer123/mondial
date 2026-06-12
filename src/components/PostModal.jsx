import { useState } from 'react'
import { Heart, X, Trash2 } from 'lucide-react'
import Avatar from './Avatar'
import { timeAgo, publicImageUrl } from '../lib/helpers'

export default function PostModal({ post, me, onClose, onLike, onComment, onDelete }) {
  const [comment, setComment] = useState('')
  if (!post) return null
  const liked = post.likes.some((l) => l.user_id === me)
  const send = () => { onComment(post, comment); setComment('') }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <Avatar profile={post.profiles} size={34} />
          <div className="post-head-text">
            <div className="post-author">{post.profiles?.display_name}</div>
            <div className="post-meta">{timeAgo(post.created_at)}</div>
          </div>
          {post.user_id === me && (
            <button className="plain danger" onClick={() => onDelete(post)} title="מחיקת פוסט"><Trash2 size={18} /></button>
          )}
          <button className="plain" onClick={onClose}><X size={20} /></button>
        </div>
        <img className="post-image" src={publicImageUrl(post.image_path)} alt="" />
        <div className="post-body">
          <div className="post-actions" style={{ padding: 0, marginBottom: 8 }}>
            <button className={`plain ${liked ? 'liked' : ''}`} onClick={() => onLike(post)}>
              <Heart size={24} fill={liked ? 'currentColor' : 'none'} />
            </button>
            <span className="likes-count">{post.likes.length} לייקים</span>
          </div>
          {post.caption && <div className="caption"><b>{post.profiles?.display_name}</b> {post.caption}</div>}
          {post.comments.map((c) => (
            <div key={c.id} className="comment"><b>{c.profiles?.display_name}</b> {c.text}</div>
          ))}
          <div className="comment-input-row">
            <input value={comment} onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="הוסיפו תגובה..." />
            {comment.trim() && <button className="plain publish" onClick={send}>פרסום</button>}
          </div>
        </div>
      </div>
    </div>
  )
}
