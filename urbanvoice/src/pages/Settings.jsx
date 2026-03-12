// src/pages/Settings.jsx
import { useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { useApp } from '../context/AppContext'
import { Avatar, Toggle, Sheet, LocationSheet } from '../components/UI'
import BottomNav from '../components/BottomNav'
import { useState } from 'react'
import toast from 'react-hot-toast'

const ACCENT_COLORS = [
  { color: '#1A6BFF', lt: '#EBF1FF' },
  { color: '#00C47A', lt: '#E6FAF3' },
  { color: '#7C3AED', lt: '#F3F0FF' },
  { color: '#FF6B35', lt: '#FFF0EB' },
]

export default function Settings() {
  const navigate = useNavigate()
  const { user, userProfile, dark, setDark, location, changeLocation } = useApp()
  const [locSheet, setLocSheet] = useState(false)
  const [logoutSheet, setLogoutSheet] = useState(false)
  const [pushNotifs, setPushNotifs] = useState(true)
  const [emailDigest, setEmailDigest] = useState(false)
  const [nearbyAlerts, setNearbyAlerts] = useState(true)
  const [accent, setAccent] = useState(0)
  const [langSheet, setLangSheet] = useState(false)
  const [lang, setLang] = useState('English')

  function applyAccent(idx) {
    const { color, lt } = ACCENT_COLORS[idx]
    document.documentElement.style.setProperty('--blue', color)
    document.documentElement.style.setProperty('--blue-lt', lt)
    setAccent(idx)
    toast.success('Accent color updated!')
  }

  async function doLogout() {
    await signOut(auth)
    navigate('/')
    toast.success('Logged out')
  }

  const langs = ['English','हिंदी (Hindi)','मराठी (Marathi)','தமிழ் (Tamil)','తెలుగు (Telugu)']

  const Section = ({ label }) => (
    <div className="text-[11px] font-bold text-[#7A8194] uppercase tracking-widest pt-4 pb-2 px-1">{label}</div>
  )
  const Item = ({ icon, bg, title, sub, right, onClick }) => (
    <button onClick={onClick} className="card p-4 mb-1.5 flex items-center gap-3.5 w-full text-left active:scale-[.99] transition-transform">
      <div className="w-[38px] h-[38px] rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: bg }}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-semibold text-[var(--ink)]">{title}</div>
        {sub && <div className="text-[11px] text-[#7A8194] mt-0.5 truncate">{sub}</div>}
      </div>
      <div className="flex-shrink-0">{right || <span className="text-[#7A8194]">›</span>}</div>
    </button>
  )

  return (
    <div className="flex flex-col h-screen">
      {/* Profile Header */}
      <div className="text-center pb-6 flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,#1A6BFF,#0044CC)', paddingTop: 56 }}>
        <Avatar name={userProfile?.displayName || 'U'} photoURL={userProfile?.photoURL}
          size={70} className="border-[3px] border-white/50 mx-auto mb-3" />
        <div className="font-sora text-[18px] font-bold text-white">{userProfile?.displayName}</div>
        <div className="text-[12px] text-white/70 mt-1">🏅 Urban Guardian · {userProfile?.points || 0} Points</div>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pb-24">
        <Section label="Appearance" />
        <Item icon="🌙" bg={dark ? '#1a2a45' : '#F5F7FB'} title="Dark Mode" sub="Switch between light & dark"
          onClick={() => setDark(!dark)}
          right={<Toggle checked={dark} onChange={setDark} />} />
        <Item icon="🎨" bg="#EBF1FF" title="Accent Color" sub="Customize app highlight color"
          right={
            <div className="flex gap-1.5">
              {ACCENT_COLORS.map((c, i) => (
                <button key={i} onClick={e => { e.stopPropagation(); applyAccent(i) }}
                  className="w-5 h-5 rounded-full border-2 transition-transform"
                  style={{ background: c.color, borderColor: accent === i ? '#0D1117' : 'transparent',
                    transform: accent === i ? 'scale(1.2)' : 'scale(1)' }} />
              ))}
            </div>
          } />

        <Section label="Account" />
        <Item icon="👤" bg="#EBF1FF" title="Edit Profile" sub="Name, photo, bio, location" onClick={() => navigate('/editprofile')} />
        <Item icon="📍" bg="#E6FAF3" title="Home Area" sub={location} onClick={() => setLocSheet(true)}
          right={<span className="text-[12px] font-bold text-[#1A6BFF]">Change ›</span>} />
        <Item icon="🌐" bg="#E6FAF3" title="Language" sub={lang} onClick={() => setLangSheet(true)}
          right={<span className="text-[12px] font-bold text-[#1A6BFF]">{lang} ›</span>} />

        <Section label="Notifications" />
        <Item icon="🔔" bg="#FFF0F3" title="Push Notifications" sub="Issue updates, replies, badges"
          right={<Toggle checked={pushNotifs} onChange={setPushNotifs} />} />
        <Item icon="📧" bg="#FFF8E6" title="Email Digest" sub="Weekly city report summary"
          right={<Toggle checked={emailDigest} onChange={setEmailDigest} />} />
        <Item icon="🚨" bg="#EBF1FF" title="Nearby Alerts" sub="Issues reported near you"
          right={<Toggle checked={nearbyAlerts} onChange={setNearbyAlerts} />} />

        <Section label="App" />
        <Item icon="📦" bg="#F5F7FB" title="App Version" sub="Urban Voice v3.0.0"
          right={<span className="text-[12px] font-bold text-[#00C47A]">Latest ✓</span>} />
        <Item icon="🚪" bg="#FFF0F3" title={<span className="text-[#FF3B5C]">Log Out</span>} sub="Sign out of your account"
          onClick={() => setLogoutSheet(true)} />
      </div>

      <BottomNav />

      <LocationSheet open={locSheet} current={location} onSelect={changeLocation} onClose={() => setLocSheet(false)} />

      {/* Lang Sheet */}
      <Sheet open={langSheet} onClose={() => setLangSheet(false)} title="🌐 Language">
        {langs.map(l => (
          <button key={l} onClick={() => { setLang(l.split(' ')[0]); setLangSheet(false); toast.success('Language: ' + l.split(' ')[0]) }}
            className={`flex items-center gap-3 w-full px-3.5 py-3 rounded-[14px] mb-1 border-[1.5px] transition-all
              ${lang === l.split(' ')[0] ? 'bg-[#EBF1FF] dark:bg-[#1a2a45] border-[#1A6BFF]' : 'border-transparent hover:bg-[#F5F7FB] dark:hover:bg-[#252D3D]'}`}>
            <span className="text-xl">🌐</span>
            <span className="text-[14px] font-semibold text-[var(--ink)]">{l}</span>
          </button>
        ))}
      </Sheet>

      {/* Logout confirm */}
      <Sheet open={logoutSheet} onClose={() => setLogoutSheet(false)} title="Log Out?">
        <p className="text-[14px] text-[#7A8194] mb-5">Are you sure you want to log out of your UrbanVoice account?</p>
        <button className="btn-primary mb-3" style={{ background: '#FF3B5C', boxShadow: '0 4px 18px rgba(255,59,92,.3)' }}
          onClick={doLogout}>Log Out</button>
        <button className="btn-secondary" onClick={() => setLogoutSheet(false)}>Cancel</button>
      </Sheet>
    </div>
  )
}
