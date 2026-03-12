// src/components/BottomNav.jsx
import { useNavigate, useLocation } from 'react-router-dom'

const items = [
  { path: '/home', icon: '🏠', label: 'Home' },
  { path: '/map', icon: '🗺️', label: 'Map' },
  { path: null, icon: '➕', label: '', fab: true },
  { path: '/rewards', icon: '🎁', label: 'Rewards' },
  { path: '/profile', icon: '👤', label: 'Profile' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="bottom-nav">
      {items.map((item, i) => {
        if (item.fab) return (
          <div key="fab" className="flex-1 flex justify-center">
            <button onClick={() => navigate('/report')}
              className="w-[52px] h-[52px] bg-[#1A6BFF] dark:bg-[#4D8DFF] rounded-full
                         flex items-center justify-center -mt-5 text-xl shadow-[0_4px_18px_rgba(77,141,255,.45)]
                         border-[3px] border-[#F5F7FB] dark:border-[#0F1320]
                         active:scale-95 transition-transform">
              ➕
            </button>
          </div>
        )
        const active = pathname === item.path
        return (
          <button key={item.path} className="nav-item" onClick={() => navigate(item.path)}>
            <span className="text-[21px]">{item.icon}</span>
            <span className={`text-[10px] font-semibold ${active ? 'text-[#1A6BFF] dark:text-[#4D8DFF]' : 'text-[#7A8194]'}`}>
              {item.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
