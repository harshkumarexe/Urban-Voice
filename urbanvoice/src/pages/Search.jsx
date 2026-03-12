// src/pages/Search.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore'
import { db } from '../firebase'
import { Avatar, StatusPill, categoryEmoji, Spinner } from '../components/UI'

const RECENT = ['Pothole Sector 62', 'Water leakage', 'Streetlight out']

export default function Search() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!q.trim()) { setResults([]); return }
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        // Search reports
        const rSnap = await getDocs(query(collection(db, 'reports'), orderBy('createdAt','desc'), limit(20)))
        const reports = rSnap.docs.map(d => ({ id: d.id, type: 'report', ...d.data() }))
          .filter(r => r.description?.toLowerCase().includes(q.toLowerCase())
            || r.category?.toLowerCase().includes(q.toLowerCase())
            || r.locationName?.toLowerCase().includes(q.toLowerCase()))

        // Search users
        const uSnap = await getDocs(query(collection(db, 'users'), limit(50)))
        const users = uSnap.docs.map(d => ({ id: d.id, type: 'user', ...d.data() }))
          .filter(u => u.displayName?.toLowerCase().includes(q.toLowerCase()))

        setResults([...users.slice(0,3), ...reports.slice(0,8)])
      } catch (e) { console.error(e) }
      setLoading(false)
    }, 400)
    return () => clearTimeout(timer)
  }, [q])

  return (
    <div className="flex flex-col h-screen bg-[var(--bg)]">
      {/* Search Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 bg-white dark:bg-[#141927] border-b border-[#ECEEF2] dark:border-[#252D3D] sticky top-0 z-50" style={{ paddingTop: 52 }}>
        <button onClick={() => navigate(-1)}
          className="back-btn">←</button>
        <input autoFocus value={q} onChange={e => setQ(e.target.value)}
          className="input-field flex-1"
          placeholder="Search issues, users, areas…" />
        {q && (
          <button onClick={() => setQ('')} className="text-[13px] font-bold text-[#1A6BFF] dark:text-[#4D8DFF] ml-1">
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pt-3">
        {!q && (
          <>
            <div className="text-[11px] font-bold text-[#7A8194] uppercase tracking-widest mb-2">Recent</div>
            {RECENT.map(r => (
              <button key={r} onClick={() => setQ(r)}
                className="flex items-center gap-3 w-full card px-4 py-3 mb-2 text-left">
                <span className="text-lg">🕐</span>
                <span className="text-[14px] font-semibold text-[var(--ink)]">{r}</span>
              </button>
            ))}
            <div className="text-[11px] font-bold text-[#7A8194] uppercase tracking-widest mt-4 mb-2">Browse</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon:'🕳️', label:'Potholes', q:'pothole' },
                { icon:'🗑️', label:'Garbage', q:'garbage' },
                { icon:'💡', label:'Streetlights', q:'streetlight' },
                { icon:'💧', label:'Water Issues', q:'water' },
              ].map(c => (
                <button key={c.q} onClick={() => setQ(c.q)}
                  className="card p-3.5 flex items-center gap-2.5 active:scale-[.98] transition-transform">
                  <span className="text-2xl">{c.icon}</span>
                  <span className="text-[13px] font-bold text-[var(--ink)]">{c.label}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {q && loading && <Spinner />}

        {q && !loading && results.length === 0 && (
          <div className="text-center py-12 text-[#7A8194]">
            <div className="text-4xl mb-2">🔍</div>
            <div className="text-[14px] font-semibold">No results for "{q}"</div>
          </div>
        )}

        {q && !loading && results.length > 0 && results.map(r => (
          r.type === 'user'
            ? <button key={r.id} onClick={() => navigate(`/profile/${r.id}`)}
                className="card flex items-center gap-3 px-4 py-3 mb-2 w-full text-left active:scale-[.99] transition-transform">
                <Avatar name={r.displayName || 'U'} photoURL={r.photoURL} size={40} />
                <div>
                  <div className="text-[14px] font-bold text-[var(--ink)]">{r.displayName}</div>
                  <div className="text-[11px] text-[#7A8194]">👤 User · {r.points || 0} pts</div>
                </div>
              </button>
            : <button key={r.id} onClick={() => navigate(`/tracking/${r.id}`)}
                className="card flex items-center gap-3 px-4 py-3 mb-2 w-full text-left active:scale-[.99] transition-transform">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl bg-[#F5F7FB] dark:bg-[#252D3D]">
                  {categoryEmoji(r.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-[var(--ink)] capitalize truncate">{r.category} — {r.locationName}</div>
                  <div className="text-[11px] text-[#7A8194] mt-0.5 truncate">{r.description?.slice(0,50)}</div>
                </div>
                <StatusPill status={r.status} />
              </button>
        ))}
      </div>
    </div>
  )
}
