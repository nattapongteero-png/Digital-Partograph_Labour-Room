import { Users, CheckCircle, AlertTriangle, AlertCircle, Activity, Clock } from 'lucide-react'
import { activeCases, recentDeliveries } from '../data/mockData'
import Badge from '../components/UI/Badge'

export default function DashboardPage({ onNavigate }) {
  const stats = [
    { label:'กำลังคลอด', value:3, sub:'เคสที่ Active', icon:Users, color:'blue', iconBg:'bg-blue-100', iconColor:'text-blue-600' },
    { label:'คลอดแล้ววันนี้', value:8, sub:'ผลลัพธ์ดี 7 ราย', icon:CheckCircle, color:'emerald', iconBg:'bg-emerald-100', iconColor:'text-emerald-600' },
    { label:'เฝ้าระวัง', value:1, sub:'Alert Line', icon:AlertTriangle, color:'amber', iconBg:'bg-amber-100', iconColor:'text-amber-600' },
    { label:'วิกฤต', value:1, sub:'Action Line', icon:AlertCircle, color:'red', iconBg:'bg-red-100', iconColor:'text-red-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{s.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.iconBg}`}>
                <s.icon size={18} className={s.iconColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Cases */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-blue-600" />
            <h2 className="text-sm font-bold text-slate-800">เคสกำลังคลอด</h2>
            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">3 เคส</span>
          </div>
          <button onClick={() => onNavigate('patients')} className="text-xs text-blue-600 font-semibold hover:underline">ดูทั้งหมด</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['ผู้ป่วย','HN / AN','อายุครรภ์','ปากมดลูก','FHR','สถานะ','ระยะเวลา',''].map(h => (
                  <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 px-4 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeCases.map(c => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        c.status === 'critical' ? 'bg-red-100 text-red-700' :
                        c.status === 'alert' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>{c.initials}</div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.diagnosis}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-mono text-slate-700">{c.hn}</p>
                    <p className="text-xs font-mono text-slate-400">{c.an}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-slate-700">{c.ga}</p>
                    <p className="text-xs text-slate-400">{c.gp}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{width:`${(c.dilation/10)*100}%`}} />
                      </div>
                      <span className="text-sm font-bold text-slate-800">{c.dilation} ซม.</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${
                      c.fhr < 110 || c.fhr > 160 ? 'text-red-600' : 'text-emerald-600'
                    }`}>{c.fhr}</span>
                    <span className="text-xs text-slate-400"> bpm</span>
                  </td>
                  <td className="px-4 py-3"><Badge variant={c.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock size={11} />
                      {c.duration}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => onNavigate('partograph')}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      พาร์โตกราฟ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Deliveries */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">คลอดล่าสุดวันนี้</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['ผู้ป่วย','AN','วิธีคลอด','น้ำหนักแรกเกิด','Apgar','เวลาคลอด'].map(h => (
                  <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 px-4 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentDeliveries.map((d, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 flex-shrink-0">
                        {d.name.slice(0,2)}
                      </div>
                      <span className="text-sm font-semibold text-slate-800">{d.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{d.an}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      d.mode === 'NVD' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'
                    }`}>{d.mode}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{d.weight} g</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700">{d.apgar}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{d.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
