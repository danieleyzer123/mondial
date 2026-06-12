import { useState, useEffect, useCallback } from 'react'
import { Home, Search, PlusSquare, LogOut, Loader2 } from 'lucide-react'
import { supabase } from './lib/supabase'
import Logo from './components/Logo'
import Avatar from './components/Avatar'
import Auth from './components/Auth'
import Feed from './components/Feed'
import Explore from './components/Explore'
import Create from './components/Create'
import Profile from './components/Profile'
import PostModal from './components/PostModal'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = בטעינה
  const [myProfile, setMyProfile] = useState(null)
  const [view, setView] = useState('feed')
  const [profileOf, setProfileOf] = useState(null)
  const [posts, setPosts] = useState([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [openPost, setOpenPost] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  /* התחברות וניהול session */
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setMyProfile(null); return }
    supabase.from('profiles').select('*').eq('id', session.user.id).single()
      .then(({ data }) => setMyProfile(data))
  }, [session])

  /* טעינת פיד */
  const loadPosts = useCallback(async () => {
    setLoadingPosts(true)
    const { data, error } = await supabase
      .from('posts')
      .select('id, caption, image_path, created_at, user_id, profiles(username, display_name, avatar, avatar_bg), likes(user_id), comments(id, text, created_at, user_id, profiles(display_name))')
      .order('created_at', { ascending: false })
      .limit(60)
    if (!error) setPosts(data || [])
    setLoadingPosts(false)
  }, [])

  useEffect(() => { if (session) loadPosts() }, [session, loadPosts])

  /* פעולות */
  const toggleLike = async (post) => {
    const uid = session.user.id
    const liked = post.likes.some((l) => l.user_id === uid)
    // עדכון אופטימי
    setPosts((prev) => prev.map((p) => p.id === post.id
      ? { ...p, likes: liked ? p.likes.filter((l) => l.user_id !== uid) : [...p.likes, { user_id: uid }] }
      : p))
    if (liked) await supabase.from('likes').delete().match({ post_id: post.id, user_id: uid })
    else await supabase.from('likes').insert({ post_id: post.id, user_id: uid })
  }

  const addComment = async (post, text) => {
    if (!text.trim()) return
    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: post.id, user_id: session.user.id, text: text.trim() })
      .select('id, text, created_at, user_id, profiles(display_name)')
      .single()
    if (!error && data) {
      setPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, comments: [...p.comments, data] } : p))
    }
  }

  const deletePost = async (post) => {
    if (!confirm('למחוק את הפוסט?')) return
    await supabase.from('posts').delete().eq('id', post.id)
    await supabase.storage.from('post-images').remove([post.image_path])
    setPosts((prev) => prev.filter((p) => p.id !== post.id))
    setOpenPost(null)
    showToast('הפוסט נמחק')
  }

  /* מסכים */
  if (session === undefined) {
    return <div className="center-screen"><Logo size={32} /><Loader2 className="spin" /></div>
  }

  if (!session || !myProfile) {
    return <Auth session={session} onProfileReady={setMyProfile} />
  }

  const openProfile = (userId) => { setProfileOf(userId); setView('profile') }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <button className="icon-btn" title="התנתקות" onClick={() => supabase.auth.signOut()}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="main">
        {view === 'feed' && (
          <Feed posts={posts} loading={loadingPosts} me={session.user.id}
            onLike={toggleLike} onComment={addComment} onOpenProfile={openProfile} onRefresh={loadPosts} />
        )}
        {view === 'explore' && (
          <Explore posts={posts} onOpen={setOpenPost} />
        )}
        {view === 'create' && (
          <Create me={session.user.id} showToast={showToast}
            onDone={() => { setView('feed'); loadPosts(); showToast('הפוסט פורסם! ⚽') }} />
        )}
        {view === 'profile' && (
          <Profile userId={profileOf || session.user.id} me={session.user.id} posts={posts}
            onOpen={setOpenPost} />
        )}
      </main>

      <nav className="bottombar">
        <button className={`nav-btn ${view === 'feed' ? 'active' : ''}`} onClick={() => setView('feed')}><Home /></button>
        <button className={`nav-btn ${view === 'explore' ? 'active' : ''}`} onClick={() => setView('explore')}><Search /></button>
        <button className={`nav-btn ${view === 'create' ? 'active' : ''}`} onClick={() => setView('create')}><PlusSquare /></button>
        <button className="nav-btn" onClick={() => openProfile(session.user.id)}>
          <Avatar profile={myProfile} size={28} ring={view === 'profile' && (!profileOf || profileOf === session.user.id)} />
        </button>
      </nav>

      {openPost && (
        <PostModal post={posts.find((p) => p.id === openPost)} me={session.user.id}
          onClose={() => setOpenPost(null)} onLike={toggleLike} onComment={addComment} onDelete={deletePost} />
      )}

      {toast && (
        <div className={`toast ${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  )
}
