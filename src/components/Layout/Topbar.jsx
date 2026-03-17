import { useRef, useState } from 'react'
import { Search, Bell, AlertCircle, AlertTriangle, CheckCircle, ChevronRight, Activity } from 'lucide-react'
import { alertsData } from '../../data/mockData'

const activeCount = alertsData.filter(a => a.status === 'active').length

const ROLE_LABEL = { nurse: 'พยาบาล', doctor: 'แพทย์', admin: 'ผู้ดูแล', provincial: 'สาธารณสุขจังหวัด' }

export default function Topbar({ title, onNavigate, currentUser }) {
  const [open, setOpen] = useState(false)
  const timerRef = useRef(null)

  function handleMouseEnter() {
    clearTimeout(timerRef.current)
    setOpen(true)
  }
  function handleMouseLeave() {
    timerRef.current = setTimeout(() => setOpen(false), 150)
  }

  function handleAlertClick(a) {
    setOpen(false)
    // นำทางไปหน้าพาร์โตกราฟเมื่อกดรายการที่ยังดำเนินอยู่
    if (a.status !== 'resolved') onNavigate('partograph')
  }

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Logo + title */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Activity size={14} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-[12px] font-bold text-slate-800 leading-none">พาร์โตกราฟ</p>
            <p className="text-[10px] text-slate-400 leading-none mt-0.5">ห้องคลอดอัจฉริยะ</p>
          </div>
        </div>
        {title && <div className="w-px h-5 bg-slate-200" />}
        <h1 className="text-sm font-bold text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2 w-40 lg:w-64">
          <Search size={14} className="text-slate-400 flex-shrink-0" />
          <input
            className="bg-transparent text-sm flex-1 outline-none text-slate-700 placeholder:text-slate-400"
            placeholder="ค้นหา HN, AN, ชื่อผู้ป่วย..."
          />
        </div>

        {/* User badge */}
        {currentUser && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50">
            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
              {(currentUser.name || currentUser.username || '?').slice(-2)}
            </div>
            <div className="hidden md:block">
              <p className="text-[12px] font-semibold text-slate-700 leading-none">{currentUser.name || currentUser.username}</p>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5">{ROLE_LABEL[currentUser.role] ?? currentUser.role}</p>
            </div>
          </div>
        )}

        {/* Bell + dropdown */}
        <div
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <button className={`relative w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${open ? 'bg-slate-100 border-slate-300' : 'border-slate-200 hover:bg-slate-50'}`}>
            <Bell size={16} className="text-slate-600" />
            {activeCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[14px] h-3.5 bg-red-600 rounded-full border border-white flex items-center justify-center">
                <span className="text-[9px] font-bold text-white leading-none px-0.5">{activeCount}</span>
              </span>
            )}
          </button>

          {/* Dropdown panel */}
          {open && (
            <div className="absolute right-0 top-10 w-84 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden"
              style={{ width: '340px' }}>

              {/* Header */}
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={14} className="text-slate-600" />
                  <p className="text-sm font-bold text-slate-800">การแจ้งเตือน</p>
                </div>
                {activeCount > 0 && (
                  <span className="text-[11px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                    {activeCount} ดำเนินอยู่
                  </span>
                )}
              </div>

              {/* Alert list */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                {alertsData.map(a => {
                  const isCritical = a.severity === 'critical'
                  const isResolved = a.status === 'resolved'
                  const Icon = isResolved ? CheckCircle : isCritical ? AlertCircle : AlertTriangle
                  const c = isResolved
                    ? { wrap: 'hover:bg-slate-50',   icon: 'text-slate-400', title: 'text-slate-500', detail: 'text-slate-400', badge: 'bg-slate-100 text-slate-500', time: 'text-slate-400' }
                    : isCritical
                    ? { wrap: 'bg-red-50 hover:bg-red-100',     icon: 'text-red-600',   title: 'text-red-800',   detail: 'text-red-700',   badge: 'bg-red-100 text-red-700',     time: 'text-red-400'   }
                    : { wrap: 'bg-amber-50 hover:bg-amber-100', icon: 'text-amber-600', title: 'text-amber-800', detail: 'text-amber-700', badge: 'bg-amber-100 text-amber-700', time: 'text-amber-400' }
                  return (
                    <button
                      key={a.id}
                      onClick={() => handleAlertClick(a)}
                      disabled={isResolved}
                      className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors ${c.wrap} ${isResolved ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <Icon size={15} className={`flex-shrink-0 mt-0.5 ${c.icon}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <p className={`text-xs font-bold ${c.title}`}>{a.patient}</p>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${c.badge}`}>{a.type}</span>
                          <span className={`text-[10px] ml-auto ${c.time}`}>{a.time}</span>
                        </div>
                        <p className={`text-xs leading-snug ${c.detail}`}>{a.detail}</p>
                      </div>
                      {!isResolved && (
                        <ChevronRight size={13} className={`flex-shrink-0 mt-0.5 ${c.icon} opacity-60`} />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50">
                <p className="text-[11px] text-slate-400 text-center">
                  {alertsData.length} รายการทั้งหมด · {alertsData.filter(a => a.status === 'resolved').length} แก้ไขแล้ว
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
