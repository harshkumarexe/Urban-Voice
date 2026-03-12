// src/pages/Home.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { subscribeReports, upvoteReport, bookmarkReport, addComment, subscribeNotifications } from '../utils/firebaseUtils'
import { TopBar, SOSBanner, PostCard, Sheet, LocationSheet, EmptyState, Spinner } from '../components/UI'
import BottomNav from '../components/BottomNav'

const TABS = ['For You', 'Following', 'Nearby', 'Trending']

export default function Home() {
  const navigate = useNavigate()
  const { user, userProfile, location, changeLocation } = useApp()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('For You')
  const [locSheet, setLocSheet] = useState(false)
  const [commentSheet, setCommentSheet] = useState(false)
  const [activePost, setActivePost] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    const unsub = subscribeReports(location, (data) => {
      setPosts(data)
      setLoading(false)
    })
    return unsub
  }, [location])

  useEffect(() => {
    if (!user) return
    const unsub = subscribeNotifications(user.uid, (notifs) => {
      setUnread(notifs.filter(n => !n.read).length)
    })
    return unsub
  }, [user])

  function getFilteredPosts() {
    if (activeTab === 'Following') return posts.filter(p => userProfile?.following?.includes(p.uid))
    if (activeTab === 'Nearby') return posts.filter(p => p.locationName?.includes(location.split(',')[0]))
    if (activeTab === 'Trending') return [...posts].sort((a,b) => (b.upvotes?.length||0) - (a.upvotes?.length||0))
    return posts
  }

  async function handleLike(postId) {
    if (!user) { toast.error('Login to upvote'); return }
    await upvoteReport(postId, user.uid)
  }
  async function handleBookmark(postId) {
    if (!user) return
    await bookmarkReport(postId, user.uid)
    toast.success('🔖 Saved!')
  }
  function handleComment(post) {
    setActivePost(post)
    setCommentSheet(true)
  }
  async function submitComment() {
    if (!commentText.trim() || !user || !activePost) return
    await addComment(activePost.id, user.uid, userProfile?.displayName || 'Citizen', commentText)
    setCommentText('')
    toast.success('Comment posted!')
  }

  const filtered = getFilteredPosts()

  return (
    <div className="flex flex-col h-screen">
      <TopBar location={location} onLocationClick={() => setLocSheet(true)}
        onSearch={() => navigate('/search')} onNotif={() => navigate('/notifications')}
        unreadCount={unread} />

      {/* Tabs */}
      <div className="tab-bar">
        {TABS.map(tab => (
          <button key={tab} className={`tab-item ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>{tab}</button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        <SOSBanner onClick={() => navigate('/sos')} />

        {/* Civic chips */}
        <div className="flex gap-2 px-3.5 pb-2.5 overflow-x-auto" style={{scrollbarWidth:'none'}}>
          {[
            { label: '🌤️ 28°C Clear', cls: 'bg-green-50 dark:bg-green-950/30 text-green-600 border-green-200 dark:border-green-800' },
            { label: `⚠️ ${posts.filter(p=>p.status==='reported').length} Open`, cls: 'bg-orange-50 dark:bg-orange-950/30 text-orange-500 border-orange-200' },
            { label: `✅ ${posts.filter(p=>p.status==='resolved').length} Resolved`, cls: 'bg-green-50 dark:bg-green-950/30 text-green-600 border-green-200' },
            { label: '🗺️ View Map', cls: 'bg-white dark:bg-[#1A2235] text-[#7A8194] border-[#ECEEF2] dark:border-[#252D3D]', onClick: () => navigate('/map') },
          ].map((c, i) => (
            <button key={i} onClick={c.onClick}
              className={`flex-shrink-0 px-3 py-[7px] rounded-full text-[12px] font-semibold border whitespace-nowrap ${c.cls}`}>
              {c.label}
            </button>
          ))}
        </div>

        {loading ? <Spinner /> : filtered.length === 0
          ? <EmptyState icon="📭" title="No posts yet"
              subtitle={activeTab === 'Following' ? "Follow people to see their posts" : "Be the first to report an issue!"}
              action={<button className="btn-primary mt-3 max-w-[200px] mx-auto" onClick={() => navigate('/report')}>Report Issue</button>} />
          : filtered.map(post => (
              <div key={post.id} className="px-3.5">
                <PostCard post={post} currentUid={user?.uid}
                  onLike={handleLike} onComment={handleComment}
                  onShare={() => toast.success('Shared!')} onBookmark={handleBookmark}
                  onClick={() => navigate(`/tracking/${post.id}`)} />
              </div>
            ))
        }
      </div>

      <BottomNav />

      <LocationSheet open={locSheet} current={location} onSelect={changeLocation} onClose={() => setLocSheet(false)} />

      {/* Comment Sheet */}
      <Sheet open={commentSheet} onClose={() => setCommentSheet(false)} title="💬 Comments">
        <div className="flex flex-col gap-3 mb-4 max-h-60 overflow-y-auto">
          {activePost?.comments?.length === 0
            ? <p className="text-[13px] text-[#7A8194] text-center py-4">No comments yet — be first!</p>
            : activePost?.comments?.map((c, i) => (
                <div key={i} className="flex gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#EBF1FF] dark:bg-[#1a2a45] flex items-center justify-center text-xs font-bold text-[#1A6BFF] flex-shrink-0">
                    {c.userName?.[0] || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] font-bold text-[var(--ink)]">{c.userName} <span className="font-normal text-[#7A8194] text-[11px]">· {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}</span></div>
                    <div className="text-[13px] text-[#3D4452] dark:text-[#B8C0D4] mt-0.5 leading-relaxed">{c.text}</div>
                  </div>
                </div>
              ))
          }
        </div>
        <div className="flex gap-2.5 items-end pt-3 border-t border-[#ECEEF2] dark:border-[#252D3D]">
          <textarea className="input-field flex-1 resize-none" rows={2}
            placeholder="Add a comment…" value={commentText}
            onChange={e => setCommentText(e.target.value)} />
          <button onClick={submitComment}
            className="w-10 h-10 bg-[#1A6BFF] dark:bg-[#4D8DFF] rounded-full flex items-center justify-center text-white text-base flex-shrink-0">
            ➤
          </button>
        </div>
      </Sheet>
    </div>
  )
}
