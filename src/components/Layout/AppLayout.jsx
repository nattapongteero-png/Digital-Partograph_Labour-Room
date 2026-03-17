import { useState } from 'react'
import Topbar from './Topbar'
import BottomTabBar from './BottomTabBar'
import DashboardPage from '../../pages/DashboardPage'
import PatientsPage from '../../pages/PatientsPage'
import PartographPage from '../../pages/PartographPage'
import OutcomePage from '../../pages/OutcomePage'
import ProvincialPage from '../../pages/ProvincialPage'

const pageTitles = {
  dashboard:  'แดชบอร์ด',
  patients:   'เคสการคลอด',
  partograph: 'พาร์โตกราฟ',
  outcome:    'บันทึกผลการคลอด',
  provincial: 'แดชบอร์ดจังหวัด',
}

export default function AppLayout({ onLogout, currentUser }) {
  const [page, setPage] = useState('dashboard')

  const renderPage = () => {
    switch (page) {
      case 'dashboard':  return <DashboardPage onNavigate={setPage} />
      case 'patients':   return <PatientsPage onNavigate={setPage} />
      case 'partograph': return <PartographPage onNavigate={setPage} currentUser={currentUser} />
      case 'outcome':    return <OutcomePage onNavigate={setPage} />
      case 'provincial': return <ProvincialPage />
      default:           return <DashboardPage onNavigate={setPage} />
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-100">
      <Topbar title={pageTitles[page] || ''} onNavigate={setPage} currentUser={currentUser} />
      <main className="flex-1 p-3 md:p-6 pb-28">{renderPage()}</main>
      <BottomTabBar activePage={page} onNavigate={setPage} onLogout={onLogout} currentUser={currentUser} />
    </div>
  )
}
