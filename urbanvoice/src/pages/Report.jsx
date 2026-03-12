// src/pages/Report.jsx
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { createReport, uploadImage } from '../utils/firebaseUtils'
import BottomNav from '../components/BottomNav'

const CATEGORIES = [
  { id: 'pothole', label: 'Pothole', icon: '🕳️' },
  { id: 'garbage', label: 'Garbage', icon: '🗑️' },
  { id: 'streetlight', label: 'Streetlight', icon: '💡' },
  { id: 'drainage', label: 'Drainage', icon: '🚿' },
  { id: 'water', label: 'Water', icon: '💧' },
  { id: 'traffic', label: 'Traffic', icon: '🚦' },
  { id: 'safety', label: 'Safety', icon: '🛡️' },
  { id: 'park', label: 'Park', icon: '🌳' },
]

export default function Report() {
  const navigate = useNavigate()
  const { user, userProfile, location } = useApp()
  const fileRef = useRef()
  const [category, setCategory] = useState('pothole')
  const [priority, setPriority] = useState('medium')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)

  function handleImage(e) {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
    toast.success('📸 Photo attached!')
  }

  async function handleSubmit() {
    if (!user) { navigate('/login'); return }
    if (!description.trim()) { toast.error('Please add a description'); return }
    setSubmitting(true)
    try {
      let imageUrl = null
      if (image) {
        toast.loading('Uploading image…')
        imageUrl = await uploadImage(image, `reports/${user.uid}/${Date.now()}_${image.name}`)
        toast.dismiss()
      }
      const { trackingId } = await createReport({
        uid: user.uid,
        userName: userProfile?.displayName || 'Citizen',
        userAvatar: userProfile?.photoURL || '',
        category, description, priority, imageUrl,
        location: { lat: 28.6139, lng: 77.2090 },
        locationName: location,
      })
      setSuccess(trackingId)
      toast.success('🎉 Report submitted! +10 pts')
    } catch (e) {
      toast.error('Failed to submit. Try again.')
      console.error(e)
    }
    setSubmitting(false)
  }

  if (success) return (
    <div className="flex flex-col h-screen bg-[var(--bg)]">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="card p-8 text-center w-full max-w-sm">
          <div className="text-6xl mb-3">🎉</div>
          <h2 className="font-sora text-[22px] font-extrabold text-[var(--ink)] mb-2">Report Submitted!</h2>
          <p className="text-[14px] text-[#7A8194] mb-5">
            Civic authorities have been notified. You earned <strong className="text-[#1A6BFF]">+10 pts</strong>!
          </p>
          <div className="bg-[#EBF1FF] dark:bg-[#1a2a45] text-[#1A6BFF] dark:text-[#4D8DFF] font-sora text-[22px] font-extrabold rounded-[14px] py-3 mb-2">{success}</div>
          <p className="text-[12px] text-[#7A8194] mb-5">Your Tracking ID</p>
          <button className="btn-primary mb-3" onClick={() => navigate('/tracking/' + success)}>
            Track My Report →
          </button>
          <button className="btn-secondary" onClick={() => { setSuccess(null); setDescription(''); setImage(null); setImagePreview(null); }}>
            Report Another Issue
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1 className="font-sora text-lg font-bold text-[var(--ink)]">Report a Problem</h1>
        <button className="ml-auto text-[12px] font-bold text-[#7A8194]"
          onClick={() => { setDescription(''); setImage(null); setImagePreview(null); }}>
          Clear
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 pb-24">

        {/* Image Upload */}
        <input ref={fileRef} type="file" accept="image/*" capture="environment"
          className="hidden" onChange={handleImage} />
        {imagePreview
          ? <div className="relative w-full h-44 rounded-[18px] overflow-hidden" onClick={() => fileRef.current.click()}>
              <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                Tap to change
              </div>
            </div>
          : <button onClick={() => fileRef.current.click()}
              className="w-full h-36 rounded-[20px] border-2 border-dashed border-[#ECEEF2] dark:border-[#252D3D]
                         bg-[#F5F7FB] dark:bg-[#171D2E] flex flex-col items-center justify-center gap-2
                         hover:border-[#1A6BFF] hover:bg-[#EBF1FF] dark:hover:bg-[#1a2a45] transition-all cursor-pointer">
              <span className="text-3xl">📷</span>
              <span className="text-[13px] font-bold text-[#7A8194]">Upload Photo or Video</span>
              <span className="text-[11px] text-[#7A8194]">Tap to capture or choose from gallery</span>
            </button>
        }

        {/* Location */}
        <div className="flex items-center gap-2.5 bg-[#E6FAF3] dark:bg-[#0D2B1F] rounded-[14px] px-4 py-3">
          <span className="text-xl">📍</span>
          <div className="flex-1">
            <div className="text-[11px] font-bold text-[#00C47A] tracking-wide uppercase">Auto Location</div>
            <div className="text-[13px] font-semibold text-[var(--ink)]">{location}</div>
          </div>
          <span className="text-[14px] font-bold text-[#00C47A]">✓</span>
        </div>

        {/* Category */}
        <div>
          <div className="text-[13px] font-bold text-[var(--ink)] mb-2.5">Category</div>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => setCategory(cat.id)}
                className={`flex flex-col items-center gap-1.5 py-2.5 rounded-[16px] border-[1.5px] text-[11px] font-semibold transition-all
                  ${category === cat.id
                    ? 'bg-[#EBF1FF] dark:bg-[#1a2a45] border-[#1A6BFF] dark:border-[#4D8DFF] text-[#1A6BFF] dark:text-[#4D8DFF]'
                    : 'bg-[#F5F7FB] dark:bg-[#171D2E] border-[#ECEEF2] dark:border-[#252D3D] text-[#3D4452] dark:text-[#B8C0D4]'}`}>
                <span className="text-[22px]">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div>
          <div className="text-[13px] font-bold text-[var(--ink)] mb-2.5">Priority Level</div>
          <div className="flex gap-2">
            {[
              { id:'low', label:'🟢 Low', on:'bg-[#E6FAF3] border-[#00C47A] text-[#00C47A]' },
              { id:'medium', label:'🟡 Medium', on:'bg-[#FFF8E6] border-[#FFB800] text-[#FFB800]' },
              { id:'high', label:'🔴 High', on:'bg-[#FFF0F3] border-[#FF3B5C] text-[#FF3B5C]' }
            ].map(p => (
              <button key={p.id} onClick={() => setPriority(p.id)}
                className={`flex-1 py-2.5 rounded-[12px] border-[1.5px] text-[12px] font-bold transition-all
                  ${priority === p.id ? p.on : 'bg-[#F5F7FB] dark:bg-[#171D2E] border-[#ECEEF2] dark:border-[#252D3D] text-[#7A8194]'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="text-[13px] font-bold text-[var(--ink)] mb-2.5">Description</div>
          <textarea className="input-field resize-none" rows={4}
            placeholder="Describe the issue clearly — what, where, how severe…"
            value={description} onChange={e => setDescription(e.target.value)} />
        </div>

        <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? '⏳ Submitting…' : 'Submit Report 🚀'}
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
