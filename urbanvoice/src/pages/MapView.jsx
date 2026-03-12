// src/pages/MapView.jsx
import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import { subscribeReports } from '../utils/firebaseUtils'
import { useApp } from '../context/AppContext'
import { StatusPill } from '../components/UI'
import BottomNav from '../components/BottomNav'

const COLORS = { pothole:'#FF3B5C',garbage:'#00C47A',streetlight:'#FFB800',water:'#1A6BFF',drainage:'#7C3AED',default:'#FF6B35' }
const makeIcon = (color) => L.divIcon({
  html: `<div style="width:36px;height:36px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid white;box-shadow:0 3px 10px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center"></div>`,
  className:'', iconSize:[36,36], iconAnchor:[18,36]
})

const FILTERS = ['All','🛣️ Road','🗑️ Garbage','💡 Light','💧 Water']

export default function MapView() {
  const navigate = useNavigate()
  const { location } = useApp()
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    return subscribeReports(location, setReports)
  }, [location])

  const filtered = filter === 'All' ? reports : reports.filter(r => {
    if (filter.includes('Road')) return ['pothole','traffic'].includes(r.category)
    if (filter.includes('Garbage')) return r.category === 'garbage'
    if (filter.includes('Light')) return r.category === 'streetlight'
    if (filter.includes('Water')) return ['water','drainage'].includes(r.category)
    return true
  })

  return (
    <div className="flex flex-col h-screen">
      <div className="relative z-50">
        <div className="screen-header">
          <span className="font-sora text-lg font-bold text-[var(--ink)]">🗺️ Issues Map</span>
          <span className="ml-auto text-[12px] text-[#7A8194] font-semibold">{filtered.length} issues</span>
        </div>
        <div className="flex gap-2 px-3 py-2 overflow-x-auto bg-white dark:bg-[#141927] border-b border-[#ECEEF2] dark:border-[#252D3D]" style={{scrollbarWidth:'none'}}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all
                ${filter === f ? 'bg-[#1A6BFF] text-white border-[#1A6BFF]' : 'bg-white dark:bg-[#1A2235] text-[#7A8194] border-[#ECEEF2] dark:border-[#252D3D]'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative">
        <MapContainer center={[28.6139, 77.209]} zoom={14} style={{ height:'100%', width:'100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://www.openstreetmap.org">OpenStreetMap</a>' />
          {filtered.map(r => r.location?.lat && (
            <Marker key={r.id} position={[r.location.lat, r.location.lng]}
              icon={makeIcon(COLORS[r.category] || COLORS.default)}>
              <Popup>
                <div className="p-1">
                  <div className="font-bold text-[14px] mb-1">{r.category} Issue</div>
                  <div className="text-[12px] text-gray-500 mb-2">📍 {r.locationName}</div>
                  <div className="text-[12px] mb-2">{r.description?.slice(0,60)}…</div>
                  <button onClick={() => navigate(`/tracking/${r.id}`)}
                    className="bg-[#1A6BFF] text-white text-[12px] font-bold px-3 py-1.5 rounded-xl w-full">
                    View Details →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-24 left-3 bg-white dark:bg-[#1A2235] rounded-[16px] p-3 shadow-lg border border-[#ECEEF2] dark:border-[#252D3D] z-[400]">
          {Object.entries({ 'Road/Pothole':'#FF3B5C','Garbage':'#00C47A','Streetlight':'#FFB800','Water':'#1A6BFF' }).map(([k,v]) => (
            <div key={k} className="flex items-center gap-2 text-[11px] font-semibold text-[#3D4452] dark:text-[#B8C0D4] mb-1 last:mb-0">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: v }} />
              {k}
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
