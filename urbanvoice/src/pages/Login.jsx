// src/pages/Login.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  signInWithPopup, RecaptchaVerifier,
  signInWithPhoneNumber, signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import toast from 'react-hot-toast'
import { auth, db, googleProvider } from '../firebase'

export default function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState('phone') // phone | otp | email
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState(null)
  const [loading, setLoading] = useState(false)

  async function ensureProfile(user) {
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: user.displayName || 'Citizen',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        photoURL: user.photoURL || '',
        points: 0, streak: 0, reportsCount: 0,
        followers: [], following: [], badges: ['City Helper'],
        createdAt: serverTimestamp(),
      })
    }
    navigate('/home')
  }

  async function sendOTP() {
    if (phone.length < 10) { toast.error('Enter a valid phone number'); return }
    setLoading(true)
    try {
      // Setup invisible recaptcha
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' })
      }
      const result = await signInWithPhoneNumber(auth, phone.startsWith('+') ? phone : '+91' + phone, window.recaptchaVerifier)
      setConfirm(result)
      setStep('otp')
      toast.success('OTP sent!')
    } catch (e) {
      toast.error(e.message)
      window.recaptchaVerifier = null
    }
    setLoading(false)
  }

  async function verifyOTP() {
    if (otp.length < 6) { toast.error('Enter 6-digit OTP'); return }
    setLoading(true)
    try {
      const result = await confirm.confirm(otp)
      await ensureProfile(result.user)
      toast.success('Welcome to UrbanVoice! 🎉')
    } catch (e) {
      toast.error('Invalid OTP')
    }
    setLoading(false)
  }

  async function googleLogin() {
    setLoading(true)
    try {
      const result = await signInWithPopup(auth, googleProvider)
      await ensureProfile(result.user)
      toast.success('Welcome!')
    } catch (e) {
      toast.error(e.message)
    }
    setLoading(false)
  }

  async function emailLogin() {
    if (!email || !password) { toast.error('Fill all fields'); return }
    setLoading(true)
    try {
      let result
      try { result = await signInWithEmailAndPassword(auth, email, password) }
      catch { result = await createUserWithEmailAndPassword(auth, email, password) }
      await ensureProfile(result.user)
      toast.success('Welcome!')
    } catch (e) {
      toast.error(e.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#1A2235] flex flex-col">
      <div className="text-center px-7 pb-10 pt-20 rounded-b-[44px]"
        style={{ background: 'linear-gradient(135deg,#1A6BFF,#0044CC)' }}>
        <div className="text-5xl mb-3">🏙️</div>
        <h1 className="font-sora text-[26px] font-bold text-white mb-1.5">Welcome to UrbanVoice</h1>
        <p className="text-[13px] text-white/72 leading-relaxed">
          Join 84,000+ citizens improving<br/>their cities together
        </p>
      </div>

      <div className="flex-1 px-6 pt-7 pb-8">
        {step === 'email' ? (
          <>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#7A8194] uppercase tracking-wide mb-1.5">Email</label>
              <input className="input-field" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#7A8194] uppercase tracking-wide mb-1.5">Password</label>
              <input className="input-field" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button className="btn-primary mb-3" onClick={emailLogin} disabled={loading}>
              {loading ? 'Please wait…' : 'Continue →'}
            </button>
            <button className="btn-secondary" onClick={() => setStep('phone')}>← Use Phone Instead</button>
          </>
        ) : step === 'otp' ? (
          <>
            <p className="text-[13px] text-[#7A8194] mb-4">
              OTP sent to <strong className="text-[#1A6BFF]">{phone}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#7A8194] uppercase tracking-wide mb-1.5">6-Digit OTP</label>
              <input className="input-field text-center text-xl font-bold tracking-[8px]"
                type="number" maxLength={6} placeholder="••••••"
                value={otp} onChange={e => { setOtp(e.target.value); if(e.target.value.length===6) verifyOTP() }} />
            </div>
            <button className="btn-primary mb-3" onClick={verifyOTP} disabled={loading}>
              {loading ? 'Verifying…' : 'Verify & Continue →'}
            </button>
            <button className="text-[13px] text-[#7A8194] w-full text-center py-2" onClick={() => setStep('phone')}>
              ← Change Number
            </button>
          </>
        ) : (
          <>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#7A8194] uppercase tracking-wide mb-1.5">Phone Number</label>
              <input className="input-field" type="tel" placeholder="+91 00000 00000"
                value={phone} onChange={e => setPhone(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendOTP()} />
            </div>
            <button className="btn-primary mb-3" onClick={sendOTP} disabled={loading}>
              {loading ? 'Sending OTP…' : 'Send OTP →'}
            </button>
            <div className="flex items-center gap-3 my-4 text-[#7A8194] text-[12px] font-semibold">
              <div className="flex-1 h-px bg-[#ECEEF2] dark:bg-[#252D3D]" />or continue with
              <div className="flex-1 h-px bg-[#ECEEF2] dark:bg-[#252D3D]" />
            </div>
            <button className="btn-secondary flex items-center justify-center gap-2.5 mb-3" onClick={googleLogin} disabled={loading}>
              <span className="text-lg">🔵</span> Continue with Google
            </button>
            <button className="btn-secondary flex items-center justify-center gap-2.5" onClick={() => setStep('email')} disabled={loading}>
              <span className="text-lg">📧</span> Use Email & Password
            </button>
          </>
        )}
        <p className="text-center text-[12px] text-[#7A8194] mt-5 leading-relaxed">
          By continuing you agree to our{' '}
          <span className="text-[#1A6BFF] font-bold cursor-pointer">Terms</span> &{' '}
          <span className="text-[#1A6BFF] font-bold cursor-pointer">Privacy Policy</span>
        </p>
      </div>
      <div id="recaptcha-container" />
    </div>
  )
}
