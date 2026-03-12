// src/context/AppContext.jsx
import { createContext, useContext, useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dark, setDark] = useState(() => localStorage.getItem('uv-dark') === 'true')
  const [location, setLocation] = useState(
    () => localStorage.getItem('uv-location') || 'Sector 62, Noida'
  )

  // Apply dark mode
  useEffect(() => {
    if (dark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    localStorage.setItem('uv-dark', dark)
  }, [dark])

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
    return unsub
  }, [])

  // User profile listener
  useEffect(() => {
    if (!user) { setUserProfile(null); return }
    const unsub = onSnapshot(doc(db, 'users', user.uid), snap => {
      if (snap.exists()) setUserProfile({ id: snap.id, ...snap.data() })
    })
    return unsub
  }, [user])

  const changeLocation = (loc) => {
    setLocation(loc)
    localStorage.setItem('uv-location', loc)
  }

  return (
    <AppContext.Provider value={{
      user, userProfile, loading,
      dark, setDark,
      location, changeLocation
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
