// src/pages/Profile.jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'
import { useApp } from '../context/AppContext'
import { toggleFollow, subscribeUserReports } from '../utils/firebaseUtils'
import { Avatar, Sheet, EmptyState, Spinner, StatusPill, categoryEmoji, formatTimeAgo } from '../components/UI'
import BottomNav from '../components/BottomNav'
import toast from 'react-hot-toast'

export default function Profile() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user, userProfile } = useApp()
  const targetId = id || user?.uid
  const isMe = !id || id === user?.uid

  const [profile, setProfile] = useState(null)
  const [reports, setReports] = useState([])
  const [tab, setTab] = useState('reports')
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    if (!targetId) return
    const unsub = onSnapshot(doc(db, 'users', targetId), snap => {
      if (snap.exists()) setProfile({ id: snap.id, ...snap.data() })
    })
    return unsub
  }, [targetId])

  useEffect(() => {
    if (!targetId) return
    return subscribeUserReports(targetId, setReports)
  }, [targetId])

  const isFollowing = userProfile?.following?.includes(targetId)

  async function handleFollow() {
    if (!user) { navigate('/login'); return }
    setFollowLoading(true)
    const now = await toggleFollow(user.uid, targetId)
    toast.success(now ? `✅ Following ${profile?.displayName}` : 'Unfollowed')
    setFollowLoading(false)
  }

  if (!profile) return (
    <div className="flex flex-col h-screen">
      <Spinner />
      <BottomNav />
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      {/* Top */}
      <div className="flex-shrink-0 pb-4 relative"
        style={{ background: 'linear-gradient(160deg,#1A6BFF,#0044CC)', paddingTop: 56 }}>
        <div className="flex justify-between items-start px-5">
          <Avatar name={profile.displayName || 'U'} photoURL={profile.photoURL} size={82}
            className="border-4 border-white shadow-xl" />
          <div className="flex gap-2 mt-10">
            {isMe
              ? <>
                  <button onClick={() => navigate('/editprofile')}
                    className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-base">✏️</button>
                  <button onClick={() => navigate('/settings')}
                    className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-base">⚙️</button>
                </>
              : null
            }
          </div>
        </div>
        <div className="px-5 mt-2.5">
          <div className="font-sora text-[22px] font-bold text-white">{profile.displayName}</div>
          <div className="text-[13px] text-white/72 mt-0.5">
            @{profile.displayName?.toLowerCase().replace(' ','_')} · 📍 {profile.location || 'Noida'}
          </div>
          {profile.bio && (
            <div className="text-[13px] text-white/88 mt-2 leading-relaxed">"{profile.bio}"</div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mx-3.5 -mt-3 card p-4 flex justify-around z-10 relative">
        {[
          [profile.following?.length || 0, 'Following'],
          [profile.followers?.length || 0, 'Followers'],
          [profile.reportsCount || 0, 'Reports'],
          [profile.points || 0, 'Points'],
        ].map(([n, l]) => (
          <div key={l} className="text-center">
            <div className="font-sora text-[20px] font-extrabold text-[var(--ink)]">{n}</div>
            <div className="text-[10px] text-[#7A8194] font-semibold mt-0.5">{l}</div>
          </div>
        ))}
      </div>

      {/* Follow button */}
      {!isMe && (
        <div className="px-3.5 mt-3">
          <button onClick={handleFollow} disabled={followLoading}
            className={`btn-primary ${isFollowing ? 'bg-[#00C47A] shadow-[0_4px_18px_rgba(0,196,122,.3)]' : ''}`}>
            {followLoading ? '…' : isFollowing ? '✓ Following' : '+ Follow'}
          </button>
        </div>
      )}

      {/* Badges */}
      <div className="flex gap-2 px-3.5 pt-3 pb-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {(profile.badges || []).map(b => (
          <span key={b} className="flex-shrink-0 bg-[#FFF8E6] dark:bg-[#2A2010] text-[#FFB800] text-[11px] font-bold px-3 py-1.5 rounded-full">
            🏅 {b}
          </span>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex px-3.5 gap-4 border-b border-[#ECEEF2] dark:border-[#252D3D] mt-1">
        {['reports','about'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`py-3 text-[13px] font-semibold capitalize border-b-2 transition-all
              ${tab === t ? 'border-[#1A6BFF] text-[#1A6BFF] dark:text-[#4D8DFF]' : 'border-transparent text-[#7A8194]'}`}>
            {t === 'reports' ? `Reports (${reports.length})` : 'About'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-24">
        {tab === 'reports'
          ? reports.length === 0
            ? <EmptyState icon="📋" title="No reports yet" subtitle="Issues reported will appear here" />
            : reports.map(r => (
                <button key={r.id} onClick={() => navigate(`/tracking/${r.id}`)}
                  className="card p-3.5 mb-2 flex gap-3 items-center w-full text-left active:scale-[.99] transition-transform">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: '#F5F7FB' }}>
                    {categoryEmoji(r.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-[var(--ink)] truncate capitalize">{r.category} Issue</div>
                    <div className="text-[11px] text-[#7A8194] mt-0.5">{r.trackingId} · {r.locationName}</div>
                  </div>
                  <StatusPill status={r.status} />
                </button>
              ))
          : (
            <div className="card p-4">
              <div className="text-[13px] text-[#7A8194] flex flex-col gap-3">
                <div className="flex gap-2"><span>📧</span><span>{profile.email || 'Not provided'}</span></div>
                <div className="flex gap-2"><span>📱</span><span>{profile.phoneNumber || 'Not provided'}</span></div>
                <div className="flex gap-2"><span>📍</span><span>{profile.location || 'Noida'}</span></div>
                <div className="flex gap-2"><span>📅</span><span>Joined {profile.createdAt?.toDate ? profile.createdAt.toDate().toLocaleDateString() : 'Recently'}</span></div>
              </div>
            </div>
          )
        }
      </div>

      <BottomNav />
    </div>
  )
}
