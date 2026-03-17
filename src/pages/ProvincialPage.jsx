import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { Building2, Users, CheckCircle, AlertTriangle, AlertCircle, Activity } from 'lucide-react'
import { hospitals } from '../data/mockData'

ChartJS.register(ArcElement, Tooltip, Legend)

const deliveryData = {
  labels: ['NVD', 'C/S', 'Vacuum', 'Forceps'],
  datasets: [
    {
      data: [12, 4, 1, 1],
      backgroundColor: ['#2563EB', '#D97706', '#059669', '#7C3AED'],
      borderWidth: 2,
      borderColor: '#ffffff',
    },
  ],
}

const deliveryOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { font: { size: 11 }, padding: 10 },
    },
  },
}

const totalActive = hospitals.reduce((s, h) => s + h.active, 0)
const totalDelivered = hospitals.reduce((s, h) => s + h.delivered, 0)
const totalAlert = hospitals.reduce((s, h) => s + h.alert, 0)
const totalCritical = hospitals.reduce((s, h) => s + h.critical, 0)

const realtimeTable = [
  { hospital:'รพ.สมุทรสาคร', patient:'สมหญิง มีสุข', ga:'39+2', cervix:7, fhr:140, status:'active' },
  { hospital:'รพ.สมุทรสาคร', patient:'วรรณา เรืองศรี', ga:'38+5', cervix:4, fhr:105, status:'critical' },
  { hospital:'รพ.กระทุ่มแบน', patient:'มาลี สุขใจ', ga:'40+1', cervix:6, fhr:138, status:'active' },
  { hospital:'รพ.บ้านแพ้ว', patient:'สุดา จันทร์', ga:'39+0', cervix:5, fhr:145, status:'active' },
]

export default function ProvincialPage() {
  const stats = [
    { label:'โรงพยาบาล', value:hospitals.length, sub:'ใน 1 จังหวัด', icon:Building2, iconBg:'bg-blue-100', iconColor:'text-blue-600' },
    { label:'กำลังคลอด', value:totalActive, sub:'เคสรวม', icon:Users, iconBg:'bg-indigo-100', iconColor:'text-indigo-600' },
    { label:'คลอดแล้ววันนี้', value:totalDelivered, sub:'ทุกโรงพยาบาล', icon:CheckCircle, iconBg:'bg-emerald-100', iconColor:'text-emerald-600' },
    { label:'เฝ้าระวัง', value:totalAlert, sub:'Alert Line', icon:AlertTriangle, iconBg:'bg-amber-100', iconColor:'text-amber-600' },
    { label:'วิกฤต', value:totalCritical, sub:'ต้องแทรกแซง', icon:AlertCircle, iconBg:'bg-red-100', iconColor:'text-red-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-base font-bold text-slate-800">ภาพรวมโรงพยาบาล — One Province One LR</h2>
        <p className="text-sm text-slate-500 mt-0.5">จังหวัดสมุทรสาคร • อัปเดตล่าสุด: 16/03/2569 11:00</p>
      </div>

      {/* 5 Stat Cards */}
      <div className="grid grid-cols-5 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{s.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
              </div>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.iconBg}`}>
                <s.icon size={16} className={s.iconColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hospital Cards */}
      <div className="grid grid-cols-3 gap-4">
        {hospitals.map(h => (
          <div
            key={h.code}
            className={`bg-white rounded-xl border border-slate-200 p-4 border-l-4 ${
              h.critical > 0 ? 'border-l-red-500' : h.alert > 0 ? 'border-l-amber-500' : 'border-l-blue-500'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-slate-800">{h.name}</p>
                <p className="text-xs text-slate-400 font-mono">{h.code}</p>
              </div>
              {h.critical > 0 && (
                <span className="text-xs bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full">วิกฤต</span>
              )}
              {h.critical === 0 && h.alert > 0 && (
                <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">เตือน</span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div className="text-center">
                <p className="text-lg font-bold text-blue-600">{h.active}</p>
                <p className="text-[10px] text-slate-400 font-semibold">กำลังคลอด</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-emerald-600">{h.delivered}</p>
                <p className="text-[10px] text-slate-400 font-semibold">คลอดแล้ว</p>
              </div>
              <div className="text-center">
                <p className={`text-lg font-bold ${h.alert > 0 ? 'text-amber-600' : 'text-slate-400'}`}>{h.alert}</p>
                <p className="text-[10px] text-slate-400 font-semibold">เฝ้าระวัง</p>
              </div>
              <div className="text-center">
                <p className={`text-lg font-bold ${h.critical > 0 ? 'text-red-600' : 'text-slate-400'}`}>{h.critical}</p>
                <p className="text-[10px] text-slate-400 font-semibold">วิกฤต</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom: Doughnut + Realtime Table */}
      <div className="grid grid-cols-2 gap-5">
        {/* Doughnut Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-700 mb-4">วิธีคลอดวันนี้ — ทุกโรงพยาบาล</h3>
          <div className="flex items-center gap-6">
            <div style={{ height: '180px', width: '180px' }}>
              <Doughnut data={deliveryData} options={deliveryOptions} />
            </div>
            <div className="space-y-2">
              {[
                { label:'NVD', value:12, color:'bg-blue-600' },
                { label:'C/S', value:4, color:'bg-amber-600' },
                { label:'Vacuum', value:1, color:'bg-emerald-600' },
                { label:'Forceps', value:1, color:'bg-purple-600' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-sm ${item.color} flex-shrink-0`} />
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <span className="text-sm font-bold text-slate-800 ml-auto">{item.value}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500">รวม 18 ราย</span>
              </div>
            </div>
          </div>
        </div>

        {/* Realtime Table */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
            <Activity size={15} className="text-blue-600" />
            <h3 className="text-sm font-bold text-slate-700">เคสที่กำลังดูแลอยู่</h3>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              เรียลไทม์
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-50">
                  {['โรงพยาบาล','ผู้ป่วย','GA','ปากมดลูก','FHR','สถานะ'].map(h => (
                    <th key={h} className="text-left text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {realtimeTable.map((row, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-4 py-2.5 text-xs text-slate-600 font-semibold">{row.hospital}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-800">{row.patient}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{row.ga}</td>
                    <td className="px-4 py-2.5 text-xs font-bold text-slate-800">{row.cervix} ซม.</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-bold ${row.fhr < 110 || row.fhr > 160 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {row.fhr}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                        row.status === 'critical' ? 'bg-red-50 text-red-700' :
                        row.status === 'alert' ? 'bg-amber-50 text-amber-700' :
                        'bg-emerald-50 text-emerald-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          row.status === 'critical' ? 'bg-red-500' :
                          row.status === 'alert' ? 'bg-amber-500' :
                          'bg-emerald-500'
                        }`} />
                        {row.status === 'critical' ? 'วิกฤต' : row.status === 'alert' ? 'เฝ้าระวัง' : 'ปกติ'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
