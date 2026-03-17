import { CheckCircle, ArrowLeft } from 'lucide-react'

export default function OutcomePage({ onNavigate }) {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Patient info bar */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-3">
        <CheckCircle size={16} className="text-emerald-600 flex-shrink-0" />
        <p className="text-sm font-semibold text-emerald-800">
          สมหญิง มีสุข (AN: 670012345) — GA 39+2, G2P1
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-5">บันทึกผลการคลอด</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">วันเวลาคลอด</label>
            <input type="datetime-local" className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">วิธีคลอด</label>
            <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="NVD">NVD — คลอดธรรมชาติ</option>
              <option value="CS">C/S — ผ่าตัดคลอด</option>
              <option value="Vacuum">Vacuum Extraction</option>
              <option value="Forceps">Forceps Delivery</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">น้ำหนักแรกเกิด (g)</label>
            <input type="number" placeholder="3250" className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">เพศทารก</label>
            <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="F">หญิง</option>
              <option value="M">ชาย</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Apgar 1 นาที</label>
            <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Apgar 5 นาที</label>
            <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">การเสียเลือด (mL)</label>
            <input type="number" placeholder="300" className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ฝีเย็บ</label>
            <select className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="intact">Intact</option>
              <option value="episiotomy">Episiotomy</option>
              <option value="tear1">1st Degree Tear</option>
              <option value="tear2">2nd Degree Tear</option>
              <option value="tear3">3rd Degree Tear</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ภาวะแทรกซ้อน</label>
          <input type="text" placeholder="ระบุภาวะแทรกซ้อน (ถ้ามี)..." className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="mt-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">หมายเหตุ</label>
          <textarea rows={3} placeholder="หมายเหตุเพิ่มเติม..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>

        <div className="flex gap-3 mt-6 pt-5 border-t border-slate-100">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft size={14} />ยกเลิก
          </button>
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle size={15} />บันทึกและปิดเคส
          </button>
        </div>
      </div>
    </div>
  )
}
