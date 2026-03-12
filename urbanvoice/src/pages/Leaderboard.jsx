// src/pages/Leaderboard.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLeaderboard } from '../utils/firebaseUtils'
import { useApp } from '../context/AppContext'
import { Avatar, Spinner } from '../components/UI'
import BottomNav from '../components/BottomNav'

export default function Leaderboard() {
  const navigate = useNavigate()
  const { user, userProfile } = useApp()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLeaderboard().then(data => { setList(data); setLoading(false) })
  }, [])

  const top3 = list.slice(0, 3)
  const rest = list.slice(3)
  const myRank = list.findIndex(u => u.id === user?.uid) + 1

  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3
  const podiumHeights = ['h-12', 'h-16', 'h-10']
  const podiumLabels = ['2', '1', '3']
  const podiumColors = [
    'bg-gradient-to-b from-gray-300 to-gray-400',
    'bg-gradient-to-b from-yellow-400 to-yellow-600',
    'bg-gradient-to-b from-orange-700 to-orange-900',
  ]

  return (
    <div className="flex flex-col h-screen">
      <div className="text-center pb-6 flex-shrink-0 relative"
        style={{ background: 'linear-gradient(135deg,#0D1117,#1a1f2e)', paddingTop: 56 }}>
        <div className="font-sora text-[24px] font-extrabold text-white mb-1">🏆 City Champions</div>
        <div className="text-[13px] text-white/55">Top contributors · March 2025</div>

        {/* Podium */}
        {!loading && top3.length >= 3 && (
          <div className="flex items-end justify-center gap-2 px-5 pt-4 pb-2">
            {podiumOrder.map((u, i) => (
              <div key={u.id} className="flex-1 flex flex-col items-center">
                <Avatar name={u.displayName || 'U'} photoURL={u.photoURL} size={i===1?52:44}
                  className="border-2 border-white/30 mb-1" />
                <div className="text-[11px] font-bold text-white truncate w-full text-center">
                  {u.displayName?.split(' ')[0]}
                </div>
                <div className="text-[10px] text-white/60 mb-1">{u.points} pts</div>
                <div className={`w-full ${podiumHeights[i]} ${podiumColors[i]} rounded-t-xl flex items-center justify-center`}>
                  <span className="font-sora text-[18px] font-extrabold text-white">{podiumLabels[i]}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pt-4 pb-24">
        {loading ? <Spinner /> : (
          <>
            <div className="text-[13px] font-bold text-[var(--ink)] mb-3">Full Rankings</div>
            {list.map((u, i) => {
              const isMe = u.id === user?.uid
              return (
                <button key={u.id} onClick={() => navigate(`/profile/${u.id}`)}
                  className={`flex items-center gap-3 w-full rounded-2xl px-4 py-3.5 mb-2 text-left transition-all border
                    ${isMe
                      ? 'border-[2px] border-[#1A6BFF] dark:border-[#4D8DFF] bg-[#EBF1FF]/60 dark:bg-[#1a2a45]/60'
                      : 'card'}`}>
                  <div className={`font-sora text-[14px] font-extrabold w-5 flex-shrink-0 ${isMe ? 'text-[#1A6BFF]' : 'text-[#7A8194]'}`}>
                    {i + 1}
                  </div>
                  <Avatar name={u.displayName || 'U'} photoURL={u.photoURL} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className={`text-[14px] font-bold truncate ${isMe ? 'text-[#1A6BFF] dark:text-[#4D8DFF]' : 'text-[var(--ink)]'}`}>
                      {isMe ? 'You' : u.displayName}
                    </div>
                    <div className="text-[11px] text-[#7A8194] mt-0.5">
                      {(u.badges || ['City Helper'])[0]} · {u.reportsCount || 0} reports
                    </div>
                  </div>
                  <div className={`font-sora text-[15px] font-extrabold ${isMe ? 'text-[#1A6BFF]' : 'text-[#1A6BFF] dark:text-[#4D8DFF]'}`}>
                    {u.points}
                  </div>
                </button>
              )
            })}
            {myRank === 0 && user && (
              <div className="card p-4 mt-2 flex items-center gap-3 border border-[#1A6BFF] bg-[#EBF1FF]/30 dark:bg-[#1a2a45]/30">
                <div className="font-sora text-[14px] font-extrabold text-[#1A6BFF] w-5">—</div>
                <Avatar name={userProfile?.displayName || 'U'} photoURL={userProfile?.photoURL} size={36} />
                <div className="flex-1">
                  <div className="text-[14px] font-bold text-[#1A6BFF]">You</div>
                  <div className="text-[11px] text-[#7A8194]">{userProfile?.reportsCount || 0} reports</div>
                </div>
                <div className="font-sora text-[15px] font-extrabold text-[#1A6BFF]">{userProfile?.points || 0}</div>
              </div>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
