// src/pages/Rewards.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { redeemReward } from '../utils/firebaseUtils'
import { Sheet, Spinner } from '../components/UI'
import BottomNav from '../components/BottomNav'

const REWARDS = [
  { id: 'metro', icon: '🚇', label: 'Metro Ticket', cost: 30, desc: '1 metro ride, any line' },
  { id: 'bus', icon: '🚌', label: 'Bus Pass', cost: 25, desc: 'City bus day pass' },
  { id: 'railway', icon: '🚆', label: 'Railway Pass', cost: 50, desc: 'Local train day pass' },
  { id: 'electricity', icon: '⚡', label: 'Electricity Off', cost: 40, desc: '₹50 off your bill' },
  { id: 'water', icon: '💧', label: 'Water Bill', cost: 35, desc: '₹40 off your bill' },
  { id: 'health', icon: '🏥', label: 'Health Check', cost: 60, desc: 'Free basic checkup' },
  { id: 'library', icon: '📚', label: 'Library Access', cost: 20, desc: '1 month e-library' },
  { id: 'wifi', icon: '📶', label: 'Free WiFi', cost: 15, desc: '5GB public WiFi data' },
]

export default function Rewards() {
  const { user, userProfile } = useApp()
  const navigate = useNavigate()
  const [pending, setPending] = useState(null)
  const [loading, setLoading] = useState(false)
  const points = userProfile?.points || 0

  async function confirmRedeem() {
    if (!pending || !user) return
    if (points < pending.cost) { toast.error('Not enough credits!'); return }
    setLoading(true)
    try {
      await redeemReward(user.uid, pending.id, pending.cost, pending.label)
      toast.success(`✅ Redeemed: ${pending.label}!`)
      setPending(null)
    } catch (e) {
      toast.error(e.message)
    }
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="relative pb-6 rounded-b-[36px] text-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,#1A6BFF,#0044CC)', paddingTop: 56 }}>
        <div className="text-[11px] font-bold text-white/70 uppercase tracking-widest mb-1">Your Civic Credits</div>
        <div className="font-sora text-[58px] font-extrabold text-white leading-none">{points}</div>
        <div className="text-[13px] text-white/70 mt-1 mb-3">Credits Available</div>
        <div className="mx-6 h-1.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white/85 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(100, (points / 250) * 100)}%` }} />
        </div>
        <div className="flex justify-between px-6 mt-1">
          <span className="text-[11px] text-white/50">0</span>
          <span className="text-[11px] text-white/50">Next level: 250</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pt-4 pb-24">
        {/* Streak card */}
        <div className="rounded-[20px] p-4 mb-4 flex items-center gap-3.5"
          style={{ background: 'linear-gradient(135deg,#FF6B35,#FF3B5C)' }}>
          <div className="font-sora text-[42px] font-extrabold text-white">🔥{userProfile?.streak || 0}</div>
          <div>
            <div className="text-[14px] font-bold text-white">Day Streak!</div>
            <div className="text-[12px] text-white/80 mt-0.5">Report daily for bonus points</div>
          </div>
        </div>

        <div className="text-[13px] font-bold text-[var(--ink)] mb-3">Redeem Credits</div>
        <div className="grid grid-cols-2 gap-2.5">
          {REWARDS.map(r => (
            <button key={r.id} onClick={() => setPending(r)}
              className="card p-4 text-center active:scale-[.98] transition-transform">
              <div className="text-[34px] mb-2">{r.icon}</div>
              <div className="text-[12px] font-bold text-[var(--ink)] mb-1">{r.label}</div>
              <div className="text-[10px] text-[#7A8194] mb-2">{r.desc}</div>
              <span className="inline-block bg-[#EBF1FF] dark:bg-[#1a2a45] text-[#1A6BFF] dark:text-[#4D8DFF] text-[11px] font-bold px-3 py-1 rounded-full">
                {r.cost} pts
              </span>
            </button>
          ))}
        </div>
      </div>

      <BottomNav />

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Confirm Redemption">
        {pending && (
          <div className="text-center">
            <div className="text-5xl mb-3">{pending.icon}</div>
            <h3 className="font-sora text-[20px] font-bold text-[var(--ink)] mb-1">{pending.label}</h3>
            <p className="text-[14px] text-[#7A8194] mb-1">
              This will deduct <strong className="text-[#1A6BFF]">{pending.cost} pts</strong>
            </p>
            <p className="text-[13px] text-[#7A8194] mb-6">
              Remaining: <strong className="text-[var(--ink)]">{points - pending.cost} pts</strong>
            </p>
            <button className="btn-primary mb-3" onClick={confirmRedeem} disabled={loading || points < pending.cost}>
              {loading ? 'Processing…' : points < pending.cost ? 'Not Enough Credits' : 'Confirm Redemption'}
            </button>
            <button className="btn-secondary" onClick={() => setPending(null)}>Cancel</button>
          </div>
        )}
      </Sheet>
    </div>
  )
}
