// src/pages/SOS.jsx
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import BottomNav from '../components/BottomNav'
import toast from 'react-hot-toast'

const CONTACTS = [
  { icon: '🚔', name: 'Police Control Room', number: '100', hours: 'Available 24/7' },
  { icon: '🚒', name: 'Fire Department', number: '101', hours: 'Available 24/7' },
  { icon: '🚑', name: 'Ambulance Service', number: '108', hours: 'Available 24/7' },
  { icon: '🏛️', name: 'Municipal Helpline', number: '1533', hours: '8AM–8PM' },
]

export default function SOS() {
  const navigate = useNavigate()
  const { user, userProfile, location } = useApp()
  const [holding, setHolding] = useState(false)
  const [sent, setSent] = useState(false)
  const timerRef = useRef(null)

  function startHold() {
    setHolding(true)
    timerRef.current = setTimeout(async () => {
      setSent(true)
      try {
        await addDoc(collection(db, 'sos_alerts'), {
          uid: user?.uid || 'anonymous',
          userName: userProfile?.displayName || 'Citizen',
          location,
          timestamp: serverTimestamp(),
          status: 'sent',
        })
        toast.success('🚨 Emergency alert sent to authorities!', { duration: 4000 })
      } catch (e) { console.error(e) }
    }, 2500)
  }

  function endHold() {
    clearTimeout(timerRef.current)
    if (!sent) setHolding(false)
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1 className="font-sora text-lg font-bold text-[#FF3B5C]">🚨 SOS Emergency</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-24">
        <p className="text-[13px] text-[#7A8194] text-center leading-relaxed my-4">
          Hold the button for 2.5 seconds to instantly alert emergency services with your location
        </p>

        {/* SOS Hold Button */}
        <div className="flex justify-center my-6">
          <button
            onMouseDown={startHold} onMouseUp={endHold} onMouseLeave={endHold}
            onTouchStart={startHold} onTouchEnd={endHold}
            className="w-[180px] h-[180px] rounded-full flex flex-col items-center justify-center select-none"
            style={{
              background: sent ? 'linear-gradient(135deg,#00C47A,#009959)' : 'linear-gradient(135deg,#FF3B5C,#CC1A3A)',
              boxShadow: holding
                ? '0 0 0 24px rgba(255,59,92,.25), 0 0 0 48px rgba(255,59,92,.1)'
                : sent
                  ? '0 0 0 20px rgba(0,196,122,.2)'
                  : '0 0 0 16px rgba(255,59,92,.15), 0 0 0 32px rgba(255,59,92,.08)',
              transition: 'all 0.3s',
              animation: !sent && !holding ? 'sosPulse 2.5s ease-in-out infinite' : 'none',
            }}>
            <style>{`@keyframes sosPulse{0%,100%{box-shadow:0 0 0 16px rgba(255,59,92,.15),0 0 0 32px rgba(255,59,92,.08)}50%{box-shadow:0 0 0 22px rgba(255,59,92,.2),0 0 0 44px rgba(255,59,92,.05)}}`}</style>
            <span className="font-sora text-[36px] font-extrabold text-white">SOS</span>
            <span className="text-[12px] text-white/80 mt-1">
              {sent ? 'Alert Sent ✓' : holding ? 'Sending…' : 'Hold to Alert'}
            </span>
          </button>
        </div>

        {/* Location */}
        <div className="bg-[#FFF0F3] dark:bg-[#2A1020] rounded-[16px] p-3.5 mb-4 flex gap-2.5 items-center">
          <span className="text-xl">📍</span>
          <div>
            <div className="text-[12px] font-bold text-[#FF3B5C] uppercase tracking-wide">Your Location Ready</div>
            <div className="text-[12px] text-[#7A8194] mt-0.5">{location}</div>
          </div>
        </div>

        <div className="text-[13px] font-bold text-[var(--ink)] mb-3">Emergency Contacts</div>
        <div className="flex flex-col gap-2.5">
          {CONTACTS.map(c => (
            <div key={c.number} className="card p-4 flex items-center gap-3">
              <span className="text-[28px]">{c.icon}</span>
              <div className="flex-1">
                <div className="text-[14px] font-bold text-[var(--ink)]">{c.name}</div>
                <div className="text-[12px] text-[#7A8194] mt-0.5">{c.number} · {c.hours}</div>
              </div>
              <a href={`tel:${c.number}`}
                className="bg-[#00C47A] text-white text-[12px] font-bold px-4 py-2 rounded-[22px]">
                Call
              </a>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
