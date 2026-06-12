import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { publicImageUrl } from '../lib/helpers'
import Avatar from './Avatar'

export default function Profile({ userId, me, posts, onOpen }) {
  const [profile, setProfile] = useState(null)
  const [counts, setCounts] = useState({ followers: 0, following: 0 })
  const [following, setFollowing] = useState(false)
  const myPosts = posts.filter((p) => p.user_id === userId)

  useEffect(() => {
    let active = true
    ;(async () => {
      const [{ data: prof }, { count: followers }, { count: followingCount }, { data: rel }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
        supabase.from('follows').select('follower_id').match({ follower_id: me, following_id: userId }),
      ])
      if (!active) return
      setProfile(prof)
      setCounts({ followers: followers || 0, following: followingCount || 0 })
      setFollowing((rel || []).length > 0)
    })()
    return () => { active = false }
  }, [userId, me])

  const toggleFollow = async () => {
    if (following) {
      setFollowing(false); setCounts((c) => ({ ...c, followers: c.followers - 1 }))
      await supabase.from('follows').delete().match({ follower_id: me, following_id: userId })
    } else {
      setFollowing(true); setCounts((c) => ({ ...c, followers: c.followers + 1 }))
      await supabase.from('follows').insert({ follower_id: me, following_id: userId })
    }
  }

  if (!profile) return <div className="loading-block"><Loader2 className="spin" /></div>

  return (
    <div>
      <div className="profile-head">
        <div className="profile-row">
          <Avatar profile={profile} size={76} ring />
          <div className="profile-info">
            <div className="profile-name">{profile.display_name}</div>
            <div className="profile-username">@{profile.username}</div>
            <div className="profile-stats">
              <span><b>{myPosts.length}</b> פוסטים</span>
              <span><b>{counts.followers}</b> עוקבים</span>
              <span><b>{counts.following}</b> נעקבים</span>
            </div>
          </div>
        </div>
        {profile.bio && <div className="profile-bio">{profile.bio}</div>}
        {userId !== me && (
          <button className={following ? 'btn-secondary' : 'btn-primary'} onClick={toggleFollow}>
            {following ? 'במעקב ✓' : 'עקיבה'}
          </button>
        )}
      </div>

      {myPosts.length === 0 ? (
        <div className="empty-state">אין עדיין פוסטים</div>
      ) : (
        <div className="grid3">
          {myPosts.map((p) => (
            <button key={p.id} className="grid-cell" onClick={() => onOpen(p.id)}>
              <img src={publicImageUrl(p.image_path)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
