import { AlertCircle, AlertTriangle, Bell } from 'lucide-react'
import { alertsData } from '../data/mockData'
import Badge from '../components/UI/Badge'

export default function AlertsPage() {
  const criticalAlerts = alertsData.filter(a => a.severity === 'critical' && a.status === 'active')
  const alertAlerts = alertsData.filter(a => a.severity === 'alert' && a.status !== 'resolved')

  return (
    <div className="space-y-5">
      {/* Active Critical Alerts */}
      <div className="space-y-3">
        {criticalAlerts.map(a => (
          <div key={a.id} className="bg-red-50 border border-red-200 rounded-xl px-4 py-3.5 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-red-800">{a.patient}</span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">{a.type}</span>
                <span className="text-xs text-red-500 ml-auto">{a.time}</span>
              </div>
              <p className="text-sm text-red-700">{a.detail}</p>
            </div>
          </div>
        ))}
        {alertAlerts.map(a => (
          <div key={a.id} className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3.5 flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-amber-800">{a.patient}</span>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-semibold">{a.type}</span>
                <span className="text-xs text-amber-500 ml-auto">{a.time}</span>
              </div>
              <p className="text-sm text-amber-700">{a.detail}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Alert History Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-slate-600" />
            <h2 className="text-sm font-bold text-slate-800">ประวัติการแจ้งเตือน</h2>
            <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{alertsData.length} รายการ</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['เวลา','ผู้ป่วย','ประเภท','รายละเอียด','ความรุนแรง','สถานะ'].map(h => (
                  <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alertsData.map(a => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-slate-600">{a.time}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-800">{a.patient}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">{a.type}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 max-w-xs">{a.detail}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.severity === 'critical' ? 'critical' : 'alert'}>
                      {a.severity === 'critical' ? 'วิกฤต' : 'เตือน'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={
                      a.status === 'active' ? 'critical' :
                      a.status === 'monitoring' ? 'monitoring' :
                      'resolved'
                    }>
                      {a.status === 'active' ? 'ดำเนินอยู่' :
                       a.status === 'monitoring' ? 'ติดตาม' :
                       'แก้ไขแล้ว'}
                    </Badge>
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
