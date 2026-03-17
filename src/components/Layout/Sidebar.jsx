import { LayoutGrid, Users, Activity, Map, Settings, LogOut } from 'lucide-react'

const navItems = [
  { id:'dashboard',  label:'แดชบอร์ด',    icon:LayoutGrid },
  { id:'patients',   label:'เคสการคลอด', icon:Users, badge:3 },
  { id:'partograph', label:'พาร์โตกราฟ', icon:Activity },
]
const navItems2 = [
  { id:'provincial', label:'แดชบอร์ดจังหวัด', icon:Map },
  { id:'settings',   label:'การตั้งค่า',       icon:Settings },
]

export default function Sidebar({ activePage, onNavigate, onLogout }) {
  return (
    <aside className="w-60 bg-slate-900 flex flex-col fixed top-0 left-0 bottom-0 z-50">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Activity size={16} className="text-white" />
          </div>
          <div>
            <p className="text-[13px] font-bold text-white leading-none">พาร์โตกราฟ</p>
            <p className="text-[11px] text-slate-500 mt-0.5">ห้องคลอดอัจฉริยะ</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 px-2 pb-2 pt-1">เมนูหลัก</p>
        {navItems.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium mb-0.5 transition-colors text-left ${
              activePage === id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Icon size={15} />
            <span className="flex-1">{label}</span>
            {badge && <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">{badge}</span>}
          </button>
        ))}
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 px-2 pb-2 pt-4">วิเคราะห์ข้อมูล</p>
        {navItems2.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium mb-0.5 transition-colors text-left ${
              activePage === id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Icon size={15} />
            <span className="flex-1">{label}</span>
            {badge && <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">{badge}</span>}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3.5 border-t border-white/5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">SC</div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-white truncate">สมชาย ก.</p>
          <p className="text-[11px] text-slate-500">พยาบาลห้องคลอด</p>
        </div>
        <button onClick={onLogout} className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-colors">
          <LogOut size={13} />
        </button>
      </div>
    </aside>
  )
}
