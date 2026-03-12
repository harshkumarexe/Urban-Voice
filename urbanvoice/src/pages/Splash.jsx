// src/pages/Splash.jsx
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useApp } from '../context/AppContext'

export default function Splash() {
  const navigate = useNavigate()
  const { user } = useApp()
  useEffect(() => { if (user) navigate('/home') }, [user])
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg,#1A3A8F 0%,#0D1F5C 50%,#060D2A 100%)' }}>
      <div className="absolute w-72 h-72 rounded-full -top-16 -left-16"
        style={{ background: 'radial-gradient(circle,rgba(100,160,255,.18) 0%,transparent 70%)' }} />
      <div className="absolute w-48 h-48 rounded-full top-80 -right-12"
        style={{ background: 'radial-gradient(circle,rgba(100,200,255,.12) 0%,transparent 70%)' }} />
      <div className="relative z-10 flex flex-col items-center">
        <div className="text-[46px] font-extrabold text-white font-sora tracking-tight mb-2">
          Urban<span className="text-[#7BBFFF]">Voice</span>
        </div>
        <p className="text-[14px] text-white/65 mb-12">Your Voice for a Better City</p>
        <button onClick={() => navigate('/login')}
          className="bg-white text-[#1A6BFF] font-extrabold text-base rounded-[18px] px-16 py-[17px]
                     shadow-[0_10px_30px_rgba(0,0,0,.25)] active:scale-95 transition-transform">
          Get Started →
        </button>
        <div className="flex gap-5 mt-8">
          {[['12K+','Issues Resolved'],['84K','Citizens'],['47','Cities']].map(([n,l],i) => (
            <div key={i} className="text-center">
              <div className="text-[22px] font-extrabold text-white font-sora">{n}</div>
              <div className="text-[11px] text-white/55 mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
