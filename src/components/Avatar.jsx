export default function Avatar({ profile, size = 40, ring = false }) {
  return (
    <div
      className={`avatar ${ring ? 'avatar-ring' : ''}`}
      style={{
        width: size, height: size,
        background: profile?.avatar_bg || '#1a7a4c',
        fontSize: size * 0.52,
      }}
    >
      {profile?.avatar || '⚽'}
    </div>
  )
}
