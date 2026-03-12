// src/pages/Notifications.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { subscribeNotifications, markNotificationRead } from '../utils/firebaseUtils'
import { EmptyState, Spinner } from '../components/UI'
import BottomNav from '../components/BottomNav'
import { updateDoc, doc, writeBatch, collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import toast from 'react-hot-toast'

export default function Notifications() {
  const navigate = useNavigate()
  const { user } = useApp()
  const [notifs, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const unsub = subscribeNotifications(user.uid, data => {
      setNotifs(data)
      setLoading(false)
    })
    return unsub
  }, [user])

  async function markAll() {
    const unread = notifs.filter(n => !n.read)
    const batch = writeBatch(db)
    unread.forEach(n => batch.update(doc(db, 'notifications', n.id), { read: true }))
    await batch.commit()
    toast.success('All marked as read')
  }

  async function handleClick(n) {
    if (!n.read) await markNotificationRead(n.id)
    if (n.link) navigate(n.link)
  }

  const unread = notifs.filter(n => !n.read)
  const read = notifs.filter(n => n.read)

  return (
    <div className="flex flex-col h-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1 className="font-sora text-lg font-bold text-[var(--ink)]">Notifications</h1>
        {unread.length > 0 && (
          <button onClick={markAll}
            className="ml-auto text-[12px] font-bold text-[#1A6BFF] dark:text-[#4D8DFF]">
            Mark all read
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-24">
        {loading ? <Spinner /> : notifs.length === 0
          ? <EmptyState icon="🔔" title="No notifications yet" subtitle="Issue updates, badges, and activity appear here" />
          : <>
              {unread.length > 0 && (
                <>
                  <div className="text-[11px] font-bold text-[#7A8194] uppercase tracking-widest mb-2">
                    Unread ({unread.length})
                  </div>
                  {unread.map(n => <NotifItem key={n.id} n={n} onClick={handleClick} />)}
                </>
              )}
              {read.length > 0 && (
                <>
                  <div className="text-[11px] font-bold text-[#7A8194] uppercase tracking-widest mt-4 mb-2">Earlier</div>
                  {read.map(n => <NotifItem key={n.id} n={n} onClick={handleClick} />)}
                </>
              )}
            </>
        }
      </div>
      <BottomNav />
    </div>
  )
}

function NotifItem({ n, onClick }) {
  const icons = { update:'✅', badge:'🏅', follow:'👥', like:'👍', comment:'💬', resolve:'🎉' }
  const bgs = { update:'#E6FAF3', badge:'#FFF8E6', follow:'#EBF1FF', like:'#FFF0EB', comment:'#F3F0FF', resolve:'#E6FAF3' }
  const icon = icons[n.type] || '🔔'
  const bg = bgs[n.type] || '#EBF1FF'
  const time = n.createdAt?.toDate ? formatAgo(n.createdAt.toDate()) : ''

  return (
    <button onClick={() => onClick(n)}
      className={`flex items-start gap-3 w-full rounded-2xl p-3.5 mb-2 text-left transition-all border
        ${!n.read
          ? 'border-l-[3px] border-l-[#1A6BFF] bg-[#EBF1FF]/50 dark:bg-[#1a2a45]/50 border-[#EBF1FF] dark:border-[#1a2a45]'
          : 'card opacity-75'}`}>
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
        style={{ background: bg }}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-[var(--ink)] leading-snug"
          dangerouslySetInnerHTML={{ __html: n.message || n.title || 'New notification' }} />
        <div className="text-[11px] text-[#7A8194] mt-1">{time}</div>
      </div>
      {!n.read && <div className="w-2 h-2 rounded-full bg-[#1A6BFF] mt-1.5 flex-shrink-0" />}
    </button>
  )
}

function formatAgo(d) {
  const s = (Date.now() - d.getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s/60) + 'm ago'
  if (s < 86400) return Math.floor(s/3600) + 'h ago'
  return Math.floor(s/86400) + 'd ago'
}
