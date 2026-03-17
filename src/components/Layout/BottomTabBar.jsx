import { LayoutGrid, Users, Map, LogOut } from 'lucide-react'

const tabs = [
  { id: 'dashboard',  label: 'แดชบอร์ด',   icon: LayoutGrid },
  { id: 'patients',   label: 'เคสการคลอด', icon: Users, badge: 3 },
  { id: 'provincial', label: 'จังหวัด',      icon: Map },
]

const ROLE_LABEL = { nurse: 'พยาบาล', doctor: 'แพทย์', admin: 'ผู้ดูแล', provincial: 'สาธารณสุขจังหวัด' }

export default function BottomTabBar({ activePage, onNavigate, onLogout, currentUser }) {
  const displayName = currentUser?.name || currentUser?.username || 'ผู้ใช้'
  const initials = displayName.slice(-2)
  const roleLabel = ROLE_LABEL[currentUser?.role] ?? currentUser?.role ?? ''

  return (
    <div className="fixed bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-2xl shadow-2xl px-2 py-2">

        {/* Tabs */}
        {tabs.map(({ id, label, icon: Icon, badge }) => {
          const active = activePage === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
              {badge && (
                <span className={`absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full text-[9px] font-bold flex items-center justify-center px-1 ${
                  active ? 'bg-white text-slate-900' : 'bg-red-600 text-white'
                }`}>
                  {badge}
                </span>
              )}
            </button>
          )
        })}

        {/* Divider */}
        <div className="w-px h-6 bg-slate-200 mx-1" />

        {/* User profile + logout */}
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0 select-none">
            {initials}
          </div>
          <div className="leading-none">
            <p className="text-[12px] font-semibold text-slate-800">{displayName}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{roleLabel}</p>
          </div>
          <button
            onClick={onLogout}
            className="ml-1 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut size={13} />
          </button>
        </div>

      </div>
    </div>
  )
}
