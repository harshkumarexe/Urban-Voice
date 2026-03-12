// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { Spinner } from './components/UI'

// Pages
import Splash from './pages/Splash'
import Login from './pages/Login'
import Home from './pages/Home'
import Report from './pages/Report'
import Tracking from './pages/Tracking'
import MapView from './pages/MapView'
import Rewards from './pages/Rewards'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import Notifications from './pages/Notifications'
import SOS from './pages/SOS'
import Settings from './pages/Settings'
import EditProfile from './pages/EditProfile'
import Search from './pages/Search'

// Protected route — redirects to login if not authenticated
function Protected({ children }) {
  const { user, loading } = useApp()
  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Spinner size={48} />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />

      {/* Protected */}
      <Route path="/home" element={<Protected><Home /></Protected>} />
      <Route path="/report" element={<Protected><Report /></Protected>} />
      <Route path="/tracking/:id" element={<Protected><Tracking /></Protected>} />
      <Route path="/map" element={<Protected><MapView /></Protected>} />
      <Route path="/rewards" element={<Protected><Rewards /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/profile/:id" element={<Protected><Profile /></Protected>} />
      <Route path="/leaderboard" element={<Protected><Leaderboard /></Protected>} />
      <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
      <Route path="/sos" element={<Protected><SOS /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="/editprofile" element={<Protected><EditProfile /></Protected>} />
      <Route path="/search" element={<Protected><Search /></Protected>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
