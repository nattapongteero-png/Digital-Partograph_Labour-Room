import { useState } from 'react'
import { Activity, CheckCircle } from 'lucide-react'

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ hospital:'', username:'nurse.somchai', name:'', password:'', role:'nurse' })
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-xl flex" style={{minHeight:'560px'}}>
        {/* Left Brand */}
        <div className="bg-slate-900 text-white w-80 flex-shrink-0 p-10 flex flex-col justify-center">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-7">
            <Activity size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold leading-snug mb-2">ดิจิทัล พาร์โตกราฟ<br/>ระบบห้องคลอดอัจฉริยะ</h1>
          <p className="text-sm text-slate-400 leading-relaxed mb-8">ระบบติดตามการคลอดดิจิทัล ตามมาตรฐาน WHO Partograph สำหรับห้องคลอด</p>
          <div className="flex flex-col gap-3">
            {['พาร์โตกราฟมาตรฐาน WHO','ติดตามการคลอดแบบเรียลไทม์','ระบบแจ้งเตือน Alert & Action Line','เชื่อมต่อ HOSxP ด้วย AN','แดชบอร์ดระดับจังหวัด'].map(f => (
              <div key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                <CheckCircle size={14} className="text-blue-400 flex-shrink-0" />
                {f}
              </div>
            ))}
          </div>
        </div>
        {/* Right Form */}
        <div className="flex-1 p-10 flex flex-col justify-center">
          <h2 className="text-xl font-bold text-slate-900 mb-1">เข้าสู่ระบบ</h2>
          <p className="text-sm text-slate-400 mb-8">กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ</p>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">โรงพยาบาล</label>
              <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={form.hospital} onChange={e=>setForm({...form,hospital:e.target.value})}>
                <option value="">— เลือกโรงพยาบาล —</option>
                <option value="10735">รพ.สมุทรสาคร (10735)</option>
                <option value="10736">รพ.กระทุ่มแบน (10736)</option>
                <option value="10737">รพ.บ้านแพ้ว (10737)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ชื่อผู้ใช้</label>
              <input className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ชื่อ-สกุล (ภาษาไทย)</label>
              <input className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="เช่น สมหญิง รักงาน" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">รหัสผ่าน</label>
              <input type="password" className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">บทบาท</label>
              <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
                <option value="nurse">พยาบาลห้องคลอด (Labour Nurse)</option>
                <option value="doctor">สูติแพทย์ (Obstetrician)</option>
                <option value="admin">ผู้ดูแลระบบ (Hospital Admin)</option>
                <option value="provincial">เจ้าหน้าที่จังหวัด (Provincial Officer)</option>
              </select>
            </div>
            <button onClick={() => onLogin({ username: form.username, name: form.name || form.username, role: form.role, hospital: form.hospital })} className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors mt-2">
              เข้าสู่ระบบ
            </button>
          </div>
          <p className="text-center text-xs text-slate-400 mt-6">ดิจิทัล พาร์โตกราฟ เวอร์ชัน 1.0 — จังหวัดสมุทรสาคร</p>
        </div>
      </div>
    </div>
  )
}
