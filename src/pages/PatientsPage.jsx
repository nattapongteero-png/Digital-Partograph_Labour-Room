import { useState } from 'react'
import { Clock, Activity } from 'lucide-react'
import { activeCases } from '../data/mockData'
import Badge from '../components/UI/Badge'

const tabs = [
  { id:'active', label:'กำลังคลอด', count:3 },
  { id:'early', label:'ระยะแรก', count:2 },
  { id:'done', label:'เสร็จสิ้น', count:5 },
  { id:'all', label:'ทั้งหมด', count:null },
]

export default function PatientsPage({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('active')

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Tab bar */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex border-b border-slate-100 px-4 pt-3">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors mr-1 ${
                activeTab === t.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
              {t.count !== null && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === t.id ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                }`}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['ผู้ป่วย','HN / AN','GA / GP','รับเวลา','ปากมดลูก','FHR','การวินิจฉัย','สถานะ','ระยะเวลา','การดำเนินการ'].map(h => (
                  <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeCases.map(c => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        c.status === 'critical' ? 'bg-red-100 text-red-700' :
                        c.status === 'alert' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>{c.initials}</div>
                      <p className="text-sm font-semibold text-slate-800">{c.name}</p>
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
                  <td className="px-4 py-3 text-sm text-slate-600">{c.admitTime}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{width:`${(c.dilation/10)*100}%`}} />
                      </div>
                      <span className="text-sm font-bold text-slate-800">{c.dilation}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${c.fhr < 110 || c.fhr > 160 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {c.fhr}
                    </span>
                    <span className="text-xs text-slate-400"> bpm</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{c.diagnosis}</td>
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
                      className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Activity size={11} />
                      พาร์โตกราฟ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
