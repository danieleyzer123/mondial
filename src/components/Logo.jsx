import { Trophy } from 'lucide-react'

export default function Logo({ size = 26 }) {
  return (
    <div className="logo">
      <Trophy size={size} color="#c8a13a" strokeWidth={2.2} />
      <span className="logo-text" style={{ fontSize: size }}>מונדיאלגרם</span>
    </div>
  )
}
