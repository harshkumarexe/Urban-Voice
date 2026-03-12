// src/components/UI.jsx  — reusable components used across all screens

import { useState } from 'react'
import { X } from 'lucide-react'

// ── Avatar ────────────────────────────────────────────────────────
export function Avatar({ name = '?', photoURL, size = 40, className = '' }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const colors = ['#1A6BFF', '#00C47A', '#FF6B35', '#7C3AED', '#FF3B5C', '#FFB800']
  const color = colors[name.charCodeAt(0) % colors.length]
  return photoURL
    ? <img src={photoURL} alt={name}
        className={`rounded-full object-cover flex-shrink-0 ${className}`}
        style={{ width: size, height: size }} />
    : <div className={`rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}
        style={{ width: size, height: size, background: color, fontSize: size * 0.35 }}>
        {initials}
      </div>
}

// ── Status Pill ───────────────────────────────────────────────────
export function StatusPill({ status }) {
  const map = {
    reported: { label: 'Reported', cls: 'bg-orange-50 text-orange-500 dark:bg-orange-950/30' },
    in_progress: { label: 'In Progress', cls: 'bg-yellow-50 text-yellow-500 dark:bg-yellow-950/30' },
    resolved: { label: '✓ Resolved', cls: 'bg-green-50 text-green-500 dark:bg-green-950/30' },
    rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-500 dark:bg-red-950/30' },
  }
  const { label, cls } = map[status] || map.reported
  return <span className={`pill ${cls}`}>{label}</span>
}

// ── Bottom Sheet Modal ────────────────────────────────────────────
export function Sheet({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="sheet-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet-content">
        <div className="sheet-handle" />
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-sora text-lg font-bold text-[var(--ink)]">{title}</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#F5F7FB] dark:bg-[#252D3D] flex items-center justify-center">
              <X size={16} className="text-[#7A8194]" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

// ── Top Bar ───────────────────────────────────────────────────────
export function TopBar({ location, onLocationClick, onSearch, onNotif, unreadCount = 0 }) {
  return (
    <div className="flex items-center justify-between px-4 py-[10px] bg-white dark:bg-[#141927] border-b border-[#ECEEF2] dark:border-[#252D3D] sticky top-0 z-50">
      <button onClick={onLocationClick}
        className="flex items-center gap-1.5 bg-[#EBF1FF] dark:bg-[#1a2a45] rounded-full px-3 py-[7px]">
        <span className="text-sm">📍</span>
        <span className="text-[13px] font-bold text-[#1A6BFF] dark:text-[#4D8DFF] max-w-[130px] truncate">
          {location}
        </span>
        <span className="text-[10px] text-[#1A6BFF] dark:text-[#4D8DFF]">▼</span>
      </button>
      <span className="font-sora text-lg font-extrabold text-[#1A6BFF] dark:text-[#4D8DFF]">UV</span>
      <div className="flex gap-2">
        <button onClick={onSearch}
          className="w-9 h-9 rounded-full bg-[#F5F7FB] dark:bg-[#252D3D] flex items-center justify-center text-base">
          🔍
        </button>
        <button onClick={onNotif}
          className="w-9 h-9 rounded-full bg-[#F5F7FB] dark:bg-[#252D3D] flex items-center justify-center text-base relative">
          🔔
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 w-[18px] h-[18px] bg-[#FF3B5C] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-[#141927]">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}

// ── Card wrapper ──────────────────────────────────────────────────
export function Card({ children, className = '', onClick }) {
  return (
    <div onClick={onClick}
      className={`card p-4 ${onClick ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''} ${className}`}>
      {children}
    </div>
  )
}

// ── Loading Spinner ───────────────────────────────────────────────
export function Spinner({ size = 32 }) {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="rounded-full border-[3px] border-[#EBF1FF] dark:border-[#1a2a45] border-t-[#1A6BFF] dark:border-t-[#4D8DFF] animate-spin"
        style={{ width: size, height: size }} />
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────
export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="text-5xl mb-3">{icon}</div>
      <div className="text-base font-bold text-[var(--ink)] mb-1">{title}</div>
      {subtitle && <p className="text-[13px] text-[#7A8194] mb-4">{subtitle}</p>}
      {action}
    </div>
  )
}

// ── SOS Banner ────────────────────────────────────────────────────
export function SOSBanner({ onClick }) {
  return (
    <div onClick={onClick}
      className="mx-3.5 mb-2.5 rounded-[18px] p-3.5 flex items-center gap-3 cursor-pointer"
      style={{ background: 'linear-gradient(135deg,#FF3B5C,#CC1A3A)',
               boxShadow: '0 4px 16px rgba(255,59,92,0.35)',
               animation: 'sosPulse 2.5s ease-in-out infinite' }}>
      <style>{`@keyframes sosPulse{0%,100%{box-shadow:0 4px 16px rgba(255,59,92,.3)}50%{box-shadow:0 6px 28px rgba(255,59,92,.65)}}`}</style>
      <span className="text-3xl">🚨</span>
      <div className="flex-1">
        <div className="text-sm font-extrabold text-white">Emergency? Use SOS</div>
        <div className="text-[11px] text-white/80 mt-0.5">Instantly alert authorities</div>
      </div>
      <span className="text-white text-lg">→</span>
    </div>
  )
}

// ── Toggle ────────────────────────────────────────────────────────
export function Toggle({ checked, onChange }) {
  return (
    <label className="toggle" onClick={e => e.stopPropagation()}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <div className="toggle-slider" />
    </label>
  )
}

// ── Location Sheet ────────────────────────────────────────────────
const LOCATIONS = [
  { name: 'Sector 62, Noida', state: 'Uttar Pradesh' },
  { name: 'Sector 18, Noida', state: 'Uttar Pradesh' },
  { name: 'Sector 45, Noida', state: 'Uttar Pradesh' },
  { name: 'Connaught Place, Delhi', state: 'Delhi' },
  { name: 'Lajpat Nagar, Delhi', state: 'Delhi' },
  { name: 'Koramangala, Bengaluru', state: 'Karnataka' },
  { name: 'Andheri West, Mumbai', state: 'Maharashtra' },
  { name: 'Banjara Hills, Hyderabad', state: 'Telangana' },
  { name: 'Anna Nagar, Chennai', state: 'Tamil Nadu' },
]

export function LocationSheet({ open, current, onSelect, onClose }) {
  const [search, setSearch] = useState('')
  const filtered = LOCATIONS.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase())
  )
  return (
    <Sheet open={open} onClose={onClose} title="📍 Select Your Area">
      <input className="input-field mb-3" placeholder="Search city, sector, area…"
        value={search} onChange={e => setSearch(e.target.value)} />
      <div className="flex flex-col gap-1">
        {filtered.map(loc => (
          <button key={loc.name} onClick={() => { onSelect(loc.name); onClose() }}
            className={`flex items-center gap-3 px-3.5 py-3 rounded-[14px] text-left transition-all border-[1.5px]
              ${current === loc.name
                ? 'bg-[#EBF1FF] dark:bg-[#1a2a45] border-[#1A6BFF] dark:border-[#4D8DFF]'
                : 'border-transparent hover:bg-[#F5F7FB] dark:hover:bg-[#252D3D]'}`}>
            <span className="text-xl">📍</span>
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">{loc.name}</div>
              <div className="text-[12px] text-[#7A8194]">{loc.state}</div>
            </div>
          </button>
        ))}
      </div>
    </Sheet>
  )
}

// ── Post Card ─────────────────────────────────────────────────────
export function PostCard({ post, currentUid, onLike, onComment, onShare, onBookmark, onClick }) {
  const liked = post.likes?.includes(currentUid)
  const bookmarked = post.bookmarks?.includes(currentUid)
  const timeAgo = post.createdAt?.toDate
    ? formatTimeAgo(post.createdAt.toDate())
    : 'just now'

  return (
    <div className="card p-4 mb-2.5">
      <div className="flex items-center gap-2.5 mb-2.5">
        <Avatar name={post.userName || 'U'} photoURL={post.userAvatar} size={40} />
        <div className="flex-1">
          <div className="text-[14px] font-bold text-[var(--ink)]">{post.userName}</div>
          <div className="text-[11px] text-[#7A8194]">📍 {post.locationName} · {timeAgo}</div>
        </div>
        {post.status && <StatusPill status={post.status} />}
      </div>
      <p className="text-[14px] leading-relaxed text-[#3D4452] dark:text-[#B8C0D4] mb-2.5">
        {post.text || post.description}
      </p>
      {post.imageUrl && (
        <img src={post.imageUrl} alt="Issue" onClick={onClick}
          className="w-full h-36 object-cover rounded-[14px] mb-2.5 cursor-pointer" />
      )}
      {!post.imageUrl && post.category && (
        <div className="w-full h-32 rounded-[14px] mb-2.5 flex items-center justify-center text-4xl"
          style={{ background: categoryBg(post.category) }}>
          {categoryEmoji(post.category)}
        </div>
      )}
      <div className="flex gap-0.5">
        <button onClick={() => onLike?.(post.id)}
          className={`flex-1 flex items-center justify-center gap-1 text-[12px] font-semibold py-2 rounded-xl transition-all
            ${liked ? 'text-[#FF3B5C]' : 'text-[#7A8194] hover:bg-[#EBF1FF] dark:hover:bg-[#1a2a45]'}`}>
          👍 {post.likes?.length || 0}
        </button>
        <button onClick={() => onComment?.(post)}
          className="flex-1 flex items-center justify-center gap-1 text-[12px] font-semibold text-[#7A8194] py-2 rounded-xl hover:bg-[#EBF1FF] dark:hover:bg-[#1a2a45] transition-all">
          💬 {post.comments?.length || 0}
        </button>
        <button onClick={() => onShare?.(post)}
          className="flex-1 flex items-center justify-center gap-1 text-[12px] font-semibold text-[#7A8194] py-2 rounded-xl hover:bg-[#EBF1FF] dark:hover:bg-[#1a2a45] transition-all">
          🔁 Share
        </button>
        <button onClick={() => onBookmark?.(post.id)}
          className={`flex-1 flex items-center justify-center gap-1 text-[12px] font-semibold py-2 rounded-xl transition-all
            ${bookmarked ? 'text-[#FFB800]' : 'text-[#7A8194] hover:bg-[#EBF1FF] dark:hover:bg-[#1a2a45]'}`}>
          🔖
        </button>
      </div>
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────
export function categoryEmoji(cat) {
  const m = { pothole:'🕳️',garbage:'🗑️',streetlight:'💡',drainage:'🚿',water:'💧',traffic:'🚦',safety:'🛡️',park:'🌳' }
  return m[cat] || '📍'
}
export function categoryBg(cat) {
  const m = { pothole:'linear-gradient(135deg,#2a2a2a,#555)',garbage:'linear-gradient(135deg,#1a4a1a,#2d8a2d)',
    streetlight:'linear-gradient(135deg,#1a1a2e,#2d2d4a)',water:'linear-gradient(135deg,#0066aa,#0099cc)',
    drainage:'linear-gradient(135deg,#2a3a1a,#4a6a2a)',traffic:'linear-gradient(135deg,#3a1a1a,#6a2a2a)',
    safety:'linear-gradient(135deg,#1a2a3a,#2a4a6a)',park:'linear-gradient(135deg,#1a3a1a,#2d6a2d)' }
  return m[cat] || 'linear-gradient(135deg,#2a2a3a,#3a3a4a)'
}
export function formatTimeAgo(date) {
  const diff = (Date.now() - date.getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return Math.floor(diff/60) + 'm ago'
  if (diff < 86400) return Math.floor(diff/3600) + 'h ago'
  return Math.floor(diff/86400) + 'd ago'
}
