import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import AppLayout from './components/Layout/AppLayout'

export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
  if (!currentUser) return <LoginPage onLogin={user => setCurrentUser(user)} />
  return <AppLayout currentUser={currentUser} onLogout={() => setCurrentUser(null)} />
}
