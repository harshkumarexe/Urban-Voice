// src/pages/Tracking.jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'
import { Sheet } from '../components/UI'
import { addPoints } from '../utils/firebaseUtils'
import { useApp } from '../context/AppContext'
import BottomNav from '../components/BottomNav'
import toast from 'react-hot-toast'

const STATUS_STEPS = [
  { key: 'reported', label: 'Report Submitted', icon: '📝' },
  { key: 'verified', label: 'Verified by Authority', icon: '✅' },
  { key: 'in_progress', label: 'In Progress', icon: '⚡' },
  { key: 'resolved', label: 'Resolved', icon: '🎉' },
]

export default function Tracking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useApp()
  const [report, setReport] = useState(null)
  const [rateSheet, setRateSheet] = useState(false)
  const [rating, setRating] = useState(0)

  useEffect(() => {
    if (!id) return
    const ref = doc(db, 'reports', id)
    return onSnapshot(ref, snap => {
      if (snap.exists()) setReport({ id: snap.id, ...snap.data() })
    })
  }, [id])

  async function submitRating() {
    if (!rating) { toast.error('Select a rating'); return }
    await addPoints(user.uid, 5)
    setRateSheet(false)
    toast.success('⭐ Feedback submitted! +5 pts')
  }

  if (!report) return (
    <div className="flex flex-col h-screen">
      <div className="screen-header"><button className="back-btn" onClick={() => navigate(-1)}>←</button><h1 className="font-sora text-lg font-bold">Track Complaint</h1></div>
      <div className="flex-1 flex items-center justify-center text-[#7A8194]">Loading…</div>
      <BottomNav />
    </div>
  )

  const currentStep = STATUS_STEPS.findIndex(s => s.key === report.status)

  return (
    <div className="flex flex-col h-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1 className="font-sora text-lg font-bold text-[var(--ink)]">Track Complaint</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="card p-5 mb-3">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="text-[11px] text-[#7A8194]">Tracking ID</div>
              <div className="font-sora text-[18px] font-extrabold text-[#1A6BFF] dark:text-[#4D8DFF]">{report.trackingId}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#7A8194]">Filed on</div>
              <div className="text-[13px] font-semibold text-[var(--ink)]">
                {report.createdAt?.toDate ? report.createdAt.toDate().toLocaleDateString() : 'Today'}
              </div>
            </div>
          </div>
          {report.imageUrl
            ? <img src={report.imageUrl} className="w-full h-32 object-cover rounded-[14px] mb-3" alt="" />
            : <div className="w-full h-28 rounded-[14px] mb-3 flex items-center justify-center text-4xl"
                style={{ background: 'linear-gradient(135deg,#2a2a2a,#555)' }}>
                {report.category === 'pothole' ? '🕳️' : '📍'}
              </div>
          }
          <div className="flex gap-2 flex-wrap mb-4">
            {[report.category, report.locationName, report.priority + ' Priority'].map((t, i) => (
              <span key={i} className="text-[11px] font-semibold bg-[#F5F7FB] dark:bg-[#252D3D] text-[#3D4452] dark:text-[#B8C0D4] px-2.5 py-1 rounded-full">{t}</span>
            ))}
          </div>
          <div className="text-[14px] font-bold text-[var(--ink)] mb-4">Status Timeline</div>
          {STATUS_STEPS.map((step, i) => {
            const done = i <= currentStep
            const active = i === currentStep
            return (
              <div key={step.key} className="flex gap-3.5 mb-5">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0
                    ${done ? 'bg-[#00C47A] text-white' : active ? 'bg-[#FFB800] text-white' : 'bg-[#F5F7FB] dark:bg-[#252D3D] text-[#7A8194] border border-[#ECEEF2] dark:border-[#252D3D]'}`}>
                    {done ? '✓' : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`w-0.5 flex-1 min-h-[20px] mt-1 ${i < currentStep ? 'bg-[#00C47A]' : 'bg-[#ECEEF2] dark:bg-[#252D3D]'}`} />
                  )}
                </div>
                <div className="flex-1 pt-1">
                  <div className={`text-[14px] font-bold ${done ? 'text-[var(--ink)]' : 'text-[#7A8194]'}`}>{step.label}</div>
                  <div className="text-[12px] text-[#7A8194] mt-0.5">
                    {active && report.statusHistory?.slice(-1)[0]?.note || (done && 'Completed') || 'Pending'}
                  </div>
                  {active && (
                    <div className="bg-[#EBF1FF] dark:bg-[#1a2a45] rounded-[14px] p-3 flex gap-2.5 items-start mt-2.5">
                      <span className="text-[22px]">👷</span>
                      <div className="text-[12px] text-[#1A6BFF] dark:text-[#4D8DFF] leading-relaxed">
                        {report.authorityNote || 'Repair team assigned. Estimated resolution: 2–3 days.'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        {report.status === 'resolved' && (
          <button className="btn-secondary" onClick={() => setRateSheet(true)}>⭐ Rate Resolution</button>
        )}
      </div>
      <BottomNav />
      <Sheet open={rateSheet} onClose={() => setRateSheet(false)} title="⭐ Rate Resolution">
        <p className="text-[14px] text-[#7A8194] mb-4">How satisfied are you with how this issue was resolved?</p>
        <div className="flex gap-2 justify-center mb-5">
          {[1,2,3,4,5].map(n => (
            <span key={n} className="text-4xl cursor-pointer" onClick={() => setRating(n)}>
              {n <= rating ? '⭐' : '☆'}
            </span>
          ))}
        </div>
        <textarea className="input-field resize-none mb-4" rows={3} placeholder="Share your feedback (optional)…" />
        <button className="btn-primary" onClick={submitRating}>Submit Rating</button>
      </Sheet>
    </div>
  )
}
