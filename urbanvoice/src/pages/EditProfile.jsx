// src/pages/EditProfile.jsx
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { updateProfile } from 'firebase/auth'
import { auth } from '../firebase'
import { updateUserProfile, uploadImage } from '../utils/firebaseUtils'
import { useApp } from '../context/AppContext'
import { Avatar } from '../components/UI'
import BottomNav from '../components/BottomNav'
import toast from 'react-hot-toast'

export default function EditProfile() {
  const navigate = useNavigate()
  const { user, userProfile } = useApp()
  const fileRef = useRef()

  const [name, setName] = useState(userProfile?.displayName || '')
  const [bio, setBio] = useState(userProfile?.bio || '')
  const [loc, setLoc] = useState(userProfile?.location || '')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(userProfile?.photoURL || null)
  const [saving, setSaving] = useState(false)

  function handlePhoto(e) {
    const f = e.target.files[0]
    if (!f) return
    setPhoto(f)
    setPreview(URL.createObjectURL(f))
  }

  async function save() {
    if (!name.trim()) { toast.error('Name cannot be empty'); return }
    setSaving(true)
    try {
      let photoURL = userProfile?.photoURL || ''
      if (photo) {
        toast.loading('Uploading photo…')
        photoURL = await uploadImage(photo, `avatars/${user.uid}`)
        toast.dismiss()
      }
      await updateUserProfile(user.uid, { displayName: name, bio, location: loc, photoURL })
      await updateProfile(auth.currentUser, { displayName: name, photoURL })
      toast.success('✅ Profile saved!')
      navigate('/profile')
    } catch (e) {
      toast.error('Failed to save')
      console.error(e)
    }
    setSaving(false)
  }

  const Field = ({ label, ...props }) => (
    <div className="mb-4">
      <label className="block text-[11px] font-bold text-[#7A8194] uppercase tracking-wide mb-1.5">{label}</label>
      {props.textarea
        ? <textarea className="input-field resize-none" rows={3} {...props} />
        : <input className="input-field" {...props} />
      }
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1 className="font-sora text-lg font-bold text-[var(--ink)]">Edit Profile</h1>
        <button onClick={save} disabled={saving}
          className="ml-auto text-[13px] font-bold text-[#1A6BFF] dark:text-[#4D8DFF]">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-24">
        {/* Avatar */}
        <div className="flex justify-center mb-6">
          <div className="relative cursor-pointer" onClick={() => fileRef.current.click()}>
            {preview
              ? <img src={preview} className="w-20 h-20 rounded-full object-cover border-4 border-[#EBF1FF] dark:border-[#1a2a45]" alt="" />
              : <Avatar name={name || 'U'} size={80} className="border-4 border-[#EBF1FF] dark:border-[#1a2a45]" />
            }
            <div className="absolute bottom-0 right-0 w-7 h-7 bg-[#1A6BFF] dark:bg-[#4D8DFF] rounded-full flex items-center justify-center text-sm border-2 border-white dark:border-[#1A2235]">
              📷
            </div>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

        <Field label="Full Name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
        <Field label="Bio" textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell your city something about you…" />
        <Field label="Location" value={loc} onChange={e => setLoc(e.target.value)} placeholder="e.g. Sector 62, Noida" />

        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
